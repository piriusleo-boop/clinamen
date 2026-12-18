import { useMemo, useState } from 'react';
import { Check, Download, ShieldAlert, ArrowUpRight } from 'lucide-react';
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
  onExportClinamenJson: () => void;
  onExportClinamenF01F12Csv: () => void;
  onExportClinamenPart2Csv?: () => void;
  isVisited: boolean;
  onMarkVisited: (id: string) => void;
}

const TABS: { key: ClinamenTabKey; label: string }[] = [
  { key: 'overview', label: 'Consolidação Parte II & Matrizes' },
  { key: 'terapeutica', label: 'Relatório Terapêutico (§§1–15 · Latim)' },
  { key: 'foundation', label: 'Fundamento, Contrato 12 & DAG' },
  { key: 'workflow', label: 'Fluxo Reversível (20 Etapas)' },
  { key: 'curve', label: 'Curvas (11 pts), S0/S1 & 8D' },
  { key: 'anomalies', label: 'Anomalias, Contexto & Detectores' },
  { key: 'pics', label: 'PICS & 7 Domínios' },
  { key: 'ablation', label: 'M0–M6, Ref. Externas & Hashes' },
];

export function ClinamenSection({
  activeTab,
  activeHash,
  onSelectTab,
  onNavigateHash,
  onExportClinamenJson,
  onExportClinamenF01F12Csv,
  onExportClinamenPart2Csv,
  isVisited,
  onMarkVisited,
}: ClinamenSectionProps) {
  const [part2Filter, setPart2Filter] = useState<'ALL' | MatrixExecStatus>('ALL');
  const [fFilter, setFFilter] = useState<'ALL' | 'CORE' | 'HIST'>('ALL');
  const [docSubView, setDocSubView] = useState<'part2' | 'apendiceIntegral' | 'apendiceA' | 'formalization' | 'appendixA'>('part2');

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
      {/* Cabeçalho Normativo CLINAMEN (Fail-Closed) */}
      <header className="border border-[#e2ddd3] bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1 space-y-1">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#8c3b19]">
              COMANDO MESTRE CLINAMEN · Consolidação Ampliada Parte II (§§1–12), Apêndice Integral (§§1–14) &amp; Curva (§§1–10)
            </p>
            <h2 id="clinamen-heading" className="font-serif text-3xl font-semibold text-[#1c1917]">
              Método fenomenológico-causal, detecção de anomalias e confusão multidimensional
            </h2>
            <p className="text-sm text-[#44403c]">{CONSOLIDATION_PART2_HEADER.statusLine}</p>
            <p className="font-mono text-[11px] text-[#57534e] break-all">
              Fonte Parte II: {CONSOLIDATION_PART2_HEADER.sourceFile} · SHA-256: {CONSOLIDATION_PART2_HEADER.sha256Local} · Validação empírica: {CONSOLIDATION_PART2_HEADER.empiricalValidationStatus} · Originalidade/Superioridade: {CONSOLIDATION_PART2_HEADER.noveltyAndSuperiorityStatus}
            </p>
            <p className="font-mono text-[11px] text-[#78716c] break-all">
              Fonte Formalização prévia: private_corpus/{FORMALIZATION_HEADER.sourceFile} · SHA-256: {FORMALIZATION_HEADER.sha256Local}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onMarkVisited('clinamen')}
            className={`no-print inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
              isVisited
                ? 'border-[#166534]/40 bg-[#f0fdf4] text-[#166534]'
                : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#44403c] hover:border-[#8c3b19]'
            }`}
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isVisited ? 'Módulo CLINAMEN marcado como lido' : 'Marcar módulo como lido'}</span>
          </button>
        </div>

        {/* Faixa Fail-Closed */}
        <div className="flex flex-col gap-3 border border-[#8c3b19]/30 bg-[#fef2f2]/60 px-4 py-3 text-xs lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-start gap-2.5 text-[#1c1917]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#8c3b19]" aria-hidden="true" />
            <div>
              <span className="font-mono font-semibold text-[#8c3b19]">
                {APPENDIX_A_HEADER.operationalState} · {APPENDIX_A_HEADER.coverageState}
              </span>{' '}
              — <code className="font-mono">submission_ready = false</code> ·{' '}
              <code className="font-mono">release_allowed = false</code> ·{' '}
              <code className="font-mono">HUMAN_REVIEW_REQUIRED</code> · Sem certificação empírica nem envio de dados a LLM.
            </div>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
            {onExportClinamenPart2Csv ? (
              <button
                type="button"
                onClick={onExportClinamenPart2Csv}
                className="inline-flex items-center gap-1.5 border border-[#8c3b19]/50 bg-white px-2.5 py-1 font-mono text-[11px] text-[#8c3b19] hover:border-[#8c3b19] whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Exportar Matriz Parte II (CSV)</span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={onExportClinamenF01F12Csv}
              className="inline-flex items-center gap-1.5 border border-[#d6d0c4] bg-white px-2.5 py-1 font-mono text-[11px] text-[#1c1917] hover:border-[#8c3b19] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exportar Matriz F01–F12 (CSV)</span>
            </button>
            <button
              type="button"
              onClick={onExportClinamenJson}
              className="inline-flex items-center gap-1.5 border border-[#d6d0c4] bg-white px-2.5 py-1 font-mono text-[11px] text-[#1c1917] hover:border-[#8c3b19] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exportar CLINAMEN JSON</span>
            </button>
          </div>
        </div>

        {/* Navegação de Abas */}
        <div className="no-print flex flex-wrap gap-1.5 border-t border-[#e2ddd3] pt-3" role="tablist" aria-label="Subáreas do módulo CLINAMEN">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectTab(tab.key)}
                className={`border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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
          {/* Matriz Bidirecional da Consolidação Parte II (P2-01..P2-12) */}
          <div id="clinamen-part2-matrix" className="scroll-mt-24 border border-[#e2ddd3] bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-3">
              <div>
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
                  Rastreabilidade Bidirecional Integral · Matriz Parte II (P2-01 a P2-12)
                </span>
                <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
                  Documento Consolidado Parte II → Rota → Componente → Função → Teste → Status
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono text-xs">
                {(
                  [
                    { id: 'ALL', label: `Todas (${PART2_COVERAGE_MATRIX.length})` },
                    { id: 'testada', label: 'testada' },
                    { id: 'documental', label: 'documental' },
                    { id: 'computacional', label: 'computacional' },
                    { id: 'pendente', label: 'pendente' },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setPart2Filter(st.id)}
                    className={`border px-2.5 py-1 transition-colors whitespace-nowrap shrink-0 ${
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
              <table className="w-full min-w-[740px] lg:min-w-0 border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono text-[11px] uppercase text-[#1c1917]">
                    <th className="px-2 py-2">ID · Parte II</th>
                    <th className="px-2 py-2">Tópico / Rota</th>
                    <th className="px-2 py-2">Status</th>
                    <th className="px-2 py-2">Componente · Função Lógica</th>
                    <th className="px-2 py-2">Teste · Lacuna</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3] bg-white">
                  {filteredPart2Matrix.map((row) => (
                    <tr key={row.id} className="hover:bg-[#fbf9f5]">
                      <td className="px-2 py-2.5 align-top font-mono whitespace-nowrap">
                        <div className="font-semibold text-[#8c3b19]">{row.id}</div>
                        <div className="text-[11px] text-[#57534e]">{row.part2Ref}</div>
                      </td>
                      <td className="px-2 py-2.5 align-top break-words">
                        <div className="font-medium text-[#1c1917]">{row.topic}</div>
                        <button
                          type="button"
                          onClick={() => onNavigateHash(row.routeOrTab.split(' ')[0])}
                          className="mt-0.5 font-mono text-[11px] text-[#1e3a5f] hover:underline break-all text-left"
                        >
                          {row.routeOrTab}
                        </button>
                      </td>
                      <td className="px-2 py-2.5 align-top font-mono text-[11px] whitespace-nowrap">
                        <span
                          className={`font-semibold ${
                            row.statusExecucao === 'testada'
                              ? 'text-[#166534]'
                              : row.statusExecucao === 'documental'
                                ? 'text-[#1e3a5f]'
                                : 'text-[#8c3b19]'
                          }`}
                        >
                          {row.statusExecucao}
                        </span>
                      </td>
                      <td className="px-2 py-2.5 align-top break-words max-w-[230px]">
                        <div className="font-mono text-[11px] text-[#1e3a5f] break-all">{row.component}</div>
                        <div className="mt-0.5 font-mono text-[11px] text-[#44403c] break-all">{row.logicFunction}</div>
                      </td>
                      <td className="px-2 py-2.5 align-top break-words max-w-[250px]">
                        <div className="font-mono text-[11px] text-[#166534] break-all">{row.testRef}</div>
                        <div className="mt-0.5 text-[#8c3b19]">{row.gapNote}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Matriz Bidirecional F01–F12 */}
          <div id="clinamen-f01-f12" className="scroll-mt-24 border border-[#e2ddd3] bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-3">
              <div>
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
                  Orquestração &amp; Rastreabilidade Bidirecional · Matriz F01–F12
                </span>
                <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
                  Separação Estrita: Cobertura Documental vs. Funcional vs. Validação Empírica
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono text-xs">
                {(
                  [
                    { id: 'ALL', label: 'Todos (F01–F12)' },
                    { id: 'CORE', label: 'Núcleo Científico (§§1–9)' },
                    { id: 'HIST', label: 'Metadados Históricos (§§10–12)' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFFilter(item.id)}
                    className={`border px-2.5 py-1 transition-colors whitespace-nowrap shrink-0 ${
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
              <table className="w-full min-w-[680px] lg:min-w-0 border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono text-[11px] uppercase text-[#1c1917]">
                    <th className="px-2 py-2">ID · Seção</th>
                    <th className="px-2 py-2">Requisito</th>
                    <th className="px-2 py-2">Documental</th>
                    <th className="px-2 py-2">Funcional</th>
                    <th className="px-2 py-2">Empírica</th>
                    <th className="px-2 py-2">Componente · Função</th>
                    <th className="px-2 py-2">Teste · Resultado · Lacuna</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3] bg-white">
                  {filteredFMatrix.map((row) => (
                    <tr key={row.reqId} className="hover:bg-[#fbf9f5]">
                      <td className="px-2 py-2.5 align-top font-mono whitespace-nowrap">
                        <div className="font-semibold text-[#8c3b19]">{row.reqId}</div>
                        <div className="text-[11px] text-[#57534e]">{row.secaoFonte}</div>
                      </td>
                      <td className="px-2 py-2.5 align-top font-medium text-[#1c1917] break-words">{row.titulo}</td>
                      <td className="px-2 py-2.5 align-top font-mono text-[10px]">
                        <span className={row.coberturaDocumental === 'COMPLETA' ? 'text-[#166534] font-semibold' : 'text-[#57534e]'}>
                          {row.coberturaDocumental}
                        </span>
                      </td>
                      <td className="px-2 py-2.5 align-top font-mono text-[10px]">
                        <span
                          className={`font-semibold ${
                            row.coberturaFuncional === 'IMPLEMENTADA'
                              ? 'text-[#166534]'
                              : row.coberturaFuncional === 'PARCIAL_CANDIDATO'
                                ? 'text-[#1e3a5f]'
                                : 'text-[#57534e]'
                          }`}
                        >
                          {row.coberturaFuncional}
                        </span>
                      </td>
                      <td className="px-2 py-2.5 align-top font-mono text-[10px] font-semibold text-[#8c3b19]">
                        {row.validacaoEmpirica}
                      </td>
                      <td className="px-2 py-2.5 align-top break-words max-w-[200px]">
                        <div className="font-mono text-[11px] text-[#1e3a5f] break-all">{row.componente}</div>
                        <div className="mt-0.5 font-mono text-[11px] text-[#44403c] break-all">{row.funcao}</div>
                      </td>
                      <td className="px-2 py-2.5 align-top break-words max-w-[240px]">
                        <div className="font-mono text-[11px] text-[#166534] break-all">{row.teste}</div>
                        <div className="mt-0.5 text-[#1c1917]">{row.resultadoObservado}</div>
                        <div className="mt-0.5 text-[#8c3b19]">Lacuna: {row.lacuna}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Seletor entre Corpus Literal: Parte II §§1–12, Apêndice Integral §§1–14, Apêndice A Curva §§1–10, Formalização §§1–12 e Apêndice B */}
          <div className="border border-[#e2ddd3] bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2ddd3] pb-3">
              <div>
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1e3a5f]">
                  Texto Integral Estruturado dos Documentos-Fonte
                </span>
                <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
                  {docSubView === 'part2'
                    ? 'Consolidação Ampliada — Parte II (§§1–12)'
                    : docSubView === 'apendiceIntegral'
                      ? 'Apêndice Integral Preservado — LVCRETIVS_metodologia_consolidada.md (§§1–14)'
                      : docSubView === 'apendiceA'
                        ? 'Apêndice A Original — LVCRETIVS_curva_de_confusao.md (§§1–10)'
                        : docSubView === 'formalization'
                          ? FORMALIZATION_HEADER.title
                          : `Apêndice B / Preliminar — ${APPENDIX_A_HEADER.title}`}
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono text-xs">
                {(
                  [
                    { id: 'part2', label: 'Parte II (§§1–12)' },
                    { id: 'apendiceIntegral', label: 'Apêndice Integral (§§1–14)' },
                    { id: 'apendiceA', label: 'Apêndice A Curva (§§1–10)' },
                    { id: 'formalization', label: 'Formalização (§§1–12)' },
                    { id: 'appendixA', label: 'Apêndice B Preliminar (§§1–10)' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDocSubView(item.id)}
                    className={`border px-3 py-1.5 transition-colors whitespace-nowrap shrink-0 ${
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
                    className="min-w-0 scroll-mt-24 border border-[#e2ddd3] bg-[#fbf9f5] p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2ddd3] pb-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#8c3b19]">
                          §{sec.number}
                        </span>
                        <h4 className="font-serif text-lg font-semibold text-[#1c1917]">
                          {sec.title}
                        </h4>
                        <span className="font-mono text-[10px] border border-[#d6d0c4] bg-white px-2 py-0.5 text-[#1e3a5f]">
                          {sec.epistemicState}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectTab(sec.functionalTargetTab)}
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-[#1e3a5f] hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>Abrir bancada operacional</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-[#1c1917]">
                      {sec.body}
                    </pre>
                    <p className="text-xs text-[#57534e] break-words">
                      <strong>Operacionalização:</strong> {sec.operationalSummary}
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
                    className="scroll-mt-24 border border-[#e2ddd3] bg-[#fbf9f5] p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2ddd3] pb-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#8c3b19]">
                          Seção {sec.number}
                        </span>
                        <h4 className="font-serif text-lg font-semibold text-[#1c1917]">
                          {sec.title}
                        </h4>
                        <span className="font-mono text-[10px] border border-[#d6d0c4] bg-white px-2 py-0.5 text-[#1e3a5f]">
                          {sec.epistemicState}
                        </span>
                        <span className="font-mono text-[10px] text-[#57534e]">
                          · {sec.scopeKind}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectTab(sec.functionalTargetTab)}
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-[#1e3a5f] hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>Abrir bancada operacional</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="font-sans text-sm leading-relaxed text-[#1c1917] break-words">
                      {sec.verbatimBody}
                    </p>
                    <p className="text-xs text-[#57534e] break-words">
                      <strong>Operacionalização:</strong> {sec.operationalSummary}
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
                    className="scroll-mt-24 border border-[#e2ddd3] bg-[#fbf9f5] p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2ddd3] pb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#8c3b19]">
                          §{sec.number}
                        </span>
                        <h4 className="font-serif text-lg font-semibold text-[#1c1917]">
                          {sec.title}
                        </h4>
                        <span className="font-mono text-[10px] border border-[#d6d0c4] bg-white px-2 py-0.5 text-[#1e3a5f]">
                          {sec.epistemicState}
                        </span>
                      </div>
                      {sec.functionalTargetTab !== 'overview' ? (
                        <button
                          type="button"
                          onClick={() => onSelectTab(sec.functionalTargetTab)}
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-[#1e3a5f] hover:underline whitespace-nowrap shrink-0"
                        >
                          <span>Abrir módulo operacional</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                      ) : null}
                    </div>
                    <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-[#1c1917]">
                      {sec.verbatimBody}
                    </pre>
                    <p className="text-xs text-[#57534e] break-words">
                      <strong>Função neste módulo:</strong> {sec.operationalSummary}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Matriz de Cobertura COV-01..COV-09 (preservada) */}
          <div id="clinamen-coverage" className="scroll-mt-24 border border-[#e2ddd3] bg-white p-5 space-y-3">
            <div className="border-b border-[#e2ddd3] pb-3">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1e3a5f]">
                Matriz de Cobertura Apêndice A (COV-01 a COV-09)
              </span>
              <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
                Coexistência de Status Canônico (existente | parcial | ausente | não verificado)
              </h3>
            </div>
            <div className="overflow-x-auto border border-[#e2ddd3]">
              <table className="w-full min-w-[640px] lg:min-w-0 border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono text-[11px] uppercase text-[#1c1917]">
                    <th className="px-2.5 py-2">ID · Seção</th>
                    <th className="px-2.5 py-2">Requisito Normativo</th>
                    <th className="px-2.5 py-2">Status</th>
                    <th className="px-2.5 py-2">Explicação &amp; Módulo Funcional</th>
                    <th className="px-2.5 py-2">Teste &amp; Limitação Declarada</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3] bg-white">
                  {CLINAMEN_COVERAGE_MATRIX.map((row) => (
                    <tr key={row.id} className="hover:bg-[#fbf9f5]">
                      <td className="px-2.5 py-2.5 align-top font-mono whitespace-nowrap">
                        <div className="font-semibold text-[#1c1917]">{row.id}</div>
                        <div className="text-[11px] text-[#57534e]">{row.sectionRef}</div>
                      </td>
                      <td className="px-2.5 py-2.5 align-top font-medium text-[#1c1917]">{row.requirement}</td>
                      <td className="px-2.5 py-2.5 align-top font-mono whitespace-nowrap">
                        <span
                          className={`font-semibold ${
                            row.status === 'existente'
                              ? 'text-[#166534]'
                              : row.status === 'parcial'
                                ? 'text-[#1e3a5f]'
                                : 'text-[#8c3b19]'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="px-2.5 py-2.5 align-top text-[#292524] break-words">
                        <div>{row.explanationRef}</div>
                        <div className="mt-0.5 font-mono text-[11px] text-[#1e3a5f] break-all">{row.functionalRef}</div>
                      </td>
                      <td className="px-2.5 py-2.5 align-top break-words">
                        <div className="font-mono text-[11px] text-[#166534] break-all">{row.testRef}</div>
                        <div className="mt-0.5 text-[#8c3b19]">{row.limitationNote}</div>
                      </td>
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
