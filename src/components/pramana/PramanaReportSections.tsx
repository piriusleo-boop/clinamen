import { ArrowUpRight } from 'lucide-react';
import { PRAMANA_SECTIONS_DATA } from '../../data/pramanaSectionsData';
import { EpistemicMeta } from '../EpistemicMeta';
import { PramanaFormulaCard } from './PramanaFormulaCard';

interface PramanaReportSectionsProps {
  onJumpTarget: (target: string) => void;
}

export function PramanaReportSections({ onJumpTarget }: PramanaReportSectionsProps) {
  return (
    <div className="space-y-8">
      {/* Índice horizontal compacto de salto rápido §§1–14 */}
      <nav aria-label="Índice das seções PRAMANA 5.1 (§§1–14)" className="border border-[#e2ddd3] bg-white p-3">
        <div className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#57534e]">
          Navegação Sequencial · RELATORIO_LUCRECIO_PRAMANA_5_1 (§§1–14)
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRAMANA_SECTIONS_DATA.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.anchor}`}
              className="border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1 font-mono text-xs text-[#1c1917] transition-colors hover:border-[#8c3b19] hover:text-[#8c3b19] whitespace-nowrap shrink-0"
            >
              {sec.number}
            </a>
          ))}
        </div>
      </nav>

      {PRAMANA_SECTIONS_DATA.map((sec) => (
        <section
          key={sec.id}
          id={sec.anchor}
          className="scroll-mt-24 border border-[#e2ddd3] bg-white p-5 sm:p-6 space-y-5"
        >
          <header className="border-b border-[#e2ddd3] pb-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
                {sec.number} · Relatório PRAMANA 5.1 ({sec.lineRange})
              </div>
              <EpistemicMeta state={sec.epistemicState} genealogy={sec.genealogy} />
            </div>
            <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
              {sec.number}. {sec.title}
            </h3>
            <p className="text-sm leading-relaxed text-[#44403c]">{sec.summary}</p>
          </header>

          <div className="space-y-4">
            {sec.blocks.map((blk, idx) => (
              <div key={idx} className="space-y-2">
                {blk.subtitle ? (
                  <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1e3a5f]">
                    {blk.subtitle}
                  </h4>
                ) : null}
                {blk.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="prose-measure text-sm leading-relaxed text-[#292524]">
                    {p}
                  </p>
                ))}
              </div>
            ))}
          </div>

          {sec.tables?.map((tbl, tIdx) => (
            <div key={tIdx} className="overflow-x-auto border border-[#e2ddd3] bg-[#fbf9f5]">
              <table className="w-full border-collapse text-left text-xs">
                <caption className="border-b border-[#e2ddd3] bg-[#f3efe7] px-3 py-2 text-left font-mono font-semibold uppercase text-[#1c1917]">
                  {tbl.caption}
                </caption>
                <thead>
                  <tr className="border-b border-[#e2ddd3] font-mono text-[#57534e]">
                    {tbl.headers.map((h) => (
                      <th key={h} className="px-3 py-2 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3]">
                  {tbl.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="bg-white">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-3 py-2 align-top text-[#292524] ${
                            cIdx === 0 ? 'font-medium text-[#1c1917]' : ''
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}

          {sec.formulas?.map((fm) => (
            <PramanaFormulaCard key={fm.id} formula={fm} onJumpTarget={onJumpTarget} />
          ))}

          <div className="flex flex-wrap items-center gap-2 border-t border-[#e2ddd3] pt-3">
            <span className="font-mono text-[11px] uppercase text-[#57534e]">Conexões cruzadas:</span>
            {sec.crossLinks.map((lnk) => (
              <button
                key={lnk.target + lnk.label}
                type="button"
                onClick={() => onJumpTarget(lnk.target)}
                className="inline-flex items-center gap-1 border border-[#d6d0c4] bg-[#faf7f1] px-2.5 py-1 font-mono text-[11px] text-[#1e3a5f] transition-colors hover:border-[#1e3a5f] whitespace-nowrap shrink-0"
              >
                <span>{lnk.label}</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
