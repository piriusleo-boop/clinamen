import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_THERAPEUTIC_DIMENSIONS_8,
  evaluateDobsDecomposition,
  evaluateEValueWithMetricGuard,
  evaluateLossComparisonM0ML,
  evaluateOmittedVariableBias,
  evaluatePainResidualExample,
  evaluateTherapeuticMeasurement,
} from './therapeuticMeasurementMath.ts';
import {
  evaluateAttBounds,
  evaluateCountermodels,
  evaluateIcerNmb,
  evaluatePicsSeries,
  evaluateQuadraticConfusion,
  evaluateRobustMad,
  evaluateSensitivitySurface,
  evaluateSimpson,
} from './lvcretivsMath.ts';
import {
  evaluateMahalanobis,
  evaluateStratifiedConfusionCq,
} from './clinamenFormalizationMath.ts';

const BASE_THERAPEUTIC_INPUT = {
  s0: 4.2,
  s1: 1.8,
  s0Scale: 'escore robusto MAD',
  s1Scale: 'escore robusto MAD',
  s0SampleRef: 'coorte-sintetica-A',
  s1SampleRef: 'coorte-sintetica-A',
  c0: 0.244,
  c1: 0.13,
  cComparableReference: true,
  cThresholdLabel: 'τ = 0,40',
  b0: 3.0,
  b1: 0.9,
  hasIdentifiedReference: true,
  biasesComparable: true,
  biasEstimationBasis: 'SIMULATION_EXPECTED_BIAS' as const,
  dimensions: DEFAULT_THERAPEUTIC_DIMENSIONS_8,
  normalizationJustified: false,
};

test('§6.1 Simpson: +38 p.p. bruto vs -10 p.p. padronizado (discrepância 48 p.p.) e bloqueio de denominador zero', () => {
  const res = evaluateSimpson({
    s1TreatedSuccess: 72,
    s1TreatedTotal: 90,
    s1ControlSuccess: 9,
    s1ControlTotal: 10,
    s2TreatedSuccess: 2,
    s2TreatedTotal: 10,
    s2ControlSuccess: 27,
    s2ControlTotal: 90,
    weight1: 0.5,
    weight2: 0.5,
  });
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.ok(Math.abs(res.value.crudeDiff - 0.38) < 1e-12);
  assert.ok(Math.abs(res.value.standardizedDiff - -0.1) < 1e-12);
  assert.ok(Math.abs(res.value.crudeDiff - res.value.standardizedDiff - 0.48) < 1e-12);
  assert.equal(res.value.reversalDetected, true);

  const zeroDen = evaluateSimpson({
    s1TreatedSuccess: 0,
    s1TreatedTotal: 0,
    s1ControlSuccess: 5,
    s1ControlTotal: 10,
    s2TreatedSuccess: 2,
    s2TreatedTotal: 10,
    s2ControlSuccess: 27,
    s2ControlTotal: 90,
    weight1: 0.5,
    weight2: 0.5,
  });
  assert.equal(zeroDen.ok, false);
});

test('§5 Contramodelos A e B: mesma distribuição observável P(0,0)=P(1,1)=0,5 com ATE 1 vs 0', () => {
  const res = evaluateCountermodels(0.5);
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.ok(Math.abs(res.value.modelA.ate - 1) < 1e-12);
  assert.ok(Math.abs(res.value.modelB.ate - 0) < 1e-12);
  assert.ok(Math.abs(res.value.joint.p00 - 0.5) < 1e-12);
  assert.ok(Math.abs(res.value.joint.p11 - 0.5) < 1e-12);
});

test('§6 Viés por Variável Omitida (OVB): β=2, γ=4, Cov/Var=0,75 → viés=3, β̃=5, MSE=Var+Bias² e bloqueio Var(A)≤0', () => {
  const res = evaluateOmittedVariableBias({
    betaTrue: 2,
    gammaZ: 4,
    covAZ: 0.75,
    varA: 1,
    estimatorVariance: 0.25,
  });
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.ok(Math.abs(res.value.omittedBias - 3) < 1e-12);
  assert.ok(Math.abs(res.value.betaApparent - 5) < 1e-12);
  assert.ok(Math.abs((res.value.mse ?? 0) - 9.25) < 1e-12);

  const zeroVar = evaluateOmittedVariableBias({
    betaTrue: 2,
    gammaZ: 4,
    covAZ: 0.75,
    varA: 0,
  });
  assert.equal(zeroVar.ok, false);
  if (!zeroVar.ok) {
    assert.equal(zeroVar.code, 'ZERO_OR_NEG_VAR_A');
  }

  const negEstVar = evaluateOmittedVariableBias({
    betaTrue: 2,
    gammaZ: 4,
    covAZ: 0.75,
    varA: 1,
    estimatorVariance: -0.1,
  });
  assert.equal(negEstVar.ok, false);
});

test('§6 Decomposição D_obs = ATT + B com B conhecido e B desconhecido (não identificado)', () => {
  const known = evaluateDobsDecomposition(0.2, 0.05);
  assert.equal(known.ok, true);
  if (known.ok) {
    assert.equal(known.value.identified, true);
    assert.ok(Math.abs((known.value.att ?? 0) - 0.15) < 1e-12);
  }

  const unknown = evaluateDobsDecomposition(0.2, null);
  assert.equal(unknown.ok, true);
  if (unknown.ok) {
    assert.equal(unknown.value.identified, false);
    assert.equal(unknown.value.att, null);
  }
});

test('§8.1–§8.2 Curva quadrática (mínimo τ=0,42; C=0,2436; C(0,40)=0,2440) e superfície λ=1 (ótimo 9/22)', () => {
  const q = evaluateQuadraticConfusion(0.42, 0.58, 1, 1);
  assert.equal(q.ok, true);
  if (q.ok) {
    assert.ok(Math.abs(q.value.optimalTauMinConfusion - 0.42) < 1e-12);
    assert.ok(Math.abs(q.value.minConfusion - 0.2436) < 1e-12);
    assert.ok(Math.abs(q.value.point.totalConfusion - 0.2436) < 1e-12);
  }

  const q040 = evaluateQuadraticConfusion(0.4, 0.58, 1, 1);
  assert.equal(q040.ok, true);
  if (q040.ok) {
    assert.ok(Math.abs(q040.value.point.totalConfusion - 0.244) < 1e-12);
  }

  const surf = evaluateSensitivitySurface(9 / 22, 1);
  assert.equal(surf.ok, true);
  if (surf.ok) {
    assert.ok(Math.abs(surf.value.minimaxTau - 9 / 22) < 1e-12);
    assert.ok(Math.abs(surf.value.minimaxWorstCase - 3 / 11) < 1e-12);
  }
});

test('§9 Mensuração da Terapêutica: ΔC 24,40% → 13% (11,40 p.p. e 46,7213114754%), bloqueio C0=0 e ΔS escalas incompatíveis', () => {
  const res = evaluateTherapeuticMeasurement(BASE_THERAPEUTIC_INPUT);
  assert.equal(res.deltaSBlock.allowed, true);
  assert.ok(Math.abs((res.deltaSBlock.deltaS ?? 0) - 2.4) < 1e-12);
  assert.equal(res.deltaSBlock.trajectory, 'DESAPARECIMENTO');

  assert.equal(res.deltaCBlock.allowed, true);
  assert.ok(Math.abs((res.deltaCBlock.absoluteReductionPp ?? 0) - 11.4) < 1e-9);
  assert.ok(Math.abs((res.deltaCBlock.relativeReductionPct ?? 0) - (0.114 / 0.244) * 100) < 1e-9);

  // Bloqueio C0 = 0 para redução relativa
  const zeroC0 = evaluateTherapeuticMeasurement({ ...BASE_THERAPEUTIC_INPUT, c0: 0, c1: 0.05 });
  assert.equal(zeroC0.deltaCBlock.allowed, true);
  assert.equal(zeroC0.deltaCBlock.relativeReductionPct, null);
  assert.ok(zeroC0.deltaCBlock.relativeReductionBlockedReason?.includes('C0 = 0'));

  // Bloqueio de escalas incompatíveis para ΔS
  const badScale = evaluateTherapeuticMeasurement({
    ...BASE_THERAPEUTIC_INPUT,
    s0Scale: 'escore MAD',
    s1Scale: 'distância Mahalanobis',
  });
  assert.equal(badScale.deltaSBlock.allowed, false);
  assert.equal(badScale.deltaSBlock.code, 'INCOMPATIBLE_SCALES_S');

  // Bloqueio de amostra incompatível para ΔS
  const badSample = evaluateTherapeuticMeasurement({
    ...BASE_THERAPEUTIC_INPUT,
    s1SampleRef: 'outra-amostra-B',
  });
  assert.equal(badSample.deltaSBlock.allowed, false);
  assert.equal(badSample.deltaSBlock.code, 'INCOMPATIBLE_REFERENCES_S');
});

test('§9 Índice candidato T_B: casos T_B=1, T_B=0, T_B<0, bloqueio B0=0, bloqueio sem referência e advertência θ̂−θ*', () => {
  const eliminated = evaluateTherapeuticMeasurement({ ...BASE_THERAPEUTIC_INPUT, b0: 3, b1: 0 });
  assert.equal(eliminated.biasIndexBlock.allowed, true);
  assert.equal(eliminated.biasIndexBlock.tB, 1);
  assert.equal(eliminated.biasIndexBlock.candidateStatus, 'INDICE_CANDIDATO_NAO_VALIDADO');

  const unchanged = evaluateTherapeuticMeasurement({ ...BASE_THERAPEUTIC_INPUT, b0: 3, b1: -3 });
  assert.equal(unchanged.biasIndexBlock.allowed, true);
  assert.equal(unchanged.biasIndexBlock.tB, 0);

  const worsened = evaluateTherapeuticMeasurement({ ...BASE_THERAPEUTIC_INPUT, b0: 2, b1: 3 });
  assert.equal(worsened.biasIndexBlock.allowed, true);
  assert.equal(worsened.biasIndexBlock.tB, -0.5);
  assert.ok(worsened.biasIndexBlock.interpretation?.includes('PIORA'));

  const zeroB0 = evaluateTherapeuticMeasurement({ ...BASE_THERAPEUTIC_INPUT, b0: 0, b1: 0.5 });
  assert.equal(zeroB0.biasIndexBlock.allowed, false);
  assert.equal(zeroB0.biasIndexBlock.code, 'ZERO_B0');

  const noRef = evaluateTherapeuticMeasurement({
    ...BASE_THERAPEUTIC_INPUT,
    hasIdentifiedReference: false,
  });
  assert.equal(noRef.biasIndexBlock.allowed, false);
  assert.equal(noRef.biasIndexBlock.code, 'NO_IDENTIFIED_REFERENCE');

  const singleEst = evaluateTherapeuticMeasurement({
    ...BASE_THERAPEUTIC_INPUT,
    biasEstimationBasis: 'SINGLE_ESTIMATE_ERROR',
  });
  assert.equal(singleEst.biasIndexBlock.allowed, true);
  assert.ok(singleEst.biasIndexBlock.singleEstimateWarning?.includes('erro de estimação'));
});

test('§9 Vetor 8D e índice Σ w_j c_j: ausência ≠ 0, bloqueio sem normalização, bloqueio pesos inválidos e cálculo válido', () => {
  // Padrão: 7 ausentes e normalização não justificada → bloqueado
  const defRes = evaluateTherapeuticMeasurement(BASE_THERAPEUTIC_INPUT);
  assert.equal(defRes.dimensionsBlock.dimensionsPreserved.length, 8);
  assert.equal(defRes.dimensionsBlock.missingCount, 7);
  assert.equal(defRes.dimensionsBlock.weightedIndexAllowed, false);
  assert.equal(defRes.dimensionsBlock.weightedIndexCode, 'NORMALIZATION_NOT_JUSTIFIED');

  // Normalização marcada mas ainda com dimensões ausentes com peso > 0 → bloqueado (NULL ≠ 0)
  const missingWeighted = evaluateTherapeuticMeasurement({
    ...BASE_THERAPEUTIC_INPUT,
    normalizationJustified: true,
  });
  assert.equal(missingWeighted.dimensionsBlock.weightedIndexAllowed, false);
  assert.equal(missingWeighted.dimensionsBlock.weightedIndexCode, 'MISSING_DIMENSION_NOT_ZERO');

  // Pesos cuja soma ≠ 1 → bloqueado
  const badSum = evaluateTherapeuticMeasurement({
    ...BASE_THERAPEUTIC_INPUT,
    normalizationJustified: true,
    dimensions: DEFAULT_THERAPEUTIC_DIMENSIONS_8.map((d) => ({ ...d, value: 0.2, weight: 0.2 })),
  });
  assert.equal(badSum.dimensionsBlock.weightedIndexAllowed, false);
  assert.equal(badSum.dimensionsBlock.weightedIndexCode, 'WEIGHT_SUM_NOT_ONE');

  // Peso negativo → bloqueado
  const negWeight = evaluateTherapeuticMeasurement({
    ...BASE_THERAPEUTIC_INPUT,
    normalizationJustified: true,
    dimensions: DEFAULT_THERAPEUTIC_DIMENSIONS_8.map((d, i) => ({
      ...d,
      value: 0.2,
      weight: i === 0 ? -0.1 : 1.1 / 7,
    })),
  });
  assert.equal(negWeight.dimensionsBlock.weightedIndexAllowed, false);
  assert.equal(negWeight.dimensionsBlock.weightedIndexCode, 'INVALID_WEIGHTS');

  // Vetor completo, normalizado e pesos w_j ≥ 0 somando 1 → permitido
  const validDims = DEFAULT_THERAPEUTIC_DIMENSIONS_8.map((d, idx) => ({
    ...d,
    value: idx === 4 ? 0.13 : 0.2,
    weight: 0.125,
    state: 'ESTIMADO' as const,
  }));
  const okRes = evaluateTherapeuticMeasurement({
    ...BASE_THERAPEUTIC_INPUT,
    normalizationJustified: true,
    dimensions: validDims,
  });
  assert.equal(okRes.dimensionsBlock.weightedIndexAllowed, true);
  assert.ok(Math.abs((okRes.dimensionsBlock.weightedIndex ?? 0) - (0.125 * 0.13 + 7 * 0.125 * 0.2)) < 1e-12);
});

test('§7.1 ATT parcial [-0,10; 0,25], E-value RR=2 → 2+√2 ≈ 3,41421356 e bloqueio de AUC/RESÍDUO/SCORE', () => {
  const att = evaluateAttBounds(0.2, -0.05, 0.3);
  assert.equal(att.ok, true);
  if (att.ok) {
    assert.ok(Math.abs(att.value.attLower - -0.1) < 1e-12);
    assert.ok(Math.abs(att.value.attUpper - 0.25) < 1e-12);
    assert.equal(att.value.crossesZero, true);
  }

  const ev = evaluateEValueWithMetricGuard('RR', 2);
  assert.equal(ev.ok, true);
  if (ev.ok) {
    assert.ok(Math.abs(ev.value.eValue - (2 + Math.SQRT2)) < 1e-9);
  }

  for (const forbidden of ['AUC', 'RESIDUO', 'SCORE'] as const) {
    const blocked = evaluateEValueWithMetricGuard(forbidden, 2);
    assert.equal(blocked.ok, false);
    if (!blocked.ok) {
      assert.equal(blocked.code, `FORBIDDEN_METRIC_${forbidden}`);
    }
  }
});

test('§10 ICER (10.000 vs 5.000), NMB distorcido e bloqueio de efeito zero', () => {
  const res = evaluateIcerNmb({
    deltaCost: 1_000_000,
    deltaEffectCausal: 100,
    effectBias: 100,
    costBias: 0,
    lambdaThreshold: 8_000,
  });
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.ok(res.value.icerCausal !== null && Math.abs(res.value.icerCausal - 10_000) < 1e-9);
    assert.ok(res.value.icerObs !== null && Math.abs(res.value.icerObs - 5_000) < 1e-9);
    assert.ok(Math.abs(res.value.nmbCausal - -200_000) < 1e-9);
    assert.ok(Math.abs(res.value.nmbObs - 600_000) < 1e-9);
    assert.ok(Math.abs(res.value.nmbDistortion - 800_000) < 1e-9);
  }

  const zeroEffect = evaluateIcerNmb({
    deltaCost: 1_000_000,
    deltaEffectCausal: 0,
    effectBias: 0,
    costBias: 0,
    lambdaThreshold: 8_000,
  });
  assert.equal(zeroEffect.ok, false);
});

test('§11 PICS 2022–2024 (+37,88855415%, +23,48103995%, +70,26622063%) e dor hipotética 8→3 (+3 / -3)', () => {
  const pics = evaluatePicsSeries([
    { year: 2022, procedures: 4_203_243 },
    { year: 2023, procedures: 5_795_791 },
    { year: 2024, procedures: 7_156_703 },
  ]);
  assert.equal(pics.ok, true);
  if (pics.ok) {
    assert.equal(pics.value.points[1].procedures - pics.value.points[0].procedures, 1_592_548);
    assert.ok(Math.abs(pics.value.stepChangesPct[0].growthPct - 37.88855415) < 1e-6);
    assert.equal(pics.value.points[2].procedures - pics.value.points[1].procedures, 1_360_912);
    assert.ok(Math.abs(pics.value.stepChangesPct[1].growthPct - 23.48103995) < 1e-6);
    assert.equal(pics.value.absoluteChange, 2_953_460);
    assert.ok(Math.abs(pics.value.cumulativeGrowthPct - 70.26622063) < 1e-6);
  }

  const pain = evaluatePainResidualExample(8, 3, 2);
  assert.equal(pain.ok, true);
  if (pain.ok) {
    assert.equal(pain.value.observedImprovement, 5);
    assert.equal(pain.value.residualImprovementScale, 3);
    assert.equal(pain.value.expectedFinalPain, 6);
    assert.equal(pain.value.residualFinalPainScale, -3);
  }
});

test('§4, §8 e §13 Bloqueios de domínio: MAD=0, Mahalanobis singular, falta de suporte C_q(τ) e refutador E[L(M_L)] < E[L(M_0)]', () => {
  const madZero = evaluateRobustMad([5, 5, 5, 5, 5]);
  assert.equal(madZero.ok, false);
  if (!madZero.ok) assert.equal(madZero.code, 'ZERO_MAD');

  const singular = evaluateMahalanobis(
    [2, 4],
    [1, 2],
    [
      [1, 2],
      [2, 4],
    ],
    0
  );
  assert.equal(singular.ok, false);

  const noSupport = evaluateStratifiedConfusionCq([
    { name: 'Estrato A', qWeight: 0.5, c0: 0.2, c1: 0.1, hasSupport: true },
    { name: 'Estrato B', qWeight: 0.5, c0: 0.3, c1: 0.2, hasSupport: false },
  ]);
  assert.equal(noSupport.ok, false);
  if (!noSupport.ok) assert.equal(noSupport.code, 'MISSING_SUPPORT');

  const lossRefuted = evaluateLossComparisonM0ML({
    expectedLossM0: 0.25,
    expectedLossML: 0.24,
    prespecifiedBenefitMargin: 0.02,
    isIndependentRealData: false,
  });
  assert.equal(lossRefuted.ok, true);
  if (lossRefuted.ok) {
    assert.equal(lossRefuted.value.verdict, 'REFUTADO_SEM_BENEFICIO_RELEVANTE');
    assert.equal(lossRefuted.value.empiricalStatus, 'VALIDACAO_EMPIRICA_NAO_EXECUTADA');
  }

  const lossWorsened = evaluateLossComparisonM0ML({
    expectedLossM0: 0.25,
    expectedLossML: 0.29,
    prespecifiedBenefitMargin: 0.01,
    isIndependentRealData: false,
  });
  assert.equal(lossWorsened.ok, true);
  if (lossWorsened.ok) {
    assert.equal(lossWorsened.value.verdict, 'REFUTADO_PIORA');
  }
});
