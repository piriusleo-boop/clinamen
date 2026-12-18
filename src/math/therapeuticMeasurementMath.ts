/**
 * LVCRETIVS / CLINAMEN — Motor Determinístico de Mensuração da Terapêutica (§9),
 * Viés por Variável Omitida (§6), Guarda de E-value (§7.1), Perda M0 vs ML (§13) e Dor Hipotética (§11).
 * 100% local, puro, fail-closed e sem chamadas a LLM.
 */

import { evaluateEValue, type CalcResult } from './lvcretivsMath';

function isFiniteNum(x: unknown): x is number {
  return typeof x === 'number' && Number.isFinite(x);
}

// ---------------------------------------------------------------------------
// 1. Mensuração da Terapêutica (§9: ΔS, ΔC, T_B, Vetor 8D e Índice Σ w_j c_j)
// ---------------------------------------------------------------------------

export type TherapeuticDimensionId =
  | 'ontologica'
  | 'semantica'
  | 'instrumental'
  | 'estatistica'
  | 'classificatoria'
  | 'causal'
  | 'temporal'
  | 'epistemologica';

export interface TherapeuticDimensionInput {
  id: TherapeuticDimensionId;
  label: string;
  candidateIndicator: string;
  /** null representa ausência / não verificado (NUNCA imputado como zero) */
  value: number | null;
  denominator: string;
  unit: string;
  weight: number;
  state: 'CALCULADO' | 'ESTIMADO' | 'NÃO_VERIFICADO' | 'INSUFICIENTE';
}

export const DEFAULT_THERAPEUTIC_DIMENSIONS_8: TherapeuticDimensionInput[] = [
  {
    id: 'ontologica',
    label: 'Ontológica',
    candidateIndicator: 'Discordância de entidades verificadas',
    value: null,
    denominator: 'N entidades auditadas',
    unit: 'proporção [0,1]',
    weight: 0.125,
    state: 'NÃO_VERIFICADO',
  },
  {
    id: 'semantica',
    label: 'Semântica',
    candidateIndicator: 'Incompatibilidades conceituais',
    value: null,
    denominator: 'N campos/rótulos',
    unit: 'proporção [0,1]',
    weight: 0.125,
    state: 'NÃO_VERIFICADO',
  },
  {
    id: 'instrumental',
    label: 'Instrumental',
    candidateIndicator: 'Erro perante padrão calibrado',
    value: null,
    denominator: 'N medições calibradas',
    unit: 'escala calibrada',
    weight: 0.125,
    state: 'NÃO_VERIFICADO',
  },
  {
    id: 'estatistica',
    label: 'Estatística',
    candidateIndicator: 'Erro preditivo fora da amostra',
    value: null,
    denominator: 'N holdout externo',
    unit: 'perda pré-especificada',
    weight: 0.125,
    state: 'NÃO_VERIFICADO',
  },
  {
    id: 'classificatoria',
    label: 'Classificatória',
    candidateIndicator: '(FP + FN) / N',
    value: 0.13,
    denominator: 'N = VP + VN + FP + FN (sintético τ=0,40)',
    unit: 'proporção [0,1]',
    weight: 0.125,
    state: 'ESTIMADO',
  },
  {
    id: 'causal',
    label: 'Causal',
    candidateIndicator: 'Discordância perante efeito de referência identificado',
    value: null,
    denominator: 'Referência causal identificada θ*',
    unit: 'diferença de efeito',
    weight: 0.125,
    state: 'NÃO_VERIFICADO',
  },
  {
    id: 'temporal',
    label: 'Temporal',
    candidateIndicator: 'Registros temporalmente incompatíveis',
    value: null,
    denominator: 'N registros com t_e e t_r',
    unit: 'proporção [0,1]',
    weight: 0.125,
    state: 'NÃO_VERIFICADO',
  },
  {
    id: 'epistemologica',
    label: 'Epistemológica',
    candidateIndicator: 'Alegações sem suporte suficiente',
    value: null,
    denominator: 'N alegações auditadas',
    unit: 'proporção [0,1]',
    weight: 0.125,
    state: 'NÃO_VERIFICADO',
  },
];

export interface TherapeuticMeasurementInput {
  // Bloco ΔS = S0 - S1
  s0: number;
  s1: number;
  s0Scale: string;
  s1Scale: string;
  s0SampleRef: string;
  s1SampleRef: string;
  // Bloco ΔC = C0 - C1
  c0: number;
  c1: number;
  cComparableReference: boolean;
  cThresholdLabel: string;
  // Bloco T_B = 1 - |B1| / |B0|
  b0: number;
  b1: number;
  hasIdentifiedReference: boolean;
  biasesComparable: boolean;
  biasEstimationBasis: 'SIMULATION_EXPECTED_BIAS' | 'SINGLE_ESTIMATE_ERROR';
  // Bloco 8 dimensões + índice condicional Σ w_j c_j
  dimensions: TherapeuticDimensionInput[];
  normalizationJustified: boolean;
}

export interface DeltaSBlockResult {
  allowed: boolean;
  code: string;
  reason: string;
  deltaS: number | null;
  trajectory: 'PERSISTENCIA' | 'DESAPARECIMENTO' | 'AUMENTO' | null;
  epistemicWarning: string;
}

export interface DeltaCBlockResult {
  allowed: boolean;
  code: string;
  reason: string;
  absoluteReduction: number | null;
  absoluteReductionPp: number | null;
  relativeReductionPct: number | null;
  relativeReductionBlockedReason: string | null;
  epistemicWarning: string;
}

export interface BiasIndexTBResult {
  allowed: boolean;
  code: string;
  reason: string;
  tB: number | null;
  interpretation: string | null;
  candidateStatus: 'INDICE_CANDIDATO_NAO_VALIDADO';
  singleEstimateWarning: string | null;
}

export interface EightDimSummaryResult {
  dimensionsPreserved: TherapeuticDimensionInput[];
  verifiedCount: number;
  missingCount: number;
  weightSum: number;
  weightedIndexAllowed: boolean;
  weightedIndexCode: string;
  weightedIndexReason: string;
  weightedIndex: number | null;
}

export interface TherapeuticMeasurementResult {
  deltaSBlock: DeltaSBlockResult;
  deltaCBlock: DeltaCBlockResult;
  biasIndexBlock: BiasIndexTBResult;
  dimensionsBlock: EightDimSummaryResult;
}

export function evaluateTherapeuticMeasurement(
  input: TherapeuticMeasurementInput
): TherapeuticMeasurementResult {
  // 1. ΔS = S0 - S1
  let deltaSBlock: DeltaSBlockResult;
  if (!isFiniteNum(input.s0) || !isFiniteNum(input.s1)) {
    deltaSBlock = {
      allowed: false,
      code: 'NON_FINITE_S',
      reason: 'Bloqueado: S0 e S1 devem ser numéricos finitos.',
      deltaS: null,
      trajectory: null,
      epistemicWarning: 'Comparar S0 e S1 exige valores finitos e mesma referência.',
    };
  } else if (
    !input.s0Scale.trim() ||
    !input.s1Scale.trim() ||
    input.s0Scale.trim().toLowerCase() !== input.s1Scale.trim().toLowerCase()
  ) {
    deltaSBlock = {
      allowed: false,
      code: 'INCOMPATIBLE_SCALES_S',
      reason: `Bloqueado: escalas incompatíveis entre S0 ("${input.s0Scale || 'vazia'}") e S1 ("${input.s1Scale || 'vazia'}").`,
      deltaS: null,
      trajectory: null,
      epistemicWarning: 'Não subtrair escores de escalas ou unidades diferentes.',
    };
  } else if (
    !input.s0SampleRef.trim() ||
    !input.s1SampleRef.trim() ||
    input.s0SampleRef.trim().toLowerCase() !== input.s1SampleRef.trim().toLowerCase()
  ) {
    deltaSBlock = {
      allowed: false,
      code: 'INCOMPATIBLE_REFERENCES_S',
      reason: `Bloqueado: referências/amostras incompatíveis entre S0 ("${input.s0SampleRef || 'vazia'}") e S1 ("${input.s1SampleRef || 'vazia'}").`,
      deltaS: null,
      trajectory: null,
      epistemicWarning: 'S0 e S1 devem referir-se à mesma amostra e população-alvo.',
    };
  } else {
    const deltaS = input.s0 - input.s1;
    let trajectory: 'PERSISTENCIA' | 'DESAPARECIMENTO' | 'AUMENTO';
    let epistemicWarning: string;
    if (Math.abs(deltaS) < 1e-9) {
      trajectory = 'PERSISTENCIA';
      epistemicWarning =
        'Persistência (S1 ≈ S0) pode sugerir robustez ao ajuste específico, mas não identifica causa isoladamente.';
    } else if (deltaS > 0) {
      trajectory = 'DESAPARECIMENTO';
      epistemicWarning =
        'Redução/desaparecimento (S1 < S0) pode refletir explicação pelo ajuste OU mascaramento indevido; não prova causa isoladamente.';
    } else {
      trajectory = 'AUMENTO';
      epistemicWarning =
        'Aumento (S1 > S0) pode indicar revelação de sinal antes oculto OU artefato/colisor introduzido pelo ajuste; não identifica causa isoladamente.';
    }
    deltaSBlock = {
      allowed: true,
      code: 'OK',
      reason: `Escala "${input.s0Scale}" e amostra "${input.s0SampleRef}" compatíveis.`,
      deltaS,
      trajectory,
      epistemicWarning,
    };
  }

  // 2. ΔC = C0 - C1 e redução relativa (C0 - C1) / C0
  let deltaCBlock: DeltaCBlockResult;
  if (!input.cComparableReference) {
    deltaCBlock = {
      allowed: false,
      code: 'INCOMPATIBLE_C_REFERENCE',
      reason: 'Bloqueado: C0 e C1 exigem referência, população e limiar comparáveis.',
      absoluteReduction: null,
      absoluteReductionPp: null,
      relativeReductionPct: null,
      relativeReductionBlockedReason: 'Referência incompatível.',
      epistemicWarning: 'Redução de erro classificatório não demonstra redução de confundimento causal.',
    };
  } else if (!isFiniteNum(input.c0) || !isFiniteNum(input.c1) || input.c0 < 0 || input.c0 > 1 || input.c1 < 0 || input.c1 > 1) {
    deltaCBlock = {
      allowed: false,
      code: 'DOMAIN_C',
      reason: 'Bloqueado: C0 e C1 devem ser proporções finitas no intervalo [0, 1].',
      absoluteReduction: null,
      absoluteReductionPp: null,
      relativeReductionPct: null,
      relativeReductionBlockedReason: 'Domínio inválido para C0/C1.',
      epistemicWarning: 'Redução de erro classificatório não demonstra redução de confundimento causal.',
    };
  } else {
    const absoluteReduction = input.c0 - input.c1;
    const absoluteReductionPp = absoluteReduction * 100;
    const relativeReductionPct = input.c0 === 0 ? null : (absoluteReduction / input.c0) * 100;
    const relativeReductionBlockedReason =
      input.c0 === 0
        ? 'Indefinido: denominador C0 = 0 impede o cálculo da redução relativa (ΔC / C0); não imputado como zero.'
        : null;
    deltaCBlock = {
      allowed: true,
      code: 'OK',
      reason: `Comparação no limiar/referência "${input.cThresholdLabel || 'declarado'}".`,
      absoluteReduction,
      absoluteReductionPp,
      relativeReductionPct,
      relativeReductionBlockedReason,
      epistemicWarning:
        'Redução de erro classificatório ΔC NÃO demonstra redução de confundimento causal; no exemplo sintético τ=0,40 (24,40% → 13%), C1 é valor ilustrativo, não observado.',
    };
  }

  // 3. Índice candidato T_B = 1 - |B1| / |B0|
  let biasIndexBlock: BiasIndexTBResult;
  const singleEstimateWarning =
    input.biasEstimationBasis === 'SINGLE_ESTIMATE_ERROR'
      ? 'ATENÇÃO: Para uma única estimativa isolada, θ̂ − θ* é erro de estimação, NÃO necessariamente viés estatístico B_j = E[θ̂_j] − θ*.'
      : null;

  if (!input.hasIdentifiedReference) {
    biasIndexBlock = {
      allowed: false,
      code: 'NO_IDENTIFIED_REFERENCE',
      reason: 'Bloqueado: sem referência causal identificada (θ* em simulação ou desenho válido), não calcular T_B.',
      tB: null,
      interpretation: null,
      candidateStatus: 'INDICE_CANDIDATO_NAO_VALIDADO',
      singleEstimateWarning,
    };
  } else if (!input.biasesComparable) {
    biasIndexBlock = {
      allowed: false,
      code: 'INCOMPATIBLE_BIASES',
      reason: 'Bloqueado: B0 e B1 não são comparáveis (escala, estimando ou referência divergentes).',
      tB: null,
      interpretation: null,
      candidateStatus: 'INDICE_CANDIDATO_NAO_VALIDADO',
      singleEstimateWarning,
    };
  } else if (!isFiniteNum(input.b0) || !isFiniteNum(input.b1)) {
    biasIndexBlock = {
      allowed: false,
      code: 'NON_FINITE_B',
      reason: 'Bloqueado: B0 e B1 devem ser numéricos finitos.',
      tB: null,
      interpretation: null,
      candidateStatus: 'INDICE_CANDIDATO_NAO_VALIDADO',
      singleEstimateWarning,
    };
  } else if (input.b0 === 0) {
    biasIndexBlock = {
      allowed: false,
      code: 'ZERO_B0',
      reason: 'Bloqueado: B0 = 0 torna o denominador |B0| nulo; T_B = 1 − |B1|/|B0| é indefinido.',
      tB: null,
      interpretation: null,
      candidateStatus: 'INDICE_CANDIDATO_NAO_VALIDADO',
      singleEstimateWarning,
    };
  } else {
    const tB = 1 - Math.abs(input.b1) / Math.abs(input.b0);
    let interpretation: string;
    if (Math.abs(tB - 1) < 1e-12) {
      interpretation = 'T_B = 1: eliminação do viés absoluto em relação à referência identificada.';
    } else if (Math.abs(tB) < 1e-12) {
      interpretation = 'T_B = 0: ausência de redução do viés absoluto frente à referência.';
    } else if (tB < 0) {
      interpretation = 'T_B < 0: PIORA — o módulo do viés aumentou após o procedimento (|B1| > |B0|).';
    } else {
      interpretation = `0 < T_B < 1: redução parcial de ${(tB * 100).toFixed(2)}% do viés absoluto frente à referência (índice candidato não validado).`;
    }
    biasIndexBlock = {
      allowed: true,
      code: 'OK',
      reason:
        input.biasEstimationBasis === 'SIMULATION_EXPECTED_BIAS'
          ? 'Referência de simulação θ* declarada: B_j = E[θ̂_j] − θ*.'
          : 'Referência identificada em estimativa isolada (erro θ̂ − θ*, distinto de viés esperado E[θ̂] − θ*).',
      tB,
      interpretation,
      candidateStatus: 'INDICE_CANDIDATO_NAO_VALIDADO',
      singleEstimateWarning,
    };
  }

  // 4. Vetor 8D preservado + Índice ponderado condicional Σ w_j c_j
  const dims = input.dimensions;
  const verifiedCount = dims.filter((d) => d.value !== null && isFiniteNum(d.value)).length;
  const missingCount = dims.length - verifiedCount;
  const allWeightsFiniteNonNeg = dims.every((d) => isFiniteNum(d.weight) && d.weight >= 0);
  const weightSum = allWeightsFiniteNonNeg ? dims.reduce((acc, d) => acc + d.weight, 0) : Number.NaN;

  let weightedIndexAllowed = false;
  let weightedIndexCode = 'BLOCKED';
  let weightedIndexReason = '';
  let weightedIndex: number | null = null;

  if (dims.length !== 8) {
    weightedIndexCode = 'INVALID_DIM_COUNT';
    weightedIndexReason = 'Exigem-se exatamente as 8 dimensões documentais preservadas no vetor.';
  } else if (!allWeightsFiniteNonNeg) {
    weightedIndexCode = 'INVALID_WEIGHTS';
    weightedIndexReason = 'Bloqueado: todos os pesos w_j devem ser finitos e não negativos (w_j ≥ 0).';
  } else if (Math.abs(weightSum - 1) > 1e-6) {
    weightedIndexCode = 'WEIGHT_SUM_NOT_ONE';
    weightedIndexReason = `Bloqueado: a soma dos pesos é ${weightSum.toFixed(4)} ≠ 1,0000. Pesos válidos exigem w_j ≥ 0 e Σ w_j = 1.`;
  } else if (!input.normalizationJustified) {
    weightedIndexCode = 'NORMALIZATION_NOT_JUSTIFIED';
    weightedIndexReason =
      'Bloqueado: índice composto Σ w_j c_j só pode ser calculado com normalização e comparabilidade de unidades explicitamente justificadas.';
  } else {
    const missingWeighted = dims.filter((d) => d.weight > 0 && (d.value === null || !isFiniteNum(d.value)));
    if (missingWeighted.length > 0) {
      weightedIndexCode = 'MISSING_DIMENSION_NOT_ZERO';
      weightedIndexReason = `Bloqueado: dimensões ausentes/não verificadas com peso > 0 (${missingWeighted.map((d) => d.label).join(', ')}). Ausência NÃO é substituída por zero.`;
    } else {
      const outOfNormalizedRange = dims.filter(
        (d) => d.weight > 0 && d.value !== null && (d.value < 0 || d.value > 1)
      );
      if (outOfNormalizedRange.length > 0) {
        weightedIndexCode = 'UNNORMALIZED_DIMENSION_VALUE';
        weightedIndexReason = `Bloqueado: valores fora do intervalo normalizado [0, 1] em ${outOfNormalizedRange.map((d) => d.label).join(', ')}.`;
      } else {
        weightedIndex = dims.reduce((acc, d) => acc + (d.weight > 0 && d.value !== null ? d.weight * d.value : 0), 0);
        weightedIndexAllowed = true;
        weightedIndexCode = 'OK';
        weightedIndexReason =
          'Índice composto candidato calculado sob normalização justificada e vetor completo para todos os pesos ativos (não substitui o vetor 8D).';
      }
    }
  }

  return {
    deltaSBlock,
    deltaCBlock,
    biasIndexBlock,
    dimensionsBlock: {
      dimensionsPreserved: dims,
      verifiedCount,
      missingCount,
      weightSum,
      weightedIndexAllowed,
      weightedIndexCode,
      weightedIndexReason,
      weightedIndex,
    },
  };
}

// ---------------------------------------------------------------------------
// 2. Viés por Variável Omitida (§6: β̃ = β + γ Cov(A,Z)/Var(A) e MSE = Var + Bias²)
// ---------------------------------------------------------------------------

export interface OmittedVariableBiasInput {
  betaTrue: number;
  gammaZ: number;
  covAZ: number;
  varA: number;
  estimatorVariance?: number;
}

export interface OmittedVariableBiasResult {
  betaTrue: number;
  gammaZ: number;
  covRatio: number;
  omittedBias: number;
  betaApparent: number;
  signInverted: boolean;
  mse: number | null;
}

export function evaluateOmittedVariableBias(
  input: OmittedVariableBiasInput
): CalcResult<OmittedVariableBiasResult> {
  const { betaTrue, gammaZ, covAZ, varA, estimatorVariance = 0 } = input;
  if (![betaTrue, gammaZ, covAZ, varA, estimatorVariance].every(isFiniteNum)) {
    return { ok: false, code: 'NON_FINITE', reason: 'Todos os parâmetros do modelo linear devem ser finitos.' };
  }
  if (varA <= 0) {
    return {
      ok: false,
      code: 'ZERO_OR_NEG_VAR_A',
      reason: 'Indefinido: Var(A) deve ser estritamente positiva para definir Cov(A,Z)/Var(A).',
    };
  }
  if (estimatorVariance < 0) {
    return {
      ok: false,
      code: 'NEG_ESTIMATOR_VAR',
      reason: 'Variância do estimador Var(θ̂) não pode ser negativa.',
    };
  }

  const covRatio = covAZ / varA;
  const omittedBias = gammaZ * covRatio;
  const betaApparent = betaTrue + omittedBias;
  const signInverted = (betaTrue > 0 && betaApparent < 0) || (betaTrue < 0 && betaApparent > 0);
  const mse = estimatorVariance + omittedBias * omittedBias;

  if (![covRatio, omittedBias, betaApparent, mse].every(isFiniteNum)) {
    return { ok: false, code: 'OVERFLOW', reason: 'Estouro numérico no cálculo de viés omitido.' };
  }

  return {
    ok: true,
    value: {
      betaTrue,
      gammaZ,
      covRatio,
      omittedBias,
      betaApparent,
      signInverted,
      mse,
    },
  };
}

// ---------------------------------------------------------------------------
// 3. Decomposição D_obs = ATT + B (§6)
// ---------------------------------------------------------------------------

export function evaluateDobsDecomposition(
  dObs: number,
  biasB: number | null
): CalcResult<{ dObs: number; biasB: number | null; att: number | null; identified: boolean; note: string }> {
  if (!isFiniteNum(dObs)) {
    return { ok: false, code: 'NON_FINITE', reason: 'D_obs deve ser numérico finito.' };
  }
  if (biasB === null) {
    return {
      ok: true,
      value: {
        dObs,
        biasB: null,
        att: null,
        identified: false,
        note: 'B = E[Y(0)|A=1] − E[Y(0)|A=0] é desconhecido: a diferença bruta D_obs não determina ATT.',
      },
    };
  }
  if (!isFiniteNum(biasB)) {
    return { ok: false, code: 'NON_FINITE', reason: 'Viés basal B deve ser finito ou ausente (desconhecido).' };
  }
  return {
    ok: true,
    value: {
      dObs,
      biasB,
      att: dObs - biasB,
      identified: true,
      note: 'Sob consistência e B conhecido/identificado, ATT = D_obs − B.',
    },
  };
}

// ---------------------------------------------------------------------------
// 4. Guarda de Domínio do E-value (§7.1: bloqueia AUC, RESÍDUO, ESCORE)
// ---------------------------------------------------------------------------

export type EValueMetricKind = 'RR' | 'AUC' | 'RESIDUO' | 'SCORE';

export function evaluateEValueWithMetricGuard(
  metricKind: EValueMetricKind,
  value: number
): CalcResult<{ metricKind: 'RR'; rr: number; eValue: number; warning: string }> {
  if (metricKind !== 'RR') {
    return {
      ok: false,
      code: `FORBIDDEN_METRIC_${metricKind}`,
      reason: `Bloqueado: E-value não pode ser aplicado diretamente a ${metricKind}. A fórmula RR + √(RR(RR−1)) exige razão de risco RR ≥ 1 sob interpretação causal específica.`,
    };
  }
  const res = evaluateEValue(value);
  if (!res.ok) return res;
  return {
    ok: true,
    value: {
      metricKind: 'RR',
      rr: res.value.rr,
      eValue: res.value.eValue,
      warning: 'Medida de sensibilidade sob interpretação específica, não teste de ausência de confundimento.',
    },
  };
}

// ---------------------------------------------------------------------------
// 5. Comparação de Perda Pré-Especificada E[L(M_L)] < E[L(M_0)] (§13)
// ---------------------------------------------------------------------------

export interface LossComparisonInput {
  expectedLossM0: number;
  expectedLossML: number;
  prespecifiedBenefitMargin: number;
  isIndependentRealData: boolean;
}

export interface LossComparisonResult {
  lossReduction: number;
  verdict: 'CANDIDATO_SUPERA_MARGEM' | 'REFUTADO_SEM_BENEFICIO_RELEVANTE' | 'REFUTADO_PIORA';
  empiricalStatus: 'VALIDACAO_EMPIRICA_NAO_EXECUTADA' | 'CANDIDATO_EM_DADOS_INDEPENDENTES';
  note: string;
}

export function evaluateLossComparisonM0ML(
  input: LossComparisonInput
): CalcResult<LossComparisonResult> {
  const { expectedLossM0, expectedLossML, prespecifiedBenefitMargin, isIndependentRealData } = input;
  if (![expectedLossM0, expectedLossML, prespecifiedBenefitMargin].every(isFiniteNum)) {
    return { ok: false, code: 'NON_FINITE', reason: 'Perdas esperadas e margem devem ser finitas.' };
  }
  if (expectedLossM0 < 0 || expectedLossML < 0 || prespecifiedBenefitMargin < 0) {
    return { ok: false, code: 'NEGATIVE_LOSS_OR_MARGIN', reason: 'Perdas e margem mínima de benefício devem ser ≥ 0.' };
  }
  const lossReduction = expectedLossM0 - expectedLossML;
  let verdict: LossComparisonResult['verdict'];
  let note: string;
  if (lossReduction < 0) {
    verdict = 'REFUTADO_PIORA';
    note = 'Refutador acionado: E[L(M_L)] > E[L(M_0)] (piora da perda esperada em relação ao baseline M0).';
  } else if (lossReduction <= prespecifiedBenefitMargin) {
    verdict = 'REFUTADO_SEM_BENEFICIO_RELEVANTE';
    note = 'Refutador acionado: redução de perda não supera a margem pré-especificada de benefício relevante.';
  } else {
    verdict = 'CANDIDATO_SUPERA_MARGEM';
    note = 'E[L(M_L)] < E[L(M_0)] além da margem pré-especificada; requer validação externa, ablação M0–M6 e revisão humana.';
  }
  return {
    ok: true,
    value: {
      lossReduction,
      verdict,
      empiricalStatus: isIndependentRealData
        ? 'CANDIDATO_EM_DADOS_INDEPENDENTES'
        : 'VALIDACAO_EMPIRICA_NAO_EXECUTADA',
      note,
    },
  };
}

// ---------------------------------------------------------------------------
// 6. Exemplo Hipotético de Dor PICS (§11: 8 → 3, melhora 5, esperada 2, resíduo +3)
// ---------------------------------------------------------------------------

export function evaluatePainResidualExample(
  painInitial = 8,
  painFinal = 3,
  expectedImprovement = 2
): CalcResult<{
  observedImprovement: number;
  residualImprovementScale: number;
  expectedFinalPain: number;
  residualFinalPainScale: number;
  causalNote: string;
}> {
  if (![painInitial, painFinal, expectedImprovement].every(isFiniteNum)) {
    return { ok: false, code: 'NON_FINITE', reason: 'Valores de dor devem ser numéricos finitos.' };
  }
  if (painInitial < 0 || painInitial > 10 || painFinal < 0 || painFinal > 10) {
    return { ok: false, code: 'DOMAIN_PAIN_SCALE', reason: 'Escala de dor deve estar em [0, 10].' };
  }
  const observedImprovement = painInitial - painFinal;
  const residualImprovementScale = observedImprovement - expectedImprovement;
  const expectedFinalPain = painInitial - expectedImprovement;
  const residualFinalPainScale = painFinal - expectedFinalPain; // = -residualImprovementScale
  return {
    ok: true,
    value: {
      observedImprovement,
      residualImprovementScale,
      expectedFinalPain,
      residualFinalPainScale,
      causalNote:
        'Exemplo clínico hipotético: o sinal do resíduo inverte entre escala de melhora (+3) e escala de dor final (−3). Não atribuir efeito individual à PIC sem identificação.',
    },
  };
}
