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
import { ClinamenEmblem, HellenicMeanderFrieze } from './HellenicGeometry';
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
      className="scroll-mt-24 pb-[55px] pt-[8px]"
    >
      <div className="mb-[21px]">
        <HellenicMeanderFrieze tiles={52} className="opacity-65" />
      </div>

      <header className="observatory-entablature mb-[34px] space-y-[13px] p-[21px] sm:p-[26px]">
        <div className="flex items-start justify-between gap-[16px]">
          <div className="min-w-0 flex-1 space-y-[10px]">
            <div className="flex flex-wrap items-center justify-between gap-[13px]">
              <div className="flex items-center gap-[8px]">
                <span className="h-px w-[21px] bg-[#A38A55]" aria-hidden="true" />
                <span className="text-xs font-semibold tracking-[0.06em] text-[#29465B]">
                  Proveniência documental, falseabilidade e limites declarados
                </span>
              </div>
              <button
                type="button"
                onClick={() => onMarkVisited('auditoria')}
                className="text-xs text-[#52616A] underline decoration-[#A38A55] underline-offset-4 transition-colors hover:text-[#192E40]"
              >
                {isVisited ? 'Seção marcada como lida' : 'Marcar como lida'}
              </button>
            </div>

            <h2
              id="auditoria-title"
              className="font-serif text-[30px] font-semibold leading-[1.15] tracking-tight text-[#192E40] sm:text-[36px]"
            >
              Evidências e validação científica
            </h2>
            <p className="prose-measure text-[15.5px] leading-relaxed text-[#52616A]">
              Consolidação das fontes consultadas, cobertura temática dos documentos, proposições com critérios de
              refutação, referências externas ainda não consultadas e critérios de revisão humana qualificada.
            </p>
          </div>
          <ClinamenEmblem size={55} className="hidden sm:block shrink-0" />
        </div>
        <EpistemicMeta
          state="OBSERVADO"
          genealogy="Inventário documental verificado · análise em andamento com pendências empíricas declaradas"
          extra="Revisão humana qualificada obrigatória antes de decisões práticas"
        />
      </header>

      {/* Escopo científico e limitações declaradas */}
      <section className="mb-[34px] grid gap-[21px] md:grid-cols-2" aria-label="Escopo científico e limites declarados">
        <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-[21px]">
          <h3 className="text-xs font-semibold tracking-[0.04em] text-[#8A4935]">
            Escopo das evidências e ausência de certificação global
          </h3>
          <p className="mt-[8px] text-sm leading-relaxed text-[#252A2D]">
            Este ambiente aplica o princípio de não concluir sem evidências suficientes e não atribui certificação
            empírica a hipóteses ainda não testadas. {CORPUS_INGESTION_METADATA.linesVsVersesNote} As{' '}
            {CORPUS_INGESTION_METADATA.totalDistinctExternalUrls.toLocaleString('pt-BR')} referências externas
            distintas citadas nos documentos ({GENERATED_EXTERNAL_HOSTS.length} domínios) permanecem como fontes não
            consultadas diretamente, e nenhuma política pública real foi avaliada com microdados primários nesta edição.
          </p>
        </div>

        <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-[21px]">
          <h3 className="text-xs font-semibold tracking-[0.04em] text-[#192E40]">
            Critérios de validação e revisão humana qualificada
          </h3>
          <p className="mt-[8px] text-sm leading-relaxed text-[#252A2D]">
            Todas as demonstrações quantitativas, simulações e verificações matemáticas operam de modo determinístico e
            reprodutível sobre fórmulas explícitas e dados documentados ou didáticos claramente identificados.
          </p>
          <p className="mt-[8px] text-xs leading-relaxed text-[#52616A]">
            <strong className="text-[#192E40]">Limitações declaradas:</strong> a reprodutibilidade matemática dos exemplos didáticos não substitui
            a validação empírica em dados reais, não elimina o risco de lacuna documental ou erro de interpretação e
            mantém obrigatória a revisão humana qualificada em qualquer aplicação a políticas públicas.
          </p>
        </div>
      </section>

      {/* 1. Fontes documentais consultadas */}
      <section className="mb-[34px]" aria-label="Fontes documentais consultadas">
        <h3 className="mb-[8px] text-xs font-semibold tracking-[0.04em] text-[#29465B]">
          1. Fontes documentais consultadas ({CORPUS_INGESTION_METADATA.fileCount} obras e relatórios)
        </h3>
        <p className="mb-[13px] text-xs text-[#52616A]">
          Total inventariado: {CORPUS_INGESTION_METADATA.fileCount} documentos ·{' '}
          {CORPUS_INGESTION_METADATA.totalIndexedSections} seções indexadas para consulta temática.
        </p>
        <div className="observatory-table-scroll border border-[#D8D0C0]">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs tabular-nums">
            <thead>
              <tr className="border-b border-[#D8D0C0] bg-[#E9E3D5] text-[11px] font-semibold tracking-wide text-[#192E40]">
                <th className="px-[13px] py-[10px]">Código e documento</th>
                <th className="px-[13px] py-[10px] text-right">Seções</th>
                <th className="px-[13px] py-[10px]">Situação de consulta</th>
                <th className="px-[13px] py-[10px]">Escopo de leitura e papel na obra</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D0C0]">
              {GENERATED_CORPUS_FILES.map((f) => (
                <tr key={f.id} className="hover:bg-[#F6F3EB]/65">
                  <td className="px-[13px] py-[10px] align-top">
                    <div className="font-semibold text-[#192E40]">
                      {f.id} · {f.originalName}
                    </div>
                    {f.copyrightRestricted ? (
                      <div className="text-[11px] text-[#52616A]">
                        Consulta por trechos breves e referências em respeito a direitos autorais
                      </div>
                    ) : null}
                  </td>
                  <td className="px-[13px] py-[10px] align-top text-right whitespace-nowrap text-[#252A2D]">
                    {f.headingCount} seções
                  </td>
                  <td className="px-[13px] py-[10px] align-top text-[#192E40] font-medium">
                    {formatEpistemicLabel(f.status)}
                  </td>
                  <td className="px-[13px] py-[10px] align-top text-[#252A2D]">
                    <div>{f.readingLevel}</div>
                    <div className="mt-0.5 text-[#52616A]">{f.role}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Cobertura documental por tema */}
      <section className="mb-[34px]" aria-label="Cobertura documental verificada">
        <h3 className="mb-[8px] text-xs font-semibold tracking-[0.04em] text-[#29465B]">
          2. Cobertura documental por segmento, proposição e laboratório
        </h3>
        <p className="mb-[13px] text-xs text-[#52616A]">
          Registra a correspondência entre os documentos consultados, os capítulos da exposição, as proposições
          examinadas, os laboratórios interativos e as exclusões ou lacunas declaradas.
        </p>
        <div className="observatory-table-scroll border border-[#D8D0C0]">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#D8D0C0] bg-[#E9E3D5] text-[11px] font-semibold tracking-wide text-[#192E40]">
                <th className="px-[13px] py-[10px]">Segmento e origem</th>
                <th className="px-[13px] py-[10px]">Capítulos e proposições</th>
                <th className="px-[13px] py-[10px]">Fórmulas e laboratórios</th>
                <th className="px-[13px] py-[10px]">Exclusões, sobreposições e lacunas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D0C0]">
              {CORPUS_COVERAGE_MATRIX.map((row) => (
                <tr key={row.segmentId} className="hover:bg-[#F6F3EB]/65">
                  <td className="px-[13px] py-[10px] align-top">
                    <div className="font-semibold text-[#192E40]">{row.segmentId}</div>
                    <div className="text-[11px] text-[#52616A]">{row.sourceFile}</div>
                    <div className="mt-1 text-[11px] font-semibold text-[#80521E]">
                      {formatCoverageStatusLabel(row.coverageStatus)}
                    </div>
                  </td>
                  <td className="px-[13px] py-[10px] align-top text-[#252A2D]">
                    <div>
                      <strong>Capítulos:</strong> {row.chapters.join(', ')}
                    </div>
                    <div className="mt-1 text-[11px] text-[#29465B]">
                      Proposições: {row.claims.join(', ')}
                    </div>
                  </td>
                  <td className="px-[13px] py-[10px] align-top text-[#252A2D]">
                    {row.formulasAndLabs.join(' · ')}
                  </td>
                  <td className="px-[13px] py-[10px] align-top text-[#8A4935]">{sanitizeScientificProse(row.exclusionsDuplicatesOrGaps)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Quadro de proposições e critérios de falseabilidade (C01–C18) */}
      <section className="mb-[34px]" aria-label="Proposições e critérios de falseabilidade">
        <h3 className="mb-[13px] text-xs font-semibold tracking-[0.04em] text-[#29465B]">
          3. Proposições analisadas, estatuto epistêmico e critérios de refutação (C01–C18)
        </h3>
        <div className="observatory-table-scroll border border-[#D8D0C0]">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#D8D0C0] bg-[#E9E3D5] text-[11px] font-semibold tracking-wide text-[#192E40]">
                <th className="px-[13px] py-[10px]">Código e estatuto</th>
                <th className="px-[13px] py-[10px]">Enunciado</th>
                <th className="px-[13px] py-[10px]">Suporte direto</th>
                <th className="px-[13px] py-[10px]">Critério de refutação ou revisão</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D0C0]">
              {EXTENDED_CLAIM_LEDGER.map((c) => (
                <tr key={c.id} className="hover:bg-[#F6F3EB]/65">
                  <td className="px-[13px] py-[10px] align-top">
                    <div className="font-semibold text-[#192E40]">
                      {c.id} · {c.genealogy}
                    </div>
                    <div className="text-[11px] text-[#52616A]">
                      {c.category} · {c.segmentRef}
                    </div>
                    <div
                      className={`mt-0.5 text-[11px] font-semibold ${
                        c.state === 'OBSERVADO'
                          ? 'text-[#192E40]'
                          : c.state === 'CALCULADO'
                            ? 'text-[#365B49]'
                            : 'text-[#80521E]'
                      }`}
                    >
                      {formatEpistemicLabel(c.state)}
                    </div>
                  </td>
                  <td className="px-[13px] py-[10px] align-top font-medium text-[#192E40]">{sanitizeScientificProse(c.statement)}</td>
                  <td className="px-[13px] py-[10px] align-top text-[#252A2D]">{sanitizeScientificProse(c.support)}</td>
                  <td className="px-[13px] py-[10px] align-top text-[#8A4935]">{sanitizeScientificProse(c.falsifierOrStatus)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Referências externas citadas nos documentos */}
      <section className="mb-[34px]" aria-label="Referências externas citadas nos documentos">
        <h3 className="mb-[8px] text-xs font-semibold tracking-[0.04em] text-[#29465B]">
          4. Referências externas citadas nos documentos (12 principais de {GENERATED_EXTERNAL_HOSTS.length} domínios)
        </h3>
        <p className="mb-[13px] text-xs text-[#52616A]">
          Foram identificadas {CORPUS_INGESTION_METADATA.totalDistinctExternalUrls.toLocaleString('pt-BR')} referências
          externas distintas ({CORPUS_INGESTION_METADATA.totalExternalUrlOccurrences.toLocaleString('pt-BR')}{' '}
          ocorrências). Nenhuma dessas fontes externas foi consultada diretamente nesta edição.
        </p>
        <div className="observatory-table-scroll border border-[#D8D0C0]">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs tabular-nums">
            <thead>
              <tr className="border-b border-[#D8D0C0] bg-[#E9E3D5] text-[11px] font-semibold tracking-wide text-[#192E40]">
                <th className="px-[13px] py-[8px]">Domínio</th>
                <th className="px-[13px] py-[8px] text-right">Referências distintas</th>
                <th className="px-[13px] py-[8px] text-right">Ocorrências</th>
                <th className="px-[13px] py-[8px]">Documentos de origem</th>
                <th className="px-[13px] py-[8px]">Situação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D0C0]">
              {topHosts.map((h) => (
                <tr key={h.host} className="hover:bg-[#F6F3EB]/65">
                  <td className="px-[13px] py-[8px] font-medium text-[#192E40]">{h.host}</td>
                  <td className="px-[13px] py-[8px] text-right text-[#252A2D]">{h.distinctUrls.toLocaleString('pt-BR')}</td>
                  <td className="px-[13px] py-[8px] text-right text-[#52616A]">{h.occurrences.toLocaleString('pt-BR')}</td>
                  <td className="px-[13px] py-[8px] text-[#52616A]">{h.fileIds.join(', ')}</td>
                  <td className="px-[13px] py-[8px] font-semibold text-[#80521E]">
                    {formatEpistemicLabel(h.accessStatus)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. Verificação estrutural A–L + Registro de fontes + Pontos de atenção metodológica */}
      <div className="grid min-w-0 gap-[34px] lg:grid-cols-2">
        <section aria-label="Verificação estrutural A até L" className="min-w-0">
          <h3 className="mb-[13px] text-xs font-semibold tracking-[0.04em] text-[#29465B]">
            5. Verificação estrutural e lacunas materiais (A–L)
          </h3>
          <div className="overflow-x-auto border border-[#D8D0C0] bg-[#FFFEFA]">
            <table className="w-full border-collapse text-left text-xs">
              <tbody className="divide-y divide-[#D8D0C0]">
                {AUDITORIA_A_L.map((row) => (
                  <tr key={row.code} className="hover:bg-[#F6F3EB]/65">
                    <td className="px-[13px] py-[8px] align-top font-semibold text-[#192E40] sm:whitespace-nowrap">
                      {row.code} · {row.dimension}
                    </td>
                    <td className="px-[13px] py-[8px] align-top text-[#252A2D]">
                      <div>{sanitizeScientificProse(row.verifiedPointer)}</div>
                      <div className="mt-0.5 text-[#8A4935]">Lacuna declarada: {sanitizeScientificProse(row.materialGap)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-label="Registro de fontes e pontos de atenção metodológica" className="min-w-0 space-y-[21px]">
          <div>
            <h3 className="mb-[13px] text-xs font-semibold tracking-[0.04em] text-[#29465B]">
              6. Registro de consulta das fontes
            </h3>
            <div className="overflow-x-auto border border-[#D8D0C0] bg-[#FFFEFA]">
              <table className="w-full border-collapse text-left text-xs">
                <tbody className="divide-y divide-[#D8D0C0]">
                  {ACCESS_RECORDS_SUMMARY.map((ar) => (
                    <tr key={ar.id} className="hover:bg-[#F6F3EB]/65">
                      <td className="px-[13px] py-[8px] align-top sm:whitespace-nowrap">
                        <div className="font-semibold text-[#192E40]">{ar.id}</div>
                        <div className="text-[11px] text-[#52616A]">{formatEpistemicLabel(ar.accessStatus)}</div>
                      </td>
                      <td className="px-[13px] py-[8px] align-top">
                        <div className="font-medium text-[#192E40]">{sanitizeScientificProse(ar.target)}</div>
                        <div className="text-[#252A2D]">{sanitizeScientificProse(ar.scopeNote)}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="mb-[13px] text-xs font-semibold tracking-[0.04em] text-[#29465B]">
              7. Pendências e critérios de cautela vigentes
            </h3>
            <ul className="divide-y divide-[#D8D0C0] border border-[#D8D0C0] bg-[#FFFEFA] text-xs">
              {ISSUE_CODES_CATALOG.map((ic) => (
                <li key={ic.code} className="px-[13px] py-[10px]">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-[#8A4935]">{formatIssueCodeLabel(ic.code)}</span>
                    <span className="text-[11px] text-[#52616A]">{ic.severity}</span>
                  </div>
                  <p className="mt-0.5 text-[#252A2D]">{sanitizeScientificProse(ic.meaning)}</p>
                </li>
              ))}
            </ul>

            <div className="mt-[16px] border border-[#D8D0C0] bg-[#F6F3EB] p-[13px] text-xs space-y-1.5">
              <div className="font-semibold text-[#192E40]">
                Pendências específicas da Terapêutica do Confundimento
              </div>
              <ul className="list-disc pl-4 space-y-1 text-[#252A2D]">
                {CLINAMEN_ISSUE_CODES.map((c) => (
                  <li key={c.code}>{formatIssueCodeLabel(c.code)}</li>
                ))}
              </ul>
              <p className="pt-1 text-[#52616A]">
                Consulte também o detalhamento na seção{' '}
                <a href="#clinamen-coverage" className="font-medium text-[#192E40] underline decoration-[#A38A55]">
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
