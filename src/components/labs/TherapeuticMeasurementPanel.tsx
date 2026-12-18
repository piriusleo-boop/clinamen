import { useMemo, useState } from 'react';
import { RotateCcw, ShieldAlert } from 'lucide-react';
import {
  DEFAULT_THERAPEUTIC_DIMENSIONS_8,
  evaluateTherapeuticMeasurement,
  type TherapeuticDimensionId,
  type TherapeuticDimensionInput,
} from '../../math/therapeuticMeasurementMath';
import { MathFormula } from '../MathFormula';
import {
  formatEpistemicLabel,
  formatScientificErrorMessage,
} from '../../utils/scientificPresentation';

export function TherapeuticMeasurementPanel() {
  // ΔS = S0 - S1
  const [s0, setS0] = useState(2.8);
  const [s1, setS1] = useState(1.9);
  const [s0Scale, setS0Scale] = useState('z-MAD');
  const [s1Scale, setS1Scale] = useState('z-MAD');
  const [s0SampleRef, setS0SampleRef] = useState('Amostra sintética (N = 100)');
  const [s1SampleRef, setS1SampleRef] = useState('Amostra sintética (N = 100)');

  // ΔC = C0 - C1 (Exemplo ilustrativo: τ = 0,40 -> C0 = 24,40%, C1 = 13%)
  const [c0, setC0] = useState(0.244);
  const [c1, setC1] = useState(0.13);
  const [cComparableReference, setCComparableReference] = useState(true);
  const [cThresholdLabel, setCThresholdLabel] = useState('Limiar τ = 0,40 (exemplo sintético)');

  // T_B = 1 - |B1| / |B0|
  const [b0, setB0] = useState(0.3);
  const [b1, setB1] = useState(0.1);
  const [hasIdentifiedReference, setHasIdentifiedReference] = useState(true);
  const [biasesComparable, setBiasesComparable] = useState(true);
  const [biasEstimationBasis, setBiasEstimationBasis] = useState<
    'SIMULATION_EXPECTED_BIAS' | 'SINGLE_ESTIMATE_ERROR'
  >('SIMULATION_EXPECTED_BIAS');

  // Vetor de 8 dimensões + índice condicional Σ w_j c_j
  const [dimensions, setDimensions] = useState<TherapeuticDimensionInput[]>(() =>
    DEFAULT_THERAPEUTIC_DIMENSIONS_8.map((d) => ({ ...d }))
  );
  const [normalizationJustified, setNormalizationJustified] = useState(false);

  const result = useMemo(
    () =>
      evaluateTherapeuticMeasurement({
        s0,
        s1,
        s0Scale,
        s1Scale,
        s0SampleRef,
        s1SampleRef,
        c0,
        c1,
        cComparableReference,
        cThresholdLabel,
        b0,
        b1,
        hasIdentifiedReference,
        biasesComparable,
        biasEstimationBasis,
        dimensions,
        normalizationJustified,
      }),
    [
      s0,
      s1,
      s0Scale,
      s1Scale,
      s0SampleRef,
      s1SampleRef,
      c0,
      c1,
      cComparableReference,
      cThresholdLabel,
      b0,
      b1,
      hasIdentifiedReference,
      biasesComparable,
      biasEstimationBasis,
      dimensions,
      normalizationJustified,
    ]
  );

  const resetDefaults = () => {
    setS0(2.8);
    setS1(1.9);
    setS0Scale('z-MAD');
    setS1Scale('z-MAD');
    setS0SampleRef('Amostra sintética (N = 100)');
    setS1SampleRef('Amostra sintética (N = 100)');
    setC0(0.244);
    setC1(0.13);
    setCComparableReference(true);
    setCThresholdLabel('Limiar τ = 0,40 (exemplo sintético)');
    setB0(0.3);
    setB1(0.1);
    setHasIdentifiedReference(true);
    setBiasesComparable(true);
    setBiasEstimationBasis('SIMULATION_EXPECTED_BIAS');
    setDimensions(DEFAULT_THERAPEUTIC_DIMENSIONS_8.map((d) => ({ ...d })));
    setNormalizationJustified(false);
  };

  const updateDimensionValue = (id: TherapeuticDimensionId, raw: string) => {
    setDimensions((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        if (raw.trim() === '') {
          return { ...d, value: null, state: 'NÃO_VERIFICADO' };
        }
        const n = Number(raw);
        if (!Number.isFinite(n)) return d;
        return { ...d, value: n, state: 'CALCULADO' };
      })
    );
  };

  const updateDimensionWeight = (id: TherapeuticDimensionId, raw: string) => {
    const n = Number(raw);
    setDimensions((prev) =>
      prev.map((d) => (d.id === id ? { ...d, weight: Number.isFinite(n) ? n : 0 } : d))
    );
  };

  return (
    <div
      id="lab-e-terapeutica"
      className="mt-6 scroll-mt-24 space-y-5 border-t-2 border-[#8A4935] pt-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border border-[#D8D0C0] bg-[#FFFEFA] p-4">
        <div className="min-w-0 flex-1 space-y-1.5">
          <span className="text-xs font-semibold text-[#8A4935]">
            Mensuração da terapêutica epistemológica · Dados sintéticos para ilustração metodológica
          </span>
          <h4 className="font-serif text-xl font-semibold text-[#192E40]">
            Variação de escores (ΔS), redução da confusão (ΔC), índice candidato de viés e vetor de oito dimensões
          </h4>
          <p className="text-xs leading-relaxed text-[#252A2D]">
            As verificações impedem a comparação entre escalas ou amostras incompatíveis, a ausência de
            referência causal identificada, a divisão por denominador nulo (B₀ = 0) e a substituição de
            dimensões sem informação por zero. <strong>Nota conceitual:</strong> a terapêutica aqui
            analisada é epistemológica, não clínica; o índice de redução de viés é um indicador
            candidato ainda não validado empiricamente.
          </p>
          <div className="overflow-x-auto pt-1">
            <MathFormula
              latex={String.raw`\begin{aligned} \Delta S &= S_0 - S_1, \quad \Delta C = C_0 - C_1 \\ T_B &= 1 - \frac{|B_1|}{|B_0|}\;(B_0\neq 0), \quad I_w = \sum_{j=1}^8 w_j c_j \end{aligned}`}
              notations={[
                { symbol: 'S₀, S₁', meaning: 'pontuações de desvio antes e após o ajuste metodológico, na mesma escala' },
                { symbol: 'C₀, C₁', meaning: 'taxas de confusão classificatória antes e após o ajuste, sob a mesma referência' },
                { symbol: 'B₀, B₁', meaning: 'vieses esperados antes e após o ajuste em relação a uma referência causal identificada' },
                { symbol: 'wⱼ, cⱼ', meaning: 'peso e valor normalizado de cada uma das oito dimensões do confundimento' },
              ]}
              domainOrConditions="Exige mesma escala e amostra para ΔS, referência comparável para ΔC, referência causal identificada e B₀ ≠ 0 para T_B, e normalização justificada sem dimensões ausentes para I_w."
            />
          </div>
        </div>

        <div className="flex max-w-full flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={resetDefaults}
            className="inline-flex items-center gap-1.5 border border-[#D8D0C0] bg-[#F6F3EB] px-3 py-1.5 text-xs font-medium text-[#252A2D] hover:border-[#8A4935]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Restaurar exemplo</span>
          </button>
        </div>
      </div>

      {/* Cenários de teste das condições de validade */}
      <div className="flex flex-wrap gap-2 text-xs">
        <button
          type="button"
          onClick={resetDefaults}
          className="border border-[#D8D0C0] bg-[#FFFEFA] px-3 py-1.5 text-[#252A2D] hover:border-[#192E40]"
        >
          Exemplo de referência (C₀ = 24,40% → C₁ = 13%, B₀ = 0,30 → B₁ = 0,10)
        </button>
        <button
          type="button"
          onClick={() => {
            setHasIdentifiedReference(true);
            setBiasesComparable(true);
            setB0(0);
            setB1(0.1);
          }}
          className="border border-[#8A4935]/50 bg-[#FFFEFA] px-3 py-1.5 text-[#8A4935] hover:border-[#8A4935]"
        >
          Testar denominador nulo (B₀ = 0)
        </button>
        <button
          type="button"
          onClick={() => {
            setHasIdentifiedReference(false);
          }}
          className="border border-[#8A4935]/50 bg-[#FFFEFA] px-3 py-1.5 text-[#8A4935] hover:border-[#8A4935]"
        >
          Testar sem referência causal identificada
        </button>
        <button
          type="button"
          onClick={() => {
            setS0Scale('z-MAD');
            setS1Scale('escala-bruta-incompativel');
          }}
          className="border border-[#8A4935]/50 bg-[#FFFEFA] px-3 py-1.5 text-[#8A4935] hover:border-[#8A4935]"
        >
          Testar escalas incompatíveis (S₀ e S₁)
        </button>
        <button
          type="button"
          onClick={() => {
            setHasIdentifiedReference(true);
            setBiasesComparable(true);
            setB0(0.3);
            setB1(0.15);
            setBiasEstimationBasis('SINGLE_ESTIMATE_ERROR');
          }}
          className="border border-[#192E40]/50 bg-[#FFFEFA] px-3 py-1.5 text-[#192E40] hover:border-[#192E40]"
        >
          Testar estimativa isolada (erro distinto de viés)
        </button>
      </div>

      {/* Blocos ΔS, ΔC e T_B */}
      <div className="grid min-w-0 gap-4 lg:grid-cols-3">
        {/* Bloco 1: S0 / S1 -> ΔS */}
        <div className="min-w-0 space-y-3 border border-[#D8D0C0] bg-[#FFFEFA] p-4 text-xs">
          <h5 className="font-semibold text-[#192E40]">
            1. Comparação de pontuações (ΔS = S₀ − S₁)
          </h5>
          <div className="grid grid-cols-2 gap-2">
            <label>
              S₀ (antes)
              <input
                type="number"
                step={0.1}
                value={s0}
                onChange={(e) => setS0(Number(e.target.value))}
                className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums"
              />
            </label>
            <label>
              S₁ (após ajuste)
              <input
                type="number"
                step={0.1}
                value={s1}
                onChange={(e) => setS1(Number(e.target.value))}
                className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums"
              />
            </label>
            <label>
              Escala de S₀
              <input
                type="text"
                value={s0Scale}
                onChange={(e) => setS0Scale(e.target.value)}
                className="mt-1 w-full border border-[#D8D0C0] px-2 py-1"
              />
            </label>
            <label>
              Escala de S₁
              <input
                type="text"
                value={s1Scale}
                onChange={(e) => setS1Scale(e.target.value)}
                className="mt-1 w-full border border-[#D8D0C0] px-2 py-1"
              />
            </label>
            <label>
              Amostra de S₀
              <input
                type="text"
                value={s0SampleRef}
                onChange={(e) => setS0SampleRef(e.target.value)}
                className="mt-1 w-full border border-[#D8D0C0] px-2 py-1"
              />
            </label>
            <label>
              Amostra de S₁
              <input
                type="text"
                value={s1SampleRef}
                onChange={(e) => setS1SampleRef(e.target.value)}
                className="mt-1 w-full border border-[#D8D0C0] px-2 py-1"
              />
            </label>
          </div>

          {result.deltaSBlock.allowed && result.deltaSBlock.deltaS !== null ? (
            <div className="space-y-1.5 border-t border-[#D8D0C0] pt-2.5">
              <div className="flex justify-between font-semibold text-[#252A2D] tabular-nums">
                <span>ΔS = S₀ − S₁</span>
                <span>{result.deltaSBlock.deltaS.toFixed(4)}</span>
              </div>
              <div className="text-[11px] font-medium text-[#192E40]">
                Tendência observada: {result.deltaSBlock.trajectory}
              </div>
              <p className="text-[11px] leading-relaxed text-[#52616A]">
                {result.deltaSBlock.epistemicWarning}
              </p>
            </div>
          ) : (
            <div className="flex items-start gap-2 border border-[#913E35]/40 bg-[#FBF3F2] p-2.5 text-[11px] text-[#913E35]">
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{formatScientificErrorMessage(result.deltaSBlock.reason)}</span>
            </div>
          )}
        </div>

        {/* Bloco 2: C0 / C1 -> ΔC absoluta e relativa */}
        <div className="min-w-0 space-y-3 border border-[#D8D0C0] bg-[#FFFEFA] p-4 text-xs">
          <h5 className="font-semibold text-[#8A4935]">
            2. Erro classificatório (ΔC = C₀ − C₁)
          </h5>
          <div className="grid grid-cols-2 gap-2">
            <label>
              C₀ (proporção entre 0 e 1)
              <input
                type="number"
                step={0.001}
                min={0}
                max={1}
                value={c0}
                onChange={(e) => setC0(Number(e.target.value))}
                className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums"
              />
            </label>
            <label>
              C₁ (proporção entre 0 e 1)
              <input
                type="number"
                step={0.001}
                min={0}
                max={1}
                value={c1}
                onChange={(e) => setC1(Number(e.target.value))}
                className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums"
              />
            </label>
          </div>
          <label className="block">
            Limiar de decisão e contexto
            <input
              type="text"
              value={cThresholdLabel}
              onChange={(e) => setCThresholdLabel(e.target.value)}
              className="mt-1 w-full border border-[#D8D0C0] px-2 py-1"
            />
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-[#252A2D]">
            <input
              type="checkbox"
              checked={cComparableReference}
              onChange={(e) => setCComparableReference(e.target.checked)}
              className="h-3.5 w-3.5 accent-[#192E40]"
            />
            <span>Referência, população e limiar comparáveis</span>
          </label>

          {result.deltaCBlock.allowed && result.deltaCBlock.absoluteReductionPp !== null ? (
            <div className="space-y-1.5 border-t border-[#D8D0C0] pt-2.5 tabular-nums">
              <div className="flex justify-between font-semibold text-[#252A2D]">
                <span>Redução absoluta (ΔC)</span>
                <span>{result.deltaCBlock.absoluteReductionPp.toFixed(2)} p.p.</span>
              </div>
              <div className="flex justify-between font-semibold text-[#8A4935]">
                <span>Redução relativa (ΔC / C₀)</span>
                <span>
                  {result.deltaCBlock.relativeReductionPct !== null
                    ? `${result.deltaCBlock.relativeReductionPct.toFixed(4)}%`
                    : 'Indefinido (C₀ = 0)'}
                </span>
              </div>
              {result.deltaCBlock.relativeReductionBlockedReason ? (
                <p className="text-[11px] text-[#913E35]">
                  {formatScientificErrorMessage(result.deltaCBlock.relativeReductionBlockedReason)}
                </p>
              ) : null}
              <p className="text-[11px] leading-relaxed text-[#52616A]">
                {result.deltaCBlock.epistemicWarning}
              </p>
            </div>
          ) : (
            <div className="flex items-start gap-2 border border-[#913E35]/40 bg-[#FBF3F2] p-2.5 text-[11px] text-[#913E35]">
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{formatScientificErrorMessage(result.deltaCBlock.reason)}</span>
            </div>
          )}
        </div>

        {/* Bloco 3: B0 / B1 -> Índice candidato T_B */}
        <div className="min-w-0 space-y-3 border border-[#D8D0C0] bg-[#FFFEFA] p-4 text-xs">
          <h5 className="font-semibold text-[#252A2D]">
            3. Índice candidato de redução de viés (não validado)
          </h5>
          <div className="grid grid-cols-2 gap-2">
            <label>
              B₀ (viés inicial)
              <input
                type="number"
                step={0.05}
                value={b0}
                onChange={(e) => setB0(Number(e.target.value))}
                className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums"
              />
            </label>
            <label>
              B₁ (viés após ajuste)
              <input
                type="number"
                step={0.05}
                value={b1}
                onChange={(e) => setB1(Number(e.target.value))}
                className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums"
              />
            </label>
          </div>

          <label className="block">
            Natureza de B em relação ao parâmetro de referência
            <select
              value={biasEstimationBasis}
              onChange={(e) =>
                setBiasEstimationBasis(
                  e.target.value as 'SIMULATION_EXPECTED_BIAS' | 'SINGLE_ESTIMATE_ERROR'
                )
              }
              className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1 text-[11px]"
            >
              <option value="SIMULATION_EXPECTED_BIAS">
                Simulação: viés esperado E[θ̂] − θ*
              </option>
              <option value="SINGLE_ESTIMATE_ERROR">
                Estimativa isolada: erro θ̂ − θ* (distinto de viés estatístico)
              </option>
            </select>
          </label>

          <div className="space-y-1">
            <label className="flex cursor-pointer items-center gap-2 text-[#252A2D]">
              <input
                type="checkbox"
                checked={hasIdentifiedReference}
                onChange={(e) => setHasIdentifiedReference(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#192E40]"
              />
              <span>Referência causal identificada (θ*) disponível</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-[#252A2D]">
              <input
                type="checkbox"
                checked={biasesComparable}
                onChange={(e) => setBiasesComparable(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#192E40]"
              />
              <span>Vieses B₀ e B₁ na mesma escala e para o mesmo estimando</span>
            </label>
          </div>

          {result.biasIndexBlock.singleEstimateWarning ? (
            <div className="border border-[#80521E]/40 bg-[#FAF5EB] p-2 text-[11px] font-medium text-[#80521E]">
              {result.biasIndexBlock.singleEstimateWarning}
            </div>
          ) : null}

          {result.biasIndexBlock.allowed && result.biasIndexBlock.tB !== null ? (
            <div className="space-y-1.5 border-t border-[#D8D0C0] pt-2.5 tabular-nums">
              <div className="flex justify-between font-semibold text-[#192E40]">
                <span>T_B = 1 − |B₁| / |B₀|</span>
                <span>{result.biasIndexBlock.tB.toFixed(4)}</span>
              </div>
              <p className="text-[11px] leading-relaxed text-[#252A2D]">
                {result.biasIndexBlock.interpretation}
              </p>
              <p className="text-[11px] font-medium text-[#8A4935]">
                Situação: indicador candidato ainda não validado empiricamente.
              </p>
            </div>
          ) : (
            <div className="flex items-start gap-2 border border-[#913E35]/40 bg-[#FBF3F2] p-2.5 text-[11px] text-[#913E35]">
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{formatScientificErrorMessage(result.biasIndexBlock.reason)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Bloco 4: Vetor de 8 dimensões separadas + índice condicional */}
      <div className="space-y-3 border border-[#D8D0C0] bg-[#FFFEFA] p-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8D0C0] pb-2.5">
          <div>
            <h5 className="font-semibold text-[#252A2D]">
              4. Vetor das oito dimensões do confundimento e índice ponderado condicional
            </h5>
            <p className="mt-0.5 text-[11px] text-[#52616A]">
              Cada dimensão é apresentada separadamente com seu denominador e situação. Campos em branco
              representam informação ausente e nunca são convertidos em zero.
            </p>
          </div>
          <div className="text-[11px] tabular-nums text-[#52616A]">
            Preenchidas: {result.dimensionsBlock.verifiedCount}/8 · Ausentes:{' '}
            {result.dimensionsBlock.missingCount}/8 · Soma dos pesos:{' '}
            {Number.isFinite(result.dimensionsBlock.weightSum)
              ? result.dimensionsBlock.weightSum.toFixed(3)
              : 'Inválida'}
          </div>
        </div>

        <div className="overflow-x-auto border border-[#D8D0C0]">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs tabular-nums">
            <thead>
              <tr className="border-b border-[#D8D0C0] bg-[#E9E3D5] font-semibold text-[#52616A]">
                <th className="px-2.5 py-2">Dimensão</th>
                <th className="px-2.5 py-2">Indicador candidato</th>
                <th className="px-2.5 py-2">Valor entre 0 e 1 (vazio = ausente)</th>
                <th className="px-2.5 py-2">Peso (wⱼ)</th>
                <th className="px-2.5 py-2">Denominador e unidade</th>
                <th className="px-2.5 py-2">Situação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D0C0]">
              {result.dimensionsBlock.dimensionsPreserved.map((dim) => (
                <tr key={dim.id} className="hover:bg-[#F6F3EB]">
                  <td className="px-2.5 py-1.5 font-medium text-[#252A2D]">{dim.label}</td>
                  <td className="px-2.5 py-1.5 text-[#252A2D]">{dim.candidateIndicator}</td>
                  <td className="px-2.5 py-1.5">
                    <input
                      type="number"
                      step={0.01}
                      min={0}
                      max={1}
                      placeholder="Ausente"
                      aria-label={`Valor da dimensão ${dim.label}`}
                      value={dim.value === null ? '' : dim.value}
                      onChange={(e) => updateDimensionValue(dim.id, e.target.value)}
                      className="w-24 border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1 text-xs"
                    />
                  </td>
                  <td className="px-2.5 py-1.5">
                    <input
                      type="number"
                      step={0.025}
                      min={0}
                      max={1}
                      aria-label={`Peso da dimensão ${dim.label}`}
                      value={dim.weight}
                      onChange={(e) => updateDimensionWeight(dim.id, e.target.value)}
                      className="w-20 border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1 text-xs"
                    />
                  </td>
                  <td className="px-2.5 py-1.5 text-[11px] text-[#52616A]">
                    {dim.denominator} · {dim.unit}
                  </td>
                  <td className="px-2.5 py-1.5 text-[11px]">
                    <span
                      className={
                        dim.value === null
                          ? 'text-[#8A4935]'
                          : 'font-semibold text-[#192E40]'
                      }
                    >
                      {dim.value === null
                        ? 'Informação ausente (não equivale a zero)'
                        : formatEpistemicLabel(dim.state)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#D8D0C0] pt-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-[#252A2D]">
            <input
              type="checkbox"
              checked={normalizationJustified}
              onChange={(e) => setNormalizationJustified(e.target.checked)}
              className="h-4 w-4 accent-[#192E40]"
            />
            <span>
              Declaro normalização comparável justificada (unidades compatíveis entre 0 e 1 e verificação documental)
            </span>
          </label>

          <div className="text-xs tabular-nums">
            {result.dimensionsBlock.weightedIndexAllowed &&
            result.dimensionsBlock.weightedIndex !== null ? (
              <span className="font-semibold text-[#365B49]">
                Índice ponderado = {result.dimensionsBlock.weightedIndex.toFixed(4)} (indicador candidato)
              </span>
            ) : (
              <span className="font-semibold text-[#8A4935]">
                Índice composto não calculado — condições de agregação não atendidas
              </span>
            )}
          </div>
        </div>
        <p className="text-[11px] text-[#52616A]">
          {formatScientificErrorMessage(result.dimensionsBlock.weightedIndexReason)}
        </p>
      </div>
    </div>
  );
}
