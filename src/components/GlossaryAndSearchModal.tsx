import { useEffect, useMemo, useState } from 'react';
import { X, Search, BookOpen } from 'lucide-react';
import { searchCorpusIndex, type SearchableEntry } from '../math/causalDagAndGate';
import { CHAPTERS_DATA } from '../data/chaptersData';
import { METAMATRIX_101 } from '../data/booksData';
import { GLOSSARY_TERMS } from '../data/auditAndGlossaryData';
import { LAB_DEFINITIONS } from './LabsWorkspace';

interface GlossaryAndSearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigateHash: (hash: string) => void;
}

export function GlossaryAndSearchModal({
  open,
  onClose,
  onNavigateHash,
}: GlossaryAndSearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'busca' | 'glossario'>('busca');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const allEntries: SearchableEntry[] = useMemo(() => {
    const chEntries: SearchableEntry[] = CHAPTERS_DATA.map((c) => ({
      id: c.id,
      title: `${c.numberLabel} — ${c.title}`,
      category: 'Capítulo',
      keywords: `${c.subtitle} ${c.genealogyTag} ${c.referencias.join(' ')}`,
      summary: c.pergunta,
      hashTarget: `#${c.id}`,
    }));

    const bookEntries: SearchableEntry[] = METAMATRIX_101.map((m) => ({
      id: m.id,
      title: `${m.id} · ${m.title}`,
      category: `Livro ${m.book}`,
      keywords: `${m.route} ${m.contemporaryApplication}`,
      summary: `${m.textSummary} ${m.nexusAndLimit}`,
      hashTarget: `#livro-${m.book}`,
    }));

    const labEntries: SearchableEntry[] = LAB_DEFINITIONS.map((l) => ({
      id: `lab-${l.key}`,
      title: `Lab ${l.label} — ${l.shortTitle}`,
      category: 'Laboratório',
      keywords: 'simulador calculo interativo grafico',
      summary: l.shortTitle,
      hashTarget: `#lab-${l.key}`,
    }));

    const glossEntries: SearchableEntry[] = GLOSSARY_TERMS.map((g, idx) => ({
      id: `gloss-${idx}`,
      title: g.term,
      category: g.category,
      keywords: g.restriction,
      summary: g.definition,
      hashTarget: g.deepLink,
    }));

    return [...chEntries, ...labEntries, ...glossEntries, ...bookEntries];
  }, []);

  const searchResults = useMemo(
    () => searchCorpusIndex(allEntries, query, 35),
    [allEntries, query]
  );

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-search-title"
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-[#1c1917]/50 p-4 pt-12 sm:pt-16"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[82vh] w-full max-w-3xl flex-col border border-[#d6d0c4] bg-[#fbf9f5] shadow-xl">
        <div className="flex items-center justify-between border-b border-[#e2ddd3] px-5 py-3.5">
          <h2 id="modal-search-title" className="font-serif text-xl font-semibold text-[#1c1917]">
            Índice Global e Glossário Epistêmico
          </h2>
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
            <div className="relative flex-1">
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
                  if (activeTab !== 'busca') setActiveTab('busca');
                }}
                placeholder="Pesquisar capítulos, 101 tópicos (ex.: VI.11, clinamen), fórmulas ou labs..."
                className="w-full border border-[#d6d0c4] bg-[#fbf9f5] py-2 pl-9 pr-3 text-sm text-[#1c1917] focus:border-[#1e3a5f] focus:outline-none"
              />
            </div>

            <div className="flex border border-[#d6d0c4]">
              <button
                type="button"
                onClick={() => setActiveTab('busca')}
                className={`px-3 py-2 font-mono text-xs ${
                  activeTab === 'busca' ? 'bg-[#1e3a5f] text-white' : 'bg-white text-[#44403c]'
                }`}
              >
                Busca ({searchResults.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('glossario')}
                className={`px-3 py-2 font-mono text-xs ${
                  activeTab === 'glossario' ? 'bg-[#8c3b19] text-white' : 'bg-white text-[#44403c]'
                }`}
              >
                Glossário ({GLOSSARY_TERMS.length})
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === 'busca' ? (
            <ul className="divide-y divide-[#e2ddd3] border border-[#e2ddd3] bg-white">
              {searchResults.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigateHash(item.hashTarget);
                      onClose();
                    }}
                    className="flex w-full flex-col items-start px-4 py-3 text-left transition-colors hover:bg-[#faf7f1]"
                  >
                    <div className="flex w-full items-baseline justify-between gap-2">
                      <span className="font-medium text-sm text-[#1c1917]">{item.title}</span>
                      <span className="font-mono text-[11px] text-[#8c3b19] shrink-0">
                        {item.category} · {item.hashTarget}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#57534e]">{item.summary}</p>
                  </button>
                </li>
              ))}
              {searchResults.length === 0 ? (
                <li className="px-4 py-8 text-center text-sm text-[#78716c]">
                  Nenhuma entrada encontrada para “{query}”.
                </li>
              ) : null}
            </ul>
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
                      <span>{g.category} · {g.deepLink}</span>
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
