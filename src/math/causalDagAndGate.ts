/**
 * LVCRETIVS — Avaliador Puro de Caminhos em DAGs Causais e Portão TRUTHMODE OCKHAM
 * Módulo determinístico de lógica causal e auditoria epistêmica fail-closed.
 */

export type EpistemicState =
  | 'OBSERVADO'
  | 'CALCULADO'
  | 'ESTIMADO'
  | 'NÃO_VERIFICADO'
  | 'CONFLITANTE'
  | 'INSUFICIENTE';

export type OperationalStatus =
  | 'PROCESSADO'
  | 'NÃO_PROCESSADO'
  | 'PROCESSAMENTO_INCOMPLETO'
  | 'ACESSO_INDISPONÍVEL';

export type DagPresetId = 'confounding' | 'mediation' | 'collider' | 'unobserved';

export interface DagControls {
  preset: DagPresetId;
  condZ: boolean; // Confundidor observado Z
  condM: boolean; // Mediador M (A -> M -> Y)
  condK: boolean; // Colisor K (A -> K <- Y) ou descendente
  condU: boolean; // Tentativa hipotética de observar U (só funciona se U for observável)
}

export interface DagPathReport {
  id: string;
  label: string;
  nodes: string;
  kind: 'causal_direto' | 'causal_mediado' | 'backdoor_confundidor' | 'colisor' | 'nao_observado';
  status: 'ABERTO' | 'BLOQUEADO' | 'VIÉS_INDUZIDO' | 'COLISOR_FECHADO';
  explanation: string;
}

export interface DagAnalysisResult {
  presetTitle: string;
  identificationState:
    | 'IDENTIFICÁVEL'
    | 'CONFUNDIDO_ABERTO'
    | 'SOBREAJUSTE_MEDIADOR'
    | 'VIÉS_DE_COLISOR'
    | 'BLOQUEADO_NÃO_OBSERVADO';
  epistemicState: EpistemicState;
  summary: string;
  paths: DagPathReport[];
  recommendedAdjustment: string;
}

export function evaluateDagPaths(controls: DagControls): DagAnalysisResult {
  const { preset, condZ, condM, condK } = controls;

  if (preset === 'confounding') {
    const paths: DagPathReport[] = [
      {
        id: 'p-direct',
        label: 'Efeito direto A → Y',
        nodes: 'A → Y',
        kind: 'causal_direto',
        status: 'ABERTO',
        explanation: 'Caminho causal direto preservado entre tratamento A e desfecho Y.',
      },
      {
        id: 'p-med',
        label: 'Caminho mediado A → M → Y',
        nodes: 'A → M → Y',
        kind: 'causal_mediado',
        status: condM ? 'BLOQUEADO' : 'ABERTO',
        explanation: condM
          ? 'Condicionar no mediador M bloqueia parte do efeito causal total e pode abrir viés M-estrutural se houver U.'
          : 'M permanece não condicionado; efeito total de A sobre Y é preservado.',
      },
      {
        id: 'p-backdoor-z',
        label: 'Porta dos fundos via confundidor Z',
        nodes: 'A ← Z → Y',
        kind: 'backdoor_confundidor',
        status: condZ ? 'BLOQUEADO' : 'ABERTO',
        explanation: condZ
          ? 'Condicionar em Z bloqueia o caminho espúrio A ← Z → Y.'
          : 'Sem ajuste em Z, o caminho não causal A ← Z → Y contamina a diferença bruta.',
      },
      {
        id: 'p-collider-k',
        label: 'Colisor K induzido por A e Y',
        nodes: 'A → K ← Y',
        kind: 'colisor',
        status: condK ? 'VIÉS_INDUZIDO' : 'COLISOR_FECHADO',
        explanation: condK
          ? 'Condicionar ou filtrar pelo colisor K (ou seleção amostral pós-tratamento) abre associação espúria entre A e Y.'
          : 'K é um colisor naturalmente fechado; não condicionar em K preserva independência nesse caminho.',
      },
    ];

    if (condK) {
      return {
        presetTitle: 'Estrutura canônica com confundidor Z, mediador M e colisor K',
        identificationState: 'VIÉS_DE_COLISOR',
        epistemicState: 'CONFLITANTE',
        summary: 'Viés de seleção/colisor: condicionar em K abre caminho espúrio A → [K] ← Y.',
        paths,
        recommendedAdjustment: 'Ajustar apenas {Z}; remover M e K do conjunto de condicionamento.',
      };
    }
    if (condM) {
      return {
        presetTitle: 'Estrutura canônica com confundidor Z, mediador M e colisor K',
        identificationState: 'SOBREAJUSTE_MEDIADOR',
        epistemicState: 'ESTIMADO',
        summary: 'Ajuste em M bloqueia o efeito indireto; estima apenas efeito direto controlado, não o ATE total.',
        paths,
        recommendedAdjustment: 'Para efeito total, condicionar em {Z} e não condicionar em M nem K.',
      };
    }
    if (!condZ) {
      return {
        presetTitle: 'Estrutura canônica com confundidor Z, mediador M e colisor K',
        identificationState: 'CONFUNDIDO_ABERTO',
        epistemicState: 'INSUFICIENTE',
        summary: 'Porta dos fundos A ← Z → Y aberta: associação observada mistura efeito causal e viés de seleção.',
        paths,
        recommendedAdjustment: 'Condicionar em {Z} (padronização, IPW ou estratificação) mantendo M e K livres.',
      };
    }
    return {
      presetTitle: 'Estrutura canônica com confundidor Z, mediador M e colisor K',
      identificationState: 'IDENTIFICÁVEL',
      epistemicState: 'CALCULADO',
      summary: 'Critério da porta dos fundos satisfeito pelo conjunto {Z}: caminho causal aberto e espúrios bloqueados.',
      paths,
      recommendedAdjustment: 'Conjunto mínimo suficiente: {Z}. Exige ainda positividade e consistência (SUTVA).',
    };
  }

  if (preset === 'mediation') {
    const paths: DagPathReport[] = [
      {
        id: 'p-med-direct',
        label: 'Efeito direto A → Y',
        nodes: 'A → Y',
        kind: 'causal_direto',
        status: 'ABERTO',
        explanation: 'Via direta independente do mediador M.',
      },
      {
        id: 'p-med-indirect',
        label: 'Via mediada A → M → Y',
        nodes: 'A → M → Y',
        kind: 'causal_mediado',
        status: condM ? 'BLOQUEADO' : 'ABERTO',
        explanation: condM
          ? 'Ajustar por M corta o efeito indireto (ex.: ajustar por renda pós-programa ao avaliar impacto educacional).'
          : 'M livre preserva a soma efeito direto + efeito indireto.',
      },
      {
        id: 'p-med-z',
        label: 'Confundidor basal Z → A, M, Y',
        nodes: 'A ← Z → Y',
        kind: 'backdoor_confundidor',
        status: condZ ? 'BLOQUEADO' : 'ABERTO',
        explanation: condZ
          ? 'Confundimento pré-tratamento em Z controlado.'
          : 'Sem ajuste em Z, base populacional difere antes da política.',
      },
    ];

    if (condM) {
      return {
        presetTitle: 'Armadilha de Pós-Tratamento (Mediador M)',
        identificationState: 'SOBREAJUSTE_MEDIADOR',
        epistemicState: 'CONFLITANTE',
        summary: 'Erro clássico em regressões de políticas públicas: controlar variável pós-tratamento M atenua ou inverte o efeito total.',
        paths,
        recommendedAdjustment: 'Nunca controlar M ao estimar o efeito total; ajustar somente por pré-tratamento {Z}.',
      };
    }
    return {
      presetTitle: 'Armadilha de Pós-Tratamento (Mediador M)',
      identificationState: condZ ? 'IDENTIFICÁVEL' : 'CONFUNDIDO_ABERTO',
      epistemicState: condZ ? 'CALCULADO' : 'INSUFICIENTE',
      summary: condZ
        ? 'Efeito causal total identificado ajustando apenas por Z e preservando o mediador M.'
        : 'Necessário ajustar pelo confundidor pré-tratamento Z.',
      paths,
      recommendedAdjustment: 'Ajustar por {Z} pré-tratamento; manter M não condicionado.',
    };
  }

  if (preset === 'collider') {
    const paths: DagPathReport[] = [
      {
        id: 'p-col-direct',
        label: 'Efeito causal real A → Y (nulo ou pequeno)',
        nodes: 'A → Y',
        kind: 'causal_direto',
        status: 'ABERTO',
        explanation: 'Relação causal estrutural de referência.',
      },
      {
        id: 'p-col-bias',
        label: 'Colisor de seleção / hospitalização / cadastro K',
        nodes: 'A → K ← Y',
        kind: 'colisor',
        status: condK ? 'VIÉS_INDUZIDO' : 'COLISOR_FECHADO',
        explanation: condK
          ? 'Viés de Berkson / seleção amostral: ao restringir a amostra a K=1 (ex.: apenas internados), A e Y ficam artificialmente correlacionados.'
          : 'K não condicionado não transmite associação entre A e Y.',
      },
    ];
    return {
      presetTitle: 'Viés de Colisor / Seleção Amostral (A → K ← Y)',
      identificationState: condK ? 'VIÉS_DE_COLISOR' : 'IDENTIFICÁVEL',
      epistemicState: condK ? 'CONFLITANTE' : 'CALCULADO',
      summary: condK
        ? 'Viés de colisor ativo: estratificar ou filtrar por K cria correlação espúria (inclusive sinal invertido).'
        : 'Sem condicionamento no colisor K, não há viés induzido por seleção pós-exposição.',
      paths,
      recommendedAdjustment: 'Evitar selecionar a amostra por K (ex.: apenas usuários ativos ou atendidos).',
    };
  }

  // unobserved
  const paths: DagPathReport[] = [
    {
      id: 'p-u-direct',
      label: 'Efeito causal alvo A → Y',
      nodes: 'A → Y',
      kind: 'causal_direto',
      status: 'ABERTO',
      explanation: 'Efeito causal que se deseja estimar.',
    },
    {
      id: 'p-u-z',
      label: 'Confundidor observado Z',
      nodes: 'A ← Z → Y',
      kind: 'backdoor_confundidor',
      status: condZ ? 'BLOQUEADO' : 'ABERTO',
      explanation: condZ ? 'Via por Z bloqueada.' : 'Via por Z ainda aberta.',
    },
    {
      id: 'p-u-lat',
      label: 'Confundidor não observado U (motivação / gravidade latente)',
      nodes: 'A ← U → Y',
      kind: 'nao_observado',
      status: 'ABERTO',
      explanation: 'U não foi medido nos registros administrativos; nenhum ajuste em variáveis observadas bloqueia A ← U → Y.',
    },
  ];
  return {
    presetTitle: 'Confundimento Latente Não Observado (A ← U → Y)',
    identificationState: 'BLOQUEADO_NÃO_OBSERVADO',
    epistemicState: 'INSUFICIENTE',
    summary:
      'Fail-closed: mesmo ajustando por Z, a porta dos fundos via U latente permanece aberta. Identificação pontual sem suposições adicionais é impossível.',
    paths,
    recommendedAdjustment:
      'Aplicar limites de Manski (Lab h), análise de sensibilidade (E-value) ou buscar instrumento/descontinuidade (VI/RDD).',
  };
}

// ---------------------------------------------------------------------------
// 2. Portão TRUTHMODE OCKHAM & Matriz de Verificação (Lab k)
// ---------------------------------------------------------------------------

export interface ClaimGateInput {
  claimId: string;
  claimText: string;
  proposedState: EpistemicState;
  sourceOpened: boolean;
  hasExactLocator: boolean;
  independenceTested: boolean;
  falsifier: string;
  alternativeHypothesis: string;
  assumptionsCount: number;
  simplerAlternativeAvailable: boolean;
}

export interface ClaimGateVerdict {
  releaseAllowed: boolean;
  effectiveState: EpistemicState;
  operationalStatus: OperationalStatus;
  issueCodes: string[];
  reasons: string[];
  ockhamParsimonyNote: string;
}

export function evaluateTruthmodeOckhamGate(input: ClaimGateInput): ClaimGateVerdict {
  const issueCodes: string[] = [];
  const reasons: string[] = [];

  if (!input.claimText.trim()) {
    issueCodes.push('UNVERIFIED_CLAIM');
    reasons.push('Afirmação vazia: não é possível avaliar sem proposição explícita.');
  }
  if (!input.sourceOpened) {
    issueCodes.push('SOURCE_NOT_OPENED');
    reasons.push('Fonte primária não aberta diretamente no ambiente (falha no protocolo de Prova de Acesso).');
  }
  if (!input.hasExactLocator) {
    issueCodes.push('MISSING_EXACT_LOCATOR');
    reasons.push('Localizador exato (arquivo, linha ou página) ausente.');
  }
  if (!input.falsifier.trim()) {
    issueCodes.push('FALSIFIER_MISSING');
    reasons.push('Falseador operacional ausente: afirmação empírica deve explicitar o que a refutaria.');
  }
  if (!input.alternativeHypothesis.trim()) {
    issueCodes.push('NO_COMPETING_HYPOTHESIS');
    reasons.push('Nenhuma hipótese alternativa concorrente (ex.: confundimento, erro de medição) foi explicitada.');
  }
  if (!input.independenceTested) {
    issueCodes.push('INDEPENDENCE_UNVERIFIED');
    reasons.push('Independência entre fontes ainda não verificada.');
  }

  let effectiveState: EpistemicState = input.proposedState;
  let releaseAllowed = true;
  let operationalStatus: OperationalStatus = 'PROCESSADO';

  if (
    issueCodes.includes('SOURCE_NOT_OPENED') ||
    issueCodes.includes('MISSING_EXACT_LOCATOR') ||
    issueCodes.includes('UNVERIFIED_CLAIM')
  ) {
    releaseAllowed = false;
    effectiveState = input.sourceOpened ? 'INSUFICIENTE' : 'NÃO_VERIFICADO';
    operationalStatus = input.sourceOpened ? 'PROCESSAMENTO_INCOMPLETO' : 'ACESSO_INDISPONÍVEL';
  } else if (issueCodes.includes('FALSIFIER_MISSING') || issueCodes.includes('NO_COMPETING_HYPOTHESIS')) {
    releaseAllowed = false;
    effectiveState = 'INSUFICIENTE';
    operationalStatus = 'PROCESSAMENTO_INCOMPLETO';
  }

  let ockhamParsimonyNote =
    'Parcimônia condicional satisfeita: explicação explicita premissas e competidor alternativo.';
  if (input.simplerAlternativeAvailable && input.assumptionsCount > 2) {
    issueCodes.push('OCKHAM_PARSIMONY_ALERT');
    ockhamParsimonyNote =
      'Alerta de Ockham: existe modelo mais parcimonioso compatível com os mesmos dados; o acréscimo de parâmetros exige ganho empírico explícito.';
  }

  return {
    releaseAllowed,
    effectiveState,
    operationalStatus,
    issueCodes,
    reasons,
    ockhamParsimonyNote,
  };
}

export interface ChecklistEvaluationResult {
  completedCount: number;
  totalCount: number;
  ratio: number;
  readinessStatus: 'PRONTO_CONDICIONAL' | 'INCOMPLETO_FAIL_CLOSED' | 'NÃO_INICIADO';
  missingIndices: number[];
}

export function evaluateChecklistProgress(checked: boolean[]): ChecklistEvaluationResult {
  const totalCount = checked.length;
  if (totalCount === 0) {
    return {
      completedCount: 0,
      totalCount: 0,
      ratio: 0,
      readinessStatus: 'NÃO_INICIADO',
      missingIndices: [],
    };
  }
  const missingIndices: number[] = [];
  let completedCount = 0;
  checked.forEach((val, idx) => {
    if (val) {
      completedCount += 1;
    } else {
      missingIndices.push(idx + 1);
    }
  });
  const ratio = completedCount / totalCount;
  let readinessStatus: ChecklistEvaluationResult['readinessStatus'] = 'INCOMPLETO_FAIL_CLOSED';
  if (completedCount === 0) {
    readinessStatus = 'NÃO_INICIADO';
  } else if (completedCount === totalCount) {
    readinessStatus = 'PRONTO_CONDICIONAL';
  }
  return {
    completedCount,
    totalCount,
    ratio,
    readinessStatus,
    missingIndices,
  };
}

// ---------------------------------------------------------------------------
// 3. Busca Determinística Segura (trata termos sempre como texto literal)
// ---------------------------------------------------------------------------

export interface SearchableEntry {
  id: string;
  title: string;
  category: string;
  keywords: string;
  summary: string;
  hashTarget: string;
}

export function normalizePortugueseSearch(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function searchCorpusIndex(entries: SearchableEntry[], query: string, limit = 30): SearchableEntry[] {
  const clean = normalizePortugueseSearch(query);
  if (!clean) return entries.slice(0, limit);
  const terms = clean.split(/\s+/).filter(Boolean);
  const scored: { entry: SearchableEntry; score: number }[] = [];

  for (const entry of entries) {
    const haystackId = normalizePortugueseSearch(entry.id);
    const haystackTitle = normalizePortugueseSearch(entry.title);
    const haystackKeywords = normalizePortugueseSearch(entry.keywords);
    const haystackSummary = normalizePortugueseSearch(entry.summary);
    const combined = `${haystackId} ${haystackTitle} ${haystackKeywords} ${haystackSummary}`;

    const allMatch = terms.every((term) => combined.includes(term));
    if (!allMatch) continue;

    let score = 0;
    for (const term of terms) {
      if (haystackId === term) score += 100;
      else if (haystackId.includes(term)) score += 30;
      if (haystackTitle.includes(term)) score += 20;
      if (haystackKeywords.includes(term)) score += 10;
      if (haystackSummary.includes(term)) score += 5;
    }
    scored.push({ entry, score });
  }

  scored.sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id));
  return scored.slice(0, limit).map((s) => s.entry);
}
