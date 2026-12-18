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
      {/* Índice compacto de navegação pelas 14 seções */}
      <nav aria-label="Índice da exposição teórica (§§1–14)" className="border border-[#D8D0C0] bg-[#FFFEFA] p-3">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#52616A]">
          Navegação sequencial das 14 seções formais
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRAMANA_SECTIONS_DATA.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.anchor}`}
              className="border border-[#D8D0C0] bg-[#F6F3EB] px-2.5 py-1 text-xs font-medium text-[#252A2D] transition-colors hover:border-[#8A4935] hover:text-[#8A4935] whitespace-nowrap shrink-0"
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
          className="scroll-mt-24 border border-[#D8D0C0] bg-[#FFFEFA] p-5 sm:p-6 space-y-5"
        >
          <header className="border-b border-[#D8D0C0] pb-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold uppercase tracking-wide text-[#8A4935]">
                {sec.number} · Formalização matemática e estatística
              </div>
              <EpistemicMeta state={sec.epistemicState} genealogy={sec.genealogy} />
            </div>
            <h3 className="font-serif text-2xl font-semibold text-[#192E40]">
              {sec.number}. {sec.title}
            </h3>
            <p className="text-sm leading-relaxed text-[#252A2D]">{sec.summary}</p>
          </header>

          <div className="space-y-4">
            {sec.blocks.map((blk, idx) => (
              <div key={idx} className="space-y-2">
                {blk.subtitle ? (
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-[#192E40]">
                    {blk.subtitle}
                  </h4>
                ) : null}
                {blk.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="prose-measure text-sm leading-relaxed text-[#252A2D]">
                    {p}
                  </p>
                ))}
              </div>
            ))}
          </div>

          {sec.tables?.map((tbl, tIdx) => (
            <div key={tIdx} className="overflow-x-auto border border-[#D8D0C0] bg-[#F6F3EB]">
              <table className="w-full border-collapse text-left text-xs">
                <caption className="border-b border-[#D8D0C0] bg-[#E9E3D5] px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-[#252A2D]">
                  {tbl.caption}
                </caption>
                <thead>
                  <tr className="border-b border-[#D8D0C0] text-[11px] font-semibold text-[#52616A]">
                    {tbl.headers.map((h) => (
                      <th key={h} className="px-3 py-2 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8D0C0]">
                  {tbl.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="bg-[#FFFEFA]">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-3 py-2 align-top text-[#252A2D] ${
                            cIdx === 0 ? 'font-medium text-[#252A2D]' : ''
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

          <div className="flex flex-wrap items-center gap-2 border-t border-[#D8D0C0] pt-3">
            <span className="text-xs font-medium text-[#52616A]">Conexões com outras seções:</span>
            {sec.crossLinks.map((lnk) => (
              <button
                key={lnk.target + lnk.label}
                type="button"
                onClick={() => onJumpTarget(lnk.target)}
                className="inline-flex items-center gap-1 border border-[#D8D0C0] bg-[#F6F3EB] px-2.5 py-1 text-xs font-medium text-[#192E40] transition-colors hover:border-[#192E40] whitespace-nowrap shrink-0"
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
