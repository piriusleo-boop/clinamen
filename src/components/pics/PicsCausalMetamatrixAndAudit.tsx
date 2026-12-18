import { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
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
import {
  formatEpistemicLabel,
  formatScientificErrorMessage,
} from '../../utils/scientificPresentation';

interface PicsCausalMetamatrixAndAuditProps {
  mode: 'causal-metamatriz' | 'proveniencia';
  dependencyLedger: DependencyGraphLedger;
  onRecomputeDependencies: () => void;
  onNavigateHash: (hash: string) => void;
}

const CELL_TYPE_LABELS: Record<MetamatrixCellType, string> = {
  contagem: 'Contagem administrativa',
  razao: 'Razão ou proporção',
  definicao: 'Definição conceitual',
  evidencia: 'Evidência documental',
  hipotese: 'Hipótese explicativa',
  predicado: 'Predicado lógico',
  gate: 'Condição de validação',
};

const MATRIX_OP_LABELS: Record<'SOMAR' | 'DIVIDIR' | 'CONJUGAR_LOGICO' | 'COMBINAR_MATRIZ', string> = {
  SOMAR: 'Somar valores',
  DIVIDIR: 'Calcular razão',
  CONJUGAR_LOGICO: 'Conjunção lógica',
  COMBINAR_MATRIZ: 'Combinar blocos',
};

export function PicsCausalMetamatrixAndAudit({
  mode,
  dependencyLedger,
  onRecomputeDependencies,
  onNavigateHash,
}: PicsCausalMetamatrixAndAuditProps) {
  const [causalQuestion, setCausalQuestion] = useState<'demand' | 'policy' | 'effectiveness'>('demand');
  const [selectedDagNodeId, setSelectedDagNodeId] = useState<string>('V13');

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
        {/* Proveniência e atualização de resultados dependentes */}
        <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-5 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8D0C0] pb-4">
            <div className="min-w-0">
              <h3 className="font-serif text-2xl font-semibold text-[#192E40]">
                Proveniência e atualização de resultados dependentes
              </h3>
              <p className="mt-1 text-sm text-[#252A2D]">
                Distingue a documentação histórica de referência dos cálculos atualizados nesta sessão, garantindo que
                qualquer alteração em uma etapa sinalize a necessidade de recalcular os blocos dependentes.
              </p>
            </div>
            <EpistemicMeta state="OBSERVADO" genealogy="Controle de dependências entre etapas do estudo" />
          </div>

          <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold text-[#192E40]">
                Estado das dependências · Revisão #{dependencyLedger.revision}
                {dependencyLedger.lastMutatedSource
                  ? ' · Há resultados dependentes aguardando recálculo'
                  : ' · Todos os blocos calculados estão sincronizados'}
              </div>
              <button
                type="button"
                onClick={onRecomputeDependencies}
                className="inline-flex items-center gap-1.5 border border-[#8A4935] bg-[#FFFEFA] px-3 py-1 text-xs font-medium text-[#8A4935] hover:bg-[#8A4935] hover:text-[#FFFEFA]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Recalcular resultados dependentes</span>
              </button>
            </div>

            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 text-xs">
              {dependencyLedger.nodes.map((node) => (
                <div
                  key={node.nodeId}
                  className={`border p-3 ${
                    node.status === 'ATUALIZADO'
                      ? 'border-[#365B49]/30 bg-[#FFFEFA]'
                      : 'border-[#8A4935] bg-[#FBF3F2]'
                  }`}
                >
                  <div className="font-medium text-[#252A2D]">{node.label}</div>
                  <div className="mt-1 text-[11px] text-[#52616A]">
                    Depende de: {node.dependsOn.join(', ')}
                  </div>
                  <div
                    className={`mt-1.5 text-[11px] font-semibold ${
                      node.status === 'ATUALIZADO' ? 'text-[#365B49]' : 'text-[#8A4935]'
                    }`}
                  >
                    {formatEpistemicLabel(node.status)} (revisão {node.lastComputedRevision})
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Síntese da cobertura modular (24 módulos + síntese final) */}
        <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8D0C0] pb-4">
            <div className="min-w-0">
              <h3 className="font-serif text-2xl font-semibold text-[#192E40]">
                Síntese da cobertura dos 25 módulos analíticos
              </h3>
              <p className="mt-1 text-xs text-[#252A2D]">{PICS_ORCHESTRATION_OPERATIONAL_NOTE}</p>
            </div>
            <EpistemicMeta state="OBSERVADO" genealogy="25 módulos documentados e verificados" />
          </div>

          <div className="overflow-x-auto border border-[#D8D0C0]">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#F6F3EB] text-[11px] font-semibold uppercase tracking-wide text-[#252A2D]">
                <tr>
                  <th className="border-b border-[#D8D0C0] px-2.5 py-2">Módulo</th>
                  <th className="border-b border-[#D8D0C0] px-2.5 py-2">Escopo documental</th>
                  <th className="border-b border-[#D8D0C0] px-2.5 py-2">Dependências</th>
                  <th className="border-b border-[#D8D0C0] px-2.5 py-2">Cobertura</th>
                  <th className="border-b border-[#D8D0C0] px-2.5 py-2">Situação</th>
                  <th className="border-b border-[#D8D0C0] px-2.5 py-2">Pendências declaradas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8D0C0]">
                {PICS_ORCHESTRATION_MANIFEST_25.map((row) => (
                  <tr
                    key={row.module_id}
                    className={
                      row.operational_status === 'LACUNA_DOCUMENTAL_BLOQUEADA'
                        ? 'bg-[#FBF3F2]'
                        : 'bg-[#FFFEFA]'
                    }
                  >
                    <td className="px-2.5 py-2 font-medium text-[#252A2D] whitespace-nowrap">
                      {row.module_id}
                    </td>
                    <td className="px-2.5 py-2 text-[#252A2D]">{row.source_range}</td>
                    <td className="px-2.5 py-2 text-[11px] text-[#52616A]">
                      {row.dependencies.join(', ') || '—'}
                    </td>
                    <td className="px-2.5 py-2 text-[11px] text-[#192E40]">
                      {formatEpistemicLabel(row.coverage)}
                    </td>
                    <td className="px-2.5 py-2 text-[11px] font-semibold">
                      <span
                        className={
                          row.operational_status === 'EXECUTADO_VERIFICADO'
                            ? 'text-[#365B49]'
                            : 'text-[#8A4935]'
                        }
                      >
                        {formatEpistemicLabel(row.operational_status)}
                      </span>
                    </td>
                    <td className="px-2.5 py-2 text-[11px] text-[#52616A]">
                      {row.unresolved_issues.length > 0
                        ? row.unresolved_issues.join(' ')
                        : 'Sem pendência documental neste módulo.'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Conclusões obrigatórias do estudo de caso das PICS */}
        <section className="border-2 border-[#8A4935]/50 bg-[#F6F3EB] p-5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8D0C0] pb-3">
            <div className="min-w-0">
              <h3 className="font-serif text-2xl font-semibold text-[#192E40]">
                Conclusões do estudo de caso das PICS (5 pontos essenciais)
              </h3>
              <p className="mt-1 text-xs text-[#52616A]">
                Síntese sob o princípio de não concluir sem evidências suficientes: sem validação empírica da
                metodologia, sem inferência causal autorizada e com revisão humana qualificada obrigatória.
              </p>
            </div>
            <EpistemicMeta
              state="NÃO_VERIFICADO"
              genealogy="Síntese final do estudo de caso"
              extra="Análise incompleta; requer revisão humana qualificada"
            />
          </div>

          <ol className="space-y-3">
            {PICS_MANDATORY_CONCLUSION_5.map((pt) => (
              <li key={pt.number} className="border border-[#D8D0C0] bg-[#FFFEFA] p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="font-serif text-base font-semibold text-[#192E40]">
                    {pt.number}. {pt.title}
                  </h4>
                  <span className="text-[11px] font-medium text-[#8A4935]">
                    {formatEpistemicLabel(pt.epistemicStatus)}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#252A2D]">{pt.statement}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-8 min-w-0">
      {/* Diagrama causal direcionado e sem ciclos (14 variáveis) e condições para inferência causal */}
      <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-5 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8D0C0] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#192E40]">
              Diagrama causal candidato (14 variáveis) e condições para inferência causal
            </h3>
            <p className="mt-1 text-sm text-[#252A2D]">
              O papel estrutural de cada variável (confundidor, mediador, colisor, modificador de efeito, seleção ou
              erro de mensuração) varia conforme a pergunta científica formulada.
            </p>
          </div>
          <EpistemicMeta
            state="INSUFICIENTE"
            genealogy="Avaliação causal sobre três totais anuais agregados"
            extra="Conclusão causal não autorizada pelos dados disponíveis"
          />
        </div>

        {/* Alerta de condições não satisfeitas para inferência causal */}
        <div className="border border-[#8A4935] bg-[#FBF3F2] p-4 space-y-2 text-xs">
          <div className="text-xs font-semibold uppercase tracking-wide text-[#8A4935]">
            Condições para estabelecer uma relação causal: não satisfeitas a partir de três totais anuais
          </div>
          <p className="text-[#252A2D]">{formatScientificErrorMessage(causalGate.reason)}</p>
          <div className="grid gap-3 md:grid-cols-2 pt-2">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#8A4935]">
                11 pré-requisitos causais obrigatórios
              </div>
              <ul className="mt-1 space-y-1 text-[11px] text-[#252A2D]">
                {PICS_11_CAUSAL_PREREQUISITES.map((req) => (
                  <li key={req}>{req}</li>
                ))}
              </ul>
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#192E40]">
                Desenhos quase-experimentais condicionais (somente com microdados)
              </div>
              <ul className="mt-1 space-y-1.5 text-[11px] text-[#252A2D]">
                {causalGate.value?.recommendedConditionalDesigns.map((des) => (
                  <li key={des} className="border border-[#D8D0C0] bg-[#FFFEFA] p-2">
                    {des}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Seletor de pergunta + SVG do diagrama causal de 14 variáveis */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#192E40]">
            Classificação estrutural dependente da pergunta:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {[
              { key: 'demand', label: 'P1: Cresceu a demanda social?' },
              { key: 'policy', label: 'P2: A política ampliou a utilização real?' },
              { key: 'effectiveness', label: 'P3: As PICS melhoraram o desfecho clínico?' },
            ].map((q) => (
              <button
                key={q.key}
                type="button"
                onClick={() => setCausalQuestion(q.key as typeof causalQuestion)}
                className={`border px-2.5 py-1 text-xs font-medium ${
                  causalQuestion === q.key
                    ? 'border-[#192E40] bg-[#192E40] text-[#FFFEFA]'
                    : 'border-[#D8D0C0] bg-[#F6F3EB] text-[#252A2D]'
                }`}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto border border-[#D8D0C0] bg-[#FFFEFA] p-[13px]">
          <svg
            viewBox="0 0 960 400"
            className="w-full min-w-[720px] h-auto"
            role="img"
            aria-label="Diagrama causal direcionado e sem ciclos com 14 variáveis para o estudo de caso das PICS"
          >
            <defs>
              <marker
                id="picsArrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#52616A" />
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
                  stroke="#52616A"
                  strokeWidth="1.2"
                  markerEnd="url(#picsArrow)"
                />
              );
            })}
            {PICS_CAUSAL_DAG_NODES_14.map((node) => {
              const isSelected = node.id === selectedDagNode.id;
              const fill =
                node.id === 'V13'
                  ? '#FAF2EE'
                  : node.id === 'V14'
                    ? '#F6F3EB'
                    : isSelected
                      ? '#192E40'
                      : '#FFFEFA';
              const stroke = isSelected ? '#80683C' : node.id === 'V13' ? '#8A4935' : '#D8D0C0';
              const textColor = isSelected && node.id !== 'V13' && node.id !== 'V14' ? '#FFFEFA' : '#252A2D';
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
                    strokeWidth={isSelected ? 2 : 1.2}
                  />
                  <text
                    x={node.x + 6}
                    y={node.y + 13}
                    fontSize="9"
                    fontFamily="sans-serif"
                    fill={textColor}
                    fontWeight="600"
                  >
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

        <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-3.5 text-xs space-y-1">
          <div className="text-xs font-semibold text-[#192E40]">
            Variável selecionada: {selectedDagNode.id} — {selectedDagNode.label}
          </div>
          <p className="text-[#252A2D]">
            <strong>Papel na pergunta selecionada:</strong>{' '}
            {causalQuestion === 'demand'
              ? selectedDagNode.roleForQuestionDemand
              : causalQuestion === 'policy'
                ? selectedDagNode.roleForQuestionPolicy
                : selectedDagNode.roleForQuestionEffectiveness}
          </p>
        </div>
      </section>

      {/* Articulação com a Curva de Confusão (8 Dimensões) */}
      <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-4 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8D0C0] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#192E40]">
              Articulação com a curva de confusão (8 dimensões de confundimento)
            </h3>
            <p className="mt-1 text-sm text-[#252A2D]">
              Sem observações de referência e classificações auditadas, a curva empírica de classificação e qualquer
              índice agregado não validado permanecem suspensos, preservando-se os valores ausentes sem substituição
              por zero.
            </p>
          </div>
          <EpistemicMeta
            state="INSUFICIENTE"
            genealogy="Curva empírica sem conjunto de referência auditado"
            extra="Conclusão não autorizada pelos dados disponíveis"
          />
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          {DEFAULT_THERAPEUTIC_DIMENSIONS_8.map((dim) => (
            <div key={dim.id} className="border border-[#D8D0C0] bg-[#F6F3EB] p-3 space-y-1">
              <div className="text-[11px] font-semibold text-[#8A4935]">{dim.id}</div>
              <div className="font-medium text-[#252A2D]">{dim.label}</div>
              <div className="text-[11px] text-[#52616A]">
                Medição empírica no SUS:{' '}
                <strong className="text-[#8A4935]">Ausente (não substituído por zero)</strong>
              </div>
            </div>
          ))}
        </div>

        <div className="border border-[#8A4935]/40 bg-[#FBF3F2] p-3 text-xs text-[#8A4935]">
          <strong>Restrições metodológicas vigentes:</strong> (1) A curva empírica de classificação permanece suspensa
          por ausência de conjunto de referência auditado; (2) Índices agregados de confusão sem validação empírica não
          são calculados; (3) Valores ausentes permanecem explicitamente declarados como ausentes, sem conversão em
          zero.
        </div>
      </section>

      {/* Quadro integrado de análise (MM01–MM24) */}
      <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-5 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8D0C0] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#192E40]">
              Quadro integrado de análise das PICS (24 submatrizes tipadas)
            </h3>
            <p className="mt-1 text-sm text-[#252A2D]">
              Classificação estrita dos tipos de conteúdo (contagem, razão, definição, evidência, hipótese, predicado e
              condição de validação) e declaração explícita das lacunas documentais ainda sem verificação primária.
            </p>
          </div>
          <EpistemicMeta state="OBSERVADO" genealogy="24 submatrizes tipadas com controle de compatibilidade" />
        </div>

        {/* Verificador interativo de compatibilidade entre tipos de conteúdo */}
        <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-4 space-y-3 text-xs">
          <div className="text-xs font-semibold uppercase tracking-wide text-[#192E40]">
            Verificador de compatibilidade entre tipos de conteúdo do quadro integrado
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-[#52616A]">Elemento A</span>
              <select
                value={leftCellType}
                onChange={(e) => setLeftCellType(e.target.value as MetamatrixCellType)}
                className="w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1.5 text-xs"
              >
                {(
                  ['contagem', 'razao', 'definicao', 'evidencia', 'hipotese', 'predicado', 'gate'] as MetamatrixCellType[]
                ).map((t) => (
                  <option key={t} value={t}>
                    {CELL_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-[#52616A]">Operação pretendida</span>
              <select
                value={matrixOp}
                onChange={(e) => setMatrixOp(e.target.value as typeof matrixOp)}
                className="w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1.5 text-xs"
              >
                {(
                  ['SOMAR', 'DIVIDIR', 'CONJUGAR_LOGICO', 'COMBINAR_MATRIZ'] as const
                ).map((op) => (
                  <option key={op} value={op}>
                    {MATRIX_OP_LABELS[op]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-[#52616A]">Elemento B</span>
              <select
                value={rightCellType}
                onChange={(e) => setRightCellType(e.target.value as MetamatrixCellType)}
                className="w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1.5 text-xs"
              >
                {(
                  ['contagem', 'razao', 'definicao', 'evidencia', 'hipotese', 'predicado', 'gate'] as MetamatrixCellType[]
                ).map((t) => (
                  <option key={t} value={t}>
                    {CELL_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2 pt-4 cursor-pointer">
              <input
                type="checkbox"
                checked={simulateGapMatrix}
                onChange={(e) => setSimulateGapMatrix(e.target.checked)}
                className="accent-[#8A4935]"
              />
              <span className="text-xs text-[#8A4935]">Simular bloco com lacuna documental</span>
            </label>
          </div>
          <div
            className={`border p-3 ${
              matrixOpCheck.status === 'VALIDO'
                ? 'border-[#365B49]/40 bg-[#EFF5F2] text-[#365B49]'
                : 'border-[#8A4935]/50 bg-[#FBF3F2] text-[#8A4935]'
            }`}
          >
            <strong>{formatEpistemicLabel(matrixOpCheck.status)}:</strong>{' '}
            {formatScientificErrorMessage(matrixOpCheck.value?.reason ?? matrixOpCheck.reason)}
          </div>
        </div>

        <div className="overflow-x-auto border border-[#D8D0C0]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#F6F3EB] text-[11px] font-semibold uppercase tracking-wide text-[#252A2D]">
              <tr>
                <th className="border-b border-[#D8D0C0] px-2.5 py-2">Código</th>
                <th className="border-b border-[#D8D0C0] px-2.5 py-2">Submatriz</th>
                <th className="border-b border-[#D8D0C0] px-2.5 py-2">Tipos de conteúdo</th>
                <th className="border-b border-[#D8D0C0] px-2.5 py-2">Situação documental</th>
                <th className="border-b border-[#D8D0C0] px-2.5 py-2">Escopo e regra de validação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D0C0]">
              {PICS_METAMATRIX_MM01_MM24.map((mm) => (
                <tr
                  key={mm.id}
                  className={
                    mm.documentaryStatus === 'LACUNA_DOCUMENTAL_NAO_VERIFICADO'
                      ? 'bg-[#FBF3F2]'
                      : 'bg-[#FFFEFA]'
                  }
                >
                  <td className="px-2.5 py-2 font-medium whitespace-nowrap text-[#252A2D]">{mm.id}</td>
                  <td className="px-2.5 py-2 font-medium text-[#252A2D]">
                    {mm.name}{' '}
                    <span className="text-[11px] font-normal text-[#52616A]">({mm.linkedModule})</span>
                  </td>
                  <td className="px-2.5 py-2 text-[11px] text-[#192E40]">
                    {mm.cellTypes.map((t) => CELL_TYPE_LABELS[t]).join(' · ')}
                  </td>
                  <td className="px-2.5 py-2 text-[11px] font-semibold">
                    <span
                      className={
                        mm.documentaryStatus === 'VERIFICADO_LOCAL'
                          ? 'text-[#365B49]'
                          : 'text-[#8A4935]'
                      }
                    >
                      {formatEpistemicLabel(mm.documentaryStatus)}
                    </span>
                  </td>
                  <td className="px-2.5 py-2 text-[#252A2D]">
                    <div>{mm.contentSummary}</div>
                    <div className="mt-0.5 text-[11px] text-[#8A4935]">{mm.blockingRule}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Articulação com os 6 Livros de De rerum natura */}
      <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-4 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8D0C0] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#192E40]">
              Articulação com os seis livros de <em>De rerum natura</em>
            </h3>
            <p className="mt-1 text-sm text-[#252A2D]">
              Separação rigorosa contra o anacronismo entre o texto antigo [O], a reconstrução histórica [H] e a
              formalização metodológica contemporânea [A/T].
            </p>
          </div>
          <EpistemicMeta state="OBSERVADO" genealogy="Seis livros de Lucrécio · separação de estratos [O], [H] e [A/T]" />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {PICS_BOOKS_ARTICULATION_6.map((bk) => (
            <article key={bk.bookId} className="border border-[#D8D0C0] bg-[#F6F3EB] p-4 space-y-2 text-xs">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-serif text-base font-semibold text-[#192E40]">{bk.bookTitle}</h4>
                <button
                  type="button"
                  onClick={() => onNavigateHash(`#livro-${bk.bookId}`)}
                  className="text-xs font-medium text-[#192E40] hover:underline"
                >
                  Consultar Livro {bk.bookId} ({bk.topicRefs.join(', ')})
                </button>
              </div>
              <p className="text-[#252A2D]">
                <strong className="text-[#8A4935]">Texto original [O]:</strong> {bk.stratumO}
              </p>
              <p className="text-[#252A2D]">
                <strong className="text-[#52616A]">Contexto histórico [H]:</strong> {bk.stratumH}
              </p>
              <p className="text-[#192E40]">
                <strong>Formalização contemporânea [A/T]:</strong> {bk.stratumAT}
              </p>
              <p className="border-t border-[#D8D0C0] pt-2 text-[#252A2D]">
                <strong>Aplicação concreta às PICS:</strong> {bk.concretePicsIssue}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
