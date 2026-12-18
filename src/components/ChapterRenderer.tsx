import { EpistemicMeta } from './EpistemicMeta';
import { MathFormula } from './MathFormula';
import type { MonographChapter } from '../data/chaptersData';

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
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#8c3b19]">
            {chapter.numberLabel}
          </span>
          <button
            type="button"
            onClick={() => onMarkVisited(chapter.id)}
            className="font-mono text-xs text-[#57534e] underline decoration-[#d6d0c4] underline-offset-4 transition-colors hover:text-[#1c1917]"
          >
            {isVisited ? 'Concluído na trilha de leitura' : 'Marcar como lido na trilha'}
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
          <h3 className="mb-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
            1. Pergunta Diretriz
          </h3>
          <p className="font-serif text-xl italic leading-snug text-[#1c1917]">
            {chapter.pergunta}
          </p>
        </section>

        <section aria-label="Fundamento textual">
          <h3 className="mb-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
            2. Fundamento Textual [O]
          </h3>
          <p>{chapter.fundamentoTextual}</p>
        </section>

        <section aria-label="Contexto histórico">
          <h3 className="mb-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
            3. Contexto Histórico [H]
          </h3>
          <p>{chapter.contextoHistorico}</p>
        </section>

        <section aria-label="Problema moderno">
          <h3 className="mb-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
            4. Problema Moderno [A]
          </h3>
          <p>{chapter.problemaModerno}</p>
        </section>

        <section aria-label="Nexo lógico explícito">
          <h3 className="mb-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
            5. Nexo Lógico Explícito [A/T]
          </h3>
          <p>{chapter.nexoLogico}</p>
        </section>

        <section aria-label="Formalização matemática e lógica" className="min-w-0">
          <h3 className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
            6. Formalização
          </h3>
          {chapter.formalizacoes.map((f, idx) => (
            <MathFormula
              key={idx}
              title={f.title}
              latex={f.latex}
              explanation={f.explanation}
            />
          ))}
        </section>

        <div className="grid min-w-0 gap-6 border-t border-b border-[#e2ddd3] py-5 md:grid-cols-2">
          <section aria-label="Exemplo">
            <h3 className="mb-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#1e3a5f]">
              7. Exemplo de Referência
            </h3>
            <p className="text-sm leading-relaxed text-[#292524]">{chapter.exemplo}</p>
          </section>

          <section aria-label="Contraexemplo">
            <h3 className="mb-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
              8. Contraexemplo / Bloqueio
            </h3>
            <p className="text-sm leading-relaxed text-[#292524]">{chapter.contraexemplo}</p>
          </section>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <section aria-label="Condições de validade">
            <h3 className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
              9. Condições de Validade
            </h3>
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
              {chapter.condicoesValidade.map((c, idx) => (
                <li key={idx}>{c}</li>
              ))}
            </ul>
          </section>

          <section aria-label="Limitações">
            <h3 className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
              10. Limitações Declaradas
            </h3>
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
              {chapter.limitacoes.map((l, idx) => (
                <li key={idx}>{l}</li>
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
                <caption className="border-b border-[#e2ddd3] bg-[#f3efe7] px-4 py-2.5 text-left font-mono text-xs font-semibold uppercase tracking-wider text-[#1c1917]">
                  {tbl.caption}
                </caption>
                <thead>
                  <tr className="border-b border-[#e2ddd3] bg-[#faf7f1] text-xs uppercase tracking-wider text-[#57534e]">
                    {tbl.headers.map((h, hIdx) => (
                      <th key={hIdx} scope="col" className="px-4 py-2.5 font-semibold">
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

      {/* 5 Áreas Setoriais Sintéticas (Capítulo 6) */}
      {chapter.policySectors && chapter.policySectors.length > 0 ? (
        <section className="mt-9" aria-label="Cinco áreas de políticas públicas e sociais">
          <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
            Cinco Modelos Setoriais Sintéticos de Avaliação (DAG + Comparador + Hipótese Rival)
          </h3>
          <div className="divide-y divide-[#e2ddd3] border border-[#e2ddd3] bg-white">
            {chapter.policySectors.map((ps, idx) => (
              <div key={idx} className="p-5">
                <h4 className="font-serif text-xl font-semibold text-[#1c1917]">{ps.sector}</h4>
                <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-mono text-[11px] uppercase text-[#78716c]">Intervenção (A)</dt>
                    <dd className="text-[#292524]">{ps.intervention}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] uppercase text-[#78716c]">População e Comparador</dt>
                    <dd className="text-[#292524]">
                      {ps.population} · <em>Comparador:</em> {ps.comparator}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] uppercase text-[#78716c]">Desfecho (Y) e DAG</dt>
                    <dd className="text-[#292524]">
                      {ps.outcome} · <span className="text-[#57534e]">{ps.dagSummary}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] uppercase text-[#8c3b19]">
                      Hipótese Alternativa e Limite
                    </dt>
                    <dd className="text-[#292524]">
                      {ps.alternativeHypothesis} — <strong>Limite:</strong> {ps.limit}
                    </dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* 20 Etapas Operacionais Completas (Capítulo 7) */}
      {chapter.operationalStages && chapter.operationalStages.length > 0 ? (
        <section className="mt-9" aria-label="Protocolo operacional em 20 etapas">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
              Protocolo Integral em 20 Etapas Operacionais (Entrada → Operação → Bloqueio → Retomada)
            </h3>
            <button
              type="button"
              onClick={() => onJumpToHash('#lab-k')}
              className="font-mono text-xs font-medium text-[#1e3a5f] underline underline-offset-4 hover:text-[#8c3b19]"
            >
              Abrir simulador de Checklist no Lab (k) →
            </button>
          </div>
          <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono uppercase text-[#1c1917]">
                  <th className="px-3 py-2.5">Etapa</th>
                  <th className="px-3 py-2.5">Entrada & Operação</th>
                  <th className="px-3 py-2.5">Saída & Nexo</th>
                  <th className="px-3 py-2.5">Pressuposto</th>
                  <th className="px-3 py-2.5">Bloqueio & Condição de Retomada</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2ddd3]">
                {chapter.operationalStages.map((st) => (
                  <tr key={st.stage} className="hover:bg-[#fbf9f5]">
                    <td className="px-3 py-2.5 align-top font-mono font-semibold text-[#1c1917] tabular-nums">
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
                      <div className="mt-0.5 italic text-[#57534e]">Nexo: {st.nexus}</div>
                    </td>
                    <td className="px-3 py-2.5 align-top text-[#44403c]">{st.assumption}</td>
                    <td className="px-3 py-2.5 align-top">
                      <div className="font-medium text-[#8c3b19]">Bloqueio: {st.blockCondition}</div>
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
          <h3 className="mb-1 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
            11. Referências do Corpus
          </h3>
          <ul className="list-disc space-y-1 pl-4">
            {chapter.referencias.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-1 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
            12. Relação com Capítulos Anteriores
          </h3>
          <p>{chapter.relacaoAnteriores}</p>
        </div>
      </footer>
    </article>
  );
}
