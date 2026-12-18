/**
 * LVCRETIVS — Motor Determinístico da Consolidação Ampliada (PARTE II)
 * Implementa:
 * 1) Fluxo reversível de 20 etapas com histórico de versões, restauração e bloqueio localizado (§9)
 * 2) Validador editável de DAG causal {A, Y, Z, U, M, K} com detecção de ciclos, colisores e mediadores (§7.2–7.3)
 * 3) Bancada editável de hipóteses concorrentes H_E (§4)
 * 4) Comparador S0 vs S1 com trava de comparabilidade de escalas/amostras (§7.4)
 * 5) Curvas comparativas sintéticas de 11 pontos, risco ponderado positivo estrito e guarda de domínio E-value (§7.4, §8)
 * 6) Validador separado de recuperação causal simulada e bancada M0–M6 (§11)
 * Governança fail-closed: sem dados inventados, sem U fabricado, sem IA/LLM.
 */

import {
  CONSOLIDATION_STAGES_20,
  SYNTHETIC_COMPARATIVE_CURVES_11,
  VALIDATION_M0_M6_CONFIGS,
  type OperationalExecStatus,
  type SyntheticComparativeCurvePoint11,
  type ValidationTierM0M6,
} from '../data/clinamenConsolidationData';
import type { EpistemicState } from './causalDagAndGate';
import { evaluateEValue, evaluateSensitivitySurface, type CalcResult } from './lvcretivsMath';
import { checkSplitLeakage, type SplitLeakageCheckInput, type SplitLeakageResult } from './clinamenFormalizationMath';

function isFiniteNum(x: unknown): x is number {
  return typeof x === 'number' && Number.isFinite(x);
}

// ---------------------------------------------------------------------------
// 1. Fluxo Reversível de 20 Etapas com Versões & Bloqueio Localizado (Parte II §9)
// ---------------------------------------------------------------------------

export type Stage20WorkflowStatus = 'PENDENTE' | 'CONCLUIDA' | 'BLOQUEADA' | 'INVALIDADA_MONTANTE';

export interface Stage20Entry {
  stageNumber: number;
  id: string;
  title: string;
  operationAndNexus: string;
  logicalNexus: string;
  blockCondition: string;
  resumeCondition: string;
  dependsOn: number[];
  epistemicState: EpistemicState;
  operationalStatus: OperationalExecStatus;
  workflowStatus: Stage20WorkflowStatus;
  evidence: string;
  humanReviewed: boolean;
  invalidationReason: string | null;
}

export interface Workflow20HistoryEntry {
  version: number;
  timestamp: string;
  action: string;
  targetStage: number;
  invalidatedStages: number[];
  revertedFromVersion?: number;
}

export interface Workflow20Snapshot {
  version: number;
  timestamp: string;
  label: string;
  stages: Stage20Entry[];
}

export interface Workflow20State {
  workflowVersion: number;
  stages: Stage20Entry[];
  snapshots: Workflow20Snapshot[];
  history: Workflow20HistoryEntry[];
}

function cloneStages20(stages: Stage20Entry[]): Stage20Entry[] {
  return stages.map((s) => ({
    ...s,
    dependsOn: [...s.dependsOn],
  }));
}

export function getTransitiveDependents(stageNumber: number): number[] {
  const visited = new Set<number>();
  const queue: number[] = [stageNumber];

  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const def of CONSOLIDATION_STAGES_20) {
      if (def.dependsOn.includes(current) && !visited.has(def.stageNumber)) {
        visited.add(def.stageNumber);
        queue.push(def.stageNumber);
      }
    }
  }

  return Array.from(visited).sort((a, b) => a - b);
}

export function createInitialClinamen20Workflow(nowIso = '2026-01-01T00:00:00.000Z'): Workflow20State {
  const initialStages: Stage20Entry[] = CONSOLIDATION_STAGES_20.map((d) => ({
    stageNumber: d.stageNumber,
    id: d.id,
    title: d.title,
    operationAndNexus: d.operationAndNexus,
    logicalNexus: d.logicalNexus,
    blockCondition: d.blockCondition,
    resumeCondition: d.resumeCondition,
    dependsOn: [...d.dependsOn],
    epistemicState: d.defaultEpistemicState,
    operationalStatus: d.defaultOpStatus,
    workflowStatus: d.defaultWorkflowStatus,
    evidence: d.defaultEvidence,
    humanReviewed: false,
    invalidationReason: null,
  }));

  return {
    workflowVersion: 1,
    stages: initialStages,
    snapshots: [
      {
        version: 1,
        timestamp: nowIso,
        label: 'v1 — Estado inicial protocolar (20 etapas)',
        stages: cloneStages20(initialStages),
      },
    ],
    history: [
      {
        version: 1,
        timestamp: nowIso,
        action: 'Inicialização do protocolo reversível em 20 etapas',
        targetStage: 0,
        invalidatedStages: [],
      },
    ],
  };
}

export function updateClinamen20Stage(
  state: Workflow20State,
  stageNumber: number,
  patch: Partial<Pick<Stage20Entry, 'evidence' | 'epistemicState' | 'operationalStatus' | 'workflowStatus' | 'humanReviewed'>>,
  actionNote: string,
  nowIso = new Date().toISOString()
): Workflow20State {
  const idx = state.stages.findIndex((s) => s.stageNumber === stageNumber);
  if (idx === -1) return state;

  const nextStages = cloneStages20(state.stages);
  const current = nextStages[idx];
  const updated: Stage20Entry = {
    ...current,
    ...patch,
    invalidationReason:
      patch.workflowStatus && patch.workflowStatus !== 'INVALIDADA_MONTANTE' ? null : current.invalidationReason,
  };
  nextStages[idx] = updated;

  const downstreamNums = new Set(getTransitiveDependents(stageNumber));
  const invalidatedStages: number[] = [];

  for (let i = 0; i < nextStages.length; i++) {
    const s = nextStages[i];
    if (!downstreamNums.has(s.stageNumber)) continue;

    // Invalida somente etapas dependentes a jusante que já tinham progresso/conclusão/revisão
    const hadProgress =
      s.workflowStatus === 'CONCLUIDA' ||
      s.operationalStatus === 'PROCESSADO' ||
      s.humanReviewed ||
      s.epistemicState === 'OBSERVADO' ||
      s.epistemicState === 'CALCULADO' ||
      s.epistemicState === 'ESTIMADO';

    if (hadProgress) {
      nextStages[i] = {
        ...s,
        workflowStatus: 'INVALIDADA_MONTANTE',
        operationalStatus: 'PROCESSAMENTO_INCOMPLETO',
        epistemicState: 'NÃO_VERIFICADO',
        humanReviewed: false,
        invalidationReason: `Alteração/bloqueio a montante na Etapa ${stageNumber} (${updated.title}).`,
      };
      invalidatedStages.push(s.stageNumber);
    }
  }

  const nextVersion = state.workflowVersion + 1;
  const trimmedSnapshots = [...state.snapshots, {
    version: nextVersion,
    timestamp: nowIso,
    label: `v${nextVersion} — Etapa ${stageNumber}: ${actionNote}`,
    stages: cloneStages20(nextStages),
  }].slice(-25);

  return {
    workflowVersion: nextVersion,
    stages: nextStages,
    snapshots: trimmedSnapshots,
    history: [
      ...state.history,
      {
        version: nextVersion,
        timestamp: nowIso,
        action: actionNote,
        targetStage: stageNumber,
        invalidatedStages,
      },
    ].slice(-40),
  };
}

export function applyLocalizedConflictBlock(
  state: Workflow20State,
  stageNumber: number,
  conflictReason: string,
  nowIso = new Date().toISOString()
): Workflow20State {
  return updateClinamen20Stage(
    state,
    stageNumber,
    {
      workflowStatus: 'BLOQUEADA',
      operationalStatus: 'PROCESSAMENTO_INCOMPLETO',
      epistemicState: 'CONFLITANTE',
      humanReviewed: false,
      evidence: conflictReason,
    },
    `Bloqueio localizado na Etapa ${stageNumber}: ${conflictReason}`,
    nowIso
  );
}

export function revertClinamen20Workflow(
  state: Workflow20State,
  targetVersion: number,
  nowIso = new Date().toISOString()
): CalcResult<Workflow20State> {
  const snap = state.snapshots.find((s) => s.version === targetVersion);
  if (!snap) {
    return {
      ok: false,
      code: 'SNAPSHOT_NOT_FOUND',
      reason: `Versão v${targetVersion} não encontrada no histórico de snapshots.`,
    };
  }
  const restoredStages = cloneStages20(snap.stages);
  const nextVersion = state.workflowVersion + 1;

  return {
    ok: true,
    value: {
      workflowVersion: nextVersion,
      stages: restoredStages,
      snapshots: [
        ...state.snapshots,
        {
          version: nextVersion,
          timestamp: nowIso,
          label: `v${nextVersion} — Restaurado a partir de v${targetVersion}`,
          stages: cloneStages20(restoredStages),
        },
      ].slice(-25),
      history: [
        ...state.history,
        {
          version: nextVersion,
          timestamp: nowIso,
          action: `Reversão explícita para snapshot v${targetVersion}`,
          targetStage: 0,
          invalidatedStages: [],
          revertedFromVersion: targetVersion,
        },
      ].slice(-40),
    },
  };
}

// ---------------------------------------------------------------------------
// 2. Validador Editável de DAG Causal {A, Y, Z, U, M, K} (Parte II §7.2–7.3)
// ---------------------------------------------------------------------------

export type DagNodeRole =
  | 'EXPOSICAO'
  | 'DESFECHO'
  | 'CONFUNDIDOR'
  | 'LATENTE'
  | 'MEDIADOR'
  | 'COLISOR'
  | 'SELECAO_CONTEXTO';

export interface DagNode {
  id: string;
  label: string;
  role: DagNodeRole;
}

export interface DagEdge {
  from: string;
  to: string;
}

export interface DagPathDetail {
  nodes: string[];
  kind: 'CAUSAL_DIRECIONADO' | 'NAO_CAUSAL';
  status: 'ABERTO' | 'BLOQUEADO_AJUSTE' | 'BLOQUEADO_COLISOR_NATURAL' | 'ABERTO_POR_COLISOR';
  note: string;
}

export interface DagEvaluationResult {
  acyclic: boolean;
  cyclePath: string[] | null;
  estimand: 'ATE_TOTAL' | 'EFEITO_DIRETO';
  proposedAdjustmentIds: string[];
  causalPaths: DagPathDetail[];
  nonCausalPaths: DagPathDetail[];
  openNonCausalPaths: DagPathDetail[];
  blockedCausalPaths: DagPathDetail[];
  colliderBiasWarnings: string[];
  mediatorWarnings: string[];
  latentWarnings: string[];
  identifiableUnderProposedAdjustment: boolean;
  summary: string;
}

export const DEFAULT_CLINAMEN_DAG: { nodes: DagNode[]; edges: DagEdge[] } = {
  nodes: [
    { id: 'A', label: 'Exposição A', role: 'EXPOSICAO' },
    { id: 'Y', label: 'Desfecho Y', role: 'DESFECHO' },
    { id: 'Z', label: 'Confundidor Observado Z (Gravidade / Duração / Expectativa prévia)', role: 'CONFUNDIDOR' },
    { id: 'U', label: 'Fator Latente Não Observado U', role: 'LATENTE' },
    { id: 'M', label: 'Mediador M (Adesão / Expectativa posterior)', role: 'MEDIADOR' },
    { id: 'K', label: 'Colisor K (Seleção por retorno / desfecho)', role: 'COLISOR' },
  ],
  edges: [
    { from: 'Z', to: 'A' },
    { from: 'Z', to: 'Y' },
    { from: 'U', to: 'A' },
    { from: 'U', to: 'Y' },
    { from: 'A', to: 'Y' },
    { from: 'A', to: 'M' },
    { from: 'M', to: 'Y' },
    { from: 'A', to: 'K' },
    { from: 'Y', to: 'K' },
  ],
};

function detectDirectedCycle(nodeIds: string[], edges: DagEdge[]): string[] | null {
  const adj = new Map<string, string[]>();
  for (const id of nodeIds) adj.set(id, []);
  for (const e of edges) {
    if (adj.has(e.from) && adj.has(e.to)) {
      adj.get(e.from)!.push(e.to);
    }
  }

  const color = new Map<string, 0 | 1 | 2>(); // 0=unvisited, 1=visiting, 2=done
  for (const id of nodeIds) color.set(id, 0);
  const stack: string[] = [];

  function dfs(u: string): string[] | null {
    color.set(u, 1);
    stack.push(u);
    for (const v of adj.get(u) ?? []) {
      const c = color.get(v) ?? 0;
      if (c === 1) {
        const startIdx = stack.indexOf(v);
        return [...stack.slice(startIdx), v];
      }
      if (c === 0) {
        const found = dfs(v);
        if (found) return found;
      }
    }
    stack.pop();
    color.set(u, 2);
    return null;
  }

  for (const id of nodeIds) {
    if (color.get(id) === 0) {
      const cyc = dfs(id);
      if (cyc) return cyc;
    }
  }
  return null;
}

export function evaluateEditableDag(
  nodes: DagNode[],
  edges: DagEdge[],
  proposedAdjustmentIds: string[],
  estimand: 'ATE_TOTAL' | 'EFEITO_DIRETO' = 'ATE_TOTAL'
): CalcResult<DagEvaluationResult> {
  if (!Array.isArray(nodes) || nodes.length < 2) {
    return { ok: false, code: 'INVALID_DAG', reason: 'DAG exige ao menos os nós A (Exposição) e Y (Desfecho).' };
  }
  const nodeMap = new Map<string, DagNode>();
  for (const n of nodes) {
    if (!n.id.trim()) {
      return { ok: false, code: 'EMPTY_NODE_ID', reason: 'Todo nó do DAG deve possuir identificador não vazio.' };
    }
    nodeMap.set(n.id, n);
  }
  if (!nodeMap.has('A') || !nodeMap.has('Y')) {
    return { ok: false, code: 'MISSING_A_OR_Y', reason: 'O DAG causal requer obrigatoriamente o par exposição A e desfecho Y.' };
  }

  for (const e of edges) {
    if (!nodeMap.has(e.from) || !nodeMap.has(e.to)) {
      return { ok: false, code: 'INVALID_EDGE', reason: `Aresta inválida: ${e.from} → ${e.to} referencia nó inexistente.` };
    }
  }

  const cyclePath = detectDirectedCycle(Array.from(nodeMap.keys()), edges);
  if (cyclePath) {
    return {
      ok: false,
      code: 'DAG_CYCLE',
      reason: `Grafo inválido: ciclo direcionado detectado (${cyclePath.join(' → ')}). Um DAG causal deve ser estritamente acíclico.`,
    };
  }

  const adjOut = new Map<string, string[]>();
  const adjIn = new Map<string, string[]>();
  for (const id of nodeMap.keys()) {
    adjOut.set(id, []);
    adjIn.set(id, []);
  }
  for (const e of edges) {
    adjOut.get(e.from)!.push(e.to);
    adjIn.get(e.to)!.push(e.from);
  }

  // Descendentes de cada nó para detectar condicionamento de colisor ou descendente de colisor
  function getDescendants(startId: string): Set<string> {
    const desc = new Set<string>();
    const q = [...(adjOut.get(startId) ?? [])];
    while (q.length > 0) {
      const cur = q.shift()!;
      if (!desc.has(cur)) {
        desc.add(cur);
        for (const nxt of adjOut.get(cur) ?? []) q.push(nxt);
      }
    }
    return desc;
  }

  const adjSet = new Set(proposedAdjustmentIds.filter((id) => nodeMap.has(id)));
  const colliderBiasWarnings: string[] = [];
  const mediatorWarnings: string[] = [];
  const latentWarnings: string[] = [];

  if (adjSet.has('A') || adjSet.has('Y')) {
    return {
      ok: false,
      code: 'INVALID_ADJUSTMENT_SET',
      reason: 'A exposição A e o desfecho Y não podem fazer parte do conjunto de ajuste Z.',
    };
  }

  for (const id of adjSet) {
    const role = nodeMap.get(id)!.role;
    if (role === 'LATENTE') {
      latentWarnings.push(`Bloqueio empírico: nó latente "${id}" não é observável e não pode ser condicionado diretamente sem proxies/VI.`);
    }
    if (role === 'MEDIADOR' && estimand === 'ATE_TOTAL') {
      mediatorWarnings.push(`Viés por mediador: condicionar "${id}" bloqueia parte do efeito causal total ATE = E[Y(1)−Y(0)].`);
    }
    if (role === 'COLISOR') {
      colliderBiasWarnings.push(`Viés de colisor: condicionar diretamente "${id}" abre caminho não causal entre seus pais.`);
    }
  }

  // Enumera todos os caminhos direcionados A -> ... -> Y
  const causalPaths: DagPathDetail[] = [];
  function dfsCausal(curr: string, path: string[]) {
    if (path.length > 10) return;
    if (curr === 'Y') {
      const intermediates = path.slice(1, -1);
      const blockedBy = intermediates.filter((id) => adjSet.has(id));
      causalPaths.push({
        nodes: [...path],
        kind: 'CAUSAL_DIRECIONADO',
        status: blockedBy.length > 0 ? 'BLOQUEADO_AJUSTE' : 'ABERTO',
        note:
          blockedBy.length > 0
            ? `Caminho causal bloqueado pelo ajuste indevido em: ${blockedBy.join(', ')}.`
            : 'Caminho causal ativo de A até Y.',
      });
      return;
    }
    for (const nxt of adjOut.get(curr) ?? []) {
      if (!path.includes(nxt)) {
        dfsCausal(nxt, [...path, nxt]);
      }
    }
  }
  dfsCausal('A', ['A']);

  // Enumera caminhos simples não-direcionados (não estritamente A->...->Y) conectando A e Y
  const edgeSet = new Set(edges.map((e) => `${e.from}->${e.to}`));
  const nonCausalPaths: DagPathDetail[] = [];

  function dfsUndirected(curr: string, path: string[]) {
    if (path.length > 10) return;
    if (curr === 'Y') {
      // Verifica se já é puramente direcionado A->...->Y
      const isPureCausal = path.every((node, i) => i === 0 || edgeSet.has(`${path[i - 1]}->${node}`));
      if (isPureCausal) return;

      // Avalia d-separação no caminho com base nos triplos
      let pathBlocked = false;
      let openedCollider = false;
      const colliderDetails: string[] = [];

      for (let i = 1; i < path.length - 1; i++) {
        const prev = path[i - 1];
        const mid = path[i];
        const next = path[i + 1];
        const prevToMid = edgeSet.has(`${prev}->${mid}`);
        const nextToMid = edgeSet.has(`${next}->${mid}`);
        const isColliderTriple = prevToMid && nextToMid;

        if (isColliderTriple) {
          const desc = getDescendants(mid);
          const midOrDescConditioned = adjSet.has(mid) || Array.from(desc).some((d) => adjSet.has(d));
          if (!midOrDescConditioned) {
            pathBlocked = true;
          } else {
            openedCollider = true;
            colliderDetails.push(mid);
          }
        } else {
          // Cadeia ou bifurcação: bloqueado se condicionado e observável (não latente não condicionável)
          if (adjSet.has(mid)) {
            pathBlocked = true;
          }
        }
      }

      if (pathBlocked) {
        nonCausalPaths.push({
          nodes: [...path],
          kind: 'NAO_CAUSAL',
          status: openedCollider ? 'BLOQUEADO_AJUSTE' : colliderDetails.length === 0 && path.some((_, i) => i > 0 && i < path.length - 1 && edgeSet.has(`${path[i - 1]}->${path[i]}`) && edgeSet.has(`${path[i + 1]}->${path[i]}`)) ? 'BLOQUEADO_COLISOR_NATURAL' : 'BLOQUEADO_AJUSTE',
          note: 'Caminho não causal bloqueado.',
        });
      } else {
        const hasLatent = path.slice(1, -1).some((id) => nodeMap.get(id)?.role === 'LATENTE');
        nonCausalPaths.push({
          nodes: [...path],
          kind: 'NAO_CAUSAL',
          status: openedCollider ? 'ABERTO_POR_COLISOR' : 'ABERTO',
          note: openedCollider
            ? `Caminho não causal ABERTO pelo condicionamento no colisor/descendente: ${colliderDetails.join(', ')}.`
            : hasLatent
              ? 'Caminho de confundimento latente aberto (não eliminável apenas observando Z).'
              : 'Caminho backdoor aberto (inclua confundidor observável no ajuste Z).',
        });
      }
      return;
    }

    const neighbors = new Set([...(adjOut.get(curr) ?? []), ...(adjIn.get(curr) ?? [])]);
    for (const nxt of neighbors) {
      if (!path.includes(nxt)) {
        dfsUndirected(nxt, [...path, nxt]);
      }
    }
  }
  dfsUndirected('A', ['A']);

  const openNonCausalPaths = nonCausalPaths.filter(
    (p) => p.status === 'ABERTO' || p.status === 'ABERTO_POR_COLISOR'
  );
  const blockedCausalPaths = causalPaths.filter((p) => p.status === 'BLOQUEADO_AJUSTE');

  const identifiableUnderProposedAdjustment =
    openNonCausalPaths.length === 0 &&
    latentWarnings.length === 0 &&
    colliderBiasWarnings.length === 0 &&
    !(estimand === 'ATE_TOTAL' && blockedCausalPaths.length > 0);

  const summary = identifiableUnderProposedAdjustment
    ? `DAG acíclico válido para ${estimand}: todos os caminhos não causais estão bloqueados por {${Array.from(adjSet).join(', ') || '∅'}} sem colisores ou mediadores indevidos.`
    : `NÃO IDENTIFICADO sob o ajuste {${Array.from(adjSet).join(', ') || '∅'}}: ${openNonCausalPaths.length} caminho(s) não causal(is) aberto(s), ${colliderBiasWarnings.length} alerta(s) de colisor, ${mediatorWarnings.length} alerta(s) de mediador, ${latentWarnings.length} bloqueio(s) latente(s).`;

  return {
    ok: true,
    value: {
      acyclic: true,
      cyclePath: null,
      estimand,
      proposedAdjustmentIds: Array.from(adjSet),
      causalPaths,
      nonCausalPaths,
      openNonCausalPaths,
      blockedCausalPaths,
      colliderBiasWarnings,
      mediatorWarnings,
      latentWarnings,
      identifiableUnderProposedAdjustment,
      summary,
    },
  };
}

// ---------------------------------------------------------------------------
// 3. Bancada Editável de Hipóteses Concorrentes H_E (Parte II §4)
// ---------------------------------------------------------------------------

export interface CompetingHypothesis {
  id: string;
  title: string;
  proEvidence: string;
  conEvidence: string;
  discriminatingTest: string;
  status: 'COMPATÍVEL' | 'REFUTADA' | 'INDETERMINADA';
}

export interface HypothesisLedgerEvalResult {
  totalCount: number;
  compatibleCount: number;
  refutedCount: number;
  indeterminateCount: number;
  underdeterminationActive: boolean;
  epistemicState: EpistemicState;
  conclusion: string;
}

export const DEFAULT_COMPETING_HYPOTHESES: CompetingHypothesis[] = [
  {
    id: 'H1',
    title: 'H₁ — Efeito real da exposição/intervenção A → Y',
    proEvidence: 'Variação temporal alinhada ao início do protocolo no estabelecimento.',
    conEvidence: 'Dados observacionais sem desenho contrafactual não descartam seleção.',
    discriminatingTest: 'Comparar braço equivalente ou desfecho controle negativo sob mesmo ajuste.',
    status: 'COMPATÍVEL',
  },
  {
    id: 'H2',
    title: 'H₂ — Confundimento por gravidade basal, regressão à média ou cointervenção',
    proEvidence: 'Pacientes com escore basal elevado (ex.: dor 8) tendem a recuar sem intervenção.',
    conEvidence: 'Não explicaria divergência sistemática frente a braço de mesma gravidade basal.',
    discriminatingTest: 'Estratificação/pareamento por gravidade basal e duração + controle negativo.',
    status: 'COMPATÍVEL',
  },
  {
    id: 'H3',
    title: 'H₃ — Artefato de mediação/registro (portaria, codificação SIGTAP ou instrumento M_t)',
    proEvidence: 'Mudança institucional ou de instrumento altera X_t sem alterar F_t.',
    conEvidence: 'Auditoria de versão de ficha e regras vigentes ainda não realizada.',
    discriminatingTest: 'Inspecionar série fora do escopo do protocolo sob a mesma mudança de registro.',
    status: 'INDETERMINADA',
  },
];

export function evaluateCompetingHypotheses(hypotheses: CompetingHypothesis[]): CalcResult<HypothesisLedgerEvalResult> {
  if (!Array.isArray(hypotheses) || hypotheses.length === 0) {
    return { ok: false, code: 'EMPTY_HYPOTHESES', reason: 'Registre ao menos uma hipótese candidata em H_E.' };
  }
  const compatibleCount = hypotheses.filter((h) => h.status === 'COMPATÍVEL').length;
  const refutedCount = hypotheses.filter((h) => h.status === 'REFUTADA').length;
  const indeterminateCount = hypotheses.filter((h) => h.status === 'INDETERMINADA').length;
  const underdeterminationActive = compatibleCount + indeterminateCount > 1;

  let epistemicState: EpistemicState = 'INSUFICIENTE';
  let conclusion = '';

  if (compatibleCount === 0 && indeterminateCount === 0) {
    epistemicState = 'CONFLITANTE';
    conclusion = 'Todas as hipóteses registradas foram refutadas; formular novas hipóteses antes de inferir.';
  } else if (underdeterminationActive) {
    epistemicState = 'INSUFICIENTE';
    conclusion = `Subdeterminação ativa (${compatibleCount} compatível(is), ${indeterminateCount} indeterminada(s)): preservar explicações concorrentes sem seleção causal prematura.`;
  } else {
    epistemicState = 'NÃO_VERIFICADO';
    conclusion = 'Apenas 1 hipótese remanescente após refutações declaradas; compatibilidade observacional ainda exige revisão humana e controle de latentes U.';
  }

  return {
    ok: true,
    value: {
      totalCount: hypotheses.length,
      compatibleCount,
      refutedCount,
      indeterminateCount,
      underdeterminationActive,
      epistemicState,
      conclusion,
    },
  };
}

// ---------------------------------------------------------------------------
// 4. Comparador S0 vs S1 com Trava de Escala/Amostra (Parte II §7.4)
// ---------------------------------------------------------------------------

export interface DetectorCompareInput {
  s0Scores: number[];
  s1Scores: number[];
  scale0: string;
  scale1: string;
  sampleSignature0: string;
  sampleSignature1: string;
}

export interface DetectorCompareResult {
  comparable: boolean;
  deltaSBlocked: boolean;
  blockReason: string | null;
  s0Scores: number[];
  s1Scores: number[];
  deltaS: number[] | null;
  meanAbsDeltaS: number | null;
  warning: string;
}

export function compareDetectorsS0S1(input: DetectorCompareInput): CalcResult<DetectorCompareResult> {
  if (!Array.isArray(input.s0Scores) || input.s0Scores.length === 0 || !Array.isArray(input.s1Scores) || input.s1Scores.length === 0) {
    return { ok: false, code: 'EMPTY_SCORES', reason: 'INDEFINIDO: séries de escores S0 e S1 não podem ser vazias.' };
  }
  if (input.s0Scores.some((x) => !isFiniteNum(x)) || input.s1Scores.some((x) => !isFiniteNum(x))) {
    return { ok: false, code: 'NON_FINITE', reason: 'Todos os escores de S0 e S1 devem ser números finitos.' };
  }

  const sameScale = input.scale0.trim().toLowerCase() === input.scale1.trim().toLowerCase() && input.scale0.trim().length > 0;
  const sameSample =
    input.sampleSignature0.trim() === input.sampleSignature1.trim() &&
    input.sampleSignature0.trim().length > 0 &&
    input.s0Scores.length === input.s1Scores.length;

  if (!sameScale || !sameSample) {
    const reasons: string[] = [];
    if (!sameScale) reasons.push(`escalas distintas ("${input.scale0}" vs "${input.scale1}")`);
    if (!sameSample) reasons.push(`amostras ou comprimentos incompatíveis (${input.s0Scores.length} vs ${input.s1Scores.length})`);

    return {
      ok: true,
      value: {
        comparable: false,
        deltaSBlocked: true,
        blockReason: `Cálculo de ΔS = S0 − S1 BLOQUEADO: ${reasons.join(' e ')}. Preservar S0 e S1 separadamente.`,
        s0Scores: [...input.s0Scores],
        s1Scores: [...input.s1Scores],
        deltaS: null,
        meanAbsDeltaS: null,
        warning: 'Preservação obrigatória de S0 e S1 independentes quando escalas ou amostras não são comparáveis.',
      },
    };
  }

  const deltaS = input.s0Scores.map((s0, idx) => s0 - input.s1Scores[idx]);
  const meanAbsDeltaS = deltaS.reduce((acc, v) => acc + Math.abs(v), 0) / deltaS.length;

  return {
    ok: true,
    value: {
      comparable: true,
      deltaSBlocked: false,
      blockReason: null,
      s0Scores: [...input.s0Scores],
      s1Scores: [...input.s1Scores],
      deltaS,
      meanAbsDeltaS,
      warning: 'Desaparecimento, persistência ou aumento de ΔS entre S0 e S1 NÃO comprovam isoladamente a causa do desvio.',
    },
  };
}

// ---------------------------------------------------------------------------
// 5. Curvas Comparativas 11 pts, Risco Ponderado Estrito & Guarda E-Value (§7.4 & §8)
// ---------------------------------------------------------------------------

export interface ComparativeCurve11Result {
  provenance: 'SINTÉTICO';
  points: SyntheticComparativeCurvePoint11[];
  maxDeltaCPct: number;
  maxDeltaTau: number;
  minC0Pct: number;
  minC1Pct: number;
  causalDisclaimer: string;
}

export function evaluateComparativeCurve11(
  points: SyntheticComparativeCurvePoint11[] = SYNTHETIC_COMPARATIVE_CURVES_11
): CalcResult<ComparativeCurve11Result> {
  if (!Array.isArray(points) || points.length === 0) {
    return { ok: false, code: 'EMPTY_POINTS', reason: 'INDEFINIDO: nenhum ponto para curva comparativa.' };
  }
  const normalized: SyntheticComparativeCurvePoint11[] = [];
  let maxDelta = -Infinity;
  let maxDeltaTau = points[0].tau;
  let minC0 = Infinity;
  let minC1 = Infinity;

  for (const p of points) {
    if (!isFiniteNum(p.tau) || p.tau < 0 || p.tau > 1) {
      return { ok: false, code: 'INVALID_TAU', reason: 'Limiar τ deve estar em [0, 1].' };
    }
    if (!isFiniteNum(p.c0ConventionalPct) || !isFiniteNum(p.c1AdjustedPct) || p.c0ConventionalPct < 0 || p.c0ConventionalPct > 100 || p.c1AdjustedPct < 0 || p.c1AdjustedPct > 100) {
      return { ok: false, code: 'INVALID_PCT', reason: 'Taxas C0 e C1 devem estar em [0%, 100%].' };
    }
    const delta = Number((p.c0ConventionalPct - p.c1AdjustedPct).toFixed(6));
    normalized.push({
      tau: p.tau,
      c0ConventionalPct: p.c0ConventionalPct,
      c1AdjustedPct: p.c1AdjustedPct,
      deltaCPct: delta,
    });
    if (delta > maxDelta) {
      maxDelta = delta;
      maxDeltaTau = p.tau;
    }
    if (p.c0ConventionalPct < minC0) minC0 = p.c0ConventionalPct;
    if (p.c1AdjustedPct < minC1) minC1 = p.c1AdjustedPct;
  }

  return {
    ok: true,
    value: {
      provenance: 'SINTÉTICO',
      points: normalized,
      maxDeltaCPct: maxDelta,
      maxDeltaTau,
      minC0Pct: minC0,
      minC1Pct: minC1,
      causalDisclaimer:
        'Exemplo estritamente SINTÉTICO (11 pontos): ΔC = C0 − C1 positivo NÃO prova remoção causal nem identifica mecanismos latentes.',
    },
  };
}

export interface PositiveCostWeightedRiskResult {
  risk: number;
  optimumTau: number;
  minQuadraticRisk: number;
}

export function evaluateWeightedRiskPositiveCosts(
  wFP: number,
  wFN: number,
  pi: number,
  fpr: number,
  fnr: number
): CalcResult<PositiveCostWeightedRiskResult> {
  if (!isFiniteNum(wFP) || !isFiniteNum(wFN) || !isFiniteNum(pi) || !isFiniteNum(fpr) || !isFiniteNum(fnr)) {
    return { ok: false, code: 'NON_FINITE', reason: 'Pesos, prevalência π, FPR e FNR devem ser finitos.' };
  }
  if (wFP < 0 || wFN < 0) {
    return { ok: false, code: 'NEGATIVE_COST', reason: 'Pesos de custo w_FP e w_FN devem ser não negativos.' };
  }
  if (wFP + wFN <= 0) {
    return { ok: false, code: 'ZERO_COST_SUM', reason: 'Pesos w_FP + w_FN devem ter soma estritamente positiva (> 0).' };
  }
  if (pi <= 0 || pi >= 1) {
    return { ok: false, code: 'INVALID_PI', reason: 'Prevalência π deve estar estritamente em (0, 1).' };
  }
  if (fpr < 0 || fpr > 1 || fnr < 0 || fnr > 1) {
    return { ok: false, code: 'INVALID_RATE', reason: 'FPR e FNR devem estar em [0, 1].' };
  }
  const a = wFP * (1 - pi);
  const b = wFN * pi;
  const denom = a + b;
  if (denom <= 0) {
    return { ok: false, code: 'ZERO_DENOMINATOR', reason: 'Denominador w_FP(1−π) + w_FN·π deve ser positivo.' };
  }
  return {
    ok: true,
    value: {
      risk: a * fpr + b * fnr,
      optimumTau: a / denom,
      minQuadraticRisk: (a * b) / denom,
    },
  };
}

export type ForbiddenOrAllowedEValueMetric = 'RR' | 'AUC' | 'RESIDUO' | 'SCORE';

export function evaluateEValueForMetric(value: number, metricType: ForbiddenOrAllowedEValueMetric) {
  if (metricType !== 'RR') {
    return {
      ok: false as const,
      code: 'FORBIDDEN_EVALUE_METRIC',
      reason: `Bloqueado (Parte II §7.4): E-value aplica-se exclusivamente à Razão de Riscos causal (RR ≥ 1); é PROIBIDO aplicar a "${metricType}".`,
    };
  }
  return evaluateEValue(value);
}

// Re-exporta check de superfície para conveniência de testes
export { evaluateSensitivitySurface };

// ---------------------------------------------------------------------------
// 6. Recuperação Causal Simulada Separada & Bancada M0–M6 (Parte II §11)
// ---------------------------------------------------------------------------

export interface SimulatedCausalRecoveryInput {
  trueAte: number;
  pZ1: number; // P(Z=1)
  pA1GivenZ1: number;
  pA1GivenZ0: number;
  baseMeanZ0: number;
  confounderEffectZ: number;
}

export interface SimulatedCausalRecoveryResult {
  provenance: 'SIMULACAO_MECANISMO_CONHECIDO_SEPARADA_DE_DADOS_REAIS';
  trueAte: number;
  naiveObservedDiff: number;
  naiveBias: number;
  standardizedZAdjustedAte: number;
  adjustedRecoveryError: number;
  disclaimer: string;
}

export function evaluateSimulatedCausalRecovery(
  input: SimulatedCausalRecoveryInput
): CalcResult<SimulatedCausalRecoveryResult> {
  const vals = [input.trueAte, input.pZ1, input.pA1GivenZ1, input.pA1GivenZ0, input.baseMeanZ0, input.confounderEffectZ];
  if (vals.some((v) => !isFiniteNum(v))) {
    return { ok: false, code: 'NON_FINITE', reason: 'Parâmetros do simulador causal devem ser finitos.' };
  }
  if (input.pZ1 <= 0 || input.pZ1 >= 1 || input.pA1GivenZ1 <= 0 || input.pA1GivenZ1 >= 1 || input.pA1GivenZ0 <= 0 || input.pA1GivenZ0 >= 1) {
    return {
      ok: false,
      code: 'POSITIVITY_VIOLATION',
      reason: 'Simulação requer suporte e positividade estritos: P(Z=1), P(A=1|Z=z) ∈ (0, 1).',
    };
  }

  const pZ0 = 1 - input.pZ1;
  // Esperanças populacionais exatas no DAG Z->A, Z->Y, A->Y: E[Y|A,Z] = baseMeanZ0 + confounderEffectZ*Z + trueAte*A
  const eyA1Z0 = input.baseMeanZ0 + input.trueAte;
  const eyA1Z1 = input.baseMeanZ0 + input.confounderEffectZ + input.trueAte;
  const eyA0Z0 = input.baseMeanZ0;
  const eyA0Z1 = input.baseMeanZ0 + input.confounderEffectZ;

  // Diferença bruta (ingênua) E[Y|A=1] - E[Y|A=0]
  const pA1 = input.pZ1 * input.pA1GivenZ1 + pZ0 * input.pA1GivenZ0;
  const pA0 = 1 - pA1;
  const pZ1GivenA1 = (input.pZ1 * input.pA1GivenZ1) / pA1;
  const pZ1GivenA0 = (input.pZ1 * (1 - input.pA1GivenZ1)) / pA0;

  const naiveEYGivenA1 = pZ1GivenA1 * eyA1Z1 + (1 - pZ1GivenA1) * eyA1Z0;
  const naiveEYGivenA0 = pZ1GivenA0 * eyA0Z1 + (1 - pZ1GivenA0) * eyA0Z0;
  const naiveObservedDiff = naiveEYGivenA1 - naiveEYGivenA0;

  // Padronização discreta exata Σ_z (E[Y|A=1,Z=z] - E[Y|A=0,Z=z]) P(Z=z)
  const standardizedZAdjustedAte = pZ0 * (eyA1Z0 - eyA0Z0) + input.pZ1 * (eyA1Z1 - eyA0Z1);

  return {
    ok: true,
    value: {
      provenance: 'SIMULACAO_MECANISMO_CONHECIDO_SEPARADA_DE_DADOS_REAIS',
      trueAte: input.trueAte,
      naiveObservedDiff,
      naiveBias: naiveObservedDiff - input.trueAte,
      standardizedZAdjustedAte,
      adjustedRecoveryError: standardizedZAdjustedAte - input.trueAte,
      disclaimer:
        'Recuperação causal avaliada em mecanismo simulado conhecido; NÃO comprova eficácia nem identificação em dados reais.',
    },
  };
}

export interface ValidationBenchCounts {
  tp: number;
  fp: number;
  tn: number;
  fn: number;
  abstained: number;
  costFP: number;
  costFN: number;
  foldErrors: number[];
}

export interface ValidationBenchMetricsOutput {
  precision: number | null;
  recall: number | null;
  specificity: number | null;
  f1: number | null;
  totalError: number;
  balancedError: number | null;
  weightedCostPerItem: number;
  coverageQ: number;
  selectiveError: number | null;
  foldMeanError: number | null;
  foldStdError: number | null;
}

export interface ValidationBenchM0M6Result {
  realDataAttached: boolean;
  leakageResult: SplitLeakageResult;
  tiers: ValidationTierM0M6[];
  metrics: ValidationBenchMetricsOutput | null;
  globalStatus: OperationalExecStatus;
  warning: string;
}

export function evaluateValidationBenchM0M6(input: {
  realDataAttached: boolean;
  splitInput: SplitLeakageCheckInput;
  counts?: ValidationBenchCounts;
}): CalcResult<ValidationBenchM0M6Result> {
  const leakageResult = checkSplitLeakage(input.splitInput);

  if (!input.realDataAttached) {
    return {
      ok: true,
      value: {
        realDataAttached: false,
        leakageResult,
        tiers: VALIDATION_M0_M6_CONFIGS.map((t) => ({ ...t, status: 'NÃO_PROCESSADO' })),
        metrics: null,
        globalStatus: 'NÃO_PROCESSADO',
        warning:
          'Sem base empírica real acoplada: toda a bancada M0–M6 permanece em NÃO_PROCESSADO (Parte II §§11–12).',
      },
    };
  }

  if (leakageResult.leakageDetected) {
    return {
      ok: false,
      code: 'SPLIT_LEAKAGE',
      reason: `Execução M0–M6 BLOQUEADA por vazamento de divisão: ${leakageResult.messages.join(' | ')}`,
    };
  }

  if (!input.counts) {
    return { ok: false, code: 'MISSING_COUNTS', reason: 'Forneça contagens de confusão (TP, FP, TN, FN, abstenções) para avaliar métricas.' };
  }

  const { tp, fp, tn, fn, abstained, costFP, costFN, foldErrors } = input.counts;
  if ([tp, fp, tn, fn, abstained].some((x) => !Number.isInteger(x) || x < 0)) {
    return { ok: false, code: 'INVALID_COUNTS', reason: 'TP, FP, TN, FN e abstenções devem ser inteiros ≥ 0.' };
  }
  if (!isFiniteNum(costFP) || !isFiniteNum(costFN) || costFP < 0 || costFN < 0) {
    return { ok: false, code: 'INVALID_COSTS', reason: 'Custos costFP e costFN devem ser finitos ≥ 0.' };
  }

  const classified = tp + fp + tn + fn;
  const nTotal = classified + abstained;
  if (nTotal <= 0) {
    return { ok: false, code: 'EMPTY_N', reason: 'INDEFINIDO: N total = 0.' };
  }

  const precision = tp + fp > 0 ? tp / (tp + fp) : null;
  const recall = tp + fn > 0 ? tp / (tp + fn) : null;
  const specificity = tn + fp > 0 ? tn / (tn + fp) : null;
  const f1 = precision !== null && recall !== null && precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : null;
  const totalError = classified > 0 ? (fp + fn) / classified : 0;
  const fpr = fp + tn > 0 ? fp / (fp + tn) : null;
  const fnr = fn + tp > 0 ? fn / (fn + tp) : null;
  const balancedError = fpr !== null && fnr !== null ? (fpr + fnr) / 2 : null;
  const weightedCostPerItem = classified > 0 ? (costFP * fp + costFN * fn) / classified : 0;
  const coverageQ = classified / nTotal;
  const selectiveError = classified > 0 ? (fp + fn) / classified : null;

  let foldMeanError: number | null = null;
  let foldStdError: number | null = null;
  if (foldErrors.length > 0) {
    if (foldErrors.some((x) => !isFiniteNum(x) || x < 0 || x > 1)) {
      return { ok: false, code: 'INVALID_FOLDS', reason: 'Erros por dobra devem estar em [0, 1].' };
    }
    foldMeanError = foldErrors.reduce((a, b) => a + b, 0) / foldErrors.length;
    const variance = foldErrors.reduce((acc, v) => acc + Math.pow(v - foldMeanError!, 2), 0) / foldErrors.length;
    foldStdError = Math.sqrt(variance);
  }

  return {
    ok: true,
    value: {
      realDataAttached: true,
      leakageResult,
      tiers: VALIDATION_M0_M6_CONFIGS.map((t) => ({ ...t, status: 'PROCESSADO' })),
      metrics: {
        precision,
        recall,
        specificity,
        f1,
        totalError,
        balancedError,
        weightedCostPerItem,
        coverageQ,
        selectiveError,
        foldMeanError,
        foldStdError,
      },
      globalStatus: 'PROCESSADO',
      warning: 'Métricas calculadas sobre contagens fornecidas pelo usuário; não implicam generalização externa automática.',
    },
  };
}
