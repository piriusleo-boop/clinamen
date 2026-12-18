import { useMemo, useState, type ChangeEvent } from 'react';
import { Upload, Download } from 'lucide-react';
import {
  evaluateAttBounds,
  evaluateIcerNmb,
  evaluatePicsSeries,
  parsePicsCsv,
  buildSafeCsv,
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

// ---------------------------------------------------------------------------
// Lab (h) — Limites Parciais de ATT & E-value
// ---------------------------------------------------------------------------

export function LabAttAndEValue() {
  const [dObs, setDObs] = useState(0.2);
  const [bMin, setBMin] = useState(-0.05);
  const [bMax, setBMax] = useState(0.3);
  const [rr, setRr] = useState(2.0);
  const [eValueMetric, setEValueMetric] = useState<EValueMetricKind>('RR');

  // Viés por variável omitida (§6: β=2, γ=4, Cov(A,Z)=0,75, Var(A)=1 -> viés=3, β̃=5)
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
    <section id="lab-h" aria-label="Laboratório H: Limites ATT, E-value e Viés Omitido" className="scroll-mt-24">
      <LabMetaHeader
        labCode="h"
        title="Identificação Parcial (ATT), Sensibilidade E-value (com Guarda de Métrica) e Viés Omitido (OVB)"
        provenance="SINTÉTICO"
        unit="Diferença de risco (ATT), Razão de Risco (RR) e coeficiente linear (OVB)"
        assumptions="Limites requerem b_min ≤ b_max; E-value requer RR ≥ 1 (bloqueia AUC, resíduo e escore); OVB requer Var(A) > 0 e Cov(A,ε) = 0."
        formulaLatex={String.raw`\text{ATT} \in [D_{\text{obs}} - b_{\max},\; D_{\text{obs}} - b_{\min}], \quad E\text{-value} = RR + \sqrt{RR(RR - 1)}, \quad \widetilde{\beta}=\beta+\gamma\frac{\operatorname{Cov}(A,Z)}{\operatorname{Var}(A)}`}
        substitutionText={
          attCalc.ok && eValCalc.ok && ovbCalc.ok
            ? `ATT ∈ [${attCalc.value.attLower.toFixed(2)}, ${attCalc.value.attUpper.toFixed(2)}] | E-value(RR=${rr.toFixed(2)})=${eValCalc.value.eValue.toFixed(4)} | OVB: β̃=${ovbCalc.value.betaApparent.toFixed(2)} (viés=${ovbCalc.value.omittedBias.toFixed(2)})`
            : 'Intervalo invertido, métrica proibida no E-value ou Var(A) ≤ 0 bloqueados'
        }
        onReset={reset}
        errorMessage={!attCalc.ok ? attCalc.reason : !eValCalc.ok ? eValCalc.reason : !ovbCalc.ok ? ovbCalc.reason : null}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <div className="border border-[#e2ddd3] bg-white p-4 space-y-3 text-xs">
          <h4 className="font-mono font-semibold uppercase text-[#57534e]">
            Intervalo de Identificação Parcial (D_obs = ATT + B)
          </h4>
          <div className="grid grid-cols-3 gap-2">
            <label>D_obs <input type="number" step={0.05} value={dObs} onChange={(e) => setDObs(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
            <label>b_min <input type="number" step={0.05} value={bMin} onChange={(e) => setBMin(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
            <label>b_max <input type="number" step={0.05} value={bMax} onChange={(e) => setBMax(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
          </div>
          {attCalc.ok ? (
            <div className="border-t border-[#e2ddd3] pt-3 space-y-1.5">
              <div className="font-mono text-sm font-semibold text-[#1c1917] tabular-nums">
                ATT ∈ [{attCalc.value.attLower.toFixed(3)}, {attCalc.value.attUpper.toFixed(3)}]
              </div>
              <div className={`font-medium ${attCalc.value.crossesZero ? 'text-[#b91c1c]' : 'text-[#166534]'}`}>
                {attCalc.value.crossesZero
                  ? 'Sinal INDETERMINADO (intervalo cruza zero: não é possível descartar efeito nulo ou negativo).'
                  : 'Sinal preservado dentro dos limites informados para B.'}
              </div>
            </div>
          ) : null}
        </div>

        <div className="border border-[#e2ddd3] bg-white p-4 space-y-3 text-xs">
          <h4 className="font-mono font-semibold uppercase text-[#57534e]">
            Sensibilidade a Confundimento Não Mensurado (E-value · Guarda §7.1)
          </h4>
          <div className="grid grid-cols-2 gap-2">
            <label>
              Tipo de Métrica de Entrada
              <select
                value={eValueMetric}
                onChange={(e) => setEValueMetric(e.target.value as EValueMetricKind)}
                className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 font-mono"
              >
                <option value="RR">RR (Razão de Risco ≥ 1)</option>
                <option value="AUC">AUC (Bloqueado)</option>
                <option value="RESIDUO">RESÍDUO (Bloqueado)</option>
                <option value="SCORE">ESCORE (Bloqueado)</option>
              </select>
            </label>
            <div>
              <div className="flex justify-between">
                <label htmlFor="eval-rr">Valor (RR ≥ 1)</label>
                <span className="font-mono tabular-nums">{rr.toFixed(2)}</span>
              </div>
              <input id="eval-rr" type="range" min={1} max={5} step={0.1} value={rr} onChange={(e) => setRr(Number(e.target.value))} className="mt-2.5 w-full accent-[#1e3a5f]" />
            </div>
          </div>
          {eValCalc.ok ? (
            <div className="border-t border-[#e2ddd3] pt-3">
              <div className="font-mono text-sm font-semibold text-[#1e3a5f] tabular-nums">
                E-value = {eValCalc.value.eValue.toFixed(6)}
              </div>
              <p className="mt-1 text-[#44403c]">
                Um confundidor não observado U precisaria estar associado tanto ao tratamento quanto ao desfecho com RR ≥ {eValCalc.value.eValue.toFixed(2)} para anular completamente a associação observada. Não é prova de ausência de viés.
              </p>
            </div>
          ) : (
            <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-2.5 text-[11px] text-[#991b1b]">
              {eValCalc.reason}
            </div>
          )}
        </div>
      </div>

      {/* Viés por Variável Omitida (§6) & MSE = Var + Bias² */}
      <div className="mt-6 border border-[#e2ddd3] bg-white p-4 space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2ddd3] pb-2">
          <h4 className="font-mono font-semibold uppercase text-[#1c1917]">
            Viés por Variável Omitida (§6: β̃ = β + γ·Cov(A,Z)/Var(A)) e MSE = Var + Bias²
          </h4>
          <span className="font-mono text-[11px] text-[#57534e]">
            Exemplo sintético §6: β=2, γ=4, Cov/Var=0,75 → viés=3, β̃=5
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-5">
          <label>β real <input type="number" step={0.5} value={betaTrue} onChange={(e) => setBetaTrue(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
          <label>γ (efeito de Z) <input type="number" step={0.5} value={gammaZ} onChange={(e) => setGammaZ(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
          <label>Cov(A, Z) <input type="number" step={0.05} value={covAZ} onChange={(e) => setCovAZ(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
          <label>Var(A) &gt; 0 <input type="number" step={0.1} value={varA} onChange={(e) => setVarA(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
          <label>Var(estimador) <input type="number" step={0.05} min={0} value={estVar} onChange={(e) => setEstVar(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
        </div>
        {ovbCalc.ok ? (
          <div className="grid gap-3 border-t border-[#e2ddd3] pt-3 sm:grid-cols-4 font-mono tabular-nums">
            <div><span className="text-[#78716c] block">Cov(A,Z)/Var(A)</span><strong>{ovbCalc.value.covRatio.toFixed(4)}</strong></div>
            <div><span className="text-[#78716c] block">Viés Omitido</span><strong className="text-[#8c3b19]">{ovbCalc.value.omittedBias.toFixed(4)}</strong></div>
            <div><span className="text-[#78716c] block">Coeficiente Aparente β̃</span><strong className="text-[#1e3a5f]">{ovbCalc.value.betaApparent.toFixed(4)}</strong></div>
            <div><span className="text-[#78716c] block">MSE = Var + Bias²</span><strong>{ovbCalc.value.mse?.toFixed(4)}</strong></div>
          </div>
        ) : null}
        <p className="text-[11px] text-[#57534e]">
          Amostra maior reduz <code className="font-mono">Var(estimador)</code>, mas NÃO remove viés estrutural <code className="font-mono">Bias²</code>. Vieses podem amplificar, cancelar ou inverter o sinal de β.
        </p>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Lab (i) — Eficiência Econômica: ICER e NMB sob Viés Causal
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
    <section id="lab-i" aria-label="Laboratório I: ICER e NMB sob viés" className="scroll-mt-24">
      <LabMetaHeader
        labCode="i"
        title="Eficiência Econômica Distorcida: ICER e Benefício Monetário Líquido (NMB)"
        provenance="SINTÉTICO"
        unit="Reais (R$) por unidade de desfecho"
        assumptions="Custos e efeitos na mesma população e horizonte temporal; efeito causal ou observado nulo torna ICER indefinido."
        formulaLatex={String.raw`\text{ICER}_{\text{causal}} = \frac{\Delta C}{\Delta E_{\text{causal}}}, \qquad \text{ICER}_{\text{obs}} = \frac{\Delta C + B_c}{\Delta E_{\text{causal}} + B}, \qquad \text{Distorção}_{\text{NMB}} = \lambda B - B_c`}
        substitutionText={
          calc.ok
            ? `ICER causal=${calc.value.icerCausal !== null ? `R$ ${calc.value.icerCausal.toLocaleString('pt-BR')}` : 'Indefinido'} vs ICER obs=${calc.value.icerObs !== null ? `R$ ${calc.value.icerObs.toLocaleString('pt-BR')}` : 'Indefinido'} | Distorção NMB=R$ ${calc.value.nmbDistortion.toLocaleString('pt-BR')}`
            : 'Efeito incremental nulo impede razão ICER'
        }
        onReset={reset}
        errorMessage={!calc.ok ? calc.reason : null}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" onClick={reset} className="border border-[#d6d0c4] bg-white px-3 py-1.5 text-xs hover:border-[#8c3b19]">
          Exemplo §10 (R$ 10 mil real vs R$ 5 mil aparente)
        </button>
        <button
          type="button"
          onClick={() => {
            setDeltaEffectCausal(0);
            setBiasB(100);
          }}
          className="border border-[#d6d0c4] bg-white px-3 py-1.5 text-xs text-[#8c3b19] hover:border-[#8c3b19]"
        >
          Simular Efeito Real Nulo (bloqueio ICER causal)
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="grid grid-cols-2 gap-3 border border-[#e2ddd3] bg-white p-4 text-xs">
          <label>ΔC Custo (R$) <input type="number" step={50000} value={deltaCost} onChange={(e) => setDeltaCost(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
          <label>ΔE_causal real <input type="number" step={10} value={deltaEffectCausal} onChange={(e) => setDeltaEffectCausal(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
          <label>Viés B no efeito <input type="number" step={10} value={biasB} onChange={(e) => setBiasB(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
          <label>Limiar λ (R$/un.) <input type="number" step={1000} min={0} value={lambdaWtp} onChange={(e) => setLambdaWtp(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
          <label className="col-span-2">Viés de custo B_c (R$) <input type="number" step={10000} value={costBiasBc} onChange={(e) => setCostBiasBc(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
        </div>

        <div className="border border-[#e2ddd3] bg-white p-4">
          {calc.ok ? (
            <table className="w-full border-collapse text-left text-xs tabular-nums">
              <caption className="border-b border-[#e2ddd3] pb-2 text-left font-mono font-semibold uppercase text-[#1c1917]">
                Comparação Econômica Real vs. Contaminada
              </caption>
              <tbody className="divide-y divide-[#e2ddd3]">
                <tr>
                  <td className="py-1.5">ICER Causal Real (ΔC / ΔE_causal)</td>
                  <td className="py-1.5 text-right font-mono font-semibold text-[#1e3a5f]">
                    {calc.value.icerCausal !== null
                      ? `R$ ${calc.value.icerCausal.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}`
                      : 'Indefinido'}
                  </td>
                </tr>
                <tr>
                  <td className="py-1.5">ICER Observado Aparente</td>
                  <td className="py-1.5 text-right font-mono font-semibold text-[#8c3b19]">
                    {calc.value.icerObs !== null
                      ? `R$ ${calc.value.icerObs.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}`
                      : 'Indefinido'}
                  </td>
                </tr>
                <tr>
                  <td className="py-1.5">NMB Causal Real (λΔE − ΔC)</td>
                  <td className="py-1.5 text-right font-mono">
                    R$ {calc.value.nmbCausal.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}
                  </td>
                </tr>
                <tr>
                  <td className="py-1.5">NMB Observado Aparente</td>
                  <td className="py-1.5 text-right font-mono">
                    R$ {calc.value.nmbObs.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}
                  </td>
                </tr>
                <tr className="bg-[#faf7f1] font-semibold">
                  <td className="py-2 text-[#b91c1c]">Distorção de NMB (λB − B_c)</td>
                  <td className="py-2 text-right font-mono text-[#b91c1c]">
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
// Lab (j) — Série Documental PICS 2022–2024 + Importação/Exportação CSV Segura
// ---------------------------------------------------------------------------

const DEFAULT_PICS: PicsPoint[] = [
  { year: 2022, procedures: 4_203_243 },
  { year: 2023, procedures: 5_795_791 },
  { year: 2024, procedures: 7_156_703 },
];

export function LabPicsSeries() {
  const [rows, setRows] = useState<PicsPoint[]>(DEFAULT_PICS);
  const [provenance, setProvenance] = useState<DataProvenance>('DOCUMENTAL');
  const [csvStatus, setCsvStatus] = useState<string | null>(null);
  const [csvConsent, setCsvConsent] = useState(false);

  // Exemplo clínico hipotético de dor
  const [painBefore, setPainBefore] = useState(8);
  const [painAfter, setPainAfter] = useState(3);
  const [expectedDrop, setExpectedDrop] = useState(2);

  const seriesCalc = useMemo(() => evaluatePicsSeries(rows), [rows]);

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 100_000) {
      setCsvStatus('Bloqueado: arquivo CSV excede o limite local de 100 KB.');
      return;
    }
    const text = await file.text();
    const parsed = parsePicsCsv(text);
    if (!parsed.ok) {
      setCsvStatus(parsed.reason);
      return;
    }
    setRows(parsed.value);
    setProvenance('INSERIDO');
    setCsvStatus(`CSV local validado (${parsed.value.length} anos). Nenhuma transmissão externa realizada.`);
  };

  const handleDownloadSafeCsv = () => {
    const csv = buildSafeCsv(
      ['ano', 'procedimentos', 'proveniencia'],
      rows.map((r) => [r.year, r.procedures, provenance])
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lvcretivs_pics_validado.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    setRows(DEFAULT_PICS);
    setProvenance('DOCUMENTAL');
    setCsvStatus(null);
    setPainBefore(8);
    setPainAfter(3);
    setExpectedDrop(2);
  };

  const rawImprovement = painBefore - painAfter;
  const residualPain = rawImprovement - expectedDrop;

  const maxProc = Math.max(1, ...rows.map((r) => r.procedures));

  return (
    <section id="lab-j" aria-label="Laboratório J: Série documental PICS e CSV seguro" className="scroll-mt-24">
      <LabMetaHeader
        labCode="j"
        title="Série Documental PICS (2022–2024), Hipótese Clínica Residual e CSV Local Seguro"
        provenance={provenance}
        unit="Procedimentos registrados / ano (não equivale a usuários únicos)"
        assumptions="Totais transcritos dos anexos sem revalidação primária no SUS; 3 pontos agregados não identificam impacto causal nem usuários."
        formulaLatex={String.raw`\Delta_{\%} = \left(\frac{P_{\text{final}}}{P_{\text{inicial}}} - 1\right)\times 100, \qquad \delta_{\text{dor}} = (D_0 - D_1) - \Delta_{\text{esperada}}`}
        substitutionText={
          seriesCalc.ok
            ? `2022→2024: +${seriesCalc.value.cumulativeGrowthPct.toFixed(2)}% (exato ${seriesCalc.value.cumulativeGrowthPct.toFixed(6)}%) | Dor ${painBefore}→${painAfter} (melhora ${rawImprovement}, resíduo ${residualPain})`
            : 'Série inválida ou denominador zero'
        }
        onReset={reset}
        errorMessage={!seriesCalc.ok ? seriesCalc.reason : csvStatus && csvStatus.startsWith('Bloqueado') ? csvStatus : null}
      />

      <div className="grid min-w-0 gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 lg:col-span-7">
          {seriesCalc.ok ? (
            <div className="overflow-x-auto border border-[#e2ddd3] bg-white p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-mono text-xs font-semibold uppercase text-[#1c1917]">
                  Evolução de Procedimentos ({seriesCalc.value.points[0].year}–{seriesCalc.value.points[seriesCalc.value.points.length - 1].year})
                </h4>
                <span className="font-mono text-xs font-semibold text-[#1e3a5f] tabular-nums">
                  Crescimento acumulado: +{seriesCalc.value.cumulativeGrowthPct.toFixed(2)}%
                </span>
              </div>

              <svg
                viewBox="0 0 460 160"
                role="img"
                aria-label="Série anual de procedimentos PICS"
                className="h-auto w-full bg-[#fbf9f5]"
              >
                {seriesCalc.value.points.map((r, i) => {
                  const barW = Math.min(80, 260 / seriesCalc.value.points.length);
                  const step = 380 / seriesCalc.value.points.length;
                  const x = 55 + i * step;
                  const h = (r.procedures / maxProc) * 105;
                  const y = 130 - h;
                  return (
                    <g key={r.year}>
                      <rect x={x} y={y} width={barW} height={h} fill={provenance === 'DOCUMENTAL' ? '#1e3a5f' : '#8c3b19'} />
                      <text x={x + barW / 2} y={y - 6} textAnchor="middle" className="font-mono text-[10px]" fill="#1c1917">
                        {r.procedures.toLocaleString('pt-BR')}
                      </text>
                      <text x={x + barW / 2} y="147" textAnchor="middle" className="font-mono text-[11px]" fill="#44403c">
                        {r.year}
                      </text>
                    </g>
                  );
                })}
                <line x1="30" y1="130" x2="440" y2="130" stroke="#a8a29e" strokeWidth="1" />
              </svg>

              <table className="mt-3 w-full border-collapse text-right text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono text-[#57534e]">
                    <th className="px-2.5 py-1.5 text-left">Ano / Período</th>
                    <th className="px-2.5 py-1.5">Procedimentos</th>
                    <th className="px-2.5 py-1.5">Diferença Absoluta</th>
                    <th className="px-2.5 py-1.5">Variação Relativa (exata)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3]">
                  {seriesCalc.value.points.map((r, i) => {
                    const step = i > 0 ? seriesCalc.value.stepChangesPct[i - 1] : null;
                    const absDiff = i > 0 ? r.procedures - seriesCalc.value.points[i - 1].procedures : null;
                    return (
                      <tr key={r.year}>
                        <td className="px-2.5 py-1.5 text-left font-mono">{r.year}</td>
                        <td className="px-2.5 py-1.5 font-mono">{r.procedures.toLocaleString('pt-BR')}</td>
                        <td className="px-2.5 py-1.5 font-mono">
                          {absDiff !== null ? `${absDiff >= 0 ? '+' : ''}${absDiff.toLocaleString('pt-BR')}` : '—'}
                        </td>
                        <td className="px-2.5 py-1.5 font-mono">
                          {step ? `${step.growthPct >= 0 ? '+' : ''}${step.growthPct.toFixed(8)}%` : '—'}
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="bg-[#faf7f1] font-semibold">
                    <td className="px-2.5 py-1.5 text-left font-mono">
                      Acumulado ({seriesCalc.value.points[0].year}–{seriesCalc.value.points[seriesCalc.value.points.length - 1].year})
                    </td>
                    <td className="px-2.5 py-1.5 font-mono">—</td>
                    <td className="px-2.5 py-1.5 font-mono text-[#1e3a5f]">
                      {seriesCalc.value.absoluteChange >= 0 ? '+' : ''}{seriesCalc.value.absoluteChange.toLocaleString('pt-BR')}
                    </td>
                    <td className="px-2.5 py-1.5 font-mono text-[#8c3b19]">
                      {seriesCalc.value.cumulativeGrowthPct >= 0 ? '+' : ''}{seriesCalc.value.cumulativeGrowthPct.toFixed(8)}% (exib. {seriesCalc.value.cumulativeGrowthPct.toFixed(2)}%)
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          ) : null}

          <div className="border border-[#e2ddd3] bg-white p-4 space-y-3 text-xs">
            <h4 className="font-mono font-semibold uppercase text-[#57534e]">
              Importação / Exportação CSV Local (Anti-Injeção de Fórmulas)
            </h4>
            <label className="flex cursor-pointer items-start gap-2 text-[#292524]">
              <input
                type="checkbox"
                checked={csvConsent}
                onChange={(e) => setCsvConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#1e3a5f]"
              />
              <span>
                Confirmo que eventuais dados inseridos localmente são não sensíveis ou anonimizados e compreendo que permanecem exclusivamente na memória do navegador.
              </span>
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label
                className={`inline-flex items-center gap-2 border px-3 py-1.5 font-mono text-xs ${
                  csvConsent
                    ? 'cursor-pointer border-[#1e3a5f] bg-[#faf7f1] text-[#1e3a5f] hover:bg-[#1e3a5f] hover:text-white'
                    : 'cursor-not-allowed border-[#e2ddd3] bg-[#f5f5f4] text-[#a8a29e]'
                }`}
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Importar CSV (ano,procedimentos)</span>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  disabled={!csvConsent}
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>

              <button
                type="button"
                onClick={handleDownloadSafeCsv}
                className="inline-flex items-center gap-2 border border-[#d6d0c4] bg-white px-3 py-1.5 font-mono text-xs text-[#292524] hover:border-[#8c3b19]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Exportar CSV Seguro</span>
              </button>
            </div>
            {csvStatus && !csvStatus.startsWith('Bloqueado') ? (
              <p className="font-mono text-[11px] text-[#166534]">{csvStatus}</p>
            ) : null}
          </div>
        </div>

        <div className="min-w-0 space-y-4 lg:col-span-5">
          <div className="border border-[#e2ddd3] bg-white p-4 space-y-3 text-xs">
            <h4 className="font-mono font-semibold uppercase text-[#8c3b19]">
              Exemplo Clínico Hipotético (Dor 8 → 3)
            </h4>
            <p className="text-[#44403c]">
              Demonstra que um resíduo positivo após intervenção em indivíduo único permanece compatível com múltiplas causas alternativas.
            </p>
            <div className="grid grid-cols-3 gap-2">
              <label>Dor basal <input type="number" min={0} max={10} value={painBefore} onChange={(e) => setPainBefore(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
              <label>Dor final <input type="number" min={0} max={10} value={painAfter} onChange={(e) => setPainAfter(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
              <label>Queda esp. <input type="number" min={0} max={10} value={expectedDrop} onChange={(e) => setExpectedDrop(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
            </div>
            {(() => {
              const painRes = evaluatePainResidualExample(painBefore, painAfter, expectedDrop);
              if (!painRes.ok) {
                return <p className="font-mono text-[#991b1b]">{painRes.reason}</p>;
              }
              return (
                <div className="border-t border-[#e2ddd3] pt-3 space-y-1 font-mono tabular-nums">
                  <div>Melhora bruta (D₀ − D₁): {painRes.value.observedImprovement} pontos</div>
                  <div className="font-semibold text-[#8c3b19]">
                    Resíduo em escala de melhora: {painRes.value.residualImprovementScale >= 0 ? '+' : ''}{painRes.value.residualImprovementScale} pontos
                  </div>
                  <div className="text-[#57534e]">
                    Resíduo em escala de dor final (D₁ − D_esp={painRes.value.expectedFinalPain}): {painRes.value.residualFinalPainScale >= 0 ? '+' : ''}{painRes.value.residualFinalPainScale} pontos
                  </div>
                </div>
              );
            })()}
            <p className="text-[#57534e]">
              Hipóteses concorrentes (DRN VI.11): regressão à média, história natural, cointervenções, expectativas, seleção, mensuração e resposta real. Não atribuir efeito individual à PIC sem identificação.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Lab (k) — Checklist Avaliativo (12 passos) & Portão TRUTHMODE OCKHAM
// ---------------------------------------------------------------------------

const PROTOCOL_12_STEPS = [
  '1. Definir objeto, população, período, intervenção, comparador e estimando',
  '2. Reconstruir teoria da mudança e explicitar hipóteses alternativas',
  '3. Auditar proveniência (SHA-256), unidades, denominadores e mediação M_t',
  '4. Construir DAG causal justificando ordem temporal pré/pós-tratamento',
  '5. Separar estritamente confundidores Z, mediadores M, colisores K e seleção',
  '6. Escolher desenho identificador válido e checar pressupostos de identificação',
  '7. Estimar contrastes brutos e ajustados preservando ambos para confronto',
  '8. Verificar suporte comum (positividade), equilíbrio, atrito e controles negativos',
  '9. Quantificar sensibilidade a latentes U (limites Manski / E-value)',
  '10. Propagar incerteza para razão custo-efetividade (ICER / NMB)',
  '11. Aplicar refutação ativa e parcimônia condicional (Ockham só após suficiência)',
  '12. Publicar evidências, limitações e encaminhar revisão humana obrigatória',
];

export function LabChecklistAndGate() {
  const [checkedSteps, setCheckedSteps] = useState<boolean[]>(() =>
    PROTOCOL_12_STEPS.map((_, idx) => idx < 4)
  );

  // Registro estruturado de evidência (TRUTHMODE OCKHAM v3.0)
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
  const [sourceId, setSourceId] = useState('REL-MUNI-2024');
  const [sourceVersion, setSourceVersion] = useState('v1.0-draft');
  const [excerpt, setExcerpt] = useState('Tabela 3 registra queda bruta de 25% nas internações após 2022.');
  const [locator, setLocator] = useState('relatorio_muni.pdf · p. 14 · Tabela 3');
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

  // RAZOR_GATE comparativo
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
      setSourceId('REL-MUNI-2024');
      setSourceVersion('v1.0-draft');
      setExcerpt('Tabela 3 registra queda bruta de 25% nas internações após 2022.');
      setLocator('relatorio_muni.pdf · p. 14 · Tabela 3');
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
      setStatement('No canal discreto da torre (p=0,5; K(R|Q)=0,8; K(R|R)=1), I(X;Y) ≈ 0,108032 bit.');
      setReferent('Informação mútua I(X;Y) no modelo binário R01');
      setScope('Identidade matemática exata sob parâmetros sintéticos declarados');
      setRequestedTargetState('CALCULADO');
      setSourceAccessLevel('ABERTA_INTEGRAL');
      setAccessAttempted(true);
      setAccessFailureReason('');
      setSourceId('src/math/lvcretivsMath.ts');
      setSourceVersion('commit-local-verificado');
      setExcerpt('evaluateInfoChannel(0.5, 0.2, 1.0) retorna 0.1080316075 bit.');
      setLocator('lvcretivsMath.ts · evaluateInfoChannel');
      setEntailmentVerified(true);
      setCorroborationRequirement('FONTE_ÚNICA_LIMITADA');
      setCorroborationStatus('FONTE_ÚNICA');
      setHasUnresolvedConflict(false);
      setUpstreamBlocked(false);
      setFalsifier('');
      setFalsifierSearchStatus('NÃO_EXECUTADA');
      setFormalProofOrDerivation('H(X)−H(X|Y) = 1 − 0,9·h₂(4/9) ≈ 0,108032 bit, verificado por node:test.');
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
    // consequencial_humano
    setClaimCategory('EMPÍRICO');
    setStatement('Série PICS 2022–2024 cresceu +70,27% em registros anuais, sem identificar eficácia clínica causal.');
    setReferent('Contagem anual agregada de procedimentos PICS registrada nos anexos');
    setScope('Série documental 2022–2024; uso em alocação orçamentária pública');
    setRequestedTargetState('OBSERVADO');
    setSourceAccessLevel('ABERTA_SUFICIENTE');
    setAccessAttempted(true);
    setAccessFailureReason('');
    setSourceId('F02/F04 (private_corpus)');
    setSourceVersion('SHA256-verificado');
    setExcerpt('4.203.243 (2022) → 5.795.791 (2023) → 7.156.703 (2024).');
    setLocator('LVCRETIVS_formalizacao_cientifica.md · Série PICS');
    setEntailmentVerified(true);
    setCorroborationRequirement('FONTE_ÚNICA_LIMITADA');
    setCorroborationStatus('FONTE_ÚNICA');
    setHasUnresolvedConflict(false);
    setUpstreamBlocked(false);
    setFalsifier('Contagem primária divergente no sistema oficial do SUS para 2022–2024.');
    setFalsifierSearchStatus('EXECUTADA_SEM_REFUTAÇÃO');
    setFormalProofOrDerivation('');
    setPhilologicalWitness('');
    setNormativeCriterion('');
    setAltHyp('Expansão de codificação administrativa ou registro retroativo.');
    setHasSimplerCandidate(true);
    setSameScopeAndTarget(true);
    setSimplerAdequacy(false);
    setSimplerPerfEq(false);
    setAssumptionsRemoved('Remover aviso de ausência de contrafactual');
    setRelevantLosses('Omitir ausência de contrafactual induz falácia causal na alocação orçamentária.');
    setConsequentialDecision(true);
  };

  const reset = () => {
    setCheckedSteps(PROTOCOL_12_STEPS.map((_, idx) => idx < 4));
    loadPreset('empirico_bloqueado');
  };

  return (
    <section id="lab-k" aria-label="Laboratório K: Checklist e portão TRUTHMODE OCKHAM" className="scroll-mt-24">
      <LabMetaHeader
        labCode="k"
        title="Checklist de 12 Passos (Preenchimento ≠ Validação) e Portão Estruturado TRUTHMODE OCKHAM v3.0"
        provenance="SINTÉTICO"
        unit="Estados epistêmicos derivados sem autopromoção"
        assumptions="Bloqueio por categoria (empírico/matemático/histórico/normativo), prova de acesso distinta de inacessibilidade, suporte (entailment), corroboração independente, RAZOR_GATE comparativo e revisão humana em decisões consequenciais."
        formulaLatex={String.raw`G = \prod_{r \in \mathcal{R}(\text{cat})} p_r, \qquad \text{consequencial} \implies \text{HUMAN\_REVIEW\_REQUIRED}`}
        substitutionText={`Checklist=${checklistEval.completedCount}/${checklistEval.totalCount} (${checklistEval.readinessStatus}) | Portão=${gateVerdict.releaseAllowed ? 'LIBERAÇÃO CONDICIONAL' : 'BLOQUEADO'} (${gateVerdict.effectiveState} · ${gateVerdict.operationalStatus})`}
        onReset={reset}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => loadPreset('empirico_bloqueado')}
          className="border border-[#d6d0c4] bg-white px-3 py-1.5 text-xs text-[#292524] hover:border-[#8c3b19]"
        >
          Preset 1: Empírico bloqueado (não aberto · sem falseador)
        </button>
        <button
          type="button"
          onClick={() => loadPreset('matematico_valido')}
          className="border border-[#d6d0c4] bg-white px-3 py-1.5 text-xs text-[#292524] hover:border-[#166534]"
        >
          Preset 2: Identidade Matemática (prova formal, sem falseador empírico)
        </button>
        <button
          type="button"
          onClick={() => loadPreset('consequencial_humano')}
          className="border border-[#d6d0c4] bg-white px-3 py-1.5 text-xs text-[#292524] hover:border-[#1e3a5f]"
        >
          Preset 3: Decisão Consequencial (HUMAN_REVIEW_REQUIRED + RAZOR_GATE)
        </button>
      </div>

      <div className="grid min-w-0 gap-6 lg:grid-cols-12">
        <div className="min-w-0 border border-[#e2ddd3] bg-white p-4 lg:col-span-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#e2ddd3] pb-2">
            <h4 className="font-mono text-xs font-semibold uppercase text-[#1c1917]">
              Protocolo Avaliativo (12 Passos)
            </h4>
            <span className="font-mono text-xs font-semibold text-[#8c3b19] tabular-nums">
              {checklistEval.completedCount}/12 · {checklistEval.readinessStatus === 'PREENCHIDO_SEM_VALIDAÇÃO_EXTERNA' ? 'PREENCHIDO' : checklistEval.readinessStatus}
            </span>
          </div>
          <p className="mb-2.5 text-[11px] leading-relaxed text-[#57534e]">
            {checklistEval.statusLabel}
          </p>
          <ul className="space-y-1.5 text-xs">
            {PROTOCOL_12_STEPS.map((label, idx) => (
              <li key={idx}>
                <label className="flex cursor-pointer items-start gap-2 px-1.5 py-1 hover:bg-[#faf7f1]">
                  <input
                    type="checkbox"
                    checked={checkedSteps[idx]}
                    onChange={(e) => {
                      const next = [...checkedSteps];
                      next[idx] = e.target.checked;
                      setCheckedSteps(next);
                    }}
                    className="mt-0.5 h-3.5 w-3.5 accent-[#1e3a5f]"
                  />
                  <span className={checkedSteps[idx] ? 'text-[#1c1917]' : 'text-[#57534e]'}>{label}</span>
                </label>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex gap-2 border-t border-[#e2ddd3] pt-3">
            <button type="button" onClick={() => setCheckedSteps(PROTOCOL_12_STEPS.map(() => true))} className="border border-[#d6d0c4] px-2.5 py-1 font-mono text-[11px] hover:border-[#1e3a5f]">
              Marcar todos (PREENCHIDO)
            </button>
            <button type="button" onClick={() => setCheckedSteps(PROTOCOL_12_STEPS.map(() => false))} className="border border-[#d6d0c4] px-2.5 py-1 font-mono text-[11px] hover:border-[#8c3b19]">
              Limpar todos
            </button>
          </div>
        </div>

        <div className="min-w-0 border border-[#e2ddd3] bg-white p-4 space-y-3 text-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2ddd3] pb-2">
            <h4 className="font-mono font-semibold uppercase text-[#1c1917]">
              Registro Estruturado de Evidência &amp; RAZOR_GATE
            </h4>
            <EpistemicMeta state={gateVerdict.effectiveState} extra={gateVerdict.operationalStatus} />
          </div>

          <div className="grid gap-2.5 sm:grid-cols-3">
            <label className="block font-medium text-[#1c1917]">
              Categoria da Proposição
              <select
                value={claimCategory}
                onChange={(e) => setClaimCategory(e.target.value as ClaimCategory)}
                className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 font-mono"
              >
                <option value="EMPÍRICO">EMPÍRICO</option>
                <option value="MATEMÁTICO">MATEMÁTICO</option>
                <option value="HISTÓRICO">HISTÓRICO</option>
                <option value="NORMATIVO">NORMATIVO</option>
              </select>
            </label>

            <label className="block font-medium text-[#1c1917]">
              Nível de Acesso à Fonte
              <select
                value={sourceAccessLevel}
                onChange={(e) => setSourceAccessLevel(e.target.value as SourceAccessLevel)}
                className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 font-mono"
              >
                <option value="NÃO_ACESSADA">NÃO_ACESSADA</option>
                <option value="LOCALIZADA">LOCALIZADA</option>
                <option value="ABERTA_PARCIAL">ABERTA_PARCIAL</option>
                <option value="ABERTA_SUFICIENTE">ABERTA_SUFICIENTE</option>
                <option value="ABERTA_INTEGRAL">ABERTA_INTEGRAL</option>
                <option value="INACESSÍVEL">INACESSÍVEL</option>
              </select>
            </label>

            <label className="block font-medium text-[#1c1917]">
              Estado Proposto (não auto-promovido)
              <select
                value={requestedTargetState}
                onChange={(e) => setRequestedTargetState(e.target.value as EpistemicState)}
                className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 font-mono"
              >
                <option value="OBSERVADO">OBSERVADO</option>
                <option value="CALCULADO">CALCULADO</option>
                <option value="ESTIMADO">ESTIMADO</option>
                <option value="NÃO_VERIFICADO">NÃO_VERIFICADO</option>
                <option value="CONFLITANTE">CONFLITANTE</option>
                <option value="INSUFICIENTE">INSUFICIENTE</option>
              </select>
            </label>
          </div>

          <label className="block font-medium text-[#1c1917]">
            Enunciado (Claim)
            <textarea rows={2} value={statement} onChange={(e) => setStatement(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2.5 py-1.5" />
          </label>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <label className="block font-medium text-[#1c1917]">
              Referente / Objeto
              <input type="text" value={referent} onChange={(e) => setReferent(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1" />
            </label>
            <label className="block font-medium text-[#1c1917]">
              Escopo e Limites
              <input type="text" value={scope} onChange={(e) => setScope(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1" />
            </label>
            <label className="block font-medium text-[#1c1917]">
              Fonte (ID) &amp; Versão/Hash
              <div className="mt-1 grid grid-cols-2 gap-1.5">
                <input type="text" value={sourceId} onChange={(e) => setSourceId(e.target.value)} placeholder="sourceId" className="border border-[#d6d0c4] px-2 py-1 font-mono" />
                <input type="text" value={sourceVersion} onChange={(e) => setSourceVersion(e.target.value)} placeholder="versão/SHA" className="border border-[#d6d0c4] px-2 py-1 font-mono" />
              </div>
            </label>
            <label className="block font-medium text-[#1c1917]">
              Localizador Exato (arquivo · seção · linha/pág.)
              <input type="text" value={locator} onChange={(e) => setLocator(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" />
            </label>
          </div>

          <label className="block font-medium text-[#1c1917]">
            Trecho / Âncora Efetivamente Lida (excerpt)
            <input type="text" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1" />
          </label>

          {sourceAccessLevel === 'INACESSÍVEL' ? (
            <div className="grid gap-2 sm:grid-cols-2 border border-[#e2ddd3] bg-[#faf7f1] p-2.5">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={accessAttempted} onChange={(e) => setAccessAttempted(e.target.checked)} className="accent-[#8c3b19]" />
                Tentativa de acesso efetivamente registrada
              </label>
              <input
                type="text"
                value={accessFailureReason}
                onChange={(e) => setAccessFailureReason(e.target.value)}
                placeholder="Motivo técnico (ex.: HTTP 403 / paywall)"
                className="border border-[#d6d0c4] bg-white px-2 py-1"
              />
            </div>
          ) : null}

          <div className="grid gap-2.5 sm:grid-cols-2">
            <label className="block font-medium text-[#1c1917]">
              Requisito de Corroboração
              <select
                value={corroborationRequirement}
                onChange={(e) => setCorroborationRequirement(e.target.value as CorroborationRequirement)}
                className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 font-mono"
              >
                <option value="FONTE_ÚNICA_LIMITADA">FONTE_ÚNICA_LIMITADA</option>
                <option value="MÚLTIPLAS_FONTES_INDEPENDENTES">MÚLTIPLAS_FONTES_INDEPENDENTES</option>
              </select>
            </label>
            <label className="block font-medium text-[#1c1917]">
              Status de Corroboração
              <select
                value={corroborationStatus}
                onChange={(e) => setCorroborationStatus(e.target.value as CorroborationStatus)}
                className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 font-mono"
              >
                <option value="FONTE_ÚNICA">FONTE_ÚNICA</option>
                <option value="MÚLTIPLAS_FONTES_DEPENDENTES">MÚLTIPLAS_FONTES_DEPENDENTES (mesmo tronco)</option>
                <option value="MÚLTIPLAS_FONTES_INDEPENDENTES">MÚLTIPLAS_FONTES_INDEPENDENTES</option>
                <option value="CORROBORAÇÃO_NÃO_AVALIADA">CORROBORAÇÃO_NÃO_AVALIADA</option>
              </select>
            </label>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={entailmentVerified} onChange={(e) => setEntailmentVerified(e.target.checked)} className="accent-[#1e3a5f]" /> Relação de suporte (entailment) verificada</label>
            <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={hasUnresolvedConflict} onChange={(e) => setHasUnresolvedConflict(e.target.checked)} className="accent-[#b91c1c]" /> Conflito não resolvido entre fontes</label>
            <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={upstreamBlocked} onChange={(e) => setUpstreamBlocked(e.target.checked)} className="accent-[#8c3b19]" /> Dependência upstream bloqueada</label>
            <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={consequentialDecision} onChange={(e) => setConsequentialDecision(e.target.checked)} className="accent-[#8c3b19]" /> Uso decisório consequencial (exige revisão humana)</label>
          </div>

          {/* Verificação específica por categoria */}
          {claimCategory === 'EMPÍRICO' ? (
            <div className="space-y-2 border-t border-[#e2ddd3] pt-2.5">
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="block font-medium text-[#1c1917]">
                  Falseador Operacional
                  <input type="text" value={falsifier} onChange={(e) => setFalsifier(e.target.value)} placeholder="O que refutaria empiricamente?" className="mt-1 w-full border border-[#d6d0c4] px-2 py-1" />
                </label>
                <label className="block font-medium text-[#1c1917]">
                  Status da Busca por Falseador
                  <select
                    value={falsifierSearchStatus}
                    onChange={(e) => setFalsifierSearchStatus(e.target.value as FalsifierSearchStatus)}
                    className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 font-mono"
                  >
                    <option value="NÃO_EXECUTADA">NÃO_EXECUTADA</option>
                    <option value="EXECUTADA_SEM_REFUTAÇÃO">EXECUTADA_SEM_REFUTAÇÃO</option>
                    <option value="EXECUTADA_REFUTADA">EXECUTADA_REFUTADA</option>
                  </select>
                </label>
              </div>
              <label className="block font-medium text-[#1c1917]">
                Hipótese Alternativa Concorrente
                <input type="text" value={altHyp} onChange={(e) => setAltHyp(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1" />
              </label>
            </div>
          ) : claimCategory === 'MATEMÁTICO' ? (
            <label className="block border-t border-[#e2ddd3] pt-2.5 font-medium text-[#1c1917]">
              Prova Formal / Derivação Analítica (categoria MATEMÁTICO não exige falseador empírico)
              <input type="text" value={formalProofOrDerivation} onChange={(e) => setFormalProofOrDerivation(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1" />
            </label>
          ) : claimCategory === 'HISTÓRICO' ? (
            <label className="block border-t border-[#e2ddd3] pt-2.5 font-medium text-[#1c1917]">
              Testemunho Filológico Primário &amp; Limite Anti-Anacronismo
              <input type="text" value={philologicalWitness} onChange={(e) => setPhilologicalWitness(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1" />
            </label>
          ) : (
            <label className="block border-t border-[#e2ddd3] pt-2.5 font-medium text-[#1c1917]">
              Critério Normativo / Institucional Explícito
              <input type="text" value={normativeCriterion} onChange={(e) => setNormativeCriterion(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1" />
            </label>
          )}

          {/* RAZOR_GATE comparativo */}
          <div className="space-y-2 border-t border-[#e2ddd3] pt-2.5">
            <div className="font-mono text-[11px] font-semibold uppercase text-[#57534e]">
              RAZOR_GATE — Parcimônia Condicional Comparativa
            </div>
            <div className="grid gap-1.5 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={hasSimplerCandidate} onChange={(e) => setHasSimplerCandidate(e.target.checked)} className="accent-[#8c3b19]" /> Existe hipótese concorrente mais simples</label>
              <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" disabled={!hasSimplerCandidate} checked={sameScopeAndTarget} onChange={(e) => setSameScopeAndTarget(e.target.checked)} className="accent-[#1e3a5f]" /> Mesmo escopo e alvo</label>
              <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" disabled={!hasSimplerCandidate} checked={simplerAdequacy} onChange={(e) => setSimplerAdequacy(e.target.checked)} className="accent-[#1e3a5f]" /> Adequação explicativa equivalente</label>
              <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" disabled={!hasSimplerCandidate} checked={simplerPerfEq} onChange={(e) => setSimplerPerfEq(e.target.checked)} className="accent-[#1e3a5f]" /> Desempenho equivalente ou superior</label>
            </div>
            {hasSimplerCandidate ? (
              <div className="grid gap-2 sm:grid-cols-2">
                <input type="text" value={assumptionsRemoved} onChange={(e) => setAssumptionsRemoved(e.target.value)} placeholder="Premissas removidas" className="border border-[#d6d0c4] px-2 py-1" />
                <input type="text" value={relevantLosses} onChange={(e) => setRelevantLosses(e.target.value)} placeholder="Perdas relevantes (se houver, NÃO simplificar)" className="border border-[#d6d0c4] px-2 py-1" />
              </div>
            ) : null}
          </div>

          <div className={`border p-3 space-y-1.5 ${gateVerdict.releaseAllowed ? 'border-[#166534] bg-[#f0fdf4]' : 'border-[#b91c1c] bg-[#fef2f2]'}`}>
            <div className="font-mono font-semibold uppercase">
              Veredito: {gateVerdict.releaseAllowed ? 'LIBERADO CONDICIONALMENTE (G = 1)' : 'BLOQUEADO FAIL-CLOSED (G = 0)'}
            </div>
            <p className="text-[#1c1917]">{gateVerdict.stateDerivationNote}</p>
            {gateVerdict.issueCodes.length > 0 ? (
              <div className="font-mono text-[11px] text-[#78716c]">
                Códigos: {gateVerdict.issueCodes.join(' · ')}
              </div>
            ) : null}
            {gateVerdict.reasons.length > 0 ? (
              <ul className="list-disc space-y-0.5 pl-4 text-[#991b1b]">
                {gateVerdict.reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            ) : null}
            <p className="border-t border-[#e2ddd3] pt-1.5 text-[#292524]">
              <strong>{gateVerdict.razorGateVerdict}:</strong> {gateVerdict.ockhamParsimonyNote}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
