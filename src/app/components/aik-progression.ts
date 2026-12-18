import {ChangeDetectionStrategy, Component, computed, input, output, signal} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {AgeTrack, CANONICAL_AIK_RANKS, NodeKind} from '../data/age-tracks.data';
import {calculateAikBreakdown, resolveRankForScore} from '../utils/cifra-logic';

@Component({
  selector: 'app-aik-progression',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="glass-panel galactic-frame rounded-3xl border border-[#7C3AED]/30 p-5 sm:p-7 lg:p-10"
      aria-labelledby="aik-heading"
    >
      <div class="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start lg:gap-10">
        <!-- Left column: 40/40/20 Formula Sliders & Direct Node Buttons -->
        <div class="space-y-6 md:col-span-7">
          <div class="space-y-2">
            <p class="font-mono-tech text-xs tracking-wide text-[#00D4FF]">
              Indicador AIK Score (0–1000) · 40% Aprender · 40% Superar · 20% Racha
            </p>
            <h3 id="aik-heading" class="font-display text-2xl font-bold text-white sm:text-[28px]">
              Aprender, Superar y tu Racha elevan tu AIK Score
            </h3>
            <p class="max-w-2xl text-sm leading-relaxed text-[#E6F1FF]/85 sm:text-base">
              En <strong class="font-semibold text-white">{{ track().shortLabel }}</strong> ({{
                track().roleTitle
              }}), tu puntaje combina <span class="font-semibold text-[#A78BFA]">40% teoría</span>,
              <span class="font-semibold text-[#F472B6]">40% simulación</span> y
              <span class="font-semibold text-[#00D4FF]">20% racha constante</span> para desbloquear
              rangos y recompensas verificables.
            </p>
          </div>

          <!-- Three interactive sliders matching 40% / 40% / 20% -->
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div class="rounded-xl border border-[#7C3AED]/35 bg-[#101933]/85 p-4">
              <div class="flex items-center justify-between gap-2">
                <label
                  for="slider-aprender"
                  class="flex items-center gap-1.5 text-xs font-semibold text-white"
                >
                  <mat-icon class="text-[16px] text-[#7C3AED]">school</mat-icon>
                  <span>Aprender (40%)</span>
                </label>
                <span class="font-mono-tech text-xs font-semibold text-[#A78BFA]">
                  {{ breakdown().learnPoints }}/400
                </span>
              </div>
              <input
                id="slider-aprender"
                type="range"
                min="0"
                max="100"
                step="5"
                [value]="learnPct()"
                (input)="onLearnInput($event)"
                class="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#7C3AED]/20 accent-[#7C3AED]"
              />
              <p class="mt-2 font-mono-tech text-[11px] text-sky-200/65">
                {{ learnPct() }}% · Teoría y Boss Quiz
              </p>
            </div>

            <div class="rounded-xl border border-[#F472B6]/40 bg-[#101933]/85 p-4">
              <div class="flex items-center justify-between gap-2">
                <label
                  for="slider-superar"
                  class="flex items-center gap-1.5 text-xs font-semibold text-white"
                >
                  <mat-icon class="text-[16px] text-[#F472B6]">tune</mat-icon>
                  <span>Superar (40%)</span>
                </label>
                <span class="font-mono-tech text-xs font-semibold text-[#F9A8D4]">
                  {{ breakdown().overcomePoints }}/400
                </span>
              </div>
              <input
                id="slider-superar"
                type="range"
                min="0"
                max="100"
                step="5"
                [value]="overcomePct()"
                (input)="onOvercomeInput($event)"
                class="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#F472B6]/20 accent-[#F472B6]"
              />
              <p class="mt-2 font-mono-tech text-[11px] text-sky-200/65">
                {{ overcomePct() }}% · Simulador $0 riesgo
              </p>
            </div>

            <div class="rounded-xl border border-[#00D4FF]/35 bg-[#101933]/85 p-4">
              <div class="flex items-center justify-between gap-2">
                <label
                  for="slider-racha"
                  class="flex items-center gap-1.5 text-xs font-semibold text-white"
                >
                  <mat-icon class="text-[16px] text-[#00D4FF]">local_fire_department</mat-icon>
                  <span>Racha (20%)</span>
                </label>
                <span class="font-mono-tech text-xs font-semibold text-[#00D4FF]">
                  {{ breakdown().streakPoints }}/200
                </span>
              </div>
              <input
                id="slider-racha"
                type="range"
                min="0"
                max="100"
                step="5"
                [value]="streakPct()"
                (input)="onStreakInput($event)"
                class="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#00D4FF]/20 accent-[#00D4FF]"
              />
              <p class="mt-2 font-mono-tech text-[11px] text-sky-200/65">
                {{ streakPct() }}% · Hábito semanal
              </p>
            </div>
          </div>

          <!-- Direct Access to the 3 Power Nodes -->
          <div class="border-t border-white/10 pt-5">
            <p class="font-mono-tech text-xs text-sky-200/75">
              Acceso directo a los 3 Nodos de Poder ({{ track().shortLabel }})
            </p>
            <div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <button
                type="button"
                (click)="triggerNode('aprender')"
                class="flex items-center justify-between gap-2 rounded-xl border border-[#7C3AED]/55 bg-[#7C3AED]/15 px-4 py-3 text-left text-xs font-bold text-white transition-colors hover:bg-[#7C3AED]/25"
              >
                <span class="flex items-center gap-2">
                  <mat-icon class="text-[18px] text-[#A78BFA]">school</mat-icon>
                  <span>Nodo Aprender</span>
                </span>
                <mat-icon class="text-[16px] text-[#A78BFA]">arrow_forward</mat-icon>
              </button>

              <button
                type="button"
                (click)="triggerNode('superar')"
                class="flex items-center justify-between gap-2 rounded-xl border border-[#F472B6]/60 bg-[#F472B6]/15 px-4 py-3 text-left text-xs font-bold text-[#F9A8D4] transition-colors hover:bg-[#F472B6]/25"
              >
                <span class="flex items-center gap-2">
                  <mat-icon class="text-[18px] text-[#F472B6]">tune</mat-icon>
                  <span>Nodo Superar</span>
                </span>
                <mat-icon class="text-[16px] text-[#F9A8D4]">arrow_forward</mat-icon>
              </button>

              <button
                type="button"
                (click)="triggerNode('desbloquear')"
                class="flex items-center justify-between gap-2 rounded-xl border border-[#00D4FF]/55 bg-[#00D4FF]/15 px-4 py-3 text-left text-xs font-bold text-white transition-colors hover:bg-[#00D4FF]/25"
              >
                <span class="flex items-center gap-2">
                  <mat-icon class="text-[18px] text-[#00D4FF]">qr_code_2</mat-icon>
                  <span>Nodo Desbloquear</span>
                </span>
                <mat-icon class="text-[16px] text-[#00D4FF]">arrow_forward</mat-icon>
              </button>
            </div>
          </div>
        </div>

        <!-- Right column: Live AIK Score & 4-Rank Ladder (Novato, Custodio, Multiplicador, Líder) -->
        <div class="rounded-2xl border border-[#00D4FF]/25 bg-[#101933]/90 p-5 sm:p-6 md:col-span-5">
          <div class="flex items-baseline justify-between gap-4">
            <div>
              <p class="font-mono-tech text-xs text-sky-200/65">AIK Score proyectado</p>
              <div class="mt-1 flex items-baseline gap-2">
                <span class="font-mono-tech text-4xl font-bold tracking-tight text-white">
                  {{ totalScore() }}
                </span>
                <span class="font-mono-tech text-sm text-sky-200/55">/ 1000</span>
              </div>
            </div>
            <div class="text-right">
              <p class="font-mono-tech text-xs text-sky-200/65">Rango actual</p>
              <p class="mt-1 font-display text-base font-bold text-[#00D4FF]">
                {{ activeRank().name }}
              </p>
            </div>
          </div>

          <!-- Segmented 3-node contribution bar -->
          <div class="mt-5">
            <div class="flex h-3 w-full overflow-hidden rounded-full bg-white/10">
              <div
                class="h-full transition-all duration-200"
                style="background-color: #7C3AED;"
                [style.width.%]="learnBarWidth()"
              ></div>
              <div
                class="h-full transition-all duration-200"
                style="background-color: #F472B6;"
                [style.width.%]="overcomeBarWidth()"
              ></div>
              <div
                class="h-full transition-all duration-200"
                style="background-color: #00D4FF;"
                [style.width.%]="streakPlusBonusBarWidth()"
              ></div>
            </div>
            <div class="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px] text-white/70">
              <span class="text-[#A78BFA]">Aprender: +{{ breakdown().learnPoints }}</span>
              <span class="text-[#F472B6]">Superar: +{{ breakdown().overcomePoints }}</span>
              <span class="text-[#00D4FF]">
                Racha/Bonus: +{{ breakdown().streakPoints + breakdown().bonusPoints }}
              </span>
            </div>
          </div>

          <!-- Canonical 4-Rank Ladder -->
          <div class="mt-6 space-y-2 border-t border-white/10 pt-4">
            @for (rank of rankLadder; track rank.name) {
              @let unlocked = totalScore() >= rank.minScore;
              @let isCurrent = activeRank().name === rank.name;
              <div
                class="flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-xs transition-colors"
                [style.border-color]="isCurrent ? 'rgba(0,212,255,0.45)' : 'transparent'"
                [style.background-color]="isCurrent ? 'rgba(0,212,255,0.1)' : 'transparent'"
              >
                <div class="flex min-w-0 items-center gap-2.5">
                  <mat-icon
                    class="shrink-0 text-[16px]"
                    [style.color]="unlocked ? '#00D4FF' : 'rgba(255,255,255,0.35)'"
                  >
                    {{ unlocked ? 'verified' : 'lock' }}
                  </mat-icon>
                  <div class="min-w-0">
                    <span
                      class="font-semibold"
                      [class.text-white]="unlocked"
                      [class.text-white/50]="!unlocked"
                    >
                      {{ rank.name }}
                    </span>
                    <p class="truncate text-[11px] text-white/55">{{ rank.unlockNote }}</p>
                  </div>
                </div>
                <span class="font-mono-tech shrink-0 text-[11px] text-white/60">
                  {{ rank.minScore }}–{{ rank.maxScore }}
                </span>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AikProgression {
  readonly track = input.required<AgeTrack>();
  readonly bonusScore = input<number>(0);

  readonly openNode = output<NodeKind>();

  readonly rankLadder = CANONICAL_AIK_RANKS;

  readonly learnPct = signal<number>(65);
  readonly overcomePct = signal<number>(55);
  readonly streakPct = signal<number>(60);

  readonly breakdown = computed(() =>
    calculateAikBreakdown(
      this.learnPct(),
      this.overcomePct(),
      this.streakPct(),
      this.bonusScore(),
    ),
  );

  readonly totalScore = computed(() => this.breakdown().totalScore);

  readonly learnBarWidth = computed(() => Math.min(100, (this.breakdown().learnPoints / 1000) * 100));
  readonly overcomeBarWidth = computed(() =>
    Math.min(100, (this.breakdown().overcomePoints / 1000) * 100),
  );
  readonly streakPlusBonusBarWidth = computed(() => {
    const remaining = Math.max(0, 100 - this.learnBarWidth() - this.overcomeBarWidth());
    const combined = this.breakdown().streakPoints + this.breakdown().bonusPoints;
    return Math.min(remaining, (combined / 1000) * 100);
  });

  readonly activeRank = computed(() => resolveRankForScore(this.totalScore(), this.rankLadder));

  onLearnInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    this.learnPct.set(Number(inputEl.value));
  }

  onOvercomeInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    this.overcomePct.set(Number(inputEl.value));
  }

  onStreakInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    this.streakPct.set(Number(inputEl.value));
  }

  triggerNode(kind: NodeKind): void {
    this.openNode.emit(kind);
  }
}
