import { useMemo, useState } from 'react';
import { BOOKS_OVERVIEW, METAMATRIX_101, type BookOverview } from '../data/booksData';
import { searchCorpusIndex, type SearchableEntry } from '../math/causalDagAndGate';
import { EpistemicMeta } from './EpistemicMeta';
import { FibonacciSpiralDivider, PlatonicSolidMedallion } from './HellenicGeometry';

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
      className="scroll-mt-24 border-b border-[#D8D0C0] pb-[55px] pt-[8px]"
    >
      <header className="observatory-entablature mb-[34px] space-y-[13px] p-[21px] sm:p-[26px]">
        <div className="flex items-start justify-between gap-[16px]">
          <div className="min-w-0 flex-1 space-y-[10px]">
            <div className="flex flex-wrap items-center justify-between gap-[13px]">
              <div className="flex items-center gap-[8px]">
                <span className="h-px w-[21px] bg-[#A38A55]" aria-hidden="true" />
                <span className="text-xs font-semibold tracking-[0.06em] text-[#29465B]">
                  Capítulo 1 · Livros I–VI e quadro integrado dos 101 tópicos
                </span>
              </div>
              <button
                type="button"
                onClick={() => onMarkVisited('cap-1')}
                className="text-xs font-medium text-[#52616A] underline decoration-[#A38A55] underline-offset-4 transition-colors hover:text-[#192E40]"
              >
                {isVisited ? 'Consultado neste percurso' : 'Marcar como consultado'}
              </button>
            </div>

            <h2
              id="cap-1-title"
              className="font-serif text-[30px] font-semibold leading-[1.15] tracking-tight text-[#192E40] sm:text-[36px]"
            >
              Os seis livros de <em>De rerum natura</em>
            </h2>
            <p className="prose-measure text-[15.5px] leading-relaxed text-[#52616A]">
              Separação explícita entre texto original de Lucrécio, contexto histórico e filosófico,
              interpretação epistemológica, aplicação metodológica contemporânea e vínculos de
              formalização matemática.
            </p>
          </div>
          <PlatonicSolidMedallion solid="tetrahedron" size={55} className="hidden sm:block" />
        </div>
        <EpistemicMeta
          state="OBSERVADO"
          genealogy="Edição Bosch 1976 (Valentí Fiol) · 101 subseções analisadas"
          extra={`${directCount} com aplicação metodológica direta · ${101 - directCount} sem transposição direta`}
        />
      </header>

      {/* Seletor editorial dos Livros I–VI (§21) */}
      <div
        className="mb-[21px] flex flex-wrap gap-[8px]"
        role="tablist"
        aria-label="Selecionar livro de De rerum natura"
      >
        {BOOKS_OVERVIEW.map((book) => {
          const active = book.id === activeBook;
          return (
            <button
              key={book.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveBook(book.id)}
              className={`border px-[14px] py-[8px] text-left text-sm transition-colors duration-150 whitespace-nowrap shrink-0 ${
                active
                  ? 'border-[#192E40] bg-[#192E40] font-medium text-[#FFFEFA]'
                  : 'border-[#D8D0C0] bg-[#FFFEFA] text-[#252A2D] hover:border-[#192E40] hover:bg-[#E9E3D5]'
              }`}
            >
              <span className="font-serif text-[16px] tracking-wide">{book.roman}</span>
              <span
                className={`ml-2 text-xs tabular-nums ${
                  active ? 'text-[#E9E3D5]' : 'text-[#52616A]'
                }`}
              >
                ({book.subsectionCount})
              </span>
            </button>
          );
        })}
      </div>

      {/* Edição clássica do Livro Selecionado com distinção rigorosa dos estratos (§21) */}
      <section
        id={`livro-${selectedBook.id}`}
        aria-label={`${selectedBook.roman}: ${selectedBook.title}`}
        className="observatory-plaque mb-[34px] p-[21px] sm:p-[34px]"
      >
        <div className="border-b border-[#D8D0C0] pb-[21px]">
          <div className="flex flex-wrap items-baseline justify-between gap-[13px]">
            <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#192E40]">
              {selectedBook.roman} — {selectedBook.title}
            </h3>
            <span className="text-xs text-[#52616A] tabular-nums">
              Edição de referência: {selectedBook.pdfRange} · {selectedBook.subsectionCount} subseções
            </span>
          </div>

          <blockquote className="mt-[21px] border-t border-b border-[#A38A55]/55 bg-[#F6F3EB] px-[21px] py-[16px]">
            <p className="prose-measure font-serif text-[19px] italic leading-relaxed text-[#192E40]" lang="la">
              “{selectedBook.latinAnchor}”
            </p>
            <footer className="mt-[8px] text-xs not-italic text-[#52616A]">
              Passagem original em latim · Referência: {selectedBook.latinLocator}
            </footer>
          </blockquote>
        </div>

        <div className="mt-[21px] grid gap-[21px] md:grid-cols-2">
          <div className="border-b border-[#D8D0C0]/60 pb-[13px] md:border-b-0 md:pb-0">
            <h4 className="mb-[6px] text-xs font-semibold tracking-[0.04em] text-[#192E40]">
              1. Texto original de Lucrécio
            </h4>
            <p className="text-sm leading-[1.7] text-[#252A2D]">{selectedBook.stratumAncient}</p>
          </div>
          <div className="border-b border-[#D8D0C0]/60 pb-[13px] md:border-b-0 md:pb-0">
            <h4 className="mb-[6px] text-xs font-semibold tracking-[0.04em] text-[#29465B]">
              2. Contexto histórico e filosófico
            </h4>
            <p className="text-sm leading-[1.7] text-[#252A2D]">{selectedBook.stratumHistoricalSemantic}</p>
          </div>
          <div className="border-b border-[#D8D0C0]/60 pb-[13px] md:border-b-0 md:pb-0">
            <h4 className="mb-[6px] text-xs font-semibold tracking-[0.04em] text-[#52616A]">
              3. Interpretação epistemológica
            </h4>
            <p className="text-sm leading-[1.7] text-[#252A2D]">{selectedBook.stratumAcademicComment}</p>
          </div>
          <div>
            <h4 className="mb-[6px] text-xs font-semibold tracking-[0.04em] text-[#8A4935]">
              4. Aplicação metodológica contemporânea e formalização
            </h4>
            <p className="text-sm leading-[1.7] text-[#252A2D]">{selectedBook.stratumContemporaryAdaptation}</p>
            <p className="mt-[8px] text-xs leading-relaxed text-[#52616A]">
              <strong className="text-[#8A4935]">Limite de transposição:</strong> {selectedBook.scopeLimit}
            </p>
          </div>
        </div>
      </section>

      <FibonacciSpiralDivider className="my-[21px]" />

      {/* Quadro Integrado dos 101 Tópicos */}
      <section aria-labelledby="metamatriz-title">
        <div className="mb-[16px] flex flex-col justify-between gap-[13px] border-b border-[#D8D0C0] pb-[13px] lg:flex-row lg:items-end">
          <div>
            <h3 id="metamatriz-title" className="font-serif text-[24px] font-semibold text-[#192E40]">
              Quadro integrado dos 101 tópicos temáticos (I.01–VI.19)
            </h3>
            <p className="prose-measure mt-[5px] text-sm text-[#52616A]">
              Cada tópico apresenta a referência textual observada na edição crítica, sua eventual
              aplicação metodológica contemporânea e o limite de validade, sinalizando quando não há
              transposição direta.
            </p>
          </div>
          <div className="text-xs text-[#52616A] tabular-nums">
            Exibindo {filteredMatrix.length} de {METAMATRIX_101.length} tópicos
          </div>
        </div>

        {/* Controles do quadro */}
        <div className="mb-[16px] flex flex-wrap items-center gap-[13px]">
          <label className="sr-only" htmlFor="metamatrix-search">
            Filtrar quadro de tópicos por palavra-chave
          </label>
          <input
            id="metamatrix-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar 101 tópicos (ex.: clinamen, torres, VI.11, peste)..."
            className="w-full border border-[#D8D0C0] bg-[#FFFEFA] px-[13px] py-[8px] text-sm text-[#252A2D] placeholder:text-[#52616A] focus:border-[#192E40] focus:outline-none sm:w-80"
          />

          <div className="flex flex-wrap items-center gap-[5px]">
            {(['ALL', 'I', 'II', 'III', 'IV', 'V', 'VI'] as const).map((bk) => (
              <button
                key={bk}
                type="button"
                onClick={() => setMatrixFilterBook(bk)}
                className={`border px-[10px] py-[6px] text-xs font-medium transition-colors duration-150 ${
                  matrixFilterBook === bk
                    ? 'border-[#192E40] bg-[#192E40] text-[#FFFEFA]'
                    : 'border-[#D8D0C0] bg-[#FFFEFA] text-[#252A2D] hover:border-[#192E40] hover:bg-[#E9E3D5]'
                }`}
              >
                {bk === 'ALL' ? 'Todos (101)' : `Livro ${bk}`}
              </button>
            ))}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#252A2D]">
            <input
              type="checkbox"
              checked={onlyDirectApp}
              onChange={(e) => setOnlyDirectApp(e.target.checked)}
              className="h-4 w-4 accent-[#192E40]"
            />
            <span>Mostrar apenas tópicos com aplicação metodológica direta</span>
          </label>
        </div>

        <div className="observatory-table-scroll max-h-[560px] overflow-y-auto border border-[#D8D0C0]">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead className="sticky top-0 z-10 border-b border-[#D8D0C0] bg-[#E9E3D5] font-semibold text-[#192E40]">
              <tr>
                <th scope="col" className="px-[13px] py-[10px]">Referência bibliográfica</th>
                <th scope="col" className="px-[13px] py-[10px]">Texto original de Lucrécio</th>
                <th scope="col" className="px-[13px] py-[10px]">Aplicação metodológica contemporânea</th>
                <th scope="col" className="px-[13px] py-[10px]">Interpretação, limite e formalização</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D0C0]">
              {filteredMatrix.map((item) => (
                <tr key={item.id} className="hover:bg-[#F6F3EB]/65">
                  <td className="px-[13px] py-[10px] align-top whitespace-nowrap tabular-nums">
                    <div className="font-semibold text-[#192E40]">{item.id}</div>
                    <div className="text-[11px] text-[#52616A]">{item.pdfRange}</div>
                  </td>
                  <td className="px-[13px] py-[10px] align-top">
                    <div className="font-medium text-[#192E40]">{item.title}</div>
                    <p className="mt-0.5 text-[#252A2D]">{item.textSummary}</p>
                  </td>
                  <td className="px-[13px] py-[10px] align-top text-[#252A2D]">
                    <div className={item.hasDirectApplication ? 'font-medium text-[#192E40]' : 'font-medium text-[#80521E]'}>
                      {item.contemporaryApplication}
                    </div>
                  </td>
                  <td className="px-[13px] py-[10px] align-top text-[#252A2D]">
                    <div>{item.nexusAndLimit}</div>
                    <div className="mt-1 text-[11px] text-[#52616A]">Correspondência formal: {item.route}</div>
                  </td>
                </tr>
              ))}
              {filteredMatrix.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-[16px] py-[34px] text-center text-sm text-[#52616A]">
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
