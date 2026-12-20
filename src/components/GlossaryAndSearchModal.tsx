import { useEffect, useMemo, useState } from 'react';
import { X, Search, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { searchCorpusIndexPaginated, type SearchableEntry } from '../math/causalDagAndGate';
import { CHAPTERS_DATA } from '../data/chaptersData';
import { METAMATRIX_101 } from '../data/booksData';
import { GLOSSARY_TERMS } from '../data/auditAndGlossaryData';
import { GENERATED_CORPUS_INDEX } from '../data/generatedCorpusIndex';
import { CORPUS_INGESTION_METADATA } from '../data/generatedCorpusManifest';
import { PRAMANA_SECTIONS_DATA } from '../data/pramanaSectionsData';
import { PRAMANA_COVERAGE_MATRIX } from '../data/pramanaCoverageMatrix';
import {
  ANOMALY_CATEGORIES_10,
  APPENDIX_A_SECTIONS,
  BIBLIOGRAPHY_P1_P6,
  CANDIDATE_METHODS_10,
  CLINAMEN_COVERAGE_MATRIX,
  GENERALIZATION_DOMAINS_7,
} from '../data/clinamenData';
import {
  F01_F12_COVERAGE_MATRIX,
  FORMALIZATION_SECTIONS_1_12,
} from '../data/clinamenFormalizationData';
import {
  APENDICE_A_CURVA_SECTIONS_1_10,
  APENDICE_INTEGRAL_SECTIONS_1_14,
  CONSOLIDATION_EXTERNAL_REFS_8,
  CONSOLIDATION_PART2_SECTIONS_1_12,
  PART2_COVERAGE_MATRIX,
  VALIDATION_M0_M6_CONFIGS,
} from '../data/clinamenConsolidationData';
import { LAB_DEFINITIONS } from './LabsWorkspace';
import { THERAPEUTIC_SYNTHESIS_SECTIONS } from '../data/generatedTherapeuticManifest';
import {
  THERAPEUTIC_CORRESPONDENCE_MATRIX,
  THERAPEUTIC_FORMULA_CARDS,
} from '../data/therapeuticReportData';
import {
  COMPETING_HYPOTHESES_H01_H13,
  PICS_19_CONCEPTS_REGISTRY,
  PICS_METAMATRIX_MM01_MM24,
} from '../data/picsCaseStudyData';
import { PICS_MODULES_25 } from '../data/picsModulesAndManifestData';
import {
  formatCoverageStatusLabel,
  formatEpistemicLabel,
} from '../utils/scientificPresentation';
import { ClinamenEmblem } from './HellenicGeometry';

interface GlossaryAndSearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigateHash: (hash: string) => void;
}

const PAGE_SIZE = 20;

export function GlossaryAndSearchModal({
  open,
  onClose,
  onNavigateHash,
}: GlossaryAndSearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'editorial' | 'corpus' | 'glossario'>('editorial');
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const editorialEntries: SearchableEntry[] = useMemo(() => {
    const chEntries: SearchableEntry[] = CHAPTERS_DATA.map((c) => ({
      id: c.id,
      title: `${c.numberLabel} — ${c.title}`,
      category: 'Exposição teórica',
      origin: `Monografia · ${c.numberLabel}`,
      keywords: `${c.subtitle} ${c.genealogyTag} ${c.referencias.join(' ')}`,
      summary: c.pergunta,
      hashTarget: `#${c.id}`,
    }));

    const pramanaSecEntries: SearchableEntry[] = PRAMANA_SECTIONS_DATA.map((s) => ({
      id: `pramana-${s.id}`,
      title: `Formalização ${s.number} — ${s.title}`,
      category: 'Formalização matemática e estatística',
      origin: `Formalização · ${s.number}`,
      keywords: `${s.genealogy} ${s.crossLinks.map((cl) => cl.label).join(' ')}`,
      summary: s.summary,
      hashTarget: `#${s.anchor}`,
    }));

    const pramanaCovEntries: SearchableEntry[] = PRAMANA_COVERAGE_MATRIX.map((c, idx) => ({
      id: `pramana-cov-${idx}`,
      title: `Cobertura formal · ${c.secao}`,
      category: `Cobertura (${formatCoverageStatusLabel(c.status)})`,
      origin: `Formalização · ${c.secao}`,
      keywords: `${c.natureza} ${c.requisito}`,
      summary: c.requisito,
      hashTarget: '#pramana-coverage',
    }));

    const bookEntries: SearchableEntry[] = METAMATRIX_101.map((m) => ({
      id: m.id,
      title: `${m.id} · ${m.title}`,
      category: `Livro ${m.book} de De rerum natura`,
      origin: `De rerum natura · Livro ${m.book}`,
      keywords: `${m.route} ${m.contemporaryApplication}`,
      summary: `${m.textSummary} ${m.nexusAndLimit}`,
      hashTarget: `#livro-${m.book}`,
    }));

    const labEntries: SearchableEntry[] = LAB_DEFINITIONS.map((l) => ({
      id: `lab-${l.key}`,
      title: `Laboratório ${l.label} — ${l.shortTitle}`,
      category: 'Laboratórios',
      origin: 'Simulação determinística',
      keywords: 'simulador calculo interativo grafico formula',
      summary: l.shortTitle,
      hashTarget: `#lab-${l.key}`,
    }));

    const glossEntries: SearchableEntry[] = GLOSSARY_TERMS.map((g, idx) => ({
      id: `gloss-${idx}`,
      title: g.term,
      category: g.category,
      origin: 'Glossário científico',
      keywords: g.restriction,
      summary: g.definition,
      hashTarget: g.deepLink,
    }));

    const clinamenAppendixEntries: SearchableEntry[] = APPENDIX_A_SECTIONS.map((s) => ({
      id: `clinamen-${s.id}`,
      title: `Método fenomenológico preliminar (§${s.number}) — ${s.title}`,
      category: 'Terapêutica do confundimento',
      origin: `Apêndice metodológico · §${s.number}`,
      keywords: `${s.operationalSummary} ${s.verbatimBody.slice(0, 120)}`,
      summary: s.verbatimBody,
      hashTarget: `#${s.anchor}`,
    }));

    const clinamenCovEntries: SearchableEntry[] = CLINAMEN_COVERAGE_MATRIX.map((row) => ({
      id: `clinamen-cov-${row.id}`,
      title: `Cobertura terapêutica ${row.id} · ${row.sectionRef}`,
      category: `Terapêutica (${formatCoverageStatusLabel(row.status)})`,
      origin: row.sectionRef,
      keywords: `${row.requirement} ${row.limitationNote}`,
      summary: `${row.requirement} — ${row.limitationNote}`,
      hashTarget: '#clinamen-coverage',
    }));

    const clinamenExtras: SearchableEntry[] = [
      ...ANOMALY_CATEGORIES_10.map((cat) => ({
        id: `clinamen-cat-${cat.id}`,
        title: `Categoria de anomalia · ${cat.label}`,
        category: 'Terapêutica · Anomalias',
        origin: 'Taxonomia investigativa de anomalias',
        keywords: cat.exampleHint,
        summary: `${cat.focus} Exemplo: ${cat.exampleHint}`,
        hashTarget: '#clinamen-anomalies',
      })),
      ...CANDIDATE_METHODS_10.map((m) => ({
        id: `clinamen-meth-${m.id}`,
        title: `Método candidato · ${m.name}`,
        category: `Terapêutica (${formatCoverageStatusLabel(m.implementationStatus)})`,
        origin: m.linkedAppLabel,
        keywords: `${m.inputs} ${m.assumptions}`,
        summary: `${m.purpose} Limite: ${m.limits}`,
        hashTarget: '#clinamen-anomalies',
      })),
      ...GENERALIZATION_DOMAINS_7.map((d) => ({
        id: `clinamen-dom-${d.id}`,
        title: `Domínio de aplicação · ${d.domain}`,
        category: 'Terapêutica · 7 Domínios',
        origin: 'Generalização para políticas públicas',
        keywords: `${d.phenomenonExample} ${d.mediationExample}`,
        summary: `Fenômeno: ${d.phenomenonExample} Risco: ${d.confusionRisk}`,
        hashTarget: '#clinamen-pics',
      })),
      ...BIBLIOGRAPHY_P1_P6.map((b) => ({
        id: `clinamen-bib-${b.priority}`,
        title: `Bibliografia ${b.priority} — ${b.title}`,
        category: b.isCriticalControl ? 'Terapêutica · Controle crítico' : 'Terapêutica · Bibliografia',
        origin: 'Referências prioritárias',
        keywords: b.entries.join(' '),
        summary: `${b.entries.join('; ')} — ${b.epistemicNote}`,
        hashTarget: '#clinamen-ablation',
      })),
      ...FORMALIZATION_SECTIONS_1_12.map((s) => ({
        id: `clinamen-form-${s.id}`,
        title: `Formalização científica (§${s.number}) — ${s.title}`,
        category: s.scopeKind === 'NÚCLEO_CIENTÍFICO' ? 'Terapêutica · Formalização' : 'Terapêutica · Histórico',
        origin: `Formalização científica · §${s.number}`,
        keywords: `${s.operationalSummary} Mahalanobis CUSUM IPW AIPW reamostragem`,
        summary: s.verbatimBody,
        hashTarget: `#${s.anchor}`,
      })),
      ...F01_F12_COVERAGE_MATRIX.map((r) => ({
        id: `clinamen-f-${r.reqId}`,
        title: `Verificação ${r.reqId} · ${r.titulo}`,
        category: `Terapêutica (${formatCoverageStatusLabel(r.coberturaFuncional)})`,
        origin: r.secaoFonte,
        keywords: `${r.resultadoObservado} ${r.lacuna}`,
        summary: `${r.resultadoObservado} — Lacuna: ${r.lacuna}`,
        hashTarget: '#clinamen-f01-f12',
      })),
      ...CONSOLIDATION_PART2_SECTIONS_1_12.map((s) => ({
        id: `clinamen-p2-${s.id}`,
        title: `Consolidação ampliada (§${s.number}) — ${s.title}`,
        category: 'Terapêutica · Consolidação',
        origin: `Consolidação ampliada · §${s.number}`,
        keywords: `${s.operationalSummary} M0 M6 20 etapas`,
        summary: s.body,
        hashTarget: `#${s.anchor}`,
      })),
      ...APENDICE_INTEGRAL_SECTIONS_1_14.map((s) => ({
        id: `clinamen-p2int-${s.id}`,
        title: `Metodologia consolidada (§${s.number}) — ${s.title}`,
        category: 'Terapêutica · Metodologia consolidada',
        origin: `Metodologia consolidada · §${s.number}`,
        keywords: s.operationalSummary,
        summary: s.body,
        hashTarget: `#${s.anchor}`,
      })),
      ...APENDICE_A_CURVA_SECTIONS_1_10.map((s) => ({
        id: `clinamen-p2curva-${s.id}`,
        title: `Curva de confusão (§${s.number}) — ${s.title}`,
        category: 'Terapêutica · Curva de confusão',
        origin: `Curva de confusão · §${s.number}`,
        keywords: `${s.operationalSummary} 526 páginas Romele Tsouna`,
        summary: s.body,
        hashTarget: `#${s.anchor}`,
      })),
      ...CONSOLIDATION_EXTERNAL_REFS_8.map((r) => ({
        id: `clinamen-ext8-${r.id}`,
        title: `${r.id} · ${r.title}`,
        category: 'Terapêutica · Referência externa',
        origin: formatEpistemicLabel(r.verificationStatus),
        keywords: `${r.url} ${r.criticalNote}`,
        summary: `${r.scopeSummary} ${r.criticalNote}`,
        hashTarget: '#clinamen-ablation',
      })),
      ...VALIDATION_M0_M6_CONFIGS.map((m) => ({
        id: `clinamen-m-${m.id}`,
        title: m.name,
        category: `Terapêutica · Validação (${formatCoverageStatusLabel(m.status)})`,
        origin: 'Avaliação da contribuição de cada componente (M0–M6)',
        keywords: `${m.activeLayers} ${m.isolatesEffect}`,
        summary: `${m.activeLayers} — Isola: ${m.isolatesEffect}`,
        hashTarget: '#clinamen-ablation',
      })),
      ...PART2_COVERAGE_MATRIX.map((p) => ({
        id: `clinamen-p2m-${p.id}`,
        title: `Cobertura ${p.id} · ${p.topic}`,
        category: `Terapêutica (${formatCoverageStatusLabel(p.statusExecucao)})`,
        origin: p.part2Ref,
        keywords: `${p.topic} ${p.gapNote}`,
        summary: `${p.topic} — Lacuna: ${p.gapNote}`,
        hashTarget: '#clinamen-part2-matrix',
      })),
      ...THERAPEUTIC_SYNTHESIS_SECTIONS.map((s) => ({
        id: `ter-syn-${s.id}`,
        title: `Síntese terapêutica ${s.id} — ${s.title}`,
        category: 'Terapêutica · Síntese (§§1–15)',
        origin: `Síntese terapêutica · ${s.id}`,
        keywords: `terapeutica consolidado ${s.id} ${s.title} OVB E-value`,
        summary: s.markdownBody.slice(0, 220),
        hashTarget: `#${s.anchor}`,
      })),
      ...THERAPEUTIC_FORMULA_CARDS.map((f) => ({
        id: `ter-form-${f.id}`,
        title: `Fórmula ${f.id} (${f.sectionRef}) — ${f.title}`,
        category: 'Terapêutica · Fórmulas',
        origin: `Fórmulas terapêuticas · ${f.sectionRef}`,
        keywords: `${f.latex} ${f.meaning} ${f.example} ${f.limit}`,
        summary: `${f.meaning} Exemplo: ${f.example}`,
        hashTarget: '#clinamen-ter-formulas',
      })),
      ...THERAPEUTIC_CORRESPONDENCE_MATRIX.map((r) => ({
        id: `ter-cor-${r.id}`,
        title: `Correspondência ${r.id} — ${r.documentTitle}`,
        category: `Terapêutica (${formatCoverageStatusLabel(r.status)})`,
        origin: r.unitRange,
        keywords: `${r.documentTitle} ${r.gapOrConflictNote}`,
        summary: r.gapOrConflictNote,
        hashTarget: r.targetHash,
      })),
    ];

    const picsEntries: SearchableEntry[] = [
      ...PICS_MODULES_25.map((m) => ({
        id: `pics-mod-${m.id}`,
        title: m.title,
        category: `Estudo de caso das PICS (${formatEpistemicLabel(m.estadoEpistemologico)})`,
        origin: `Estudo de caso das PICS · Módulo ${m.order}`,
        keywords: `${m.objetoInvestigacao} ${m.fundamentoLucreciano} ${m.formalizacaoMatematica}`,
        summary: m.perguntaCientifica,
        hashTarget:
          m.targetSubTab === 'modulos'
            ? '#estudo-pics'
            : m.targetSubTab === 'numericos'
              ? '#pics-numericos'
              : m.targetSubTab === 'cadeias'
                ? '#pics-cadeias'
                : m.targetSubTab === 'identificabilidade'
                  ? '#pics-identificabilidade'
                  : m.targetSubTab === 'causal-metamatriz'
                    ? '#pics-causal'
                    : '#pics-proveniencia',
      })),
      ...PICS_19_CONCEPTS_REGISTRY.map((c) => ({
        id: `pics-con-${c.id}`,
        title: `Conceito PICS · ${c.name}`,
        category: 'Estudo de caso das PICS · 19 Conceitos',
        origin: 'Compatibilidade de grandezas',
        keywords: `${c.allowedProxyInCase} ${c.forbiddenSubstitutions} ${c.requiredInstrument}`,
        summary: `${c.definition} ${c.forbiddenSubstitutions}`,
        hashTarget: '#pics-numericos',
      })),
      ...COMPETING_HYPOTHESES_H01_H13.map((h) => ({
        id: `pics-hyp-${h.id}`,
        title: `Hipótese PICS ${h.id} — ${h.title}`,
        category: 'Estudo de caso das PICS · H01–H13',
        origin: `Parâmetro-alvo: ${h.parameterTarget}`,
        keywords: `${h.discriminatingEvidence} ${h.refutationCriterion}`,
        summary: h.mechanism,
        hashTarget: '#pics-identificabilidade',
      })),
      ...PICS_METAMATRIX_MM01_MM24.map((mm) => ({
        id: `pics-mm-${mm.id}`,
        title: `Quadro integrado ${mm.id} — ${mm.name}`,
        category: `Estudo de caso das PICS (${formatEpistemicLabel(mm.documentaryStatus)})`,
        origin: mm.linkedModule,
        keywords: `${mm.blockingRule} ${mm.contentSummary}`,
        summary: `${mm.contentSummary} ${mm.blockingRule}`,
        hashTarget: '#pics-causal',
      })),
    ];

    return [
      ...chEntries,
      ...picsEntries,
      ...clinamenAppendixEntries,
      ...clinamenCovEntries,
      ...clinamenExtras,
      ...pramanaSecEntries,
      ...pramanaCovEntries,
      ...labEntries,
      ...glossEntries,
      ...bookEntries,
    ];
  }, []);

  const corpusEntries: SearchableEntry[] = useMemo(
    () =>
      GENERATED_CORPUS_INDEX.map((sec) => ({
        id: sec.id,
        title: sec.sectionTitle,
        category: sec.fileId,
        origin: sec.sourceFile,
        keywords: `${sec.sourceFile} ${sec.keywords}`,
        summary: sec.excerpt,
        hashTarget: sec.hashTarget,
      })),
    []
  );

  const editorialPage = useMemo(
    () => searchCorpusIndexPaginated(editorialEntries, query, activeTab === 'editorial' ? page : 1, PAGE_SIZE),
    [editorialEntries, query, activeTab, page]
  );

  const corpusPage = useMemo(
    () => searchCorpusIndexPaginated(corpusEntries, query, activeTab === 'corpus' ? page : 1, PAGE_SIZE),
    [corpusEntries, query, activeTab, page]
  );

  const currentResult = activeTab === 'corpus' ? corpusPage : editorialPage;

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-search-title"
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#192E40]/45 p-[16px] pt-[34px] sm:pt-[55px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="observatory-entablature flex max-h-[85vh] w-full max-w-4xl flex-col !bg-[#F6F3EB]">
        <div className="flex items-center justify-between border-b border-[#D8D0C0] px-[21px] py-[13px]">
          <div className="flex items-center gap-[13px]">
            <ClinamenEmblem size={32} className="hidden shrink-0 sm:block" />
            <div>
              <h2 id="modal-search-title" className="font-serif text-[22px] font-semibold text-[#192E40]">
                Busca temática e glossário científico
              </h2>
              <p className="text-xs text-[#52616A]">
                {editorialEntries.length} entradas temáticas · {CORPUS_INGESTION_METADATA.totalIndexedSections} seções
                indexadas nas obras e relatórios consultados
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de busca e glossário"
            className="border border-[#D8D0C0] bg-[#FFFEFA] p-[6px] text-[#52616A] transition-colors hover:border-[#192E40] hover:text-[#192E40]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-[#D8D0C0] bg-[#FFFEFA] px-[21px] py-[13px]">
          <div className="flex flex-wrap items-center gap-[13px]">
            <div className="relative flex-1 min-w-[220px]">
              <Search
                className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#52616A]"
                aria-hidden="true"
              />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                  if (activeTab === 'glossario') setActiveTab('editorial');
                }}
                placeholder="Pesquisar capítulos, livros de Lucrécio, PICS, fórmulas ou laboratórios..."
                className="w-full border border-[#D8D0C0] bg-[#F6F3EB] py-[8px] pl-9 pr-3 text-sm text-[#252A2D] placeholder:text-[#52616A] focus:border-[#192E40] focus:outline-none"
              />
            </div>

            <div className="flex border border-[#D8D0C0]">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('editorial');
                  setPage(1);
                }}
                className={`px-[13px] py-[8px] text-xs font-medium transition-colors ${
                  activeTab === 'editorial'
                    ? 'bg-[#192E40] text-[#FFFEFA]'
                    : 'bg-[#FFFEFA] text-[#252A2D] hover:bg-[#E9E3D5]'
                }`}
              >
                Conteúdo ({editorialPage.total})
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('corpus');
                  setPage(1);
                }}
                className={`border-l border-[#D8D0C0] px-[13px] py-[8px] text-xs font-medium transition-colors ${
                  activeTab === 'corpus'
                    ? 'bg-[#192E40] text-[#FFFEFA]'
                    : 'bg-[#FFFEFA] text-[#252A2D] hover:bg-[#E9E3D5]'
                }`}
              >
                Documentos ({corpusPage.total})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('glossario')}
                className={`border-l border-[#D8D0C0] px-[13px] py-[8px] text-xs font-medium transition-colors ${
                  activeTab === 'glossario'
                    ? 'bg-[#29465B] text-[#FFFEFA]'
                    : 'bg-[#FFFEFA] text-[#252A2D] hover:bg-[#E9E3D5]'
                }`}
              >
                Glossário ({GLOSSARY_TERMS.length})
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-[21px]">
          {activeTab !== 'glossario' ? (
            <div className="space-y-[13px]">
              {activeTab === 'corpus' ? (
                <p className="border border-[#D8D0C0] bg-[#FFFEFA] px-[13px] py-[8px] text-xs text-[#52616A]">
                  Índice temático dos sete documentos consultados. Para obras com restrição autoral, exibem-se apenas
                  títulos de seção e referências breves.
                </p>
              ) : null}

              <ul className="divide-y divide-[#D8D0C0] border border-[#D8D0C0] bg-[#FFFEFA]">
                {currentResult.items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigateHash(item.hashTarget);
                        onClose();
                      }}
                      className="flex w-full flex-col items-start px-[16px] py-[13px] text-left transition-colors hover:bg-[#F6F3EB]"
                    >
                      <div className="flex w-full flex-wrap items-baseline justify-between gap-2">
                        <span className="font-medium text-sm text-[#192E40]">{item.title}</span>
                        <span className="text-[11px] font-medium text-[#8A4935] shrink-0">
                          {item.origin ?? item.category}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#52616A]">{item.summary}</p>
                    </button>
                  </li>
                ))}
                {currentResult.items.length === 0 ? (
                  <li className="px-[16px] py-[34px] text-center text-sm text-[#52616A]">
                    Nenhuma entrada encontrada para “{query}”.
                  </li>
                ) : null}
              </ul>

              {currentResult.total > PAGE_SIZE ? (
                <div className="flex flex-wrap items-center justify-between gap-2 border border-[#D8D0C0] bg-[#FFFEFA] px-[16px] py-[10px] text-xs">
                  <span className="text-[#52616A] tabular-nums">
                    Exibindo {(currentResult.page - 1) * currentResult.pageSize + 1}–
                    {Math.min(currentResult.page * currentResult.pageSize, currentResult.total)} de{' '}
                    {currentResult.total} resultados · Página {currentResult.page} de {currentResult.totalPages}
                  </span>
                  <div className="flex items-center gap-[8px]">
                    <button
                      type="button"
                      disabled={currentResult.page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="inline-flex items-center gap-1 border border-[#D8D0C0] bg-[#F6F3EB] px-[10px] py-[5px] text-xs text-[#192E40] disabled:cursor-not-allowed disabled:opacity-40 hover:border-[#192E40]"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Anterior</span>
                    </button>
                    <button
                      type="button"
                      disabled={currentResult.page >= currentResult.totalPages}
                      onClick={() => setPage((p) => Math.min(currentResult.totalPages, p + 1))}
                      className="inline-flex items-center gap-1 border border-[#D8D0C0] bg-[#F6F3EB] px-[10px] py-[5px] text-xs text-[#192E40] disabled:cursor-not-allowed disabled:opacity-40 hover:border-[#192E40]"
                    >
                      <span>Próxima</span>
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="divide-y divide-[#D8D0C0] border border-[#D8D0C0] bg-[#FFFEFA]">
              {GLOSSARY_TERMS.map((g, idx) => (
                <div key={idx} className="p-[16px]">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-[20px] font-semibold text-[#192E40]">{g.term}</h3>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigateHash(g.deepLink);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#29465B] hover:text-[#192E40] hover:underline"
                    >
                      <BookOpen className="h-3 w-3" aria-hidden="true" />
                      <span>{g.category}</span>
                    </button>
                  </div>
                  <p className="mt-1 text-sm text-[#252A2D]">{g.definition}</p>
                  <p className="mt-1 text-xs text-[#8A4935]">
                    <strong>Restrição metodológica:</strong> {g.restriction}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
