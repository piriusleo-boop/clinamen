import { useMemo, useState } from 'react';
import {
  evaluateAttBounds,
  evaluateIcerNmb,
  evaluatePicsSeries,
  type PicsPoint,
} from '../../math/lvcretivsMath';
import {
  evaluateEValueWithMetricGuard,
  evaluateOmittedVariableBias,
  evaluatePainResidualExample,
  type EValueMetricKind,
} from '../../math/therapeuticMeasurementMath';
import {
  evaluateTruthmodeOckhamGate,
  evaluateChecklistProgress,
  type EpistemicState,
  type ClaimCategory,
  type SourceAccessLevel,
  type CorroborationRequirement,
  type CorroborationStatus,
  type FalsifierSearchStatus,
} from '../../math/causalDagAndGate';
import { LabMetaHeader, type DataProvenance } from './LabMetaHeader';
import { EpistemicMeta } from '../EpistemicMeta';
import { MathFormula } from '../MathFormula';
import {
  formatEpistemicLabel,
  formatIssueCodeLabel,
  formatScientificErrorMessage,
} from '../../utils/scientificPresentation';

// ---------------------------------------------------------------------------
// Lab (h) — Identificação parcial (ATT), sensibilidade e variável omitida
// ---------------------------------------------------------------------------

export function LabAttAndEValue() {
  const [dObs, setDObs] = useState(0.2);
  const [bMin, setBMin] = useState(-0.05);
  const [bMax, setBMax] = useState(0.3);
  const [rr, setRr] = useState(2.0);
  const [eValueMetric, setEValueMetric] = useState<EValueMetricKind>('RR');

  // Viés por variável omitida: β=2, γ=4, Cov(A,Z)=0,75, Var(A)=1 -> viés=3, β̃=5
  const [betaTrue, setBetaTrue] = useState(2);
  const [gammaZ, setGammaZ] = useState(4);
  const [covAZ, setCovAZ] = useState(0.75);
  const [varA, setVarA] = useState(1);
  const [estVar, setEstVar] = useState(0.25);

  const attCalc = useMemo(() => evaluateAttBounds(dObs, bMin, bMax), [dObs, bMin, bMax]);
  const eValCalc = useMemo(
    () => evaluateEValueWithMetricGuard(eValueMetric, rr),
    [eValueMetric, rr]
  );
  const ovbCalc = useMemo(
    () => evaluateOmittedVariableBias({ betaTrue, gammaZ, covAZ, varA, estimatorVariance: estVar }),
    [betaTrue, gammaZ, covAZ, varA, estVar]
  );

  const reset = () => {
    setDObs(0.2);
    setBMin(-0.05);
    setBMax(0.3);
    setRr(2.0);
    setEValueMetric('RR');
    setBetaTrue(2);
    setGammaZ(4);
    setCovAZ(0.75);
    setVarA(1);
    setEstVar(0.25);
  };

  return (
    <section id="lab-h" aria-label="Laboratório H: Identificação parcial, sensibilidade e viés omitido" className="scroll-mt-24">
      <LabMetaHeader
        labCode="h"
        title="Identificação parcial (ATT), análise de sensibilidade (valor-E) e viés por variável omitida"
        problemStatement="Avalia o intervalo compatível para o efeito causal sob limites de viés, a força necessária de um confundidor não observado para anular a associação e a distorção produzida por omissão de variável."
        provenance="SINTÉTICO"
        unit="Diferença de risco (ATT), razão de risco (RR) e coeficiente linear"
        assumptions="Limites requerem b_min ≤ b_max; o valor-E aplica-se somente a razão de risco (RR ≥ 1), sendo recusado para AUC, resíduo ou pontuação; o viés omitido exige Var(A) > 0."
        formulaLatex={String.raw`\text{ATT} \in [D_{\text{obs}} - b_{\max},\; D_{\text{obs}} - b_{\min}], \quad E = RR + \sqrt{RR(RR - 1)}, \quad \widetilde{\beta}=\beta+\gamma\frac{\operatorname{Cov}(A,Z)}{\operatorname{Var}(A)}`}
        notations={[
          { symbol: 'D_obs', meaning: 'diferença observada bruta entre grupo tratado e comparação' },
          { symbol: 'b_min, b_max', meaning: 'limites inferior e superior plausíveis para o viés de seleção' },
          { symbol: 'RR', meaning: 'razão de risco observada (restrita a valores iguais ou maiores que 1)' },
          { symbol: 'β, β̃', meaning: 'efeito causal verdadeiro (β) e coeficiente aparente contaminado pela omissão de Z (β̃)' },
        ]}
        substitutionText={
          attCalc.ok && eValCalc.ok && ovbCalc.ok
            ? `ATT ∈ [${attCalc.value.attLower.toFixed(2)}, ${attCalc.value.attUpper.toFixed(2)}] | Valor-E (RR = ${rr.toFixed(2)}) = ${eValCalc.value.eValue.toFixed(4)} | Viés omitido: β̃ = ${ovbCalc.value.betaApparent.toFixed(2)} (viés = ${ovbCalc.value.omittedBias.toFixed(2)})`
            : 'Condição matemática não atendida em um dos blocos abaixo'
        }
        onReset={reset}
        errorMessage={!attCalc.ok ? attCalc.reason : !eValCalc.ok ? eValCalc.reason : !ovbCalc.ok ? ovbCalc.reason : null}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-4 space-y-3 text-xs">
          <h4 className="font-semibold text-[#52616A]">
            Intervalo de identificação parcial (D_obs = ATT + B)
          </h4>
          <div className="grid grid-cols-3 gap-2">
            <label>D_obs <input type="number" step={0.05} value={dObs} onChange={(e) => setDObs(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
            <label>b_min <input type="number" step={0.05} value={bMin} onChange={(e) => setBMin(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
            <label>b_max <input type="number" step={0.05} value={bMax} onChange={(e) => setBMax(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
          </div>
          {attCalc.ok ? (
            <div className="border-t border-[#D8D0C0] pt-3 space-y-1.5">
              <div className="text-sm font-semibold text-[#252A2D] tabular-nums">
                ATT ∈ [{attCalc.value.attLower.toFixed(3)}, {attCalc.value.attUpper.toFixed(3)}]
              </div>
              <div className={`font-medium ${attCalc.value.crossesZero ? 'text-[#913E35]' : 'text-[#365B49]'}`}>
                {attCalc.value.crossesZero
                  ? 'Sinal indeterminado: o intervalo contém o zero, de modo que não é possível descartar efeito nulo ou negativo.'
                  : 'Sinal preservado dentro dos limites informados para o viés B.'}
              </div>
            </div>
          ) : null}
        </div>

        <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-4 space-y-3 text-xs">
          <h4 className="font-semibold text-[#52616A]">
            Sensibilidade a confundimento não observado (valor-E)
          </h4>
          <div className="grid grid-cols-2 gap-2">
            <label>
              Métrica informada
              <select
                value={eValueMetric}
                onChange={(e) => setEValueMetric(e.target.value as EValueMetricKind)}
                className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1"
              >
                <option value="RR">Razão de risco (RR ≥ 1)</option>
                <option value="AUC">Área sob a curva (não aplicável)</option>
                <option value="RESIDUO">Resíduo (não aplicável)</option>
                <option value="SCORE">Pontuação bruta (não aplicável)</option>
              </select>
            </label>
            <div>
              <div className="flex justify-between">
                <label htmlFor="eval-rr">Valor de RR (≥ 1)</label>
                <span className="font-semibold tabular-nums">{rr.toFixed(2)}</span>
              </div>
              <input id="eval-rr" type="range" min={1} max={5} step={0.1} value={rr} onChange={(e) => setRr(Number(e.target.value))} className="mt-2.5 w-full accent-[#192E40]" />
            </div>
          </div>
          {eValCalc.ok ? (
            <div className="border-t border-[#D8D0C0] pt-3">
              <div className="text-sm font-semibold text-[#192E40] tabular-nums">
                Valor-E = {eValCalc.value.eValue.toFixed(6)}
              </div>
              <p className="mt-1 leading-relaxed text-[#252A2D]">
                Um confundidor não observado precisaria associar-se tanto à intervenção quanto ao desfecho com razão de risco de pelo menos {eValCalc.value.eValue.toFixed(2)} para explicar integralmente a associação observada. Esse número não prova ausência de viés.
              </p>
            </div>
          ) : (
            <div className="border border-[#913E35]/40 bg-[#FBF3F2] p-2.5 text-[11px] text-[#913E35]">
              {formatScientificErrorMessage(eValCalc.reason)}
            </div>
          )}
        </div>
      </div>

      {/* Viés por variável omitida e decomposição do erro quadrático médio */}
      <div className="mt-6 border border-[#D8D0C0] bg-[#FFFEFA] p-4 space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8D0C0] pb-2">
          <h4 className="font-semibold text-[#252A2D]">
            Viés por variável omitida e erro quadrático médio (EQM = Variância + Viés²)
          </h4>
          <span className="text-[11px] text-[#52616A]">
            Exemplo sintético: β = 2, γ = 4, Cov/Var = 0,75 → viés = 3 e β̃ = 5
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-5">
          <label>β real <input type="number" step={0.5} value={betaTrue} onChange={(e) => setBetaTrue(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
          <label>γ (efeito de Z) <input type="number" step={0.5} value={gammaZ} onChange={(e) => setGammaZ(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
          <label>Cov(A, Z) <input type="number" step={0.05} value={covAZ} onChange={(e) => setCovAZ(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
          <label>Var(A) &gt; 0 <input type="number" step={0.1} value={varA} onChange={(e) => setVarA(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
          <label>Variância do estimador <input type="number" step={0.05} min={0} value={estVar} onChange={(e) => setEstVar(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
        </div>
        {ovbCalc.ok ? (
          <div className="grid gap-3 border-t border-[#D8D0C0] pt-3 sm:grid-cols-4 tabular-nums">
            <div><span className="block text-[#52616A]">Razão Cov(A,Z)/Var(A)</span><strong>{ovbCalc.value.covRatio.toFixed(4)}</strong></div>
            <div><span className="block text-[#52616A]">Viés por omissão</span><strong className="text-[#8A4935]">{ovbCalc.value.omittedBias.toFixed(4)}</strong></div>
            <div><span className="block text-[#52616A]">Coeficiente aparente (β̃)</span><strong className="text-[#192E40]">{ovbCalc.value.betaApparent.toFixed(4)}</strong></div>
            <div><span className="block text-[#52616A]">EQM = Var + Viés²</span><strong>{ovbCalc.value.mse?.toFixed(4)}</strong></div>
          </div>
        ) : null}
        <p className="text-[11px] leading-relaxed text-[#52616A]">
          Aumentar o tamanho da amostra reduz a variância do estimador, mas não elimina o viés estrutural causado pela omissão de confundidores.
        </p>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Lab (i) — Eficiência econômica: ICER e NMB sob viés causal
// ---------------------------------------------------------------------------

export function LabIcerNmb() {
  const [deltaCost, setDeltaCost] = useState(1_000_000);
  const [deltaEffectCausal, setDeltaEffectCausal] = useState(100);
  const [biasB, setBiasB] = useState(100);
  const [lambdaWtp, setLambdaWtp] = useState(15_000);
  const [costBiasBc, setCostBiasBc] = useState(0);

  const calc = useMemo(
    () =>
      evaluateIcerNmb({
        deltaCost,
        deltaEffectCausal,
        effectBias: biasB,
        costBias: costBiasBc,
        lambdaThreshold: lambdaWtp,
      }),
    [deltaCost, deltaEffectCausal, biasB, lambdaWtp, costBiasBc]
  );

  const reset = () => {
    setDeltaCost(1_000_000);
    setDeltaEffectCausal(100);
    setBiasB(100);
    setLambdaWtp(15_000);
    setCostBiasBc(0);
  };

  return (
    <section id="lab-i" aria-label="Laboratório I: Avaliação econômica sob viés causal" className="scroll-mt-24">
      <LabMetaHeader
        labCode="i"
        title="Avaliação econômica sob viés causal: razão custo-efetividade (ICER) e benefício monetário líquido (NMB)"
        problemStatement="Ilustra como um viés positivo na estimativa de efetividade distorce decisões de alocação de recursos públicos, fazendo um programa parecer duas vezes mais eficiente do que é."
        provenance="SINTÉTICO"
        unit="Reais (R$) por unidade de desfecho"
        assumptions="Custos e efeitos referem-se à mesma população e horizonte temporal; efeito incremental nulo torna a razão custo-efetividade indefinida."
        formulaLatex={String.raw`\text{ICER}_{\text{causal}} = \frac{\Delta C}{\Delta E_{\text{causal}}}, \qquad \text{ICER}_{\text{obs}} = \frac{\Delta C + B_c}{\Delta E_{\text{causal}} + B}, \qquad \text{Distorção}_{\text{NMB}} = \lambda B - B_c`}
        notations={[
          { symbol: 'ΔC', meaning: 'custo incremental real da intervenção (em reais)' },
          { symbol: 'ΔE_causal', meaning: 'efetividade causal real alcançada pela intervenção' },
          { symbol: 'B, B_c', meaning: 'viés na estimativa do efeito (B) e viés na estimativa do custo (B_c)' },
          { symbol: 'λ', meaning: 'limiar de disposição a pagar por unidade adicional de desfecho' },
        ]}
        substitutionText={
          calc.ok
            ? `ICER causal = ${calc.value.icerCausal !== null ? `R$ ${calc.value.icerCausal.toLocaleString('pt-BR')}` : 'Indefinido'} vs. ICER aparente = ${calc.value.icerObs !== null ? `R$ ${calc.value.icerObs.toLocaleString('pt-BR')}` : 'Indefinido'} | Distorção no NMB = R$ ${calc.value.nmbDistortion.toLocaleString('pt-BR')}`
            : 'Efeito incremental nulo impede o cálculo da razão custo-efetividade'
        }
        onReset={reset}
        errorMessage={!calc.ok ? calc.reason : null}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" onClick={reset} className="border border-[#D8D0C0] bg-[#FFFEFA] px-3 py-1.5 text-xs hover:border-[#8A4935]">
          Exemplo ilustrativo (R$ 10 mil real vs. R$ 5 mil aparente)
        </button>
        <button
          type="button"
          onClick={() => {
            setDeltaEffectCausal(0);
            setBiasB(100);
          }}
          className="border border-[#D8D0C0] bg-[#FFFEFA] px-3 py-1.5 text-xs text-[#8A4935] hover:border-[#8A4935]"
        >
          Simular efeito real nulo (denominador zero)
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="grid grid-cols-2 gap-3 border border-[#D8D0C0] bg-[#FFFEFA] p-4 text-xs">
          <label>Custo incremental ΔC (R$) <input type="number" step={50000} value={deltaCost} onChange={(e) => setDeltaCost(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
          <label>Efeito causal real ΔE <input type="number" step={10} value={deltaEffectCausal} onChange={(e) => setDeltaEffectCausal(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
          <label>Viés no efeito (B) <input type="number" step={10} value={biasB} onChange={(e) => setBiasB(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
          <label>Limiar λ (R$/unidade) <input type="number" step={1000} min={0} value={lambdaWtp} onChange={(e) => setLambdaWtp(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
          <label className="col-span-2">Viés de custo B_c (R$) <input type="number" step={10000} value={costBiasBc} onChange={(e) => setCostBiasBc(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
        </div>

        <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-4">
          {calc.ok ? (
            <table className="w-full border-collapse text-left text-xs tabular-nums">
              <caption className="border-b border-[#D8D0C0] pb-2 text-left font-semibold text-[#252A2D]">
                Comparação entre avaliação causal real e estimativa contaminada por viés
              </caption>
              <tbody className="divide-y divide-[#D8D0C0]">
                <tr>
                  <td className="py-1.5">ICER causal real (ΔC / ΔE_causal)</td>
                  <td className="py-1.5 text-right font-semibold text-[#192E40]">
                    {calc.value.icerCausal !== null
                      ? `R$ ${calc.value.icerCausal.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}`
                      : 'Indefinido'}
                  </td>
                </tr>
                <tr>
                  <td className="py-1.5">ICER observado aparente</td>
                  <td className="py-1.5 text-right font-semibold text-[#8A4935]">
                    {calc.value.icerObs !== null
                      ? `R$ ${calc.value.icerObs.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}`
                      : 'Indefinido'}
                  </td>
                </tr>
                <tr>
                  <td className="py-1.5">Benefício monetário líquido causal (NMB)</td>
                  <td className="py-1.5 text-right">
                    R$ {calc.value.nmbCausal.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}
                  </td>
                </tr>
                <tr>
                  <td className="py-1.5">Benefício monetário líquido aparente</td>
                  <td className="py-1.5 text-right">
                    R$ {calc.value.nmbObs.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}
                  </td>
                </tr>
                <tr className="bg-[#F6F3EB] font-semibold">
                  <td className="py-2 text-[#913E35]">Distorção monetária introduzida pelo viés</td>
                  <td className="py-2 text-right text-[#913E35]">
                    R$ {calc.value.nmbDistortion.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}
                  </td>
                </tr>
              </tbody>
            </table>
          ) : null}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Lab (j) — Série documental PICS (2022–2024) e crescimento percentual (§11)
// ---------------------------------------------------------------------------

const DEFAULT_PICS: PicsPoint[] = [
  { year: 2022, procedures: 4_203_243 },
  { year: 2023, procedures: 5_795_791 },
  { year: 2024, procedures: 7_156_703 },
];

export function LabPicsSeries() {
  const [rows, setRows] = useState<PicsPoint[]>(DEFAULT_PICS);
  const [provenance, setProvenance] = useState<DataProvenance>('DOCUMENTAL');

  // Exemplo clínico hipotético de dor
  const [painBefore, setPainBefore] = useState(8);
  const [painAfter, setPainAfter] = useState(3);
  const [expectedDrop, setExpectedDrop] = useState(2);

  const seriesCalc = useMemo(() => evaluatePicsSeries(rows), [rows]);

  const updateRowProcedures = (index: number, raw: string) => {
    const num = Number(raw);
    if (!Number.isFinite(num)) return;
    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, procedures: num } : r)));
    setProvenance('INSERIDO');
  };

  const reset = () => {
    setRows(DEFAULT_PICS);
    setProvenance('DOCUMENTAL');
    setPainBefore(8);
    setPainAfter(3);
    setExpectedDrop(2);
  };

  const rawImprovement = painBefore - painAfter;
  const residualPain = rawImprovement - expectedDrop;
  const maxProc = Math.max(1, ...rows.map((r) => r.procedures));

  const firstPt = rows[0];
  const lastPt = rows[rows.length - 1];

  return (
    <section id="lab-j" aria-label="Laboratório J: Série documental PICS e crescimento percentual" className="scroll-mt-24">
      <LabMetaHeader
        labCode="j"
        title="Série documental das PICS (2022–2024), crescimento percentual e hipótese clínica residual"
        problemStatement="Calcula a variação absoluta e o crescimento percentual de procedimentos registrados nas Práticas Integrativas e Complementares em Saúde, destacando o que os dados permitem e o que não permitem concluir."
        provenance={provenance}
        unit="Procedimentos registrados por ano (não equivale a número de usuários únicos)"
        assumptions="Totais transcritos das fontes documentais do estudo sem revalidação primária na base oficial do SUS; requer valor inicial não nulo (Vᵢ ≠ 0)."
        formulaLatex={String.raw`g = \frac{V_f - V_i}{V_i} \times 100, \qquad V_i \neq 0`}
        notations={[
          { symbol: 'Vᵢ', meaning: 'valor inicial observado no período de referência (em 2022: 4.203.243 procedimentos)' },
          { symbol: 'V_f', meaning: 'valor final observado no período analisado (em 2024: 7.156.703 procedimentos)' },
          { symbol: 'g', meaning: 'crescimento percentual acumulado entre o período inicial e o final' },
        ]}
        substitutionText={
          seriesCalc.ok
            ? `(${lastPt.procedures.toLocaleString('pt-BR')} − ${firstPt.procedures.toLocaleString('pt-BR')}) / ${firstPt.procedures.toLocaleString('pt-BR')} × 100 = +${seriesCalc.value.cumulativeGrowthPct.toFixed(2)}% (exato: ${seriesCalc.value.cumulativeGrowthPct.toFixed(6)}%)`
            : 'Série inválida ou valor inicial nulo — cálculo não realizado'
        }
        onReset={reset}
        errorMessage={!seriesCalc.ok ? seriesCalc.reason : null}
        limits="O crescimento no volume anual de procedimentos registrados não identifica quantos usuários únicos foram atendidos, não mede efetividade clínica e não autoriza inferência causal sobre impacto em saúde."
      />

      {/* Demonstração passo a passo do crescimento percentual (§11) */}
      <div className="mb-6 border border-[#D8D0C0] bg-[#FFFEFA] p-4">
        <h4 className="font-serif text-lg font-semibold text-[#192E40]">
          Desenvolvimento passo a passo do crescimento percentual (2022–2024)
        </h4>
        <MathFormula
          latex={String.raw`\begin{aligned} V_f - V_i &= 7.156.703 - 4.203.243 = 2.953.460\;\text{procedimentos} \\ g &= \frac{2.953.460}{4.203.243} \times 100 \approx 70{,}2662\% \approx 70{,}27\% \end{aligned}`}
          explanation="A diferença absoluta entre 2024 e 2022 corresponde a 2.953.460 procedimentos adicionais. Dividindo esse acréscimo pelo total registrado em 2022 e multiplicando por 100, obtém-se crescimento acumulado de aproximadamente 70,27%."
          interpretation="Esse indicador descreve exclusivamente a expansão dos registros anuais de procedimentos. Ele é compatível tanto com ampliação da oferta quanto com mudanças nos critérios de registro administrativo, e não comprova benefício clínico."
        />
      </div>

      <div className="grid min-w-0 gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 lg:col-span-7">
          {seriesCalc.ok ? (
            <div className="overflow-x-auto border border-[#D8D0C0] bg-[#FFFEFA] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-semibold text-[#252A2D]">
                  Evolução anual de procedimentos registrados ({seriesCalc.value.points[0].year}–{seriesCalc.value.points[seriesCalc.value.points.length - 1].year})
                </h4>
                <span className="text-xs font-semibold text-[#192E40] tabular-nums">
                  Crescimento acumulado: +{seriesCalc.value.cumulativeGrowthPct.toFixed(2)}%
                </span>
              </div>

              <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-[10px]">
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#52616A]">
                  <span className="font-semibold text-[#192E40]">Procedimentos anuais registrados nas PICS</span>
                  <span>Unidade: número de procedimentos · Origem: {provenance === 'DOCUMENTAL' ? 'série documental' : 'valores editados nesta sessão'}</span>
                </div>
                <svg
                  viewBox="0 0 460 175"
                  role="img"
                  aria-label="Gráfico de barras da série anual de procedimentos registrados nas PICS"
                  className="h-auto w-full"
                >
                  {[0.5, 1].map((frac) => (
                    <line
                      key={frac}
                      x1="40"
                      y1={136 - frac * 100}
                      x2="440"
                      y2={136 - frac * 100}
                      stroke="#D8D0C0"
                      strokeWidth="0.75"
                    />
                  ))}
                  <line x1="40" y1="20" x2="40" y2="136" stroke="#252A2D" strokeWidth="1" />
                  <line x1="40" y1="136" x2="440" y2="136" stroke="#252A2D" strokeWidth="1" />
                  {seriesCalc.value.points.map((r, i) => {
                    const barW = Math.min(80, 260 / seriesCalc.value.points.length);
                    const step = 360 / seriesCalc.value.points.length;
                    const x = 68 + i * step;
                    const h = (r.procedures / maxProc) * 100;
                    const y = 136 - h;
                    return (
                      <g key={r.year}>
                        <rect x={x} y={y} width={barW} height={h} fill={provenance === 'DOCUMENTAL' ? '#192E40' : '#8A4935'} />
                        <text x={x + barW / 2} y={y - 6} textAnchor="middle" className="text-[10px] font-medium tabular-nums" fill="#192E40">
                          {r.procedures.toLocaleString('pt-BR')}
                        </text>
                        <text x={x + barW / 2} y="152" textAnchor="middle" className="text-[11px] font-medium" fill="#252A2D">
                          {r.year}
                        </text>
                      </g>
                    );
                  })}
                  <text x="240" y="170" textAnchor="middle" className="text-[10px]" fill="#52616A">
                    Ano de referência
                  </text>
                </svg>
              </div>

              <table className="mt-3 w-full border-collapse text-right text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-[#D8D0C0] bg-[#E9E3D5] font-semibold text-[#52616A]">
                    <th className="px-2.5 py-1.5 text-left">Ano</th>
                    <th className="px-2.5 py-1.5">Procedimentos (editável)</th>
                    <th className="px-2.5 py-1.5">Diferença absoluta</th>
                    <th className="px-2.5 py-1.5">Variação relativa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8D0C0]">
                  {seriesCalc.value.points.map((r, i) => {
                    const step = i > 0 ? seriesCalc.value.stepChangesPct[i - 1] : null;
                    const absDiff = i > 0 ? r.procedures - seriesCalc.value.points[i - 1].procedures : null;
                    return (
                      <tr key={r.year}>
                        <td className="px-2.5 py-1.5 text-left font-medium">{r.year}</td>
                        <td className="px-2.5 py-1.5">
                          <input
                            type="number"
                            min={0}
                            step={10000}
                            aria-label={`Procedimentos em ${r.year}`}
                            value={r.procedures}
                            onChange={(e) => updateRowProcedures(i, e.target.value)}
                            className="w-32 border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-0.5 text-right tabular-nums"
                          />
                        </td>
                        <td className="px-2.5 py-1.5">
                          {absDiff !== null ? `${absDiff >= 0 ? '+' : ''}${absDiff.toLocaleString('pt-BR')}` : '—'}
                        </td>
                        <td className="px-2.5 py-1.5">
                          {step ? `${step.growthPct >= 0 ? '+' : ''}${step.growthPct.toFixed(2)}%` : '—'}
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="bg-[#F6F3EB] font-semibold">
                    <td className="px-2.5 py-1.5 text-left">
                      Acumulado ({seriesCalc.value.points[0].year}–{seriesCalc.value.points[seriesCalc.value.points.length - 1].year})
                    </td>
                    <td className="px-2.5 py-1.5">—</td>
                    <td className="px-2.5 py-1.5 text-[#192E40]">
                      {seriesCalc.value.absoluteChange >= 0 ? '+' : ''}{seriesCalc.value.absoluteChange.toLocaleString('pt-BR')}
                    </td>
                    <td className="px-2.5 py-1.5 text-[#8A4935]">
                      {seriesCalc.value.cumulativeGrowthPct >= 0 ? '+' : ''}{seriesCalc.value.cumulativeGrowthPct.toFixed(2)}%
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          ) : null}
        </div>

        <div className="min-w-0 space-y-4 lg:col-span-5">
          <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-4 space-y-3 text-xs">
            <h4 className="font-semibold text-[#8A4935]">
              Exemplo clínico hipotético de dor (8 → 3)
            </h4>
            <p className="leading-relaxed text-[#252A2D]">
              Demonstra que uma melhora observada em um indivíduo isolado após uma prática integrativa continua compatível com múltiplas explicações alternativas.
            </p>
            <div className="grid grid-cols-3 gap-2">
              <label>Dor inicial <input type="number" min={0} max={10} value={painBefore} onChange={(e) => setPainBefore(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
              <label>Dor final <input type="number" min={0} max={10} value={painAfter} onChange={(e) => setPainAfter(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
              <label>Queda esperada <input type="number" min={0} max={10} value={expectedDrop} onChange={(e) => setExpectedDrop(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
            </div>
            {(() => {
              const painRes = evaluatePainResidualExample(painBefore, painAfter, expectedDrop);
              if (!painRes.ok) {
                return <p className="text-[#913E35]">{formatScientificErrorMessage(painRes.reason)}</p>;
              }
              return (
                <div className="border-t border-[#D8D0C0] pt-3 space-y-1 tabular-nums">
                  <div>Melhora bruta (D₀ − D₁): <strong>{painRes.value.observedImprovement} pontos</strong></div>
                  <div className="font-semibold text-[#8A4935]">
                    Resíduo na escala de melhora: {painRes.value.residualImprovementScale >= 0 ? '+' : ''}{painRes.value.residualImprovementScale} pontos
                  </div>
                  <div className="text-[#52616A]">
                    Resíduo na escala de dor final (dor esperada = {painRes.value.expectedFinalPain}): {painRes.value.residualFinalPainScale >= 0 ? '+' : ''}{painRes.value.residualFinalPainScale} pontos
                  </div>
                </div>
              );
            })()}
            <p className="leading-relaxed text-[#52616A]">
              Hipóteses concorrentes (Livro VI de Lucrécio): regressão à média, curso natural da dor, cointervenções, expectativa, seleção, erro de mensuração e efeito real. Sem desenho identificador, o caso isolado não atribui causalidade.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Lab (k) — Verificação de condições necessárias e parcimônia condicional
// ---------------------------------------------------------------------------

const PROTOCOL_12_STEPS = [
  '1. Definir objeto, população, período, intervenção, comparador e grandeza causal',
  '2. Reconstruir a teoria da mudança e explicitar hipóteses alternativas',
  '3. Verificar origem documental, unidades de medida, denominadores e mediação do registro',
  '4. Construir o diagrama causal justificando a ordem temporal pré e pós-tratamento',
  '5. Distinguir confundidores (Z), mediadores (M), colisores (K) e seleção amostral',
  '6. Escolher desenho identificador válido e examinar seus pressupostos',
  '7. Estimar contrastes brutos e ajustados, mantendo ambos visíveis para comparação',
  '8. Verificar suporte comum (positividade), equilíbrio entre grupos, perdas e controles negativos',
  '9. Avaliar sensibilidade a confundidores não observados (limites parciais e valor-E)',
  '10. Propagar a incerteza para a avaliação econômica (custo-efetividade e benefício líquido)',
  '11. Buscar refutação ativa e aplicar parcimônia condicional somente após suficiência explicativa',
  '12. Declarar evidências, limitações e submeter conclusões consequenciais à revisão humana',
];

export function LabChecklistAndGate() {
  const [checkedSteps, setCheckedSteps] = useState<boolean[]>(() =>
    PROTOCOL_12_STEPS.map((_, idx) => idx < 4)
  );

  const [claimCategory, setClaimCategory] = useState<ClaimCategory>('EMPÍRICO');
  const [statement, setStatement] = useState(
    'O programa reduziu internações hospitalares em 25% devido exclusivamente à intervenção.'
  );
  const [referent, setReferent] = useState('Taxa anual de internações hospitalares no município piloto');
  const [scope, setScope] = useState('Período 2022–2024; avaliação observacional sem sorteio');
  const [requestedTargetState, setRequestedTargetState] = useState<EpistemicState>('OBSERVADO');
  const [sourceAccessLevel, setSourceAccessLevel] = useState<SourceAccessLevel>('NÃO_ACESSADA');
  const [accessAttempted, setAccessAttempted] = useState(false);
  const [accessFailureReason, setAccessFailureReason] = useState('');
  const [sourceId, setSourceId] = useState('Relatório Municipal de Saúde (2024)');
  const [sourceVersion, setSourceVersion] = useState('Versão preliminar');
  const [excerpt, setExcerpt] = useState('Tabela 3 registra queda bruta de 25% nas internações após 2022.');
  const [locator, setLocator] = useState('Relatório municipal, p. 14, Tabela 3');
  const [entailmentVerified, setEntailmentVerified] = useState(false);
  const [corroborationRequirement, setCorroborationRequirement] = useState<CorroborationRequirement>(
    'MÚLTIPLAS_FONTES_INDEPENDENTES'
  );
  const [corroborationStatus, setCorroborationStatus] = useState<CorroborationStatus>('FONTE_ÚNICA');
  const [hasUnresolvedConflict, setHasUnresolvedConflict] = useState(false);
  const [upstreamBlocked, setUpstreamBlocked] = useState(false);

  const [falsifier, setFalsifier] = useState('');
  const [falsifierSearchStatus, setFalsifierSearchStatus] = useState<FalsifierSearchStatus>('NÃO_EXECUTADA');
  const [formalProofOrDerivation, setFormalProofOrDerivation] = useState('');
  const [philologicalWitness, setPhilologicalWitness] = useState('');
  const [normativeCriterion, setNormativeCriterion] = useState('');
  const [altHyp, setAltHyp] = useState('Mudança no critério de internação, confundimento basal ou regressão à média.');

  // Parcimônia condicional comparativa
  const [hasSimplerCandidate, setHasSimplerCandidate] = useState(true);
  const [sameScopeAndTarget, setSameScopeAndTarget] = useState(true);
  const [simplerAdequacy, setSimplerAdequacy] = useState(true);
  const [simplerPerfEq, setSimplerPerfEq] = useState(true);
  const [assumptionsRemoved, setAssumptionsRemoved] = useState('Remove hipótese de mecanismo causal único não testado');
  const [relevantLosses, setRelevantLosses] = useState('');
  const [consequentialDecision, setConsequentialDecision] = useState(true);

  const checklistEval = useMemo(() => evaluateChecklistProgress(checkedSteps), [checkedSteps]);
  const gateVerdict = useMemo(
    () =>
      evaluateTruthmodeOckhamGate({
        claimId: 'SIM-01',
        claimCategory,
        statement,
        referent,
        scope,
        requestedTargetState,
        sourceAccessLevel,
        accessAttempted,
        accessFailureReason,
        sourceId,
        sourceVersion,
        excerpt,
        locator,
        entailmentVerified,
        corroborationRequirement,
        corroborationStatus,
        hasUnresolvedConflict,
        assumptions: ['Ausência de confundimento residual', 'Consistência de registro hospitalar'],
        dependencies: upstreamBlocked ? [{ claimId: 'C-UPSTREAM', status: 'BLOQUEADA' }] : [],
        falsifier,
        falsifierSearchStatus,
        formalProofOrDerivation,
        philologicalWitness,
        normativeCriterion,
        alternativeHypothesis: altHyp,
        razorComparison: {
          hasSimplerCandidate,
          sameScopeAndTarget,
          simplerExplanatoryAdequacy: simplerAdequacy,
          simplerPerformanceEquivalentOrBetter: simplerPerfEq,
          assumptionsRemoved,
          relevantLosses,
        },
        consequentialDecision,
      }),
    [
      claimCategory,
      statement,
      referent,
      scope,
      requestedTargetState,
      sourceAccessLevel,
      accessAttempted,
      accessFailureReason,
      sourceId,
      sourceVersion,
      excerpt,
      locator,
      entailmentVerified,
      corroborationRequirement,
      corroborationStatus,
      hasUnresolvedConflict,
      upstreamBlocked,
      falsifier,
      falsifierSearchStatus,
      formalProofOrDerivation,
      philologicalWitness,
      normativeCriterion,
      altHyp,
      hasSimplerCandidate,
      sameScopeAndTarget,
      simplerAdequacy,
      simplerPerfEq,
      assumptionsRemoved,
      relevantLosses,
      consequentialDecision,
    ]
  );

  const loadPreset = (mode: 'empirico_bloqueado' | 'matematico_valido' | 'consequencial_humano') => {
    if (mode === 'empirico_bloqueado') {
      setClaimCategory('EMPÍRICO');
      setStatement('O programa reduziu internações hospitalares em 25% devido exclusivamente à intervenção.');
      setReferent('Taxa anual de internações hospitalares no município piloto');
      setScope('Período 2022–2024; avaliação observacional sem sorteio');
      setRequestedTargetState('OBSERVADO');
      setSourceAccessLevel('NÃO_ACESSADA');
      setAccessAttempted(false);
      setAccessFailureReason('');
      setSourceId('Relatório Municipal de Saúde (2024)');
      setSourceVersion('Versão preliminar');
      setExcerpt('Tabela 3 registra queda bruta de 25% nas internações após 2022.');
      setLocator('Relatório municipal, p. 14, Tabela 3');
      setEntailmentVerified(false);
      setCorroborationRequirement('MÚLTIPLAS_FONTES_INDEPENDENTES');
      setCorroborationStatus('FONTE_ÚNICA');
      setHasUnresolvedConflict(false);
      setUpstreamBlocked(false);
      setFalsifier('');
      setFalsifierSearchStatus('NÃO_EXECUTADA');
      setFormalProofOrDerivation('');
      setPhilologicalWitness('');
      setNormativeCriterion('');
      setAltHyp('Mudança no critério de internação, confundimento basal ou regressão à média.');
      setHasSimplerCandidate(true);
      setSameScopeAndTarget(true);
      setSimplerAdequacy(true);
      setSimplerPerfEq(true);
      setAssumptionsRemoved('Remove hipótese de mecanismo causal único não testado');
      setRelevantLosses('');
      setConsequentialDecision(true);
      return;
    }
    if (mode === 'matematico_valido') {
      setClaimCategory('MATEMÁTICO');
      setStatement('No canal discreto da torre (p = 0,5; P(ver R | real Q) = 0,8; P(ver R | real R) = 1), a informação mútua é I(X; Y) ≈ 0,108032 bit.');
      setReferent('Informação mútua I(X; Y) no modelo binário do canal da torre');
      setScope('Identidade matemática exata sob parâmetros sintéticos declarados');
      setRequestedTargetState('CALCULADO');
      setSourceAccessLevel('ABERTA_INTEGRAL');
      setAccessAttempted(true);
      setAccessFailureReason('');
      setSourceId('Formalização matemática do canal de informação');
      setSourceVersion('Demonstração analítica verificada');
      setExcerpt('I(X; Y) = H(X) − H(X | Y) = 1 − 0,9 · h₂(4/9) ≈ 0,108032 bit.');
      setLocator('Seção de formalização matemática e estatística — Informação e mensuração');
      setEntailmentVerified(true);
      setCorroborationRequirement('FONTE_ÚNICA_LIMITADA');
      setCorroborationStatus('FONTE_ÚNICA');
      setHasUnresolvedConflict(false);
      setUpstreamBlocked(false);
      setFalsifier('');
      setFalsifierSearchStatus('NÃO_EXECUTADA');
      setFormalProofOrDerivation('Derivação analítica exata a partir da definição de entropia de Shannon na base 2.');
      setPhilologicalWitness('');
      setNormativeCriterion('');
      setAltHyp('Não aplicável a identidade algébrica demonstrada.');
      setHasSimplerCandidate(false);
      setSameScopeAndTarget(false);
      setSimplerAdequacy(false);
      setSimplerPerfEq(false);
      setAssumptionsRemoved('');
      setRelevantLosses('');
      setConsequentialDecision(false);
      return;
    }
    setClaimCategory('EMPÍRICO');
    setStatement('A série documental das PICS (2022–2024) cresceu 70,27% em procedimentos registrados, sem identificar eficácia clínica causal.');
    setReferent('Contagem anual agregada de procedimentos registrados nas PICS');
    setScope('Série documental 2022–2024; uso em análise orçamentária pública');
    setRequestedTargetState('OBSERVADO');
    setSourceAccessLevel('ABERTA_SUFICIENTE');
    setAccessAttempted(true);
    setAccessFailureReason('');
    setSourceId('Documentação da série das PICS (2022–2024)');
    setSourceVersion('Transcrição conferida no estudo');
    setExcerpt('4.203.243 (2022) → 5.795.791 (2023) → 7.156.703 (2024).');
    setLocator('Estudo de caso das PICS — Caracterização dos dados');
    setEntailmentVerified(true);
    setCorroborationRequirement('FONTE_ÚNICA_LIMITADA');
    setCorroborationStatus('FONTE_ÚNICA');
    setHasUnresolvedConflict(false);
    setUpstreamBlocked(false);
    setFalsifier('Contagem primária divergente na base oficial do SUS para o período 2022–2024.');
    setFalsifierSearchStatus('EXECUTADA_SEM_REFUTAÇÃO');
    setFormalProofOrDerivation('');
    setPhilologicalWitness('');
    setNormativeCriterion('');
    setAltHyp('Expansão de codificação administrativa ou registro retroativo.');
    setHasSimplerCandidate(true);
    setSameScopeAndTarget(true);
    setSimplerAdequacy(false);
    setSimplerPerfEq(false);
    setAssumptionsRemoved('Omitir a ausência de grupo contrafactual');
    setRelevantLosses('Omitir a ausência de contrafactual induziria conclusão causal indevida na alocação orçamentária.');
    setConsequentialDecision(true);
  };

  const reset = () => {
    setCheckedSteps(PROTOCOL_12_STEPS.map((_, idx) => idx < 4));
    loadPreset('empirico_bloqueado');
  };

  return (
    <section id="lab-k" aria-label="Laboratório K: Verificação de condições e parcimônia condicional" className="scroll-mt-24">
      <LabMetaHeader
        labCode="k"
        title="Lista de verificação metodológica (12 passos) e condições necessárias para concluir"
        problemStatement="Distingue o simples preenchimento de uma lista de conferência da efetiva validação científica, avaliando origem documental, falseabilidade, parcimônia condicional e necessidade de revisão humana."
        provenance="SINTÉTICO"
        unit="Situação epistêmica derivada das evidências informadas"
        assumptions="Uma conclusão não é aceita sem evidências suficientes; decisões públicas consequenciais exigem revisão humana obrigatória."
        formulaLatex={String.raw`G = \prod_{r \in \mathcal{R}(\text{categoria})} p_r, \qquad \text{decisão consequencial} \implies \text{revisão humana indispensável}`}
        notations={[
          { symbol: 'G', meaning: 'indicador composto das condições necessárias (igual a 1 apenas quando todos os critérios obrigatórios são atendidos)' },
          { symbol: 'p_r', meaning: 'cumprimento (1) ou descumprimento (0) de cada requisito aplicável à categoria da proposição' },
        ]}
        substitutionText={`Passos marcados: ${checklistEval.completedCount}/${checklistEval.totalCount} | Condições para concluir: ${gateVerdict.releaseAllowed ? 'Autorização condicional' : 'Não autorizada sem evidências suficientes'} (${formatEpistemicLabel(gateVerdict.effectiveState)})`}
        onReset={reset}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => loadPreset('empirico_bloqueado')}
          className="border border-[#D8D0C0] bg-[#FFFEFA] px-3 py-1.5 text-xs text-[#252A2D] hover:border-[#8A4935]"
        >
          Exemplo 1: Proposição empírica sem fonte consultada nem critério de refutação
        </button>
        <button
          type="button"
          onClick={() => loadPreset('matematico_valido')}
          className="border border-[#D8D0C0] bg-[#FFFEFA] px-3 py-1.5 text-xs text-[#252A2D] hover:border-[#365B49]"
        >
          Exemplo 2: Identidade matemática com demonstração formal
        </button>
        <button
          type="button"
          onClick={() => loadPreset('consequencial_humano')}
          className="border border-[#D8D0C0] bg-[#FFFEFA] px-3 py-1.5 text-xs text-[#252A2D] hover:border-[#192E40]"
        >
          Exemplo 3: Decisão pública consequencial (exige revisão humana)
        </button>
      </div>

      <div className="grid min-w-0 gap-6 lg:grid-cols-12">
        <div className="min-w-0 border border-[#D8D0C0] bg-[#FFFEFA] p-4 lg:col-span-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#D8D0C0] pb-2">
            <h4 className="text-xs font-semibold text-[#252A2D]">
              Roteiro avaliativo em 12 passos
            </h4>
            <span className="text-xs font-semibold text-[#8A4935] tabular-nums">
              {checklistEval.completedCount}/12 passos marcados
            </span>
          </div>
          <p className="mb-2.5 text-[11px] leading-relaxed text-[#52616A]">
            {checklistEval.statusLabel}
          </p>
          <ul className="space-y-1.5 text-xs">
            {PROTOCOL_12_STEPS.map((label, idx) => (
              <li key={idx}>
                <label className="flex cursor-pointer items-start gap-2 px-1.5 py-1 hover:bg-[#F6F3EB]">
                  <input
                    type="checkbox"
                    checked={checkedSteps[idx]}
                    onChange={(e) => {
                      const next = [...checkedSteps];
                      next[idx] = e.target.checked;
                      setCheckedSteps(next);
                    }}
                    className="mt-0.5 h-3.5 w-3.5 accent-[#192E40]"
                  />
                  <span className={checkedSteps[idx] ? 'text-[#252A2D]' : 'text-[#52616A]'}>{label}</span>
                </label>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex gap-2 border-t border-[#D8D0C0] pt-3">
            <button type="button" onClick={() => setCheckedSteps(PROTOCOL_12_STEPS.map(() => true))} className="border border-[#D8D0C0] px-2.5 py-1 text-[11px] font-medium hover:border-[#192E40]">
              Marcar todos os passos
            </button>
            <button type="button" onClick={() => setCheckedSteps(PROTOCOL_12_STEPS.map(() => false))} className="border border-[#D8D0C0] px-2.5 py-1 text-[11px] font-medium hover:border-[#8A4935]">
              Desmarcar todos
            </button>
          </div>
        </div>

        <div className="min-w-0 border border-[#D8D0C0] bg-[#FFFEFA] p-4 space-y-3 text-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8D0C0] pb-2">
            <h4 className="font-semibold text-[#252A2D]">
              Avaliação estruturada de proposição e parcimônia condicional
            </h4>
            <EpistemicMeta
              state={gateVerdict.effectiveState}
              extra={formatEpistemicLabel(gateVerdict.operationalStatus)}
            />
          </div>

          <div className="grid gap-2.5 sm:grid-cols-3">
            <label className="block font-medium text-[#252A2D]">
              Natureza da proposição
              <select
                value={claimCategory}
                onChange={(e) => setClaimCategory(e.target.value as ClaimCategory)}
                className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1"
              >
                <option value="EMPÍRICO">Empírica</option>
                <option value="MATEMÁTICO">Matemática</option>
                <option value="HISTÓRICO">Histórica ou filológica</option>
                <option value="NORMATIVO">Normativa</option>
              </select>
            </label>

            <label className="block font-medium text-[#252A2D]">
              Consulta à fonte
              <select
                value={sourceAccessLevel}
                onChange={(e) => setSourceAccessLevel(e.target.value as SourceAccessLevel)}
                className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1"
              >
                <option value="NÃO_ACESSADA">Fonte não consultada</option>
                <option value="LOCALIZADA">Fonte localizada (não lida)</option>
                <option value="ABERTA_PARCIAL">Fonte consultada parcialmente</option>
                <option value="ABERTA_SUFICIENTE">Fonte consultada de modo suficiente</option>
                <option value="ABERTA_INTEGRAL">Fonte consultada integralmente</option>
                <option value="INACESSÍVEL">Informação indisponível para consulta</option>
              </select>
            </label>

            <label className="block font-medium text-[#252A2D]">
              Classificação pretendida
              <select
                value={requestedTargetState}
                onChange={(e) => setRequestedTargetState(e.target.value as EpistemicState)}
                className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1"
              >
                <option value="OBSERVADO">Informação observada</option>
                <option value="CALCULADO">Resultado calculado</option>
                <option value="ESTIMADO">Resultado estimado</option>
                <option value="NÃO_VERIFICADO">Informação não verificada</option>
                <option value="CONFLITANTE">Evidências divergentes</option>
                <option value="INSUFICIENTE">Evidências insuficientes</option>
              </select>
            </label>
          </div>

          <label className="block font-medium text-[#252A2D]">
            Enunciado avaliado
            <textarea rows={2} value={statement} onChange={(e) => setStatement(e.target.value)} className="mt-1 w-full border border-[#D8D0C0] px-2.5 py-1.5" />
          </label>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <label className="block font-medium text-[#252A2D]">
              Objeto de referência
              <input type="text" value={referent} onChange={(e) => setReferent(e.target.value)} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1" />
            </label>
            <label className="block font-medium text-[#252A2D]">
              Escopo e período
              <input type="text" value={scope} onChange={(e) => setScope(e.target.value)} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1" />
            </label>
            <label className="block font-medium text-[#252A2D]">
              Fonte e edição ou versão
              <div className="mt-1 grid grid-cols-2 gap-1.5">
                <input type="text" value={sourceId} onChange={(e) => setSourceId(e.target.value)} placeholder="Identificação da fonte" className="border border-[#D8D0C0] px-2 py-1" />
                <input type="text" value={sourceVersion} onChange={(e) => setSourceVersion(e.target.value)} placeholder="Edição ou versão" className="border border-[#D8D0C0] px-2 py-1" />
              </div>
            </label>
            <label className="block font-medium text-[#252A2D]">
              Localização bibliográfica (seção, página ou tabela)
              <input type="text" value={locator} onChange={(e) => setLocator(e.target.value)} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1" />
            </label>
          </div>

          <label className="block font-medium text-[#252A2D]">
            Trecho efetivamente consultado
            <input type="text" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1" />
          </label>

          {sourceAccessLevel === 'INACESSÍVEL' ? (
            <div className="grid gap-2 sm:grid-cols-2 border border-[#D8D0C0] bg-[#F6F3EB] p-2.5">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={accessAttempted} onChange={(e) => setAccessAttempted(e.target.checked)} className="accent-[#8A4935]" />
                Tentativa de consulta registrada
              </label>
              <input
                type="text"
                value={accessFailureReason}
                onChange={(e) => setAccessFailureReason(e.target.value)}
                placeholder="Motivo da indisponibilidade"
                className="border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1"
              />
            </div>
          ) : null}

          <div className="grid gap-2.5 sm:grid-cols-2">
            <label className="block font-medium text-[#252A2D]">
              Exigência de corroboração
              <select
                value={corroborationRequirement}
                onChange={(e) => setCorroborationRequirement(e.target.value as CorroborationRequirement)}
                className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1"
              >
                <option value="FONTE_ÚNICA_LIMITADA">Fonte única com limitação declarada</option>
                <option value="MÚLTIPLAS_FONTES_INDEPENDENTES">Múltiplas fontes independentes</option>
              </select>
            </label>
            <label className="block font-medium text-[#252A2D]">
              Situação de corroboração disponível
              <select
                value={corroborationStatus}
                onChange={(e) => setCorroborationStatus(e.target.value as CorroborationStatus)}
                className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1"
              >
                <option value="FONTE_ÚNICA">Fonte única</option>
                <option value="MÚLTIPLAS_FONTES_DEPENDENTES">Múltiplas fontes com mesma origem</option>
                <option value="MÚLTIPLAS_FONTES_INDEPENDENTES">Múltiplas fontes independentes</option>
                <option value="CORROBORAÇÃO_NÃO_AVALIADA">Corroboração ainda não avaliada</option>
              </select>
            </label>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={entailmentVerified} onChange={(e) => setEntailmentVerified(e.target.checked)} className="accent-[#192E40]" /> Sustentação lógica entre trecho e enunciado verificada</label>
            <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={hasUnresolvedConflict} onChange={(e) => setHasUnresolvedConflict(e.target.checked)} className="accent-[#913E35]" /> Divergência não resolvida entre fontes</label>
            <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={upstreamBlocked} onChange={(e) => setUpstreamBlocked(e.target.checked)} className="accent-[#8A4935]" /> Premissa anterior ainda não verificada</label>
            <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={consequentialDecision} onChange={(e) => setConsequentialDecision(e.target.checked)} className="accent-[#8A4935]" /> Uso em decisão pública consequencial (exige revisão humana)</label>
          </div>

          {claimCategory === 'EMPÍRICO' ? (
            <div className="space-y-2 border-t border-[#D8D0C0] pt-2.5">
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="block font-medium text-[#252A2D]">
                  Critério empírico de refutação (falseador)
                  <input type="text" value={falsifier} onChange={(e) => setFalsifier(e.target.value)} placeholder="Qual evidência refutaria o enunciado?" className="mt-1 w-full border border-[#D8D0C0] px-2 py-1" />
                </label>
                <label className="block font-medium text-[#252A2D]">
                  Situação da tentativa de refutação
                  <select
                    value={falsifierSearchStatus}
                    onChange={(e) => setFalsifierSearchStatus(e.target.value as FalsifierSearchStatus)}
                    className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1"
                  >
                    <option value="NÃO_EXECUTADA">Busca por contraevidências ainda não realizada</option>
                    <option value="EXECUTADA_SEM_REFUTAÇÃO">Busca realizada sem refutação</option>
                    <option value="EXECUTADA_REFUTADA">Hipótese refutada por contraevidência</option>
                  </select>
                </label>
              </div>
              <label className="block font-medium text-[#252A2D]">
                Hipótese alternativa concorrente
                <input type="text" value={altHyp} onChange={(e) => setAltHyp(e.target.value)} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1" />
              </label>
            </div>
          ) : claimCategory === 'MATEMÁTICO' ? (
            <label className="block border-t border-[#D8D0C0] pt-2.5 font-medium text-[#252A2D]">
              Demonstração formal ou derivação analítica (proposições matemáticas não exigem falseador empírico)
              <input type="text" value={formalProofOrDerivation} onChange={(e) => setFormalProofOrDerivation(e.target.value)} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1" />
            </label>
          ) : claimCategory === 'HISTÓRICO' ? (
            <label className="block border-t border-[#D8D0C0] pt-2.5 font-medium text-[#252A2D]">
              Testemunho textual primário e controle de anacronismo
              <input type="text" value={philologicalWitness} onChange={(e) => setPhilologicalWitness(e.target.value)} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1" />
            </label>
          ) : (
            <label className="block border-t border-[#D8D0C0] pt-2.5 font-medium text-[#252A2D]">
              Critério normativo ou institucional explícito
              <input type="text" value={normativeCriterion} onChange={(e) => setNormativeCriterion(e.target.value)} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1" />
            </label>
          )}

          {/* Parcimônia condicional comparativa */}
          <div className="space-y-2 border-t border-[#D8D0C0] pt-2.5">
            <div className="text-[11px] font-semibold text-[#52616A]">
              Parcimônia condicional comparativa (não simplificar com perda explicativa)
            </div>
            <div className="grid gap-1.5 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={hasSimplerCandidate} onChange={(e) => setHasSimplerCandidate(e.target.checked)} className="accent-[#8A4935]" /> Existe hipótese concorrente mais simples</label>
              <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" disabled={!hasSimplerCandidate} checked={sameScopeAndTarget} onChange={(e) => setSameScopeAndTarget(e.target.checked)} className="accent-[#192E40]" /> Mesmo escopo e objeto de análise</label>
              <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" disabled={!hasSimplerCandidate} checked={simplerAdequacy} onChange={(e) => setSimplerAdequacy(e.target.checked)} className="accent-[#192E40]" /> Adequação explicativa equivalente</label>
              <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" disabled={!hasSimplerCandidate} checked={simplerPerfEq} onChange={(e) => setSimplerPerfEq(e.target.checked)} className="accent-[#192E40]" /> Desempenho equivalente ou superior</label>
            </div>
            {hasSimplerCandidate ? (
              <div className="grid gap-2 sm:grid-cols-2">
                <input type="text" value={assumptionsRemoved} onChange={(e) => setAssumptionsRemoved(e.target.value)} placeholder="Premissas removidas pela alternativa mais simples" className="border border-[#D8D0C0] px-2 py-1" />
                <input type="text" value={relevantLosses} onChange={(e) => setRelevantLosses(e.target.value)} placeholder="Perdas relevantes (se houver, não simplificar)" className="border border-[#D8D0C0] px-2 py-1" />
              </div>
            ) : null}
          </div>

          <div className={`border p-3 space-y-1.5 ${gateVerdict.releaseAllowed ? 'border-[#365B49] bg-[#EFF5F2]' : 'border-[#913E35] bg-[#FBF3F2]'}`}>
            <div className="font-semibold">
              Resultado da verificação: {gateVerdict.releaseAllowed ? 'Condições necessárias atendidas de forma condicional' : 'Não concluir sem evidências suficientes'}
            </div>
            <p className="text-[#252A2D]">{gateVerdict.stateDerivationNote}</p>
            {gateVerdict.issueCodes.length > 0 ? (
              <div className="text-[11px] text-[#52616A]">
                Motivos identificados: {gateVerdict.issueCodes.map(formatIssueCodeLabel).join(' · ')}
              </div>
            ) : null}
            {gateVerdict.reasons.length > 0 ? (
              <ul className="list-disc space-y-0.5 pl-4 text-[#913E35]">
                {gateVerdict.reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            ) : null}
            <p className="border-t border-[#D8D0C0] pt-1.5 text-[#252A2D]">
              <strong>Avaliação de parcimônia:</strong> {gateVerdict.ockhamParsimonyNote}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
