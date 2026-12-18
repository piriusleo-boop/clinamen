import { EpistemicMeta } from './EpistemicMeta';
import { MathFormula } from './MathFormula';
import type { MonographChapter } from '../data/chaptersData';
import { sanitizeScientificProse } from '../utils/scientificPresentation';

interface ChapterRendererProps {
  chapter: MonographChapter;
  isVisited: boolean;
  onMarkVisited: (id: string) => void;
  onJumpToHash: (hash: string) => void;
}

export function ChapterRenderer({
  chapter,
  isVisited,
  onMarkVisited,
  onJumpToHash,
}: ChapterRendererProps) {
  return (
    <article
      id={chapter.id}
      aria-labelledby={`${chapter.id}-title`}
      className="scroll-mt-24 border-b border-[#e2ddd3] pb-14 pt-2"
    >
      <header className="mb-8 space-y-3 border-b border-[#e2ddd3] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold tracking-wide text-[#8c3b19] uppercase">
            {chapter.numberLabel}
          </span>
          <button
            type="button"
            onClick={() => onMarkVisited(chapter.id)}
            className="text-xs font-medium text-[#57534e] underline decoration-[#d6d0c4] underline-offset-4 transition-colors hover:text-[#1c1917]"
          >
            {isVisited ? 'Consultado neste percurso' : 'Marcar como consultado'}
          </button>
        </div>

        <h2
          id={`${chapter.id}-title`}
          className="font-serif text-3xl font-semibold tracking-tight text-[#1c1917] sm:text-4xl"
        >
          {chapter.title}
        </h2>
        <p className="text-base text-[#57534e]">{chapter.subtitle}</p>
        <EpistemicMeta state={chapter.epistemicState} genealogy={chapter.genealogyTag} />
      </header>

      <div className="prose-measure w-full min-w-0 space-y-7 text-[15.5px] leading-[1.72] text-[#292524]">
        <section aria-label="Pergunta diretriz">
          <h3 className="mb-1.5 text-xs font-semibold tracking-wide text-[#57534e] uppercase">
            1. Pergunta diretriz
          </h3>
          <p className="font-serif text-xl italic leading-snug text-[#1c1917]">
            {chapter.pergunta}
          </p>
        </section>

        <section aria-label="Texto de referência">
          <h3 className="mb-1.5 text-xs font-semibold tracking-wide text-[#57534e] uppercase">
            2. Fundamento textual
          </h3>
          <p>{sanitizeScientificProse(chapter.fundamentoTextual)}</p>
        </section>

        <section aria-label="Contexto histórico e filosófico">
          <h3 className="mb-1.5 text-xs font-semibold tracking-wide text-[#57534e] uppercase">
            3. Contexto histórico e filosófico
          </h3>
          <p>{sanitizeScientificProse(chapter.contextoHistorico)}</p>
        </section>

        <section aria-label="Problema metodológico contemporâneo">
          <h3 className="mb-1.5 text-xs font-semibold tracking-wide text-[#57534e] uppercase">
            4. Problema metodológico contemporâneo
          </h3>
          <p>{sanitizeScientificProse(chapter.problemaModerno)}</p>
        </section>

        <section aria-label="Relação lógica e conceitual">
          <h3 className="mb-1.5 text-xs font-semibold tracking-wide text-[#57534e] uppercase">
            5. Relação lógica e conceitual
          </h3>
          <p>{sanitizeScientificProse(chapter.nexoLogico)}</p>
        </section>

        <section aria-label="Formalização matemática e lógica" className="min-w-0">
          <h3 className="mb-2 text-xs font-semibold tracking-wide text-[#57534e] uppercase">
            6. Formalização matemática e lógica
          </h3>
          {chapter.formalizacoes.map((f, idx) => (
            <MathFormula
              key={idx}
              title={sanitizeScientificProse(f.title)}
              latex={f.latex.replace(/Bloqueio localizado do claim/g, 'Bloqueio localizado da afirmação')}
              explanation={sanitizeScientificProse(f.explanation)}
            />
          ))}
        </section>

        <div className="grid min-w-0 gap-6 border-t border-b border-[#e2ddd3] py-5 md:grid-cols-2">
          <section aria-label="Exemplo de referência">
            <h3 className="mb-1.5 text-xs font-semibold tracking-wide text-[#1e3a5f] uppercase">
              7. Exemplo de referência
            </h3>
            <p className="text-sm leading-relaxed text-[#292524]">{sanitizeScientificProse(chapter.exemplo)}</p>
          </section>

          <section aria-label="Contraexemplo e limite de inferência">
            <h3 className="mb-1.5 text-xs font-semibold tracking-wide text-[#8c3b19] uppercase">
              8. Contraexemplo e limite de inferência
            </h3>
            <p className="text-sm leading-relaxed text-[#292524]">{sanitizeScientificProse(chapter.contraexemplo)}</p>
          </section>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <section aria-label="Condições de validade">
            <h3 className="mb-2 text-xs font-semibold tracking-wide text-[#57534e] uppercase">
              9. Condições de validade
            </h3>
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
              {chapter.condicoesValidade.map((c, idx) => (
                <li key={idx}>{sanitizeScientificProse(c)}</li>
              ))}
            </ul>
          </section>

          <section aria-label="Limitações declaradas">
            <h3 className="mb-2 text-xs font-semibold tracking-wide text-[#57534e] uppercase">
              10. Limitações declaradas
            </h3>
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
              {chapter.limitacoes.map((l, idx) => (
                <li key={idx}>{sanitizeScientificProse(l)}</li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Tabelas estruturadas de apoio do capítulo */}
      {chapter.tables && chapter.tables.length > 0 ? (
        <div className="mt-8 space-y-8">
          {chapter.tables.map((tbl, tIdx) => (
            <div key={tIdx} className="overflow-x-auto border border-[#e2ddd3] bg-white">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="border-b border-[#e2ddd3] bg-[#f3efe7] px-4 py-2.5 text-left text-xs font-semibold text-[#1c1917]">
                  {tbl.caption}
                </caption>
                <thead>
                  <tr className="border-b border-[#e2ddd3] bg-[#faf7f1] text-xs font-semibold text-[#57534e]">
                    {tbl.headers.map((h, hIdx) => (
                      <th key={hIdx} scope="col" className="px-4 py-2.5">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3]">
                  {tbl.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-[#fbf9f5]">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-4 py-2.5 align-top tabular-nums ${
                            cIdx === 0 ? 'font-medium text-[#1c1917]' : 'text-[#44403c]'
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
        </div>
      ) : null}

      {/* Cinco modelos setoriais de avaliação (Capítulo 6) */}
      {chapter.policySectors && chapter.policySectors.length > 0 ? (
        <section className="mt-9" aria-label="Cinco áreas de políticas públicas e sociais">
          <h3 className="mb-3 text-xs font-semibold tracking-wide text-[#57534e] uppercase">
            Cinco modelos setoriais de avaliação (diagrama causal, comparador e hipótese alternativa)
          </h3>
          <div className="divide-y divide-[#e2ddd3] border border-[#e2ddd3] bg-white">
            {chapter.policySectors.map((ps, idx) => (
              <div key={idx} className="p-5">
                <h4 className="font-serif text-xl font-semibold text-[#1c1917]">{ps.sector}</h4>
                <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-semibold text-[#78716c]">Intervenção (A)</dt>
                    <dd className="text-[#292524]">{ps.intervention}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-[#78716c]">População e comparador</dt>
                    <dd className="text-[#292524]">
                      {ps.population} · <em>Comparador:</em> {ps.comparator}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-[#78716c]">Desfecho (Y) e diagrama causal</dt>
                    <dd className="text-[#292524]">
                      {ps.outcome} · <span className="text-[#57534e]">{ps.dagSummary}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-[#8c3b19]">
                      Hipótese alternativa e limitação
                    </dt>
                    <dd className="text-[#292524]">
                      {ps.alternativeHypothesis} — <strong>Limitação:</strong> {ps.limit}
                    </dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Sequência de procedimentos em 20 etapas (Capítulo 7) */}
      {chapter.operationalStages && chapter.operationalStages.length > 0 ? (
        <section className="mt-9" aria-label="Sequência de procedimentos em 20 etapas">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold tracking-wide text-[#57534e] uppercase">
              Sequência de procedimentos em 20 etapas (dados de entrada, operação, interrupção e retomada)
            </h3>
            <button
              type="button"
              onClick={() => onJumpToHash('#lab-k')}
              className="text-xs font-medium text-[#1e3a5f] underline underline-offset-4 hover:text-[#8c3b19]"
            >
              Abrir verificador de condições no laboratório (k) →
            </button>
          </div>
          <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-semibold text-[#1c1917]">
                  <th className="px-3 py-2.5">Etapa</th>
                  <th className="px-3 py-2.5">Dados de entrada e operação</th>
                  <th className="px-3 py-2.5">Resultado e vínculo analítico</th>
                  <th className="px-3 py-2.5">Pressuposto</th>
                  <th className="px-3 py-2.5">Condição de interrupção e retomada</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2ddd3]">
                {chapter.operationalStages.map((st) => (
                  <tr key={st.stage} className="hover:bg-[#fbf9f5]">
                    <td className="px-3 py-2.5 align-top font-semibold text-[#1c1917] tabular-nums">
                      {String(st.stage).padStart(2, '0')}. {st.name}
                    </td>
                    <td className="px-3 py-2.5 align-top text-[#292524]">
                      <div>
                        <span className="font-medium">Entrada:</span> {st.input}
                      </div>
                      <div className="mt-0.5 text-[#57534e]">{st.operation}</div>
                    </td>
                    <td className="px-3 py-2.5 align-top text-[#292524]">
                      <div>{st.output}</div>
                      <div className="mt-0.5 italic text-[#57534e]">Vínculo: {st.nexus}</div>
                    </td>
                    <td className="px-3 py-2.5 align-top text-[#44403c]">{st.assumption}</td>
                    <td className="px-3 py-2.5 align-top">
                      <div className="font-medium text-[#8c3b19]">Interrupção: {st.blockCondition}</div>
                      <div className="mt-0.5 text-[#1e3a5f]">Retomada: {st.resumeCondition}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <footer className="prose-measure mt-8 grid gap-4 border-t border-[#e2ddd3] pt-5 text-sm text-[#57534e] sm:grid-cols-2">
        <div>
          <h3 className="mb-1 text-xs font-semibold tracking-wide text-[#57534e] uppercase">
            11. Referências documentais
          </h3>
          <ul className="list-disc space-y-1 pl-4">
            {chapter.referencias.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-1 text-xs font-semibold tracking-wide text-[#57534e] uppercase">
            12. Articulação com os capítulos anteriores
          </h3>
          <p>{chapter.relacaoAnteriores}</p>
        </div>
      </footer>
    </article>
  );
}
