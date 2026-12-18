import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateQuadraticConfusion,
  evaluateConfusionMatrix,
  evaluateSensitivitySurface,
  evaluateAbstention,
  evaluateSimpson,
  evaluateCountermodels,
  evaluateRobustMad,
  evaluateInfoChannel,
  evaluateAttBounds,
  evaluateEValue,
  evaluateIcerNmb,
  evaluatePicsSeries,
  sanitizeCsvCell,
  buildSafeCsv,
  parsePicsCsv,
} from './lvcretivsMath.ts';

test('Curva quadrática C(τ) = 0,42(1−τ)² + 0,58τ² confere com valores de referência e distingue FP/N de FPR', () => {
  const res = evaluateQuadraticConfusion(0.42, 0.58, 1, 1);
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.ok(Math.abs(res.value.optimalTauMinConfusion - 0.42) < 1e-12);
  assert.ok(Math.abs(res.value.minConfusion - 0.2436) < 1e-12);
  assert.ok(Math.abs(res.value.point.totalConfusion - 0.2436) < 1e-12);
  // FP/N = (1 - pi) * FPR; FN/N = pi * FNR
  assert.ok(Math.abs(res.value.point.conditionalFpr - Math.pow(0.58, 2)) < 1e-12);
  assert.ok(Math.abs(res.value.point.fpRateTotal - 0.42 * res.value.point.conditionalFpr) < 1e-12);
  assert.ok(Math.abs(res.value.point.conditionalFnr - Math.pow(0.42, 2)) < 1e-12);
  assert.ok(Math.abs(res.value.point.fnRateTotal - 0.58 * res.value.point.conditionalFnr) < 1e-12);
  assert.ok(res.value.semanticWarning.includes('NÃO é uma probabilidade posterior calibrada'));
});

test('Curva quadrática sob pesos extremos (1e200) permanece finita e sem NaN/Infinity', () => {
  const res = evaluateQuadraticConfusion(0.42, 0.58, 1e200, 1e200);
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.equal(Number.isFinite(res.value.optimalTauMinRisk), true);
  assert.equal(Number.isFinite(res.value.minRisk), true);
  assert.equal(Number.isFinite(res.value.point.weightedRisk), true);
  assert.equal(Number.isFinite(res.value.bayesPosteriorThreshold), true);
  assert.ok(Math.abs(res.value.optimalTauMinRisk - 0.42) < 1e-12);
  assert.ok(Math.abs(res.value.bayesPosteriorThreshold - 0.5) < 1e-12);
  assert.ok(Math.abs(res.value.minRisk / 1e200 - 0.2436) < 1e-12);
});

test('Curva quadrática suporta pesos isolados zero (wFP=0 ou wFN=0) e bloqueia ambos zero', () => {
  const onlyFn = evaluateQuadraticConfusion(0.3, 0.58, 0, 5);
  assert.equal(onlyFn.ok, true);
  if (onlyFn.ok) {
    assert.equal(onlyFn.value.optimalTauMinRisk, 0);
    assert.equal(onlyFn.value.minRisk, 0);
    assert.equal(onlyFn.value.bayesPosteriorThreshold, 0);
  }

  const onlyFp = evaluateQuadraticConfusion(0.3, 0.58, 5, 0);
  assert.equal(onlyFp.ok, true);
  if (onlyFp.ok) {
    assert.equal(onlyFp.value.optimalTauMinRisk, 1);
    assert.equal(onlyFp.value.minRisk, 0);
    assert.equal(onlyFp.value.bayesPosteriorThreshold, 1);
  }

  const bothZero = evaluateQuadraticConfusion(0.5, 0.58, 0, 0);
  assert.equal(bothZero.ok, false);
});

test('Matriz de confusão distingue FP/N vs FPR, FN/N vs FNR e bloqueia classe vazia', () => {
  const okRes = evaluateConfusionMatrix(48, 28, 14, 10);
  assert.equal(okRes.ok, true);
  if (okRes.ok) {
    assert.equal(okRes.value.n, 100);
    assert.ok(Math.abs(okRes.value.fpOverN - 0.14) < 1e-12);
    assert.ok(Math.abs(okRes.value.fpr - 14 / 42) < 1e-12);
    assert.ok(Math.abs(okRes.value.fnOverN - 0.10) < 1e-12);
    assert.ok(Math.abs(okRes.value.fnr - 10 / 58) < 1e-12);
  }
  const missingNeg = evaluateConfusionMatrix(10, 0, 0, 5);
  assert.equal(missingNeg.ok, false);
});

test('Superfície C(τ, λ) e Minimax em λ=1 (τ* = 9/22)', () => {
  const res = evaluateSensitivitySurface(9 / 22, 1);
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.ok(Math.abs(res.value.minimaxTau - 9 / 22) < 1e-12);
  assert.ok(Math.abs(res.value.surfaceValue - res.value.minimaxWorstCase) < 1e-12);
});

test('Abstenção seletiva calcula Q e R_sel e bloqueia cobertura Q = 0', () => {
  const ok = evaluateAbstention(0.2, 0.1, 0.8);
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.ok(Math.abs(ok.value.coverage - 0.66) < 1e-12);
    assert.ok(Math.abs(ok.value.selectiveRisk - 0.02 / 0.66) < 1e-12);
    assert.equal(ok.value.improvesOverBase, true);
  }
  const zeroQ = evaluateAbstention(0.2, 0, 0);
  assert.equal(zeroQ.ok, false);
  if (!zeroQ.ok) assert.equal(zeroQ.code, 'ZERO_COVERAGE');
});

test('Paradoxo de Simpson reproduz +38 p.p. bruto vs −10 p.p. padronizado e lida com pesos 1e200', () => {
  const res = evaluateSimpson({
    s1TreatedSuccess: 72,
    s1TreatedTotal: 90,
    s1ControlSuccess: 9,
    s1ControlTotal: 10,
    s2TreatedSuccess: 2,
    s2TreatedTotal: 10,
    s2ControlSuccess: 27,
    s2ControlTotal: 90,
    weight1: 1e200,
    weight2: 1e200,
  });
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.ok(Math.abs(res.value.crudeDiff - 0.38) < 1e-12);
  assert.ok(Math.abs(res.value.standardizedDiff - -0.1) < 1e-12);
  assert.equal(res.value.reversalDetected, true);
});

test('Contramodelos causais: mesma distribuição conjunta com ATE=1 vs ATE=0', () => {
  const res = evaluateCountermodels(0.5);
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.equal(res.value.joint.p00, 0.5);
  assert.equal(res.value.joint.p11, 0.5);
  assert.equal(res.value.modelA.ate, 1);
  assert.equal(res.value.modelB.ate, 0);
});

test('Escore robusto MAD sinaliza desvio e bloqueia MAD = 0', () => {
  const ok = evaluateRobustMad([0, 1, 0.5, -0.2, 0.2, 8.4, 0.1]);
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.ok(ok.value.items[5].robustZ > 10);
  }
  const zeroMad = evaluateRobustMad([0, 0, 0, 0, 0]);
  assert.equal(zeroMad.ok, false);
  if (!zeroMad.ok) assert.equal(zeroMad.code, 'ZERO_MAD');
});

test('Canal de informação da Torre (R01) produz I(X;Y) ≈ 0,108032 bit', () => {
  const res = evaluateInfoChannel(0.5, 0.2, 1.0);
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.ok(Math.abs(res.value.mutualInformation - 0.1080316075) < 1e-6);
});

test('ATT Bounds e E-value (inclusive estabilidade em RR grande 1e200)', () => {
  const bounds = evaluateAttBounds(0.2, -0.05, 0.3);
  assert.equal(bounds.ok, true);
  if (bounds.ok) {
    assert.ok(Math.abs(bounds.value.attLower - -0.1) < 1e-12);
    assert.ok(Math.abs(bounds.value.attUpper - 0.25) < 1e-12);
    assert.equal(bounds.value.crossesZero, true);
  }
  const e2 = evaluateEValue(2);
  assert.equal(e2.ok, true);
  if (e2.ok) assert.ok(Math.abs(e2.value.eValue - (2 + Math.sqrt(2))) < 1e-12);

  const eBig = evaluateEValue(1e200);
  assert.equal(eBig.ok, true);
  if (eBig.ok) assert.equal(Number.isFinite(eBig.value.eValue), true);

  const eInvalid = evaluateEValue(0.8);
  assert.equal(eInvalid.ok, false);
});

test('ICER e NMB reproduzem exemplo §10 e bloqueiam ΔE = 0', () => {
  const res = evaluateIcerNmb({
    deltaCost: 1_000_000,
    deltaEffectCausal: 100,
    effectBias: 100,
    costBias: 0,
    lambdaThreshold: 15_000,
  });
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.value.icerCausal, 10_000);
    assert.equal(res.value.icerObs, 5_000);
    assert.equal(res.value.nmbDistortion, 1_500_000);
  }
  const zeroEff = evaluateIcerNmb({
    deltaCost: 1_000_000,
    deltaEffectCausal: 0,
    effectBias: 100,
    costBias: 0,
    lambdaThreshold: 15_000,
  });
  assert.equal(zeroEff.ok, false);
});

test('Série PICS 2022–2024 calcula +70,27% exato e CSV valida e neutraliza fórmulas', () => {
  const pics = evaluatePicsSeries([
    { year: 2022, procedures: 4_203_243 },
    { year: 2023, procedures: 5_795_791 },
    { year: 2024, procedures: 7_156_703 },
  ]);
  assert.equal(pics.ok, true);
  if (pics.ok) {
    assert.ok(Math.abs(pics.value.cumulativeGrowthPct - 70.2662206301) < 1e-4);
  }
  assert.equal(sanitizeCsvCell('=1+1'), "'=1+1");
  assert.equal(sanitizeCsvCell('  +cmd'), "'  +cmd");
  assert.equal(sanitizeCsvCell('\t@SUM(A1)'), "'\t@SUM(A1)");
  const safe = buildSafeCsv(['col'], [['=HYPERLINK("http://evil")']]);
  assert.ok(safe.includes("'=HYPERLINK"));

  const parsed = parsePicsCsv('ano,procedimentos\n2022,100\n2023,150');
  assert.equal(parsed.ok, true);
});
