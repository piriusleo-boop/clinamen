import { useMemo, useState } from 'react';
import { GitBranch, RotateCcw, AlertTriangle, CheckCircle2, Ban } from 'lucide-react';
import {
  createInitialPramanaWorkflow,
  revokeUpstreamNodeWithBfs,
  evaluateOckhamConditionalParsimony,
  type PramanaWorkflowState,
} from '../../math/pramanaWorkflow';
import { formatEpistemicLabel } from '../../utils/scientificPresentation';

export function PramanaWorkflowPanel() {
  const [workflow, setWorkflow] = useState<PramanaWorkflowState>(() => createInitialPramanaWorkflow());
  const [lastBfsLog, setLastBfsLog] = useState<string>(
    'Etapas inicializadas na revisão 1. Selecione "Revogar ou alterar" em qualquer etapa anterior para verificar o percurso das relações de dependência.'
  );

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
      `Alteração ou revogação de evidência em ${nodeId} registrada durante a revisão.`
    );
    setWorkflow(res.nextState);
    setLastBfsLog(
      `Origem revogada: ${res.revokedOriginId} · Etapas dependentes invalidadas: ${res.bfsInvalidatedIds.join(', ') || 'nenhuma'} · Ramos independentes preservados: ${res.unaffectedIds.join(', ')}`
    );
  };

  const handleReset = () => {
    setWorkflow(createInitialPramanaWorkflow());
    setLastBfsLog('Estado inicial restaurado (revisão 1).');
  };

  return (
    <div id="pramana-workflow" className="space-y-6">
      {/* Cabeçalho e acompanhamento das relações de dependência */}
      <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D8D0C0] pb-3 sm:flex-nowrap">
          <div className="min-w-0 flex-1">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#8A4935]">
              Etapas da análise e percurso das relações de dependência
            </span>
            <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#192E40]">
              Encadeamento metodológico em 10 etapas, proveniência e parcimônia condicional
            </h3>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 border border-[#D8D0C0] bg-[#F6F3EB] px-3 py-1.5 text-xs font-medium text-[#252A2D] hover:border-[#8A4935] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Restaurar revisão inicial</span>
          </button>
        </div>

        <div className="border border-[#D8D0C0] bg-[#F6F3EB] px-3.5 py-2.5 text-xs text-[#252A2D]">
          <GitBranch className="mr-1.5 inline h-3.5 w-3.5 text-[#192E40]" aria-hidden="true" />
          {lastBfsLog}
        </div>
      </div>

      {/* Relações de dependência e condições conjuntivas */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-4 space-y-3 lg:col-span-7">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-[#252A2D]">
            Relações de dependência entre etapas e validação conjuntiva
          </h4>
          <p className="text-xs text-[#52616A]">
            A revogação de uma etapa anterior propaga automaticamente a exigência de revisão a todos os resultados
            alcançáveis que dela dependem, mantendo intactos os ramos independentes e o histórico de versões.
          </p>

          <div className="divide-y divide-[#D8D0C0] border border-[#D8D0C0]">
            {workflow.nodes.map((node) => {
              const badgeColor =
                node.status === 'ATIVO'
                  ? 'text-[#365B49]'
                  : node.status === 'REVOGADO_ORIGEM'
                    ? 'text-[#913E35]'
                    : 'text-[#8A4935]';
              return (
                <div key={node.id} className="flex flex-wrap items-center justify-between gap-2 bg-[#F6F3EB] px-3 py-2.5 text-xs">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#252A2D]">{node.id}</span>
                      <span className={`text-[11px] font-semibold ${badgeColor}`}>
                        {formatEpistemicLabel(node.status)}
                      </span>
                      <span className="text-[11px] text-[#52616A] tabular-nums">
                        Condição = {node.gateG} · revisão {node.version}
                      </span>
                    </div>
                    <div className="text-[#252A2D]">{node.label}</div>
                    <div className="text-[11px] text-[#52616A]">
                      Etapa {node.stageId} · Dependentes diretos: {node.downstreamIds.join(', ') || 'nenhum (etapa terminal)'}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={node.status !== 'ATIVO'}
                    onClick={() => handleRevoke(node.id)}
                    className={`border px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                      node.status === 'ATIVO'
                        ? 'border-[#913E35]/50 bg-[#FFFEFA] text-[#913E35] hover:bg-[#FBF3F2]'
                        : 'cursor-not-allowed border-[#D8D0C0] bg-[#F6F3EB] text-[#52616A]'
                    }`}
                  >
                    Revogar ou alterar
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* 10 Etapas + Parcimônia condicional de Ockham */}
        <div className="space-y-4 lg:col-span-5">
          <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-4 space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[#252A2D]">
              As 10 etapas da análise
            </h4>
            <div className="max-h-72 overflow-y-auto divide-y divide-[#D8D0C0] border border-[#D8D0C0]">
              {workflow.stages.map((st) => (
                <div key={st.id} className="px-3 py-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#252A2D]">{st.name}</span>
                    <span
                      className={`text-[11px] font-semibold ${
                        st.status === 'VALIDADO'
                          ? 'text-[#365B49]'
                          : st.status === 'REVOGADO' || st.status === 'BLOQUEADO_DEPENDENCIA'
                            ? 'text-[#913E35]'
                            : 'text-[#8A4935]'
                      }`}
                    >
                      {formatEpistemicLabel(st.status)} (v{st.version})
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#52616A]">{st.artifactSummary}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Comparador condicional de parcimônia */}
          <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-4 space-y-3 text-xs">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[#8A4935]">
              Parcimônia condicional (suficiência explicativa antes da simplificação)
            </h4>
            <div className="space-y-1.5">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={sameScope} onChange={(e) => setSameScope(e.target.checked)} className="accent-[#192E40]" />
                <span>Mesmo escopo e mesma grandeza de interesse</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={preservesSuf} onChange={(e) => setPreservesSuf(e.target.checked)} className="accent-[#192E40]" />
                <span>Preserva a suficiência explicativa</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={preservesCausal} onChange={(e) => setPreservesCausal(e.target.checked)} className="accent-[#192E40]" />
                <span>Preserva a identificação causal</span>
              </label>
              <label className="block font-medium">
                Perdas relevantes observadas (deixe em branco se não houver perda)
                <input
                  type="text"
                  value={relevantLoss}
                  onChange={(e) => setRelevantLoss(e.target.value)}
                  className="mt-1 w-full border border-[#D8D0C0] px-2 py-1"
                />
              </label>
            </div>
            <div
              className={`border p-2.5 ${
                ockhamVerdict.admissible
                  ? 'border-[#365B49]/40 bg-[#EFF5F2] text-[#365B49]'
                  : 'border-[#913E35]/40 bg-[#FBF3F2] text-[#913E35]'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                {ockhamVerdict.admissible ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Ban className="h-3.5 w-3.5" />}
                <span>
                  {ockhamVerdict.admissible
                    ? 'Simplificação admissível sob as condições informadas'
                    : 'Simplificação não admissível: há perda explicativa ou causal'}
                </span>
              </div>
              <p className="mt-1">{ockhamVerdict.reason}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Registro de proveniência e histórico preservado de revisões */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="overflow-x-auto border border-[#D8D0C0] bg-[#FFFEFA]">
          <table className="w-full border-collapse text-left text-xs">
            <caption className="border-b border-[#D8D0C0] bg-[#E9E3D5] px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-[#252A2D]">
              Registro de proveniência (entidade, atividade e responsável)
            </caption>
            <thead>
              <tr className="border-b border-[#D8D0C0] text-[11px] font-semibold text-[#52616A]">
                <th className="px-3 py-2">#</th>
                <th className="px-3 py-2">Entidade / Revisão</th>
                <th className="px-3 py-2">Atividade e responsável</th>
                <th className="px-3 py-2">Observação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D0C0]">
              {workflow.provenanceLedger.map((entry) => (
                <tr key={entry.seq}>
                  <td className="px-3 py-2 tabular-nums">{entry.seq}</td>
                  <td className="px-3 py-2 font-medium text-[#192E40]">
                    {entry.entity} · {entry.versionTag}
                  </td>
                  <td className="px-3 py-2 text-[#252A2D]">
                    {entry.activity} ({entry.agent})
                  </td>
                  <td className="px-3 py-2 text-[#252A2D]">{entry.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="overflow-x-auto border border-[#D8D0C0] bg-[#FFFEFA]">
          <table className="w-full border-collapse text-left text-xs">
            <caption className="border-b border-[#D8D0C0] bg-[#E9E3D5] px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-[#252A2D]">
              Histórico preservado de revisões ({workflow.historySnapshots.length} registros)
            </caption>
            <thead>
              <tr className="border-b border-[#D8D0C0] text-[11px] font-semibold text-[#52616A]">
                <th className="px-3 py-2">Revisão</th>
                <th className="px-3 py-2">Motivo da atualização</th>
                <th className="px-3 py-2">Etapas ativas / Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D0C0]">
              {workflow.historySnapshots.map((snap) => {
                const activeCount = snap.nodesSummary.filter((n) => n.gateG === 1).length;
                return (
                  <tr key={snap.version}>
                    <td className="px-3 py-2 font-semibold text-[#8A4935] tabular-nums">v{snap.version}</td>
                    <td className="px-3 py-2 text-[#252A2D]">{snap.trigger}</td>
                    <td className="px-3 py-2 tabular-nums">
                      {activeCount}/{snap.nodesSummary.length} ativas
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-start gap-2 border border-[#D8D0C0] bg-[#F6F3EB] px-4 py-2.5 text-xs text-[#52616A]">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8A4935]" aria-hidden="true" />
        <span>
          Nota metodológica: este simulador demonstra o controle de proveniência e o percurso das relações de
          dependência nesta sessão de estudo, não substituindo auditoria institucional sobre bases primárias.
        </span>
      </div>
    </div>
  );
}
