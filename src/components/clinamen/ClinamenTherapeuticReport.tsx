import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, BookOpen, ChevronLeft, ChevronRight, Download, Search, ShieldAlert } from 'lucide-react';
import {
  THERAPEUTIC_APPENDIX_1_SECTIONS,
  THERAPEUTIC_APPENDIX_6_RECORD,
  THERAPEUTIC_CORPUS_META,
  THERAPEUTIC_MANIFEST_UNITS_515,
  THERAPEUTIC_SYNTHESIS_SECTIONS,
} from '../../data/generatedTherapeuticManifest';
import { LATIN_CORPUS_SPREADS, LATIN_EDITION_METADATA } from '../../data/generatedLatinCorpus';
import {
  THERAPEUTIC_CORRESPONDENCE_MATRIX,
  THERAPEUTIC_FORMULA_CARDS,
  type GranularCorrespondenceStatus,
} from '../../data/therapeuticReportData';
import { buildSafeCsv } from '../../math/lvcretivsMath';
import { MathFormula } from '../MathFormula';

interface ClinamenTherapeuticReportProps {
  activeHash?: string;
  onNavigateHash: (hash: string) => void;
}

type SubView = 'leitura' | 'formulas' | 'matriz' | 'apendice1_manifesto' | 'latim';

const MANIFEST_PAGE_SIZE = 25;
const LATIN_PAGE_SIZE = 10;

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const SYNTHESIS_LAB_LINKS: Record<string, { hash: string; label: string }[]> = {
  U003: [{ hash: '#cap-1', label: 'Livros I–VI (Metamatriz 101)' }],
  U004: [{ hash: '#clinamen-foundation', label: 'Contrato 12 & Processo–Observação' }],
  U005: [
    { hash: '#lab-f', label: 'Lab (f) MAD' },
    { hash: '#clinamen-curve', label: 'Mahalanobis & CUSUM' },
  ],
  U006: [
    { hash: '#lab-a', label: 'Lab (a) DAGs' },
    { hash: '#lab-c', label: 'Lab (c) Contramodelos' },
  ],
  U007: [{ hash: '#lab-h', label: 'Lab (h) OVB & D_obs' }],
  U008: [{ hash: '#lab-b', label: 'Lab (b) Simpson' }],
  U009: [{ hash: '#clinamen-anomalies', label: 'Bancada IPW / AIPW' }],
  U010: [{ hash: '#lab-h', label: 'Lab (h) ATT & E-value' }],
  U011: [{ hash: '#lab-d', label: 'Lab (d) Curva C(τ)' }],
  U012: [{ hash: '#lab-d', label: 'Lab (d) Quadrática (0,42 / 0,2436)' }],
  U013: [{ hash: '#lab-e', label: 'Lab (e) Superfície λ & Abstenção' }],
  U014: [{ hash: '#lab-e-terapeutica', label: 'Lab (e) Mensuração da Terapêutica (§9)' }],
  U015: [{ hash: '#lab-i', label: 'Lab (i) ICER & NMB' }],
  U016: [{ hash: '#lab-j', label: 'Lab (j) PICS & Dor 8→3' }],
  U017: [{ hash: '#clinamen-workflow', label: 'Protocolo Reversível (20 Etapas)' }],
  U018: [{ hash: '#clinamen-ablation', label: 'Validação M0–M6 & Ablação' }],
};

export function ClinamenTherapeuticReport({ activeHash, onNavigateHash }: ClinamenTherapeuticReportProps) {
  const [subView, setSubView] = useState<SubView>('leitura');
  const [matrixFilter, setMatrixFilter] = useState<'ALL' | GranularCorrespondenceStatus>('ALL');

  // Manifesto 515 unidades
  const [manifestAppendixFilter, setManifestAppendixFilter] = useState<string>('ALL');
  const [manifestQuery, setManifestQuery] = useState('');
  const [manifestPage, setManifestPage] = useState(1);

  // Consulta Latina (Apêndice 6)
  const [latinBookFilter, setLatinBookFilter] = useState<'ALL' | 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI'>('I');
  const [latinQuery, setLatinQuery] = useState('');
  const [latinPage, setLatinPage] = useState(1);

  useEffect(() => {
    if (!activeHash) return;
    if (activeHash === '#clinamen-ter-formulas') {
      setSubView('formulas');
    } else if (activeHash === '#clinamen-ter-matriz') {
      setSubView('matriz');
    } else if (activeHash === '#clinamen-ter-ap1' || activeHash === '#clinamen-ter-manifesto') {
      setSubView('apendice1_manifesto');
    } else if (activeHash === '#clinamen-ter-latim') {
      setSubView('latim');
    } else if (activeHash === '#clinamen-terapeutica' || /^#clinamen-ter-u\d{3}$/.test(activeHash)) {
      setSubView('leitura');
    }
  }, [activeHash]);

  const filteredMatrix = useMemo(() => {
    if (matrixFilter === 'ALL') return THERAPEUTIC_CORRESPONDENCE_MATRIX;
    return THERAPEUTIC_CORRESPONDENCE_MATRIX.filter((r) => r.status === matrixFilter);
  }, [matrixFilter]);

  const filteredManifest = useMemo(() => {
    const q = manifestQuery.trim().toLowerCase();
    return THERAPEUTIC_MANIFEST_UNITS_515.filter((u) => {
      if (manifestAppendixFilter !== 'ALL' && u.appendixId !== manifestAppendixFilter) return false;
      if (!q) return true;
      return (
        u.id.toLowerCase().includes(q) ||
        u.title.toLowerCase().includes(q) ||
        u.sha256.toLowerCase().includes(q)
      );
    });
  }, [manifestAppendixFilter, manifestQuery]);

  const manifestTotalPages = Math.max(1, Math.ceil(filteredManifest.length / MANIFEST_PAGE_SIZE));
  const manifestSlice = filteredManifest.slice(
    (manifestPage - 1) * MANIFEST_PAGE_SIZE,
    manifestPage * MANIFEST_PAGE_SIZE
  );

  const filteredLatin = useMemo(() => {
    const q = latinQuery.trim().toLowerCase();
    return LATIN_CORPUS_SPREADS.filter((sp) => {
      if (latinBookFilter !== 'ALL' && sp.book !== latinBookFilter) return false;
      if (!q) return true;
      return (
        sp.latinText.toLowerCase().includes(q) ||
        sp.pdfPages.toLowerCase().includes(q) ||
        sp.id.toLowerCase().includes(q)
      );
    });
  }, [latinBookFilter, latinQuery]);

  const latinTotalPages = Math.max(1, Math.ceil(filteredLatin.length / LATIN_PAGE_SIZE));
  const latinSlice = filteredLatin.slice(
    (latinPage - 1) * LATIN_PAGE_SIZE,
    latinPage * LATIN_PAGE_SIZE
  );

  const exportGranularMatrixCsv = () => {
    const csv = buildSafeCsv(
      ['ID', 'Unidades', 'Linhas', 'Titulo_Documental', 'Estado_Correspondencia', 'Componente_Renderizado', 'Funcao_Executavel', 'Evidencia_Teste', 'Lacuna_ou_Conflito'],
      THERAPEUTIC_CORRESPONDENCE_MATRIX.map((r) => [
        r.id,
        r.unitRange,
        r.lineRange,
        r.documentTitle,
        r.status,
        r.renderedComponent,
        r.executableFunction,
        r.testEvidence,
        r.gapOrConflictNote,
      ])
    );
    downloadFile('lvcretivs-matriz-correspondencia-terapeutica.csv', csv, 'text/csv;charset=utf-8');
  };

  const exportManifestJson = () => {
    downloadFile(
      'lvcretivs-manifesto-terapeutica-515-unidades.json',
      JSON.stringify(
        {
          meta: THERAPEUTIC_CORPUS_META,
          correspondenceMatrix: THERAPEUTIC_CORRESPONDENCE_MATRIX,
          unitsCount: THERAPEUTIC_MANIFEST_UNITS_515.length,
          units: THERAPEUTIC_MANIFEST_UNITS_515,
        },
        null,
        2
      ),
      'application/json;charset=utf-8'
    );
  };

  return (
    <div id="clinamen-terapeutica" className="min-w-0 scroll-mt-24 space-y-6">
      {/* Cabeçalho do Relatório Consolidado da Terapêutica Epistemológica */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-3">
          <div className="min-w-0 flex-1 space-y-1">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
              Relatório Consolidado Integral · Ingestão Autocontida (§§1–15 + 6 Apêndices · 20.035 Linhas)
            </span>
            <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
              LVCRETIVS — Terapêutica Epistemológica dos Confundidores (Fonte Única Auditável)
            </h3>
            <p className="font-mono text-[11px] text-[#57534e] break-all">
              Arquivo privado: private_corpus/{THERAPEUTIC_CORPUS_META.privateFilename} ·{' '}
              {THERAPEUTIC_CORPUS_META.exactBytes.toLocaleString('pt-BR')} bytes ·{' '}
              {THERAPEUTIC_CORPUS_META.exactLines.toLocaleString('pt-BR')} linhas · SHA-256:{' '}
              {THERAPEUTIC_CORPUS_META.sha256}
            </p>
            <p className="text-xs text-[#44403c]">
              Concatenação byte a byte das {THERAPEUTIC_CORPUS_META.totalUnits} unidades do índice §7 verificada com
              SHA-256 exato ({THERAPEUTIC_CORPUS_META.duplicateUnitsDetected} ocorrências duplicadas rastreadas).
              Tradução espanhola moderna do Apêndice 6 excluída da interface pública por direitos autorais.
            </p>
          </div>

          <div className="flex max-w-full flex-wrap gap-2">
            <button
              type="button"
              onClick={exportGranularMatrixCsv}
              className="inline-flex items-center gap-1.5 border border-[#8c3b19]/50 bg-white px-2.5 py-1.5 font-mono text-[11px] text-[#8c3b19] hover:border-[#8c3b19]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Matriz §2 (CSV)</span>
            </button>
            <button
              type="button"
              onClick={exportManifestJson}
              className="inline-flex items-center gap-1.5 border border-[#d6d0c4] bg-white px-2.5 py-1.5 font-mono text-[11px] text-[#1e3a5f] hover:border-[#1e3a5f]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Manifesto 515 (JSON)</span>
            </button>
          </div>
        </div>

        {/* Sub-navegação do módulo Terapêutica */}
        <div className="flex flex-wrap gap-1.5 font-mono text-xs" role="tablist" aria-label="Subseções do relatório consolidado">
          {(
            [
              { id: 'leitura', label: '1. Leitura Contínua (§§1–15)' },
              { id: 'formulas', label: `2. Cartões de Fórmulas (${THERAPEUTIC_FORMULA_CARDS.length})` },
              { id: 'matriz', label: `3. Matriz Granular §2 (${THERAPEUTIC_CORRESPONDENCE_MATRIX.length})` },
              { id: 'apendice1_manifesto', label: '4. Apêndice 1 & Manifesto (515 unid.)' },
              { id: 'latim', label: `5. Consulta Latina DRN (${LATIN_CORPUS_SPREADS.length} blocos)` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={subView === item.id}
              onClick={() => setSubView(item.id)}
              className={`border px-3 py-1.5 text-left transition-colors ${
                subView === item.id
                  ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white'
                  : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#44403c] hover:border-[#1e3a5f]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-view 1: Leitura Contínua (§§1–15 · L1–L227) */}
      {subView === 'leitura' ? (
        <div className="space-y-4">
          {/* Índice Hierárquico com Âncoras Estáveis */}
          <nav
            aria-label="Índice hierárquico do relatório consolidado"
            className="border border-[#e2ddd3] bg-white p-4"
          >
            <div className="mb-2 font-mono text-xs font-semibold uppercase text-[#57534e]">
              Índice Hierárquico (L1–L227 · 20 Unidades Contíguas)
            </div>
            <div className="grid min-w-0 gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
              {THERAPEUTIC_SYNTHESIS_SECTIONS.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.anchor}`}
                  className="block min-w-0 border border-[#ece7dc] bg-[#fbf9f5] px-2.5 py-1.5 text-xs text-[#1c1917] transition-colors hover:border-[#8c3b19] hover:text-[#8c3b19]"
                >
                  <span className="font-mono text-[10px] text-[#8c3b19]">{sec.id} · L{sec.startLine}–{sec.endLine}</span>
                  <div className="truncate font-medium">{sec.title}</div>
                </a>
              ))}
            </div>
          </nav>

          {/* Unidades Verbatim */}
          {THERAPEUTIC_SYNTHESIS_SECTIONS.map((sec) => {
            const links = SYNTHESIS_LAB_LINKS[sec.id] ?? [];
            return (
              <article
                key={sec.id}
                id={sec.anchor}
                className="min-w-0 scroll-mt-24 border border-[#e2ddd3] bg-white p-5 space-y-3"
              >
                <header className="flex flex-wrap items-start justify-between gap-2 border-b border-[#e2ddd3] pb-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#8c3b19]">
                      <span className="font-semibold">{sec.id}</span>
                      <span>· L{sec.startLine}–L{sec.endLine}</span>
                      <span className="text-[#78716c]">· bytes {sec.byteStart}–{sec.byteEnd}</span>
                      <span className="text-[#78716c]">· SHA-256 {sec.sha256.slice(0, 12)}…</span>
                    </div>
                    <h4 className="mt-0.5 font-serif text-xl font-semibold text-[#1c1917]">{sec.title}</h4>
                  </div>

                  {links.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {links.map((lk) => (
                        <button
                          key={lk.hash}
                          type="button"
                          onClick={() => onNavigateHash(lk.hash)}
                          className="inline-flex items-center gap-1 border border-[#1e3a5f]/40 bg-[#fbf9f5] px-2.5 py-1 font-mono text-[11px] text-[#1e3a5f] hover:border-[#1e3a5f]"
                        >
                          <span>{lk.label}</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  ) : null}
                </header>

                <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-[#292524]">
                  {sec.markdownBody}
                </pre>
              </article>
            );
          })}
        </div>
      ) : null}

      {/* Sub-view 2: Cartões Completos de Fórmulas (§4: 9 campos obrigatórios) */}
      {subView === 'formulas' ? (
        <div id="clinamen-ter-formulas" className="scroll-mt-24 space-y-4">
          {THERAPEUTIC_FORMULA_CARDS.map((card) => (
            <article key={card.id} className="min-w-0 border border-[#e2ddd3] bg-white p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#e2ddd3] pb-2.5">
                <div>
                  <span className="font-mono text-xs font-semibold text-[#8c3b19]">
                    {card.id} · {card.sectionRef}
                  </span>
                  <h4 className="font-serif text-xl font-semibold text-[#1c1917]">{card.title}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateHash(card.targetLabHash)}
                  className="inline-flex items-center gap-1 border border-[#1e3a5f] bg-[#1e3a5f] px-3 py-1 font-mono text-[11px] text-white hover:bg-[#162d4b]"
                >
                  <span>{card.targetLabLabel}</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>

              <div className="overflow-x-auto border border-[#ece7dc] bg-[#fbf9f5] px-4 py-3">
                <MathFormula latex={card.latex} display />
              </div>

              <dl className="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
                <div className="border border-[#ece7dc] bg-[#fbf9f5] p-2.5">
                  <dt className="font-mono font-semibold uppercase text-[#57534e]">1. Significado</dt>
                  <dd className="mt-1 text-[#1c1917]">{card.meaning}</dd>
                </div>
                <div className="border border-[#ece7dc] bg-[#fbf9f5] p-2.5">
                  <dt className="font-mono font-semibold uppercase text-[#57534e]">2. Domínio</dt>
                  <dd className="mt-1 text-[#1c1917]">{card.domain}</dd>
                </div>
                <div className="border border-[#ece7dc] bg-[#fbf9f5] p-2.5">
                  <dt className="font-mono font-semibold uppercase text-[#57534e]">3. Derivação Disponível</dt>
                  <dd className="mt-1 text-[#1c1917]">{card.derivation}</dd>
                </div>
                <div className="border border-[#ece7dc] bg-[#fbf9f5] p-2.5">
                  <dt className="font-mono font-semibold uppercase text-[#57534e]">4. Entradas</dt>
                  <dd className="mt-1 text-[#1c1917]">{card.inputs}</dd>
                </div>
                <div className="border border-[#ece7dc] bg-[#fbf9f5] p-2.5">
                  <dt className="font-mono font-semibold uppercase text-[#57534e]">5. Saída</dt>
                  <dd className="mt-1 text-[#1c1917]">{card.output}</dd>
                </div>
                <div className="border border-[#ece7dc] bg-[#fbf9f5] p-2.5">
                  <dt className="font-mono font-semibold uppercase text-[#57534e]">6. Unidade</dt>
                  <dd className="mt-1 text-[#1c1917]">{card.unit}</dd>
                </div>
                <div className="border border-[#ece7dc] bg-[#fbf9f5] p-2.5">
                  <dt className="font-mono font-semibold uppercase text-[#57534e]">7. Pressupostos</dt>
                  <dd className="mt-1 text-[#1c1917]">{card.assumptions}</dd>
                </div>
                <div className="border border-[#ece7dc] bg-[#fbf9f5] p-2.5">
                  <dt className="font-mono font-semibold uppercase text-[#1e3a5f]">8. Exemplo Documental</dt>
                  <dd className="mt-1 text-[#1c1917]">{card.example}</dd>
                </div>
                <div className="border border-[#8c3b19]/30 bg-[#fef2f2]/40 p-2.5">
                  <dt className="font-mono font-semibold uppercase text-[#8c3b19]">9. Limite</dt>
                  <dd className="mt-1 text-[#292524]">{card.limit}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      ) : null}

      {/* Sub-view 3: Matriz de Correspondência Granular (§2) */}
      {subView === 'matriz' ? (
        <div id="clinamen-ter-matriz" className="scroll-mt-24 border border-[#e2ddd3] bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-3">
            <div>
              <span className="font-mono text-xs font-semibold uppercase text-[#8c3b19]">
                Orquestração §2 · Estados Canônicos Estritos
              </span>
              <h4 className="font-serif text-xl font-semibold text-[#1c1917]">
                Matriz Granular: Unidades Documentais (L1–L20035) → Código → Renderização → Teste
              </h4>
            </div>
            <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
              {(
                ['ALL', 'presente integral', 'parcial', 'ausente', 'conflitante', 'não verificado'] as const
              ).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setMatrixFilter(st)}
                  className={`border px-2.5 py-1 whitespace-nowrap shrink-0 ${
                    matrixFilter === st
                      ? 'border-[#8c3b19] bg-[#8c3b19] text-white'
                      : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#44403c] hover:border-[#8c3b19]'
                  }`}
                >
                  {st === 'ALL' ? `Todos (${THERAPEUTIC_CORRESPONDENCE_MATRIX.length})` : st}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto border border-[#e2ddd3]">
            <table className="w-full min-w-[740px] lg:min-w-0 border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono text-[11px] uppercase text-[#1c1917]">
                  <th className="px-2.5 py-2">ID · Linhas</th>
                  <th className="px-2.5 py-2">Seção / Apêndice</th>
                  <th className="px-2.5 py-2">Estado §2</th>
                  <th className="px-2.5 py-2">Componente · Função</th>
                  <th className="px-2.5 py-2">Teste · Lacuna / Exclusão</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2ddd3]">
                {filteredMatrix.map((row) => (
                  <tr key={row.id} className="hover:bg-[#fbf9f5]">
                    <td className="px-2.5 py-2 align-top font-mono whitespace-nowrap">
                      <div className="font-semibold text-[#8c3b19]">{row.id}</div>
                      <div className="text-[11px] text-[#57534e]">{row.unitRange}</div>
                      <div className="text-[10px] text-[#78716c]">{row.lineRange}</div>
                    </td>
                    <td className="px-2.5 py-2 align-top break-words">
                      <div className="font-medium text-[#1c1917]">{row.documentTitle}</div>
                      <button
                        type="button"
                        onClick={() => onNavigateHash(row.targetHash)}
                        className="mt-0.5 font-mono text-[11px] text-[#1e3a5f] hover:underline"
                      >
                        Abrir {row.targetHash} →
                      </button>
                    </td>
                    <td className="px-2.5 py-2 align-top font-mono text-[11px] whitespace-nowrap">
                      <span
                        className={`font-semibold ${
                          row.status === 'presente integral'
                            ? 'text-[#166534]'
                            : row.status === 'parcial'
                              ? 'text-[#1e3a5f]'
                              : 'text-[#8c3b19]'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-2.5 py-2 align-top break-words max-w-[230px]">
                      <div className="font-mono text-[11px] text-[#1e3a5f] break-all">{row.renderedComponent}</div>
                      <div className="mt-0.5 font-mono text-[11px] text-[#44403c] break-all">{row.executableFunction}</div>
                    </td>
                    <td className="px-2.5 py-2 align-top break-words max-w-[250px]">
                      <div className="font-mono text-[11px] text-[#166534] break-all">{row.testEvidence}</div>
                      <div className="mt-0.5 text-[#57534e]">{row.gapOrConflictNote}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* Sub-view 4: Apêndice 1 + Manifesto Contíguo de 515 Unidades */}
      {subView === 'apendice1_manifesto' ? (
        <div className="space-y-6">
          {/* Inventário dos 6 Apêndices Incorporados */}
          <div className="border border-[#e2ddd3] bg-white p-5 space-y-3">
            <h4 className="font-serif text-xl font-semibold text-[#1c1917]">
              Inventário dos 6 Apêndices Incorporados (SHA-256 &amp; Linhas)
            </h4>
            <div className="overflow-x-auto border border-[#e2ddd3]">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono text-[11px] text-[#57534e]">
                    <th className="px-2.5 py-2">Apêndice</th>
                    <th className="px-2.5 py-2">Arquivo Original</th>
                    <th className="px-2.5 py-2">Linhas</th>
                    <th className="px-2.5 py-2 text-right">Bytes</th>
                    <th className="px-2.5 py-2">SHA-256 &amp; Observação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3]">
                  {THERAPEUTIC_CORPUS_META.embeddedAppendicesInventory.map((ap) => (
                    <tr key={ap.appendixId} className="hover:bg-[#fbf9f5]">
                      <td className="px-2.5 py-2 font-mono font-semibold text-[#8c3b19]">{ap.appendixId}</td>
                      <td className="px-2.5 py-2 font-mono text-[11px] break-all">{ap.filename}</td>
                      <td className="px-2.5 py-2 font-mono whitespace-nowrap">{ap.lineRange}</td>
                      <td className="px-2.5 py-2 text-right font-mono">{ap.bytes.toLocaleString('pt-BR')}</td>
                      <td className="px-2.5 py-2">
                        <div className="font-mono text-[10px] text-[#57534e] break-all">{ap.sha256}</div>
                        <div className="mt-0.5 text-[#44403c]">{ap.note}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Leitura Contínua do Apêndice 1 (CONFUNDIMENTO_POLITICAS_PUBLICAS.md) */}
          <div id="clinamen-ter-ap1" className="scroll-mt-24 border border-[#e2ddd3] bg-white p-5 space-y-3">
            <h4 className="font-serif text-xl font-semibold text-[#1c1917]">
              APÊNDICE 1 — CONFUNDIMENTO_POLITICAS_PUBLICAS.md (§§1–16 e Inventário)
            </h4>
            <div className="space-y-3">
              {THERAPEUTIC_APPENDIX_1_SECTIONS.map((sec) => (
                <article key={sec.id} className="border border-[#ece7dc] bg-[#fbf9f5] p-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#57534e]">
                    <span className="font-semibold text-[#1e3a5f]">{sec.id} · {sec.title}</span>
                    <span>L{sec.startLine}–L{sec.endLine} · SHA-256 {sec.sha256.slice(0, 10)}…</span>
                  </div>
                  <pre className="whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-[#292524]">
                    {sec.body}
                  </pre>
                </article>
              ))}
            </div>
          </div>

          {/* Manifesto Paginado das 515 Unidades Contíguas */}
          <div id="clinamen-ter-manifesto" className="scroll-mt-24 border border-[#e2ddd3] bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2ddd3] pb-3">
              <div>
                <h4 className="font-serif text-xl font-semibold text-[#1c1917]">
                  Manifesto Contíguo de Offsets &amp; SHA-256 ({filteredManifest.length} / 515 unidades)
                </h4>
                <p className="text-xs text-[#57534e]">
                  A concatenação exata de [byteStart, byteEnd) das 515 unidades reproduz os 1.080.081 bytes e o SHA-256
                  do corpus privado.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <select
                  value={manifestAppendixFilter}
                  onChange={(e) => {
                    setManifestAppendixFilter(e.target.value);
                    setManifestPage(1);
                  }}
                  aria-label="Filtrar unidades por apêndice"
                  className="border border-[#d6d0c4] bg-white px-2.5 py-1.5 font-mono text-xs"
                >
                  <option value="ALL">Todos (515)</option>
                  <option value="SINTESE">Síntese (§§1–15)</option>
                  <option value="AP1">Apêndice 1</option>
                  <option value="AP2">Apêndice 2</option>
                  <option value="AP3">Apêndice 3</option>
                  <option value="AP4">Apêndice 4</option>
                  <option value="AP5">Apêndice 5</option>
                  <option value="AP6">Apêndice 6 (DRN)</option>
                </select>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[#78716c]" aria-hidden="true" />
                  <input
                    type="search"
                    value={manifestQuery}
                    onChange={(e) => {
                      setManifestQuery(e.target.value);
                      setManifestPage(1);
                    }}
                    placeholder="Filtrar ID, título ou SHA..."
                    className="border border-[#d6d0c4] bg-[#fbf9f5] py-1 pl-8 pr-2.5 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto border border-[#e2ddd3]">
              <table className="w-full min-w-[700px] border-collapse text-left text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono text-[11px] text-[#57534e]">
                    <th className="px-2 py-2">ID</th>
                    <th className="px-2 py-2">Bloco</th>
                    <th className="px-2 py-2">Linhas</th>
                    <th className="px-2 py-2">Offsets (bytes)</th>
                    <th className="px-2 py-2">Título</th>
                    <th className="px-2 py-2">SHA-256 · Vínculo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3]">
                  {manifestSlice.map((u) => (
                    <tr key={u.id} className="hover:bg-[#fbf9f5]">
                      <td className="px-2 py-1.5 font-mono font-semibold text-[#8c3b19]">{u.id}</td>
                      <td className="px-2 py-1.5 font-mono text-[11px]">{u.appendixId}</td>
                      <td className="px-2 py-1.5 font-mono whitespace-nowrap">L{u.startLine}–{u.endLine}</td>
                      <td className="px-2 py-1.5 font-mono text-[11px] whitespace-nowrap">
                        {u.byteStart}–{u.byteEnd} ({u.byteLength} B)
                      </td>
                      <td className="px-2 py-1.5 break-words">{u.title}</td>
                      <td className="px-2 py-1.5 font-mono text-[10px]">
                        <div>{u.sha256.slice(0, 14)}…</div>
                        {u.duplicateOfId ? (
                          <div className="text-[#8c3b19]">Duplicata de {u.duplicateOfId}</div>
                        ) : null}
                        {u.copyrightPolicy === 'LATIM_CONSULTA_ESPANHOL_EXCLUIDO' ? (
                          <div className="text-[#1e3a5f]">Latim consultável · Espanhol excluído</div>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-[#57534e]">
                Página {manifestPage} de {manifestTotalPages} ({filteredManifest.length} unidades)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={manifestPage <= 1}
                  onClick={() => setManifestPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 border border-[#d6d0c4] bg-white px-2.5 py-1 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" /> Anterior
                </button>
                <button
                  type="button"
                  disabled={manifestPage >= manifestTotalPages}
                  onClick={() => setManifestPage((p) => Math.min(manifestTotalPages, p + 1))}
                  className="inline-flex items-center gap-1 border border-[#d6d0c4] bg-white px-2.5 py-1 disabled:opacity-40"
                >
                  Próxima <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Sub-view 5: Consulta Seletiva do Texto Latino (Apêndice 6) */}
      {subView === 'latim' ? (
        <div id="clinamen-ter-latim" className="scroll-mt-24 space-y-5">
          {/* Aviso de Edição, Direitos Autorais e Lacunas */}
          <div className="border border-[#8c3b19]/40 bg-[#fef2f2]/50 p-4 space-y-2 text-xs">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#8c3b19]" aria-hidden="true" />
              <div className="space-y-1.5">
                <p className="font-mono font-semibold text-[#8c3b19]">
                  {LATIN_EDITION_METADATA.workTitle} · {LATIN_EDITION_METADATA.completenessStatus}
                </p>
                <p className="text-[#1c1917]">
                  <strong>Edição identificada no corpus:</strong> {LATIN_EDITION_METADATA.editionIdentified} · PDF SHA-256:{' '}
                  <code className="font-mono break-all">{LATIN_EDITION_METADATA.pdfSourceSha256}</code>
                </p>
                <p className="text-[#292524]">
                  <strong>Direitos autorais:</strong> {LATIN_EDITION_METADATA.spanishTranslationPolicy}
                </p>
                <p className="text-[#44403c]">
                  <strong>Lacunas e OCR:</strong> {LATIN_EDITION_METADATA.ocrAndLacunaeWarning}
                </p>
              </div>
            </div>
            <details className="border-t border-[#e2ddd3] pt-2">
              <summary className="cursor-pointer font-mono text-[11px] font-semibold text-[#1e3a5f]">
                Ver exclusões deliberadas e registro documental de cobertura (L19995–L20035)
              </summary>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-[#44403c]">
                {LATIN_EDITION_METADATA.deliberateExclusions.map((ex, i) => (
                  <li key={i}>{ex}</li>
                ))}
              </ul>
              <div className="mt-3 space-y-2">
                {THERAPEUTIC_APPENDIX_6_RECORD.map((rec) => (
                  <div key={rec.id} className="border border-[#e2ddd3] bg-white p-3">
                    <div className="font-mono text-[11px] font-semibold text-[#1c1917]">
                      {rec.id} · {rec.title} (L{rec.startLine}–L{rec.endLine})
                    </div>
                    <pre className="mt-1 whitespace-pre-wrap break-words font-sans text-xs text-[#44403c]">
                      {rec.body}
                    </pre>
                  </div>
                ))}
              </div>
            </details>
          </div>

          {/* Filtros do Texto Latino */}
          <div className="flex flex-wrap items-center justify-between gap-3 border border-[#e2ddd3] bg-white p-4">
            <div className="flex flex-wrap gap-1.5 font-mono text-xs">
              {(['ALL', 'I', 'II', 'III', 'IV', 'V', 'VI'] as const).map((bk) => (
                <button
                  key={bk}
                  type="button"
                  onClick={() => {
                    setLatinBookFilter(bk);
                    setLatinPage(1);
                  }}
                  className={`border px-2.5 py-1 whitespace-nowrap shrink-0 ${
                    latinBookFilter === bk
                      ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white'
                      : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#44403c] hover:border-[#1e3a5f]'
                  }`}
                >
                  {bk === 'ALL' ? `Todos (${LATIN_CORPUS_SPREADS.length})` : `Livro ${bk}`}
                </button>
              ))}
            </div>

            <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[#78716c]" aria-hidden="true" />
              <input
                type="search"
                value={latinQuery}
                onChange={(e) => {
                  setLatinQuery(e.target.value);
                  setLatinPage(1);
                }}
                placeholder="Buscar em latim (ex.: clinamen, nilo, simulacra)..."
                className="w-full border border-[#d6d0c4] bg-[#fbf9f5] py-1.5 pl-8 pr-3 text-xs"
              />
            </div>
          </div>

          {/* Lista Paginada de Blocos Latinos */}
          <div className="space-y-4">
            {latinSlice.map((sp) => (
              <article key={sp.id} className="min-w-0 border border-[#e2ddd3] bg-white p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2ddd3] pb-2 font-mono text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#1e3a5f]">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      Livro {sp.book} · PDF {sp.pdfPages} (págs. impressas {sp.printedPages})
                    </span>
                  </span>
                  <span className="text-[#57534e]">
                    {sp.id} · {sp.unitId} · L{sp.startLine}–L{sp.endLine} · SHA-256 {sp.sha256.slice(0, 10)}…
                  </span>
                </div>
                <pre className="whitespace-pre-wrap break-words font-serif text-sm leading-relaxed text-[#1c1917]">
                  {sp.latinText}
                </pre>
              </article>
            ))}

            {latinSlice.length === 0 ? (
              <div className="border border-[#e2ddd3] bg-white p-8 text-center text-sm text-[#78716c]">
                Nenhuma passagem latina encontrada para “{latinQuery}”.
              </div>
            ) : null}
          </div>

          <div className="flex items-center justify-between border border-[#e2ddd3] bg-white px-4 py-2.5 font-mono text-xs">
            <span className="text-[#57534e]">
              Página {latinPage} de {latinTotalPages} ({filteredLatin.length} blocos latinos)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={latinPage <= 1}
                onClick={() => setLatinPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" /> Anterior
              </button>
              <button
                type="button"
                disabled={latinPage >= latinTotalPages}
                onClick={() => setLatinPage((p) => Math.min(latinTotalPages, p + 1))}
                className="inline-flex items-center gap-1 border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1 disabled:opacity-40"
              >
                Próxima <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
