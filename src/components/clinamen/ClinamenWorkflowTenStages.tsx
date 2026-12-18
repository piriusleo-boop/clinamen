import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, History, RotateCcw, Save } from 'lucide-react';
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
import { formatEpistemicLabel } from '../../utils/scientificPresentation';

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
    'Sequência reversível de 20 etapas inicializada (versão 1).'
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(CLINAMEN_WORKFLOW20_STORAGE_KEY, JSON.stringify(workflow));
    } catch {
      // Ignora restrições de armazenamento do navegador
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
          `Etapa ${stageNumber} atualizada (versão ${next.workflowVersion}). Apenas etapas dependentes posteriores foram marcadas para revisão: ${lastHist.invalidatedStages.join(', ')}.`
        );
      } else {
        setSaveNotice(`Etapa ${stageNumber} registrada na versão ${next.workflowVersion}.`);
      }
      return next;
    });
  };

  const handleSimulateLocalizedBlock = () => {
    setWorkflow((prev) => {
      const next = applyLocalizedConflictBlock(
        prev,
        5,
        'Conflito de unidades na Etapa 5 (procedimentos misturados com indivíduos). Interrupção localizada: as Etapas 1 a 4 permanecem válidas.'
      );
      const lastHist = next.history[next.history.length - 1];
      setSelectedStageNum(5);
      setSaveNotice(
        `Interrupção localizada aplicada na Etapa 5 (versão ${next.workflowVersion}). Etapas dependentes bloqueadas: ${lastHist.invalidatedStages.join(', ') || 'nenhuma concluída posteriormente'}; Etapas 1 a 4 preservadas.`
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
      setSaveNotice(
        `Estado restaurado a partir da versão ${version} (novo registro: versão ${res.value.workflowVersion}).`
      );
      return res.value;
    });
  };

  const handleReset = () => {
    const fresh = createInitialClinamen20Workflow();
    setWorkflow(fresh);
    setSelectedStageNum(1);
    setSaveNotice('Sequência de 20 etapas restaurada ao estado inicial (versão 1).');
  };

  const completedCount = workflow.stages.filter((s) => s.workflowStatus === 'CONCLUIDA').length;
  const blockedOrInvalidCount = workflow.stages.filter(
    (s) => s.workflowStatus === 'INVALIDADA_MONTANTE' || s.workflowStatus === 'BLOQUEADA'
  ).length;

  return (
    <div className="space-y-6">
      {/* Cabeçalho e controles */}
      <div className="space-y-3 border border-[#D8D0C0] bg-[#FFFEFA] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8D0C0] pb-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8A4935]">
              Protocolo reversível em 20 etapas com interrupção localizada
            </span>
            <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#192E40]">
              Execução versionada, revisão seletiva por dependência e reversão de versões
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSimulateLocalizedBlock}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-[#8A4935]/50 bg-[#FBF3F2] px-3 py-1.5 text-xs font-medium text-[#8A4935] hover:border-[#8A4935]"
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Simular conflito de unidades na Etapa 5</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-[#D8D0C0] bg-[#F6F3EB] px-3 py-1.5 text-xs font-medium text-[#252A2D] hover:border-[#8A4935]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Restaurar estado inicial</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border border-[#D8D0C0] bg-[#F6F3EB] px-3.5 py-2 text-xs tabular-nums">
          <div className="flex items-center gap-2 text-[#252A2D]">
            <Save className="h-3.5 w-3.5 shrink-0 text-[#192E40]" aria-hidden="true" />
            <span>{saveNotice}</span>
          </div>
          <span className="font-medium text-[#52616A]">
            Concluídas: {completedCount}/20 · Bloqueadas ou a revisar: {blockedOrInvalidCount} · Versão atual:{' '}
            {workflow.workflowVersion}
          </span>
        </div>
      </div>

      {/* Lista das 20 etapas + Painel detalhado */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-2 border border-[#D8D0C0] bg-[#FFFEFA] p-4 lg:col-span-5">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#52616A]">
            Etapas 1 a 20 (selecione para editar, revisar ou inspecionar)
          </h4>
          <ul className="max-h-[680px] divide-y divide-[#D8D0C0] overflow-y-auto border border-[#D8D0C0]">
            {workflow.stages.map((st) => {
              const selected = st.stageNumber === selectedStageNum;
              const statusColor =
                st.workflowStatus === 'CONCLUIDA'
                  ? 'text-[#365B49]'
                  : st.workflowStatus === 'INVALIDADA_MONTANTE' || st.workflowStatus === 'BLOQUEADA'
                    ? 'text-[#913E35]'
                    : 'text-[#80521E]';
              return (
                <li key={st.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedStageNum(st.stageNumber)}
                    className={`w-full px-3 py-2 text-left text-xs transition-colors ${
                      selected ? 'bg-[#E9E3D5]' : 'bg-[#FFFEFA] hover:bg-[#F6F3EB]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#252A2D]">{st.title}</span>
                      <span className={`whitespace-nowrap text-[11px] font-semibold ${statusColor}`}>
                        {formatEpistemicLabel(st.workflowStatus)}
                      </span>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#52616A]">
                      <span>{formatEpistemicLabel(st.epistemicState)}</span>
                      <span>·</span>
                      <span>{formatEpistemicLabel(st.operationalStatus)}</span>
                      {st.humanReviewed ? (
                        <>
                          <span>·</span>
                          <span className="font-medium text-[#365B49]">Revisada por pessoa qualificada</span>
                        </>
                      ) : null}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="min-w-0 space-y-4 border border-[#D8D0C0] bg-[#FFFEFA] p-5 text-xs lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D8D0C0] pb-3">
            <h4 className="font-serif text-xl font-semibold text-[#192E40]">{activeStage.title}</h4>
            <span className="text-xs font-semibold text-[#8A4935]">
              {formatEpistemicLabel(activeStage.workflowStatus)} · {formatEpistemicLabel(activeStage.epistemicState)}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <div className="text-[11px] font-semibold uppercase text-[#52616A]">Operação e objetivo</div>
              <p className="mt-1 text-[#252A2D]">{activeStage.operationAndNexus}</p>
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase text-[#192E40]">Fundamento lógico</div>
              <p className="mt-1 text-[#252A2D]">{activeStage.logicalNexus}</p>
            </div>
            <div className="border border-[#D8D0C0] bg-[#FBF3F2]/50 p-2.5">
              <div className="text-[11px] font-semibold uppercase text-[#913E35]">Condição de interrupção</div>
              <p className="mt-0.5 text-[#252A2D]">{activeStage.blockCondition}</p>
            </div>
            <div className="border border-[#D8D0C0] bg-[#EFF5F2]/50 p-2.5">
              <div className="text-[11px] font-semibold uppercase text-[#365B49]">Condição de retomada</div>
              <p className="mt-0.5 text-[#252A2D]">{activeStage.resumeCondition}</p>
            </div>
          </div>

          <div className="text-xs text-[#52616A]">
            <strong>Dependências anteriores:</strong>{' '}
            {activeStage.dependsOn.length === 0
              ? 'Nenhuma (etapa inicial)'
              : activeStage.dependsOn.map((d) => `Etapa ${d}`).join(', ')}
            {activeStage.invalidationReason ? (
              <span className="mt-1 block font-semibold text-[#913E35]">{activeStage.invalidationReason}</span>
            ) : null}
          </div>

          <label className="block font-medium text-[#252A2D]">
            Registro das evidências desta etapa (alterações criam nova versão reversível e invalidam apenas etapas dependentes)
            <textarea
              rows={2}
              value={activeStage.evidence}
              onChange={(e) =>
                handleStageUpdate(
                  activeStage.stageNumber,
                  { evidence: e.target.value },
                  'Atualização do registro de evidências'
                )
              }
              className="mt-1 w-full border border-[#D8D0C0] bg-[#F6F3EB] px-2.5 py-1.5 text-xs"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block font-medium text-[#252A2D]">
              Situação da etapa
              <select
                value={activeStage.workflowStatus}
                onChange={(e) =>
                  handleStageUpdate(
                    activeStage.stageNumber,
                    { workflowStatus: e.target.value as Stage20WorkflowStatus },
                    `Situação alterada para ${formatEpistemicLabel(e.target.value)}`
                  )
                }
                className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1.5 text-xs"
              >
                <option value="PENDENTE">Etapa pendente</option>
                <option value="CONCLUIDA">Etapa concluída</option>
                <option value="BLOQUEADA">Etapa bloqueada por pendência metodológica</option>
                <option value="INVALIDADA_MONTANTE">Etapa a revisar após alteração anterior</option>
              </select>
            </label>

            <label className="block font-medium text-[#252A2D]">
              Estado operacional
              <select
                value={activeStage.operationalStatus}
                onChange={(e) =>
                  handleStageUpdate(
                    activeStage.stageNumber,
                    { operationalStatus: e.target.value as OperationalExecStatus },
                    `Estado operacional: ${formatEpistemicLabel(e.target.value)}`
                  )
                }
                className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1.5 text-xs"
              >
                <option value="PROCESSADO">Análise realizada</option>
                <option value="NÃO_PROCESSADO">Análise ainda não realizada</option>
                <option value="PROCESSAMENTO_INCOMPLETO">Análise incompleta</option>
                <option value="ACESSO_INDISPONÍVEL">Informação indisponível para consulta</option>
              </select>
            </label>

            <label className="block font-medium text-[#252A2D]">
              Classificação epistêmica
              <select
                value={activeStage.epistemicState}
                onChange={(e) =>
                  handleStageUpdate(
                    activeStage.stageNumber,
                    { epistemicState: e.target.value as EpistemicState },
                    `Classificação epistêmica: ${formatEpistemicLabel(e.target.value)}`
                  )
                }
                className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1.5 text-xs"
              >
                <option value="OBSERVADO">Informação observada</option>
                <option value="CALCULADO">Resultado calculado</option>
                <option value="ESTIMADO">Resultado estimado</option>
                <option value="NÃO_VERIFICADO">Informação não verificada</option>
                <option value="CONFLITANTE">Evidências divergentes</option>
                <option value="INSUFICIENTE">Evidências insuficientes</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D8D0C0] pt-3">
            <button
              type="button"
              onClick={() =>
                handleStageUpdate(
                  activeStage.stageNumber,
                  { humanReviewed: !activeStage.humanReviewed },
                  activeStage.humanReviewed ? 'Remoção de marcação de revisão humana' : 'Revisão humana registrada'
                )
              }
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border px-3 py-1.5 text-xs font-medium ${
                activeStage.humanReviewed
                  ? 'border-[#365B49] bg-[#EFF5F2] text-[#365B49]'
                  : 'border-[#D8D0C0] bg-[#F6F3EB] text-[#252A2D] hover:border-[#192E40]'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {activeStage.humanReviewed
                  ? 'Revisão humana registrada (clique para desfazer)'
                  : 'Registrar revisão humana nesta etapa'}
              </span>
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
                  'Interrupção localizada e marcação das etapas dependentes para revisão'
                )
              }
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-[#913E35]/50 bg-[#FFFEFA] px-3 py-1.5 text-xs font-medium text-[#913E35] hover:bg-[#FBF3F2]"
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Interromper etapa e revisar dependentes</span>
            </button>
          </div>

          {/* Histórico de Versões Reversível */}
          <div className="space-y-2 border-t border-[#D8D0C0] pt-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase text-[#192E40]">
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Histórico reversível de versões ({workflow.snapshots.length} versões registradas)</span>
            </div>
            <ul className="max-h-40 divide-y divide-[#D8D0C0] overflow-y-auto border border-[#D8D0C0] bg-[#F6F3EB]">
              {[...workflow.snapshots].reverse().map((snap) => (
                <li key={snap.version} className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5">
                  <div className="text-xs text-[#252A2D]">
                    <strong>{snap.label}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRevertVersion(snap.version)}
                    className="shrink-0 whitespace-nowrap border border-[#192E40]/50 bg-[#FFFEFA] px-2.5 py-0.5 text-[11px] font-medium text-[#192E40] hover:bg-[#192E40] hover:text-[#FFFEFA]"
                  >
                    Restaurar versão {snap.version}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Correspondência explícita entre sequências do estudo */}
      <section className="space-y-3 border border-[#D8D0C0] bg-[#FFFEFA] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8D0C0] pb-2">
          <h4 className="font-serif text-xl font-semibold text-[#192E40]">
            Correspondência entre as etapas da análise em todo o ambiente
          </h4>
          <div className="flex flex-wrap gap-3 text-xs font-medium">
            <button type="button" onClick={() => onNavigateHash('#cap-7')} className="text-[#192E40] underline">
              Ver capítulo das 20 etapas
            </button>
            <button type="button" onClick={() => onNavigateHash('#pramana-workflow')} className="text-[#8A4935] underline">
              Ver percurso das relações de dependência
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-[#D8D0C0]">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#D8D0C0] bg-[#E9E3D5] text-[11px] font-semibold uppercase text-[#252A2D]">
                <th className="px-3 py-2">Método preliminar (10 etapas)</th>
                <th className="px-3 py-2">Protocolo detalhado (20 etapas)</th>
                <th className="px-3 py-2">Percurso de dependências</th>
                <th className="px-3 py-2">Nota metodológica</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D0C0]">
              {WORKFLOW_CORRESPONDENCE_TABLE.map((row) => (
                <tr key={row.clinamenStage} className="hover:bg-[#F6F3EB]">
                  <td className="px-3 py-2 font-semibold text-[#252A2D]">{row.clinamenName}</td>
                  <td className="px-3 py-2 font-medium text-[#192E40]">{row.cap7Stages20}</td>
                  <td className="px-3 py-2 font-medium text-[#8A4935]">{row.pramanaStage10}</td>
                  <td className="px-3 py-2 text-[#252A2D]">{row.distinctionNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
