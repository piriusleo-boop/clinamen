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
      category: 'Capítulo',
      origin: `Monografia · ${c.numberLabel}`,
      keywords: `${c.subtitle} ${c.genealogyTag} ${c.referencias.join(' ')}`,
      summary: c.pergunta,
      hashTarget: `#${c.id}`,
    }));

    const pramanaSecEntries: SearchableEntry[] = PRAMANA_SECTIONS_DATA.map((s) => ({
      id: `pramana-${s.id}`,
      title: `PRAMANA ${s.number} — ${s.title}`,
      category: 'PRAMANA 5.1',
      origin: `RELATORIO_LUCRECIO_PRAMANA_5_1 · ${s.lineRange}`,
      keywords: `${s.genealogy} ${s.crossLinks.map((cl) => cl.label).join(' ')}`,
      summary: s.summary,
      hashTarget: `#${s.anchor}`,
    }));

    const pramanaCovEntries: SearchableEntry[] = PRAMANA_COVERAGE_MATRIX.map((c, idx) => ({
      id: `pramana-cov-${idx}`,
      title: `Cobertura PRAMANA · ${c.secao}`,
      category: `Cobertura (${c.status})`,
      origin: `${c.componente} · ${c.linhas}`,
      keywords: `${c.funcao} ${c.teste} ${c.natureza}`,
      summary: c.requisito,
      hashTarget: '#pramana-coverage',
    }));

    const bookEntries: SearchableEntry[] = METAMATRIX_101.map((m) => ({
      id: m.id,
      title: `${m.id} · ${m.title}`,
      category: `Livro ${m.book}`,
      origin: `Lucrecio_De_Rerum_Natura.md · L${m.lineInCorpus}`,
      keywords: `${m.route} ${m.contemporaryApplication}`,
      summary: `${m.textSummary} ${m.nexusAndLimit}`,
      hashTarget: `#livro-${m.book}`,
    }));

    const labEntries: SearchableEntry[] = LAB_DEFINITIONS.map((l) => ({
      id: `lab-${l.key}`,
      title: `Lab ${l.label} — ${l.shortTitle}`,
      category: 'Laboratório',
      origin: 'Simulador determinístico local',
      keywords: 'simulador calculo interativo grafico formula',
      summary: l.shortTitle,
      hashTarget: `#lab-${l.key}`,
    }));

    const glossEntries: SearchableEntry[] = GLOSSARY_TERMS.map((g, idx) => ({
      id: `gloss-${idx}`,
      title: g.term,
      category: g.category,
      origin: 'Glossário Epistêmico',
      keywords: g.restriction,
      summary: g.definition,
      hashTarget: g.deepLink,
    }));

    const clinamenAppendixEntries: SearchableEntry[] = APPENDIX_A_SECTIONS.map((s) => ({
      id: `clinamen-${s.id}`,
      title: `CLINAMEN Apêndice A §${s.number} — ${s.title}`,
      category: 'CLINAMEN · Apêndice A',
      origin: `LVCRETIVS_metodo_fenomenologico_preliminar.md · §${s.number}`,
      keywords: `${s.operationalSummary} ${s.epistemicState} ${s.verbatimBody.slice(0, 120)}`,
      summary: s.verbatimBody,
      hashTarget: `#${s.anchor}`,
    }));

    const clinamenCovEntries: SearchableEntry[] = CLINAMEN_COVERAGE_MATRIX.map((row) => ({
      id: `clinamen-cov-${row.id}`,
      title: `Cobertura CLINAMEN ${row.id} · ${row.sectionRef}`,
      category: `CLINAMEN (${row.status})`,
      origin: row.functionalRef,
      keywords: `${row.explanationRef} ${row.testRef}`,
      summary: `${row.requirement} — ${row.limitationNote}`,
      hashTarget: '#clinamen-coverage',
    }));

    const clinamenExtras: SearchableEntry[] = [
      ...ANOMALY_CATEGORIES_10.map((cat) => ({
        id: `clinamen-cat-${cat.id}`,
        title: `Categoria de Anomalia · ${cat.label}`,
        category: 'CLINAMEN · Anomalias',
        origin: 'Apêndice A §6 (categoria de investigação, não estado epistêmico)',
        keywords: cat.exampleHint,
        summary: `${cat.focus} Ex.: ${cat.exampleHint}`,
        hashTarget: '#clinamen-anomalies',
      })),
      ...CANDIDATE_METHODS_10.map((m) => ({
        id: `clinamen-meth-${m.id}`,
        title: `Método Candidato · ${m.name}`,
        category: `CLINAMEN (${m.implementationStatus})`,
        origin: m.linkedAppLabel,
        keywords: `${m.inputs} ${m.assumptions}`,
        summary: `${m.purpose} Limite: ${m.limits}`,
        hashTarget: '#clinamen-anomalies',
      })),
      ...GENERALIZATION_DOMAINS_7.map((d) => ({
        id: `clinamen-dom-${d.id}`,
        title: `Domínio CLINAMEN · ${d.domain}`,
        category: 'CLINAMEN · 7 Domínios',
        origin: 'Apêndice A §7',
        keywords: `${d.phenomenonExample} ${d.mediationExample}`,
        summary: `Fenômeno: ${d.phenomenonExample} Risco: ${d.confusionRisk}`,
        hashTarget: '#clinamen-pics',
      })),
      ...BIBLIOGRAPHY_P1_P6.map((b) => ({
        id: `clinamen-bib-${b.priority}`,
        title: `Bibliografia ${b.priority} — ${b.title}`,
        category: b.isCriticalControl ? 'CLINAMEN · Controle Crítico' : 'CLINAMEN · Bibliografia',
        origin: 'Apêndice A §8',
        keywords: b.entries.join(' '),
        summary: `${b.entries.join('; ')} — ${b.epistemicNote}`,
        hashTarget: '#clinamen-ablation',
      })),
      ...FORMALIZATION_SECTIONS_1_12.map((s) => ({
        id: `clinamen-form-${s.id}`,
        title: `CLINAMEN Formalização §${s.number} — ${s.title}`,
        category: s.scopeKind === 'NÚCLEO_CIENTÍFICO' ? 'CLINAMEN · Formalização' : 'CLINAMEN · Histórico',
        origin: `LVCRETIVS_formalizacao_cientifica.md · §${s.number}`,
        keywords: `${s.operationalSummary} ${s.epistemicState} Mahalanobis CUSUM IPW AIPW Bootstrap`,
        summary: s.verbatimBody,
        hashTarget: `#${s.anchor}`,
      })),
      ...F01_F12_COVERAGE_MATRIX.map((r) => ({
        id: `clinamen-f-${r.reqId}`,
        title: `Matriz ${r.reqId} · ${r.titulo}`,
        category: `CLINAMEN (${r.coberturaFuncional})`,
        origin: `${r.componente} · ${r.secaoFonte}`,
        keywords: `${r.funcao} ${r.teste} ${r.resultadoObservado}`,
        summary: `${r.resultadoObservado} — Lacuna: ${r.lacuna}`,
        hashTarget: '#clinamen-f01-f12',
      })),
      ...CONSOLIDATION_PART2_SECTIONS_1_12.map((s) => ({
        id: `clinamen-p2-${s.id}`,
        title: `CLINAMEN Parte II §${s.number} — ${s.title}`,
        category: 'CLINAMEN · Parte II Consolidada',
        origin: `LVCRETIVS_consolidacao_ampliada_f8c05340.md · §${s.number}`,
        keywords: `${s.operationalSummary} ${s.epistemicState} M0 M6 20 etapas CausalTAD minimax 9/22`,
        summary: s.body,
        hashTarget: `#${s.anchor}`,
      })),
      ...APENDICE_INTEGRAL_SECTIONS_1_14.map((s) => ({
        id: `clinamen-p2int-${s.id}`,
        title: `CLINAMEN Apêndice Integral §${s.number} — ${s.title}`,
        category: 'CLINAMEN · Apêndice Integral',
        origin: `LVCRETIVS_metodologia_consolidada.md · §${s.number}`,
        keywords: `${s.operationalSummary} ${s.epistemicState}`,
        summary: s.body,
        hashTarget: `#${s.anchor}`,
      })),
      ...APENDICE_A_CURVA_SECTIONS_1_10.map((s) => ({
        id: `clinamen-p2curva-${s.id}`,
        title: `CLINAMEN Apêndice A (Curva) §${s.number} — ${s.title}`,
        category: 'CLINAMEN · Apêndice A Curva',
        origin: `LVCRETIVS_curva_de_confusao.md · §${s.number}`,
        keywords: `${s.operationalSummary} ${s.epistemicState} 526 páginas Romele Tsouna`,
        summary: s.body,
        hashTarget: `#${s.anchor}`,
      })),
      ...CONSOLIDATION_EXTERNAL_REFS_8.map((r) => ({
        id: `clinamen-ext8-${r.id}`,
        title: `${r.id} · ${r.title}`,
        category: 'CLINAMEN · Ref. Externa Histórica',
        origin: r.verificationStatus,
        keywords: `${r.url} ${r.criticalNote}`,
        summary: `${r.scopeSummary} ${r.criticalNote}`,
        hashTarget: '#clinamen-ablation',
      })),
      ...VALIDATION_M0_M6_CONFIGS.map((m) => ({
        id: `clinamen-m-${m.id}`,
        title: `${m.name}`,
        category: `CLINAMEN · Bancada ${m.status}`,
        origin: 'Parte II §11 M0–M6',
        keywords: `${m.activeLayers} ${m.isolatesEffect}`,
        summary: `${m.activeLayers} — Isola: ${m.isolatesEffect}`,
        hashTarget: '#clinamen-ablation',
      })),
      ...PART2_COVERAGE_MATRIX.map((p) => ({
        id: `clinamen-p2m-${p.id}`,
        title: `Matriz ${p.id} · ${p.topic}`,
        category: `CLINAMEN Parte II (${p.statusExecucao})`,
        origin: `${p.part2Ref} · ${p.component}`,
        keywords: `${p.logicFunction} ${p.testRef}`,
        summary: `${p.topic} — Lacuna: ${p.gapNote}`,
        hashTarget: '#clinamen-part2-matrix',
      })),
      ...THERAPEUTIC_SYNTHESIS_SECTIONS.map((s) => ({
        id: `ter-syn-${s.id}`,
        title: `Terapêutica ${s.id} — ${s.title}`,
        category: 'Relatório Terapêutico (§§1–15)',
        origin: `RELATORIO_TERAPEUTICA_INTEGRAL · L${s.startLine}–L${s.endLine}`,
        keywords: `terapeutica consolidado ${s.id} ${s.title} T_B Delta C Delta S OVB E-value`,
        summary: s.markdownBody.slice(0, 220),
        hashTarget: `#${s.anchor}`,
      })),
      ...THERAPEUTIC_FORMULA_CARDS.map((f) => ({
        id: `ter-form-${f.id}`,
        title: `Fórmula ${f.id} (${f.sectionRef}) — ${f.title}`,
        category: 'Cartão de Fórmula (§4)',
        origin: `Terapêutica · ${f.sectionRef}`,
        keywords: `${f.latex} ${f.meaning} ${f.example} ${f.limit}`,
        summary: `${f.meaning} Ex.: ${f.example}`,
        hashTarget: '#clinamen-ter-formulas',
      })),
      ...THERAPEUTIC_CORRESPONDENCE_MATRIX.map((r) => ({
        id: `ter-cor-${r.id}`,
        title: `Correspondência ${r.id} (${r.status}) — ${r.documentTitle}`,
        category: `Matriz §2 (${r.status})`,
        origin: `${r.unitRange} · ${r.lineRange}`,
        keywords: `${r.renderedComponent} ${r.executableFunction} ${r.testEvidence}`,
        summary: `${r.gapOrConflictNote}`,
        hashTarget: r.targetHash,
      })),
    ];

    const picsEntries: SearchableEntry[] = [
      ...PICS_MODULES_25.map((m) => ({
        id: `pics-mod-${m.id}`,
        title: m.title,
        category: `Estudo PICS (${m.estadoEpistemologico})`,
        origin: `Estudo de Caso PICS · ${m.id}`,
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
        category: 'Estudo PICS · 19 Conceitos',
        origin: 'Contrato Semântico (§3 e §21)',
        keywords: `${c.allowedProxyInCase} ${c.forbiddenSubstitutions} ${c.requiredInstrument}`,
        summary: `${c.definition} ${c.forbiddenSubstitutions}`,
        hashTarget: '#pics-numericos',
      })),
      ...COMPETING_HYPOTHESES_H01_H13.map((h) => ({
        id: `pics-hyp-${h.id}`,
        title: `Hipótese PICS ${h.id} — ${h.title}`,
        category: 'Estudo PICS · H01–H13',
        origin: `Alvo: ${h.parameterTarget}`,
        keywords: `${h.discriminatingEvidence} ${h.refutationCriterion}`,
        summary: h.mechanism,
        hashTarget: '#pics-identificabilidade',
      })),
      ...PICS_METAMATRIX_MM01_MM24.map((mm) => ({
        id: `pics-mm-${mm.id}`,
        title: `Metamatriz ${mm.id} — ${mm.name}`,
        category: `Metamatriz PICS (${mm.documentaryStatus})`,
        origin: `${mm.linkedModule} · ${mm.cellTypes.join('/')}`,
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
        origin: `${sec.sourceFile} · L${sec.startLine}–L${sec.endLine}`,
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
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-[#1c1917]/50 p-4 pt-10 sm:pt-14"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[85vh] w-full max-w-4xl flex-col border border-[#d6d0c4] bg-[#fbf9f5] shadow-xl">
        <div className="flex items-center justify-between border-b border-[#e2ddd3] px-5 py-3.5">
          <div>
            <h2 id="modal-search-title" className="font-serif text-xl font-semibold text-[#1c1917]">
              Busca Integral Paginada e Glossário Epistêmico
            </h2>
            <p className="font-mono text-[11px] text-[#57534e]">
              {editorialEntries.length} entradas editoriais · {CORPUS_INGESTION_METADATA.totalIndexedSections} seções indexadas nos 7 arquivos locais (com arquivo e intervalo de linhas)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de busca e glossário"
            className="border border-[#d6d0c4] bg-white p-1.5 text-[#57534e] hover:text-[#1c1917]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-[#e2ddd3] bg-white px-5 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search
                className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#78716c]"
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
                placeholder="Pesquisar capítulos, 101 tópicos (VI.11, clinâmen), seções dos 7 arquivos, fórmulas ou labs..."
                className="w-full border border-[#d6d0c4] bg-[#fbf9f5] py-2 pl-9 pr-3 text-sm text-[#1c1917] focus:border-[#1e3a5f] focus:outline-none"
              />
            </div>

            <div className="flex border border-[#d6d0c4]">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('editorial');
                  setPage(1);
                }}
                className={`px-3 py-2 font-mono text-xs ${
                  activeTab === 'editorial' ? 'bg-[#1e3a5f] text-white' : 'bg-white text-[#44403c]'
                }`}
              >
                Editorial ({editorialPage.total})
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('corpus');
                  setPage(1);
                }}
                className={`border-l border-[#d6d0c4] px-3 py-2 font-mono text-xs ${
                  activeTab === 'corpus' ? 'bg-[#1e3a5f] text-white' : 'bg-white text-[#44403c]'
                }`}
              >
                7 Arquivos ({corpusPage.total})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('glossario')}
                className={`border-l border-[#d6d0c4] px-3 py-2 font-mono text-xs ${
                  activeTab === 'glossario' ? 'bg-[#8c3b19] text-white' : 'bg-white text-[#44403c]'
                }`}
              >
                Glossário ({GLOSSARY_TERMS.length})
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {activeTab !== 'glossario' ? (
            <div className="space-y-3">
              {activeTab === 'corpus' ? (
                <p className="border border-[#e2ddd3] bg-[#faf7f1] px-3 py-2 text-xs text-[#57534e]">
                  Índice gerado por <code className="font-mono">scripts/buildCorpusArtifacts.ts</code> a partir de{' '}
                  <code className="font-mono">private_corpus/</code>. Para F06/F07, exibem-se apenas cabeçalhos, linhas e âncoras curtas em respeito a direitos autorais.
                </p>
              ) : null}

              <ul className="divide-y divide-[#e2ddd3] border border-[#e2ddd3] bg-white">
                {currentResult.items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigateHash(item.hashTarget);
                        onClose();
                      }}
                      className="flex w-full flex-col items-start px-4 py-3 text-left transition-colors hover:bg-[#faf7f1]"
                    >
                      <div className="flex w-full flex-wrap items-baseline justify-between gap-2">
                        <span className="font-medium text-sm text-[#1c1917]">{item.title}</span>
                        <span className="font-mono text-[11px] text-[#8c3b19] shrink-0">
                          {item.origin ?? item.category} · {item.hashTarget}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#57534e]">{item.summary}</p>
                    </button>
                  </li>
                ))}
                {currentResult.items.length === 0 ? (
                  <li className="px-4 py-8 text-center text-sm text-[#78716c]">
                    Nenhuma entrada encontrada para “{query}”.
                  </li>
                ) : null}
              </ul>

              {currentResult.total > PAGE_SIZE ? (
                <div className="flex flex-wrap items-center justify-between gap-2 border border-[#e2ddd3] bg-white px-4 py-2.5 text-xs">
                  <span className="font-mono text-[#57534e] tabular-nums">
                    Exibindo {(currentResult.page - 1) * currentResult.pageSize + 1}–
                    {Math.min(currentResult.page * currentResult.pageSize, currentResult.total)} de{' '}
                    {currentResult.total} resultados · Página {currentResult.page} de {currentResult.totalPages}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={currentResult.page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="inline-flex items-center gap-1 border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1 font-mono text-xs text-[#1c1917] disabled:cursor-not-allowed disabled:opacity-40 hover:border-[#1e3a5f]"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Anterior</span>
                    </button>
                    <button
                      type="button"
                      disabled={currentResult.page >= currentResult.totalPages}
                      onClick={() => setPage((p) => Math.min(currentResult.totalPages, p + 1))}
                      className="inline-flex items-center gap-1 border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1 font-mono text-xs text-[#1c1917] disabled:cursor-not-allowed disabled:opacity-40 hover:border-[#1e3a5f]"
                    >
                      <span>Próxima</span>
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="divide-y divide-[#e2ddd3] border border-[#e2ddd3] bg-white">
              {GLOSSARY_TERMS.map((g, idx) => (
                <div key={idx} className="p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-lg font-semibold text-[#1c1917]">{g.term}</h3>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigateHash(g.deepLink);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-[#1e3a5f] hover:underline"
                    >
                      <BookOpen className="h-3 w-3" aria-hidden="true" />
                      <span>
                        {g.category} · {g.deepLink}
                      </span>
                    </button>
                  </div>
                  <p className="mt-1 text-sm text-[#292524]">{g.definition}</p>
                  <p className="mt-1 text-xs text-[#8c3b19]">
                    <strong>Restrição:</strong> {g.restriction}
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
