export type AgeTrackId = 'ninos' | 'jovenes' | 'adultos';
export type NodeKind = 'aprender' | 'superar' | 'desbloquear';

export interface ReadingOption {
  id: string;
  label: string;
  isCorrect: boolean;
  feedback: string;
}

export interface ReadingQuestion {
  id: string;
  levelLabel: string;
  prompt: string;
  aikReward: number;
  options: ReadingOption[];
}

export interface NodeSpec {
  kind: NodeKind;
  nodeLabel: string;
  accentHex: string;
  title: string;
  skillTrained: string;
  description: string;
  duration: string;
  difficulty: string;
  aikContribution: string;
  icon: string;
  directGameUrl: string;
  directGameTitle: string;
  readingTitle: string;
  readingBaseText: string[];
  readingQuestions: ReadingQuestion[];
}

export interface SimScenario {
  id: string;
  label: string;
  description: string;
  deltaPct: number;
  aikReward: number;
  isPrudent: boolean;
}

export interface RankTier {
  name: string;
  minScore: number;
  maxScore: number;
  unlockNote: string;
}

export interface AgeTrack {
  id: AgeTrackId;
  shortLabel: string;
  roleTitle: string;
  ageSpan: string;
  segmentTag: string;
  headline: string;
  subheadline: string;
  learnings: string[];
  ctaLabel: string;
  imageSrc: string;
  imageAlt: string;
  videoSrc?: string;
  sampleScoreBase: number;
  ranks: RankTier[];
  simScenarios: SimScenario[];
  nodes: Record<NodeKind, NodeSpec>;
}

export const NODE_ORDER: NodeKind[] = ['aprender', 'superar', 'desbloquear'];

export const CANONICAL_AIK_RANKS: RankTier[] = [
  {
    name: 'Novato',
    minScore: 0,
    maxScore: 299,
    unlockNote: 'Higiene digital básica y lectura de presupuesto sin riesgo',
  },
  {
    name: 'Custodio',
    minScore: 300,
    maxScore: 599,
    unlockNote: 'Defensa OTP, verificación antifraude y reserva de liquidez',
  },
  {
    name: 'Multiplicador',
    minScore: 600,
    maxScore: 849,
    unlockNote: 'Control de inflación, costos reales y resiliencia táctica',
  },
  {
    name: 'Líder',
    minScore: 850,
    maxScore: 1000,
    unlockNote: 'Bóveda de Mérito completa y validación QR verificable',
  },
];

export const AGE_TRACKS: Record<AgeTrackId, AgeTrack> = {
  ninos: {
    id: 'ninos',
    shortLabel: 'Niños',
    roleTitle: 'Explorador',
    ageSpan: '7 – 12 años',
    segmentTag: 'Niños (Tramo Separado) · Hábitos, cuidado y metas básicas',
    headline: 'Cuida tu cofre, esquiva trampas y aprende qué vale de verdad.',
    subheadline:
      'Entorno simplificado y separado: hábitos de ahorro, cuidado de claves y metas básicas, sin volatilidad bursátil ni escenarios complejos.',
    learnings: [
      'Diferenciar deseos de necesidades y esperar metas concretas',
      'Proteger claves, datos personales y desconfiar de mensajes o premios falsos',
      'Sumar hábitos constantes para ver crecer su progreso',
    ],
    ctaLabel: 'Practicar en Nodo Aprender (Niños)',
    imageSrc: '/src/assets/images/cofre_digital_portada_1796824429314.jpg',
    imageAlt:
      'Cofre digital mágico protegido con escudo de llave dorada, estrellas y monedas para niños exploradores',
    videoSrc: '/assets/aistudio/Sof_a_y_el_Cofre_Digital_06ba5eb3.mp4',
    sampleScoreBase: 280,
    ranks: [
      {
        name: 'Novato',
        minScore: 0,
        maxScore: 299,
        unlockNote: 'Reglas básicas de cuidado y primera meta de ahorro',
      },
      {
        name: 'Custodio',
        minScore: 300,
        maxScore: 599,
        unlockNote: 'Detección de premios falsos y metas semanales',
      },
      {
        name: 'Multiplicador',
        minScore: 600,
        maxScore: 849,
        unlockNote: 'Hábito constante con acompañamiento familiar',
      },
      {
        name: 'Líder',
        minScore: 850,
        maxScore: 1000,
        unlockNote: 'Insignia de Explorador completa con validación escolar',
      },
    ],
    simScenarios: [
      {
        id: 'ni-sim-1',
        label: 'Guardar 20% en el Cofre de Meta',
        description: 'Separas fichas antes de jugar para acercarte a la reparación de la bicicleta.',
        deltaPct: 12,
        aikReward: 25,
        isPrudent: true,
      },
      {
        id: 'ni-sim-2',
        label: 'Rechazar ventana de "500 monedas gratis"',
        description: 'Evitas compartir tu clave y proteges el 100% de tu cofre digital.',
        deltaPct: 8,
        aikReward: 25,
        isPrudent: true,
      },
      {
        id: 'ni-sim-3',
        label: 'Gastar todo en caja sorpresa sin revisar meta',
        description: 'Compra impulsiva fuerte que reduce tus fichas de golpe (-25%).',
        deltaPct: -25,
        aikReward: 0,
        isPrudent: false,
      },
    ],
    nodes: {
      aprender: {
        kind: 'aprender',
        nodeLabel: 'Nodo Aprender',
        accentHex: '#7C3AED',
        title: 'Reto del Cofre y las Claves',
        skillTrained: 'Cuidado básico y criterio digital',
        description:
          'Identificar qué se guarda, qué no se comparte y resolver un reto de comprensión lectora sobre cuidado básico.',
        duration: '4 min',
        difficulty: 'Inicial',
        aikContribution: '+120 AIK máx.',
        icon: 'shield',
        directGameUrl: 'https://ciberseguridad01.cifraflow.dev',
        directGameTitle: 'Ciberseguridad 01',
        readingTitle: 'Texto base: El cofre digital de Sofía y el mensaje brillante',
        readingBaseText: [
          'Sofía guardaba sus 120 puntos de juego dentro de su cofre digital. Su mamá le había enseñado una regla de oro: las contraseñas y el correo de la casa funcionan como la llave de la puerta principal y nunca se muestran a desconocidos.',
          'Una tarde apareció una ventana brillante que prometía 500 monedas gratis si escribía su clave secreta antes de diez segundos. Sofía respiró, leyó con calma el letrero completo, notó la prisa sospechosa, cerró la ventana y avisó a su papá.',
        ],
        readingQuestions: [
          {
            id: 'ni-ap-1',
            levelLabel: 'Comprensión literal',
            prompt: 'Según el texto, ¿con qué compara la mamá de Sofía las contraseñas y el correo?',
            aikReward: 40,
            options: [
              {
                id: 'a',
                label: 'Con la llave de la puerta principal de la casa',
                isCorrect: true,
                feedback: 'Exacto. El texto explica que las claves son como la llave principal y no se comparten.',
              },
              {
                id: 'b',
                label: 'Con un boleto para ganar 500 monedas gratis',
                isCorrect: false,
                feedback: 'Revisa el primer párrafo: la regla compara las claves con la llave del hogar.',
              },
            ],
          },
          {
            id: 'ni-ap-2',
            levelLabel: 'Lectura crítica',
            prompt: '¿Qué señal hizo sospechar a Sofía de la ventana brillante?',
            aikReward: 40,
            options: [
              {
                id: 'a',
                label: 'Que le daba prisa de diez segundos y pedía su clave secreta',
                isCorrect: true,
                feedback: 'Muy bien. La urgencia artificial y pedir la clave son señales claras de trampa.',
              },
              {
                id: 'b',
                label: 'Que tenía colores oscuros en la pantalla',
                isCorrect: false,
                feedback: 'El texto señala que notó la prisa sospechosa y la petición de su clave.',
              },
            ],
          },
          {
            id: 'ni-ap-3',
            levelLabel: 'Aplicación',
            prompt: '¿Qué paso correcto dio Sofía después de cerrar la ventana?',
            aikReward: 40,
            options: [
              {
                id: 'a',
                label: 'Avisó a un adulto de confianza (su papá)',
                isCorrect: true,
                feedback: 'Correcto. Pedir ayuda a un adulto protege el cofre digital y los datos familiares.',
              },
              {
                id: 'b',
                label: 'Volvió a abrir la ventana para ver si había otro premio',
                isCorrect: false,
                feedback: 'El último renglón indica que cerró la ventana y avisó a su papá.',
              },
            ],
          },
        ],
      },
      superar: {
        kind: 'superar',
        nodeLabel: 'Nodo Superar',
        accentHex: '#F472B6',
        title: 'Ahorro vs. Tentación',
        skillTrained: 'Paciencia financiera y metas',
        description:
          'Elegir entre gastar impulsivamente o reservar para una meta mediante lectura de escenarios visuales.',
        duration: '6 min',
        difficulty: 'Guiado',
        aikContribution: '+160 AIK máx.',
        icon: 'savings',
        directGameUrl: 'https://comprension-lectora.cifraflow.dev',
        directGameTitle: 'Comprensión Lectora Financiera',
        readingTitle: 'Texto base: La bicicleta azul y la caja sorpresa',
        readingBaseText: [
          'Mateo lleva cuatro semanas ahorrando para reparar los frenos de su bicicleta azul, que necesita 100 puntos. Hoy ya tiene 80 puntos reunidos en su alcancía de metas.',
          'Al pasar por una tienda vio una caja sorpresa de calcomanías que costaba 45 puntos. Mateo recordó que la bicicleta es una meta útil para ir al parque cada tarde, mientras la caja sorpresa era un deseo momentáneo. Decidió esperar una semana más.',
        ],
        readingQuestions: [
          {
            id: 'ni-su-1',
            levelLabel: 'Comprensión literal',
            prompt: '¿Cuánto dinero o puntos le faltaban a Mateo para completar su meta de la bicicleta?',
            aikReward: 50,
            options: [
              {
                id: 'a',
                label: '20 puntos (tiene 80 de 100 necesarios)',
                isCorrect: true,
                feedback: 'Correcto. Si necesita 100 y ya reunió 80, solo le faltan 20 puntos.',
              },
              {
                id: 'b',
                label: '45 puntos completos',
                isCorrect: false,
                feedback: '45 puntos era el precio de la caja sorpresa, no lo que faltaba para su meta.',
              },
            ],
          },
          {
            id: 'ni-su-2',
            levelLabel: 'Inferencia sobre el texto',
            prompt: '¿Por qué Mateo calificó la caja sorpresa como un "deseo momentáneo"?',
            aikReward: 55,
            options: [
              {
                id: 'a',
                label: 'Porque no resolvía una necesidad real y retrasaba su meta principal',
                isCorrect: true,
                feedback: 'Excelente lectura. Diferenciar deseo pasajero de meta útil evita compras impulsivas.',
              },
              {
                id: 'b',
                label: 'Porque costaba más de 100 puntos',
                isCorrect: false,
                feedback: 'Costaba 45 puntos, pero gastarlos lo alejaba de reparar su bicicleta.',
              },
            ],
          },
          {
            id: 'ni-su-3',
            levelLabel: 'Decisión financiera',
            prompt: 'Si Mateo hubiera comprado la caja sorpresa, ¿con cuántos puntos habría quedado?',
            aikReward: 55,
            options: [
              {
                id: 'a',
                label: 'Con 35 puntos, alejándose de los 100 que necesita',
                isCorrect: true,
                feedback: 'Exacto (80 - 45 = 35). Habría perdido más de la mitad de su progreso.',
              },
              {
                id: 'b',
                label: 'Con 125 puntos listos para gastar',
                isCorrect: false,
                feedback: 'Comprar resta de la alcancía; no suma puntos.',
              },
            ],
          },
        ],
      },
      desbloquear: {
        kind: 'desbloquear',
        nodeLabel: 'Nodo Desbloquear',
        accentHex: '#00D4FF',
        title: 'Insignia de Explorador',
        skillTrained: 'Constancia y progreso visible',
        description:
          'Desbloqueo de medallas visuales y progreso inicial con lectura guiada y acompañamiento familiar o escolar.',
        duration: 'Continuo',
        difficulty: 'Por mérito',
        aikContribution: 'AIK 0–1000',
        icon: 'workspace_premium',
        directGameUrl: 'https://economia-digital-y-redes-sociales.cifraflow.dev',
        directGameTitle: 'Economía Digital',
        readingTitle: 'Texto base: El tablero de hábitos de la clase',
        readingBaseText: [
          'En el aula de 5.º grado no gana quien tiene más monedas de golpe, sino quien demuestra constancia durante tres semanas seguidas: revisar enlaces antes de hacer clic y registrar cada ahorro.',
          'Al completar sus primeros 250 puntos en la escala AIK Score, los exploradores desbloquean su primera insignia visual junto con su familia, comprobando que los buenos hábitos construyen resultados reales.',
        ],
        readingQuestions: [
          {
            id: 'ni-de-1',
            levelLabel: 'Comprensión literal',
            prompt: 'Según el texto, ¿qué premia el tablero de hábitos de la clase?',
            aikReward: 40,
            options: [
              {
                id: 'a',
                label: 'La constancia durante tres semanas en hábitos de cuidado y ahorro',
                isCorrect: true,
                feedback: 'Correcto. El progreso se gana practicando buenos hábitos de forma continua.',
              },
              {
                id: 'b',
                label: 'Comprar la medalla con dinero real',
                isCorrect: false,
                feedback: 'El texto aclara que se gana con constancia y hábitos, nunca comprando insignias.',
              },
            ],
          },
          {
            id: 'ni-de-2',
            levelLabel: 'Lectura de datos',
            prompt: '¿Qué puntaje mínimo menciona el texto para desbloquear la primera insignia?',
            aikReward: 40,
            options: [
              {
                id: 'a',
                label: '250 puntos en la escala AIK Score',
                isCorrect: true,
                feedback: 'Exacto. Al llegar a 250 puntos pasan a Explorador Atento.',
              },
              {
                id: 'b',
                label: '1000 puntos el primer día',
                isCorrect: false,
                feedback: 'El texto menciona específicamente 250 puntos para la primera insignia.',
              },
            ],
          },
          {
            id: 'ni-de-3',
            levelLabel: 'Aplicación',
            prompt: '¿Quién acompaña la validación del progreso en esta etapa?',
            aikReward: 40,
            options: [
              {
                id: 'a',
                label: 'La familia o el entorno escolar',
                isCorrect: true,
                feedback: 'Muy bien. El acompañamiento familiar y docente refuerza el aprendizaje.',
              },
              {
                id: 'b',
                label: 'Usuarios desconocidos de internet',
                isCorrect: false,
                feedback: 'El texto indica que se valida junto con la familia y el aula.',
              },
            ],
          },
        ],
      },
    },
  },
  jovenes: {
    id: 'jovenes',
    shortLabel: 'Jóvenes',
    roleTitle: 'Líder en Formación',
    ageSpan: '13 – 20 años',
    segmentTag: 'Jóvenes · Ciberseguridad, economía digital y reto',
    headline: 'Sube de rango, blinda tus cuentas y haz que tu criterio valga.',
    subheadline:
      'Entrena en misiones interactivas, Boss Quizzes y lecturas críticas pensadas para el ritmo de hoy: seguridad digital, dinero, creación de valor y decisiones inteligentes antes de arriesgar capital real.',
    learnings: [
      'Defensa de cuentas, códigos de verificación, contraseñas y estafas en redes o juegos',
      'Presupuesto, ahorro, lectura de precios e inflación en retos interactivos',
      'Economía digital, creadores, emprendimiento juvenil y subida del AIK Score',
    ],
    ctaLabel: 'Entrar al Nodo Aprender (Jóvenes)',
    imageSrc: '/src/assets/images/cifra_track_jovenes_1796816794051.jpg',
    imageAlt:
      'Escudos de vidrio translúcido y pilares ascendentes sobre red de nodos para jóvenes líderes en formación',
    sampleScoreBase: 540,
    ranks: CANONICAL_AIK_RANKS,
    simScenarios: [
      {
        id: 'jo-sim-1',
        label: 'Reservar 30% en Liquidez + Cubrir Suscripciones',
        description: 'Amortiguas la caída estacional de campañas y proteges tus herramientas.',
        deltaPct: 14,
        aikReward: 35,
        isPrudent: true,
      },
      {
        id: 'jo-sim-2',
        label: 'Validar Dominio y Bloquear Solicitud OTP',
        description: 'Evitas el secuestro de cuenta y aseguras la continuidad de ingresos.',
        deltaPct: 10,
        aikReward: 30,
        isPrudent: true,
      },
      {
        id: 'jo-sim-3',
        label: 'Apostar 100% en Token Viral sin Liquidez',
        description: 'Desplome repentino sin stop de protección (-26% en un solo día).',
        deltaPct: -26,
        aikReward: 0,
        isPrudent: false,
      },
    ],
    nodes: {
      aprender: {
        kind: 'aprender',
        nodeLabel: 'Nodo Aprender',
        accentHex: '#7C3AED',
        title: 'Misiones de Banca, Cripto, Finanzas y Ciberdefensa',
        skillTrained: 'Ciberdefensa, OTP y lectura financiera',
        description:
          'Textos base y Boss Quiz sobre códigos OTP, protección de accesos, comprensión lectora financiera y marketing para creadores.',
        duration: '8 min',
        difficulty: 'Intermedio',
        aikContribution: '+180 AIK máx.',
        icon: 'security',
        directGameUrl: 'https://ciberseguridad01.cifraflow.dev',
        directGameTitle: 'Ciberseguridad 01 & OTP',
        readingTitle: 'Texto base: El falso soporte técnico y el código de 6 dígitos',
        readingBaseText: [
          'Diego publica videos cortos y recibió un mensaje directo de una cuenta llamada "Soporte_Oficial_Verificacion". El texto advertía que su perfil sería cerrado en dos horas por derechos de autor si no confirmaba su identidad reenviando el código OTP que acababa de llegarle por SMS.',
          'Al revisar el remitente, Diego notó que el enlace apuntaba a un dominio extraño y recordó que un código OTP actúa como llave temporal única: quien lo recibe obtiene permiso para cambiar la contraseña y tomar control completo de la cuenta.',
        ],
        readingQuestions: [
          {
            id: 'jo-ap-1',
            levelLabel: 'Comprensión literal',
            prompt: '¿Qué excusa utilizó la cuenta falsa para presionar a Diego?',
            aikReward: 60,
            options: [
              {
                id: 'a',
                label: 'Que su perfil sería cerrado en dos horas por derechos de autor',
                isCorrect: true,
                feedback: 'Correcto. Crear miedo y urgencia es la técnica principal del phishing.',
              },
              {
                id: 'b',
                label: 'Que había ganado un premio en efectivo',
                isCorrect: false,
                feedback: 'El texto describe una amenaza falsa de cierre por derechos de autor.',
              },
            ],
          },
          {
            id: 'jo-ap-2',
            levelLabel: 'Inferencia técnica',
            prompt: 'Según la lectura, ¿qué ocurre si entregas un código OTP a un tercero?',
            aikReward: 60,
            options: [
              {
                id: 'a',
                label: 'Puede cambiar tu contraseña y tomar control completo de la cuenta',
                isCorrect: true,
                feedback: 'Exacto. El segundo párrafo explica ese riesgo directo sobre el acceso.',
              },
              {
                id: 'b',
                label: 'Se verifica automáticamente tu insignia de creador',
                isCorrect: false,
                feedback: 'Al contrario: es el método usado para secuestrar perfiles de creadores.',
              },
            ],
          },
          {
            id: 'jo-ap-3',
            levelLabel: 'Criterio de defensa',
            prompt: '¿Qué detalle técnico delata el engaño antes de responder?',
            aikReward: 60,
            options: [
              {
                id: 'a',
                label: 'El dominio extraño del enlace y la solicitud del código OTP',
                isCorrect: true,
                feedback: 'Muy bien. Revisar la URL real y jamás entregar OTP bloquea el ataque.',
              },
              {
                id: 'b',
                label: 'Que el mensaje llegó por la tarde',
                isCorrect: false,
                feedback: 'El horario no define el fraude; el dominio extraño y pedir el OTP sí.',
              },
            ],
          },
        ],
      },
      superar: {
        kind: 'superar',
        nodeLabel: 'Nodo Superar',
        accentHex: '#F472B6',
        title: 'Simulador Táctico y de Escenarios',
        skillTrained: 'Presupuesto, mercado y reacción sin riesgo',
        description:
          'Lectura de escenarios de presupuesto, inflación y economía de creadores para decidir sin capital real.',
        duration: '12 min',
        difficulty: 'Táctico',
        aikContribution: '+220 AIK máx.',
        icon: 'tune',
        directGameUrl: 'https://inflacion.cifraflow.dev',
        directGameTitle: 'Super Cifra: Misión Inflación 2D',
        readingTitle: 'Texto base: Ingresos variables y el alza de herramientas digitales',
        readingBaseText: [
          'En marzo, Valeria ganó $240 editando clips para marcas locales, el doble que en febrero. Emocionada, pensó en gastar todo el excedente en equipo nuevo, pero leyó su registro de costos: sus suscripciones de software subieron 15% y abril suele tener menos campañas.',
          'En lugar de comprometer el 100% de su caja, separó 30% ($72) como reserva líquida de contingencia, cubrió sus suscripciones y destinó solo una parte controlada a mejorar su equipo.',
        ],
        readingQuestions: [
          {
            id: 'jo-su-1',
            levelLabel: 'Comprensión numérica',
            prompt: '¿Cuánto dinero reservó Valeria como fondo líquido de contingencia?',
            aikReward: 70,
            options: [
              {
                id: 'a',
                label: '$72 (el 30% de sus $240 de ingresos)',
                isCorrect: true,
                feedback: 'Correcto. El texto detalla que separó exactamente 30% ($72).',
              },
              {
                id: 'b',
                label: '$240 completos para equipo nuevo',
                isCorrect: false,
                feedback: 'Pensó en hacerlo al inicio, pero su lectura de costos la llevó a reservar el 30%.',
              },
            ],
          },
          {
            id: 'jo-su-2',
            levelLabel: 'Análisis de contexto',
            prompt: '¿Qué dos factores mencionaba su registro de costos antes de decidir?',
            aikReward: 75,
            options: [
              {
                id: 'a',
                label: 'El aumento del 15% en suscripciones y la caída estacional de abril',
                isCorrect: true,
                feedback: 'Excelente lectura. Anticipar meses bajos y subidas de costos evita crisis de caja.',
              },
              {
                id: 'b',
                label: 'Un préstamo bancario con tasa fija de diez años',
                isCorrect: false,
                feedback: 'El texto no habla de préstamos, sino de suscripciones (+15%) y estacionalidad.',
              },
            ],
          },
          {
            id: 'jo-su-3',
            levelLabel: 'Aplicación táctica',
            prompt: '¿Por qué es clave mantener liquidez cuando tus ingresos son variables?',
            aikReward: 75,
            options: [
              {
                id: 'a',
                label: 'Permite cubrir gastos fijos en meses bajos sin endeudarse',
                isCorrect: true,
                feedback: 'Exacto. La reserva amortigua la variación mensual típica de la economía digital.',
              },
              {
                id: 'b',
                label: 'Para eliminar todas las herramientas de trabajo',
                isCorrect: false,
                feedback: 'Al contrario: asegura que puedas seguir pagando tus herramientas clave en abril.',
              },
            ],
          },
        ],
      },
      desbloquear: {
        kind: 'desbloquear',
        nodeLabel: 'Nodo Desbloquear',
        accentHex: '#00D4FF',
        title: 'Escalera de Rangos y AIK Score',
        skillTrained: 'Mérito verificable y progresión de rango',
        description:
          'Avance de rango (Novato, Custodio, Multiplicador, Líder) mediante lectura de requisitos y mérito validado.',
        duration: 'Continuo',
        difficulty: 'Competitivo',
        aikContribution: 'AIK 0–1000',
        icon: 'military_tech',
        directGameUrl: 'https://conexion-digital-y-marketing.cifraflow.dev',
        directGameTitle: 'Conexión Digital & Marketing',
        readingTitle: 'Texto base: Cómo funciona el ascenso de Custodio a Multiplicador',
        readingBaseText: [
          'En Cifra Flow, subir de rango no depende de la suerte ni de pagar suscripciones: el algoritmo del AIK Score combina aciertos en defensa digital (Nodo Aprender) con decisiones prudentes sin exposición extrema (Nodo Superar).',
          'Quien supera los 600 puntos alcanza el rango Multiplicador, demostrando que sabe proteger sus cuentas contra phishing y mantener colchón de liquidez frente a variaciones de precios.',
        ],
        readingQuestions: [
          {
            id: 'jo-de-1',
            levelLabel: 'Comprensión literal',
            prompt: '¿Qué dos dimensiones combina el AIK Score según el texto?',
            aikReward: 60,
            options: [
              {
                id: 'a',
                label: 'Defensa digital (Aprender) y decisiones prudentes de liquidez (Superar)',
                isCorrect: true,
                feedback: 'Correcto. Ambas dimensiones equilibran seguridad y criterio económico.',
              },
              {
                id: 'b',
                label: 'Cantidad de seguidores y pagos realizados',
                isCorrect: false,
                feedback: 'El texto descarta pagos o suerte; mide defensa digital y prudencia financiera.',
              },
            ],
          },
          {
            id: 'jo-de-2',
            levelLabel: 'Lectura de umbral',
            prompt: '¿Qué rango se desbloquea al superar los 600 puntos?',
            aikReward: 60,
            options: [
              {
                id: 'a',
                label: 'Multiplicador',
                isCorrect: true,
                feedback: 'Exacto. Superar 600 puntos activa el nivel Multiplicador.',
              },
              {
                id: 'b',
                label: 'Novato',
                isCorrect: false,
                feedback: 'Novato es el rango inicial (0–299); Multiplicador inicia en 600.',
              },
            ],
          },
          {
            id: 'jo-de-3',
            levelLabel: 'Criterio',
            prompt: 'Si alguien tiene alto puntaje en finanzas pero cae en phishing OTP, ¿qué ocurre?',
            aikReward: 60,
            options: [
              {
                id: 'a',
                label: 'Su progreso se frena porque ambos nodos son necesarios para ascender',
                isCorrect: true,
                feedback: 'Muy bien. El blindaje integral exige tanto seguridad digital como manejo financiero.',
              },
              {
                id: 'b',
                label: 'Sube automáticamente a Líder igual',
                isCorrect: false,
                feedback: 'El texto recalca que debe demostrar ambos pilares: cuentas protegidas y liquidez.',
              },
            ],
          },
        ],
      },
    },
  },
  adultos: {
    id: 'adultos',
    shortLabel: 'Adultos',
    roleTitle: 'Estratega Blindado',
    ageSpan: '21+ años',
    segmentTag: 'Adultos · Protección, simulación y toma de decisiones',
    headline: 'Blinda tu seguridad, pon a prueba tus decisiones y protege lo que construyes.',
    subheadline:
      'Un entorno de práctica gamificada para anticipar fallos costosos, fortalecer la ciberseguridad personal y financiera y simular escenarios de liquidez, inflación, costos e inversión sin perder dinero real.',
    learnings: [
      'Prevención de fraudes, control de accesos, verificación de operaciones y contingencias',
      'Inflación, liquidez, gestión del riesgo, estructura de costos y disciplina financiera',
      'Entrenamiento táctico con AIK Score y recompensas ligadas al mérito',
    ],
    ctaLabel: 'Activar Nodo Aprender (Adultos)',
    imageSrc: '/src/assets/images/cifra_track_adultos_1796816793862.jpg',
    imageAlt:
      'Dial de bóveda de precisión, prisma de equilibrio y vectores de liquidez en tres nodos para adultos',
    sampleScoreBase: 710,
    ranks: CANONICAL_AIK_RANKS,
    simScenarios: [
      {
        id: 'ad-sim-1',
        label: 'Ajustar Precios a Costo de Reposición + Reserva 6M',
        description: 'Preservas el capital de trabajo frente a inflación del 14% y brecha.',
        deltaPct: 16,
        aikReward: 40,
        isPrudent: true,
      },
      {
        id: 'ad-sim-2',
        label: 'Aplicar Verificación Fuera de Banda (Antifraude BEC)',
        description: 'Bloqueas un cambio falso de cuenta bancaria antes del pago.',
        deltaPct: 11,
        aikReward: 35,
        isPrudent: true,
      },
      {
        id: 'ad-sim-3',
        label: 'Apalancar 100% de Caja Operativa en Activo Ilíquido',
        description: 'Shock cambiario súbito obliga a liquidar inventario (-28% diario).',
        deltaPct: -28,
        aikReward: 0,
        isPrudent: false,
      },
    ],
    nodes: {
      aprender: {
        kind: 'aprender',
        nodeLabel: 'Nodo Aprender',
        accentHex: '#7C3AED',
        title: 'Cápsulas de Blindaje y Criterio',
        skillTrained: 'Antifraude, costos e inflación',
        description:
          'Lectura crítica de casos de fraude BEC, estructura de costos, riesgo operativo y protección patrimonial.',
        duration: '10 min',
        difficulty: 'Estratégico',
        aikContribution: '+200 AIK máx.',
        icon: 'verified_user',
        directGameUrl: 'https://domina-el-dinero.cifraflow.dev',
        directGameTitle: 'Domina el Dinero: Emprendimiento',
        readingTitle: 'Texto base: Fraude BEC y cambio urgente de cuenta bancaria',
        readingBaseText: [
          'El departamento administrativo de una pyme recibió un correo aparentemente enviado por su proveedor principal de empaques. El mensaje adjuntaba una factura correcta en monto y fecha, pero indicaba que por "auditoría fiscal" debían transferir a una cuenta nueva antes de las 4:00 p. m.',
          'Al inspeccionar el encabezado, la directora notó una letra cambiada en el dominio del remitente (.co en lugar de .com). Aplicó el protocolo de verificación fuera de banda: llamó al número histórico del proveedor, quien confirmó que nunca había cambiado su cuenta.',
        ],
        readingQuestions: [
          {
            id: 'ad-ap-1',
            levelLabel: 'Comprensión literal',
            prompt: '¿Qué detalle técnico delató que el correo era fraudulento a pesar de tener el monto correcto?',
            aikReward: 65,
            options: [
              {
                id: 'a',
                label: 'Una letra distinta en el dominio del remitente (.co en lugar de .com)',
                isCorrect: true,
                feedback: 'Exacto. El spoofing de dominio aprovecha errores mínimos que pasan inadvertidos con prisa.',
              },
              {
                id: 'b',
                label: 'Que la factura tenía un monto completamente distinto',
                isCorrect: false,
                feedback: 'El texto aclara que la factura coincidía en monto y fecha, lo que la hacía más creíble.',
              },
            ],
          },
          {
            id: 'ad-ap-2',
            levelLabel: 'Protocolo empresarial',
            prompt: '¿En qué consiste la "verificación fuera de banda" descrita en el caso?',
            aikReward: 65,
            options: [
              {
                id: 'a',
                label: 'Confirmar por un canal independiente previo (teléfono histórico), no respondiendo el mismo correo',
                isCorrect: true,
                feedback: 'Correcto. Responder al mismo hilo contactaría al atacante.',
              },
              {
                id: 'b',
                label: 'Enviar una pequeña transferencia de prueba primero',
                isCorrect: false,
                feedback: 'Transferir sin confirmar por otro canal igual expone fondos y valida al estafador.',
              },
            ],
          },
          {
            id: 'ad-ap-3',
            levelLabel: 'Criterio preventivo',
            prompt: '¿Por qué los atacantes fijan una hora límite cercana ("antes de las 4:00 p. m.")?',
            aikReward: 70,
            options: [
              {
                id: 'a',
                label: 'Para inducir urgencia y saltarse los controles de verificación',
                isCorrect: true,
                feedback: 'Muy bien. La presión de tiempo es el disparador psicológico del fraude BEC.',
              },
              {
                id: 'b',
                label: 'Porque los bancos cierran los correos después de las cuatro',
                isCorrect: false,
                feedback: 'Es una táctica de ingeniería social para forzar pagos sin revisión.',
              },
            ],
          },
        ],
      },
      superar: {
        kind: 'superar',
        nodeLabel: 'Nodo Superar',
        accentHex: '#F472B6',
        title: 'Laboratorio de Estrés, Tasas y Liquidez',
        skillTrained: 'Resiliencia bimonetaria sin capital real',
        description:
          'Comprensión de escenarios de estrés cambiario (tasa de referencia estilo BCV), inflación y costos con lectura de impacto.',
        duration: '15 min',
        difficulty: 'Avanzado',
        aikContribution: '+240 AIK máx.',
        icon: 'analytics',
        directGameUrl: 'https://cifra-flow-derriba-la-inflacion.cifraflow.dev',
        directGameTitle: 'Cifra Flow: Derriba la Inflación',
        readingTitle: 'Texto base: Brecha cambiaria, reposición y colchón de liquidez',
        readingBaseText: [
          'Un comercio que vende insumos importados registró ventas récord en moneda local durante el trimestre, pero al intentar reponer inventario descubrió que su efectivo ya no cubría las mismas unidades debido a una inflación del 14% y una brecha cambiaria frente a la tasa oficial de referencia.',
          'Al reestructurar su modelo, fijó precios considerando el costo real de reposición, redujo gastos fijos marginales y estableció una reserva líquida equivalente a seis meses de operación antes de comprometer excedentes en activos de largo plazo.',
        ],
        readingQuestions: [
          {
            id: 'ad-su-1',
            levelLabel: 'Diagnóstico del caso',
            prompt: 'Según el texto, ¿por qué el comercio no pudo reponer el mismo inventario pese a tener ventas récord?',
            aikReward: 80,
            options: [
              {
                id: 'a',
                label: 'Porque vendió sin cubrir el costo real de reposición frente a inflación (14%) y brecha',
                isCorrect: true,
                feedback: 'Correcto. Confundir volumen de ventas con capacidad de reposición descapitaliza la caja.',
              },
              {
                id: 'b',
                label: 'Porque no tuvo clientes durante el trimestre',
                isCorrect: false,
                feedback: 'El texto señala explícitamente que tuvo "ventas récord", pero perdió margen de reposición.',
              },
            ],
          },
          {
            id: 'ad-su-2',
            levelLabel: 'Medida de blindaje',
            prompt: '¿Qué colchón operativo definió la empresa antes de invertir excedentes a largo plazo?',
            aikReward: 80,
            options: [
              {
                id: 'a',
                label: 'Una reserva líquida equivalente a seis meses de operación',
                isCorrect: true,
                feedback: 'Exacto. Ese respaldo evita liquidar inventario o activos a pérdida en semanas tensas.',
              },
              {
                id: 'b',
                label: 'Endeudar el 100% del flujo diario',
                isCorrect: false,
                feedback: 'El texto indica reserva líquida de seis meses y reducción de gastos fijos marginales.',
              },
            ],
          },
          {
            id: 'ad-su-3',
            levelLabel: 'Aplicación estratégica',
            prompt: 'En entornos bimonetarios, ¿qué referencia debe guiar la reposición de precios?',
            aikReward: 80,
            options: [
              {
                id: 'a',
                label: 'El costo real de reposición y el seguimiento de la tasa oficial de referencia',
                isCorrect: true,
                feedback: 'Muy bien. Preservar la capacidad de reposición mantiene sano el capital de trabajo.',
              },
              {
                id: 'b',
                label: 'Mantener precios históricos congelados ignorando los insumos',
                isCorrect: false,
                feedback: 'Ignorar el alza de insumos destruye el inventario operativo.',
              },
            ],
          },
        ],
      },
      desbloquear: {
        kind: 'desbloquear',
        nodeLabel: 'Nodo Desbloquear',
        accentHex: '#00D4FF',
        title: 'Bóveda de Mérito y Canjes',
        skillTrained: 'Validación segura y beneficios aliados',
        description:
          'Comprensión de reglas de validación por AIK Score y acceso seguro a beneficios mediante mérito demostrado.',
        duration: 'Continuo',
        difficulty: 'Verificado',
        aikContribution: 'AIK 0–1000',
        icon: 'lock_open',
        directGameUrl: 'https://economia-digital-y-redes-sociales.cifraflow.dev',
        directGameTitle: 'Economía Digital & Redes Sociales',
        readingTitle: 'Texto base: Gobernanza de mérito y privacidad en la Bóveda',
        readingBaseText: [
          'La Bóveda de Mérito de Cifra Flow permite que instituciones educativas y patrocinadores otorguen becas, herramientas o reconocimientos cuando un participante supera los 750 puntos del AIK Score (rango Estratega Blindado).',
          'Todo canje se valida mediante un comprobante de mérito verificable sin exponer datos personales sensibles ni historiales bancarios reales, garantizando cumplimiento estricto de privacidad.',
        ],
        readingQuestions: [
          {
            id: 'ad-de-1',
            levelLabel: 'Comprensión literal',
            prompt: '¿Qué puntaje mínimo y rango habilitan los beneficios completos de la Bóveda?',
            aikReward: 60,
            options: [
              {
                id: 'a',
                label: '750 puntos del AIK Score (Estratega Blindado)',
                isCorrect: true,
                feedback: 'Correcto. Es el umbral definido en el primer párrafo para Estratega Blindado.',
              },
              {
                id: 'b',
                label: '150 puntos sin completar simulaciones',
                isCorrect: false,
                feedback: 'El texto señala 750 puntos demostrados en la escala AIK Score.',
              },
            ],
          },
          {
            id: 'ad-de-2',
            levelLabel: 'Privacidad y seguridad',
            prompt: '¿Cómo protege la Bóveda la información del participante durante un canje?',
            aikReward: 60,
            options: [
              {
                id: 'a',
                label: 'Emite validación de mérito sin exponer datos personales ni bancarios reales',
                isCorrect: true,
                feedback: 'Exacto. La privacidad por diseño protege al estudiante o profesional.',
              },
              {
                id: 'b',
                label: 'Publica los estados de cuenta bancarios del usuario',
                isCorrect: false,
                feedback: 'La plataforma no maneja dinero ni expone datos bancarios privados.',
              },
            ],
          },
          {
            id: 'ad-de-3',
            levelLabel: 'Propósito del ecosistema',
            prompt: '¿Qué criterio determina el acceso a becas o herramientas de aliados?',
            aikReward: 60,
            options: [
              {
                id: 'a',
                label: 'El mérito comprobado y la consistencia en aprendizaje y simulación',
                isCorrect: true,
                feedback: 'Muy bien. El mérito verificable conecta educación con oportunidades reales.',
              },
              {
                id: 'b',
                label: 'Un sorteo aleatorio sin evaluación previa',
                isCorrect: false,
                feedback: 'El texto destaca explícitamente que se vincula al mérito comprobado.',
              },
            ],
          },
        ],
      },
    },
  },
};

export interface ContentGridCell {
  pillarLabel: string;
  accentHex: string;
  title: string;
  description: string;
  topics: string[];
  targetNode: NodeKind;
}

export interface AgeContentGridRow {
  ageId: AgeTrackId;
  shortLabel: string;
  roleTitle: string;
  ageSpan: string;
  cells: [ContentGridCell, ContentGridCell, ContentGridCell];
}

export const JOVENES_ADULTOS_GRID_ROWS: AgeContentGridRow[] = [
  {
    ageId: 'jovenes',
    shortLabel: 'Jóvenes',
    roleTitle: 'Líder en Formación',
    ageSpan: '13 – 20 años',
    cells: [
      {
        pillarLabel: 'Educación Financiera',
        accentHex: '#A78BFA',
        title: 'Presupuesto Inteligente y Primer Capital',
        description: 'Control de ingresos variables, ahorro temprano y decisiones sin deuda.',
        topics: [
          'Regla 50/30/20 aplicada a mesadas e ingresos variables',
          'Interés compuesto temprano frente a compras impulsivas',
          'Comisiones ocultas en suscripciones, apps y tarjetas',
          'Reserva líquida personal para meses de bajos ingresos',
        ],
        targetNode: 'superar',
      },
      {
        pillarLabel: 'Economía Digital',
        accentHex: '#F472B6',
        title: 'Creadores, Pasarelas QR y Rentabilidad',
        description: 'De proyectos digitales y contenido a márgenes reales comprobables.',
        topics: [
          'Monetización ética de audiencias, diseño y microservicios',
          'Validación real de cobros QR y enlaces de pago seguros',
          'Cálculo de costo por hora y margen neto en freelance',
          'Distinguir activos productivos de promesas o tokens virales',
        ],
        targetNode: 'desbloquear',
      },
      {
        pillarLabel: 'Ciberseguridad Integral',
        accentHex: '#00D4FF',
        title: 'Escudo Antifraude, OTP y Cuentas Pro',
        description: 'Defensa técnica frente a robos de cuentas en redes, gaming y banca.',
        topics: [
          'Trampa del falso soporte técnico y robo de códigos OTP',
          'Segundo factor (2FA) con app autenticadora y gestores',
          'Detección de enlaces clonados en Discord, redes y correo',
          'Huella digital, privacidad y bloqueo de ingeniería social',
        ],
        targetNode: 'aprender',
      },
    ],
  },
  {
    ageId: 'adultos',
    shortLabel: 'Adultos',
    roleTitle: 'Estratega Blindado',
    ageSpan: '21+ años',
    cells: [
      {
        pillarLabel: 'Educación Financiera',
        accentHex: '#A78BFA',
        title: 'Liquidez, Reposición e Inflación Bimonetaria',
        description: 'Protección real del poder de compra, caja operativa y patrimonio.',
        topics: [
          'Fijación de precios a costo de reposición ante inflación',
          'Flujo de caja bimonetario y lectura de tasa de referencia',
          'Colchón operativo de 6 meses antes de inmovilizar capital',
          'Evaluación de riesgo real frente a falsas rentabilidades fijas',
        ],
        targetNode: 'superar',
      },
      {
        pillarLabel: 'Economía Digital',
        accentHex: '#F472B6',
        title: 'E-Commerce, SaaS y Mérito Verificable',
        description: 'Optimización de canales digitales, software productivo y Bóveda AIK.',
        topics: [
          'Conciliación exacta en marketplaces B2B y pasarelas',
          'Retorno neto (ROI) de herramientas en la nube e IA',
          'Trazabilidad de márgenes y cobros digitales multicanal',
          'Validación de talento y beneficios en Bóveda de Mérito AIK',
        ],
        targetNode: 'desbloquear',
      },
      {
        pillarLabel: 'Ciberseguridad Integral',
        accentHex: '#00D4FF',
        title: 'Defensa BEC y Blindaje Patrimonial',
        description: 'Controles operativos contra fraudes financieros y suplantación.',
        topics: [
          'Verificación fuera de banda ante cambios falsos de cuenta',
          'Detección de spoofing en dominios (.co vs .com) y facturas',
          'Segregación de cuentas operativas y mínimo privilegio',
          'Resguardo de credenciales bancarias y privacidad LOPNNA',
        ],
        targetNode: 'aprender',
      },
    ],
  },
];

export const MAIN_AGE_TRACK_ORDER: AgeTrackId[] = ['jovenes', 'adultos'];
export const AGE_TRACK_ORDER: AgeTrackId[] = ['jovenes', 'adultos', 'ninos'];
