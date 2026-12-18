import {isPlatformBrowser} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  PLATFORM_ID,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {AgeTrackId} from '../data/age-tracks.data';
import {
  acquireOrUpgradeBoardAsset,
  advanceToBoardFinish,
  applyBoardTileAnswer,
  BOARD_FINISH_BONUS,
  BOARD_FINISH_INDEX,
  BoardGameState,
  BoardTileSpec,
  calculateTileRent,
  calculateUpgradeCost,
  createInitialBoardGameState,
  resolveBoardOutcome,
} from '../utils/cifra-logic';

export interface TileQuestionOption {
  id: string;
  label: string;
  isCorrect: boolean;
  feedback: string;
}

export interface TileQuestionSpec {
  pillar: 'Educación Financiera' | 'Economía Digital' | 'Ciberseguridad Integral';
  prompt: string;
  rewardCash: number;
  rewardAik: number;
  options: TileQuestionOption[];
}

export interface RetroBoardTile extends BoardTileSpec {
  gridPosClass: string;
  lessonSummary: string;
  question: TileQuestionSpec;
}

interface EconomyEventCard {
  headline: string;
  detail: string;
  cashDelta: number;
  aikBonus: number;
}

interface QuestionFeedbackState {
  tileCode: string;
  tileName: string;
  isCorrect: boolean;
  feedback: string;
  rewardLabel: string;
}

const RETRO_BOARD_TILES: RetroBoardTile[] = [
  {
    index: 0,
    code: '00',
    name: 'INICIO · SALIDA',
    sector: 'Inicio',
    kind: 'start',
    price: 0,
    baseRent: 0,
    accentHex: '#00D4FF',
    icon: 'play_circle',
    gridPosClass: 'col-start-1 row-start-1',
    lessonSummary: 'Punto de partida con 1,500 Cifras base. Lanza los dados para avanzar hacia la Meta (19).',
    question: {
      pillar: 'Educación Financiera',
      prompt: 'Antes de invertir en tu primer activo digital en el tablero, ¿qué debe respaldar tu caja?',
      rewardCash: 40,
      rewardAik: 10,
      options: [
        {
          id: 'a',
          label: 'Un colchón líquido para cubrir gastos fijos y riesgos imprevistos',
          isCorrect: true,
          feedback: 'Exacto. Separar liquidez base evita quedarte sin margen ante rentas o caídas.',
        },
        {
          id: 'b',
          label: 'Comprometer el 100% del efectivo en el primer turno sin reserva',
          isCorrect: false,
          feedback: 'Gastar todo de golpe te deja vulnerable ante el primer choque o renta rival.',
        },
      ],
    },
  },
  {
    index: 1,
    code: '01',
    name: 'Pasarela QR',
    sector: 'Pagos',
    kind: 'asset',
    price: 140,
    baseRent: 35,
    accentHex: '#00D4FF',
    icon: 'qr_code_2',
    gridPosClass: 'col-start-2 row-start-1',
    lessonSummary: 'Cobros instantáneos verificados directamente en saldo bancario.',
    question: {
      pillar: 'Ciberseguridad Integral',
      prompt: 'En Pasarela QR, un cliente envía un PDF de pago y exige entrega inmediata. ¿Qué haces?',
      rewardCash: 55,
      rewardAik: 12,
      options: [
        {
          id: 'a',
          label: 'Abres tu app bancaria oficial y entregas solo tras ver el saldo acreditado',
          isCorrect: true,
          feedback: 'Correcto. Las capturas o PDF se editan en segundos; solo vale el saldo disponible.',
        },
        {
          id: 'b',
          label: 'Entregas al instante si la referencia y el monto coinciden en el PDF',
          isCorrect: false,
          feedback: 'Riesgo alto: los comprobantes falsificados imitan referencias reales.',
        },
      ],
    },
  },
  {
    index: 2,
    code: '02',
    name: 'Caja de Mercado',
    sector: 'Evento',
    kind: 'event',
    price: 0,
    baseRent: 0,
    accentHex: '#F472B6',
    icon: 'auto_awesome',
    gridPosClass: 'col-start-3 row-start-1',
    lessonSummary: 'Carta dinámica de tendencia digital, pauta o control de fugas.',
    question: {
      pillar: 'Economía Digital',
      prompt: 'Al abrir Caja de Mercado, ¿qué indicador define si una campaña digital fue rentable?',
      rewardCash: 60,
      rewardAik: 12,
      options: [
        {
          id: 'a',
          label: 'El margen neto obtenido tras descontar costo de pauta y comisiones',
          isCorrect: true,
          feedback: 'Muy bien. Vistas o clics sin margen neto no sostienen el negocio.',
        },
        {
          id: 'b',
          label: 'La cantidad total de "me gusta" sin revisar ingresos ni gastos',
          isCorrect: false,
          feedback: 'Las métricas de vanidad no garantizan rentabilidad real.',
        },
      ],
    },
  },
  {
    index: 3,
    code: '03',
    name: 'Billetera Cloud',
    sector: 'Pagos',
    kind: 'asset',
    price: 180,
    baseRent: 45,
    accentHex: '#00D4FF',
    icon: 'account_balance_wallet',
    gridPosClass: 'col-start-4 row-start-1',
    lessonSummary: 'Custodia digital protegida con segundo factor y control de egresos.',
    question: {
      pillar: 'Ciberseguridad Integral',
      prompt: '¿Qué configuración blinda mejor tu Billetera Cloud frente a accesos no autorizados?',
      rewardCash: 60,
      rewardAik: 12,
      options: [
        {
          id: 'a',
          label: 'Segundo factor (2FA) por aplicación autenticadora y clave única',
          isCorrect: true,
          feedback: 'Exacto. El 2FA por app bloquea robos incluso si alguien filtra tu contraseña.',
        },
        {
          id: 'b',
          label: 'Usar la misma clave de tus redes sociales para no olvidarla',
          isCorrect: false,
          feedback: 'Reutilizar contraseñas multiplica el riesgo en todas tus cuentas.',
        },
      ],
    },
  },
  {
    index: 4,
    code: '04',
    name: 'Zona Antifraude',
    sector: 'Seguridad',
    kind: 'shield',
    price: 0,
    baseRent: 0,
    accentHex: '#7C3AED',
    icon: 'verified_user',
    gridPosClass: 'col-start-5 row-start-1',
    lessonSummary: 'Punto seguro: bloqueas solicitudes falsas de código OTP y ganas +10 AIK.',
    question: {
      pillar: 'Ciberseguridad Integral',
      prompt: 'En Zona Antifraude llega un SMS con un código OTP de 6 dígitos y alguien pide reenviarlo. ¿Qué es ese código?',
      rewardCash: 65,
      rewardAik: 15,
      options: [
        {
          id: 'a',
          label: 'Una llave única personal: quien la recibe puede tomar el control de tu cuenta',
          isCorrect: true,
          feedback: 'Perfecto. Ningún soporte legítimo solicita jamás tu código OTP por chat o llamada.',
        },
        {
          id: 'b',
          label: 'Un código público necesario para activar premios o verificaciones',
          isCorrect: false,
          feedback: 'Entregar el OTP entrega el acceso directo a tu cuenta y billetera.',
        },
      ],
    },
  },
  {
    index: 5,
    code: '05',
    name: 'Estudio Streaming',
    sector: 'Creadores',
    kind: 'asset',
    price: 210,
    baseRent: 50,
    accentHex: '#7C3AED',
    icon: 'podcasts',
    gridPosClass: 'col-start-6 row-start-1',
    lessonSummary: 'Producción audiovisual con audiencia propia independiente del algoritmo.',
    question: {
      pillar: 'Economía Digital',
      prompt: '¿Por qué un Estudio Streaming necesita construir comunidad o lista propia fuera de una sola red?',
      rewardCash: 65,
      rewardAik: 12,
      options: [
        {
          id: 'a',
          label: 'Evita perder ingresos si cambia el algoritmo o suspenden un canal',
          isCorrect: true,
          feedback: 'Correcto. La audiencia propia reduce la dependencia de plataformas externas.',
        },
        {
          id: 'b',
          label: 'Porque publicar en un único perfil garantiza alcance permanente',
          isCorrect: false,
          feedback: 'Los algoritmos cambian constantemente; diversificar canales protege tu ingreso.',
        },
      ],
    },
  },
  {
    index: 6,
    code: '06',
    name: 'Tienda Plantillas',
    sector: 'Creadores',
    kind: 'asset',
    price: 230,
    baseRent: 55,
    accentHex: '#7C3AED',
    icon: 'storefront',
    gridPosClass: 'col-start-6 row-start-2',
    lessonSummary: 'Activos digitales replicables con margen neto tras comisiones de pasarela.',
    question: {
      pillar: 'Educación Financiera',
      prompt: 'Vendes una plantilla digital a 20 Cifras pero la pasarela cobra 10% y pagas 2 Cifras de servicio. ¿Cuál es tu ingreso neto?',
      rewardCash: 70,
      rewardAik: 12,
      options: [
        {
          id: 'a',
          label: '16 Cifras netas (20 menos 2 de pasarela y 2 de servicio)',
          isCorrect: true,
          feedback: 'Exacto. Calcular comisiones antes de fijar precios cuida tu margen real.',
        },
        {
          id: 'b',
          label: '20 Cifras completas porque el archivo es digital',
          isCorrect: false,
          feedback: 'Incluso en productos digitales debes descontar pasarelas, herramientas e impuestos.',
        },
      ],
    },
  },
  {
    index: 7,
    code: '07',
    name: 'Auditoría Red',
    sector: 'Evento',
    kind: 'event',
    price: 0,
    baseRent: 0,
    accentHex: '#F472B6',
    icon: 'radar',
    gridPosClass: 'col-start-6 row-start-3',
    lessonSummary: 'Revisión periódica de suscripciones, accesos y enlaces de proveedores.',
    question: {
      pillar: 'Educación Financiera',
      prompt: 'En Auditoría Red revisas tus cargos mensuales digitales. ¿Qué fuga silenciosa conviene cortar primero?',
      rewardCash: 65,
      rewardAik: 12,
      options: [
        {
          id: 'a',
          label: 'Suscripciones SaaS duplicadas o pruebas gratuitas vencidas sin uso real',
          isCorrect: true,
          feedback: 'Bien visto. Auditar gastos hormiga digitales libera flujo de caja inmediato.',
        },
        {
          id: 'b',
          label: 'El antivirus y las copias de seguridad cifradas del negocio',
          isCorrect: false,
          feedback: 'Recortar ciberseguridad básica expone toda la operación a pérdidas mayores.',
        },
      ],
    },
  },
  {
    index: 8,
    code: '08',
    name: 'Cuentas Protegidas',
    sector: 'Seguridad',
    kind: 'asset',
    price: 250,
    baseRent: 65,
    accentHex: '#00D4FF',
    icon: 'enhanced_encryption',
    gridPosClass: 'col-start-6 row-start-4',
    lessonSummary: 'Gestión de llaves separadas para consulta y autorización operativa.',
    question: {
      pillar: 'Ciberseguridad Integral',
      prompt: '¿Qué práctica fortalece la seguridad en Cuentas Protegidas cuando trabajas en equipo?',
      rewardCash: 70,
      rewardAik: 15,
      options: [
        {
          id: 'a',
          label: 'Asignar roles de mínimo privilegio: separar lectura de aprobación de pagos',
          isCorrect: true,
          feedback: 'Excelente. El principio de mínimo privilegio frena errores y accesos indebidos.',
        },
        {
          id: 'b',
          label: 'Compartir el usuario administrador principal en un grupo de chat',
          isCorrect: false,
          feedback: 'Compartir credenciales administrativas impide auditar y eleva el riesgo de fuga.',
        },
      ],
    },
  },
  {
    index: 9,
    code: '09',
    name: 'Choque Inflación',
    sector: 'Riesgo',
    kind: 'inflation',
    price: 0,
    baseRent: 0,
    accentHex: '#F472B6',
    icon: 'trending_down',
    gridPosClass: 'col-start-6 row-start-5',
    lessonSummary: 'Sube el costo de reposición: paga 110 Cifras si tienes menos de 2 nodos.',
    question: {
      pillar: 'Educación Financiera',
      prompt: 'Ante un Choque Inflacionario del 14% en insumos, ¿cómo fijas tus precios para no descapitalizarte?',
      rewardCash: 75,
      rewardAik: 15,
      options: [
        {
          id: 'a',
          label: 'Calculando sobre el costo real de reposición actual, no sobre lo que costó antes',
          isCorrect: true,
          feedback: 'Correcto. Vender al costo histórico te impide reponer el mismo inventario.',
        },
        {
          id: 'b',
          label: 'Congelando precios antiguos aunque los proveedores suban',
          isCorrect: false,
          feedback: 'Si ignoras el costo de reposición, cada venta reduce tu capital de trabajo.',
        },
      ],
    },
  },
  {
    index: 10,
    code: '10',
    name: 'Logística Express',
    sector: 'Comercio',
    kind: 'asset',
    price: 270,
    baseRent: 70,
    accentHex: '#F472B6',
    icon: 'local_shipping',
    gridPosClass: 'col-start-6 row-start-6',
    lessonSummary: 'Despacho trazable validado contra saldo liquidado antes de entregar.',
    question: {
      pillar: 'Economía Digital',
      prompt: 'En Logística Express, ¿cuándo debes liberar la guía de envío al comprador?',
      rewardCash: 70,
      rewardAik: 12,
      options: [
        {
          id: 'a',
          label: 'Solo cuando la plataforma o el banco confirmen pago liquidado sin retención de fraude',
          isCorrect: true,
          feedback: 'Exacto. Validar liquidación y trazabilidad protege inventario y margen.',
        },
        {
          id: 'b',
          label: 'Apenas el comprador envíe un mensaje diciendo que ya transfirió',
          isCorrect: false,
          feedback: 'Despachar antes de confirmar acreditación real abre la puerta a estafas.',
        },
      ],
    },
  },
  {
    index: 11,
    code: '11',
    name: 'Marketplace B2B',
    sector: 'Comercio',
    kind: 'asset',
    price: 300,
    baseRent: 80,
    accentHex: '#F472B6',
    icon: 'hub',
    gridPosClass: 'col-start-5 row-start-6',
    lessonSummary: 'Canal de ventas digitales con conciliación bimonetaria diaria.',
    question: {
      pillar: 'Educación Financiera',
      prompt: 'En un Marketplace B2B con cobros en dos monedas, ¿qué hábito evita pérdidas por brecha cambiaria?',
      rewardCash: 75,
      rewardAik: 15,
      options: [
        {
          id: 'a',
          label: 'Conciliar diariamente contra la tasa de referencia y ajustar liquidez de reposición',
          isCorrect: true,
          feedback: 'Muy bien. La conciliación diaria mantiene protegido el flujo de caja bimonetario.',
        },
        {
          id: 'b',
          label: 'Revisar los tipos de cambio una sola vez al finalizar el año',
          isCorrect: false,
          feedback: 'Esperar meses en entornos bimonetarios erosiona rápidamente el margen comercial.',
        },
      ],
    },
  },
  {
    index: 12,
    code: '12',
    name: 'Bono Innovación',
    sector: 'Evento',
    kind: 'event',
    price: 0,
    baseRent: 0,
    accentHex: '#00D4FF',
    icon: 'bolt',
    gridPosClass: 'col-start-4 row-start-6',
    lessonSummary: 'Impulso por automatización eficiente y disciplina financiera.',
    question: {
      pillar: 'Economía Digital',
      prompt: 'Al evaluar una automatización en Bono Innovación, ¿cuál criterio financiero debe cumplirse?',
      rewardCash: 75,
      rewardAik: 12,
      options: [
        {
          id: 'a',
          label: 'Que ahorre horas o reduzca errores por encima de su costo mensual de licencia',
          isCorrect: true,
          feedback: 'Correcto. Automatizar tiene sentido cuando el retorno operativo supera el gasto.',
        },
        {
          id: 'b',
          label: 'Contratarla solo por moda sin medir impacto en tiempo ni costos',
          isCorrect: false,
          feedback: 'Sumar herramientas sin retorno comprobable reduce la rentabilidad.',
        },
      ],
    },
  },
  {
    index: 13,
    code: '13',
    name: 'Software Nube',
    sector: 'Tecnología',
    kind: 'asset',
    price: 320,
    baseRent: 85,
    accentHex: '#7C3AED',
    icon: 'cloud_done',
    gridPosClass: 'col-start-3 row-start-6',
    lessonSummary: 'Suscripciones recurrentes con retorno verificable por unidad.',
    question: {
      pillar: 'Economía Digital',
      prompt: '¿Qué ventaja clave aporta operar sobre un modelo de ingresos recurrentes bien gestionado en Software Nube?',
      rewardCash: 80,
      rewardAik: 15,
      options: [
        {
          id: 'a',
          label: 'Permite proyectar flujo de caja mensual y planificar reserva de crecimiento',
          isCorrect: true,
          feedback: 'Exacto. La recurrencia con baja cancelación estabiliza la tesorería digital.',
        },
        {
          id: 'b',
          label: 'Elimina la necesidad de actualizar seguridad o atender soporte',
          isCorrect: false,
          feedback: 'El software en la nube exige parches continuos y cuidado del usuario para retener clientes.',
        },
      ],
    },
  },
  {
    index: 14,
    code: '14',
    name: 'Tasa Operativa',
    sector: 'Evento',
    kind: 'event',
    price: 0,
    baseRent: 0,
    accentHex: '#F472B6',
    icon: 'receipt_long',
    gridPosClass: 'col-start-2 row-start-6',
    lessonSummary: 'Ajuste de costos digitales, impuestos de plataforma y reserva de caja.',
    question: {
      pillar: 'Educación Financiera',
      prompt: 'Al calcular tu presupuesto en Tasa Operativa, ¿cuánto respaldo líquido conviene mantener para gastos fijos?',
      rewardCash: 80,
      rewardAik: 15,
      options: [
        {
          id: 'a',
          label: 'Un fondo de reserva separado equivalente a varios meses de operación',
          isCorrect: true,
          feedback: 'Excelente. Una reserva operativa absorbe impuestos, tasas o meses lentos sin deudas.',
        },
        {
          id: 'b',
          label: 'Cero reserva: gastar toda utilidad el mismo día que entra',
          isCorrect: false,
          feedback: 'Sin reserva operativa, cualquier obligación fiscal o baja estacional bloquea la caja.',
        },
      ],
    },
  },
  {
    index: 15,
    code: '15',
    name: 'Bóveda AIK',
    sector: 'Mérito',
    kind: 'vault',
    price: 0,
    baseRent: 0,
    accentHex: '#00D4FF',
    icon: 'lock_open',
    gridPosClass: 'col-start-1 row-start-6',
    lessonSummary: 'Recompensa directa de +120 Cifras y +15 AIK en el tramo final hacia la Meta.',
    question: {
      pillar: 'Ciberseguridad Integral',
      prompt: '¿Cómo valida la Bóveda AIK tus logros ante instituciones sin comprometer tu privacidad?',
      rewardCash: 85,
      rewardAik: 15,
      options: [
        {
          id: 'a',
          label: 'Con comprobante verificable de mérito sin exponer datos bancarios ni claves',
          isCorrect: true,
          feedback: 'Exacto. Privacidad por diseño: se acredita el mérito sin compartir información sensible.',
        },
        {
          id: 'b',
          label: 'Publicando tus contraseñas y saldos reales en un tablero abierto',
          isCorrect: false,
          feedback: 'Nunca se exponen datos financieros privados ni contraseñas personales.',
        },
      ],
    },
  },
  {
    index: 16,
    code: '16',
    name: 'Nodo Ciberdefensa',
    sector: 'Infraestructura',
    kind: 'asset',
    price: 350,
    baseRent: 95,
    accentHex: '#7C3AED',
    icon: 'security',
    gridPosClass: 'col-start-1 row-start-5',
    lessonSummary: 'Monitoreo continuo contra suplantación de dominio y phishing BEC.',
    question: {
      pillar: 'Ciberseguridad Integral',
      prompt: 'Recibes un correo urgente de un proveedor cambiando su cuenta bancaria desde ".co" en vez de ".com". ¿Qué haces?',
      rewardCash: 90,
      rewardAik: 18,
      options: [
        {
          id: 'a',
          label: 'Verificación fuera de banda: llamas al número histórico previo antes de pagar',
          isCorrect: true,
          feedback: 'Perfecto. Verificar por un canal independiente previo frena el fraude BEC.',
        },
        {
          id: 'b',
          label: 'Respondes al mismo correo para preguntar si la cuenta es correcta',
          isCorrect: false,
          feedback: 'Si el dominio está suplantado, responder al mismo correo solo contacta al atacante.',
        },
      ],
    },
  },
  {
    index: 17,
    code: '17',
    name: 'Analítica SaaS',
    sector: 'Infraestructura',
    kind: 'asset',
    price: 380,
    baseRent: 105,
    accentHex: '#00D4FF',
    icon: 'insights',
    gridPosClass: 'col-start-1 row-start-4',
    lessonSummary: 'Tablero de métricas netas para decidir inversiones antes de llegar a la Meta.',
    question: {
      pillar: 'Economía Digital',
      prompt: '¿Qué combinación de métricas refleja mejor la salud financiera de una plataforma en Analítica SaaS?',
      rewardCash: 90,
      rewardAik: 15,
      options: [
        {
          id: 'a',
          label: 'Costo de adquisición, retención mensual y flujo de caja libre real',
          isCorrect: true,
          feedback: 'Correcto. Estas métricas muestran si cada usuario genera valor sostenible.',
        },
        {
          id: 'b',
          label: 'Solo descargas totales ignorando abandonos y costos de servidor',
          isCorrect: false,
          feedback: 'Sin retención ni flujo neto, muchas descargas pueden ocultar pérdidas crecientes.',
        },
      ],
    },
  },
  {
    index: 18,
    code: '18',
    name: 'Centro de Datos IA',
    sector: 'Infraestructura',
    kind: 'asset',
    price: 410,
    baseRent: 115,
    accentHex: '#7C3AED',
    icon: 'memory',
    gridPosClass: 'col-start-1 row-start-3',
    lessonSummary: 'Último nodo antes de la Llegada: máxima capacidad operativa.',
    question: {
      pillar: 'Ciberseguridad Integral',
      prompt: 'Al usar IA en Centro de Datos para analizar contratos o finanzas, ¿qué regla protege a tu organización?',
      rewardCash: 95,
      rewardAik: 18,
      options: [
        {
          id: 'a',
          label: 'No pegar datos privados sin anonimizar y auditar toda cifra con criterio humano',
          isCorrect: true,
          feedback: 'Exacto. La privacidad de datos y la revisión humana evitan filtraciones y errores.',
        },
        {
          id: 'b',
          label: 'Subir bases con cédulas y claves bancarias a herramientas públicas sin control',
          isCorrect: false,
          feedback: 'Exponer datos sensibles en servicios sin políticas de privacidad es una brecha grave.',
        },
      ],
    },
  },
  {
    index: 19,
    code: '19',
    name: 'LLEGADA · META',
    sector: 'Meta Final',
    kind: 'finish',
    price: 0,
    baseRent: 0,
    accentHex: '#F472B6',
    icon: 'emoji_events',
    gridPosClass: 'col-start-1 row-start-2',
    lessonSummary: `Objetivo final del tablero: responde el reto final para acreditar +${BOARD_FINISH_BONUS} Cifras y +35 AIK.`,
    question: {
      pillar: 'Educación Financiera',
      prompt: 'Llegaste a la Meta (19). ¿Qué tríada consolida tu liderazgo sostenible en Economía Digital?',
      rewardCash: 100,
      rewardAik: 20,
      options: [
        {
          id: 'a',
          label: 'Liquidez disciplinada, activos digitales rentables y ciberdefensa activa',
          isCorrect: true,
          feedback: '¡Meta superada! Integras Educación Financiera, Economía Digital y Ciberseguridad Integral.',
        },
        {
          id: 'b',
          label: 'Apalancarse al máximo sin presupuesto ni verificación de seguridad',
          isCorrect: false,
          feedback: 'Sin reserva ni seguridad digital, cualquier ganancia se pierde rápido. ¡Asegura la tríada!',
        },
      ],
    },
  },
];

const ECONOMY_EVENTS: EconomyEventCard[] = [
  {
    headline: 'Dominio falso detectado a tiempo',
    detail: 'Verificaste el remitente antes de pagar al proveedor. Evitas fuga de caja (+130 Cifras).',
    cashDelta: 130,
    aikBonus: 15,
  },
  {
    headline: 'Suscripciones SaaS duplicadas',
    detail: 'Alza en licencias no auditadas reduce el margen del mes (-85 Cifras).',
    cashDelta: -85,
    aikBonus: 0,
  },
  {
    headline: 'Campaña orgánica de creadores',
    detail: 'Tu audiencia propia convierte sin pauta pagada adicional (+160 Cifras).',
    cashDelta: 160,
    aikBonus: 15,
  },
  {
    headline: 'Comisión de pasarela no prevista',
    detail: 'Olvidaste incluir la tasa de cobro digital en el precio final (-70 Cifras).',
    cashDelta: -70,
    aikBonus: 0,
  },
  {
    headline: 'Reserva bimonetaria activada',
    detail: 'Proteges el costo de reposición frente a variación de precios (+110 Cifras).',
    cashDelta: 110,
    aikBonus: 10,
  },
];

@Component({
  selector: 'app-digital-economy-board',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mt-2 sm:mt-3.5 space-y-2 sm:space-y-3">
      <!-- Compact Retro-Modern HUD Bar (1 single unified panel) -->
      <div
        class="glass-panel galactic-frame rounded-2xl border border-[#00D4FF]/30 bg-[#0A1124]/95 p-2 sm:p-3"
      >
        <div class="flex flex-col gap-1.5 lg:flex-row lg:items-center lg:justify-between">
          <!-- Player & Rival Ledger Metrics -->
          <div class="grid grid-cols-4 gap-1 sm:gap-2.5">
            <div class="rounded-lg border border-[#00D4FF]/30 bg-[#101933]/90 px-1.5 py-1 sm:rounded-xl sm:px-3 sm:py-1.5">
              <p class="truncate font-mono-tech text-[8.5px] sm:text-[10.5px] text-[#00D4FF]">Liquidez</p>
              <p class="font-mono-tech truncate text-[11px] font-bold text-white sm:text-sm">
                {{ boardState().playerCash }} <span class="hidden sm:inline text-[10px] font-normal text-sky-200/75">C</span>
              </p>
            </div>

            <div class="rounded-lg border border-[#7C3AED]/35 bg-[#101933]/90 px-1.5 py-1 sm:rounded-xl sm:px-3 sm:py-1.5">
              <p class="truncate font-mono-tech text-[8.5px] sm:text-[10.5px] text-[#A78BFA]">Meta</p>
              <p class="font-mono-tech truncate text-[11px] font-bold text-white sm:text-sm">
                {{ boardState().playerPos }}<span class="text-[9.5px] sm:text-xs font-normal text-sky-200/75">/{{ finishIndex }}</span>
              </p>
            </div>

            <div class="rounded-lg border border-[#F472B6]/35 bg-[#101933]/90 px-1.5 py-1 sm:rounded-xl sm:px-3 sm:py-1.5">
              <p class="truncate font-mono-tech text-[8.5px] sm:text-[10.5px] text-[#F472B6]">CifraBot</p>
              <p class="font-mono-tech truncate text-[11px] font-bold text-white sm:text-sm">
                {{ boardState().rivalPos }}/{{ finishIndex }}<span class="hidden md:inline text-[10px] font-normal text-sky-200/75"> · {{ boardState().rivalCash }}C</span>
              </p>
            </div>

            <div class="rounded-lg border border-white/15 bg-[#101933]/90 px-1.5 py-1 sm:rounded-xl sm:px-3 sm:py-1.5">
              <p class="truncate font-mono-tech text-[8.5px] sm:text-[10.5px] text-sky-200/75">Nodos/AIK</p>
              <p class="font-mono-tech truncate text-[11px] font-bold text-white sm:text-sm">
                {{ playerAssetsCount() }} <span class="text-[9.5px] sm:text-xs font-semibold text-[#00D4FF]">+{{ sessionAik() }}</span>
              </p>
            </div>
          </div>

          <!-- Board Utility Actions -->
          <div class="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              (click)="toggleSound()"
              class="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-[#101933]/90 px-2 py-1 text-[10.5px] font-semibold text-[#E6F1FF] whitespace-nowrap transition-colors hover:bg-white/10 sm:rounded-xl sm:px-2.5 sm:py-1.5 sm:text-xs"
            >
              <mat-icon class="text-[13px] sm:text-[15px]" [style.color]="soundEnabled() ? '#00D4FF' : '#94A3B8'">
                {{ soundEnabled() ? 'volume_up' : 'volume_off' }}
              </mat-icon>
              <span>{{ soundEnabled() ? 'Audio' : 'Silencio' }}</span>
            </button>

            <button
              type="button"
              (click)="resetBoardGame()"
              class="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-[#101933]/90 px-2 py-1 text-[10.5px] font-semibold text-[#E6F1FF] whitespace-nowrap transition-colors hover:bg-white/10 sm:rounded-xl sm:px-2.5 sm:py-1.5 sm:text-xs"
            >
              <mat-icon class="text-[13px] sm:text-[15px] text-[#F472B6]">refresh</mat-icon>
              <span>Nueva partida</span>
            </button>

            <button
              type="button"
              (click)="openSimulator()"
              class="ml-auto inline-flex items-center gap-1 rounded-lg bg-[#7C3AED] px-2.5 py-1 text-[10.5px] font-bold text-white whitespace-nowrap transition-colors hover:bg-[#6D28D9] sm:ml-0 sm:rounded-xl sm:px-3 sm:py-1.5 sm:text-xs"
            >
              <mat-icon class="text-[13px] sm:text-[15px]">tune</mat-icon>
              <span>Simulador</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Unified Single-View 6x6 Perimeter Board (Mobile + Tablet + Desktop) -->
      <div
        class="relative overflow-hidden rounded-2xl border border-[#00D4FF]/30 bg-[#080E1E] p-1.5 shadow-2xl sm:rounded-3xl sm:p-3"
        style="
          background-image:
            linear-gradient(to right, rgba(0, 212, 255, 0.05) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(124, 58, 237, 0.06) 1px, transparent 1px);
          background-size: 26px 26px;
        "
      >
        <div
          class="grid grid-cols-6 grid-rows-[repeat(6,41px)] gap-[3px] sm:grid-rows-[repeat(6,64px)] sm:gap-1.5 lg:grid-rows-[repeat(6,76px)] lg:gap-2"
        >
          <!-- Center 4x4 Interactive Tabletop Hub (Always Inside the Ring) -->
          <div
            class="col-start-2 col-end-6 row-start-2 row-end-6 flex min-h-0 flex-col justify-between overflow-hidden rounded-xl border border-[#7C3AED]/45 bg-[#0D152B]/96 p-1.5 sm:rounded-2xl sm:p-3"
          >
            <!-- Edition Banner + Active Turn State -->
            <div class="flex items-center justify-between gap-1 border-b border-white/10 pb-0.5 sm:pb-1.5">
              <div class="min-w-0">
                <p class="hidden truncate font-mono-tech text-[10px] tracking-wide text-[#00D4FF] md:block">
                  {{ editionHeadline() }}
                </p>
                <h3 class="truncate font-display text-[10px] font-extrabold text-white sm:text-sm md:text-base">
                  CifraMetrópolis · 00 → 19
                </h3>
              </div>

              <span
                class="shrink-0 font-mono-tech text-[9px] font-bold sm:text-xs"
                [style.color]="
                  boardState().status !== 'PLAYING'
                    ? '#F472B6'
                    : pendingQuestionTile()
                      ? '#F472B6'
                      : boardState().turn === 'player'
                        ? '#00D4FF'
                        : '#A78BFA'
                "
              >
                {{
                  boardState().status === 'VICTORY'
                    ? '¡Meta!'
                    : boardState().status === 'GAME_OVER'
                      ? 'Fin'
                      : pendingQuestionTile()
                        ? 'Responde'
                        : boardState().turn === 'player'
                          ? 'Tu turno'
                          : 'Bot...'
                }}
              </span>
            </div>

            <!-- Start-to-Finish Race Progress Strip -->
            <div class="rounded-md border border-white/10 bg-[#080D1C]/85 px-1.5 py-0.5 sm:rounded-lg sm:px-2.5 sm:py-1">
              <div class="flex items-center justify-between gap-1 font-mono-tech text-[8px] sm:text-[10px]">
                <span class="text-[#00D4FF]">00</span>
                <span class="truncate text-white/85">
                  {{ playerGoalPct() }}% · faltan {{ remainingStepsToMeta() }}
                </span>
                <span class="font-bold text-[#F472B6]">19</span>
              </div>
              <div class="mt-0.5 h-1 w-full overflow-hidden rounded-full bg-white/10 sm:h-1.5">
                <div
                  class="h-full rounded-full bg-gradient-to-r from-[#00D4FF] via-[#7C3AED] to-[#F472B6] transition-all duration-300"
                  [style.width.%]="playerGoalPct()"
                ></div>
              </div>
            </div>

            <!-- Mobile Compact Dice + Primary Roll Inside Ring (Question & Feed stay in attached dock right below on <md) -->
            <div class="flex flex-col items-center justify-center gap-1 md:hidden">
              <div class="flex items-center gap-1.5">
                <div
                  class="flex h-6 w-6 items-center justify-center rounded-md border border-[#00D4FF] bg-[#0B1122] font-mono-tech text-xs font-extrabold text-[#00D4FF]"
                  aria-label="Dado 1"
                >
                  {{ boardState().dice[0] }}
                </div>
                <span class="font-mono-tech text-[10px] font-bold text-white/50">+</span>
                <div
                  class="flex h-6 w-6 items-center justify-center rounded-md border border-[#F472B6] bg-[#0B1122] font-mono-tech text-xs font-extrabold text-[#F472B6]"
                  aria-label="Dado 2"
                >
                  {{ boardState().dice[1] }}
                </div>
              </div>

              @if (boardState().status === 'PLAYING') {
                <button
                  type="button"
                  [disabled]="boardState().turn !== 'player' || rivalBusy() || pendingQuestionTile() !== null"
                  (click)="rollPlayerTurn()"
                  class="inline-flex w-full items-center justify-center gap-1 rounded-md bg-gradient-to-r from-[#00D4FF] via-[#2563EB] to-[#7C3AED] px-2 py-1 text-[10px] font-extrabold text-white shadow whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <mat-icon class="text-[13px]">casino</mat-icon>
                  <span>{{ pendingQuestionTile() ? 'Responde abajo ↓' : 'Lanzar Dados' }}</span>
                </button>
              } @else {
                <button
                  type="button"
                  (click)="resetBoardGame()"
                  class="inline-flex w-full items-center justify-center gap-1 rounded-md bg-[#00D4FF] px-2 py-1 text-[10px] font-extrabold text-[#0F172A] whitespace-nowrap"
                >
                  <mat-icon class="text-[13px]">replay</mat-icon>
                  <span>Otra partida</span>
                </button>
              }
            </div>

            <!-- Mobile Token Legend Inside Ring -->
            <div class="flex items-center justify-between font-mono-tech text-[8.5px] text-sky-100/80 md:hidden">
              <span class="inline-flex items-center gap-1">
                <span class="inline-block h-1.5 w-1.5 rounded-full bg-[#00D4FF]"></span>
                Tú ({{ boardState().playerPos }})
              </span>
              <span class="inline-flex items-center gap-1">
                <span class="inline-block h-1.5 w-1.5 rounded-full bg-[#F472B6]"></span>
                Bot ({{ boardState().rivalPos }})
              </span>
            </div>

            <!-- Desktop Center Arena Content (Dice / Question / Spotlight Inside 4x4) -->
            <div class="hidden min-h-0 flex-1 flex-col justify-between gap-2 md:flex">
              @if (pendingQuestionTile(); as qTile) {
                <div
                  class="flex min-h-0 flex-1 flex-col justify-between gap-2 rounded-xl border border-[#00D4FF]/55 bg-[#0A1329] p-3"
                >
                  <div class="flex flex-wrap items-center justify-between gap-1.5 font-mono-tech text-[10.5px]">
                    <span class="font-bold text-[#00D4FF]">
                      Casilla {{ qTile.code }} · {{ qTile.name }}
                    </span>
                    <span class="text-[#F472B6]">
                      {{ qTile.question.pillar }} · +{{ qTile.question.rewardCash }} C / +{{ qTile.question.rewardAik }} AIK
                    </span>
                  </div>

                  <p class="font-display text-[13px] font-bold leading-snug text-white lg:text-sm">
                    {{ qTile.question.prompt }}
                  </p>

                  <div class="grid grid-cols-1 gap-1.5">
                    @for (opt of qTile.question.options; track opt.id) {
                      <button
                        type="button"
                        (click)="answerPendingQuestion(opt)"
                        class="flex items-center justify-between gap-2 rounded-lg border border-white/15 bg-[#101933]/95 px-3 py-1.5 text-left text-xs font-medium text-[#E6F1FF] transition-colors hover:border-[#00D4FF] hover:bg-[#162244]"
                      >
                        <span class="line-clamp-2">{{ opt.label }}</span>
                        <mat-icon class="shrink-0 text-[15px] text-[#00D4FF]">arrow_forward</mat-icon>
                      </button>
                    }
                  </div>
                </div>
              } @else {
                <!-- Dice Display + Live Action Feed -->
                <div class="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                  <div class="flex items-center gap-2">
                    <div
                      class="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#00D4FF] bg-[#0B1122] font-mono-tech text-xl font-extrabold text-[#00D4FF]"
                      aria-label="Dado 1"
                    >
                      {{ boardState().dice[0] }}
                    </div>
                    <span class="font-mono-tech text-xs font-bold text-white/50">+</span>
                    <div
                      class="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#F472B6] bg-[#0B1122] font-mono-tech text-xl font-extrabold text-[#F472B6]"
                      aria-label="Dado 2"
                    >
                      {{ boardState().dice[1] }}
                    </div>
                  </div>

                  <div class="min-w-0 rounded-xl border border-white/10 bg-[#080D1C]/90 px-3 py-2">
                    <p class="truncate font-display text-xs font-bold text-white lg:text-sm">
                      {{ boardState().lastHeadline }}
                    </p>
                    <p class="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#E6F1FF]/85">
                      {{ boardState().lastDetail }}
                    </p>
                  </div>
                </div>

                @if (lastQuestionResult(); as qRes) {
                  <div
                    class="flex items-start gap-2 rounded-xl border px-3 py-2 text-[11px]"
                    [style.border-color]="qRes.isCorrect ? 'rgba(0, 212, 255, 0.45)' : 'rgba(244, 114, 182, 0.45)'"
                    [style.background-color]="qRes.isCorrect ? 'rgba(0, 212, 255, 0.08)' : 'rgba(244, 114, 182, 0.08)'"
                  >
                    <mat-icon
                      class="mt-0.5 shrink-0 text-[15px]"
                      [style.color]="qRes.isCorrect ? '#00D4FF' : '#F472B6'"
                    >
                      {{ qRes.isCorrect ? 'check_circle' : 'info' }}
                    </mat-icon>
                    <div class="min-w-0">
                      <p class="truncate font-mono-tech text-[10px] font-bold text-white">
                        Casilla {{ qRes.tileCode }} · {{ qRes.tileName }} · {{ qRes.rewardLabel }}
                      </p>
                      <p class="line-clamp-2 leading-snug text-[#E6F1FF]/90">{{ qRes.feedback }}</p>
                    </div>
                  </div>
                } @else {
                  @let spotlight = spotlightTile();
                  @let spotlightOwner = boardState().ownership[spotlight.index];
                  <div
                    class="flex items-center justify-between gap-2.5 rounded-xl border border-white/12 bg-[#101933]/85 px-3 py-2"
                  >
                    <div class="min-w-0">
                      <p class="truncate font-mono-tech text-[10px]" [style.color]="spotlight.accentHex">
                        Casilla {{ spotlight.code }} · {{ spotlight.name }} ·
                        {{
                          spotlightOwner
                            ? (spotlightOwner.owner === 'player' ? 'Tuya N' : 'Bot N') + spotlightOwner.level
                            : spotlight.kind === 'asset'
                              ? spotlight.price + ' C'
                              : spotlight.sector
                        }}
                      </p>
                      <p class="mt-0.5 line-clamp-1 text-[11px] text-[#E6F1FF]/80">
                        {{ spotlight.lessonSummary }}
                      </p>
                    </div>
                    @if (spotlight.kind === 'asset') {
                      <span class="shrink-0 font-mono-tech text-[11px] font-bold text-[#00D4FF]">
                        Renta {{ spotlightOwner ? calculateRent(spotlight, spotlightOwner.level) : spotlight.baseRent }} C
                      </span>
                    }
                  </div>
                }
              }

              <!-- Desktop Primary Gameplay Action Buttons -->
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-2">
                  @if (boardState().status === 'PLAYING') {
                    <button
                      type="button"
                      [disabled]="boardState().turn !== 'player' || rivalBusy() || pendingQuestionTile() !== null"
                      (click)="rollPlayerTurn()"
                      class="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00D4FF] via-[#2563EB] to-[#7C3AED] px-4 py-2 text-xs font-extrabold text-white shadow-md whitespace-nowrap transition-transform duration-150 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <mat-icon class="text-[16px]">casino</mat-icon>
                      <span>{{ pendingQuestionTile() ? 'Responde la casilla ↑' : 'Lanzar Dados' }}</span>
                    </button>

                    @if (pendingPurchaseTile() && pendingQuestionTile() === null) {
                      <button
                        type="button"
                        [disabled]="!canAffordPending()"
                        (click)="buyOrUpgradePending()"
                        class="inline-flex items-center gap-1.5 rounded-xl bg-[#F472B6] px-3 py-2 text-xs font-extrabold text-[#0F172A] whitespace-nowrap transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <mat-icon class="text-[15px]">add_business</mat-icon>
                        <span>{{ pendingActionLabel() }}</span>
                      </button>

                      <button
                        type="button"
                        (click)="skipPendingPurchase()"
                        class="inline-flex items-center rounded-xl border border-white/20 bg-[#101933]/90 px-3 py-2 text-xs font-semibold text-[#E6F1FF] whitespace-nowrap hover:bg-white/10"
                      >
                        <span>Omitir</span>
                      </button>
                    }
                  } @else {
                    <button
                      type="button"
                      (click)="resetBoardGame()"
                      class="inline-flex items-center gap-1.5 rounded-xl bg-[#00D4FF] px-4 py-2 text-xs font-extrabold text-[#0F172A] whitespace-nowrap hover:opacity-95"
                    >
                      <mat-icon class="text-[16px]">replay</mat-icon>
                      <span>Jugar otra partida</span>
                    </button>
                  }
                </div>

                <div class="flex items-center gap-3 font-mono-tech text-[10.5px] text-sky-100/80">
                  <span class="inline-flex items-center gap-1">
                    <span class="inline-block h-2 w-2 rounded-full bg-[#00D4FF]"></span>
                    Tú
                  </span>
                  <span class="inline-flex items-center gap-1">
                    <span class="inline-block h-2 w-2 rounded-full bg-[#F472B6]"></span>
                    CifraBot
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- 20 Perimeter Board Tiles (Inicio 00 -> Meta Llegada 19) -->
          @for (tile of tiles; track tile.index) {
            @let ownership = boardState().ownership[tile.index];
            @let hasPlayer = boardState().playerPos === tile.index;
            @let hasRival = boardState().rivalPos === tile.index;
            @let isSelected = spotlightTile().index === tile.index;
            @let isStart = tile.kind === 'start';
            @let isFinish = tile.kind === 'finish';
            <button
              type="button"
              (click)="inspectTile(tile.index)"
              [class]="tile.gridPosClass"
              class="group relative flex min-h-0 flex-col justify-between overflow-hidden rounded-lg border p-1 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D4FF] sm:rounded-xl sm:px-1.5 sm:py-1 lg:px-2 lg:py-1"
              [style.border-color]="
                hasPlayer
                  ? '#00D4FF'
                  : isFinish
                    ? '#F472B6'
                    : isStart
                      ? 'rgba(0, 212, 255, 0.7)'
                      : isSelected
                        ? '#A78BFA'
                        : ownership?.owner === 'player'
                          ? 'rgba(0, 212, 255, 0.55)'
                          : ownership?.owner === 'rival'
                            ? 'rgba(244, 114, 182, 0.55)'
                            : 'rgba(255, 255, 255, 0.14)'
              "
              [style.background-color]="
                isFinish
                  ? 'rgba(244, 114, 182, 0.16)'
                  : isStart
                    ? 'rgba(0, 212, 255, 0.12)'
                    : hasPlayer
                      ? 'rgba(0, 212, 255, 0.16)'
                      : ownership?.owner === 'player'
                        ? 'rgba(16, 25, 51, 0.95)'
                        : ownership?.owner === 'rival'
                          ? 'rgba(30, 18, 48, 0.92)'
                          : 'rgba(14, 22, 46, 0.88)'
              "
            >
              <!-- Top Code & Ownership -->
              <div class="flex items-center justify-between gap-0.5 leading-none">
                <span class="flex items-center gap-0.5 font-mono-tech text-[8.5px] sm:text-[10px]" [style.color]="tile.accentHex">
                  <mat-icon class="hidden text-[12px] sm:inline-block">{{ tile.icon }}</mat-icon>
                  <span>{{ tile.code }}</span>
                </span>

                @if (ownership) {
                  <span
                    class="font-mono-tech text-[8px] font-bold sm:text-[9.5px]"
                    [style.color]="ownership.owner === 'player' ? '#00D4FF' : '#F472B6'"
                  >
                    {{ ownership.owner === 'player' ? 'TÚ' : 'BOT' }}
                  </span>
                } @else {
                  <span
                    class="hidden truncate font-mono-tech text-[9px] sm:inline"
                    [class.font-bold]="isStart || isFinish"
                    [style.color]="isFinish ? '#F9A8D4' : isStart ? '#00D4FF' : 'rgba(186,230,253,0.62)'"
                  >
                    {{ tile.sector }}
                  </span>
                }
              </div>

              <!-- Tile Title -->
              <p class="line-clamp-2 font-display text-[7px] font-bold leading-[1.03] text-white sm:text-[10px] sm:leading-[1.1]">
                {{ tile.name }}
              </p>

              <!-- Footer Price / Token Markers -->
              <div class="flex items-center justify-between gap-0.5 border-t border-white/10 pt-0.5 leading-none">
                <span class="truncate font-mono-tech text-[7px] text-sky-100/85 sm:text-[9.5px]">
                  {{
                    tile.kind === 'asset'
                      ? tile.price + 'C'
                      : isStart
                        ? 'INICIO'
                        : isFinish
                          ? 'META'
                          : 'RETO'
                  }}
                </span>

                <span class="flex shrink-0 items-center gap-0.5" aria-label="Fichas en casilla">
                  @if (hasPlayer) {
                    <span
                      class="inline-block h-1.5 w-1.5 rounded-full bg-[#00D4FF] sm:hidden"
                      title="Tú"
                    ></span>
                    <span
                      class="hidden h-3.5 items-center rounded bg-[#00D4FF] px-1 font-mono-tech text-[8.5px] font-extrabold text-[#0F172A] sm:inline-flex"
                    >
                      TÚ
                    </span>
                  }
                  @if (hasRival) {
                    <span
                      class="inline-block h-1.5 w-1.5 rounded-full bg-[#F472B6] sm:hidden"
                      title="CifraBot"
                    ></span>
                    <span
                      class="hidden h-3.5 items-center rounded bg-[#F472B6] px-1 font-mono-tech text-[8.5px] font-extrabold text-[#0F172A] sm:inline-flex"
                    >
                      BOT
                    </span>
                  }
                </span>
              </div>
            </button>
          }
        </div>

        <!-- Attached Mobile Dock inside the same board frame so Mobile sees 100% of Board + Question in One View -->
        <div class="mt-1.5 rounded-xl border border-white/12 bg-[#0D152B]/95 p-2 md:hidden">
          @if (pendingQuestionTile(); as qTile) {
            <div class="space-y-1.5">
              <div class="flex items-center justify-between gap-2 font-mono-tech text-[9.5px]">
                <span class="truncate font-bold text-[#00D4FF]">
                  Casilla {{ qTile.code }} · {{ qTile.name }}
                </span>
                <span class="shrink-0 text-[#F472B6]">
                  +{{ qTile.question.rewardCash }} C · +{{ qTile.question.rewardAik }} AIK
                </span>
              </div>
              <p class="font-display text-[11px] font-bold leading-snug text-white">
                {{ qTile.question.prompt }}
              </p>
              <div class="grid grid-cols-1 gap-1">
                @for (opt of qTile.question.options; track opt.id) {
                  <button
                    type="button"
                    (click)="answerPendingQuestion(opt)"
                    class="flex items-center justify-between gap-2 rounded-lg border border-white/15 bg-[#101933] px-2 py-1.5 text-left text-[10.5px] leading-tight font-medium text-[#E6F1FF] active:border-[#00D4FF]"
                  >
                    <span>{{ opt.label }}</span>
                    <mat-icon class="shrink-0 text-[14px] text-[#00D4FF]">arrow_forward</mat-icon>
                  </button>
                }
              </div>
            </div>
          } @else {
            <div class="space-y-1.5">
              <div class="min-w-0">
                <p class="truncate font-display text-[11px] font-bold text-white">
                  {{ boardState().lastHeadline }}
                </p>
                <p class="mt-0.5 line-clamp-2 text-[10.5px] leading-snug text-[#E6F1FF]/85">
                  {{ boardState().lastDetail }}
                </p>
              </div>

              @if (lastQuestionResult(); as qRes) {
                <p
                  class="rounded-lg border px-2 py-1 text-[10.5px] leading-snug"
                  [style.border-color]="qRes.isCorrect ? 'rgba(0,212,255,0.4)' : 'rgba(244,114,182,0.4)'"
                  [style.color]="qRes.isCorrect ? '#00D4FF' : '#F9A8D4'"
                >
                  {{ qRes.rewardLabel }} · {{ qRes.feedback }}
                </p>
              }

              @if (pendingPurchaseTile() && boardState().status === 'PLAYING') {
                <div class="flex items-center gap-1.5 pt-0.5">
                  <button
                    type="button"
                    [disabled]="!canAffordPending()"
                    (click)="buyOrUpgradePending()"
                    class="flex-1 rounded-lg bg-[#F472B6] px-2.5 py-1 text-[10.5px] font-extrabold text-[#0F172A] disabled:opacity-40"
                  >
                    {{ pendingActionLabel() }}
                  </button>
                  <button
                    type="button"
                    (click)="skipPendingPurchase()"
                    class="rounded-lg border border-white/20 px-2.5 py-1 text-[10.5px] font-semibold text-[#E6F1FF]"
                  >
                    Omitir
                  </button>
                </div>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class DigitalEconomyBoard {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  readonly selectedAge = input<AgeTrackId>('jovenes');
  readonly boardAikEarned = output<number>();
  readonly launchSimulator = output<AgeTrackId>();

  readonly tiles = RETRO_BOARD_TILES;
  readonly finishIndex = BOARD_FINISH_INDEX;
  readonly finishBonus = BOARD_FINISH_BONUS;
  readonly boardState = signal<BoardGameState>(createInitialBoardGameState());
  readonly inspectedTileIndex = signal<number | null>(null);
  readonly rivalBusy = signal<boolean>(false);
  readonly soundEnabled = signal<boolean>(true);
  readonly sessionAik = signal<number>(0);
  readonly lastQuestionResult = signal<QuestionFeedbackState | null>(null);

  private rivalTimerId: ReturnType<typeof setTimeout> | null = null;
  private eventCursor = 0;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.rivalTimerId !== null) {
        clearTimeout(this.rivalTimerId);
      }
    });
  }

  readonly editionHeadline = computed(() => {
    const age = this.selectedAge();
    if (age === 'adultos') {
      return 'Edición Adultos · Tesorería Bimonetaria y Blindaje Digital';
    }
    if (age === 'ninos') {
      return 'Edición Exploradores · Ahorro, Metas y Claves Seguras';
    }
    return 'Edición Jóvenes · Economía de Creadores y Ciberdefensa';
  });

  readonly playerAssetsCount = computed(
    () => Object.values(this.boardState().ownership).filter((o) => o.owner === 'player').length,
  );

  readonly playerGoalPct = computed(() =>
    Math.min(100, Math.round((this.boardState().playerPos / this.finishIndex) * 100)),
  );

  readonly rivalGoalPct = computed(() =>
    Math.min(100, Math.round((this.boardState().rivalPos / this.finishIndex) * 100)),
  );

  readonly remainingStepsToMeta = computed(() =>
    Math.max(0, this.finishIndex - this.boardState().playerPos),
  );

  readonly spotlightTile = computed(() => {
    const state = this.boardState();
    const idx = this.inspectedTileIndex() ?? state.playerPos;
    return this.tiles[idx] ?? this.tiles[0];
  });

  readonly pendingQuestionTile = computed(() => {
    const idx = this.boardState().pendingQuestionTileIndex;
    if (idx === null || this.boardState().status !== 'PLAYING') {
      return null;
    }
    return this.tiles[idx] ?? null;
  });

  readonly pendingPurchaseTile = computed(() => {
    const idx = this.boardState().awaitingPurchaseTileIndex;
    if (idx === null) {
      return null;
    }
    const tile = this.tiles[idx];
    if (!tile || tile.kind !== 'asset') {
      return null;
    }
    const own = this.boardState().ownership[idx];
    if (!own) {
      return tile;
    }
    if (own.owner === 'player' && own.level < 3) {
      return tile;
    }
    return null;
  });

  readonly canAffordPending = computed(() => {
    const tile = this.pendingPurchaseTile();
    if (!tile) {
      return false;
    }
    const state = this.boardState();
    const own = state.ownership[tile.index];
    const cost = own ? calculateUpgradeCost(tile) : tile.price;
    return state.playerCash >= cost;
  });

  readonly pendingActionLabel = computed(() => {
    const tile = this.pendingPurchaseTile();
    if (!tile) {
      return '';
    }
    const own = this.boardState().ownership[tile.index];
    if (!own) {
      return `Adquirir (${tile.price} C)`;
    }
    return `Mejorar a N${own.level + 1} (${calculateUpgradeCost(tile)} C)`;
  });

  calculateRent(tile: BoardTileSpec, level: 1 | 2 | 3): number {
    return calculateTileRent(tile, level);
  }

  toggleSound(): void {
    this.soundEnabled.update((v) => !v);
  }

  inspectTile(index: number): void {
    this.inspectedTileIndex.set(index);
  }

  openSimulator(): void {
    this.launchSimulator.emit(this.selectedAge());
  }

  resetBoardGame(): void {
    if (this.rivalTimerId !== null) {
      clearTimeout(this.rivalTimerId);
      this.rivalTimerId = null;
    }
    this.rivalBusy.set(false);
    this.inspectedTileIndex.set(null);
    this.lastQuestionResult.set(null);
    this.boardState.set(createInitialBoardGameState());
    this.playRetroTone(520, 0.08);
  }

  rollPlayerTurn(): void {
    const current = this.boardState();
    if (
      current.status !== 'PLAYING' ||
      current.turn !== 'player' ||
      this.rivalBusy() ||
      current.pendingQuestionTileIndex !== null
    ) {
      return;
    }

    const d1 = this.rollDie();
    const d2 = this.rollDie();
    const steps = d1 + d2;
    this.inspectedTileIndex.set(null);
    this.lastQuestionResult.set(null);
    this.playRetroTone(640, 0.07);

    const afterMove = this.applyLanding(current, 'player', steps, [d1, d2]);
    this.boardState.set(afterMove);
  }

  answerPendingQuestion(option: TileQuestionOption): void {
    const qTile = this.pendingQuestionTile();
    const current = this.boardState();
    if (!qTile || current.status !== 'PLAYING') {
      return;
    }

    const cashDelta = option.isCorrect ? qTile.question.rewardCash : -20;
    const rewardLabel = option.isCorrect
      ? `+${qTile.question.rewardCash} Cifras · +${qTile.question.rewardAik} AIK`
      : 'Sin bonificación · Repasa el concepto';

    if (option.isCorrect) {
      this.playRetroTone(860, 0.11);
      this.emitAik(qTile.question.rewardAik);
    } else {
      this.playRetroTone(280, 0.09);
    }

    this.lastQuestionResult.set({
      tileCode: qTile.code,
      tileName: qTile.name,
      isCorrect: option.isCorrect,
      feedback: option.feedback,
      rewardLabel,
    });

    const headline = option.isCorrect
      ? `¡Acertaste en ${qTile.name}! (+${qTile.question.rewardCash} C)`
      : `Ajuste educativo en ${qTile.name}`;

    let nextState = applyBoardTileAnswer(
      current,
      option.isCorrect,
      cashDelta,
      headline,
      option.feedback,
    );

    if (qTile.kind === 'finish' || nextState.playerPos >= this.finishIndex) {
      this.emitAik(35);
      nextState = resolveBoardOutcome({
        ...nextState,
        playerCash: nextState.playerCash + BOARD_FINISH_BONUS,
        winner: 'player',
      });
      this.boardState.set(nextState);
      return;
    }

    nextState = resolveBoardOutcome(nextState);
    this.boardState.set(nextState);

    if (nextState.status !== 'PLAYING') {
      return;
    }

    const canBuyOrUpgrade = this.canActorBuyOrUpgrade(nextState, nextState.awaitingPurchaseTileIndex);
    if (!canBuyOrUpgrade) {
      this.boardState.update((s) => ({...s, awaitingPurchaseTileIndex: null}));
      this.scheduleRivalTurn();
    }
  }

  buyOrUpgradePending(): void {
    const tile = this.pendingPurchaseTile();
    const current = this.boardState();
    if (!tile || current.status !== 'PLAYING' || current.pendingQuestionTileIndex !== null) {
      return;
    }

    const result = acquireOrUpgradeBoardAsset(current, tile, 'player');
    if (!result.succeeded) {
      return;
    }

    this.playRetroTone(820, 0.11);
    if (result.aikEarned > 0) {
      this.emitAik(result.aikEarned);
    }

    const resolved = resolveBoardOutcome(result.nextState);
    this.boardState.set(resolved);

    if (resolved.status === 'PLAYING') {
      this.scheduleRivalTurn();
    }
  }

  skipPendingPurchase(): void {
    const current = this.boardState();
    if (current.status !== 'PLAYING' || current.pendingQuestionTileIndex !== null) {
      return;
    }
    this.boardState.update((s) => ({...s, awaitingPurchaseTileIndex: null}));
    this.scheduleRivalTurn();
  }

  private canActorBuyOrUpgrade(state: BoardGameState, tileIndex: number | null): boolean {
    if (tileIndex === null) {
      return false;
    }
    const tile = this.tiles[tileIndex];
    if (!tile || tile.kind !== 'asset') {
      return false;
    }
    const own = state.ownership[tileIndex];
    if (!own) {
      return state.playerCash >= tile.price;
    }
    if (own.owner === 'player' && own.level < 3) {
      return state.playerCash >= calculateUpgradeCost(tile);
    }
    return false;
  }

  private scheduleRivalTurn(): void {
    if (this.rivalTimerId !== null) {
      clearTimeout(this.rivalTimerId);
    }
    this.rivalBusy.set(true);
    this.boardState.update((s) => ({...s, turn: 'rival'}));

    this.rivalTimerId = setTimeout(() => {
      this.rivalTimerId = null;
      this.executeRivalTurn();
    }, 520);
  }

  private executeRivalTurn(): void {
    const current = this.boardState();
    if (current.status !== 'PLAYING') {
      this.rivalBusy.set(false);
      return;
    }

    const d1 = this.rollDie();
    const d2 = this.rollDie();
    const steps = d1 + d2;

    let next = this.applyLanding(current, 'rival', steps, [d1, d2]);
    const landedTile = this.tiles[next.rivalPos];

    if (next.status === 'PLAYING' && landedTile.kind === 'asset') {
      const own = next.ownership[landedTile.index];
      const canBuy = !own && next.rivalCash >= landedTile.price + 200;
      const canUpgrade =
        own?.owner === 'rival' &&
        own.level < 3 &&
        next.rivalCash >= calculateUpgradeCost(landedTile) + 250;

      if (canBuy || canUpgrade) {
        const res = acquireOrUpgradeBoardAsset(next, landedTile, 'rival');
        if (res.succeeded) {
          next = res.nextState;
        }
      }
    }

    next = resolveBoardOutcome({
      ...next,
      turn: 'player',
      round: next.round + 1,
      awaitingPurchaseTileIndex: null,
      pendingQuestionTileIndex: null,
    });

    this.boardState.set(next);
    this.rivalBusy.set(false);
    this.playRetroTone(420, 0.06);
  }

  private applyLanding(
    state: BoardGameState,
    actor: 'player' | 'rival',
    steps: number,
    dice: [number, number],
  ): BoardGameState {
    const startPos = actor === 'player' ? state.playerPos : state.rivalPos;
    const {nextPos, reachedFinish} = advanceToBoardFinish(startPos, steps, this.finishIndex);
    const tile = this.tiles[nextPos];
    const actorName = actor === 'player' ? 'Avanzaste' : 'CifraBot avanzó';

    let playerCash = state.playerCash;
    let rivalCash = state.rivalCash;
    let winner = state.winner;
    let lastHeadline = `${actorName} ${steps} casillas → ${tile.name}`;
    let lastDetail = tile.lessonSummary;
    let awaitingPurchaseTileIndex: number | null = null;
    const pendingQuestionTileIndex: number | null = actor === 'player' ? nextPos : null;

    if (reachedFinish || tile.kind === 'finish') {
      if (actor === 'player') {
        return {
          ...state,
          playerCash,
          rivalCash,
          playerPos: nextPos,
          dice,
          lastHeadline: `¡Llegaste a la Meta (${tile.code})!`,
          lastDetail: 'Responde la pregunta final de Llegada · Meta para acreditar tu victoria y bono.',
          awaitingPurchaseTileIndex: null,
          pendingQuestionTileIndex: nextPos,
        };
      }
      winner = 'rival';
      rivalCash += BOARD_FINISH_BONUS;
      return resolveBoardOutcome({
        ...state,
        playerCash,
        rivalCash,
        rivalPos: nextPos,
        winner,
        dice,
        awaitingPurchaseTileIndex: null,
        pendingQuestionTileIndex: null,
      });
    }

    if (tile.kind === 'asset') {
      const own = state.ownership[tile.index];
      if (!own) {
        if (actor === 'player') {
          awaitingPurchaseTileIndex = tile.index;
          lastDetail = `Casilla libre por ${tile.price} Cifras. Responde el reto para adquirirla o continuar.`;
        }
      } else if (own.owner !== actor) {
        const rent = calculateTileRent(tile, own.level);
        if (actor === 'player') {
          playerCash = Math.max(0, playerCash - rent);
          rivalCash += rent;
          lastHeadline = `Pagaste ${rent} Cifras de renta en ${tile.name}`;
          lastDetail = `Nodo propiedad de CifraBot (Nivel ${own.level}). Protege tu caja líquida.`;
        } else {
          rivalCash = Math.max(0, rivalCash - rent);
          playerCash += rent;
          lastHeadline = `Cobras +${rent} Cifras de renta en ${tile.name}`;
          lastDetail = `Tu infraestructura digital generó ingresos pasivos sobre el turno rival.`;
          this.emitAik(10);
        }
      } else if (actor === 'player' && own.level < 3) {
        awaitingPurchaseTileIndex = tile.index;
        lastDetail = `Tu nodo está en Nivel ${own.level}. Responde el reto para mejorarlo o continuar.`;
      }
    } else if (tile.kind === 'event') {
      const card = ECONOMY_EVENTS[this.eventCursor % ECONOMY_EVENTS.length];
      this.eventCursor += 1;
      if (actor === 'player') {
        playerCash = Math.max(0, playerCash + card.cashDelta);
        if (card.aikBonus > 0) {
          this.emitAik(card.aikBonus);
        }
      } else {
        rivalCash = Math.max(0, rivalCash + card.cashDelta);
      }
      lastHeadline = `${tile.name}: ${card.headline}`;
      lastDetail = card.detail;
    } else if (tile.kind === 'shield' && actor === 'player') {
      this.emitAik(10);
      lastDetail = 'Validaste accesos y códigos OTP. Obtienes +10 AIK de protección.';
    } else if (tile.kind === 'vault' && actor === 'player') {
      playerCash += 120;
      this.emitAik(15);
      lastDetail = 'Bóveda AIK activa: +120 Cifras y +15 AIK antes de la Meta final.';
    } else if (tile.kind === 'inflation') {
      const ownCount = Object.values(state.ownership).filter((o) => o.owner === actor).length;
      if (ownCount < 2) {
        if (actor === 'player') {
          playerCash = Math.max(0, playerCash - 110);
        } else {
          rivalCash = Math.max(0, rivalCash - 110);
        }
        lastDetail = 'Con menos de 2 activos, la inflación erosiona 110 Cifras de caja.';
      } else {
        lastDetail = 'Tus activos cubrieron el costo de reposición ante el choque inflacionario.';
      }
    }

    const updated = {
      ...state,
      playerCash,
      rivalCash,
      playerPos: actor === 'player' ? nextPos : state.playerPos,
      rivalPos: actor === 'rival' ? nextPos : state.rivalPos,
      winner,
      dice,
      lastHeadline,
      lastDetail,
      awaitingPurchaseTileIndex,
      pendingQuestionTileIndex,
    };

    if (updated.playerCash <= 0 || updated.rivalCash <= 0 || updated.winner !== null) {
      return resolveBoardOutcome(updated);
    }

    return updated;
  }

  private rollDie(): number {
    return Math.floor(Math.random() * 5) + 1;
  }

  private emitAik(points: number): void {
    this.sessionAik.update((v) => v + points);
    this.boardAikEarned.emit(points);
  }

  private playRetroTone(freq: number, durationSec: number): void {
    if (!this.soundEnabled() || !isPlatformBrowser(this.platformId)) {
      return;
    }
    try {
      const AudioCtx = window.AudioContext;
      if (!AudioCtx) {
        return;
      }
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + durationSec);
    } catch {
      // Audio playback skipped silently when blocked by browser autoplay policy
    }
  }
}
