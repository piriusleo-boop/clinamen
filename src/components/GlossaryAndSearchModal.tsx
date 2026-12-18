import { useEffect, useMemo, useState } from 'react';
import { X, Search, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { searchCorpusIndexPaginated, type SearchableEntry } from '../math/causalDagAndGate';
import { CHAPTERS_DATA } from '../data/chaptersData';
import { METAMATRIX_101 } from '../data/booksData';
import { GLOSSARY_TERMS } from '../data/auditAndGlossaryData';
import { GENERATED_CORPUS_INDEX } from '../data/generatedCorpusIndex';
import { CORPUS_INGESTION_METADATA } from '../data/generatedCorpusManifest';
import { LAB_DEFINITIONS } from './LabsWorkspace';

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

    return [...chEntries, ...labEntries, ...glossEntries, ...bookEntries];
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
