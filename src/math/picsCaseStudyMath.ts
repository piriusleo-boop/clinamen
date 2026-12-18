/**
 * CLINAMEN — Motor Determinístico do Estudo de Caso das PICS (§§3–24)
 * Governança: TRUTHMODE OCKHAM EPISTÊMICO v3.0 (FAIL-CLOSED · ZERO INVENÇÃO · ZERO GEMINI NO CLIENTE).
 *
 * Princípios obrigatórios implementados:
 *  - Inteiros exatos via BigInt para diferenças, somas e identidade geométrica R_2023² − R_2022·R_2024;
 *  - Registro positivo de operações semanticamente autorizadas (não apenas blocklist mínima);
 *  - Preservação estrita de valores nulos/ausentes (null !== 0);
 *  - Separação estrita entre evidência observada, exemplos sintéticos ilustrativos e hipóteses;
 *  - Invalidação determinística de derivados dependentes quando dados ou pressupostos mudam.
 */

export type PicsEpistemicStatus =
  | 'OBSERVADO'
  | 'INFERIDO_CONDICIONAL'
  | 'HIPÓTESE'
  | 'PROPOSTA_NÃO_IMPLEMENTADA'
  | 'NÃO_VERIFICADO'
  | 'INSUFICIENTE'
  | 'BLOQUEADO';

export type PicsCalcStatus = 'VALIDO' | 'BLOQUEADO_SEMANTICO' | 'INSUFICIENTE' | 'ERRO_DOMINIO';

export interface PicsCalcOutcome<T> {
  status: PicsCalcStatus;
  value: T | null;
  epistemicStatus: PicsEpistemicStatus;
  reason: string;
  formula?: string;
  isSyntheticIllustration?: boolean;
  warnings: string[];
}

export type PicsConceptId =
  | 'procedimento'
  | 'atendimento'
  | 'participacao_registrada'
  | 'pessoa_distinta'
  | 'usuario'
  | 'procura_expressa'
  | 'demanda_potencial'
  | 'demanda_reprimida'
  | 'oferta'
  | 'capacidade_instalada'
  | 'capacidade_efetiva'
  | 'frequencia'
  | 'cobertura'
  | 'acesso'
  | 'utilizacao'
  | 'eficacia'
  | 'efetividade'
  | 'eficiencia'
  | 'impacto_causal';

export type PicsUnitKind =
  | 'procedimentos'
  | 'atendimentos'
  | 'participantes_registrados'
  | 'pessoas_distintas'
  | 'equipes_aps'
  | 'estabelecimentos_aps'
  | 'municipios_aps'
  | 'solicitacoes_fila'
  | 'razoes_ou_taxas'
  | 'adimensional';

export type PicsUniverseKind =
  | 'APS+MAC_NACIONAL'
  | 'APS_NACIONAL'
  | 'MAC_NACIONAL'
  | 'APS_PAINEL_GRAFICO_MS'
  | 'SERIE_PRELIMINAR_2017_2023'
  | 'SINTETICO_ILUSTRATIVO';

export interface SemanticOperand {
  label: string;
  concept: PicsConceptId;
  unit: PicsUnitKind;
  universe: PicsUniverseKind;
  version: string;
  granularity: 'evento' | 'atendimento' | 'participacao' | 'pessoa' | 'unidade_aps' | 'municipio' | 'agregado_anual' | 'fluxo_fila';
  value: number | bigint | null;
}

export interface SemanticAuthorizationResult {
  authorized: boolean;
  ruleId: string | null;
  status: PicsCalcStatus;
  reason: string;
  allowedOutputUnit: string | null;
}

export type SemanticOperationKind = 'SUM' | 'DIFF' | 'RATIO' | 'CONCAT_SERIES' | 'RATE_DIRECT_ADD';

/**
 * §21 — Registro positivo de operações semanticamente autorizadas.
 * Em regime fail-closed, nenhuma razão, soma ou concatenação passa por omissão:
 * apenas pares explicitamente listados como semanticamente válidos são autorizados.
 */
interface PositiveRatioRule {
  ruleId: string;
  numeratorUnit: PicsUnitKind;
  denominatorUnit: PicsUnitKind;
  requireSameUniverse: boolean;
  requireSameVersion: boolean;
  outputUnit: string;
  description: string;
}

export const POSITIVE_RATIO_RULES: PositiveRatioRule[] = [
  {
    ruleId: 'RAT-01-TAXA-MESMA-UNIDADE',
    numeratorUnit: 'procedimentos',
    denominatorUnit: 'procedimentos',
    requireSameUniverse: true,
    requireSameVersion: true,
    outputUnit: 'razao_temporal_adimensional',
    description: 'Razão temporal ou participação relativa entre contagens de procedimentos da mesma versão e universo.',
  },
  {
    ruleId: 'RAT-02-PARTICIPANTES-MESMA-UNIDADE',
    numeratorUnit: 'participantes_registrados',
    denominatorUnit: 'participantes_registrados',
    requireSameUniverse: true,
    requireSameVersion: true,
    outputUnit: 'razao_temporal_adimensional',
    description: 'Razão temporal entre participantes registrados da mesma versão e universo.',
  },
  {
    ruleId: 'RAT-03-EQUIPES-MESMA-UNIDADE',
    numeratorUnit: 'equipes_aps',
    denominatorUnit: 'equipes_aps',
    requireSameUniverse: true,
    requireSameVersion: true,
    outputUnit: 'razao_temporal_adimensional',
    description: 'Razão temporal entre equipes APS com registro na mesma versão e universo.',
  },
  {
    ruleId: 'RAT-04-ESTABELECIMENTOS-MESMA-UNIDADE',
    numeratorUnit: 'estabelecimentos_aps',
    denominatorUnit: 'estabelecimentos_aps',
    requireSameUniverse: true,
    requireSameVersion: true,
    outputUnit: 'razao_temporal_adimensional',
    description: 'Razão temporal entre estabelecimentos APS com registro na mesma versão e universo.',
  },
  {
    ruleId: 'RAT-05-MUNICIPIOS-MESMA-UNIDADE',
    numeratorUnit: 'municipios_aps',
    denominatorUnit: 'municipios_aps',
    requireSameUniverse: true,
    requireSameVersion: true,
    outputUnit: 'razao_temporal_adimensional',
    description: 'Razão temporal entre municípios APS com registro na mesma versão e universo.',
  },
  {
    ruleId: 'RAT-06-PROC-POR-EQUIPE-APS',
    numeratorUnit: 'procedimentos',
    denominatorUnit: 'equipes_aps',
    requireSameUniverse: true,
    requireSameVersion: true,
    outputUnit: 'procedimentos_por_equipe_aps',
    description: 'Procedimentos APS por equipe APS com registro (exige universo APS homogêneo; proibido misturar APS+MAC no numerador com equipes APS no denominador).',
  },
  {
    ruleId: 'RAT-07-PROC-POR-ESTABELECIMENTO-APS',
    numeratorUnit: 'procedimentos',
    denominatorUnit: 'estabelecimentos_aps',
    requireSameUniverse: true,
    requireSameVersion: true,
    outputUnit: 'procedimentos_por_estabelecimento_aps',
    description: 'Procedimentos APS por estabelecimento APS com registro (exige universo APS homogêneo).',
  },
  {
    ruleId: 'RAT-08-PROC-POR-MUNICIPIO-APS',
    numeratorUnit: 'procedimentos',
    denominatorUnit: 'municipios_aps',
    requireSameUniverse: true,
    requireSameVersion: true,
    outputUnit: 'procedimentos_por_municipio_aps',
    description: 'Procedimentos APS por município APS com registro (exige universo APS homogêneo).',
  },
  {
    ruleId: 'RAT-09-PROC-POR-PESSOA-DISTINTA',
    numeratorUnit: 'procedimentos',
    denominatorUnit: 'pessoas_distintas',
    requireSameUniverse: true,
    requireSameVersion: true,
    outputUnit: 'procedimentos_por_pessoa_distinta',
    description: 'Frequência média por pessoa distinta (exige denominador deduplicado por pessoa, não participações registradas).',
  },
];

export function authorizeSemanticOperation(
  operation: SemanticOperationKind,
  left: SemanticOperand,
  right: SemanticOperand
): SemanticAuthorizationResult {
  if (left.value === null || right.value === null) {
    return {
      authorized: false,
      ruleId: null,
      status: 'INSUFICIENTE',
      reason:
        'Valor nulo ou ausente detectado. Em regime fail-closed (null ≠ 0), a operação é bloqueada sem coerção para zero.',
      allowedOutputUnit: null,
    };
  }

  if (operation === 'RATE_DIRECT_ADD') {
    return {
      authorized: false,
      ruleId: null,
      status: 'BLOQUEADO_SEMANTICO',
      reason:
        'Adição direta de taxas percentuais sucessivas bloqueada: crescimento acumulado obedece à identidade multiplicativa (1 + g₁)(1 + g₂) = 1 + g_total.',
      allowedOutputUnit: null,
    };
  }

  if (operation === 'CONCAT_SERIES') {
    if (left.version !== right.version || left.universe !== right.universe || left.unit !== right.unit) {
      return {
        authorized: false,
        ruleId: null,
        status: 'BLOQUEADO_SEMANTICO',
        reason: `Concatenação silenciosa bloqueada: versões ("${left.version}" vs "${right.version}"), universos ("${left.universe}" vs "${right.universe}") ou unidades ("${left.unit}" vs "${right.unit}") divergem.`,
        allowedOutputUnit: null,
      };
    }
    return {
      authorized: true,
      ruleId: 'CONCAT-01-HOMOGENEA',
      status: 'VALIDO',
      reason: 'Série homogênea em unidade, universo e versão.',
      allowedOutputUnit: left.unit,
    };
  }

  if (operation === 'SUM' || operation === 'DIFF') {
    if (left.unit !== right.unit) {
      return {
        authorized: false,
        ruleId: null,
        status: 'BLOQUEADO_SEMANTICO',
        reason: `Unidades heterogêneas bloqueadas em ${operation}: "${left.unit}" (${left.label}) não pode ser somado ou subtraído de "${right.unit}" (${right.label}).`,
        allowedOutputUnit: null,
      };
    }
    if (left.version !== right.version) {
      return {
        authorized: false,
        ruleId: null,
        status: 'BLOQUEADO_SEMANTICO',
        reason: `Versões divergentes bloqueadas em ${operation}: "${left.version}" vs "${right.version}". Compare divergências apenas em módulo explícito de auditoria de versões.`,
        allowedOutputUnit: null,
      };
    }
    if (left.universe !== right.universe) {
      const isApsPlusMac =
        operation === 'SUM' &&
        left.unit === 'procedimentos' &&
        ((left.universe === 'APS_NACIONAL' && right.universe === 'MAC_NACIONAL') ||
          (left.universe === 'MAC_NACIONAL' && right.universe === 'APS_NACIONAL'));
      if (isApsPlusMac) {
        return {
          authorized: true,
          ruleId: 'SUM-02-APS-MAC-COMPLEMENTARES',
          status: 'VALIDO',
          reason: 'Composição aditiva autorizada de procedimentos APS + MAC na mesma versão nacional.',
          allowedOutputUnit: 'procedimentos',
        };
      }
      return {
        authorized: false,
        ruleId: null,
        status: 'BLOQUEADO_SEMANTICO',
        reason: `Universos incompatíveis bloqueados em ${operation}: "${left.universe}" vs "${right.universe}".`,
        allowedOutputUnit: null,
      };
    }
    return {
      authorized: true,
      ruleId: 'ADD-01-MESMA-UNIDADE-UNIVERSO-VERSAO',
      status: 'VALIDO',
      reason: `Operação ${operation} autorizada: unidade (${left.unit}), universo (${left.universe}) e versão (${left.version}) homogêneos.`,
      allowedOutputUnit: left.unit,
    };
  }

  // RATIO — exige regra positiva explícita
  const matchingRule = POSITIVE_RATIO_RULES.find(
    (r) => r.numeratorUnit === left.unit && r.denominatorUnit === right.unit
  );
  if (!matchingRule) {
    return {
      authorized: false,
      ruleId: null,
      status: 'BLOQUEADO_SEMANTICO',
      reason: `Razão bloqueada pelo registro positivo (§21): o par numerador="${left.unit}" (${left.concept}) / denominador="${right.unit}" (${right.concept}) não possui regra semântica autorizada.`,
      allowedOutputUnit: null,
    };
  }
  if (matchingRule.requireSameUniverse && left.universe !== right.universe) {
    return {
      authorized: false,
      ruleId: null,
      status: 'BLOQUEADO_SEMANTICO',
      reason: `Razão bloqueada (${matchingRule.ruleId}): universos incompatíveis ("${left.universe}" no numerador vs "${right.universe}" no denominador). Ex.: procedimentos APS+MAC não devem ser divididos por equipes apenas da APS.`,
      allowedOutputUnit: null,
    };
  }
  if (matchingRule.requireSameVersion && left.version !== right.version) {
    return {
      authorized: false,
      ruleId: null,
      status: 'BLOQUEADO_SEMANTICO',
      reason: `Razão bloqueada (${matchingRule.ruleId}): versões incompatíveis ("${left.version}" vs "${right.version}").`,
      allowedOutputUnit: null,
    };
  }
  if (Number(right.value) === 0) {
    return {
      authorized: false,
      ruleId: null,
      status: 'ERRO_DOMINIO',
      reason: 'Denominador igual a zero bloqueado.',
      allowedOutputUnit: null,
    };
  }

  return {
    authorized: true,
    ruleId: matchingRule.ruleId,
    status: 'VALIDO',
    reason: matchingRule.description,
    allowedOutputUnit: matchingRule.outputUnit,
  };
}

/**
 * Formata BigInt com separador de milhar pt-BR sem perda de precisão IEEE-754.
 */
export function formatBigIntPtBr(value: bigint): string {
  const negative = value < 0n;
  const digits = (negative ? -value : value).toString();
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return negative ? `−${grouped}` : grouped;
}

/**
 * §4 — Laboratório de Crescimento, Taxa Composta e Identidade Multiplicativa
 */
export interface PicsGrowthMetricsResult {
  delta22to23: bigint;
  delta23to24: bigint;
  delta22to24: bigint;
  g22to23: number;
  g23to24: number;
  g22to24: number;
  g22to23Pct: number;
  g23to24Pct: number;
  g22to24Pct: number;
  cagr22to24: number;
  cagr22to24Pct: number;
  multiplicativeLhs: number;
  multiplicativeRhs: number;
  multiplicativeErrorAbs: number;
  multiplicativeIdentityHolds: boolean;
  invalidDirectSumPct: number;
  directSumDiscrepancyPctPoints: number;
  decelerationAbsoluteDelta: bigint;
  decelerationRatePp: number;
}

export function evaluatePicsGrowthMetrics(
  r2022: bigint | null,
  r2023: bigint | null,
  r2024: bigint | null
): PicsCalcOutcome<PicsGrowthMetricsResult> {
  if (r2022 === null || r2023 === null || r2024 === null) {
    return {
      status: 'INSUFICIENTE',
      value: null,
      epistemicStatus: 'INSUFICIENTE',
      reason: 'Série incompleta: valor nulo/ausente não é convertido em zero.',
      warnings: ['Forneça contagens inteiras estritamente positivas para 2022, 2023 e 2024.'],
    };
  }
  if (r2022 <= 0n || r2023 <= 0n || r2024 <= 0n) {
    return {
      status: 'ERRO_DOMINIO',
      value: null,
      epistemicStatus: 'BLOQUEADO',
      reason: 'Domínio inválido: contagens base devem ser estritamente positivas para cálculo de taxas relativas e CAGR.',
      warnings: [],
    };
  }

  const delta22to23 = r2023 - r2022;
  const delta23to24 = r2024 - r2023;
  const delta22to24 = r2024 - r2022;

  const n22 = Number(r2022);
  const n23 = Number(r2023);
  const n24 = Number(r2024);

  const g22to23 = Number(delta22to23) / n22;
  const g23to24 = Number(delta23to24) / n23;
  const g22to24 = Number(delta22to24) / n22;
  const cagr22to24 = Math.sqrt(n24 / n22) - 1;

  const multiplicativeLhs = (1 + g22to23) * (1 + g23to24);
  const multiplicativeRhs = 1 + g22to24;
  const multiplicativeErrorAbs = Math.abs(multiplicativeLhs - multiplicativeRhs);

  const g22to23Pct = g22to23 * 100;
  const g23to24Pct = g23to24 * 100;
  const g22to24Pct = g22to24 * 100;
  const invalidDirectSumPct = g22to23Pct + g23to24Pct;

  return {
    status: 'VALIDO',
    epistemicStatus: 'OBSERVADO',
    formula:
      'ΔR = R_t − R_{t−1}; g = ΔR/R_{t−1}; CAGR = (R_2024/R_2022)^(1/2) − 1; (1+g_{22→23})(1+g_{23→24}) = 1+g_{22→24}',
    reason: 'Cálculo aritmético determinístico exato sobre contagens administrativas homogêneas.',
    value: {
      delta22to23,
      delta23to24,
      delta22to24,
      g22to23,
      g23to24,
      g22to24,
      g22to23Pct,
      g23to24Pct,
      g22to24Pct,
      cagr22to24,
      cagr22to24Pct: cagr22to24 * 100,
      multiplicativeLhs,
      multiplicativeRhs,
      multiplicativeErrorAbs,
      multiplicativeIdentityHolds: multiplicativeErrorAbs < 1e-12,
      invalidDirectSumPct,
      directSumDiscrepancyPctPoints: g22to24Pct - invalidDirectSumPct,
      decelerationAbsoluteDelta: delta23to24 - delta22to23,
      decelerationRatePp: g23to24Pct - g22to23Pct,
    },
    warnings: [
      'Taxa de crescimento administrativo descreve variação de registros, não efeito causal nem demanda populacional real.',
      'É proibido somar g_{22→23} + g_{23→24} diretamente; utilize sempre composição multiplicativa.',
    ],
  };
}

/**
 * §5 — Laboratório de Teste da Hipótese Exponencial (BigInt exato)
 */
export interface ExactExponentialTestResult {
  r2022: bigint;
  r2023: bigint;
  r2024: bigint;
  r2023Squared: bigint;
  r2022TimesR2024: bigint;
  exactGeometricResidual: bigint;
  isExactExponential: boolean;
  geometricMidpoint: number;
  arithmeticMidpoint: number;
  observedMinusGeometricMidpoint: number;
  observedMinusArithmeticMidpoint: number;
  endpointCurve: { year: number; observed: number; exponentialEndpoint: number; linearEndpoint: number }[];
  descriptiveInterpretation: string;
}

export function evaluateExactExponentialTest(
  r2022: bigint | null,
  r2023: bigint | null,
  r2024: bigint | null
): PicsCalcOutcome<ExactExponentialTestResult> {
  if (r2022 === null || r2023 === null || r2024 === null) {
    return {
      status: 'INSUFICIENTE',
      value: null,
      epistemicStatus: 'INSUFICIENTE',
      reason: 'Pontos ausentes bloqueiam o teste da identidade geométrica.',
      warnings: [],
    };
  }
  if (r2022 <= 0n || r2023 <= 0n || r2024 <= 0n) {
    return {
      status: 'ERRO_DOMINIO',
      value: null,
      epistemicStatus: 'BLOQUEADO',
      reason: 'Contagens precisam ser estritamente positivas para o teste geométrico.',
      warnings: [],
    };
  }

  const r2023Squared = r2023 * r2023;
  const r2022TimesR2024 = r2022 * r2024;
  const exactGeometricResidual = r2023Squared - r2022TimesR2024;
  const isExactExponential = exactGeometricResidual === 0n;

  const n22 = Number(r2022);
  const n23 = Number(r2023);
  const n24 = Number(r2024);

  const geometricMidpoint = Math.sqrt(n22 * n24);
  const arithmeticMidpoint = (n22 + n24) / 2;

  const descriptiveInterpretation = isExactExponential
    ? 'Identidade geométrica exata satisfeita (R_2023² − R_2022·R_2024 = 0). Ainda assim, três pontos anuais não autorizam previsão futura nem atribuição causal.'
    : exactGeometricResidual > 0n
      ? 'Resíduo geométrico estritamente positivo (R_2023 > √(R_2022·R_2024)): a série observada desacelerou em 2023→2024 em relação à trajetória exponencial pura ancorada nos extremos, refutando a hipótese de crescimento exponencial exato nos 3 anos observados.'
      : 'Resíduo geométrico estritamente negativo (R_2023 < √(R_2022·R_2024)): a série observada acelerou em 2023→2024 em relação à exponencial pura ancorada nos extremos, refutando exponencialidade exata.';

  return {
    status: 'VALIDO',
    epistemicStatus: 'OBSERVADO',
    formula: 'R_{2023}^2 - R_{2022} \\cdot R_{2024} = 0 \\iff \\text{progressão geométrica exata}',
    reason: 'Teste algébrico exato em aritmética inteira BigInt sem p-valor artificial nem extrapolação futura.',
    value: {
      r2022,
      r2023,
      r2024,
      r2023Squared,
      r2022TimesR2024,
      exactGeometricResidual,
      isExactExponential,
      geometricMidpoint,
      arithmeticMidpoint,
      observedMinusGeometricMidpoint: n23 - geometricMidpoint,
      observedMinusArithmeticMidpoint: n23 - arithmeticMidpoint,
      endpointCurve: [
        { year: 2022, observed: n22, exponentialEndpoint: n22, linearEndpoint: n22 },
        { year: 2023, observed: n23, exponentialEndpoint: geometricMidpoint, linearEndpoint: arithmeticMidpoint },
        { year: 2024, observed: n24, exponentialEndpoint: n24, linearEndpoint: n24 },
      ],
      descriptiveInterpretation,
    },
    warnings: [
      'Com apenas 3 pontos anuais, é estritamente proibido projetar 2025+, gerar p-valores ou calcular intervalos de confiança paramétricos.',
    ],
  };
}

/**
 * §6 — Laboratório de Divergência entre Versões e Séries (2017–2023 vs 2022–2024)
 */
export interface VersionDiffRow {
  id: string;
  indicator: string;
  year: number;
  consolidatedValue: bigint;
  preliminaryValue: bigint;
  difference: bigint;
  relativeDiffPct: number;
}

export interface VersionDivergenceResult {
  preliminarySum2017to2023: bigint;
  diffs: VersionDiffRow[];
  silentConcatenationBlocked: true;
  blockReason: string;
}

export function evaluateVersionDivergence(
  preliminary2017to2023: { year: number; procedures: bigint }[],
  comparisons: { id: string; indicator: string; year: number; consolidated: bigint; preliminary: bigint }[]
): PicsCalcOutcome<VersionDivergenceResult> {
  const preliminarySum2017to2023 = preliminary2017to2023.reduce((acc, row) => acc + row.procedures, 0n);
  const diffs: VersionDiffRow[] = comparisons.map((c) => {
    const difference = c.consolidated - c.preliminary;
    const relativeDiffPct = c.preliminary > 0n ? (Number(difference) / Number(c.preliminary)) * 100 : 0;
    return {
      id: c.id,
      indicator: c.indicator,
      year: c.year,
      consolidatedValue: c.consolidated,
      preliminaryValue: c.preliminary,
      difference,
      relativeDiffPct,
    };
  });

  return {
    status: 'VALIDO',
    epistemicStatus: 'OBSERVADO',
    reason: 'Auditoria explícita em trilhas independentes com bloqueio estrutural de concatenação silenciosa.',
    value: {
      preliminarySum2017to2023,
      diffs,
      silentConcatenationBlocked: true,
      blockReason:
        'Concatenação silenciosa entre a série preliminar 2017–2023 e a tabela consolidada 2022–2024 bloqueada por divergência comprovada nas versões de 2022 e 2023.',
    },
    warnings: [
      'A variação percentual de participantes entre 2021 e 2022 não pertence à mesma janela nem ao mesmo indicador do crescimento de ~70% em procedimentos entre 2022 e 2024.',
    ],
  };
}

/**
 * §7 — Laboratório de Composição por Nível de Atenção (APS vs MAC 2024)
 */
export interface CareComposition2024Result {
  apsProcedures: bigint;
  macProcedures: bigint;
  totalProcedures: bigint;
  apsSharePct: number;
  macSharePct: number;
  chartApsParticipants: bigint;
  chartMacParticipants: bigint;
  chartParticipantsSum: bigint;
  nationalTableParticipants: bigint;
  participantsDivergence: bigint;
  historicalBaseReconstructionBlocked: true;
}

export function evaluateCareComposition2024(
  apsProcedures: bigint,
  macProcedures: bigint,
  chartApsParticipants: bigint,
  chartMacParticipants: bigint,
  nationalTableParticipants: bigint
): PicsCalcOutcome<CareComposition2024Result> {
  const totalProcedures = apsProcedures + macProcedures;
  if (totalProcedures <= 0n) {
    return {
      status: 'ERRO_DOMINIO',
      value: null,
      epistemicStatus: 'BLOQUEADO',
      reason: 'Total de procedimentos deve ser positivo.',
      warnings: [],
    };
  }
  const chartParticipantsSum = chartApsParticipants + chartMacParticipants;
  const participantsDivergence = chartParticipantsSum - nationalTableParticipants;

  return {
    status: 'VALIDO',
    epistemicStatus: 'OBSERVADO',
    reason:
      'Composição aditiva APS + MAC verificada com preservação integral da divergência de participantes sem correção automática.',
    value: {
      apsProcedures,
      macProcedures,
      totalProcedures,
      apsSharePct: (Number(apsProcedures) / Number(totalProcedures)) * 100,
      macSharePct: (Number(macProcedures) / Number(totalProcedures)) * 100,
      chartApsParticipants,
      chartMacParticipants,
      chartParticipantsSum,
      nationalTableParticipants,
      participantsDivergence,
      historicalBaseReconstructionBlocked: true,
    },
    warnings: [
      'A soma dos participantes por nível no gráfico do MS (9.036.429) excede a tabela nacional consolidada (9.006.182) em exatamente 30.247. A divergência é mantida sem reconciliação artificial.',
      'É proibido reconstruir bases históricas exatas de 2022/2023 apenas por inversão de percentuais arredondados.',
    ],
  };
}

/**
 * §8 — Laboratório de Composição por Modalidade na APS (2024) com bloqueio de unidades heterogêneas
 */
export interface PicsModalityItem {
  id: string;
  name: string;
  value2024: bigint;
  unit: 'atendimentos' | 'participantes_registrados';
  announcedGrowthPct: number;
  systemNote: string;
}

export interface ModalityAggregationResult {
  selectedIds: string[];
  unitsPresent: ('atendimentos' | 'participantes_registrados')[];
  totalSelected: bigint | null;
  unitLabel: string | null;
}

export function evaluateModalityAggregation(
  modalities: PicsModalityItem[],
  selectedIds: string[]
): PicsCalcOutcome<ModalityAggregationResult> {
  const chosen = modalities.filter((m) => selectedIds.includes(m.id));
  if (chosen.length === 0) {
    return {
      status: 'INSUFICIENTE',
      value: { selectedIds: [], unitsPresent: [], totalSelected: null, unitLabel: null },
      epistemicStatus: 'INSUFICIENTE',
      reason: 'Selecione ao menos uma prática para agregação.',
      warnings: [],
    };
  }

  const unitsPresent = Array.from(new Set(chosen.map((c) => c.unit)));
  if (unitsPresent.length > 1) {
    return {
      status: 'BLOQUEADO_SEMANTICO',
      value: {
        selectedIds,
        unitsPresent,
        totalSelected: null,
        unitLabel: null,
      },
      epistemicStatus: 'BLOQUEADO',
      reason:
        'Soma bloqueada por heterogeneidade de unidades (§8): não é permitido somar "Atendimentos" (Auriculoterapia/Aromaterapia) com "Participantes registrados" (Práticas corporais MTC, Yoga, Arteterapia, Musicoterapia).',
      warnings: [
        'Agrupe separadamente modalidades expressas em Atendimentos e modalidades expressas em Participantes registrados.',
      ],
    };
  }

  const totalSelected = chosen.reduce((acc, item) => acc + item.value2024, 0n);
  const unitLabel = unitsPresent[0] === 'atendimentos' ? 'Atendimentos (APS 2024)' : 'Participantes registrados (APS 2024)';

  return {
    status: 'VALIDO',
    epistemicStatus: 'OBSERVADO',
    reason: `Subtotal homogêneo autorizado em unidade única (${unitLabel}).`,
    value: {
      selectedIds,
      unitsPresent,
      totalSelected,
      unitLabel,
    },
    warnings: [
      'Crescimentos percentuais divulgados por modalidade não autorizam reconstituir a série histórica exata de 2022 sem os dados primários.',
    ],
  };
}

/**
 * §11 — Modelo Formal de Observação e Não-Identificabilidade: R = N · d · a · f · c + b
 */
export interface ObservationModelInputs {
  N: number | null; // população de referência (>= 0)
  d: number | null; // propensão de busca/demanda in [0, 1]
  a: number | null; // acesso efetivo / atendimento in [0, 1]
  f: number | null; // frequência média de eventos por pessoa atendida (>= 0)
  c: number | null; // taxa de captura / registro in [0, 1]
  b: number | null; // ruído / duplicidade / erro aditivo de registro (>= 0)
}

export interface ObservationModelResult {
  E_real: number; // N * d * a * f
  R_observed: number; // E_real * c + b
  registeredFromReal: number; // E_real * c
  noiseShareOfR: number;
}

export function evaluateObservationModel(inputs: ObservationModelInputs): PicsCalcOutcome<ObservationModelResult> {
  const { N, d, a, f, c, b } = inputs;
  if (N === null || d === null || a === null || f === null || c === null || b === null) {
    return {
      status: 'INSUFICIENTE',
      value: null,
      epistemicStatus: 'INSUFICIENTE',
      reason: 'Todos os parâmetros (N, d, a, f, c, b) devem estar preenchidos (null ≠ 0).',
      warnings: [],
    };
  }
  if (![N, d, a, f, c, b].every((x) => Number.isFinite(x))) {
    return {
      status: 'ERRO_DOMINIO',
      value: null,
      epistemicStatus: 'BLOQUEADO',
      reason: 'Parâmetros não finitos rejeitados.',
      warnings: [],
    };
  }
  if (N < 0 || f < 0 || b < 0) {
    return {
      status: 'ERRO_DOMINIO',
      value: null,
      epistemicStatus: 'BLOQUEADO',
      reason: 'Violação de domínio: N ≥ 0, f ≥ 0 e b ≥ 0 são obrigatórios.',
      warnings: [],
    };
  }
  if (d < 0 || d > 1 || a < 0 || a > 1 || c < 0 || c > 1) {
    return {
      status: 'ERRO_DOMINIO',
      value: null,
      epistemicStatus: 'BLOQUEADO',
      reason: 'Violação de domínio: proporções d, a e c devem pertencer ao intervalo fechado [0, 1].',
      warnings: [],
    };
  }

  const E_real = N * d * a * f;
  const registeredFromReal = E_real * c;
  const R_observed = registeredFromReal + b;
  const noiseShareOfR = R_observed > 0 ? b / R_observed : 0;

  return {
    status: 'VALIDO',
    epistemicStatus: 'INFERIDO_CONDICIONAL',
    isSyntheticIllustration: true,
    formula: 'R = N \\cdot d \\cdot a \\cdot f \\cdot c + b',
    reason: 'Cálculo determinístico da equação de observação sob parâmetros fornecidos.',
    value: {
      E_real,
      R_observed,
      registeredFromReal,
      noiseShareOfR,
    },
    warnings: [
      'A partir de R_2024 / R_2022 isoladamente, as cinco razões estruturais (N, d, a, f, c) e o termo aditivo b não são identificáveis.',
    ],
  };
}

export interface MultiplicativeRatioDecomposition {
  ratioN: number;
  ratioD: number;
  ratioA: number;
  ratioF: number;
  ratioC: number;
  productRatioR: number;
  realEventsRatioE: number;
}

export function evaluateMultiplicativeRatioDecomposition(
  base: ObservationModelInputs,
  next: ObservationModelInputs
): PicsCalcOutcome<MultiplicativeRatioDecomposition> {
  const rBase = evaluateObservationModel(base);
  const rNext = evaluateObservationModel(next);
  if (rBase.status !== 'VALIDO' || rNext.status !== 'VALIDO' || !rBase.value || !rNext.value) {
    return {
      status: 'ERRO_DOMINIO',
      value: null,
      epistemicStatus: 'BLOQUEADO',
      reason: 'Parâmetros inválidos ou incompletos em t₀ ou t₁.',
      warnings: [],
    };
  }
  if ((base.b ?? 0) !== 0 || (next.b ?? 0) !== 0) {
    return {
      status: 'BLOQUEADO_SEMANTICO',
      value: null,
      epistemicStatus: 'BLOQUEADO',
      reason:
        'A decomposição puramente multiplicativa R_24/R_22 = (N_24/N_22)(d_24/d_22)(a_24/a_22)(f_24/f_22)(c_24/c_22) exige b_22 = b_24 = 0.',
      warnings: ['Com b > 0, utilize a equação completa R = N·d·a·f·c + b sem decomposição multiplicativa pura.'],
    };
  }
  if (
    (base.N ?? 0) <= 0 ||
    (base.d ?? 0) <= 0 ||
    (base.a ?? 0) <= 0 ||
    (base.f ?? 0) <= 0 ||
    (base.c ?? 0) <= 0
  ) {
    return {
      status: 'ERRO_DOMINIO',
      value: null,
      epistemicStatus: 'BLOQUEADO',
      reason: 'Denominadores estritamente positivos são necessários para razões multiplicativas.',
      warnings: [],
    };
  }

  const ratioN = (next.N as number) / (base.N as number);
  const ratioD = (next.d as number) / (base.d as number);
  const ratioA = (next.a as number) / (base.a as number);
  const ratioF = (next.f as number) / (base.f as number);
  const ratioC = (next.c as number) / (base.c as number);
  const realEventsRatioE = ratioN * ratioD * ratioA * ratioF;
  const productRatioR = realEventsRatioE * ratioC;

  return {
    status: 'VALIDO',
    epistemicStatus: 'INFERIDO_CONDICIONAL',
    isSyntheticIllustration: true,
    formula:
      '\\frac{R_{24}}{R_{22}} = \\frac{N_{24}}{N_{22}}\\cdot\\frac{d_{24}}{d_{22}}\\cdot\\frac{a_{24}}{a_{22}}\\cdot\\frac{f_{24}}{f_{22}}\\cdot\\frac{c_{24}}{c_{22}} \\quad (b=0)',
    reason: 'Decomposição multiplicativa condicional (b = 0) demonstrando subdeterminação de 5 fatores em 1 razão observada.',
    value: {
      ratioN,
      ratioD,
      ratioA,
      ratioF,
      ratioC,
      productRatioR,
      realEventsRatioE,
    },
    warnings: [
      'Uma única razão agregada R_24/R_22 admite infinitas combinações de (N, d, a, f, c) com sentidos substancialmente opostos.',
    ],
  };
}

/**
 * §12 — Cinco Mundos Observacionalmente Equivalentes (W1–W5), todos gerando R: 100 → 170
 */
export interface EquivalentWorldDefinition {
  id: 'W1' | 'W2' | 'W3' | 'W4' | 'W5';
  title: string;
  mechanism: string;
  policyImplication: string;
  t0: ObservationModelInputs;
  t1: ObservationModelInputs;
}

export interface EvaluatedEquivalentWorld extends EquivalentWorldDefinition {
  r0: number;
  r1: number;
  e0: number;
  e1: number;
  rGrowthPct: number;
  eGrowthPct: number;
  matches100to170: boolean;
}

export const FIVE_EQUIVALENT_WORLDS: EquivalentWorldDefinition[] = [
  {
    id: 'W1',
    title: 'Mundo W1 — Expansão pura de demanda (d)',
    mechanism: 'Propensão de procura d sobe de 0,10 para 0,17 com população, acesso, frequência e captura constantes.',
    policyImplication: 'Apenas neste cenário estilizado o salto de +70% em R reflete expansão proporcional de procura expressa.',
    t0: { N: 1000, d: 0.1, a: 0.5, f: 2, c: 1.0, b: 0 },
    t1: { N: 1000, d: 0.17, a: 0.5, f: 2, c: 1.0, b: 0 },
  },
  {
    id: 'W2',
    title: 'Mundo W2 — Expansão pura de acesso / oferta (a)',
    mechanism: 'Demanda d permanece estável (0,10), mas acesso efetivo a sobe de 0,50 para 0,85.',
    policyImplication: 'O crescimento resulta de redução de barreiras ou ampliação da oferta, sem qualquer alta na procura social.',
    t0: { N: 1000, d: 0.1, a: 0.5, f: 2, c: 1.0, b: 0 },
    t1: { N: 1000, d: 0.1, a: 0.85, f: 2, c: 1.0, b: 0 },
  },
  {
    id: 'W3',
    title: 'Mundo W3 — Intensificação de frequência (f)',
    mechanism: 'Mesmos usuários e mesma oferta, mas a frequência média f sobe de 2,0 para 3,4 procedimentos por pessoa.',
    policyImplication: 'Mais procedimentos para o mesmo grupo atendido; nenhuma pessoa nova ingressou na política.',
    t0: { N: 1000, d: 0.1, a: 0.5, f: 2, c: 1.0, b: 0 },
    t1: { N: 1000, d: 0.1, a: 0.5, f: 3.4, c: 1.0, b: 0 },
  },
  {
    id: 'W4',
    title: 'Mundo W4 — Melhoria pura de captura / registro (c)',
    mechanism: 'Eventos reais E permanecem exatamente constantes (200 → 200), enquanto a captura c sobe de 0,50 para 0,85.',
    policyImplication: 'Zero expansão assistencial real: +70% nos registros decorre exclusivamente de digitalização/notificação.',
    t0: { N: 1000, d: 0.1, a: 1.0, f: 2, c: 0.5, b: 0 },
    t1: { N: 1000, d: 0.1, a: 1.0, f: 2, c: 0.85, b: 0 },
  },
  {
    id: 'W5',
    title: 'Mundo W5 — Queda real mascarada por salto de captura',
    mechanism: 'A demanda real cai 15% (d: 0,10 → 0,085; E: 200 → 170), mas a captura dobra (c: 0,50 → 1,00), produzindo R: 100 → 170.',
    policyImplication: 'Contraexemplo decisivo: R cresce +70% exatamente enquanto a utilização real E cai −15%.',
    t0: { N: 1000, d: 0.1, a: 1.0, f: 2, c: 0.5, b: 0 },
    t1: { N: 1000, d: 0.085, a: 1.0, f: 2, c: 1.0, b: 0 },
  },
];

export function evaluateFiveEquivalentWorlds(): EvaluatedEquivalentWorld[] {
  return FIVE_EQUIVALENT_WORLDS.map((w) => {
    const res0 = evaluateObservationModel(w.t0);
    const res1 = evaluateObservationModel(w.t1);
    const r0 = res0.value?.R_observed ?? 0;
    const r1 = res1.value?.R_observed ?? 0;
    const e0 = res0.value?.E_real ?? 0;
    const e1 = res1.value?.E_real ?? 0;
    const rGrowthPct = r0 > 0 ? ((r1 - r0) / r0) * 100 : 0;
    const eGrowthPct = e0 > 0 ? ((e1 - e0) / e0) * 100 : 0;
    return {
      ...w,
      r0,
      r1,
      e0,
      e1,
      rGrowthPct,
      eGrowthPct,
      matches100to170: Math.abs(r0 - 100) < 1e-9 && Math.abs(r1 - 170) < 1e-9,
    };
  });
}

/**
 * §13 — Laboratório de Sensibilidade à Captura / Subnotificação
 */
export interface CaptureSensitivityResult {
  observedRatio: number;
  cMin: number;
  cMax: number;
  lowerBoundRatio: number;
  upperBoundRatio: number;
  lowerBoundGrowthPct: number;
  upperBoundGrowthPct: number;
  admitsRealDecline: boolean;
  warning: string;
}

export function evaluateCaptureSensitivityBounds(
  observedRatio: number | null,
  cMin: number | null,
  cMax: number | null
): PicsCalcOutcome<CaptureSensitivityResult> {
  if (observedRatio === null || cMin === null || cMax === null) {
    return {
      status: 'INSUFICIENTE',
      value: null,
      epistemicStatus: 'INSUFICIENTE',
      reason: 'Parâmetros ausentes bloqueiam o cálculo de limites de sensibilidade.',
      warnings: [],
    };
  }
  if (!Number.isFinite(observedRatio) || !Number.isFinite(cMin) || !Number.isFinite(cMax)) {
    return {
      status: 'ERRO_DOMINIO',
      value: null,
      epistemicStatus: 'BLOQUEADO',
      reason: 'Valores não finitos rejeitados.',
      warnings: [],
    };
  }
  if (observedRatio <= 0) {
    return {
      status: 'ERRO_DOMINIO',
      value: null,
      epistemicStatus: 'BLOQUEADO',
      reason: 'A razão observada R_24/R_22 deve ser estritamente positiva.',
      warnings: [],
    };
  }
  if (!(cMin > 0 && cMin <= cMax && cMax <= 1)) {
    return {
      status: 'ERRO_DOMINIO',
      value: null,
      epistemicStatus: 'BLOQUEADO',
      reason: 'Violação estrita de domínio (§13): exige-se 0 < c_min ≤ c_max ≤ 1.',
      warnings: [],
    };
  }

  const lowerBoundRatio = observedRatio * (cMin / cMax);
  const upperBoundRatio = observedRatio * (cMax / cMin);
  const lowerBoundGrowthPct = (lowerBoundRatio - 1) * 100;
  const upperBoundGrowthPct = (upperBoundRatio - 1) * 100;
  const admitsRealDecline = lowerBoundRatio < 1;

  return {
    status: 'VALIDO',
    epistemicStatus: 'INFERIDO_CONDICIONAL',
    isSyntheticIllustration: true,
    formula:
      '\\frac{E_{24}}{E_{22}} = \\frac{R_{24}}{R_{22}}\\cdot\\frac{c_{22}}{c_{24}} \\in \\left[\\frac{R_{24}}{R_{22}}\\frac{c_{\\min}}{c_{\\max}},\\; \\frac{R_{24}}{R_{22}}\\frac{c_{\\max}}{c_{\\min}}\\right]',
    reason:
      'Limites algébricos estritamente condicionais à faixa plausível [c_min, c_max] sob b = 0. Não constituem intervalo de confiança estatístico nem estimativa empírica do SUS.',
    value: {
      observedRatio,
      cMin,
      cMax,
      lowerBoundRatio,
      upperBoundRatio,
      lowerBoundGrowthPct,
      upperBoundGrowthPct,
      admitsRealDecline,
      warning:
        'Intervalo puramente condicional às premissas de captura escolhidas; não equivale a intervalo de confiança nem a medição empírica da cobertura de registro no SUS.',
    },
    warnings: [
      'Limites condicionais assumem ruído aditivo b = 0; se b > 0, o conjunto de valores admissíveis de E_24/E_22 pode ser ainda mais amplo.',
    ],
  };
}

/**
 * §15 — Laboratório de Margens Extensiva e Intensiva & Balanço Municipal
 */
export interface UnitPanelObservation {
  unitId: string;
  r2022: bigint | null;
  r2024: bigint | null;
}

export interface MarginsDecompositionResult {
  presentesCount: number;
  entrantesCount: number;
  saintessCount: number;
  intensiveMarginDelta: bigint;
  extensiveEntrantsDelta: bigint;
  extensiveExitsDelta: bigint; // valor positivo representando soma de r2022 dos saíntes
  netDeltaR: bigint;
  directDeltaR: bigint;
  identityExactMatch: boolean;
}

export function evaluateMarginsDecomposition(
  units: UnitPanelObservation[] | null
): PicsCalcOutcome<MarginsDecompositionResult> {
  if (!units || units.length === 0) {
    return {
      status: 'INSUFICIENTE',
      value: null,
      epistemicStatus: 'BLOQUEADO',
      reason:
        'Decomposição empírica bloqueada (§15): o painel nominal de municípios/estabelecimentos/equipes por identificador de unidade não está presente nos dados agregados divulgados.',
      warnings: [
        'Sem microdados ou identificadores de unidades em 2022 e 2024, não é possível separar empiricamente margem intensiva de entrantes e saíntes.',
      ],
    };
  }

  let presentesCount = 0;
  let entrantesCount = 0;
  let saintessCount = 0;
  let intensiveMarginDelta = 0n;
  let extensiveEntrantsDelta = 0n;
  let extensiveExitsDelta = 0n;
  let sum2022 = 0n;
  let sum2024 = 0n;

  for (const u of units) {
    const has22 = u.r2022 !== null && u.r2022 > 0n;
    const has24 = u.r2024 !== null && u.r2024 > 0n;
    if (u.r2022 !== null && u.r2022 < 0n) {
      return {
        status: 'ERRO_DOMINIO',
        value: null,
        epistemicStatus: 'BLOQUEADO',
        reason: `Contagem negativa bloqueada na unidade ${u.unitId}.`,
        warnings: [],
      };
    }
    if (u.r2024 !== null && u.r2024 < 0n) {
      return {
        status: 'ERRO_DOMINIO',
        value: null,
        epistemicStatus: 'BLOQUEADO',
        reason: `Contagem negativa bloqueada na unidade ${u.unitId}.`,
        warnings: [],
      };
    }

    if (has22) sum2022 += u.r2022 as bigint;
    if (has24) sum2024 += u.r2024 as bigint;

    if (has22 && has24) {
      presentesCount += 1;
      intensiveMarginDelta += (u.r2024 as bigint) - (u.r2022 as bigint);
    } else if (!has22 && has24) {
      entrantesCount += 1;
      extensiveEntrantsDelta += u.r2024 as bigint;
    } else if (has22 && !has24) {
      saintessCount += 1;
      extensiveExitsDelta += u.r2022 as bigint;
    }
  }

  const netDeltaR = intensiveMarginDelta + extensiveEntrantsDelta - extensiveExitsDelta;
  const directDeltaR = sum2024 - sum2022;

  return {
    status: 'VALIDO',
    epistemicStatus: 'INFERIDO_CONDICIONAL',
    isSyntheticIllustration: true,
    formula:
      '\\Delta R = \\sum_{i \\in \\text{presentes}} (r_{i,24} - r_{i,22}) + \\sum_{i \\in \\text{entrantes}} r_{i,24} - \\sum_{i \\in \\text{saíntes}} r_{i,22}',
    reason: 'Identidade algébrica exata das margens extensiva e intensiva verificada sobre painel sintético com IDs.',
    value: {
      presentesCount,
      entrantesCount,
      saintessCount,
      intensiveMarginDelta,
      extensiveEntrantsDelta,
      extensiveExitsDelta,
      netDeltaR,
      directDeltaR,
      identityExactMatch: netDeltaR === directDeltaR,
    },
    warnings: [
      'Exemplo sintético ilustrativo. Para o SUS real, a decomposição exige painel longitudinal nominal por CNES/INE/IBGE.',
    ],
  };
}

export interface MunicipalNetBalanceResult {
  m2022: bigint;
  m2024: bigint;
  netBalance: bigint;
  syntheticEntrants: bigint;
  syntheticExits: bigint;
  syntheticPersistent: bigint;
  identityHolds: boolean;
  empiricalBreakdownBlocked: true;
}

export function evaluateMunicipalNetBalance(
  m2022: bigint,
  m2024: bigint,
  syntheticExits: bigint
): PicsCalcOutcome<MunicipalNetBalanceResult> {
  const netBalance = m2024 - m2022;
  if (syntheticExits < 0n || syntheticExits > m2022) {
    return {
      status: 'ERRO_DOMINIO',
      value: null,
      epistemicStatus: 'BLOQUEADO',
      reason: 'O número hipotético de municípios saíntes |M_22 \\ M_24| deve satisfazer 0 ≤ saíntes ≤ |M_22|.',
      warnings: [],
    };
  }
  const syntheticEntrants = netBalance + syntheticExits;
  if (syntheticEntrants < 0n) {
    return {
      status: 'ERRO_DOMINIO',
      value: null,
      epistemicStatus: 'BLOQUEADO',
      reason: 'A combinação informada gera entrantes negativos.',
      warnings: [],
    };
  }
  const syntheticPersistent = m2022 - syntheticExits;
  const identityHolds =
    syntheticEntrants - syntheticExits === netBalance &&
    syntheticPersistent + syntheticEntrants === m2024;

  return {
    status: 'VALIDO',
    epistemicStatus: 'INFERIDO_CONDICIONAL',
    isSyntheticIllustration: true,
    formula: '|M_{24}| - |M_{22}| = |M_{24} \\setminus M_{22}| - |M_{22} \\setminus M_{24}|',
    reason:
      'Demonstração exata de não-identificabilidade da rotatividade municipal: inúmeros pares (entrantes, saíntes) produzem o mesmo saldo líquido de +16 municípios.',
    value: {
      m2022,
      m2024,
      netBalance,
      syntheticEntrants,
      syntheticExits,
      syntheticPersistent,
      identityHolds,
      empiricalBreakdownBlocked: true,
    },
    warnings: [
      'A tabela nacional informa apenas totais agregados (4.659 e 4.675), sem lista nominal de municípios; por isso |M_24\\M_22| e |M_22\\M_24| não são identificáveis empiricamente aqui.',
    ],
  };
}

/**
 * §16 — Laboratório de Demanda Reprimida e Conservação de Fluxo: Q(t+1) = Q(t) + D(t) − Y(t) − X(t)
 */
export interface FlowConservationInputs {
  qUnit: PicsUnitKind;
  dUnit: PicsUnitKind;
  yUnit: PicsUnitKind;
  xUnit: PicsUnitKind;
  Q_t: bigint | null; // fila/estoque inicial
  D_t: bigint | null; // novas solicitações expressas
  Y_t: bigint | null; // solicitações atendidas
  X_t: bigint | null; // desistências/perdas/cancelamentos
}

export interface FlowConservationResult {
  Q_next: bigint;
  netQueueChange: bigint;
  unit: PicsUnitKind;
}

export function evaluateFlowConservation(
  inputs: FlowConservationInputs
): PicsCalcOutcome<FlowConservationResult> {
  const { qUnit, dUnit, yUnit, xUnit, Q_t, D_t, Y_t, X_t } = inputs;
  if (Q_t === null || D_t === null || Y_t === null || X_t === null) {
    return {
      status: 'INSUFICIENTE',
      value: null,
      epistemicStatus: 'INSUFICIENTE',
      reason: 'Todos os termos do balanço de fluxo (Q(t), D(t), Y(t), X(t)) são obrigatórios (null ≠ 0).',
      warnings: [],
    };
  }
  const units = new Set([qUnit, dUnit, yUnit, xUnit]);
  if (units.size > 1) {
    return {
      status: 'BLOQUEADO_SEMANTICO',
      value: null,
      epistemicStatus: 'BLOQUEADO',
      reason: `Conservação de fluxo bloqueada por unidades heterogêneas (§16): Q="${qUnit}", D="${dUnit}", Y="${yUnit}", X="${xUnit}". É proibido somar ou subtrair procedimentos administrativos diretamente com solicitações de fila.`,
      warnings: [
        'Expresse Q(t), D(t), Y(t) e X(t) exatamente na mesma unidade (ex.: solicitacoes_fila ou pessoas_distintas).',
      ],
    };
  }
  if (Q_t < 0n || D_t < 0n || Y_t < 0n || X_t < 0n) {
    return {
      status: 'ERRO_DOMINIO',
      value: null,
      epistemicStatus: 'BLOQUEADO',
      reason: 'Estoques e fluxos de entrada/saída devem ser não negativos.',
      warnings: [],
    };
  }
  const Q_next = Q_t + D_t - Y_t - X_t;
  if (Q_next < 0n) {
    return {
      status: 'ERRO_DOMINIO',
      value: null,
      epistemicStatus: 'BLOQUEADO',
      reason:
        'Violação de conservação de massa/fluxo: saídas Y(t) + X(t) excedem o estoque disponível Q(t) + D(t), produzindo fila negativa.',
      warnings: [],
    };
  }

  return {
    status: 'VALIDO',
    epistemicStatus: 'INFERIDO_CONDICIONAL',
    isSyntheticIllustration: true,
    formula: 'Q(t+1) = Q(t) + D(t) - Y(t) - X(t)',
    reason: 'Equação de conservação de fluxo verificada em unidade homogênea.',
    value: {
      Q_next,
      netQueueChange: Q_next - Q_t,
      unit: qUnit,
    },
    warnings: [
      'A fila expressa Q(t) mede apenas demanda expressa não atendida; demanda potencial não registrada permanece fora do balanço de fila.',
    ],
  };
}

/**
 * §17 — Gate Causal Estrito (bloqueio automático a partir de 3 totais anuais)
 */
export interface PicsCausalEligibilityInput {
  annualTotalsCount: number;
  hasUnitLevelPanel: boolean;
  hasExplicitPolicyInterventionDate: boolean;
  hasUnexposedOrStaggeredComparator: boolean;
  hasPreTreatmentTrends: boolean;
  hasDenominatorPopulation: boolean;
  hasCaptureAudit: boolean;
  hasOutcomeDistinctFromUtilization: boolean;
}

export interface PicsCausalEligibilityResult {
  causalInferenceAuthorized: boolean;
  missingPrerequisites: string[];
  recommendedConditionalDesigns: string[];
}

export function evaluatePicsCausalEligibility(
  input: PicsCausalEligibilityInput
): PicsCalcOutcome<PicsCausalEligibilityResult> {
  const missing: string[] = [];
  if (input.annualTotalsCount <= 3 && !input.hasUnitLevelPanel) {
    missing.push('Apenas 3 totais anuais agregados (2022–2024) sem painel longitudinal por unidade');
  }
  if (!input.hasUnitLevelPanel) {
    missing.push('Microdados ou painel por município/estabelecimento/equipe (CNES/INE/IBGE)');
  }
  if (!input.hasExplicitPolicyInterventionDate) {
    missing.push('Definição precisa da intervenção/política e data de exposição por unidade');
  }
  if (!input.hasUnexposedOrStaggeredComparator) {
    missing.push('Grupo comparador não exposto ou adoção escalonada verificável');
  }
  if (!input.hasPreTreatmentTrends) {
    missing.push('Série pré-tratamento suficiente para testar tendências paralelas / quebras');
  }
  if (!input.hasDenominatorPopulation) {
    missing.push('Denominador populacional e deduplicação de pessoas distintas');
  }
  if (!input.hasCaptureAudit) {
    missing.push('Auditoria independente de captura/registro (separando E real de c)');
  }
  if (!input.hasOutcomeDistinctFromUtilization) {
    missing.push('Desfecho clínico ou social distinto da própria contagem de procedimentos');
  }

  const authorized = missing.length === 0;
  return {
    status: authorized ? 'VALIDO' : 'BLOQUEADO_SEMANTICO',
    epistemicStatus: authorized ? 'INFERIDO_CONDICIONAL' : 'BLOQUEADO',
    reason: authorized
      ? 'Pré-requisitos estruturais declarados presentes; ainda exige validação empírica externa e revisão humana.'
      : 'Inferência causal BLOQUEADA (§17): totais administrativos anuais sem painel, comparador, denominador e auditoria de captura não identificam efeito causal.',
    value: {
      causalInferenceAuthorized: authorized,
      missingPrerequisites: missing,
      recommendedConditionalDesigns: [
        'Diferenças em Diferenças (DiD) / Adoção escalonada — sob tendências paralelas e ausência de antecipação',
        'Estudo de Eventos (Event Study) — para inspecionar leads pré-intervenção e dinâmica pós-exposição',
        'Séries Temporais Interrompidas (ITS) com série mensal longa e controle de choques simultâneos',
        'Padronização demográfica e de capacidade — para decompor mudanças composicionais sem alegar causalidade pura',
      ],
    },
    warnings: [
      'Mesmo quando todos os pré-requisitos de desenho estão satisfeitos, identificação causal permanece condicional a pressupostos não testáveis diretamente nos dados.',
    ],
  };
}

/**
 * §19 — Guardião de Compatibilidade de Tipos de Células da Metamatriz (MM01–MM24)
 */
export type MetamatrixCellType =
  | 'contagem'
  | 'razao'
  | 'definicao'
  | 'evidencia'
  | 'hipotese'
  | 'predicado'
  | 'gate';

export interface MetamatrixCellCheckResult {
  compatible: boolean;
  leftType: MetamatrixCellType;
  rightType: MetamatrixCellType;
  operation: 'SOMAR' | 'DIVIDIR' | 'CONJUGAR_LOGICO' | 'COMBINAR_MATRIZ';
  reason: string;
}

export function evaluateMetamatrixCellOperation(
  leftType: MetamatrixCellType,
  rightType: MetamatrixCellType,
  operation: 'SOMAR' | 'DIVIDIR' | 'CONJUGAR_LOGICO' | 'COMBINAR_MATRIZ',
  isDocumentaryVerified = true
): PicsCalcOutcome<MetamatrixCellCheckResult> {
  if (!isDocumentaryVerified) {
    return {
      status: 'INSUFICIENTE',
      value: {
        compatible: false,
        leftType,
        rightType,
        operation,
        reason:
          'Operação bloqueada por lacuna documental: célula de origem marcada como NÃO_VERIFICADO (ex.: blocos G01/G02/G03 ou matrizes M01–M15 ausentes no corpus local).',
      },
      epistemicStatus: 'NÃO_VERIFICADO',
      reason: 'Lacuna documental impede operação matricial dependente.',
      warnings: [],
    };
  }

  let compatible = false;
  let reason = '';

  if (operation === 'SOMAR') {
    compatible = leftType === 'contagem' && rightType === 'contagem';
    reason = compatible
      ? 'Adição tipada permitida apenas entre células de contagem (sujeita ainda à verificação de unidade/universo/versão).'
      : `Operação SOMAR bloqueada entre tipos incompatíveis ("${leftType}" e "${rightType}"). Não é permitido somar razões, hipóteses, definições ou gates como se fossem contagens.`;
  } else if (operation === 'DIVIDIR') {
    compatible = leftType === 'contagem' && rightType === 'contagem';
    reason = compatible
      ? 'Divisão entre contagens permitida somente quando autorizada pelo registro positivo de razões (§21).'
      : `Operação DIVIDIR bloqueada entre "${leftType}" e "${rightType}".`;
  } else if (operation === 'CONJUGAR_LOGICO') {
    compatible =
      (leftType === 'predicado' || leftType === 'gate') &&
      (rightType === 'predicado' || rightType === 'gate');
    reason = compatible
      ? 'Conjunção lógica permitida entre predicados booleanos e gates epistêmicos.'
      : `Conjunção lógica bloqueada entre "${leftType}" e "${rightType}": exige predicados ou gates.`;
  } else {
    compatible = leftType === rightType && leftType !== 'hipotese';
    reason = compatible
      ? `Combinação estrutural homogênea do tipo "${leftType}" permitida sob auditoria.`
      : `Combinação matricial bloqueada entre "${leftType}" e "${rightType}" (tipos incompatíveis ou hipóteses não aditivas).`;
  }

  return {
    status: compatible ? 'VALIDO' : 'BLOQUEADO_SEMANTICO',
    epistemicStatus: compatible ? 'OBSERVADO' : 'BLOQUEADO',
    reason,
    value: {
      compatible,
      leftType,
      rightType,
      operation,
      reason,
    },
    warnings: [],
  };
}

/**
 * §22 — Invalidação Determinística de Derivados Dependentes
 * Quando qualquer dado base ou pressuposto muda, todos os nós descendentes são marcados como
 * INVALIDADO_AGUARDANDO_RECALCULO até execução determinística com o novo revisionId.
 */
export interface DependencyNodeState {
  nodeId: string;
  label: string;
  dependsOn: string[];
  lastComputedRevision: number;
  status: 'ATUALIZADO' | 'INVALIDADO_AGUARDANDO_RECALCULO';
}

export interface DependencyGraphLedger {
  revision: number;
  lastMutatedSource: string | null;
  nodes: DependencyNodeState[];
}

export function createInitialPicsDependencyLedger(): DependencyGraphLedger {
  return {
    revision: 1,
    lastMutatedSource: null,
    nodes: [
      {
        nodeId: 'growth-metrics',
        label: '§4 Crescimento, ΔR, CAGR e Identidade Multiplicativa',
        dependsOn: ['series_2022_2024'],
        lastComputedRevision: 1,
        status: 'ATUALIZADO',
      },
      {
        nodeId: 'exponential-test',
        label: '§5 Teste Exponencial Exato (R_2023² − R_2022·R_2024)',
        dependsOn: ['series_2022_2024'],
        lastComputedRevision: 1,
        status: 'ATUALIZADO',
      },
      {
        nodeId: 'capture-bounds',
        label: '§13 Limites Condicionais de Captura [c_min, c_max]',
        dependsOn: ['series_2022_2024', 'capture_assumptions'],
        lastComputedRevision: 1,
        status: 'ATUALIZADO',
      },
      {
        nodeId: 'causal-gate',
        label: '§17 Gate de Identificação Causal',
        dependsOn: ['series_2022_2024', 'causal_prerequisites'],
        lastComputedRevision: 1,
        status: 'ATUALIZADO',
      },
      {
        nodeId: 'etapa25-audit',
        label: 'ETAPA25 Auditoria Integrada e Exportação',
        dependsOn: ['series_2022_2024', 'capture_assumptions', 'causal_prerequisites', 'modality_selection'],
        lastComputedRevision: 1,
        status: 'ATUALIZADO',
      },
    ],
  };
}

export function invalidateDependentNodes(
  ledger: DependencyGraphLedger,
  mutatedSource: string
): DependencyGraphLedger {
  const nextRevision = ledger.revision + 1;
  return {
    revision: nextRevision,
    lastMutatedSource: mutatedSource,
    nodes: ledger.nodes.map((node) =>
      node.dependsOn.includes(mutatedSource)
        ? { ...node, status: 'INVALIDADO_AGUARDANDO_RECALCULO' }
        : node
    ),
  };
}

export function recomputeAllInvalidatedNodes(ledger: DependencyGraphLedger): DependencyGraphLedger {
  return {
    ...ledger,
    nodes: ledger.nodes.map((node) => ({
      ...node,
      lastComputedRevision: ledger.revision,
      status: 'ATUALIZADO',
    })),
  };
}
