import { useMemo, useState } from 'react';
import {
  evaluateQuadraticConfusion,
  evaluateConfusionMatrix,
  evaluateSensitivitySurface,
  evaluateAbstention,
  evaluateRobustMad,
  evaluateInfoChannel,
  type QuadraticCurveSummary,
  type CalcResult,
} from '../../math/lvcretivsMath';
import { LabMetaHeader } from './LabMetaHeader';
import { TherapeuticMeasurementPanel } from './TherapeuticMeasurementPanel';

// ---------------------------------------------------------------------------
// Lab (d) — Curva de Confusão Classificatória & Matriz Empírica Opcional
// ---------------------------------------------------------------------------

export function LabConfusionCurve() {
  const [tau, setTau] = useState(0.42);
  const [pi, setPi] = useState(0.58);
  const [wFP, setWFP] = useState(1);
  const [wFN, setWFN] = useState(1);

  // Modo opcional de Matriz Empírica
  const [vp, setVp] = useState(48);
  const [vn, setVn] = useState(28);
  const [fp, setFp] = useState(14);
  const [fn, setFn] = useState(10);

  const curveCalc = useMemo(
    () => evaluateQuadraticConfusion(tau, pi, wFP, wFN),
    [tau, pi, wFP, wFN]
  );

  const matrixCalc = useMemo(
    () => evaluateConfusionMatrix(vp, vn, fp, fn),
    [vp, vn, fp, fn]
  );

  const curveSamples = useMemo(() => {
    const taus = [0, 0.1, 0.2, 0.3, 0.4, 0.42, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0];
    return taus
      .map((t) => evaluateQuadraticConfusion(t, pi, wFP, wFN))
      .filter((res): res is { ok: true; value: QuadraticCurveSummary } => res.ok)
      .map((r) => r.value.point);
  }, [pi, wFP, wFN]);

  const reset = () => {
    setTau(0.42);
    setPi(0.58);
    setWFP(1);
    setWFN(1);
    setVp(48);
    setVn(28);
    setFp(14);
    setFn(10);
  };

  // Mapeamento SVG (x: 40..440, y: 20..180)
  const mapX = (t: number) => 40 + t * 400;
  const maxY = useMemo(() => {
    const maxR = Math.max(1, ...curveSamples.map((p) => p.weightedRisk), ...curveSamples.map((p) => p.totalConfusion));
    return Math.min(Math.max(0.8, maxR), Math.max(1, wFP, wFN));
  }, [curveSamples, wFP, wFN]);
  const mapY = (val: number) => 180 - Math.min(val / maxY, 1) * 155;

  const polylineTotal = curveSamples.map((p) => `${mapX(p.tau).toFixed(1)},${mapY(p.totalConfusion).toFixed(1)}`).join(' ');
  const polylineFp = curveSamples.map((p) => `${mapX(p.tau).toFixed(1)},${mapY(p.fpRateTotal).toFixed(1)}`).join(' ');
  const polylineFn = curveSamples.map((p) => `${mapX(p.tau).toFixed(1)},${mapY(p.fnRateTotal).toFixed(1)}`).join(' ');

  return (
    <section id="lab-d" aria-label="Laboratório D: Curva de confusão classificatória" className="scroll-mt-24">
      <LabMetaHeader
        labCode="d"
        title="Curva de Confusão Classificatória C(τ), Risco Ponderado e Matriz Empírica"
        provenance="SINTÉTICO"
        unit="Proporção do total N e risco esperado"
        assumptions="Modelo quadrático sintético FPR=(1−τ)², FNR=τ²; ambas as classes existem (0 < π < 1) e soma dos pesos > 0."
        formulaLatex={String.raw`C(\tau) = (1-\pi)(1-\tau)^2 + \pi\tau^2, \qquad \tau^* = 1-\pi, \qquad \tau_R^* = \frac{w_{FP}(1-\pi)}{w_{FP}(1-\pi)+w_{FN}\pi}`}
        substitutionText={
          curveCalc.ok
            ? `τ=${tau.toFixed(2)}, π=${pi.toFixed(2)}, w_FP=${wFP}, w_FN=${wFN} → C=${(curveCalc.value.point.totalConfusion * 100).toFixed(2)}% | C_min=${(curveCalc.value.minConfusion * 100).toFixed(2)}% em τ*=${curveCalc.value.optimalTauMinConfusion.toFixed(2)}`
            : 'Parâmetros inválidos bloqueados'
        }
        onReset={reset}
        errorMessage={!curveCalc.ok ? curveCalc.reason : !matrixCalc.ok ? matrixCalc.reason : null}
      />

      <div className="grid min-w-0 gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 lg:col-span-5">
          <div className="border border-[#e2ddd3] bg-white p-4 space-y-3">
            <h4 className="font-mono text-xs font-semibold uppercase text-[#57534e]">
              Parâmetros da Curva Quadrática
            </h4>
            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="conf-tau">Limiar de decisão τ</label>
                <span className="font-mono tabular-nums">{tau.toFixed(2)}</span>
              </div>
              <input id="conf-tau" type="range" min={0} max={1} step={0.02} value={tau} onChange={(e) => setTau(Number(e.target.value))} className="w-full accent-[#8c3b19]" />
            </div>
            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="conf-pi">Prevalência π = P(Y=1)</label>
                <span className="font-mono tabular-nums">{pi.toFixed(2)}</span>
              </div>
              <input id="conf-pi" type="range" min={0.05} max={0.95} step={0.01} value={pi} onChange={(e) => setPi(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label htmlFor="conf-wfp" className="block text-[#44403c]">Peso Custo FP (w_FP)</label>
                <input id="conf-wfp" type="number" min={0} step={0.5} value={wFP} onChange={(e) => setWFP(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" />
              </div>
              <div>
                <label htmlFor="conf-wfn" className="block text-[#44403c]">Peso Custo FN (w_FN)</label>
                <input id="conf-wfn" type="number" min={0} step={0.5} value={wFN} onChange={(e) => setWFN(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" />
              </div>
            </div>
          </div>

          <div className="border border-[#e2ddd3] bg-white p-4 space-y-3">
            <h4 className="font-mono text-xs font-semibold uppercase text-[#57534e]">
              Modo Matriz de Confusão em Limiar Fixo
            </h4>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <label>VP <input type="number" min={0} step={1} value={vp} onChange={(e) => setVp(Number(e.target.value))} className="mt-0.5 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
              <label>FP <input type="number" min={0} step={1} value={fp} onChange={(e) => setFp(Number(e.target.value))} className="mt-0.5 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
              <label>FN <input type="number" min={0} step={1} value={fn} onChange={(e) => setFn(Number(e.target.value))} className="mt-0.5 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
              <label>VN <input type="number" min={0} step={1} value={vn} onChange={(e) => setVn(Number(e.target.value))} className="mt-0.5 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
            </div>
            {matrixCalc.ok ? (
              <div className="grid grid-cols-2 gap-2 border-t border-[#e2ddd3] pt-2.5 font-mono text-[11px] tabular-nums text-[#292524]">
                <div>Erro C=(FP+FN)/N: {(matrixCalc.value.totalError * 100).toFixed(2)}%</div>
                <div>Balanceado: {(matrixCalc.value.balancedError * 100).toFixed(2)}%</div>
                <div>FP/N (global): {(matrixCalc.value.fpOverN * 100).toFixed(2)}%</div>
                <div>FPR = FP/(FP+VN): {(matrixCalc.value.fpr * 100).toFixed(2)}%</div>
                <div>FN/N (global): {(matrixCalc.value.fnOverN * 100).toFixed(2)}%</div>
                <div>FNR = FN/(FN+VP): {(matrixCalc.value.fnr * 100).toFixed(2)}%</div>
                <div>Precisão: {matrixCalc.value.precision !== null ? `${(matrixCalc.value.precision * 100).toFixed(2)}%` : 'Indef.'}</div>
                <div>Recall / F1: {(matrixCalc.value.recall * 100).toFixed(1)}% / {matrixCalc.value.f1 !== null ? matrixCalc.value.f1.toFixed(3) : 'Indef.'}</div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="min-w-0 space-y-4 lg:col-span-7">
          {curveCalc.ok ? (
            <div className="border border-[#e2ddd3] bg-white p-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono font-semibold uppercase text-[#1c1917]">
                  Curva de Erro C(τ) = FP/N + FN/N (vs. Risco Não Normalizado R(τ))
                </span>
                <span className="font-mono text-[#57534e]">
                  Bayes posterior p* = {curveCalc.value.bayesPosteriorThreshold.toFixed(3)} · Ótimo de escore sintético τ_R* = {curveCalc.value.optimalTauMinRisk.toFixed(3)}
                </span>
              </div>

              <p className="mb-3 border border-[#e2ddd3] bg-[#faf7f1] px-3 py-2 text-[11px] leading-relaxed text-[#57534e]">
                {curveCalc.value.semanticWarning}
              </p>

              <svg
                viewBox="0 0 470 215"
                role="img"
                aria-label="Gráfico da curva quadrática de confusão total, fração FP/N e fração FN/N"
                className="h-auto w-full bg-[#fbf9f5]"
              >
                <line x1="40" y1="180" x2="445" y2="180" stroke="#a8a29e" strokeWidth="1" />
                <line x1="40" y1="20" x2="40" y2="180" stroke="#a8a29e" strokeWidth="1" />
                <polyline fill="none" stroke="#1e3a5f" strokeWidth="1.8" strokeDasharray="4 3" points={polylineFp} />
                <polyline fill="none" stroke="#b45309" strokeWidth="1.8" strokeDasharray="2 2" points={polylineFn} />
                <polyline fill="none" stroke="#8c3b19" strokeWidth="2.8" points={polylineTotal} />

                {/* Marcador do limiar atual */}
                <line x1={mapX(tau)} y1="20" x2={mapX(tau)} y2="180" stroke="#1c1917" strokeWidth="1" strokeDasharray="3 3" />
                <circle cx={mapX(tau)} cy={mapY(curveCalc.value.point.totalConfusion)} r="5" fill="#8c3b19" />
                <circle cx={mapX(curveCalc.value.optimalTauMinConfusion)} cy={mapY(curveCalc.value.minConfusion)} r="4" fill="#166534" />

                <text x="40" y="198" className="font-mono text-[10px]" fill="#57534e">0.0</text>
                <text x="235" y="198" className="font-mono text-[10px]" fill="#57534e">τ = 0.5</text>
                <text x="430" y="198" className="font-mono text-[10px]" fill="#57534e">1.0</text>
                <text x="8" y="28" className="font-mono text-[10px]" fill="#57534e">{(maxY * 100).toFixed(0)}%</text>
                <text x="12" y="182" className="font-mono text-[10px]" fill="#57534e">0%</text>

                {/* Legenda */}
                <text x="65" y="16" className="font-mono text-[10px]" fill="#8c3b19">― C(τ) Total</text>
                <text x="165" y="16" className="font-mono text-[10px]" fill="#1e3a5f">--- FP/N</text>
                <text x="245" y="16" className="font-mono text-[10px]" fill="#b45309">··· FN/N</text>
                <text x="325" y="16" className="font-mono text-[10px]" fill="#166534">● Mínimo τ*</text>
              </svg>

              <div className="mt-3 max-h-52 overflow-auto border-t border-[#e2ddd3]">
                <table className="w-full min-w-[520px] border-collapse text-right text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono text-[#57534e]">
                      <th className="px-2 py-1.5 text-left">τ</th>
                      <th className="px-2 py-1.5">FP/N</th>
                      <th className="px-2 py-1.5">FPR</th>
                      <th className="px-2 py-1.5">FN/N</th>
                      <th className="px-2 py-1.5">FNR</th>
                      <th className="px-2 py-1.5">C(τ) Erro</th>
                      <th className="px-2 py-1.5">R(τ) Risco*</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e2ddd3]">
                    {[0, 0.2, 0.4, 0.42, 0.6, 0.8, 1.0].map((t) => {
                      const pt = evaluateQuadraticConfusion(t, pi, wFP, wFN);
                      if (!pt.ok) return null;
                      return (
                        <tr key={t} className={Math.abs(t - tau) < 0.015 ? 'bg-[#faf7f1] font-semibold' : ''}>
                          <td className="px-2 py-1 text-left font-mono">{t.toFixed(2)}</td>
                          <td className="px-2 py-1">{(pt.value.point.fpRateTotal * 100).toFixed(2)}%</td>
                          <td className="px-2 py-1 text-[#57534e]">{(pt.value.point.conditionalFpr * 100).toFixed(2)}%</td>
                          <td className="px-2 py-1">{(pt.value.point.fnRateTotal * 100).toFixed(2)}%</td>
                          <td className="px-2 py-1 text-[#57534e]">{(pt.value.point.conditionalFnr * 100).toFixed(2)}%</td>
                          <td className="px-2 py-1 text-[#8c3b19]">{(pt.value.point.totalConfusion * 100).toFixed(2)}%</td>
                          <td className="px-2 py-1 font-mono">{pt.value.point.weightedRisk.toPrecision(4)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-[11px] text-[#78716c]">
                *R(τ) = w_FP·(FP/N) + w_FN·(FN/N) é risco esperado não normalizado (escala depende das unidades de w_FP e w_FN), distinto da taxa de erro C(τ) ∈ [0,1].
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Lab (e) — Superfície de Sensibilidade & Abstenção Seletiva
// ---------------------------------------------------------------------------

export function LabSensitivityAbstention() {
  const [tau, setTau] = useState(0.41);
  const [lambda, setLambda] = useState(0.5);

  const [p, setP] = useState(0.2);
  const [a, setA] = useState(0.1);
  const [b, setB] = useState(0.8);

  const surf = useMemo(() => evaluateSensitivitySurface(tau, lambda), [tau, lambda]);
  const abst = useMemo(() => evaluateAbstention(p, a, b), [p, a, b]);

  const reset = () => {
    setTau(0.41);
    setLambda(0.5);
    setP(0.2);
    setA(0.1);
    setB(0.8);
  };

  return (
    <section id="lab-e" aria-label="Laboratório E: Superfície de sensibilidade e abstenção" className="scroll-mt-24">
      <LabMetaHeader
        labCode="e"
        title="Superfície de Sensibilidade C(τ, λ), Minimax e Abstenção Seletiva (Q vs. R_sel)"
        provenance="SINTÉTICO"
        unit="Taxa de erro e probabilidade condicional"
        assumptions="λ ∈ [0,1] parametriza cenário hipotético de perturbação estrutural (não é confundimento estimado)."
        formulaLatex={String.raw`C(\tau,\lambda) = 0{,}42(1-\tau)^2 + 0{,}58\tau^2 + 0{,}12\lambda\tau(1-\tau), \qquad Q = pa + (1-p)b, \quad R_{\text{sel}} = \frac{pa}{Q}`}
        substitutionText={
          surf.ok && abst.ok
            ? `C(${tau.toFixed(2)}, ${lambda.toFixed(2)})=${(surf.value.surfaceValue * 100).toFixed(2)}% (ótimo τ*=${surf.value.optimalTauForLambda.toFixed(4)}) | Q=${(abst.value.coverage * 100).toFixed(1)}%, R_sel=${(abst.value.selectiveRisk * 100).toFixed(2)}%`
            : 'Parâmetro inválido ou cobertura nula bloqueada'
        }
        onReset={reset}
        errorMessage={!surf.ok ? surf.reason : !abst.ok ? abst.reason : null}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <div className="border border-[#e2ddd3] bg-white p-4 space-y-3">
          <h4 className="font-mono text-xs font-semibold uppercase text-[#57534e]">
            Superfície de Sensibilidade C(τ, λ) e Critério Minimax
          </h4>
          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="surf-tau">Limiar τ</label>
              <span className="font-mono tabular-nums">{tau.toFixed(2)}</span>
            </div>
            <input id="surf-tau" type="range" min={0} max={1} step={0.01} value={tau} onChange={(e) => setTau(Number(e.target.value))} className="w-full accent-[#8c3b19]" />
          </div>
          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="surf-lambda">Perturbação hipotética λ ∈ [0, 1]</label>
              <span className="font-mono tabular-nums">{lambda.toFixed(2)}</span>
            </div>
            <input id="surf-lambda" type="range" min={0} max={1} step={0.05} value={lambda} onChange={(e) => setLambda(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </div>
          {surf.ok ? (
            <dl className="grid grid-cols-2 gap-2 border-t border-[#e2ddd3] pt-3 text-xs tabular-nums">
              <div>
                <dt className="text-[#78716c]">C(τ, λ) atual</dt>
                <dd className="font-mono font-semibold text-[#8c3b19]">{(surf.value.surfaceValue * 100).toFixed(3)}%</dd>
              </div>
              <div>
                <dt className="text-[#78716c]">τ* ótimo em λ={lambda.toFixed(2)}</dt>
                <dd className="font-mono font-semibold text-[#1e3a5f]">{surf.value.optimalTauForLambda.toFixed(4)}</dd>
              </div>
              <div>
                <dt className="text-[#78716c]">Minimax (pior caso λ=1)</dt>
                <dd className="font-mono font-semibold">τ={surf.value.minimaxTau.toFixed(4)} (9/22)</dd>
              </div>
              <div>
                <dt className="text-[#78716c]">Erro Minimax</dt>
                <dd className="font-mono font-semibold">{(surf.value.minimaxWorstCase * 100).toFixed(3)}%</dd>
              </div>
            </dl>
          ) : null}
        </div>

        <div className="border border-[#e2ddd3] bg-white p-4 space-y-3">
          <h4 className="font-mono text-xs font-semibold uppercase text-[#57534e]">
            Seletor com Abstenção (Cobertura Q vs. Risco Seletivo R_sel)
          </h4>
          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <label>p = P(erro) <input type="number" min={0} max={1} step={0.05} value={p} onChange={(e) => setP(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
            <label>a = P(G|erro) <input type="number" min={0} max={1} step={0.05} value={a} onChange={(e) => setA(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
            <label>b = P(G|acerto) <input type="number" min={0} max={1} step={0.05} value={b} onChange={(e) => setB(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
          </div>
          {abst.ok ? (
            <div className="space-y-2 border-t border-[#e2ddd3] pt-3 text-xs tabular-nums">
              <div className="flex justify-between">
                <span>Cobertura Q = P(classificado)</span>
                <span className="font-mono font-semibold text-[#1e3a5f]">{(abst.value.coverage * 100).toFixed(2)}%</span>
              </div>
              <div className="flex justify-between">
                <span>Taxa de Abstenção (1 − Q)</span>
                <span className="font-mono">{((1 - abst.value.coverage) * 100).toFixed(2)}%</span>
              </div>
              <div className="flex justify-between">
                <span>Risco Seletivo R_sel = P(erro | classificado)</span>
                <span className="font-mono font-semibold text-[#8c3b19]">{(abst.value.selectiveRisk * 100).toFixed(2)}%</span>
              </div>
              <p className="pt-1 text-[#44403c]">
                {abst.value.improvesOverBase
                  ? 'R_sel < p (pois a < b): a regra de abstenção filtra erros melhor do que seleção aleatória.'
                  : 'R_sel ≥ p: a abstenção não reduz o risco relativo aos casos classificados.'}
              </p>
            </div>
          ) : null}
        </div>
      </div>
      <TherapeuticMeasurementPanel />
    </section>
  );
}

// ---------------------------------------------------------------------------
// Lab (f) — Resíduos e Escore Robusto MAD
// ---------------------------------------------------------------------------

export function LabRobustMad() {
  const [rawObs, setRawObs] = useState('10, 11, 10.5, 9.8, 10.2, 18.4, 10.1');
  const [rawPred, setRawPred] = useState('10, 10, 10, 10, 10, 10, 10');
  const [threshold, setThreshold] = useState(3);

  const parsed = useMemo(() => {
    const obs = rawObs.split(/[\s,;]+/).filter(Boolean).map(Number);
    const pred = rawPred.split(/[\s,;]+/).filter(Boolean).map(Number);
    return { obs, pred };
  }, [rawObs, rawPred]);

  const calc = useMemo<ReturnType<typeof evaluateRobustMad>>(() => {
    if (parsed.obs.length !== parsed.pred.length) {
      return {
        ok: false,
        code: 'LENGTH_MISMATCH',
        reason: `Vetores X (${parsed.obs.length}) e X̂ (${parsed.pred.length}) precisam ter o mesmo tamanho.`,
      };
    }
    const residuals = parsed.obs.map((x, i) => x - parsed.pred[i]);
    return evaluateRobustMad(residuals);
  }, [parsed]);

  const flaggedCount = useMemo(
    () => (calc.ok ? calc.value.items.filter((it) => it.robustZ >= threshold).length : 0),
    [calc, threshold]
  );

  const reset = () => {
    setRawObs('10, 11, 10.5, 9.8, 10.2, 18.4, 10.1');
    setRawPred('10, 10, 10, 10, 10, 10, 10');
    setThreshold(3);
  };

  return (
    <section id="lab-f" aria-label="Laboratório F: Resíduos e escore robusto MAD" className="scroll-mt-24">
      <LabMetaHeader
        labCode="f"
        title="Clinâmen Analítico (Resíduo δ = X − X̂) e Escore Robusto via MAD"
        provenance="SINTÉTICO"
        unit="Desvios normalizados (constante 1,4826)"
        assumptions="Modelo de referência X̂ ajustado previamente; constante 1,4826 aproxima desvio padrão sob normalidade; MAD = 0 bloqueia cálculo."
        formulaLatex={String.raw`\delta_i = X_i - \widehat{X}_i, \qquad \text{MAD} = \operatorname{mediana}(|\delta - \operatorname{mediana}(\delta)|), \qquad S_i = \frac{|\delta_i - \operatorname{mediana}(\delta)|}{1{,}4826 \cdot \text{MAD}}`}
        substitutionText={
          calc.ok
            ? `n=${calc.value.n} | mediana(δ)=${calc.value.median.toFixed(3)} | MAD=${calc.value.mad.toFixed(3)} | anomalias S≥${threshold}: ${flaggedCount}`
            : 'MAD = 0 ou vetores inválidos'
        }
        onReset={reset}
        errorMessage={!calc.ok ? calc.reason : null}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" onClick={reset} className="border border-[#d6d0c4] bg-white px-3 py-1.5 text-xs hover:border-[#8c3b19]">
          Exemplo com 1 desvio extremo (18.4)
        </button>
        <button
          type="button"
          onClick={() => {
            setRawObs('5, 5, 5, 5, 5');
            setRawPred('5, 5, 5, 5, 5');
          }}
          className="border border-[#d6d0c4] bg-white px-3 py-1.5 text-xs text-[#8c3b19] hover:border-[#8c3b19]"
        >
          Testar caso degenerado MAD = 0 (bloqueio fail-closed)
        </button>
      </div>

      <div className="grid min-w-0 gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-3 border border-[#e2ddd3] bg-white p-4 text-xs lg:col-span-5">
          <label className="block font-medium text-[#1c1917]">
            Valores Observados X (separados por vírgula)
            <input type="text" value={rawObs} onChange={(e) => setRawObs(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2.5 py-1.5 font-mono" />
          </label>
          <label className="block font-medium text-[#1c1917]">
            Valores Previstos X̂ (referência congelada)
            <input type="text" value={rawPred} onChange={(e) => setRawPred(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2.5 py-1.5 font-mono" />
          </label>
          <label className="block font-medium text-[#1c1917]">
            Limiar de sinalização S ≥ {threshold}
            <input type="range" min={1} max={6} step={0.5} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="mt-1 w-full accent-[#8c3b19]" />
          </label>
          <p className="text-[#57534e]">
            Nota LVCRETIVS: um resíduo sinalizado δ não identifica se a origem é erro de instrumento M, mudança legítima ou confundidor omitido.
          </p>
        </div>

        <div className="min-w-0 lg:col-span-7">
          {calc.ok ? (
            <div className="overflow-x-auto border border-[#e2ddd3] bg-white p-4">
              <table className="w-full border-collapse text-right text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono text-[#57534e]">
                    <th className="px-2.5 py-2 text-left">Índice i</th>
                    <th className="px-2.5 py-2">Resíduo δ_i</th>
                    <th className="px-2.5 py-2">Escore Robusto S_i</th>
                    <th className="px-2.5 py-2 text-left">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3]">
                  {calc.value.items.map((item) => {
                    const flagged = item.robustZ >= threshold;
                    return (
                      <tr key={item.index} className={flagged ? 'bg-[#fef2f2]' : ''}>
                        <td className="px-2.5 py-1.5 text-left font-mono">#{item.index + 1}</td>
                        <td className="px-2.5 py-1.5">{item.value.toFixed(3)}</td>
                        <td className="px-2.5 py-1.5 font-mono font-semibold">{item.robustZ.toFixed(3)}</td>
                        <td className={`px-2.5 py-1.5 text-left font-mono text-[11px] ${flagged ? 'font-semibold text-[#b91c1c]' : 'text-[#57534e]'}`}>
                          {flagged ? 'ANOMALIA_CANDIDATA' : 'REGULARIDADE'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Lab (g) — Canal de Informação (Torre de Lucrécio & Shannon)
// ---------------------------------------------------------------------------

export function LabInfoChannel() {
  const [pQ, setPQ] = useState(0.5);
  const [kQQ, setKQQ] = useState(0.2); // K(Q|Q) = 1/5
  const [kRQ, setKRQ] = useState(0.8); // K(R|Q) = 4/5
  const [kQR, setKQR] = useState(0.0); // K(Q|R) = 0
  const [kRR, setKRR] = useState(1.0); // K(R|R) = 1

  const calc = useMemo<CalcResult<ReturnType<typeof evaluateInfoChannel> extends CalcResult<infer T> ? T : never>>(() => {
    const row1Sum = kQQ + kRQ;
    const row2Sum = kQR + kRR;
    if (
      !Number.isFinite(row1Sum) ||
      !Number.isFinite(row2Sum) ||
      Math.abs(row1Sum - 1) > 1e-6 ||
      Math.abs(row2Sum - 1) > 1e-6
    ) {
      return {
        ok: false,
        code: 'STOCHASTIC_MATRIX_ROW_SUM',
        reason: 'Indefinido: cada linha do canal estocástico K(y|x) deve somar exatamente 1.0.',
      };
    }
    return evaluateInfoChannel(pQ, kQQ, kRR);
  }, [pQ, kQQ, kRQ, kQR, kRR]);

  const applyPreset = (name: 'torre' | 'identidade' | 'colapso') => {
    setPQ(0.5);
    if (name === 'torre') {
      setKQQ(0.2); setKRQ(0.8); setKQR(0.0); setKRR(1.0);
    } else if (name === 'identidade') {
      setKQQ(1.0); setKRQ(0.0); setKQR(0.0); setKRR(1.0);
    } else {
      setKQQ(0.0); setKRQ(1.0); setKQR(0.0); setKRR(1.0);
    }
  };

  return (
    <section id="lab-g" aria-label="Laboratório G: Canal de informação de Shannon" className="scroll-mt-24">
      <LabMetaHeader
        labCode="g"
        title="Canal Discreto de Informação de Shannon: Torre Quadrada vs. Redonda (R01)"
        provenance="SINTÉTICO"
        unit="bits por símbolo (logaritmo base 2)"
        assumptions="Alfabeto binário {Q, R}; cada linha de transição K(y|x) deve ser estocástica (soma exata 1) e p(Q) ∈ [0, 1]."
        formulaLatex={String.raw`I(X;Y) = H(X) - H(X\mid Y) = H(Y) - H(Y\mid X)`}
        substitutionText={
          calc.ok
            ? `H(X)=${calc.value.hX.toFixed(6)} bit | H(X|Y)=${calc.value.hXGivenY.toFixed(6)} bit | I(X;Y)=${calc.value.mutualInformation.toFixed(6)} bit`
            : 'Matriz de transição inválida (linhas não somam 1)'
        }
        onReset={() => applyPreset('torre')}
        errorMessage={!calc.ok ? calc.reason : null}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => applyPreset('torre')} className="border border-[#d6d0c4] bg-white px-3 py-1.5 text-xs hover:border-[#8c3b19]">
          Torre R01 (I ≈ 0.108032 bit)
        </button>
        <button type="button" onClick={() => applyPreset('identidade')} className="border border-[#d6d0c4] bg-white px-3 py-1.5 text-xs hover:border-[#1e3a5f]">
          Canal Identidade (I = 1.000000 bit)
        </button>
        <button type="button" onClick={() => applyPreset('colapso')} className="border border-[#d6d0c4] bg-white px-3 py-1.5 text-xs hover:border-[#b91c1c]">
          Colapso Constante (Y=R sempre, I = 0 bit)
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="border border-[#e2ddd3] bg-white p-4 space-y-3 text-xs">
          <div>
            <div className="flex justify-between">
              <label htmlFor="chan-pq">Probabilidade prévia p(X=Q)</label>
              <span className="font-mono tabular-nums">p(Q)={pQ.toFixed(2)} · p(R)={(1 - pQ).toFixed(2)}</span>
            </div>
            <input id="chan-pq" type="range" min={0} max={1} step={0.05} value={pQ} onChange={(e) => setPQ(Number(e.target.value))} className="mt-1 w-full accent-[#1e3a5f]" />
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-[#e2ddd3] pt-3">
            <label>K(Q | X=Q) <input type="number" min={0} max={1} step={0.1} value={kQQ} onChange={(e) => { const v = Number(e.target.value); setKQQ(v); setKRQ(Number((1 - v).toFixed(4))); }} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
            <label>K(R | X=Q) <input type="number" min={0} max={1} step={0.1} value={kRQ} onChange={(e) => setKRQ(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
            <label>K(Q | X=R) <input type="number" min={0} max={1} step={0.1} value={kQR} onChange={(e) => { const v = Number(e.target.value); setKQR(v); setKRR(Number((1 - v).toFixed(4))); }} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
            <label>K(R | X=R) <input type="number" min={0} max={1} step={0.1} value={kRR} onChange={(e) => setKRR(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
          </div>
        </div>

        <div className="border border-[#e2ddd3] bg-white p-4">
          {calc.ok ? (
            <table className="w-full border-collapse text-left text-xs tabular-nums">
              <caption className="border-b border-[#e2ddd3] pb-2 text-left font-mono font-semibold uppercase text-[#1c1917]">
                Decomposição Entrópica (bits)
              </caption>
              <tbody className="divide-y divide-[#e2ddd3]">
                <tr><td className="py-1.5">H(X) — Entropia da fonte</td><td className="py-1.5 text-right font-mono">{calc.value.hX.toFixed(6)}</td></tr>
                <tr><td className="py-1.5">H(X | Y) — Equivocação residual</td><td className="py-1.5 text-right font-mono">{calc.value.hXGivenY.toFixed(6)}</td></tr>
                <tr><td className="py-1.5">H(Y) — Entropia registrada</td><td className="py-1.5 text-right font-mono">{calc.value.hY.toFixed(6)}</td></tr>
                <tr><td className="py-1.5">H(Y | X) — Ruído de canal</td><td className="py-1.5 text-right font-mono">{calc.value.hYGivenX.toFixed(6)}</td></tr>
                <tr className="bg-[#faf7f1] font-semibold">
                  <td className="py-2 text-[#1e3a5f]">I(X; Y) — Informação Mútua</td>
                  <td className="py-2 text-right font-mono text-[#1e3a5f]">{calc.value.mutualInformation.toFixed(6)}</td>
                </tr>
              </tbody>
            </table>
          ) : null}
        </div>
      </div>
    </section>
  );
}
