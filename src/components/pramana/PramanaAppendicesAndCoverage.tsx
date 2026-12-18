import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Search,
} from 'lucide-react';
import {
  PRAMANA_COVERAGE_MATRIX,
  type PramanaCoverageStatus,
} from '../../data/pramanaCoverageMatrix';
import {
  PRAMANA_ACCESS_RECORDS_219,
  PRAMANA_ANNEXES_A01_A05,
  PRAMANA_APPENDIX_I_ORACLE,
  PRAMANA_AUDIT_A_L,
  PRAMANA_CLAIMS_C01_C12,
  PRAMANA_COMPLEMENTARY_H09,
  PRAMANA_HYPERLINK_GRAPH_STATS,
  PRAMANA_LIMITATIONS_6,
  PRAMANA_READING_EVIDENCE_19,
  PRAMANA_SOURCE_MANIFEST,
  PRAMANA_W_CONFRONTO_106,
} from '../../data/generatedPramanaData';
import { verifyAgainstAppendixIOracle } from '../../math/pramanaModules';
import { sanitizeUrl } from '../../utils/exportAndSecurity';
import { EpistemicMeta } from '../EpistemicMeta';
import { formatCoverageStatusLabel } from '../../utils/scientificPresentation';

export type AppendixSubView = 'coverage' | 'appendix1' | 'appendix2' | 'audit14';

interface PramanaAppendicesAndCoverageProps {
  initialView?: AppendixSubView;
  onJumpTarget: (target: string) => void;
}

const COVERAGE_STATUS_LABELS: { id: 'ALL' | PramanaCoverageStatus; label: string }[] = [
  { id: 'ALL', label: 'Todos' },
  { id: 'presente', label: 'Presente' },
  { id: 'parcial', label: 'Parcial' },
  { id: 'conflitante', label: 'Divergente' },
  { id: 'ausente', label: 'Ausente' },
  { id: 'não verificado', label: 'Não verificada' },
];

function getStatusBadgeStyle(status: PramanaCoverageStatus): string {
  switch (status) {
    case 'presente':
      return 'border-[#365B49]/30 bg-[#EFF5F2] text-[#365B49]';
    case 'parcial':
      return 'border-[#80521E]/30 bg-[#FAF5EB] text-[#80521E]';
    case 'conflitante':
      return 'border-[#8A4935]/40 bg-[#FBF3F2] text-[#8A4935]';
    case 'ausente':
      return 'border-[#913E35]/40 bg-[#FBF3F2] text-[#913E35]';
    case 'não verificado':
    default:
      return 'border-[#52616A]/30 bg-[#F6F3EB] text-[#252A2D]';
  }
}

export function PramanaAppendicesAndCoverage({
  initialView = 'coverage',
  onJumpTarget,
}: PramanaAppendicesAndCoverageProps) {
  const [subView, setSubView] = useState<AppendixSubView>(initialView);
  const [coverageFilter, setCoverageFilter] = useState<'ALL' | PramanaCoverageStatus>('ALL');
  const [confrontoQuery, setConfrontoQuery] = useState('');
  const [accessQuery, setAccessQuery] = useState('');
  const [accessGroupFilter, setAccessGroupFilter] = useState<'ALL' | 'roots' | 'additional'>('ALL');
  const [accessStatusFilter, setAccessStatusFilter] = useState<'ALL' | '200' | 'FAIL'>('ALL');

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
      {/* Barra de subvisões dos apêndices e validação */}
      <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8D0C0] pb-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide text-[#8A4935]">
              Apêndices, fontes consultadas e validação matemática
            </span>
            <h3 className="font-serif text-2xl font-semibold text-[#192E40]">
              Cobertura temática, conferência numérica e registro de fontes
            </h3>
          </div>
          <EpistemicMeta
            state="OBSERVADO"
            genealogy={`${PRAMANA_ACCESS_RECORDS_219.length} registros bibliográficos e documentais inventariados`}
          />
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Subseções de apêndices e validação">
          {(
            [
              { id: 'coverage', label: `Cobertura documental (${PRAMANA_COVERAGE_MATRIX.length})` },
              { id: 'appendix1', label: `Conferência matemática (${oracleMatchedCount}/${oracleTotalCount})` },
              { id: 'appendix2', label: `Fontes e referências (${PRAMANA_ACCESS_RECORDS_219.length})` },
              { id: 'audit14', label: 'Proposições, limitações e verificação' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={subView === tab.id}
              onClick={() => setSubView(tab.id)}
              className={`border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                subView === tab.id
                  ? 'border-[#192E40] bg-[#192E40] text-[#FFFEFA]'
                  : 'border-[#D8D0C0] bg-[#F6F3EB] text-[#252A2D] hover:border-[#8A4935]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. COBERTURA DOCUMENTAL */}
      {subView === 'coverage' ? (
        <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="font-serif text-xl font-semibold text-[#192E40]">
                Inventário de cobertura dos requisitos formais
              </h4>
              <p className="mt-1 text-xs text-[#52616A]">
                Distribuição por situação: Presente ({coverageCounts.presente}) · Parcial ({coverageCounts.parcial}) ·
                Divergente ({coverageCounts.conflitante}) · Ausente ({coverageCounts.ausente}) · Não verificada (
                {coverageCounts['não verificado']}).
              </p>
            </div>
            <div className="flex flex-wrap gap-1">
              {COVERAGE_STATUS_LABELS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setCoverageFilter(st.id)}
                  className={`border px-2.5 py-1 text-xs whitespace-nowrap shrink-0 ${
                    coverageFilter === st.id
                      ? 'border-[#192E40] bg-[#192E40] text-[#FFFEFA]'
                      : 'border-[#D8D0C0] bg-[#F6F3EB] text-[#252A2D] hover:border-[#8A4935]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto border border-[#D8D0C0]">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead className="bg-[#E9E3D5] text-[11px] font-semibold uppercase tracking-wide text-[#252A2D]">
                <tr>
                  <th className="border-b border-[#D8D0C0] px-3 py-2">Seção</th>
                  <th className="border-b border-[#D8D0C0] px-3 py-2">Requisito e natureza</th>
                  <th className="border-b border-[#D8D0C0] px-3 py-2">Resultado verificado</th>
                  <th className="border-b border-[#D8D0C0] px-3 py-2">Limitação ou pendência</th>
                  <th className="border-b border-[#D8D0C0] px-3 py-2">Situação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8D0C0]">
                {filteredCoverage.map((row, idx) => (
                  <tr key={`${row.secao}-${idx}`} className="align-top hover:bg-[#F6F3EB]">
                    <td className="px-3 py-2.5 font-semibold text-[#8A4935] whitespace-nowrap">
                      {row.secao}
                    </td>
                    <td className="px-3 py-2.5 text-[#252A2D]">
                      <div>{row.requisito}</div>
                      <div className="mt-0.5 text-[11px] text-[#52616A]">{row.natureza}</div>
                    </td>
                    <td className="px-3 py-2.5 text-[#252A2D]">{row.resultado}</td>
                    <td className="px-3 py-2.5 text-[#52616A]">{row.pendencia}</td>
                    <td className="px-3 py-2.5">
                      <span className={`inline-block border px-2 py-0.5 text-[11px] font-medium ${getStatusBadgeStyle(row.status)}`}>
                        {formatCoverageStatusLabel(row.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* 2. CONFERÊNCIA MATEMÁTICA */}
      {subView === 'appendix1' ? (
        <section id="pramana-appendix-1" className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8D0C0] pb-3">
            <div>
              <h4 className="font-serif text-xl font-semibold text-[#192E40]">
                Conferência independente dos 15 módulos de referência
              </h4>
              <p className="mt-1 text-xs text-[#52616A]">
                Compara os resultados obtidos pelos cálculos interativos com a solução analítica de referência sobre
                conjuntos didáticos controlados.
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-medium ${
                oracleCheck.allMatched
                  ? 'border-[#365B49]/30 bg-[#EFF5F2] text-[#365B49]'
                  : 'border-[#8A4935]/30 bg-[#FBF3F2] text-[#8A4935]'
              }`}
            >
              {oracleCheck.allMatched ? (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="tabular-nums">
                {oracleMatchedCount} de {oracleTotalCount} casos concordantes
              </span>
            </span>
          </div>

          <div className="overflow-x-auto border border-[#D8D0C0]">
            <table className="w-full min-w-[720px] border-collapse text-left text-xs">
              <thead className="bg-[#E9E3D5] text-[11px] font-semibold uppercase tracking-wide text-[#252A2D]">
                <tr>
                  <th className="border-b border-[#D8D0C0] px-3 py-2">Módulo</th>
                  <th className="border-b border-[#D8D0C0] px-3 py-2">Resultado conferido</th>
                  <th className="border-b border-[#D8D0C0] px-3 py-2">Situação</th>
                  <th className="border-b border-[#D8D0C0] px-3 py-2">Consulta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8D0C0]">
                {oracleCheck.rows.map((r) => {
                  const modTarget = r.moduleId.slice(0, 3);
                  return (
                    <tr key={r.moduleId} className="hover:bg-[#F6F3EB]">
                      <td className="px-3 py-2 font-semibold text-[#252A2D]">{r.moduleId}</td>
                      <td className="px-3 py-2 text-[#192E40] tabular-nums">{r.detail}</td>
                      <td className="px-3 py-2 text-xs">
                        <span className={r.matches ? 'text-[#365B49] font-semibold' : 'text-[#8A4935] font-semibold'}>
                          {r.matches ? 'Verificação concordante' : 'Divergência identificada'}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <button
                          type="button"
                          onClick={() => onJumpTarget(`pramana:modules:${modTarget}`)}
                          className="text-xs font-medium text-[#8A4935] hover:underline"
                        >
                          Abrir módulo
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* 3. FONTES E REFERÊNCIAS */}
      {subView === 'appendix2' ? (
        <div id="pramana-appendix-2" className="space-y-6">
          {/* Obras e documentos-base A01–A05 */}
          <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-3">
            <h4 className="font-serif text-xl font-semibold text-[#192E40]">
              Documentos-base consultados (A01–A05)
            </h4>
            <p className="text-xs text-[#52616A]">
              {PRAMANA_SOURCE_MANIFEST.copyrightExclusionNote}
            </p>
            <div className="overflow-x-auto border border-[#D8D0C0]">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                <thead className="bg-[#E9E3D5] text-[11px] font-semibold uppercase tracking-wide text-[#252A2D]">
                  <tr>
                    <th className="border-b border-[#D8D0C0] px-3 py-2">Código</th>
                    <th className="border-b border-[#D8D0C0] px-3 py-2">Documento</th>
                    <th className="border-b border-[#D8D0C0] px-3 py-2">Extensão e nível de leitura</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8D0C0]">
                  {PRAMANA_ANNEXES_A01_A05.map((a) => (
                    <tr key={a.id} className="hover:bg-[#F6F3EB]">
                      <td className="px-3 py-2 font-semibold text-[#8A4935]">{a.id}</td>
                      <td className="px-3 py-2 font-medium text-[#252A2D]">{a.nomeExato}</td>
                      <td className="px-3 py-2 text-[#252A2D]">{a.extensaoENivel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Quadro de confronto das fontes W001–W106 */}
          <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-serif text-xl font-semibold text-[#192E40]">
                Quadro de confronto bibliográfico ({filteredConfronto.length} de {PRAMANA_W_CONFRONTO_106.length})
              </h4>
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[#52616A]" aria-hidden="true" />
                <input
                  type="search"
                  value={confrontoQuery}
                  onChange={(e) => setConfrontoQuery(e.target.value)}
                  placeholder="Filtrar por código, título ou tema..."
                  className="w-full border border-[#D8D0C0] bg-[#F6F3EB] py-1.5 pl-8 pr-2 text-xs text-[#252A2D]"
                />
              </div>
            </div>
            <div className="max-h-96 overflow-auto border border-[#D8D0C0]">
              <table className="w-full min-w-[740px] border-collapse text-left text-xs">
                <thead className="sticky top-0 bg-[#E9E3D5] text-[11px] font-semibold uppercase tracking-wide text-[#252A2D]">
                  <tr>
                    <th className="border-b border-[#D8D0C0] px-3 py-2">Fonte</th>
                    <th className="border-b border-[#D8D0C0] px-3 py-2">Título</th>
                    <th className="border-b border-[#D8D0C0] px-3 py-2">Tema</th>
                    <th className="border-b border-[#D8D0C0] px-3 py-2">Relação e restrição</th>
                    <th className="border-b border-[#D8D0C0] px-3 py-2">Seção</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8D0C0]">
                  {filteredConfronto.map((r) => (
                    <tr key={r.fonte} className="hover:bg-[#F6F3EB]">
                      <td className="px-3 py-2 font-semibold text-[#192E40]">{r.fonte}</td>
                      <td className="px-3 py-2 text-[#252A2D]">{r.titulo}</td>
                      <td className="px-3 py-2 text-[#252A2D]">{r.tema}</td>
                      <td className="px-3 py-2 text-[#252A2D]">{r.relacaoERestricao}</td>
                      <td className="px-3 py-2 font-medium text-[#8A4935]">{r.secao}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Sub-fontes específicas e complementares */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-3">
              <h4 className="font-serif text-lg font-semibold text-[#192E40]">
                Subfontes com consulta específica ({PRAMANA_READING_EVIDENCE_19.length})
              </h4>
              <div className="max-h-80 overflow-auto border border-[#D8D0C0]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="sticky top-0 bg-[#E9E3D5] text-[11px] font-semibold uppercase tracking-wide text-[#252A2D]">
                    <tr>
                      <th className="border-b border-[#D8D0C0] px-2.5 py-2">Código</th>
                      <th className="border-b border-[#D8D0C0] px-2.5 py-2">Referência e localizador</th>
                      <th className="border-b border-[#D8D0C0] px-2.5 py-2">Alcance da evidência</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D8D0C0]">
                    {PRAMANA_READING_EVIDENCE_19.map((item) => (
                      <tr key={item.id}>
                        <td className="px-2.5 py-2 font-semibold text-[#8A4935]">{item.id}</td>
                        <td className="px-2.5 py-2">
                          <div className="font-medium text-[#252A2D]">{item.ancora}</div>
                          <div className="text-[11px] text-[#52616A] break-all">{item.acessoELocalizador}</div>
                        </td>
                        <td className="px-2.5 py-2 text-[#252A2D]">{item.entailmentLimitado}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-3">
              <h4 className="font-serif text-lg font-semibold text-[#192E40]">
                Fontes humanísticas e epistemológicas complementares (H01–H09)
              </h4>
              <div className="max-h-80 overflow-auto border border-[#D8D0C0]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="sticky top-0 bg-[#E9E3D5] text-[11px] font-semibold uppercase tracking-wide text-[#252A2D]">
                    <tr>
                      <th className="border-b border-[#D8D0C0] px-2.5 py-2">Código</th>
                      <th className="border-b border-[#D8D0C0] px-2.5 py-2">Referência / Endereço</th>
                      <th className="border-b border-[#D8D0C0] px-2.5 py-2">Papel e limitação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D8D0C0]">
                    {PRAMANA_COMPLEMENTARY_H09.map((h) => {
                      const rawUrl = h.urlERetorno.split(' · ')[0] ?? '';
                      const safe = sanitizeUrl(rawUrl);
                      return (
                        <tr key={h.id}>
                          <td className="px-2.5 py-2 font-semibold text-[#192E40]">{h.id}</td>
                          <td className="px-2.5 py-2">
                            <div className="font-medium text-[#252A2D]">{h.ancora}</div>
                            {safe !== '#' ? (
                              <a
                                href={safe}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] text-[#192E40] hover:underline break-all"
                              >
                                <span>{rawUrl}</span>
                                <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                              </a>
                            ) : (
                              <span className="text-[11px] text-[#52616A]">{h.urlERetorno}</span>
                            )}
                          </td>
                          <td className="px-2.5 py-2 text-[#252A2D]">{h.papelELimitacao}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Registro de consultas externas */}
          <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-serif text-xl font-semibold text-[#192E40]">
                  Registro histórico de fontes externas ({filteredAccessRecords.length} de {PRAMANA_ACCESS_RECORDS_219.length})
                </h4>
                <p className="text-xs text-[#52616A]">
                  Catálogo de 106 fontes principais e 113 referências vinculadas documentadas no levantamento histórico.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filtrar grupo de fontes"
                  value={accessGroupFilter}
                  onChange={(e) => setAccessGroupFilter(e.target.value as 'ALL' | 'roots' | 'additional')}
                  className="border border-[#D8D0C0] bg-[#F6F3EB] px-2 py-1 text-xs"
                >
                  <option value="ALL">Todas (219)</option>
                  <option value="roots">Principais W001–W106 (106)</option>
                  <option value="additional">Vinculadas W107–W219 (113)</option>
                </select>
                <select
                  aria-label="Filtrar situação de consulta"
                  value={accessStatusFilter}
                  onChange={(e) => setAccessStatusFilter(e.target.value as 'ALL' | '200' | 'FAIL')}
                  className="border border-[#D8D0C0] bg-[#F6F3EB] px-2 py-1 text-xs"
                >
                  <option value="ALL">Todas as situações</option>
                  <option value="200">Consulta concluída</option>
                  <option value="FAIL">Indisponíveis ou restritas</option>
                </select>
                <div className="relative w-56">
                  <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[#52616A]" aria-hidden="true" />
                  <input
                    type="search"
                    value={accessQuery}
                    onChange={(e) => setAccessQuery(e.target.value)}
                    placeholder="Buscar código, endereço ou tema..."
                    className="w-full border border-[#D8D0C0] bg-[#F6F3EB] py-1 pl-8 pr-2 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="max-h-[420px] overflow-auto border border-[#D8D0C0]">
              <table className="w-full min-w-[760px] border-collapse text-left text-xs">
                <thead className="sticky top-0 bg-[#E9E3D5] text-[11px] font-semibold uppercase tracking-wide text-[#252A2D]">
                  <tr>
                    <th className="border-b border-[#D8D0C0] px-2.5 py-2">Código / Origem</th>
                    <th className="border-b border-[#D8D0C0] px-2.5 py-2">Situação da consulta</th>
                    <th className="border-b border-[#D8D0C0] px-2.5 py-2">Endereço de referência</th>
                    <th className="border-b border-[#D8D0C0] px-2.5 py-2">Descrição</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8D0C0]">
                  {filteredAccessRecords.map((rec) => {
                    const safeHref = sanitizeUrl(rec.url);
                    return (
                      <tr key={rec.id} className="align-top hover:bg-[#F6F3EB]">
                        <td className="px-2.5 py-2 text-xs">
                          <div className="font-semibold text-[#8A4935]">{rec.id}</div>
                          <div className="text-[11px] text-[#52616A]">{rec.pai}</div>
                        </td>
                        <td className="px-2.5 py-2 text-xs">
                          <div className={rec.httpStatus === '200' ? 'text-[#365B49] font-semibold' : 'text-[#8A4935] font-semibold'}>
                            {rec.httpStatus === '200' ? 'Consultada' : 'Indisponível ou restrita'}
                          </div>
                          <div className="text-[11px] text-[#252A2D]">{rec.acessoDireto}</div>
                        </td>
                        <td className="px-2.5 py-2 max-w-xs break-all">
                          {safeHref !== '#' ? (
                            <a
                              href={safeHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-[#192E40] hover:underline"
                            >
                              <span>{rec.url}</span>
                              <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                            </a>
                          ) : (
                            <span className="text-[11px] text-[#52616A]">{rec.url}</span>
                          )}
                        </td>
                        <td className="px-2.5 py-2 text-[#252A2D]">
                          <div className="font-medium">{rec.ancora}</div>
                          <div className="text-[11px] text-[#52616A]">{rec.retornoWeb}</div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Resumo quantitativo da rede de citações externas */}
          <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-4">
            <h4 className="font-serif text-xl font-semibold text-[#192E40]">
              Panorama quantitativo da rede de referências citadas
            </h4>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
              <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-3">
                <div className="text-[11px] text-[#52616A]">Ocorrências registradas</div>
                <div className="mt-1 text-lg font-semibold text-[#252A2D] tabular-nums">
                  {PRAMANA_HYPERLINK_GRAPH_STATS.rawOccurrencesAllRounds.toLocaleString('pt-BR')}
                </div>
              </div>
              <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-3">
                <div className="text-[11px] text-[#52616A]">Referências distintas</div>
                <div className="mt-1 text-lg font-semibold text-[#252A2D] tabular-nums">
                  {PRAMANA_HYPERLINK_GRAPH_STATS.distinctUrlsAllRounds.toLocaleString('pt-BR')}
                </div>
              </div>
              <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-3">
                <div className="text-[11px] text-[#52616A]">Consultas diretas registradas</div>
                <div className="mt-1 text-lg font-semibold text-[#192E40] tabular-nums">
                  {PRAMANA_HYPERLINK_GRAPH_STATS.matchedDirectAttempts.toLocaleString('pt-BR')}
                </div>
              </div>
              <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-3">
                <div className="text-[11px] text-[#52616A]">Referências ainda não consultadas</div>
                <div className="mt-1 text-lg font-semibold text-[#8A4935] tabular-nums">
                  {PRAMANA_HYPERLINK_GRAPH_STATS.unvisitedCandidates.toLocaleString('pt-BR')}
                </div>
              </div>
            </div>
          </section>
        </div>
      ) : null}

      {/* 4. PROPOSIÇÕES, LIMITAÇÕES E VERIFICAÇÃO */}
      {subView === 'audit14' ? (
        <div id="pramana-audit-14" className="space-y-6">
          <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-3">
            <h4 className="font-serif text-xl font-semibold text-[#192E40]">
              Quadro de proposições e critérios de falseabilidade (C01–C12)
            </h4>
            <div className="overflow-x-auto border border-[#D8D0C0]">
              <table className="w-full min-w-[760px] border-collapse text-left text-xs">
                <thead className="bg-[#E9E3D5] text-[11px] font-semibold uppercase tracking-wide text-[#252A2D]">
                  <tr>
                    <th className="border-b border-[#D8D0C0] px-3 py-2">Código</th>
                    <th className="border-b border-[#D8D0C0] px-3 py-2">Proposição</th>
                    <th className="border-b border-[#D8D0C0] px-3 py-2">Estatuto e origem</th>
                    <th className="border-b border-[#D8D0C0] px-3 py-2">Suporte e condição</th>
                    <th className="border-b border-[#D8D0C0] px-3 py-2">Critério de refutação ou situação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8D0C0]">
                  {PRAMANA_CLAIMS_C01_C12.map((c) => (
                    <tr key={c.claim} className="align-top hover:bg-[#F6F3EB]">
                      <td className="px-3 py-2 font-semibold text-[#8A4935]">{c.claim}</td>
                      <td className="px-3 py-2 text-[#252A2D]">{c.enunciado}</td>
                      <td className="px-3 py-2 text-[11px] text-[#192E40]">{c.estadoOrigem}</td>
                      <td className="px-3 py-2 text-[#252A2D]">{c.suporteECondicao}</td>
                      <td className="px-3 py-2 text-[#8A4935]">{c.falseadorOuSituacao}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-3">
            <h4 className="font-serif text-xl font-semibold text-[#192E40]">
              Limitações estruturais declaradas (6 requisitos materiais)
            </h4>
            <div className="overflow-x-auto border border-[#D8D0C0]">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                <thead className="bg-[#E9E3D5] text-[11px] font-semibold uppercase tracking-wide text-[#252A2D]">
                  <tr>
                    <th className="border-b border-[#D8D0C0] px-3 py-2">Requisito</th>
                    <th className="border-b border-[#D8D0C0] px-3 py-2">Situação</th>
                    <th className="border-b border-[#D8D0C0] px-3 py-2">Condição concreta para admissibilidade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8D0C0]">
                  {PRAMANA_LIMITATIONS_6.map((l, i) => (
                    <tr key={i} className="align-top hover:bg-[#F6F3EB]">
                      <td className="px-3 py-2 font-medium text-[#252A2D]">{l.requisito}</td>
                      <td className="px-3 py-2 text-xs text-[#8A4935]">{l.status}</td>
                      <td className="px-3 py-2 text-[#252A2D]">{l.condicaoConcreta}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-3">
            <h4 className="font-serif text-xl font-semibold text-[#192E40]">
              Verificação estrutural e lacunas materiais (A–L)
            </h4>
            <div className="overflow-x-auto border border-[#D8D0C0]">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                <thead className="bg-[#E9E3D5] text-[11px] font-semibold uppercase tracking-wide text-[#252A2D]">
                  <tr>
                    <th className="border-b border-[#D8D0C0] px-3 py-2">Dimensão</th>
                    <th className="border-b border-[#D8D0C0] px-3 py-2">Verificação e referência</th>
                    <th className="border-b border-[#D8D0C0] px-3 py-2">Lacuna material</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8D0C0]">
                  {PRAMANA_AUDIT_A_L.map((row) => (
                    <tr key={row.item} className="align-top hover:bg-[#F6F3EB]">
                      <td className="px-3 py-2 font-semibold text-[#192E40]">{row.item}</td>
                      <td className="px-3 py-2 text-[#252A2D]">{row.verificacaoEPonteiro}</td>
                      <td className="px-3 py-2 text-[#8A4935]">{row.lacunaMaterial}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
