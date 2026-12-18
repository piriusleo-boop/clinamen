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
  parsePicsCsv,
} from './lvcretivsMath';

test('Curva quadrática: mínimo em τ=0.42 -> 0.2436 e extremos 0.42 e 0.58', () => {
  const minRes = evaluateQuadraticConfusion(0.42);
  assert.equal(minRes.ok, true);
  if (minRes.ok) {
    assert.ok(Math.abs(minRes.value.point.totalConfusion - 0.2436) < 1e-12);
    assert.ok(
      Math.abs(
        minRes.value.point.fpRateTotal +
          minRes.value.point.fnRateTotal -
          minRes.value.point.totalConfusion
      ) < 1e-12
    );
  }

  const left = evaluateQuadraticConfusion(0);
  assert.equal(left.ok, true);
  if (left.ok) assert.ok(Math.abs(left.value.point.totalConfusion - 0.42) < 1e-12);

  const right = evaluateQuadraticConfusion(1);
  assert.equal(right.ok, true);
  if (right.ok) assert.ok(Math.abs(right.value.point.totalConfusion - 0.58) < 1e-12);
});

test('Curva quadrática bloqueia pesos nulos simultâneos e entradas inválidas', () => {
  const zeroW = evaluateQuadraticConfusion(0.5, 0.58, 0, 0);
  assert.equal(zeroW.ok, false);
  const negW = evaluateQuadraticConfusion(0.5, 0.58, -1, 1);
  assert.equal(negW.ok, false);
  const nanTau = evaluateQuadraticConfusion(Number.NaN);
  assert.equal(nanTau.ok, false);
});

test('Matriz de confusão bloqueia denominadores nulos e classes ausentes', () => {
  assert.equal(evaluateConfusionMatrix(0, 0, 0, 0).ok, false);
  assert.equal(evaluateConfusionMatrix(10, 0, 0, 5).ok, false);
  const valid = evaluateConfusionMatrix(40, 45, 5, 10);
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.ok(Math.abs(valid.value.totalError - 0.15) < 1e-12);
    assert.ok(Math.abs(valid.value.fpr - 5 / 50) < 1e-12);
    assert.ok(Math.abs(valid.value.fnr - 10 / 50) < 1e-12);
  }
});

test('Superfície de sensibilidade e abstenção', () => {
  const surf = evaluateSensitivitySurface(9 / 22, 1);
  assert.equal(surf.ok, true);
  if (surf.ok) {
    assert.ok(Math.abs(surf.value.optimalTauForLambda - 9 / 22) < 1e-12);
    assert.ok(Math.abs(surf.value.minimaxTau - 9 / 22) < 1e-12);
  }
  const absOk = evaluateAbstention(0.2, 0.1, 0.8);
  assert.equal(absOk.ok, true);
  if (absOk.ok) {
    assert.ok(Math.abs(absOk.value.coverage - 33 / 50) < 1e-12);
    assert.ok(Math.abs(absOk.value.selectiveRisk - 1 / 33) < 1e-12);
  }
  assert.equal(evaluateAbstention(0.2, 0, 0).ok, false);
});

test('Paradoxo de Simpson: +38 p.p. bruto, -10 p.p. estratos/padronizado', () => {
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
  if (res.ok) {
    assert.ok(Math.abs(res.value.crudeDiff - 0.38) < 1e-12);
    assert.ok(Math.abs(res.value.s1Diff - -0.1) < 1e-12);
    assert.ok(Math.abs(res.value.s2Diff - -0.1) < 1e-12);
    assert.ok(Math.abs(res.value.standardizedDiff - -0.1) < 1e-12);
    assert.ok(Math.abs(res.value.discrepancy - 0.48) < 1e-12);
    assert.equal(res.value.reversalDetected, true);
  }
});

test('Contramodelos causais: ATE 1 e 0 com mesma distribuição conjunta', () => {
  const cm = evaluateCountermodels(0.5);
  assert.equal(cm.ok, true);
  if (cm.ok) {
    assert.equal(cm.value.joint.p00, 0.5);
    assert.equal(cm.value.joint.p11, 0.5);
    assert.equal(cm.value.joint.p01, 0);
    assert.equal(cm.value.joint.p10, 0);
    assert.equal(cm.value.modelA.ate, 1);
    assert.equal(cm.value.modelB.ate, 0);
  }
});

test('PICS: crescimento acumulado 70,27% e bloqueio de denominador nulo', () => {
  const pics = evaluatePicsSeries([
    { year: 2022, procedures: 4203243 },
    { year: 2023, procedures: 5795791 },
    { year: 2024, procedures: 7156703 },
  ]);
  assert.equal(pics.ok, true);
  if (pics.ok) {
    assert.ok(Math.abs(pics.value.cumulativeGrowthPct - 70.26622063011823) < 1e-9);
    assert.equal(pics.value.cumulativeGrowthPct.toFixed(2), '70.27');
  }
  assert.equal(
    evaluatePicsSeries([
      { year: 2022, procedures: 0 },
      { year: 2023, procedures: 100 },
    ]).ok,
    false
  );
});

test('Limites ATT [-0.10, 0.25] e E-value RR=2 -> 3.41421356', () => {
  const att = evaluateAttBounds(0.2, -0.05, 0.3);
  assert.equal(att.ok, true);
  if (att.ok) {
    assert.ok(Math.abs(att.value.attLower - -0.1) < 1e-12);
    assert.ok(Math.abs(att.value.attUpper - 0.25) < 1e-12);
    assert.equal(att.value.crossesZero, true);
  }
  const ev = evaluateEValue(2);
  assert.equal(ev.ok, true);
  if (ev.ok) {
    assert.ok(Math.abs(ev.value.eValue - 3.414213562373095) < 1e-12);
  }
  assert.equal(evaluateEValue(0.8).ok, false);
});

test('ICER 10000 vs 5000 e bloqueio quando efeito é nulo', () => {
  const econ = evaluateIcerNmb({
    deltaCost: 1_000_000,
    deltaEffectCausal: 100,
    effectBias: 100,
    costBias: 0,
    lambdaThreshold: 15_000,
  });
  assert.equal(econ.ok, true);
  if (econ.ok) {
    assert.equal(econ.value.icerCausal, 10_000);
    assert.equal(econ.value.icerObs, 5_000);
    assert.equal(econ.value.nmbDistortion, 1_500_000);
  }
  assert.equal(
    evaluateIcerNmb({
      deltaCost: 1_000_000,
      deltaEffectCausal: 0,
      effectBias: 100,
      costBias: 0,
      lambdaThreshold: 15_000,
    }).ok,
    false
  );
});

test('Canal de informação: identidade 1 bit, constante 0 bit, torre ~0.108032 bit', () => {
  const idChan = evaluateInfoChannel(0.5, 1, 1);
  assert.equal(idChan.ok, true);
  if (idChan.ok) assert.ok(Math.abs(idChan.value.mutualInformation - 1) < 1e-12);

  const constChan = evaluateInfoChannel(0.5, 0, 1);
  assert.equal(constChan.ok, true);
  if (constChan.ok) assert.ok(Math.abs(constChan.value.mutualInformation - 0) < 1e-12);

  const tower = evaluateInfoChannel(0.5, 0.2, 1);
  assert.equal(tower.ok, true);
  if (tower.ok) {
    assert.ok(Math.abs(tower.value.hXGivenY - 0.8919684538544) < 1e-9);
    assert.ok(Math.abs(tower.value.mutualInformation - 0.1080315461456) < 1e-9);
  }
});

test('MAD=0 bloqueado e escore robusto válido para dispersão não nula', () => {
  assert.equal(evaluateRobustMad([5, 5, 5, 10]).ok, false);
  const okMad = evaluateRobustMad([1, 2, 3, 4, 10]);
  assert.equal(okMad.ok, true);
  if (okMad.ok) {
    assert.equal(okMad.value.median, 3);
    assert.equal(okMad.value.mad, 1);
    assert.ok(Math.abs(okMad.value.items[4].robustZ - 7 / 1.4826) < 1e-9);
  }
});

test('Proteção CSV contra injeção de fórmulas e validação de esquema', () => {
  assert.equal(sanitizeCsvCell('=CMD|calc'), "'=CMD|calc");
  assert.equal(sanitizeCsvCell(' +1+1'), "' +1+1");
  assert.equal(sanitizeCsvCell('@SUM(A1:A2)'), "'@SUM(A1:A2)");
  assert.equal(sanitizeCsvCell('2024'), '2024');
  const parsed = parsePicsCsv('ano,procedimentos\n2022,100\n2023,150');
  assert.equal(parsed.ok, true);
  assert.equal(parsePicsCsv('ano,procedimentos\n2022,-5\n2023,10').ok, false);
});
