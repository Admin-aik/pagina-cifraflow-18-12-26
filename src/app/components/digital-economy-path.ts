import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {AgeTrackId} from '../data/age-tracks.data';
import {
  advanceLearningPath,
  createInitialLearningPathState,
} from '../utils/cifra-logic';

export interface PathQuestion {
  prompt: string;
  options: {label: string; isCorrect: boolean; explanation: string}[];
}

export interface EconomyPathUnit {
  id: string;
  order: number;
  title: string;
  topic: string;
  duration: string;
  xpReward: number;
  aikReward: number;
  icon: string;
  accentHex: string;
  offsetClass: string;
  teenBrief: string;
  adultBrief: string;
  teenQuestions: PathQuestion[];
  adultQuestions: PathQuestion[];
}

const PATH_UNITS: EconomyPathUnit[] = [
  {
    id: 'unit-01',
    order: 1,
    title: 'Dinero Digital y Billeteras',
    topic: 'Fundamentos de pago y trazabilidad',
    duration: '2 min',
    xpReward: 20,
    aikReward: 15,
    icon: 'account_balance_wallet',
    accentHex: '#00D4FF',
    offsetClass: 'sm:pl-0',
    teenBrief:
      'Distingue saldo acreditado de capturas editadas al cobrar proyectos escolares, clips o ventas entre pares.',
    adultBrief:
      'Verifica liquidación real en banca y evita entregar inventario o servicios frente a transferencias diferidas.',
    teenQuestions: [
      {
        prompt: 'Al vender un diseño digital por chat, ¿qué confirma que el dinero ya es tuyo?',
        options: [
          {
            label: 'Ver el monto acreditado en tu saldo disponible dentro de la app oficial',
            isCorrect: true,
            explanation: 'Correcto. Solo el saldo disponible dentro de tu app bancaria garantiza liquidación real.',
          },
          {
            label: 'Una captura de pantalla enviada con urgencia por el comprador',
            isCorrect: false,
            explanation: 'Las capturas y PDFs se falsifican en segundos sin mover fondos reales.',
          },
          {
            label: 'Un enlace de confirmación recibido por mensaje directo',
            isCorrect: false,
            explanation: 'Nunca valides pagos mediante enlaces externos.',
          },
        ],
      },
      {
        prompt: '¿Qué ventaja clave ofrece usar billeteras con doble verificación en economía digital?',
        options: [
          {
            label: 'Impide retiros aunque alguien descubra tu contraseña inicial',
            isCorrect: true,
            explanation: 'Exacto. El segundo factor bloquea accesos no autorizados desde otros dispositivos.',
          },
          {
            label: 'Elimina las comisiones de toda red financiera',
            isCorrect: false,
            explanation: 'La doble verificación protege el acceso, no elimina costos operativos.',
          },
        ],
      },
    ],
    adultQuestions: [
      {
        prompt: 'Un cliente envía comprobante de pago interbancario fuera de horario. ¿Cuál es el protocolo seguro?',
        options: [
          {
            label: 'Esperar acreditación efectiva en saldo disponible antes de despachar',
            isCorrect: true,
            explanation: 'Correcto. Despachar sobre movimientos en tránsito expone el capital operativo.',
          },
          {
            label: 'Despachar de inmediato si el número de referencia parece largo',
            isCorrect: false,
            explanation: 'Los números de referencia pueden editarse o anularse antes de compensar.',
          },
          {
            label: 'Ingresar al enlace que viene dentro del PDF del cliente',
            isCorrect: false,
            explanation: 'Ese patrón es phishing frecuente sobre áreas de cobranza.',
          },
        ],
      },
      {
        prompt: 'En cobros bimonetarios, ¿qué práctica protege el margen del negocio?',
        options: [
          {
            label: 'Conciliar tasa de referencia oficial y costo de reposición al cierre diario',
            isCorrect: true,
            explanation: 'Exacto. Evita descapitalización silenciosa entre cobro y reposición.',
          },
          {
            label: 'Fijar precios anuales sin revisar variaciones de insumos',
            isCorrect: false,
            explanation: 'Ignorar la variación de insumos erosiona la liquidez operativa.',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-02',
    order: 2,
    title: 'Escudo Antifraude y Códigos OTP',
    topic: 'Defensa de cuentas y enlaces reales',
    duration: '2 min',
    xpReward: 20,
    aikReward: 15,
    icon: 'phonelink_lock',
    accentHex: '#7C3AED',
    offsetClass: 'sm:pl-7',
    teenBrief:
      'Bloquea mensajes falsos de soporte técnico en juegos, redes de creadores y cuentas de estudio.',
    adultBrief:
      'Neutraliza suplantación de proveedores, enlaces acortados y secuestro de sesiones bancarias.',
    teenQuestions: [
      {
        prompt: 'Una cuenta llamada "Soporte_Verificado" pide reenviar tu código SMS de 6 dígitos en 10 minutos. ¿Qué haces?',
        options: [
          {
            label: 'Bloquear el chat: el código OTP jamás se comparte con terceros ni soporte',
            isCorrect: true,
            explanation: '¡Muy bien! Quien recibe tu código OTP puede secuestrar tu perfil completo.',
          },
          {
            label: 'Reenviarlo rápido para evitar que cierren tu cuenta',
            isCorrect: false,
            explanation: 'La prisa artificial busca engañarte para robar el acceso.',
          },
          {
            label: 'Responder pidiendo que primero envíen su usuario',
            isCorrect: false,
            explanation: 'Interactuar con atacantes abre la puerta a más ingeniería social.',
          },
        ],
      },
      {
        prompt: 'Antes de iniciar sesión en un sitio nuevo para creadores, ¿qué revisas primero?',
        options: [
          {
            label: 'Que el dominio raíz exacto coincida letra por letra con la plataforma oficial',
            isCorrect: true,
            explanation: 'Correcto. Un dominio con una letra alterada revela suplantación inmediata.',
          },
          {
            label: 'Que los colores de la página sean parecidos al logotipo',
            isCorrect: false,
            explanation: 'Los sitios falsos copian logotipos y colores con exactitud visual.',
          },
        ],
      },
    ],
    adultQuestions: [
      {
        prompt: 'Recibes un correo de un proveedor habitual solicitando cambiar su cuenta bancaria por auditoría urgente.',
        options: [
          {
            label: 'Llamar al teléfono histórico registrado fuera del correo para confirmar',
            isCorrect: true,
            explanation: 'Exacto. La verificación fuera de banda detiene el fraude BEC empresarial.',
          },
          {
            label: 'Responder al mismo correo preguntando si es real',
            isCorrect: false,
            explanation: 'Si el buzón fue suplantado o comprometido, responderás al atacante.',
          },
          {
            label: 'Hacer una transferencia pequeña de prueba a la cuenta nueva',
            isCorrect: false,
            explanation: 'Enviar fondos sin validar canal independiente expone dinero y confirma el ataque.',
          },
        ],
      },
      {
        prompt: '¿Qué medida reduce el impacto si un colaborador cae en un enlace malicioso?',
        options: [
          {
            label: 'Separar cuentas de consulta de las llaves de autorización y aplicar 2FA física o app',
            isCorrect: true,
            explanation: 'Correcto. Privilegios mínimos y 2FA robusto contienen incidentes a tiempo.',
          },
          {
            label: 'Usar la misma clave maestra en todas las herramientas del equipo',
            isCorrect: false,
            explanation: 'Reutilizar contraseñas multiplica el alcance de una sola filtración.',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-03',
    order: 3,
    title: 'Precios, Comisiones y Margen Real',
    topic: 'Economía de creadores y emprendedores',
    duration: '3 min',
    xpReward: 25,
    aikReward: 20,
    icon: 'trending_up',
    accentHex: '#F472B6',
    offsetClass: 'sm:pl-12',
    teenBrief:
      'Calcula comisiones de plataformas, software y envíos para saber cuánto ganas realmente con tus proyectos.',
    adultBrief:
      'Diferencia ingreso bruto de margen neto descontando pasarelas, impuestos, software y devoluciones.',
    teenQuestions: [
      {
        prompt: 'Vendes un paquete digital en $20, pero la pasarela cobra $1.40 y gastaste $6 en promoción. ¿Cuál es tu margen antes de ahorro?',
        options: [
          {
            label: '$12.60 disponibles reales tras descontar pasarela y pauta',
            isCorrect: true,
            explanation: '¡Exacto! 20 - 1.40 - 6 = $12.60 reales.',
          },
          {
            label: '$20 completos porque el producto es digital',
            isCorrect: false,
            explanation: 'Todo producto digital asume comisiones de cobro, herramientas y promoción.',
          },
          {
            label: '$18.60 sin contar la promoción',
            isCorrect: false,
            explanation: 'Omitir el gasto de adquisición distorsiona tu rentabilidad real.',
          },
        ],
      },
      {
        prompt: '¿Por qué un creador digital construye una lista propia de contactos además de redes sociales?',
        options: [
          {
            label: 'Mantiene comunicación directa con su audiencia aunque cambie el algoritmo',
            isCorrect: true,
            explanation: 'Correcto. La audiencia propia protege ingresos recurrentes a largo plazo.',
          },
          {
            label: 'Para publicar más enlaces sin estrategia educativa',
            isCorrect: false,
            explanation: 'El canal propio funciona aportando valor y continuidad.',
          },
        ],
      },
    ],
    adultQuestions: [
      {
        prompt: 'Una tienda online duplica ventas en monto bruto, pero su caja mensual baja. ¿Qué suele estar fallando?',
        options: [
          {
            label: 'Comisiones, costo de reposición y pauta superan el margen de contribución unitario',
            isCorrect: true,
            explanation: 'Exacto. Crecer en ventas brutas con margen negativo acelera la pérdida de caja.',
          },
          {
            label: 'Tener demasiados controles contables semanales',
            isCorrect: false,
            explanation: 'El registro semanal permite corregir precios antes de perder liquidez.',
          },
          {
            label: 'Separar un fondo de contingencia operativo',
            isCorrect: false,
            explanation: 'El fondo protege la estabilidad; no reduce el margen unitario.',
          },
        ],
      },
      {
        prompt: '¿Qué indicador define si puedes escalar inversión en herramientas SaaS o pauta?',
        options: [
          {
            label: 'Que el margen neto unitario cubra la reposición y deje reserva líquida positiva',
            isCorrect: true,
            explanation: 'Correcto. Solo se escala lo que ya genera margen neto verificable.',
          },
          {
            label: 'La cantidad de visualizaciones sin validar conversión',
            isCorrect: false,
            explanation: 'Métricas de vanidad sin retorno neto no sostienen costos fijos.',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-04',
    order: 4,
    title: 'Liquidez y Defensa ante Inflación',
    topic: 'Reservas tácticas sin pánico',
    duration: '3 min',
    xpReward: 25,
    aikReward: 20,
    icon: 'savings',
    accentHex: '#00D4FF',
    offsetClass: 'sm:pl-5',
    teenBrief:
      'Organiza tu reserva antes de comprar mejoras y evita gastar todo cuando suben las suscripciones.',
    adultBrief:
      'Construye colchón de 3 a 6 meses y evita inmovilizar el 100% de la caja operativa en activos ilíquidos.',
    teenQuestions: [
      {
        prompt: 'En un mes bueno ganaste el doble editando videos, pero el siguiente mes suele tener menos pedidos. ¿Qué decisión es más sólida?',
        options: [
          {
            label: 'Separar primero un 30% de reserva líquida y cubrir suscripciones clave',
            isCorrect: true,
            explanation: '¡Gran criterio! La reserva suaviza meses bajos sin frenar tus proyectos.',
          },
          {
            label: 'Gastar el 100% ese mismo fin de semana en equipo opcional',
            isCorrect: false,
            explanation: 'Sin reserva líquida, un mes bajo te obliga a frenar herramientas esenciales.',
          },
          {
            label: 'Invertir todo en una moneda viral sin liquidez de salida',
            isCorrect: false,
            explanation: 'Exponer tu caja completa a alta volatilidad puede dejarte sin liquidez.',
          },
        ],
      },
      {
        prompt: 'Si tus suscripciones digitales suben 15% por inflación, ¿qué acción protege tus finanzas?',
        options: [
          {
            label: 'Auditar qué herramientas usas realmente, cancelar duplicadas y ajustar presupuesto',
            isCorrect: true,
            explanation: 'Correcto. Reducir fugas fijas compensa el aumento de precios sin endeudarte.',
          },
          {
            label: 'Ignorar los débitos automáticos hasta fin de año',
            isCorrect: false,
            explanation: 'Los cargos recurrentes acumulan pérdida silenciosa mes a mes.',
          },
        ],
      },
    ],
    adultQuestions: [
      {
        prompt: '¿Por qué es riesgoso mantener 0% de reserva líquida cuando existen variaciones inflacionarias o cambiarias?',
        options: [
          {
            label: 'Obliga a liquidar inventario o activos estratégicos con descuento ante imprevistos',
            isCorrect: true,
            explanation: 'Exacto. La liquidez da poder de negociación y evita ventas forzadas.',
          },
          {
            label: 'Porque la liquidez no cumple ningún rol en empresas con ventas activas',
            isCorrect: false,
            explanation: 'Incluso empresas rentables quiebran por iliquidez temporal.',
          },
          {
            label: 'Porque los bancos prohíben tener reservas operativas',
            isCorrect: false,
            explanation: 'Mantener colchón operativo es práctica estándar de gestión de riesgo.',
          },
        ],
      },
      {
        prompt: 'Al simular un choque de costos del 20%, ¿qué regla ayuda a preservar el capital?',
        options: [
          {
            label: 'Fijar topes máximos de pérdida diaria y priorizar reposición antes que expansión',
            isCorrect: true,
            explanation: 'Correcto. Cortar pérdidas a tiempo preserva capacidad de maniobra.',
          },
          {
            label: 'Duplicar deuda operativa para sostener precios congelados',
            isCorrect: false,
            explanation: 'Subsidiar precios con deuda acelera el desgaste patrimonial.',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-05',
    order: 5,
    title: 'Maestría y Bóveda AIK',
    topic: 'Reto integrador de economía digital',
    duration: '3 min',
    xpReward: 30,
    aikReward: 25,
    icon: 'emoji_events',
    accentHex: '#7C3AED',
    offsetClass: 'sm:pl-0',
    teenBrief:
      'Integra defensa digital, presupuesto y creación de valor para subir tu rango AIK Score.',
    adultBrief:
      'Consolida blindaje patrimonial, control antifraude y validación verificable de mérito.',
    teenQuestions: [
      {
        prompt: '¿Qué combinación te hace avanzar hacia el rango Multiplicador y Líder en Cifra Flow?',
        options: [
          {
            label: 'Unir prevención de fraudes (Aprender), simulaciones prudentes (Superar) y constancia',
            isCorrect: true,
            explanation: '¡Exacto! El mérito integral combina seguridad digital y criterio financiero.',
          },
          {
            label: 'Tomar riesgos extremos en cada jugada apostando toda la caja',
            isCorrect: false,
            explanation: 'El sistema penaliza exposición imprudente y premia disciplina constante.',
          },
          {
            label: 'Solo mirar videos sin validar tus decisiones',
            isCorrect: false,
            explanation: 'Practicar y comprobar criterio consolida el aprendizaje.',
          },
        ],
      },
      {
        prompt: 'Antes de pasar del simulador ($0 riesgo) a decisiones reales con tu propio dinero, ¿qué garantizas?',
        options: [
          {
            label: 'Haber probado escenarios adversos con margen de seguridad y cuentas protegidas',
            isCorrect: true,
            explanation: '¡Felicidades! Estás listo para seguir escalando tu AIK Score.',
          },
          {
            label: 'No usar contraseñas largas para entrar más rápido',
            isCorrect: false,
            explanation: 'La velocidad nunca debe sacrificar la protección de tus accesos.',
          },
        ],
      },
    ],
    adultQuestions: [
      {
        prompt: '¿Cuál es la mayor ventaja de entrenar decisiones económicas y antifraude en entorno simulado?',
        options: [
          {
            label: 'Detectar sesgos bajo presión sin perder capital real antes de operar en mercado abierto',
            isCorrect: true,
            explanation: 'Correcto. Corregir fallos en simulación ahorra errores costosos en la vida real.',
          },
          {
            label: 'Eliminar por completo la necesidad de verificar proveedores o contraseñas',
            isCorrect: false,
            explanation: 'La verificación continua sigue siendo obligatoria en toda operación real.',
          },
          {
            label: 'Compartir datos bancarios privados en tableros públicos',
            isCorrect: false,
            explanation: 'Tu aprendizaje y validaciones protegen la privacidad sin exponer cuentas reales.',
          },
        ],
      },
      {
        prompt: '¿Cómo valida la Bóveda de Mérito el progreso acumulado de un usuario o equipo?',
        options: [
          {
            label: 'Con comprobantes verificables vinculados al AIK Score sin exponer información financiera privada',
            isCorrect: true,
            explanation: '¡Maestría completada! Combinaste criterio económico, defensa y constancia.',
          },
          {
            label: 'Por antigüedad pasiva sin completar retos ni evaluaciones',
            isCorrect: false,
            explanation: 'Solo el mérito demostrado y constante habilita desbloqueos.',
          },
        ],
      },
    ],
  },
];

@Component({
  selector: 'app-digital-economy-path',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="ruta-digital"
      aria-labelledby="ruta-digital-heading"
      class="mx-auto w-full max-w-[1680px] px-2.5 pb-5 sm:px-6 md:px-8 lg:px-10 lg:pb-6 xl:px-14"
    >
      <div class="glass-panel galactic-frame rounded-2xl border border-[#00D4FF]/25 p-2.5 sm:rounded-3xl sm:p-4 lg:p-5">
        <!-- Section Header + Daily Habit Streak Telemetry -->
        <div class="flex flex-col gap-2 border-b border-white/10 pb-2 lg:flex-row lg:items-end lg:justify-between">
          <div class="max-w-2xl space-y-0.5">
            <p class="font-mono-tech text-[9.5px] tracking-wide text-[#00D4FF] sm:text-xs">
              Ruta Diaria de Economía Digital · $0 Riesgo
            </p>
            <h2
              id="ruta-digital-heading"
              class="font-display font-extrabold tracking-tight text-white"
              style="font-size: clamp(1.22rem, 2.6vw, 2rem); line-height: 1.08;"
            >
              Juega y domina la
              <span class="bg-gradient-to-r from-[#00D4FF] via-[#60A5FA] to-[#F472B6] bg-clip-text text-transparent">
                Economía Digital paso a paso
              </span>
            </h2>
          </div>

          <!-- Daily Habit & Energy Strip + Audience Mode Toggle -->
          <div class="flex flex-wrap items-center justify-between gap-1.5 sm:justify-end">
            <div
              class="flex items-center gap-2 rounded-xl border border-white/15 bg-[#0B1122]/90 px-2 py-1 font-mono-tech text-[10px] sm:gap-3 sm:px-3 sm:py-1.5 sm:text-xs"
              aria-label="Indicadores diarios de práctica"
            >
              <span class="inline-flex items-center gap-0.5">
                <mat-icon class="text-[14px] text-[#F472B6]">local_fire_department</mat-icon>
                <strong class="text-white">{{ pathState().streakDays }}d</strong>
              </span>
              <span aria-hidden="true" class="text-white/20">|</span>
              <span class="inline-flex items-center gap-0.5">
                <mat-icon class="text-[14px] text-[#00D4FF]">bolt</mat-icon>
                <strong class="text-[#00D4FF]">{{ pathState().xp }} XP</strong>
              </span>
              <span aria-hidden="true" class="text-white/20">|</span>
              <span class="inline-flex items-center gap-0.5">
                <mat-icon class="text-[14px] text-[#A78BFA]">verified_user</mat-icon>
                <strong class="text-white">{{ pathState().shields }}/{{ pathState().maxShields }}</strong>
              </span>
            </div>

            <div
              class="inline-flex items-center gap-0.5 rounded-xl border border-white/15 bg-[#0B1122]/85 p-0.5 sm:p-1"
              role="tablist"
              aria-label="Modo de retos por perfil"
            >
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="pathAudience() === 'jovenes'"
                (click)="setPathAudience('jovenes')"
                class="rounded-lg px-2 py-1 text-[10px] font-semibold whitespace-nowrap shrink-0 transition-colors sm:px-3 sm:py-1 sm:text-xs"
                [class.bg-[#7C3AED]]="pathAudience() === 'jovenes'"
                [class.text-white]="pathAudience() === 'jovenes'"
                [class.text-[#E6F1FF]]="pathAudience() !== 'jovenes'"
              >
                Adolescentes
              </button>
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="pathAudience() === 'adultos'"
                (click)="setPathAudience('adultos')"
                class="rounded-lg px-2 py-1 text-[10px] font-semibold whitespace-nowrap shrink-0 transition-colors sm:px-3 sm:py-1 sm:text-xs"
                [class.bg-[#00D4FF]]="pathAudience() === 'adultos'"
                [class.text-[#0F172A]]="pathAudience() === 'adultos'"
                [class.text-[#E6F1FF]]="pathAudience() !== 'adultos'"
              >
                Adultos
              </button>
            </div>
          </div>
        </div>

        <!-- Daily Progress Bar -->
        <div class="mt-2 flex items-center justify-between gap-3">
          <span class="truncate font-mono-tech text-[10px] text-sky-100/80 sm:text-xs">
            Ruta: {{ completedCount() }}/{{ units.length }} unidades ({{ progressPct() }}%)
          </span>
          <div class="h-1.5 w-28 shrink-0 overflow-hidden rounded-full bg-white/10 sm:w-56">
            <div
              class="h-full rounded-full bg-gradient-to-r from-[#7C3AED] via-[#00D4FF] to-[#F472B6] transition-all duration-300"
              [style.width.%]="progressPct()"
            ></div>
          </div>
        </div>

        <!-- 2-Column Interactive Layout: Left Compact Trail | Right Playable Challenge Card -->
        @let unit = activeUnit();
        @let questions = activeQuestions();
        @let qIdx = activeQuestionIndex();
        @let currentQ = questions[qIdx];
        <div class="mt-2 grid grid-cols-1 items-start gap-2.5 lg:mt-3 lg:grid-cols-12 lg:gap-4">
          <!-- Left Column: Mobile 5-column horizontal stepper / Desktop winding trail -->
          <div class="space-y-2 lg:col-span-5">
            <div class="rounded-2xl border border-white/15 bg-[#0B1122]/85 p-1.5 sm:p-3">
              <div class="hidden items-center justify-between border-b border-white/10 pb-1.5 lg:flex">
                <p class="font-mono-tech text-xs text-[#A78BFA]">
                  Mapa de Unidades · Toca un nodo
                </p>
                <span class="font-mono-tech text-xs text-[#00D4FF]">{{ progressPct() }}%</span>
              </div>

              <!-- Mobile & Tablet 5-up horizontal node selector (keeps whole section in 1 view) -->
              <div class="grid grid-cols-5 gap-1 lg:hidden">
                @for (item of units; track item.id) {
                  @let isDone = isUnitCompleted(item.id);
                  @let isCurrent = activeUnitId() === item.id;
                  <button
                    type="button"
                    (click)="selectUnit(item.id)"
                    [attr.aria-label]="'Unidad ' + item.order + ': ' + item.title"
                    class="flex flex-col items-center justify-center rounded-lg border py-1 px-1 text-center transition-colors"
                    [style.border-color]="isCurrent ? '#00D4FF' : isDone ? '#7C3AED' : 'rgba(255,255,255,0.16)'"
                    [style.background-color]="isCurrent ? 'rgba(0,212,255,0.18)' : isDone ? 'rgba(124,58,237,0.22)' : '#101933'"
                  >
                    <mat-icon
                      class="text-[15px]"
                      [style.color]="isCurrent ? '#00D4FF' : isDone ? '#A78BFA' : '#CBD5E1'"
                    >
                      {{ isDone && !isCurrent ? 'check' : item.icon }}
                    </mat-icon>
                    <span class="font-mono-tech text-[9px] font-bold text-white">0{{ item.order }}</span>
                  </button>
                }
              </div>

              <!-- Desktop Stepped Winding Node Trail -->
              <div class="relative mt-2.5 hidden flex-col items-start space-y-2 lg:flex">
                @for (item of units; track item.id; let idx = $index) {
                  @let isDone = isUnitCompleted(item.id);
                  @let isCurrent = activeUnitId() === item.id;
                  <div class="relative flex w-full items-center gap-2.5 transition-transform duration-150" [class]="item.offsetClass">
                    <button
                      type="button"
                      (click)="selectUnit(item.id)"
                      [attr.aria-label]="'Jugar unidad ' + item.order + ': ' + item.title"
                      [attr.aria-current]="isCurrent ? 'step' : null"
                      class="group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 transition-transform duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D4FF]"
                      [style.border-color]="
                        isCurrent ? '#00D4FF' : isDone ? '#7C3AED' : 'rgba(255,255,255,0.2)'
                      "
                      [style.background-color]="
                        isCurrent ? '#00D4FF' : isDone ? 'rgba(124,58,237,0.32)' : '#101933'
                      "
                    >
                      <mat-icon
                        class="text-[18px]"
                        [style.color]="isCurrent ? '#0F172A' : isDone ? '#00D4FF' : '#CBD5E1'"
                      >
                        {{ isDone && !isCurrent ? 'check' : item.icon }}
                      </mat-icon>
                    </button>

                    <button
                      type="button"
                      (click)="selectUnit(item.id)"
                      class="min-w-0 flex-1 rounded-xl border px-2.5 py-1.5 text-left transition-colors"
                      [style.border-color]="isCurrent ? '#00D4FF' : 'rgba(255,255,255,0.12)'"
                      [style.background-color]="
                        isCurrent ? 'rgba(0,212,255,0.12)' : 'rgba(16,25,51,0.75)'
                      "
                    >
                      <div class="flex items-center justify-between gap-2 font-mono-tech text-[10px]">
                        <span [style.color]="isCurrent ? '#00D4FF' : '#A78BFA'">
                          Unidad 0{{ item.order }} · {{ isDone ? 'Superada' : isCurrent ? 'Activa' : 'Disponible' }}
                        </span>
                        <span class="shrink-0 whitespace-nowrap text-sky-200/75">+{{ item.xpReward }} XP</span>
                      </div>
                      <p class="truncate font-display text-xs font-bold text-white sm:text-[13px]">
                        {{ item.title }}
                      </p>
                    </button>
                  </div>
                }
              </div>
            </div>

            <!-- Compact Path Illustration Card (desktop lg only so mobile fits in single screen) -->
            <div class="hidden overflow-hidden rounded-2xl border border-white/15 bg-[#0B1122] lg:block">
              <div class="relative aspect-[21/9] w-full overflow-hidden">
                @if (!pathArtError()) {
                  <img
                    src="/src/assets/images/visual_ruta_economia_digital_1797453141205.jpg"
                    alt="Mapa visual ascendente de economía digital con nodos de progreso hacia la bóveda AIK"
                    referrerpolicy="no-referrer"
                    (error)="pathArtError.set(true)"
                    class="h-full w-full object-cover object-center"
                  />
                } @else {
                  <div
                    class="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#7C3AED]/25 via-[#0B1122] to-[#00D4FF]/20 p-4 text-center"
                  >
                    <mat-icon class="text-[32px] text-[#00D4FF]">route</mat-icon>
                    <p class="mt-1 font-display text-sm font-bold text-white">
                      Ruta de Economía Digital
                    </p>
                  </div>
                }
              </div>
              <div class="flex items-center justify-between gap-2 border-t border-white/10 bg-[#101933]/95 px-3 py-1.5 font-mono-tech text-[10.5px]">
                <span class="text-sky-100/80">Bóveda de Maestría · Economía Digital</span>
                <span class="font-semibold text-[#00D4FF]">5 niveles jugables</span>
              </div>
            </div>
          </div>

          <!-- Right Column: Interactive Playable Lesson Arena -->
          <div class="rounded-2xl border border-white/15 bg-[#101933]/92 p-3 sm:p-5 lg:col-span-7">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
              <div>
                <p class="font-mono-tech text-[10px] text-[#00D4FF] sm:text-xs">
                  Unidad 0{{ unit.order }} · {{ unit.duration }} · {{ pathAudience() === 'adultos' ? 'Adultos' : 'Adolescentes' }}
                </p>
                <h3 class="mt-0.5 font-display text-base font-extrabold text-white sm:text-lg">
                  {{ unit.title }}
                </h3>
              </div>

              <div class="font-mono-tech text-[11px] text-sky-100/80">
                Reto {{ qIdx + 1 }}/{{ questions.length }} · +{{ unit.aikReward }} AIK
              </div>
            </div>

            <p class="mt-2 line-clamp-2 text-[11px] leading-snug text-[#E6F1FF]/90 sm:text-sm sm:line-clamp-none">
              {{ pathAudience() === 'adultos' ? unit.adultBrief : unit.teenBrief }}
            </p>

            <!-- Interactive Step Indicators -->
            <div class="mt-2.5 flex items-center gap-1.5">
              @for (q of questions; track q.prompt; let stepIdx = $index) {
                <button
                  type="button"
                  (click)="goToQuestion(stepIdx)"
                  [attr.aria-label]="'Ir al reto ' + (stepIdx + 1)"
                  class="h-1.5 flex-1 rounded-full transition-colors"
                  [class.bg-[#00D4FF]]="stepIdx <= qIdx || isUnitCompleted(unit.id)"
                  [class.bg-white/15]="stepIdx > qIdx && !isUnitCompleted(unit.id)"
                ></button>
              }
            </div>

            <!-- Active Micro-Challenge Question -->
            <div class="mt-2.5 space-y-2 rounded-xl border border-white/12 bg-[#0B1122]/90 p-2.5 sm:mt-3.5 sm:space-y-3 sm:rounded-2xl sm:p-4">
              <p class="font-display text-xs font-bold leading-snug text-white sm:text-base">
                {{ currentQ.prompt }}
              </p>

              <div class="space-y-1.5 sm:space-y-2">
                @for (opt of currentQ.options; track opt.label) {
                  @let isPicked = selectedOptionLabel() === opt.label;
                  <button
                    type="button"
                    (click)="submitOption(opt)"
                    class="flex w-full items-start justify-between gap-2.5 rounded-xl border px-3 py-2 text-left text-[11.5px] leading-snug transition-colors sm:px-4 sm:py-2.5 sm:text-sm"
                    [style.border-color]="
                      isPicked
                        ? opt.isCorrect
                          ? '#00D4FF'
                          : '#F472B6'
                        : 'rgba(255,255,255,0.16)'
                    "
                    [style.background-color]="
                      isPicked
                        ? opt.isCorrect
                          ? 'rgba(0,212,255,0.14)'
                          : 'rgba(244,114,182,0.14)'
                        : 'rgba(16,25,51,0.88)'
                    "
                  >
                    <span class="font-medium text-white">{{ opt.label }}</span>
                    @if (isPicked) {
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

              @if (stepFeedback(); as fb) {
                <div
                  class="flex flex-col gap-2 rounded-xl border p-2.5 sm:flex-row sm:items-center sm:justify-between sm:p-3.5"
                  [style.border-color]="stepCorrect() ? 'rgba(0,212,255,0.45)' : 'rgba(244,114,182,0.5)'"
                  [style.background-color]="
                    stepCorrect() ? 'rgba(0,212,255,0.1)' : 'rgba(244,114,182,0.1)'
                  "
                >
                  <div class="space-y-0.5">
                    <p
                      class="font-display text-[11px] font-bold sm:text-xs"
                      [style.color]="stepCorrect() ? '#00D4FF' : '#F9A8D4'"
                    >
                      {{ stepCorrect() ? 'Decisión acertada' : 'Revisa este criterio (-1 escudo)' }}
                    </p>
                    <p class="text-[11px] leading-snug text-[#E6F1FF]/90 sm:text-xs">{{ fb }}</p>
                  </div>

                  @if (stepCorrect()) {
                    @if (qIdx + 1 < questions.length) {
                      <button
                        type="button"
                        (click)="nextStepOrUnit()"
                        class="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#00D4FF] px-3 py-1.5 text-[11px] font-bold text-[#0F172A] whitespace-nowrap hover:opacity-95 sm:rounded-xl sm:text-xs"
                      >
                        <span>Siguiente reto</span>
                        <mat-icon class="text-[15px]">arrow_forward</mat-icon>
                      </button>
                    } @else if (hasNextUnit()) {
                      <button
                        type="button"
                        (click)="advanceToNextUnit()"
                        class="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#7C3AED] px-3 py-1.5 text-[11px] font-bold text-white whitespace-nowrap hover:bg-[#6D28D9] sm:rounded-xl sm:text-xs"
                      >
                        <span>Siguiente unidad</span>
                        <mat-icon class="text-[15px]">arrow_forward</mat-icon>
                      </button>
                    } @else {
                      <span class="font-mono-tech shrink-0 text-xs font-bold text-[#00D4FF]">
                        Ruta completada
                      </span>
                    }
                  }
                </div>
              }
            </div>

            <!-- Action Footer -->
            <div class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 sm:mt-4 sm:pt-3.5">
              <button
                type="button"
                (click)="resetUnitChallenge()"
                class="inline-flex items-center gap-1 rounded-xl border border-white/20 px-3 py-1.5 text-[11px] font-semibold text-[#E6F1FF] whitespace-nowrap hover:bg-white/10 sm:text-xs"
              >
                <mat-icon class="text-[14px]">refresh</mat-icon>
                <span>Reiniciar</span>
              </button>

              <button
                type="button"
                (click)="launchFullPractice()"
                class="inline-flex items-center gap-1.5 rounded-xl bg-[#F472B6] px-3.5 py-1.5 text-[11px] font-bold text-[#0F172A] whitespace-nowrap hover:opacity-95 sm:px-4 sm:py-2 sm:text-xs"
              >
                <mat-icon class="text-[15px]">sports_esports</mat-icon>
                <span>Simulador completo</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class DigitalEconomyPath {
  readonly selectedAge = input<AgeTrackId>('jovenes');
  readonly pathAikEarned = output<number>();
  readonly openSimulator = output<AgeTrackId>();

  readonly units = PATH_UNITS;
  readonly pathState = signal(createInitialLearningPathState());
  readonly activeUnitId = signal<string>('unit-02');
  readonly activeQuestionIndex = signal<number>(0);
  readonly selectedOptionLabel = signal<string | null>(null);
  readonly stepFeedback = signal<string | null>(null);
  readonly stepCorrect = signal<boolean>(false);
  readonly pathAudience = signal<'jovenes' | 'adultos'>('jovenes');
  readonly pathArtError = signal<boolean>(false);
  readonly rewardedUnitIds = signal<string[]>(['unit-01']);

  constructor() {
    effect(() => {
      const age = this.selectedAge();
      if (age === 'adultos') {
        this.pathAudience.set('adultos');
      } else {
        this.pathAudience.set('jovenes');
      }
    });
  }

  readonly activeUnit = computed(
    () => this.units.find((u) => u.id === this.activeUnitId()) ?? this.units[0],
  );

  readonly activeQuestions = computed(() =>
    this.pathAudience() === 'adultos'
      ? this.activeUnit().adultQuestions
      : this.activeUnit().teenQuestions,
  );

  readonly completedCount = computed(() => this.pathState().completedUnitIds.length);
  readonly progressPct = computed(() =>
    Math.round((this.completedCount() / this.units.length) * 100),
  );

  readonly hasNextUnit = computed(() => {
    const idx = this.units.findIndex((u) => u.id === this.activeUnitId());
    return idx >= 0 && idx + 1 < this.units.length;
  });

  isUnitCompleted(unitId: string): boolean {
    return this.pathState().completedUnitIds.includes(unitId);
  }

  setPathAudience(audience: 'jovenes' | 'adultos'): void {
    this.pathAudience.set(audience);
    this.resetUnitChallenge();
  }

  selectUnit(unitId: string): void {
    this.activeUnitId.set(unitId);
    this.resetUnitChallenge();
  }

  goToQuestion(index: number): void {
    this.activeQuestionIndex.set(index);
    this.selectedOptionLabel.set(null);
    this.stepFeedback.set(null);
    this.stepCorrect.set(false);
  }

  submitOption(opt: {label: string; isCorrect: boolean; explanation: string}): void {
    this.selectedOptionLabel.set(opt.label);
    this.stepCorrect.set(opt.isCorrect);
    this.stepFeedback.set(opt.explanation);

    const unit = this.activeUnit();
    const isFinalQuestion = this.activeQuestionIndex() + 1 >= this.activeQuestions().length;
    const completesUnitNow = opt.isCorrect && isFinalQuestion;

    this.pathState.update((state) =>
      advanceLearningPath(state, unit.id, opt.isCorrect, unit.xpReward, completesUnitNow),
    );

    if (completesUnitNow && !this.rewardedUnitIds().includes(unit.id)) {
      this.rewardedUnitIds.update((list) => [...list, unit.id]);
      this.pathAikEarned.emit(unit.aikReward);
    }
  }

  nextStepOrUnit(): void {
    const nextIdx = this.activeQuestionIndex() + 1;
    if (nextIdx < this.activeQuestions().length) {
      this.goToQuestion(nextIdx);
    }
  }

  advanceToNextUnit(): void {
    const idx = this.units.findIndex((u) => u.id === this.activeUnitId());
    if (idx >= 0 && idx + 1 < this.units.length) {
      this.selectUnit(this.units[idx + 1].id);
    }
  }

  resetUnitChallenge(): void {
    this.activeQuestionIndex.set(0);
    this.selectedOptionLabel.set(null);
    this.stepFeedback.set(null);
    this.stepCorrect.set(false);
  }

  launchFullPractice(): void {
    this.openSimulator.emit(this.pathAudience());
  }
}
