import { useMemo, useState } from 'react';
import { GitBranch, RotateCcw, AlertTriangle, CheckCircle2, Ban } from 'lucide-react';
import {
  createInitialPramanaWorkflow,
  revokeUpstreamNodeWithBfs,
  evaluateOckhamConditionalParsimony,
  type PramanaWorkflowState,
} from '../../math/pramanaWorkflow';

export function PramanaWorkflowPanel() {
  const [workflow, setWorkflow] = useState<PramanaWorkflowState>(() => createInitialPramanaWorkflow());
  const [lastBfsLog, setLastBfsLog] = useState<string>(
    'Grafo §11 inicializado em v1. Clique em "Revogar / Alterar (BFS)" em qualquer etapa upstream para simular propagação u → v.'
  );

  // Estado para comparação condicional de Ockham (§11)
  const [sameScope, setSameScope] = useState(true);
  const [preservesSuf, setPreservesSuf] = useState(false);
  const [preservesCausal, setPreservesCausal] = useState(false);
  const [relevantLoss, setRelevantLoss] = useState('Perde controle de estrato Z (risco de inversão de Simpson).');

  const ockhamVerdict = useMemo(
    () =>
      evaluateOckhamConditionalParsimony({
        candidateH2Name: 'Modelo simplificado sem confundidor Z',
        sameScopeAndEstimand: sameScope,
        preservesExplanatorySufficiency: preservesSuf,
        preservesCausalIdentification: preservesCausal,
        performanceEquivalentOrBetter: true,
        removedAssumptions: 'Remove estratificação por Z',
        relevantLoss,
      }),
    [sameScope, preservesSuf, preservesCausal, relevantLoss]
  );

  const handleRevoke = (nodeId: string) => {
    const res = revokeUpstreamNodeWithBfs(
      workflow,
      nodeId,
      `Alteração/revogação de evidência em ${nodeId} disparada pelo revisor.`
    );
    setWorkflow(res.nextState);
    setLastBfsLog(
      `Origem revogada: ${res.revokedOriginId} · Descendentes bloqueados via BFS: [${res.bfsInvalidatedIds.join(', ') || 'nenhum'}] · Ramos intactos: [${res.unaffectedIds.join(', ')}]`
    );
  };

  const handleReset = () => {
    setWorkflow(createInitialPramanaWorkflow());
    setLastBfsLog('Estado inicial v1 restaurado (todas as versões anteriores preservadas nesta sessão após novas ações).');
  };

  return (
    <div id="pramana-workflow" className="space-y-6">
      {/* Cabeçalho e BFS Feedback */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2ddd3] pb-3 sm:flex-nowrap">
          <div className="min-w-0 flex-1">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
              §11 · Arquitetura Operacional em 10 Etapas &amp; Invalidação BFS u → v
            </span>
            <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
              Pipeline Auditável, Ledger ENTITY–ACTIVITY–AGENT e Portão Conjuntivo G = ∏ p_r
            </h3>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 border border-[#d6d0c4] bg-[#faf7f1] px-3 py-1.5 font-mono text-xs text-[#1c1917] hover:border-[#8c3b19] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Restaurar estado v1</span>
          </button>
        </div>

        <div className="border border-[#e2ddd3] bg-[#faf7f1] px-3.5 py-2.5 font-mono text-xs text-[#1c1917]">
          <GitBranch className="mr-1.5 inline h-3.5 w-3.5 text-[#1e3a5f]" aria-hidden="true" />
          {lastBfsLog}
        </div>
      </div>

      {/* Grafo de Dependências u -> v e Portões G */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="border border-[#e2ddd3] bg-white p-4 space-y-3 lg:col-span-7">
          <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1c1917]">
            Grafo Dirigido de Dependências (u → v) &amp; Portões Conjuntivos Locais
          </h4>
          <p className="text-xs text-[#57534e]">
            Revogar qualquer nó upstream propaga <code className="font-mono">INVALIDADO_BFS</code> (G = 0) estritamente aos seus descendentes alcançáveis, preservando ramos independentes e o histórico de versões.
          </p>

          <div className="divide-y divide-[#e2ddd3] border border-[#e2ddd3]">
            {workflow.nodes.map((node) => {
              const badgeColor =
                node.status === 'ATIVO'
                  ? 'text-[#166534]'
                  : node.status === 'REVOGADO_ORIGEM'
                    ? 'text-[#b91c1c]'
                    : 'text-[#8c3b19]';
              return (
                <div key={node.id} className="flex flex-wrap items-center justify-between gap-2 bg-[#fbf9f5] px-3 py-2.5 text-xs">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-semibold text-[#1c1917]">{node.id}</span>
                      <span className={`font-mono text-[11px] font-semibold ${badgeColor}`}>{node.status}</span>
                      <span className="font-mono text-[11px] text-[#57534e]">G = {node.gateG} · v{node.version}</span>
                    </div>
                    <div className="text-[#292524]">{node.label}</div>
                    <div className="font-mono text-[10px] text-[#78716c]">
                      Etapa {node.stageId} · Arestas saída → [{node.downstreamIds.join(', ') || 'folha final'}]
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={node.status !== 'ATIVO'}
                    onClick={() => handleRevoke(node.id)}
                    className={`border px-2.5 py-1 font-mono text-[11px] whitespace-nowrap shrink-0 ${
                      node.status === 'ATIVO'
                        ? 'border-[#b91c1c]/50 bg-white text-[#991b1b] hover:bg-[#fef2f2]'
                        : 'cursor-not-allowed border-[#e2ddd3] bg-[#f5f3ef] text-[#a8a29e]'
                    }`}
                  >
                    Revogar / Alterar (BFS)
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* 10 Etapas §11 + Ockham Condicional */}
        <div className="space-y-4 lg:col-span-5">
          <div className="border border-[#e2ddd3] bg-white p-4 space-y-2.5">
            <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1c1917]">
              As 10 Etapas Operacionais (§11)
            </h4>
            <div className="max-h-72 overflow-y-auto divide-y divide-[#e2ddd3] border border-[#e2ddd3]">
              {workflow.stages.map((st) => (
                <div key={st.id} className="px-3 py-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#1c1917]">{st.name}</span>
                    <span
                      className={`font-mono text-[10px] font-semibold ${
                        st.status === 'VALIDADO'
                          ? 'text-[#166534]'
                          : st.status === 'REVOGADO' || st.status === 'BLOQUEADO_DEPENDENCIA'
                            ? 'text-[#b91c1c]'
                            : 'text-[#8c3b19]'
                      }`}
                    >
                      {st.status} (v{st.version})
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#57534e]">{st.artifactSummary}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Navalha de Ockham Condicional */}
          <div className="border border-[#e2ddd3] bg-white p-4 space-y-3 text-xs">
            <h4 className="font-mono font-semibold uppercase tracking-wider text-[#8c3b19]">
              Comparador Condicional de Ockham (Suficiência antes da Parcimônia)
            </h4>
            <div className="space-y-1.5">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={sameScope} onChange={(e) => setSameScope(e.target.checked)} className="accent-[#1e3a5f]" />
                <span>Mesmo escopo e estimando alvo</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={preservesSuf} onChange={(e) => setPreservesSuf(e.target.checked)} className="accent-[#1e3a5f]" />
                <span>Preserva suficiência explicativa</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={preservesCausal} onChange={(e) => setPreservesCausal(e.target.checked)} className="accent-[#1e3a5f]" />
                <span>Preserva identificação causal</span>
              </label>
              <label className="block font-medium">
                Perdas relevantes observadas (vazio = sem perda)
                <input
                  type="text"
                  value={relevantLoss}
                  onChange={(e) => setRelevantLoss(e.target.value)}
                  className="mt-1 w-full border border-[#d6d0c4] px-2 py-1"
                />
              </label>
            </div>
            <div
              className={`border p-2.5 ${
                ockhamVerdict.admissible
                  ? 'border-[#166534]/40 bg-[#f0fdf4] text-[#14532d]'
                  : 'border-[#b91c1c]/40 bg-[#fef2f2] text-[#991b1b]'
              }`}
            >
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold">
                {ockhamVerdict.admissible ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Ban className="h-3.5 w-3.5" />}
                <span>{ockhamVerdict.decision}</span>
              </div>
              <p className="mt-1">{ockhamVerdict.reason}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Ledger ENTITY-ACTIVITY-AGENT e Histórico Imutável */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
          <table className="w-full border-collapse text-left text-xs">
            <caption className="border-b border-[#e2ddd3] bg-[#f3efe7] px-3 py-2 text-left font-mono font-semibold uppercase text-[#1c1917]">
              Ledger ENTITY–ACTIVITY–AGENT (PROV-DM)
            </caption>
            <thead>
              <tr className="border-b border-[#e2ddd3] font-mono text-[#57534e]">
                <th className="px-3 py-2">#</th>
                <th className="px-3 py-2">Entidade / Versão</th>
                <th className="px-3 py-2">Atividade &amp; Agente</th>
                <th className="px-3 py-2">Nota</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3]">
              {workflow.provenanceLedger.map((entry) => (
                <tr key={entry.seq}>
                  <td className="px-3 py-2 font-mono">{entry.seq}</td>
                  <td className="px-3 py-2 font-mono text-[#1e3a5f]">
                    {entry.entity} · {entry.versionTag}
                  </td>
                  <td className="px-3 py-2 font-mono text-[#292524]">
                    {entry.activity} ({entry.agent})
                  </td>
                  <td className="px-3 py-2 text-[#44403c]">{entry.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
          <table className="w-full border-collapse text-left text-xs">
            <caption className="border-b border-[#e2ddd3] bg-[#f3efe7] px-3 py-2 text-left font-mono font-semibold uppercase text-[#1c1917]">
              Histórico Preservado de Versões ({workflow.historySnapshots.length} snapshots)
            </caption>
            <thead>
              <tr className="border-b border-[#e2ddd3] font-mono text-[#57534e]">
                <th className="px-3 py-2">Versão</th>
                <th className="px-3 py-2">Gatilho</th>
                <th className="px-3 py-2">Nós G=1 / Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3]">
              {workflow.historySnapshots.map((snap) => {
                const activeCount = snap.nodesSummary.filter((n) => n.gateG === 1).length;
                return (
                  <tr key={snap.version}>
                    <td className="px-3 py-2 font-mono font-semibold text-[#8c3b19]">v{snap.version}</td>
                    <td className="px-3 py-2 text-[#1c1917]">{snap.trigger}</td>
                    <td className="px-3 py-2 font-mono tabular-nums">
                      {activeCount}/{snap.nodesSummary.length} ativos
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-start gap-2 border border-[#e2ddd3] bg-[#faf7f1] px-4 py-2.5 text-xs text-[#57534e]">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8c3b19]" aria-hidden="true" />
        <span>
          Nota de governança: o fluxo §11 acima opera em memória do navegador como demonstrador determinístico local de proveniência e invalidação por BFS; não constitui banco transacional corporativo nem implantação produtiva externa.
        </span>
      </div>
    </div>
  );
}
