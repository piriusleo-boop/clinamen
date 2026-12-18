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
import {
  formatEpistemicLabel,
  formatScientificErrorMessage,
} from '../../utils/scientificPresentation';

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

  // Coordenadas SVG determinísticas para o teste exponencial — apenas 2022–2024, sem projeção 2025+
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
      {/* Núcleo Empírico e Laboratório de Crescimento */}
      <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-5 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8D0C0] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#192E40]">
              Evolução quantitativa (2022–2024) e crescimento exato
            </h3>
            <p className="mt-1 text-sm text-[#252A2D]">
              Contagens administrativas oficiais consolidadas calculadas em aritmética inteira de precisão exata, com
              variação absoluta, crescimento percentual, taxa composta anual (CAGR) e verificação da identidade
              multiplicativa.
            </p>
          </div>
          <EpistemicMeta state="OBSERVADO" genealogy="Série administrativa consolidada das PICS (2022–2024)" />
        </div>

        {/* Fórmula explícita de crescimento percentual (§11) */}
        <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-4 space-y-2.5 text-xs">
          <div className="font-semibold text-[#192E40]">
            Cálculo do crescimento percentual dos procedimentos registrados (2022 a 2024)
          </div>
          <MathFormula
            display
            latex="g = \frac{V_f - V_i}{V_i} \times 100 = \frac{7.156.703 - 4.203.243}{4.203.243} \times 100 = \frac{2.953.460}{4.203.243} \times 100 \approx 70,27\%"
          />
          <p className="leading-relaxed text-[#252A2D]">
            Nesta expressão, <em>V</em><sub>i</sub> = 4.203.243 representa os procedimentos registrados em 2022,{' '}
            <em>V</em><sub>f</sub> = 7.156.703 representa os procedimentos registrados em 2024 e <em>g</em> indica a
            variação percentual acumulada no período (+2.953.460 procedimentos, ou aproximadamente +70,27%). Esta taxa
            descreve exclusivamente a variação dos registros administrativos, sem autorizar inferência automática sobre
            aumento de demanda real ou efetividade clínica.
          </p>
        </div>

        <div className="overflow-x-auto border border-[#D8D0C0]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#F6F3EB] text-[11px] font-semibold uppercase tracking-wide text-[#252A2D]">
              <tr>
                <th className="border-b border-[#D8D0C0] px-3 py-2">Indicador administrativo</th>
                <th className="border-b border-[#D8D0C0] px-3 py-2 text-right">2022</th>
                <th className="border-b border-[#D8D0C0] px-3 py-2 text-right">2023</th>
                <th className="border-b border-[#D8D0C0] px-3 py-2 text-right">2024</th>
                <th className="border-b border-[#D8D0C0] px-3 py-2 text-right">Variação 2022→2024</th>
                <th className="border-b border-[#D8D0C0] px-3 py-2 text-right">Crescimento (%)</th>
                <th className="border-b border-[#D8D0C0] px-3 py-2">Seleção</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D0C0]">
              {PICS_EMPIRICAL_INDICATORS_5.map((ind) => {
                const res = evaluatePicsGrowthMetrics(ind.v2022, ind.v2023, ind.v2024);
                const isSelected = ind.id === activeIndicator.id;
                return (
                  <tr
                    key={ind.id}
                    className={isSelected ? 'bg-[#E9E3D5]' : 'bg-[#FFFEFA] hover:bg-[#F6F3EB]'}
                  >
                    <td className="px-3 py-2.5">
                      <div className="font-medium text-[#252A2D]">{ind.label}</div>
                      <div className="text-[11px] text-[#52616A]">
                        Universo: {ind.universe} · Unidade: {ind.unitLabel}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {formatBigIntPtBr(ind.v2022)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {formatBigIntPtBr(ind.v2023)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {formatBigIntPtBr(ind.v2024)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-[#192E40]">
                      {res.value ? `+${formatBigIntPtBr(res.value.delta22to24)}` : '—'}
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-[#8A4935]">
                      {res.value ? `+${fmtDec(res.value.g22to24Pct, 2)}%` : '—'}
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedIndicatorId(ind.id);
                          onMutateSource('series_2022_2024');
                        }}
                        className={`border px-2.5 py-1 text-xs font-medium transition-colors ${
                          isSelected
                            ? 'border-[#192E40] bg-[#192E40] text-[#FFFEFA]'
                            : 'border-[#D8D0C0] bg-[#FFFEFA] text-[#252A2D] hover:border-[#8A4935]'
                        }`}
                      >
                        {isSelected ? 'Selecionado' : 'Analisar'}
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
            <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-4 space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wide text-[#8A4935]">
                Decomposição exata — {activeIndicator.label}
              </div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                <div>
                  <dt className="text-[#52616A]">Variação 2022→2023 (exata)</dt>
                  <dd className="font-semibold text-[#252A2D] tabular-nums">
                    {formatBigIntPtBr(growthResult.value.delta22to23)} ({fmtDec(growthResult.value.g22to23Pct)}%)
                  </dd>
                </div>
                <div>
                  <dt className="text-[#52616A]">Variação 2023→2024 (exata)</dt>
                  <dd className="font-semibold text-[#252A2D] tabular-nums">
                    {formatBigIntPtBr(growthResult.value.delta23to24)} ({fmtDec(growthResult.value.g23to24Pct)}%)
                  </dd>
                </div>
                <div>
                  <dt className="text-[#52616A]">Variação total 2022→2024</dt>
                  <dd className="font-semibold text-[#192E40] tabular-nums">
                    {formatBigIntPtBr(growthResult.value.delta22to24)} ({fmtDec(growthResult.value.g22to24Pct, 4)}%)
                  </dd>
                </div>
                <div>
                  <dt className="text-[#52616A]">Taxa composta anual (2 anos)</dt>
                  <dd className="font-semibold text-[#192E40] tabular-nums">
                    {fmtDec(growthResult.value.cagr22to24Pct, 4)}% ao ano
                  </dd>
                </div>
              </dl>
              <p className="text-xs text-[#252A2D] border-t border-[#D8D0C0] pt-2">
                <strong>O que este indicador contabiliza:</strong> {activeIndicator.whatItCounts}{' '}
                <strong className="text-[#8A4935]">O que não contabiliza:</strong>{' '}
                {activeIndicator.whatItDoesNotCount}
              </p>
            </div>

            <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-4 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wide text-[#192E40]">
                Identidade multiplicativa em contraste com a soma direta de taxas
              </div>
              <MathFormula
                display
                latex="\begin{aligned}(1 + g_{22\to 23})(1 + g_{23\to 24}) &= 1 + g_{22\to 24} \\ \text{CAGR} &= \left(\frac{R_{2024}}{R_{2022}}\right)^{1/2} - 1\end{aligned}"
              />
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-2.5">
                  <div className="text-[11px] font-medium text-[#52616A]">Produto multiplicativo (válido)</div>
                  <div className="mt-1 font-semibold text-[#365B49] tabular-nums">
                    {growthResult.value.multiplicativeLhs.toFixed(6)} = {growthResult.value.multiplicativeRhs.toFixed(6)}
                  </div>
                </div>
                <div className="border border-[#8A4935]/40 bg-[#FBF3F2] p-2.5">
                  <div className="text-[11px] font-medium text-[#8A4935]">Soma direta de taxas (incorreta)</div>
                  <div className="mt-1 font-semibold text-[#8A4935] tabular-nums">
                    {fmtDec(growthResult.value.invalidDirectSumPct)}% ≠ {fmtDec(growthResult.value.g22to24Pct)}% (erro de{' '}
                    {fmtDec(growthResult.value.directSumDiscrepancyPctPoints)} p.p.)
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      {/* Teste da hipótese de crescimento exponencial exato */}
      <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-5 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8D0C0] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#192E40]">
              Teste da hipótese de crescimento exponencial exato
            </h3>
            <p className="mt-1 text-sm text-[#252A2D]">
              Verifica em aritmética inteira de precisão exata se a série de procedimentos APS+MAC (2022–2024) segue
              uma progressão geométrica exata, sem projeções futuras, sem valores-p artificiais e sem intervalos de
              confiança sobre apenas três observações anuais.
            </p>
          </div>
          <EpistemicMeta
            state="OBSERVADO"
            genealogy="Verificação em aritmética inteira de precisão exata"
            extra="Hipótese de progressão exponencial exata refutada"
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
                <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-3">
                  <div className="text-[11px] font-medium text-[#52616A]">Resíduo geométrico exato</div>
                  <div className="mt-1 text-sm font-semibold text-[#8A4935] tabular-nums">
                    +{formatBigIntPtBr(expResult.value.exactGeometricResidual)}
                  </div>
                </div>
                <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-3">
                  <div className="text-[11px] font-medium text-[#52616A]">Média geométrica esperada (2023)</div>
                  <div className="mt-1 text-sm font-semibold text-[#192E40] tabular-nums">
                    {fmtDec(expResult.value.geometricMidpoint, 2)} (observado +{fmtDec(expResult.value.observedMinusGeometricMidpoint, 2)})
                  </div>
                </div>
                <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-3">
                  <div className="text-[11px] font-medium text-[#52616A]">Média aritmética esperada (2023)</div>
                  <div className="mt-1 text-sm font-semibold text-[#252A2D] tabular-nums">
                    {fmtDec(expResult.value.arithmeticMidpoint, 2)} (observado +{fmtDec(expResult.value.observedMinusArithmeticMidpoint, 2)})
                  </div>
                </div>
                <div className="border border-[#D8D0C0] bg-[#FBF3F2] p-3">
                  <div className="text-[11px] font-medium text-[#8A4935]">Desaceleração descritiva</div>
                  <div className="mt-1 text-sm font-semibold text-[#8A4935] tabular-nums">
                    37,89% (2022→2023) → 23,48% (2023→2024)
                  </div>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-[#252A2D]">
                {expResult.value.descriptiveInterpretation}
              </p>
            </div>

            <div className="lg:col-span-6 border border-[#D8D0C0] bg-[#FFFEFA] p-[16px] min-w-0">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#192E40]">
                  Série observada em contraste com trajetórias exponencial e linear (2022–2024)
                </span>
                <span className="text-[11px] font-medium text-[#8A4935]">
                  Sem projeção futura para 2025+
                </span>
              </div>
              <svg
                viewBox="0 0 520 245"
                className="w-full h-auto"
                role="img"
                aria-label="Comparação entre série observada de procedimentos PICS 2022 a 2024, curva exponencial entre extremos e trajetória linear, sem projeção futura"
              >
                <line x1="60" y1="200" x2="470" y2="200" stroke="#252A2D" strokeWidth="1" />
                <line x1="60" y1="35" x2="60" y2="200" stroke="#252A2D" strokeWidth="1" />
                {[4000000, 5000000, 6000000, 7000000].map((tick) => {
                  const y = 200 - ((tick - 3800000) / (7500000 - 3800000)) * 165;
                  return (
                    <g key={tick}>
                      <line x1="60" y1={y} x2="470" y2={y} stroke="#D8D0C0" strokeWidth="0.75" />
                      <text x="54" y={y + 4} textAnchor="end" fontSize="10" fill="#52616A">
                        {(tick / 1_000_000).toFixed(0)}M
                      </text>
                    </g>
                  );
                })}
                <text x="265" y="238" textAnchor="middle" fontSize="10" fill="#52616A">
                  Ano de referência
                </text>
                <text
                  x="16"
                  y="118"
                  textAnchor="middle"
                  fontSize="10"
                  fill="#52616A"
                  transform="rotate(-90 16 118)"
                >
                  Procedimentos (milhões)
                </text>
                <polyline
                  fill="none"
                  stroke="#8A4935"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                  points={svgPoints.exp.map((p) => `${p.x},${p.y}`).join(' ')}
                />
                <polyline
                  fill="none"
                  stroke="#52616A"
                  strokeWidth="1.5"
                  strokeDasharray="2 3"
                  points={svgPoints.lin.map((p) => `${p.x},${p.y}`).join(' ')}
                />
                <polyline
                  fill="none"
                  stroke="#192E40"
                  strokeWidth="2.8"
                  points={svgPoints.obs.map((p) => `${p.x},${p.y}`).join(' ')}
                />
                {svgPoints.obs.map((p) => (
                  <g key={p.year}>
                    <circle cx={p.x} cy={p.y} r="4.5" fill="#192E40" />
                    <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="10" fill="#192E40">
                      {(p.val / 1_000_000).toFixed(2)}M
                    </text>
                    <text x={p.x} y="218" textAnchor="middle" fontSize="11" fill="#252A2D">
                      {p.year}
                    </text>
                  </g>
                ))}
                <circle cx={svgPoints.exp[1].x} cy={svgPoints.exp[1].y} r="4" fill="#8A4935" />
                <text x={svgPoints.exp[1].x + 8} y={svgPoints.exp[1].y + 14} fontSize="10" fill="#8A4935">
                  Geom. 5,48M
                </text>
              </svg>
              <div className="mt-2 flex flex-wrap gap-4 text-[11px] text-[#52616A]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2 w-4 bg-[#192E40]" /> Observado (desaceleração)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2 w-4 bg-[#8A4935]" /> Curva exponencial entre extremos
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2 w-4 bg-[#52616A]" /> Trajetória linear entre extremos
                </span>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      {/* Divergência entre versões e séries independentes */}
      <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-4 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8D0C0] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#192E40]">
              Divergência entre versões de bases e séries independentes
            </h3>
            <p className="mt-1 text-sm text-[#252A2D]">
              A série preliminar (2017–2023) permanece estritamente separada da tabela consolidada (2022–2024),
              impedindo a concatenação silenciosa entre extrações com totais divergentes.
            </p>
          </div>
          <EpistemicMeta state="OBSERVADO" genealogy="Séries mantidas em trilhas independentes, sem concatenação" />
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <div className="border border-[#D8D0C0] p-4 space-y-3 min-w-0">
            <div className="text-xs font-semibold text-[#192E40]">
              Trilha A — Série preliminar 2017–2023 (soma exata:{' '}
              {versionResult.value ? formatBigIntPtBr(versionResult.value.preliminarySum2017to2023) : '—'})
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#F6F3EB] text-[11px] font-semibold text-[#252A2D]">
                  <tr>
                    <th className="border-b border-[#D8D0C0] px-2.5 py-1.5">Ano</th>
                    <th className="border-b border-[#D8D0C0] px-2.5 py-1.5 text-right">Procedimentos (preliminar)</th>
                    <th className="border-b border-[#D8D0C0] px-2.5 py-1.5">Observação temporal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8D0C0]">
                  {PICS_PRELIMINARY_SERIES_2017_2023.map((row) => (
                    <tr key={row.year}>
                      <td className="px-2.5 py-1.5 font-medium tabular-nums">{row.year}</td>
                      <td className="px-2.5 py-1.5 text-right tabular-nums">
                        {formatBigIntPtBr(row.procedures)}
                      </td>
                      <td className="px-2.5 py-1.5 text-[#52616A]">
                        {row.year === 2020
                          ? 'Retração durante a pandemia de COVID-19'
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

          <div className="border border-[#D8D0C0] p-4 space-y-3 min-w-0">
            <div className="text-xs font-semibold text-[#8A4935]">
              Trilha B — Diferenças exatas (base consolidada menos base preliminar)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#F6F3EB] text-[11px] font-semibold text-[#252A2D]">
                  <tr>
                    <th className="border-b border-[#D8D0C0] px-2.5 py-1.5">Indicador / Ano</th>
                    <th className="border-b border-[#D8D0C0] px-2.5 py-1.5 text-right">Consolidada</th>
                    <th className="border-b border-[#D8D0C0] px-2.5 py-1.5 text-right">Preliminar</th>
                    <th className="border-b border-[#D8D0C0] px-2.5 py-1.5 text-right">Diferença</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8D0C0]">
                  {versionResult.value?.diffs.map((d) => (
                    <tr key={d.id}>
                      <td className="px-2.5 py-1.5">{d.indicator}</td>
                      <td className="px-2.5 py-1.5 text-right tabular-nums">
                        {formatBigIntPtBr(d.consolidatedValue)}
                      </td>
                      <td className="px-2.5 py-1.5 text-right tabular-nums">
                        {formatBigIntPtBr(d.preliminaryValue)}
                      </td>
                      <td className="px-2.5 py-1.5 text-right font-semibold text-[#8A4935] tabular-nums">
                        +{formatBigIntPtBr(d.difference)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border border-[#8A4935]/40 bg-[#FBF3F2] p-3 text-xs text-[#252A2D]">
              <strong className="text-[#8A4935]">Restrição metodológica:</strong>{' '}
              {formatScientificErrorMessage(versionResult.value?.blockReason)} Além disso, mantém-se estrita separação
              entre a variação de participantes em 2021–2022 e a variação de procedimentos em 2022–2024.
            </div>
          </div>
        </div>
      </section>

      {/* Composição por nível de atenção (APS/MAC) e Modalidades na APS */}
      <section className="grid gap-6 lg:grid-cols-2 min-w-0">
        <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-4 min-w-0">
          <div className="border-b border-[#D8D0C0] pb-3">
            <h3 className="font-serif text-xl font-semibold text-[#192E40]">
              Composição por nível de atenção (2024)
            </h3>
            <p className="mt-1 text-xs text-[#52616A]">
              Reconciliação dos procedimentos da Atenção Primária (APS) e Média e Alta Complexidade (MAC), preservando
              sem correção artificial a divergência registrada no número de participantes.
            </p>
          </div>
          {careResult.value ? (
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2">
                <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-3">
                  <div className="text-[11px] text-[#52616A]">APS (2024)</div>
                  <div className="mt-1 font-semibold text-[#252A2D] tabular-nums">
                    {formatBigIntPtBr(careResult.value.apsProcedures)}
                  </div>
                  <div className="text-[11px] text-[#192E40] tabular-nums">
                    {fmtDec(careResult.value.apsSharePct)}%
                  </div>
                </div>
                <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-3">
                  <div className="text-[11px] text-[#52616A]">MAC (2024)</div>
                  <div className="mt-1 font-semibold text-[#252A2D] tabular-nums">
                    {formatBigIntPtBr(careResult.value.macProcedures)}
                  </div>
                  <div className="text-[11px] text-[#8A4935] tabular-nums">
                    {fmtDec(careResult.value.macSharePct)}%
                  </div>
                </div>
                <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-3">
                  <div className="text-[11px] text-[#52616A]">Total exato</div>
                  <div className="mt-1 font-semibold text-[#365B49] tabular-nums">
                    {formatBigIntPtBr(careResult.value.totalProcedures)}
                  </div>
                  <div className="text-[11px] text-[#365B49]">100,00%</div>
                </div>
              </div>

              <div className="border border-[#8A4935]/40 bg-[#FBF3F2] p-3.5 space-y-1.5">
                <div className="text-xs font-semibold text-[#8A4935]">
                  Divergência preservada sem ajuste artificial
                </div>
                <p className="text-[#252A2D] tabular-nums">
                  Participantes no gráfico por nível: <strong>3.983.345 (APS) + 5.053.084 (MAC) ={' '}
                  {formatBigIntPtBr(careResult.value.chartParticipantsSum)}</strong>.
                </p>
                <p className="text-[#252A2D] tabular-nums">
                  Tabela nacional consolidada: <strong>{formatBigIntPtBr(careResult.value.nationalTableParticipants)}</strong>{' '}
                  → Diferença exata:{' '}
                  <strong className="text-[#8A4935]">+{formatBigIntPtBr(careResult.value.participantsDivergence)}</strong>.
                </p>
                <p className="text-[11px] text-[#52616A]">
                  A reconstrução de bases históricas exatas a partir de percentuais arredondados permanece não
                  autorizada.
                </p>
              </div>
            </div>
          ) : null}
        </div>

        <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-4 min-w-0">
          <div className="border-b border-[#D8D0C0] pb-3">
            <h3 className="font-serif text-xl font-semibold text-[#192E40]">
              Modalidades na Atenção Primária (2024) e controle de unidades
            </h3>
            <p className="mt-1 text-xs text-[#52616A]">
              Selecione modalidades para verificar a compatibilidade das unidades: somar atendimentos individuais com
              participantes em atividades coletivas não é admissível.
            </p>
          </div>

          <div className="space-y-1.5">
            {PICS_APS_MODALITIES_2024.map((mod) => {
              const checked = selectedModalityIds.includes(mod.id);
              return (
                <label
                  key={mod.id}
                  className={`flex items-center justify-between gap-2 border px-3 py-2 text-xs cursor-pointer transition-colors ${
                    checked ? 'border-[#192E40] bg-[#F6F3EB]' : 'border-[#D8D0C0] bg-[#FFFEFA] hover:bg-[#F6F3EB]'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleModality(mod.id)}
                      className="accent-[#192E40]"
                    />
                    <span className="font-medium text-[#252A2D]">{mod.name}</span>
                    <span className="text-[11px] text-[#52616A]">
                      ({mod.unit === 'atendimentos' ? 'Atendimentos' : 'Participantes'})
                    </span>
                  </span>
                  <span className="text-right shrink-0 tabular-nums">
                    <strong className="text-[#252A2D]">{formatBigIntPtBr(mod.value2024)}</strong>{' '}
                    <span className="text-[#8A4935]">(+{mod.announcedGrowthPct}%)</span>
                  </span>
                </label>
              );
            })}
          </div>

          <div
            className={`border p-3 text-xs ${
              modalityResult.status === 'VALIDO'
                ? 'border-[#365B49]/40 bg-[#EFF5F2] text-[#365B49]'
                : 'border-[#8A4935]/50 bg-[#FBF3F2] text-[#8A4935]'
            }`}
          >
            <div className="text-xs font-semibold">
              Situação da agregação: {formatEpistemicLabel(modalityResult.status)}
            </div>
            <p className="mt-1">{formatScientificErrorMessage(modalityResult.reason)}</p>
            {modalityResult.value?.totalSelected !== null && modalityResult.value?.totalSelected !== undefined ? (
              <p className="mt-1 font-semibold tabular-nums">
                Subtotal homogêneo autorizado: {formatBigIntPtBr(modalityResult.value.totalSelected)}{' '}
                ({modalityResult.value.unitLabel})
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {/* Controle de compatibilidade conceitual e os 19 conceitos distintos */}
      <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-5 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8D0C0] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-xl font-semibold text-[#192E40]">
              Compatibilidade entre grandezas e distinção dos 19 conceitos
            </h3>
            <p className="mt-1 text-xs text-[#52616A]">
              Nenhuma razão ou soma é aceita por omissão: apenas combinações compatíveis em unidade, conceito,
              universo e versão de base são autorizadas.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 max-w-full">
            {[
              { id: 'aps_mac_over_equipes', label: 'Procedimentos APS+MAC ÷ Equipes APS' },
              { id: 'proc_over_proc', label: 'Procedimentos 2024 ÷ Procedimentos 2022' },
              { id: 'atend_plus_part', label: 'Atendimentos + Participantes' },
              { id: 'concat_versions', label: 'Concatenar 2017–2023 + 2024' },
              { id: 'null_value', label: 'Dividir por pessoas distintas (ausente)' },
            ].map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSemanticTestPreset(preset.id as typeof semanticTestPreset)}
                className={`border px-2.5 py-1 text-xs transition-colors ${
                  semanticTestPreset === preset.id
                    ? 'border-[#192E40] bg-[#192E40] text-[#FFFEFA]'
                    : 'border-[#D8D0C0] bg-[#F6F3EB] text-[#252A2D] hover:border-[#192E40]'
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
              ? 'border-[#365B49]/40 bg-[#EFF5F2] text-[#365B49]'
              : 'border-[#8A4935]/50 bg-[#FBF3F2] text-[#8A4935]'
          }`}
        >
          <div className="text-xs font-semibold">
            Avaliação de compatibilidade: {formatEpistemicLabel(semanticCheck.status)}
            {semanticCheck.ruleId ? ` (regra ${semanticCheck.ruleId})` : ' — operação não autorizada'}
          </div>
          <p className="mt-1">{formatScientificErrorMessage(semanticCheck.reason)}</p>
        </div>

        <div className="overflow-x-auto border border-[#D8D0C0]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#F6F3EB] text-[11px] font-semibold uppercase tracking-wide text-[#252A2D]">
              <tr>
                <th className="border-b border-[#D8D0C0] px-3 py-2">Conceito</th>
                <th className="border-b border-[#D8D0C0] px-3 py-2">Definição operacional</th>
                <th className="border-b border-[#D8D0C0] px-3 py-2">Disponibilidade no estudo PICS</th>
                <th className="border-b border-[#D8D0C0] px-3 py-2">Substituições não admissíveis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D0C0]">
              {visibleConcepts.map((c) => (
                <tr key={c.id} className="bg-[#FFFEFA]">
                  <td className="px-3 py-2 font-medium text-[#252A2D] whitespace-nowrap">{c.name}</td>
                  <td className="px-3 py-2 text-[#252A2D]">{c.definition}</td>
                  <td className="px-3 py-2 text-[11px] text-[#192E40]">{c.allowedProxyInCase}</td>
                  <td className="px-3 py-2 text-[#8A4935]">{c.forbiddenSubstitutions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setShowAllConcepts((v) => !v)}
            className="border border-[#D8D0C0] bg-[#F6F3EB] px-3 py-1.5 text-xs font-medium text-[#252A2D] hover:border-[#8A4935]"
          >
            {showAllConcepts
              ? 'Recolher tabela de conceitos (exibir 8)'
              : `Exibir todos os ${PICS_19_CONCEPTS_REGISTRY.length} conceitos distintos`}
          </button>
        </div>
      </section>
    </div>
  );
}
