export interface AikBreakdown {
  learnPoints: number;
  overcomePoints: number;
  streakPoints: number;
  bonusPoints: number;
  totalScore: number;
}

export interface RankInfo {
  name: string;
  minScore: number;
  maxScore: number;
  unlockNote: string;
}

export interface SimPortfolioState {
  fichas: number;
  dayStartFichas: number;
  dailyLossPct: number;
  preventivePause: boolean;
  round: number;
  lastEvent: string;
}

export const INITIAL_FICHAS = 1000;
export const PREVENTIVE_PAUSE_THRESHOLD_PCT = 20;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Computes AIK Score (0-1000) with 40% Aprender (400), 40% Superar (400),
 * and 20% Racha (200), plus earned bonus points from live practices.
 */
export function calculateAikBreakdown(
  learnPct: number,
  overcomePct: number,
  streakPct: number,
  bonusScore: number,
): AikBreakdown {
  const safeLearn = clamp(learnPct, 0, 100);
  const safeOvercome = clamp(overcomePct, 0, 100);
  const safeStreak = clamp(streakPct, 0, 100);
  const safeBonus = Math.max(0, bonusScore);

  const learnPoints = Math.round((safeLearn / 100) * 400);
  const overcomePoints = Math.round((safeOvercome / 100) * 400);
  const baseStreakPoints = Math.round((safeStreak / 100) * 200);
  const baseTotal = learnPoints + overcomePoints + baseStreakPoints;
  const totalScore = clamp(baseTotal + safeBonus, 0, 1000);
  const appliedBonus = Math.max(0, totalScore - baseTotal);

  return {
    learnPoints,
    overcomePoints,
    streakPoints: baseStreakPoints,
    bonusPoints: appliedBonus,
    totalScore,
  };
}

export function resolveRankForScore<T extends RankInfo>(score: number, ranks: readonly T[]): T {
  let current = ranks[0];
  for (const rank of ranks) {
    if (score >= rank.minScore) {
      current = rank;
    }
  }
  return current;
}

export function createInitialSimState(): SimPortfolioState {
  return {
    fichas: INITIAL_FICHAS,
    dayStartFichas: INITIAL_FICHAS,
    dailyLossPct: 0,
    preventivePause: false,
    round: 1,
    lastEvent: 'Capital inicial listo: 1,000 fichas Cifra ($0 riesgo real).',
  };
}

/**
 * Applies a tactical simulation move (% change on current fichas).
 * Triggers preventive pause whenever daily drawdown exceeds 20%.
 */
export function applySimulatorDecision(
  state: SimPortfolioState,
  deltaPct: number,
  eventLabel: string,
): SimPortfolioState {
  if (state.preventivePause) {
    return state;
  }

  const nextFichas = Math.max(0, Math.round(state.fichas * (1 + deltaPct / 100)));
  const drawdownFromStart = ((state.dayStartFichas - nextFichas) / state.dayStartFichas) * 100;
  const dailyLossPct = Math.max(0, Math.round(drawdownFromStart * 10) / 10);
  const preventivePause = dailyLossPct > PREVENTIVE_PAUSE_THRESHOLD_PCT;

  return {
    fichas: nextFichas,
    dayStartFichas: state.dayStartFichas,
    dailyLossPct,
    preventivePause,
    round: state.round + 1,
    lastEvent: preventivePause
      ? `${eventLabel} · Pausa preventiva activada: pérdida diaria del ${dailyLossPct}% (>20%).`
      : eventLabel,
  };
}

/**
 * Generates a deterministic QR-like 21x21 boolean matrix with standard finder patterns
 * for merit-verified vault vouchers.
 */
export function generateQrMatrix(seed: string, size = 21): boolean[][] {
  const matrix: boolean[][] = Array.from({length: size}, () => Array<boolean>(size).fill(false));

  const placeFinder = (top: number, left: number): void => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        matrix[top + r][left + c] = isBorder || isCenter;
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) {
        continue;
      }
      if (r === 6 || c === 6) {
        matrix[r][c] = (r + c) % 2 === 0;
        continue;
      }
      hash ^= (r * 31 + c * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      matrix[r][c] = (Math.abs(hash) % 10) < 5;
    }
  }

  return matrix;
}

export interface LearningPathState {
  completedUnitIds: string[];
  shields: number;
  maxShields: number;
  streakDays: number;
  xp: number;
}

export function createInitialLearningPathState(): LearningPathState {
  return {
    completedUnitIds: ['unit-01'],
    shields: 5,
    maxShields: 5,
    streakDays: 3,
    xp: 20,
  };
}

export function advanceLearningPath(
  state: LearningPathState,
  unitId: string,
  isCorrect: boolean,
  xpReward: number,
  isUnitCompletedNow: boolean,
): LearningPathState {
  if (!isCorrect) {
    return {
      ...state,
      shields: Math.max(0, state.shields - 1),
    };
  }

  const alreadyCompleted = state.completedUnitIds.includes(unitId);
  const completedUnitIds =
    isUnitCompletedNow && !alreadyCompleted
      ? [...state.completedUnitIds, unitId]
      : state.completedUnitIds;
  const streakIncrement = isUnitCompletedNow && !alreadyCompleted && state.streakDays === 3 ? 1 : 0;

  return {
    completedUnitIds,
    shields: Math.min(state.maxShields, state.shields + (isUnitCompletedNow ? 1 : 0)),
    maxShields: state.maxShields,
    streakDays: state.streakDays + streakIncrement,
    xp: state.xp + (isUnitCompletedNow && !alreadyCompleted ? xpReward : 5),
  };
}

export interface CurriculumProgressSummary {
  completedCount: number;
  totalCount: number;
  completionPct: number;
  certificateStatus: string;
}

export function computeCurriculumProgress(
  completedCount: number,
  totalCount: number,
): CurriculumProgressSummary {
  const safeTotal = Math.max(1, totalCount);
  const safeCompleted = clamp(completedCount, 0, safeTotal);
  const completionPct = Math.round((safeCompleted / safeTotal) * 100);
  const certificateStatus =
    completionPct >= 100
      ? 'Programa Acreditado'
      : completionPct >= 50
        ? 'En Ruta de Certificación'
        : 'Formación Activa';

  return {
    completedCount: safeCompleted,
    totalCount: safeTotal,
    completionPct,
    certificateStatus,
  };
}

export type BoardActor = 'player' | 'rival';
export type BoardTileKind =
  | 'start'
  | 'finish'
  | 'asset'
  | 'event'
  | 'shield'
  | 'inflation'
  | 'vault';

export interface BoardTileSpec {
  index: number;
  code: string;
  name: string;
  sector: string;
  kind: BoardTileKind;
  price: number;
  baseRent: number;
  accentHex: string;
  icon: string;
}

export interface BoardOwnership {
  owner: BoardActor;
  level: 1 | 2 | 3;
}

export interface BoardGameState {
  playerCash: number;
  rivalCash: number;
  playerPos: number;
  rivalPos: number;
  finishIndex: number;
  winner: BoardActor | null;
  round: number;
  turn: BoardActor;
  dice: [number, number];
  ownership: Record<number, BoardOwnership>;
  status: 'PLAYING' | 'VICTORY' | 'GAME_OVER';
  lastHeadline: string;
  lastDetail: string;
  awaitingPurchaseTileIndex: number | null;
  pendingQuestionTileIndex: number | null;
}

export const BOARD_START_BONUS = 250;
export const BOARD_FINISH_BONUS = 400;
export const BOARD_SIZE = 20;
export const BOARD_FINISH_INDEX = 19;

export function createInitialBoardGameState(): BoardGameState {
  return {
    playerCash: 1500,
    rivalCash: 1500,
    playerPos: 0,
    rivalPos: 0,
    finishIndex: BOARD_FINISH_INDEX,
    winner: null,
    round: 1,
    turn: 'player',
    dice: [2, 3],
    ownership: {},
    status: 'PLAYING',
    lastHeadline: 'Salida lista en Inicio (00)',
    lastDetail:
      'Lanza los dados para avanzar casilla a casilla desde Inicio (00) hasta la Meta en Llegada (19).',
    awaitingPurchaseTileIndex: null,
    pendingQuestionTileIndex: null,
  };
}

export function advanceBoardPosition(
  currentPos: number,
  steps: number,
  boardSize = BOARD_SIZE,
): {nextPos: number; passedStart: boolean} {
  const raw = currentPos + steps;
  return {
    nextPos: ((raw % boardSize) + boardSize) % boardSize,
    passedStart: raw >= boardSize,
  };
}

export function advanceToBoardFinish(
  currentPos: number,
  steps: number,
  finishIndex = BOARD_FINISH_INDEX,
): {nextPos: number; reachedFinish: boolean} {
  const raw = currentPos + steps;
  if (raw >= finishIndex) {
    return {
      nextPos: finishIndex,
      reachedFinish: true,
    };
  }
  return {
    nextPos: Math.max(0, raw),
    reachedFinish: false,
  };
}

export function calculateTileRent(tile: BoardTileSpec, level: 1 | 2 | 3): number {
  if (tile.kind !== 'asset') {
    return 0;
  }
  const multiplier = level === 1 ? 1 : level === 2 ? 2 : 3.2;
  return Math.round(tile.baseRent * multiplier);
}

export function calculateUpgradeCost(tile: BoardTileSpec): number {
  return Math.round(tile.price * 0.65);
}

export function acquireOrUpgradeBoardAsset(
  state: BoardGameState,
  tile: BoardTileSpec,
  actor: BoardActor,
): {nextState: BoardGameState; aikEarned: number; succeeded: boolean} {
  if (state.status !== 'PLAYING' || tile.kind !== 'asset') {
    return {nextState: state, aikEarned: 0, succeeded: false};
  }

  const existing = state.ownership[tile.index];
  const actorCash = actor === 'player' ? state.playerCash : state.rivalCash;

  if (!existing) {
    if (actorCash < tile.price) {
      return {nextState: state, aikEarned: 0, succeeded: false};
    }
    const nextOwnership = {...state.ownership, [tile.index]: {owner: actor, level: 1 as const}};
    const nextCash = actorCash - tile.price;
    const ownerLabel = actor === 'player' ? 'Adquiriste' : 'CifraBot adquirió';
    const nextState: BoardGameState = {
      ...state,
      playerCash: actor === 'player' ? nextCash : state.playerCash,
      rivalCash: actor === 'rival' ? nextCash : state.rivalCash,
      ownership: nextOwnership,
      awaitingPurchaseTileIndex: null,
      lastHeadline: `${ownerLabel} ${tile.name}`,
      lastDetail: `Inversión de ${tile.price} Cifras · Genera ${tile.baseRent} Cifras de renta base.`,
    };
    return {nextState, aikEarned: actor === 'player' ? 15 : 0, succeeded: true};
  }

  if (existing.owner === actor && existing.level < 3) {
    const upgradeCost = calculateUpgradeCost(tile);
    if (actorCash < upgradeCost) {
      return {nextState: state, aikEarned: 0, succeeded: false};
    }
    const nextLevel = (existing.level + 1) as 2 | 3;
    const nextOwnership = {
      ...state.ownership,
      [tile.index]: {owner: actor, level: nextLevel},
    };
    const nextCash = actorCash - upgradeCost;
    const nextRent = calculateTileRent(tile, nextLevel);
    const actorName = actor === 'player' ? 'Mejoraste' : 'CifraBot mejoró';
    const nextState: BoardGameState = {
      ...state,
      playerCash: actor === 'player' ? nextCash : state.playerCash,
      rivalCash: actor === 'rival' ? nextCash : state.rivalCash,
      ownership: nextOwnership,
      awaitingPurchaseTileIndex: null,
      lastHeadline: `${actorName} ${tile.name} (Nivel ${nextLevel})`,
      lastDetail: `Mejora por ${upgradeCost} Cifras · Nueva renta activa: ${nextRent} Cifras.`,
    };
    return {nextState, aikEarned: actor === 'player' ? 20 : 0, succeeded: true};
  }

  return {nextState: state, aikEarned: 0, succeeded: false};
}

export function applyBoardTileAnswer(
  state: BoardGameState,
  isCorrect: boolean,
  cashDelta: number,
  headline: string,
  detail: string,
): BoardGameState {
  if (state.status !== 'PLAYING') {
    return state;
  }

  const adjustedCash = isCorrect
    ? state.playerCash + Math.max(0, cashDelta)
    : state.playerCash > 50
      ? Math.max(50, state.playerCash + cashDelta)
      : state.playerCash;

  return {
    ...state,
    playerCash: adjustedCash,
    pendingQuestionTileIndex: null,
    lastHeadline: headline,
    lastDetail: detail,
  };
}

export function resolveBoardOutcome(state: BoardGameState): BoardGameState {
  if (state.winner === 'player' || state.playerPos >= state.finishIndex) {
    return {
      ...state,
      playerPos: state.finishIndex,
      winner: 'player',
      status: 'VICTORY',
      awaitingPurchaseTileIndex: null,
      pendingQuestionTileIndex: null,
      lastHeadline: '¡Llegaste a la Meta · Bóveda Digital!',
      lastDetail: `Completaste el tablero de Inicio a Llegada en ${state.round} rondas con ${state.playerCash} Cifras.`,
    };
  }
  if (state.winner === 'rival' || state.rivalPos >= state.finishIndex) {
    return {
      ...state,
      rivalPos: state.finishIndex,
      winner: 'rival',
      status: 'GAME_OVER',
      awaitingPurchaseTileIndex: null,
      pendingQuestionTileIndex: null,
      lastHeadline: 'CifraBot cruzó primero la Llegada',
      lastDetail:
        'El rival alcanzó la Meta (casilla 19) antes que tú. Inicia una nueva partida para superarlo.',
    };
  }
  if (state.playerCash <= 0) {
    return {
      ...state,
      playerCash: 0,
      status: 'GAME_OVER',
      awaitingPurchaseTileIndex: null,
      pendingQuestionTileIndex: null,
      lastHeadline: 'Liquidez agotada antes de la Meta',
      lastDetail: 'Sin reserva líquida para cubrir rentas o choques. Reinicia y ajusta tu margen.',
    };
  }
  if (state.rivalCash <= 0) {
    return {
      ...state,
      rivalCash: 0,
      winner: 'player',
      status: 'VICTORY',
      awaitingPurchaseTileIndex: null,
      pendingQuestionTileIndex: null,
      lastHeadline: 'Dominio de Economía Digital alcanzado',
      lastDetail: 'Superaste la liquidez de CifraBot con activos digitales rentables y protección antifraude.',
    };
  }
  return state;
}

export type SponsorshipTierId = 'bronce' | 'plata' | 'oro';

export function buildSponsorshipVoucherCode(
  tierId: SponsorshipTierId,
  institutionName: string,
  nonce: number,
): string {
  const cleaned = institutionName
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 14);
  const targetSlug = cleaned || 'PLANTEL-ALIADO';
  return `CF-BECA-${tierId.toUpperCase()}-${targetSlug}-${nonce}`;
}

export const VIRTUAL_GAME_WIDTH = 1280;
export const VIRTUAL_GAME_HEIGHT = 800;

export interface ScaledIframeMetrics {
  virtualWidth: number;
  virtualHeight: number;
  scale: number;
  scaledWidth: number;
  scaledHeight: number;
}

export function computeScaledIframeViewport(
  containerWidth: number,
  containerHeight: number,
  mode: 'fit-width' | 'contain' = 'fit-width',
  virtualWidth = VIRTUAL_GAME_WIDTH,
  virtualHeight = VIRTUAL_GAME_HEIGHT,
): ScaledIframeMetrics {
  const safeWidth = Math.max(0, containerWidth);
  const safeHeight = Math.max(0, containerHeight);
  const widthScale = safeWidth > 0 ? safeWidth / virtualWidth : 1;
  const heightScale = safeHeight > 0 ? safeHeight / virtualHeight : widthScale;
  const scale = mode === 'contain' ? Math.min(widthScale, heightScale) : widthScale;
  const boundedScale = Math.max(0.1, scale);

  return {
    virtualWidth,
    virtualHeight,
    scale: boundedScale,
    scaledWidth: Math.round(virtualWidth * boundedScale),
    scaledHeight: Math.round(virtualHeight * boundedScale),
  };
}

function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function matchesMicroLessonSearch(
  query: string,
  fields: readonly string[],
): boolean {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) {
    return true;
  }
  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  const haystack = normalizeSearchText(fields.join(' '));
  return tokens.every((token) => haystack.includes(token));
}



