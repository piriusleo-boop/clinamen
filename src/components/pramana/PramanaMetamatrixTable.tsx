import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { PRAMANA_METAMATRIX_101 } from '../../data/generatedPramanaData';
import { EpistemicMeta } from '../EpistemicMeta';

interface PramanaMetamatrixTableProps {
  onJumpTarget: (target: string) => void;
}

const BOOK_COUNTS: { id: 'ALL' | 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI'; label: string }[] = [
  { id: 'ALL', label: 'Todos (101)' },
  { id: 'I', label: 'Livro I (14)' },
  { id: 'II', label: 'Livro II (13)' },
  { id: 'III', label: 'Livro III (14)' },
  { id: 'IV', label: 'Livro IV (18)' },
  { id: 'V', label: 'Livro V (23)' },
  { id: 'VI', label: 'Livro VI (19)' },
];

export function PramanaMetamatrixTable({ onJumpTarget }: PramanaMetamatrixTableProps) {
  const [bookFilter, setBookFilter] = useState<'ALL' | 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI'>('ALL');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRAMANA_METAMATRIX_101.filter((row) => {
      if (bookFilter !== 'ALL' && row.book !== bookFilter) return false;
      if (!q) return true;
      return (
        row.id.toLowerCase().includes(q) ||
        row.topicoTextualEPosicao.toLowerCase().includes(q) ||
        row.aplicacaoContemporanea.toLowerCase().includes(q) ||
        row.nexoELimite.toLowerCase().includes(q) ||
        row.roteiro.toLowerCase().includes(q)
      );
    });
  }, [bookFilter, query]);

  const handleRoteiroClick = (roteiroText: string) => {
    const secMatch = /§(\d+)/.exec(roteiroText);
    if (secMatch) {
      onJumpTarget(`#pramana-s${secMatch[1]}`);
    }
  };

  return (
    <section id="pramana-s12-table" className="space-y-4">
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
              §12 · Matriz Integral (L383–485)
            </span>
            <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
              Metamatriz Integral de Todos os 101 Tópicos Temáticos (I.01–VI.19)
            </h3>
          </div>
          <EpistemicMeta state="OBSERVADO" genealogy="Coluna textual OBSERVADO · Nexo [A/T]" />
        </div>

        <p className="text-xs leading-relaxed text-[#44403c]">
          Preservação literal e completa das 5 colunas originais de §12 sem omissões nem cortes. As referências{' '}
          <code className="font-mono">W001–W106</code> indicam rotas documentais candidatas no inventário §13 (não implicam uso integral como evidência).
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap gap-1.5">
            {BOOK_COUNTS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBookFilter(b.id)}
                className={`border px-2.5 py-1 font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
                  bookFilter === b.id
                    ? 'border-[#1e3a5f] bg-[#1e3a5f] font-semibold text-white'
                    : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#292524] hover:border-[#1e3a5f]'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          <div className="relative min-w-[230px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[#78716c]" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Filtrar os 101 tópicos da Metamatriz §12"
              placeholder="Filtrar ID, tema, aplicação ou W..."
              className="w-full border border-[#d6d0c4] bg-[#fbf9f5] py-1.5 pl-8 pr-2.5 text-xs text-[#1c1917] focus:border-[#1e3a5f] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
        <table className="w-full border-collapse text-left text-xs">
          <caption className="border-b border-[#e2ddd3] bg-[#f3efe7] px-3 py-2 text-left font-mono text-[11px] font-semibold uppercase text-[#1c1917] tabular-nums">
            Exibindo {filtered.length} de {PRAMANA_METAMATRIX_101.length} tópicos (I.01–VI.19)
          </caption>
          <thead>
            <tr className="border-b border-[#e2ddd3] bg-[#faf7f1] font-mono text-[#57534e]">
              <th className="px-3 py-2.5">ID</th>
              <th className="px-3 py-2.5">Tópico textual e posição em A01</th>
              <th className="px-3 py-2.5">Aplicação contemporânea</th>
              <th className="px-3 py-2.5">Nexo e limite</th>
              <th className="px-3 py-2.5">Roteiro</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e2ddd3]">
            {filtered.map((row) => (
              <tr key={row.id} className="hover:bg-[#fbf9f5]">
                <td className="px-3 py-2.5 align-top font-mono font-semibold text-[#8c3b19] whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onJumpTarget(`#livro-${row.book}`)}
                    title={`Ver Livro ${row.book} no Cap. 1`}
                    className="underline decoration-[#d6d0c4] underline-offset-2 hover:text-[#1e3a5f]"
                  >
                    {row.id}
                  </button>
                  <div className="mt-0.5 text-[10px] font-normal text-[#78716c] tabular-nums">
                    L{row.reportLine}
                  </div>
                </td>
                <td className="px-3 py-2.5 align-top text-[#1c1917]">{row.topicoTextualEPosicao}</td>
                <td className="px-3 py-2.5 align-top font-medium text-[#1e3a5f]">{row.aplicacaoContemporanea}</td>
                <td className="px-3 py-2.5 align-top text-[#292524]">{row.nexoELimite}</td>
                <td className="px-3 py-2.5 align-top font-mono text-[11px] whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleRoteiroClick(row.roteiro)}
                    className="text-[#1c1917] underline decoration-[#d6d0c4] underline-offset-2 hover:text-[#8c3b19]"
                  >
                    {row.roteiro}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
