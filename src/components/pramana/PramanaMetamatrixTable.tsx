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
      <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide text-[#8A4935]">
              Quadro integrado de análise · 101 tópicos temáticos
            </span>
            <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#192E40]">
              Quadro integrado dos 101 tópicos de <em>De rerum natura</em> (I.01–VI.19)
            </h3>
          </div>
          <EpistemicMeta state="OBSERVADO" genealogy="Correspondência entre texto clássico e aplicação contemporânea" />
        </div>

        <p className="text-xs leading-relaxed text-[#252A2D]">
          Preserva integralmente as cinco colunas de análise temática sem cortes nem omissões. Os códigos de referência
          W001–W106 remetem às fontes bibliográficas candidatas catalogadas na aba de apêndices.
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap gap-1.5">
            {BOOK_COUNTS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBookFilter(b.id)}
                className={`border px-2.5 py-1 text-xs transition-colors whitespace-nowrap shrink-0 ${
                  bookFilter === b.id
                    ? 'border-[#192E40] bg-[#192E40] font-semibold text-[#FFFEFA]'
                    : 'border-[#D8D0C0] bg-[#F6F3EB] text-[#252A2D] hover:border-[#192E40]'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          <div className="relative min-w-[230px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[#52616A]" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Filtrar os 101 tópicos do quadro integrado de análise"
              placeholder="Filtrar código, tema ou aplicação..."
              className="w-full border border-[#D8D0C0] bg-[#F6F3EB] py-1.5 pl-8 pr-2.5 text-xs text-[#252A2D] focus:border-[#192E40] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto border border-[#D8D0C0] bg-[#FFFEFA]">
        <table className="w-full border-collapse text-left text-xs">
          <caption className="border-b border-[#D8D0C0] bg-[#E9E3D5] px-3 py-2 text-left text-xs font-semibold text-[#252A2D] tabular-nums">
            Exibindo {filtered.length} de {PRAMANA_METAMATRIX_101.length} tópicos (I.01–VI.19)
          </caption>
          <thead>
            <tr className="border-b border-[#D8D0C0] bg-[#F6F3EB] text-[11px] font-semibold text-[#52616A]">
              <th className="px-3 py-2.5">Código</th>
              <th className="px-3 py-2.5">Tópico textual e localização</th>
              <th className="px-3 py-2.5">Aplicação contemporânea</th>
              <th className="px-3 py-2.5">Nexo e limite</th>
              <th className="px-3 py-2.5">Seção vinculada</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D8D0C0]">
            {filtered.map((row) => (
              <tr key={row.id} className="hover:bg-[#F6F3EB]">
                <td className="px-3 py-2.5 align-top font-semibold text-[#8A4935] whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onJumpTarget(`#livro-${row.book}`)}
                    title={`Consultar Livro ${row.book}`}
                    className="underline decoration-[#D8D0C0] underline-offset-2 hover:text-[#192E40]"
                  >
                    {row.id}
                  </button>
                </td>
                <td className="px-3 py-2.5 align-top text-[#252A2D]">{row.topicoTextualEPosicao}</td>
                <td className="px-3 py-2.5 align-top font-medium text-[#192E40]">{row.aplicacaoContemporanea}</td>
                <td className="px-3 py-2.5 align-top text-[#252A2D]">{row.nexoELimite}</td>
                <td className="px-3 py-2.5 align-top text-xs whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleRoteiroClick(row.roteiro)}
                    className="text-[#252A2D] underline decoration-[#D8D0C0] underline-offset-2 hover:text-[#8A4935]"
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
