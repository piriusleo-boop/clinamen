import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, ShieldAlert } from 'lucide-react';
import {
  APPENDIX_A_HEADER,
  APPENDIX_A_SECTIONS,
  CLINAMEN_COVERAGE_MATRIX,
  type ClinamenTabKey,
} from '../../data/clinamenData';
import {
  F01_F12_COVERAGE_MATRIX,
  FORMALIZATION_HEADER,
  FORMALIZATION_SECTIONS_1_12,
} from '../../data/clinamenFormalizationData';
import {
  APENDICE_A_CURVA_SECTIONS_1_10,
  APENDICE_INTEGRAL_SECTIONS_1_14,
  CONSOLIDATION_PART2_HEADER,
  CONSOLIDATION_PART2_SECTIONS_1_12,
  PART2_COVERAGE_MATRIX,
  type MatrixExecStatus,
} from '../../data/clinamenConsolidationData';
import {
  formatCoverageStatusLabel,
  formatEpistemicLabel,
  sanitizeScientificProse,
} from '../../utils/scientificPresentation';
import { ClinamenFoundationAndModel } from './ClinamenFoundationAndModel';
import { ClinamenWorkflowTenStages } from './ClinamenWorkflowTenStages';
import { ClinamenCurveAndDimensions } from './ClinamenCurveAndDimensions';
import { ClinamenAnomaliesAndMethods } from './ClinamenAnomaliesAndMethods';
import { ClinamenPicsAndDomains } from './ClinamenPicsAndDomains';
import { ClinamenAblationAndAudit } from './ClinamenAblationAndAudit';
import { ClinamenTherapeuticReport } from './ClinamenTherapeuticReport';

interface ClinamenSectionProps {
  activeTab: ClinamenTabKey;
  activeHash?: string;
  onSelectTab: (tab: ClinamenTabKey) => void;
  onNavigateHash: (hash: string) => void;
  isVisited: boolean;
  onMarkVisited: (id: string) => void;
}

const TABS: { key: ClinamenTabKey; label: string }[] = [
  { key: 'overview', label: 'Visão geral e documentação' },
  { key: 'terapeutica', label: 'Relatório terapêutico e texto latino' },
  { key: 'foundation', label: 'Fundamentos, modelo e causalidade' },
  { key: 'workflow', label: 'Etapas da análise (20 etapas)' },
  { key: 'curve', label: 'Curva de confusão e oito dimensões' },
  { key: 'anomalies', label: 'Anomalias, contexto e métodos' },
  { key: 'pics', label: 'Caso PICS e sete domínios' },
  { key: 'ablation', label: 'Avaliação comparativa e referências' },
];

const ANALYTICAL_PROGRESSION_10 = [
  'Fenômeno',
  'Manifestação',
  'Observação',
  'Registro',
  'Interpretação',
  'Hipóteses',
  'Investigação causal',
  'Cálculo',
  'Verificação',
  'Conclusão',
];

export function ClinamenSection({
  activeTab,
  activeHash,
  onSelectTab,
  onNavigateHash,
  isVisited,
  onMarkVisited,
}: ClinamenSectionProps) {
  const [part2Filter, setPart2Filter] = useState<'ALL' | MatrixExecStatus>('ALL');
  const [fFilter, setFFilter] = useState<'ALL' | 'CORE' | 'HIST'>('ALL');
  const [docSubView, setDocSubView] = useState<
    'part2' | 'apendiceIntegral' | 'apendiceA' | 'formalization' | 'appendixA'
  >('part2');

  const filteredPart2Matrix = useMemo(() => {
    if (part2Filter === 'ALL') return PART2_COVERAGE_MATRIX;
    return PART2_COVERAGE_MATRIX.filter((r) => r.statusExecucao === part2Filter);
  }, [part2Filter]);

  const filteredFMatrix = useMemo(() => {
    if (fFilter === 'CORE') {
      return F01_F12_COVERAGE_MATRIX.filter((r) => r.coberturaDocumental === 'COMPLETA');
    }
    if (fFilter === 'HIST') {
      return F01_F12_COVERAGE_MATRIX.filter((r) => r.coberturaDocumental === 'METADADO_HISTÓRICO');
    }
    return F01_F12_COVERAGE_MATRIX;
  }, [fFilter]);

  return (
    <section
      id="clinamen"
      aria-labelledby="clinamen-heading"
      className="scroll-mt-24 space-y-6 border-t-2 border-[#8c3b19] pt-8"
    >
      {/* Cabeçalho Científico da Seção Terapêutica do Confundimento */}
      <header className="space-y-4 border border-[#e2ddd3] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1 space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8c3b19]">
              Terapêutica do confundimento · Síntese metodológica e formalização
            </p>
            <h2 id="clinamen-heading" className="font-serif text-3xl font-semibold text-[#1c1917]">
              Método fenomenológico-causal, detecção de anomalias e confusão multidimensional
            </h2>
            <p className="text-sm leading-relaxed text-[#44403c]">
              {CONSOLIDATION_PART2_HEADER.statusLine}
            </p>
            <p className="text-xs text-[#57534e]">
              Situação da validação empírica:{' '}
              <strong>{formatEpistemicLabel(CONSOLIDATION_PART2_HEADER.empiricalValidationStatus)}</strong> ·
              Originalidade e desempenho comparativo:{' '}
              <strong>{formatEpistemicLabel(CONSOLIDATION_PART2_HEADER.noveltyAndSuperiorityStatus)}</strong>.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onMarkVisited('clinamen')}
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border px-3 py-1.5 text-xs font-medium transition-colors ${
              isVisited
                ? 'border-[#166534]/40 bg-[#f0fdf4] text-[#166534]'
                : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#44403c] hover:border-[#8c3b19]'
            }`}
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isVisited ? 'Seção marcada como lida' : 'Marcar seção como lida'}</span>
          </button>
        </div>

        {/* Progressão analítica de dez elos (§18) */}
        <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-3.5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#1e3a5f]">
            Sequência analítica da terapêutica epistemológica
          </p>
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#1c1917]">
            {ANALYTICAL_PROGRESSION_10.map((step, idx) => (
              <div key={step} className="inline-flex items-center gap-1.5">
                <span className="border border-[#d6d0c4] bg-white px-2.5 py-1 font-medium">
                  {idx + 1}. {step}
                </span>
                {idx < ANALYTICAL_PROGRESSION_10.length - 1 ? (
                  <ArrowRight className="h-3 w-3 shrink-0 text-[#8c3b19]" aria-hidden="true" />
                ) : null}
              </div>
            ))}
          </div>
        </div>

        {/* Aviso metodológico de prudência científica */}
        <div className="flex items-start gap-2.5 border border-[#8c3b19]/30 bg-[#fef2f2]/60 px-4 py-3 text-xs text-[#1c1917]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#8c3b19]" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong className="text-[#8c3b19]">
              {formatEpistemicLabel(APPENDIX_A_HEADER.operationalState)} ·{' '}
              {formatEpistemicLabel(APPENDIX_A_HEADER.coverageState)}:
            </strong>{' '}
            As ferramentas desta seção estruturam o exame metodológico e permitem simulações controladas, mas não
            substituem a validação empírica em dados primários nem a revisão humana qualificada antes de decisões
            práticas ou institucionais.
          </p>
        </div>

        {/* Navegação de Abas */}
        <div
          className="flex flex-wrap gap-1.5 border-t border-[#e2ddd3] pt-3"
          role="tablist"
          aria-label="Subáreas da terapêutica do confundimento"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectTab(tab.key)}
                className={`shrink-0 whitespace-nowrap border px-3 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'border-[#8c3b19] bg-[#8c3b19] text-white'
                    : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#44403c] hover:border-[#8c3b19] hover:text-[#1c1917]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Conteúdo por Aba */}
      {activeTab === 'overview' ? (
        <div className="space-y-6">
          {/* Quadro de Cobertura da Consolidação Parte II */}
          <div id="clinamen-part2-matrix" className="scroll-mt-24 space-y-4 border border-[#e2ddd3] bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
                  Mapeamento metodológico · Parte II (§§1–12)
                </span>
                <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
                  Correspondência entre seções conceituais, recursos de análise e limites declarados
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5 text-xs">
                {(
                  [
                    { id: 'ALL', label: `Todas (${PART2_COVERAGE_MATRIX.length})` },
                    { id: 'testada', label: 'Verificadas' },
                    { id: 'documental', label: 'Documentadas' },
                    { id: 'computacional', label: 'Cálculo operacional' },
                    { id: 'pendente', label: 'Pendentes' },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setPart2Filter(st.id)}
                    className={`shrink-0 whitespace-nowrap border px-2.5 py-1 transition-colors ${
                      part2Filter === st.id
                        ? 'border-[#8c3b19] bg-[#8c3b19] text-white'
                        : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#44403c] hover:border-[#8c3b19]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto border border-[#e2ddd3]">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs lg:min-w-0">
                <thead>
                  <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] text-[11px] font-semibold uppercase text-[#1c1917]">
                    <th className="px-3 py-2">Seção de referência</th>
                    <th className="px-3 py-2">Tema científico</th>
                    <th className="px-3 py-2">Situação</th>
                    <th className="px-3 py-2">Limitação ou pendência declarada</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3] bg-white">
                  {filteredPart2Matrix.map((row) => (
                    <tr key={row.id} className="hover:bg-[#fbf9f5]">
                      <td className="whitespace-nowrap px-3 py-2.5 align-top">
                        <div className="font-semibold text-[#8c3b19]">{row.id}</div>
                        <div className="text-[11px] text-[#57534e]">{row.part2Ref}</div>
                      </td>
                      <td className="break-words px-3 py-2.5 align-top">
                        <div className="font-medium text-[#1c1917]">{row.topic}</div>
                        <button
                          type="button"
                          onClick={() => onNavigateHash(row.routeOrTab.split(' ')[0])}
                          className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#1e3a5f] hover:underline"
                        >
                          <span>Acessar seção correspondente</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 align-top text-[11px]">
                        <span
                          className={`font-semibold ${
                            row.statusExecucao === 'testada'
                              ? 'text-[#166534]'
                              : row.statusExecucao === 'documental'
                                ? 'text-[#1e3a5f]'
                                : 'text-[#8c3b19]'
                          }`}
                        >
                          {formatCoverageStatusLabel(row.statusExecucao)}
                        </span>
                      </td>
                      <td className="break-words px-3 py-2.5 align-top text-[#44403c]">
                        {sanitizeScientificProse(row.gapNote)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Separação entre documentação, operacionalização e validação empírica */}
          <div id="clinamen-f01-f12" className="scroll-mt-24 space-y-4 border border-[#e2ddd3] bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
                  Escopo da formalização científica · Requisitos F01–F12
                </span>
                <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
                  Distinção entre cobertura documental, recursos de cálculo e validação empírica
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5 text-xs">
                {(
                  [
                    { id: 'ALL', label: 'Todos (F01–F12)' },
                    { id: 'CORE', label: 'Núcleo científico (§§1–9)' },
                    { id: 'HIST', label: 'Registros históricos (§§10–12)' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFFilter(item.id)}
                    className={`shrink-0 whitespace-nowrap border px-2.5 py-1 transition-colors ${
                      fFilter === item.id
                        ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white'
                        : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#44403c] hover:border-[#1e3a5f]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto border border-[#e2ddd3]">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs lg:min-w-0">
                <thead>
                  <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] text-[11px] font-semibold uppercase text-[#1c1917]">
                    <th className="px-3 py-2">Referência</th>
                    <th className="px-3 py-2">Requisito metodológico</th>
                    <th className="px-3 py-2">Documentação</th>
                    <th className="px-3 py-2">Operacionalização</th>
                    <th className="px-3 py-2">Validação empírica</th>
                    <th className="px-3 py-2">Resultado observado e limite</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3] bg-white">
                  {filteredFMatrix.map((row) => (
                    <tr key={row.reqId} className="hover:bg-[#fbf9f5]">
                      <td className="whitespace-nowrap px-3 py-2.5 align-top">
                        <div className="font-semibold text-[#8c3b19]">{row.reqId}</div>
                        <div className="text-[11px] text-[#57534e]">{row.secaoFonte}</div>
                      </td>
                      <td className="break-words px-3 py-2.5 align-top font-medium text-[#1c1917]">
                        {row.titulo}
                      </td>
                      <td className="px-3 py-2.5 align-top text-[11px]">
                        <span
                          className={
                            row.coberturaDocumental === 'COMPLETA'
                              ? 'font-semibold text-[#166534]'
                              : 'text-[#57534e]'
                          }
                        >
                          {formatCoverageStatusLabel(row.coberturaDocumental)}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 align-top text-[11px]">
                        <span
                          className={`font-semibold ${
                            row.coberturaFuncional === 'IMPLEMENTADA'
                              ? 'text-[#166534]'
                              : row.coberturaFuncional === 'PARCIAL_CANDIDATO'
                                ? 'text-[#1e3a5f]'
                                : 'text-[#57534e]'
                          }`}
                        >
                          {formatCoverageStatusLabel(row.coberturaFuncional)}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 align-top text-[11px] font-semibold text-[#8c3b19]">
                        {formatCoverageStatusLabel(row.validacaoEmpirica)}
                      </td>
                      <td className="break-words px-3 py-2.5 align-top">
                        <div className="text-[#1c1917]">{sanitizeScientificProse(row.resultadoObservado)}</div>
                        <div className="mt-0.5 text-[#8c3b19]">Limite: {sanitizeScientificProse(row.lacuna)}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Consulta estruturada aos textos de referência */}
          <div className="space-y-4 border border-[#e2ddd3] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2ddd3] pb-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#1e3a5f]">
                  Textos de referência metodológica
                </span>
                <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
                  {docSubView === 'part2'
                    ? 'Consolidação ampliada — Parte II (§§1–12)'
                    : docSubView === 'apendiceIntegral'
                      ? 'Metodologia consolidada — Apêndice integral (§§1–14)'
                      : docSubView === 'apendiceA'
                        ? 'Curva de confusão — Apêndice A (§§1–10)'
                        : docSubView === 'formalization'
                          ? FORMALIZATION_HEADER.title
                          : `Método fenomenológico preliminar — ${APPENDIX_A_HEADER.title}`}
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5 text-xs">
                {(
                  [
                    { id: 'part2', label: 'Parte II (§§1–12)' },
                    { id: 'apendiceIntegral', label: 'Metodologia (§§1–14)' },
                    { id: 'apendiceA', label: 'Curva de confusão (§§1–10)' },
                    { id: 'formalization', label: 'Formalização (§§1–12)' },
                    { id: 'appendixA', label: 'Método preliminar (§§1–10)' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDocSubView(item.id)}
                    className={`shrink-0 whitespace-nowrap border px-3 py-1.5 transition-colors ${
                      docSubView === item.id
                        ? 'border-[#8c3b19] bg-[#8c3b19] text-white'
                        : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#44403c] hover:border-[#8c3b19]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {docSubView === 'part2' || docSubView === 'apendiceIntegral' || docSubView === 'apendiceA' ? (
              <div className="space-y-4">
                {(docSubView === 'part2'
                  ? CONSOLIDATION_PART2_SECTIONS_1_12
                  : docSubView === 'apendiceIntegral'
                    ? APENDICE_INTEGRAL_SECTIONS_1_14
                    : APENDICE_A_CURVA_SECTIONS_1_10
                ).map((sec) => (
                  <article
                    key={sec.id}
                    id={sec.anchor}
                    className="min-w-0 scroll-mt-24 space-y-2 border border-[#e2ddd3] bg-[#fbf9f5] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2ddd3] pb-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-[#8c3b19]">§{sec.number}</span>
                        <h4 className="font-serif text-lg font-semibold text-[#1c1917]">{sec.title}</h4>
                        <span className="border border-[#d6d0c4] bg-white px-2 py-0.5 text-[11px] font-medium text-[#1e3a5f]">
                          {formatEpistemicLabel(sec.epistemicState)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectTab(sec.functionalTargetTab)}
                        className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-[#1e3a5f] hover:underline"
                      >
                        <span>Abrir ambiente de análise</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-[#1c1917]">
                      {sanitizeScientificProse(sec.body)}
                    </pre>
                    <p className="break-words text-xs text-[#57534e]">
                      <strong>Aplicação nesta seção:</strong> {sanitizeScientificProse(sec.operationalSummary)}
                    </p>
                  </article>
                ))}
              </div>
            ) : docSubView === 'formalization' ? (
              <div className="space-y-4">
                {FORMALIZATION_SECTIONS_1_12.map((sec) => (
                  <article
                    key={sec.id}
                    id={sec.anchor}
                    className="scroll-mt-24 space-y-2 border border-[#e2ddd3] bg-[#fbf9f5] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2ddd3] pb-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-[#8c3b19]">Seção {sec.number}</span>
                        <h4 className="font-serif text-lg font-semibold text-[#1c1917]">{sec.title}</h4>
                        <span className="border border-[#d6d0c4] bg-white px-2 py-0.5 text-[11px] font-medium text-[#1e3a5f]">
                          {formatEpistemicLabel(sec.epistemicState)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectTab(sec.functionalTargetTab)}
                        className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-[#1e3a5f] hover:underline"
                      >
                        <span>Abrir ambiente de análise</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="break-words font-sans text-sm leading-relaxed text-[#1c1917]">
                      {sanitizeScientificProse(sec.verbatimBody)}
                    </p>
                    <p className="break-words text-xs text-[#57534e]">
                      <strong>Aplicação nesta seção:</strong> {sec.operationalSummary}
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {APPENDIX_A_SECTIONS.map((sec) => (
                  <article
                    key={sec.id}
                    id={sec.anchor}
                    className="scroll-mt-24 space-y-2 border border-[#e2ddd3] bg-[#fbf9f5] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2ddd3] pb-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-[#8c3b19]">§{sec.number}</span>
                        <h4 className="font-serif text-lg font-semibold text-[#1c1917]">{sec.title}</h4>
                        <span className="border border-[#d6d0c4] bg-white px-2 py-0.5 text-[11px] font-medium text-[#1e3a5f]">
                          {formatEpistemicLabel(sec.epistemicState)}
                        </span>
                      </div>
                      {sec.functionalTargetTab !== 'overview' ? (
                        <button
                          type="button"
                          onClick={() => onSelectTab(sec.functionalTargetTab)}
                          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-[#1e3a5f] hover:underline"
                        >
                          <span>Abrir ambiente de análise</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                      ) : null}
                    </div>
                    <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-[#1c1917]">
                      {sec.verbatimBody}
                    </pre>
                    <p className="break-words text-xs text-[#57534e]">
                      <strong>Função metodológica:</strong> {sec.operationalSummary}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Quadro de Cobertura Preliminar (COV-01 a COV-09) */}
          <div id="clinamen-coverage" className="scroll-mt-24 space-y-3 border border-[#e2ddd3] bg-white p-5">
            <div className="border-b border-[#e2ddd3] pb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#1e3a5f]">
                Síntese de cobertura do método preliminar
              </span>
              <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
                Situação dos requisitos metodológicos e limitações declaradas
              </h3>
            </div>
            <div className="overflow-x-auto border border-[#e2ddd3]">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs lg:min-w-0">
                <thead>
                  <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] text-[11px] font-semibold uppercase text-[#1c1917]">
                    <th className="px-3 py-2">Referência</th>
                    <th className="px-3 py-2">Requisito metodológico</th>
                    <th className="px-3 py-2">Situação</th>
                    <th className="px-3 py-2">Descrição</th>
                    <th className="px-3 py-2">Limitação declarada</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3] bg-white">
                  {CLINAMEN_COVERAGE_MATRIX.map((row) => (
                    <tr key={row.id} className="hover:bg-[#fbf9f5]">
                      <td className="whitespace-nowrap px-3 py-2.5 align-top">
                        <div className="font-semibold text-[#1c1917]">{row.id}</div>
                        <div className="text-[11px] text-[#57534e]">{row.sectionRef}</div>
                      </td>
                      <td className="px-3 py-2.5 align-top font-medium text-[#1c1917]">{row.requirement}</td>
                      <td className="whitespace-nowrap px-3 py-2.5 align-top">
                        <span
                          className={`font-semibold ${
                            row.status === 'existente'
                              ? 'text-[#166534]'
                              : row.status === 'parcial'
                                ? 'text-[#1e3a5f]'
                                : 'text-[#8c3b19]'
                          }`}
                        >
                          {formatCoverageStatusLabel(row.status)}
                        </span>
                      </td>
                      <td className="break-words px-3 py-2.5 align-top text-[#292524]">{row.explanationRef}</td>
                      <td className="break-words px-3 py-2.5 align-top text-[#8c3b19]">{row.limitationNote}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}

      {activeTab === 'terapeutica' ? (
        <ClinamenTherapeuticReport activeHash={activeHash} onNavigateHash={onNavigateHash} />
      ) : null}

      {activeTab === 'foundation' ? (
        <ClinamenFoundationAndModel onNavigateHash={onNavigateHash} />
      ) : null}

      {activeTab === 'workflow' ? (
        <ClinamenWorkflowTenStages onNavigateHash={onNavigateHash} />
      ) : null}

      {activeTab === 'curve' ? <ClinamenCurveAndDimensions onNavigateHash={onNavigateHash} /> : null}

      {activeTab === 'anomalies' ? (
        <ClinamenAnomaliesAndMethods onNavigateHash={onNavigateHash} />
      ) : null}

      {activeTab === 'pics' ? (
        <ClinamenPicsAndDomains onNavigateHash={onNavigateHash} />
      ) : null}

      {activeTab === 'ablation' ? <ClinamenAblationAndAudit /> : null}
    </section>
  );
}
