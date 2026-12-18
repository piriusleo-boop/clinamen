import { useEffect, useState } from 'react';
import { RotateCcw, Save, CheckCircle2, AlertTriangle, Download, History } from 'lucide-react';
import { WORKFLOW_CORRESPONDENCE_TABLE } from '../../data/clinamenData';
import type { OperationalExecStatus } from '../../data/clinamenConsolidationData';
import {
  applyLocalizedConflictBlock,
  createInitialClinamen20Workflow,
  revertClinamen20Workflow,
  updateClinamen20Stage,
  type Stage20WorkflowStatus,
  type Workflow20State,
} from '../../math/clinamenConsolidationMath';
import type { EpistemicState } from '../../math/causalDagAndGate';

const CLINAMEN_WORKFLOW20_STORAGE_KEY = 'lvcretivs_clinamen_workflow20_v1';

interface ClinamenWorkflowTenStagesProps {
  onNavigateHash: (hash: string) => void;
}

function loadSavedWorkflow20(): Workflow20State {
  if (typeof window === 'undefined') return createInitialClinamen20Workflow();
  try {
    const raw = window.localStorage.getItem(CLINAMEN_WORKFLOW20_STORAGE_KEY);
    if (!raw) return createInitialClinamen20Workflow();
    const parsed = JSON.parse(raw) as Workflow20State;
    if (
      !parsed ||
      !Array.isArray(parsed.stages) ||
      parsed.stages.length !== 20 ||
      !Array.isArray(parsed.snapshots) ||
      parsed.snapshots.length === 0
    ) {
      return createInitialClinamen20Workflow();
    }
    return parsed;
  } catch {
    return createInitialClinamen20Workflow();
  }
}

export function ClinamenWorkflowTenStages({ onNavigateHash }: ClinamenWorkflowTenStagesProps) {
  const [workflow, setWorkflow] = useState<Workflow20State>(() => loadSavedWorkflow20());
  const [selectedStageNum, setSelectedStageNum] = useState<number>(1);
  const [saveNotice, setSaveNotice] = useState<string>(
    'Protocolo reversível de 20 etapas inicializado localmente (v1, sem backend externo).'
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(CLINAMEN_WORKFLOW20_STORAGE_KEY, JSON.stringify(workflow));
    } catch {
      // Ignora erro de quota / modo privado
    }
  }, [workflow]);

  const activeStage = workflow.stages.find((s) => s.stageNumber === selectedStageNum) ?? workflow.stages[0];

  const handleStageUpdate = (
    stageNumber: number,
    patch: Parameters<typeof updateClinamen20Stage>[2],
    actionNote: string
  ) => {
    setWorkflow((prev) => {
      const next = updateClinamen20Stage(prev, stageNumber, patch, actionNote);
      const lastHist = next.history[next.history.length - 1];
      if (lastHist.invalidatedStages.length > 0) {
        setSaveNotice(
          `Etapa ${stageNumber} atualizada (v${next.workflowVersion}). Apenas etapas dependentes a jusante invalidadas: [${lastHist.invalidatedStages.join(', ')}].`
        );
      } else {
        setSaveNotice(`Etapa ${stageNumber} salva como snapshot v${next.workflowVersion}.`);
      }
      return next;
    });
  };

  const handleSimulateLocalizedBlock = () => {
    setWorkflow((prev) => {
      const next = applyLocalizedConflictBlock(
        prev,
        5,
        'Conflito de unidades na Etapa 5 (procedimentos misturados com indivíduos). Bloqueio localizado: Etapas 1–4 permanecem válidas.'
      );
      const lastHist = next.history[next.history.length - 1];
      setSelectedStageNum(5);
      setSaveNotice(
        `Bloqueio localizado aplicado na Etapa 5 (v${next.workflowVersion}). Dependentes bloqueadas: [${lastHist.invalidatedStages.join(', ') || 'nenhuma concluída a jusante'}]; Etapas 1–4 preservadas.`
      );
      return next;
    });
  };

  const handleRevertVersion = (version: number) => {
    setWorkflow((prev) => {
      const res = revertClinamen20Workflow(prev, version);
      if (!res.ok) {
        setSaveNotice(res.reason);
        return prev;
      }
      setSaveNotice(`Estado restaurado com sucesso a partir do snapshot v${version} (novo registro v${res.value.workflowVersion}).`);
      return res.value;
    });
  };

  const handleReset = () => {
    const fresh = createInitialClinamen20Workflow();
    setWorkflow(fresh);
    setSelectedStageNum(1);
    setSaveNotice('Fluxo de 20 etapas restaurado ao estado canônico inicial (v1).');
  };

  const handleExportState = () => {
    const blob = new Blob([JSON.stringify(workflow, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'lvcretivs-clinamen-fluxo-20-etapas.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const completedCount = workflow.stages.filter((s) => s.workflowStatus === 'CONCLUIDA').length;
  const blockedOrInvalidCount = workflow.stages.filter(
    (s) => s.workflowStatus === 'INVALIDADA_MONTANTE' || s.workflowStatus === 'BLOQUEADA'
  ).length;

  return (
    <div className="space-y-6">
      {/* Banner e controles de salvar/reverter/bloqueio localizado */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-3">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
              Parte II §9 &amp; Apêndice §9 · Protocolo Reversível em 20 Etapas com Bloqueio Localizado
            </span>
            <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
              Execução Versionada (1–20), Invalidação Seletiva por Dependência e Reversão de Versões
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSimulateLocalizedBlock}
              className="inline-flex items-center gap-1.5 border border-[#8c3b19]/50 bg-[#fef2f2] px-3 py-1.5 font-mono text-xs text-[#8c3b19] hover:border-[#8c3b19] whitespace-nowrap shrink-0"
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Simular Conflito na Etapa 5 (Bloqueio Localizado)</span>
            </button>
            <button
              type="button"
              onClick={handleExportState}
              className="inline-flex items-center gap-1.5 border border-[#d6d0c4] bg-white px-3 py-1.5 font-mono text-xs text-[#1c1917] hover:border-[#1e3a5f] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exportar JSON (20 Etapas)</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 border border-[#d6d0c4] bg-[#faf7f1] px-3 py-1.5 font-mono text-xs text-[#1c1917] hover:border-[#8c3b19] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reiniciar (v1)</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border border-[#e2ddd3] bg-[#faf7f1] px-3.5 py-2 font-mono text-xs tabular-nums">
          <div className="flex items-center gap-2 text-[#1c1917]">
            <Save className="h-3.5 w-3.5 text-[#1e3a5f] shrink-0" aria-hidden="true" />
            <span>{saveNotice}</span>
          </div>
          <span className="text-[#57534e]">
            Concluídas: {completedCount}/20 · Bloqueadas/Invalidadas: {blockedOrInvalidCount} · Versão atual: v{workflow.workflowVersion}
          </span>
        </div>
      </div>

      {/* Lista das 20 etapas + Painel detalhado */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 border border-[#e2ddd3] bg-white p-4 lg:col-span-5 space-y-2">
          <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
            Etapas 1 a 20 (Clique para editar, revisar ou inspecionar bloqueio)
          </h4>
          <ul className="max-h-[680px] overflow-y-auto divide-y divide-[#e2ddd3] border border-[#e2ddd3]">
            {workflow.stages.map((st) => {
              const selected = st.stageNumber === selectedStageNum;
              const statusColor =
                st.workflowStatus === 'CONCLUIDA'
                  ? 'text-[#166534]'
                  : st.workflowStatus === 'INVALIDADA_MONTANTE' || st.workflowStatus === 'BLOQUEADA'
                    ? 'text-[#b91c1c]'
                    : 'text-[#92400e]';
              return (
                <li key={st.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedStageNum(st.stageNumber)}
                    className={`w-full px-3 py-2 text-left text-xs transition-colors ${
                      selected ? 'bg-[#f3efe7]' : 'bg-white hover:bg-[#fbf9f5]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#1c1917]">{st.title}</span>
                      <span className={`font-mono text-[10px] font-semibold whitespace-nowrap ${statusColor}`}>
                        {st.workflowStatus}
                      </span>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-[#78716c]">
                      <span>Epist.: {st.epistemicState}</span>
                      <span>·</span>
                      <span>Op.: {st.operationalStatus}</span>
                      {st.humanReviewed ? (
                        <>
                          <span>·</span>
                          <span className="text-[#166534]">Revisado</span>
                        </>
                      ) : null}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="min-w-0 border border-[#e2ddd3] bg-white p-5 lg:col-span-7 space-y-4 text-xs">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#e2ddd3] pb-3">
            <h4 className="font-serif text-xl font-semibold text-[#1c1917]">{activeStage.title}</h4>
            <span className="font-mono text-[11px] font-semibold text-[#8c3b19]">
              {activeStage.id} · {activeStage.workflowStatus} · {activeStage.epistemicState} · {activeStage.operationalStatus}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase text-[#57534e]">Operação &amp; Nexo</div>
              <p className="mt-1 text-[#292524]">{activeStage.operationAndNexus}</p>
            </div>
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase text-[#1e3a5f]">Nexo Lógico</div>
              <p className="mt-1 text-[#292524]">{activeStage.logicalNexus}</p>
            </div>
            <div className="border border-[#e2ddd3] bg-[#fef2f2]/50 p-2.5">
              <div className="font-mono text-[10px] font-semibold uppercase text-[#b91c1c]">Condição de Bloqueio</div>
              <p className="mt-0.5 text-[#292524]">{activeStage.blockCondition}</p>
            </div>
            <div className="border border-[#e2ddd3] bg-[#f0fdf4]/50 p-2.5">
              <div className="font-mono text-[10px] font-semibold uppercase text-[#166534]">Condição de Retomada</div>
              <p className="mt-0.5 text-[#292524]">{activeStage.resumeCondition}</p>
            </div>
          </div>

          <div className="font-mono text-[11px] text-[#57534e]">
            Dependências a montante ({activeStage.id}):{' '}
            {activeStage.dependsOn.length === 0
              ? 'Nenhuma (etapa raiz)'
              : activeStage.dependsOn.map((d) => `Etapa ${d}`).join(', ')}
            {activeStage.invalidationReason ? (
              <span className="mt-1 block font-semibold text-[#b91c1c]">{activeStage.invalidationReason}</span>
            ) : null}
          </div>

          <label className="block font-medium text-[#1c1917]">
            Registro de Evidência desta Etapa (alterações geram novo snapshot reversível e invalidam apenas dependentes)
            <textarea
              rows={2}
              value={activeStage.evidence}
              onChange={(e) =>
                handleStageUpdate(
                  activeStage.stageNumber,
                  { evidence: e.target.value },
                  'Edição de evidência'
                )
              }
              className="mt-1 w-full border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1.5 text-xs"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block font-medium text-[#1c1917]">
              Status no Fluxo
              <select
                value={activeStage.workflowStatus}
                onChange={(e) =>
                  handleStageUpdate(
                    activeStage.stageNumber,
                    { workflowStatus: e.target.value as Stage20WorkflowStatus },
                    `Status -> ${e.target.value}`
                  )
                }
                className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 font-mono"
              >
                <option value="PENDENTE">PENDENTE</option>
                <option value="CONCLUIDA">CONCLUIDA</option>
                <option value="BLOQUEADA">BLOQUEADA</option>
                <option value="INVALIDADA_MONTANTE">INVALIDADA_MONTANTE</option>
              </select>
            </label>

            <label className="block font-medium text-[#1c1917]">
              Estado Operacional (Parte II §9)
              <select
                value={activeStage.operationalStatus}
                onChange={(e) =>
                  handleStageUpdate(
                    activeStage.stageNumber,
                    { operationalStatus: e.target.value as OperationalExecStatus },
                    `Operacional -> ${e.target.value}`
                  )
                }
                className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 font-mono"
              >
                <option value="PROCESSADO">PROCESSADO</option>
                <option value="NÃO_PROCESSADO">NÃO_PROCESSADO</option>
                <option value="PROCESSAMENTO_INCOMPLETO">PROCESSAMENTO_INCOMPLETO</option>
                <option value="ACESSO_INDISPONÍVEL">ACESSO_INDISPONÍVEL</option>
              </select>
            </label>

            <label className="block font-medium text-[#1c1917]">
              Estado Epistêmico (6 canônicos)
              <select
                value={activeStage.epistemicState}
                onChange={(e) =>
                  handleStageUpdate(
                    activeStage.stageNumber,
                    { epistemicState: e.target.value as EpistemicState },
                    `Epistêmico -> ${e.target.value}`
                  )
                }
                className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 font-mono"
              >
                <option value="OBSERVADO">OBSERVADO</option>
                <option value="CALCULADO">CALCULADO</option>
                <option value="ESTIMADO">ESTIMADO</option>
                <option value="NÃO_VERIFICADO">NÃO_VERIFICADO</option>
                <option value="CONFLITANTE">CONFLITANTE</option>
                <option value="INSUFICIENTE">INSUFICIENTE</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e2ddd3] pt-3">
            <button
              type="button"
              onClick={() =>
                handleStageUpdate(
                  activeStage.stageNumber,
                  { humanReviewed: !activeStage.humanReviewed },
                  activeStage.humanReviewed ? 'Remoção de marcação humana' : 'Revisão humana registrada'
                )
              }
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-xs whitespace-nowrap shrink-0 ${
                activeStage.humanReviewed
                  ? 'border-[#166534] bg-[#f0fdf4] text-[#166534]'
                  : 'border-[#d6d0c4] bg-[#faf7f1] text-[#1c1917] hover:border-[#1e3a5f]'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{activeStage.humanReviewed ? 'Revisada por humano (reclicar desmarca)' : 'Registrar revisão humana nesta etapa'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                handleStageUpdate(
                  activeStage.stageNumber,
                  {
                    workflowStatus: 'BLOQUEADA',
                    operationalStatus: 'PROCESSAMENTO_INCOMPLETO',
                    epistemicState: 'INSUFICIENTE',
                    humanReviewed: false,
                  },
                  'Bloqueio localizado & invalidação seletiva de dependentes'
                )
              }
              className="inline-flex items-center gap-1.5 border border-[#b91c1c]/50 bg-white px-3 py-1.5 font-mono text-xs text-[#991b1b] hover:bg-[#fef2f2] whitespace-nowrap shrink-0"
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bloquear &amp; Invalidar Dependentes</span>
            </button>
          </div>

          {/* Histórico de Versões Reversível */}
          <div className="border-t border-[#e2ddd3] pt-3 space-y-2">
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase text-[#1e3a5f]">
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Histórico Reversível de Snapshots ({workflow.snapshots.length} versões salvas)</span>
            </div>
            <ul className="max-h-40 overflow-y-auto divide-y divide-[#e2ddd3] border border-[#e2ddd3] bg-[#fbf9f5]">
              {[...workflow.snapshots].reverse().map((snap) => (
                <li key={snap.version} className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5">
                  <div className="font-mono text-[11px] text-[#292524]">
                    <strong>{snap.label}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRevertVersion(snap.version)}
                    className="border border-[#1e3a5f]/50 bg-white px-2 py-0.5 font-mono text-[10px] text-[#1e3a5f] hover:bg-[#1e3a5f] hover:text-white whitespace-nowrap shrink-0"
                  >
                    Reverter para v{snap.version}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Correspondência explícita entre fluxos do projeto */}
      <section className="border border-[#e2ddd3] bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2ddd3] pb-2">
          <h4 className="font-serif text-xl font-semibold text-[#1c1917]">
            Correspondência Explícita Entre Cadências do Projeto (10 Etapas → 20 Etapas Parte II / Cap. 7 → PRAMANA BFS)
          </h4>
          <div className="flex flex-wrap gap-3 font-mono text-xs">
            <button type="button" onClick={() => onNavigateHash('#cap-7')} className="text-[#1e3a5f] underline">
              Ver Cap. 7 (20 Etapas)
            </button>
            <button type="button" onClick={() => onNavigateHash('#pramana-workflow')} className="text-[#8c3b19] underline">
              Ver PRAMANA §11 (BFS)
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-[#e2ddd3]">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono uppercase text-[#1c1917]">
                <th className="px-3 py-2">Apêndice B / Preliminar (10 Etapas)</th>
                <th className="px-3 py-2">Cap. 7 / Parte II §9 (20 Etapas)</th>
                <th className="px-3 py-2">PRAMANA §11 (BFS)</th>
                <th className="px-3 py-2">Nota de Distinção</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3]">
              {WORKFLOW_CORRESPONDENCE_TABLE.map((row) => (
                <tr key={row.clinamenStage} className="hover:bg-[#fbf9f5]">
                  <td className="px-3 py-2 font-semibold text-[#1c1917]">{row.clinamenName}</td>
                  <td className="px-3 py-2 font-mono text-[#1e3a5f]">{row.cap7Stages20}</td>
                  <td className="px-3 py-2 font-mono text-[#8c3b19]">{row.pramanaStage10}</td>
                  <td className="px-3 py-2 text-[#44403c]">{row.distinctionNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
