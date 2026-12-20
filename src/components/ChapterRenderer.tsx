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
      className="scroll-mt-24 border-b border-[#D8D0C0] pb-[55px] pt-[8px]"
    >
      <header className="observatory-entablature mb-[34px] space-y-[13px] p-[21px] sm:p-[26px]">
        <div className="flex flex-wrap items-center justify-between gap-[13px]">
          <div className="flex items-center gap-[8px]">
            <span className="h-px w-[21px] bg-[#A38A55]" aria-hidden="true" />
            <span className="text-xs font-semibold tracking-[0.06em] text-[#29465B]">
              {chapter.numberLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onMarkVisited(chapter.id)}
            className="text-xs font-medium text-[#52616A] underline decoration-[#A38A55] underline-offset-4 transition-colors hover:text-[#192E40]"
          >
            {isVisited ? 'Consultado neste percurso' : 'Marcar como consultado'}
          </button>
        </div>

        <h2
          id={`${chapter.id}-title`}
          className="font-serif text-[30px] font-semibold leading-[1.15] tracking-tight text-[#192E40] sm:text-[36px]"
        >
          {chapter.title}
        </h2>
        <p className="prose-measure text-[15.5px] leading-relaxed text-[#52616A]">{chapter.subtitle}</p>
        <EpistemicMeta state={chapter.epistemicState} genealogy={chapter.genealogyTag} />
      </header>

      <div className="prose-measure w-full min-w-0 space-y-[26px] text-left text-[15.5px] leading-[1.74] text-[#252A2D]">
        <section aria-label="Pergunta diretriz">
          <h3 className="mb-[5px] text-xs font-semibold tracking-[0.04em] text-[#52616A]">
            1. Pergunta diretriz
          </h3>
          <p className="font-serif text-[22px] italic leading-snug text-[#192E40]">
            {chapter.pergunta}
          </p>
        </section>

        <section aria-label="Texto de referência">
          <h3 className="mb-[5px] text-xs font-semibold tracking-[0.04em] text-[#52616A]">
            2. Fundamento textual
          </h3>
          <p>{sanitizeScientificProse(chapter.fundamentoTextual)}</p>
        </section>

        <section aria-label="Contexto histórico e filosófico">
          <h3 className="mb-[5px] text-xs font-semibold tracking-[0.04em] text-[#52616A]">
            3. Contexto histórico e filosófico
          </h3>
          <p>{sanitizeScientificProse(chapter.contextoHistorico)}</p>
        </section>

        <section aria-label="Problema metodológico contemporâneo">
          <h3 className="mb-[5px] text-xs font-semibold tracking-[0.04em] text-[#52616A]">
            4. Problema metodológico contemporâneo
          </h3>
          <p>{sanitizeScientificProse(chapter.problemaModerno)}</p>
        </section>

        <section aria-label="Relação lógica e conceitual">
          <h3 className="mb-[5px] text-xs font-semibold tracking-[0.04em] text-[#52616A]">
            5. Relação lógica e conceitual
          </h3>
          <p>{sanitizeScientificProse(chapter.nexoLogico)}</p>
        </section>

        <section aria-label="Formalização matemática e lógica" className="min-w-0">
          <h3 className="mb-[8px] text-xs font-semibold tracking-[0.04em] text-[#52616A]">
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

        <div className="grid min-w-0 gap-[21px] border-t border-b border-[#D8D0C0] py-[21px] md:grid-cols-2">
          <section aria-label="Exemplo de referência">
            <h3 className="mb-[5px] text-xs font-semibold tracking-[0.04em] text-[#192E40]">
              7. Exemplo de referência
            </h3>
            <p className="text-sm leading-relaxed text-[#252A2D]">{sanitizeScientificProse(chapter.exemplo)}</p>
          </section>

          <section aria-label="Contraexemplo e limite de inferência">
            <h3 className="mb-[5px] text-xs font-semibold tracking-[0.04em] text-[#8A4935]">
              8. Contraexemplo e limite de inferência
            </h3>
            <p className="text-sm leading-relaxed text-[#252A2D]">{sanitizeScientificProse(chapter.contraexemplo)}</p>
          </section>
        </div>

        <div className="grid gap-[21px] md:grid-cols-2">
          <section aria-label="Condições de validade">
            <h3 className="mb-[8px] text-xs font-semibold tracking-[0.04em] text-[#29465B]">
              9. Condições de validade
            </h3>
            <ul className="list-disc space-y-[6px] pl-5 text-sm leading-relaxed">
              {chapter.condicoesValidade.map((c, idx) => (
                <li key={idx}>{sanitizeScientificProse(c)}</li>
              ))}
            </ul>
          </section>

          <section aria-label="Limitações declaradas">
            <h3 className="mb-[8px] text-xs font-semibold tracking-[0.04em] text-[#8A4935]">
              10. Limitações declaradas
            </h3>
            <ul className="list-disc space-y-[6px] pl-5 text-sm leading-relaxed">
              {chapter.limitacoes.map((l, idx) => (
                <li key={idx}>{sanitizeScientificProse(l)}</li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Tabelas estruturadas de apoio do capítulo */}
      {chapter.tables && chapter.tables.length > 0 ? (
        <div className="mt-[34px] space-y-[21px]">
          {chapter.tables.map((tbl, tIdx) => (
            <div key={tIdx} className="observatory-table-scroll border border-[#D8D0C0]">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="border-b border-[#D8D0C0] bg-[#E9E3D5] px-[16px] py-[10px] text-left text-xs font-semibold text-[#192E40]">
                  {tbl.caption}
                </caption>
                <thead>
                  <tr className="border-b border-[#D8D0C0] bg-[#F6F3EB] text-xs font-semibold text-[#29465B]">
                    {tbl.headers.map((h, hIdx) => (
                      <th key={hIdx} scope="col" className="px-[16px] py-[10px]">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8D0C0]">
                  {tbl.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-[#F6F3EB]/65">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-[16px] py-[10px] align-top tabular-nums ${
                            cIdx === 0 ? 'font-medium text-[#192E40]' : 'text-[#252A2D]'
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
        <section className="mt-[34px]" aria-label="Cinco áreas de políticas públicas e sociais">
          <h3 className="mb-[13px] text-xs font-semibold tracking-[0.04em] text-[#29465B]">
            Cinco modelos setoriais de avaliação (diagrama causal, comparador e hipótese alternativa)
          </h3>
          <div className="divide-y divide-[#D8D0C0] border border-[#D8D0C0] bg-[#FFFEFA]">
            {chapter.policySectors.map((ps, idx) => (
              <div key={idx} className="p-[21px]">
                <h4 className="font-serif text-[22px] font-semibold text-[#192E40]">{ps.sector}</h4>
                <dl className="mt-[13px] grid gap-x-[21px] gap-y-[8px] text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-semibold text-[#52616A]">Intervenção (A)</dt>
                    <dd className="text-[#252A2D]">{ps.intervention}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-[#52616A]">População e comparador</dt>
                    <dd className="text-[#252A2D]">
                      {ps.population} · <em>Comparador:</em> {ps.comparator}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-[#52616A]">Desfecho (Y) e diagrama causal</dt>
                    <dd className="text-[#252A2D]">
                      {ps.outcome} · <span className="text-[#52616A]">{ps.dagSummary}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-[#8A4935]">
                      Hipótese alternativa e limitação
                    </dt>
                    <dd className="text-[#252A2D]">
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
        <section className="mt-[34px]" aria-label="Sequência de procedimentos em 20 etapas">
          <div className="mb-[13px] flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold tracking-[0.04em] text-[#29465B]">
              Sequência de procedimentos em 20 etapas (dados de entrada, operação, interrupção e retomada)
            </h3>
            <button
              type="button"
              onClick={() => onJumpToHash('#lab-k')}
              className="text-xs font-medium text-[#192E40] underline decoration-[#A38A55] underline-offset-4 hover:text-[#29465B]"
            >
              Abrir verificador de condições no laboratório (k) →
            </button>
          </div>
          <div className="observatory-table-scroll border border-[#D8D0C0]">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#D8D0C0] bg-[#E9E3D5] font-semibold text-[#192E40]">
                  <th className="px-[13px] py-[10px]">Etapa</th>
                  <th className="px-[13px] py-[10px]">Dados de entrada e operação</th>
                  <th className="px-[13px] py-[10px]">Resultado e vínculo analítico</th>
                  <th className="px-[13px] py-[10px]">Pressuposto</th>
                  <th className="px-[13px] py-[10px]">Condição de interrupção e retomada</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8D0C0]">
                {chapter.operationalStages.map((st) => (
                  <tr key={st.stage} className="hover:bg-[#F6F3EB]/65">
                    <td className="px-[13px] py-[10px] align-top font-semibold text-[#192E40] tabular-nums">
                      {String(st.stage).padStart(2, '0')}. {st.name}
                    </td>
                    <td className="px-[13px] py-[10px] align-top text-[#252A2D]">
                      <div>
                        <span className="font-medium">Entrada:</span> {st.input}
                      </div>
                      <div className="mt-0.5 text-[#52616A]">{st.operation}</div>
                    </td>
                    <td className="px-[13px] py-[10px] align-top text-[#252A2D]">
                      <div>{st.output}</div>
                      <div className="mt-0.5 italic text-[#52616A]">Vínculo: {st.nexus}</div>
                    </td>
                    <td className="px-[13px] py-[10px] align-top text-[#252A2D]">{st.assumption}</td>
                    <td className="px-[13px] py-[10px] align-top">
                      <div className="font-medium text-[#8A4935]">Interrupção: {st.blockCondition}</div>
                      <div className="mt-0.5 text-[#192E40]">Retomada: {st.resumeCondition}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <footer className="prose-measure mt-[34px] grid gap-[21px] border-t border-[#D8D0C0] pt-[21px] text-sm text-[#52616A] sm:grid-cols-2">
        <div>
          <h3 className="mb-[5px] text-xs font-semibold tracking-[0.04em] text-[#29465B]">
            11. Referências documentais
          </h3>
          <ul className="list-disc space-y-1 pl-4">
            {chapter.referencias.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-[5px] text-xs font-semibold tracking-[0.04em] text-[#29465B]">
            12. Articulação com os capítulos anteriores
          </h3>
          <p>{chapter.relacaoAnteriores}</p>
        </div>
      </footer>
    </article>
  );
}
