import { useMemo, useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import { EpistemicMeta } from '../EpistemicMeta';
import {
  PICS_11_CAUSAL_PREREQUISITES,
  PICS_BOOKS_ARTICULATION_6,
  PICS_CAUSAL_DAG_EDGES,
  PICS_CAUSAL_DAG_NODES_14,
  PICS_MANDATORY_CONCLUSION_5,
  PICS_METAMATRIX_MM01_MM24,
} from '../../data/picsCaseStudyData';
import {
  PICS_ORCHESTRATION_MANIFEST_25,
  PICS_ORCHESTRATION_OPERATIONAL_NOTE,
} from '../../data/picsModulesAndManifestData';
import {
  evaluateMetamatrixCellOperation,
  evaluatePicsCausalEligibility,
  type DependencyGraphLedger,
  type MetamatrixCellType,
} from '../../math/picsCaseStudyMath';
import { DEFAULT_THERAPEUTIC_DIMENSIONS_8 } from '../../math/therapeuticMeasurementMath';

interface PicsCausalMetamatrixAndAuditProps {
  mode: 'causal-metamatriz' | 'proveniencia';
  dependencyLedger: DependencyGraphLedger;
  onRecomputeDependencies: () => void;
  onNavigateHash: (hash: string) => void;
  onExportPicsJson: () => void;
  onExportPicsMarkdown: () => void;
  onExportPicsCsv: () => void;
}

export function PicsCausalMetamatrixAndAudit({
  mode,
  dependencyLedger,
  onRecomputeDependencies,
  onNavigateHash,
  onExportPicsJson,
  onExportPicsMarkdown,
  onExportPicsCsv,
}: PicsCausalMetamatrixAndAuditProps) {
  const [causalQuestion, setCausalQuestion] = useState<'demand' | 'policy' | 'effectiveness'>('demand');
  const [selectedDagNodeId, setSelectedDagNodeId] = useState<string>('V13');

  // Metamatrix compatibility tester (§19)
  const [leftCellType, setLeftCellType] = useState<MetamatrixCellType>('contagem');
  const [rightCellType, setRightCellType] = useState<MetamatrixCellType>('hipotese');
  const [matrixOp, setMatrixOp] = useState<'SOMAR' | 'DIVIDIR' | 'CONJUGAR_LOGICO' | 'COMBINAR_MATRIZ'>('SOMAR');
  const [simulateGapMatrix, setSimulateGapMatrix] = useState(false);

  const causalGate = useMemo(
    () =>
      evaluatePicsCausalEligibility({
        annualTotalsCount: 3,
        hasUnitLevelPanel: false,
        hasExplicitPolicyInterventionDate: false,
        hasUnexposedOrStaggeredComparator: false,
        hasPreTreatmentTrends: false,
        hasDenominatorPopulation: false,
        hasCaptureAudit: false,
        hasOutcomeDistinctFromUtilization: false,
      }),
    []
  );

  const matrixOpCheck = useMemo(
    () => evaluateMetamatrixCellOperation(leftCellType, rightCellType, matrixOp, !simulateGapMatrix),
    [leftCellType, rightCellType, matrixOp, simulateGapMatrix]
  );

  const selectedDagNode = useMemo(
    () =>
      PICS_CAUSAL_DAG_NODES_14.find((n) => n.id === selectedDagNodeId) ??
      PICS_CAUSAL_DAG_NODES_14[0],
    [selectedDagNodeId]
  );

  const nodeMap = useMemo(
    () => new Map(PICS_CAUSAL_DAG_NODES_14.map((n) => [n.id, n])),
    []
  );

  if (mode === 'proveniencia') {
    return (
      <div className="space-y-8 min-w-0">
        {/* §22 — Invalidação Reativa de Dependências e Separação Auditoria Histórica vs Atual */}
        <section className="border border-[#e2ddd3] bg-white p-5 space-y-5 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-4">
            <div className="min-w-0">
              <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
                §22 · Proveniência, Invalidação de Derivados e Exportações Seguras
              </h3>
              <p className="mt-1 text-sm text-[#44403c]">
                Distingue a auditoria histórica das especificações documentais da auditoria desta execução determinística no navegador.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 max-w-full">
              <button
                type="button"
                onClick={onExportPicsJson}
                className="inline-flex items-center gap-1.5 border border-[#1e3a5f] bg-[#1e3a5f] px-3 py-1.5 font-mono text-xs text-white hover:bg-[#162d4b]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>PICS JSON</span>
              </button>
              <button
                type="button"
                onClick={onExportPicsMarkdown}
                className="inline-flex items-center gap-1.5 border border-[#d6d0c4] bg-white px-3 py-1.5 font-mono text-xs text-[#1c1917] hover:border-[#8c3b19]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>PICS MD</span>
              </button>
              <button
                type="button"
                onClick={onExportPicsCsv}
                className="inline-flex items-center gap-1.5 border border-[#d6d0c4] bg-white px-3 py-1.5 font-mono text-xs text-[#1c1917] hover:border-[#8c3b19]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Manifesto CSV</span>
              </button>
            </div>
          </div>

          <div className="border border-[#e2ddd3] bg-[#faf7f1] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono text-xs font-semibold uppercase text-[#1e3a5f]">
                Grafo de Invalidação Reativa · Revisão #{dependencyLedger.revision}
                {dependencyLedger.lastMutatedSource
                  ? ` · Última mutação: ${dependencyLedger.lastMutatedSource}`
                  : ' · Sem mutações pendentes'}
              </div>
              <button
                type="button"
                onClick={onRecomputeDependencies}
                className="inline-flex items-center gap-1.5 border border-[#8c3b19] bg-white px-3 py-1 font-mono text-xs text-[#8c3b19] hover:bg-[#8c3b19] hover:text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Recalcular derivados invalidados</span>
              </button>
            </div>

            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 text-xs">
              {dependencyLedger.nodes.map((node) => (
                <div
                  key={node.nodeId}
                  className={`border p-3 ${
                    node.status === 'ATUALIZADO'
                      ? 'border-[#166534]/30 bg-white'
                      : 'border-[#8c3b19] bg-[#fdf3ee]'
                  }`}
                >
                  <div className="font-medium text-[#1c1917]">{node.label}</div>
                  <div className="mt-1 font-mono text-[10px] text-[#57534e]">
                    Depende de: {node.dependsOn.join(', ')}
                  </div>
                  <div
                    className={`mt-1.5 font-mono text-[10px] font-semibold ${
                      node.status === 'ATUALIZADO' ? 'text-[#166534]' : 'text-[#8c3b19]'
                    }`}
                  >
                    {node.status} (rev. {node.lastComputedRevision})
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* §23 — Manifesto de Orquestração Modular (MOD01–MOD24 + ETAPA25) */}
        <section className="border border-[#e2ddd3] bg-white p-5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-4">
            <div className="min-w-0">
              <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
                §23 · Manifesto de Orquestração Modular (MOD01–MOD24 + ETAPA25)
              </h3>
              <p className="mt-1 text-xs text-[#44403c]">{PICS_ORCHESTRATION_OPERATIONAL_NOTE}</p>
            </div>
            <EpistemicMeta state="OBSERVADO" genealogy="25 entradas auditáveis (§23)" />
          </div>

          <div className="overflow-x-auto border border-[#e2ddd3]">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#f6f2ea] font-mono text-[10px] uppercase text-[#44403c]">
                <tr>
                  <th className="border-b border-[#e2ddd3] px-2.5 py-2">module_id</th>
                  <th className="border-b border-[#e2ddd3] px-2.5 py-2">source_range</th>
                  <th className="border-b border-[#e2ddd3] px-2.5 py-2">deps</th>
                  <th className="border-b border-[#e2ddd3] px-2.5 py-2 text-right">in/out</th>
                  <th className="border-b border-[#e2ddd3] px-2.5 py-2">coverage</th>
                  <th className="border-b border-[#e2ddd3] px-2.5 py-2">operational_status</th>
                  <th className="border-b border-[#e2ddd3] px-2.5 py-2">unresolved_issues</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2ddd3]">
                {PICS_ORCHESTRATION_MANIFEST_25.map((row) => (
                  <tr
                    key={row.module_id}
                    className={
                      row.operational_status === 'LACUNA_DOCUMENTAL_BLOQUEADA'
                        ? 'bg-[#fdf8f5]'
                        : 'bg-white'
                    }
                  >
                    <td className="px-2.5 py-2 font-mono font-semibold text-[#1c1917] whitespace-nowrap">
                      {row.module_id}
                    </td>
                    <td className="px-2.5 py-2 text-[#44403c]">{row.source_range}</td>
                    <td className="px-2.5 py-2 font-mono text-[10px] text-[#57534e]">
                      {row.dependencies.join(', ') || '—'}
                    </td>
                    <td className="px-2.5 py-2 text-right font-mono text-[10px] whitespace-nowrap tabular-nums">
                      {row.input_tokens}/{row.output_tokens}
                    </td>
                    <td className="px-2.5 py-2 font-mono text-[10px] text-[#1e3a5f]">{row.coverage}</td>
                    <td className="px-2.5 py-2 font-mono text-[10px] font-semibold">
                      <span
                        className={
                          row.operational_status === 'EXECUTADO_VERIFICADO'
                            ? 'text-[#166534]'
                            : 'text-[#8c3b19]'
                        }
                      >
                        {row.operational_status}
                      </span>
                    </td>
                    <td className="px-2.5 py-2 text-[11px] text-[#57534e]">
                      {row.unresolved_issues.length > 0 ? row.unresolved_issues.join(' ') : 'Nenhuma pendência local.'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* §25 — Conclusão Obrigatória do Estudo (5 Pontos) */}
        <section className="border-2 border-[#8c3b19]/50 bg-[#fbf9f5] p-5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-3">
            <div className="min-w-0">
              <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
                §25 · Conclusão Obrigatória do Estudo de Caso das PICS (5 Pontos)
              </h3>
              <p className="mt-1 text-xs text-[#57534e]">
                Síntese normativa fail-closed: sem validação empírica da metodologia, sem inferência causal e com revisão humana obrigatória.
              </p>
            </div>
            <EpistemicMeta
              state="NÃO_VERIFICADO"
              genealogy="HUMAN_REVIEW_REQUIRED"
              extra="PROCESSAMENTO_INCOMPLETO"
            />
          </div>

          <ol className="space-y-3">
            {PICS_MANDATORY_CONCLUSION_5.map((pt) => (
              <li key={pt.number} className="border border-[#e2ddd3] bg-white p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="font-serif text-base font-semibold text-[#1c1917]">
                    {pt.number}. {pt.title}
                  </h4>
                  <span className="font-mono text-[10px] text-[#8c3b19]">{pt.epistemicStatus}</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#292524]">{pt.statement}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-8 min-w-0">
      {/* §17 — Grafo Causal Candidato (14 Variáveis) e Gate Causal */}
      <section className="border border-[#e2ddd3] bg-white p-5 space-y-5 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
              §17 · Grafo Causal Candidato (14 Variáveis) e Bloqueio Causal Duro
            </h3>
            <p className="mt-1 text-sm text-[#44403c]">
              O papel de cada variável (confundidor, mediador, colisor, modificador, seleção ou erro de medição) depende da pergunta científica selecionada.
            </p>
          </div>
          <EpistemicMeta
            state="INSUFICIENTE"
            genealogy="Gate causal sobre 3 totais anuais (§17)"
            extra="BLOQUEADO"
          />
        </div>

        {/* Alerta de bloqueio causal */}
        <div className="border border-[#8c3b19] bg-[#fdf3ee] p-4 space-y-2 text-xs">
          <div className="font-mono text-xs font-semibold uppercase text-[#8c3b19]">
            GATE CAUSAL: {causalGate.status} — INFERÊNCIA CAUSAL BLOQUEADA A PARTIR DE 3 TOTAIS ANUAIS
          </div>
          <p className="text-[#292524]">{causalGate.reason}</p>
          <div className="grid gap-3 md:grid-cols-2 pt-2">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase text-[#8c3b19]">
                11 Pré-requisitos Causais Obrigatórios (§17)
              </div>
              <ul className="mt-1 space-y-1 text-[11px] text-[#292524]">
                {PICS_11_CAUSAL_PREREQUISITES.map((req) => (
                  <li key={req}>{req}</li>
                ))}
              </ul>
            </div>
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase text-[#1e3a5f]">
                Desenhos Quase-Experimentais Condicionais (somente com microdados)
              </div>
              <ul className="mt-1 space-y-1.5 text-[11px] text-[#292524]">
                {causalGate.value?.recommendedConditionalDesigns.map((des) => (
                  <li key={des} className="border border-[#d6d0c4] bg-white p-2">
                    {des}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Seletor de pergunta + SVG do DAG 14 variáveis */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold uppercase text-[#1e3a5f]">
            Classificação estrutural dependente da pergunta:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {[
              { key: 'demand', label: 'P1: Cresceu a demanda social?' },
              { key: 'policy', label: 'P2: Política ampliou utilização real?' },
              { key: 'effectiveness', label: 'P3: PICS melhoraram desfecho clínico?' },
            ].map((q) => (
              <button
                key={q.key}
                type="button"
                onClick={() => setCausalQuestion(q.key as typeof causalQuestion)}
                className={`border px-2.5 py-1 font-mono text-[11px] ${
                  causalQuestion === q.key
                    ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white'
                    : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#1c1917]'
                }`}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto border border-[#e2ddd3] bg-[#fbf9f5] p-3">
          <svg
            viewBox="0 0 960 400"
            className="w-full min-w-[720px] h-auto"
            role="img"
            aria-label="Grafo causal candidato de 14 variáveis para o estudo de caso das PICS"
          >
            <defs>
              <marker id="picsArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#78716c" />
              </marker>
            </defs>
            {PICS_CAUSAL_DAG_EDGES.map((edge) => {
              const from = nodeMap.get(edge.from);
              const to = nodeMap.get(edge.to);
              if (!from || !to) return null;
              return (
                <line
                  key={`${edge.from}-${edge.to}`}
                  x1={from.x + 70}
                  y1={from.y + 18}
                  x2={to.x}
                  y2={to.y + 18}
                  stroke="#a8a29e"
                  strokeWidth="1.2"
                  markerEnd="url(#picsArrow)"
                />
              );
            })}
            {PICS_CAUSAL_DAG_NODES_14.map((node) => {
              const isSelected = node.id === selectedDagNode.id;
              const fill =
                node.id === 'V13'
                  ? '#fdf3ee'
                  : node.id === 'V14'
                    ? '#f0f4f8'
                    : isSelected
                      ? '#1e3a5f'
                      : '#ffffff';
              const stroke = isSelected ? '#8c3b19' : node.id === 'V13' ? '#8c3b19' : '#d6d0c4';
              const textColor = isSelected && node.id !== 'V13' && node.id !== 'V14' ? '#ffffff' : '#1c1917';
              return (
                <g
                  key={node.id}
                  onClick={() => setSelectedDagNodeId(node.id)}
                  className="cursor-pointer"
                >
                  <rect
                    x={node.x}
                    y={node.y}
                    width="145"
                    height="36"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isSelected ? 2.2 : 1.2}
                  />
                  <text x={node.x + 6} y={node.y + 13} fontSize="9" fontFamily="monospace" fill={textColor} fontWeight="600">
                    {node.id} · {node.category}
                  </text>
                  <text x={node.x + 6} y={node.y + 27} fontSize="9.5" fill={textColor}>
                    {node.label.length > 24 ? `${node.label.slice(0, 23)}…` : node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="border border-[#e2ddd3] bg-[#faf7f1] p-3.5 text-xs space-y-1">
          <div className="font-mono text-[11px] font-semibold text-[#1e3a5f]">
            Variável selecionada: {selectedDagNode.id} — {selectedDagNode.label}
          </div>
          <p className="text-[#292524]">
            <strong>Papel na pergunta selecionada:</strong>{' '}
            {causalQuestion === 'demand'
              ? selectedDagNode.roleForQuestionDemand
              : causalQuestion === 'policy'
                ? selectedDagNode.roleForQuestionPolicy
                : selectedDagNode.roleForQuestionEffectiveness}
          </p>
        </div>
      </section>

      {/* §18 — Articulação com a Curva de Confusão (8 Dimensões) */}
      <section className="border border-[#e2ddd3] bg-white p-5 space-y-4 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
              §18 · Articulação com a Curva de Confusão (8 Dimensões · NULL ≠ 0)
            </h3>
            <p className="mt-1 text-sm text-[#44403c]">
              Sem observações de referência e classificadas válidas, a curva empírica de classificação e qualquer índice agregado não validado permanecem bloqueados.
            </p>
          </div>
          <EpistemicMeta
            state="INSUFICIENTE"
            genealogy="Curva empírica sem referência (§18)"
            extra="BLOQUEADO"
          />
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          {DEFAULT_THERAPEUTIC_DIMENSIONS_8.map((dim) => (
            <div key={dim.id} className="border border-[#e2ddd3] bg-[#fbf9f5] p-3 space-y-1">
              <div className="font-mono text-[10px] font-semibold text-[#8c3b19]">{dim.id}</div>
              <div className="font-medium text-[#1c1917]">{dim.label}</div>
              <div className="font-mono text-[11px] text-[#57534e]">
                Medição empírica SUS: <strong className="text-[#8c3b19]">NULL (ausente ≠ 0)</strong>
              </div>
            </div>
          ))}
        </div>

        <div className="border border-[#8c3b19]/40 bg-[#fdf3ee] p-3 text-xs text-[#7c2d12]">
          <strong>Bloqueios ativos (§18):</strong> (1) Curva empírica de classificação bloqueada por ausência de conjunto de referência auditado; (2) Índice agregado não ponderado/não validado de confusão bloqueado; (3) Valores ausentes preservados como <code className="font-mono">NULL</code> sem conversão para <code className="font-mono">0</code>.
        </div>
      </section>

      {/* §19 — Metamatriz Lucrécio (MM01–MM24) Tipada e Bloqueio de Incompatibilidades */}
      <section className="border border-[#e2ddd3] bg-white p-5 space-y-5 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
              §19 · Metamatriz Lucrécio (MM01–MM24) — Células Tipadas e Auditoria de Lacunas
            </h3>
            <p className="mt-1 text-sm text-[#44403c]">
              Tipagem estrita (<code className="font-mono">contagem | razão | definição | evidência | hipótese | predicado | gate</code>)
              e declaração explícita das lacunas documentais (G01, M01–M15, G03 e 30 controles LU ausentes no corpus local).
            </p>
          </div>
          <EpistemicMeta state="OBSERVADO" genealogy="24 submatrizes tipadas · zero invenção" />
        </div>

        {/* Testador interativo de compatibilidade de tipos de células */}
        <div className="border border-[#e2ddd3] bg-[#faf7f1] p-4 space-y-3 text-xs">
          <div className="font-mono text-[11px] font-semibold uppercase text-[#1e3a5f]">
            Testador de Operações entre Tipos de Células da Metamatriz (§19)
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <label className="block space-y-1">
              <span className="font-mono text-[10px] text-[#57534e]">Célula A</span>
              <select
                value={leftCellType}
                onChange={(e) => setLeftCellType(e.target.value as MetamatrixCellType)}
                className="w-full border border-[#d6d0c4] bg-white px-2 py-1.5 font-mono text-xs"
              >
                {(['contagem', 'razao', 'definicao', 'evidencia', 'hipotese', 'predicado', 'gate'] as MetamatrixCellType[]).map(
                  (t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  )
                )}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-mono text-[10px] text-[#57534e]">Operação</span>
              <select
                value={matrixOp}
                onChange={(e) => setMatrixOp(e.target.value as typeof matrixOp)}
                className="w-full border border-[#d6d0c4] bg-white px-2 py-1.5 font-mono text-xs"
              >
                <option value="SOMAR">SOMAR</option>
                <option value="DIVIDIR">DIVIDIR</option>
                <option value="CONJUGAR_LOGICO">CONJUGAR_LOGICO</option>
                <option value="COMBINAR_MATRIZ">COMBINAR_MATRIZ</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-mono text-[10px] text-[#57534e]">Célula B</span>
              <select
                value={rightCellType}
                onChange={(e) => setRightCellType(e.target.value as MetamatrixCellType)}
                className="w-full border border-[#d6d0c4] bg-white px-2 py-1.5 font-mono text-xs"
              >
                {(['contagem', 'razao', 'definicao', 'evidencia', 'hipotese', 'predicado', 'gate'] as MetamatrixCellType[]).map(
                  (t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  )
                )}
              </select>
            </label>
            <label className="flex items-center gap-2 pt-4 cursor-pointer">
              <input
                type="checkbox"
                checked={simulateGapMatrix}
                onChange={(e) => setSimulateGapMatrix(e.target.checked)}
                className="accent-[#8c3b19]"
              />
              <span className="font-mono text-[11px] text-[#8c3b19]">Simular célula G01/M01–M15 ausente</span>
            </label>
          </div>
          <div
            className={`border p-3 ${
              matrixOpCheck.status === 'VALIDO'
                ? 'border-[#166534]/40 bg-[#f0fdf4] text-[#14532d]'
                : 'border-[#8c3b19]/50 bg-[#fdf3ee] text-[#7c2d12]'
            }`}
          >
            <strong>{matrixOpCheck.status}:</strong> {matrixOpCheck.value?.reason ?? matrixOpCheck.reason}
          </div>
        </div>

        <div className="overflow-x-auto border border-[#e2ddd3]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#f6f2ea] font-mono text-[10px] uppercase">
              <tr>
                <th className="border-b border-[#e2ddd3] px-2.5 py-2">ID</th>
                <th className="border-b border-[#e2ddd3] px-2.5 py-2">Submatriz</th>
                <th className="border-b border-[#e2ddd3] px-2.5 py-2">Tipos de célula</th>
                <th className="border-b border-[#e2ddd3] px-2.5 py-2">Status documental</th>
                <th className="border-b border-[#e2ddd3] px-2.5 py-2">Escopo & Regra de bloqueio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3]">
              {PICS_METAMATRIX_MM01_MM24.map((mm) => (
                <tr
                  key={mm.id}
                  className={
                    mm.documentaryStatus === 'LACUNA_DOCUMENTAL_NAO_VERIFICADO'
                      ? 'bg-[#fdf8f5]'
                      : 'bg-white'
                  }
                >
                  <td className="px-2.5 py-2 font-mono font-semibold whitespace-nowrap">{mm.id}</td>
                  <td className="px-2.5 py-2 font-medium text-[#1c1917]">
                    {mm.name}{' '}
                    <span className="font-mono text-[10px] text-[#78716c]">({mm.linkedModule})</span>
                  </td>
                  <td className="px-2.5 py-2 font-mono text-[10px] text-[#1e3a5f]">
                    {mm.cellTypes.join(' · ')}
                  </td>
                  <td className="px-2.5 py-2 font-mono text-[10px] font-semibold">
                    <span
                      className={
                        mm.documentaryStatus === 'VERIFICADO_LOCAL'
                          ? 'text-[#166534]'
                          : 'text-[#8c3b19]'
                      }
                    >
                      {mm.documentaryStatus}
                    </span>
                  </td>
                  <td className="px-2.5 py-2 text-[#44403c]">
                    <div>{mm.contentSummary}</div>
                    <div className="mt-0.5 text-[11px] text-[#8c3b19]">{mm.blockingRule}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* §20 — Articulação com os 6 Livros de De rerum natura e 101 Tópicos */}
      <section className="border border-[#e2ddd3] bg-white p-5 space-y-4 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
              §20 · Articulação com os 6 Livros de De rerum natura e METAMATRIX_101
            </h3>
            <p className="mt-1 text-sm text-[#44403c]">
              Separação rigorosa anti-anacrônica entre texto antigo <code className="font-mono">[O]</code>, reconstrução histórica{' '}
              <code className="font-mono">[H]</code> e formalização contemporânea <code className="font-mono">[A/T]</code>.
            </p>
          </div>
          <EpistemicMeta state="OBSERVADO" genealogy="6 Livros · estratos [O]/[H]/[A/T] (§20)" />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {PICS_BOOKS_ARTICULATION_6.map((bk) => (
            <article key={bk.bookId} className="border border-[#e2ddd3] bg-[#fbf9f5] p-4 space-y-2 text-xs">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-serif text-base font-semibold text-[#1c1917]">{bk.bookTitle}</h4>
                <button
                  type="button"
                  onClick={() => onNavigateHash(`#livro-${bk.bookId}`)}
                  className="font-mono text-[10px] text-[#1e3a5f] hover:underline"
                >
                  Abrir Livro {bk.bookId} ({bk.topicRefs.join(', ')})
                </button>
              </div>
              <p className="text-[#292524]">
                <strong className="font-mono text-[#8c3b19]">[O]</strong> {bk.stratumO}
              </p>
              <p className="text-[#44403c]">
                <strong className="font-mono text-[#57534e]">[H]</strong> {bk.stratumH}
              </p>
              <p className="text-[#1e3a5f]">
                <strong className="font-mono">[A/T]</strong> {bk.stratumAT}
              </p>
              <p className="border-t border-[#e2ddd3] pt-2 text-[#1c1917]">
                <strong>Aplicação concreta às PICS:</strong> {bk.concretePicsIssue}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
