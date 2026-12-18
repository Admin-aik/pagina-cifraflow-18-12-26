import test from 'node:test';
import assert from 'node:assert/strict';
import {
  acquireOrUpgradeBoardAsset,
  advanceLearningPath,
  advanceToBoardFinish,
  applyBoardTileAnswer,
  applySimulatorDecision,
  BoardTileSpec,
  buildSponsorshipVoucherCode,
  calculateTileRent,
  calculateAikBreakdown,
  computeCurriculumProgress,
  computeScaledIframeViewport,
  createInitialBoardGameState,
  createInitialLearningPathState,
  createInitialSimState,
  generateQrMatrix,
  matchesMicroLessonSearch,
  resolveBoardOutcome,
  resolveRankForScore,
} from './cifra-logic';

test('calculateAikBreakdown enforces 40% Aprender, 40% Superar, 20% Racha and clamps to 1000', () => {
  const full = calculateAikBreakdown(100, 100, 100, 0);
  assert.equal(full.learnPoints, 400);
  assert.equal(full.overcomePoints, 400);
  assert.equal(full.streakPoints, 200);
  assert.equal(full.totalScore, 1000);

  const partial = calculateAikBreakdown(50, 25, 50, 45);
  assert.equal(partial.learnPoints, 200);
  assert.equal(partial.overcomePoints, 100);
  assert.equal(partial.streakPoints, 100);
  assert.equal(partial.bonusPoints, 45);
  assert.equal(partial.totalScore, 445);

  const capped = calculateAikBreakdown(100, 100, 100, 250);
  assert.equal(capped.totalScore, 1000);
});

test('resolveRankForScore selects Novato, Custodio, Multiplicador, and Líder accurately', () => {
  const ranks = [
    {name: 'Novato', minScore: 0, maxScore: 299, unlockNote: 'Base'},
    {name: 'Custodio', minScore: 300, maxScore: 599, unlockNote: 'Medio'},
    {name: 'Multiplicador', minScore: 600, maxScore: 849, unlockNote: 'Avanzado'},
    {name: 'Líder', minScore: 850, maxScore: 1000, unlockNote: 'Élite'},
  ];

  assert.equal(resolveRankForScore(120, ranks).name, 'Novato');
  assert.equal(resolveRankForScore(300, ranks).name, 'Custodio');
  assert.equal(resolveRankForScore(640, ranks).name, 'Multiplicador');
  assert.equal(resolveRankForScore(850, ranks).name, 'Líder');
});

test('applySimulatorDecision starts at 1,000 fichas and triggers preventive pause if daily loss > 20%', () => {
  const initial = createInitialSimState();
  assert.equal(initial.fichas, 1000);
  assert.equal(initial.preventivePause, false);

  const mildLoss = applySimulatorDecision(initial, -15, 'Caída moderada');
  assert.equal(mildLoss.fichas, 850);
  assert.equal(mildLoss.dailyLossPct, 15);
  assert.equal(mildLoss.preventivePause, false);

  const severeLoss = applySimulatorDecision(mildLoss, -10, 'Exposición sin cobertura');
  assert.equal(severeLoss.fichas, 765);
  assert.equal(severeLoss.dailyLossPct, 23.5);
  assert.equal(severeLoss.preventivePause, true);

  // When paused, further moves are blocked until reset
  const blocked = applySimulatorDecision(severeLoss, 50, 'Intento bloqueado');
  assert.equal(blocked.fichas, 765);
  assert.equal(blocked.preventivePause, true);
});

test('generateQrMatrix is deterministic and preserves finder corners', () => {
  const qrA = generateQrMatrix('CIFRA-AIK-720');
  const qrB = generateQrMatrix('CIFRA-AIK-720');
  const qrC = generateQrMatrix('CIFRA-AIK-900');

  assert.equal(qrA.length, 21);
  assert.deepEqual(qrA, qrB);
  assert.notDeepEqual(qrA, qrC);
  assert.equal(qrA[0][0], true);
  assert.equal(qrA[3][3], true);
  assert.equal(qrA[0][20], true);
  assert.equal(qrA[20][0], true);
});

test('advanceLearningPath updates shields, XP, streak, and completed units deterministically', () => {
  const initial = createInitialLearningPathState();
  assert.equal(initial.shields, 5);
  assert.equal(initial.completedUnitIds.length, 1);

  const wrong = advanceLearningPath(initial, 'unit-02', false, 20, false);
  assert.equal(wrong.shields, 4);
  assert.equal(wrong.xp, initial.xp);

  const passed = advanceLearningPath(wrong, 'unit-02', true, 20, true);
  assert.equal(passed.shields, 5);
  assert.equal(passed.completedUnitIds.includes('unit-02'), true);
  assert.equal(passed.streakDays, 4);
  assert.equal(passed.xp, 40);
});

test('computeCurriculumProgress calculates completion percentage and certification state', () => {
  const start = computeCurriculumProgress(0, 7);
  assert.equal(start.completionPct, 0);
  assert.equal(start.certificateStatus, 'Formación Activa');

  const mid = computeCurriculumProgress(4, 7);
  assert.equal(mid.completionPct, 57);
  assert.equal(mid.certificateStatus, 'En Ruta de Certificación');

  const done = computeCurriculumProgress(7, 7);
  assert.equal(done.completionPct, 100);
  assert.equal(done.certificateStatus, 'Programa Acreditado');
});

test('board game movement advances cleanly from Inicio (00) to Llegada Meta (19)', () => {
  const step = advanceToBoardFinish(2, 5, 19);
  assert.equal(step.nextPos, 7);
  assert.equal(step.reachedFinish, false);

  const finish = advanceToBoardFinish(15, 7, 19);
  assert.equal(finish.nextPos, 19);
  assert.equal(finish.reachedFinish, true);
});

test('board game asset purchase, upgrades, and Meta arrival resolve outcomes', () => {
  const tile: BoardTileSpec = {
    index: 1,
    code: 'N-01',
    name: 'Pasarela QR',
    sector: 'Pagos',
    kind: 'asset',
    price: 200,
    baseRent: 50,
    accentHex: '#00D4FF',
    icon: 'qr_code',
  };

  let state = createInitialBoardGameState();
  assert.equal(state.playerPos, 0);
  assert.equal(state.finishIndex, 19);

  const bought = acquireOrUpgradeBoardAsset(state, tile, 'player');
  assert.equal(bought.succeeded, true);
  assert.equal(bought.aikEarned, 15);
  assert.equal(bought.nextState.playerCash, 1300);
  assert.equal(bought.nextState.ownership[1]?.level, 1);
  assert.equal(calculateTileRent(tile, 1), 50);

  state = bought.nextState;
  const upgraded = acquireOrUpgradeBoardAsset(state, tile, 'player');
  assert.equal(upgraded.succeeded, true);
  assert.equal(upgraded.aikEarned, 20);
  assert.equal(upgraded.nextState.ownership[1]?.level, 2);
  assert.equal(calculateTileRent(tile, 2), 100);

  const playerReachedMeta = resolveBoardOutcome({...upgraded.nextState, playerPos: 19});
  assert.equal(playerReachedMeta.status, 'VICTORY');
  assert.equal(playerReachedMeta.winner, 'player');

  const rivalReachedMeta = resolveBoardOutcome({...upgraded.nextState, rivalPos: 19});
  assert.equal(rivalReachedMeta.status, 'GAME_OVER');
  assert.equal(rivalReachedMeta.winner, 'rival');

  const bankrupt = resolveBoardOutcome({...upgraded.nextState, playerCash: -10});
  assert.equal(bankrupt.status, 'GAME_OVER');
});

test('applyBoardTileAnswer awards Cifras on correct answer, clears pending question, and prevents negative lock', () => {
  const base = createInitialBoardGameState();
  const withPending = {...base, playerPos: 4, pendingQuestionTileIndex: 4};

  const correct = applyBoardTileAnswer(
    withPending,
    true,
    60,
    'Respuesta correcta · Zona Antifraude',
    'Bloqueaste el intento de OTP.',
  );
  assert.equal(correct.playerCash, 1560);
  assert.equal(correct.pendingQuestionTileIndex, null);

  const wrong = applyBoardTileAnswer(
    {...withPending, playerCash: 65},
    false,
    -25,
    'Revisa el concepto · Zona Antifraude',
    'Un código OTP nunca se reenvía.',
  );
  assert.equal(wrong.playerCash, 50);
  assert.equal(wrong.pendingQuestionTileIndex, null);
});

test('buildSponsorshipVoucherCode formats Bronce, Plata, and Oro codes with institution slug', () => {
  assert.equal(
    buildSponsorshipVoucherCode('oro', 'U.E. Colegio San José', 101),
    'CF-BECA-ORO-U-E-COLEGIO-SA-101',
  );
  assert.equal(
    buildSponsorshipVoucherCode('bronce', '   ', 202),
    'CF-BECA-BRONCE-PLANTEL-ALIADO-202',
  );
  assert.equal(
    buildSponsorshipVoucherCode('plata', 'Liceo Bolivariano', 303),
    'CF-BECA-PLATA-LICEO-BOLIVARI-303',
  );
});

test('computeScaledIframeViewport scales virtual desktop game cleanly without clipping', () => {
  const desktop = computeScaledIframeViewport(960, 600, 'fit-width', 1280, 800);
  assert.equal(desktop.scale, 0.75);
  assert.equal(desktop.scaledWidth, 960);
  assert.equal(desktop.scaledHeight, 600);

  const mobile = computeScaledIframeViewport(320, 200, 'fit-width', 1280, 800);
  assert.equal(mobile.scale, 0.25);
  assert.equal(mobile.scaledWidth, 320);
  assert.equal(mobile.scaledHeight, 200);

  const modalShort = computeScaledIframeViewport(1400, 640, 'contain', 1280, 800);
  assert.equal(modalShort.scale, 0.8);
  assert.equal(modalShort.scaledWidth, 1024);
  assert.equal(modalShort.scaledHeight, 640);
});

test('matchesMicroLessonSearch matches multi-word queries accent-insensitively', () => {
  const fields = [
    'Módulo 04',
    'Pagos digitales, billeteras y conciliación bimonetaria',
    'Comercio y Pagos',
    'Tesorería bimonetaria',
  ];
  assert.equal(matchesMicroLessonSearch('', fields), true);
  assert.equal(matchesMicroLessonSearch('conciliacion pagos', fields), true);
  assert.equal(matchesMicroLessonSearch('billetera modulo 04', fields), true);
  assert.equal(matchesMicroLessonSearch('cripto phishing', fields), false);
});



