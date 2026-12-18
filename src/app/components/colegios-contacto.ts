import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {AgeTrackId} from '../data/age-tracks.data';

type GlobalEventId = 'base' | 'inflacion' | 'phishing' | 'cambiario';

interface GlobalEventScenario {
  id: GlobalEventId;
  label: string;
  headline: string;
  impactNote: string;
  scores: [number, number, number, number, number]; // Ciberdefensa, Liquidez, Control Riesgo, Econ. Digital, Racha
}

const GLOBAL_EVENTS: GlobalEventScenario[] = [
  {
    id: 'base',
    label: 'Línea Base',
    headline: 'Cohorte estable en entrenamiento semanal',
    impactNote: 'Métricas equilibradas antes de aplicar estrés macroeconómico o cibernético.',
    scores: [82, 76, 79, 85, 88],
  },
  {
    id: 'inflacion',
    label: 'Inflación Repentina',
    headline: 'Simulacro Activo: Inflación Repentina (+18% IPC)',
    impactNote: 'Exige reajustar precios de reposición y proteger reservas líquidas sin endeudarse.',
    scores: [82, 54, 61, 78, 84],
  },
  {
    id: 'phishing',
    label: 'Phishing Masivo',
    headline: 'Simulacro Activo: Oleada de Secuestro OTP',
    impactNote: 'Evalúa detección de dominios falsos y cero entregas de códigos de 6 dígitos.',
    scores: [58, 76, 65, 72, 86],
  },
  {
    id: 'cambiario',
    label: 'Shock Cambiario',
    headline: 'Simulacro Activo: Brecha y Tasas Bimonetarias',
    impactNote: 'Mide control de caja operativa, conciliación digital y pausa preventiva (>20%).',
    scores: [80, 52, 56, 74, 83],
  },
];

const RADAR_AXES = [
  'Ciberdefensa',
  'Liquidez',
  'Control Riesgo',
  'Econ. Digital',
  'Racha',
];

@Component({
  selector: 'app-colegios-contacto',
  imports: [ReactiveFormsModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Section 04: Colegios y Patrocinadores -->
    <section id="colegios" class="mx-auto w-full max-w-[1680px] px-3.5 pb-4 sm:px-6 md:px-8 lg:px-10 lg:pb-5 xl:px-14">
      <div class="max-w-2xl space-y-1">
        <p class="font-mono-tech text-[10.5px] tracking-wide text-[#00D4FF] sm:text-xs">
          04 · Colegios y Patrocinadores
        </p>
        <h2
          class="font-display font-extrabold tracking-tight"
          style="font-size: clamp(1.3rem, 2.7vw, 2.1rem); line-height: 1.1;"
        >
          <span class="text-white">Infraestructura medible para </span>
          <span
            class="bg-gradient-to-r from-[#00D4FF] via-[#60A5FA] via-[#A78BFA] to-[#F472B6] bg-clip-text text-transparent sm:block"
          >
            aulas y marcas con propósito
          </span>
        </h2>
        <p class="text-[11px] leading-snug text-[#E6F1FF]/80 sm:text-xs">
          Supervisa competencias por cohorte, activa simulacros globales en vivo y detecta fortalezas y riesgos por aula en tiempo real.
        </p>
      </div>

      <!-- Mobile (<lg) 2-Tab Switcher so each view fits cleanly -->
      <div
        class="mt-2.5 grid grid-cols-2 gap-1 rounded-xl border border-[#7C3AED]/30 bg-[#0B1122]/85 p-1 lg:hidden"
        role="tablist"
        aria-label="Vistas institucionales"
      >
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="mobileColegiosTab() === 'radar'"
          (click)="selectMobileColegiosTab('radar')"
          class="rounded-lg px-2 py-1.5 text-[11px] font-bold whitespace-nowrap transition-colors"
          [style.background-color]="mobileColegiosTab() === 'radar' ? 'rgba(124,58,237,0.32)' : 'transparent'"
          [style.color]="mobileColegiosTab() === 'radar' ? '#FFFFFF' : 'rgba(230,241,255,0.72)'"
        >
          Radar Aula
        </button>
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="mobileColegiosTab() === 'aliados'"
          (click)="selectMobileColegiosTab('aliados')"
          class="rounded-lg px-2 py-1.5 text-[11px] font-bold whitespace-nowrap transition-colors"
          [style.background-color]="mobileColegiosTab() === 'aliados' ? 'rgba(244,114,182,0.24)' : 'transparent'"
          [style.color]="mobileColegiosTab() === 'aliados' ? '#F9A8D4' : 'rgba(230,241,255,0.72)'"
        >
          Institucional
        </button>
      </div>

      <!-- Institutional Interactive Hub: Radar de Competencias + Simulacro Global -->
      <div class="mt-3 lg:mt-4">
        <div
          [class]="(mobileColegiosTab() !== 'radar' ? 'max-lg:hidden ' : '') + 'glass-panel galactic-frame rounded-2xl border border-[#7C3AED]/30 p-3 sm:p-4'"
        >
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
            <div>
              <p class="font-mono-tech text-[10.5px] text-[#A78BFA]">
                Panel Docente · Radar de Competencias
              </p>
              <h3 class="mt-0.5 font-display text-sm font-bold text-white sm:text-base">
                {{ activeEvent().headline }}
              </h3>
            </div>
            <span class="font-mono-tech text-[11px] font-semibold text-[#00D4FF]">
              Promedio: {{ cohortAverage() }} / 100
            </span>
          </div>

          <!-- Global Event Simulator Triggers -->
          <div class="mt-2.5">
            <p class="font-mono-tech text-[10px] text-sky-200/70">
              Simulacro de eventos globales en el aula:
            </p>
            <div class="mt-1.5 flex flex-wrap gap-1.5" role="tablist" aria-label="Simulacro de eventos globales">
              @for (ev of globalEvents; track ev.id) {
                @let active = activeEventId() === ev.id;
                <button
                  type="button"
                  role="tab"
                  [attr.aria-selected]="active"
                  (click)="selectGlobalEvent(ev.id)"
                  class="rounded-xl border px-2.5 py-1 text-[10.5px] font-semibold whitespace-nowrap transition-colors sm:text-xs"
                  [style.border-color]="active ? '#F472B6' : 'rgba(255,255,255,0.16)'"
                  [style.background-color]="active ? 'rgba(244,114,182,0.2)' : 'rgba(16,25,51,0.85)'"
                  [style.color]="active ? '#F9A8D4' : '#E6F1FF'"
                >
                  {{ ev.label }}
                </button>
              }
            </div>
          </div>

          <!-- Radar SVG + Axis Breakdown -->
          <div class="mt-3 grid grid-cols-1 items-center gap-3 sm:grid-cols-12">
            <div class="flex justify-center sm:col-span-6">
              <svg
                viewBox="0 0 260 240"
                class="h-36 w-40 sm:h-36 sm:w-44 lg:h-40 lg:w-44"
                role="img"
                aria-label="Radar de competencias de la cohorte"
              >
                <!-- Concentric radar rings -->
                @for (ring of [0.33, 0.66, 1]; track ring) {
                  <polygon
                    [attr.points]="ringPolygon(ring)"
                    fill="none"
                    stroke="rgba(255,255,255,0.14)"
                    stroke-width="1"
                  />
                }
                <!-- Axes lines -->
                @for (pt of outerAxisPoints(); track pt.label) {
                  <line
                    x1="130"
                    y1="120"
                    [attr.x2]="pt.x"
                    [attr.y2]="pt.y"
                    stroke="rgba(255,255,255,0.12)"
                    stroke-width="1"
                  />
                }
                <!-- Active Cohort Polygon -->
                <polygon
                  [attr.points]="dataPolygon()"
                  fill="rgba(124, 58, 237, 0.30)"
                  stroke="#00D4FF"
                  stroke-width="2"
                />
                <!-- Vertex markers & labels -->
                @for (v of dataVertices(); track v.label) {
                  <circle [attr.cx]="v.x" [attr.cy]="v.y" r="4" fill="#F472B6" />
                  <text
                    [attr.x]="v.lx"
                    [attr.y]="v.ly"
                    text-anchor="middle"
                    fill="#E6F1FF"
                    font-size="9.5"
                    font-family="JetBrains Mono, monospace"
                  >
                    {{ v.label }}
                  </text>
                }
              </svg>
            </div>

            <div class="space-y-1.5 sm:col-span-6">
              <p class="text-[11px] leading-snug text-sky-100/80">{{ activeEvent().impactNote }}</p>
              @for (axis of axisItems(); track axis.name) {
                <div class="space-y-0.5">
                  <div class="flex justify-between font-mono-tech text-[10.5px]">
                    <span class="text-white">{{ axis.name }}</span>
                    <span [style.color]="axis.score < 65 ? '#F9A8D4' : '#00D4FF'">
                      {{ axis.score }}%
                    </span>
                  </div>
                  <div class="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      class="h-full rounded-full transition-all duration-200"
                      [style.width.%]="axis.score"
                      [style.background-color]="axis.score < 65 ? '#F472B6' : '#00D4FF'"
                    ></div>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      </div>

      <!-- Two Institutional Value Cards -->
      <div
        [class]="(mobileColegiosTab() !== 'aliados' ? 'max-lg:hidden ' : '') + 'mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:mt-4 lg:gap-4'"
      >
        <!-- Card 1: Colegios -->
        <article
          class="glass-panel flex flex-col justify-between rounded-2xl border border-[#7C3AED]/30 p-3 sm:p-4"
        >
          <div>
            <div class="flex items-center justify-between gap-3">
              <p class="font-mono-tech text-[10.5px] text-sky-200/70">Para Instituciones Educativas</p>
              <mat-icon class="text-[18px] text-[#A78BFA]">school</mat-icon>
            </div>

            <h3 class="mt-1 font-display text-base font-bold text-white sm:text-lg">Colegios</h3>
            <p class="mt-1 text-[11px] leading-snug text-[#E6F1FF]/80 sm:text-xs">
              Supervisa secciones completas sin carga operativa extra, detectando fortalezas y riesgos a tiempo.
            </p>

            <ul class="mt-2 space-y-1 border-t border-white/10 pt-2 text-[11px] text-[#E6F1FF]/85 sm:text-xs">
              <li class="flex items-start gap-1.5">
                <mat-icon class="mt-0.5 shrink-0 text-[14px] text-[#A78BFA]">check</mat-icon>
                <span>Progreso por aula, cohorte y evolución del AIK Score</span>
              </li>
              <li class="flex items-start gap-1.5">
                <mat-icon class="mt-0.5 shrink-0 text-[14px] text-[#A78BFA]">check</mat-icon>
                <span>Retos grupales de ahorro, phishing e higiene digital</span>
              </li>
              <li class="flex items-start gap-1.5">
                <mat-icon class="mt-0.5 shrink-0 text-[14px] text-[#A78BFA]">check</mat-icon>
                <span>Reportes claros para coordinación y comités de padres</span>
              </li>
            </ul>
          </div>

          <div class="mt-3 border-t border-white/10 pt-2.5">
            <button
              type="button"
              (click)="selectRoleAndScroll('Director / Docente de Colegio')"
              class="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-3 py-1.5 text-[11px] font-bold text-white whitespace-nowrap transition-opacity hover:opacity-95"
            >
              <span>Solicitar piloto para colegio</span>
              <mat-icon class="text-[15px]">arrow_forward</mat-icon>
            </button>
          </div>
        </article>

        <!-- Card 2: Patrocinadores -->
        <article
          class="glass-panel flex flex-col justify-between rounded-2xl border border-[#00D4FF]/30 p-3 sm:p-4"
        >
          <div>
            <div class="flex items-center justify-between gap-3">
              <p class="font-mono-tech text-[10.5px] text-sky-200/70">Para Banca, Fintech y RSE</p>
              <mat-icon class="text-[18px] text-[#00D4FF]">workspace_premium</mat-icon>
            </div>

            <h3 class="mt-1 font-display text-base font-bold text-white sm:text-lg">Patrocinadores</h3>
            <p class="mt-1 text-[11px] leading-snug text-[#E6F1FF]/80 sm:text-xs">
              Patrocina un colegio en nivel Bronce, Plata u Oro y otorga becas directas a instituciones educativas.
            </p>

            <ul class="mt-2 space-y-1 border-t border-white/10 pt-2 text-[11px] text-[#E6F1FF]/85 sm:text-xs">
              <li class="flex items-start gap-1.5">
                <mat-icon class="mt-0.5 shrink-0 text-[14px] text-[#00D4FF]">check</mat-icon>
                <span>Planes Bronce (1 aula), Plata (cohorte) y Oro (plantel completo)</span>
              </li>
              <li class="flex items-start gap-1.5">
                <mat-icon class="mt-0.5 shrink-0 text-[14px] text-[#00D4FF]">check</mat-icon>
                <span>Asignación directa de beca a una institución educativa con folio QR</span>
              </li>
              <li class="flex items-start gap-1.5">
                <mat-icon class="mt-0.5 shrink-0 text-[14px] text-[#00D4FF]">check</mat-icon>
                <span>Métricas auditables de impacto ESG y prevención financiera</span>
              </li>
            </ul>
          </div>

          <div class="mt-3 border-t border-white/10 pt-2.5">
            <button
              type="button"
              (click)="selectRoleAndScroll('Representante RSE / Patrocinador')"
              class="inline-flex items-center gap-1.5 rounded-xl bg-[#00D4FF] px-3 py-1.5 text-[11px] font-bold text-[#0F172A] whitespace-nowrap transition-opacity hover:opacity-95"
            >
              <span>Patrocinar un colegio ahora</span>
              <mat-icon class="text-[15px]">arrow_forward</mat-icon>
            </button>
          </div>
        </article>
      </div>
    </section>

    <!-- Section: Contacto Directo WhatsApp -->
    <section id="contacto" class="mx-auto w-full max-w-[1680px] px-3.5 pb-6 sm:px-6 md:px-8 lg:px-10 lg:pb-10 xl:px-14">
      <div
        class="glass-panel galactic-frame rounded-2xl border border-white/15 p-3 sm:rounded-3xl sm:p-5 lg:p-6"
      >
        <div class="grid grid-cols-1 gap-3 md:grid-cols-12 lg:gap-6">
          <!-- Left Column: Institutional Details & WhatsApp -->
          <div class="space-y-2.5 md:col-span-5">
            <div class="space-y-1">
              <p class="flex items-center gap-1.5 font-mono-tech text-[10.5px] tracking-wide text-[#00D4FF] sm:text-xs">
                <mat-icon class="text-[14px]">chat_bubble_outline</mat-icon>
                <span>Atención Directa · WhatsApp</span>
              </p>
              <h2
                class="font-display text-2xl font-extrabold bg-gradient-to-r from-[#00D4FF] via-[#60A5FA] via-[#A78BFA] to-[#F472B6] bg-clip-text text-transparent sm:text-3xl"
              >
                Contacto
              </h2>
              <p class="text-[11px] leading-snug text-[#E6F1FF]/80 sm:text-xs">
                Atención directa para Directores de Planteles, Comités de Padres, RSE y Fundaciones Educativas.
              </p>
            </div>

            <div class="space-y-1.5 text-[11px] text-sky-100/80 sm:space-y-2 sm:text-xs">
              <div class="flex items-center gap-2.5">
                <span
                  class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#7C3AED]/35 bg-[#7C3AED]/15 sm:h-8 sm:w-8"
                >
                  <mat-icon class="text-[16px] text-[#A78BFA]">badge</mat-icon>
                </span>
                <span>
                  <strong class="text-white">AIK SOLUCIONES ESTRATEGICAS, C.A.</strong> · RIF: J-50807601-0
                </span>
              </div>

              <div class="flex items-center gap-2.5">
                <span
                  class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#F472B6]/40 bg-[#F472B6]/15 sm:h-8 sm:w-8"
                >
                  <mat-icon class="text-[16px] text-[#F9A8D4]">location_on</mat-icon>
                </span>
                <span>Caracas, Venezuela · Cobertura Nacional</span>
              </div>

              <div class="flex items-center gap-2.5">
                <span
                  class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#00D4FF]/35 bg-[#00D4FF]/15 sm:h-8 sm:w-8"
                >
                  <mat-icon class="text-[16px] text-[#00D4FF]">lock</mat-icon>
                </span>
                <span>Resguardo de Datos Estudiantiles (LOPNNA Compliant)</span>
              </div>
            </div>

            <div class="space-y-2">
              <a
                href="https://wa.me/584265425290"
                target="_blank"
                rel="noopener noreferrer"
                class="flex items-center justify-between gap-3 rounded-xl border border-white/20 bg-[#101933]/85 px-3.5 py-2 transition-colors hover:border-[#00D4FF]/60 sm:py-2.5"
              >
                <div class="flex items-center gap-2.5">
                  <span
                    class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#00D4FF] via-[#2563EB] via-[#7C3AED] to-[#F472B6]"
                  >
                    <mat-icon class="text-[17px] text-white">chat</mat-icon>
                  </span>
                  <div>
                    <p class="font-mono-tech text-[10px] text-sky-200/70">
                      Contáctanos · WhatsApp Oficial
                    </p>
                    <p class="font-mono-tech text-xs font-bold text-white sm:text-sm">+58 426-5425290</p>
                  </div>
                </div>
                <mat-icon class="text-[16px] text-[#00D4FF]">arrow_forward</mat-icon>
              </a>

              <div class="grid grid-cols-2 gap-2">
                <a
                  href="https://aiksoluciones.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="flex items-center justify-between gap-1.5 rounded-xl border border-white/15 bg-[#101933]/85 px-2.5 py-2 transition-colors hover:border-[#7C3AED]/60 sm:px-3"
                >
                  <div class="flex min-w-0 items-center gap-2">
                    <span
                      class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#7C3AED]/35 bg-[#7C3AED]/15"
                    >
                      <mat-icon class="text-[15px] text-[#A78BFA]">language</mat-icon>
                    </span>
                    <div class="min-w-0">
                      <p class="font-mono-tech text-[9px] text-sky-200/70">Web · AIK</p>
                      <p class="truncate font-mono-tech text-[10.5px] font-bold text-white sm:text-xs">
                        aiksoluciones.com
                      </p>
                    </div>
                  </div>
                  <mat-icon class="hidden shrink-0 text-[14px] text-[#A78BFA] sm:inline">open_in_new</mat-icon>
                </a>

                <a
                  href="https://akuri.io"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="flex items-center justify-between gap-1.5 rounded-xl border border-white/15 bg-[#101933]/85 px-2.5 py-2 transition-colors hover:border-[#F472B6]/60 sm:px-3"
                >
                  <div class="flex min-w-0 items-center gap-2">
                    <span
                      class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#F472B6]/40 bg-[#F472B6]/15"
                    >
                      <mat-icon class="text-[15px] text-[#F9A8D4]">public</mat-icon>
                    </span>
                    <div class="min-w-0">
                      <p class="font-mono-tech text-[9px] text-sky-200/70">Plataforma · Akuri</p>
                      <p class="truncate font-mono-tech text-[10.5px] font-bold text-white sm:text-xs">akuri.io</p>
                    </div>
                  </div>
                  <mat-icon class="hidden shrink-0 text-[14px] text-[#F9A8D4] sm:inline">open_in_new</mat-icon>
                </a>
              </div>
            </div>
          </div>

          <!-- Right Column: Contact Form -->
          <div class="rounded-2xl border border-white/15 bg-[#101933]/90 p-3 sm:p-4 md:col-span-7">
            @if (submitted()) {
              <div class="space-y-3 py-6 text-center">
                <span
                  class="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#00D4FF]/40 bg-[#00D4FF]/10"
                >
                  <mat-icon class="text-[22px] text-[#00D4FF]">check_circle</mat-icon>
                </span>
                <h3 class="font-display text-lg font-bold text-white">
                  Solicitud lista para WhatsApp
                </h3>
                <p class="mx-auto max-w-md text-xs leading-relaxed text-sky-100/80 sm:text-sm">
                  Preparamos los datos de <strong class="text-white">{{ lastInstitution() }}</strong>
                  ({{ lastRole() }}). Puedes abrir el chat directo para enviarla ahora.
                </p>
                <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <a
                    [href]="whatsappHref()"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] via-[#7C3AED] to-[#F472B6] px-4 py-2 text-xs font-bold text-white [text-shadow:0_1px_2px_rgba(15,23,42,0.65)]"
                  >
                    <mat-icon class="text-[16px]">send</mat-icon>
                    <span>Abrir WhatsApp (+58 426-5425290)</span>
                  </a>
                  <button
                    type="button"
                    (click)="resetForm()"
                    class="inline-flex items-center gap-1.5 rounded-xl border border-white/25 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    <mat-icon class="text-[16px]">refresh</mat-icon>
                    <span>Nueva consulta</span>
                  </button>
                </div>
              </div>
            } @else {
              <form [formGroup]="contactForm" (ngSubmit)="onSubmit()" class="space-y-2 sm:space-y-2.5" novalidate>
                <div class="grid grid-cols-2 gap-2 sm:gap-3">
                  <div>
                    <label for="contact-name" class="block text-[11px] font-semibold text-sky-100 sm:text-xs">
                      Nombre y Apellido *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      formControlName="fullName"
                      placeholder="Dra. María Rodríguez"
                      class="mt-1 w-full rounded-xl border border-white/20 bg-[#0B1122]/85 px-2.5 py-1.5 text-xs text-white placeholder:text-sky-200/40 focus:border-[#00D4FF] focus:outline-none sm:px-3 sm:py-2 sm:text-sm"
                    />
                    @if (contactForm.controls.fullName.touched && contactForm.controls.fullName.invalid) {
                      <p class="mt-0.5 text-[10px] text-[#F9A8D4]">Ingresa tu nombre.</p>
                    }
                  </div>

                  <div>
                    <label for="contact-role" class="block text-[11px] font-semibold text-sky-100 sm:text-xs">
                      Rol o Cargo *
                    </label>
                    <select
                      id="contact-role"
                      formControlName="role"
                      class="mt-1 w-full rounded-xl border border-white/20 bg-[#0B1122] px-2 py-1.5 text-xs text-white focus:border-[#00D4FF] focus:outline-none sm:px-3 sm:py-2 sm:text-sm"
                    >
                      <option value="Director / Docente de Colegio">
                        Director / Docente de Colegio
                      </option>
                      <option value="Comité de Padres / Familia">
                        Comité de Padres / Familia
                      </option>
                      <option value="Representante RSE / Patrocinador">
                        Representante RSE / Patrocinador
                      </option>
                    </select>
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-2 sm:gap-3">
                  <div>
                    <label for="contact-inst" class="block text-[11px] font-semibold text-sky-100 sm:text-xs">
                      Institución Educativa *
                    </label>
                    <input
                      id="contact-inst"
                      type="text"
                      formControlName="institution"
                      placeholder="U.E. Colegio San José"
                      class="mt-1 w-full rounded-xl border border-white/20 bg-[#0B1122]/85 px-2.5 py-1.5 text-xs text-white placeholder:text-sky-200/40 focus:border-[#00D4FF] focus:outline-none sm:px-3 sm:py-2 sm:text-sm"
                    />
                    @if (contactForm.controls.institution.touched && contactForm.controls.institution.invalid) {
                      <p class="mt-0.5 text-[10px] text-[#F9A8D4]">Ingresa la institución.</p>
                    }
                  </div>

                  <div>
                    <label for="contact-email" class="block text-[11px] font-semibold text-sky-100 sm:text-xs">
                      Correo Electrónico *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      formControlName="email"
                      placeholder="contacto@colegio.edu.ve"
                      class="mt-1 w-full rounded-xl border border-white/20 bg-[#0B1122]/85 px-2.5 py-1.5 text-xs text-white placeholder:text-sky-200/40 focus:border-[#00D4FF] focus:outline-none sm:px-3 sm:py-2 sm:text-sm"
                    />
                    @if (contactForm.controls.email.touched && contactForm.controls.email.invalid) {
                      <p class="mt-0.5 text-[10px] text-[#F9A8D4]">Ingresa un correo válido.</p>
                    }
                  </div>
                </div>

                <div>
                  <label for="contact-msg" class="block text-[11px] font-semibold text-sky-100 sm:text-xs">
                    Mensaje o Requerimiento Específico
                  </label>
                  <textarea
                    id="contact-msg"
                    rows="2"
                    formControlName="message"
                    placeholder="Detalles del plantel o plan de apadrinamiento..."
                    class="mt-1 w-full rounded-xl border border-white/20 bg-[#0B1122]/85 px-2.5 py-1.5 text-xs text-white placeholder:text-sky-200/40 focus:border-[#00D4FF] focus:outline-none sm:px-3 sm:py-2 sm:text-sm"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  class="inline-flex w-full flex-wrap items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0284C7] via-[#2563EB] via-[#7C3AED] to-[#F472B6] px-3 py-2 text-center text-[11px] font-bold uppercase tracking-wide text-white [text-shadow:0_1px_2px_rgba(15,23,42,0.65)] transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D4FF] sm:py-2.5 sm:text-xs"
                >
                  <mat-icon class="shrink-0 text-[15px]">send</mat-icon>
                  <span>Enviar Solicitud por WhatsApp (+58 426-5425290)</span>
                </button>
              </form>
            }
          </div>
        </div>
      </div>
    </section>
  `,
})
export class ColegiosContactoSection {
  private readonly platformId = inject(PLATFORM_ID);

  readonly currentAikScore = input<number>(540);
  readonly selectedAge = input<AgeTrackId>('jovenes');

  readonly globalEvents = GLOBAL_EVENTS;

  readonly mobileColegiosTab = signal<'radar' | 'aliados'>('radar');
  readonly activeEventId = signal<GlobalEventId>('base');

  readonly submitted = signal<boolean>(false);
  readonly lastInstitution = signal<string>('');
  readonly lastRole = signal<string>('');
  readonly whatsappHref = signal<string>('https://wa.me/584265425290');

  readonly activeEvent = computed(
    () => GLOBAL_EVENTS.find((e) => e.id === this.activeEventId()) ?? GLOBAL_EVENTS[0],
  );

  readonly cohortAverage = computed(() => {
    const sc = this.activeEvent().scores;
    return Math.round(sc.reduce((a, b) => a + b, 0) / sc.length);
  });

  readonly axisItems = computed(() =>
    RADAR_AXES.map((name, idx) => ({
      name,
      score: this.activeEvent().scores[idx],
    })),
  );

  readonly outerAxisPoints = computed(() =>
    RADAR_AXES.map((label, idx) => {
      const angle = (-Math.PI / 2) + (idx * 2 * Math.PI) / RADAR_AXES.length;
      const r = 82;
      return {
        label,
        x: Math.round(130 + r * Math.cos(angle)),
        y: Math.round(120 + r * Math.sin(angle)),
      };
    }),
  );

  readonly dataVertices = computed(() =>
    RADAR_AXES.map((label, idx) => {
      const angle = (-Math.PI / 2) + (idx * 2 * Math.PI) / RADAR_AXES.length;
      const ratio = this.activeEvent().scores[idx] / 100;
      const r = 82 * ratio;
      const lr = 102;
      return {
        label,
        x: Math.round(130 + r * Math.cos(angle)),
        y: Math.round(120 + r * Math.sin(angle)),
        lx: Math.round(130 + lr * Math.cos(angle)),
        ly: Math.round(124 + lr * Math.sin(angle)),
      };
    }),
  );

  readonly dataPolygon = computed(() =>
    this.dataVertices()
      .map((v) => `${v.x},${v.y}`)
      .join(' '),
  );

  readonly contactForm = new FormGroup({
    fullName: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)],
    }),
    role: new FormControl<string>('Director / Docente de Colegio', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    institution: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)],
    }),
    email: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    message: new FormControl<string>('', {nonNullable: true}),
  });

  ringPolygon(scale: number): string {
    return RADAR_AXES.map((_, idx) => {
      const angle = (-Math.PI / 2) + (idx * 2 * Math.PI) / RADAR_AXES.length;
      const r = 82 * scale;
      return `${Math.round(130 + r * Math.cos(angle))},${Math.round(120 + r * Math.sin(angle))}`;
    }).join(' ');
  }

  selectMobileColegiosTab(tab: 'radar' | 'aliados'): void {
    this.mobileColegiosTab.set(tab);
  }

  selectGlobalEvent(id: GlobalEventId): void {
    this.activeEventId.set(id);
  }

  selectRoleAndScroll(roleValue: string): void {
    this.contactForm.patchValue({role: roleValue});
    this.submitted.set(false);
    if (isPlatformBrowser(this.platformId)) {
      const el = document.getElementById('contacto');
      if (el) {
        el.scrollIntoView({behavior: 'smooth', block: 'start'});
      }
    }
  }

  onSubmit(): void {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }
    const raw = this.contactForm.getRawValue();
    this.lastInstitution.set(raw.institution);
    this.lastRole.set(raw.role);
    const text = `Hola CifraFlow, soy ${raw.fullName} (${raw.role}) de ${raw.institution}. Correo: ${raw.email}. ${raw.message}`.trim();
    this.whatsappHref.set(`https://wa.me/584265425290?text=${encodeURIComponent(text)}`);
    this.submitted.set(true);
  }

  resetForm(): void {
    this.contactForm.reset({
      fullName: '',
      role: 'Director / Docente de Colegio',
      institution: '',
      email: '',
      message: '',
    });
    this.submitted.set(false);
  }
}
