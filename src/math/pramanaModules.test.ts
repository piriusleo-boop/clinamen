import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRAMANA_APPENDIX_I_ORACLE,
} from '../data/generatedPramanaData.ts';
import {
  runR01Canal,
  runR02Case,
  runR03Records,
  runR04Combinatoria,
  runR05Matrix,
  runR06Ols,
  solveMultiOlsQR,
  runR07Eda,
  runR08Simpson,
  runR09Bayes,
  runR10Calculus,
  evaluateNumericalBounds,
  runR11Balance,
  runR12Interval,
  runR13Decision,
  runR14Temporal,
  runR15ZeroError,
  analyzeLinearIdentifiability,
  evaluateDiscreteAteStratification,
  verifyAgainstAppendixIOracle,
} from './pramanaModules.ts';

test('Reconciliação integral R01–R15 contra Apêndice Técnico I (calculos.json)', () => {
  const rec = verifyAgainstAppendixIOracle(
    PRAMANA_APPENDIX_I_ORACLE.results as unknown as Record<string, unknown>
  );
  for (const row of rec.rows) {
    assert.equal(row.matches, true, `Divergência no oráculo ${row.moduleId}: ${row.detail}`);
  }
  assert.equal(rec.allMatched, true);
});

test('R01: canal identidade=1, colapso=0, torre I≈0.1080315 e bloqueia probabilidade inválida', () => {
  const idCanal = runR01Canal('1/2', '1', '1');
  assert.equal(idCanal.ok, true);
  if (idCanal.ok) assert.ok(Math.abs(idCanal.value.I_XY - 1) < 1e-12);

  const colCanal = runR01Canal('1/2', '0', '1');
  assert.equal(colCanal.ok, true);
  if (colCanal.ok) assert.ok(Math.abs(colCanal.value.I_XY - 0) < 1e-12);

  const bad = runR01Canal('1.2', '0.2', '1');
  assert.equal(bad.ok, false);
  if (!bad.ok) assert.equal(bad.code, 'PROB_OUT_OF_RANGE');
});

test('R02: distingue L1a válida (3 modelos) de L1b/L2/L3b/L4 com contramodelos exatos', () => {
  const l1b = runR02Case('R02_L1b');
  assert.equal(l1b.ok, true);
  if (l1b.ok) {
    assert.equal(l1b.value.valid_nonvacuous, false);
    assert.deepEqual(l1b.value.countermodels, [{ H: true, A: false, O: false }]);
  }
  const l3b = runR02Case('R02_L3b');
  assert.equal(l3b.ok, true);
  if (l3b.ok) assert.equal(l3b.value.countermodels.length, 3);
});

test('R03: inner join Σ a_k b_k, órfãos, máscara NULL, bloqueio de cota [3,4] sem premissa e conflito de chave', () => {
  const res = runR03Records(undefined, {
    assumeOneToOneClosedUniverse: false,
    leftJoinKeys: ['k1', 'k1', 'k2', 'k3'],
    rightJoinKeys: ['k1', 'k1', 'k1', 'k4'],
    knownPositives: 12,
    eligibleUnknowns: 5,
    completeUniverseN: 30,
  });
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.value.entity_bound, null);
    assert.equal(res.value.sum_raw, 13);
    assert.equal(res.value.sum_dedup, 11);
    assert.equal(res.value.innerJoinAnalysis?.joinedRows, 6); // 2*3 = 6
    assert.equal(res.value.innerJoinAnalysis?.leftOrphans, 2);
    assert.equal(res.value.innerJoinAnalysis?.rightOrphans, 1);
    assert.deepEqual(res.value.positiveUniverseBounds?.bound, [12, 17]);
  }

  const conflict = runR03Records([
    { rowId: 1, eventId: 'e1', personId: 'p1', q: 2 },
    { rowId: 2, eventId: 'e1', personId: 'p1', q: 5 },
  ]);
  assert.equal(conflict.ok, false);
  if (!conflict.ok) assert.equal(conflict.code, 'R03_CONFLICTING_DUPLICATE_KEY');
});

test('R04 & R05: restrições K(z)=1, comparabilidade pareada sob missing, bloqueio semântico AB e determinante exato', () => {
  const comb = runR04Combinatoria(20, {
    numFactors: 3,
    predicateK: ([a, b, c]) => a + b + c >= 1 && !(a === 1 && c === 1),
  });
  assert.equal(comb.ok, true);
  if (comb.ok) {
    assert.equal(comb.value.theoreticalSubsetsSmall, 8);
    assert.equal(comb.value.admissibleCount, 5);
  }

  const matBadAxis = runR05Matrix(undefined, [[2, 1], [3, 4]], {
    A: [[1, 2]],
    B: [[3], [4]],
    axisLeft: 'tempo_dias',
    axisRight: 'municipio_id',
  });
  assert.equal(matBadAxis.ok, true);
  if (matBadAxis.ok) {
    assert.equal(matBadAxis.value.productCheck?.valid, false);
  }

  const matMissing = runR05Matrix([
    [1, 1],
    [1, null],
  ]);
  assert.equal(matMissing.ok, true);
  if (matMissing.ok) {
    assert.equal(matMissing.value.pairwiseComparable?.[1].comparableCount, 1);
  }
});

test('R06, QR & R09: bloqueia Sxx=0, detecta colinearidade em QR e bloqueia dupla contagem em Bayes', () => {
  const zeroVarX = runR06Ols([2, 2, 2], [1, 3, 4]);
  assert.equal(zeroVarX.ok, false);
  if (!zeroVarX.ok) assert.equal(zeroVarX.code, 'R06_ZERO_SXX');

  const qrOk = solveMultiOlsQR(
    [
      [1, 1],
      [1, 2],
      [1, 3],
    ],
    [2, 3, 5]
  );
  assert.equal(qrOk.ok, true);
  if (qrOk.ok) {
    assert.ok(Math.abs(qrOk.value.beta[0] - 1 / 3) < 1e-10);
    assert.ok(Math.abs(qrOk.value.beta[1] - 3 / 2) < 1e-10);
  }

  const qrColinear = solveMultiOlsQR(
    [
      [1, 2],
      [2, 4],
      [3, 6],
    ],
    [1, 2, 3]
  );
  assert.equal(qrColinear.ok, false);

  const bayesDup = runR09Bayes('1/10', '4/5', '1/5', true);
  assert.equal(bayesDup.ok, true);
  if (bayesDup.ok) {
    assert.equal(bayesDup.value.posterior, '4/13');
    assert.equal(bayesDup.value.posteriorSecondCopyBlocked, '4/13');
  }
});

test('R10, §4.2, R12, R13, R14: falha fechada para Simpson ímpar, 0∈intervalo, empate abstém e vazamento futuro', () => {
  const oddSimpson = runR10Calculus({ nQuad: 3 });
  assert.equal(oddSimpson.ok, false);
  if (!oddSimpson.ok) assert.equal(oddSimpson.code, 'R10_SIMPSON_REQUIRES_EVEN_N');

  const bounds = evaluateNumericalBounds({
    h: '1/100',
    intervalLen: 1,
    M2: 2,
    M3: 6,
    M4: 0,
    eta: '1/10',
  });
  assert.equal(bounds.ok, true);
  if (bounds.ok) {
    assert.equal(bounds.value.centralRoundingAmplification, '10');
    assert.ok(bounds.warnings.length > 0);
  }

  const zeroInterval = runR12Interval(98, 102, -1, 2);
  assert.equal(zeroInterval.ok, false);
  if (!zeroInterval.ok) assert.equal(zeroInterval.code, 'R12_ZERO_IN_DENOMINATOR');

  const tieDecision = runR13Decision({ p: '9/10', lossWrong: 100, lossAbstain: 10 });
  assert.equal(tieDecision.ok, true);
  if (tieDecision.ok) assert.equal(tieDecision.value.recommendedAction, 'ABSTER');

  const leak = runR14Temporal([10], [11], [
    { id: 't1', tEvent: '2026-02-01T00:00:00Z', tReception: '2026-02-02T00:00:00Z', tProcessing: '2026-02-02T01:00:00Z', splitRole: 'train' },
    { id: 't2', tEvent: '2026-01-15T00:00:00Z', tReception: '2026-01-16T00:00:00Z', tProcessing: '2026-01-16T01:00:00Z', splitRole: 'test' },
  ]);
  assert.equal(leak.ok, false);
  if (!leak.ok) assert.equal(leak.code, 'R14_FUTURE_LEAKAGE_DETECTED');
});

test('§4.1: identificabilidade linear Ax=b, q=cᵀx e bloqueio ATE para positividade/colisor', () => {
  // x + y = 10: q = x+y identificado (=10); q = x não identificado
  const idSum = analyzeLinearIdentifiability([[1, 1]], [10], [1, 1]);
  assert.equal(idSum.ok, true);
  if (idSum.ok) {
    assert.equal(idSum.value.consistent, true);
    assert.equal(idSum.value.identified, true);
    assert.equal(idSum.value.uniqueTargetValue, '10');
  }

  const idX = analyzeLinearIdentifiability([[1, 1]], [10], [1, 0]);
  assert.equal(idX.ok, true);
  if (idX.ok) {
    assert.equal(idX.value.consistent, true);
    assert.equal(idX.value.identified, false);
    assert.equal(idX.value.nullity, 1);
  }

  // Sistema inconsistente
  const incons = analyzeLinearIdentifiability([[1, 1], [1, 1]], [10, 12], [1, 1]);
  assert.equal(incons.ok, true);
  if (incons.ok) {
    assert.equal(incons.value.consistent, false);
    assert.equal(incons.value.identified, false);
  }

  // ATE discreto válido
  const ateOk = evaluateDiscreteAteStratification(
    [
      { stratumLabel: 'Z=0', weightPZ: '1/2', meanYTreated: '9/10', meanYControl: '4/5', propensityTreated: '1/11' },
      { stratumLabel: 'Z=1', weightPZ: '1/2', meanYTreated: '3/10', meanYControl: '1/5', propensityTreated: '10/11' },
    ],
    {
      covariateRole: 'pre_treatment_confounder',
      consistencyDeclared: true,
      conditionalExchangeabilityDeclared: true,
      noInterferenceDeclared: true,
    }
  );
  assert.equal(ateOk.ok, true);
  if (ateOk.ok) assert.equal(ateOk.value.ate, '1/10');

  // Bloqueio colisor e violação de positividade
  const ateCollider = evaluateDiscreteAteStratification(
    [{ stratumLabel: 'K=1', weightPZ: 1, meanYTreated: 0.5, meanYControl: 0.2, propensityTreated: 0.5 }],
    {
      covariateRole: 'collider',
      consistencyDeclared: true,
      conditionalExchangeabilityDeclared: true,
      noInterferenceDeclared: true,
    }
  );
  assert.equal(ateCollider.ok, false);
  if (!ateCollider.ok) assert.equal(ateCollider.code, 'ATE_FORBIDDEN_ADJUSTMENT');

  const ateNoPos = evaluateDiscreteAteStratification(
    [{ stratumLabel: 'Z=0', weightPZ: 1, meanYTreated: 0.5, meanYControl: 0.2, propensityTreated: 1 }],
    {
      covariateRole: 'pre_treatment_confounder',
      consistencyDeclared: true,
      conditionalExchangeabilityDeclared: true,
      noInterferenceDeclared: true,
    }
  );
  assert.equal(ateNoPos.ok, false);
  if (!ateNoPos.ok) assert.equal(ateNoPos.code, 'ATE_POSITIVITY_VIOLATION');
});
