import { useMemo, useState } from 'react';
import { Download, RotateCcw, ShieldAlert } from 'lucide-react';
import {
  DEFAULT_THERAPEUTIC_DIMENSIONS_8,
  evaluateTherapeuticMeasurement,
  type TherapeuticDimensionId,
  type TherapeuticDimensionInput,
} from '../../math/therapeuticMeasurementMath';
import { buildSafeCsv } from '../../math/lvcretivsMath';
import { MathFormula } from '../MathFormula';

function triggerDownload(filename: string, content: string, mime: string) {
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

export function TherapeuticMeasurementPanel() {
  // ΔS = S0 - S1
  const [s0, setS0] = useState(2.8);
  const [s1, setS1] = useState(1.9);
  const [s0Scale, setS0Scale] = useState('z-MAD');
  const [s1Scale, setS1Scale] = useState('z-MAD');
  const [s0SampleRef, setS0SampleRef] = useState('amostra_sintetica_N100');
  const [s1SampleRef, setS1SampleRef] = useState('amostra_sintetica_N100');

  // ΔC = C0 - C1 (Exemplo documental §9: τ = 0,40 -> C0 = 24,40%, C1 = 13%)
  const [c0, setC0] = useState(0.244);
  const [c1, setC1] = useState(0.13);
  const [cComparableReference, setCComparableReference] = useState(true);
  const [cThresholdLabel, setCThresholdLabel] = useState('τ = 0,40 (sintético ilustrativo §9)');

  // T_B = 1 - |B1| / |B0|
  const [b0, setB0] = useState(0.3);
  const [b1, setB1] = useState(0.1);
  const [hasIdentifiedReference, setHasIdentifiedReference] = useState(true);
  const [biasesComparable, setBiasesComparable] = useState(true);
  const [biasEstimationBasis, setBiasEstimationBasis] = useState<
    'SIMULATION_EXPECTED_BIAS' | 'SINGLE_ESTIMATE_ERROR'
  >('SIMULATION_EXPECTED_BIAS');

  // Vetor 8D + índice condicional Σ w_j c_j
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
    setS0SampleRef('amostra_sintetica_N100');
    setS1SampleRef('amostra_sintetica_N100');
    setC0(0.244);
    setC1(0.13);
    setCComparableReference(true);
    setCThresholdLabel('τ = 0,40 (sintético ilustrativo §9)');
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

  const handleExportJson = () => {
    const payload = {
      module: 'LVCRETIVS_MENSURACAO_TERAPEUTICA_SEC9',
      provenance: 'SINTETICO_ILUSTRATIVO',
      governance: 'TRUTHMODE OCKHAM EPISTÊMICO v3.0 · FAIL-CLOSED',
      generatedAtIso: new Date().toISOString(),
      inputs: {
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
        normalizationJustified,
      },
      outputs: result,
    };
    triggerDownload(
      'lvcretivs-mensuracao-terapeutica-sec9.json',
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
  };

  const handleExportCsv = () => {
    const csv = buildSafeCsv(
      ['Dimensao', 'Indicador_Candidato', 'Valor_Ausente_Nao_Zero', 'Denominador', 'Unidade', 'Peso', 'Estado'],
      result.dimensionsBlock.dimensionsPreserved.map((d) => [
        d.label,
        d.candidateIndicator,
        d.value === null ? 'AUSENTE (NÃO_VERIFICADO)' : d.value,
        d.denominator,
        d.unit,
        d.weight,
        d.state,
      ])
    );
    triggerDownload(
      'lvcretivs-terapeutica-8-dimensoes.csv',
      csv,
      'text/csv;charset=utf-8'
    );
  };

  return (
    <div
      id="lab-e-terapeutica"
      className="mt-6 scroll-mt-24 space-y-5 border-t-2 border-[#8c3b19] pt-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border border-[#e2ddd3] bg-white p-4">
        <div className="min-w-0 flex-1 space-y-1.5">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8c3b19]">
            Laboratório Específico Integrado ao Módulo de Sensibilidade · Relatório §9 (L136–L156) · DADOS SINTÉTICOS
          </span>
          <h4 className="font-serif text-xl font-semibold text-[#1c1917]">
            Mensuração da Terapêutica Epistemológica: ΔS, ΔC, Índice Candidato T_B e Vetor de 8 Dimensões
          </h4>
          <p className="text-xs leading-relaxed text-[#44403c]">
            Bloqueia automaticamente escalas/amostras incompatíveis, ausência de referência identificada, denominador{' '}
            <code className="font-mono">B0 = 0</code> e coerção de dimensões ausentes para zero.{' '}
            <strong>Nota:</strong> a terapêutica é epistemológica, não clínica; <code className="font-mono">T_B</code> é
            índice candidato não validado.
          </p>
          <div className="overflow-x-auto pt-1">
            <MathFormula
              latex={String.raw`\begin{aligned} \Delta S &= S_0 - S_1, \quad \Delta C = C_0 - C_1 \\ T_B &= 1 - \frac{|B_1|}{|B_0|}\;(B_0\neq 0), \quad I_w = \sum_{j=1}^8 w_j c_j \end{aligned}`}
            />
          </div>
        </div>

        <div className="flex max-w-full flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={resetDefaults}
            className="inline-flex items-center gap-1.5 border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1.5 font-mono text-[11px] text-[#1c1917] hover:border-[#8c3b19]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Restaurar §9</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 border border-[#d6d0c4] bg-white px-2.5 py-1.5 font-mono text-[11px] text-[#1e3a5f] hover:border-[#1e3a5f]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>JSON Auditável</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 border border-[#d6d0c4] bg-white px-2.5 py-1.5 font-mono text-[11px] text-[#1c1917] hover:border-[#8c3b19]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>CSV 8D</span>
          </button>
        </div>
      </div>

      {/* Presets rápidos de teste fail-closed */}
      <div className="flex flex-wrap gap-2 text-xs">
        <button
          type="button"
          onClick={resetDefaults}
          className="border border-[#d6d0c4] bg-white px-3 py-1.5 text-[#1c1917] hover:border-[#1e3a5f]"
        >
          Preset §9 (C0=24,40% → C1=13%, B0=0,30 → B1=0,10)
        </button>
        <button
          type="button"
          onClick={() => {
            setHasIdentifiedReference(true);
            setBiasesComparable(true);
            setB0(0);
            setB1(0.1);
          }}
          className="border border-[#8c3b19]/50 bg-white px-3 py-1.5 text-[#8c3b19] hover:border-[#8c3b19]"
        >
          Testar Bloqueio B0 = 0
        </button>
        <button
          type="button"
          onClick={() => {
            setHasIdentifiedReference(false);
          }}
          className="border border-[#8c3b19]/50 bg-white px-3 py-1.5 text-[#8c3b19] hover:border-[#8c3b19]"
        >
          Testar Sem Referência Identificada
        </button>
        <button
          type="button"
          onClick={() => {
            setS0Scale('z-MAD');
            setS1Scale('escore-bruto-sem-padronizacao');
          }}
          className="border border-[#8c3b19]/50 bg-white px-3 py-1.5 text-[#8c3b19] hover:border-[#8c3b19]"
        >
          Testar Escalas Incompatíveis (S0/S1)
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
          className="border border-[#1e3a5f]/50 bg-white px-3 py-1.5 text-[#1e3a5f] hover:border-[#1e3a5f]"
        >
          Testar Estimativa Isolada (Erro ≠ Viés)
        </button>
      </div>

      {/* Blocos ΔS, ΔC e T_B */}
      <div className="grid min-w-0 gap-4 lg:grid-cols-3">
        {/* Bloco 1: S0 / S1 -> ΔS */}
        <div className="min-w-0 space-y-3 border border-[#e2ddd3] bg-white p-4 text-xs">
          <h5 className="font-mono font-semibold uppercase text-[#1e3a5f]">
            1. Escores S0 vs. S1 (ΔS = S0 − S1)
          </h5>
          <div className="grid grid-cols-2 gap-2">
            <label>
              S0 (antes)
              <input
                type="number"
                step={0.1}
                value={s0}
                onChange={(e) => setS0(Number(e.target.value))}
                className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums"
              />
            </label>
            <label>
              S1 (após ajuste)
              <input
                type="number"
                step={0.1}
                value={s1}
                onChange={(e) => setS1(Number(e.target.value))}
                className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums"
              />
            </label>
            <label>
              Escala S0
              <input
                type="text"
                value={s0Scale}
                onChange={(e) => setS0Scale(e.target.value)}
                className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono"
              />
            </label>
            <label>
              Escala S1
              <input
                type="text"
                value={s1Scale}
                onChange={(e) => setS1Scale(e.target.value)}
                className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono"
              />
            </label>
            <label>
              Referência/Amostra S0
              <input
                type="text"
                value={s0SampleRef}
                onChange={(e) => setS0SampleRef(e.target.value)}
                className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono"
              />
            </label>
            <label>
              Referência/Amostra S1
              <input
                type="text"
                value={s1SampleRef}
                onChange={(e) => setS1SampleRef(e.target.value)}
                className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono"
              />
            </label>
          </div>

          {result.deltaSBlock.allowed && result.deltaSBlock.deltaS !== null ? (
            <div className="space-y-1.5 border-t border-[#e2ddd3] pt-2.5">
              <div className="flex justify-between font-mono font-semibold text-[#1c1917] tabular-nums">
                <span>ΔS = S0 − S1</span>
                <span>{result.deltaSBlock.deltaS.toFixed(4)}</span>
              </div>
              <div className="font-mono text-[11px] text-[#1e3a5f]">
                Padrão: {result.deltaSBlock.trajectory}
              </div>
              <p className="text-[11px] leading-relaxed text-[#57534e]">
                {result.deltaSBlock.epistemicWarning}
              </p>
            </div>
          ) : (
            <div className="flex items-start gap-2 border border-[#b91c1c]/40 bg-[#fef2f2] p-2.5 text-[11px] text-[#991b1b]">
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{result.deltaSBlock.reason}</span>
            </div>
          )}
        </div>

        {/* Bloco 2: C0 / C1 -> ΔC absoluta e relativa */}
        <div className="min-w-0 space-y-3 border border-[#e2ddd3] bg-white p-4 text-xs">
          <h5 className="font-mono font-semibold uppercase text-[#8c3b19]">
            2. Erro Classificatório C0 vs. C1 (ΔC)
          </h5>
          <div className="grid grid-cols-2 gap-2">
            <label>
              C0 (proporção [0,1])
              <input
                type="number"
                step={0.001}
                min={0}
                max={1}
                value={c0}
                onChange={(e) => setC0(Number(e.target.value))}
                className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums"
              />
            </label>
            <label>
              C1 (proporção [0,1])
              <input
                type="number"
                step={0.001}
                min={0}
                max={1}
                value={c1}
                onChange={(e) => setC1(Number(e.target.value))}
                className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums"
              />
            </label>
          </div>
          <label className="block">
            Limiar / Contexto
            <input
              type="text"
              value={cThresholdLabel}
              onChange={(e) => setCThresholdLabel(e.target.value)}
              className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono"
            />
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-[#292524]">
            <input
              type="checkbox"
              checked={cComparableReference}
              onChange={(e) => setCComparableReference(e.target.checked)}
              className="h-3.5 w-3.5 accent-[#1e3a5f]"
            />
            <span>Referência, população e limiar comparáveis</span>
          </label>

          {result.deltaCBlock.allowed && result.deltaCBlock.absoluteReductionPp !== null ? (
            <div className="space-y-1.5 border-t border-[#e2ddd3] pt-2.5 tabular-nums">
              <div className="flex justify-between font-mono font-semibold text-[#1c1917]">
                <span>Redução absoluta ΔC</span>
                <span>{result.deltaCBlock.absoluteReductionPp.toFixed(2)} p.p.</span>
              </div>
              <div className="flex justify-between font-mono font-semibold text-[#8c3b19]">
                <span>Redução relativa ΔC/C0</span>
                <span>
                  {result.deltaCBlock.relativeReductionPct !== null
                    ? `${result.deltaCBlock.relativeReductionPct.toFixed(4)}%`
                    : 'INDEFINIDO (C0=0)'}
                </span>
              </div>
              {result.deltaCBlock.relativeReductionBlockedReason ? (
                <p className="text-[11px] text-[#991b1b]">
                  {result.deltaCBlock.relativeReductionBlockedReason}
                </p>
              ) : null}
              <p className="text-[11px] leading-relaxed text-[#57534e]">
                {result.deltaCBlock.epistemicWarning}
              </p>
            </div>
          ) : (
            <div className="flex items-start gap-2 border border-[#b91c1c]/40 bg-[#fef2f2] p-2.5 text-[11px] text-[#991b1b]">
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{result.deltaCBlock.reason}</span>
            </div>
          )}
        </div>

        {/* Bloco 3: B0 / B1 -> Índice candidato T_B */}
        <div className="min-w-0 space-y-3 border border-[#e2ddd3] bg-white p-4 text-xs">
          <h5 className="font-mono font-semibold uppercase text-[#1c1917]">
            3. Índice Candidato de Viés T_B (Não Validado)
          </h5>
          <div className="grid grid-cols-2 gap-2">
            <label>
              B0 (viés inicial)
              <input
                type="number"
                step={0.05}
                value={b0}
                onChange={(e) => setB0(Number(e.target.value))}
                className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums"
              />
            </label>
            <label>
              B1 (viés após ajuste)
              <input
                type="number"
                step={0.05}
                value={b1}
                onChange={(e) => setB1(Number(e.target.value))}
                className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums"
              />
            </label>
          </div>

          <label className="block">
            Natureza de B_j frente a θ*
            <select
              value={biasEstimationBasis}
              onChange={(e) =>
                setBiasEstimationBasis(
                  e.target.value as 'SIMULATION_EXPECTED_BIAS' | 'SINGLE_ESTIMATE_ERROR'
                )
              }
              className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 font-mono text-[11px]"
            >
              <option value="SIMULATION_EXPECTED_BIAS">
                Simulação: viés esperado E[θ̂_j] − θ*
              </option>
              <option value="SINGLE_ESTIMATE_ERROR">
                Estimativa isolada: erro θ̂ − θ* (≠ viés estatístico)
              </option>
            </select>
          </label>

          <div className="space-y-1">
            <label className="flex cursor-pointer items-center gap-2 text-[#292524]">
              <input
                type="checkbox"
                checked={hasIdentifiedReference}
                onChange={(e) => setHasIdentifiedReference(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#1e3a5f]"
              />
              <span>Referência causal identificada (θ*) disponível</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-[#292524]">
              <input
                type="checkbox"
                checked={biasesComparable}
                onChange={(e) => setBiasesComparable(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#1e3a5f]"
              />
              <span>Vieses B0 e B1 na mesma escala e estimando</span>
            </label>
          </div>

          {result.biasIndexBlock.singleEstimateWarning ? (
            <div className="border border-[#b45309]/40 bg-[#fffbeb] p-2 text-[11px] font-medium text-[#92400e]">
              {result.biasIndexBlock.singleEstimateWarning}
            </div>
          ) : null}

          {result.biasIndexBlock.allowed && result.biasIndexBlock.tB !== null ? (
            <div className="space-y-1.5 border-t border-[#e2ddd3] pt-2.5 tabular-nums">
              <div className="flex justify-between font-mono font-semibold text-[#1e3a5f]">
                <span>T_B = 1 − |B1|/|B0|</span>
                <span>{result.biasIndexBlock.tB.toFixed(4)}</span>
              </div>
              <p className="text-[11px] leading-relaxed text-[#292524]">
                {result.biasIndexBlock.interpretation}
              </p>
              <p className="font-mono text-[10px] text-[#8c3b19]">
                STATUS: {result.biasIndexBlock.candidateStatus}
              </p>
            </div>
          ) : (
            <div className="flex items-start gap-2 border border-[#b91c1c]/40 bg-[#fef2f2] p-2.5 text-[11px] text-[#991b1b]">
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{result.biasIndexBlock.reason}</span>
            </div>
          )}
        </div>
      </div>

      {/* Bloco 4: Vetor de 8 Dimensões Separadas + Índice Condicional Σ w_j c_j */}
      <div className="space-y-3 border border-[#e2ddd3] bg-white p-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2ddd3] pb-2.5">
          <div>
            <h5 className="font-mono font-semibold uppercase text-[#1c1917]">
              4. Vetor Preservado das 8 Dimensões (§9) e Índice Ponderado Condicional Σ w_j c_j
            </h5>
            <p className="mt-0.5 text-[11px] text-[#57534e]">
              Cada dimensão é exibida separadamente com denominador e estado. Deixe vazio para ausência — valores ausentes
              NUNCA são imputados como zero.
            </p>
          </div>
          <div className="font-mono text-[11px] tabular-nums text-[#57534e]">
            Preenchidas: {result.dimensionsBlock.verifiedCount}/8 · Ausentes:{' '}
            {result.dimensionsBlock.missingCount}/8 · Σw ={' '}
            {Number.isFinite(result.dimensionsBlock.weightSum)
              ? result.dimensionsBlock.weightSum.toFixed(3)
              : 'INVÁLIDO'}
          </div>
        </div>

        <div className="overflow-x-auto border border-[#e2ddd3]">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs tabular-nums">
            <thead>
              <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono text-[11px] text-[#57534e]">
                <th className="px-2.5 py-2">Dimensão</th>
                <th className="px-2.5 py-2">Indicador Candidato</th>
                <th className="px-2.5 py-2">Valor c_j [0,1] (vazio = ausente)</th>
                <th className="px-2.5 py-2">Peso w_j</th>
                <th className="px-2.5 py-2">Denominador / Unidade</th>
                <th className="px-2.5 py-2">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3]">
              {result.dimensionsBlock.dimensionsPreserved.map((dim) => (
                <tr key={dim.id} className="hover:bg-[#fbf9f5]">
                  <td className="px-2.5 py-1.5 font-medium text-[#1c1917]">{dim.label}</td>
                  <td className="px-2.5 py-1.5 text-[#44403c]">{dim.candidateIndicator}</td>
                  <td className="px-2.5 py-1.5">
                    <input
                      type="number"
                      step={0.01}
                      min={0}
                      max={1}
                      placeholder="AUSENTE"
                      aria-label={`Valor dimensão ${dim.label}`}
                      value={dim.value === null ? '' : dim.value}
                      onChange={(e) => updateDimensionValue(dim.id, e.target.value)}
                      className="w-24 border border-[#d6d0c4] bg-white px-2 py-1 font-mono text-xs"
                    />
                  </td>
                  <td className="px-2.5 py-1.5">
                    <input
                      type="number"
                      step={0.025}
                      min={0}
                      max={1}
                      aria-label={`Peso dimensão ${dim.label}`}
                      value={dim.weight}
                      onChange={(e) => updateDimensionWeight(dim.id, e.target.value)}
                      className="w-20 border border-[#d6d0c4] bg-white px-2 py-1 font-mono text-xs"
                    />
                  </td>
                  <td className="px-2.5 py-1.5 text-[11px] text-[#57534e]">
                    {dim.denominator} · <span className="font-mono">{dim.unit}</span>
                  </td>
                  <td className="px-2.5 py-1.5 font-mono text-[11px]">
                    <span
                      className={
                        dim.value === null
                          ? 'text-[#8c3b19]'
                          : 'font-semibold text-[#1e3a5f]'
                      }
                    >
                      {dim.value === null ? 'AUSENTE (≠0)' : dim.state}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#e2ddd3] pt-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-[#1c1917]">
            <input
              type="checkbox"
              checked={normalizationJustified}
              onChange={(e) => setNormalizationJustified(e.target.checked)}
              className="h-4 w-4 accent-[#1e3a5f]"
            />
            <span>
              Declaro normalização comparável justificada (unidades compatíveis em [0,1] e validação documental)
            </span>
          </label>

          <div className="font-mono text-xs tabular-nums">
            {result.dimensionsBlock.weightedIndexAllowed &&
            result.dimensionsBlock.weightedIndex !== null ? (
              <span className="font-semibold text-[#166534]">
                Σ w_j c_j = {result.dimensionsBlock.weightedIndex.toFixed(4)} (índice candidato)
              </span>
            ) : (
              <span className="font-semibold text-[#8c3b19]">
                Índice Composto BLOQUEADO ({result.dimensionsBlock.weightedIndexCode})
              </span>
            )}
          </div>
        </div>
        <p className="text-[11px] text-[#57534e]">{result.dimensionsBlock.weightedIndexReason}</p>
      </div>
    </div>
  );
}
