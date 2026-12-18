import {AgeTrackId, NodeKind} from './age-tracks.data';

export type DemoTab = 'en_vivo' | 'portada' | 'jugar' | 'preguntas' | 'guia';

export type MiniGameMechanic =
  | 'boss_battle'
  | 'hangman_otp'
  | 'cannon_inflation'
  | 'reading_comprehension'
  | 'decision_sim';

export interface PlayableActionMove {
  id: string;
  label: string;
  effectText: string;
  powerDelta: number;
  isOptimal: boolean;
}

export interface DemoReadingQuestion {
  id: string;
  level: string;
  prompt: string;
  options: {id: string; label: string; isCorrect: boolean; explanation: string}[];
}

export interface DemoReadingPassage {
  title: string;
  paragraphs: string[];
  questions: DemoReadingQuestion[];
}

export interface DemoQuestion {
  prompt: string;
  options: {id: string; label: string; isCorrect: boolean; explanation: string}[];
}

export interface PlayableDemoSpec {
  code: string;
  indexNumber: number;
  title: string;
  gameUrl: string;
  category: string;
  duration: string;
  difficulty: string;
  segment: 'adolescentes' | 'adultos';
  segmentLabel: string;
  targetTrack: AgeTrackId;
  targetNode: NodeKind;
  coverImage: string;
  subtitle: string;
  description: string;
  mechanic: MiniGameMechanic;
  tags: string[];
  hangmanWord?: string;
  hangmanHint?: string;
  readingPassage?: DemoReadingPassage;
  actionMoves?: PlayableActionMove[];
  question: DemoQuestion;
}

export const CATALOGO_BASE_URL = 'https://catalogo-demo.cifraflow.dev/';

export const PLAYABLE_DEMOS_DATA: PlayableDemoSpec[] = [
  {
    code: '01',
    indexNumber: 1,
    title: 'Super Cifra: Misión Inflación 2D',
    gameUrl: 'https://inflacion.cifraflow.dev',
    category: 'Inflación & Liquidez',
    duration: '25 min',
    difficulty: 'Experto',
    segment: 'adolescentes',
    segmentLabel: 'Adolescentes',
    targetTrack: 'jovenes',
    targetNode: 'superar',
    coverImage: '/src/assets/images/cifra_track_jovenes_1796816794051.jpg',
    subtitle: 'Plataformas 2D Cyberpunk · Rescate de Capital',
    description:
      'Acompaña a Super Cifra en este videojuego de plataformas cyberpunk en 2D, superando trampas de devaluación y rescatando el legado financiero.',
    mechanic: 'boss_battle',
    tags: ['Plataformas 2D', 'Cyberpunk', 'Rescate de Capital'],
    actionMoves: [
      {
        id: 'm1-a',
        label: 'Activar Escudo de Reserva Líquida',
        effectText: 'Bloqueas el golpe inflacionario y proteges 35% de tu poder de compra.',
        powerDelta: 40,
        isOptimal: true,
      },
      {
        id: 'm1-b',
        label: 'Convertir excedente a activo productivo',
        effectText: 'Contraataque directo: reduces la barra de IPC en -45 HP.',
        powerDelta: 45,
        isOptimal: true,
      },
      {
        id: 'm1-c',
        label: 'Gastar todo en consumo inmediato sin plan',
        effectText: 'La inflación aprovecha tu falta de respaldo y drena -20 HP de energía.',
        powerDelta: -20,
        isOptimal: false,
      },
    ],
    question: {
      prompt:
        'En la misión contra La Inflación (IPC), ¿qué acción mantiene intacto tu poder de compra sin riesgo?',
      options: [
        {
          id: 'q1-a',
          label: 'Combinar reserva líquida con presupuesto planificado antes de gastar',
          isCorrect: true,
          explanation:
            'Correcto. Tener liquidez de respaldo evita liquidar metas a pérdida cuando suben los precios.',
        },
        {
          id: 'q1-b',
          label: 'Dejar el dinero inmóvil sin comparar costos ni metas',
          isCorrect: false,
          explanation:
            'El dinero quieto pierde capacidad de compra frente a aumentos sostenidos de precios.',
        },
      ],
    },
  },
  {
    code: '02',
    indexNumber: 2,
    title: 'Ciberseguridad 01: Horcado Cibernético & Códigos OTP',
    gameUrl: 'https://ciberseguridad01.cifraflow.dev',
    category: 'Ciberseguridad',
    duration: '12 min',
    difficulty: 'Medio',
    segment: 'adolescentes',
    segmentLabel: 'Adolescentes',
    targetTrack: 'jovenes',
    targetNode: 'aprender',
    coverImage: '/assets/aistudio/Gemini_Generated_Image_1ezei41ezei41eze_0c63ab99.jpeg',
    subtitle: 'Horcado Cripto · Alerta Phishing y Defensa OTP',
    description:
      'Descifra términos de seguridad en el Horcado Cibernético, repele tácticas de ingeniería social y frustra intentos de secuestro de códigos OTP por WhatsApp.',
    mechanic: 'hangman_otp',
    tags: ['Horcado Cripto', 'Alerta Phishing', 'Códigos OTP'],
    hangmanWord: 'CIFRADO',
    hangmanHint: 'Proceso que protege tus claves y datos convirtiéndolos en código ilegible.',
    question: {
      prompt:
        'Un mensaje urgente por WhatsApp te pide reenviar el código OTP de 6 dígitos que llegó a tu teléfono. ¿Qué haces?',
      options: [
        {
          id: 'q2-a',
          label: 'No compartirlo jamás; el OTP es de uso personal e intransferible',
          isCorrect: true,
          explanation:
            'Exacto. Entregar un código OTP entrega el control completo de tu cuenta al atacante.',
        },
        {
          id: 'q2-b',
          label: 'Enviarlo solo si la foto de perfil parece de soporte técnico',
          isCorrect: false,
          explanation:
            'Falso. Los estafadores copian logos y fotos para suplantar identidad mediante phishing.',
        },
      ],
    },
  },
  {
    code: '03',
    indexNumber: 3,
    title: 'Comprensión Lectora Financiera',
    gameUrl: 'https://comprension-lectora.cifraflow.dev',
    category: 'Finanzas & Negocios',
    duration: '15 min',
    difficulty: 'Fácil',
    segment: 'adolescentes',
    segmentLabel: 'Adolescentes',
    targetTrack: 'jovenes',
    targetNode: 'aprender',
    coverImage: '/assets/aistudio/Gemini_Generated_Image_agw3d7agw3d7agw3_dcc00301.jpeg',
    subtitle: 'Nómina Cyber-Net · Regla 50/30/20 y Contratos',
    description:
      'Descifra contratos laborales reales en Cyber-Net, diferencia salario bruto vs neto, evita microtransacciones engañosas y domina el ahorro 50/30/20.',
    mechanic: 'reading_comprehension',
    tags: ['Nómina Cyber-Net', 'Regla 50/30/20', 'Contratos'],
    readingPassage: {
      title: 'Texto base: Nómina Cyber-Net, salario neto y regla 50/30/20',
      paragraphs: [
        'Andrés firmó su primer contrato junior en Cyber-Net con un salario bruto mensual de $500. Sin embargo, al leer la cláusula de retenciones y aportes comprendió que su salario neto disponible al mes es de $440, y que no debe comprometer su presupuesto usando los $500 brutos.',
        'Aplicando la regla 50/30/20 sobre sus $440 netos, destinó $220 (50%) a necesidades básicas, $132 (30%) a gustos y microtransacciones conscientes, y $88 (20%) a su fondo de ahorro antes de abrir cualquier oferta promocional.',
      ],
      questions: [
        {
          id: 'rc-03-1',
          level: 'Comprensión literal',
          prompt: 'Según el contrato en Cyber-Net, ¿sobre qué monto debe calcular Andrés su presupuesto?',
          options: [
            {
              id: 'a',
              label: 'Sobre los $440 de salario neto disponible tras deducciones',
              isCorrect: true,
              explanation:
                'Correcto. Planificar sobre el salario neto evita gastar dinero retenido antes de cobrar.',
            },
            {
              id: 'b',
              label: 'Sobre los $500 brutos ignorando las deducciones de nómina',
              isCorrect: false,
              explanation:
                'El texto indica explícitamente que no debe presupuestar usando los $500 brutos.',
            },
          ],
        },
        {
          id: 'rc-03-2',
          level: 'Regla 50/30/20',
          prompt: '¿Cuánto reservó Andrés mensualmente para su fondo de ahorro (20%)?',
          options: [
            {
              id: 'a',
              label: '$88 mensuales',
              isCorrect: true,
              explanation:
                'Exacto. El 20% de $440 netos equivale a $88 reservados de forma prioritaria.',
            },
            {
              id: 'b',
              label: '$220 mensuales',
              isCorrect: false,
              explanation:
                '$220 corresponden al 50% asignado a necesidades básicas.',
            },
          ],
        },
        {
          id: 'rc-03-3',
          level: 'Criterio preventivo',
          prompt: '¿Qué parte del presupuesto protege contra microtransacciones impulsivas?',
          options: [
            {
              id: 'a',
              label: 'Separar primero el 20% de ahorro y limitar los gustos al 30% ($132)',
              isCorrect: true,
              explanation:
                'Muy bien. Poner un tope claro al 30% frena compras digitales impulsivas.',
            },
            {
              id: 'b',
              label: 'Aprobar todas las ofertas promocionales antes de cobrar',
              isCorrect: false,
              explanation:
                'Aceptar promociones sin límite compromete el ahorro y las necesidades básicas.',
            },
          ],
        },
      ],
    },
    question: {
      prompt:
        'Al leer una oferta laboral o suscripción digital, ¿qué cifra determina tu capacidad real de gasto?',
      options: [
        {
          id: 'q3-a',
          label: 'El ingreso neto disponible luego de descontar deducciones y comisiones',
          isCorrect: true,
          explanation:
            'Correcto. El salario o flujo neto es la base real para aplicar la regla 50/30/20.',
        },
        {
          id: 'q3-b',
          label: 'Únicamente el monto bruto anunciado antes de descuentos',
          isCorrect: false,
          explanation:
            'Presupuestar sobre el monto bruto produce déficit al llegar las retenciones.',
        },
      ],
    },
  },
  {
    code: '04',
    indexNumber: 4,
    title: 'Conexión Digital & Marketing para Creadores',
    gameUrl: 'https://conexion-digital-y-marketing.cifraflow.dev',
    category: 'Economía Digital',
    duration: '15 min',
    difficulty: 'Medio',
    segment: 'adolescentes',
    segmentLabel: 'Adolescentes',
    targetTrack: 'jovenes',
    targetNode: 'desbloquear',
    coverImage: '/assets/aistudio/Gemini_Generated_Image_v2n1xlv2n1xlv2n1_33e14713.jpeg',
    subtitle: 'Campañas en Redes · Métricas ROI & CPA · e-Commerce',
    description:
      'Simula campañas de marketing en Instagram, segmenta audiencias de manera ética, calcula el CPA y maximiza el retorno de inversión de tu tienda.',
    mechanic: 'decision_sim',
    tags: ['Campañas en Redes', 'Métricas ROI & CPA', 'e-Commerce'],
    actionMoves: [
      {
        id: 'm4-a',
        label: 'Calcular CPA y optimizar audiencia orgánica antes de pautar',
        effectText: 'Redujiste el costo por adquisición en 28% y mejoraste tu ROI.',
        powerDelta: 50,
        isOptimal: true,
      },
      {
        id: 'm4-b',
        label: 'Construir lista propia de clientes desde tu tienda e-Commerce',
        effectText: 'Retención estable sin depender 100% del algoritmo.',
        powerDelta: 45,
        isOptimal: true,
      },
      {
        id: 'm4-c',
        label: 'Comprar seguidores para aparentar mayor alcance',
        effectText: 'Cae la interacción orgánica y sube tu CPA sin ventas reales.',
        powerDelta: -25,
        isOptimal: false,
      },
    ],
    question: {
      prompt: '¿Qué indicador refleja mejor la rentabilidad de una campaña para creadores y e-Commerce?',
      options: [
        {
          id: 'q4-a',
          label: 'Relación entre Costo por Adquisición (CPA) y Retorno de Inversión (ROI)',
          isCorrect: true,
          explanation:
            'Así es. Medir CPA frente al margen de venta demuestra si la campaña realmente genera ganancia.',
        },
        {
          id: 'q4-b',
          label: 'Cantidad total de visualizaciones sin conversiones',
          isCorrect: false,
          explanation:
            'Las vistas aisladas sin retorno neto no sostienen una tienda ni un proyecto creador.',
        },
      ],
    },
  },
  {
    code: '05',
    indexNumber: 5,
    title: 'Cifra Flow: Derriba la Inflación',
    gameUrl: 'https://cifra-flow-derriba-la-inflacion.cifraflow.dev',
    category: 'Inflación & Liquidez',
    duration: '20 min',
    difficulty: 'Desafiante',
    segment: 'adultos',
    segmentLabel: 'Adultos',
    targetTrack: 'adultos',
    targetNode: 'superar',
    coverImage: '/src/assets/images/cifra_track_adultos_1796816793862.jpg',
    subtitle: 'Cañón de Liquidez · Física de Precios · Arcade',
    description:
      'Juego de física financiera interactiva. Apunta el Cañón de Liquidez para derribar las estructuras de inflación, estabilizar precios y liberar reservas.',
    mechanic: 'cannon_inflation',
    tags: ['Cañón de Liquidez', 'Física de Precios', 'Arcade'],
    question: {
      prompt:
        'Al disparar capital productivo en el simulador, ¿por qué conviene calibrar potencia y reserva líquida?',
      options: [
        {
          id: 'q5-a',
          label: 'Para absorber choques de precios sin descapitalizar la operación',
          isCorrect: true,
          explanation:
            'Correcto. La disciplina de liquidez permite aprovechar oportunidades sin quedar expuesto.',
        },
        {
          id: 'q5-b',
          label: 'Porque disparar todo el capital sin reserva garantiza retorno inmediato',
          isCorrect: false,
          explanation:
            'Apostar el 100% sin colchón operativo dispara el riesgo de quiebra ante un desvío.',
        },
      ],
    },
  },
  {
    code: '06',
    indexNumber: 6,
    title: 'Domina el Dinero: Emprendimiento & Costos',
    gameUrl: 'https://domina-el-dinero.cifraflow.dev',
    category: 'Finanzas & Negocios',
    duration: '25 min',
    difficulty: 'Avanzado',
    segment: 'adultos',
    segmentLabel: 'Adultos',
    targetTrack: 'adultos',
    targetNode: 'aprender',
    coverImage: '/assets/aistudio/Gemini_Generated_Image_v2n1xlv2n1xlv2n1_33e14713.jpeg',
    subtitle: 'Punto de Equilibrio · Flujo de Caja · Costos Pyme',
    description:
      'Ecosistema de estrategia empresarial: calcula costos fijos y variables, determina el punto de equilibrio y proyecta flujo de caja real.',
    mechanic: 'decision_sim',
    tags: ['Punto de Equilibrio', 'Flujo de Caja', 'Costos Pyme'],
    actionMoves: [
      {
        id: 'm6-a',
        label: 'Fijar precio según costo de reposición y tasa de referencia',
        effectText: 'Proteges el inventario futuro y aseguras flujo positivo.',
        powerDelta: 55,
        isOptimal: true,
      },
      {
        id: 'm6-b',
        label: 'Separar cuenta personal de la caja operativa de la pyme',
        effectText: 'Visibilidad real de rentabilidad y punto de equilibrio.',
        powerDelta: 45,
        isOptimal: true,
      },
      {
        id: 'm6-c',
        label: 'Vender por debajo del costo solo para igualar a la competencia',
        effectText: 'Cada venta genera pérdida neta y agota el capital de trabajo.',
        powerDelta: -30,
        isOptimal: false,
      },
    ],
    question: {
      prompt: '¿Qué práctica evita que un negocio rentable en ventas se quede sin flujo de caja?',
      options: [
        {
          id: 'q6-a',
          label: 'Separar finanzas personales, calcular punto de equilibrio y medir reposición',
          isCorrect: true,
          explanation:
            'Exacto. Mezclar cajas y olvidar la reposición es la principal causa de iliquidez.',
        },
        {
          id: 'q6-b',
          label: 'Medir únicamente las ventas brutas diarias sin descontar costos fijos ni variables',
          isCorrect: false,
          explanation:
            'Facturar alto no equivale a ganar si los costos crecen más rápido que el margen.',
        },
      ],
    },
  },
  {
    code: '07',
    indexNumber: 7,
    title: 'Economía Digital & Redes Sociales',
    gameUrl: 'https://economia-digital-y-redes-sociales.cifraflow.dev',
    category: 'Economía Digital',
    duration: '18 min',
    difficulty: 'Medio',
    segment: 'adultos',
    segmentLabel: 'Adultos',
    targetTrack: 'adultos',
    targetNode: 'desbloquear',
    coverImage: '/src/assets/images/cifra_track_ninos_1796816792845.jpg',
    subtitle: 'Tablero Central 4D · Billeteras Digitales · Web3',
    description:
      'Lanza los 4 dados en el Tablero Central, gestiona microtransacciones seguras, explora billeteras electrónicas y monetización para creadores.',
    mechanic: 'decision_sim',
    tags: ['Tablero Central 4D', 'Billeteras Digitales', 'Web3'],
    actionMoves: [
      {
        id: 'm7-a',
        label: 'Verificar conciliación real en la billetera antes de despachar',
        effectText: 'Bloqueaste un intento de comprobante digital adulterado.',
        powerDelta: 55,
        isOptimal: true,
      },
      {
        id: 'm7-b',
        label: 'Habilitar doble factor FIDO2/OTP en billeteras comerciales',
        effectText: 'Accesos blindados contra secuestro de sesiones.',
        powerDelta: 45,
        isOptimal: true,
      },
      {
        id: 'm7-c',
        label: 'Entregar mercancía solo viendo una captura enviada por chat',
        effectText: 'Pérdida directa por comprobante editado.',
        powerDelta: -25,
        isOptimal: false,
      },
    ],
    question: {
      prompt: 'Al cobrar en billeteras digitales o redes sociales, ¿qué confirma realmente la operación?',
      options: [
        {
          id: 'q7-a',
          label: 'Verificar el abono efectivo dentro de tu billetera o pasarela oficial',
          isCorrect: true,
          explanation:
            'Correcto. Las capturas de pantalla pueden editarse; solo el registro oficial confirma el pago.',
        },
        {
          id: 'q7-b',
          label: 'Confiar si el comprador insiste en que tiene urgencia de entrega',
          isCorrect: false,
          explanation:
            'La urgencia artificial es una táctica clásica de ingeniería social para evitar verificaciones.',
        },
      ],
    },
  },
];
