import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {
  AgeTrack,
  CANONICAL_AIK_RANKS,
  NODE_ORDER,
  NodeKind,
  ReadingOption,
  SimScenario,
} from '../data/age-tracks.data';
import {
  SimPortfolioState,
  applySimulatorDecision,
  createInitialSimState,
  generateQrMatrix,
  resolveRankForScore,
} from '../utils/cifra-logic';

@Component({
  selector: 'app-node-practice-drawer',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'closePanel()',
  },
  template: `
    @if (isOpen()) {
      <div
        class="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="'Práctica en vivo: ' + activeNode().title"
        (click)="onBackdropClick($event)"
        (keydown.escape)="closePanel()"
      >
        <div
          class="glass-panel-elevated relative flex h-full w-full max-w-4xl flex-col overflow-y-auto border-l border-[#7C3AED]/35 p-4 shadow-2xl sm:p-6 lg:p-8"
        >
          <!-- Header row -->
          <div class="flex items-start justify-between gap-4 border-b border-white/15 pb-4">
            <div>
              <p
                class="font-mono-tech text-xs tracking-wide"
                [style.color]="activeNode().accentHex"
              >
                {{ track().shortLabel }} ({{ track().roleTitle }}) · {{ activeNode().nodeLabel }}
              </p>
              <h3 class="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                {{ activeNode().title }}
              </h3>
            </div>
            <button
              type="button"
              (click)="closePanel()"
              aria-label="Cerrar panel de práctica"
              class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/5 text-[#E6F1FF] transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D4FF]"
            >
              <mat-icon class="text-[20px]">close</mat-icon>
            </button>
          </div>

          <!-- Strict 3-Node Switcher inside Drawer -->
          <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap gap-2" role="tablist" aria-label="Nodos de Poder">
              @for (kind of nodeOrder; track kind) {
                @let node = track().nodes[kind];
                @let isSel = selectedNodeKind() === kind;
                <button
                  type="button"
                  role="tab"
                  [attr.aria-selected]="isSel"
                  (click)="selectNode(kind)"
                  class="inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors"
                  [style.border-color]="isSel ? node.accentHex : 'rgba(255,255,255,0.16)'"
                  [style.background-color]="isSel ? node.accentHex + '24' : 'rgba(16,25,51,0.82)'"
                  [style.color]="isSel ? '#FFFFFF' : '#CBD5E1'"
                >
                  <mat-icon class="text-[16px]" [style.color]="node.accentHex">
                    {{ node.icon }}
                  </mat-icon>
                  <span>{{ node.nodeLabel }}</span>
                </button>
              }
            </div>

            <span class="font-mono-tech text-xs text-[#00D4FF]">
              AIK Score activo: {{ currentAikScore() }} / 1000
            </span>
          </div>

          <!-- Dynamic Body by Selected Node -->
          <div class="mt-5 flex-1">
            @switch (selectedNodeKind()) {
              @case ('aprender') {
                <!-- NODO APRENDER (#7C3AED): Teoría + Boss Quiz -->
                <div class="grid grid-cols-1 gap-6 md:grid-cols-12">
                  <article
                    class="rounded-2xl border border-[#7C3AED]/35 bg-[#101933]/90 p-5 md:col-span-5"
                  >
                    <div class="flex items-center justify-between gap-2">
                      <span class="flex items-center gap-1.5 font-mono-tech text-xs text-[#A78BFA]">
                        <mat-icon class="text-[16px]">menu_book</mat-icon>
                        <span>Lectura base</span>
                      </span>
                      <span class="font-mono-tech text-[11px] text-[#00D4FF]">
                        {{ correctCount() }} / {{ activeNode().readingQuestions.length }} aciertos
                      </span>
                    </div>
                    <h4 class="mt-2.5 font-display text-base font-bold text-white">
                      {{ activeNode().readingTitle }}
                    </h4>
                    <div class="mt-3 space-y-3 text-sm leading-relaxed text-[#E6F1FF]/90">
                      @for (paragraph of activeNode().readingBaseText; track $index) {
                        <p>{{ paragraph }}</p>
                      }
                    </div>
                  </article>

                  <div class="space-y-4 md:col-span-7">
                    @for (q of activeNode().readingQuestions; track q.id; let qIdx = $index) {
                      @let chosen = chosenMap()[q.id];
                      <div class="rounded-2xl border border-[#7C3AED]/30 bg-[#0B1122]/85 p-4">
                        <div class="flex items-center justify-between gap-2 font-mono-tech text-[11px]">
                          <span class="text-[#A78BFA]">
                            Boss Quiz {{ qIdx + 1 }} · {{ q.levelLabel }}
                          </span>
                          <span class="text-[#00D4FF]">+{{ q.aikReward }} AIK</span>
                        </div>
                        <p class="mt-1.5 text-sm font-semibold text-white">{{ q.prompt }}</p>

                        <div class="mt-3 space-y-2">
                          @for (opt of q.options; track opt.id) {
                            @let isSelected = chosen?.id === opt.id;
                            <button
                              type="button"
                              (click)="chooseOption(q.id, q.aikReward, opt)"
                              class="flex w-full items-start justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors"
                              [style.border-color]="
                                isSelected
                                  ? opt.isCorrect
                                    ? '#00D4FF'
                                    : '#EC4899'
                                  : 'rgba(124,58,237,0.32)'
                              "
                              [style.background-color]="
                                isSelected ? 'rgba(124,58,237,0.22)' : 'rgba(16,25,51,0.82)'
                              "
                            >
                              <span class="font-medium text-white">{{ opt.label }}</span>
                              @if (isSelected) {
                                <mat-icon
                                  class="shrink-0 text-[16px]"
                                  [style.color]="opt.isCorrect ? '#00D4FF' : '#F472B6'"
                                >
                                  {{ opt.isCorrect ? 'check_circle' : 'error' }}
                                </mat-icon>
                              }
                            </button>
                          }
                        </div>

                        @if (chosen) {
                          <p
                            class="mt-2.5 text-xs leading-relaxed"
                            [style.color]="chosen.isCorrect ? '#00D4FF' : '#F472B6'"
                          >
                            {{ chosen.feedback }}
                          </p>
                        }
                      </div>
                    }
                  </div>
                </div>
              }

              @case ('superar') {
                <!-- NODO SUPERAR (#F472B6): Simulador 1,000 fichas Cifra + Pausa Preventiva >20% -->
                <div class="space-y-5">
                  <!-- Telemetry Strip -->
                  <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div class="rounded-2xl border border-[#F472B6]/45 bg-[#101933]/90 p-4">
                      <p class="font-mono-tech text-[11px] text-sky-200/70">
                        Fichas Cifra simuladas ($0 real)
                      </p>
                      <p class="mt-1 font-mono-tech text-2xl font-bold text-white">
                        {{ simState().fichas }} <span class="text-xs text-[#F9A8D4]">fichas</span>
                      </p>
                    </div>
                    <div class="rounded-2xl border border-[#F472B6]/45 bg-[#101933]/90 p-4">
                      <p class="font-mono-tech text-[11px] text-sky-200/70">
                        Pérdida diaria acumulada
                      </p>
                      <p
                        class="mt-1 font-mono-tech text-2xl font-bold"
                        [style.color]="simState().dailyLossPct > 20 ? '#F9A8D4' : '#00D4FF'"
                      >
                        {{ simState().dailyLossPct }}%
                        <span class="text-xs text-sky-200/65">(límite 20%)</span>
                      </p>
                    </div>
                    <div class="rounded-2xl border border-[#F472B6]/45 bg-[#101933]/90 p-4">
                      <p class="font-mono-tech text-[11px] text-sky-200/70">Estado de riesgo</p>
                      <p
                        class="mt-1 font-display text-base font-bold"
                        [style.color]="simState().preventivePause ? '#F9A8D4' : '#00D4FF'"
                      >
                        {{
                          simState().preventivePause
                            ? 'Pausa Preventiva Activa'
                            : 'Operación Controlada · Ronda ' + simState().round
                        }}
                      </p>
                    </div>
                  </div>

                  <!-- Preventive Pause Alert (>20% Daily Loss) -->
                  @if (simState().preventivePause) {
                    <div
                      class="rounded-2xl border border-[#F472B6]/80 bg-[#F472B6]/15 p-5"
                      role="alert"
                    >
                      <div class="flex flex-wrap items-start justify-between gap-4">
                        <div class="space-y-1.5">
                          <div class="flex items-center gap-2 font-display text-base font-bold text-[#F9A8D4]">
                            <mat-icon class="text-[20px]">gpp_maybe</mat-icon>
                            <span>Pausa Preventiva Activada (pérdida &gt; 20% en un día)</span>
                          </div>
                          <p class="text-xs leading-relaxed text-white/90">
                            Superaste el umbral del 20% de pérdida diaria sobre tus 1,000 fichas
                            Cifra iniciales. El simulador detiene nuevas apuestas para evitar
                            decisiones emocionales y proteger tu capital operativo.
                          </p>
                        </div>
                        <button
                          type="button"
                          (click)="resetSimulator()"
                          class="inline-flex items-center gap-1.5 rounded-xl bg-[#F472B6] px-4 py-2 text-xs font-bold text-[#0F172A] whitespace-nowrap hover:bg-[#F9A8D4]"
                        >
                          <mat-icon class="text-[16px]">refresh</mat-icon>
                          <span>Reiniciar con 1,000 fichas</span>
                        </button>
                      </div>
                    </div>
                  }

                  <!-- Tactical Decision Cards -->
                  <div class="rounded-2xl border border-white/15 bg-[#101933]/85 p-5">
                    <div class="flex flex-wrap items-center justify-between gap-2 pb-3">
                      <p class="font-mono-tech text-xs text-[#F9A8D4]">
                        Decisiones tácticas · {{ track().shortLabel }} ({{ track().roleTitle }})
                      </p>
                      <button
                        type="button"
                        (click)="resetSimulator()"
                        class="inline-flex items-center gap-1 text-xs font-semibold text-sky-200 hover:text-white"
                      >
                        <mat-icon class="text-[15px]">refresh</mat-icon>
                        <span>Reiniciar día</span>
                      </button>
                    </div>

                    <div class="space-y-3">
                      @for (sc of track().simScenarios; track sc.id) {
                        <button
                          type="button"
                          [disabled]="simState().preventivePause"
                          (click)="executeSimScenario(sc)"
                          class="flex w-full items-start justify-between gap-4 rounded-xl border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-45"
                          [style.border-color]="
                            sc.isPrudent ? 'rgba(0,212,255,0.35)' : 'rgba(244,114,182,0.50)'
                          "
                          [style.background-color]="'rgba(11, 17, 34, 0.85)'"
                        >
                          <div class="space-y-1">
                            <p class="font-display text-sm font-bold text-white">{{ sc.label }}</p>
                            <p class="text-xs text-sky-100/75">{{ sc.description }}</p>
                          </div>
                          <div class="shrink-0 text-right font-mono-tech text-xs">
                            <span
                              class="block font-bold"
                              [style.color]="sc.deltaPct >= 0 ? '#00D4FF' : '#F472B6'"
                            >
                              {{ sc.deltaPct >= 0 ? '+' + sc.deltaPct : sc.deltaPct }}% fichas
                            </span>
                            @if (sc.aikReward > 0) {
                              <span class="text-[11px] text-[#00D4FF]">+{{ sc.aikReward }} AIK</span>
                            } @else {
                              <span class="text-[11px] text-[#F472B6]">Riesgo alto</span>
                            }
                          </div>
                        </button>
                      }
                    </div>

                    <p class="mt-4 font-mono-tech text-xs text-sky-100/85">
                      Registro: {{ simState().lastEvent }}
                    </p>
                  </div>
                </div>
              }

              @case ('desbloquear') {
                <!-- NODO DESBLOQUEAR (#00D4FF): AIK Score, Rangos y Bóveda QR Dinámica -->
                <div class="grid grid-cols-1 gap-6 md:grid-cols-12">
                  <div
                    class="rounded-2xl border border-[#00D4FF]/35 bg-[#101933]/90 p-5 md:col-span-6 space-y-4"
                  >
                    <div class="flex items-baseline justify-between gap-3">
                      <div>
                        <p class="font-mono-tech text-xs text-[#00D4FF]">Rango Actual</p>
                        <h4 class="mt-1 font-display text-2xl font-extrabold text-white">
                          {{ currentRank().name }}
                        </h4>
                      </div>
                      <span class="font-mono-tech text-xl font-bold text-[#00D4FF]">
                        {{ currentAikScore() }} / 1000
                      </span>
                    </div>

                    <div class="space-y-2 border-t border-white/10 pt-3">
                      @for (rank of rankLadder; track rank.name) {
                        @let unlocked = currentAikScore() >= rank.minScore;
                        <div
                          class="flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs"
                          [style.border-color]="
                            currentRank().name === rank.name
                              ? 'rgba(0,212,255,0.5)'
                              : 'rgba(255,255,255,0.08)'
                          "
                          [style.background-color]="
                            currentRank().name === rank.name
                              ? 'rgba(0,212,255,0.12)'
                              : 'rgba(11,17,34,0.75)'
                          "
                        >
                          <span class="flex items-center gap-2 font-semibold text-white">
                            <mat-icon
                              class="text-[16px]"
                              [style.color]="unlocked ? '#00D4FF' : 'rgba(255,255,255,0.35)'"
                            >
                              {{ unlocked ? 'verified' : 'lock' }}
                            </mat-icon>
                            <span>{{ rank.name }}</span>
                          </span>
                          <span class="font-mono-tech text-[11px] text-sky-200/70">
                            {{ rank.minScore }}–{{ rank.maxScore }}
                          </span>
                        </div>
                      }
                    </div>
                  </div>

                  <div
                    class="rounded-2xl border border-[#00D4FF]/35 bg-[#101933]/90 p-5 md:col-span-6 flex flex-col items-center justify-between text-center"
                  >
                    <div class="space-y-1">
                      <p class="font-mono-tech text-xs text-[#00D4FF]">
                        Bóveda de Recompensas · QR Dinámico
                      </p>
                      <p class="text-xs text-sky-100/75">
                        Comprobante verificable sin exponer datos bancarios ni personales.
                      </p>
                    </div>

                    <div class="my-4 rounded-xl bg-white p-3 shadow-md">
                      <svg
                        viewBox="0 0 21 21"
                        class="h-32 w-32"
                        role="img"
                        aria-label="QR Dinámico de Bóveda Cifra Flow"
                      >
                        @for (row of drawerQrMatrix(); track $index; let r = $index) {
                          @for (cell of row; track $index; let c = $index) {
                            @if (cell) {
                              <rect [attr.x]="c" [attr.y]="r" width="1" height="1" fill="#0F172A" />
                            }
                          }
                        }
                      </svg>
                    </div>

                    <div class="w-full space-y-3">
                      <p class="font-mono-tech text-[11px] text-white/75">
                        {{ drawerQrToken() }}
                      </p>
                      <button
                        type="button"
                        (click)="rotateDrawerQr()"
                        class="inline-flex items-center gap-1.5 rounded-xl bg-[#00D4FF] px-4 py-2 text-xs font-bold text-[#0F172A] hover:opacity-95"
                      >
                        <mat-icon class="text-[16px]">qr_code_2</mat-icon>
                        <span>Actualizar QR de Bóveda</span>
                      </button>
                    </div>
                  </div>
                </div>
              }
            }
          </div>

          <!-- Footer actions -->
          <div
            class="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-4"
          >
            <span class="font-mono-tech text-xs text-sky-200/65">
              Entrenamiento con $0 de riesgo real · Sincronizado con {{ track().shortLabel }}
            </span>
            <div class="flex flex-wrap items-center gap-3">
              <a
                [href]="activeNode().directGameUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 rounded-xl border border-white/25 px-4 py-2 text-xs font-bold text-[#00D4FF] whitespace-nowrap hover:bg-white/10"
              >
                <span>Abrir {{ activeNode().directGameTitle }}</span>
                <mat-icon class="text-[16px]">open_in_new</mat-icon>
              </a>
              <button
                type="button"
                (click)="closePanel()"
                class="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-5 py-2 text-xs font-bold text-white whitespace-nowrap hover:opacity-95"
              >
                <mat-icon class="text-[16px]">done</mat-icon>
                <span>Volver a la página</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class NodePracticeDrawer {
  readonly isOpen = input.required<boolean>();
  readonly track = input.required<AgeTrack>();
  readonly selectedNodeKind = input.required<NodeKind>();
  readonly currentAikScore = input<number>(540);

  readonly closed = output<void>();
  readonly nodeKindChanged = output<NodeKind>();
  readonly aikEarned = output<number>();

  readonly nodeOrder = NODE_ORDER;
  readonly rankLadder = CANONICAL_AIK_RANKS;

  readonly chosenMap = signal<Record<string, ReadingOption>>({});
  readonly rewardedQuestionIds = signal<string[]>([]);
  readonly simState = signal<SimPortfolioState>(createInitialSimState());
  readonly rewardedSimIds = signal<string[]>([]);
  readonly qrNonce = signal<number>(1);

  readonly activeNode = computed(() => this.track().nodes[this.selectedNodeKind()]);

  readonly correctCount = computed(() => {
    const questions = this.activeNode().readingQuestions;
    const map = this.chosenMap();
    return questions.filter((q) => map[q.id]?.isCorrect).length;
  });

  readonly currentRank = computed(() =>
    resolveRankForScore(this.currentAikScore(), this.rankLadder),
  );

  readonly drawerQrToken = computed(
    () =>
      `VAULT-${this.track().id.toUpperCase()}-AIK${this.currentAikScore()}-V${this.qrNonce()}`,
  );

  readonly drawerQrMatrix = computed(() => generateQrMatrix(this.drawerQrToken()));

  selectNode(kind: NodeKind): void {
    this.nodeKindChanged.emit(kind);
  }

  chooseOption(questionId: string, reward: number, option: ReadingOption): void {
    this.chosenMap.update((map) => ({...map, [questionId]: option}));
    if (option.isCorrect && !this.rewardedQuestionIds().includes(questionId)) {
      this.rewardedQuestionIds.update((list) => [...list, questionId]);
      this.aikEarned.emit(reward);
    }
  }

  executeSimScenario(sc: SimScenario): void {
    this.simState.update((state) => applySimulatorDecision(state, sc.deltaPct, sc.label));
    if (sc.isPrudent && sc.aikReward > 0 && !this.rewardedSimIds().includes(sc.id)) {
      this.rewardedSimIds.update((list) => [...list, sc.id]);
      this.aikEarned.emit(sc.aikReward);
    }
  }

  resetSimulator(): void {
    this.simState.set(createInitialSimState());
  }

  rotateDrawerQr(): void {
    this.qrNonce.update((n) => n + 1);
  }

  closePanel(): void {
    if (!this.isOpen()) {
      return;
    }
    this.closed.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closePanel();
    }
  }
}
