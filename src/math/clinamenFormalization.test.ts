import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAUSAL_CHAIN_4,
  CONCEPT_DISTINCTIONS_6,
  F01_F12_COVERAGE_MATRIX,
  FORMALIZATION_6_FILES_SHA256,
  FORMALIZATION_HEADER,
  FORMALIZATION_PARTIAL_REPOS_4,
  FORMALIZATION_SECTIONS_1_12,
  INFORMATIONAL_CHAIN_6,
} from '../data/clinamenFormalizationData.ts';
import { FORMALIZATION_412_URLS } from '../data/clinamenFormalizationUrls.ts';
import {
  evaluateAbstentionCounts,
  evaluateAipwEstimator,
  evaluateClassificationMatrixPartial,
  evaluateCountermodels,
  evaluateEmpiricalCurveAllThresholds,
  evaluateEValue,
  evaluateGeneralizedQuadraticRisk,
  evaluateIpwEstimator,
  evaluateMahalanobis,
  evaluateMulticlassConfusion,
  evaluatePainResidualExample,
  evaluatePicsSeries,
  evaluateSensitivitySurface,
  evaluateStandardizationATE,
  evaluateStratifiedConfusionCq,
  evaluateTrainTestResidualsMad,
  evaluateUnilateralCusum,
  parseAndAuditCsvTable,
  runPairedBootstrapRiskDiff,
  simulateTwoEquationSystem,
  evaluateValidationMetrics,
  checkSplitLeakage,
  QUADRATIC_REFERENCE_TAUS,
} from './clinamenFormalizationMath.ts';
import { evaluateAnalyticClinamen } from './clinamenEngine.ts';

test('F01: Cadeias causal (4) e informacional (6) + 6 distinções e integridade documental §§1–12', () => {
  assert.equal(CAUSAL_CHAIN_4.length, 4);
  assert.equal(INFORMATIONAL_CHAIN_6.length, 6);
  assert.equal(CONCEPT_DISTINCTIONS_6.length, 6);
  assert.equal(FORMALIZATION_SECTIONS_1_12.length, 12);
  assert.equal(F01_F12_COVERAGE_MATRIX.length, 12);
  assert.equal(FORMALIZATION_HEADER.operationalState, 'PROCESSAMENTO_INCOMPLETO');
  assert.equal(FORMALIZATION_HEADER.coverageState, 'COBERTURA_PARCIAL');
  assert.equal(FORMALIZATION_HEADER.releaseAllowed, false);
  assert.equal(FORMALIZATION_HEADER.submissionReady, false);
});

test('F02: CSV N=0 retorna UNDEFINED_N_ZERO; chave inválida bloqueia duplicidade; unidades incompatíveis bloqueiam soma', () => {
  const empty = parseAndAuditCsvTable('', { entityKeyCol: 'id', valueCol: 'val' });
  assert.equal(empty.ok, false);
  if (!empty.ok) assert.equal(empty.code, 'UNDEFINED_N_ZERO');

  const headerOnly = parseAndAuditCsvTable('id,val\n', { entityKeyCol: 'id', valueCol: 'val' });
  assert.equal(headerOnly.ok, false);
  if (!headerOnly.ok) assert.equal(headerOnly.code, 'UNDEFINED_N_ZERO');

  const badKey = parseAndAuditCsvTable(
    'id,val,unidade,periodo\nU1,10,proc,2024\nchave_invalida,20,proc,2024\nU2,NULL,proc,2024',
    { entityKeyCol: 'id', valueCol: 'val', unitCol: 'unidade', periodCol: 'periodo' }
  );
  assert.equal(badKey.ok, true);
  if (badKey.ok) {
    assert.equal(badKey.value.nTotal, 3);
    assert.equal(badKey.value.duplicationRate, null);
    assert.ok(badKey.value.duplicationReason.includes('Bloqueado (chave inválida)'));
    assert.equal(badKey.value.missingCountValue, 1);
  }

  const validDup = parseAndAuditCsvTable(
    'id,val,unidade,periodo\nU1,10,proc,2024\nU1,10,proc,2024\nU2,ausente,proc,2024\nU3,20,proc,2024',
    { entityKeyCol: 'id', valueCol: 'val', unitCol: 'unidade', periodCol: 'periodo' }
  );
  assert.equal(validDup.ok, true);
  if (validDup.ok) {
    assert.equal(validDup.value.duplicationRate, (4 - 3) / 4);
    assert.equal(validDup.value.missingRateValue, 0.25);
    assert.equal(validDup.value.conflicts.length, 1);
    assert.equal(validDup.value.unitsComparable, true);
    assert.equal(validDup.value.aggregateSumIfComparable, 40);
  }

  const incompat = parseAndAuditCsvTable(
    'id,val,unidade\nU1,10,procedimentos\nU2,5,individuos',
    { entityKeyCol: 'id', valueCol: 'val', unitCol: 'unidade' }
  );
  assert.equal(incompat.ok, true);
  if (incompat.ok) {
    assert.equal(incompat.value.unitsComparable, false);
    assert.equal(incompat.value.aggregateSumIfComparable, null);
  }
});

test('F03: Equações F_{t+1} e X_t comprovam invariância de F_t sob intervenção em M_t; MAD=0 bloqueia S mantendo δ e mediana', () => {
  const sys = simulateTwoEquationSystem({
    f0: 10,
    exposureA: [0, 1, 1],
    covariateZ: [1, 1, 1],
    latentU: [0, 0, 0],
    processNoiseEta: [0, 0, 0],
    obsNoiseEps: [0, 0, 0],
    alphaF: 0.8,
    betaA: 2.0,
    gammaZ: 0.5,
    deltaU: 0.1,
    gainM: 1.0,
    offsetM: 0,
    gainMIntervened: 2.0,
    offsetMIntervened: 5.0,
  });
  assert.equal(sys.ok, true);
  if (sys.ok) {
    assert.equal(sys.value.phenomenonInvariantUnderMIntervention, true);
    assert.notEqual(sys.value.points[0].xBaseline, sys.value.points[0].xIntervenedM);
    assert.equal(sys.value.points[0].fPhenomenon, 10);
  }

  const madZero = evaluateTrainTestResidualsMad({
    trainPairs: [
      { label: 'T1', observed: 100, expected: 100 },
      { label: 'T2', observed: 100, expected: 100 },
      { label: 'T3', observed: 100, expected: 100 },
    ],
    evalPairs: [
      { label: 'E1', observed: 105, expected: 100 },
      { label: 'E2', observed: 97, expected: 100 },
    ],
    unit: 'procedimentos',
    referenceDesc: 'Referência congelada no treino',
  });
  assert.equal(madZero.ok, true);
  if (madZero.ok) {
    assert.equal(madZero.value.trainMad, 0);
    assert.equal(madZero.value.trainMedian, 0);
    assert.equal(madZero.value.madZeroBlocked, true);
    assert.equal(madZero.value.scaleSigma, null);
    assert.equal(madZero.value.evalItems[0].delta, 5);
    assert.equal(madZero.value.evalItems[0].robustScoreS, null);
    assert.equal(madZero.value.evalItems[1].delta, -3);
  }

  // Referência ausente bloqueada no clinamen analítico
  const noRef = evaluateAnalyticClinamen({
    observed: 10,
    expected: 8,
    referenceLabel: '',
    unit: 'unid',
    period: '2024',
    estimationMethod: 'diff',
  });
  assert.equal(noRef.ok, false);
});

test('F04: Padronização, IPW/AIPW bloqueiam e=0 e e=1, contramodelos ATE 1 vs 0 e E-value RR=2 -> 3.41421356...', () => {
  const std = evaluateStandardizationATE([
    { stratum: 'Z=0', meanY1: 12, meanY0: 8, pZ: 0.6, n1: 20, n0: 30 },
    { stratum: 'Z=1', meanY1: 18, meanY0: 11, pZ: 0.4, n1: 25, n0: 15 },
  ]);
  assert.equal(std.ok, true);
  if (std.ok) assert.ok(Math.abs(std.value.ate - (4 * 0.6 + 7 * 0.4)) < 1e-12);

  const ipwE0 = evaluateIpwEstimator([{ id: '1', a: 0, y: 5, e: 0 }], 'Logística');
  assert.equal(ipwE0.ok, false);
  if (!ipwE0.ok) assert.equal(ipwE0.code, 'POSITIVITY_EXTREME_E');

  const ipwE1 = evaluateIpwEstimator([{ id: '1', a: 1, y: 5, e: 1 }], 'Logística');
  assert.equal(ipwE1.ok, false);

  const aipwE1 = evaluateAipwEstimator([{ id: '1', a: 1, y: 5, e: 1, m0: 2, m1: 4 }], 'Logística');
  assert.equal(aipwE1.ok, false);
  if (!aipwE1.ok) assert.equal(aipwE1.code, 'POSITIVITY_EXTREME_E');

  const aipwOk = evaluateAipwEstimator(
    [
      { id: '1', a: 1, y: 12, e: 0.5, m0: 8, m1: 12 },
      { id: '2', a: 0, y: 8, e: 0.5, m0: 8, m1: 12 },
    ],
    'Modelo validado'
  );
  assert.equal(aipwOk.ok, true);
  if (aipwOk.ok) assert.ok(Math.abs(aipwOk.value.estimate - 4) < 1e-12);

  const cm = evaluateCountermodels(0.5);
  assert.equal(cm.ok, true);
  if (cm.ok) {
    assert.equal(cm.value.modelA.ate, 1);
    assert.equal(cm.value.modelB.ate, 0);
  }

  const ev = evaluateEValue(2);
  assert.equal(ev.ok, true);
  if (ev.ok) {
    assert.ok(Math.abs(ev.value.eValue - (2 + Math.sqrt(2))) < 1e-12);
    assert.equal(ev.value.eValue.toFixed(8), '3.41421356');
  }
});

test('F05: Mahalanobis singular vs ridge, CUSUM G=h sem sinal vs G>h com sinal, VP=10 FN=5 VN=FP=0 e multiclasse diag C=0', () => {
  const mahSing = evaluateMahalanobis([1, 2], [0, 0], [[1, 1], [1, 1]], 0);
  assert.equal(mahSing.ok, false);
  if (!mahSing.ok) assert.equal(mahSing.code, 'SINGULAR_COVARIANCE');

  const mahRidge = evaluateMahalanobis([1, 1], [0, 0], [[1, 1], [1, 1]], 0.5);
  assert.equal(mahRidge.ok, true);

  // CUSUM: k=1, h=2. r=[3, 0, 2.01] -> G=[2 (G=h: NÃO sinaliza!), 1, 2.01 (G>h: sinaliza!)]
  const cus = evaluateUnilateralCusum([3.0, 0, 2.01], 1.0, 2.0, false);
  assert.equal(cus.ok, true);
  if (cus.ok) {
    assert.equal(cus.value.steps[0].g, 2.0);
    assert.equal(cus.value.steps[0].signal, false);
    assert.equal(cus.value.steps[2].signal, true);
    assert.deepEqual(cus.value.signalIndices, [3]);
  }

  // Matriz parcial: VP=10, FN=5, VN=0, FP=0
  const part = evaluateClassificationMatrixPartial(10, 0, 0, 5);
  assert.equal(part.ok, true);
  if (part.ok) {
    assert.ok(Math.abs(part.value.totalError - 1 / 3) < 1e-12);
    assert.ok(Math.abs((part.value.fnr ?? 0) - 1 / 3) < 1e-12);
    assert.ok(Math.abs((part.value.recall ?? 0) - 2 / 3) < 1e-12);
    assert.equal(part.value.fpr, null);
    assert.equal(part.value.specificity, null);
    assert.equal(part.value.balancedError, null);
  }

  // Curva empírica com empates agrupados
  const empAll = evaluateEmpiricalCurveAllThresholds(
    [
      { score: 0.7, label: 1 },
      { score: 0.7, label: 0 },
      { score: 0.2, label: 0 },
    ],
    'Y real',
    'Teste'
  );
  assert.equal(empAll.ok, true);
  if (empAll.ok) {
    assert.equal(empAll.value.distinctScoresCount, 2);
    assert.equal(empAll.value.points.length, 3); // 0.2, 0.7, 0.700001
  }

  // Multiclasse diagonal perfeita => C = 0
  const mc = evaluateMulticlassConfusion(
    [
      [10, 0, 0],
      [0, 8, 0],
      [0, 0, 6],
    ],
    ['A', 'B', 'C'],
    'macro'
  );
  assert.equal(mc.ok, true);
  if (mc.ok) {
    assert.equal(mc.value.overallConfusionC, 0);
  }
});

test('F06 & F07: Tabela quadrática 7 pontos, custos zero R=0 (ótimo não único), λ=1 -> 9/22, cobertura Q=0 e Cq(τ)', () => {
  const q = evaluateGeneralizedQuadraticRisk(0.42, 0.58, 1, 1);
  assert.equal(q.ok, true);
  if (q.ok) {
    assert.equal(q.value.referenceTable.length, QUADRATIC_REFERENCE_TAUS.length);
    assert.equal(q.value.referenceTable.length, 7);
    assert.ok(Math.abs(q.value.syntheticC - 0.2436) < 1e-12);
    assert.equal(q.value.optimumNotUnique, false);
  }

  const zeroCost = evaluateGeneralizedQuadraticRisk(0.5, 0.58, 0, 0);
  assert.equal(zeroCost.ok, true);
  if (zeroCost.ok) {
    assert.equal(zeroCost.value.weightedRiskR, 0);
    assert.equal(zeroCost.value.minRiskRStar, 0);
    assert.equal(zeroCost.value.optimumNotUnique, true);
    assert.equal(zeroCost.value.optimalTauMinRisk, null);
    assert.equal(zeroCost.value.bayesPosteriorThreshold, null);
  }

  const surf = evaluateSensitivitySurface(9 / 22, 1);
  assert.equal(surf.ok, true);
  if (surf.ok) {
    assert.ok(Math.abs(surf.value.minimaxTau - 9 / 22) < 1e-12);
  }

  const absZero = evaluateAbstentionCounts(0, 0, 15);
  assert.equal(absZero.ok, true);
  if (absZero.ok) {
    assert.equal(absZero.value.coverageQ, 0);
    assert.equal(absZero.value.selectiveError, null);
  }

  const cq = evaluateStratifiedConfusionCq([
    { name: 'Z0', qWeight: 0.5, c0: 0.3, c1: 0.2, hasSupport: true },
    { name: 'Z1', qWeight: 0.5, c0: 0.4, c1: 0.2, hasSupport: true },
  ]);
  assert.equal(cq.ok, true);
  if (cq.ok) {
    assert.ok(Math.abs(cq.value.cq0 - 0.35) < 1e-12);
    assert.ok(Math.abs(cq.value.cq1 - 0.2) < 1e-12);
    assert.ok(Math.abs(cq.value.deltaC - 0.15) < 1e-12);
  }
});

test('F08: Checagem de vazamento, Brier perfeito=0, bootstrap reproduzível e rejeição de não finitos', () => {
  const leak = checkSplitLeakage({
    splitUnit: 'pessoa',
    trainIds: ['P1', 'P2'],
    valIds: ['P2'],
    testIds: ['P3'],
    trainEndDate: '2023-12-31',
    valStartDate: '2024-01-01',
    valEndDate: '2024-06-30',
    testStartDate: '2024-07-01',
  });
  assert.equal(leak.leakageDetected, true);
  assert.deepEqual(leak.overlapTrainVal, ['P2']);

  const perf = evaluateValidationMetrics([
    { id: '1', p: 1, y: 1 },
    { id: '2', p: 1, y: 1 },
    { id: '3', p: 0, y: 0 },
    { id: '4', p: 0, y: 0 },
  ]);
  assert.equal(perf.ok, true);
  if (perf.ok) {
    assert.equal(perf.value.brierScore, 0);
    assert.equal(perf.value.auroc, 1);
    assert.equal(perf.value.auprc, 1);
  }

  const pairs = [
    { unitId: 'U1', baselineError: 0.3, candidateError: 0.2, classifiedInBoth: true },
    { unitId: 'U2', baselineError: 0.4, candidateError: 0.25, classifiedInBoth: true },
    { unitId: 'U3', baselineError: 0.2, candidateError: 0.21, classifiedInBoth: false },
  ];
  const b1 = runPairedBootstrapRiskDiff({ pairs, nBoot: 200, seed: 123, resamplingUnit: 'unidade' });
  const b2 = runPairedBootstrapRiskDiff({ pairs, nBoot: 200, seed: 123, resamplingUnit: 'unidade' });
  assert.equal(b1.ok, true);
  assert.equal(b2.ok, true);
  if (b1.ok && b2.ok) {
    assert.equal(b1.value.ciLower, b2.value.ciLower);
    assert.equal(b1.value.ciUpper, b2.value.ciUpper);
    assert.ok(b1.value.subsetComparabilityWarning !== null);
  }

  const nonFinite = evaluateMahalanobis([Number.NaN, 1], [0, 0], [[1, 0], [0, 1]]);
  assert.equal(nonFinite.ok, false);
  if (!nonFinite.ok) assert.equal(nonFinite.code, 'NON_FINITE');
});

test('F09 & §§10–12: PICS 70.26622063011823%, dor 8->3 (resíduo 3), 4 repos ABERTA_PARCIAL, 6 hashes e 412 URLs', () => {
  const pics = evaluatePicsSeries([
    { year: 2022, procedures: 4203243 },
    { year: 2023, procedures: 5795791 },
    { year: 2024, procedures: 7156703 },
  ]);
  assert.equal(pics.ok, true);
  if (pics.ok) {
    assert.equal(pics.value.cumulativeGrowthPct, 100 * (7156703 / 4203243 - 1));
    assert.equal(pics.value.cumulativeGrowthPct.toFixed(14), '70.26622063011823');
  }

  const pain = evaluatePainResidualExample(8, 3, 2);
  assert.equal(pain.ok, true);
  if (pain.ok) {
    assert.equal(pain.value.melhoraObservada, 5);
    assert.equal(pain.value.residuo, 3);
  }

  assert.equal(FORMALIZATION_PARTIAL_REPOS_4.length, 4);
  assert.ok(FORMALIZATION_PARTIAL_REPOS_4.every((r) => r.status === 'ABERTA_PARCIAL'));
  assert.equal(FORMALIZATION_6_FILES_SHA256.length, 6);
  assert.equal(FORMALIZATION_412_URLS.length, 412);
  assert.equal(FORMALIZATION_412_URLS.filter((u) => u.status === 'ABERTA_PARCIAL').length, 4);
  assert.equal(FORMALIZATION_412_URLS.filter((u) => u.status === 'NÃO_ACESSADA').length, 408);
});
