import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {DomSanitizer} from '@angular/platform-browser';
import {MatIconModule} from '@angular/material/icon';
import {AgeTrackId, NodeKind} from '../data/age-tracks.data';
import {
  CATALOGO_BASE_URL,
  DemoTab,
  PLAYABLE_DEMOS_DATA,
  PlayableActionMove,
  PlayableDemoSpec,
} from '../data/playable-demos.data';
import {
  VIRTUAL_GAME_HEIGHT,
  VIRTUAL_GAME_WIDTH,
  computeScaledIframeViewport,
} from '../utils/cifra-logic';

const ALPHABET = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');

@Component({
  selector: 'app-demos-showcase',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'closeExpanded()',
  },
  template: `
    <section id="demos" class="mx-auto w-full max-w-[1680px] px-3.5 pb-4 sm:px-6 md:px-8 lg:px-10 lg:pb-6 xl:px-14">
      <!-- Header & Segment Filter -->
      <div class="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
        <div class="max-w-2xl space-y-1">
          <div class="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono-tech text-[10px] tracking-wide text-[#00D4FF] sm:text-xs">
            <span>Acceso directo sin registro · 7 juegos oficiales</span>
            <span aria-hidden="true">·</span>
            <a
              [href]="catalogoUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1 text-[#00D4FF] underline underline-offset-4 hover:text-sky-200"
            >
              <span>Catálogo directo</span>
              <mat-icon class="text-[12px]">open_in_new</mat-icon>
            </a>
          </div>
          <h2
            class="font-display font-extrabold tracking-tight"
            style="font-size: clamp(1.3rem, 2.7vw, 2.15rem); line-height: 1.1;"
          >
            <span class="text-white">Demos interactivos </span>
            <span
              class="bg-gradient-to-r from-[#00D4FF] via-[#60A5FA] to-[#F472B6] bg-clip-text text-transparent sm:block"
            >
              Adolescentes y Adultos
            </span>
          </h2>
        </div>

        <div
          class="glass-panel grid w-full grid-cols-3 gap-1 rounded-xl border border-sky-400/25 p-1 sm:inline-flex sm:w-auto"
          role="tablist"
          aria-label="Filtrar demos por segmento"
        >
          <button
            type="button"
            role="tab"
            [attr.aria-selected]="filter() === 'todos'"
            (click)="setFilter('todos')"
            class="rounded-lg px-2 py-1.5 text-[10.5px] font-semibold whitespace-nowrap transition-colors sm:px-3 sm:text-xs"
            [class.bg-gradient-to-r]="filter() === 'todos'"
            [class.from-[#00D4FF]]="filter() === 'todos'"
            [class.to-[#F472B6]]="filter() === 'todos'"
            [class.text-[#0F172A]]="filter() === 'todos'"
            [class.font-bold]="filter() === 'todos'"
            [class.text-[#E6F1FF]]="filter() !== 'todos'"
            [class.hover:bg-sky-400/10]="filter() !== 'todos'"
          >
            Todos (7)
          </button>
          <button
            type="button"
            role="tab"
            [attr.aria-selected]="filter() === 'adolescentes'"
            (click)="setFilter('adolescentes')"
            class="rounded-lg px-2 py-1.5 text-[10.5px] font-semibold whitespace-nowrap transition-colors sm:px-3 sm:text-xs"
            [class.bg-gradient-to-r]="filter() === 'adolescentes'"
            [class.from-[#00D4FF]]="filter() === 'adolescentes'"
            [class.to-[#F472B6]]="filter() === 'adolescentes'"
            [class.text-[#0F172A]]="filter() === 'adolescentes'"
            [class.font-bold]="filter() === 'adolescentes'"
            [class.text-[#E6F1FF]]="filter() !== 'adolescentes'"
            [class.hover:bg-sky-400/10]="filter() !== 'adolescentes'"
          >
            Adolescentes (4)
          </button>
          <button
            type="button"
            role="tab"
            [attr.aria-selected]="filter() === 'adultos'"
            (click)="setFilter('adultos')"
            class="rounded-lg px-2 py-1.5 text-[10.5px] font-semibold whitespace-nowrap transition-colors sm:px-3 sm:text-xs"
            [class.bg-gradient-to-r]="filter() === 'adultos'"
            [class.from-[#00D4FF]]="filter() === 'adultos'"
            [class.to-[#F472B6]]="filter() === 'adultos'"
            [class.text-[#0F172A]]="filter() === 'adultos'"
            [class.font-bold]="filter() === 'adultos'"
            [class.text-[#E6F1FF]]="filter() !== 'adultos'"
            [class.hover:bg-sky-400/10]="filter() !== 'adultos'"
          >
            Adultos (3)
          </button>
        </div>
      </div>

      <!-- 2-Column Interactive Split: Mobile Combined Strip / Desktop Sidebar + Right Playable Viewport -->
      <div class="mt-3 grid grid-cols-1 items-start gap-3 md:grid-cols-12 lg:mt-4 lg:gap-5">
        <!-- Mobile (<md): Single compact horizontal demo strip -->
        <div class="md:hidden">
          <div class="flex gap-2 overflow-x-auto pb-1">
            @for (demo of combinedFilteredDemos(); track demo.code) {
              @let selected = activeDemo().code === demo.code;
              @let isAdult = demo.segment === 'adultos';
              <button
                type="button"
                (click)="selectDemo(demo.code, 'en_vivo')"
                class="flex w-44 shrink-0 items-center gap-2 rounded-xl border p-1.5 text-left transition-all"
                [style.border-color]="selected ? (isAdult ? '#F472B6' : '#00D4FF') : 'rgba(56, 189, 248, 0.18)'"
                [style.background-color]="
                  selected
                    ? (isAdult ? 'rgba(244, 114, 182, 0.18)' : 'rgba(0, 212, 255, 0.14)')
                    : 'rgba(16, 25, 51, 0.78)'
                "
              >
                <img
                  [src]="demo.coverImage"
                  [alt]="demo.title"
                  referrerpolicy="no-referrer"
                  class="h-8 w-10 shrink-0 rounded-lg border border-sky-400/20 object-cover object-top"
                />
                <div class="min-w-0 flex-1">
                  <p class="truncate font-mono-tech text-[9.5px] text-sky-200/70">
                    <span [style.color]="isAdult ? '#F472B6' : '#00D4FF'">{{ demo.code }}</span> · {{ demo.duration }}
                  </p>
                  <p class="truncate font-display text-[11px] font-bold text-white">
                    {{ demo.title }}
                  </p>
                </div>
              </button>
            }
          </div>
        </div>

        <!-- Desktop (>=md): Grouped Sidebar -->
        <div class="hidden space-y-2.5 md:col-span-4 md:block lg:col-span-3">
          @if (adolescentesDemos().length > 0) {
            <div class="space-y-1.5">
              <div class="flex items-center justify-between gap-2 px-1">
                <div class="flex items-center gap-1.5">
                  <mat-icon class="text-[14px] text-[#00D4FF]">school</mat-icon>
                  <p class="font-mono-tech text-[10px] font-semibold uppercase tracking-wide text-white">
                    Adolescentes · Líderes
                  </p>
                </div>
                <span class="font-mono-tech text-[10px] text-[#00D4FF]">4 demos</span>
              </div>

              <div class="space-y-1.5">
                @for (demo of adolescentesDemos(); track demo.code) {
                  @let selected = activeDemo().code === demo.code;
                  <button
                    type="button"
                    (click)="selectDemo(demo.code, 'en_vivo')"
                    class="flex w-full items-center gap-2 rounded-xl border p-1.5 text-left transition-all lg:p-2"
                    [style.border-color]="selected ? '#00D4FF' : 'rgba(56, 189, 248, 0.18)'"
                    [style.background-color]="
                      selected ? 'rgba(0, 212, 255, 0.14)' : 'rgba(16, 25, 51, 0.78)'
                    "
                  >
                    <img
                      [src]="demo.coverImage"
                      [alt]="demo.title"
                      referrerpolicy="no-referrer"
                      class="h-8 w-10 shrink-0 rounded-lg border border-sky-400/20 object-cover object-top"
                    />
                    <div class="min-w-0 flex-1">
                      <p class="truncate font-mono-tech text-[9.5px] text-sky-200/70">
                        <span class="text-[#00D4FF]">{{ demo.code }}</span> · {{ demo.duration }}
                      </p>
                      <p class="truncate font-display text-xs font-bold text-white">
                        {{ demo.title }}
                      </p>
                    </div>
                  </button>
                }
              </div>
            </div>
          }

          @if (adultosDemos().length > 0) {
            <div class="space-y-1.5">
              <div class="flex items-center justify-between gap-2 px-1">
                <div class="flex items-center gap-1.5">
                  <mat-icon class="text-[14px] text-[#F472B6]">verified_user</mat-icon>
                  <p class="font-mono-tech text-[10px] font-semibold uppercase tracking-wide text-white">
                    Adultos · Blindaje
                  </p>
                </div>
                <span class="font-mono-tech text-[10px] text-[#F9A8D4]">3 demos</span>
              </div>

              <div class="space-y-1.5">
                @for (demo of adultosDemos(); track demo.code) {
                  @let selected = activeDemo().code === demo.code;
                  <button
                    type="button"
                    (click)="selectDemo(demo.code, 'en_vivo')"
                    class="flex w-full items-center gap-2 rounded-xl border p-1.5 text-left transition-all lg:p-2"
                    [style.border-color]="selected ? '#F472B6' : 'rgba(56, 189, 248, 0.2)'"
                    [style.background-color]="
                      selected ? 'rgba(244, 114, 182, 0.18)' : 'rgba(16, 25, 51, 0.78)'
                    "
                  >
                    <img
                      [src]="demo.coverImage"
                      [alt]="demo.title"
                      referrerpolicy="no-referrer"
                      class="h-8 w-10 shrink-0 rounded-lg border border-sky-400/20 object-cover object-top"
                    />
                    <div class="min-w-0 flex-1">
                      <p class="truncate font-mono-tech text-[9.5px] text-sky-200/70">
                        <span class="text-[#F472B6]">{{ demo.code }}</span> · {{ demo.duration }}
                      </p>
                      <p class="truncate font-display text-xs font-bold text-white">
                        {{ demo.title }}
                      </p>
                    </div>
                  </button>
                }
              </div>
            </div>
          }
        </div>

        <!-- Right Playable Stage Viewport -->
        @let demo = activeDemo();
        <div
          class="glass-panel galactic-frame rounded-2xl border border-sky-400/30 p-2.5 sm:p-4 md:col-span-8 lg:col-span-9 lg:p-4"
        >
          <!-- Game Header + Control Bar -->
          <div class="space-y-2.5 border-b border-sky-400/20 pb-2.5">
            <div class="flex items-center justify-between gap-3">
              <div class="flex min-w-0 items-center gap-2.5">
                <span
                  class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#00D4FF] to-[#2563EB] text-white sm:h-9 sm:w-9"
                >
                  <mat-icon class="text-[18px]">sports_esports</mat-icon>
                </span>
                <div class="min-w-0">
                  <p class="truncate font-mono-tech text-[10px] text-sky-200/75 sm:text-[11px]">
                    {{ demo.segmentLabel }} · {{ demo.category }} · {{ demo.duration }}
                  </p>
                  <h3 class="truncate font-display text-base font-bold text-white sm:text-lg">
                    {{ demo.title }}
                  </h3>
                </div>
              </div>
            </div>

            <!-- Action Controls Row -->
            <div class="flex flex-wrap items-center gap-1.5">
              <div
                class="inline-flex items-center gap-0.5 rounded-xl border border-sky-400/25 bg-[#101933]/85 px-1.5 py-0.5 font-mono-tech text-[11px] text-white"
              >
                <button
                  type="button"
                  (click)="prevDemo()"
                  aria-label="Demo anterior"
                  class="inline-flex h-6 w-6 items-center justify-center rounded-lg hover:bg-sky-400/15"
                >
                  <mat-icon class="text-[15px]">chevron_left</mat-icon>
                </button>
                <span class="px-1">{{ demo.indexNumber }} / 7</span>
                <button
                  type="button"
                  (click)="nextDemo()"
                  aria-label="Demo siguiente"
                  class="inline-flex h-6 w-6 items-center justify-center rounded-lg hover:bg-sky-400/15"
                >
                  <mat-icon class="text-[15px]">chevron_right</mat-icon>
                </button>
              </div>

              <button
                type="button"
                (click)="resetActiveGame()"
                class="inline-flex items-center gap-1 rounded-xl border border-sky-400/25 bg-[#101933]/85 px-2.5 py-1 text-[11px] font-medium text-white whitespace-nowrap hover:bg-sky-400/15"
              >
                <mat-icon class="text-[14px] text-[#00D4FF]">refresh</mat-icon>
                <span>Reiniciar</span>
              </button>

              <button
                type="button"
                (click)="copyShareText()"
                class="inline-flex items-center gap-1 rounded-xl border border-sky-400/25 bg-[#101933]/85 px-2.5 py-1 text-[11px] font-medium text-white whitespace-nowrap hover:bg-sky-400/15"
              >
                <mat-icon class="text-[14px] text-sky-200">content_copy</mat-icon>
                <span>{{ copiedFlag() ? 'Copiado' : 'Copiar' }}</span>
              </button>

              <button
                type="button"
                (click)="openExpanded()"
                class="ml-auto inline-flex items-center gap-1 rounded-xl border border-sky-400/25 bg-[#101933]/85 px-2.5 py-1 text-[11px] font-medium text-white whitespace-nowrap hover:bg-sky-400/15"
              >
                <mat-icon class="text-[14px] text-[#00D4FF]">fullscreen</mat-icon>
                <span class="hidden sm:inline">Pantalla completa</span>
                <span class="sm:hidden">Ampliar</span>
              </button>

              <a
                [href]="demo.gameUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#00D4FF] via-[#3B82F6] to-[#F472B6] px-2.5 py-1 text-[11px] font-bold text-[#0F172A] whitespace-nowrap transition-opacity hover:opacity-95"
              >
                <span>Jugar directo</span>
                <mat-icon class="text-[14px]">open_in_new</mat-icon>
              </a>
            </div>
          </div>

          <!-- Inner Game Frame Navbar -->
          <div
            class="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-400/20 bg-[#101933]/90 px-3 py-1.5"
          >
            <div class="hidden items-center gap-2 sm:flex">
              <span class="font-display text-xs font-extrabold text-[#00D4FF]">CifraFlow</span>
              <span class="font-mono-tech text-[10px] text-[#A78BFA]">Sin registro</span>
            </div>

            <div class="grid w-full grid-cols-4 gap-1 sm:flex sm:w-auto sm:items-center sm:gap-1" role="tablist" aria-label="Vistas del juego">
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="innerTab() === 'en_vivo'"
                (click)="innerTab.set('en_vivo')"
                class="rounded-lg px-1.5 py-1 text-[10.5px] font-medium whitespace-nowrap transition-colors sm:px-2.5 sm:text-xs"
                [class.bg-sky-400/20]="innerTab() === 'en_vivo'"
                [class.text-[#00D4FF]]="innerTab() === 'en_vivo'"
                [class.text-sky-100/75]="innerTab() !== 'en_vivo'"
              >
                En Vivo
              </button>
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="innerTab() === 'jugar'"
                (click)="innerTab.set('jugar')"
                class="rounded-lg px-1.5 py-1 text-[10.5px] font-medium whitespace-nowrap transition-colors sm:px-2.5 sm:text-xs"
                [class.bg-sky-400/20]="innerTab() === 'jugar'"
                [class.text-[#60A5FA]]="innerTab() === 'jugar'"
                [class.text-sky-100/75]="innerTab() !== 'jugar'"
              >
                Práctica
              </button>
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="innerTab() === 'preguntas'"
                (click)="innerTab.set('preguntas')"
                class="rounded-lg px-1.5 py-1 text-[10.5px] font-medium whitespace-nowrap transition-colors sm:px-2.5 sm:text-xs"
                [class.bg-sky-400/20]="innerTab() === 'preguntas'"
                [class.text-[#F472B6]]="innerTab() === 'preguntas'"
                [class.text-sky-100/75]="innerTab() !== 'preguntas'"
              >
                Reto +35
              </button>
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="innerTab() === 'guia'"
                (click)="innerTab.set('guia')"
                class="rounded-lg px-1.5 py-1 text-[10.5px] font-medium whitespace-nowrap transition-colors sm:px-2.5 sm:text-xs"
                [class.bg-sky-400/20]="innerTab() === 'guia'"
                [class.text-[#A78BFA]]="innerTab() === 'guia'"
                [class.text-sky-100/75]="innerTab() !== 'guia'"
              >
                Guía
              </button>
            </div>
          </div>

          <!-- Playable Game Body -->
          <div class="mt-2 rounded-2xl border border-sky-400/20 bg-[#101933]/90 p-2 sm:p-3">
            @switch (innerTab()) {
              @case ('en_vivo') {
                <div class="space-y-1.5">
                  <div class="hidden items-center justify-between gap-2 text-xs sm:flex">
                    <span class="truncate font-mono-tech text-[10px] text-sky-200/75 sm:text-[11px]">
                      {{ demo.gameUrl }}
                    </span>
                    <a
                      [href]="demo.gameUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-flex shrink-0 items-center gap-1 font-mono-tech text-[10.5px] font-semibold text-[#00D4FF] hover:underline"
                    >
                      <span>Nueva pestaña</span>
                      <mat-icon class="text-[13px]">open_in_new</mat-icon>
                    </a>
                  </div>

                  @if (iframeVisible()) {
                    <div
                      #inlineStageBox
                      class="relative w-full overflow-hidden rounded-xl border border-sky-400/25 bg-[#0B1122]"
                      [style.aspect-ratio]="virtualWidth + ' / ' + virtualHeight"
                    >
                      <div
                        class="absolute top-0 left-0 origin-top-left"
                        [style.width.px]="virtualWidth"
                        [style.height.px]="virtualHeight"
                        [style.transform]="'scale(' + inlineStageMetrics().scale + ')'"
                      >
                        <iframe
                          [src]="safeGameUrl()"
                          [title]="demo.title"
                          loading="lazy"
                          allow="autoplay; fullscreen"
                          class="block h-full w-full border-0"
                        ></iframe>
                      </div>
                    </div>
                  }
                </div>
              }

              @case ('portada') {
                <div class="space-y-4">
                  <div class="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-sky-400/20">
                    <img
                      [src]="demo.coverImage"
                      [alt]="demo.title"
                      referrerpolicy="no-referrer"
                      class="h-full w-full object-cover"
                    />
                    <div
                      class="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#0B1122] via-[#0B1122]/55 to-transparent p-5"
                    >
                      <p class="font-mono-tech text-xs text-[#00D4FF]">{{ demo.subtitle }}</p>
                      <h4 class="mt-1 font-display text-xl font-extrabold text-white">
                        {{ demo.title }}
                      </h4>
                      <div class="mt-3 flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          (click)="innerTab.set('en_vivo')"
                          class="inline-flex items-center gap-2 rounded-xl bg-[#00D4FF] px-4 py-2 text-xs font-bold text-[#0F172A] hover:bg-sky-300"
                        >
                          <mat-icon class="text-[16px]">play_arrow</mat-icon>
                          <span>Jugar en vivo</span>
                        </button>
                        <a
                          [href]="demo.gameUrl"
                          target="_blank"
                          rel="noopener noreferrer"
                          class="inline-flex items-center gap-2 rounded-xl border border-sky-400/35 bg-[#152042]/85 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-400/20"
                        >
                          <mat-icon class="text-[16px] text-[#00D4FF]">open_in_new</mat-icon>
                          <span>Abrir directo</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              }

              @case ('jugar') {
                @switch (demo.mechanic) {
                  @case ('hangman_otp') {
                    <div class="space-y-4">
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p class="font-mono-tech text-xs text-[#00D4FF]">
                            Horcado Cibernético · Descifra la defensa
                          </p>
                          <p class="mt-0.5 text-xs text-sky-100/75">{{ demo.hangmanHint }}</p>
                        </div>
                        <span class="font-mono-tech text-xs font-semibold text-[#F472B6]">
                          Intentos restantes: {{ hangmanLives() }} / 6
                        </span>
                      </div>

                      <!-- Masked Word Display -->
                      <div
                        class="flex flex-wrap justify-center gap-2 rounded-xl border border-sky-400/20 bg-[#152042]/75 py-5 px-3"
                      >
                        @for (letter of hangmanChars(); track $index) {
                          <span
                            class="inline-flex h-10 w-9 items-center justify-center rounded-lg border border-sky-400/35 bg-[#0B1122] font-mono-tech text-lg font-bold text-white"
                          >
                            {{ guessedLetters().includes(letter) ? letter : '_' }}
                          </span>
                        }
                      </div>

                      @if (hangmanWon()) {
                        <div
                          class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#00D4FF]/45 bg-[#00D4FF]/10 p-4"
                        >
                          <p class="text-xs font-semibold text-[#00D4FF]">
                            ¡Clave descifrada! Ahora responde el reto final para sumar AIK Score.
                          </p>
                          <button
                            type="button"
                            (click)="innerTab.set('preguntas')"
                            class="rounded-lg bg-[#00D4FF] px-3.5 py-1.5 text-xs font-bold text-[#0F172A]"
                          >
                            Contestar reto
                          </button>
                        </div>
                      } @else if (hangmanLives() <= 0) {
                        <div
                          class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F472B6]/45 bg-[#F472B6]/15 p-4"
                        >
                          <p class="text-xs font-semibold text-[#F9A8D4]">
                            Sesión bloqueada por intentos fallidos. Reinicia para intentar de nuevo.
                          </p>
                          <button
                            type="button"
                            (click)="resetActiveGame()"
                            class="rounded-lg bg-[#F472B6] px-3.5 py-1.5 text-xs font-bold text-[#0F172A] hover:bg-[#F9A8D4]"
                          >
                            Reintentar
                          </button>
                        </div>
                      }

                      <!-- Interactive A-Z Keyboard -->
                      <div class="flex flex-wrap justify-center gap-1.5">
                        @for (char of alphabet; track char) {
                          @let used = guessedLetters().includes(char);
                          <button
                            type="button"
                            [disabled]="used || hangmanWon() || hangmanLives() <= 0"
                            (click)="guessLetter(char)"
                            class="h-8 w-8 rounded-lg border font-mono-tech text-xs font-bold transition-colors disabled:opacity-35"
                            [style.border-color]="
                              used ? 'rgba(56,189,248,0.12)' : 'rgba(56,189,248,0.35)'
                            "
                            [style.background-color]="
                              used ? 'rgba(11,17,34,0.55)' : 'rgba(21,32,66,0.9)'
                            "
                            [class.text-white]="true"
                          >
                            {{ char }}
                          </button>
                        }
                      </div>
                    </div>
                  }

                  @case ('cannon_inflation') {
                    <div class="space-y-4">
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p class="font-mono-tech text-xs text-[#F9A8D4]">
                            Cañón de Flujo de Liquidez · Derriba la inflación
                          </p>
                          <p class="mt-0.5 text-xs text-sky-100/75">
                            Calibra ángulo e impulso productivo para derribar las 3 estructuras de
                            riesgo.
                          </p>
                        </div>
                        <span class="font-mono-tech text-xs font-bold text-[#00D4FF]">
                          Objetivos derribados: {{ cannonHits() }} / 3
                        </span>
                      </div>

                      <!-- 3 Inflation Targets -->
                      <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        @for (target of cannonTargets; track target.id; let tIdx = $index) {
                          @let down = tIdx < cannonHits();
                          <div
                            class="rounded-xl border p-3 text-center transition-colors"
                            [style.border-color]="
                              down ? 'rgba(0,212,255,0.45)' : 'rgba(244,114,182,0.50)'
                            "
                            [style.background-color]="
                              down ? 'rgba(0,212,255,0.1)' : 'rgba(244,114,182,0.12)'
                            "
                          >
                            <mat-icon
                              class="text-[22px]"
                              [style.color]="down ? '#00D4FF' : '#F472B6'"
                            >
                              {{ down ? 'check_circle' : 'local_fire_department' }}
                            </mat-icon>
                            <p class="mt-1 font-display text-xs font-bold text-white">
                              {{ target.label }}
                            </p>
                            <p class="font-mono-tech text-[10px] text-sky-200/70">
                              {{ down ? 'Estabilizado' : 'Objetivo ' + target.idealAngle + '°' }}
                            </p>
                          </div>
                        }
                      </div>

                      <!-- Angle & Capital Sliders -->
                      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div class="rounded-xl border border-sky-400/20 bg-[#152042]/70 p-3">
                          <div class="flex justify-between font-mono-tech text-xs text-white">
                            <label for="cannon-angle">Ángulo de disparo</label>
                            <span class="text-[#00D4FF]">{{ cannonAngle() }}°</span>
                          </div>
                          <input
                            id="cannon-angle"
                            type="range"
                            min="15"
                            max="75"
                            step="5"
                            [value]="cannonAngle()"
                            (input)="onAngleInput($event)"
                            class="mt-2 h-2 w-full cursor-pointer accent-[#00D4FF]"
                          />
                        </div>

                        <div class="rounded-xl border border-sky-400/20 bg-[#152042]/70 p-3">
                          <div class="flex justify-between font-mono-tech text-xs text-white">
                            <label for="cannon-power">Impulso productivo</label>
                            <span class="text-[#F9A8D4]">{{ cannonPower() }}%</span>
                          </div>
                          <input
                            id="cannon-power"
                            type="range"
                            min="30"
                            max="100"
                            step="5"
                            [value]="cannonPower()"
                            (input)="onPowerInput($event)"
                            class="mt-2 h-2 w-full cursor-pointer accent-[#F472B6]"
                          />
                        </div>
                      </div>

                      <div class="flex flex-wrap items-center justify-between gap-3">
                        <p class="text-xs text-sky-100/80">{{ cannonMessage() }}</p>
                        @if (cannonHits() < 3) {
                          <button
                            type="button"
                            (click)="fireCannon()"
                            class="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00D4FF] via-[#7C3AED] to-[#F472B6] px-4 py-2 text-xs font-bold text-[#0F172A]"
                          >
                            <mat-icon class="text-[16px]">rocket_launch</mat-icon>
                            <span>Disparar Flujo</span>
                          </button>
                        } @else {
                          <button
                            type="button"
                            (click)="innerTab.set('preguntas')"
                            class="inline-flex items-center gap-2 rounded-xl bg-[#00D4FF] px-4 py-2 text-xs font-bold text-[#0F172A]"
                          >
                            <span>Ir al reto final</span>
                            <mat-icon class="text-[16px]">arrow_forward</mat-icon>
                          </button>
                        }
                      </div>
                    </div>
                  }

                  @case ('reading_comprehension') {
                    @if (demo.readingPassage; as passage) {
                      <div class="space-y-4">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                          <div class="flex items-center gap-2 font-mono-tech text-xs text-[#00D4FF]">
                            <mat-icon class="text-[16px]">menu_book</mat-icon>
                            <span>Lectura base financiera</span>
                          </div>
                          <span class="font-mono-tech text-xs font-semibold text-[#00D4FF]">
                            Aciertos: {{ readingCorrectCount() }} / {{ passage.questions.length }}
                          </span>
                        </div>

                        <div class="rounded-xl border border-sky-400/20 bg-[#152042]/75 p-4">
                          <h4 class="font-display text-sm font-bold text-white sm:text-base">
                            {{ passage.title }}
                          </h4>
                          <div class="mt-2.5 space-y-2 text-xs leading-relaxed text-[#E6F1FF]/90">
                            @for (p of passage.paragraphs; track p) {
                              <p>{{ p }}</p>
                            }
                          </div>
                        </div>

                        <div class="space-y-3">
                          @for (rq of passage.questions; track rq.id; let rIdx = $index) {
                            @let chosenOpt = readingAnswerMap()[rq.id];
                            <div class="rounded-xl border border-sky-400/20 bg-[#152042]/55 p-3.5">
                              <p class="font-mono-tech text-[11px] text-[#00D4FF]">
                                Pregunta {{ rIdx + 1 }} · {{ rq.level }}
                              </p>
                              <p class="mt-1 text-xs font-semibold text-white">{{ rq.prompt }}</p>
                              <div class="mt-2.5 space-y-1.5">
                                @for (opt of rq.options; track opt.id) {
                                  @let selectedOpt = chosenOpt?.id === opt.id;
                                  <button
                                    type="button"
                                    (click)="answerReadingQuestion(rq.id, opt)"
                                    class="flex w-full items-start justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors"
                                    [style.border-color]="
                                      selectedOpt
                                        ? opt.isCorrect
                                          ? '#00D4FF'
                                          : '#F472B6'
                                        : 'rgba(56,189,248,0.22)'
                                    "
                                    [style.background-color]="
                                      selectedOpt ? 'rgba(0,212,255,0.14)' : 'rgba(11,17,34,0.75)'
                                    "
                                  >
                                    <span class="font-medium text-white">{{ opt.label }}</span>
                                    @if (selectedOpt) {
                                      <mat-icon
                                        class="shrink-0 text-[15px]"
                                        [style.color]="opt.isCorrect ? '#00D4FF' : '#F472B6'"
                                      >
                                        {{ opt.isCorrect ? 'check_circle' : 'error' }}
                                      </mat-icon>
                                    }
                                  </button>
                                }
                              </div>
                              @if (chosenOpt) {
                                <p
                                  class="mt-2 text-[11px] leading-relaxed"
                                  [style.color]="chosenOpt.isCorrect ? '#00D4FF' : '#F9A8D4'"
                                >
                                  {{ chosenOpt.explanation }}
                                </p>
                              }
                            </div>
                          }
                        </div>

                        <div class="flex justify-end">
                          <button
                            type="button"
                            (click)="innerTab.set('preguntas')"
                            class="inline-flex items-center gap-1.5 rounded-xl bg-[#00D4FF] px-4 py-2 text-xs font-bold text-[#0F172A]"
                          >
                            <span>Validar reto final (+35 AIK)</span>
                            <mat-icon class="text-[15px]">arrow_forward</mat-icon>
                          </button>
                        </div>
                      </div>
                    }
                  }

                  @default {
                    <!-- Boss Battle (Demo 01) & Decision Simulators (Demos 04, 06, 07) -->
                    <div class="space-y-4">
                      <div class="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p class="font-mono-tech text-xs text-[#00D4FF]">{{ demo.subtitle }}</p>
                          <p class="mt-0.5 text-xs text-sky-100/80">
                            Ejecuta decisiones tácticas para fortalecer tu posición y responder el
                            reto.
                          </p>
                        </div>
                        <div class="text-right font-mono-tech text-xs">
                          <span class="text-sky-200/65">Estabilidad: </span>
                          <span class="font-bold text-[#00D4FF]">{{ simScore() }}%</span>
                        </div>
                      </div>

                      <!-- Progress Bar -->
                      <div class="h-2.5 w-full overflow-hidden rounded-full bg-sky-400/15">
                        <div
                          class="h-full transition-all duration-200"
                          style="background: linear-gradient(90deg, #00D4FF, #7C3AED, #F472B6);"
                          [style.width.%]="simScore()"
                        ></div>
                      </div>

                      <!-- Action Moves -->
                      <div class="space-y-2.5">
                        @for (move of demo.actionMoves ?? []; track move.id) {
                          @let usedMove = simMovesUsed().includes(move.id);
                          <button
                            type="button"
                            (click)="triggerMove(move)"
                            class="flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-xs transition-colors"
                            [style.border-color]="
                              usedMove
                                ? move.isOptimal
                                  ? '#00D4FF'
                                  : '#F472B6'
                                : 'rgba(56,189,248,0.22)'
                            "
                            [style.background-color]="
                              usedMove ? 'rgba(0,212,255,0.12)' : 'rgba(21,32,66,0.78)'
                            "
                          >
                            <span class="font-semibold text-white">{{ move.label }}</span>
                            <span class="font-mono-tech shrink-0 text-[11px] text-sky-200/75">
                              {{ move.powerDelta > 0 ? '+' + move.powerDelta : move.powerDelta }}%
                            </span>
                          </button>
                        }
                      </div>

                      @if (simLastFeedback(); as fb) {
                        <div
                          class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-400/25 bg-[#152042]/85 p-3.5"
                        >
                          <p class="text-xs text-[#E6F1FF]">{{ fb }}</p>
                          <button
                            type="button"
                            (click)="innerTab.set('preguntas')"
                            class="rounded-lg bg-[#00D4FF] px-3 py-1.5 text-xs font-bold text-[#0F172A] whitespace-nowrap"
                          >
                            Contestar reto
                          </button>
                        </div>
                      }
                    </div>
                  }
                }
              }

              @case ('preguntas') {
                <div class="space-y-4">
                  <p class="font-mono-tech text-xs text-[#F9A8D4]">
                    Validación de criterio · +35 AIK Score
                  </p>
                  <h4 class="font-display text-base font-bold text-white sm:text-lg">
                    {{ demo.question.prompt }}
                  </h4>

                  <div class="space-y-2.5">
                    @for (opt of demo.question.options; track opt.id) {
                      @let picked = answeredDemoMap()[demo.code] === opt.id;
                      <button
                        type="button"
                        (click)="answerDemoQuestion(demo.code, opt.id, opt.isCorrect, opt.explanation)"
                        class="flex w-full items-start justify-between gap-3 rounded-xl border p-3.5 text-left text-xs transition-all sm:text-sm"
                        [style.border-color]="
                          picked
                            ? opt.isCorrect
                              ? '#00D4FF'
                              : '#F472B6'
                            : 'rgba(56,189,248,0.22)'
                        "
                        [style.background-color]="
                          picked ? 'rgba(0,212,255,0.14)' : 'rgba(21,32,66,0.72)'
                        "
                      >
                        <span class="font-medium text-white">{{ opt.label }}</span>
                        <mat-icon
                          class="shrink-0 text-[18px]"
                          [style.color]="
                            picked ? (opt.isCorrect ? '#00D4FF' : '#F472B6') : 'rgba(186,230,253,0.4)'
                          "
                        >
                          {{ picked ? (opt.isCorrect ? 'check_circle' : 'error') : 'radio_button_unchecked' }}
                        </mat-icon>
                      </button>
                    }
                  </div>

                  @if (demoQuestionFeedback()[demo.code]; as qMsg) {
                    <div
                      class="rounded-xl border border-[#00D4FF]/35 bg-[#00D4FF]/10 p-3.5 text-xs leading-relaxed text-[#E6F1FF]"
                    >
                      {{ qMsg }}
                    </div>
                  }
                </div>
              }

              @case ('guia') {
                <div class="space-y-4">
                  <p class="font-mono-tech text-xs text-[#A78BFA]">
                    Guía de misión · {{ demo.category }}
                  </p>
                  <p class="text-sm leading-relaxed text-[#E6F1FF]/85">
                    {{ demo.description }}
                  </p>
                  <div class="flex flex-wrap items-center gap-2 font-mono-tech text-xs text-[#00D4FF]">
                    @for (tag of demo.tags; track tag; let last = $last) {
                      <span>{{ tag }}</span>
                      @if (!last) {
                        <span aria-hidden="true" class="text-white/40">·</span>
                      }
                    }
                  </div>
                  <div class="pt-2">
                    <button
                      type="button"
                      (click)="innerTab.set('jugar')"
                      class="inline-flex items-center gap-2 rounded-xl bg-[#00D4FF] px-4 py-2 text-xs font-bold text-[#0F172A]"
                    >
                      <mat-icon class="text-[16px]">play_arrow</mat-icon>
                      <span>Volver al nivel jugable</span>
                    </button>
                  </div>
                </div>
              }
            }
          </div>

          <!-- Footer summary inside viewport matching screenshot -->
          <div class="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
            <p class="max-w-md text-xs leading-relaxed text-sky-100/70">
              {{ demo.description }}
            </p>
            <div class="flex flex-wrap items-center gap-2 font-mono-tech text-[11px] text-[#00D4FF]">
              @for (tag of demo.tags; track tag; let last = $last) {
                <span>{{ tag }}</span>
                @if (!last) {
                  <span aria-hidden="true" class="text-white/35">·</span>
                }
              }
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Expanded "Abrir aparte / Pantalla completa" Interactive Modal -->
    @if (expandedOpen()) {
      @let modalDemo = activeDemo();
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-2 backdrop-blur-sm sm:p-4 lg:p-6"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="modalDemo.title"
        (click)="onExpandedBackdrop($event)"
        (keydown.escape)="closeExpanded()"
      >
        <div
          class="glass-panel-elevated galactic-frame relative flex h-[95dvh] w-full max-w-[1640px] flex-col overflow-y-auto rounded-2xl border border-sky-400/35 p-4 sm:rounded-3xl sm:p-6 lg:p-8"
        >
          <div class="flex items-start justify-between gap-4 border-b border-sky-400/20 pb-4">
            <div>
              <p class="font-mono-tech text-xs text-[#00D4FF]">
                Modo Enfocado · {{ modalDemo.segmentLabel }} · {{ modalDemo.category }}
              </p>
              <h3 class="mt-1 font-display text-xl font-extrabold text-white sm:text-2xl">
                {{ modalDemo.title }}
              </h3>
            </div>
            <button
              type="button"
              (click)="closeExpanded()"
              aria-label="Cerrar juego ampliado"
              class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-400/10 text-white hover:bg-sky-400/20"
            >
              <mat-icon class="text-[20px]">close</mat-icon>
            </button>
          </div>

          <div class="mt-4 flex flex-1 min-h-0 flex-col space-y-4">
            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                (click)="innerTab.set('en_vivo')"
                class="rounded-xl px-4 py-2 text-xs font-bold"
                [class.bg-[#00D4FF]]="innerTab() === 'en_vivo'"
                [class.text-[#0F172A]]="innerTab() === 'en_vivo'"
                [class.bg-sky-400/10]="innerTab() !== 'en_vivo'"
                [class.text-white]="innerTab() !== 'en_vivo'"
              >
                Juego en Vivo
              </button>
              <button
                type="button"
                (click)="innerTab.set('jugar')"
                class="rounded-xl px-4 py-2 text-xs font-bold"
                [class.bg-[#7C3AED]]="innerTab() === 'jugar'"
                [class.text-white]="innerTab() === 'jugar'"
                [class.bg-sky-400/10]="innerTab() !== 'jugar'"
                [class.text-white]="innerTab() !== 'jugar'"
              >
                Práctica Rápida
              </button>
              <button
                type="button"
                (click)="innerTab.set('preguntas')"
                class="rounded-xl px-4 py-2 text-xs font-bold"
                [class.bg-[#F472B6]]="innerTab() === 'preguntas'"
                [class.text-[#0F172A]]="innerTab() === 'preguntas'"
                [class.bg-sky-400/10]="innerTab() !== 'preguntas'"
                [class.text-white]="innerTab() !== 'preguntas'"
              >
                Contestar Reto (+35 AIK)
              </button>
              <a
                [href]="modalDemo.gameUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-sky-400/30 px-4 py-2 text-xs font-semibold text-[#00D4FF] hover:bg-sky-400/10"
              >
                <span>Abrir directo</span>
                <mat-icon class="text-[16px]">open_in_new</mat-icon>
              </a>
            </div>

            <div class="flex flex-1 min-h-0 flex-col rounded-2xl border border-sky-400/20 bg-[#101933]/90 p-3 sm:p-5">
              @if (innerTab() === 'en_vivo') {
                @if (iframeVisible()) {
                  <div
                    #modalStageBox
                    class="relative flex min-h-[58dvh] w-full flex-1 items-center justify-center overflow-hidden rounded-xl border border-sky-400/25 bg-[#0B1122]"
                  >
                    <div
                      class="relative shrink-0 overflow-hidden"
                      [style.width.px]="modalStageMetrics().scaledWidth"
                      [style.height.px]="modalStageMetrics().scaledHeight"
                    >
                      <div
                        class="origin-top-left"
                        [style.width.px]="virtualWidth"
                        [style.height.px]="virtualHeight"
                        [style.transform]="'scale(' + modalStageMetrics().scale + ')'"
                      >
                        <iframe
                          [src]="safeGameUrl()"
                          [title]="modalDemo.title"
                          allow="autoplay; fullscreen"
                          class="block h-full w-full border-0"
                        ></iframe>
                      </div>
                    </div>
                  </div>
                }
              } @else if (innerTab() === 'preguntas') {
                <div class="space-y-4">
                  <p class="font-display text-base font-bold text-white">
                    {{ modalDemo.question.prompt }}
                  </p>
                  <div class="space-y-2.5">
                    @for (opt of modalDemo.question.options; track opt.id) {
                      <button
                        type="button"
                        (click)="
                          answerDemoQuestion(modalDemo.code, opt.id, opt.isCorrect, opt.explanation)
                        "
                        class="flex w-full items-center justify-between gap-3 rounded-xl border border-sky-400/25 bg-[#152042]/75 p-4 text-left text-sm text-white hover:border-[#00D4FF]"
                      >
                        <span>{{ opt.label }}</span>
                      </button>
                    }
                  </div>
                  @if (demoQuestionFeedback()[modalDemo.code]; as qMsg) {
                    <p class="rounded-xl border border-[#00D4FF]/40 bg-[#00D4FF]/10 p-3 text-xs text-[#00D4FF]">
                      {{ qMsg }}
                    </p>
                  }
                </div>
              } @else {
                <div class="space-y-4">
                  <p class="text-sm text-sky-100/85">{{ modalDemo.description }}</p>
                  @if (modalDemo.mechanic === 'hangman_otp') {
                    <p class="font-mono-tech text-xs text-[#00D4FF]">
                      Palabra de seguridad: {{ modalDemo.hangmanHint }}
                    </p>
                    <div class="flex flex-wrap gap-2">
                      @for (letter of hangmanChars(); track $index) {
                        <span
                          class="inline-flex h-10 w-9 items-center justify-center rounded-lg border border-sky-400/35 bg-[#152042] font-mono-tech text-lg font-bold text-white"
                        >
                          {{ guessedLetters().includes(letter) ? letter : '_' }}
                        </span>
                      }
                    </div>
                    <div class="flex flex-wrap gap-1.5">
                      @for (char of alphabet; track char) {
                        <button
                          type="button"
                          [disabled]="guessedLetters().includes(char) || hangmanWon() || hangmanLives() <= 0"
                          (click)="guessLetter(char)"
                          class="h-8 w-8 rounded-lg border border-sky-400/30 bg-[#152042] font-mono-tech text-xs font-bold text-white disabled:opacity-35"
                        >
                          {{ char }}
                        </button>
                      }
                    </div>
                  } @else if (modalDemo.mechanic === 'cannon_inflation') {
                    <p class="font-mono-tech text-xs text-[#F9A8D4]">
                      Objetivos derribados: {{ cannonHits() }} / 3 · {{ cannonMessage() }}
                    </p>
                    <button
                      type="button"
                      (click)="fireCannon()"
                      class="rounded-xl bg-[#00D4FF] px-4 py-2 text-xs font-bold text-[#0F172A]"
                    >
                      Disparar Flujo ({{ cannonAngle() }}° · {{ cannonPower() }}%)
                    </button>
                  } @else if (modalDemo.mechanic === 'reading_comprehension' && modalDemo.readingPassage) {
                    @let modalPassage = modalDemo.readingPassage;
                    <div class="space-y-4">
                      <div class="rounded-xl border border-sky-400/20 bg-[#152042]/75 p-4">
                        <h4 class="font-display text-sm font-bold text-white">
                          {{ modalPassage.title }}
                        </h4>
                        <div class="mt-2 space-y-2 text-xs leading-relaxed text-[#E6F1FF]/90">
                          @for (p of modalPassage.paragraphs; track p) {
                            <p>{{ p }}</p>
                          }
                        </div>
                      </div>
                      @for (rq of modalPassage.questions; track rq.id; let rIdx = $index) {
                        @let chosenOpt = readingAnswerMap()[rq.id];
                        <div class="rounded-xl border border-sky-400/20 bg-[#152042]/55 p-3.5">
                          <p class="font-mono-tech text-[11px] text-[#00D4FF]">
                            Pregunta {{ rIdx + 1 }} · {{ rq.level }}
                          </p>
                          <p class="mt-1 text-xs font-semibold text-white">{{ rq.prompt }}</p>
                          <div class="mt-2 space-y-1.5">
                            @for (opt of rq.options; track opt.id) {
                              <button
                                type="button"
                                (click)="answerReadingQuestion(rq.id, opt)"
                                class="block w-full rounded-lg border px-3 py-2 text-left text-xs font-medium text-white"
                                [style.border-color]="
                                  chosenOpt?.id === opt.id
                                    ? opt.isCorrect
                                      ? '#00D4FF'
                                      : '#F472B6'
                                    : 'rgba(56,189,248,0.22)'
                                "
                              >
                                {{ opt.label }}
                              </button>
                            }
                          </div>
                          @if (chosenOpt) {
                            <p
                              class="mt-2 text-[11px]"
                              [style.color]="chosenOpt.isCorrect ? '#00D4FF' : '#F9A8D4'"
                            >
                              {{ chosenOpt.explanation }}
                            </p>
                          }
                        </div>
                      }
                    </div>
                  } @else {
                    <p class="font-mono-tech text-xs text-[#00D4FF]">
                      Estabilidad actual: {{ simScore() }}%
                    </p>
                    <div class="space-y-2">
                      @for (move of modalDemo.actionMoves ?? []; track move.id) {
                        <button
                          type="button"
                          (click)="triggerMove(move)"
                          class="block w-full rounded-xl border border-sky-400/25 bg-[#152042]/75 p-3 text-left text-xs font-semibold text-white hover:border-[#00D4FF]"
                        >
                          {{ move.label }}
                        </button>
                      }
                    </div>
                    @if (simLastFeedback(); as fb) {
                      <p class="text-xs text-[#00D4FF]">{{ fb }}</p>
                    }
                  }
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class DemosShowcase {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly inlineStageBox = viewChild<ElementRef<HTMLElement>>('inlineStageBox');
  private readonly modalStageBox = viewChild<ElementRef<HTMLElement>>('modalStageBox');

  readonly openDemo = output<{track: AgeTrackId; node: NodeKind}>();
  readonly demoAikEarned = output<number>();

  readonly catalogoUrl = CATALOGO_BASE_URL;
  readonly alphabet = ALPHABET;
  readonly virtualWidth = VIRTUAL_GAME_WIDTH;
  readonly virtualHeight = VIRTUAL_GAME_HEIGHT;
  readonly cannonTargets = [
    {id: 't1', label: 'IPC 24%', idealAngle: 35},
    {id: 't2', label: 'Gasto Improductivo', idealAngle: 45},
    {id: 't3', label: 'Deuda Cara', idealAngle: 55},
  ];

  readonly filter = signal<'todos' | 'adolescentes' | 'adultos'>('todos');
  readonly activeCode = signal<string>('01');
  readonly innerTab = signal<DemoTab>('en_vivo');
  readonly expandedOpen = signal<boolean>(false);
  readonly copiedFlag = signal<boolean>(false);
  readonly iframeVisible = signal<boolean>(true);
  readonly inlineStageWidth = signal<number>(960);
  readonly modalStageSize = signal<{width: number; height: number}>({width: 1280, height: 800});

  readonly inlineStageMetrics = computed(() =>
    computeScaledIframeViewport(
      this.inlineStageWidth(),
      Math.round((this.inlineStageWidth() * this.virtualHeight) / this.virtualWidth),
      'fit-width',
      this.virtualWidth,
      this.virtualHeight,
    ),
  );

  readonly modalStageMetrics = computed(() =>
    computeScaledIframeViewport(
      this.modalStageSize().width,
      this.modalStageSize().height,
      'contain',
      this.virtualWidth,
      this.virtualHeight,
    ),
  );

  constructor() {
    effect((onCleanup) => {
      const el = this.inlineStageBox()?.nativeElement;
      if (!el || !isPlatformBrowser(this.platformId)) {
        return;
      }
      const updateWidth = () => {
        const w = el.getBoundingClientRect().width;
        if (w > 0) {
          this.inlineStageWidth.set(w);
        }
      };
      updateWidth();
      if (typeof ResizeObserver === 'undefined') {
        return;
      }
      const observer = new ResizeObserver(updateWidth);
      observer.observe(el);
      onCleanup(() => observer.disconnect());
    });

    effect((onCleanup) => {
      const el = this.modalStageBox()?.nativeElement;
      if (!el || !isPlatformBrowser(this.platformId)) {
        return;
      }
      const updateBox = () => {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          this.modalStageSize.set({width: rect.width, height: rect.height});
        }
      };
      updateBox();
      if (typeof ResizeObserver === 'undefined') {
        return;
      }
      const observer = new ResizeObserver(updateBox);
      observer.observe(el);
      onCleanup(() => observer.disconnect());
    });
  }

  // Interactive mini-game states
  readonly guessedLetters = signal<string[]>([]);
  readonly hangmanLives = signal<number>(6);
  readonly cannonAngle = signal<number>(45);
  readonly cannonPower = signal<number>(75);
  readonly cannonHits = signal<number>(0);
  readonly cannonMessage = signal<string>('Ajusta los controles y dispara el flujo productivo.');
  readonly simScore = signal<number>(50);
  readonly simMovesUsed = signal<string[]>([]);
  readonly simLastFeedback = signal<string>('');
  readonly readingAnswerMap = signal<
    Record<string, {id: string; isCorrect: boolean; explanation: string}>
  >({});
  readonly answeredDemoMap = signal<Record<string, string>>({});
  readonly demoQuestionFeedback = signal<Record<string, string>>({});
  readonly rewardedDemos = signal<string[]>([]);

  readonly adolescentesDemos = computed(() => {
    const f = this.filter();
    if (f === 'adultos') {
      return [];
    }
    return PLAYABLE_DEMOS_DATA.filter((d) => d.segment === 'adolescentes');
  });

  readonly adultosDemos = computed(() => {
    const f = this.filter();
    if (f === 'adolescentes') {
      return [];
    }
    return PLAYABLE_DEMOS_DATA.filter((d) => d.segment === 'adultos');
  });

  readonly combinedFilteredDemos = computed(() => {
    const f = this.filter();
    if (f === 'adolescentes') {
      return PLAYABLE_DEMOS_DATA.filter((d) => d.segment === 'adolescentes');
    }
    if (f === 'adultos') {
      return PLAYABLE_DEMOS_DATA.filter((d) => d.segment === 'adultos');
    }
    return PLAYABLE_DEMOS_DATA;
  });

  readonly activeDemo = computed<PlayableDemoSpec>(
    () => PLAYABLE_DEMOS_DATA.find((d) => d.code === this.activeCode()) ?? PLAYABLE_DEMOS_DATA[0],
  );

  readonly safeGameUrl = computed(() =>
    this.sanitizer.bypassSecurityTrustResourceUrl(this.activeDemo().gameUrl),
  );

  readonly readingCorrectCount = computed(() => {
    const questions = this.activeDemo().readingPassage?.questions ?? [];
    const answers = this.readingAnswerMap();
    return questions.filter((q) => answers[q.id]?.isCorrect).length;
  });

  readonly hangmanChars = computed(() => (this.activeDemo().hangmanWord ?? 'CIFRADO').split(''));

  readonly hangmanWon = computed(() => {
    const wordChars = this.hangmanChars();
    const guessed = this.guessedLetters();
    return wordChars.length > 0 && wordChars.every((ch) => guessed.includes(ch));
  });

  setFilter(next: 'todos' | 'adolescentes' | 'adultos'): void {
    this.filter.set(next);
    if (next === 'adolescentes' && this.activeDemo().segment !== 'adolescentes') {
      this.selectDemo('01', 'en_vivo');
    } else if (next === 'adultos' && this.activeDemo().segment !== 'adultos') {
      this.selectDemo('05', 'en_vivo');
    }
  }

  selectDemo(code: string, targetTab: DemoTab = 'en_vivo'): void {
    this.activeCode.set(code);
    this.innerTab.set(targetTab);
    this.resetActiveGame();
  }

  prevDemo(): void {
    const idx = PLAYABLE_DEMOS_DATA.findIndex((d) => d.code === this.activeCode());
    const nextIdx = (idx - 1 + PLAYABLE_DEMOS_DATA.length) % PLAYABLE_DEMOS_DATA.length;
    this.selectDemo(PLAYABLE_DEMOS_DATA[nextIdx].code, this.innerTab());
  }

  nextDemo(): void {
    const idx = PLAYABLE_DEMOS_DATA.findIndex((d) => d.code === this.activeCode());
    const nextIdx = (idx + 1) % PLAYABLE_DEMOS_DATA.length;
    this.selectDemo(PLAYABLE_DEMOS_DATA[nextIdx].code, this.innerTab());
  }

  resetActiveGame(): void {
    this.guessedLetters.set([]);
    this.hangmanLives.set(6);
    this.cannonHits.set(0);
    this.cannonMessage.set('Ajusta los controles y dispara el flujo productivo.');
    this.simScore.set(50);
    this.simMovesUsed.set([]);
    this.simLastFeedback.set('');
    this.readingAnswerMap.set({});
    this.iframeVisible.set(false);
    setTimeout(() => this.iframeVisible.set(true), 40);
  }

  answerReadingQuestion(
    questionId: string,
    opt: {id: string; isCorrect: boolean; explanation: string},
  ): void {
    this.readingAnswerMap.update((map) => ({...map, [questionId]: opt}));
  }

  copyShareText(): void {
    const d = this.activeDemo();
    const text = `${d.title}: ${d.gameUrl}`;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
    }
    this.copiedFlag.set(true);
    setTimeout(() => this.copiedFlag.set(false), 1800);
  }

  openExpanded(): void {
    this.expandedOpen.set(true);
  }

  closeExpanded(): void {
    this.expandedOpen.set(false);
  }

  onExpandedBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeExpanded();
    }
  }

  launchInNodeDrawer(): void {
    const d = this.activeDemo();
    this.closeExpanded();
    this.openDemo.emit({track: d.targetTrack, node: d.targetNode});
  }

  guessLetter(char: string): void {
    if (this.guessedLetters().includes(char) || this.hangmanLives() <= 0 || this.hangmanWon()) {
      return;
    }
    this.guessedLetters.update((list) => [...list, char]);
    if (!this.hangmanChars().includes(char)) {
      this.hangmanLives.update((l) => Math.max(0, l - 1));
    }
  }

  onAngleInput(event: Event): void {
    const el = event.target as HTMLInputElement;
    this.cannonAngle.set(Number(el.value));
  }

  onPowerInput(event: Event): void {
    const el = event.target as HTMLInputElement;
    this.cannonPower.set(Number(el.value));
  }

  fireCannon(): void {
    const currentHits = this.cannonHits();
    if (currentHits >= 3) {
      return;
    }
    const power = this.cannonPower();
    const angle = this.cannonAngle();
    if (power >= 45 && angle >= 20 && angle <= 70) {
      const next = currentHits + 1;
      this.cannonHits.set(next);
      this.cannonMessage.set(
        next === 3
          ? '¡Todas las estructuras inflacionarias neutralizadas! Pasa al reto final.'
          : `Impacto certero (${next}/3). Sigue calibrando el flujo productivo.`,
      );
    } else {
      this.cannonMessage.set('Impulso insuficiente. Sube el impulso sobre 45% y ajusta el ángulo.');
    }
  }

  triggerMove(move: PlayableActionMove): void {
    this.simScore.update((s) => Math.max(0, Math.min(100, s + move.powerDelta)));
    if (!this.simMovesUsed().includes(move.id)) {
      this.simMovesUsed.update((list) => [...list, move.id]);
    }
    this.simLastFeedback.set(move.effectText);
  }

  answerDemoQuestion(
    code: string,
    optionId: string,
    isCorrect: boolean,
    explanation: string,
  ): void {
    this.answeredDemoMap.update((map) => ({...map, [code]: optionId}));
    if (isCorrect) {
      const alreadyRewarded = this.rewardedDemos().includes(code);
      if (!alreadyRewarded) {
        this.rewardedDemos.update((list) => [...list, code]);
        this.demoAikEarned.emit(35);
      }
      this.demoQuestionFeedback.update((map) => ({
        ...map,
        [code]: alreadyRewarded ? explanation : `${explanation} (+35 AIK Score sumados)`,
      }));
    } else {
      this.demoQuestionFeedback.update((map) => ({
        ...map,
        [code]: explanation,
      }));
    }
  }
}
