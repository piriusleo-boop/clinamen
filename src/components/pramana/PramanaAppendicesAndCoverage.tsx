import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Search,
  Download,
  FileCode2,
} from 'lucide-react';
import {
  PRAMANA_COVERAGE_MATRIX,
  type PramanaCoverageStatus,
} from '../../data/pramanaCoverageMatrix';
import {
  PRAMANA_ACCESS_RECORDS_219,
  PRAMANA_ANNEXES_A01_A05,
  PRAMANA_APPENDIX_I_ORACLE,
  PRAMANA_APPENDIX_I_PYTHON,
  PRAMANA_AUDIT_A_L,
  PRAMANA_CLAIMS_C01_C12,
  PRAMANA_COMPLEMENTARY_H09,
  PRAMANA_FETCH_SCRIPTS,
  PRAMANA_HYPERLINK_GRAPH_STATS,
  PRAMANA_ISSUE_CODES_NOTE,
  PRAMANA_LIMITATIONS_6,
  PRAMANA_READING_EVIDENCE_19,
  PRAMANA_SOURCE_MANIFEST,
  PRAMANA_W_CONFRONTO_106,
} from '../../data/generatedPramanaData';
import { verifyAgainstAppendixIOracle } from '../../math/pramanaModules';
import { sanitizeUrl } from '../../utils/exportAndSecurity';
import { EpistemicMeta } from '../EpistemicMeta';

export type AppendixSubView = 'coverage' | 'appendix1' | 'appendix2' | 'audit14';

interface PramanaAppendicesAndCoverageProps {
  initialView?: AppendixSubView;
  onJumpTarget: (target: string) => void;
  onDownloadCoverageCsv: () => void;
  onDownloadPramanaJson: () => void;
}

const COVERAGE_STATUS_LABELS: { id: 'ALL' | PramanaCoverageStatus; label: string }[] = [
  { id: 'ALL', label: 'Todos' },
  { id: 'presente', label: 'presente' },
  { id: 'parcial', label: 'parcial' },
  { id: 'conflitante', label: 'conflitante' },
  { id: 'ausente', label: 'ausente' },
  { id: 'não verificado', label: 'não verificado' },
];

function getStatusBadgeStyle(status: PramanaCoverageStatus): string {
  switch (status) {
    case 'presente':
      return 'border-[#166534]/30 bg-[#f0fdf4] text-[#166534]';
    case 'parcial':
      return 'border-[#92400e]/30 bg-[#fffbeb] text-[#92400e]';
    case 'conflitante':
      return 'border-[#8c3b19]/40 bg-[#fef2f2] text-[#8c3b19]';
    case 'ausente':
      return 'border-[#991b1b]/40 bg-[#fef2f2] text-[#991b1b]';
    case 'não verificado':
    default:
      return 'border-[#57534e]/30 bg-[#f5f5f4] text-[#44403c]';
  }
}

function downloadJsonFile(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function PramanaAppendicesAndCoverage({
  initialView = 'coverage',
  onJumpTarget,
  onDownloadCoverageCsv,
  onDownloadPramanaJson,
}: PramanaAppendicesAndCoverageProps) {
  const [subView, setSubView] = useState<AppendixSubView>(initialView);
  const [coverageFilter, setCoverageFilter] = useState<'ALL' | PramanaCoverageStatus>('ALL');
  const [confrontoQuery, setConfrontoQuery] = useState('');
  const [accessQuery, setAccessQuery] = useState('');
  const [accessGroupFilter, setAccessGroupFilter] = useState<'ALL' | 'roots' | 'additional'>('ALL');
  const [accessStatusFilter, setAccessStatusFilter] = useState<'ALL' | '200' | 'FAIL'>('ALL');
  const [showPythonScript, setShowPythonScript] = useState(false);
  const [showOracleJson, setShowOracleJson] = useState(false);
  const [selectedFetchScript, setSelectedFetchScript] = useState<'none' | 'fetch_roots' | 'fetch_sub' | 'fetch_more'>('none');

  const oracleCheck = useMemo(
    () => verifyAgainstAppendixIOracle(PRAMANA_APPENDIX_I_ORACLE.results as unknown as Record<string, unknown>),
    []
  );
  const oracleMatchedCount = oracleCheck.rows.filter((r) => r.matches).length;
  const oracleTotalCount = oracleCheck.rows.length;

  const filteredCoverage = useMemo(() => {
    if (coverageFilter === 'ALL') return PRAMANA_COVERAGE_MATRIX;
    return PRAMANA_COVERAGE_MATRIX.filter((row) => row.status === coverageFilter);
  }, [coverageFilter]);

  const filteredConfronto = useMemo(() => {
    const q = confrontoQuery.trim().toLowerCase();
    if (!q) return PRAMANA_W_CONFRONTO_106;
    return PRAMANA_W_CONFRONTO_106.filter(
      (r) =>
        r.fonte.toLowerCase().includes(q) ||
        r.titulo.toLowerCase().includes(q) ||
        r.tema.toLowerCase().includes(q) ||
        r.relacaoERestricao.toLowerCase().includes(q) ||
        r.secao.toLowerCase().includes(q)
    );
  }, [confrontoQuery]);

  const filteredAccessRecords = useMemo(() => {
    const q = accessQuery.trim().toLowerCase();
    return PRAMANA_ACCESS_RECORDS_219.filter((rec) => {
      if (accessGroupFilter !== 'ALL' && rec.group !== accessGroupFilter) return false;
      if (accessStatusFilter === '200' && rec.httpStatus !== '200') return false;
      if (accessStatusFilter === 'FAIL' && rec.httpStatus === '200') return false;
      if (!q) return true;
      return (
        rec.id.toLowerCase().includes(q) ||
        rec.pai.toLowerCase().includes(q) ||
        rec.url.toLowerCase().includes(q) ||
        rec.ancora.toLowerCase().includes(q) ||
        rec.httpStatus.toLowerCase().includes(q) ||
        rec.acessoDireto.toLowerCase().includes(q)
      );
    });
  }, [accessQuery, accessGroupFilter, accessStatusFilter]);

  const coverageCounts = useMemo(() => {
    const map: Record<PramanaCoverageStatus, number> = {
      presente: 0,
      parcial: 0,
      conflitante: 0,
      ausente: 0,
      'não verificado': 0,
    };
    for (const row of PRAMANA_COVERAGE_MATRIX) {
      map[row.status] += 1;
    }
    return map;
  }, []);

  return (
    <div id="pramana-coverage" className="space-y-6">
      {/* Barra de subvisões dos Apêndices & Cobertura */}
      <div className="border border-[#e2ddd3] bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2ddd3] pb-3">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
              Auditoria, Apêndices I–II &amp; Rastreamento Integral
            </span>
            <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
              Cobertura PRAMANA 5.1, Oráculo Python e Apêndice Documental W001–W219
            </h3>
          </div>
          <EpistemicMeta
            state="OBSERVADO"
            genealogy={`SHA-256 ${PRAMANA_SOURCE_MANIFEST.sha256.slice(0, 12)}… · ${PRAMANA_ACCESS_RECORDS_219.length} ACCESS_RECORDs`}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Subseções de Apêndices e Cobertura">
            {(
              [
                { id: 'coverage', label: `Matriz de Cobertura (${PRAMANA_COVERAGE_MATRIX.length})` },
                { id: 'appendix1', label: `Apêndice I · Python & Oráculo (${oracleMatchedCount}/${oracleTotalCount})` },
                { id: 'appendix2', label: `§13 & Apêndice II · W001–W219 (${PRAMANA_ACCESS_RECORDS_219.length})` },
                { id: 'audit14', label: '§14 Claims C01–C12, Limites & Auditoria A–L' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={subView === tab.id}
                onClick={() => setSubView(tab.id)}
                className={`border px-3 py-1.5 font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
                  subView === tab.id
                    ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white'
                    : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#1c1917] hover:border-[#8c3b19]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onDownloadCoverageCsv}
              className="inline-flex items-center gap-1.5 border border-[#d6d0c4] bg-white px-2.5 py-1.5 font-mono text-[11px] text-[#1c1917] hover:border-[#1e3a5f] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CSV Cobertura</span>
            </button>
            <button
              type="button"
              onClick={onDownloadPramanaJson}
              className="inline-flex items-center gap-1.5 border border-[#d6d0c4] bg-white px-2.5 py-1.5 font-mono text-[11px] text-[#1c1917] hover:border-[#1e3a5f] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>JSON Completo</span>
            </button>
          </div>
        </div>
      </div>

      {/* 1. MATRIZ DE COBERTURA PRAMANA 5.1 */}
      {subView === 'coverage' ? (
        <section className="border border-[#e2ddd3] bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="font-serif text-xl font-semibold text-[#1c1917]">
                Inventário Explícito de Cobertura (RELATORIO_LUCRECIO_PRAMANA_5_1.md)
              </h4>
              <p className="mt-1 text-xs text-[#57534e]">
                Taxonomia fechada por item: <code className="font-mono">presente</code> ({coverageCounts.presente}) ·{' '}
                <code className="font-mono">parcial</code> ({coverageCounts.parcial}) ·{' '}
                <code className="font-mono">conflitante</code> ({coverageCounts.conflitante}) ·{' '}
                <code className="font-mono">ausente</code> ({coverageCounts.ausente}) ·{' '}
                <code className="font-mono">não verificado</code> ({coverageCounts['não verificado']}).
              </p>
            </div>
            <div className="flex flex-wrap gap-1">
              {COVERAGE_STATUS_LABELS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setCoverageFilter(st.id)}
                  className={`border px-2.5 py-1 font-mono text-[11px] whitespace-nowrap shrink-0 ${
                    coverageFilter === st.id
                      ? 'border-[#8c3b19] bg-[#8c3b19] text-white'
                      : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#44403c] hover:border-[#8c3b19]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto border border-[#e2ddd3]">
            <table className="w-full min-w-[920px] border-collapse text-left text-xs">
              <thead className="bg-[#f3efe7] font-mono text-[11px] uppercase tracking-wider text-[#44403c]">
                <tr>
                  <th className="border-b border-[#e2ddd3] px-3 py-2">Seção / Linhas</th>
                  <th className="border-b border-[#e2ddd3] px-3 py-2">Requisito &amp; Natureza</th>
                  <th className="border-b border-[#e2ddd3] px-3 py-2">Componente &amp; Função</th>
                  <th className="border-b border-[#e2ddd3] px-3 py-2">Teste &amp; Resultado</th>
                  <th className="border-b border-[#e2ddd3] px-3 py-2">Pendência Declarada</th>
                  <th className="border-b border-[#e2ddd3] px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2ddd3]">
                {filteredCoverage.map((row, idx) => (
                  <tr key={`${row.secao}-${idx}`} className="align-top hover:bg-[#faf7f1]">
                    <td className="px-3 py-2.5 font-mono text-[11px] text-[#1c1917]">
                      <div className="font-semibold text-[#8c3b19]">{row.secao}</div>
                      <div className="text-[#78716c] tabular-nums">{row.linhas}</div>
                    </td>
                    <td className="px-3 py-2.5 text-[#292524]">
                      <div>{row.requisito}</div>
                      <div className="mt-0.5 font-mono text-[10px] text-[#57534e]">{row.natureza}</div>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-[#1e3a5f]">
                      <div>{row.componente}</div>
                      <div className="text-[#57534e]">{row.funcao}</div>
                    </td>
                    <td className="px-3 py-2.5 text-[#292524]">
                      <div className="font-mono text-[11px] text-[#57534e]">{row.teste}</div>
                      <div className="mt-0.5">{row.resultado}</div>
                    </td>
                    <td className="px-3 py-2.5 text-[#57534e]">{row.pendencia}</td>
                    <td className="px-3 py-2.5">
                      <span className={`inline-block border px-2 py-0.5 font-mono text-[11px] ${getStatusBadgeStyle(row.status)}`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* 2. APÊNDICE TÉCNICO I */}
      {subView === 'appendix1' ? (
        <section id="pramana-appendix-1" className="border border-[#e2ddd3] bg-white p-5 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-3">
            <div>
              <h4 className="font-serif text-xl font-semibold text-[#1c1917]">
                Apêndice Técnico I — Reconciliação Determinística TypeScript vs. Python {PRAMANA_APPENDIX_I_ORACLE.python}
              </h4>
              <p className="mt-1 font-mono text-[11px] text-[#57534e]">
                code_sha256: {PRAMANA_APPENDIX_I_ORACLE.code_sha256} · synthetic_only:{' '}
                {String(PRAMANA_APPENDIX_I_ORACLE.synthetic_only)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-xs ${
                  oracleCheck.allMatched
                    ? 'border-[#166534]/30 bg-[#f0fdf4] text-[#166534]'
                    : 'border-[#8c3b19]/30 bg-[#fef2f2] text-[#8c3b19]'
                }`}
              >
                {oracleCheck.allMatched ? (
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span className="tabular-nums">
                  {oracleMatchedCount}/{oracleTotalCount} casos reconciliados
                </span>
              </span>
              <button
                type="button"
                onClick={() => downloadJsonFile('pramana_calculos_oracle.json', PRAMANA_APPENDIX_I_ORACLE)}
                className="inline-flex items-center gap-1 border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1 font-mono text-[11px] text-[#1c1917] hover:border-[#1e3a5f]"
              >
                <Download className="h-3 w-3" aria-hidden="true" />
                <span>calculos.json</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-[#e2ddd3]">
            <table className="w-full min-w-[760px] border-collapse text-left text-xs">
              <thead className="bg-[#f3efe7] font-mono text-[11px] uppercase tracking-wider text-[#44403c]">
                <tr>
                  <th className="border-b border-[#e2ddd3] px-3 py-2">Módulo</th>
                  <th className="border-b border-[#e2ddd3] px-3 py-2">Reconciliação Determinística (TS vs. Python 3.12.16)</th>
                  <th className="border-b border-[#e2ddd3] px-3 py-2">Status</th>
                  <th className="border-b border-[#e2ddd3] px-3 py-2">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2ddd3]">
                {oracleCheck.rows.map((r) => {
                  const modTarget = r.moduleId.slice(0, 3);
                  return (
                    <tr key={r.moduleId} className="hover:bg-[#faf7f1]">
                      <td className="px-3 py-2 font-mono font-semibold text-[#1c1917]">{r.moduleId}</td>
                      <td className="px-3 py-2 font-mono text-[11px] text-[#1e3a5f] tabular-nums">{r.detail}</td>
                      <td className="px-3 py-2 font-mono text-[11px]">
                        <span className={r.matches ? 'text-[#166534] font-semibold' : 'text-[#8c3b19] font-semibold'}>
                          {r.matches ? 'EXACT_MATCH' : 'DIVERGENTE'}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <button
                          type="button"
                          onClick={() => onJumpTarget(`pramana:modules:${modTarget}`)}
                          className="font-mono text-[11px] text-[#8c3b19] hover:underline"
                        >
                          Abrir {modTarget}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowPythonScript((v) => !v)}
              className="inline-flex items-center gap-1.5 border border-[#d6d0c4] bg-[#fbf9f5] px-3 py-1.5 font-mono text-xs text-[#1c1917] hover:border-[#1e3a5f]"
            >
              <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showPythonScript ? 'Ocultar Script Python de Referência' : 'Ver Script Python de Referência (Apêndice I)'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowOracleJson((v) => !v)}
              className="inline-flex items-center gap-1.5 border border-[#d6d0c4] bg-[#fbf9f5] px-3 py-1.5 font-mono text-xs text-[#1c1917] hover:border-[#1e3a5f]"
            >
              <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showOracleJson ? 'Ocultar calculos.json Bruto' : 'Ver calculos.json Bruto'}</span>
            </button>
          </div>

          {showPythonScript ? (
            <pre className="max-h-96 overflow-auto border border-[#e2ddd3] bg-[#1c1917] p-4 font-mono text-[11px] leading-relaxed text-[#f5f5f4]">
              {PRAMANA_APPENDIX_I_PYTHON}
            </pre>
          ) : null}

          {showOracleJson ? (
            <pre className="max-h-96 overflow-auto border border-[#e2ddd3] bg-[#1c1917] p-4 font-mono text-[11px] leading-relaxed text-[#f5f5f4]">
              {JSON.stringify(PRAMANA_APPENDIX_I_ORACLE, null, 2)}
            </pre>
          ) : null}
        </section>
      ) : null}

      {/* 3. §13 & APÊNDICE TÉCNICO II */}
      {subView === 'appendix2' ? (
        <div id="pramana-appendix-2" className="space-y-6">
          {/* Anexos Locais A01–A05 */}
          <section className="border border-[#e2ddd3] bg-white p-5 space-y-3">
            <h4 className="font-serif text-xl font-semibold text-[#1c1917]">
              §13.1 Inventário Local e Hashes SHA-256 (A01–A05)
            </h4>
            <p className="text-xs text-[#57534e]">
              {PRAMANA_SOURCE_MANIFEST.copyrightExclusionNote}
            </p>
            <div className="overflow-x-auto border border-[#e2ddd3]">
              <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                <thead className="bg-[#f3efe7] font-mono text-[11px] uppercase tracking-wider text-[#44403c]">
                  <tr>
                    <th className="border-b border-[#e2ddd3] px-3 py-2">ID</th>
                    <th className="border-b border-[#e2ddd3] px-3 py-2">Arquivo</th>
                    <th className="border-b border-[#e2ddd3] px-3 py-2">Bytes</th>
                    <th className="border-b border-[#e2ddd3] px-3 py-2">Extensão e Nível</th>
                    <th className="border-b border-[#e2ddd3] px-3 py-2">SHA-256</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3]">
                  {PRAMANA_ANNEXES_A01_A05.map((a) => (
                    <tr key={a.id} className="hover:bg-[#faf7f1]">
                      <td className="px-3 py-2 font-mono font-semibold text-[#8c3b19]">{a.id}</td>
                      <td className="px-3 py-2 font-mono text-[11px] text-[#1c1917]">{a.nomeExato}</td>
                      <td className="px-3 py-2 font-mono text-[11px] tabular-nums">{a.bytes.toLocaleString('pt-BR')}</td>
                      <td className="px-3 py-2 text-[#44403c]">{a.extensaoENivel}</td>
                      <td className="px-3 py-2 font-mono text-[10px] text-[#57534e]">{a.sha256}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* §13.3 Confronto W001–W106 */}
          <section className="border border-[#e2ddd3] bg-white p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-serif text-xl font-semibold text-[#1c1917]">
                §13.3 Quadro Completo de Confronto das Fontes W001–W106 ({filteredConfronto.length}/{PRAMANA_W_CONFRONTO_106.length})
              </h4>
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[#78716c]" aria-hidden="true" />
                <input
                  type="search"
                  value={confrontoQuery}
                  onChange={(e) => setConfrontoQuery(e.target.value)}
                  placeholder="Filtrar W001–W106..."
                  className="w-full border border-[#d6d0c4] bg-[#fbf9f5] py-1.5 pl-8 pr-2 text-xs text-[#1c1917]"
                />
              </div>
            </div>
            <div className="max-h-96 overflow-auto border border-[#e2ddd3]">
              <table className="w-full min-w-[760px] border-collapse text-left text-xs">
                <thead className="sticky top-0 bg-[#f3efe7] font-mono text-[11px] uppercase tracking-wider text-[#44403c]">
                  <tr>
                    <th className="border-b border-[#e2ddd3] px-3 py-2">Fonte</th>
                    <th className="border-b border-[#e2ddd3] px-3 py-2">Título</th>
                    <th className="border-b border-[#e2ddd3] px-3 py-2">Tema</th>
                    <th className="border-b border-[#e2ddd3] px-3 py-2">Relação e Restrição</th>
                    <th className="border-b border-[#e2ddd3] px-3 py-2">Seção</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3]">
                  {filteredConfronto.map((r) => (
                    <tr key={r.fonte} className="hover:bg-[#faf7f1]">
                      <td className="px-3 py-2 font-mono font-semibold text-[#1e3a5f]">{r.fonte}</td>
                      <td className="px-3 py-2 text-[#1c1917]">{r.titulo}</td>
                      <td className="px-3 py-2 text-[#44403c]">{r.tema}</td>
                      <td className="px-3 py-2 text-[#292524]">{r.relacaoERestricao}</td>
                      <td className="px-3 py-2 font-mono text-[11px] text-[#8c3b19]">{r.secao}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* §13.4 (19) & §13.5 (H01–H09) */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="border border-[#e2ddd3] bg-white p-5 space-y-3">
              <h4 className="font-serif text-lg font-semibold text-[#1c1917]">
                §13.4 Sub-fontes com Leitura por Retorno Específico ({PRAMANA_READING_EVIDENCE_19.length})
              </h4>
              <div className="max-h-80 overflow-auto border border-[#e2ddd3]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="sticky top-0 bg-[#f3efe7] font-mono text-[10px] uppercase tracking-wider text-[#44403c]">
                    <tr>
                      <th className="border-b border-[#e2ddd3] px-2.5 py-2">ID</th>
                      <th className="border-b border-[#e2ddd3] px-2.5 py-2">Âncora &amp; Localizador</th>
                      <th className="border-b border-[#e2ddd3] px-2.5 py-2">Entailment Limitado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e2ddd3]">
                    {PRAMANA_READING_EVIDENCE_19.map((item) => (
                      <tr key={item.id}>
                        <td className="px-2.5 py-2 font-mono font-semibold text-[#8c3b19]">{item.id}</td>
                        <td className="px-2.5 py-2">
                          <div className="font-medium text-[#1c1917]">{item.ancora}</div>
                          <div className="font-mono text-[10px] text-[#57534e] break-all">{item.acessoELocalizador}</div>
                        </td>
                        <td className="px-2.5 py-2 text-[#44403c]">{item.entailmentLimitado}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="border border-[#e2ddd3] bg-white p-5 space-y-3">
              <h4 className="font-serif text-lg font-semibold text-[#1c1917]">
                §13.5 Fontes Humanísticas e Epistêmicas Complementares (H01–H09)
              </h4>
              <div className="max-h-80 overflow-auto border border-[#e2ddd3]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="sticky top-0 bg-[#f3efe7] font-mono text-[10px] uppercase tracking-wider text-[#44403c]">
                    <tr>
                      <th className="border-b border-[#e2ddd3] px-2.5 py-2">ID</th>
                      <th className="border-b border-[#e2ddd3] px-2.5 py-2">Âncora / URL</th>
                      <th className="border-b border-[#e2ddd3] px-2.5 py-2">Papel e Limitação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e2ddd3]">
                    {PRAMANA_COMPLEMENTARY_H09.map((h) => {
                      const rawUrl = h.urlERetorno.split(' · ')[0] ?? '';
                      const safe = sanitizeUrl(rawUrl);
                      return (
                        <tr key={h.id}>
                          <td className="px-2.5 py-2 font-mono font-semibold text-[#1e3a5f]">{h.id}</td>
                          <td className="px-2.5 py-2">
                            <div className="font-medium text-[#1c1917]">{h.ancora}</div>
                            {safe !== '#' ? (
                              <a
                                href={safe}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-mono text-[10px] text-[#1e3a5f] hover:underline break-all"
                              >
                                <span>{rawUrl}</span>
                                <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                              </a>
                            ) : (
                              <span className="font-mono text-[10px] text-[#57534e]">{h.urlERetorno}</span>
                            )}
                          </td>
                          <td className="px-2.5 py-2 text-[#44403c]">{h.papelELimitacao}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Apêndice II: 219 ACCESS_RECORDs */}
          <section className="border border-[#e2ddd3] bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-serif text-xl font-semibold text-[#1c1917]">
                  Apêndice Técnico II — Registro Integral de Acessos Web W001–W219 ({filteredAccessRecords.length}/{PRAMANA_ACCESS_RECORDS_219.length})
                </h4>
                <p className="text-xs text-[#57534e]">
                  106 raízes do catálogo + 113 descendentes. Todas as URLs são sanitizadas por <code className="font-mono">sanitizeUrl()</code>; nenhuma é buscada pelo cliente.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filtrar grupo de acesso"
                  value={accessGroupFilter}
                  onChange={(e) => setAccessGroupFilter(e.target.value as 'ALL' | 'roots' | 'additional')}
                  className="border border-[#d6d0c4] bg-[#fbf9f5] px-2 py-1 font-mono text-xs"
                >
                  <option value="ALL">Todos (219)</option>
                  <option value="roots">Raízes W001–W106 (106)</option>
                  <option value="additional">Adicionais W107–W219 (113)</option>
                </select>
                <select
                  aria-label="Filtrar HTTP status"
                  value={accessStatusFilter}
                  onChange={(e) => setAccessStatusFilter(e.target.value as 'ALL' | '200' | 'FAIL')}
                  className="border border-[#d6d0c4] bg-[#fbf9f5] px-2 py-1 font-mono text-xs"
                >
                  <option value="ALL">Todos HTTP</option>
                  <option value="200">HTTP 200</option>
                  <option value="FAIL">Falhas / Bloqueios</option>
                </select>
                <div className="relative w-56">
                  <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[#78716c]" aria-hidden="true" />
                  <input
                    type="search"
                    value={accessQuery}
                    onChange={(e) => setAccessQuery(e.target.value)}
                    placeholder="Buscar W-ID, URL, âncora..."
                    className="w-full border border-[#d6d0c4] bg-[#fbf9f5] py-1 pl-8 pr-2 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="max-h-[420px] overflow-auto border border-[#e2ddd3]">
              <table className="w-full min-w-[960px] border-collapse text-left text-xs">
                <thead className="sticky top-0 bg-[#f3efe7] font-mono text-[10px] uppercase tracking-wider text-[#44403c]">
                  <tr>
                    <th className="border-b border-[#e2ddd3] px-2.5 py-2">ID / Pai</th>
                    <th className="border-b border-[#e2ddd3] px-2.5 py-2">HTTP / Acesso</th>
                    <th className="border-b border-[#e2ddd3] px-2.5 py-2">Bytes / Links</th>
                    <th className="border-b border-[#e2ddd3] px-2.5 py-2">URL Solicitada</th>
                    <th className="border-b border-[#e2ddd3] px-2.5 py-2">Âncora / Retorno Web</th>
                    <th className="border-b border-[#e2ddd3] px-2.5 py-2">SHA-256</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3]">
                  {filteredAccessRecords.map((rec) => {
                    const safeHref = sanitizeUrl(rec.url);
                    return (
                      <tr key={rec.id} className="align-top hover:bg-[#faf7f1]">
                        <td className="px-2.5 py-2 font-mono text-[11px]">
                          <div className="font-semibold text-[#8c3b19]">{rec.id}</div>
                          <div className="text-[#78716c]">{rec.pai}</div>
                        </td>
                        <td className="px-2.5 py-2 font-mono text-[11px]">
                          <div className={rec.httpStatus === '200' ? 'text-[#166534] font-semibold' : 'text-[#8c3b19] font-semibold'}>
                            {rec.httpStatus}
                          </div>
                          <div className="text-[#44403c]">{rec.acessoDireto}</div>
                        </td>
                        <td className="px-2.5 py-2 font-mono text-[11px] tabular-nums text-[#44403c]">
                          <div>{rec.bytes !== null ? `${rec.bytes.toLocaleString('pt-BR')} B` : '—'}</div>
                          <div className="text-[#78716c]">{rec.links !== null ? `${rec.links} links` : '—'}</div>
                        </td>
                        <td className="px-2.5 py-2 max-w-xs break-all">
                          {safeHref !== '#' ? (
                            <a
                              href={safeHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-[10px] text-[#1e3a5f] hover:underline"
                            >
                              <span>{rec.url}</span>
                              <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                            </a>
                          ) : (
                            <span className="font-mono text-[10px] text-[#78716c]">{rec.url}</span>
                          )}
                        </td>
                        <td className="px-2.5 py-2 text-[#292524]">
                          <div className="font-medium">{rec.ancora}</div>
                          <div className="font-mono text-[10px] text-[#78716c]">{rec.retornoWeb}</div>
                        </td>
                        <td className="px-2.5 py-2 font-mono text-[10px] text-[#57534e]">
                          {rec.sha256 ? `${rec.sha256.slice(0, 16)}…` : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Grafo TSV de Hiperlinks (14.373 URLs distintas) & Scripts fetch_*.py */}
          <section className="border border-[#e2ddd3] bg-white p-5 space-y-4">
            <h4 className="font-serif text-xl font-semibold text-[#1c1917]">
              Grafo Completo de Hiperlinks Extraídos (TSV · Apêndice II) &amp; Scripts de Coleta
            </h4>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 font-mono text-xs">
              <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-3">
                <div className="text-[10px] uppercase text-[#57534e]">Ocorrências brutas (todas as rodadas)</div>
                <div className="mt-1 text-lg font-semibold text-[#1c1917] tabular-nums">
                  {PRAMANA_HYPERLINK_GRAPH_STATS.rawOccurrencesAllRounds.toLocaleString('pt-BR')}
                </div>
              </div>
              <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-3">
                <div className="text-[10px] uppercase text-[#57534e]">URLs distintas (TSV)</div>
                <div className="mt-1 text-lg font-semibold text-[#1c1917] tabular-nums">
                  {PRAMANA_HYPERLINK_GRAPH_STATS.distinctUrlsAllRounds.toLocaleString('pt-BR')}
                </div>
              </div>
              <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-3">
                <div className="text-[10px] uppercase text-[#57534e]">Tentativas diretas casadas</div>
                <div className="mt-1 text-lg font-semibold text-[#1e3a5f] tabular-nums">
                  {PRAMANA_HYPERLINK_GRAPH_STATS.matchedDirectAttempts.toLocaleString('pt-BR')}
                </div>
              </div>
              <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-3">
                <div className="text-[10px] uppercase text-[#57534e]">Candidatas não visitadas</div>
                <div className="mt-1 text-lg font-semibold text-[#8c3b19] tabular-nums">
                  {PRAMANA_HYPERLINK_GRAPH_STATS.unvisitedCandidates.toLocaleString('pt-BR')}
                </div>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="border border-[#e2ddd3]">
                <div className="border-b border-[#e2ddd3] bg-[#f3efe7] px-3 py-2 font-mono text-[11px] font-semibold uppercase text-[#44403c]">
                  Top 12 Origens por Grau de Saída ({PRAMANA_HYPERLINK_GRAPH_STATS.distinctOriginCount} origens)
                </div>
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-[#fbf9f5] font-mono text-[10px] text-[#57534e]">
                    <tr>
                      <th className="border-b border-[#e2ddd3] px-3 py-1.5">Origem</th>
                      <th className="border-b border-[#e2ddd3] px-3 py-1.5">Links Distintos</th>
                      <th className="border-b border-[#e2ddd3] px-3 py-1.5">Tentados</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e2ddd3] font-mono text-[11px] tabular-nums">
                    {PRAMANA_HYPERLINK_GRAPH_STATS.topOriginsByOutdegree.slice(0, 12).map((o) => (
                      <tr key={o.originId}>
                        <td className="px-3 py-1.5 font-semibold text-[#8c3b19]">{o.originId}</td>
                        <td className="px-3 py-1.5">{o.total.toLocaleString('pt-BR')}</td>
                        <td className="px-3 py-1.5 text-[#1e3a5f]">{o.attempted}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border border-[#e2ddd3]">
                <div className="border-b border-[#e2ddd3] bg-[#f3efe7] px-3 py-2 font-mono text-[11px] font-semibold uppercase text-[#44403c]">
                  Top 12 Hosts Distintos ({PRAMANA_HYPERLINK_GRAPH_STATS.distinctHostCount} hosts)
                </div>
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-[#fbf9f5] font-mono text-[10px] text-[#57534e]">
                    <tr>
                      <th className="border-b border-[#e2ddd3] px-3 py-1.5">Host</th>
                      <th className="border-b border-[#e2ddd3] px-3 py-1.5">URLs Distintas</th>
                      <th className="border-b border-[#e2ddd3] px-3 py-1.5">Tentadas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e2ddd3] font-mono text-[11px] tabular-nums">
                    {PRAMANA_HYPERLINK_GRAPH_STATS.topHostsByDistinctUrls.slice(0, 12).map((h) => (
                      <tr key={h.host}>
                        <td className="px-3 py-1.5 font-semibold text-[#1c1917]">{h.host}</td>
                        <td className="px-3 py-1.5">{h.total.toLocaleString('pt-BR')}</td>
                        <td className="px-3 py-1.5 text-[#1e3a5f]">{h.attempted}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'fetch_roots', label: 'fetch_roots.py' },
                  { id: 'fetch_sub', label: 'fetch_sub.py' },
                  { id: 'fetch_more', label: 'fetch_more.py' },
                ] as const
              ).map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setSelectedFetchScript((prev) => (prev === sc.id ? 'none' : sc.id))}
                  className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-xs ${
                    selectedFetchScript === sc.id
                      ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white'
                      : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#1c1917] hover:border-[#1e3a5f]'
                  }`}
                >
                  <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{selectedFetchScript === sc.id ? `Ocultar ${sc.label}` : `Ver ${sc.label}`}</span>
                </button>
              ))}
            </div>

            {selectedFetchScript !== 'none' ? (
              <pre className="max-h-96 overflow-auto border border-[#e2ddd3] bg-[#1c1917] p-4 font-mono text-[11px] leading-relaxed text-[#f5f5f4]">
                {PRAMANA_FETCH_SCRIPTS[selectedFetchScript]}
              </pre>
            ) : null}
          </section>
        </div>
      ) : null}

      {/* 4. §14 CLAIMS C01–C12, 6 LIMITAÇÕES E AUDITORIA A–L */}
      {subView === 'audit14' ? (
        <div id="pramana-audit-14" className="space-y-6">
          <section className="border border-[#e2ddd3] bg-white p-5 space-y-3">
            <h4 className="font-serif text-xl font-semibold text-[#1c1917]">
              §14.1 Quadro de Afirmações e Falseabilidade (C01–C12)
            </h4>
            <div className="overflow-x-auto border border-[#e2ddd3]">
              <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                <thead className="bg-[#f3efe7] font-mono text-[11px] uppercase tracking-wider text-[#44403c]">
                  <tr>
                    <th className="border-b border-[#e2ddd3] px-3 py-2">Claim</th>
                    <th className="border-b border-[#e2ddd3] px-3 py-2">Enunciado</th>
                    <th className="border-b border-[#e2ddd3] px-3 py-2">Estado / Origem</th>
                    <th className="border-b border-[#e2ddd3] px-3 py-2">Suporte e Condição</th>
                    <th className="border-b border-[#e2ddd3] px-3 py-2">Falseador ou Situação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3]">
                  {PRAMANA_CLAIMS_C01_C12.map((c) => (
                    <tr key={c.claim} className="align-top hover:bg-[#faf7f1]">
                      <td className="px-3 py-2 font-mono font-semibold text-[#8c3b19]">{c.claim}</td>
                      <td className="px-3 py-2 text-[#1c1917]">{c.enunciado}</td>
                      <td className="px-3 py-2 font-mono text-[11px] text-[#1e3a5f]">{c.estadoOrigem}</td>
                      <td className="px-3 py-2 text-[#44403c]">{c.suporteECondicao}</td>
                      <td className="px-3 py-2 text-[#8c3b19]">{c.falseadorOuSituacao}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="border border-[#e2ddd3] bg-white p-5 space-y-3">
            <h4 className="font-serif text-xl font-semibold text-[#1c1917]">
              §14.2 Limitações Estruturais Declaradas (6 Requisitos Materiais)
            </h4>
            <div className="overflow-x-auto border border-[#e2ddd3]">
              <table className="w-full min-w-[700px] border-collapse text-left text-xs">
                <thead className="bg-[#f3efe7] font-mono text-[11px] uppercase tracking-wider text-[#44403c]">
                  <tr>
                    <th className="border-b border-[#e2ddd3] px-3 py-2">Requisito</th>
                    <th className="border-b border-[#e2ddd3] px-3 py-2">Status</th>
                    <th className="border-b border-[#e2ddd3] px-3 py-2">Condição Concreta para Admissibilidade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3]">
                  {PRAMANA_LIMITATIONS_6.map((l, i) => (
                    <tr key={i} className="align-top hover:bg-[#faf7f1]">
                      <td className="px-3 py-2 font-medium text-[#1c1917]">{l.requisito}</td>
                      <td className="px-3 py-2 font-mono text-[11px] text-[#8c3b19]">{l.status}</td>
                      <td className="px-3 py-2 text-[#44403c]">{l.condicaoConcreta}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="border border-[#e2ddd3] bg-white p-5 space-y-3">
            <h4 className="font-serif text-xl font-semibold text-[#1c1917]">
              §14.3 Verificação Estrutural A–L e Códigos de Pendência (ISSUE_CODES)
            </h4>
            <div className="overflow-x-auto border border-[#e2ddd3]">
              <table className="w-full min-w-[700px] border-collapse text-left text-xs">
                <thead className="bg-[#f3efe7] font-mono text-[11px] uppercase tracking-wider text-[#44403c]">
                  <tr>
                    <th className="border-b border-[#e2ddd3] px-3 py-2">Dimensão</th>
                    <th className="border-b border-[#e2ddd3] px-3 py-2">Verificação &amp; Ponteiro</th>
                    <th className="border-b border-[#e2ddd3] px-3 py-2">Lacuna Material</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3]">
                  {PRAMANA_AUDIT_A_L.map((row) => (
                    <tr key={row.item} className="align-top hover:bg-[#faf7f1]">
                      <td className="px-3 py-2 font-mono font-semibold text-[#1e3a5f]">{row.item}</td>
                      <td className="px-3 py-2 text-[#292524]">{row.verificacaoEPonteiro}</td>
                      <td className="px-3 py-2 text-[#8c3b19]">{row.lacunaMaterial}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border border-[#e2ddd3] bg-[#fef2f2]/60 p-3 text-xs leading-relaxed text-[#44403c]">
              {PRAMANA_ISSUE_CODES_NOTE}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
