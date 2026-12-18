import { Printer, Download, Check } from 'lucide-react';
import { READING_TRAIL } from '../data/auditAndGlossaryData';

interface SidebarIndexProps {
  activeHash: string;
  visitedIds: string[];
  onNavigateHash: (hash: string) => void;
  onExportJson: () => void;
  onExportMarkdown: () => void;
  onExportAuditCsv: () => void;
  onPrint: () => void;
}

export function SidebarIndex({
  activeHash,
  visitedIds,
  onNavigateHash,
  onExportJson,
  onExportMarkdown,
  onExportAuditCsv,
  onPrint,
}: SidebarIndexProps) {
  const visitedSet = new Set(visitedIds);
  const progressPct = Math.round((visitedIds.length / READING_TRAIL.length) * 100);

  return (
    <aside
      aria-label="Índice e trilha de leitura"
      className="no-print hidden lg:sticky lg:top-20 lg:block lg:max-h-[calc(100vh-6rem)] lg:w-72 lg:shrink-0 lg:overflow-y-auto lg:pr-4"
    >
      <div className="border border-[#e2ddd3] bg-white p-4">
        <div className="border-b border-[#e2ddd3] pb-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1c1917]">
              Trilha Marcada pelo Leitor
            </h2>
            <span className="font-mono text-xs text-[#57534e] tabular-nums">
              {visitedIds.length}/{READING_TRAIL.length} ({progressPct}%)
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full bg-[#e2ddd3]" aria-hidden="true">
            <div
              className="h-full bg-[#8c3b19] transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] leading-snug text-[#78716c]">
            Marcação local em <code className="font-mono">localStorage</code>; distinta da cobertura documental verificada na seção de Auditoria.
          </p>
        </div>

        <nav aria-label="Sumário dos capítulos" className="mt-3">
          <ul className="space-y-1">
            {READING_TRAIL.map((step) => {
              const stepKey = step.targetHash.replace('#', '');
              const isVisited = visitedSet.has(stepKey);
              const isCurrent =
                activeHash === step.targetHash ||
                (step.targetHash === '#labs' && activeHash.startsWith('#lab-'));
              return (
                <li key={step.id}>
                  <a
                    href={step.targetHash}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHash(step.targetHash);
                    }}
                    className={`flex items-start justify-between gap-2 px-2 py-1.5 text-xs transition-colors ${
                      isCurrent
                        ? 'bg-[#f3efe7] font-semibold text-[#8c3b19]'
                        : 'text-[#44403c] hover:bg-[#faf7f1] hover:text-[#1c1917]'
                    }`}
                  >
                    <span className="leading-snug">{step.label}</span>
                    <span className="flex items-center gap-1 shrink-0 font-mono text-[10px] text-[#78716c]">
                      {isVisited ? (
                        <Check className="h-3.5 w-3.5 text-[#166534]" aria-label="Lido" />
                      ) : (
                        step.minutesEstimate
                      )}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-4 border-t border-[#e2ddd3] pt-3">
          <div className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1e3a5f]">
            Protocolo PRAMANA 5.1
          </div>
          <ul className="space-y-0.5 text-xs">
            {[
              { label: '§§1–14 Relatório Integral', hash: '#pramana' },
              { label: '§12 Metamatriz (101 Tópicos)', hash: '#pramana-metamatrix' },
              { label: 'R01–R15 & §4.1/§4.2 Módulos', hash: '#pramana-modules' },
              { label: '§11 Workflow & Grafo BFS', hash: '#pramana-workflow' },
              { label: 'Cobertura & Apêndices I–II', hash: '#pramana-coverage' },
            ].map((item) => {
              const isCurrent = activeHash === item.hash;
              return (
                <li key={item.hash}>
                  <a
                    href={item.hash}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHash(item.hash);
                    }}
                    className={`block px-2 py-1 transition-colors ${
                      isCurrent
                        ? 'bg-[#f3efe7] font-semibold text-[#1e3a5f]'
                        : 'text-[#44403c] hover:bg-[#faf7f1] hover:text-[#1c1917]'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-4 border-t border-[#e2ddd3] pt-3">
          <div className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#8c3b19]">
            Método CLINAMEN (Parte II)
          </div>
          <ul className="space-y-0.5 text-xs">
            {[
              { label: 'Consolidação Parte II & Matrizes', hash: '#clinamen' },
              { label: 'Relatório Terapêutico (§§1–15 · Latim)', hash: '#clinamen-terapeutica' },
              { label: 'Mensuração da Terapêutica (§9)', hash: '#lab-e-terapeutica' },
              { label: 'Fundamento, Contrato 12 & DAG', hash: '#clinamen-foundation' },
              { label: 'Fluxo Reversível (20 Etapas)', hash: '#clinamen-workflow' },
              { label: 'Curvas (11 pts), S0/S1 & 8D', hash: '#clinamen-curve' },
              { label: 'Anomalias, Contexto & Detectores', hash: '#clinamen-anomalies' },
              { label: 'Caso PICS & 7 Domínios', hash: '#clinamen-pics' },
              { label: 'M0–M6, Ref. Externas & Hashes', hash: '#clinamen-ablation' },
            ].map((item) => {
              const isCurrent = activeHash === item.hash;
              return (
                <li key={item.hash}>
                  <a
                    href={item.hash}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHash(item.hash);
                    }}
                    className={`block px-2 py-1 transition-colors ${
                      isCurrent
                        ? 'bg-[#f3efe7] font-semibold text-[#8c3b19]'
                        : 'text-[#44403c] hover:bg-[#faf7f1] hover:text-[#1c1917]'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-4 border-t border-[#e2ddd3] pt-3">
          <div className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#8c3b19]">
            Estudo de Caso — PICS
          </div>
          <ul className="space-y-0.5 text-xs">
            {[
              { label: '24 Módulos (MOD01–MOD24) & ETAPA25', hash: '#estudo-pics' },
              { label: 'Núcleo, Exponencial & Versões (§§3–8)', hash: '#pics-numericos' },
              { label: 'Cadeias A/B & 8 Estações (§§9–10)', hash: '#pics-cadeias' },
              { label: 'Mundos W1–W5, Captura & Fluxo (§§11–16)', hash: '#pics-identificabilidade' },
              { label: 'DAG, Curva 8D, MM01–MM24 & Livros', hash: '#pics-causal' },
              { label: 'Proveniência, Manifesto & Conclusão §25', hash: '#pics-proveniencia' },
            ].map((item) => {
              const isCurrent = activeHash === item.hash;
              return (
                <li key={item.hash}>
                  <a
                    href={item.hash}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHash(item.hash);
                    }}
                    className={`block min-w-0 px-2 py-1 transition-colors ${
                      isCurrent
                        ? 'bg-[#f3efe7] font-semibold text-[#8c3b19]'
                        : 'text-[#44403c] hover:bg-[#faf7f1] hover:text-[#1c1917]'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-5 border-t border-[#e2ddd3] pt-4 space-y-2">
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#57534e]">
            Monografia & Exportação Local
          </h3>
          <button
            type="button"
            onClick={onPrint}
            className="flex w-full items-center justify-center gap-2 border border-[#d6d0c4] bg-[#faf7f1] px-3 py-1.5 text-xs font-medium text-[#1c1917] transition-colors hover:border-[#8c3b19]"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Imprimir Monografia</span>
          </button>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center justify-center gap-1 border border-[#d6d0c4] bg-white px-2 py-1.5 font-mono text-[11px] text-[#292524] hover:border-[#1e3a5f]"
            >
              <Download className="h-3 w-3" aria-hidden="true" />
              <span>JSON</span>
            </button>
            <button
              type="button"
              onClick={onExportMarkdown}
              className="inline-flex items-center justify-center gap-1 border border-[#d6d0c4] bg-white px-2 py-1.5 font-mono text-[11px] text-[#292524] hover:border-[#1e3a5f]"
            >
              <Download className="h-3 w-3" aria-hidden="true" />
              <span>MD</span>
            </button>
            <button
              type="button"
              onClick={onExportAuditCsv}
              className="inline-flex items-center justify-center gap-1 border border-[#d6d0c4] bg-white px-2 py-1.5 font-mono text-[11px] text-[#292524] hover:border-[#1e3a5f]"
            >
              <Download className="h-3 w-3" aria-hidden="true" />
              <span>CSV</span>
            </button>
          </div>
          <p className="text-[11px] leading-snug text-[#78716c]">
            Execução 100% local e determinística. Exportações CSV protegem células contra injeção de fórmulas.
          </p>
        </div>
      </div>
    </aside>
  );
}
