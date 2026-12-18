import {
  WORKSPACE_FILES_INVENTORY,
  CLAIM_LEDGER_ENTRIES,
  ACCESS_RECORDS_SUMMARY,
  AUDITORIA_A_L,
  ISSUE_CODES_CATALOG,
} from '../data/auditAndGlossaryData';
import { EpistemicMeta } from './EpistemicMeta';

interface AuditSectionProps {
  isVisited: boolean;
  onMarkVisited: (id: string) => void;
}

export function AuditSection({ isVisited, onMarkVisited }: AuditSectionProps) {
  return (
    <article
      id="auditoria"
      aria-labelledby="auditoria-title"
      className="scroll-mt-24 pb-16 pt-2"
    >
      <header className="mb-8 space-y-3 border-b border-[#e2ddd3] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#8c3b19]">
            Proveniência, Auditoria e Limites Declarados
          </span>
          <button
            type="button"
            onClick={() => onMarkVisited('auditoria')}
            className="font-mono text-xs text-[#57534e] underline decoration-[#d6d0c4] underline-offset-4 transition-colors hover:text-[#1c1917]"
          >
            {isVisited ? 'Concluído na trilha de leitura' : 'Marcar como lido na trilha'}
          </button>
        </div>

        <h2
          id="auditoria-title"
          className="font-serif text-3xl font-semibold tracking-tight text-[#1c1917] sm:text-4xl"
        >
          Registro de Acesso, Ledger de Afirmações e Auditoria A–L
        </h2>
        <p className="text-base text-[#57534e]">
          Inventário criptográfico exato dos sete documentos do projeto, matriz de falseadores C01–C12 e bloqueio explícito de certificação global.
        </p>
        <EpistemicMeta
          state="OBSERVADO"
          genealogy="PROCESSAMENTO_INCOMPLETO · release_allowed global = false"
          extra="Revisão humana obrigatória para usos decisórios"
        />
      </header>

      {/* Aviso estrutural de arquitetura estática / Gemini desativado */}
      <section className="mb-8 grid gap-4 md:grid-cols-2" aria-label="Status operacional e proteção de chaves">
        <div className="border border-[#e2ddd3] bg-white p-5">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
            Estado Operacional Global: PROCESSAMENTO_INCOMPLETO
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#292524]">
            Esta aplicação preserva rigorosamente o regime fail-closed: não exibe selo de “certificado” ou “aprovado”. A leitura semântica dos 18 mil versos/linhas bilingues e dos 14.373 sublinks externos citados nos relatórios originais permanece parcial, e nenhuma política pública real foi submetida a auditoria de microdados primários nesta execução.
          </p>
        </div>

        <div className="border border-[#e2ddd3] bg-white p-5">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1e3a5f]">
            Modo Offline-First · Integração Gemini Desativada no Cliente
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#292524]">
            Toda a leitura monográfica, renderização matemática (KaTeX), busca local e execução dos 11 laboratórios opera de forma 100% determinística no navegador. Chamadas à API Gemini foram mantidas desativadas nesta compilação estática para impedir exposição de chaves no cliente, garantindo ausência de alucinações e privacidade integral.
          </p>
        </div>
      </section>

      {/* Inventário dos 7 arquivos do workspace */}
      <section className="mb-10" aria-label="Inventário criptográfico dos sete arquivos">
        <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
          1. Inventário Exato dos Sete Arquivos Locais (SHA-256 Verificados em Disco)
        </h3>
        <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs tabular-nums">
            <thead>
              <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono uppercase text-[#1c1917]">
                <th className="px-3 py-2.5">Arquivo</th>
                <th className="px-3 py-2.5 text-right">Bytes / Linhas</th>
                <th className="px-3 py-2.5">SHA-256</th>
                <th className="px-3 py-2.5">Escopo de Leitura & Papel</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3]">
              {WORKSPACE_FILES_INVENTORY.map((f) => (
                <tr key={f.id} className="hover:bg-[#fbf9f5]">
                  <td className="px-3 py-2.5 align-top">
                    <div className="font-mono font-semibold text-[#1c1917]">{f.originalName}</div>
                    <div className="font-mono text-[11px] text-[#78716c]">{f.status}</div>
                  </td>
                  <td className="px-3 py-2.5 align-top text-right font-mono whitespace-nowrap">
                    <div>{f.bytes.toLocaleString('pt-BR')} B</div>
                    <div className="text-[#78716c]">{f.lines.toLocaleString('pt-BR')} L</div>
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

      {/* Ledger de Claims C01–C12 */}
      <section className="mb-10" aria-label="Claim Ledger C01 a C12">
        <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
          2. CLAIM_LEDGER — Matriz de Proposições, Estados Canônicos e Falseadores (C01–C12)
        </h3>
        <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono uppercase text-[#1c1917]">
                <th className="px-3 py-2.5">Claim · Estado</th>
                <th className="px-3 py-2.5">Enunciado</th>
                <th className="px-3 py-2.5">Suporte Direto</th>
                <th className="px-3 py-2.5">Falseador / Situação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3]">
              {CLAIM_LEDGER_ENTRIES.map((c) => (
                <tr key={c.id} className="hover:bg-[#fbf9f5]">
                  <td className="px-3 py-2.5 align-top font-mono whitespace-nowrap">
                    <div className="font-semibold text-[#1c1917]">{c.id} · {c.genealogy}</div>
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

      {/* Auditoria A–L + Access Records */}
      <div className="grid min-w-0 gap-8 lg:grid-cols-2">
        <section aria-label="Auditoria A até L" className="min-w-0">
          <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534e]">
            3. Auditoria Estruturada A–L (Revisão Interna)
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
              4. ACCESS_RECORD (Fontes Primárias e Secundárias)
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
              5. ISSUE_CODES Ativos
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
          </div>
        </section>
      </div>
    </article>
  );
}
