import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, BookOpen, ChevronLeft, ChevronRight, Search, ShieldAlert } from 'lucide-react';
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
import { formatCoverageStatusLabel } from '../../utils/scientificPresentation';
import { MathFormula } from '../MathFormula';

interface ClinamenTherapeuticReportProps {
  activeHash?: string;
  onNavigateHash: (hash: string) => void;
}

type SubView = 'leitura' | 'formulas' | 'matriz' | 'apendice1_manifesto' | 'latim';

const MANIFEST_PAGE_SIZE = 25;
const LATIN_PAGE_SIZE = 10;

const SYNTHESIS_LAB_LINKS: Record<string, { hash: string; label: string }[]> = {
  U003: [{ hash: '#cap-1', label: 'Os seis livros de Lucrécio' }],
  U004: [{ hash: '#clinamen-foundation', label: 'Contrato analítico e modelo observacional' }],
  U005: [
    { hash: '#lab-f', label: 'Laboratório de desvio robusto (MAD)' },
    { hash: '#clinamen-curve', label: 'Distância de Mahalanobis e soma acumulada' },
  ],
  U006: [
    { hash: '#lab-a', label: 'Diagramas causais' },
    { hash: '#lab-c', label: 'Modelos alternativos' },
  ],
  U007: [{ hash: '#lab-h', label: 'Viés por variável omitida' }],
  U008: [{ hash: '#lab-b', label: 'Paradoxo de Simpson' }],
  U009: [{ hash: '#clinamen-anomalies', label: 'Métodos de ajuste causal' }],
  U010: [{ hash: '#lab-h', label: 'Efeito nos tratados e análise de sensibilidade' }],
  U011: [{ hash: '#lab-d', label: 'Curva de confusão' }],
  U012: [{ hash: '#lab-d', label: 'Minimização da curva de confusão' }],
  U013: [{ hash: '#lab-e', label: 'Sensibilidade e abstenção seletiva' }],
  U014: [{ hash: '#lab-e-terapeutica', label: 'Mensuração da terapêutica' }],
  U015: [{ hash: '#lab-i', label: 'Custo-efetividade e benefício líquido' }],
  U016: [{ hash: '#lab-j', label: 'Estudo quantitativo das PICS' }],
  U017: [{ hash: '#clinamen-workflow', label: 'Protocolo reversível em 20 etapas' }],
  U018: [{ hash: '#clinamen-ablation', label: 'Avaliação comparativa dos componentes' }],
};

export function ClinamenTherapeuticReport({ activeHash, onNavigateHash }: ClinamenTherapeuticReportProps) {
  const [subView, setSubView] = useState<SubView>('leitura');
  const [matrixFilter, setMatrixFilter] = useState<'ALL' | GranularCorrespondenceStatus>('ALL');

  const [manifestAppendixFilter, setManifestAppendixFilter] = useState<string>('ALL');
  const [manifestQuery, setManifestQuery] = useState('');
  const [manifestPage, setManifestPage] = useState(1);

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
      return u.id.toLowerCase().includes(q) || u.title.toLowerCase().includes(q);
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
        sp.printedPages.toLowerCase().includes(q)
      );
    });
  }, [latinBookFilter, latinQuery]);

  const latinTotalPages = Math.max(1, Math.ceil(filteredLatin.length / LATIN_PAGE_SIZE));
  const latinSlice = filteredLatin.slice(
    (latinPage - 1) * LATIN_PAGE_SIZE,
    latinPage * LATIN_PAGE_SIZE
  );

  return (
    <div id="clinamen-terapeutica" className="min-w-0 scroll-mt-24 space-y-6">
      {/* Cabeçalho do Relatório Consolidado */}
      <div className="space-y-4 border border-[#D8D0C0] bg-[#FFFEFA] p-5">
        <div className="space-y-1.5 border-b border-[#D8D0C0] pb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#8A4935]">
            Relatório consolidado · Síntese (§§1–15) e seis apêndices documentais
          </span>
          <h3 className="font-serif text-2xl font-semibold text-[#192E40]">
            Terapêutica epistemológica dos confundidores — texto integral e fontes
          </h3>
          <p className="text-xs leading-relaxed text-[#252A2D]">
            Reúne a síntese metodológica, as fórmulas de referência com interpretação completa, o inventário dos
            seis apêndices documentais ({THERAPEUTIC_CORPUS_META.totalUnits} seções catalogadas) e a consulta
            seletiva ao texto latino de <em>De Rerum Natura</em>. A tradução espanhola moderna do Apêndice 6 não
            é exibida por restrição de direitos autorais.
          </p>
        </div>

        {/* Sub-navegação */}
        <div className="flex flex-wrap gap-1.5 text-xs" role="tablist" aria-label="Subseções do relatório consolidado">
          {(
            [
              { id: 'leitura', label: '1. Leitura contínua (§§1–15)' },
              { id: 'formulas', label: `2. Fórmulas comentadas (${THERAPEUTIC_FORMULA_CARDS.length})` },
              { id: 'matriz', label: `3. Cobertura temática (${THERAPEUTIC_CORRESPONDENCE_MATRIX.length})` },
              { id: 'apendice1_manifesto', label: '4. Apêndices e índice documental' },
              { id: 'latim', label: `5. Texto latino de Lucrécio (${LATIN_CORPUS_SPREADS.length} passagens)` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={subView === item.id}
              onClick={() => setSubView(item.id)}
              className={`border px-3 py-1.5 text-left font-medium transition-colors ${
                subView === item.id
                  ? 'border-[#192E40] bg-[#192E40] text-[#FFFEFA]'
                  : 'border-[#D8D0C0] bg-[#F6F3EB] text-[#252A2D] hover:border-[#192E40]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-view 1: Leitura Contínua */}
      {subView === 'leitura' ? (
        <div className="space-y-4">
          <nav
            aria-label="Índice hierárquico do relatório consolidado"
            className="border border-[#D8D0C0] bg-[#FFFEFA] p-4"
          >
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#52616A]">
              Índice da síntese (§§1–15 · {THERAPEUTIC_SYNTHESIS_SECTIONS.length} seções)
            </div>
            <div className="grid min-w-0 gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
              {THERAPEUTIC_SYNTHESIS_SECTIONS.map((sec, idx) => (
                <a
                  key={sec.id}
                  href={`#${sec.anchor}`}
                  className="block min-w-0 border border-[#D8D0C0] bg-[#F6F3EB] px-2.5 py-1.5 text-xs text-[#252A2D] transition-colors hover:border-[#8A4935] hover:text-[#8A4935]"
                >
                  <span className="text-[11px] font-semibold text-[#8A4935]">Seção {idx + 1}</span>
                  <div className="truncate font-medium">{sec.title}</div>
                </a>
              ))}
            </div>
          </nav>

          {THERAPEUTIC_SYNTHESIS_SECTIONS.map((sec, idx) => {
            const links = SYNTHESIS_LAB_LINKS[sec.id] ?? [];
            return (
              <article
                key={sec.id}
                id={sec.anchor}
                className="min-w-0 scroll-mt-24 space-y-3 border border-[#D8D0C0] bg-[#FFFEFA] p-5"
              >
                <header className="flex flex-wrap items-start justify-between gap-2 border-b border-[#D8D0C0] pb-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-[#8A4935]">Seção {idx + 1}</div>
                    <h4 className="mt-0.5 font-serif text-xl font-semibold text-[#192E40]">{sec.title}</h4>
                  </div>

                  {links.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {links.map((lk) => (
                        <button
                          key={lk.hash}
                          type="button"
                          onClick={() => onNavigateHash(lk.hash)}
                          className="inline-flex items-center gap-1 border border-[#192E40]/40 bg-[#F6F3EB] px-2.5 py-1 text-xs font-medium text-[#192E40] hover:border-[#192E40]"
                        >
                          <span>{lk.label}</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  ) : null}
                </header>

                <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-[#252A2D]">
                  {sec.markdownBody}
                </pre>
              </article>
            );
          })}
        </div>
      ) : null}

      {/* Sub-view 2: Fórmulas comentadas */}
      {subView === 'formulas' ? (
        <div id="clinamen-ter-formulas" className="scroll-mt-24 space-y-4">
          {THERAPEUTIC_FORMULA_CARDS.map((card) => (
            <article key={card.id} className="min-w-0 space-y-3 border border-[#D8D0C0] bg-[#FFFEFA] p-5">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#D8D0C0] pb-2.5">
                <div>
                  <span className="text-xs font-semibold text-[#8A4935]">{card.sectionRef}</span>
                  <h4 className="font-serif text-xl font-semibold text-[#192E40]">{card.title}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateHash(card.targetLabHash)}
                  className="inline-flex items-center gap-1 border border-[#192E40] bg-[#192E40] px-3 py-1 text-xs font-medium text-[#FFFEFA] hover:bg-[#29465B]"
                >
                  <span>{card.targetLabLabel}</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>

              <div className="overflow-x-auto border border-[#D8D0C0] bg-[#F6F3EB] px-4 py-3">
                <MathFormula latex={card.latex} display />
              </div>

              <dl className="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
                <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-2.5">
                  <dt className="font-semibold text-[#52616A]">1. Significado</dt>
                  <dd className="mt-1 text-[#252A2D]">{card.meaning}</dd>
                </div>
                <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-2.5">
                  <dt className="font-semibold text-[#52616A]">2. Domínio e condições</dt>
                  <dd className="mt-1 text-[#252A2D]">{card.domain}</dd>
                </div>
                <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-2.5">
                  <dt className="font-semibold text-[#52616A]">3. Derivação</dt>
                  <dd className="mt-1 text-[#252A2D]">{card.derivation}</dd>
                </div>
                <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-2.5">
                  <dt className="font-semibold text-[#52616A]">4. Dados de entrada</dt>
                  <dd className="mt-1 text-[#252A2D]">{card.inputs}</dd>
                </div>
                <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-2.5">
                  <dt className="font-semibold text-[#52616A]">5. Resultado obtido</dt>
                  <dd className="mt-1 text-[#252A2D]">{card.output}</dd>
                </div>
                <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-2.5">
                  <dt className="font-semibold text-[#52616A]">6. Unidade de medida</dt>
                  <dd className="mt-1 text-[#252A2D]">{card.unit}</dd>
                </div>
                <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-2.5">
                  <dt className="font-semibold text-[#52616A]">7. Pressupostos</dt>
                  <dd className="mt-1 text-[#252A2D]">{card.assumptions}</dd>
                </div>
                <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-2.5">
                  <dt className="font-semibold text-[#192E40]">8. Exemplo ilustrativo</dt>
                  <dd className="mt-1 text-[#252A2D]">{card.example}</dd>
                </div>
                <div className="border border-[#8A4935]/30 bg-[#FBF3F2]/40 p-2.5">
                  <dt className="font-semibold text-[#8A4935]">9. Limite interpretativo</dt>
                  <dd className="mt-1 text-[#252A2D]">{card.limit}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      ) : null}

      {/* Sub-view 3: Cobertura temática */}
      {subView === 'matriz' ? (
        <div id="clinamen-ter-matriz" className="scroll-mt-24 space-y-4 border border-[#D8D0C0] bg-[#FFFEFA] p-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8D0C0] pb-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-[#8A4935]">
                Correspondência entre o texto de referência e os recursos do ambiente
              </span>
              <h4 className="font-serif text-xl font-semibold text-[#192E40]">
                Situação de cobertura por seção e apêndice
              </h4>
            </div>
            <div className="flex flex-wrap gap-1.5 text-xs">
              {(
                ['ALL', 'presente integral', 'parcial', 'ausente', 'conflitante', 'não verificado'] as const
              ).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setMatrixFilter(st)}
                  className={`shrink-0 whitespace-nowrap border px-2.5 py-1 ${
                    matrixFilter === st
                      ? 'border-[#192E40] bg-[#192E40] text-[#FFFEFA]'
                      : 'border-[#D8D0C0] bg-[#F6F3EB] text-[#252A2D] hover:border-[#8A4935]'
                  }`}
                >
                  {st === 'ALL'
                    ? `Todos (${THERAPEUTIC_CORRESPONDENCE_MATRIX.length})`
                    : formatCoverageStatusLabel(st)}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto border border-[#D8D0C0]">
            <table className="w-full min-w-[660px] border-collapse text-left text-xs lg:min-w-0">
              <thead>
                <tr className="border-b border-[#D8D0C0] bg-[#E9E3D5] text-[11px] font-semibold uppercase text-[#252A2D]">
                  <th className="px-3 py-2">Referência</th>
                  <th className="px-3 py-2">Seção ou apêndice</th>
                  <th className="px-3 py-2">Cobertura</th>
                  <th className="px-3 py-2">Nota sobre limitações ou exclusões</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8D0C0]">
                {filteredMatrix.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F6F3EB]">
                    <td className="whitespace-nowrap px-3 py-2.5 align-top font-semibold text-[#8A4935]">
                      {row.id}
                    </td>
                    <td className="break-words px-3 py-2.5 align-top">
                      <div className="font-medium text-[#252A2D]">{row.documentTitle}</div>
                      <button
                        type="button"
                        onClick={() => onNavigateHash(row.targetHash)}
                        className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#192E40] hover:underline"
                      >
                        <span>Ir para a seção correspondente</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 align-top text-[11px]">
                      <span
                        className={`font-semibold ${
                          row.status === 'presente integral'
                            ? 'text-[#365B49]'
                            : row.status === 'parcial'
                              ? 'text-[#192E40]'
                              : 'text-[#8A4935]'
                        }`}
                      >
                        {formatCoverageStatusLabel(row.status)}
                      </span>
                    </td>
                    <td className="break-words px-3 py-2.5 align-top text-[#52616A]">
                      {row.gapOrConflictNote}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* Sub-view 4: Apêndices e índice documental */}
      {subView === 'apendice1_manifesto' ? (
        <div className="space-y-6">
          <div className="space-y-3 border border-[#D8D0C0] bg-[#FFFEFA] p-5">
            <h4 className="font-serif text-xl font-semibold text-[#192E40]">
              Inventário dos seis apêndices incorporados
            </h4>
            <div className="overflow-x-auto border border-[#D8D0C0]">
              <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#D8D0C0] bg-[#E9E3D5] text-[11px] font-semibold uppercase text-[#52616A]">
                    <th className="px-3 py-2">Apêndice</th>
                    <th className="px-3 py-2">Documento de origem</th>
                    <th className="px-3 py-2">Observação metodológica e escopo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8D0C0]">
                  {THERAPEUTIC_CORPUS_META.embeddedAppendicesInventory.map((ap) => (
                    <tr key={ap.appendixId} className="hover:bg-[#F6F3EB]">
                      <td className="whitespace-nowrap px-3 py-2 font-semibold text-[#8A4935]">{ap.appendixId}</td>
                      <td className="break-words px-3 py-2 font-medium text-[#252A2D]">{ap.filename}</td>
                      <td className="px-3 py-2 text-[#252A2D]">{ap.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div id="clinamen-ter-ap1" className="scroll-mt-24 space-y-3 border border-[#D8D0C0] bg-[#FFFEFA] p-5">
            <h4 className="font-serif text-xl font-semibold text-[#192E40]">
              Apêndice 1 — Confundimento em políticas públicas (§§1–16)
            </h4>
            <div className="space-y-3">
              {THERAPEUTIC_APPENDIX_1_SECTIONS.map((sec) => (
                <article key={sec.id} className="space-y-1.5 border border-[#D8D0C0] bg-[#F6F3EB] p-4">
                  <div className="text-xs font-semibold text-[#192E40]">{sec.title}</div>
                  <pre className="whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-[#252A2D]">
                    {sec.body}
                  </pre>
                </article>
              ))}
            </div>
          </div>

          <div id="clinamen-ter-manifesto" className="scroll-mt-24 space-y-4 border border-[#D8D0C0] bg-[#FFFEFA] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D8D0C0] pb-3">
              <div>
                <h4 className="font-serif text-xl font-semibold text-[#192E40]">
                  Índice documental completo ({filteredManifest.length} de {THERAPEUTIC_MANIFEST_UNITS_515.length} tópicos)
                </h4>
                <p className="text-xs text-[#52616A]">
                  Consulta pesquisável às seções catalogadas na síntese e nos seis apêndices documentais.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <select
                  value={manifestAppendixFilter}
                  onChange={(e) => {
                    setManifestAppendixFilter(e.target.value);
                    setManifestPage(1);
                  }}
                  aria-label="Filtrar tópicos por apêndice"
                  className="border border-[#D8D0C0] bg-[#FFFEFA] px-2.5 py-1.5 text-xs"
                >
                  <option value="ALL">Todos os documentos ({THERAPEUTIC_MANIFEST_UNITS_515.length})</option>
                  <option value="SINTESE">Síntese (§§1–15)</option>
                  <option value="AP1">Apêndice 1</option>
                  <option value="AP2">Apêndice 2</option>
                  <option value="AP3">Apêndice 3</option>
                  <option value="AP4">Apêndice 4</option>
                  <option value="AP5">Apêndice 5</option>
                  <option value="AP6">Apêndice 6 (De Rerum Natura)</option>
                </select>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[#52616A]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={manifestQuery}
                    onChange={(e) => {
                      setManifestQuery(e.target.value);
                      setManifestPage(1);
                    }}
                    placeholder="Buscar por título ou seção..."
                    className="border border-[#D8D0C0] bg-[#F6F3EB] py-1 pl-8 pr-2.5 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto border border-[#D8D0C0]">
              <table className="w-full min-w-[560px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#D8D0C0] bg-[#E9E3D5] text-[11px] font-semibold uppercase text-[#52616A]">
                    <th className="px-3 py-2">Código</th>
                    <th className="px-3 py-2">Bloco documental</th>
                    <th className="px-3 py-2">Título</th>
                    <th className="px-3 py-2">Nota</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8D0C0]">
                  {manifestSlice.map((u) => (
                    <tr key={u.id} className="hover:bg-[#F6F3EB]">
                      <td className="px-3 py-1.5 font-semibold text-[#8A4935]">{u.id}</td>
                      <td className="px-3 py-1.5 text-[#52616A]">{u.appendixId}</td>
                      <td className="break-words px-3 py-1.5 text-[#252A2D]">{u.title}</td>
                      <td className="px-3 py-1.5 text-[11px]">
                        {u.duplicateOfId ? (
                          <span className="text-[#8A4935]">Ocorrência repetida de {u.duplicateOfId}</span>
                        ) : u.copyrightPolicy === 'LATIM_CONSULTA_ESPANHOL_EXCLUIDO' ? (
                          <span className="text-[#192E40]">Texto latino disponível; tradução espanhola omitida</span>
                        ) : (
                          <span className="text-[#52616A]">Catalogado</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-[#52616A]">
                Página {manifestPage} de {manifestTotalPages} ({filteredManifest.length} tópicos)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={manifestPage <= 1}
                  onClick={() => setManifestPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 border border-[#D8D0C0] bg-[#FFFEFA] px-2.5 py-1 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" /> Anterior
                </button>
                <button
                  type="button"
                  disabled={manifestPage >= manifestTotalPages}
                  onClick={() => setManifestPage((p) => Math.min(manifestTotalPages, p + 1))}
                  className="inline-flex items-center gap-1 border border-[#D8D0C0] bg-[#FFFEFA] px-2.5 py-1 disabled:opacity-40"
                >
                  Próxima <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Sub-view 5: Consulta Seletiva do Texto Latino */}
      {subView === 'latim' ? (
        <div id="clinamen-ter-latim" className="scroll-mt-24 space-y-5">
          <div className="space-y-2 border border-[#8A4935]/40 bg-[#FBF3F2]/50 p-4 text-xs">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#8A4935]" aria-hidden="true" />
              <div className="space-y-1.5">
                <p className="font-semibold text-[#8A4935]">
                  {LATIN_EDITION_METADATA.workTitle} · {LATIN_EDITION_METADATA.completenessStatus}
                </p>
                <p className="text-[#252A2D]">
                  <strong>Edição de referência:</strong> {LATIN_EDITION_METADATA.editionIdentified}
                </p>
                <p className="text-[#252A2D]">
                  <strong>Direitos autorais:</strong> {LATIN_EDITION_METADATA.spanishTranslationPolicy}
                </p>
                <p className="text-[#252A2D]">
                  <strong>Lacunas e leitura óptica:</strong> {LATIN_EDITION_METADATA.ocrAndLacunaeWarning}
                </p>
              </div>
            </div>
            <details className="border-t border-[#D8D0C0] pt-2">
              <summary className="cursor-pointer text-xs font-semibold text-[#192E40]">
                Ver exclusões editoriais e notas de cobertura da edição
              </summary>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-[#252A2D]">
                {LATIN_EDITION_METADATA.deliberateExclusions.map((ex, i) => (
                  <li key={i}>{ex}</li>
                ))}
              </ul>
              <div className="mt-3 space-y-2">
                {THERAPEUTIC_APPENDIX_6_RECORD.map((rec) => (
                  <div key={rec.id} className="border border-[#D8D0C0] bg-[#FFFEFA] p-3">
                    <div className="text-xs font-semibold text-[#252A2D]">{rec.title}</div>
                    <pre className="mt-1 whitespace-pre-wrap break-words font-sans text-xs text-[#252A2D]">
                      {rec.body}
                    </pre>
                  </div>
                ))}
              </div>
            </details>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border border-[#D8D0C0] bg-[#FFFEFA] p-4">
            <div className="flex flex-wrap gap-1.5 text-xs">
              {(['ALL', 'I', 'II', 'III', 'IV', 'V', 'VI'] as const).map((bk) => (
                <button
                  key={bk}
                  type="button"
                  onClick={() => {
                    setLatinBookFilter(bk);
                    setLatinPage(1);
                  }}
                  className={`shrink-0 whitespace-nowrap border px-2.5 py-1 font-medium ${
                    latinBookFilter === bk
                      ? 'border-[#192E40] bg-[#192E40] text-[#FFFEFA]'
                      : 'border-[#D8D0C0] bg-[#F6F3EB] text-[#252A2D] hover:border-[#192E40]'
                  }`}
                >
                  {bk === 'ALL' ? `Todos (${LATIN_CORPUS_SPREADS.length})` : `Livro ${bk}`}
                </button>
              ))}
            </div>

            <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[#52616A]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={latinQuery}
                onChange={(e) => {
                  setLatinQuery(e.target.value);
                  setLatinPage(1);
                }}
                placeholder="Buscar em latim (ex.: clinamen, nilo, simulacra)..."
                className="w-full border border-[#D8D0C0] bg-[#F6F3EB] py-1.5 pl-8 pr-3 text-xs"
              />
            </div>
          </div>

          <div className="space-y-4">
            {latinSlice.map((sp) => (
              <article key={sp.id} className="min-w-0 space-y-2 border border-[#D8D0C0] bg-[#FFFEFA] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8D0C0] pb-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#192E40]">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      Livro {sp.book} · Páginas impressas {sp.printedPages}
                    </span>
                  </span>
                  <span className="text-[#52616A]">Páginas da edição digital: {sp.pdfPages}</span>
                </div>
                <pre className="whitespace-pre-wrap break-words font-serif text-sm leading-relaxed text-[#192E40]">
                  {sp.latinText}
                </pre>
              </article>
            ))}

            {latinSlice.length === 0 ? (
              <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-8 text-center text-sm text-[#52616A]">
                Nenhuma passagem latina encontrada para “{latinQuery}”.
              </div>
            ) : null}
          </div>

          <div className="flex items-center justify-between border border-[#D8D0C0] bg-[#FFFEFA] px-4 py-2.5 text-xs">
            <span className="text-[#52616A]">
              Página {latinPage} de {latinTotalPages} ({filteredLatin.length} passagens)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={latinPage <= 1}
                onClick={() => setLatinPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 border border-[#D8D0C0] bg-[#F6F3EB] px-2.5 py-1 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" /> Anterior
              </button>
              <button
                type="button"
                disabled={latinPage >= latinTotalPages}
                onClick={() => setLatinPage((p) => Math.min(latinTotalPages, p + 1))}
                className="inline-flex items-center gap-1 border border-[#D8D0C0] bg-[#F6F3EB] px-2.5 py-1 disabled:opacity-40"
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
