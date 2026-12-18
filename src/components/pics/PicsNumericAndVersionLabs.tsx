import { useMemo, useState } from 'react';
import { MathFormula } from '../MathFormula';
import { EpistemicMeta } from '../EpistemicMeta';
import {
  PICS_19_CONCEPTS_REGISTRY,
  PICS_APS_MODALITIES_2024,
  PICS_CARE_COMPOSITION_2024,
  PICS_EMPIRICAL_INDICATORS_5,
  PICS_PRELIMINARY_SERIES_2017_2023,
  PICS_VERSION_COMPARISONS_4,
} from '../../data/picsCaseStudyData';
import {
  authorizeSemanticOperation,
  evaluateCareComposition2024,
  evaluateExactExponentialTest,
  evaluateModalityAggregation,
  evaluatePicsGrowthMetrics,
  evaluateVersionDivergence,
  formatBigIntPtBr,
  type SemanticOperand,
} from '../../math/picsCaseStudyMath';

interface PicsNumericAndVersionLabsProps {
  onMutateSource: (sourceKey: string) => void;
}

const fmtDec = (n: number, digits = 2) =>
  n.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits });

export function PicsNumericAndVersionLabs({ onMutateSource }: PicsNumericAndVersionLabsProps) {
  const [selectedIndicatorId, setSelectedIndicatorId] = useState<string>('IND-01');
  const [selectedModalityIds, setSelectedModalityIds] = useState<string[]>([
    'MOD-AURIC',
    'MOD-YOGA',
  ]);
  const [semanticTestPreset, setSemanticTestPreset] = useState<
    'aps_mac_over_equipes' | 'proc_over_proc' | 'atend_plus_part' | 'concat_versions' | 'null_value'
  >('aps_mac_over_equipes');
  const [showAllConcepts, setShowAllConcepts] = useState(false);

  const activeIndicator = useMemo(
    () =>
      PICS_EMPIRICAL_INDICATORS_5.find((ind) => ind.id === selectedIndicatorId) ??
      PICS_EMPIRICAL_INDICATORS_5[0],
    [selectedIndicatorId]
  );

  const growthResult = useMemo(
    () =>
      evaluatePicsGrowthMetrics(
        activeIndicator.v2022,
        activeIndicator.v2023,
        activeIndicator.v2024
      ),
    [activeIndicator]
  );

  const expResult = useMemo(
    () =>
      evaluateExactExponentialTest(
        PICS_EMPIRICAL_INDICATORS_5[0].v2022,
        PICS_EMPIRICAL_INDICATORS_5[0].v2023,
        PICS_EMPIRICAL_INDICATORS_5[0].v2024
      ),
    []
  );

  const versionResult = useMemo(
    () =>
      evaluateVersionDivergence(PICS_PRELIMINARY_SERIES_2017_2023, PICS_VERSION_COMPARISONS_4),
    []
  );

  const careResult = useMemo(
    () =>
      evaluateCareComposition2024(
        PICS_CARE_COMPOSITION_2024.apsProcedures,
        PICS_CARE_COMPOSITION_2024.macProcedures,
        PICS_CARE_COMPOSITION_2024.chartApsParticipants,
        PICS_CARE_COMPOSITION_2024.chartMacParticipants,
        PICS_CARE_COMPOSITION_2024.nationalTableParticipants
      ),
    []
  );

  const modalityResult = useMemo(
    () => evaluateModalityAggregation(PICS_APS_MODALITIES_2024, selectedModalityIds),
    [selectedModalityIds]
  );

  const semanticCheck = useMemo(() => {
    const proc24: SemanticOperand = {
      label: 'Procedimentos APS+MAC 2024',
      concept: 'procedimento',
      unit: 'procedimentos',
      universe: 'APS+MAC_NACIONAL',
      version: 'MS_2022_2024',
      granularity: 'agregado_anual',
      value: 7156703n,
    };
    const proc22: SemanticOperand = {
      label: 'Procedimentos APS+MAC 2022',
      concept: 'procedimento',
      unit: 'procedimentos',
      universe: 'APS+MAC_NACIONAL',
      version: 'MS_2022_2024',
      granularity: 'agregado_anual',
      value: 4203243n,
    };
    const eqAps24: SemanticOperand = {
      label: 'Equipes APS 2024',
      concept: 'oferta',
      unit: 'equipes_aps',
      universe: 'APS_NACIONAL',
      version: 'MS_2022_2024',
      granularity: 'unidade_aps',
      value: 23883n,
    };
    const auric: SemanticOperand = {
      label: 'Auriculoterapia (Atendimentos)',
      concept: 'atendimento',
      unit: 'atendimentos',
      universe: 'APS_NACIONAL',
      version: 'MS_2022_2024',
      granularity: 'atendimento',
      value: 929920n,
    };
    const yoga: SemanticOperand = {
      label: 'Yoga (Participantes)',
      concept: 'participacao_registrada',
      unit: 'participantes_registrados',
      universe: 'APS_NACIONAL',
      version: 'MS_2022_2024',
      granularity: 'participacao',
      value: 217925n,
    };
    const prelim23: SemanticOperand = {
      label: 'Série Preliminar 2023',
      concept: 'procedimento',
      unit: 'procedimentos',
      universe: 'SERIE_PRELIMINAR_2017_2023',
      version: 'MS_PRELIMINAR_2017_2023',
      granularity: 'agregado_anual',
      value: 5720627n,
    };
    const nullOp: SemanticOperand = {
      label: 'Pessoas distintas 2024 (Ausente)',
      concept: 'pessoa_distinta',
      unit: 'pessoas_distintas',
      universe: 'APS+MAC_NACIONAL',
      version: 'MS_2022_2024',
      granularity: 'pessoa',
      value: null,
    };

    if (semanticTestPreset === 'aps_mac_over_equipes') {
      return authorizeSemanticOperation('RATIO', proc24, eqAps24);
    }
    if (semanticTestPreset === 'proc_over_proc') {
      return authorizeSemanticOperation('RATIO', proc24, proc22);
    }
    if (semanticTestPreset === 'atend_plus_part') {
      return authorizeSemanticOperation('SUM', auric, yoga);
    }
    if (semanticTestPreset === 'concat_versions') {
      return authorizeSemanticOperation('CONCAT_SERIES', prelim23, proc24);
    }
    return authorizeSemanticOperation('RATIO', proc24, nullOp);
  }, [semanticTestPreset]);

  const toggleModality = (id: string) => {
    setSelectedModalityIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    onMutateSource('modality_selection');
  };

  // Coordenadas SVG determinísticas para o teste exponencial (§5) — apenas 2022–2024, sem projeção 2025+
  const svgPoints = useMemo(() => {
    if (!expResult.value) return null;
    const minY = 3800000;
    const maxY = 7500000;
    const xs = [80, 260, 440];
    const toY = (val: number) => 200 - ((val - minY) / (maxY - minY)) * 165;
    const curve = expResult.value.endpointCurve;
    return {
      xs,
      obs: curve.map((p, idx) => ({ x: xs[idx], y: toY(p.observed), year: p.year, val: p.observed })),
      exp: curve.map((p, idx) => ({
        x: xs[idx],
        y: toY(p.exponentialEndpoint),
        year: p.year,
        val: p.exponentialEndpoint,
      })),
      lin: curve.map((p, idx) => ({
        x: xs[idx],
        y: toY(p.linearEndpoint),
        year: p.year,
        val: p.linearEndpoint,
      })),
    };
  }, [expResult]);

  const visibleConcepts = showAllConcepts
    ? PICS_19_CONCEPTS_REGISTRY
    : PICS_19_CONCEPTS_REGISTRY.slice(0, 8);

  return (
    <div className="space-y-8 min-w-0">
      {/* §3 & §4 — Núcleo Empírico e Laboratório de Crescimento */}
      <section className="border border-[#e2ddd3] bg-white p-5 space-y-5 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
              §§3–4 · Núcleo Empírico (2022–2024) e Laboratório de Crescimento Exato
            </h3>
            <p className="mt-1 text-sm text-[#44403c]">
              Contagens administrativas oficiais consolidadas (BigInt exato), cálculo de{' '}
              <code className="font-mono">ΔR</code>, taxa relativa, CAGR e verificação da identidade multiplicativa.
            </p>
          </div>
          <EpistemicMeta state="OBSERVADO" genealogy="Tabela consolidada PICS (2022–2024)" />
        </div>

        <div className="overflow-x-auto border border-[#e2ddd3]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#f6f2ea] font-mono text-[11px] uppercase text-[#44403c]">
              <tr>
                <th className="border-b border-[#e2ddd3] px-3 py-2">Indicador administrativo</th>
                <th className="border-b border-[#e2ddd3] px-3 py-2 text-right">2022</th>
                <th className="border-b border-[#e2ddd3] px-3 py-2 text-right">2023</th>
                <th className="border-b border-[#e2ddd3] px-3 py-2 text-right">2024</th>
                <th className="border-b border-[#e2ddd3] px-3 py-2 text-right">Δ 2022→2024</th>
                <th className="border-b border-[#e2ddd3] px-3 py-2 text-right">Var. % (22→24)</th>
                <th className="border-b border-[#e2ddd3] px-3 py-2">Selecionar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3]">
              {PICS_EMPIRICAL_INDICATORS_5.map((ind) => {
                const res = evaluatePicsGrowthMetrics(ind.v2022, ind.v2023, ind.v2024);
                const isSelected = ind.id === activeIndicator.id;
                return (
                  <tr
                    key={ind.id}
                    className={isSelected ? 'bg-[#faf4ec]' : 'bg-white hover:bg-[#faf7f1]'}
                  >
                    <td className="px-3 py-2.5">
                      <div className="font-medium text-[#1c1917]">{ind.label}</div>
                      <div className="font-mono text-[10px] text-[#78716c]">
                        Universo: {ind.universe} · Unidade: {ind.unitLabel}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                      {formatBigIntPtBr(ind.v2022)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                      {formatBigIntPtBr(ind.v2023)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                      {formatBigIntPtBr(ind.v2024)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[#1e3a5f]">
                      {res.value ? `+${formatBigIntPtBr(res.value.delta22to24)}` : '—'}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-semibold tabular-nums text-[#8c3b19]">
                      {res.value ? `+${fmtDec(res.value.g22to24Pct, 2)}%` : '—'}
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedIndicatorId(ind.id);
                          onMutateSource('series_2022_2024');
                        }}
                        className={`border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                          isSelected
                            ? 'border-[#8c3b19] bg-[#8c3b19] text-white'
                            : 'border-[#d6d0c4] bg-white text-[#1c1917] hover:border-[#8c3b19]'
                        }`}
                      >
                        {isSelected ? 'Ativo' : 'Analisar'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {growthResult.value ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="border border-[#e2ddd3] bg-[#faf7f1] p-4 space-y-2.5">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8c3b19]">
                Decomposição exata — {activeIndicator.label}
              </div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                <div>
                  <dt className="text-[#57534e]">Δ 2022→2023 (BigInt)</dt>
                  <dd className="font-mono font-semibold text-[#1c1917] tabular-nums">
                    {formatBigIntPtBr(growthResult.value.delta22to23)} ({fmtDec(growthResult.value.g22to23Pct)}%)
                  </dd>
                </div>
                <div>
                  <dt className="text-[#57534e]">Δ 2023→2024 (BigInt)</dt>
                  <dd className="font-mono font-semibold text-[#1c1917] tabular-nums">
                    {formatBigIntPtBr(growthResult.value.delta23to24)} ({fmtDec(growthResult.value.g23to24Pct)}%)
                  </dd>
                </div>
                <div>
                  <dt className="text-[#57534e]">Δ Total 2022→2024</dt>
                  <dd className="font-mono font-semibold text-[#1e3a5f] tabular-nums">
                    {formatBigIntPtBr(growthResult.value.delta22to24)} ({fmtDec(growthResult.value.g22to24Pct, 4)}%)
                  </dd>
                </div>
                <div>
                  <dt className="text-[#57534e]">CAGR (2 anos)</dt>
                  <dd className="font-mono font-semibold text-[#1e3a5f] tabular-nums">
                    {fmtDec(growthResult.value.cagr22to24Pct, 4)}% a.a.
                  </dd>
                </div>
              </dl>
              <p className="text-xs text-[#44403c] border-t border-[#e2ddd3] pt-2">
                <strong>O que conta:</strong> {activeIndicator.whatItCounts}{' '}
                <strong className="text-[#8c3b19]">O que NÃO conta:</strong>{' '}
                {activeIndicator.whatItDoesNotCount}
              </p>
            </div>

            <div className="border border-[#e2ddd3] bg-white p-4 space-y-2">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1e3a5f]">
                Identidade Multiplicativa vs. Soma Inválida de Taxas (§4)
              </div>
              <MathFormula
                display
                latex="\begin{aligned}(1 + g_{22\to 23})(1 + g_{23\to 24}) &= 1 + g_{22\to 24} \\ \text{CAGR} &= \left(\frac{R_{2024}}{R_{2022}}\right)^{1/2} - 1\end{aligned}"
              />
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="border border-[#d6d0c4] bg-[#f6f2ea] p-2.5">
                  <div className="font-mono text-[10px] text-[#57534e]">PRODUTO MULTIPLICATIVO (VÁLIDO)</div>
                  <div className="mt-1 font-mono font-semibold text-[#166534] tabular-nums">
                    {growthResult.value.multiplicativeLhs.toFixed(8)} = {growthResult.value.multiplicativeRhs.toFixed(8)}
                  </div>
                </div>
                <div className="border border-[#8c3b19]/40 bg-[#fdf3ee] p-2.5">
                  <div className="font-mono text-[10px] text-[#8c3b19]">SOMA DIRETA DE TAXAS (BLOQUEADA)</div>
                  <div className="mt-1 font-mono font-semibold text-[#8c3b19] tabular-nums">
                    {fmtDec(growthResult.value.invalidDirectSumPct)}% ≠ {fmtDec(growthResult.value.g22to24Pct)}% (erro{' '}
                    {fmtDec(growthResult.value.directSumDiscrepancyPctPoints)} p.p.)
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      {/* §5 — Teste da Hipótese Exponencial (BigInt) */}
      <section className="border border-[#e2ddd3] bg-white p-5 space-y-5 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
              §5 · Laboratório de Teste da Hipótese Exponencial (BigInt Exato)
            </h3>
            <p className="mt-1 text-sm text-[#44403c]">
              Verifica aritmeticamente se a série de procedimentos APS+MAC (2022–2024) satisfaz progressão geométrica exata.
              Sem previsão 2025+, sem p-valor artificial e sem intervalo de confiança sobre 3 pontos.
            </p>
          </div>
          <EpistemicMeta
            state="OBSERVADO"
            genealogy="Aritmética exata BigInt"
            extra="Exponencial exata: REFUTADA"
          />
        </div>

        {expResult.value && svgPoints ? (
          <div className="grid gap-6 lg:grid-cols-12 items-start">
            <div className="lg:col-span-6 space-y-3 min-w-0">
              <MathFormula
                display
                latex="\begin{aligned}R_{2023}^2 - R_{2022}\cdot R_{2024} &= 5.795.791^2 - 4.203.243 \times 7.156.703 \\ &= 3.509.831.527.852 \neq 0\end{aligned}"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="border border-[#e2ddd3] bg-[#faf7f1] p-3">
                  <div className="font-mono text-[10px] uppercase text-[#57534e]">Resíduo Geométrico Exato</div>
                  <div className="mt-1 font-mono text-sm font-semibold text-[#8c3b19] tabular-nums">
                    +{formatBigIntPtBr(expResult.value.exactGeometricResidual)}
                  </div>
                </div>
                <div className="border border-[#e2ddd3] bg-[#faf7f1] p-3">
                  <div className="font-mono text-[10px] uppercase text-[#57534e]">Ponto Médio Geométrico (2023)</div>
                  <div className="mt-1 font-mono text-sm font-semibold text-[#1e3a5f] tabular-nums">
                    {fmtDec(expResult.value.geometricMidpoint, 2)} (obs. +{fmtDec(expResult.value.observedMinusGeometricMidpoint, 2)})
                  </div>
                </div>
                <div className="border border-[#e2ddd3] bg-[#faf7f1] p-3">
                  <div className="font-mono text-[10px] uppercase text-[#57534e]">Ponto Médio Aritmético (2023)</div>
                  <div className="mt-1 font-mono text-sm font-semibold text-[#1c1917] tabular-nums">
                    {fmtDec(expResult.value.arithmeticMidpoint, 2)} (obs. +{fmtDec(expResult.value.observedMinusArithmeticMidpoint, 2)})
                  </div>
                </div>
                <div className="border border-[#e2ddd3] bg-[#fdf3ee] p-3">
                  <div className="font-mono text-[10px] uppercase text-[#8c3b19]">Desaceleração Descritiva</div>
                  <div className="mt-1 font-mono text-sm font-semibold text-[#8c3b19] tabular-nums">
                    37,89% (22→23) → 23,48% (23→24)
                  </div>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-[#292524]">
                {expResult.value.descriptiveInterpretation}
              </p>
            </div>

            <div className="lg:col-span-6 border border-[#e2ddd3] bg-[#fbf9f5] p-4 min-w-0">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase text-[#1c1917]">
                  Observado vs. Exponencial de Extremos vs. Linear (2022–2024)
                </span>
                <span className="font-mono text-[10px] text-[#8c3b19]">
                  PROJEÇÃO 2025+ BLOQUEADA
                </span>
              </div>
              <svg
                viewBox="0 0 520 240"
                className="w-full h-auto"
                role="img"
                aria-label="Comparação entre série observada de procedimentos PICS 2022–2024, curva exponencial de extremos e trajetória linear, sem projeção futura"
              >
                <line x1="60" y1="200" x2="470" y2="200" stroke="#a8a29e" strokeWidth="1" />
                <line x1="60" y1="35" x2="60" y2="200" stroke="#a8a29e" strokeWidth="1" />
                {[4000000, 5000000, 6000000, 7000000].map((tick) => {
                  const y = 200 - ((tick - 3800000) / (7500000 - 3800000)) * 165;
                  return (
                    <g key={tick}>
                      <line x1="60" y1={y} x2="470" y2={y} stroke="#e2ddd3" strokeDasharray="3 3" />
                      <text x="54" y={y + 4} textAnchor="end" fontSize="10" fill="#57534e" fontFamily="monospace">
                        {(tick / 1_000_000).toFixed(0)}M
                      </text>
                    </g>
                  );
                })}
                {/* Curva Exponencial de Extremos */}
                <polyline
                  fill="none"
                  stroke="#1e3a5f"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                  points={svgPoints.exp.map((p) => `${p.x},${p.y}`).join(' ')}
                />
                {/* Curva Linear */}
                <polyline
                  fill="none"
                  stroke="#78716c"
                  strokeWidth="1.5"
                  strokeDasharray="2 3"
                  points={svgPoints.lin.map((p) => `${p.x},${p.y}`).join(' ')}
                />
                {/* Série Observada */}
                <polyline
                  fill="none"
                  stroke="#8c3b19"
                  strokeWidth="2.8"
                  points={svgPoints.obs.map((p) => `${p.x},${p.y}`).join(' ')}
                />
                {svgPoints.obs.map((p) => (
                  <g key={p.year}>
                    <circle cx={p.x} cy={p.y} r="4.5" fill="#8c3b19" />
                    <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="10" fill="#1c1917" fontFamily="monospace">
                      {(p.val / 1_000_000).toFixed(2)}M
                    </text>
                    <text x={p.x} y="218" textAnchor="middle" fontSize="11" fill="#1c1917" fontFamily="monospace">
                      {p.year}
                    </text>
                  </g>
                ))}
                {/* Marcador ponto geométrico 2023 */}
                <circle cx={svgPoints.exp[1].x} cy={svgPoints.exp[1].y} r="4" fill="#1e3a5f" />
                <text
                  x={svgPoints.exp[1].x + 8}
                  y={svgPoints.exp[1].y + 14}
                  fontSize="10"
                  fill="#1e3a5f"
                  fontFamily="monospace"
                >
                  Geom. 5,48M
                </text>
              </svg>
              <div className="mt-2 flex flex-wrap gap-4 font-mono text-[10px] text-[#44403c]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2 w-4 bg-[#8c3b19]" /> Observado (desacelera)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2 w-4 bg-[#1e3a5f]" /> Exponencial extremos
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2 w-4 bg-[#78716c]" /> Linear extremos
                </span>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      {/* §6 — Divergência entre Versões e Séries Independentes */}
      <section className="border border-[#e2ddd3] bg-white p-5 space-y-4 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
              §6 · Laboratório de Divergência entre Versões (Trilhas Independentes)
            </h3>
            <p className="mt-1 text-sm text-[#44403c]">
              Série preliminar 2017–2023 mantida estritamente separada da tabela consolidada 2022–2024.
              Concatenação silenciosa bloqueada.
            </p>
          </div>
          <EpistemicMeta state="OBSERVADO" genealogy="Trilhas independentes · sem concatenação" />
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <div className="border border-[#e2ddd3] p-4 space-y-3 min-w-0">
            <div className="font-mono text-xs font-semibold uppercase text-[#1e3a5f]">
              Trilha A — Série Preliminar 2017–2023 (Soma BigInt:{' '}
              {versionResult.value ? formatBigIntPtBr(versionResult.value.preliminarySum2017to2023) : '—'})
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#f6f2ea] font-mono text-[11px]">
                  <tr>
                    <th className="border-b border-[#e2ddd3] px-2.5 py-1.5">Ano</th>
                    <th className="border-b border-[#e2ddd3] px-2.5 py-1.5 text-right">Procedimentos (preliminar)</th>
                    <th className="border-b border-[#e2ddd3] px-2.5 py-1.5">Nota temporal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3]">
                  {PICS_PRELIMINARY_SERIES_2017_2023.map((row) => (
                    <tr key={row.year}>
                      <td className="px-2.5 py-1.5 font-mono font-medium">{row.year}</td>
                      <td className="px-2.5 py-1.5 text-right font-mono tabular-nums">
                        {formatBigIntPtBr(row.procedures)}
                      </td>
                      <td className="px-2.5 py-1.5 text-[#57534e]">
                        {row.year === 2020
                          ? 'Vale pandêmico COVID-19'
                          : row.year >= 2022
                            ? 'Sobrepõe-se com divergência à tabela consolidada'
                            : 'Extração preliminar 2017–2023'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="border border-[#e2ddd3] p-4 space-y-3 min-w-0">
            <div className="font-mono text-xs font-semibold uppercase text-[#8c3b19]">
              Trilha B — Divergências Exatas (Consolidada − Preliminar)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#f6f2ea] font-mono text-[11px]">
                  <tr>
                    <th className="border-b border-[#e2ddd3] px-2.5 py-1.5">Indicador / Ano</th>
                    <th className="border-b border-[#e2ddd3] px-2.5 py-1.5 text-right">Consolidada</th>
                    <th className="border-b border-[#e2ddd3] px-2.5 py-1.5 text-right">Preliminar</th>
                    <th className="border-b border-[#e2ddd3] px-2.5 py-1.5 text-right">Diferença</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3]">
                  {versionResult.value?.diffs.map((d) => (
                    <tr key={d.id}>
                      <td className="px-2.5 py-1.5">{d.indicator}</td>
                      <td className="px-2.5 py-1.5 text-right font-mono tabular-nums">
                        {formatBigIntPtBr(d.consolidatedValue)}
                      </td>
                      <td className="px-2.5 py-1.5 text-right font-mono tabular-nums">
                        {formatBigIntPtBr(d.preliminaryValue)}
                      </td>
                      <td className="px-2.5 py-1.5 text-right font-mono font-semibold text-[#8c3b19] tabular-nums">
                        +{formatBigIntPtBr(d.difference)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border border-[#8c3b19]/40 bg-[#fdf3ee] p-3 text-xs text-[#292524]">
              <strong className="text-[#8c3b19]">Bloqueio ativo (§6):</strong> {versionResult.value?.blockReason}{' '}
              Além disso, mantém-se estrita separação entre o crescimento de participantes 2021–2022 e o crescimento
              de procedimentos 2022–2024.
            </div>
          </div>
        </div>
      </section>

      {/* §7 & §8 — Composição APS/MAC e Modalidades APS 2024 */}
      <section className="grid gap-6 lg:grid-cols-2 min-w-0">
        <div className="border border-[#e2ddd3] bg-white p-5 space-y-4 min-w-0">
          <div className="border-b border-[#e2ddd3] pb-3">
            <h3 className="font-serif text-xl font-semibold text-[#1c1917]">
              §7 · Composição por Nível de Atenção (2024)
            </h3>
            <p className="mt-1 text-xs text-[#57534e]">
              Reconciliação de procedimentos APS + MAC e preservação sem correção da divergência de participantes.
            </p>
          </div>
          {careResult.value ? (
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2">
                <div className="border border-[#e2ddd3] bg-[#faf7f1] p-3">
                  <div className="font-mono text-[10px] text-[#57534e]">APS (2024)</div>
                  <div className="mt-1 font-mono font-semibold text-[#1c1917] tabular-nums">
                    {formatBigIntPtBr(careResult.value.apsProcedures)}
                  </div>
                  <div className="font-mono text-[11px] text-[#1e3a5f]">
                    {fmtDec(careResult.value.apsSharePct)}%
                  </div>
                </div>
                <div className="border border-[#e2ddd3] bg-[#faf7f1] p-3">
                  <div className="font-mono text-[10px] text-[#57534e]">MAC (2024)</div>
                  <div className="mt-1 font-mono font-semibold text-[#1c1917] tabular-nums">
                    {formatBigIntPtBr(careResult.value.macProcedures)}
                  </div>
                  <div className="font-mono text-[11px] text-[#8c3b19]">
                    {fmtDec(careResult.value.macSharePct)}%
                  </div>
                </div>
                <div className="border border-[#e2ddd3] bg-[#f6f2ea] p-3">
                  <div className="font-mono text-[10px] text-[#57534e]">TOTAL EXATO</div>
                  <div className="mt-1 font-mono font-semibold text-[#166534] tabular-nums">
                    {formatBigIntPtBr(careResult.value.totalProcedures)}
                  </div>
                  <div className="font-mono text-[11px] text-[#166534]">100,00%</div>
                </div>
              </div>

              <div className="border border-[#8c3b19]/40 bg-[#fdf3ee] p-3.5 space-y-1.5">
                <div className="font-mono text-[11px] font-semibold uppercase text-[#8c3b19]">
                  Divergência preservada sem auto-correção (§7)
                </div>
                <p className="text-[#292524]">
                  Participantes no gráfico por nível: <strong className="font-mono">3.983.345 (APS) + 5.053.084 (MAC) ={' '}
                  {formatBigIntPtBr(careResult.value.chartParticipantsSum)}</strong>.
                </p>
                <p className="text-[#292524]">
                  Tabela nacional consolidada: <strong className="font-mono">{formatBigIntPtBr(careResult.value.nationalTableParticipants)}</strong>{' '}
                  → Diferença exata: <strong className="font-mono text-[#8c3b19]">+{formatBigIntPtBr(careResult.value.participantsDivergence)}</strong>.
                </p>
                <p className="text-[11px] text-[#57534e]">
                  Reconstrução de bases históricas exatas a partir de percentuais arredondados permanece BLOQUEADA.
                </p>
              </div>
            </div>
          ) : null}
        </div>

        <div className="border border-[#e2ddd3] bg-white p-5 space-y-4 min-w-0">
          <div className="border-b border-[#e2ddd3] pb-3">
            <h3 className="font-serif text-xl font-semibold text-[#1c1917]">
              §8 · Modalidades na APS (2024) e Bloqueio de Unidades Heterogêneas
            </h3>
            <p className="mt-1 text-xs text-[#57534e]">
              Selecione modalidades para testar o guardião: somar Atendimentos + Participantes é bloqueado.
            </p>
          </div>

          <div className="space-y-1.5">
            {PICS_APS_MODALITIES_2024.map((mod) => {
              const checked = selectedModalityIds.includes(mod.id);
              return (
                <label
                  key={mod.id}
                  className={`flex items-center justify-between gap-2 border px-3 py-2 text-xs cursor-pointer transition-colors ${
                    checked ? 'border-[#1e3a5f] bg-[#f4f7fa]' : 'border-[#e2ddd3] bg-white hover:bg-[#faf7f1]'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleModality(mod.id)}
                      className="accent-[#1e3a5f]"
                    />
                    <span className="font-medium text-[#1c1917]">{mod.name}</span>
                    <span className="font-mono text-[10px] text-[#57534e]">
                      ({mod.unit === 'atendimentos' ? 'Atendimentos' : 'Participantes'})
                    </span>
                  </span>
                  <span className="font-mono text-right shrink-0 tabular-nums">
                    <strong className="text-[#1c1917]">{formatBigIntPtBr(mod.value2024)}</strong>{' '}
                    <span className="text-[#8c3b19]">(+{mod.announcedGrowthPct}%)</span>
                  </span>
                </label>
              );
            })}
          </div>

          <div
            className={`border p-3 text-xs ${
              modalityResult.status === 'VALIDO'
                ? 'border-[#166534]/40 bg-[#f0fdf4] text-[#14532d]'
                : 'border-[#8c3b19]/50 bg-[#fdf3ee] text-[#7c2d12]'
            }`}
          >
            <div className="font-mono text-[11px] font-semibold uppercase">
              Status da agregação: {modalityResult.status}
            </div>
            <p className="mt-1">{modalityResult.reason}</p>
            {modalityResult.value?.totalSelected !== null && modalityResult.value?.totalSelected !== undefined ? (
              <p className="mt-1 font-mono font-semibold tabular-nums">
                Subtotal homogêneo autorizado: {formatBigIntPtBr(modalityResult.value.totalSelected)}{' '}
                ({modalityResult.value.unitLabel})
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {/* §3 & §21 — Registro Positivo de Autorização Semântica + 19 Conceitos */}
      <section className="border border-[#e2ddd3] bg-white p-5 space-y-5 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-xl font-semibold text-[#1c1917]">
              §§3 e 21 · Registro Positivo de Operações Semânticas e os 19 Conceitos Distintos
            </h3>
            <p className="mt-1 text-xs text-[#57534e]">
              Nenhuma razão ou soma passa por omissão: apenas pares expressamente autorizados por unidade, conceito, universo e versão são aceitos.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 max-w-full">
            {[
              { id: 'aps_mac_over_equipes', label: 'Proc. APS+MAC ÷ Equipes APS' },
              { id: 'proc_over_proc', label: 'Proc. 2024 ÷ Proc. 2022' },
              { id: 'atend_plus_part', label: 'Atendimentos + Participantes' },
              { id: 'concat_versions', label: 'Concatenar 2017–23 + 2024' },
              { id: 'null_value', label: 'Dividir por Pessoas (NULL)' },
            ].map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  setSemanticTestPreset(preset.id as typeof semanticTestPreset)
                }
                className={`border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  semanticTestPreset === preset.id
                    ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white'
                    : 'border-[#d6d0c4] bg-[#faf7f1] text-[#1c1917] hover:border-[#1e3a5f]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`border p-3.5 text-xs ${
            semanticCheck.authorized
              ? 'border-[#166534]/40 bg-[#f0fdf4] text-[#14532d]'
              : 'border-[#8c3b19]/50 bg-[#fdf3ee] text-[#7c2d12]'
          }`}
        >
          <div className="font-mono text-[11px] font-semibold uppercase">
            Decisão do Guardião Positivo (§21): {semanticCheck.status}
            {semanticCheck.ruleId ? ` · Regra ${semanticCheck.ruleId}` : ' · SEM REGRA AUTORIZADORA'}
          </div>
          <p className="mt-1">{semanticCheck.reason}</p>
        </div>

        <div className="overflow-x-auto border border-[#e2ddd3]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#f6f2ea] font-mono text-[11px]">
              <tr>
                <th className="border-b border-[#e2ddd3] px-3 py-2">Conceito (§3)</th>
                <th className="border-b border-[#e2ddd3] px-3 py-2">Definição operacional</th>
                <th className="border-b border-[#e2ddd3] px-3 py-2">Status no caso PICS</th>
                <th className="border-b border-[#e2ddd3] px-3 py-2">Substituições proibidas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3]">
              {visibleConcepts.map((c) => (
                <tr key={c.id} className="bg-white">
                  <td className="px-3 py-2 font-medium text-[#1c1917] whitespace-nowrap">{c.name}</td>
                  <td className="px-3 py-2 text-[#44403c]">{c.definition}</td>
                  <td className="px-3 py-2 font-mono text-[11px] text-[#1e3a5f]">{c.allowedProxyInCase}</td>
                  <td className="px-3 py-2 text-[#8c3b19]">{c.forbiddenSubstitutions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setShowAllConcepts((v) => !v)}
            className="border border-[#d6d0c4] bg-[#faf7f1] px-3 py-1.5 font-mono text-xs text-[#1c1917] hover:border-[#8c3b19]"
          >
            {showAllConcepts
              ? 'Recolher tabela de conceitos (exibir 8)'
              : `Exibir todos os ${PICS_19_CONCEPTS_REGISTRY.length} conceitos distintos (§3)`}
          </button>
        </div>
      </section>
    </div>
  );
}
