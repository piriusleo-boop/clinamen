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
import { MathFormula } from '../MathFormula';
import { TherapeuticMeasurementPanel } from './TherapeuticMeasurementPanel';

// ---------------------------------------------------------------------------
// Lab (d) — Curva de confusão classificatória (§12), minimização (§13) e matriz
// ---------------------------------------------------------------------------

export function LabConfusionCurve() {
  const [tau, setTau] = useState(0.42);
  const [pi, setPi] = useState(0.58);
  const [wFP, setWFP] = useState(1);
  const [wFN, setWFN] = useState(1);

  // Matriz de confusão em limiar fixo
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

  // Mapeamento SVG (x: 48..440, y: 26..176)
  const mapX = (t: number) => 48 + t * 392;
  const maxY = useMemo(() => {
    const maxR = Math.max(1, ...curveSamples.map((p) => p.weightedRisk), ...curveSamples.map((p) => p.totalConfusion));
    return Math.min(Math.max(0.8, maxR), Math.max(1, wFP, wFN));
  }, [curveSamples, wFP, wFN]);
  const mapY = (val: number) => 176 - Math.min(val / maxY, 1) * 144;

  const polylineTotal = curveSamples.map((p) => `${mapX(p.tau).toFixed(1)},${mapY(p.totalConfusion).toFixed(1)}`).join(' ');
  const polylineFp = curveSamples.map((p) => `${mapX(p.tau).toFixed(1)},${mapY(p.fpRateTotal).toFixed(1)}`).join(' ');
  const polylineFn = curveSamples.map((p) => `${mapX(p.tau).toFixed(1)},${mapY(p.fnRateTotal).toFixed(1)}`).join(' ');

  return (
    <section id="lab-d" aria-label="Laboratório D: Curva de confusão classificatória e minimização" className="scroll-mt-24">
      <LabMetaHeader
        labCode="d"
        title="Curva de confusão classificatória, minimização matemática e matriz empírica"
        problemStatement="Avalia como a taxa total de erros classificatórios varia em função do limiar de decisão, separando falsos positivos, falsos negativos e efeito da prevalência."
        provenance="SINTÉTICO"
        unit="Proporção do total de casos N (%) e risco ponderado esperado"
        assumptions="Requer presença de ambas as classes (0 < π < 1 e N > 0) e pesos não negativos com soma positiva. Na ausência de observações de uma classe, FPR ou FNR permanecem indefinidas."
        formulaLatex={String.raw`C(\tau) = \frac{FP(\tau) + FN(\tau)}{N} = (1-\pi)\,\text{FPR}(\tau) + \pi\,\text{FNR}(\tau)`}
        notations={[
          { symbol: 'τ', meaning: 'limiar de decisão adotado para classificar um caso como positivo' },
          { symbol: 'FP(τ), FN(τ)', meaning: 'número de falsos positivos e falsos negativos sob o limiar τ' },
          { symbol: 'N', meaning: 'número total de observações classificadas (VP + VN + FP + FN)' },
          { symbol: 'π', meaning: 'prevalência da classe positiva na população ou amostra analisada' },
          { symbol: 'FPR(τ), FNR(τ)', meaning: 'taxa de falsos positivos e taxa de falsos negativos condicionadas às classes reais' },
        ]}
        substitutionText={
          curveCalc.ok
            ? `τ = ${tau.toFixed(2)}, π = ${pi.toFixed(2)}, w_FP = ${wFP}, w_FN = ${wFN} → C(τ) = ${(curveCalc.value.point.totalConfusion * 100).toFixed(2)}% | Mínimo C* = ${(curveCalc.value.minConfusion * 100).toFixed(2)}% em τ* = ${curveCalc.value.optimalTauMinConfusion.toFixed(2)}`
            : 'Parâmetros fora do domínio válido — cálculo não realizado'
        }
        onReset={reset}
        errorMessage={!curveCalc.ok ? curveCalc.reason : !matrixCalc.ok ? matrixCalc.reason : null}
        limits="O modelo quadrático abaixo é estritamente didático e ilustrativo; em estudos empíricos reais, FPR(τ) e FNR(τ) precisam ser estimadas a partir de dados validados."
      />

      {/* Demonstração didática explícita de minimização matemática da confusão (§13) */}
      <div className="mb-[21px] border border-[#D8D0C0] bg-[#F6F3EB] p-[16px]">
        <div className="mb-[8px] flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D8D0C0] pb-[8px]">
          <h4 className="font-serif text-[20px] font-semibold text-[#192E40]">
            Modelo didático de minimização matemática da confusão
          </h4>
          <span className="text-xs font-medium text-[#80521E]">
            Exemplo ilustrativo analítico (não constitui lei empírica universal)
          </span>
        </div>
        <MathFormula
          latex={String.raw`\begin{aligned} C(\tau) &= 0{,}42(1-\tau)^2 + 0{,}58\tau^2 = \tau^2 - 0{,}84\tau + 0{,}42 \\ C'(\tau) &= 2\tau - 0{,}84 = 0 \implies \tau^* = 0{,}42 \\ C''(\tau) &= 2 > 0 \quad (\text{mínimo global estrito}) \\ C(0{,}42) &= 0{,}42(0{,}58)^2 + 0{,}58(0{,}42)^2 = 0{,}2436 = 24{,}36\% \end{aligned}`}
          explanation="Com prevalência π = 0,58 (logo 1 − π = 0,42) e funções ilustrativas FPR(τ) = (1 − τ)² e FNR(τ) = τ², a expansão algébrica reduz a função de confusão total a um polinômio quadrático convexo. Igualando a primeira derivada a zero obtém-se o ponto crítico τ* = 0,42; como a segunda derivada é estritamente positiva (C''(τ) = 2 > 0), confirma-se que τ* = 0,42 é o ponto de mínimo global, resultando em confusão mínima de 24,36%."
          limits="Quando os custos de falsos positivos e falsos negativos são assimétricos (w_FP ≠ w_FN), o limiar que minimiza o risco esperado difere do limiar que minimiza a taxa simples de erro C(τ)."
        />
      </div>

      <div className="grid min-w-0 gap-[21px] lg:grid-cols-12">
        <div className="min-w-0 space-y-[16px] lg:col-span-5">
          <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-[16px] space-y-[13px]">
            <h4 className="text-xs font-semibold text-[#29465B]">
              Parâmetros do modelo didático quadrático
            </h4>
            <div>
              <div className="flex justify-between text-xs text-[#252A2D]">
                <label htmlFor="conf-tau">Limiar de decisão (τ)</label>
                <span className="font-semibold text-[#192E40] tabular-nums">{tau.toFixed(2)}</span>
              </div>
              <input id="conf-tau" type="range" min={0} max={1} step={0.02} value={tau} onChange={(e) => setTau(Number(e.target.value))} className="w-full accent-[#192E40]" />
            </div>
            <div>
              <div className="flex justify-between text-xs text-[#252A2D]">
                <label htmlFor="conf-pi">Prevalência da classe positiva (π)</label>
                <span className="font-semibold text-[#192E40] tabular-nums">{pi.toFixed(2)}</span>
              </div>
              <input id="conf-pi" type="range" min={0.05} max={0.95} step={0.01} value={pi} onChange={(e) => setPi(Number(e.target.value))} className="w-full accent-[#29465B]" />
            </div>
            <div className="grid grid-cols-2 gap-[13px] text-xs">
              <div>
                <label htmlFor="conf-wfp" className="block text-[#252A2D]">Peso de custo de falso positivo</label>
                <input id="conf-wfp" type="number" min={0} step={0.5} value={wFP} onChange={(e) => setWFP(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1 tabular-nums" />
              </div>
              <div>
                <label htmlFor="conf-wfn" className="block text-[#252A2D]">Peso de custo de falso negativo</label>
                <input id="conf-wfn" type="number" min={0} step={0.5} value={wFN} onChange={(e) => setWFN(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1 tabular-nums" />
              </div>
            </div>
          </div>

          <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-[16px] space-y-[13px]">
            <h4 className="text-xs font-semibold text-[#29465B]">
              Matriz de confusão em limiar fixo (contagens observadas)
            </h4>
            <div className="grid grid-cols-2 gap-[10px] text-xs text-[#252A2D]">
              <label>Verdadeiros positivos (VP) <input type="number" min={0} step={1} value={vp} onChange={(e) => setVp(Number(e.target.value))} className="mt-0.5 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1 tabular-nums" /></label>
              <label>Falsos positivos (FP) <input type="number" min={0} step={1} value={fp} onChange={(e) => setFp(Number(e.target.value))} className="mt-0.5 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1 tabular-nums" /></label>
              <label>Falsos negativos (FN) <input type="number" min={0} step={1} value={fn} onChange={(e) => setFn(Number(e.target.value))} className="mt-0.5 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1 tabular-nums" /></label>
              <label>Verdadeiros negativos (VN) <input type="number" min={0} step={1} value={vn} onChange={(e) => setVn(Number(e.target.value))} className="mt-0.5 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1 tabular-nums" /></label>
            </div>
            {matrixCalc.ok ? (
              <div className="grid grid-cols-2 gap-2 border-t border-[#D8D0C0] pt-[10px] text-[11px] tabular-nums text-[#252A2D]">
                <div>Erro total (FP + FN)/N: <strong className="text-[#192E40]">{(matrixCalc.value.totalError * 100).toFixed(2)}%</strong></div>
                <div>Erro balanceado: <strong className="text-[#192E40]">{(matrixCalc.value.balancedError * 100).toFixed(2)}%</strong></div>
                <div>Proporção FP/N: {(matrixCalc.value.fpOverN * 100).toFixed(2)}%</div>
                <div>Taxa FPR = FP/(FP + VN): {(matrixCalc.value.fpr * 100).toFixed(2)}%</div>
                <div>Proporção FN/N: {(matrixCalc.value.fnOverN * 100).toFixed(2)}%</div>
                <div>Taxa FNR = FN/(FN + VP): {(matrixCalc.value.fnr * 100).toFixed(2)}%</div>
                <div>Precisão: {matrixCalc.value.precision !== null ? `${(matrixCalc.value.precision * 100).toFixed(2)}%` : 'Indefinida'}</div>
                <div>Sensibilidade / F1: {(matrixCalc.value.recall * 100).toFixed(1)}% / {matrixCalc.value.f1 !== null ? matrixCalc.value.f1.toFixed(3) : 'Indefinida'}</div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="min-w-0 space-y-[16px] lg:col-span-7">
          {curveCalc.ok ? (
            <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-[16px]">
              <div className="mb-[8px] flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#192E40]">
                  Curva de erro classificatório C(τ) em função do limiar de decisão
                </span>
                <span className="text-[#52616A] tabular-nums">
                  Limiar posterior de Bayes p* = {curveCalc.value.bayesPosteriorThreshold.toFixed(3)} · Ótimo de risco ponderado τ_R* = {curveCalc.value.optimalTauMinRisk.toFixed(3)}
                </span>
              </div>

              <p className="mb-[13px] border border-[#D8D0C0] bg-[#F6F3EB] px-[13px] py-[8px] text-[11px] leading-relaxed text-[#52616A]">
                {curveCalc.value.semanticWarning}
              </p>

              <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-[10px]">
                <div className="mb-[6px] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#52616A]">
                  <span className="font-semibold text-[#192E40]">
                    Evolução de C(τ), FP/N e FN/N (série sintética didática)
                  </span>
                  <span>Unidades: proporção (%) no eixo vertical · limiar τ ∈ [0, 1] no eixo horizontal</span>
                </div>
                <svg
                  viewBox="0 0 470 222"
                  role="img"
                  aria-label="Gráfico da curva de confusão total C(τ), fração FP/N e fração FN/N com marcação do mínimo τ*"
                  className="h-auto w-full"
                >
                  {/* Grade discreta horizontal em pedra clara */}
                  {[0.25, 0.5, 0.75, 1].map((frac) => {
                    const gy = 176 - frac * 144;
                    return (
                      <line
                        key={frac}
                        x1="48"
                        y1={gy}
                        x2="445"
                        y2={gy}
                        stroke="#D8D0C0"
                        strokeWidth="0.75"
                      />
                    );
                  })}

                  {/* Eixos em grafite mineral */}
                  <line x1="48" y1="176" x2="445" y2="176" stroke="#252A2D" strokeWidth="1" />
                  <line x1="48" y1="26" x2="48" y2="176" stroke="#252A2D" strokeWidth="1" />

                  {/* Linha vertical discreta em bronze escuro (#80683C) marcando o limiar mínimo ótimo τ* (§25) */}
                  <line
                    x1={mapX(curveCalc.value.optimalTauMinConfusion)}
                    y1="26"
                    x2={mapX(curveCalc.value.optimalTauMinConfusion)}
                    y2="176"
                    stroke="#80683C"
                    strokeWidth="1.5"
                    strokeDasharray="4 2"
                  />
                  <text
                    x={Math.min(395, Math.max(72, mapX(curveCalc.value.optimalTauMinConfusion) + 5))}
                    y="38"
                    className="text-[9.5px] font-semibold tabular-nums"
                    fill="#80683C"
                  >
                    τ* = {curveCalc.value.optimalTauMinConfusion.toFixed(2)} ({(curveCalc.value.minConfusion * 100).toFixed(2)}%)
                  </text>

                  {/* Séries científicas padronizadas: #192E40 principal, #8A4935 comparativa, #365B49 secundária (§24) */}
                  <polyline fill="none" stroke="#8A4935" strokeWidth="1.8" strokeDasharray="5 3" points={polylineFp} />
                  <polyline fill="none" stroke="#365B49" strokeWidth="1.8" strokeDasharray="2 2" points={polylineFn} />
                  <polyline fill="none" stroke="#192E40" strokeWidth="2.6" points={polylineTotal} />

                  {/* Marcador do limiar atual (linha de referência em grafite mineral) */}
                  <line x1={mapX(tau)} y1="26" x2={mapX(tau)} y2="176" stroke="#252A2D" strokeWidth="1" strokeDasharray="3 3" />
                  <circle cx={mapX(tau)} cy={mapY(curveCalc.value.point.totalConfusion)} r="4.8" fill="#192E40" stroke="#FFFEFA" strokeWidth="1.2" />
                  <circle cx={mapX(curveCalc.value.optimalTauMinConfusion)} cy={mapY(curveCalc.value.minConfusion)} r="4.2" fill="#80683C" stroke="#FFFEFA" strokeWidth="1.2" />

                  <text x="48" y="192" className="text-[10px]" fill="#52616A">0,0</text>
                  <text x="235" y="192" className="text-[10px]" fill="#52616A">0,5</text>
                  <text x="428" y="192" className="text-[10px]" fill="#52616A">1,0</text>
                  <text x="245" y="212" textAnchor="middle" className="text-[10px] font-medium" fill="#252A2D">
                    Limiar de decisão (τ)
                  </text>
                  <text x="6" y="34" className="text-[10px]" fill="#52616A">{(maxY * 100).toFixed(0)}%</text>
                  <text x="16" y="178" className="text-[10px]" fill="#52616A">0%</text>

                  {/* Legenda */}
                  <text x="52" y="16" className="text-[10px] font-semibold" fill="#192E40">― C(τ) Erro total</text>
                  <text x="155" y="16" className="text-[10px] font-medium" fill="#8A4935">--- FP/N</text>
                  <text x="225" y="16" className="text-[10px] font-medium" fill="#365B49">··· FN/N</text>
                  <text x="295" y="16" className="text-[10px] font-semibold" fill="#80683C">│ Mínimo τ*</text>
                </svg>
              </div>

              <div className="mt-[13px] max-h-52 overflow-auto border-t border-[#D8D0C0]">
                <table className="w-full min-w-[520px] border-collapse text-right text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-[#D8D0C0] bg-[#E9E3D5] font-semibold text-[#192E40]">
                      <th className="px-2 py-1.5 text-left">Limiar τ</th>
                      <th className="px-2 py-1.5">FP/N</th>
                      <th className="px-2 py-1.5">FPR</th>
                      <th className="px-2 py-1.5">FN/N</th>
                      <th className="px-2 py-1.5">FNR</th>
                      <th className="px-2 py-1.5">C(τ) Erro total</th>
                      <th className="px-2 py-1.5">R(τ) Risco*</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D8D0C0]">
                    {[0, 0.2, 0.4, 0.42, 0.6, 0.8, 1.0].map((t) => {
                      const pt = evaluateQuadraticConfusion(t, pi, wFP, wFN);
                      if (!pt.ok) return null;
                      return (
                        <tr key={t} className={Math.abs(t - tau) < 0.015 ? 'bg-[#F6F3EB] font-semibold' : ''}>
                          <td className="px-2 py-1 text-left text-[#252A2D]">{t.toFixed(2)}</td>
                          <td className="px-2 py-1 text-[#8A4935]">{(pt.value.point.fpRateTotal * 100).toFixed(2)}%</td>
                          <td className="px-2 py-1 text-[#52616A]">{(pt.value.point.conditionalFpr * 100).toFixed(2)}%</td>
                          <td className="px-2 py-1 text-[#365B49]">{(pt.value.point.fnRateTotal * 100).toFixed(2)}%</td>
                          <td className="px-2 py-1 text-[#52616A]">{(pt.value.point.conditionalFnr * 100).toFixed(2)}%</td>
                          <td className="px-2 py-1 font-semibold text-[#192E40]">{(pt.value.point.totalConfusion * 100).toFixed(2)}%</td>
                          <td className="px-2 py-1 text-[#252A2D]">{pt.value.point.weightedRisk.toPrecision(4)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="mt-[8px] text-[11px] text-[#52616A]">
                *R(τ) = w_FP·(FP/N) + w_FN·(FN/N) representa o risco esperado ponderado (dependente das unidades dos custos), distinto da taxa de erro simples C(τ) ∈ [0, 1].
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Lab (e) — Superfície de sensibilidade, abstenção seletiva e mensuração terapêutica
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
        title="Superfície de sensibilidade, critério de pior caso e abstenção seletiva"
        problemStatement="Avalia a estabilidade do limiar de decisão sob perturbação estrutural hipotética e o efeito da abstenção de classificar casos ambíguos sobre o risco residual."
        provenance="SINTÉTICO"
        unit="Taxa de erro (%) e probabilidade condicional (%)"
        assumptions="O parâmetro λ ∈ [0, 1] representa um cenário hipotético de perturbação estrutural; na abstenção seletiva exige-se cobertura Q > 0."
        formulaLatex={String.raw`C(\tau,\lambda) = 0{,}42(1-\tau)^2 + 0{,}58\tau^2 + 0{,}12\lambda\tau(1-\tau), \qquad Q = pa + (1-p)b, \quad R_{\text{sel}} = \frac{pa}{Q}`}
        notations={[
          { symbol: 'λ', meaning: 'intensidade hipotética de perturbação estrutural entre 0 e 1' },
          { symbol: 'Q', meaning: 'cobertura: proporção dos casos efetivamente classificados sem abstenção' },
          { symbol: 'R_sel', meaning: 'risco seletivo: probabilidade de erro condicionada aos casos classificados' },
        ]}
        substitutionText={
          surf.ok && abst.ok
            ? `C(${tau.toFixed(2)}, ${lambda.toFixed(2)}) = ${(surf.value.surfaceValue * 100).toFixed(2)}% (ótimo τ* = ${surf.value.optimalTauForLambda.toFixed(4)}) | Cobertura Q = ${(abst.value.coverage * 100).toFixed(1)}%, risco seletivo = ${(abst.value.selectiveRisk * 100).toFixed(2)}%`
            : 'Parâmetro inválido ou cobertura nula — cálculo não realizado'
        }
        onReset={reset}
        errorMessage={!surf.ok ? surf.reason : !abst.ok ? abst.reason : null}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-4 space-y-3">
          <h4 className="text-xs font-semibold text-[#52616A]">
            Superfície de sensibilidade C(τ, λ) e limiar de pior caso
          </h4>
          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="surf-tau">Limiar de decisão (τ)</label>
              <span className="font-semibold tabular-nums">{tau.toFixed(2)}</span>
            </div>
            <input id="surf-tau" type="range" min={0} max={1} step={0.01} value={tau} onChange={(e) => setTau(Number(e.target.value))} className="w-full accent-[#8A4935]" />
          </div>
          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="surf-lambda">Perturbação estrutural hipotética (λ ∈ [0, 1])</label>
              <span className="font-semibold tabular-nums">{lambda.toFixed(2)}</span>
            </div>
            <input id="surf-lambda" type="range" min={0} max={1} step={0.05} value={lambda} onChange={(e) => setLambda(Number(e.target.value))} className="w-full accent-[#192E40]" />
          </div>
          {surf.ok ? (
            <dl className="grid grid-cols-2 gap-2 border-t border-[#D8D0C0] pt-3 text-xs tabular-nums">
              <div>
                <dt className="text-[#52616A]">Erro C(τ, λ) atual</dt>
                <dd className="font-semibold text-[#8A4935]">{(surf.value.surfaceValue * 100).toFixed(3)}%</dd>
              </div>
              <div>
                <dt className="text-[#52616A]">Limiar ótimo τ* em λ = {lambda.toFixed(2)}</dt>
                <dd className="font-semibold text-[#192E40]">{surf.value.optimalTauForLambda.toFixed(4)}</dd>
              </div>
              <div>
                <dt className="text-[#52616A]">Limiar de pior caso (λ = 1)</dt>
                <dd className="font-semibold">τ = {surf.value.minimaxTau.toFixed(4)} (9/22)</dd>
              </div>
              <div>
                <dt className="text-[#52616A]">Erro no pior caso</dt>
                <dd className="font-semibold">{(surf.value.minimaxWorstCase * 100).toFixed(3)}%</dd>
              </div>
            </dl>
          ) : null}
        </div>

        <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-4 space-y-3">
          <h4 className="text-xs font-semibold text-[#52616A]">
            Decisão com abstenção seletiva (cobertura Q e risco seletivo)
          </h4>
          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <label>p = P(erro) <input type="number" min={0} max={1} step={0.05} value={p} onChange={(e) => setP(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
            <label>a = P(decidir | erro) <input type="number" min={0} max={1} step={0.05} value={a} onChange={(e) => setA(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
            <label>b = P(decidir | acerto) <input type="number" min={0} max={1} step={0.05} value={b} onChange={(e) => setB(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
          </div>
          {abst.ok ? (
            <div className="space-y-2 border-t border-[#D8D0C0] pt-3 text-xs tabular-nums">
              <div className="flex justify-between">
                <span>Cobertura (proporção classificada)</span>
                <span className="font-semibold text-[#192E40]">{(abst.value.coverage * 100).toFixed(2)}%</span>
              </div>
              <div className="flex justify-between">
                <span>Taxa de abstenção (1 − Q)</span>
                <span>{((1 - abst.value.coverage) * 100).toFixed(2)}%</span>
              </div>
              <div className="flex justify-between">
                <span>Risco seletivo (erro entre os classificados)</span>
                <span className="font-semibold text-[#8A4935]">{(abst.value.selectiveRisk * 100).toFixed(2)}%</span>
              </div>
              <p className="pt-1 text-[#252A2D]">
                {abst.value.improvesOverBase
                  ? 'Como o risco seletivo é menor que a taxa de erro basal (a < b), a regra de abstenção filtra casos duvidosos de modo superior à seleção aleatória.'
                  : 'O risco seletivo não é inferior à taxa basal: a regra de abstenção não melhora a qualidade das decisões emitidas.'}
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
// Lab (f) — Resíduos e detecção robusta de observações atípicas (MAD)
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
        reason: `Os conjuntos de valores observados (${parsed.obs.length}) e previstos (${parsed.pred.length}) precisam ter a mesma quantidade de elementos.`,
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
    <section id="lab-f" aria-label="Laboratório F: Resíduos e detecção robusta por MAD" className="scroll-mt-24">
      <LabMetaHeader
        labCode="f"
        title="Detecção de observações atípicas por resíduo e desvio mediano absoluto (MAD)"
        problemStatement="Identifica desvios relevantes em relação a um modelo de referência usando uma medida de dispersão resistente a valores extremos."
        provenance="SINTÉTICO"
        unit="Desvios padronizados robustos (fator de escala 1,4826)"
        assumptions="O método de referência previsto deve estar previamente definido; o fator 1,4826 calibra o MAD ao desvio padrão sob distribuição normal; dispersão nula (MAD = 0) impede a normalização."
        formulaLatex={String.raw`\delta_i = X_i - \widehat{X}_i, \qquad \text{MAD} = \operatorname{mediana}(|\delta - \operatorname{mediana}(\delta)|), \qquad S_i = \frac{|\delta_i - \operatorname{mediana}(\delta)|}{1{,}4826 \cdot \text{MAD}}`}
        notations={[
          { symbol: 'δᵢ', meaning: 'resíduo da observação i (diferença entre o valor observado e o previsto)' },
          { symbol: 'MAD', meaning: 'mediana dos desvios absolutos em relação à mediana dos resíduos' },
          { symbol: 'Sᵢ', meaning: 'pontuação robusta de desvio da observação i' },
        ]}
        substitutionText={
          calc.ok
            ? `n = ${calc.value.n} | mediana(δ) = ${calc.value.median.toFixed(3)} | MAD = ${calc.value.mad.toFixed(3)} | observações atípicas com S ≥ ${threshold}: ${flaggedCount}`
            : 'Dispersão nula (MAD = 0) ou conjuntos inválidos — cálculo não realizado'
        }
        onReset={reset}
        errorMessage={!calc.ok ? calc.reason : null}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" onClick={reset} className="border border-[#D8D0C0] bg-[#FFFEFA] px-3 py-1.5 text-xs hover:border-[#8A4935]">
          Exemplo com uma observação atípica (18,4)
        </button>
        <button
          type="button"
          onClick={() => {
            setRawObs('5, 5, 5, 5, 5');
            setRawPred('5, 5, 5, 5, 5');
          }}
          className="border border-[#D8D0C0] bg-[#FFFEFA] px-3 py-1.5 text-xs text-[#8A4935] hover:border-[#8A4935]"
        >
          Testar caso degenerado (dispersão nula, MAD = 0)
        </button>
      </div>

      <div className="grid min-w-0 gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-3 border border-[#D8D0C0] bg-[#FFFEFA] p-4 text-xs lg:col-span-5">
          <label className="block font-medium text-[#252A2D]">
            Valores observados X (separados por vírgula)
            <input type="text" value={rawObs} onChange={(e) => setRawObs(e.target.value)} className="mt-1 w-full border border-[#D8D0C0] px-2.5 py-1.5 tabular-nums" />
          </label>
          <label className="block font-medium text-[#252A2D]">
            Valores previstos pelo método de referência X̂
            <input type="text" value={rawPred} onChange={(e) => setRawPred(e.target.value)} className="mt-1 w-full border border-[#D8D0C0] px-2.5 py-1.5 tabular-nums" />
          </label>
          <label className="block font-medium text-[#252A2D]">
            Limiar de decisão para sinalização (S ≥ {threshold})
            <input type="range" min={1} max={6} step={0.5} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="mt-1 w-full accent-[#8A4935]" />
          </label>
          <p className="leading-relaxed text-[#52616A]">
            <strong>Interpretação metodológica:</strong> um resíduo elevado sinaliza apenas um desvio em relação ao esperado; ele não determina por si só se a causa é erro de registro, mudança genuína do fenômeno ou confundidor omitido.
          </p>
        </div>

        <div className="min-w-0 lg:col-span-7">
          {calc.ok ? (
            <div className="overflow-x-auto border border-[#D8D0C0] bg-[#FFFEFA] p-4">
              <table className="w-full border-collapse text-right text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-[#D8D0C0] bg-[#E9E3D5] font-semibold text-[#52616A]">
                    <th className="px-2.5 py-2 text-left">Observação</th>
                    <th className="px-2.5 py-2">Resíduo (δᵢ)</th>
                    <th className="px-2.5 py-2">Pontuação robusta (Sᵢ)</th>
                    <th className="px-2.5 py-2 text-left">Classificação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8D0C0]">
                  {calc.value.items.map((item) => {
                    const flagged = item.robustZ >= threshold;
                    return (
                      <tr key={item.index} className={flagged ? 'bg-[#FBF3F2]' : ''}>
                        <td className="px-2.5 py-1.5 text-left font-medium">#{item.index + 1}</td>
                        <td className="px-2.5 py-1.5">{item.value.toFixed(3)}</td>
                        <td className="px-2.5 py-1.5 font-semibold">{item.robustZ.toFixed(3)}</td>
                        <td className={`px-2.5 py-1.5 text-left text-[11px] ${flagged ? 'font-semibold text-[#913E35]' : 'text-[#52616A]'}`}>
                          {flagged ? 'Observação atípica candidata' : 'Dentro do padrão esperado'}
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
// Lab (g) — Canal de informação (Torre de Lucrécio e entropia de Shannon)
// ---------------------------------------------------------------------------

export function LabInfoChannel() {
  const [pQ, setPQ] = useState(0.5);
  const [kQQ, setKQQ] = useState(0.2);
  const [kRQ, setKRQ] = useState(0.8);
  const [kQR, setKQR] = useState(0.0);
  const [kRR, setKRR] = useState(1.0);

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
        reason: 'Cada linha da matriz de transição do canal deve somar exatamente 1,0 para definir probabilidades válidas.',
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
        title="Canal discreto de informação: o exemplo da torre quadrada vista como redonda"
        problemStatement="Quantifica quanta informação sobre o objeto real (X) se preserva ou se perde após atravessar um meio de observação ruidoso (Y)."
        provenance="SINTÉTICO"
        unit="Bits por observação (logaritmo na base 2)"
        assumptions="Estados binários {Quadrada, Redonda}; cada linha de probabilidades condicionais K(y | x) deve somar exatamente 1 e p(Q) ∈ [0, 1]."
        formulaLatex={String.raw`I(X;Y) = H(X) - H(X\mid Y) = H(Y) - H(Y\mid X)`}
        notations={[
          { symbol: 'H(X)', meaning: 'entropia da realidade subjacente (incerteza inicial sobre a forma da torre)' },
          { symbol: 'H(X | Y)', meaning: 'incerteza residual sobre a realidade mesmo após observar o sinal Y' },
          { symbol: 'I(X; Y)', meaning: 'informação mútua efetivamente transmitida pela observação' },
        ]}
        substitutionText={
          calc.ok
            ? `H(X) = ${calc.value.hX.toFixed(6)} bit | H(X | Y) = ${calc.value.hXGivenY.toFixed(6)} bit | I(X; Y) = ${calc.value.mutualInformation.toFixed(6)} bit`
            : 'Matriz de probabilidades de transição inválida — cálculo não realizado'
        }
        onReset={() => applyPreset('torre')}
        errorMessage={!calc.ok ? calc.reason : null}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => applyPreset('torre')} className="border border-[#D8D0C0] bg-[#FFFEFA] px-3 py-1.5 text-xs hover:border-[#8A4935]">
          Exemplo da torre à distância (I ≈ 0,108032 bit)
        </button>
        <button type="button" onClick={() => applyPreset('identidade')} className="border border-[#D8D0C0] bg-[#FFFEFA] px-3 py-1.5 text-xs hover:border-[#192E40]">
          Observação sem ruído (I = 1,000000 bit)
        </button>
        <button type="button" onClick={() => applyPreset('colapso')} className="border border-[#D8D0C0] bg-[#FFFEFA] px-3 py-1.5 text-xs hover:border-[#913E35]">
          Colapso total do sinal (sempre aparenta redonda, I = 0 bit)
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-4 space-y-3 text-xs">
          <div>
            <div className="flex justify-between">
              <label htmlFor="chan-pq">Probabilidade inicial de torre quadrada p(X = Q)</label>
              <span className="font-semibold tabular-nums">p(Q) = {pQ.toFixed(2)} · p(R) = {(1 - pQ).toFixed(2)}</span>
            </div>
            <input id="chan-pq" type="range" min={0} max={1} step={0.05} value={pQ} onChange={(e) => setPQ(Number(e.target.value))} className="mt-1 w-full accent-[#192E40]" />
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-[#D8D0C0] pt-3">
            <label>P(ver Q | real Q) <input type="number" min={0} max={1} step={0.1} value={kQQ} onChange={(e) => { const v = Number(e.target.value); setKQQ(v); setKRQ(Number((1 - v).toFixed(4))); }} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
            <label>P(ver R | real Q) <input type="number" min={0} max={1} step={0.1} value={kRQ} onChange={(e) => setKRQ(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
            <label>P(ver Q | real R) <input type="number" min={0} max={1} step={0.1} value={kQR} onChange={(e) => { const v = Number(e.target.value); setKQR(v); setKRR(Number((1 - v).toFixed(4))); }} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
            <label>P(ver R | real R) <input type="number" min={0} max={1} step={0.1} value={kRR} onChange={(e) => setKRR(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] px-2 py-1 tabular-nums" /></label>
          </div>
        </div>

        <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-4">
          {calc.ok ? (
            <table className="w-full border-collapse text-left text-xs tabular-nums">
              <caption className="border-b border-[#D8D0C0] pb-2 text-left font-semibold text-[#252A2D]">
                Decomposição entrópica (em bits)
              </caption>
              <tbody className="divide-y divide-[#D8D0C0]">
                <tr><td className="py-1.5">H(X) — Entropia da realidade</td><td className="py-1.5 text-right">{calc.value.hX.toFixed(6)}</td></tr>
                <tr><td className="py-1.5">H(X | Y) — Incerteza residual após observação</td><td className="py-1.5 text-right">{calc.value.hXGivenY.toFixed(6)}</td></tr>
                <tr><td className="py-1.5">H(Y) — Entropia do sinal observado</td><td className="py-1.5 text-right">{calc.value.hY.toFixed(6)}</td></tr>
                <tr><td className="py-1.5">H(Y | X) — Ruído do meio de observação</td><td className="py-1.5 text-right">{calc.value.hYGivenX.toFixed(6)}</td></tr>
                <tr className="bg-[#F6F3EB] font-semibold">
                  <td className="py-2 text-[#192E40]">I(X; Y) — Informação mútua preservada</td>
                  <td className="py-2 text-right text-[#192E40]">{calc.value.mutualInformation.toFixed(6)}</td>
                </tr>
              </tbody>
            </table>
          ) : null}
        </div>
      </div>
    </section>
  );
}
