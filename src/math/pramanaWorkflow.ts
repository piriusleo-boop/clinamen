/**
 * LVCRETIVS — Motor de Fluxo Operacional §11 (10 Etapas), Proveniência ENTITY-ACTIVITY-AGENT,
 * Histórico de Versões, Invalidação Localizada por Busca em Largura (BFS u → v),
 * Comparação Condicional de Ockham e Portão Conjuntivo G = ∏ p_r.
 */

export type WorkflowStageStatus = 'VALIDADO' | 'PENDENTE' | 'REVOGADO' | 'BLOQUEADO_DEPENDENCIA';

export interface WorkflowStageState {
  stageNumber: number; // 1..10
  id: string;
  name: string;
  description: string;
  status: WorkflowStageStatus;
  version: number;
  artifactSummary: string;
  lastUpdatedIso: string;
}

export interface ProvenanceLedgerEntry {
  seq: number;
  timestampIso: string;
  entity: string;
  activity: string;
  agent: string;
  versionTag: string;
  note: string;
}

export interface DependencyNode {
  id: string;
  label: string;
  stageId: string;
  downstreamIds: string[]; // arestas dirigidas u -> v
  requirements: { id: string; label: string; passed: boolean }[];
  status: 'ATIVO' | 'REVOGADO_ORIGEM' | 'INVALIDADO_BFS' | 'BLOQUEADO_PORTAO';
  gateG: 0 | 1;
  version: number;
}

export interface OckhamComparisonInput {
  candidateH2Name: string;
  sameScopeAndEstimand: boolean;
  preservesExplanatorySufficiency: boolean;
  preservesCausalIdentification: boolean;
  performanceEquivalentOrBetter: boolean;
  removedAssumptions: string;
  relevantLoss: string;
}

export interface OckhamConditionalVerdict {
  admissible: boolean;
  decision: 'PREFERIR_PARCIMONIA' | 'RECUSAR_POR_INSUFICIENCIA_OU_PERDA';
  reason: string;
}

export interface WorkflowSnapshot {
  version: number;
  timestampIso: string;
  trigger: string;
  stagesSummary: { id: string; status: WorkflowStageStatus }[];
  nodesSummary: { id: string; status: DependencyNode['status']; gateG: 0 | 1 }[];
}

export interface PramanaWorkflowState {
  stages: WorkflowStageState[];
  nodes: DependencyNode[];
  provenanceLedger: ProvenanceLedgerEntry[];
  historySnapshots: WorkflowSnapshot[];
}

export const INITIAL_10_STAGES: WorkflowStageState[] = [
  {
    stageNumber: 1,
    id: 'S01',
    name: '1. Contrato',
    description: 'Pergunta, unidade de observação, população, período, fonte, método e decisão.',
    status: 'VALIDADO',
    version: 1,
    artifactSummary: 'Contrato semântico §2 fixado (dados sintéticos R01–R15; escopo exploratório).',
    lastUpdatedIso: '2026-12-16T10:00:00Z',
  },
  {
    stageNumber: 2,
    id: 'S02',
    name: '2. RAW + SHA-256',
    description: 'Armazenar cópia bruta, hash SHA-256, registro de acesso e grau de completude.',
    status: 'VALIDADO',
    version: 1,
    artifactSummary: 'RELATORIO_LUCRECIO_PRAMANA_5_1 (7971e11c...) isolado em private_corpus/.',
    lastUpdatedIso: '2026-12-16T10:01:00Z',
  },
  {
    stageNumber: 3,
    id: 'S03',
    name: '3. Modelo de observação',
    description: 'Referente, instrumento, resolução, canal, erro e atraso t_e / t_r / t_p.',
    status: 'VALIDADO',
    version: 1,
    artifactSummary: 'Cadeia X → M → Y → T(Y) → q̂ → c com medição ruidosa modelada.',
    lastUpdatedIso: '2026-12-16T10:02:00Z',
  },
  {
    stageNumber: 4,
    id: 'S04',
    name: '4. Qualidade',
    description: 'Tipos, unidades, versões, missingness, cardinalidade, duplicidade e outliers.',
    status: 'VALIDADO',
    version: 1,
    artifactSummary: 'Fixture R03 deduplicado (6→5 eventos, NULL preservado, soma 13→11).',
    lastUpdatedIso: '2026-12-16T10:03:00Z',
  },
  {
    stageNumber: 5,
    id: 'S05',
    name: '5. Transformações versionadas',
    description: 'Regras versionadas, entradas/saídas; ledger ENTITY–ACTIVITY–AGENT.',
    status: 'VALIDADO',
    version: 1,
    artifactSummary: 'Pipeline arquivo → dedup → eventos únicos → agregação → indicador.',
    lastUpdatedIso: '2026-12-16T10:04:00Z',
  },
  {
    stageNumber: 6,
    id: 'S06',
    name: '6. Modelo lógico/matemático',
    description: 'Premissas, domínio, hipóteses concorrentes, inferência e contramodelos.',
    status: 'VALIDADO',
    version: 1,
    artifactSummary: 'Enumeração bivalente R02 + identificabilidade linear Ax=b (§5.5).',
    lastUpdatedIso: '2026-12-16T10:05:00Z',
  },
  {
    stageNumber: 7,
    id: 'S07',
    name: '7. Método estatístico',
    description: 'Objetivo, estrutura, estimand, desenho, incerteza, identificação e validação.',
    status: 'VALIDADO',
    version: 1,
    artifactSummary: 'OLS R06, padronização Simpson R08, ATE sob positividade e Bayes R09.',
    lastUpdatedIso: '2026-12-16T10:06:00Z',
  },
  {
    stageNumber: 8,
    id: 'S08',
    name: '8. Objeções',
    description: 'Buscar falhas, alternativas, dependência entre fontes e comparação condicional Ockham.',
    status: 'VALIDADO',
    version: 1,
    artifactSummary: 'Bloqueio de dupla contagem E1/E2; A01/A02 marcados como linhagem comum.',
    lastUpdatedIso: '2026-12-16T10:07:00Z',
  },
  {
    stageNumber: 9,
    id: 'S09',
    name: '9. Conclusão',
    description: 'Claims atômicos com escopo, origem, estado epistêmico e declaração de insuficiência.',
    status: 'VALIDADO',
    version: 1,
    artifactSummary: 'Claims descritivos/calculados liberados apenas sob escopo sintético declarado.',
    lastUpdatedIso: '2026-12-16T10:08:00Z',
  },
  {
    stageNumber: 10,
    id: 'S10',
    name: '10. Revisão',
    description: 'Se fonte/versão invalida evidência, revogar manifestações dependentes por BFS preservando versões.',
    status: 'PENDENTE',
    version: 1,
    artifactSummary: 'Aguardando revisão humana independente (HUMAN_REVIEW_REQUIRED).',
    lastUpdatedIso: '2026-12-16T10:09:00Z',
  },
];

export const INITIAL_DEPENDENCY_NODES: DependencyNode[] = [
  {
    id: 'N1_RAW_CORPUS',
    label: 'Fonte Bruta A01/R03 (RAW + SHA-256)',
    stageId: 'S02',
    downstreamIds: ['N2_OBS_CANAL', 'N3_DEDUP_CLEAN'],
    requirements: [
      { id: 'r_sha', label: 'SHA-256 verificado em disco', passed: true },
      { id: 'r_access', label: 'Acesso aberto suficiente', passed: true },
    ],
    status: 'ATIVO',
    gateG: 1,
    version: 1,
  },
  {
    id: 'N2_OBS_CANAL',
    label: 'Modelo de Medição & Canal R01',
    stageId: 'S03',
    downstreamIds: ['N5_BAYES_OLS'],
    requirements: [
      { id: 'r_norm', label: 'Distribuição normalizada', passed: true },
      { id: 'r_recon', label: 'Reconciliação I(X;Y) < 1e-12', passed: true },
    ],
    status: 'ATIVO',
    gateG: 1,
    version: 1,
  },
  {
    id: 'N3_DEDUP_CLEAN',
    label: 'Saneamento & Deduplicação R03',
    stageId: 'S04',
    downstreamIds: ['N4_SIMPSON_ATE', 'N5_BAYES_OLS'],
    requirements: [
      { id: 'r_key', label: 'Chave única verificada', passed: true },
      { id: 'r_null', label: 'NULL preservado sem coerção a 0', passed: true },
    ],
    status: 'ATIVO',
    gateG: 1,
    version: 1,
  },
  {
    id: 'N4_SIMPSON_ATE',
    label: 'Inferência Estratificada R08 / ATE',
    stageId: 'S07',
    downstreamIds: ['N6_POLICY_CLAIM'],
    requirements: [
      { id: 'r_pos', label: 'Positividade declarada nos estratos', passed: true },
      { id: 'r_col', label: 'Sem ajuste por colisor/mediador', passed: true },
    ],
    status: 'ATIVO',
    gateG: 1,
    version: 1,
  },
  {
    id: 'N5_BAYES_OLS',
    label: 'Modelagem OLS R06 & Bayes R09',
    stageId: 'S07',
    downstreamIds: ['N6_POLICY_CLAIM'],
    requirements: [
      { id: 'r_sxx', label: 'S_xx > 0 verificado', passed: true },
      { id: 'r_dup', label: 'Sem dupla contagem de cópia', passed: true },
    ],
    status: 'ATIVO',
    gateG: 1,
    version: 1,
  },
  {
    id: 'N6_POLICY_CLAIM',
    label: 'Claim Final de Síntese (C_sintético)',
    stageId: 'S09',
    downstreamIds: [],
    requirements: [
      { id: 'r_fal', label: 'Falseador declarado', passed: true },
      { id: 'r_scope', label: 'Escopo restrito a fixture sintético', passed: true },
    ],
    status: 'ATIVO',
    gateG: 1,
    version: 1,
  },
  {
    id: 'N7_IND_COMBINATORIA',
    label: 'Ramo Independente (Combinatória R04 & Cálculo R10)',
    stageId: 'S06',
    downstreamIds: [],
    requirements: [
      { id: 'r_exact', label: 'Aritmética racional exata', passed: true },
    ],
    status: 'ATIVO',
    gateG: 1,
    version: 1,
  },
];

export function computeConjunctiveGateG(requirements: { passed: boolean }[]): 0 | 1 {
  return requirements.length > 0 && requirements.every((r) => r.passed) ? 1 : 0;
}

export function createInitialPramanaWorkflow(nowIso = '2026-12-16T10:10:00Z'): PramanaWorkflowState {
  const initialLedger: ProvenanceLedgerEntry[] = [
    {
      seq: 1,
      timestampIso: nowIso,
      entity: 'dataset:R03_sintetico_v1',
      activity: 'ingestao_e_sha256',
      agent: 'executor_deterministico_local',
      versionTag: 'v1',
      note: 'Registro inicial de fixture sintético R03 e manifesto corpus.',
    },
    {
      seq: 2,
      timestampIso: nowIso,
      entity: 'table:R03_dedup_v1',
      activity: 'deduplicacao_por_evento',
      agent: 'modulo_R03',
      versionTag: 'v1',
      note: '6 registros → 5 eventos únicos; NULL preservado; soma 13→11.',
    },
  ];
  const initialSnapshot: WorkflowSnapshot = {
    version: 1,
    timestampIso: nowIso,
    trigger: 'Inicialização canônica §11',
    stagesSummary: INITIAL_10_STAGES.map((s) => ({ id: s.id, status: s.status })),
    nodesSummary: INITIAL_DEPENDENCY_NODES.map((n) => ({ id: n.id, status: n.status, gateG: n.gateG })),
  };
  return {
    stages: INITIAL_10_STAGES.map((s) => ({ ...s })),
    nodes: INITIAL_DEPENDENCY_NODES.map((n) => ({
      ...n,
      downstreamIds: [...n.downstreamIds],
      requirements: n.requirements.map((r) => ({ ...r })),
    })),
    provenanceLedger: initialLedger,
    historySnapshots: [initialSnapshot],
  };
}

/**
 * Busca em largura (BFS) a partir de um nó origem `rootNodeId` no grafo dirigido u → v.
 * Retorna a ordem exata de visita dos descendentes estritos (excluindo o próprio root).
 */
export function bfsDownstreamIds(nodes: DependencyNode[], rootNodeId: string): string[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const root = byId.get(rootNodeId);
  if (!root) return [];

  const visited = new Set<string>([rootNodeId]);
  const queue: string[] = [...root.downstreamIds];
  const downstream: string[] = [];

  while (queue.length > 0) {
    const curId = queue.shift()!;
    if (visited.has(curId)) continue;
    visited.add(curId);
    const curNode = byId.get(curId);
    if (!curNode) continue;
    downstream.push(curId);
    for (const nextId of curNode.downstreamIds) {
      if (!visited.has(nextId)) {
        queue.push(nextId);
      }
    }
  }
  return downstream;
}

/**
 * Revoga ou altera um nó/etapa a montante, invalidando por BFS APENAS os descendentes alcançáveis
 * em u → v, zerando o portão G_v dos afetados e preservando versões anteriores + ramos independentes.
 */
export function revokeUpstreamNodeWithBfs(
  state: PramanaWorkflowState,
  targetNodeId: string,
  reason: string,
  agent = 'revisor_ou_falha_etapa',
  nowIso = new Date().toISOString()
): {
  nextState: PramanaWorkflowState;
  revokedOriginId: string;
  bfsInvalidatedIds: string[];
  unaffectedIds: string[];
} {
  const target = state.nodes.find((n) => n.id === targetNodeId);
  if (!target) {
    throw new Error(`Nó inexistente no grafo §11: ${targetNodeId}`);
  }

  const downstreamIds = bfsDownstreamIds(state.nodes, targetNodeId);
  const downstreamSet = new Set(downstreamIds);
  const affectedStageIds = new Set<string>([target.stageId]);

  const nextNodes: DependencyNode[] = state.nodes.map((n) => {
    if (n.id === targetNodeId) {
      return {
        ...n,
        status: 'REVOGADO_ORIGEM',
        gateG: 0,
        version: n.version + 1,
      };
    }
    if (downstreamSet.has(n.id)) {
      affectedStageIds.add(n.stageId);
      return {
        ...n,
        status: 'INVALIDADO_BFS',
        gateG: 0,
        version: n.version + 1,
      };
    }
    return { ...n };
  });

  const nextStages: WorkflowStageState[] = state.stages.map((s) => {
    if (s.id === target.stageId) {
      return {
        ...s,
        status: 'REVOGADO',
        version: s.version + 1,
        lastUpdatedIso: nowIso,
      };
    }
    if (affectedStageIds.has(s.id)) {
      return {
        ...s,
        status: 'BLOQUEADO_DEPENDENCIA',
        version: s.version + 1,
        lastUpdatedIso: nowIso,
      };
    }
    return { ...s };
  });

  const nextVersion = state.historySnapshots.length + 1;
  const newLedgerEntry: ProvenanceLedgerEntry = {
    seq: state.provenanceLedger.length + 1,
    timestampIso: nowIso,
    entity: `node:${targetNodeId}`,
    activity: `revogacao_upstream_bfs(${downstreamIds.length}_descendentes)`,
    agent,
    versionTag: `v${nextVersion}`,
    note: `${reason} | Invalidados via BFS: [${downstreamIds.join(', ') || 'nenhum'}]. Ramos independentes preservados.`,
  };

  const newSnapshot: WorkflowSnapshot = {
    version: nextVersion,
    timestampIso: nowIso,
    trigger: `Revogação ${targetNodeId}: ${reason}`,
    stagesSummary: nextStages.map((s) => ({ id: s.id, status: s.status })),
    nodesSummary: nextNodes.map((n) => ({ id: n.id, status: n.status, gateG: n.gateG })),
  };

  const unaffectedIds = nextNodes
    .filter((n) => n.id !== targetNodeId && !downstreamSet.has(n.id))
    .map((n) => n.id);

  return {
    nextState: {
      stages: nextStages,
      nodes: nextNodes,
      provenanceLedger: [...state.provenanceLedger, newLedgerEntry],
      historySnapshots: [...state.historySnapshots, newSnapshot],
    },
    revokedOriginId: targetNodeId,
    bfsInvalidatedIds: downstreamIds,
    unaffectedIds,
  };
}

/**
 * Avalia Navalha de Ockham condicional (§11 / §8): simplicidade só desempata alternativas
 * comparáveis que preservam integralmente suficiência explicativa, identificação e desempenho.
 */
export function evaluateOckhamConditionalParsimony(input: OckhamComparisonInput): OckhamConditionalVerdict {
  if (!input.sameScopeAndEstimand) {
    return {
      admissible: false,
      decision: 'RECUSAR_POR_INSUFICIENCIA_OU_PERDA',
      reason: 'Candidato mais simples não compartilha mesmo escopo/estimando; Ockham é inaplicável.',
    };
  }
  if (!input.preservesExplanatorySufficiency || !input.preservesCausalIdentification || !input.performanceEquivalentOrBetter) {
    return {
      admissible: false,
      decision: 'RECUSAR_POR_INSUFICIENCIA_OU_PERDA',
      reason: `Simplificação recusada por perda relevante: ${input.relevantLoss || 'compromete suficiência explicativa, identificação causal ou desempenho.'}`,
    };
  }
  if (input.relevantLoss.trim().length > 0) {
    return {
      admissible: false,
      decision: 'RECUSAR_POR_INSUFICIENCIA_OU_PERDA',
      reason: `Perda relevante declarada impede corte por parcimônia: ${input.relevantLoss}`,
    };
  }
  return {
    admissible: true,
    decision: 'PREFERIR_PARCIMONIA',
    reason: `Candidato "${input.candidateH2Name}" remove "${input.removedAssumptions}" sem perda de suficiência, identificação ou desempenho.`,
  };
}
