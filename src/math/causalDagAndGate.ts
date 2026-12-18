/**
 * LVCRETIVS — Avaliador Puro de Caminhos em DAGs Causais, Portão TRUTHMODE OCKHAM v3.0 e Busca Paginada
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

// ---------------------------------------------------------------------------
// 1. Avaliador de DAGs Causais (Restrito aos 4 Presets Acíclicos Fixos — Lab a)
// ---------------------------------------------------------------------------

export type DagPresetId = 'confounding' | 'mediation' | 'collider' | 'unobserved';

export interface DagControls {
  preset: DagPresetId;
  condZ: boolean; // Confundidor observado Z
  condM: boolean; // Mediador M (A -> M -> Y)
  condK: boolean; // Colisor K (A -> K <- Y)
  /** U é latente por definição; este sinalizador nunca torna U observável */
  condU?: boolean;
}

export interface DagApplicableControls {
  condZ: boolean;
  condM: boolean;
  condK: boolean;
  condU: false;
  disabledReasons: {
    condZ?: string;
    condM?: string;
    condK?: string;
    condU: string;
  };
}

export interface DagPathReport {
  id: string;
  label: string;
  nodes: string;
  kind: 'causal_direto' | 'causal_mediado' | 'backdoor_confundidor' | 'colisor' | 'nao_observado';
  status: 'ABERTO' | 'BLOQUEADO' | 'VIÉS_INDUZIDO' | 'COLISOR_FECHADO';
  explanation: string;
}

export type DagIssueCode =
  | 'BACKDOOR_Z_OPEN'
  | 'MEDIATOR_M_CONDITIONED'
  | 'COLLIDER_K_CONDITIONED'
  | 'LATENT_U_OPEN';

export interface DagIssue {
  code: DagIssueCode;
  severity: 'CRÍTICO' | 'BLOQUEIO';
  pathNodes: string;
  description: string;
}

export interface DagAnalysisResult {
  preset: DagPresetId;
  presetTitle: string;
  scopeRestrictionNote: string;
  applicableControls: DagApplicableControls;
  identificationState:
    | 'IDENTIFICÁVEL'
    | 'CONFUNDIDO_ABERTO'
    | 'SOBREAJUSTE_MEDIADOR'
    | 'VIÉS_DE_COLISOR'
    | 'BLOQUEADO_NÃO_OBSERVADO'
    | 'MÚLTIPLAS_VIOLAÇÕES_SIMULTÂNEAS';
  identificationLabel: string;
  /** Nunca retorna ESTIMADO porque este laboratório não executa estimador numérico */
  epistemicState: Exclude<EpistemicState, 'ESTIMADO'>;
  simultaneousIssues: DagIssue[];
  graphicalValidity: string;
  estimandIdentification: string;
  cdeDefinitionNote: string | null;
  numericalEstimationStatus: string;
  summary: string;
  paths: DagPathReport[];
  recommendedAdjustment: string;
}

const FIXED_DAG_SCOPE_NOTE =
  'Escopo restrito a 4 presets acíclicos fixos (sem edição arbitrária de grafos ou descendentes arbitrários de colisores). Validade gráfica depende integralmente de o DAG declarado representar o mecanismo gerador real.';

const LATENT_U_DISABLED_REASON =
  'Variável latente U não pode tornar-se observável por uma caixa de seleção; apenas nova coleta empírica, instrumento válido ou análise de sensibilidade lidam com U.';

export function getDagApplicableControls(preset: DagPresetId): DagApplicableControls {
  if (preset === 'confounding') {
    return {
      condZ: true,
      condM: true,
      condK: true,
      condU: false,
      disabledReasons: { condU: LATENT_U_DISABLED_REASON },
    };
  }
  if (preset === 'mediation') {
    return {
      condZ: true,
      condM: true,
      condK: false,
      condU: false,
      disabledReasons: {
        condK: 'Este preset não contém colisor K no grafo declarado.',
        condU: LATENT_U_DISABLED_REASON,
      },
    };
  }
  if (preset === 'collider') {
    return {
      condZ: false,
      condM: false,
      condK: true,
      condU: false,
      disabledReasons: {
        condZ: 'Este preset isola o colisor K e não declara confundidor Z.',
        condM: 'Este preset não declara mediador M.',
        condU: LATENT_U_DISABLED_REASON,
      },
    };
  }
  return {
    condZ: true,
    condM: false,
    condK: false,
    condU: false,
    disabledReasons: {
      condM: 'Este preset foca confundimento latente U e não declara mediador M.',
      condK: 'Este preset não declara colisor K.',
      condU: LATENT_U_DISABLED_REASON,
    },
  };
}

export function evaluateDagPaths(controls: DagControls): DagAnalysisResult {
  const { preset } = controls;
  const applicable = getDagApplicableControls(preset);
  // Ignora controles inaplicáveis ao preset para impedir estados fantasmas
  const condZ = applicable.condZ ? controls.condZ : false;
  const condM = applicable.condM ? controls.condM : false;
  const condK = applicable.condK ? controls.condK : false;

  const paths: DagPathReport[] = [];
  const issues: DagIssue[] = [];
  let presetTitle = '';
  let recommendedAdjustment = '';

  if (preset === 'confounding') {
    presetTitle = 'Estrutura canônica com confundidor Z, mediador M e colisor K';
    paths.push(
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
          ? 'Condicionar no mediador M bloqueia o efeito indireto A → M → Y, impedindo identificação do efeito total (ATE).'
          : 'M permanece não condicionado; efeito total de A sobre Y é preservado neste caminho.',
      },
      {
        id: 'p-backdoor-z',
        label: 'Porta dos fundos via confundidor Z',
        nodes: 'A ← Z → Y',
        kind: 'backdoor_confundidor',
        status: condZ ? 'BLOQUEADO' : 'ABERTO',
        explanation: condZ
          ? 'Condicionar em Z bloqueia o caminho não causal A ← Z → Y.'
          : 'Sem ajuste em Z, o caminho não causal A ← Z → Y permanece aberto e contamina a diferença bruta.',
      },
      {
        id: 'p-collider-k',
        label: 'Colisor K induzido por A e Y',
        nodes: 'A → K ← Y',
        kind: 'colisor',
        status: condK ? 'VIÉS_INDUZIDO' : 'COLISOR_FECHADO',
        explanation: condK
          ? 'Condicionar ou filtrar pelo colisor K (seleção amostral pós-tratamento) abre associação espúria entre A e Y.'
          : 'K é um colisor naturalmente fechado: não condicionar em K impede transmissão de associação por ESTE caminho (sem implicar independência marginal entre A e Y se houver outros caminhos abertos).',
      }
    );

    if (!condZ) {
      issues.push({
        code: 'BACKDOOR_Z_OPEN',
        severity: 'BLOQUEIO',
        pathNodes: 'A ← Z → Y',
        description: 'Porta dos fundos via confundidor Z permanece aberta.',
      });
    }
    if (condM) {
      issues.push({
        code: 'MEDIATOR_M_CONDITIONED',
        severity: 'CRÍTICO',
        pathNodes: 'A → [M] → Y',
        description:
          'Condicionamento em mediador pós-tratamento M bloqueia a via indireta e invalida a identificação do efeito total (ATE).',
      });
    }
    if (condK) {
      issues.push({
        code: 'COLLIDER_K_CONDITIONED',
        severity: 'CRÍTICO',
        pathNodes: 'A → [K] ← Y',
        description: 'Condicionamento no colisor K abre associação espúria (viés de seleção/colisor).',
      });
    }
    recommendedAdjustment = 'Para efeito causal total (ATE): ajustar apenas {Z}; manter M e K livres.';
  } else if (preset === 'mediation') {
    presetTitle = 'Armadilha de Pós-Tratamento (Mediador M e Confundidor Basal Z)';
    paths.push(
      {
        id: 'p-med-direct',
        label: 'Efeito direto A → Y',
        nodes: 'A → Y',
        kind: 'causal_direto',
        status: 'ABERTO',
        explanation: 'Via causal direta independente do mediador M.',
      },
      {
        id: 'p-med-indirect',
        label: 'Via mediada A → M → Y',
        nodes: 'A → M → Y',
        kind: 'causal_mediado',
        status: condM ? 'BLOQUEADO' : 'ABERTO',
        explanation: condM
          ? 'Ajustar por M corta o efeito indireto e impede estimar o efeito total (ATE).'
          : 'M livre preserva a soma efeito direto + efeito indireto.',
      },
      {
        id: 'p-med-z',
        label: 'Confundidor basal Z → A, M, Y',
        nodes: 'A ← Z → Y',
        kind: 'backdoor_confundidor',
        status: condZ ? 'BLOQUEADO' : 'ABERTO',
        explanation: condZ
          ? 'Confundimento pré-tratamento em Z bloqueado neste caminho.'
          : 'Sem ajuste em Z, o caminho de porta dos fundos A ← Z → Y permanece aberto.',
      }
    );

    if (!condZ) {
      issues.push({
        code: 'BACKDOOR_Z_OPEN',
        severity: 'BLOQUEIO',
        pathNodes: 'A ← Z → Y',
        description: 'Porta dos fundos via confundidor pré-tratamento Z permanece aberta.',
      });
    }
    if (condM) {
      issues.push({
        code: 'MEDIATOR_M_CONDITIONED',
        severity: 'CRÍTICO',
        pathNodes: 'A → [M] → Y',
        description: 'Condicionar no mediador pós-tratamento M bloqueia o efeito indireto do ATE total.',
      });
    }
    recommendedAdjustment = 'Para efeito causal total (ATE): ajustar apenas por pré-tratamento {Z}; não condicionar em M.';
  } else if (preset === 'collider') {
    presetTitle = 'Viés de Colisor / Seleção Amostral (A → K ← Y)';
    paths.push(
      {
        id: 'p-col-direct',
        label: 'Efeito causal real A → Y',
        nodes: 'A → Y',
        kind: 'causal_direto',
        status: 'ABERTO',
        explanation: 'Relação causal estrutural de referência sob o DAG declarado.',
      },
      {
        id: 'p-col-bias',
        label: 'Colisor de seleção / hospitalização / cadastro K',
        nodes: 'A → K ← Y',
        kind: 'colisor',
        status: condK ? 'VIÉS_INDUZIDO' : 'COLISOR_FECHADO',
        explanation: condK
          ? 'Viés de Berkson / seleção amostral: ao restringir ou estratificar por K, A e Y adquirem associação espúria.'
          : 'K não condicionado bloqueia a transmissão de associação por ESTE caminho (não implica independência marginal entre A e Y enquanto A → Y existir).',
      }
    );

    if (condK) {
      issues.push({
        code: 'COLLIDER_K_CONDITIONED',
        severity: 'CRÍTICO',
        pathNodes: 'A → [K] ← Y',
        description: 'Condicionar ou filtrar pelo colisor K abre viés de seleção/Berkson.',
      });
    }
    recommendedAdjustment = 'Não filtrar nem estratificar por K (seleção pós-exposição); conjunto de ajuste mínimo = ∅.';
  } else {
    presetTitle = 'Confundimento Latente Não Observado (A ← U → Y)';
    paths.push(
      {
        id: 'p-u-direct',
        label: 'Efeito causal alvo A → Y',
        nodes: 'A → Y',
        kind: 'causal_direto',
        status: 'ABERTO',
        explanation: 'Efeito causal alvo sob o DAG declarado.',
      },
      {
        id: 'p-u-z',
        label: 'Confundidor observado Z',
        nodes: 'A ← Z → Y',
        kind: 'backdoor_confundidor',
        status: condZ ? 'BLOQUEADO' : 'ABERTO',
        explanation: condZ ? 'Via por Z bloqueada pelo ajuste.' : 'Via por Z ainda aberta (falha adicional).',
      },
      {
        id: 'p-u-lat',
        label: 'Confundidor não observado U (motivação / gravidade latente)',
        nodes: 'A ← U → Y',
        kind: 'nao_observado',
        status: 'ABERTO',
        explanation:
          'U é latente (não medido nos registros): nenhum ajuste em variáveis observadas bloqueia A ← U → Y.',
      }
    );

    if (!condZ) {
      issues.push({
        code: 'BACKDOOR_Z_OPEN',
        severity: 'BLOQUEIO',
        pathNodes: 'A ← Z → Y',
        description: 'Confundidor observado Z também está sem ajuste, somando viés adicional ao latente U.',
      });
    }
    issues.push({
      code: 'LATENT_U_OPEN',
      severity: 'BLOQUEIO',
      pathNodes: 'A ← U → Y',
      description: 'Porta dos fundos via U não observado permanece aberta em qualquer combinação de variáveis observadas.',
    });
    recommendedAdjustment =
      'Ajustar por {Z} elimina apenas o viés via Z; para U latente, aplicar limites de Manski (Lab h), E-value ou desenho quase-experimental (VI/RDD).';
  }

  let identificationState: DagAnalysisResult['identificationState'];
  let identificationLabel: string;
  let epistemicState: DagAnalysisResult['epistemicState'];

  if (issues.length === 0) {
    identificationState = 'IDENTIFICÁVEL';
    identificationLabel = 'IDENTIFICÁVEL (sob o DAG e hipóteses declarados)';
    epistemicState = 'CALCULADO';
  } else if (issues.length > 1) {
    identificationState = 'MÚLTIPLAS_VIOLAÇÕES_SIMULTÂNEAS';
    identificationLabel = `MÚLTIPLAS VIOLAÇÕES SIMULTÂNEAS (${issues.length} caminhos problemáticos ativos)`;
    const hasActiveDistortion = issues.some(
      (i) => i.code === 'COLLIDER_K_CONDITIONED' || i.code === 'MEDIATOR_M_CONDITIONED'
    );
    epistemicState = hasActiveDistortion ? 'CONFLITANTE' : 'INSUFICIENTE';
  } else {
    const only = issues[0];
    if (only.code === 'COLLIDER_K_CONDITIONED') {
      identificationState = 'VIÉS_DE_COLISOR';
      identificationLabel = 'NÃO IDENTIFICÁVEL — VIÉS DE COLISOR ATIVO';
      epistemicState = 'CONFLITANTE';
    } else if (only.code === 'MEDIATOR_M_CONDITIONED') {
      identificationState = 'SOBREAJUSTE_MEDIADOR';
      identificationLabel = 'ATE TOTAL NÃO IDENTIFICÁVEL — MEDIADOR M CONDICIONADO';
      epistemicState = 'CONFLITANTE';
    } else if (only.code === 'LATENT_U_OPEN') {
      identificationState = 'BLOQUEADO_NÃO_OBSERVADO';
      identificationLabel = 'BLOQUEADO — CONFUNDIDOR LATENTE U NÃO OBSERVADO';
      epistemicState = 'INSUFICIENTE';
    } else {
      identificationState = 'CONFUNDIDO_ABERTO';
      identificationLabel = 'NÃO IDENTIFICÁVEL — PORTA DOS FUNDOS ABERTA';
      epistemicState = 'INSUFICIENTE';
    }
  }

  const cdeDefinitionNote = condM
    ? 'Definição de Efeito Direto Controlado: CDE(m) = E[Y(1, m) − Y(0, m)]. Condicionar ingenuamente em M NÃO identifica automaticamente CDE(m): exige intervenção bem definida em M, consistência, positividade, ausência de confundimento não ajustado entre A→Y e entre M→Y, e ausência de colisor/seleção aberta.'
    : null;

  const graphicalValidity =
    issues.length === 0
      ? 'Critério da porta dos fundos satisfeito sob a topologia declarada deste preset.'
      : `Validade gráfica violada por ${issues.length} problema(s) simultâneo(s): ${issues.map((i) => i.pathNodes).join(' + ')}.`;

  let estimandIdentification: string;
  if (issues.length === 0) {
    estimandIdentification =
      'Estimando ATE = E[Y(1) − Y(0)] graficamente identificável sob o DAG declarado, condicionado adicionalmente a consistência (SUTVA), positividade P(A=a|Z=z) > 0 e ausência de erro de medição.';
  } else if (condM && !condK && issues.length === 1) {
    estimandIdentification =
      'ATE total NÃO é identificável com M condicionado. Um eventual CDE(m) exigiria premissas adicionais de intervenção em M e ausência de confundimento M–Y não garantidas pelo mero condicionamento.';
  } else {
    estimandIdentification =
      'Nenhum efeito causal total pontual (ATE) é identificável nesta configuração; todas as violações listadas atuam em paralelo.';
  }

  const numericalEstimationStatus =
    'NÃO_EXECUTADA — Este laboratório avalia apenas regras gráficas (d-separação nos 4 presets); nenhum dado empírico ou estimador numérico foi rodado, logo o estado epistêmico nunca é ESTIMADO.';

  const summary =
    issues.length === 0
      ? 'IDENTIFICÁVEL (sob o DAG e hipóteses declarados): caminhos não causais bloqueados e vias causais preservadas, sujeito a consistência e positividade.'
      : issues.map((i) => `${i.pathNodes}: ${i.description}`).join(' | ');

  return {
    preset,
    presetTitle,
    scopeRestrictionNote: FIXED_DAG_SCOPE_NOTE,
    applicableControls: applicable,
    identificationState,
    identificationLabel,
    epistemicState,
    simultaneousIssues: issues,
    graphicalValidity,
    estimandIdentification,
    cdeDefinitionNote,
    numericalEstimationStatus,
    summary,
    paths,
    recommendedAdjustment,
  };
}

// ---------------------------------------------------------------------------
// 2. Portão Estruturado TRUTHMODE OCKHAM v3.0 & RAZOR_GATE (Lab k)
// ---------------------------------------------------------------------------

export type ClaimCategory = 'EMPÍRICO' | 'MATEMÁTICO' | 'HISTÓRICO' | 'NORMATIVO';

export type SourceAccessLevel =
  | 'NÃO_ACESSADA'
  | 'LOCALIZADA'
  | 'ABERTA_PARCIAL'
  | 'ABERTA_SUFICIENTE'
  | 'ABERTA_INTEGRAL'
  | 'INACESSÍVEL';

export type CorroborationRequirement = 'FONTE_ÚNICA_LIMITADA' | 'MÚLTIPLAS_FONTES_INDEPENDENTES';

export type CorroborationStatus =
  | 'FONTE_ÚNICA'
  | 'MÚLTIPLAS_FONTES_DEPENDENTES'
  | 'MÚLTIPLAS_FONTES_INDEPENDENTES'
  | 'CORROBORAÇÃO_NÃO_AVALIADA';

export type FalsifierSearchStatus = 'NÃO_EXECUTADA' | 'EXECUTADA_SEM_REFUTAÇÃO' | 'EXECUTADA_REFUTADA';

export interface ClaimDependency {
  claimId: string;
  status: 'OK' | 'BLOQUEADA' | 'CONFLITANTE';
}

export interface RazorComparisonInput {
  hasSimplerCandidate: boolean;
  sameScopeAndTarget: boolean;
  simplerExplanatoryAdequacy: boolean;
  simplerPerformanceEquivalentOrBetter: boolean;
  assumptionsRemoved: string;
  relevantLosses: string;
}

export interface StructuredClaimRecord {
  claimId: string;
  claimCategory: ClaimCategory;
  statement: string;
  referent: string;
  scope: string;
  /** Proposta do autor — o portão NUNCA a promove automaticamente sem lastro verificado */
  requestedTargetState: EpistemicState;
  sourceAccessLevel: SourceAccessLevel;
  accessAttempted: boolean;
  accessFailureReason: string;
  sourceId: string;
  sourceVersion: string;
  excerpt: string;
  locator: string;
  entailmentVerified: boolean;
  corroborationRequirement: CorroborationRequirement;
  corroborationStatus: CorroborationStatus;
  hasUnresolvedConflict: boolean;
  assumptions: string[];
  dependencies: ClaimDependency[];
  // Verificações específicas por categoria
  falsifier: string;
  falsifierSearchStatus: FalsifierSearchStatus;
  formalProofOrDerivation: string;
  philologicalWitness: string;
  normativeCriterion: string;
  alternativeHypothesis: string;
  razorComparison: RazorComparisonInput;
  consequentialDecision: boolean;
}

export interface ClaimGateVerdict {
  claimId: string;
  releaseAllowed: boolean;
  humanReviewRequired: boolean;
  effectiveState: EpistemicState;
  requestedStateHonored: boolean;
  stateDerivationNote: string;
  operationalStatus: OperationalStatus;
  blockedByDependenciesOnly: boolean;
  issueCodes: string[];
  reasons: string[];
  razorGateVerdict: 'ADEQUADA' | 'PREFERIR_MAIS_SIMPLES' | 'NÃO_SIMPLIFICAR_POR_PERDA_RELEVANTE' | 'SEM_CONCORRENTE_MAIS_SIMPLES';
  ockhamParsimonyNote: string;
}

export function evaluateTruthmodeOckhamGate(input: StructuredClaimRecord): ClaimGateVerdict {
  const issueCodes: string[] = [];
  const reasons: string[] = [];

  // 1. Estrutura básica da afirmação (enunciado, referente, escopo)
  if (!input.statement.trim()) {
    issueCodes.push('UNVERIFIED_CLAIM');
    reasons.push('Enunciado vazio: não é possível avaliar sem proposição explícita.');
  }
  if (!input.referent.trim()) {
    issueCodes.push('MISSING_REFERENT');
    reasons.push('Referente/objeto não especificado.');
  }
  if (!input.scope.trim()) {
    issueCodes.push('MISSING_SCOPE');
    reasons.push('Escopo e limites da afirmação não especificados.');
  }

  // 2. Separação rigorosa entre SOURCE_NOT_OPENED e ACESSO_INDISPONÍVEL
  const isInaccessible = input.sourceAccessLevel === 'INACESSÍVEL';
  const isNotOpened =
    input.sourceAccessLevel === 'NÃO_ACESSADA' || input.sourceAccessLevel === 'LOCALIZADA';
  const isPartialOnly = input.sourceAccessLevel === 'ABERTA_PARCIAL';

  if (isInaccessible) {
    issueCodes.push('SOURCE_INACCESSIBLE');
    reasons.push(
      input.accessFailureReason.trim()
        ? `Acesso tentado e indisponível: ${input.accessFailureReason.trim()}.`
        : 'Fonte marcada como INACESSÍVEL, mas sem registro do motivo técnico da falha de acesso.'
    );
    if (!input.accessAttempted) {
      issueCodes.push('ACCESS_ATTEMPT_UNLOGGED');
      reasons.push('Status INACESSÍVEL exige registro de tentativa efetiva de acesso (accessAttempted = true).');
    }
  } else if (isNotOpened) {
    issueCodes.push('SOURCE_NOT_OPENED');
    reasons.push(
      'Fonte não foi aberta (NÃO_ACESSADA/LOCALIZADA). Distinto de ACESSO_INDISPONÍVEL: o protocolo exige abertura direta antes de promover a afirmação.'
    );
  } else if (isPartialOnly) {
    issueCodes.push('SOURCE_PARTIALLY_OPENED');
    reasons.push(
      'Fonte aberta apenas parcialmente (ABERTA_PARCIAL): insuficiente para liberação irrestrita; restringir escopo ou abrir trecho suficiente.'
    );
  }

  // 3. Registro de proveniência e relação de suporte (entailment)
  if (!input.sourceId.trim() || !input.sourceVersion.trim()) {
    issueCodes.push('MISSING_SOURCE_METADATA');
    reasons.push('Identificador da fonte (sourceId) e versão/hash (sourceVersion) são obrigatórios.');
  }
  if (!input.locator.trim()) {
    issueCodes.push('MISSING_EXACT_LOCATOR');
    reasons.push('Localizador exato (arquivo, seção, linha, página ou equação) ausente.');
  }
  if (!input.excerpt.trim()) {
    issueCodes.push('MISSING_READ_EXCERPT');
    reasons.push('Âncora/trecho efetivamente lido (excerpt) ausente.');
  }
  if (!input.entailmentVerified) {
    issueCodes.push('UNVERIFIED_ENTAILMENT');
    reasons.push('Fonte aberta sem verificação explícita da relação de suporte (entailment) entre o trecho e o enunciado.');
  }

  // 4. Corroboração e independência de fontes (agora bloqueia releaseAllowed quando exigida)
  if (input.corroborationRequirement === 'MÚLTIPLAS_FONTES_INDEPENDENTES') {
    if (input.corroborationStatus === 'MÚLTIPLAS_FONTES_DEPENDENTES') {
      issueCodes.push('DEPENDENT_SOURCES_ONLY');
      reasons.push(
        'As múltiplas fontes compartilham linhagem comum (dependentes) e não contam como corroboração independente.'
      );
    } else if (input.corroborationStatus !== 'MÚLTIPLAS_FONTES_INDEPENDENTES') {
      issueCodes.push('INDEPENDENCE_UNVERIFIED');
      reasons.push(
        'O escopo exige múltiplas fontes independentes, mas a independência das fontes não foi verificada.'
      );
    }
  } else if (input.corroborationStatus === 'CORROBORAÇÃO_NÃO_AVALIADA') {
    issueCodes.push('CORROBORATION_UNASSESSED');
    reasons.push('Status de corroboração ainda não foi registrado.');
  }

  // 5. Verificação adequada à categoria da proposição (sem aplicar falseador empírico cegamente a matemática)
  if (input.claimCategory === 'EMPÍRICO') {
    if (!input.falsifier.trim()) {
      issueCodes.push('FALSIFIER_MISSING');
      reasons.push('Proposição EMPÍRICA exige falseador operacional observável.');
    }
    if (input.falsifierSearchStatus === 'NÃO_EXECUTADA') {
      issueCodes.push('FALSIFIER_SEARCH_NOT_RUN');
      reasons.push('Busca ativa por falseador/contraexemplo ainda não foi executada.');
    } else if (input.falsifierSearchStatus === 'EXECUTADA_REFUTADA') {
      issueCodes.push('CLAIM_REFUTED');
      reasons.push('A busca por falseador encontrou refutação empírica direta.');
    }
    if (!input.alternativeHypothesis.trim()) {
      issueCodes.push('NO_COMPETING_HYPOTHESIS');
      reasons.push('Proposição EMPÍRICA deve explicitar ao menos uma hipótese concorrente (ex.: confundimento ou viés de medição).');
    }
  } else if (input.claimCategory === 'MATEMÁTICO') {
    if (!input.formalProofOrDerivation.trim()) {
      issueCodes.push('MISSING_FORMAL_DERIVATION');
      reasons.push('Proposição MATEMÁTICA exige derivação analítica, prova formal ou verificação computacional determinística.');
    }
  } else if (input.claimCategory === 'HISTÓRICO') {
    if (!input.philologicalWitness.trim()) {
      issueCodes.push('MISSING_PHILOLOGICAL_WITNESS');
      reasons.push('Proposição HISTÓRICA/FILOLÓGICA exige testemunho textual primário e delimitação contra anacronismo.');
    }
  } else if (input.claimCategory === 'NORMATIVO') {
    if (!input.normativeCriterion.trim()) {
      issueCodes.push('MISSING_NORMATIVE_CRITERION');
      reasons.push('Proposição NORMATIVA exige explicitação do critério institucional/valorativo e da autoridade de escopo.');
    }
  }

  // 6. Conflito não resolvido e dependências (bloqueio parcial apenas dos dependentes)
  if (input.hasUnresolvedConflict) {
    issueCodes.push('UNRESOLVED_CONFLICT');
    reasons.push('Existe conflito substantivo não resolvido entre fontes ou testes; manter estado CONFLITANTE.');
  }

  const brokenDeps = input.dependencies.filter((d) => d.status !== 'OK');
  if (brokenDeps.length > 0) {
    issueCodes.push('UPSTREAM_DEPENDENCY_BLOCKED');
    reasons.push(
      `Bloqueio propagado somente a esta afirmação dependente devido a pendência em: ${brokenDeps
        .map((d) => `${d.claimId} (${d.status})`)
        .join(', ')}.`
    );
  }

  // 7. RAZOR_GATE — Parcimônia condicional comparativa (substitui corte arbitrário assumptionsCount > 2)
  const rc = input.razorComparison;
  let razorGateVerdict: ClaimGateVerdict['razorGateVerdict'] = 'SEM_CONCORRENTE_MAIS_SIMPLES';
  let ockhamParsimonyNote =
    'Nenhum concorrente estritamente mais simples foi declarado no mesmo escopo; premissas registradas explicitamente.';

  if (rc.hasSimplerCandidate) {
    if (!rc.sameScopeAndTarget) {
      razorGateVerdict = 'ADEQUADA';
      ockhamParsimonyNote =
        'RAZOR_GATE: candidato mais simples não cobre o mesmo escopo/alvo; não há base para aplicar navalha de Ockham.';
    } else if (rc.relevantLosses.trim().length > 0) {
      razorGateVerdict = 'NÃO_SIMPLIFICAR_POR_PERDA_RELEVANTE';
      ockhamParsimonyNote = `RAZOR_GATE: NÃO simplificar — remover premissas acarreta perda relevante (${rc.relevantLosses.trim()}). Parcimônia nunca corta confundidores ou limites necessários.`;
    } else if (rc.simplerExplanatoryAdequacy && rc.simplerPerformanceEquivalentOrBetter) {
      razorGateVerdict = 'PREFERIR_MAIS_SIMPLES';
      issueCodes.push('OCKHAM_PARSIMONY_PREFER_SIMPLER');
      reasons.push(
        `RAZOR_GATE: alternativa mais parcimoniosa atinge adequação explicativa e desempenho equivalentes ou superiores sem perda relevante (premissas removidas: ${
          rc.assumptionsRemoved.trim() || 'não detalhadas'
        }).`
      );
      ockhamParsimonyNote =
        'RAZOR_GATE: preferir a hipótese mais parcimoniosa — equivalência de adequação e desempenho sem perda relevante.';
    } else {
      razorGateVerdict = 'ADEQUADA';
      ockhamParsimonyNote =
        'RAZOR_GATE: o candidato mais simples falha em adequação explicativa ou desempenho; o modelo atual mantém justificativa condicional.';
    }
  }

  // 8. Decisão consequencial obriga revisão humana
  const humanReviewRequired = input.consequentialDecision;
  if (humanReviewRequired) {
    issueCodes.push('HUMAN_REVIEW_REQUIRED');
    reasons.push('Uso decisório consequencial: revisão humana independente é obrigatória antes de qualquer liberação.');
  }

  // 9. Derivação determinística de effectiveState, operationalStatus e releaseAllowed (sem autopromoção)
  const hasConflict = input.hasUnresolvedConflict || input.falsifierSearchStatus === 'EXECUTADA_REFUTADA';
  const blockingStructuralIssues = issueCodes.filter(
    (c) => c !== 'HUMAN_REVIEW_REQUIRED' && c !== 'OCKHAM_PARSIMONY_PREFER_SIMPLER'
  );
  const blockedByDependenciesOnly =
    blockingStructuralIssues.length === 1 && blockingStructuralIssues[0] === 'UPSTREAM_DEPENDENCY_BLOCKED';

  let effectiveState: EpistemicState;
  let operationalStatus: OperationalStatus;
  let releaseAllowed = false;

  if (hasConflict) {
    effectiveState = 'CONFLITANTE';
    operationalStatus = 'PROCESSAMENTO_INCOMPLETO';
    releaseAllowed = false;
  } else if (isInaccessible) {
    effectiveState = 'NÃO_VERIFICADO';
    operationalStatus = 'ACESSO_INDISPONÍVEL';
    releaseAllowed = false;
  } else if (isNotOpened) {
    effectiveState = 'NÃO_VERIFICADO';
    operationalStatus = 'NÃO_PROCESSADO';
    releaseAllowed = false;
  } else if (blockingStructuralIssues.length > 0) {
    const onlyFalsifierNotRun =
      blockingStructuralIssues.length === 1 && blockingStructuralIssues[0] === 'FALSIFIER_SEARCH_NOT_RUN';
    effectiveState = onlyFalsifierNotRun ? 'NÃO_VERIFICADO' : 'INSUFICIENTE';
    operationalStatus = 'PROCESSAMENTO_INCOMPLETO';
    releaseAllowed = false;
  } else {
    // Todas as evidências estruturais, de suporte, corroboração e verificação de categoria passaram
    if (input.claimCategory === 'MATEMÁTICO') {
      effectiveState = 'CALCULADO';
    } else {
      effectiveState = 'OBSERVADO';
    }
    if (humanReviewRequired) {
      operationalStatus = 'PROCESSAMENTO_INCOMPLETO';
      releaseAllowed = false;
    } else {
      operationalStatus = 'PROCESSADO';
      releaseAllowed = true;
    }
  }

  const requestedStateHonored = effectiveState === input.requestedTargetState;
  const stateDerivationNote = requestedStateHonored
    ? `Estado derivado "${effectiveState}" coincide com o estado proposto após verificação das evidências registradas.`
    : `Autopromoção bloqueada: o autor propôs "${input.requestedTargetState}", mas o motor derivou "${effectiveState}" com base exclusiva no nível de acesso, suporte, corroboração e verificação por categoria.`;

  return {
    claimId: input.claimId,
    releaseAllowed,
    humanReviewRequired,
    effectiveState,
    requestedStateHonored,
    stateDerivationNote,
    operationalStatus,
    blockedByDependenciesOnly,
    issueCodes,
    reasons,
    razorGateVerdict,
    ockhamParsimonyNote,
  };
}

export interface ChecklistEvaluationResult {
  completedCount: number;
  totalCount: number;
  ratio: number;
  readinessStatus: 'PREENCHIDO_SEM_VALIDAÇÃO_EXTERNA' | 'INCOMPLETO_FAIL_CLOSED' | 'NÃO_INICIADO';
  statusLabel: string;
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
      statusLabel: 'Não iniciado (0/0)',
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
  let statusLabel = `Incompleto (${completedCount}/${totalCount}) — fail-closed`;
  if (completedCount === 0) {
    readinessStatus = 'NÃO_INICIADO';
    statusLabel = `Não iniciado (0/${totalCount})`;
  } else if (completedCount === totalCount) {
    readinessStatus = 'PREENCHIDO_SEM_VALIDAÇÃO_EXTERNA';
    statusLabel = `PREENCHIDO (${completedCount}/${totalCount}) — preenchimento local não equivale a validação científica`;
  }
  return {
    completedCount,
    totalCount,
    ratio,
    readinessStatus,
    statusLabel,
    missingIndices,
  };
}

// ---------------------------------------------------------------------------
// 3. Busca Determinística Segura e Paginada (preserva acentos na exibição)
// ---------------------------------------------------------------------------

export interface SearchableEntry {
  id: string;
  title: string;
  category: string;
  origin?: string;
  keywords: string;
  summary: string;
  hashTarget: string;
}

export interface PaginatedSearchResult {
  items: SearchableEntry[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function normalizePortugueseSearch(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function searchCorpusIndexPaginated(
  entries: SearchableEntry[],
  query: string,
  page = 1,
  pageSize = 20
): PaginatedSearchResult {
  const safePageSize = Math.max(1, Math.min(100, Math.floor(pageSize)));
  const clean = normalizePortugueseSearch(query);

  let matched: SearchableEntry[];
  if (!clean) {
    matched = entries;
  } else {
    const terms = clean.split(/\s+/).filter(Boolean);
    const scored: { entry: SearchableEntry; score: number }[] = [];

    for (const entry of entries) {
      const haystackId = normalizePortugueseSearch(entry.id);
      const haystackTitle = normalizePortugueseSearch(entry.title);
      const haystackOrigin = normalizePortugueseSearch(entry.origin ?? '');
      const haystackKeywords = normalizePortugueseSearch(entry.keywords);
      const haystackSummary = normalizePortugueseSearch(entry.summary);
      const combined = `${haystackId} ${haystackTitle} ${haystackOrigin} ${haystackKeywords} ${haystackSummary}`;

      const allMatch = terms.every((term) => combined.includes(term));
      if (!allMatch) continue;

      let score = 0;
      for (const term of terms) {
        if (haystackId === term) score += 100;
        else if (haystackId.includes(term)) score += 30;
        if (haystackTitle.includes(term)) score += 25;
        if (haystackOrigin.includes(term)) score += 15;
        if (haystackKeywords.includes(term)) score += 10;
        if (haystackSummary.includes(term)) score += 5;
      }
      scored.push({ entry, score });
    }

    scored.sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id));
    matched = scored.map((s) => s.entry);
  }

  const total = matched.length;
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const safePage = Math.max(1, Math.min(totalPages, Math.floor(page)));
  const start = (safePage - 1) * safePageSize;

  return {
    items: matched.slice(start, start + safePageSize),
    total,
    page: safePage,
    pageSize: safePageSize,
    totalPages,
  };
}

export function searchCorpusIndex(entries: SearchableEntry[], query: string, limit = 30): SearchableEntry[] {
  return searchCorpusIndexPaginated(entries, query, 1, limit).items;
}
