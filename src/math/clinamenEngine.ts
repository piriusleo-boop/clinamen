/**
 * LVCRETIVS — Motor Matemático, Fenomenológico e Operacional do Módulo CLINAMEN
 * Reutiliza funções base de lvcretivsMath.ts sem duplicação.
 * Governança fail-closed: rejeita rótulos inválidos, denominadores nulos, ausência de referência e não-finitos.
 */

import type { EpistemicState } from './causalDagAndGate';
import {
  evaluateConfusionMatrix,
  evaluatePicsSeries,
  evaluateQuadraticConfusion,
  type CalcResult,
} from './lvcretivsMath';

export { evaluateConfusionMatrix, evaluatePicsSeries, evaluateQuadraticConfusion };

// ---------------------------------------------------------------------------
// 1. Contrato de Dado d=(v,s,t,u,p,c), Granularidade, RAW Imutável e Derivados
// ---------------------------------------------------------------------------

export type DataGranularity = 'linha' | 'evento' | 'individuo' | 'unidade' | 'periodo';

export interface DataRecord6Attr {
  id: string;
  valor: number | null;
  isMissing: boolean;
  significado: string;
  tempo: string;
  unidade: string;
  proveniencia: string;
  contexto: string;
  granularidade: DataGranularity;
}

export interface DataTransformRecord {
  id: string;
  sourceRecordId: string;
  ruleName: string;
  version: string;
  computedValue: number | null;
  preservedMissing: boolean;
  note: string;
  timestampIso: string;
}

export function validateDataRecord6Attr(input: Omit<DataRecord6Attr, 'isMissing'>): CalcResult<DataRecord6Attr> {
  if (!input.id.trim()) {
    return { ok: false, code: 'EMPTY_ID', reason: 'Identificador do registro é obrigatório.' };
  }
  if (!input.significado.trim() || !input.tempo.trim() || !input.unidade.trim() || !input.proveniencia.trim() || !input.contexto.trim()) {
    return {
      ok: false,
      code: 'INCOMPLETE_CONTRACT_6ATTR',
      reason: 'Todos os 6 atributos de d = (valor, significado, tempo, unidade, proveniência, contexto) devem estar preenchidos (use valor null para ausente).',
    };
  }
  if (input.valor !== null && !Number.isFinite(input.valor)) {
    return { ok: false, code: 'NON_FINITE_VALUE', reason: 'Valor numérico de d deve ser finito ou null (ausente).' };
  }
  return {
    ok: true,
    value: {
      ...input,
      isMissing: input.valor === null,
    },
  };
}

export function applyImmutableTransform(
  raw: DataRecord6Attr,
  ruleName: string,
  version: string,
  scaleFactor: number,
  nowIso = new Date().toISOString()
): CalcResult<DataTransformRecord> {
  if (!ruleName.trim() || !version.trim()) {
    return { ok: false, code: 'MISSING_TRANSFORM_META', reason: 'Regra e versão da transformação são obrigatórias.' };
  }
  if (!Number.isFinite(scaleFactor)) {
    return { ok: false, code: 'INVALID_SCALE', reason: 'Fator de escala deve ser finito.' };
  }
  // NULL != 0: valor ausente jamais é convertido silenciosamente para zero
  if (raw.isMissing || raw.valor === null) {
    return {
      ok: true,
      value: {
        id: `tr-${raw.id}-${version}`,
        sourceRecordId: raw.id,
        ruleName,
        version,
        computedValue: null,
        preservedMissing: true,
        note: 'Dado bruto ausente (NULL) preservado na transformação derivada sem coerção a zero.',
        timestampIso: nowIso,
      },
    };
  }
  const computedValue = raw.valor * scaleFactor;
  if (!Number.isFinite(computedValue)) {
    return { ok: false, code: 'NUMERIC_OVERFLOW', reason: 'Estouro numérico na transformação derivada.' };
  }
  return {
    ok: true,
    value: {
      id: `tr-${raw.id}-${version}`,
      sourceRecordId: raw.id,
      ruleName,
      version,
      computedValue,
      preservedMissing: false,
      note: `Derivado de ${raw.id} (${raw.valor} × ${scaleFactor} em ${raw.unidade}) preservando registro bruto imutável.`,
      timestampIso: nowIso,
    },
  };
}

// ---------------------------------------------------------------------------
// 2. Modelo Observacional X_t = M_t(F_t) + ε_t & Clinamen Analítico δ
// ---------------------------------------------------------------------------

export interface ObservationalSimParams {
  phenomenonSeries: number[];
  gain: number;
  offset: number;
  lagSteps: number;
  censorFloor: number | null;
  noiseSeries: number[];
}

export interface ObservationalSimPoint {
  t: number;
  fVal: number;
  mediatedVal: number | null;
  noiseVal: number;
  xObserved: number | null;
  censored: boolean;
}

export interface ObservationalSimResult {
  points: ObservationalSimPoint[];
  provenanceLabel: 'SINTÉTICO';
  identifiabilityWarning: string;
}

export function simulateObservationalModel(params: ObservationalSimParams): CalcResult<ObservationalSimResult> {
  const { phenomenonSeries, gain, offset, lagSteps, censorFloor, noiseSeries } = params;
  if (phenomenonSeries.length === 0 || phenomenonSeries.length !== noiseSeries.length) {
    return { ok: false, code: 'SERIES_LENGTH', reason: 'Séries F_t e ε_t devem ter o mesmo tamanho positivo.' };
  }
  if (!Number.isFinite(gain) || !Number.isFinite(offset) || !Number.isInteger(lagSteps) || lagSteps < 0) {
    return { ok: false, code: 'INVALID_MEDIATION_PARAMS', reason: 'Ganho, deslocamento e atraso (inteiro >= 0) devem ser válidos.' };
  }
  if (phenomenonSeries.some((v) => !Number.isFinite(v)) || noiseSeries.some((v) => !Number.isFinite(v))) {
    return { ok: false, code: 'NON_FINITE_SERIES', reason: 'Todos os valores de F_t e ε_t devem ser finitos.' };
  }

  const points: ObservationalSimPoint[] = phenomenonSeries.map((_, t) => {
    const srcIdx = t - lagSteps;
    if (srcIdx < 0) {
      return {
        t,
        fVal: phenomenonSeries[t],
        mediatedVal: null,
        noiseVal: noiseSeries[t],
        xObserved: null,
        censored: false,
      };
    }
    const rawMed = gain * phenomenonSeries[srcIdx] + offset;
    const isCensored = censorFloor !== null && Number.isFinite(censorFloor) && rawMed < censorFloor;
    if (isCensored) {
      return {
        t,
        fVal: phenomenonSeries[t],
        mediatedVal: null,
        noiseVal: noiseSeries[t],
        xObserved: null,
        censored: true,
      };
    }
    return {
      t,
      fVal: phenomenonSeries[t],
      mediatedVal: rawMed,
      noiseVal: noiseSeries[t],
      xObserved: rawMed + noiseSeries[t],
      censored: false,
    };
  });

  return {
    ok: true,
    value: {
      points,
      provenanceLabel: 'SINTÉTICO',
      identifiabilityWarning:
        'Apenas simulação sintética direcional F, M, ε → X. Não estima F nem M a partir de X sem premissas identificadoras explícitas (ex.: ganho=2, F=5 produz o mesmo sinal mediado que ganho=1, F=10).',
    },
  };
}

export interface ClinamenDeltaInput {
  observed: number | null;
  expected: number | null;
  referenceLabel: string;
  unit: string;
  period: string;
  estimationMethod: string;
}

export interface ClinamenDeltaResult {
  observed: number;
  expected: number;
  delta: number;
  relativePct: number | null;
  sign: 'POSITIVO' | 'NEGATIVO' | 'NULO';
  unit: string;
  referenceLabel: string;
  period: string;
  estimationMethod: string;
  interpretationLimit: string;
}

export function evaluateAnalyticClinamen(input: ClinamenDeltaInput): CalcResult<ClinamenDeltaResult> {
  if (!input.referenceLabel.trim()) {
    return {
      ok: false,
      code: 'MISSING_REFERENCE',
      reason: 'Bloqueado: clinamen analítico δ exige referência explícita antes do cálculo.',
    };
  }
  if (!input.unit.trim() || !input.period.trim() || !input.estimationMethod.trim()) {
    return {
      ok: false,
      code: 'MISSING_CLINAMEN_META',
      reason: 'Bloqueado: unidade, período e método de estimação são obrigatórios para calcular δ = observado − esperado.',
    };
  }
  if (input.observed === null || input.expected === null) {
    return {
      ok: false,
      code: 'MISSING_VALUE',
      reason: 'Bloqueado: valor observado ou esperado ausente (NULL); ausência não é convertida em zero.',
    };
  }
  if (!Number.isFinite(input.observed) || !Number.isFinite(input.expected)) {
    return { ok: false, code: 'NON_FINITE', reason: 'Observado e esperado devem ser números finitos.' };
  }

  const delta = input.observed - input.expected;
  const relativePct = input.expected !== 0 ? (delta / Math.abs(input.expected)) * 100 : null;
  const sign: ClinamenDeltaResult['sign'] = delta > 0 ? 'POSITIVO' : delta < 0 ? 'NEGATIVO' : 'NULO';

  return {
    ok: true,
    value: {
      observed: input.observed,
      expected: input.expected,
      delta,
      relativePct,
      sign,
      unit: input.unit.trim(),
      referenceLabel: input.referenceLabel.trim(),
      period: input.period.trim(),
      estimationMethod: input.estimationMethod.trim(),
      interpretationLimit:
        'Clinamen δ = observado − esperado NÃO equivale automaticamente a erro, fraude, efeito causal ou anomalia substantiva.',
    },
  };
}

// ---------------------------------------------------------------------------
// 3. Fluxo Operacional de 10 Etapas do Apêndice A §6 (Com Invalidação à Jusante)
// ---------------------------------------------------------------------------

export type ClinamenStageOpStatus = 'PENDENTE' | 'CONCLUIDA' | 'BLOQUEADA' | 'INVALIDADA_MONTANTE';

export interface ClinamenWorkflowStage {
  stageNumber: number; // 1..10
  id: string;
  name: string;
  inputs: string;
  procedure: string;
  output: string;
  logicalNexus: string;
  blockCondition: string;
  evidence: string;
  epistemicState: EpistemicState;
  status: ClinamenStageOpStatus;
  humanReviewed: boolean;
  version: number;
  lastUpdatedIso: string;
}

export interface ClinamenWorkflowHistoryItem {
  version: number;
  timestampIso: string;
  stageNumber: number;
  action: string;
  invalidatedDownstream: number[];
}

export interface ClinamenWorkflowState {
  workflowVersion: number;
  stages: ClinamenWorkflowStage[];
  history: ClinamenWorkflowHistoryItem[];
}

export const INITIAL_CLINAMEN_10_STAGES: Omit<ClinamenWorkflowStage, 'version' | 'lastUpdatedIso'>[] = [
  {
    stageNumber: 1,
    id: 'CL01',
    name: '1. Delimitação fenomenológica',
    inputs: 'Pergunta investigativa, população, fenômeno-alvo e janela temporal.',
    procedure: 'Separar fenômeno real F_t de manifestações, registros administrativos e decisões pretendidas.',
    output: 'Contrato fenomenológico com referente, unidade e escopo delimitado.',
    logicalNexus: 'Não atribuir ao fenômeno o que ainda não foi delimitado frente à mediação.',
    blockCondition: 'Referente indefinido ou confusão entre procedimento e pessoa.',
    evidence: 'Escopo delimitado em Apêndice A §1 e §4 (uso exploratório/metodológico).',
    epistemicState: 'OBSERVADO',
    status: 'CONCLUIDA',
    humanReviewed: false,
  },
  {
    stageNumber: 2,
    id: 'CL02',
    name: '2. Decomposição elementar',
    inputs: 'Esquemas, dicionários de dados e registros brutos.',
    procedure: 'Estruturar d = (valor, significado, tempo, unidade, proveniência, contexto) e fixar granularidade.',
    output: 'Camada RAW imutável com separação explícita de ausente (NULL ≠ 0).',
    logicalNexus: 'Comparações exigem granularidade homogênea e linhagem de entrada preservada.',
    blockCondition: 'Granularidade ambígua ou coerção de ausência em zero.',
    evidence: 'Contrato de 6 atributos formalizado com preservação de NULL.',
    epistemicState: 'OBSERVADO',
    status: 'CONCLUIDA',
    humanReviewed: false,
  },
  {
    stageNumber: 3,
    id: 'CL03',
    name: '3. Reconstrução da mediação',
    inputs: 'Instrumentos, formulários, sensores, software e regras de captura.',
    procedure: 'Documentar cadeia fenômeno → manifestação → instrumento → registro e modelo X_t = M_t(F_t) + ε_t.',
    output: 'Mapa de mediação instrumental M_t e defasagens conhecidas.',
    logicalNexus: 'Mudança em X pode originar-se em M_t e não em F_t.',
    blockCondition: 'Instrumento, versão ou regra de captura não documentados.',
    evidence: 'Cadeia de 6 elos e simulador F/M/ε configurados sem inversão automática.',
    epistemicState: 'OBSERVADO',
    status: 'CONCLUIDA',
    humanReviewed: false,
  },
  {
    stageNumber: 4,
    id: 'CL04',
    name: '4. Validação semântica',
    inputs: 'Camada RAW e dicionário histórico de códigos/unidades.',
    procedure: 'Verificar compatibilidade conceitual, mudanças de classificação, duplicidades e transformações versionadas.',
    output: 'Camada harmonizada com máscara de ausências e registros semânticos.',
    logicalNexus: 'Cálculo exato sobre definições incompatíveis produz artefato numérico.',
    blockCondition: 'Incompatibilidade semântica ou alteração não mapeada de código.',
    evidence: 'Validação de contrato d e reconciliação de ausências implementadas.',
    epistemicState: 'OBSERVADO',
    status: 'CONCLUIDA',
    humanReviewed: false,
  },
  {
    stageNumber: 5,
    id: 'CL05',
    name: '5. Reconstrução da regularidade',
    inputs: 'Conjunto de referência congelado (treino/histórico compatível).',
    procedure: 'Estimar referência esperada (mediana/MAD, série de base ou modelo) com método e período explícitos.',
    output: 'Modelo de regularidade esperado com unidade e período declarados.',
    logicalNexus: 'Desvio só existe frente a referência explicitada e sem vazamento futuro.',
    blockCondition: 'Referência ausente, vazada ou MAD = 0 sem regra alternativa.',
    evidence: 'Parâmetros de referência definidos para cenários sintéticos e série PICS.',
    epistemicState: 'CALCULADO',
    status: 'PENDENTE',
    humanReviewed: false,
  },
  {
    stageNumber: 6,
    id: 'CL06',
    name: '6. Detecção do clinamen',
    inputs: 'Observações X e valores esperados sob referência congelada.',
    procedure: 'Calcular δ = observado − esperado e escores candidatos preservando unidade e sinal.',
    output: 'Vetor de desvios candidatos sem rótulo causal prematuro.',
    logicalNexus: 'δ é discrepância descritiva sob modelo, nunca diagnóstico automático de erro/causa.',
    blockCondition: 'Ausência de referência, escala divergente ou denominador nulo.',
    evidence: 'Aguardando execução vinculada à etapa 5 para dados específicos.',
    epistemicState: 'NÃO_VERIFICADO',
    status: 'PENDENTE',
    humanReviewed: false,
  },
  {
    stageNumber: 7,
    id: 'CL07',
    name: '7. Mensuração da confusão',
    inputs: 'Classificações sob limiar τ e padrão de referência válido Y (ou matriz única).',
    procedure: 'Calcular C(τ) = (FP+FN)/N, FPR, FNR, precisão, recall e separar curva empírica de ilustração sintética.',
    output: 'Curva empírica (se houver escore) ou ponto único (se matriz fixa) e análise de custos separada.',
    logicalNexus: 'Sem referência válida não há curva empírica calculável.',
    blockCondition: 'Referência inválida, classe vazia ou tentativa de gerar curva a partir de matriz única.',
    evidence: 'Modo sintético ilustrativo calculado (mínimo 24,36% em τ=0,42); dados reais ausentes.',
    epistemicState: 'NÃO_VERIFICADO',
    status: 'PENDENTE',
    humanReviewed: false,
  },
  {
    stageNumber: 8,
    id: 'CL08',
    name: '8. Investigação multidimensional',
    inputs: 'Desvios candidatos, vetor de 8 dimensões e 10 categorias investigativas.',
    procedure: 'Avaliar cada uma das 8 dimensões sem zerar desconhecidos e registrar hipóteses por categoria.',
    output: 'Perfil multidimensional de confusão + registro investigativo de categorias.',
    logicalNexus: 'Não colapsar incerteza ou dimensões não verificadas em um índice escalar arbitrário.',
    blockCondition: 'Coerção de NÃO_VERIFICADO a zero ou fusão de categoria investigativa com estado epistêmico.',
    evidence: 'Vetor das 8 dimensões e registro qualitativo das 10 categorias estruturados.',
    epistemicState: 'NÃO_VERIFICADO',
    status: 'PENDENTE',
    humanReviewed: false,
  },
  {
    stageNumber: 9,
    id: 'CL09',
    name: '9. Refutação e parcimônia condicional',
    inputs: 'Hipóteses concorrentes H_E e resultados das dimensões.',
    procedure: 'Executar busca de falsificadores e comparar explicações alternativas; aplicar parcimônia só após suficiência.',
    output: 'Lista de hipóteses refutadas, sobreviventes e explicações indeterminadas preservadas.',
    logicalNexus: 'Compatibilidade com os dados não prova hipótese única; Ockham não corta confundidores essenciais.',
    blockCondition: 'FALSIFIER_SEARCH_NOT_RUN ou simplificação com perda explicativa.',
    evidence: 'ISSUE_CODE ativo: FALSIFIER_SEARCH_NOT_RUN.',
    epistemicState: 'INSUFICIENTE',
    status: 'PENDENTE',
    humanReviewed: false,
  },
  {
    stageNumber: 10,
    id: 'CL10',
    name: '10. Validação e conhecimento',
    inputs: 'Ablação comparativa (4 configurações), holdout independente e revisão humana.',
    procedure: 'Testar ganho em dados independentes com separação temporal/externa e submeter à revisão humana.',
    output: 'Conhecimento provisório calibrado ou bloqueio declarado NÃO_PROCESSADO / INSUFICIENTE.',
    logicalNexus: 'Software e testes locais não conferem validade científica nem autorizam decisão real sem revisão humana.',
    blockCondition: 'Ausência de validação independente em dados reais ou falta de revisão humana.',
    evidence: 'Status operacional: PROCESSAMENTO_INCOMPLETO · HUMAN_REVIEW_REQUIRED.',
    epistemicState: 'INSUFICIENTE',
    status: 'PENDENTE',
    humanReviewed: false,
  },
];

export function createInitialClinamenWorkflow(nowIso = '2026-12-18T11:00:00Z'): ClinamenWorkflowState {
  return {
    workflowVersion: 1,
    stages: INITIAL_CLINAMEN_10_STAGES.map((s) => ({
      ...s,
      version: 1,
      lastUpdatedIso: nowIso,
    })),
    history: [
      {
        version: 1,
        timestampIso: nowIso,
        stageNumber: 1,
        action: 'Inicialização das 10 etapas operacionais do Apêndice A §6.',
        invalidatedDownstream: [],
      },
    ],
  };
}

/**
 * Atualiza uma etapa a montante e invalida automaticamente todas as etapas dependentes à jusante (> stageNumber)
 * que estavam concluídas ou em progresso, exigindo revalidação após alteração upstream.
 */
export function updateClinamenStageWithInvalidation(
  state: ClinamenWorkflowState,
  stageNumber: number,
  patch: Partial<Pick<ClinamenWorkflowStage, 'inputs' | 'procedure' | 'output' | 'evidence' | 'epistemicState' | 'status' | 'humanReviewed'>>,
  actionNote = 'Alteração operacional da etapa',
  nowIso = new Date().toISOString()
): ClinamenWorkflowState {
  const nextVersion = state.workflowVersion + 1;
  const invalidatedDownstream: number[] = [];

  const nextStages = state.stages.map((st) => {
    if (st.stageNumber === stageNumber) {
      return {
        ...st,
        ...patch,
        version: st.version + 1,
        lastUpdatedIso: nowIso,
      };
    }
    if (st.stageNumber > stageNumber && (st.status === 'CONCLUIDA' || st.humanReviewed)) {
      invalidatedDownstream.push(st.stageNumber);
      return {
        ...st,
        status: 'INVALIDADA_MONTANTE' as ClinamenStageOpStatus,
        epistemicState: 'NÃO_VERIFICADO' as EpistemicState,
        humanReviewed: false,
        version: st.version + 1,
        lastUpdatedIso: nowIso,
      };
    }
    return { ...st };
  });

  return {
    workflowVersion: nextVersion,
    stages: nextStages,
    history: [
      ...state.history,
      {
        version: nextVersion,
        timestampIso: nowIso,
        stageNumber,
        action: `${actionNote} na etapa ${stageNumber}`,
        invalidatedDownstream,
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// 4. Curva Empírica C(τ) vs Matriz Única & Vetor de 8 Dimensões (§5)
// ---------------------------------------------------------------------------

export interface LabeledScoreRecord {
  score: number;
  label: unknown; // validado estritamente como 0 | 1 | true | false
}

export interface EmpiricalCurvePoint {
  tau: number;
  tp: number;
  tn: number;
  fp: number;
  fn: number;
  n: number;
  confusionC: number; // (FP+FN)/N
  fpr: number; // FP/(FP+TN)
  fnr: number; // FN/(FN+TP)
  balancedError: number;
  precision: number | null; // TP/(TP+FP) ou null se 0
  recall: number; // TP/(TP+FN)
}

export interface EmpiricalCurveResult {
  rule: '>=' | '>';
  referenceDef: string;
  populationScope: string;
  n: number;
  positiveCount: number;
  negativeCount: number;
  prevalence: number;
  points: EmpiricalCurvePoint[];
}

export function evaluateEmpiricalConfusionCurve(
  records: LabeledScoreRecord[],
  thresholds: number[],
  rule: '>=' | '>',
  referenceDef: string,
  populationScope: string
): CalcResult<EmpiricalCurveResult> {
  if (!referenceDef.trim() || !populationScope.trim()) {
    return {
      ok: false,
      code: 'MISSING_CURVE_CONTRACT',
      reason: 'Curva empírica exige definição explícita da referência Y e escopo da população.',
    };
  }
  if (!Array.isArray(records) || records.length === 0) {
    return { ok: false, code: 'EMPTY_DATASET', reason: 'Conjunto de registros vazio; não é possível calcular C(τ).' };
  }
  if (!Array.isArray(thresholds) || thresholds.length === 0 || thresholds.some((t) => !Number.isFinite(t))) {
    return { ok: false, code: 'INVALID_THRESHOLDS', reason: 'Grade de limiares τ inválida ou vazia.' };
  }

  let positiveCount = 0;
  let negativeCount = 0;
  const cleanRecords: { score: number; y: 0 | 1 }[] = [];

  for (let i = 0; i < records.length; i++) {
    const rec = records[i];
    if (typeof rec.score !== 'number' || !Number.isFinite(rec.score)) {
      return { ok: false, code: 'INVALID_SCORE', reason: `Registro #${i + 1}: escore não finito ou ausente.` };
    }
    let y: 0 | 1;
    if (rec.label === 1 || rec.label === true) {
      y = 1;
      positiveCount += 1;
    } else if (rec.label === 0 || rec.label === false) {
      y = 0;
      negativeCount += 1;
    } else {
      return {
        ok: false,
        code: 'INVALID_LABEL',
        reason: `Registro #${i + 1}: rótulo de referência inválido ("${String(rec.label)}"). Aceitos apenas 0, 1, false ou true.`,
      };
    }
    cleanRecords.push({ score: rec.score, y });
  }

  if (positiveCount === 0 || negativeCount === 0) {
    return {
      ok: false,
      code: 'ZERO_CLASS_DENOM',
      reason: 'Indefinido: ambas as classes (positiva e negativa) são obrigatórias na referência para definir FPR, FNR e curva C(τ).',
    };
  }

  const points: EmpiricalCurvePoint[] = thresholds.map((tau) => {
    let tp = 0;
    let tn = 0;
    let fp = 0;
    let fn = 0;
    for (const r of cleanRecords) {
      const predPositive = rule === '>=' ? r.score >= tau : r.score > tau;
      if (predPositive && r.y === 1) tp += 1;
      else if (predPositive && r.y === 0) fp += 1;
      else if (!predPositive && r.y === 0) tn += 1;
      else fn += 1;
    }
    const n = tp + tn + fp + fn;
    const fpr = fp / (fp + tn);
    const fnr = fn / (fn + tp);
    const confusionC = (fp + fn) / n;
    const balancedError = (fpr + fnr) / 2;
    const precision = tp + fp > 0 ? tp / (tp + fp) : null;
    const recall = tp / (tp + fn);
    return { tau, tp, tn, fp, fn, n, confusionC, fpr, fnr, balancedError, precision, recall };
  });

  return {
    ok: true,
    value: {
      rule,
      referenceDef: referenceDef.trim(),
      populationScope: populationScope.trim(),
      n: cleanRecords.length,
      positiveCount,
      negativeCount,
      prevalence: positiveCount / cleanRecords.length,
      points,
    },
  };
}

export type ConfusionDimensionId =
  | 'semantica'
  | 'ontologica'
  | 'instrumental'
  | 'estatistica'
  | 'classificatoria'
  | 'causal'
  | 'temporal'
  | 'epistemologica';

export interface ConfusionDimensionEntry {
  id: ConfusionDimensionId;
  name: string;
  measure: number | null; // null quando desconhecido/não verificado (NÃO virar 0)
  unit: string;
  evidence: string;
  assumption: string;
  epistemicState: EpistemicState;
  limitation: string;
}

export interface DimensionAggregationContract {
  declared: boolean;
  normalized: boolean;
  weights: Record<ConfusionDimensionId, number>;
}

export interface Vector8EvalResult {
  dimensions: ConfusionDimensionEntry[];
  verifiedCount: number;
  unverifiedIds: ConfusionDimensionId[];
  aggregateScore: number | null;
  aggregationStatus: 'NAO_AGREGADO_POR_PADRAO' | 'BLOQUEADO_SEM_CONTRATO' | 'BLOQUEADO_DIMENSAO_AUSENTE' | 'AGREGADO_SOB_CONTRATO';
  aggregationMessage: string;
}

export const INITIAL_CONFUSION_DIMENSIONS_8: ConfusionDimensionEntry[] = [
  {
    id: 'semantica',
    name: '1. Semântica',
    measure: null,
    unit: 'Proporção de incompatibilidades conceituais',
    evidence: 'Auditoria documental de códigos, definições e granularidade pendente.',
    assumption: 'Dicionário único e estável entre fontes comparadas.',
    epistemicState: 'NÃO_VERIFICADO',
    limitation: 'Ausência de medida não equivale a zero conflito semântico.',
  },
  {
    id: 'ontologica',
    name: '2. Ontológica',
    measure: null,
    unit: 'Taxa de discordância de identidade de entidade',
    evidence: 'Separação entre procedimento, evento e usuário único ainda sem microdados.',
    assumption: 'Chave de entidade identificável no universo fechado.',
    epistemicState: 'NÃO_VERIFICADO',
    limitation: 'No caso PICS, procedimentos agregados não identificam indivíduos.',
  },
  {
    id: 'instrumental',
    name: '3. Instrumental',
    measure: null,
    unit: 'Erro frente a padrão calibrado',
    evidence: 'Modelo X_t = M_t(F_t) + ε_t operacionalizado em modo sintético.',
    assumption: 'Padrão de calibração independente disponível.',
    epistemicState: 'NÃO_VERIFICADO',
    limitation: 'Sem comparação com instrumento padrão em base real.',
  },
  {
    id: 'estatistica',
    name: '4. Estatística',
    measure: null,
    unit: 'Erro fora da amostra (MAE / RMSE / Brier)',
    evidence: 'Sem ajuste em base empírica independente nesta execução.',
    assumption: 'Regularidade estacionária ou divisão temporal preservada.',
    epistemicState: 'NÃO_VERIFICADO',
    limitation: 'Ajuste em treino ou série agregada de 3 pontos não valida generalização.',
  },
  {
    id: 'classificatoria',
    name: '5. Classificatória',
    measure: 0.2436,
    unit: 'C(τ) = (FP+FN)/N (ilustração sintética em τ=0,42)',
    evidence: 'Modelo sintético FP=0,42(1−t)², FN=0,58t² (mínimo 24,36% em t=0,42).',
    assumption: 'Ilustração quadrática arbitrária; NÃO é curva empírica real.',
    epistemicState: 'CALCULADO',
    limitation: 'Aguarda referência empírica válida para substituir valores ilustrativos.',
  },
  {
    id: 'causal',
    name: '6. Causal',
    measure: null,
    unit: 'Discordância frente a referência causal identificada',
    evidence: 'Sem contrafactual nem confundidores mensurados em base real.',
    assumption: 'Consistência, positividade e intercambialidade condicional.',
    epistemicState: 'INSUFICIENTE',
    limitation: 'Curva C(τ) e séries agregadas não estimam efeito causal.',
  },
  {
    id: 'temporal',
    name: '7. Temporal',
    measure: null,
    unit: 'Proporção de janelas incompatíveis / defasagem t_r−t_e',
    evidence: 'Regimes e portarias 2022–2024 sem auditoria de calendário no sistema fonte.',
    assumption: 'Timestamps de evento, recepção e processamento alinhados.',
    epistemicState: 'NÃO_VERIFICADO',
    limitation: 'Quebras temporais não auditadas simulam anomalias.',
  },
  {
    id: 'epistemologica',
    name: '8. Epistemológica',
    measure: null,
    unit: 'Proporção de alegações sem suporte / com pendências',
    evidence: '3 ISSUE_CODES ativos em Apêndice A §10.',
    assumption: 'Taxonomia fechada TRUTHMODE OCKHAM v3.0 sem autopromoção.',
    epistemicState: 'OBSERVADO',
    limitation: 'Exige revisão humana independente antes de qualquer conclusão decisória.',
  },
];

export function evaluateConfusionDimensions8(
  dimensions: ConfusionDimensionEntry[],
  contract?: DimensionAggregationContract | null
): CalcResult<Vector8EvalResult> {
  if (dimensions.length !== 8) {
    return { ok: false, code: 'VECTOR_LEN', reason: 'O vetor multidimensional de confusão deve conter exatamente 8 dimensões.' };
  }
  const unverifiedIds = dimensions
    .filter((d) => d.measure === null || d.epistemicState === 'NÃO_VERIFICADO' || d.epistemicState === 'INSUFICIENTE')
    .map((d) => d.id);
  const verifiedCount = dimensions.filter((d) => d.measure !== null && Number.isFinite(d.measure)).length;

  if (!contract || !contract.declared) {
    return {
      ok: true,
      value: {
        dimensions,
        verifiedCount,
        unverifiedIds,
        aggregateScore: null,
        aggregationStatus: 'NAO_AGREGADO_POR_PADRAO',
        aggregationMessage:
          'Vetor preservado sem agregação escalar: é proibido zerar dimensões desconhecidas ou agregar sem contrato explícito.',
      },
    };
  }

  if (!contract.normalized) {
    return {
      ok: true,
      value: {
        dimensions,
        verifiedCount,
        unverifiedIds,
        aggregateScore: null,
        aggregationStatus: 'BLOQUEADO_SEM_CONTRATO',
        aggregationMessage: 'Bloqueado: contrato de agregação requer normalização explícita das escalas antes de combinar dimensões.',
      },
    };
  }

  const weightEntries = dimensions.map((d) => contract.weights[d.id] ?? NaN);
  if (weightEntries.some((w) => !Number.isFinite(w) || w < 0)) {
    return { ok: false, code: 'INVALID_WEIGHTS', reason: 'Pesos do contrato de agregação devem ser números finitos não negativos.' };
  }
  const wSum = weightEntries.reduce((acc, w) => acc + w, 0);
  if (Math.abs(wSum - 1) > 1e-6) {
    return { ok: false, code: 'WEIGHTS_SUM', reason: 'Pesos do contrato de agregação precisam somar exatamente 1.0.' };
  }

  // Se qualquer dimensão com peso > 0 estiver com valor null ou não verificada/insuficiente, bloqueia agregação!
  const missingWeighted = dimensions.filter(
    (d) =>
      (contract.weights[d.id] ?? 0) > 0 &&
      (d.measure === null || !Number.isFinite(d.measure) || d.epistemicState === 'NÃO_VERIFICADO' || d.epistemicState === 'INSUFICIENTE')
  );
  if (missingWeighted.length > 0) {
    return {
      ok: true,
      value: {
        dimensions,
        verifiedCount,
        unverifiedIds,
        aggregateScore: null,
        aggregationStatus: 'BLOQUEADO_DIMENSAO_AUSENTE',
        aggregationMessage: `Bloqueado: dimensões com peso > 0 estão ausentes ou não verificadas (${missingWeighted.map((m) => m.name).join(', ')}). Ausência nunca vira zero.`,
      },
    };
  }

  const aggregateScore = dimensions.reduce(
    (acc, d) => acc + (contract.weights[d.id] ?? 0) * (d.measure ?? 0),
    0
  );

  return {
    ok: true,
    value: {
      dimensions,
      verifiedCount,
      unverifiedIds,
      aggregateScore,
      aggregationStatus: 'AGREGADO_SOB_CONTRATO',
      aggregationMessage: 'Índice agregado calculado exclusivamente sobre dimensões verificadas sob contrato normalizado.',
    },
  };
}

// ---------------------------------------------------------------------------
// 5. Protocolo de Ablação & Métricas Classificatórias (§8)
// ---------------------------------------------------------------------------

export interface BinaryMetricsInput {
  tp: number;
  fp: number;
  tn: number;
  fn: number;
  wFP: number;
  wFN: number;
}

export interface BinaryMetricsResult {
  tp: number;
  fp: number;
  tn: number;
  fn: number;
  n: number;
  precision: number | null;
  recall: number | null;
  fpr: number | null;
  confusionC: number;
  weightedCostPerObs: number;
}

export function evaluateAblationBinaryMetrics(input: BinaryMetricsInput): CalcResult<BinaryMetricsResult> {
  const { tp, fp, tn, fn, wFP, wFN } = input;
  const counts = [tp, fp, tn, fn];
  if (counts.some((c) => !Number.isFinite(c) || c < 0 || !Number.isInteger(c))) {
    return { ok: false, code: 'INVALID_COUNTS', reason: 'Contagens TP, FP, TN e FN devem ser inteiros não negativos.' };
  }
  if (!Number.isFinite(wFP) || !Number.isFinite(wFN) || wFP < 0 || wFN < 0) {
    return { ok: false, code: 'INVALID_COSTS', reason: 'Custos wFP e wFN devem ser finitos e não negativos.' };
  }
  const n = tp + fp + tn + fn;
  if (n <= 0) {
    return { ok: false, code: 'ZERO_DENOM_N', reason: 'Indefinido: denominador total N = TP + FP + TN + FN é zero.' };
  }
  const precision = tp + fp > 0 ? tp / (tp + fp) : null;
  const recall = tp + fn > 0 ? tp / (tp + fn) : null;
  const fpr = fp + tn > 0 ? fp / (fp + tn) : null;
  const confusionC = (fp + fn) / n;
  const weightedCostPerObs = (wFP * fp + wFN * fn) / n;

  return {
    ok: true,
    value: { tp, fp, tn, fn, n, precision, recall, fpr, confusionC, weightedCostPerObs },
  };
}

export interface MulticlassPerClassMetrics {
  className: string;
  tp: number;
  fp: number;
  fn: number;
  support: number;
  precision: number | null;
  recall: number | null;
}

export interface MulticlassMetricsResult {
  n: number;
  overallConfusionC: number;
  aggregationRule: 'macro' | 'weighted';
  perClass: MulticlassPerClassMetrics[];
  aggregatedPrecision: number | null;
  aggregatedRecall: number | null;
}

export function evaluateMulticlassConfusion(
  matrix: number[][],
  classNames: string[],
  aggregationRule: 'macro' | 'weighted'
): CalcResult<MulticlassMetricsResult> {
  const k = matrix.length;
  if (k < 2 || classNames.length !== k) {
    return { ok: false, code: 'INVALID_MULTICLASS_SHAPE', reason: 'Matriz multiclasse deve ser quadrada K×K com K ≥ 2 e nomes correspondentes.' };
  }
  let n = 0;
  let trace = 0;
  for (let r = 0; r < k; r++) {
    if (!Array.isArray(matrix[r]) || matrix[r].length !== k) {
      return { ok: false, code: 'NON_SQUARE_MATRIX', reason: 'Todas as linhas da matriz devem ter comprimento K.' };
    }
    for (let c = 0; c < k; c++) {
      const val = matrix[r][c];
      if (!Number.isFinite(val) || val < 0 || !Number.isInteger(val)) {
        return { ok: false, code: 'INVALID_CELL', reason: 'Todas as células da matriz devem ser inteiros não negativos.' };
      }
      n += val;
      if (r === c) trace += val;
    }
  }
  if (n <= 0) {
    return { ok: false, code: 'EMPTY_MULTICLASS', reason: 'Indefinido: matriz multiclasse tem soma total N = 0.' };
  }

  const perClass: MulticlassPerClassMetrics[] = [];
  for (let i = 0; i < k; i++) {
    const tp = matrix[i][i];
    let support = 0;
    let predTotal = 0;
    for (let j = 0; j < k; j++) {
      support += matrix[i][j];
      predTotal += matrix[j][i];
    }
    const fn = support - tp;
    const fp = predTotal - tp;
    const precision = predTotal > 0 ? tp / predTotal : null;
    const recall = support > 0 ? tp / support : null;
    perClass.push({ className: classNames[i], tp, fp, fn, support, precision, recall });
  }

  const overallConfusionC = 1 - trace / n;

  let aggregatedPrecision: number | null = null;
  let aggregatedRecall: number | null = null;

  if (aggregationRule === 'macro') {
    if (perClass.every((c) => c.precision !== null)) {
      aggregatedPrecision = perClass.reduce((acc, c) => acc + (c.precision ?? 0), 0) / k;
    }
    if (perClass.every((c) => c.recall !== null)) {
      aggregatedRecall = perClass.reduce((acc, c) => acc + (c.recall ?? 0), 0) / k;
    }
  } else {
    if (perClass.every((c) => c.precision !== null || c.support === 0)) {
      aggregatedPrecision = perClass.reduce((acc, c) => acc + (c.precision ?? 0) * (c.support / n), 0);
    }
    if (perClass.every((c) => c.recall !== null || c.support === 0)) {
      aggregatedRecall = perClass.reduce((acc, c) => acc + (c.recall ?? 0) * (c.support / n), 0);
    }
  }

  return {
    ok: true,
    value: {
      n,
      overallConfusionC,
      aggregationRule,
      perClass,
      aggregatedPrecision,
      aggregatedRecall,
    },
  };
}

export interface AblationProtocolConfig {
  baselineName: string;
  datasetName: string;
  originReference: string;
  trainEndDate: string;
  testStartDate: string;
  externalSetName: string;
  parametersSummary: string;
  wFP: number;
  wFN: number;
  prespecifiedBenefitMargin: number;
  independentRealDataAttached: boolean;
}

export interface AblationProtocolVerdict {
  operationalStatus: 'NÃO_PROCESSADO' | 'BLOQUEADO_VAZAMENTO_OU_CONTRATO';
  leakageCheckPassed: boolean;
  issues: string[];
  falsifierRule: string;
}

export function evaluateAblationProtocolGate(cfg: AblationProtocolConfig): AblationProtocolVerdict {
  const issues: string[] = [];
  if (!cfg.baselineName.trim()) issues.push('Baseline não especificado.');
  if (!cfg.originReference.trim()) issues.push('Referência de origem das anomalias não especificada.');
  if (!cfg.externalSetName.trim()) issues.push('Conjunto de validação externa não especificado.');
  if (!Number.isFinite(cfg.prespecifiedBenefitMargin) || cfg.prespecifiedBenefitMargin <= 0) {
    issues.push('Margem pré-especificada de benefício relevante deve ser estritamente positiva.');
  }
  if (!Number.isFinite(cfg.wFP) || !Number.isFinite(cfg.wFN) || cfg.wFP < 0 || cfg.wFN < 0) {
    issues.push('Custos de falso positivo e falso negativo inválidos.');
  }

  const temporalOrderValid = Boolean(
    cfg.trainEndDate && cfg.testStartDate && cfg.trainEndDate < cfg.testStartDate
  );
  if (!temporalOrderValid) {
    issues.push('Divisão temporal inválida ou com risco de vazamento futuro (fim do treino deve preceder início do teste).');
  }

  if (!cfg.independentRealDataAttached) {
    issues.push('Sem dados reais independentes acoplados: protocolo permanece NÃO_PROCESSADO (proibido simular resultados como se fossem experimentais).');
  }

  const leakageCheckPassed = temporalOrderValid && cfg.externalSetName.trim().length > 0;
  return {
    operationalStatus: !leakageCheckPassed ? 'BLOQUEADO_VAZAMENTO_OU_CONTRATO' : 'NÃO_PROCESSADO',
    leakageCheckPassed,
    issues,
    falsifierRule: `Refutador: ausência de benefício relevante ≥ ${cfg.prespecifiedBenefitMargin.toFixed(3)} ou piora em precisão, recall, falsos alertas ou custo sob protocolo pré-especificado.`,
  };
}
