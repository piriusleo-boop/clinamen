import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, ExternalLink, ShieldAlert } from 'lucide-react';
import {
  evaluateConfusionDimensions8,
  evaluateEmpiricalConfusionCurve,
  INITIAL_CONFUSION_DIMENSIONS_8,
  type ConfusionDimensionEntry,
  type ConfusionDimensionId,
  type DimensionAggregationContract,
  type LabeledScoreRecord,
} from '../../math/clinamenEngine';
import {
  evaluateAbstentionCounts,
  evaluateClassificationMatrixPartial,
  evaluateEmpiricalCurveAllThresholds,
  evaluateGeneralizedQuadraticRisk,
  evaluateMahalanobis,
  evaluateSensitivitySurface,
  evaluateStratifiedConfusionCq,
  evaluateUnilateralCusum,
  type StratifiedConfusionStratum,
} from '../../math/clinamenFormalizationMath';
import {
  compareDetectorsS0S1,
  evaluateComparativeCurve11,
} from '../../math/clinamenConsolidationMath';
import type { EpistemicState } from '../../math/causalDagAndGate';
import {
  formatEpistemicLabel,
  formatProvenanceLabel,
  formatScientificErrorMessage,
} from '../../utils/scientificPresentation';
import { MathFormula } from '../MathFormula';

interface ClinamenCurveAndDimensionsProps {
  onNavigateHash: (hash: string) => void;
}

type CurveMode = 'empirical' | 'fixed_matrix' | 'synthetic';

const DEFAULT_RECORDS_TEXT = [
  '0.92, 1',
  '0.85, 1',
  '0.78, 0',
  '0.71, 1',
  '0.64, 1',
  '0.55, 0',
  '0.49, 1',
  '0.41, 0',
  '0.33, 0',
  '0.22, 0',
  '0.15, 1',
  '0.08, 0',
].join('\n');

function parseLabeledText(raw: string): { records: LabeledScoreRecord[]; parseError: string | null } {
  const lines = raw
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) {
    return { records: [], parseError: 'Insira ao menos um par (escore, rótulo).' };
  }
  const records: LabeledScoreRecord[] = [];
  for (let i = 0; i < lines.length; i++) {
    const parts = lines[i].split(/[;,\t]+/).map((p) => p.trim());
    if (parts.length < 2) {
      return { records: [], parseError: `Linha ${i + 1}: formato esperado "escore, rotulo".` };
    }
    const score = Number(parts[0]);
    const labelToken = parts[1].toLowerCase();
    let label: unknown = parts[1];
    if (labelToken === '1' || labelToken === 'true') label = 1;
    else if (labelToken === '0' || labelToken === 'false') label = 0;
    records.push({ score, label });
  }
  return { records, parseError: null };
}

export function ClinamenCurveAndDimensions({ onNavigateHash }: ClinamenCurveAndDimensionsProps) {
  const [mode, setMode] = useState<CurveMode>('empirical');

  // F05 — Detecção Multivariada & Sequencial: Mahalanobis & CUSUM
  const [mahalXStr, setMahalXStr] = useState('3.0, 2.0');
  const [mahalMuStr, setMahalMuStr] = useState('1.0, 0.5');
  const [s00, setS00] = useState(2.0);
  const [s01, setS01] = useState(0.5);
  const [s11, setS11] = useState(1.5);
  const [ridgeLambda, setRidgeLambda] = useState(0);

  const mahalEval = useMemo(() => {
    const x = mahalXStr.split(/[\s,;]+/).filter(Boolean).map(Number);
    const mu = mahalMuStr.split(/[\s,;]+/).filter(Boolean).map(Number);
    return evaluateMahalanobis(
      x,
      mu,
      [
        [s00, s01],
        [s01, s11],
      ],
      ridgeLambda
    );
  }, [mahalXStr, mahalMuStr, s00, s01, s11, ridgeLambda]);

  const [cusumSeriesStr, setCusumSeriesStr] = useState('0.8, 1.2, 2.0, 2.1, 0.4');
  const [cusumK, setCusumK] = useState(1.0);
  const [cusumH, setCusumH] = useState(2.0);
  const [cusumAutoReset, setCusumAutoReset] = useState(false);

  const cusumEval = useMemo(() => {
    const arr = cusumSeriesStr.split(/[\s,;]+/).filter(Boolean).map(Number);
    return evaluateUnilateralCusum(arr, cusumK, cusumH, cusumAutoReset);
  }, [cusumSeriesStr, cusumK, cusumH, cusumAutoReset]);

  // Modo 1: Curva empírica C(τ) (grade vs todos os limiares distintos)
  const [recordsText, setRecordsText] = useState(DEFAULT_RECORDS_TEXT);
  const [thresholdsStr, setThresholdsStr] = useState('0.10, 0.25, 0.40, 0.50, 0.65, 0.80');
  const [rule, setRule] = useState<'>=' | '>'>('>=');
  const [useAllDistinctTaus, setUseAllDistinctTaus] = useState(false);
  const [referenceDef, setReferenceDef] = useState('Auditoria clínica independente Y ∈ {0,1}');
  const [populationScope, setPopulationScope] = useState('Amostra sintética ilustrativa N=12 para demonstração de limiar');

  const empiricalEval = useMemo(() => {
    const parsed = parseLabeledText(recordsText);
    if (parsed.parseError) {
      return { ok: false as const, code: 'PARSE_ERROR', reason: parsed.parseError };
    }
    if (useAllDistinctTaus) {
      return evaluateEmpiricalCurveAllThresholds(parsed.records, referenceDef, populationScope);
    }
    const taus = thresholdsStr
      .split(/[\s,;]+/)
      .filter(Boolean)
      .map(Number);
    return evaluateEmpiricalConfusionCurve(parsed.records, taus, rule, referenceDef, populationScope);
  }, [recordsText, thresholdsStr, rule, useAllDistinctTaus, referenceDef, populationScope]);

  // Modo 2: Matriz única (F05 parcial VP=10, FN=5, VN=0, FP=0 permitido)
  const [tp, setTp] = useState(34);
  const [fp, setFp] = useState(11);
  const [tn, setTn] = useState(82);
  const [fn, setFn] = useState(9);

  const fixedMatrixResult = useMemo(() => {
    return evaluateClassificationMatrixPartial(tp, tn, fp, fn);
  }, [tp, tn, fp, fn]);

  // Modo 3 (F06): Ilustração sintética + Custo ponderado generalizado (suportando w_FP=w_FN=0)
  const [synT, setSynT] = useState(0.42);
  const [synPi, setSynPi] = useState(0.58);
  const [wFp, setWFp] = useState(1.0);
  const [wFn, setWFn] = useState(2.5);

  const quadraticEval = useMemo(
    () => evaluateGeneralizedQuadraticRisk(synT, synPi, wFp, wFn),
    [synT, synPi, wFp, wFn]
  );

  // F07 — Estratificação C_q(τ), Superfície λ e Abstenção por Contagens
  const [strataCq, setStrataCq] = useState<StratifiedConfusionStratum[]>([
    { name: 'Z = 0 (Unidade Urbana)', qWeight: 0.65, c0: 0.24, c1: 0.16, hasSupport: true },
    { name: 'Z = 1 (Unidade Rural)', qWeight: 0.35, c0: 0.38, c1: 0.26, hasSupport: true },
  ]);
  const cqEval = useMemo(() => evaluateStratifiedConfusionCq(strataCq), [strataCq]);

  const [sensTau, setSensTau] = useState(9 / 22);
  const [sensLambda, setSensLambda] = useState(1);
  const sensEval = useMemo(() => evaluateSensitivitySurface(sensTau, sensLambda), [sensTau, sensLambda]);

  const [absErrors, setAbsErrors] = useState(4);
  const [absClassified, setAbsClassified] = useState(80);
  const [absAbstained, setAbsAbstained] = useState(20);
  const abstentionEval = useMemo(
    () => evaluateAbstentionCounts(absErrors, absClassified, absAbstained),
    [absErrors, absClassified, absAbstained]
  );

  // Parte II §7.4 — Comparador S0 vs S1 com trava de comparabilidade
  const [s0Str, setS0Str] = useState('2.8, 1.4, 3.6, 0.9');
  const [s1Str, setS1Str] = useState('1.9, 1.1, 2.2, 0.8');
  const [scale0, setScale0] = useState('z-MAD');
  const [scale1, setScale1] = useState('z-MAD');
  const [sampleSig0, setSampleSig0] = useState('amostra_2024_N4');
  const [sampleSig1, setSampleSig1] = useState('amostra_2024_N4');

  const s0s1Eval = useMemo(() => {
    const s0 = s0Str.split(/[\s,;]+/).filter(Boolean).map(Number);
    const s1 = s1Str.split(/[\s,;]+/).filter(Boolean).map(Number);
    return compareDetectorsS0S1({
      s0Scores: s0,
      s1Scores: s1,
      scale0,
      scale1,
      sampleSignature0: sampleSig0,
      sampleSignature1: sampleSig1,
    });
  }, [s0Str, s1Str, scale0, scale1, sampleSig0, sampleSig1]);

  // Parte II §8 — Curvas comparativas sintéticas de 11 pontos (Convencional vs Ajustado)
  const curve11Eval = useMemo(() => evaluateComparativeCurve11(), []);

  // Vetor das 8 dimensões
  const [dimensions, setDimensions] = useState<ConfusionDimensionEntry[]>(() =>
    INITIAL_CONFUSION_DIMENSIONS_8.map((d) => ({ ...d }))
  );
  const [contractDeclared, setContractDeclared] = useState(false);
  const [contractNormalized, setContractNormalized] = useState(false);
  const [weights, setWeights] = useState<Record<ConfusionDimensionId, number>>({
    semantica: 0.125,
    ontologica: 0.125,
    instrumental: 0.125,
    estatistica: 0.125,
    classificatoria: 0.125,
    causal: 0.125,
    temporal: 0.125,
    epistemologica: 0.125,
  });

  const contract: DimensionAggregationContract = useMemo(
    () => ({
      declared: contractDeclared,
      normalized: contractNormalized,
      weights,
    }),
    [contractDeclared, contractNormalized, weights]
  );

  const vector8Eval = useMemo(
    () => evaluateConfusionDimensions8(dimensions, contract),
    [dimensions, contract]
  );

  const updateDimensionMeasure = (id: ConfusionDimensionId, rawValue: string) => {
    setDimensions((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        if (rawValue.trim() === '') {
          return { ...d, measure: null, epistemicState: 'NÃO_VERIFICADO' as EpistemicState };
        }
        const num = Number(rawValue);
        if (!Number.isFinite(num)) return d;
        return { ...d, measure: num, epistemicState: 'CALCULADO' as EpistemicState };
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* F05A — Detecção Multivariada (Mahalanobis) & Sequencial (CUSUM Unilateral) */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-3">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1e3a5f]">
              F05 · Formalização §5 · Detecção Multivariada e Sequencial
            </span>
            <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
              Distância de Mahalanobis (Σ⁻¹ / Ridge) &amp; CUSUM Unilateral (G_t &gt; h)
            </h3>
          </div>
          <span className="border border-[#8c3b19]/30 bg-[#faf7f1] px-2.5 py-1 font-mono text-[11px] text-[#8c3b19]">
            Isolation Forest, LOF e modelos de estado: apenas candidatos (não certificados)
          </span>
        </div>

        <div className="grid gap-5 lg:grid-cols-2 text-xs">
          {/* Mahalanobis */}
          <div className="min-w-0 border border-[#e2ddd3] bg-[#fbf9f5] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono font-semibold text-[#1c1917]">Distância de Mahalanobis 2D</div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setS00(2);
                    setS01(0.5);
                    setS11(1.5);
                    setRidgeLambda(0);
                  }}
                  className="border border-[#d6d0c4] bg-white px-2 py-0.5 font-mono text-[11px]"
                >
                  Σ Invertível
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setS00(1);
                    setS01(1);
                    setS11(1);
                    setRidgeLambda(0);
                  }}
                  className="border border-[#8c3b19]/50 bg-white px-2 py-0.5 font-mono text-[11px] text-[#8c3b19]"
                >
                  Σ Singular (λ=0)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setS00(1);
                    setS01(1);
                    setS11(1);
                    setRidgeLambda(0.1);
                  }}
                  className="border border-[#1e3a5f]/50 bg-white px-2 py-0.5 font-mono text-[11px] text-[#1e3a5f]"
                >
                  Σ Singular + Ridge λ=0,1
                </button>
              </div>
            </div>

            <MathFormula latex={String.raw`D^2 = (x - \mu)' (\Sigma + \lambda I)^{-1} (x - \mu)`} />

            <div className="grid grid-cols-2 gap-2">
              <label className="font-mono text-[11px]">
                Vetor x
                <input type="text" value={mahalXStr} onChange={(e) => setMahalXStr(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
              </label>
              <label className="font-mono text-[11px]">
                Média μ
                <input type="text" value={mahalMuStr} onChange={(e) => setMahalMuStr(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
              </label>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px]">
              <label>Σ₁₁ <input type="number" step={0.1} value={s00} onChange={(e) => setS00(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" /></label>
              <label>Σ₁₂=Σ₂₁ <input type="number" step={0.1} value={s01} onChange={(e) => setS01(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" /></label>
              <label>Σ₂₂ <input type="number" step={0.1} value={s11} onChange={(e) => setS11(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" /></label>
              <label>Ridge λ ≥ 0 <input type="number" min={0} step={0.05} value={ridgeLambda} onChange={(e) => setRidgeLambda(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" /></label>
            </div>

            {!mahalEval.ok ? (
              <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-3 text-[#b91c1c]">
                <strong>{mahalEval.code}:</strong> {mahalEval.reason}
              </div>
            ) : (
              <div className="border border-[#e2ddd3] bg-white p-3 font-mono tabular-nums space-y-1">
                <div className="text-sm font-semibold text-[#1e3a5f]">
                  D² = {mahalEval.value.distanceSquared.toFixed(6)} · D = {mahalEval.value.distance.toFixed(6)}
                </div>
                <div className="text-[11px] text-[#57534e]">
                  {mahalEval.value.regularized ? `Com regularização explícita λ = ${mahalEval.value.ridgeLambda}` : 'Cholesky exato sem regularização'} · Anomalia ≠ causa.
                </div>
              </div>
            )}
          </div>

          {/* CUSUM Unilateral */}
          <div className="min-w-0 border border-[#e2ddd3] bg-[#fbf9f5] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono font-semibold text-[#1c1917]">CUSUM Unilateral (G_t &gt; h estrito)</div>
              <button
                type="button"
                onClick={() => {
                  setCusumSeriesStr('3.0, -1.0, 2.5');
                  setCusumK(1.0);
                  setCusumH(2.0);
                  setCusumAutoReset(false);
                }}
                className="border border-[#d6d0c4] bg-white px-2 py-0.5 font-mono text-[11px]"
              >
                Testar Fronteira G_t = h (sem sinal)
              </button>
            </div>

            <MathFormula latex={String.raw`G_0 = 0,\quad G_t = \max(0,\, G_{t-1} + r_t - k),\quad \text{sinal sse } G_t > h`} />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px]">
              <label className="col-span-2">
                Série r_t
                <input type="text" value={cusumSeriesStr} onChange={(e) => setCusumSeriesStr(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
              </label>
              <label>
                Referência k
                <input type="number" step={0.1} value={cusumK} onChange={(e) => setCusumK(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
              </label>
              <label>
                Limiar h &gt; 0
                <input type="number" step={0.1} min={0.01} value={cusumH} onChange={(e) => setCusumH(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
              </label>
            </div>

            <label className="inline-flex items-center gap-2 font-mono text-[11px]">
              <input type="checkbox" checked={cusumAutoReset} onChange={(e) => setCusumAutoReset(e.target.checked)} />
              <span>Reiniciar G_t = 0 após emissão de sinal</span>
            </label>

            {!cusumEval.ok ? (
              <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-3 text-[#b91c1c]">{cusumEval.reason}</div>
            ) : (
              <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
                <table className="w-full border-collapse text-right font-mono text-[11px] tabular-nums">
                  <thead>
                    <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] text-[#57534e]">
                      <th className="px-2 py-1 text-left">t</th>
                      <th className="px-2 py-1">r_t</th>
                      <th className="px-2 py-1">G_t</th>
                      <th className="px-2 py-1">Sinal (G_t &gt; h)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e2ddd3]">
                    {cusumEval.value.steps.map((st) => (
                      <tr key={st.t} className={st.signal ? 'bg-[#fef2f2]' : ''}>
                        <td className="px-2 py-1 text-left">t={st.t}</td>
                        <td className="px-2 py-1">{st.r.toFixed(2)}</td>
                        <td className="px-2 py-1 font-semibold">{st.g.toFixed(3)}</td>
                        <td className={`px-2 py-1 font-semibold ${st.signal ? 'text-[#8c3b19]' : 'text-[#57534e]'}`}>
                          {st.signal ? 'SINAL' : st.g === cusumEval.value.h ? 'G_t = h (NÃO SINALIZA)' : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Seletor dos 3 modos de Curva da Confusão (F05 & F06) */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-3">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
              F05–F06 · Formalização §§5–6 · Curva C(τ) Empírica vs Matriz Fixa vs Demonstração Quadrática
            </span>
            <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
              Avaliador Empírico, Matriz com Classe Única e Risco Generalizado R(τ)
            </h3>
          </div>
          <div className="flex flex-wrap border border-[#d6d0c4]">
            {[
              { key: 'empirical' as const, label: '1. Curva Empírica C(τ)' },
              { key: 'fixed_matrix' as const, label: '2. Matriz Única (Ponto Fixo)' },
              { key: 'synthetic' as const, label: '3. Demonstração Quadrática & R(τ)' },
            ].map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => setMode(m.key)}
                className={`px-3 py-1.5 font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
                  mode === m.key
                    ? 'bg-[#1e3a5f] text-white'
                    : 'bg-white text-[#44403c] hover:bg-[#faf7f1]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="min-w-0 overflow-x-auto bg-[#fbf9f5] border border-[#e2ddd3] px-4 py-3 text-xs text-[#44403c]">
          <MathFormula
            latex={String.raw`C(\tau) = P(\hat{Y}_\tau \neq Y) = (1-\pi)\operatorname{FPR}(\tau) + \pi\operatorname{FNR}(\tau) = \frac{FP(\tau)+FN(\tau)}{N}`}
            display={false}
          />{' '}
          — Depende estritamente de referência válida <code className="font-mono">Y</code>, prevalência <code className="font-mono">π</code> e limiar <code className="font-mono">τ</code>.
        </div>

        {/* MODO 1: CURVA EMPÍRICA */}
        {mode === 'empirical' ? (
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-5 space-y-3 text-xs">
              <div>
                <label className="block font-mono font-semibold text-[#57534e]">
                  Definição da Referência Y (obrigatória)
                </label>
                <input
                  type="text"
                  value={referenceDef}
                  onChange={(e) => setReferenceDef(e.target.value)}
                  className="mt-1 w-full border border-[#d6d0c4] bg-white px-2.5 py-1.5 text-xs text-[#1c1917]"
                />
              </div>
              <div>
                <label className="block font-mono font-semibold text-[#57534e]">
                  Escopo e População (obrigatório)
                </label>
                <input
                  type="text"
                  value={populationScope}
                  onChange={(e) => setPopulationScope(e.target.value)}
                  className="mt-1 w-full border border-[#d6d0c4] bg-white px-2.5 py-1.5 text-xs text-[#1c1917]"
                />
              </div>
              <label className="inline-flex items-center gap-2 font-mono text-[11px] text-[#1e3a5f]">
                <input
                  type="checkbox"
                  checked={useAllDistinctTaus}
                  onChange={(e) => setUseAllDistinctTaus(e.target.checked)}
                />
                <span>Usar todos os limiares distintos S ≥ τ (com agrupamento de empates)</span>
              </label>
              {!useAllDistinctTaus ? (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-mono font-semibold text-[#57534e]">Regra do Limiar τ</label>
                    <select
                      value={rule}
                      onChange={(e) => setRule(e.target.value as '>=' | '>')}
                      className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1.5 font-mono text-xs"
                    >
                      <option value=">=">escore &gt;= τ</option>
                      <option value=">">escore &gt; τ</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono font-semibold text-[#57534e]">Grade τ</label>
                    <input
                      type="text"
                      value={thresholdsStr}
                      onChange={(e) => setThresholdsStr(e.target.value)}
                      className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1.5 font-mono text-xs"
                    />
                  </div>
                </div>
              ) : null}
              <div>
                <label className="block font-mono font-semibold text-[#57534e]">
                  Pares (escore, rótulo ∈ &#123;0, 1, false, true&#125;)
                </label>
                <textarea
                  rows={6}
                  value={recordsText}
                  onChange={(e) => setRecordsText(e.target.value)}
                  className="mt-1 w-full border border-[#d6d0c4] bg-white p-2 font-mono text-xs text-[#1c1917]"
                />
              </div>
            </div>

            <div className="min-w-0 lg:col-span-7 space-y-4">
              {!empiricalEval.ok ? (
                <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-4 text-xs text-[#b91c1c] flex items-start gap-2">
                  <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="font-mono font-semibold">Cálculo bloqueado ({empiricalEval.code})</div>
                    <p className="mt-1">{empiricalEval.reason}</p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid gap-2 sm:grid-cols-3 text-xs tabular-nums">
                    <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-3">
                      <div className="font-mono text-[10px] uppercase text-[#57534e]">N / Prevalência</div>
                      <div className="font-mono text-base font-semibold text-[#1c1917]">
                        {empiricalEval.value.n} obs · {(empiricalEval.value.prevalence * 100).toFixed(1)}% pos.
                      </div>
                    </div>
                    <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-3">
                      <div className="font-mono text-[10px] uppercase text-[#57534e]">Mínimo Empírico C(τ)</div>
                      <div className="font-mono text-base font-semibold text-[#8c3b19]">
                        {(() => {
                          const best = [...empiricalEval.value.points].sort(
                            (a, b) => ('confusionC' in a ? a.confusionC : a.totalError) - ('confusionC' in b ? b.confusionC : b.totalError)
                          )[0];
                          const cVal = 'confusionC' in best ? best.confusionC : best.totalError;
                          return `${(cVal * 100).toFixed(2)}% em τ=${best.tau}`;
                        })()}
                      </div>
                    </div>
                    <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-3">
                      <div className="font-mono text-[10px] uppercase text-[#57534e]">Pontos Avaliados</div>
                      <div className="font-mono text-base font-semibold text-[#1e3a5f]">
                        {empiricalEval.value.points.length} limiares
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto border border-[#e2ddd3]">
                    <table className="w-full min-w-[560px] border-collapse text-left text-xs tabular-nums">
                      <thead>
                        <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono text-[11px] uppercase">
                          <th className="px-2.5 py-2">τ</th>
                          <th className="px-2.5 py-2 text-right">VP/FP/VN/FN</th>
                          <th className="px-2.5 py-2 text-right">C(τ)</th>
                          <th className="px-2.5 py-2 text-right">FPR</th>
                          <th className="px-2.5 py-2 text-right">FNR</th>
                          <th className="px-2.5 py-2 text-right">Precisão</th>
                          <th className="px-2.5 py-2 text-right">Recall</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e2ddd3] bg-white">
                        {empiricalEval.value.points.map((pt) => {
                          const vpVal = 'vp' in pt ? pt.vp : pt.tp;
                          const vnVal = 'vn' in pt ? pt.vn : pt.tn;
                          const cVal = 'totalError' in pt ? pt.totalError : pt.confusionC;
                          return (
                            <tr key={pt.tau}>
                              <td className="px-2.5 py-1.5 font-mono font-semibold">{pt.tau.toFixed(3)}</td>
                              <td className="px-2.5 py-1.5 text-right font-mono">
                                {vpVal}/{pt.fp}/{vnVal}/{pt.fn}
                              </td>
                              <td className="px-2.5 py-1.5 text-right font-mono font-semibold text-[#8c3b19]">
                                {(cVal * 100).toFixed(2)}%
                              </td>
                              <td className="px-2.5 py-1.5 text-right font-mono">
                                {pt.fpr === null ? 'Indefinido' : `${(pt.fpr * 100).toFixed(1)}%`}
                              </td>
                              <td className="px-2.5 py-1.5 text-right font-mono">
                                {pt.fnr === null ? 'Indefinido' : `${(pt.fnr * 100).toFixed(1)}%`}
                              </td>
                              <td className="px-2.5 py-1.5 text-right font-mono">
                                {pt.precision === null ? 'Indefinido' : `${(pt.precision * 100).toFixed(1)}%`}
                              </td>
                              <td className="px-2.5 py-1.5 text-right font-mono">
                                {pt.recall === null ? 'Indefinido' : `${(pt.recall * 100).toFixed(1)}%`}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </div>
        ) : null}

        {/* MODO 2: MATRIZ ÚNICA (DENOMINADOR PARCIAL) */}
        {mode === 'fixed_matrix' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border border-[#8c3b19]/30 bg-[#fef2f2]/60 px-4 py-3 text-xs text-[#8c3b19]">
              <div>
                <strong>Denominadores nulos mantidos como indefinidos (§5):</strong> Uma matriz única gera um ponto fixo. Quando VN = FP = 0, erro total e FNR são calculados enquanto FPR, especificidade e erro balanceado permanecem indefinidos.
              </div>
              <button
                type="button"
                onClick={() => {
                  setTp(10);
                  setFn(5);
                  setTn(0);
                  setFp(0);
                }}
                className="border border-[#8c3b19] bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-[#8c3b19] whitespace-nowrap"
              >
                Caso VP=10, FN=5, VN=FP=0
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-4 text-xs">
              {[
                { label: 'VP (Verdadeiro Positivo)', val: tp, set: setTp },
                { label: 'FP (Falso Positivo)', val: fp, set: setFp },
                { label: 'VN (Verdadeiro Negativo)', val: tn, set: setTn },
                { label: 'FN (Falso Negativo)', val: fn, set: setFn },
              ].map((cell) => (
                <label key={cell.label} className="block border border-[#e2ddd3] bg-[#fbf9f5] p-3">
                  <span className="font-mono text-[11px] font-semibold text-[#57534e]">{cell.label}</span>
                  <input
                    type="number"
                    min={0}
                    value={cell.val}
                    onChange={(e) => cell.set(Number(e.target.value))}
                    className="mt-1.5 w-full border border-[#d6d0c4] bg-white px-2.5 py-1.5 font-mono text-sm text-[#1c1917]"
                  />
                </label>
              ))}
            </div>
            {!fixedMatrixResult.ok ? (
              <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-3 text-xs text-[#b91c1c]">
                {fixedMatrixResult.reason}
              </div>
            ) : (
              <>
                <div className="grid gap-3 sm:grid-cols-6 text-xs tabular-nums">
                  <div className="border border-[#e2ddd3] bg-white p-3">
                    <div className="font-mono text-[10px] text-[#57534e]">ERRO TOTAL C = (FP+FN)/N</div>
                    <div className="mt-1 font-mono text-lg font-semibold text-[#8c3b19]">
                      {(fixedMatrixResult.value.totalError * 100).toFixed(2)}%
                    </div>
                  </div>
                  <div className="border border-[#e2ddd3] bg-white p-3">
                    <div className="font-mono text-[10px] text-[#57534e]">FPR = FP/(FP+VN)</div>
                    <div className="mt-1 font-mono text-base font-semibold text-[#1e3a5f]">
                      {fixedMatrixResult.value.fpr === null ? 'Indefinido' : `${(fixedMatrixResult.value.fpr * 100).toFixed(2)}%`}
                    </div>
                  </div>
                  <div className="border border-[#e2ddd3] bg-white p-3">
                    <div className="font-mono text-[10px] text-[#57534e]">FNR = FN/(FN+VP)</div>
                    <div className="mt-1 font-mono text-base font-semibold text-[#1c1917]">
                      {fixedMatrixResult.value.fnr === null ? 'Indefinido' : `${(fixedMatrixResult.value.fnr * 100).toFixed(2)}%`}
                    </div>
                  </div>
                  <div className="border border-[#e2ddd3] bg-white p-3">
                    <div className="font-mono text-[10px] text-[#57534e]">SENSIBILIDADE</div>
                    <div className="mt-1 font-mono text-base font-semibold text-[#1c1917]">
                      {fixedMatrixResult.value.recall === null ? 'Indefinido' : `${(fixedMatrixResult.value.recall * 100).toFixed(2)}%`}
                    </div>
                  </div>
                  <div className="border border-[#e2ddd3] bg-white p-3">
                    <div className="font-mono text-[10px] text-[#57534e]">ESPECIFICIDADE</div>
                    <div className="mt-1 font-mono text-base font-semibold text-[#1c1917]">
                      {fixedMatrixResult.value.specificity === null ? 'Indefinido' : `${(fixedMatrixResult.value.specificity * 100).toFixed(2)}%`}
                    </div>
                  </div>
                  <div className="border border-[#e2ddd3] bg-white p-3">
                    <div className="font-mono text-[10px] text-[#57534e]">ERRO BALANCEADO</div>
                    <div className="mt-1 font-mono text-base font-semibold text-[#1c1917]">
                      {fixedMatrixResult.value.balancedError === null ? 'Indefinido' : `${(fixedMatrixResult.value.balancedError * 100).toFixed(2)}%`}
                    </div>
                  </div>
                </div>
                {fixedMatrixResult.value.undefinedMetrics.length > 0 ? (
                  <p className="font-mono text-[11px] text-[#8c3b19]">
                    Métricas indefinidas por denominador nulo: {fixedMatrixResult.value.undefinedMetrics.join(', ')}.
                  </p>
                ) : null}
              </>
            )}
          </div>
        ) : null}

        {/* MODO 3: DEMONSTRAÇÃO QUADRÁTICA (§6) + TABELA 7 PONTOS + CUSTOS ZERO */}
        {mode === 'synthetic' ? (
          <div className="space-y-4">
            <div className="grid gap-5 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-6 space-y-3 text-xs">
                <div className="border border-[#8c3b19]/40 bg-[#fef2f2] px-3 py-2 text-[#8c3b19]">
                  <strong>Modelo didático ilustrativo (§6):</strong>{' '}
                  Não é ajuste empírico. Regra de Bayes{' '}
                  <code className="font-mono">p ≥ w_FP / (w_FP + w_FN)</code> aplica-se a posteriores calibradas e não deve ser confundida com <code className="font-mono">τ*</code> do modelo didático.
                </div>

                <MathFormula
                  latex={String.raw`\begin{aligned}
C(\tau) &= 0{,}42(1-\tau)^2 + 0{,}58\tau^2 = \tau^2 - 0{,}84\tau + 0{,}42 \\
C'(\tau) &= 2\tau - 0{,}84, \qquad C''(\tau) = 2 > 0
\end{aligned}`}
                />

                <div className="grid grid-cols-2 gap-2 border border-[#e2ddd3] bg-[#fbf9f5] p-3">
                  <label className="block font-mono">
                    Limiar τ ∈ [0,1] ({synT.toFixed(2)})
                    <input type="range" min={0} max={1} step={0.01} value={synT} onChange={(e) => setSynT(Number(e.target.value))} className="mt-1.5 w-full accent-[#8c3b19]" />
                  </label>
                  <label className="block font-mono">
                    Prevalência π ∈ [0,1]
                    <input type="number" min={0} max={1} step={0.01} value={synPi} onChange={(e) => setSynPi(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
                  </label>
                </div>

                <div className="border border-[#e2ddd3] bg-white p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold uppercase text-[#1e3a5f]">
                      Risco Generalizado: R(τ) = a(1−τ)² + bτ²
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setWFp(0);
                        setWFn(0);
                      }}
                      className="border border-[#8c3b19]/50 bg-[#fbf9f5] px-2 py-0.5 font-mono text-[11px] text-[#8c3b19]"
                    >
                      Testar Custos Zero (w=0)
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block">
                      <span className="font-mono text-[11px] text-[#57534e]">Peso w_FP ≥ 0</span>
                      <input type="number" min={0} step={0.1} value={wFp} onChange={(e) => setWFp(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono text-xs" />
                    </label>
                    <label className="block">
                      <span className="font-mono text-[11px] text-[#57534e]">Peso w_FN ≥ 0</span>
                      <input type="number" min={0} step={0.1} value={wFn} onChange={(e) => setWFn(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono text-xs" />
                    </label>
                  </div>
                </div>
              </div>

              <div className="min-w-0 lg:col-span-6 space-y-3 text-xs tabular-nums">
                {!quadraticEval.ok ? (
                  <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-3 text-[#b91c1c]">{quadraticEval.reason}</div>
                ) : (
                  <>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-3">
                        <div className="font-mono text-[10px] text-[#57534e]">C(τ), C&apos;(τ) e C&apos;&apos;(τ)</div>
                        <div className="font-mono text-lg font-semibold text-[#8c3b19]">
                          C = {(quadraticEval.value.syntheticC * 100).toFixed(2)}% ({quadraticEval.value.syntheticC.toFixed(4)})
                        </div>
                        <div className="font-mono text-[11px] text-[#57534e]">
                          C&apos; = {quadraticEval.value.syntheticDerivativeCPrime.toFixed(4)} · C&apos;&apos; = {quadraticEval.value.syntheticSecondDeriv}
                        </div>
                      </div>
                      <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-3">
                        <div className="font-mono text-[10px] text-[#57534e]">Risco Generalizado R(τ) &amp; Bayes</div>
                        <div className="font-mono text-base font-semibold text-[#1e3a5f]">
                          R(τ) = {quadraticEval.value.weightedRiskR.toFixed(4)} · R* = {quadraticEval.value.minRiskRStar.toFixed(4)}
                        </div>
                        <div className="font-mono text-[11px] text-[#1c1917]">
                          {quadraticEval.value.optimumNote}
                        </div>
                        <div className="font-mono text-[11px] text-[#57534e]">
                          Limiar de Bayes p*: {quadraticEval.value.bayesPosteriorThreshold === null ? 'Indefinido (custos iguais a zero)' : quadraticEval.value.bayesPosteriorThreshold.toFixed(4)}
                        </div>
                      </div>
                    </div>

                    {/* Tabela completa dos 7 pontos de referência (§6) */}
                    <div className="overflow-x-auto border border-[#e2ddd3]">
                      <table className="w-full border-collapse text-right font-mono text-[11px] tabular-nums">
                        <caption className="border-b border-[#e2ddd3] bg-[#f3efe7] px-2.5 py-1.5 text-left font-semibold text-[#1c1917]">
                          Tabela Referência Quadrática (§6 — 7 pontos com precisão interna)
                        </caption>
                        <thead>
                          <tr className="border-b border-[#e2ddd3] text-[#57534e]">
                            <th className="px-2 py-1 text-left">τ</th>
                            <th className="px-2 py-1">FP/N = (1−π)(1−τ)²</th>
                            <th className="px-2 py-1">FN/N = πτ²</th>
                            <th className="px-2 py-1">C(τ) total</th>
                            <th className="px-2 py-1">R(τ)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#e2ddd3] bg-white">
                          {quadraticEval.value.referenceTable.map((row) => (
                            <tr key={row.tau} className={row.tau === 0.42 ? 'bg-[#faf7f1] font-semibold' : ''}>
                              <td className="px-2 py-1 text-left">{row.tau}</td>
                              <td className="px-2 py-1">{row.fpOverN.toFixed(4)}</td>
                              <td className="px-2 py-1">{row.fnOverN.toFixed(4)}</td>
                              <td className="px-2 py-1 text-[#8c3b19]">{row.cTotal.toFixed(4)}</td>
                              <td className="px-2 py-1 text-[#1e3a5f]">{row.weightedRiskR.toFixed(4)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* F07 — Estratificação C_q(τ), Superfície λ e Abstenção Seletiva por Contagens */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-3">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1e3a5f]">
              F07 · Formalização §7 · Estratificação C_q(τ), Sensibilidade λ e Abstenção Seletiva
            </span>
            <h4 className="mt-0.5 font-serif text-xl font-semibold text-[#1c1917]">
              Padronização de Confusão, Minimax (λ = 1 → 9/22) &amp; Cobertura vs. Erro Seletivo
            </h4>
          </div>
          <button
            type="button"
            onClick={() => onNavigateHash('#lab-e')}
            className="inline-flex items-center gap-1 border border-[#1e3a5f] bg-[#1e3a5f] px-2.5 py-1 font-mono text-xs text-white"
          >
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
            <span>Abrir Lab (e)</span>
          </button>
        </div>

        <div className="grid gap-4 lg:grid-cols-3 text-xs">
          {/* C_q(τ) estratificado */}
          <div className="min-w-0 border border-[#e2ddd3] bg-[#fbf9f5] p-4 space-y-2.5">
            <div className="font-mono font-semibold text-[#1e3a5f]">Estratificação C_q(τ) = Σ q(z) C(τ|z)</div>
            <div className="space-y-2">
              {strataCq.map((s, idx) => (
                <div key={s.name} className="grid grid-cols-3 gap-1.5 bg-white border border-[#e2ddd3] p-2 font-mono text-[11px]">
                  <div className="col-span-3 font-semibold text-[#1c1917]">{s.name}</div>
                  <label>q(z) <input type="number" step={0.05} value={s.qWeight} onChange={(e) => setStrataCq((p) => p.map((r, i) => (i === idx ? { ...r, qWeight: Number(e.target.value) } : r)))} className="w-full border border-[#d6d0c4] px-1 py-0.5" /></label>
                  <label>C₀ <input type="number" step={0.01} value={s.c0} onChange={(e) => setStrataCq((p) => p.map((r, i) => (i === idx ? { ...r, c0: Number(e.target.value) } : r)))} className="w-full border border-[#d6d0c4] px-1 py-0.5" /></label>
                  <label>C₁ <input type="number" step={0.01} value={s.c1} onChange={(e) => setStrataCq((p) => p.map((r, i) => (i === idx ? { ...r, c1: Number(e.target.value) } : r)))} className="w-full border border-[#d6d0c4] px-1 py-0.5" /></label>
                </div>
              ))}
            </div>
            {!cqEval.ok ? (
              <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-2.5 text-[#b91c1c]">{cqEval.reason}</div>
            ) : (
              <div className="border border-[#e2ddd3] bg-white p-2.5 font-mono tabular-nums space-y-1">
                <div>C_q(0) = {(cqEval.value.cq0 * 100).toFixed(2)}% · C_q(1) = {(cqEval.value.cq1 * 100).toFixed(2)}%</div>
                <div className="font-semibold text-[#8c3b19]">ΔC = C₀ − C₁ = {cqEval.value.deltaC.toFixed(4)}</div>
                <p className="font-sans text-[11px] text-[#57534e]">{cqEval.value.causalWarning}</p>
              </div>
            )}
          </div>

          {/* Superfície sintética λ */}
          <div className="min-w-0 border border-[#e2ddd3] bg-[#fbf9f5] p-4 space-y-2.5">
            <div className="font-mono font-semibold text-[#8c3b19]">Superfície C(τ,λ) &amp; Minimax (λ=1 ⇒ 9/22)</div>
            <MathFormula latex={String.raw`C(\tau,\lambda)=0{,}42(1-\tau)^2+0{,}58\tau^2+0{,}12\lambda\tau(1-\tau)`} />
            <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
              <label>
                τ ∈ [0,1]
                <input type="number" step={0.01} min={0} max={1} value={Number(sensTau.toFixed(4))} onChange={(e) => setSensTau(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
              </label>
              <label>
                λ ∈ [0,1]
                <input type="number" step={0.05} min={0} max={1} value={sensLambda} onChange={(e) => setSensLambda(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
              </label>
            </div>
            {sensEval.ok ? (
              <div className="border border-[#e2ddd3] bg-white p-2.5 font-mono tabular-nums space-y-1 text-[11px]">
                <div>C(τ,λ) = <strong>{sensEval.value.surfaceValue.toFixed(6)}</strong></div>
                <div>Ótimo p/ λ atual: τ* = <strong>{sensEval.value.optimalTauForLambda.toFixed(6)}</strong></div>
                <div className="text-[#1e3a5f] font-semibold">
                  Minimax (λ=1): τ_minimax = {sensEval.value.minimaxTau.toFixed(6)} (= 9/22)
                </div>
                <p className="font-sans text-[#57534e]">λ é parâmetro de sensibilidade sintético, não confundimento estimado.</p>
              </div>
            ) : (
              <div className="text-[#b91c1c]">{sensEval.reason}</div>
            )}
          </div>

          {/* Abstenção Seletiva por Contagens */}
          <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="font-mono font-semibold text-[#1c1917]">Abstenção Seletiva (Q vs Erro)</span>
              <button
                type="button"
                onClick={() => {
                  setAbsErrors(0);
                  setAbsClassified(0);
                  setAbsAbstained(25);
                }}
                className="border border-[#8c3b19]/50 bg-white px-2 py-0.5 font-mono text-[10px] text-[#8c3b19]"
              >
                Testar Cobertura Q = 0
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5 font-mono text-[11px]">
              <label>Erros <input type="number" min={0} value={absErrors} onChange={(e) => setAbsErrors(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-1.5 py-1" /></label>
              <label>Classif. <input type="number" min={0} value={absClassified} onChange={(e) => setAbsClassified(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-1.5 py-1" /></label>
              <label>Abstenç. <input type="number" min={0} value={absAbstained} onChange={(e) => setAbsAbstained(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-1.5 py-1" /></label>
            </div>
            {!abstentionEval.ok ? (
              <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-2.5 text-[#b91c1c]">{abstentionEval.reason}</div>
            ) : (
              <div className="border border-[#e2ddd3] bg-white p-2.5 font-mono tabular-nums space-y-1 text-[11px]">
                <div>Cobertura Q = <strong>{(abstentionEval.value.coverageQ * 100).toFixed(2)}%</strong></div>
                <div className="font-semibold text-[#8c3b19]">
                  Erro seletivo = {abstentionEval.value.selectiveError === null ? 'Indefinido' : `${(abstentionEval.value.selectiveError * 100).toFixed(2)}%`}
                </div>
                <p className="font-sans text-[#57534e]">{abstentionEval.value.statusNote}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Vetor das 8 Dimensões da Confusão */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1e3a5f]">
              Vetor multidimensional das oito dimensões da confusão
            </span>
            <h4 className="mt-0.5 font-serif text-xl font-semibold text-[#1c1917]">
              Preservação das oito dimensões sem preencher valores ausentes por zero nem somar unidades incompatíveis
            </h4>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="inline-flex items-center gap-1.5">
              <input type="checkbox" checked={contractDeclared} onChange={(e) => setContractDeclared(e.target.checked)} />
              <span>Critério de agregação declarado</span>
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input type="checkbox" checked={contractNormalized} disabled={!contractDeclared} onChange={(e) => setContractNormalized(e.target.checked)} />
              <span>Escalas normalizadas</span>
            </label>
          </div>
        </div>

        <div className="overflow-x-auto border border-[#e2ddd3]">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] text-[11px] font-semibold uppercase text-[#1c1917]">
                <th className="px-3 py-2">Dimensão</th>
                <th className="px-3 py-2">Medida (vazio = ausente)</th>
                <th className="px-3 py-2">Peso</th>
                <th className="px-3 py-2">Unidade e evidência</th>
                <th className="px-3 py-2">Classificação epistêmica</th>
                <th className="px-3 py-2">Limitação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3] bg-white">
              {dimensions.map((d) => (
                <tr key={d.id}>
                  <td className="px-3 py-2 align-top font-semibold text-[#1c1917] whitespace-nowrap">{d.name}</td>
                  <td className="px-3 py-2 align-top">
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Ausente"
                      value={d.measure === null ? '' : String(d.measure)}
                      onChange={(e) => updateDimensionMeasure(d.id, e.target.value)}
                      className="w-36 border border-[#d6d0c4] bg-[#fbf9f5] px-2 py-1 text-xs tabular-nums"
                    />
                  </td>
                  <td className="px-3 py-2 align-top">
                    <input
                      type="number"
                      step="0.025"
                      min={0}
                      max={1}
                      value={weights[d.id]}
                      onChange={(e) => setWeights((prev) => ({ ...prev, [d.id]: Number(e.target.value) }))}
                      className="w-20 border border-[#d6d0c4] bg-white px-2 py-1 text-xs tabular-nums"
                    />
                  </td>
                  <td className="px-3 py-2 align-top text-[#292524]">
                    <div className="text-[11px] font-medium text-[#57534e]">{d.unit}</div>
                    <div className="mt-0.5">{d.evidence}</div>
                  </td>
                  <td className="px-3 py-2 align-top text-[11px] whitespace-nowrap">
                    <span
                      className={
                        d.epistemicState === 'CALCULADO'
                          ? 'text-[#166534] font-semibold'
                          : d.epistemicState === 'OBSERVADO'
                            ? 'text-[#1e3a5f] font-semibold'
                            : 'text-[#8c3b19] font-semibold'
                      }
                    >
                      {formatEpistemicLabel(d.epistemicState)}
                    </span>
                  </td>
                  <td className="px-3 py-2 align-top text-[#57534e]">{d.limitation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!vector8Eval.ok ? (
          <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-3 text-xs text-[#b91c1c]">
            {formatScientificErrorMessage(vector8Eval.reason)}
          </div>
        ) : (
          <div
            className={`border p-4 text-xs flex flex-wrap items-center justify-between gap-3 ${
              vector8Eval.value.aggregationStatus === 'AGREGADO_SOB_CONTRATO'
                ? 'border-[#166534]/40 bg-[#f0fdf4] text-[#166534]'
                : 'border-[#8c3b19]/30 bg-[#fbf9f5] text-[#1c1917]'
            }`}
          >
            <div className="flex items-start gap-2 max-w-3xl">
              {vector8Eval.value.aggregationStatus === 'AGREGADO_SOB_CONTRATO' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#8c3b19]" aria-hidden="true" />
              )}
              <div>
                <div className="font-semibold">
                  {vector8Eval.value.aggregationStatus === 'AGREGADO_SOB_CONTRATO'
                    ? 'Agregação calculada sob critérios explícitos'
                    : 'Agregação não autorizada com dimensões ausentes ou escalas incompatíveis'}{' '}
                  · Dimensões medidas: {vector8Eval.value.verifiedCount}/8
                </div>
                <p className="mt-1">{vector8Eval.value.aggregationMessage}</p>
              </div>
            </div>
            <div className="text-sm font-semibold tabular-nums">
              Índice agregado:{' '}
              {vector8Eval.value.aggregateScore === null
                ? 'Indisponível (critérios não atendidos)'
                : vector8Eval.value.aggregateScore.toFixed(4)}
            </div>
          </div>
        )}
      </div>

      {/* Comparador S0 vs S1 & Curvas Comparativas Sintéticas de 11 Pontos (Parte II §7.4 & §8) */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-5">
        <div className="border-b border-[#e2ddd3] pb-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
            Parte II §7.4 &amp; §8 · Comparador S₀ vs S₁ &amp; Curvas Comparativas Sintéticas (11 Pontos)
          </span>
          <h4 className="mt-0.5 font-serif text-xl font-semibold text-[#1c1917]">
            Trava de Comparabilidade ΔS = S₀ − S₁ e Ilustração Sintética C₀ (Convencional) vs. C₁ (Ajustado)
          </h4>
        </div>

        {/* S0 vs S1 */}
        <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-4 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono font-semibold text-[#1e3a5f]">
              Comparador S₀ (antes) vs S₁ (após ajuste)
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setScale0('z-MAD');
                  setScale1('z-MAD');
                  setSampleSig0('amostra_2024_N4');
                  setSampleSig1('amostra_2024_N4');
                }}
                className="border border-[#d6d0c4] bg-white px-2.5 py-1 font-mono text-[11px] hover:border-[#1e3a5f]"
              >
                Escalas/Amostras Comparáveis
              </button>
              <button
                type="button"
                onClick={() => {
                  setScale0('z-MAD');
                  setScale1('percentil_bruto');
                }}
                className="border border-[#8c3b19]/50 bg-white px-2.5 py-1 font-mono text-[11px] text-[#8c3b19]"
              >
                Simular Escalas Incompatíveis (Bloqueia ΔS)
              </button>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2 font-mono text-[11px]">
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="min-w-0">S₀ escores <input type="text" value={s0Str} onChange={(e) => setS0Str(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" /></label>
              <label className="min-w-0">S₁ escores <input type="text" value={s1Str} onChange={(e) => setS1Str(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" /></label>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="min-w-0">Escala S₀ / S₁ <div className="mt-1 grid grid-cols-2 gap-1.5"><input type="text" value={scale0} onChange={(e) => setScale0(e.target.value)} className="min-w-0 w-full border border-[#d6d0c4] bg-white px-2 py-1" /><input type="text" value={scale1} onChange={(e) => setScale1(e.target.value)} className="min-w-0 w-full border border-[#d6d0c4] bg-white px-2 py-1" /></div></label>
              <label className="min-w-0">Amostra S₀ / S₁ <div className="mt-1 grid grid-cols-2 gap-1.5"><input type="text" value={sampleSig0} onChange={(e) => setSampleSig0(e.target.value)} className="min-w-0 w-full border border-[#d6d0c4] bg-white px-2 py-1" /><input type="text" value={sampleSig1} onChange={(e) => setSampleSig1(e.target.value)} className="min-w-0 w-full border border-[#d6d0c4] bg-white px-2 py-1" /></div></label>
            </div>
          </div>

          {!s0s1Eval.ok ? (
            <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-3 text-[#b91c1c]">{s0s1Eval.reason}</div>
          ) : (
            <div className="border border-[#e2ddd3] bg-white p-3 space-y-2 font-mono text-[11px] tabular-nums">
              {s0s1Eval.value.deltaSBlocked ? (
                <div className="text-[#b91c1c] font-semibold">{s0s1Eval.value.blockReason}</div>
              ) : (
                <div className="text-[#166534] font-semibold">
                  ΔS = S₀ − S₁ calculado: [{s0s1Eval.value.deltaS?.map((v) => v.toFixed(2)).join(', ')}] · Média |ΔS| = {s0s1Eval.value.meanAbsDeltaS?.toFixed(3)}
                </div>
              )}
              <div className="text-[#44403c]">
                S₀ preservado: [{s0s1Eval.value.s0Scores.join(', ')}] · S₁ preservado: [{s0s1Eval.value.s1Scores.join(', ')}]
              </div>
              <p className="font-sans text-[#8c3b19]">{s0s1Eval.value.warning}</p>
            </div>
          )}
        </div>

        {/* Curvas Comparativas 11 pontos (SVG + Tabela) */}
        {curve11Eval.ok ? (
          <div className="grid gap-4 lg:grid-cols-12 text-xs">
            <div className="min-w-0 lg:col-span-6 border border-[#e2ddd3] bg-[#fbf9f5] p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[#1c1917]">Gráfico comparativo (modelo didático de 11 pontos)</span>
                <span className="border border-[#8c3b19] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#8c3b19]">
                  {formatProvenanceLabel('SINTÉTICO')}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <span className="text-[#8c3b19] font-semibold">― Curva convencional C₀ (mínimo 24,4%)</span>
                <span className="text-[#1e3a5f] font-semibold">-- Curva ajustada C₁ (mínimo 13,0%)</span>
              </div>
              <svg
                viewBox="0 0 440 215"
                role="img"
                aria-label="Curvas comparativas didáticas de 11 pontos: convencional C0 versus ajustada C1"
                className="w-full border border-[#e2ddd3] bg-white"
              >
                <line x1="54" y1="20" x2="54" y2="180" stroke="#d6d0c4" strokeWidth="1" />
                <line x1="54" y1="180" x2="415" y2="180" stroke="#d6d0c4" strokeWidth="1" />
                <text x="16" y="102" textAnchor="middle" transform="rotate(-90 16 102)" fontSize="9" fill="#57534e">
                  Taxa de confusão C(τ) (%)
                </text>
                {[0, 20, 40, 60].map((pct) => {
                  const yPos = 180 - (pct / 65) * 155;
                  return (
                    <g key={pct}>
                      <line x1="50" y1={yPos} x2="415" y2={yPos} stroke="#f3efe7" strokeWidth="1" />
                      <text x="46" y={yPos + 4} textAnchor="end" fontSize="9" fill="#57534e">
                        {pct}%
                      </text>
                    </g>
                  );
                })}
                <polyline
                  fill="none"
                  stroke="#8c3b19"
                  strokeWidth="2.5"
                  points={curve11Eval.value.points
                    .map((p) => `${54 + p.tau * 348},${180 - (p.c0ConventionalPct / 65) * 155}`)
                    .join(' ')}
                />
                <polyline
                  fill="none"
                  stroke="#1e3a5f"
                  strokeWidth="2.5"
                  strokeDasharray="5 3"
                  points={curve11Eval.value.points
                    .map((p) => `${54 + p.tau * 348},${180 - (p.c1AdjustedPct / 65) * 155}`)
                    .join(' ')}
                />
                {curve11Eval.value.points.map((p) => (
                  <g key={p.tau}>
                    <circle cx={54 + p.tau * 348} cy={180 - (p.c0ConventionalPct / 65) * 155} r="3" fill="#8c3b19" />
                    <circle cx={54 + p.tau * 348} cy={180 - (p.c1AdjustedPct / 65) * 155} r="3" fill="#1e3a5f" />
                  </g>
                ))}
                <text x="235" y="202" textAnchor="middle" fontSize="10" fill="#57534e">Limiar de decisão τ ∈ [0,0 ; 1,0]</text>
              </svg>
              <p className="text-[11px] text-[#8c3b19]">{curve11Eval.value.causalDisclaimer}</p>
            </div>

            <div className="min-w-0 lg:col-span-6 overflow-x-auto border border-[#e2ddd3]">
              <table className="w-full border-collapse text-right font-mono text-[11px] tabular-nums">
                <caption className="border-b border-[#e2ddd3] bg-[#f3efe7] px-3 py-2 text-left text-xs font-semibold text-[#1c1917]">
                  Tabela de 11 pontos (modelo didático: τ = 0,0 a 1,0)
                </caption>
                <thead>
                  <tr className="border-b border-[#e2ddd3] text-[#57534e]">
                    <th className="px-2.5 py-1 text-left">τ</th>
                    <th className="px-2.5 py-1">C₀ (%)</th>
                    <th className="px-2.5 py-1">C₁ (%)</th>
                    <th className="px-2.5 py-1">ΔC = C₀ − C₁ (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3] bg-white">
                  {curve11Eval.value.points.map((pt) => (
                    <tr key={pt.tau} className={pt.tau === 0.4 ? 'bg-[#faf7f1] font-semibold' : ''}>
                      <td className="px-2.5 py-1 text-left">{pt.tau.toFixed(1)}</td>
                      <td className="px-2.5 py-1 text-[#8c3b19]">{pt.c0ConventionalPct.toFixed(1)}</td>
                      <td className="px-2.5 py-1 text-[#1e3a5f]">{pt.c1AdjustedPct.toFixed(1)}</td>
                      <td className="px-2.5 py-1 font-semibold text-[#166534]">
                        {pt.deltaCPct >= 0 ? '+' : ''}{pt.deltaCPct.toFixed(1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
