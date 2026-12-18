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
import { APPENDIX_A_HEADER, CLINAMEN_ISSUE_CODES } from '../data/clinamenData';
import { EpistemicMeta } from './EpistemicMeta';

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
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#8c3b19]">
            Proveniência, Cobertura Documental, Auditoria e Limites Declarados
          </span>
          <button
            type="button"
            onClick={() => onMarkVisited('auditoria')}
            className="font-mono text-xs text-[#57534e] underline decoration-[#d6d0c4] underline-offset-4 transition-colors hover:text-[#1c1917]"
          >
            {isVisited ? 'Concluído na trilha marcada pelo leitor' : 'Marcar como lido na trilha'}
          </button>
        </div>

        <h2
          id="auditoria-title"
          className="font-serif text-3xl font-semibold tracking-tight text-[#1c1917] sm:text-4xl"
        >
          Manifesto Verificado, Matriz de Cobertura, Ledger C01–C18 e Auditoria A–L
        </h2>
        <p className="text-base text-[#57534e]">
          Inventário criptográfico gerado por script diretamente sobre os sete documentos em{' '}
          <code className="font-mono text-xs">private_corpus/</code>, matriz de cobertura segmento→teste, inventário de URLs externas não acessadas e bloqueio explícito de certificação global.
        </p>
        <EpistemicMeta
          state="OBSERVADO"
          genealogy="PROCESSAMENTO_INCOMPLETO · release_allowed global = false"
          extra="Revisão humana obrigatória para usos decisórios"
        />
      </header>

      {/* Fluxo de dados verificável e riscos residuais (sem promessas infundadas) */}
      <section className="mb-8 grid gap-4 md:grid-cols-2" aria-label="Status operacional, fluxo de dados e riscos residuais">
        <div className="border border-[#e2ddd3] bg-white p-5">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
            Estado Operacional Global: PROCESSAMENTO_INCOMPLETO
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#292524]">
            Esta aplicação preserva o regime fail-closed e não exibe selo de “certificado” ou “aprovado”.{' '}
            {CORPUS_INGESTION_METADATA.linesVsVersesNote} As{' '}
            {CORPUS_INGESTION_METADATA.totalDistinctExternalUrls.toLocaleString('pt-BR')} URLs externas distintas inventariadas nos 7 arquivos (
            {GENERATED_EXTERNAL_HOSTS.length} domínios) permanecem com status{' '}
            <code className="font-mono text-xs">NÃO_ACESSADA</code>, e nenhuma política pública real foi auditada em microdados primários nesta compilação.
          </p>
        </div>

        <div className="border border-[#e2ddd3] bg-white p-5">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1e3a5f]">
            Fluxo de Dados Verificável &amp; Riscos Residuais (Gemini Desativado)
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#292524]">
            Toda a leitura monográfica, renderização matemática local (KaTeX com <code className="font-mono text-xs">trust: false</code>), busca paginada e execução dos 11 laboratórios rodam de forma determinística no navegador sem chave ou chamada à API Gemini. Os 7 arquivos brutos ficam isolados em <code className="font-mono text-xs">private_corpus/</code> (fora de <code className="font-mono text-xs">public/</code> e <code className="font-mono text-xs">dist/</code>).
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[#57534e]">
            <strong>Limites e riscos residuais:</strong> esta compilação <em>não</em> é declarada “Offline-First” (folhas de fontes Google carregam via rede com fallback local, sem Service Worker). Execução estática determinística elimina risco de resposta estocástica de LLM no cliente, mas <strong>não</strong> garante ausência de erro humano, lacuna editorial ou defeito de código; revisão humana independente continua obrigatória.
          </p>
        </div>
      </section>

      {/* 1. Inventário real dos 7 arquivos do private_corpus */}
      <section className="mb-10" aria-label="Inventário criptográfico dos sete arquivos">
        <h3 className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
          1. Manifesto Exato dos Sete Arquivos Locais (Gerado por {CORPUS_INGESTION_METADATA.generatorScript})
        </h3>
        <p className="mb-3 text-xs text-[#57534e]">
          Total verificado: {CORPUS_INGESTION_METADATA.fileCount} arquivos ·{' '}
          {CORPUS_INGESTION_METADATA.totalBytes.toLocaleString('pt-BR')} bytes ·{' '}
          {CORPUS_INGESTION_METADATA.totalMarkdownLines.toLocaleString('pt-BR')} linhas Markdown ·{' '}
          {CORPUS_INGESTION_METADATA.totalIndexedSections} seções indexadas · UTF-8 íntegro:{' '}
          {CORPUS_INGESTION_METADATA.allUtf8Valid ? 'sim' : 'não'} · Linhagem F06⊂F07:{' '}
          {CORPUS_INGESTION_METADATA.lineageCheckF06InF07MatchedLines}/{CORPUS_INGESTION_METADATA.lineageCheckF06InF07SampledLines} linhas longas amostradas coincidem literalmente.
        </p>
        <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs tabular-nums">
            <thead>
              <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono uppercase text-[#1c1917]">
                <th className="px-3 py-2.5">ID · Arquivo</th>
                <th className="px-3 py-2.5 text-right">Bytes / Linhas MD</th>
                <th className="px-3 py-2.5 text-right">Seções / URLs</th>
                <th className="px-3 py-2.5">SHA-256 (Disco)</th>
                <th className="px-3 py-2.5">Escopo de Leitura &amp; Papel</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3]">
              {GENERATED_CORPUS_FILES.map((f) => (
                <tr key={f.id} className="hover:bg-[#fbf9f5]">
                  <td className="px-3 py-2.5 align-top">
                    <div className="font-mono font-semibold text-[#1c1917]">
                      {f.id} · {f.originalName}
                    </div>
                    <div className="font-mono text-[11px] text-[#78716c]">
                      {f.status} {f.copyrightRestricted ? '· Restrição autoral' : ''}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 align-top text-right font-mono whitespace-nowrap">
                    <div>{f.bytes.toLocaleString('pt-BR')} B</div>
                    <div className="text-[#78716c]">{f.lines.toLocaleString('pt-BR')} L</div>
                  </td>
                  <td className="px-3 py-2.5 align-top text-right font-mono whitespace-nowrap">
                    <div>{f.headingCount} cabeç.</div>
                    <div className="text-[#78716c]">{f.distinctExternalUrls.toLocaleString('pt-BR')} URLs</div>
                  </td>
                  <td className="px-3 py-2.5 align-top font-mono text-[11px] break-all text-[#44403c]">
                    {f.sha256}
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

      {/* 2. Matriz de Cobertura Documental (Segmento -> Capítulo -> Claim -> Fórmula/Lab -> Teste) */}
      <section className="mb-10" aria-label="Matriz de cobertura documental">
        <h3 className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
          2. Cobertura Documental Verificada (Segmento → Capítulo → Claim → Fórmula/Lab → Teste)
        </h3>
        <p className="mb-3 text-xs text-[#57534e]">
          Distinta da “Trilha marcada pelo leitor” no menu lateral: esta tabela documenta a cobertura real do corpus no código, com exclusões autorais, duplicatas de linhagem e lacunas justificadas.
        </p>
        <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
          <table className="w-full min-w-[860px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono uppercase text-[#1c1917]">
                <th className="px-3 py-2.5">Segmento · Fonte</th>
                <th className="px-3 py-2.5">Capítulos &amp; Claims</th>
                <th className="px-3 py-2.5">Fórmulas / Labs / Testes</th>
                <th className="px-3 py-2.5">Exclusões, Duplicatas &amp; Lacunas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3]">
              {CORPUS_COVERAGE_MATRIX.map((row) => (
                <tr key={row.segmentId} className="hover:bg-[#fbf9f5]">
                  <td className="px-3 py-2.5 align-top font-mono">
                    <div className="font-semibold text-[#1c1917]">{row.segmentId}</div>
                    <div className="text-[11px] text-[#44403c]">{row.sourceFile}</div>
                    <div className="text-[11px] text-[#78716c]">{row.lineRange}</div>
                    <div className="mt-1 text-[11px] font-semibold text-[#8c3b19]">{row.coverageStatus}</div>
                  </td>
                  <td className="px-3 py-2.5 align-top text-[#292524]">
                    <div>
                      <strong>Capítulos:</strong> {row.chapters.join(', ')}
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-[#1e3a5f]">
                      Claims: {row.claims.join(', ')}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 align-top text-[#292524]">
                    <div>{row.formulasAndLabs.join(' · ')}</div>
                    <div className="mt-1 font-mono text-[11px] text-[#166534]">
                      Testes: {row.unitTests.join(' · ')}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 align-top text-[#8c3b19]">{row.exclusionsDuplicatesOrGaps}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Ledger de Claims Expandido C01–C18 */}
      <section className="mb-10" aria-label="Claim Ledger C01 a C18">
        <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
          3. CLAIM_LEDGER Expandido — Proposições, Categorias, Estados Canônicos e Falseadores (C01–C18)
        </h3>
        <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono uppercase text-[#1c1917]">
                <th className="px-3 py-2.5">Claim · Categoria · Estado</th>
                <th className="px-3 py-2.5">Enunciado</th>
                <th className="px-3 py-2.5">Suporte Direto</th>
                <th className="px-3 py-2.5">Falseador / Critério de Revisão</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3]">
              {EXTENDED_CLAIM_LEDGER.map((c) => (
                <tr key={c.id} className="hover:bg-[#fbf9f5]">
                  <td className="px-3 py-2.5 align-top font-mono whitespace-nowrap">
                    <div className="font-semibold text-[#1c1917]">
                      {c.id} · {c.genealogy}
                    </div>
                    <div className="text-[11px] text-[#57534e]">
                      {c.category} · {c.segmentRef}
                    </div>
                    <div
                      className={`mt-0.5 font-semibold ${
                        c.state === 'OBSERVADO'
                          ? 'text-[#1e3a5f]'
                          : c.state === 'CALCULADO'
                            ? 'text-[#166534]'
                            : 'text-[#b91c1c]'
                      }`}
                    >
                      {c.state}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 align-top font-medium text-[#1c1917]">{c.statement}</td>
                  <td className="px-3 py-2.5 align-top text-[#44403c]">{c.support}</td>
                  <td className="px-3 py-2.5 align-top text-[#8c3b19]">{c.falsifierOrStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Inventário real de URLs externas não acessadas */}
      <section className="mb-10" aria-label="Inventário de referências externas não acessadas">
        <h3 className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
          4. Inventário de URLs Externas Citadas nos 7 Arquivos (Top 12 de {GENERATED_EXTERNAL_HOSTS.length} Domínios · Todas NÃO_ACESSADA)
        </h3>
        <p className="mb-3 text-xs text-[#57534e]">
          Extraídas automaticamente por script ({CORPUS_INGESTION_METADATA.totalExternalUrlOccurrences.toLocaleString('pt-BR')} ocorrências /{' '}
          {CORPUS_INGESTION_METADATA.totalDistinctExternalUrls.toLocaleString('pt-BR')} URLs distintas). Nenhuma URL externa foi aberta ou verificada por esta compilação (verificadas = {CORPUS_INGESTION_METADATA.externalUrlsVerifiedByScript}).
        </p>
        <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs tabular-nums">
            <thead>
              <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono uppercase text-[#1c1917]">
                <th className="px-3 py-2">Domínio</th>
                <th className="px-3 py-2 text-right">URLs Distintas</th>
                <th className="px-3 py-2 text-right">Ocorrências</th>
                <th className="px-3 py-2">Arquivos Origem</th>
                <th className="px-3 py-2">Status de Acesso</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3]">
              {topHosts.map((h) => (
                <tr key={h.host}>
                  <td className="px-3 py-1.5 font-mono text-[#1c1917]">{h.host}</td>
                  <td className="px-3 py-1.5 text-right font-mono">{h.distinctUrls.toLocaleString('pt-BR')}</td>
                  <td className="px-3 py-1.5 text-right font-mono text-[#57534e]">{h.occurrences.toLocaleString('pt-BR')}</td>
                  <td className="px-3 py-1.5 font-mono text-[#57534e]">{h.fileIds.join(', ')}</td>
                  <td className="px-3 py-1.5 font-mono font-semibold text-[#8c3b19]">{h.accessStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. Auditoria A–L + Access Records + Issue Codes */}
      <div className="grid min-w-0 gap-8 lg:grid-cols-2">
        <section aria-label="Auditoria A até L" className="min-w-0">
          <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
            5. Auditoria Estruturada A–L (Revisão Interna)
          </h3>
          <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <tbody className="divide-y divide-[#e2ddd3]">
                {AUDITORIA_A_L.map((row) => (
                  <tr key={row.code}>
                    <td className="px-3 py-2 align-top font-mono font-semibold text-[#1c1917] sm:whitespace-nowrap">
                      {row.code} · {row.dimension}
                    </td>
                    <td className="px-3 py-2 align-top text-[#292524]">
                      <div>{row.verifiedPointer}</div>
                      <div className="mt-0.5 text-[#8c3b19]">Lacuna: {row.materialGap}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-label="Registro de acessos e códigos de pendência" className="min-w-0 space-y-6">
          <div>
            <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
              6. ACCESS_RECORD (Fontes Locais e Referências Citadas)
            </h3>
            <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
              <table className="w-full border-collapse text-left text-xs">
                <tbody className="divide-y divide-[#e2ddd3]">
                  {ACCESS_RECORDS_SUMMARY.map((ar) => (
                    <tr key={ar.id}>
                      <td className="px-3 py-2 align-top font-mono sm:whitespace-nowrap">
                        <div className="font-semibold text-[#1c1917]">{ar.id}</div>
                        <div className="text-[11px] text-[#57534e]">{ar.accessStatus}</div>
                      </td>
                      <td className="px-3 py-2 align-top">
                        <div className="font-medium text-[#1c1917]">{ar.target}</div>
                        <div className="font-mono text-[11px] break-all text-[#78716c]">{ar.locator}</div>
                        <div className="text-[#44403c]">{ar.scopeNote}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
              7. ISSUE_CODES Ativos
            </h3>
            <ul className="divide-y divide-[#e2ddd3] border border-[#e2ddd3] bg-white text-xs">
              {ISSUE_CODES_CATALOG.map((ic) => (
                <li key={ic.code} className="px-3 py-2.5">
                  <div className="flex items-baseline justify-between gap-2 font-mono">
                    <span className="font-semibold text-[#8c3b19]">{ic.code}</span>
                    <span className="text-[11px] text-[#57534e]">{ic.severity}</span>
                  </div>
                  <p className="mt-0.5 text-[#44403c]">{ic.meaning}</p>
                </li>
              ))}
            </ul>

            <div className="mt-4 border border-[#e2ddd3] bg-[#fbf9f5] p-3 text-xs">
              <div className="font-mono font-semibold text-[#1e3a5f]">
                Módulo CLINAMEN (Apêndice A §10 · {APPENDIX_A_HEADER.operationalState})
              </div>
              <p className="mt-1 text-[#44403c]">
                Fonte: <code className="font-mono text-[11px] break-all">{APPENDIX_A_HEADER.sourceFile}</code> · Cobertura{' '}
                <a href="#clinamen-coverage" className="font-mono text-[#8c3b19] underline">
                  COV-01..COV-09
                </a>{' '}
                · Códigos ativos:{' '}
                <span className="font-mono text-[11px] text-[#8c3b19]">
                  {CLINAMEN_ISSUE_CODES.map((c) => c.code).join(', ')}
                </span>
                .
              </p>
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}
