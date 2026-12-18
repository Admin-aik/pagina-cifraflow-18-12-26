import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {MatIconModule} from '@angular/material/icon';
import {AGE_TRACKS, AgeTrackId} from '../data/age-tracks.data';
import {computeCurriculumProgress, matchesMicroLessonSearch} from '../utils/cifra-logic';

export type MicroCategory = 'todas' | 'comercio' | 'creadores' | 'seguridad';

export interface MicroLesson {
  id: string;
  code: string;
  moduleLabel: string;
  title: string;
  durationLabel: string;
  durationSeconds: number;
  category: Exclude<MicroCategory, 'todas'>;
  categoryLabel: string;
  formatLabel: 'Video lectivo' | 'Guía interactiva';
  audienceLabel: string;
  competencyLabel: string;
  learningObjective: string;
  recommendedAges: AgeTrackId[];
  summary: string;
  videoSrc: string | null;
  posterSrc: string;
  keyPoints: string[];
  quickCheckQuestion: string;
  quickCheckOptions: {label: string; correct: boolean}[];
}

const MICRO_LESSONS: MicroLesson[] = [
  {
    id: 'mc-00',
    code: '01',
    moduleLabel: 'Módulo 01',
    title: 'Prevención del justificante falso en operaciones digitales',
    durationLabel: '1 min 03 s',
    durationSeconds: 63,
    category: 'comercio',
    categoryLabel: 'Comercio y Pagos',
    formatLabel: 'Video lectivo',
    audienceLabel: 'Adolescentes y Adultos',
    competencyLabel: 'Control de cobros digitales',
    learningObjective:
      'Aplicar protocolos de conciliación bancaria oficial antes de liberar bienes o archivos digitales.',
    recommendedAges: ['jovenes', 'adultos'],
    summary:
      'Metodología práctica para identificar comprobantes PDF alterados y verificar la acreditación efectiva en saldo disponible.',
    videoSrc: '/assets/aistudio/C_mo_Frenar_la_Estafa_del_Justificante_Falso_4cdbee34.mp4',
    posterSrc: '/src/assets/images/adultos_gamer_home_vzla_1797541374472.jpg',
    keyPoints: [
      'Descartar capturas o documentos PDF enviados bajo presión de tiempo.',
      'Reconocer que un editor altera montos y titulares sin transferir fondos reales.',
      'Validar siempre dentro de la aplicación bancaria oficial en saldo disponible.',
    ],
    quickCheckQuestion:
      'Evaluación · Al recibir un comprobante PDF con solicitud urgente de entrega digital, ¿cuál es el procedimiento correcto?',
    quickCheckOptions: [
      {
        label: 'Ingresar directamente a tu banca oficial y confirmar saldo disponible antes de entregar',
        correct: true,
      },
      {
        label: 'Entregar el producto de inmediato si el nombre y monto del PDF coinciden',
        correct: false,
      },
    ],
  },
  {
    id: 'mc-01',
    code: '02',
    moduleLabel: 'Módulo 02',
    title: 'Auditoría de productos digitales y control de accesos',
    durationLabel: '54 s',
    durationSeconds: 54,
    category: 'seguridad',
    categoryLabel: 'Seguridad Digital',
    formatLabel: 'Video lectivo',
    audienceLabel: 'Adolescentes y Adultos',
    competencyLabel: 'Arquitectura y permisos',
    learningObjective:
      'Establecer controles de autenticación y resguardo de credenciales previo al lanzamiento comercial.',
    recommendedAges: ['jovenes', 'adultos'],
    summary:
      'Lineamientos esenciales para auditar sesiones, permisos y rutas críticas en aplicaciones y servicios digitales.',
    videoSrc: '/assets/aistudio/WhatsApp_Video_2026-12-03_at_7.22.30_AM__1__dd3bd1a8.mp4',
    posterSrc: '/assets/aistudio/Gemini_Generated_Image_1ezei41ezei41eze_0c63ab99.jpeg',
    keyPoints: [
      'Auditar autenticación, sesiones y roles de usuario antes de habilitar pagos.',
      'Resguardar llaves y tokens de pasarelas fuera del código cliente.',
      'Ejecutar pruebas de carga y escenarios de error antes de abrir tráfico público.',
    ],
    quickCheckQuestion:
      'Evaluación · ¿Qué acción resguarda primero la continuidad operativa de un servicio digital?',
    quickCheckOptions: [
      {label: 'Validar permisos de acceso, cifrado y pruebas de rutas críticas antes de publicar', correct: true},
      {label: 'Publicar sin revisión técnica y corregir solo tras reportar incidentes', correct: false},
    ],
  },
  {
    id: 'mc-02',
    code: '03',
    moduleLabel: 'Módulo 03',
    title: 'Respaldos en la nube y continuidad operativa',
    durationLabel: '1 min 10 s',
    durationSeconds: 70,
    category: 'seguridad',
    categoryLabel: 'Seguridad Digital',
    formatLabel: 'Video lectivo',
    audienceLabel: 'Adultos y Adolescentes',
    competencyLabel: 'Continuidad de negocio',
    learningObjective:
      'Implementar políticas de respaldo verificable (regla 3-2-1) y simulacros periódicos de restauración.',
    recommendedAges: ['adultos', 'jovenes'],
    summary:
      'Protocolo de respaldo para proteger catálogos comerciales, bases de clientes y registros contables digitales.',
    videoSrc: '/assets/aistudio/WhatsApp_Video_2026-12-03_at_7.22.29_AM__1__f3d53171.mp4',
    posterSrc: '/assets/aistudio/Gemini_Generated_Image_1ezei41ezei41eze_0c63ab99.jpeg',
    keyPoints: [
      'Comprobar peso, formato e integridad de cada copia alojada en la nube.',
      'Aplicar la regla 3-2-1 en ubicaciones independientes de almacenamiento.',
      'Programar pruebas mensuales de restauración real para validar operatividad.',
    ],
    quickCheckQuestion: 'Evaluación · ¿Cómo se verifica formalmente que un sistema de respaldo es confiable?',
    quickCheckOptions: [
      {label: 'Revisando únicamente el aviso automático recibido por correo', correct: false},
      {label: 'Verificando la integridad del archivo y ejecutando restauraciones de prueba', correct: true},
    ],
  },
  {
    id: 'mc-03',
    code: '04',
    moduleLabel: 'Módulo 04',
    title: 'Pagos digitales, billeteras y conciliación bimonetaria',
    durationLabel: '1 min 03 s',
    durationSeconds: 63,
    category: 'comercio',
    categoryLabel: 'Comercio y Pagos',
    formatLabel: 'Video lectivo',
    audienceLabel: 'Adultos y Adolescentes',
    competencyLabel: 'Tesorería bimonetaria',
    learningObjective:
      'Estandarizar controles de cobranza en entornos bimonetarios sin pérdidas por liquidaciones diferidas.',
    recommendedAges: ['adultos', 'jovenes'],
    summary:
      'Procedimientos para evitar entregas sobre movimientos en tránsito y conciliar cobros bimonetarios al cierre.',
    videoSrc: '/assets/aistudio/La_trampa_del_justificante_de_transferencia_falso_cbce8a22.mp4',
    posterSrc: '/src/assets/images/adultos_gamer_home_vzla_1797541374472.jpg',
    keyPoints: [
      'Nunca equiparar una captura gráfica con liquidez acreditada en cuenta.',
      'Consultar movimientos desde canales oficiales sin enlaces externos.',
      'Retener despachos mientras existan operaciones en estado diferido o en proceso.',
    ],
    quickCheckQuestion: 'Evaluación · ¿Qué política reduce pérdidas al cobrar por mensajería o canales sociales?',
    quickCheckOptions: [
      {label: 'Confirmar acreditación en saldo disponible dentro de la aplicación oficial', correct: true},
      {label: 'Aceptar capturas de pantalla cuando el cliente solicita envío inmediato', correct: false},
    ],
  },
  {
    id: 'mc-04',
    code: '05',
    moduleLabel: 'Módulo 05',
    title: 'Embudo digital y monetización sostenible para creadores',
    durationLabel: '1 min 45 s',
    durationSeconds: 105,
    category: 'creadores',
    categoryLabel: 'Creadores y Marketing',
    formatLabel: 'Guía interactiva',
    audienceLabel: 'Adolescentes',
    competencyLabel: 'Economía de creadores',
    learningObjective:
      'Estructurar canales propios de audiencia y métricas de adquisición para proyectos juveniles rentables.',
    recommendedAges: ['jovenes'],
    summary:
      'Modelo práctico para transformar visibilidad en redes sociales en ingresos estables sin depender de un único algoritmo.',
    videoSrc: null,
    posterSrc: '/src/assets/images/venezolanos_jovenes_aula_1797530538199.jpg',
    keyPoints: [
      'Construir bases propias de comunidad (correo o boletín) independientes del algoritmo.',
      'Validar demanda mediante ofertas iniciales de bajo costo operativo.',
      'Comparar costo de adquisición frente al valor promedio por participante.',
    ],
    quickCheckQuestion: 'Evaluación · ¿Por qué es estratégico construir un canal propio de audiencia?',
    quickCheckOptions: [
      {label: 'Resguarda la estabilidad de ingresos ante cambios de algoritmo en redes sociales', correct: true},
      {label: 'Permite publicar enlaces sin desarrollar propuesta educativa ni de valor', correct: false},
    ],
  },
  {
    id: 'mc-05',
    code: '06',
    moduleLabel: 'Módulo 06',
    title: 'Resguardo de credenciales y hábitos iniciales de ahorro',
    durationLabel: '1 min 15 s',
    durationSeconds: 75,
    category: 'seguridad',
    categoryLabel: 'Seguridad Digital',
    formatLabel: 'Video lectivo',
    audienceLabel: 'Niños (Tramo aparte)',
    competencyLabel: 'Cuidado básico',
    learningObjective:
      'Reconocer información privada no compartible y diferenciar metas de ahorro frente a compras impulsivas.',
    recommendedAges: ['ninos'],
    summary:
      'Módulo guiado para el entorno infantil separado: protección de claves familiares y metas básicas.',
    videoSrc: '/assets/aistudio/Sof_a_y_el_Cofre_Digital_06ba5eb3.mp4',
    posterSrc: '/src/assets/images/cofre_digital_portada_1796824429314.jpg',
    keyPoints: [
      'Nunca compartir contraseñas ni datos familiares ante mensajes de premios.',
      'Separar puntos o ahorros para metas útiles antes de gastar por impulso.',
      'Cerrar alertas sospechosas y consultar de inmediato con un adulto responsable.',
    ],
    quickCheckQuestion: 'Evaluación · Ante una ventana que exige tu clave en diez segundos para ganar monedas, ¿qué procede?',
    quickCheckOptions: [
      {label: 'Cerrar la pantalla de inmediato y avisar a mamá, papá o docente', correct: true},
      {label: 'Ingresar la clave rápidamente antes de que termine el reloj', correct: false},
    ],
  },
  {
    id: 'mc-06',
    code: '07',
    moduleLabel: 'Módulo 07',
    title: 'Estructura de comisiones, pasarelas y margen neto',
    durationLabel: '2 min 00 s',
    durationSeconds: 120,
    category: 'comercio',
    categoryLabel: 'Comercio y Pagos',
    formatLabel: 'Guía interactiva',
    audienceLabel: 'Adultos y Adolescentes',
    competencyLabel: 'Rentabilidad unitaria',
    learningObjective:
      'Calcular la utilidad neta real descontando pasarelas, suscripciones, pauta y reserva de reposición.',
    recommendedAges: ['adultos', 'jovenes'],
    summary:
      'Análisis financiero aplicado para fijar precios sostenibles considerando costos ocultos en ventas en línea.',
    videoSrc: null,
    posterSrc: '/src/assets/images/adultos_gamer_home_vzla_1797541374472.jpg',
    keyPoints: [
      'Incluir comisiones de pasarela (3%–5%) y pauta en el cálculo previo del precio.',
      'Auditar suscripciones recurrentes SaaS eliminando licencias subutilizadas.',
      'Asignar reserva operativa para devoluciones y variaciones de reposición.',
    ],
    quickCheckQuestion: 'Evaluación · Al comercializar un producto digital en $20, ¿qué define tu ganancia neta real?',
    quickCheckOptions: [
      {label: 'El remanente tras descontar pasarelas, publicidad, software y reposición', correct: true},
      {label: 'El monto bruto mostrado en la notificación inicial de venta', correct: false},
    ],
  },
];

@Component({
  selector: 'app-elearning-section',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="elearning"
      class="mx-auto w-full max-w-[1680px] px-2.5 pb-5 sm:px-6 md:px-8 lg:px-10 lg:pb-6 xl:px-14"
    >
      <!-- Formal Academic Campus Header -->
      <div class="glass-panel galactic-frame rounded-2xl border border-white/15 p-2.5 sm:rounded-3xl sm:p-4 lg:p-5">
        <div class="grid grid-cols-1 items-center gap-2.5 border-b border-white/10 pb-2.5 lg:grid-cols-12 lg:gap-4">
          <div class="space-y-1 lg:col-span-8">
            <p class="font-mono-tech text-[9.5px] tracking-wide text-[#A78BFA] sm:text-xs">
              Campus Virtual E-Learning ·
              <span class="text-[#00D4FF]">{{ activeTrackInfo().shortLabel }} ({{ activeTrackInfo().roleTitle }})</span>
            </p>
            <h2
              class="font-display font-extrabold tracking-tight text-white"
              style="font-size: clamp(1.2rem, 2.5vw, 1.95rem); line-height: 1.08;"
            >
              Programa Académico de
              <span class="bg-gradient-to-r from-[#00D4FF] via-[#60A5FA] to-[#F472B6] bg-clip-text text-transparent">
                Economía Digital y Ciberdefensa
              </span>
            </h2>

            <!-- 4-Column Formal Academic Telemetry Strip -->
            <div class="grid grid-cols-4 gap-1 pt-0.5 sm:gap-2">
              <div class="rounded-lg border border-white/12 bg-[#0B1122]/90 px-1.5 py-1 sm:rounded-xl sm:px-2.5 sm:py-1.5">
                <p class="truncate font-mono-tech text-[9px] text-sky-200/70 sm:text-[10.5px]">Acreditados</p>
                <p class="font-mono-tech text-xs font-bold text-white sm:text-sm">
                  {{ curriculum().completedCount }}/{{ curriculum().totalCount }}
                </p>
              </div>
              <div class="rounded-lg border border-white/12 bg-[#0B1122]/90 px-2 py-1.5 sm:rounded-xl sm:px-3 sm:py-2">
                <p class="truncate font-mono-tech text-[9px] text-sky-200/70 sm:text-[10.5px]">Avance</p>
                <p class="font-mono-tech text-xs font-bold text-[#00D4FF] sm:text-sm">
                  {{ curriculum().completionPct }}%
                </p>
              </div>
              <div class="rounded-lg border border-white/12 bg-[#0B1122]/90 px-2 py-1.5 sm:rounded-xl sm:px-3 sm:py-2">
                <p class="truncate font-mono-tech text-[9px] text-sky-200/70 sm:text-[10.5px]">Modalidad</p>
                <p class="truncate font-display text-[11px] font-bold text-white sm:text-xs">Guiada</p>
              </div>
              <div class="rounded-lg border border-white/12 bg-[#0B1122]/90 px-2 py-1.5 sm:rounded-xl sm:px-3 sm:py-2">
                <p class="truncate font-mono-tech text-[9px] text-sky-200/70 sm:text-[10.5px]">Estado</p>
                <p class="truncate font-display text-[11px] font-bold text-[#A78BFA] sm:text-xs">
                  {{ curriculum().certificateStatus }}
                </p>
              </div>
            </div>
          </div>

          <!-- Formal Campus Studio Visual -->
          <div class="lg:col-span-4">
            <div class="overflow-hidden rounded-2xl border border-white/15 bg-[#0B1122]">
              <div class="relative aspect-[16/9] w-full overflow-hidden">
                @if (!campusArtError()) {
                  <img
                    src="/src/assets/images/adultos_gamer_home_vzla_1797541374472.jpg"
                    alt="Grupo de adultos venezolanos estudiando finanzas en casa de manera gamer"
                    referrerpolicy="no-referrer"
                    (error)="campusArtError.set(true)"
                    class="h-full w-full object-cover object-center"
                  />
                } @else {
                  <div
                    class="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#2563EB]/25 via-[#0B1122] to-[#7C3AED]/20 p-4 text-center"
                  >
                    <mat-icon class="text-[34px] text-[#00D4FF]">school</mat-icon>
                    <p class="mt-1 font-display text-sm font-bold text-white">Campus Cifra Flow</p>
                  </div>
                }
              </div>
              <div class="flex items-center justify-between gap-2 border-t border-white/10 bg-[#101933]/95 px-3 py-1.5 font-mono-tech text-[10.5px]">
                <span class="text-sky-100/80">Aula Virtual · Currículo Oficial</span>
                <span class="font-semibold text-[#00D4FF]">7 Módulos</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Category & Audience Toolbar -->
        <div class="mt-2 flex flex-wrap items-center justify-between gap-2 sm:mt-2.5">
          <div class="flex flex-wrap items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              (click)="toggleAgeSync()"
              class="inline-flex shrink-0 items-center gap-1 rounded-lg border px-1.5 py-1 text-[9.5px] font-semibold whitespace-nowrap transition-colors sm:rounded-xl sm:px-2.5 sm:text-xs"
              [style.border-color]="syncWithAge() ? '#00D4FF' : 'rgba(124,58,237,0.35)'"
              [style.background-color]="syncWithAge() ? 'rgba(0,212,255,0.14)' : 'rgba(11,17,34,0.9)'"
              [style.color]="syncWithAge() ? '#00D4FF' : '#E6F1FF'"
            >
              <mat-icon class="text-[12px] sm:text-[13px]">sync</mat-icon>
              <span>{{ syncWithAge() ? activeTrackInfo().shortLabel : 'Todos' }}</span>
            </button>

            <div
              class="inline-flex shrink-0 items-center gap-0.5 rounded-lg border border-white/15 bg-[#0B1122]/90 p-0.5 sm:rounded-xl sm:p-1"
              role="tablist"
              aria-label="Filtrar módulos por área temática"
            >
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="categoryFilter() === 'todas'"
                (click)="setCategory('todas')"
                class="rounded-md px-1.5 py-0.5 text-[9.5px] font-semibold whitespace-nowrap transition-colors sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-xs"
                [class.bg-[#7C3AED]]="categoryFilter() === 'todas'"
                [class.text-white]="categoryFilter() === 'todas'"
                [class.text-[#E6F1FF]]="categoryFilter() !== 'todas'"
              >
                Todos ({{ filteredLessons().length }})
              </button>
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="categoryFilter() === 'comercio'"
                (click)="setCategory('comercio')"
                class="rounded-md px-1.5 py-0.5 text-[9.5px] font-semibold whitespace-nowrap transition-colors sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-xs"
                [class.bg-[#7C3AED]]="categoryFilter() === 'comercio'"
                [class.text-white]="categoryFilter() === 'comercio'"
                [class.text-[#E6F1FF]]="categoryFilter() !== 'comercio'"
              >
                Pagos
              </button>
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="categoryFilter() === 'creadores'"
                (click)="setCategory('creadores')"
                class="rounded-md px-1.5 py-0.5 text-[9.5px] font-semibold whitespace-nowrap transition-colors sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-xs"
                [class.bg-[#7C3AED]]="categoryFilter() === 'creadores'"
                [class.text-white]="categoryFilter() === 'creadores'"
                [class.text-[#E6F1FF]]="categoryFilter() !== 'creadores'"
              >
                Creadores
              </button>
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="categoryFilter() === 'seguridad'"
                (click)="setCategory('seguridad')"
                class="rounded-md px-1.5 py-0.5 text-[9.5px] font-semibold whitespace-nowrap transition-colors sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-xs"
                [class.bg-[#7C3AED]]="categoryFilter() === 'seguridad'"
                [class.text-white]="categoryFilter() === 'seguridad'"
                [class.text-[#E6F1FF]]="categoryFilter() !== 'seguridad'"
              >
                Seguridad
              </button>
            </div>
          </div>

          <div class="flex flex-1 flex-wrap items-center justify-end gap-2 sm:flex-nowrap">
            <div class="relative min-w-[180px] flex-1 sm:max-w-[260px]">
              <mat-icon
                aria-hidden="true"
                class="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[15px] text-sky-200/60"
              >
                search
              </mat-icon>
              <input
                type="search"
                [value]="searchQuery()"
                (input)="onSearchInput($event)"
                placeholder="Buscar video o módulo..."
                aria-label="Buscar video o módulo del programa"
                class="w-full rounded-lg border border-white/15 bg-[#0B1122]/90 py-1 pr-7 pl-8 text-[11px] text-white placeholder-sky-200/45 outline-none transition-colors focus:border-[#00D4FF] sm:rounded-xl sm:py-1.5 sm:text-xs"
              />
              @if (searchQuery().length > 0) {
                <button
                  type="button"
                  (click)="clearSearch()"
                  aria-label="Limpiar búsqueda de videos"
                  class="absolute top-1/2 right-1.5 inline-flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-md text-sky-200/70 hover:text-white"
                >
                  <mat-icon class="text-[14px]">close</mat-icon>
                </button>
              }
            </div>

            <div class="hidden shrink-0 items-center gap-2 font-mono-tech text-xs text-sky-200/75 sm:flex">
              <span>Plan: {{ curriculum().completionPct }}%</span>
              <div class="h-1.5 w-24 overflow-hidden rounded-full bg-white/10">
                <div
                  class="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#00D4FF] transition-all duration-300"
                  [style.width.%]="curriculum().completionPct"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Mobile Horizontal Module Selector Pills (md:hidden) -->
        @let lesson = activeLesson();
        <div class="mt-2 flex gap-1.5 overflow-x-auto pb-0.5 md:hidden">
          @for (item of filteredLessons(); track item.id) {
            @let isActive = lesson.id === item.id;
            @let isDone = completedIds().includes(item.id);
            <button
              type="button"
              (click)="selectLesson(item.id)"
              class="inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-left transition-all"
              [style.border-color]="isActive ? '#00D4FF' : isDone ? '#7C3AED' : 'rgba(255,255,255,0.16)'"
              [style.background-color]="isActive ? 'rgba(0,212,255,0.18)' : 'rgba(11,17,34,0.85)'"
            >
              <span class="font-mono-tech text-[9.5px] font-bold" [style.color]="isActive ? '#00D4FF' : '#A78BFA'">
                {{ item.code }}
              </span>
              <span class="max-w-[115px] truncate font-display text-[10.5px] font-bold text-white">
                {{ item.title }}
              </span>
            </button>
          }
        </div>

        <!-- Main Formal LMS 2-Column Workspace -->
        <div class="mt-2 grid grid-cols-1 items-start gap-3 md:mt-3 md:grid-cols-12 lg:gap-4">
          <!-- Left Stage: Active Module Classroom + Evaluation -->
          <div class="rounded-2xl border border-white/15 bg-[#101933]/90 p-2.5 sm:p-4 md:col-span-7">
            <div class="flex flex-wrap items-center justify-between gap-1.5 border-b border-white/10 pb-1.5">
              <div class="flex flex-wrap items-center gap-x-1.5 font-mono-tech text-[9.5px] text-sky-200/75 sm:text-xs">
                <span class="font-semibold text-[#A78BFA]">{{ lesson.moduleLabel }}</span>
                <span aria-hidden="true">·</span>
                <span>{{ lesson.durationLabel }}</span>
                <span aria-hidden="true" class="hidden sm:inline">·</span>
                <span class="hidden sm:inline">{{ lesson.audienceLabel }}</span>
              </div>
              <span class="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[#00D4FF] sm:text-xs">
                <mat-icon class="text-[13px]">
                  {{ completedIds().includes(lesson.id) ? 'verified' : 'school' }}
                </mat-icon>
                <span>
                  {{ completedIds().includes(lesson.id) ? 'Acreditado (+25 AIK)' : lesson.formatLabel }}
                </span>
              </span>
            </div>

            @if (lesson.videoSrc; as videoUrl) {
              @for (srcUrl of [videoUrl]; track srcUrl) {
                <div class="mt-2 grid grid-cols-[84px_minmax(0,1fr)] items-start gap-2.5 sm:grid-cols-[145px_minmax(0,1fr)] lg:grid-cols-12 lg:gap-4">
                  <div
                    class="relative aspect-[9/16] w-full overflow-hidden rounded-xl border border-white/15 bg-[#0B1122] shadow-md lg:col-span-4"
                  >
                    <video
                      #microVideo
                      [src]="srcUrl"
                      [poster]="lesson.posterSrc"
                      controls
                      playsinline
                      preload="metadata"
                      class="h-full w-full bg-[#0B1122] object-cover"
                    ></video>
                  </div>

                  <div class="flex min-w-0 flex-col justify-between gap-2.5 lg:col-span-8">
                    <div class="space-y-1.5">
                      <h3 class="font-display text-sm font-extrabold leading-snug text-white sm:text-lg">
                        {{ lesson.title }}
                      </h3>
                      <p class="line-clamp-2 text-[11px] leading-snug text-[#E6F1FF]/90 sm:line-clamp-none sm:text-xs">
                        {{ lesson.summary }}
                      </p>

                      <div class="hidden rounded-xl border border-white/10 bg-[#0B1122]/75 p-2.5 sm:block">
                        <p class="font-mono-tech text-[10px] text-[#00D4FF]">Objetivo académico</p>
                        <p class="mt-0.5 text-xs leading-snug text-sky-100/85">
                          {{ lesson.learningObjective }}
                        </p>
                      </div>

                      <ul class="hidden space-y-0.5 text-[11px] leading-snug text-sky-100/90 xl:block">
                        @for (point of lesson.keyPoints; track point) {
                          <li class="flex items-start gap-1.5">
                            <mat-icon class="mt-0.5 shrink-0 text-[13px] text-[#A78BFA]">
                              check_circle_outline
                            </mat-icon>
                            <span class="line-clamp-1">{{ point }}</span>
                          </li>
                        }
                      </ul>
                    </div>

                    <!-- Formal Module Accreditation Evaluation (desktop inline inside grid) -->
                    <div class="hidden rounded-xl border border-[#7C3AED]/40 bg-[#0B1122]/95 p-2.5 lg:block">
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <p class="font-mono-tech text-[10.5px] text-[#A78BFA]">
                          Evaluación de Acreditación · {{ lesson.moduleLabel }}
                        </p>
                        <span class="font-mono-tech text-[10.5px] font-semibold text-[#00D4FF]">
                          +25 AIK Score
                        </span>
                      </div>
                      <p class="mt-1 text-xs font-semibold leading-snug text-white">
                        {{ lesson.quickCheckQuestion }}
                      </p>
                      <div class="mt-2 grid grid-cols-1 gap-1.5">
                        @for (opt of lesson.quickCheckOptions; track opt.label) {
                          <button
                            type="button"
                            (click)="answerQuickCheck(lesson.id, opt.correct)"
                            class="rounded-lg border px-3 py-1.5 text-left text-xs leading-snug text-white transition-colors"
                            [style.border-color]="
                              selectedAnswers()[lesson.id] === opt.label
                                ? opt.correct
                                  ? '#00D4FF'
                                  : '#F472B6'
                                : 'rgba(124, 58, 237, 0.35)'
                            "
                            [style.background-color]="
                              selectedAnswers()[lesson.id] === opt.label
                                ? 'rgba(124, 58, 237, 0.22)'
                                : 'rgba(16, 25, 51, 0.88)'
                            "
                          >
                            {{ opt.label }}
                          </button>
                        }
                      </div>
                      @if (feedbackMap()[lesson.id]; as msg) {
                        <div class="mt-2 flex flex-wrap items-center justify-between gap-2">
                          <p
                            class="font-mono-tech text-[11px]"
                            [style.color]="lastAnswerCorrect()[lesson.id] ? '#00D4FF' : '#F9A8D4'"
                          >
                            {{ msg }}
                          </p>
                          @if (lastAnswerCorrect()[lesson.id] && hasNextLesson()) {
                            <button
                              type="button"
                              (click)="goToNextLesson()"
                              class="inline-flex items-center gap-1 rounded-lg bg-[#00D4FF] px-2.5 py-1 text-[11px] font-bold text-[#0F172A] whitespace-nowrap hover:opacity-95"
                            >
                              <span>Siguiente</span>
                              <mat-icon class="text-[14px]">arrow_forward</mat-icon>
                            </button>
                          }
                        </div>
                      }
                    </div>
                  </div>
                </div>
              }
            } @else {
              <div class="mt-2 grid grid-cols-[84px_minmax(0,1fr)] items-start gap-2.5 sm:grid-cols-[145px_minmax(0,1fr)] lg:grid-cols-12 lg:gap-4">
                <!-- Interactive Study Guide Frame -->
                <div
                  class="relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-white/15 bg-[#0B1122] shadow-md lg:col-span-4"
                >
                  <img
                    [src]="lesson.posterSrc"
                    [alt]="lesson.title"
                    referrerpolicy="no-referrer"
                    class="h-full w-full object-cover opacity-55"
                  />
                  <div
                    class="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-[#0B1122] via-[#0B1122]/75 to-[#0B1122]/40 p-2.5 sm:p-3.5"
                  >
                    <div class="flex items-center justify-between gap-1">
                      <span class="font-mono-tech text-[9.5px] text-[#A78BFA] sm:text-[11px]">
                        {{ activeSlideIndex() + 1 }}/{{ lesson.keyPoints.length }}
                      </span>
                      <button
                        type="button"
                        (click)="toggleAutoTimer()"
                        class="inline-flex items-center gap-0.5 rounded-md border border-[#7C3AED]/45 bg-[#0B1122]/90 px-1.5 py-0.5 text-[9.5px] font-semibold text-white whitespace-nowrap"
                      >
                        <mat-icon class="text-[12px] text-[#A78BFA]">
                          {{ slideTimerRunning() ? 'pause' : 'play_arrow' }}
                        </mat-icon>
                        <span>Guía</span>
                      </button>
                    </div>

                    <p class="my-auto line-clamp-4 font-display text-[11px] font-bold leading-snug text-white sm:text-sm">
                      {{ lesson.keyPoints[activeSlideIndex()] }}
                    </p>

                    <div class="flex items-center gap-1">
                      @for (pt of lesson.keyPoints; track pt; let sIdx = $index) {
                        <button
                          type="button"
                          (click)="selectSlide(sIdx)"
                          [attr.aria-label]="'Ir al punto ' + (sIdx + 1)"
                          class="h-1.5 flex-1 rounded-full transition-colors"
                          [class.bg-[#7C3AED]]="activeSlideIndex() === sIdx"
                          [class.bg-white/20]="activeSlideIndex() !== sIdx"
                        ></button>
                      }
                    </div>
                  </div>
                </div>

                <div class="flex min-w-0 flex-col justify-between gap-2.5 lg:col-span-8">
                  <div class="space-y-1.5">
                    <h3 class="font-display text-sm font-extrabold leading-snug text-white sm:text-lg">
                      {{ lesson.title }}
                    </h3>
                    <p class="line-clamp-2 text-[11px] leading-snug text-[#E6F1FF]/90 sm:line-clamp-none sm:text-xs">
                      {{ lesson.summary }}
                    </p>

                    <div class="hidden rounded-xl border border-white/10 bg-[#0B1122]/75 p-2.5 sm:block">
                      <p class="font-mono-tech text-[10px] text-[#00D4FF]">Objetivo académico</p>
                      <p class="mt-0.5 text-xs leading-snug text-sky-100/85">
                        {{ lesson.learningObjective }}
                      </p>
                    </div>
                  </div>

                  <div class="hidden rounded-xl border border-[#7C3AED]/40 bg-[#0B1122]/95 p-3 lg:block">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <p class="font-mono-tech text-[10.5px] text-[#A78BFA]">
                        Evaluación de Acreditación · {{ lesson.moduleLabel }}
                      </p>
                      <span class="font-mono-tech text-[10.5px] font-semibold text-[#00D4FF]">
                        +25 AIK Score
                      </span>
                    </div>
                    <p class="mt-1 text-xs font-semibold leading-snug text-white">
                      {{ lesson.quickCheckQuestion }}
                    </p>
                    <div class="mt-2 grid grid-cols-1 gap-1.5">
                      @for (opt of lesson.quickCheckOptions; track opt.label) {
                        <button
                          type="button"
                          (click)="answerQuickCheck(lesson.id, opt.correct)"
                          class="rounded-lg border px-3 py-1.5 text-left text-xs leading-snug text-white transition-colors"
                          [style.border-color]="
                            selectedAnswers()[lesson.id] === opt.label
                              ? opt.correct
                                ? '#00D4FF'
                                : '#F472B6'
                              : 'rgba(124, 58, 237, 0.35)'
                          "
                          [style.background-color]="
                            selectedAnswers()[lesson.id] === opt.label
                              ? 'rgba(124, 58, 237, 0.22)'
                              : 'rgba(16, 25, 51, 0.88)'
                          "
                        >
                          {{ opt.label }}
                        </button>
                      }
                    </div>
                    @if (feedbackMap()[lesson.id]; as msg) {
                      <div class="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <p
                          class="font-mono-tech text-[11px]"
                          [style.color]="lastAnswerCorrect()[lesson.id] ? '#00D4FF' : '#F9A8D4'"
                        >
                          {{ msg }}
                        </p>
                        @if (lastAnswerCorrect()[lesson.id] && hasNextLesson()) {
                          <button
                            type="button"
                            (click)="goToNextLesson()"
                            class="inline-flex items-center gap-1 rounded-lg bg-[#00D4FF] px-2.5 py-1 text-[11px] font-bold text-[#0F172A] whitespace-nowrap hover:opacity-95"
                          >
                            <span>Siguiente</span>
                            <mat-icon class="text-[14px]">arrow_forward</mat-icon>
                          </button>
                        }
                      </div>
                    }
                  </div>
                </div>
              </div>
            }

            <!-- Mobile / Tablet Full-Width Module Evaluation (<lg) -->
            <div class="mt-2 space-y-1.5 rounded-xl border border-[#7C3AED]/40 bg-[#0B1122]/95 p-2 lg:hidden">
              <div class="flex items-center justify-between gap-2 border-b border-white/10 pb-1">
                <span class="font-mono-tech text-[9.5px] font-bold text-[#A78BFA]">
                  Evaluación · {{ lesson.moduleLabel }}
                </span>
                <span class="font-mono-tech text-[9.5px] font-bold text-[#00D4FF]">+25 AIK</span>
              </div>

              <p class="text-[11px] font-semibold leading-tight text-white">
                {{ lesson.quickCheckQuestion }}
              </p>
              <div class="grid grid-cols-1 gap-1">
                @for (opt of lesson.quickCheckOptions; track opt.label) {
                  <button
                    type="button"
                    (click)="answerQuickCheck(lesson.id, opt.correct)"
                    class="rounded-lg border px-2 py-1 text-left text-[10.5px] leading-tight text-white"
                    [style.border-color]="
                      selectedAnswers()[lesson.id] === opt.label
                        ? opt.correct
                          ? '#00D4FF'
                          : '#F472B6'
                        : 'rgba(124, 58, 237, 0.35)'
                    "
                    [style.background-color]="
                      selectedAnswers()[lesson.id] === opt.label
                        ? 'rgba(124, 58, 237, 0.22)'
                        : 'rgba(16, 25, 51, 0.88)'
                    "
                  >
                    {{ opt.label }}
                  </button>
                }
              </div>
              @if (feedbackMap()[lesson.id]; as msg) {
                <p
                  class="font-mono-tech text-[10px]"
                  [style.color]="lastAnswerCorrect()[lesson.id] ? '#00D4FF' : '#F9A8D4'"
                >
                  {{ msg }}
                </p>
              }
            </div>
          </div>

          <!-- Right Column: Full Expanded Curriculum & Video Index (Desktop/Tablet md+) -->
          <div class="hidden flex-col gap-2.5 rounded-2xl border border-white/15 bg-[#101933]/90 p-3.5 md:col-span-5 md:flex">
            <div class="flex items-center justify-between border-b border-white/10 pb-2">
              <p class="font-mono-tech text-xs font-semibold text-white">
                Índice del Plan de Estudios ({{ filteredLessons().length }})
              </p>
              <span class="font-mono-tech text-[11px] text-[#00D4FF]">
                {{ completedIds().length }} / {{ totalLessons }} acreditados
              </span>
            </div>

            @if (filteredLessons().length > 0) {
              <div class="space-y-1.5">
                @for (item of filteredLessons(); track item.id) {
                  @let isActive = activeLesson().id === item.id;
                  @let isDone = completedIds().includes(item.id);
                  <button
                    type="button"
                    (click)="selectLesson(item.id)"
                    class="flex w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-left transition-all"
                    [style.border-color]="isActive ? '#7C3AED' : 'rgba(255, 255, 255, 0.14)'"
                    [style.background-color]="
                      isActive ? 'rgba(124, 58, 237, 0.22)' : 'rgba(11, 17, 34, 0.85)'
                    "
                  >
                    <div class="min-w-0">
                      <p class="font-mono-tech text-[10px] text-sky-200/70">
                        <span class="font-semibold text-[#A78BFA]">{{ item.moduleLabel }}</span> ·
                        {{ item.durationLabel }} · {{ item.formatLabel }}
                      </p>
                      <p class="truncate font-display text-xs font-bold text-white sm:text-[13px]">{{ item.title }}</p>
                    </div>

                    <mat-icon
                      class="shrink-0 text-[16px]"
                      [style.color]="
                        isDone ? '#00D4FF' : isActive ? '#A78BFA' : 'rgba(186,230,253,0.45)'
                      "
                    >
                      {{ isDone ? 'verified' : item.videoSrc ? 'play_circle' : 'menu_book' }}
                    </mat-icon>
                  </button>
                }
              </div>
            } @else {
              <div class="flex flex-col items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#0B1122]/80 p-5 text-center">
                <p class="text-xs text-sky-100/80">
                  No se encontraron videos o módulos con "{{ searchQuery() }}".
                </p>
                <button
                  type="button"
                  (click)="clearSearch()"
                  class="rounded-lg border border-[#00D4FF]/40 bg-[#00D4FF]/15 px-3 py-1 text-[11px] font-semibold text-[#00D4FF]"
                >
                  Mostrar todos los módulos
                </button>
              </div>
            }
          </div>
        </div>
      </div>
    </section>
  `,
})
export class ElearningSection implements OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly microVideo = viewChild<ElementRef<HTMLVideoElement>>('microVideo');

  readonly selectedAge = input<AgeTrackId>('jovenes');
  readonly microAikEarned = output<number>();

  readonly totalLessons = MICRO_LESSONS.length;
  readonly categoryFilter = signal<MicroCategory>('todas');
  readonly syncWithAge = signal<boolean>(false);
  readonly activeLessonId = signal<string>(MICRO_LESSONS[0].id);
  readonly activeSlideIndex = signal<number>(0);
  readonly slideTimerRunning = signal<boolean>(false);
  readonly completedIds = signal<string[]>([]);
  readonly selectedAnswers = signal<Record<string, string>>({});
  readonly lastAnswerCorrect = signal<Record<string, boolean>>({});
  readonly feedbackMap = signal<Record<string, string>>({});
  readonly searchQuery = signal<string>('');
  readonly campusArtError = signal<boolean>(false);

  private slideInterval: ReturnType<typeof setInterval> | null = null;

  readonly activeTrackInfo = computed(() => AGE_TRACKS[this.selectedAge()]);

  readonly curriculum = computed(() =>
    computeCurriculumProgress(this.completedIds().length, this.totalLessons),
  );

  readonly filteredLessons = computed(() => {
    const cat = this.categoryFilter();
    const age = this.selectedAge();
    const byAge = this.syncWithAge();
    const query = this.searchQuery();
    return MICRO_LESSONS.filter((l) => {
      const matchCat = cat === 'todas' || l.category === cat;
      const matchAge = !byAge || l.recommendedAges.includes(age);
      const matchQuery = matchesMicroLessonSearch(query, [
        l.moduleLabel,
        l.code,
        l.title,
        l.categoryLabel,
        l.competencyLabel,
        l.audienceLabel,
        l.summary,
      ]);
      return matchCat && matchAge && matchQuery;
    });
  });

  readonly activeLesson = computed(() => {
    const filtered = this.filteredLessons();
    const current = filtered.find((l) => l.id === this.activeLessonId());
    if (current) {
      return current;
    }
    return filtered[0] ?? MICRO_LESSONS[0];
  });

  readonly hasNextLesson = computed(() => {
    const list = this.filteredLessons();
    const idx = list.findIndex((l) => l.id === this.activeLesson().id);
    return idx >= 0 && idx + 1 < list.length;
  });

  ngOnDestroy(): void {
    this.stopTimer();
  }

  toggleAgeSync(): void {
    this.syncWithAge.update((v) => !v);
    const list = this.filteredLessons();
    if (list.length > 0 && !list.some((l) => l.id === this.activeLessonId())) {
      this.selectLesson(list[0].id);
    }
  }

  setCategory(cat: MicroCategory): void {
    this.categoryFilter.set(cat);
    const list = this.filteredLessons();
    if (list.length > 0 && !list.some((l) => l.id === this.activeLessonId())) {
      this.selectLesson(list[0].id);
    }
  }

  selectLesson(id: string): void {
    this.stopTimer();
    this.activeLessonId.set(id);
    this.activeSlideIndex.set(0);
    const videoEl = this.microVideo()?.nativeElement;
    if (videoEl) {
      videoEl.pause();
      videoEl.currentTime = 0;
    }
  }

  goToNextLesson(): void {
    const list = this.filteredLessons();
    const idx = list.findIndex((l) => l.id === this.activeLesson().id);
    if (idx >= 0 && idx + 1 < list.length) {
      this.selectLesson(list[idx + 1].id);
    }
  }

  selectSlide(index: number): void {
    this.activeSlideIndex.set(index);
  }

  toggleAutoTimer(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    if (this.slideTimerRunning()) {
      this.stopTimer();
      return;
    }
    this.slideTimerRunning.set(true);
    this.slideInterval = setInterval(() => {
      const len = this.activeLesson().keyPoints.length;
      this.activeSlideIndex.update((i) => (i + 1) % len);
    }, 3500);
  }

  answerQuickCheck(lessonId: string, isCorrect: boolean): void {
    const lesson = MICRO_LESSONS.find((l) => l.id === lessonId);
    if (!lesson) {
      return;
    }
    const chosen = lesson.quickCheckOptions.find((o) => o.correct === isCorrect);
    if (chosen) {
      this.selectedAnswers.update((map) => ({...map, [lessonId]: chosen.label}));
    }
    this.lastAnswerCorrect.update((map) => ({...map, [lessonId]: isCorrect}));

    if (isCorrect) {
      const alreadyDone = this.completedIds().includes(lessonId);
      if (!alreadyDone) {
        this.completedIds.update((list) => [...list, lessonId]);
        this.microAikEarned.emit(25);
      }
      this.feedbackMap.update((map) => ({
        ...map,
        [lessonId]: alreadyDone
          ? 'Evaluación acreditada correctamente.'
          : 'Módulo acreditado · +25 AIK Score sumados.',
      }));
    } else {
      this.feedbackMap.update((map) => ({
        ...map,
        [lessonId]: 'Revisa el objetivo académico y el temario clave antes de reintentar.',
      }));
    }
  }

  onSearchInput(event: Event): void {
    const el = event.target as HTMLInputElement;
    this.searchQuery.set(el.value);
    const list = this.filteredLessons();
    if (list.length > 0 && !list.some((l) => l.id === this.activeLessonId())) {
      this.activeLessonId.set(list[0].id);
      this.activeSlideIndex.set(0);
    }
  }

  clearSearch(): void {
    this.searchQuery.set('');
  }

  private stopTimer(): void {
    if (this.slideInterval) {
      clearInterval(this.slideInterval);
      this.slideInterval = null;
    }
    this.slideTimerRunning.set(false);
  }
}
