import { useMemo, useState } from 'react';
import { BOOKS_OVERVIEW, METAMATRIX_101, type BookOverview } from '../data/booksData';
import { searchCorpusIndex, type SearchableEntry } from '../math/causalDagAndGate';
import { EpistemicMeta } from './EpistemicMeta';

interface BooksSectionProps {
  activeBook?: BookOverview['id'];
  onSelectBook?: (book: BookOverview['id']) => void;
  isVisited: boolean;
  onMarkVisited: (id: string) => void;
}

export function BooksSection({
  activeBook: controlledBook,
  onSelectBook,
  isVisited,
  onMarkVisited,
}: BooksSectionProps) {
  const [internalBook, setInternalBook] = useState<BookOverview['id']>('I');
  const activeBook = controlledBook ?? internalBook;
  const setActiveBook = (book: BookOverview['id']) => {
    setInternalBook(book);
    onSelectBook?.(book);
  };
  const [matrixFilterBook, setMatrixFilterBook] = useState<'ALL' | BookOverview['id']>('ALL');
  const [onlyDirectApp, setOnlyDirectApp] = useState(false);
  const [query, setQuery] = useState('');

  const selectedBook = BOOKS_OVERVIEW.find((b) => b.id === activeBook) ?? BOOKS_OVERVIEW[0];

  const searchableMatrix: SearchableEntry[] = useMemo(
    () =>
      METAMATRIX_101.map((item) => ({
        id: item.id,
        title: item.title,
        category: `Livro ${item.book}`,
        keywords: `${item.route} ${item.contemporaryApplication} ${item.hasDirectApplication ? 'aplicavel' : 'sem aplicacao direta'}`,
        summary: `${item.textSummary} ${item.nexusAndLimit}`,
        hashTarget: `#livro-${item.book}`,
      })),
    []
  );

  const filteredMatrix = useMemo(() => {
    const matchedIds = query.trim()
      ? new Set(searchCorpusIndex(searchableMatrix, query, 101).map((e) => e.id))
      : null;

    return METAMATRIX_101.filter((item) => {
      if (matrixFilterBook !== 'ALL' && item.book !== matrixFilterBook) return false;
      if (onlyDirectApp && !item.hasDirectApplication) return false;
      if (matchedIds && !matchedIds.has(item.id)) return false;
      return true;
    });
  }, [matrixFilterBook, onlyDirectApp, query, searchableMatrix]);

  const directCount = useMemo(
    () => METAMATRIX_101.filter((m) => m.hasDirectApplication).length,
    []
  );

  return (
    <article
      id="cap-1"
      aria-labelledby="cap-1-title"
      className="scroll-mt-24 border-b border-[#e2ddd3] pb-14 pt-2"
    >
      <header className="mb-8 space-y-3 border-b border-[#e2ddd3] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#8c3b19]">
            Capítulo 1 · Livros I–VI e Metamatriz Integral (101 Tópicos)
          </span>
          <button
            type="button"
            onClick={() => onMarkVisited('cap-1')}
            className="font-mono text-xs text-[#57534e] underline decoration-[#d6d0c4] underline-offset-4 transition-colors hover:text-[#1c1917]"
          >
            {isVisited ? 'Concluído na trilha de leitura' : 'Marcar como lido na trilha'}
          </button>
        </div>

        <h2
          id="cap-1-title"
          className="font-serif text-3xl font-semibold tracking-tight text-[#1c1917] sm:text-4xl"
        >
          Os Seis Livros de De rerum natura
        </h2>
        <p className="text-base text-[#57534e]">
          Separação estrita dos quatro estratos: texto antigo observado [O], reconstrução histórico-semântica [H],
          comentário acadêmico verificável [C] e adaptação contemporânea [A/T].
        </p>
        <EpistemicMeta
          state="OBSERVADO"
          genealogy="Edição Bosch 1976 (Valentí Fiol) · 101 subseções mapeadas"
          extra={`${directCount} com aplicação metodológica direta · ${101 - directCount} sem aplicação direta`}
        />
      </header>

      {/* Seletor interativo dos Livros I–VI */}
      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Selecionar Livro de De rerum natura">
        {BOOKS_OVERVIEW.map((book) => {
          const active = book.id === activeBook;
          return (
            <button
              key={book.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveBook(book.id)}
              className={`border px-3.5 py-2 text-left text-sm transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'border-[#8c3b19] bg-[#8c3b19] font-medium text-white'
                  : 'border-[#d6d0c4] bg-white text-[#292524] hover:border-[#8c3b19]'
              }`}
            >
              <span>{book.roman}</span>
              <span className={`ml-2 font-mono text-xs ${active ? 'text-[#fde8dd]' : 'text-[#78716c]'}`}>
                ({book.subsectionCount})
              </span>
            </button>
          );
        })}
      </div>

      {/* Painel do Livro Selecionado com os 4 Estratos */}
      <section
        id={`livro-${selectedBook.id}`}
        aria-label={`${selectedBook.roman}: ${selectedBook.title}`}
        className="mb-12 border border-[#e2ddd3] bg-white p-6"
      >
        <div className="border-b border-[#e2ddd3] pb-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
              {selectedBook.roman} — {selectedBook.title}
            </h3>
            <span className="font-mono text-xs text-[#57534e]">
              {selectedBook.pdfRange} · {selectedBook.subsectionCount} subseções
            </span>
          </div>
          <blockquote className="mt-3 bg-[#faf7f1] px-4 py-2.5 font-serif text-base italic text-[#1c1917]">
            “{selectedBook.latinAnchor}”
            <footer className="mt-1 font-mono text-[11px] not-italic text-[#57534e]">
              Âncora primária: {selectedBook.latinLocator}
            </footer>
          </blockquote>
        </div>

        <div className="mt-5 grid gap-6 md:grid-cols-2">
          <div>
            <h4 className="mb-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#1e3a5f]">
              Estrato 1 · Texto Antigo Observado [O]
            </h4>
            <p className="text-sm leading-relaxed text-[#292524]">{selectedBook.stratumAncient}</p>
          </div>
          <div>
            <h4 className="mb-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
              Estrato 2 · Reconstrução Histórico-Semântica [H]
            </h4>
            <p className="text-sm leading-relaxed text-[#292524]">{selectedBook.stratumHistoricalSemantic}</p>
          </div>
          <div>
            <h4 className="mb-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
              Estrato 3 · Comentário Acadêmico Verificável [C]
            </h4>
            <p className="text-sm leading-relaxed text-[#292524]">{selectedBook.stratumAcademicComment}</p>
          </div>
          <div>
            <h4 className="mb-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
              Estrato 4 · Adaptação Contemporânea [A/T] e Limite
            </h4>
            <p className="text-sm leading-relaxed text-[#292524]">{selectedBook.stratumContemporaryAdaptation}</p>
            <p className="mt-2 text-xs leading-relaxed text-[#57534e]">
              <strong>Restrição:</strong> {selectedBook.scopeLimit}
            </p>
          </div>
        </div>
      </section>

      {/* Metamatriz Integral de 101 Subseções */}
      <section aria-labelledby="metamatriz-title">
        <div className="mb-4 flex flex-col justify-between gap-4 border-b border-[#e2ddd3] pb-4 lg:flex-row lg:items-end">
          <div>
            <h3 id="metamatriz-title" className="font-serif text-2xl font-semibold text-[#1c1917]">
              Metamatriz Integral dos 101 Tópicos Temáticos (I.01–VI.19)
            </h3>
            <p className="mt-1 text-sm text-[#57534e]">
              Coluna textual [OBSERVADO] alinhada a ponteiro físico (PDF/linha) e aplicação condicional [A/T],
              sinalizando explicitamente tópicos éticos, cosmológicos ou médicos sem transposição direta.
            </p>
          </div>
          <div className="font-mono text-xs text-[#57534e] tabular-nums">
            Exibindo {filteredMatrix.length} de {METAMATRIX_101.length} subseções
          </div>
        </div>

        {/* Controles da Metamatriz */}
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <label className="sr-only" htmlFor="metamatrix-search">
            Filtrar metamatriz por palavra-chave
          </label>
          <input
            id="metamatrix-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar 101 tópicos (ex.: clinamen, torres, VI.11, peste)..."
            className="w-full border border-[#d6d0c4] bg-white px-3 py-1.5 text-sm text-[#1c1917] placeholder:text-[#a8a29e] focus:border-[#1e3a5f] focus:outline-none sm:w-72"
          />

          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', 'I', 'II', 'III', 'IV', 'V', 'VI'] as const).map((bk) => (
              <button
                key={bk}
                type="button"
                onClick={() => setMatrixFilterBook(bk)}
                className={`border px-2.5 py-1 font-mono text-xs transition-colors ${
                  matrixFilterBook === bk
                    ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white'
                    : 'border-[#d6d0c4] bg-white text-[#44403c] hover:border-[#1e3a5f]'
                }`}
              >
                {bk === 'ALL' ? 'Todos (101)' : `Liv. ${bk}`}
              </button>
            ))}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#44403c]">
            <input
              type="checkbox"
              checked={onlyDirectApp}
              onChange={(e) => setOnlyDirectApp(e.target.checked)}
              className="h-4 w-4 accent-[#8c3b19]"
            />
            <span>Ocultar tópicos sem aplicação direta</span>
          </label>
        </div>

        <div className="max-h-[560px] overflow-auto border border-[#e2ddd3] bg-white">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead className="sticky top-0 z-10 border-b border-[#e2ddd3] bg-[#f3efe7] font-mono uppercase text-[#1c1917]">
              <tr>
                <th scope="col" className="px-3 py-2.5">ID · Localizador</th>
                <th scope="col" className="px-3 py-2.5">Tópico Textual [O]</th>
                <th scope="col" className="px-3 py-2.5">Aplicação Contemporânea [A/T]</th>
                <th scope="col" className="px-3 py-2.5">Nexo, Limite e Roteiro [C]</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3]">
              {filteredMatrix.map((item) => (
                <tr key={item.id} className="hover:bg-[#fbf9f5]">
                  <td className="px-3 py-2.5 align-top font-mono whitespace-nowrap">
                    <div className="font-semibold text-[#1c1917]">{item.id}</div>
                    <div className="text-[11px] text-[#78716c]">{item.pdfRange}</div>
                    <div className="text-[11px] text-[#78716c] tabular-nums">L{item.lineInCorpus}</div>
                  </td>
                  <td className="px-3 py-2.5 align-top">
                    <div className="font-medium text-[#1c1917]">{item.title}</div>
                    <p className="mt-0.5 text-[#44403c]">{item.textSummary}</p>
                  </td>
                  <td className="px-3 py-2.5 align-top text-[#292524]">
                    <div className={item.hasDirectApplication ? 'font-medium text-[#1e3a5f]' : 'font-medium text-[#92400e]'}>
                      {item.contemporaryApplication}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 align-top text-[#44403c]">
                    <div>{item.nexusAndLimit}</div>
                    <div className="mt-1 font-mono text-[11px] text-[#78716c]">Roteiro: {item.route}</div>
                  </td>
                </tr>
              ))}
              {filteredMatrix.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-sm text-[#78716c]">
                    Nenhum tópico corresponde ao filtro aplicado.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </article>
  );
}
