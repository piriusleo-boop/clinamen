import {
  ACCESS_RECORDS_SUMMARY,
  AUDITORIA_A_L,
  ISSUE_CODES_CATALOG,
} from '../data/auditAndGlossaryData';
import {
  CORPUS_INGESTION_METADATA,
  GENERATED_CORPUS_FILES,
  GENERATED_EXTERNAL_HOSTS,
} from '../data/generatedCorpusManifest';
import { CORPUS_COVERAGE_MATRIX, EXTENDED_CLAIM_LEDGER } from '../data/coverageMatrixData';
import { CLINAMEN_ISSUE_CODES } from '../data/clinamenData';
import { EpistemicMeta } from './EpistemicMeta';
import {
  formatCoverageStatusLabel,
  formatEpistemicLabel,
  formatIssueCodeLabel,
  sanitizeScientificProse,
} from '../utils/scientificPresentation';

interface AuditSectionProps {
  isVisited: boolean;
  onMarkVisited: (id: string) => void;
}

export function AuditSection({ isVisited, onMarkVisited }: AuditSectionProps) {
  const topHosts = GENERATED_EXTERNAL_HOSTS.slice(0, 12);

  return (
    <article
      id="auditoria"
      aria-labelledby="auditoria-title"
      className="scroll-mt-24 pb-16 pt-2"
    >
      <header className="mb-8 space-y-3 border-b border-[#e2ddd3] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#8c3b19]">
            Proveniência documental, falseabilidade e limites declarados
          </span>
          <button
            type="button"
            onClick={() => onMarkVisited('auditoria')}
            className="text-xs text-[#57534e] underline decoration-[#d6d0c4] underline-offset-4 transition-colors hover:text-[#1c1917]"
          >
            {isVisited ? 'Seção marcada como lida' : 'Marcar como lida'}
          </button>
        </div>

        <h2
          id="auditoria-title"
          className="font-serif text-3xl font-semibold tracking-tight text-[#1c1917] sm:text-4xl"
        >
          Evidências e validação científica
        </h2>
        <p className="text-base text-[#57534e]">
          Consolidação das fontes consultadas, cobertura temática dos documentos, proposições com critérios de
          refutação, referências externas ainda não consultadas e critérios de revisão humana qualificada.
        </p>
        <EpistemicMeta
          state="OBSERVADO"
          genealogy="Inventário documental verificado · análise em andamento com pendências empíricas declaradas"
          extra="Revisão humana qualificada obrigatória antes de decisões práticas"
        />
      </header>

      {/* Escopo científico e limitações declaradas */}
      <section className="mb-8 grid gap-4 md:grid-cols-2" aria-label="Escopo científico e limites declarados">
        <div className="border border-[#e2ddd3] bg-white p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[#8c3b19]">
            Escopo das evidências e ausência de certificação global
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#292524]">
            Este ambiente aplica o princípio de não concluir sem evidências suficientes e não atribui certificação
            empírica a hipóteses ainda não testadas. {CORPUS_INGESTION_METADATA.linesVsVersesNote} As{' '}
            {CORPUS_INGESTION_METADATA.totalDistinctExternalUrls.toLocaleString('pt-BR')} referências externas
            distintas citadas nos documentos ({GENERATED_EXTERNAL_HOSTS.length} domínios) permanecem como fontes não
            consultadas diretamente, e nenhuma política pública real foi avaliada com microdados primários nesta edição.
          </p>
        </div>

        <div className="border border-[#e2ddd3] bg-white p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[#1e3a5f]">
            Critérios de validação e revisão humana qualificada
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#292524]">
            Todas as demonstrações quantitativas, simulações e verificações matemáticas operam de modo determinístico e
            reprodutível sobre fórmulas explícitas e dados documentados ou didáticos claramente identificados.
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[#57534e]">
            <strong>Limitações declaradas:</strong> a reprodutibilidade matemática dos exemplos didáticos não substitui
            a validação empírica em dados reais, não elimina o risco de lacuna documental ou erro de interpretação e
            mantém obrigatória a revisão humana qualificada em qualquer aplicação a políticas públicas.
          </p>
        </div>
      </section>

      {/* 1. Fontes documentais consultadas */}
      <section className="mb-10" aria-label="Fontes documentais consultadas">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#57534e]">
          1. Fontes documentais consultadas ({CORPUS_INGESTION_METADATA.fileCount} obras e relatórios)
        </h3>
        <p className="mb-3 text-xs text-[#57534e]">
          Total inventariado: {CORPUS_INGESTION_METADATA.fileCount} documentos ·{' '}
          {CORPUS_INGESTION_METADATA.totalIndexedSections} seções indexadas para consulta temática.
        </p>
        <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs tabular-nums">
            <thead>
              <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] text-[11px] font-semibold uppercase tracking-wide text-[#1c1917]">
                <th className="px-3 py-2.5">Código e documento</th>
                <th className="px-3 py-2.5 text-right">Seções</th>
                <th className="px-3 py-2.5">Situação de consulta</th>
                <th className="px-3 py-2.5">Escopo de leitura e papel na obra</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3]">
              {GENERATED_CORPUS_FILES.map((f) => (
                <tr key={f.id} className="hover:bg-[#fbf9f5]">
                  <td className="px-3 py-2.5 align-top">
                    <div className="font-semibold text-[#1c1917]">
                      {f.id} · {f.originalName}
                    </div>
                    {f.copyrightRestricted ? (
                      <div className="text-[11px] text-[#78716c]">
                        Consulta por trechos breves e referências em respeito a direitos autorais
                      </div>
                    ) : null}
                  </td>
                  <td className="px-3 py-2.5 align-top text-right whitespace-nowrap">
                    {f.headingCount} seções
                  </td>
                  <td className="px-3 py-2.5 align-top text-[#1e3a5f] font-medium">
                    {formatEpistemicLabel(f.status)}
                  </td>
                  <td className="px-3 py-2.5 align-top text-[#292524]">
                    <div>{f.readingLevel}</div>
                    <div className="mt-0.5 text-[#57534e]">{f.role}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Cobertura documental por tema */}
      <section className="mb-10" aria-label="Cobertura documental verificada">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#57534e]">
          2. Cobertura documental por segmento, proposição e laboratório
        </h3>
        <p className="mb-3 text-xs text-[#57534e]">
          Registra a correspondência entre os documentos consultados, os capítulos da exposição, as proposições
          examinadas, os laboratórios interativos e as exclusões ou lacunas declaradas.
        </p>
        <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] text-[11px] font-semibold uppercase tracking-wide text-[#1c1917]">
                <th className="px-3 py-2.5">Segmento e origem</th>
                <th className="px-3 py-2.5">Capítulos e proposições</th>
                <th className="px-3 py-2.5">Fórmulas e laboratórios</th>
                <th className="px-3 py-2.5">Exclusões, sobreposições e lacunas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3]">
              {CORPUS_COVERAGE_MATRIX.map((row) => (
                <tr key={row.segmentId} className="hover:bg-[#fbf9f5]">
                  <td className="px-3 py-2.5 align-top">
                    <div className="font-semibold text-[#1c1917]">{row.segmentId}</div>
                    <div className="text-[11px] text-[#44403c]">{row.sourceFile}</div>
                    <div className="mt-1 text-[11px] font-semibold text-[#8c3b19]">
                      {formatCoverageStatusLabel(row.coverageStatus)}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 align-top text-[#292524]">
                    <div>
                      <strong>Capítulos:</strong> {row.chapters.join(', ')}
                    </div>
                    <div className="mt-1 text-[11px] text-[#1e3a5f]">
                      Proposições: {row.claims.join(', ')}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 align-top text-[#292524]">
                    {row.formulasAndLabs.join(' · ')}
                  </td>
                  <td className="px-3 py-2.5 align-top text-[#8c3b19]">{sanitizeScientificProse(row.exclusionsDuplicatesOrGaps)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Quadro de proposições e critérios de falseabilidade (C01–C18) */}
      <section className="mb-10" aria-label="Proposições e critérios de falseabilidade">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#57534e]">
          3. Proposições analisadas, estatuto epistêmico e critérios de refutação (C01–C18)
        </h3>
        <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] text-[11px] font-semibold uppercase tracking-wide text-[#1c1917]">
                <th className="px-3 py-2.5">Código e estatuto</th>
                <th className="px-3 py-2.5">Enunciado</th>
                <th className="px-3 py-2.5">Suporte direto</th>
                <th className="px-3 py-2.5">Critério de refutação ou revisão</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3]">
              {EXTENDED_CLAIM_LEDGER.map((c) => (
                <tr key={c.id} className="hover:bg-[#fbf9f5]">
                  <td className="px-3 py-2.5 align-top">
                    <div className="font-semibold text-[#1c1917]">
                      {c.id} · {c.genealogy}
                    </div>
                    <div className="text-[11px] text-[#57534e]">
                      {c.category} · {c.segmentRef}
                    </div>
                    <div
                      className={`mt-0.5 text-[11px] font-semibold ${
                        c.state === 'OBSERVADO'
                          ? 'text-[#1e3a5f]'
                          : c.state === 'CALCULADO'
                            ? 'text-[#166534]'
                            : 'text-[#8c3b19]'
                      }`}
                    >
                      {formatEpistemicLabel(c.state)}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 align-top font-medium text-[#1c1917]">{sanitizeScientificProse(c.statement)}</td>
                  <td className="px-3 py-2.5 align-top text-[#44403c]">{sanitizeScientificProse(c.support)}</td>
                  <td className="px-3 py-2.5 align-top text-[#8c3b19]">{sanitizeScientificProse(c.falsifierOrStatus)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Referências externas citadas nos documentos */}
      <section className="mb-10" aria-label="Referências externas citadas nos documentos">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#57534e]">
          4. Referências externas citadas nos documentos (12 principais de {GENERATED_EXTERNAL_HOSTS.length} domínios)
        </h3>
        <p className="mb-3 text-xs text-[#57534e]">
          Foram identificadas {CORPUS_INGESTION_METADATA.totalDistinctExternalUrls.toLocaleString('pt-BR')} referências
          externas distintas ({CORPUS_INGESTION_METADATA.totalExternalUrlOccurrences.toLocaleString('pt-BR')}{' '}
          ocorrências). Nenhuma dessas fontes externas foi consultada diretamente nesta edição.
        </p>
        <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs tabular-nums">
            <thead>
              <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] text-[11px] font-semibold uppercase tracking-wide text-[#1c1917]">
                <th className="px-3 py-2">Domínio</th>
                <th className="px-3 py-2 text-right">Referências distintas</th>
                <th className="px-3 py-2 text-right">Ocorrências</th>
                <th className="px-3 py-2">Documentos de origem</th>
                <th className="px-3 py-2">Situação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3]">
              {topHosts.map((h) => (
                <tr key={h.host}>
                  <td className="px-3 py-1.5 font-medium text-[#1c1917]">{h.host}</td>
                  <td className="px-3 py-1.5 text-right">{h.distinctUrls.toLocaleString('pt-BR')}</td>
                  <td className="px-3 py-1.5 text-right text-[#57534e]">{h.occurrences.toLocaleString('pt-BR')}</td>
                  <td className="px-3 py-1.5 text-[#57534e]">{h.fileIds.join(', ')}</td>
                  <td className="px-3 py-1.5 font-semibold text-[#8c3b19]">
                    {formatEpistemicLabel(h.accessStatus)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. Verificação estrutural A–L + Registro de fontes + Pontos de atenção metodológica */}
      <div className="grid min-w-0 gap-8 lg:grid-cols-2">
        <section aria-label="Verificação estrutural A até L" className="min-w-0">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#57534e]">
            5. Verificação estrutural e lacunas materiais (A–L)
          </h3>
          <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <tbody className="divide-y divide-[#e2ddd3]">
                {AUDITORIA_A_L.map((row) => (
                  <tr key={row.code}>
                    <td className="px-3 py-2 align-top font-semibold text-[#1c1917] sm:whitespace-nowrap">
                      {row.code} · {row.dimension}
                    </td>
                    <td className="px-3 py-2 align-top text-[#292524]">
                      <div>{sanitizeScientificProse(row.verifiedPointer)}</div>
                      <div className="mt-0.5 text-[#8c3b19]">Lacuna declarada: {sanitizeScientificProse(row.materialGap)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-label="Registro de fontes e pontos de atenção metodológica" className="min-w-0 space-y-6">
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#57534e]">
              6. Registro de consulta das fontes
            </h3>
            <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
              <table className="w-full border-collapse text-left text-xs">
                <tbody className="divide-y divide-[#e2ddd3]">
                  {ACCESS_RECORDS_SUMMARY.map((ar) => (
                    <tr key={ar.id}>
                      <td className="px-3 py-2 align-top sm:whitespace-nowrap">
                        <div className="font-semibold text-[#1c1917]">{ar.id}</div>
                        <div className="text-[11px] text-[#57534e]">{formatEpistemicLabel(ar.accessStatus)}</div>
                      </td>
                      <td className="px-3 py-2 align-top">
                        <div className="font-medium text-[#1c1917]">{sanitizeScientificProse(ar.target)}</div>
                        <div className="text-[#44403c]">{sanitizeScientificProse(ar.scopeNote)}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#57534e]">
              7. Pendências e critérios de cautela vigentes
            </h3>
            <ul className="divide-y divide-[#e2ddd3] border border-[#e2ddd3] bg-white text-xs">
              {ISSUE_CODES_CATALOG.map((ic) => (
                <li key={ic.code} className="px-3 py-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-[#8c3b19]">{formatIssueCodeLabel(ic.code)}</span>
                    <span className="text-[11px] text-[#57534e]">{ic.severity}</span>
                  </div>
                  <p className="mt-0.5 text-[#44403c]">{sanitizeScientificProse(ic.meaning)}</p>
                </li>
              ))}
            </ul>

            <div className="mt-4 border border-[#e2ddd3] bg-[#fbf9f5] p-3 text-xs space-y-1.5">
              <div className="font-semibold text-[#1e3a5f]">
                Pendências específicas da Terapêutica do Confundimento
              </div>
              <ul className="list-disc pl-4 space-y-1 text-[#44403c]">
                {CLINAMEN_ISSUE_CODES.map((c) => (
                  <li key={c.code}>{formatIssueCodeLabel(c.code)}</li>
                ))}
              </ul>
              <p className="pt-1 text-[#57534e]">
                Consulte também o detalhamento na seção{' '}
                <a href="#clinamen-coverage" className="font-medium text-[#8c3b19] underline">
                  Terapêutica do confundimento
                </a>
                .
              </p>
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}
