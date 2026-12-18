/**
 * LVCRETIVS — Motor Matemático, Causal e Epistêmico Puro (Determinístico)
 * Todas as funções validam domínio, denominadores e entradas antes do cálculo.
 * Nunca produzem NaN, Infinity ou zero artificial para denominador inválido.
 */

export type CalcResult<T> =
  | { ok: true; value: T }
  | { ok: false; reason: string; code: string };

function isValidFinite(n: number): boolean {
  return typeof n === 'number' && Number.isFinite(n);
}

function allOutputsFinite(values: Array<number | null | undefined>): boolean {
  return values.every((v) => v === null || v === undefined || Number.isFinite(v));
}

// ---------------------------------------------------------------------------
// 1. Curva de Confusão Classificatória & Risco Ponderado
// ---------------------------------------------------------------------------

export interface QuadraticCurvePoint {
  tau: number;
  /** Fração sobre o total N: FP / N = (1 - π)(1 - τ)² */
  fpRateTotal: number;
  /** Fração sobre o total N: FN / N = π τ² */
  fnRateTotal: number;
  /** Taxa condicional na classe negativa: FPR = FP / (FP + VN) = (1 - τ)² */
  conditionalFpr: number;
  /** Taxa condicional na classe positiva: FNR = FN / (FN + VP) = τ² */
  conditionalFnr: number;
  /** Taxa de erro classificatório total: C(τ) = (FP + FN) / N */
  totalConfusion: number;
  /** Risco esperado não normalizado: R(τ) = w_FP · (FP/N) + w_FN · (FN/N) */
  weightedRisk: number;
}

export interface QuadraticCurveSummary {
  point: QuadraticCurvePoint;
  optimalTauMinConfusion: number;
  minConfusion: number;
  optimalTauMinRisk: number;
  minRisk: number;
  /** Limiar de Bayes para probabilidade posterior calibrada P(Y=1|X) >= w_FP / (w_FP + w_FN) */
  bayesPosteriorThreshold: number;
  pi: number;
  wFP: number;
  wFN: number;
  semanticWarning: string;
}

export function evaluateQuadraticConfusion(
  tau: number,
  pi = 0.58,
  wFP = 1,
  wFN = 1
): CalcResult<QuadraticCurveSummary> {
  if (!isValidFinite(tau) || tau < 0 || tau > 1) {
    return { ok: false, code: 'DOMAIN_TAU', reason: 'Limiar τ deve estar no intervalo [0, 1].' };
  }
  if (!isValidFinite(pi) || pi <= 0 || pi >= 1) {
    return {
      ok: false,
      code: 'DOMAIN_PI',
      reason: 'Prevalência π deve estar estritamente entre 0 e 1 para modelo quadrático de duas classes.',
    };
  }
  if (!isValidFinite(wFP) || !isValidFinite(wFN) || wFP < 0 || wFN < 0) {
    return {
      ok: false,
      code: 'NEGATIVE_WEIGHT',
      reason: 'Pesos de custo (w_FP, w_FN) não podem ser negativos.',
    };
  }

  const wScale = Math.max(wFP, wFN);
  if (wScale <= 0) {
    return {
      ok: false,
      code: 'ZERO_WEIGHTS',
      reason: 'Indefinido: pelo menos um dos pesos (w_FP ou w_FN) deve ser estritamente positivo.',
    };
  }

  // Escalonamento seguro por max(wFP, wFN) evita overflow em a*b / (a+b) para pesos extremos (ex.: 1e200)
  const nwFP = wFP / wScale;
  const nwFN = wFN / wScale;
  const na = nwFP * (1 - pi);
  const nb = nwFN * pi;
  const nDenom = na + nb;
  if (!isValidFinite(nDenom) || nDenom <= 0) {
    return {
      ok: false,
      code: 'ZERO_RISK_DENOM',
      reason: 'Indefinido: denominador de risco ponderado a + b deve ser positivo.',
    };
  }

  const conditionalFpr = Math.pow(1 - tau, 2);
  const conditionalFnr = Math.pow(tau, 2);
  const fpRateTotal = (1 - pi) * conditionalFpr;
  const fnRateTotal = pi * conditionalFnr;
  const totalConfusion = fpRateTotal + fnRateTotal;
  const weightedRisk = wScale * (na * conditionalFpr + nb * conditionalFnr);

  const optimalTauMinConfusion = 1 - pi;
  const minConfusion = (1 - pi) * Math.pow(pi, 2) + pi * Math.pow(1 - pi, 2);
  const optimalTauMinRisk = na / nDenom;
  const minRisk = wScale * ((na * nb) / nDenom);
  const bayesPosteriorThreshold = nwFP / (nwFP + nwFN);

  if (
    !allOutputsFinite([
      fpRateTotal,
      fnRateTotal,
      conditionalFpr,
      conditionalFnr,
      totalConfusion,
      weightedRisk,
      optimalTauMinConfusion,
      minConfusion,
      optimalTauMinRisk,
      minRisk,
      bayesPosteriorThreshold,
    ])
  ) {
    return {
      ok: false,
      code: 'NUMERIC_OVERFLOW',
      reason: 'Estouro numérico: os pesos informados excedem o limite representável em ponto flutuante finito.',
    };
  }

  return {
    ok: true,
    value: {
      point: {
        tau,
        fpRateTotal,
        fnRateTotal,
        conditionalFpr,
        conditionalFnr,
        totalConfusion,
        weightedRisk,
      },
      optimalTauMinConfusion,
      minConfusion,
      optimalTauMinRisk,
      minRisk,
      bayesPosteriorThreshold,
      pi,
      wFP,
      wFN,
      semanticWarning:
        'R(τ) é risco esperado ponderado não normalizado, distinto da taxa de erro C(τ). O limiar ótimo sintético τ* deste modelo de escore NÃO é uma probabilidade posterior calibrada P(Y=1|X) ≥ w_FP/(w_FP+w_FN).',
    },
  };
}

export interface ConfusionMatrixMetrics {
  n: number;
  vp: number;
  vn: number;
  fp: number;
  fn: number;
  prevalence: number;
  /** Fração global FP / N */
  fpOverN: number;
  /** Fração global FN / N */
  fnOverN: number;
  /** Taxa condicional na classe negativa: FPR = FP / (FP + VN) */
  fpr: number;
  /** Taxa condicional na classe positiva: FNR = FN / (FN + VP) */
  fnr: number;
  totalError: number;
  balancedError: number;
  precision: number | null;
  recall: number;
  specificity: number;
  f1: number | null;
}

export function evaluateConfusionMatrix(
  vp: number,
  vn: number,
  fp: number,
  fn: number
): CalcResult<ConfusionMatrixMetrics> {
  const vals = [vp, vn, fp, fn];
  if (vals.some((v) => !isValidFinite(v) || v < 0 || !Number.isInteger(v))) {
    return {
      ok: false,
      code: 'INVALID_COUNTS',
      reason: 'Contagens da matriz (VP, VN, FP, FN) devem ser inteiros não negativos.',
    };
  }
  const n = vp + vn + fp + fn;
  if (!isValidFinite(n) || n <= 0) {
    return {
      ok: false,
      code: 'EMPTY_MATRIX',
      reason: 'Indefinido: denominador N = VP + VN + FP + FN é nulo ou excede precisão finita.',
    };
  }
  const negTotal = fp + vn;
  const posTotal = fn + vp;
  if (negTotal <= 0 || posTotal <= 0) {
    return {
      ok: false,
      code: 'MISSING_CLASS',
      reason:
        'Indefinido: ambas as classes de referência (positiva e negativa) precisam existir para definir FPR, FNR e erro balanceado.',
    };
  }
  const fpOverN = fp / n;
  const fnOverN = fn / n;
  const fpr = fp / negTotal;
  const fnr = fn / posTotal;
  const totalError = (fp + fn) / n;
  const balancedError = (fpr + fnr) / 2;
  const prevalence = posTotal / n;
  const predPos = vp + fp;
  const precision = predPos > 0 ? vp / predPos : null;
  const recall = vp / posTotal;
  const specificity = vn / negTotal;
  const f1 = precision !== null && precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : null;

  if (
    !allOutputsFinite([
      fpOverN,
      fnOverN,
      fpr,
      fnr,
      totalError,
      balancedError,
      prevalence,
      precision,
      recall,
      specificity,
      f1,
    ])
  ) {
    return { ok: false, code: 'NUMERIC_OVERFLOW', reason: 'Resultado não finito na matriz de confusão.' };
  }

  return {
    ok: true,
    value: {
      n,
      vp,
      vn,
      fp,
      fn,
      prevalence,
      fpOverN,
      fnOverN,
      fpr,
      fnr,
      totalError,
      balancedError,
      precision,
      recall,
      specificity,
      f1,
    },
  };
}

// ---------------------------------------------------------------------------
// 2. Superfície de Sensibilidade & Abstenção Seletiva
// ---------------------------------------------------------------------------

export interface SensitivitySurfaceResult {
  tau: number;
  lambda: number;
  surfaceValue: number;
  optimalTauForLambda: number;
  minValueForLambda: number;
  minimaxTau: number;
  minimaxWorstCase: number;
}

export function evaluateSensitivitySurface(tau: number, lambda: number): CalcResult<SensitivitySurfaceResult> {
  if (!isValidFinite(tau) || tau < 0 || tau > 1) {
    return { ok: false, code: 'DOMAIN_TAU', reason: 'Limiar τ deve estar em [0, 1].' };
  }
  if (!isValidFinite(lambda) || lambda < 0 || lambda > 1) {
    return { ok: false, code: 'DOMAIN_LAMBDA', reason: 'Parâmetro de sensibilidade λ deve estar em [0, 1].' };
  }

  const evalC = (t: number, l: number) =>
    0.42 * Math.pow(1 - t, 2) + 0.58 * Math.pow(t, 2) + 0.12 * l * t * (1 - t);

  const surfaceValue = evalC(tau, lambda);
  const optimalTauForLambda = (0.84 - 0.12 * lambda) / (2 * (1 - 0.12 * lambda));
  const minValueForLambda = evalC(optimalTauForLambda, lambda);

  // Since 0.12 * tau * (1 - tau) >= 0 on [0, 1], sup_lambda occurs at lambda = 1
  const minimaxTau = (0.84 - 0.12) / (2 * (1 - 0.12)); // 9/22
  const minimaxWorstCase = evalC(minimaxTau, 1);

  return {
    ok: true,
    value: {
      tau,
      lambda,
      surfaceValue,
      optimalTauForLambda,
      minValueForLambda,
      minimaxTau,
      minimaxWorstCase,
    },
  };
}

export interface AbstentionMetrics {
  pErrorBase: number;
  acceptIfError: number;
  acceptIfClean: number;
  coverage: number;
  selectiveRisk: number;
  improvesOverBase: boolean;
}

export function evaluateAbstention(
  pErrorBase: number,
  acceptIfError: number,
  acceptIfClean: number
): CalcResult<AbstentionMetrics> {
  for (const [label, v] of [
    ['p = P(erro)', pErrorBase],
    ['a = P(liberado | erro)', acceptIfError],
    ['b = P(liberado | sem erro)', acceptIfClean],
  ] as const) {
    if (!isValidFinite(v) || v < 0 || v > 1) {
      return { ok: false, code: 'DOMAIN_PROB', reason: `${label} deve estar em [0, 1].` };
    }
  }
  const coverage = pErrorBase * acceptIfError + (1 - pErrorBase) * acceptIfClean;
  if (coverage <= 0) {
    return {
      ok: false,
      code: 'ZERO_COVERAGE',
      reason: 'Indefinido: cobertura Q = 0 torna o risco seletivo P(erro | classificado) indefinido (não zero).',
    };
  }
  const selectiveRisk = (pErrorBase * acceptIfError) / coverage;
  return {
    ok: true,
    value: {
      pErrorBase,
      acceptIfError,
      acceptIfClean,
      coverage,
      selectiveRisk,
      improvesOverBase: selectiveRisk < pErrorBase,
    },
  };
}

// ---------------------------------------------------------------------------
// 3. Paradoxo de Simpson & Padronização
// ---------------------------------------------------------------------------

export interface SimpsonInput {
  s1TreatedSuccess: number;
  s1TreatedTotal: number;
  s1ControlSuccess: number;
  s1ControlTotal: number;
  s2TreatedSuccess: number;
  s2TreatedTotal: number;
  s2ControlSuccess: number;
  s2ControlTotal: number;
  weight1: number;
  weight2: number;
}

export interface SimpsonResult {
  s1TreatedRate: number;
  s1ControlRate: number;
  s1Diff: number;
  s2TreatedRate: number;
  s2ControlRate: number;
  s2Diff: number;
  crudeTreatedRate: number;
  crudeControlRate: number;
  crudeDiff: number;
  standardizedTreatedRate: number;
  standardizedControlRate: number;
  standardizedDiff: number;
  discrepancy: number;
  normW1: number;
  normW2: number;
  reversalDetected: boolean;
}

export function evaluateSimpson(input: SimpsonInput): CalcResult<SimpsonResult> {
  const {
    s1TreatedSuccess,
    s1TreatedTotal,
    s1ControlSuccess,
    s1ControlTotal,
    s2TreatedSuccess,
    s2TreatedTotal,
    s2ControlSuccess,
    s2ControlTotal,
    weight1,
    weight2,
  } = input;

  const totals = [s1TreatedTotal, s1ControlTotal, s2TreatedTotal, s2ControlTotal];
  const successes = [s1TreatedSuccess, s1ControlSuccess, s2TreatedSuccess, s2ControlSuccess];

  if (totals.some((t) => !isValidFinite(t) || t <= 0)) {
    return {
      ok: false,
      code: 'ZERO_DENOM_STRATUM',
      reason: 'Indefinido: todos os denominadores dos estratos devem ser estritamente positivos.',
    };
  }
  if (
    successes.some((s, i) => !isValidFinite(s) || s < 0 || s > totals[i])
  ) {
    return {
      ok: false,
      code: 'INVALID_SUCCESS_COUNT',
      reason: 'Sucessos devem ser não negativos e não podem exceder o total do respectivo estrato.',
    };
  }
  const wScale = Math.max(weight1, weight2);
  if (!isValidFinite(weight1) || !isValidFinite(weight2) || weight1 < 0 || weight2 < 0 || wScale <= 0) {
    return {
      ok: false,
      code: 'INVALID_WEIGHTS',
      reason: 'Pesos de padronização devem ser não negativos e somar valor positivo.',
    };
  }

  const nw1 = weight1 / wScale;
  const nw2 = weight2 / wScale;
  const wSum = nw1 + nw2;
  const normW1 = nw1 / wSum;
  const normW2 = nw2 / wSum;

  const s1TreatedRate = s1TreatedSuccess / s1TreatedTotal;
  const s1ControlRate = s1ControlSuccess / s1ControlTotal;
  const s1Diff = s1TreatedRate - s1ControlRate;

  const s2TreatedRate = s2TreatedSuccess / s2TreatedTotal;
  const s2ControlRate = s2ControlSuccess / s2ControlTotal;
  const s2Diff = s2TreatedRate - s2ControlRate;

  const crudeTreatedDenom = s1TreatedTotal + s2TreatedTotal;
  const crudeControlDenom = s1ControlTotal + s2ControlTotal;
  if (!isValidFinite(crudeTreatedDenom) || !isValidFinite(crudeControlDenom)) {
    return { ok: false, code: 'NUMERIC_OVERFLOW', reason: 'Denominador agregado excedeu precisão finita.' };
  }
  const crudeTreatedRate = (s1TreatedSuccess + s2TreatedSuccess) / crudeTreatedDenom;
  const crudeControlRate = (s1ControlSuccess + s2ControlSuccess) / crudeControlDenom;
  const crudeDiff = crudeTreatedRate - crudeControlRate;

  const standardizedTreatedRate = normW1 * s1TreatedRate + normW2 * s2TreatedRate;
  const standardizedControlRate = normW1 * s1ControlRate + normW2 * s2ControlRate;
  const standardizedDiff = standardizedTreatedRate - standardizedControlRate;

  const discrepancy = crudeDiff - standardizedDiff;
  const reversalDetected =
    (crudeDiff > 0 && s1Diff < 0 && s2Diff < 0) || (crudeDiff < 0 && s1Diff > 0 && s2Diff > 0);

  if (
    !allOutputsFinite([
      s1TreatedRate,
      s1ControlRate,
      s1Diff,
      s2TreatedRate,
      s2ControlRate,
      s2Diff,
      crudeTreatedRate,
      crudeControlRate,
      crudeDiff,
      standardizedTreatedRate,
      standardizedControlRate,
      standardizedDiff,
      discrepancy,
      normW1,
      normW2,
    ])
  ) {
    return { ok: false, code: 'NUMERIC_OVERFLOW', reason: 'Resultado não finito na padronização de Simpson.' };
  }

  return {
    ok: true,
    value: {
      s1TreatedRate,
      s1ControlRate,
      s1Diff,
      s2TreatedRate,
      s2ControlRate,
      s2Diff,
      crudeTreatedRate,
      crudeControlRate,
      crudeDiff,
      standardizedTreatedRate,
      standardizedControlRate,
      standardizedDiff,
      discrepancy,
      normW1,
      normW2,
      reversalDetected,
    },
  };
}

// ---------------------------------------------------------------------------
// 4. Contramodelos Causais
// ---------------------------------------------------------------------------

export interface CountermodelResult {
  p: number;
  joint: { p00: number; p01: number; p10: number; p11: number };
  modelA: { pY1GivenDoA1: number; pY1GivenDoA0: number; ate: number };
  modelB: { pY1GivenDoA1: number; pY1GivenDoA0: number; ate: number };
}

export function evaluateCountermodels(p: number): CalcResult<CountermodelResult> {
  if (!isValidFinite(p) || p < 0 || p > 1) {
    return { ok: false, code: 'DOMAIN_P', reason: 'Parâmetro Bernoulli p deve estar em [0, 1].' };
  }
  return {
    ok: true,
    value: {
      p,
      joint: { p00: 1 - p, p01: 0, p10: 0, p11: p },
      modelA: { pY1GivenDoA1: 1, pY1GivenDoA0: 0, ate: 1 },
      modelB: { pY1GivenDoA1: p, pY1GivenDoA0: p, ate: 0 },
    },
  };
}

// ---------------------------------------------------------------------------
// 5. Resíduo e Escore Robusto MAD
// ---------------------------------------------------------------------------

export interface MadScoreItem {
  index: number;
  value: number;
  absDeviation: number;
  robustZ: number;
}

export interface MadScoreResult {
  n: number;
  median: number;
  mad: number;
  scaleSigma: number;
  items: MadScoreItem[];
}

export function medianOfSorted(sorted: number[]): number {
  const m = sorted.length;
  const mid = Math.floor(m / 2);
  return m % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function evaluateRobustMad(values: number[]): CalcResult<MadScoreResult> {
  if (!Array.isArray(values) || values.length === 0) {
    return { ok: false, code: 'EMPTY_SERIES', reason: 'Indefinido: forneça pelo menos um valor numérico.' };
  }
  if (values.some((v) => !isValidFinite(v))) {
    return { ok: false, code: 'NON_FINITE', reason: 'Todos os resíduos da série devem ser números finitos.' };
  }
  const sorted = [...values].sort((a, b) => a - b);
  const med = medianOfSorted(sorted);
  const absDevs = values.map((v) => Math.abs(v - med));
  const sortedDevs = [...absDevs].sort((a, b) => a - b);
  const mad = medianOfSorted(sortedDevs);

  if (mad <= 0) {
    return {
      ok: false,
      code: 'ZERO_MAD',
      reason:
        'Bloqueado: MAD = 0 (mais de 50% dos resíduos coincidem com a mediana). Denominador nulo exige regra alternativa justificada.',
    };
  }

  const scaleSigma = 1.4826 * mad;
  const items: MadScoreItem[] = values.map((value, index) => {
    const absDeviation = Math.abs(value - med);
    return {
      index,
      value,
      absDeviation,
      robustZ: absDeviation / scaleSigma,
    };
  });

  return {
    ok: true,
    value: {
      n: values.length,
      median: med,
      mad,
      scaleSigma,
      items,
    },
  };
}

// ---------------------------------------------------------------------------
// 6. Canal de Informação (Torre & Shannon)
// ---------------------------------------------------------------------------

export interface InfoChannelResult {
  pQ: number;
  pR: number;
  kQGivenQ: number;
  kRGivenQ: number;
  kQGivenR: number;
  kRGivenR: number;
  joint: { qq: number; qr: number; rq: number; rr: number };
  pYQ: number;
  pYR: number;
  hX: number;
  hY: number;
  hXGivenY: number;
  hYGivenX: number;
  mutualInformation: number;
}

function xLog2x(p: number): number {
  if (p <= 0) return 0;
  return p * Math.log2(p);
}

function binaryEntropy(p: number): number {
  if (p <= 0 || p >= 1) return 0;
  return -(xLog2x(p) + xLog2x(1 - p));
}

export function evaluateInfoChannel(
  pQ: number,
  kQGivenQ: number,
  kRGivenR: number
): CalcResult<InfoChannelResult> {
  for (const [label, v] of [
    ['P(X=Q)', pQ],
    ['K(Y=Q | X=Q)', kQGivenQ],
    ['K(Y=R | X=R)', kRGivenR],
  ] as const) {
    if (!isValidFinite(v) || v < 0 || v > 1) {
      return { ok: false, code: 'DOMAIN_CHANNEL', reason: `${label} deve estar em [0, 1].` };
    }
  }

  const pR = 1 - pQ;
  const kRGivenQ = 1 - kQGivenQ;
  const kQGivenR = 1 - kRGivenR;

  const qq = pQ * kQGivenQ;
  const qr = pQ * kRGivenQ;
  const rq = pR * kQGivenR;
  const rr = pR * kRGivenR;

  const pYQ = qq + rq;
  const pYR = qr + rr;

  const hX = binaryEntropy(pQ);
  const hY = binaryEntropy(pYQ);

  const hXGivenYQ = pYQ > 0 ? binaryEntropy(qq / pYQ) : 0;
  const hXGivenYR = pYR > 0 ? binaryEntropy(qr / pYR) : 0;
  const hXGivenY = pYQ * hXGivenYQ + pYR * hXGivenYR;

  const hYGivenX = pQ * binaryEntropy(kQGivenQ) + pR * binaryEntropy(kRGivenR);
  const mutualInformation = Math.max(0, hX - hXGivenY);

  return {
    ok: true,
    value: {
      pQ,
      pR,
      kQGivenQ,
      kRGivenQ,
      kQGivenR,
      kRGivenR,
      joint: { qq, qr, rq, rr },
      pYQ,
      pYR,
      hX,
      hY,
      hXGivenY,
      hYGivenX,
      mutualInformation,
    },
  };
}

// ---------------------------------------------------------------------------
// 7. Limites ATT & E-value
// ---------------------------------------------------------------------------

export interface AttBoundsResult {
  dObs: number;
  bMin: number;
  bMax: number;
  attLower: number;
  attUpper: number;
  crossesZero: boolean;
}

export function evaluateAttBounds(
  dObs: number,
  bMin: number,
  bMax: number
): CalcResult<AttBoundsResult> {
  if (!isValidFinite(dObs) || !isValidFinite(bMin) || !isValidFinite(bMax)) {
    return { ok: false, code: 'NON_FINITE', reason: 'Entradas D_obs, b_min e b_max devem ser finitas.' };
  }
  if (bMin > bMax) {
    return { ok: false, code: 'INVALID_INTERVAL', reason: 'Exige-se b_min ≤ b_max para o intervalo de viés.' };
  }
  const attLower = dObs - bMax;
  const attUpper = dObs - bMin;
  if (!allOutputsFinite([attLower, attUpper])) {
    return { ok: false, code: 'NUMERIC_OVERFLOW', reason: 'Estouro numérico ao calcular limites de ATT.' };
  }
  const crossesZero = attLower <= 0 && attUpper >= 0;
  return {
    ok: true,
    value: { dObs, bMin, bMax, attLower, attUpper, crossesZero },
  };
}

export function evaluateEValue(rr: number): CalcResult<{ rr: number; eValue: number }> {
  if (!isValidFinite(rr) || rr < 1) {
    return {
      ok: false,
      code: 'DOMAIN_RR',
      reason: 'Para a fórmula padrão RR + √(RR(RR−1)), exige-se RR ≥ 1 (inverta razões < 1 antes de aplicar).',
    };
  }
  // Forma equivalente estável: rr + sqrt(rr) * sqrt(rr - 1) evita overflow intermediário em rr*(rr-1)
  const eValue = rr + Math.sqrt(rr) * Math.sqrt(rr - 1);
  if (!isValidFinite(eValue)) {
    return { ok: false, code: 'NUMERIC_OVERFLOW', reason: 'Estouro numérico no cálculo do E-value.' };
  }
  return { ok: true, value: { rr, eValue } };
}

// ---------------------------------------------------------------------------
// 8. Eficiência Econômica: ICER e NMB
// ---------------------------------------------------------------------------

export interface EconomicInput {
  deltaCost: number;
  deltaEffectCausal: number;
  effectBias: number;
  costBias: number;
  lambdaThreshold: number;
}

export interface EconomicResult {
  deltaCost: number;
  deltaCostObs: number;
  deltaEffectCausal: number;
  deltaEffectObs: number;
  icerCausal: number | null;
  icerObs: number | null;
  icerWarning: string | null;
  nmbCausal: number;
  nmbObs: number;
  nmbDistortion: number;
}

export function evaluateIcerNmb(input: EconomicInput): CalcResult<EconomicResult> {
  const { deltaCost, deltaEffectCausal, effectBias, costBias, lambdaThreshold } = input;
  if (
    ![deltaCost, deltaEffectCausal, effectBias, costBias, lambdaThreshold].every(isValidFinite)
  ) {
    return { ok: false, code: 'NON_FINITE', reason: 'Todos os parâmetros econômicos devem ser finitos.' };
  }
  if (lambdaThreshold < 0) {
    return { ok: false, code: 'NEGATIVE_LAMBDA', reason: 'Limiar de disposição a pagar λ não pode ser negativo.' };
  }

  const deltaEffectObs = deltaEffectCausal + effectBias;
  const deltaCostObs = deltaCost + costBias;

  if (deltaEffectCausal === 0 || deltaEffectObs === 0) {
    const which =
      deltaEffectCausal === 0 && deltaEffectObs === 0
        ? 'ΔE_causal e ΔE_obs'
        : deltaEffectCausal === 0
        ? 'ΔE_causal'
        : 'ΔE_obs';
    return {
      ok: false,
      code: 'ZERO_EFFECT_ICER',
      reason: `Indefinido: ${which} = 0 torna a razão ICER = ΔC / ΔE indefinida. Utilize o Benefício Monetário Líquido (NMB) ou o plano de custo-efetividade.`,
    };
  }

  const icerCausal = deltaCost / deltaEffectCausal;
  const icerObs = deltaCostObs / deltaEffectObs;

  let icerWarning: string | null = null;
  if (deltaEffectCausal < 0 || deltaEffectObs < 0) {
    icerWarning =
      'Atenção: efeito incremental negativo detectado — razões ICER negativas são ambíguas e exigem leitura nos quatro quadrantes do plano de custo-efetividade.';
  }

  const nmbCausal = lambdaThreshold * deltaEffectCausal - deltaCost;
  const nmbObs = lambdaThreshold * deltaEffectObs - deltaCostObs;
  const nmbDistortion = nmbObs - nmbCausal; // = lambda * effectBias - costBias

  if (!allOutputsFinite([deltaCostObs, deltaEffectObs, icerCausal, icerObs, nmbCausal, nmbObs, nmbDistortion])) {
    return { ok: false, code: 'NUMERIC_OVERFLOW', reason: 'Estouro numérico nos indicadores econômicos ICER/NMB.' };
  }

  return {
    ok: true,
    value: {
      deltaCost,
      deltaCostObs,
      deltaEffectCausal,
      deltaEffectObs,
      icerCausal,
      icerObs,
      icerWarning,
      nmbCausal,
      nmbObs,
      nmbDistortion,
    },
  };
}

// ---------------------------------------------------------------------------
// 9. Série PICS & Fluxo
// ---------------------------------------------------------------------------

export interface PicsPoint {
  year: number;
  procedures: number;
}

export interface PicsAnalysis {
  points: PicsPoint[];
  cumulativeGrowthPct: number;
  absoluteChange: number;
  stepChangesPct: { fromYear: number; toYear: number; growthPct: number }[];
}

export function evaluatePicsSeries(points: PicsPoint[]): CalcResult<PicsAnalysis> {
  if (!Array.isArray(points) || points.length < 2) {
    return { ok: false, code: 'TOO_FEW_POINTS', reason: 'Forneça ao menos dois períodos para calcular variação.' };
  }
  for (const pt of points) {
    if (!isValidFinite(pt.year) || !isValidFinite(pt.procedures) || pt.procedures < 0) {
      return {
        ok: false,
        code: 'INVALID_PICS_ROW',
        reason: 'Ano deve ser finito e quantidade de procedimentos deve ser não negativa.',
      };
    }
  }
  const first = points[0];
  const last = points[points.length - 1];
  if (first.procedures <= 0) {
    return {
      ok: false,
      code: 'ZERO_BASE_PICS',
      reason: 'Indefinido: o período inicial não pode ter zero procedimentos como denominador de crescimento.',
    };
  }
  for (let i = 1; i < points.length; i++) {
    if (points[i - 1].procedures <= 0) {
      return {
        ok: false,
        code: 'ZERO_INTERMEDIATE_PICS',
        reason: `Indefinido: período ${points[i - 1].year} possui zero procedimentos, impedindo taxa interanual.`,
      };
    }
  }

  const absoluteChange = last.procedures - first.procedures;
  const cumulativeGrowthPct = (last.procedures / first.procedures - 1) * 100;
  const stepChangesPct = [];
  for (let i = 1; i < points.length; i++) {
    stepChangesPct.push({
      fromYear: points[i - 1].year,
      toYear: points[i].year,
      growthPct: (points[i].procedures / points[i - 1].procedures - 1) * 100,
    });
  }

  return {
    ok: true,
    value: { points, cumulativeGrowthPct, absoluteChange, stepChangesPct },
  };
}

// ---------------------------------------------------------------------------
// 10. Proteção contra CSV Formula Injection & Validação de Importação Local
// ---------------------------------------------------------------------------

export function sanitizeCsvCell(raw: string | number | boolean | null | undefined): string {
  const str = raw === null || raw === undefined ? '' : String(raw);
  const trimmedStart = str.replace(/^[\u0000-\u0020]+/, '');
  const formulaRisk = /^[=+\-@\t\r]/.test(str) || /^[=+\-@\t\r]/.test(trimmedStart);
  const safe = formulaRisk ? `'${str}` : str;
  if (/[",\n\r;]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildSafeCsv(headers: string[], rows: Array<Array<string | number | boolean | null>>): string {
  const headLine = headers.map((h) => sanitizeCsvCell(h)).join(',');
  const bodyLines = rows.map((row) => row.map((cell) => sanitizeCsvCell(cell)).join(','));
  return [headLine, ...bodyLines].join('\n');
}

export function parsePicsCsv(text: string, maxRows = 50): CalcResult<PicsPoint[]> {
  if (!text || text.length > 50_000) {
    return {
      ok: false,
      code: 'CSV_SIZE',
      reason: 'Arquivo CSV vazio ou excede o limite de segurança de 50 KB.',
    };
  }
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length < 2) {
    return {
      ok: false,
      code: 'CSV_HEADER',
      reason: 'CSV deve conter cabeçalho (ano,procedimentos) e ao menos 2 linhas de dados.',
    };
  }
  if (lines.length - 1 > maxRows) {
    return {
      ok: false,
      code: 'CSV_MAX_ROWS',
      reason: `Limite de ${maxRows} linhas excedido.`,
    };
  }
  const points: PicsPoint[] = [];
  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(/[,;]/).map((s) => s.trim().replace(/^["']|["']$/g, ''));
    if (parts.length !== 2) {
      return {
        ok: false,
        code: 'CSV_SCHEMA',
        reason: `Linha ${i + 1}: esquema inválido. Esperado exatamente 2 colunas (ano,procedimentos).`,
      };
    }
    const year = Number(parts[0]);
    const procedures = Number(parts[1]);
    if (!Number.isInteger(year) || !Number.isFinite(procedures) || procedures < 0) {
      return {
        ok: false,
        code: 'CSV_VALUES',
        reason: `Linha ${i + 1}: valores inválidos ("${parts[0]}", "${parts[1]}").`,
      };
    }
    points.push({ year, procedures });
  }
  if (points.length < 2) {
    return {
      ok: false,
      code: 'CSV_TOO_FEW',
      reason: 'Necessário ao menos 2 anos válidos no CSV.',
    };
  }
  return { ok: true, value: points };
}
