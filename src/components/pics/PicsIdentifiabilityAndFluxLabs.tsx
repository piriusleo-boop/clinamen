import { useMemo, useState } from 'react';
import { MathFormula } from '../MathFormula';
import { EpistemicMeta } from '../EpistemicMeta';
import { COMPETING_HYPOTHESES_H01_H13 } from '../../data/picsCaseStudyData';
import {
  evaluateCaptureSensitivityBounds,
  evaluateFiveEquivalentWorlds,
  evaluateFlowConservation,
  evaluateMarginsDecomposition,
  evaluateMultiplicativeRatioDecomposition,
  evaluateMunicipalNetBalance,
  evaluateObservationModel,
  formatBigIntPtBr,
  type PicsUnitKind,
  type UnitPanelObservation,
} from '../../math/picsCaseStudyMath';
import {
  formatEpistemicLabel,
  formatScientificErrorMessage,
} from '../../utils/scientificPresentation';

interface PicsIdentifiabilityAndFluxLabsProps {
  onMutateSource: (sourceKey: string) => void;
}

const SYNTHETIC_UNIT_PANEL: UnitPanelObservation[] = [
  { unitId: 'MUN-001 (Presente)', r2022: 1200n, r2024: 1850n },
  { unitId: 'MUN-002 (Presente)', r2022: 800n, r2024: 700n },
  { unitId: 'MUN-003 (Entrante)', r2022: null, r2024: 640n },
  { unitId: 'MUN-004 (Saínte)', r2022: 350n, r2024: null },
];

export function PicsIdentifiabilityAndFluxLabs({
  onMutateSource,
}: PicsIdentifiabilityAndFluxLabsProps) {
  const [obsN, setObsN] = useState(1000);
  const [obsD, setObsD] = useState(0.1);
  const [obsA, setObsA] = useState(0.5);
  const [obsF, setObsF] = useState(2.0);
  const [obsC, setObsC] = useState(0.8);
  const [obsB, setObsB] = useState(0);

  const worlds = useMemo(() => evaluateFiveEquivalentWorlds(), []);
  const [selectedWorldId, setSelectedWorldId] = useState<'W1' | 'W2' | 'W3' | 'W4' | 'W5'>('W5');

  const [observedRatio, setObservedRatio] = useState(1.7);
  const [cMin, setCMin] = useState(0.5);
  const [cMax, setCMax] = useState(1.0);

  const [selectedHypId, setSelectedHypId] = useState<string>('H06');

  const [syntheticExits, setSyntheticExits] = useState(200);
  const [showEmpiricalPanelBlock, setShowEmpiricalPanelBlock] = useState(true);

  const [qVal, setQVal] = useState(500);
  const [dVal, setDVal] = useState(320);
  const [yVal, setYVal] = useState(210);
  const [xVal, setXVal] = useState(60);
  const [yUnitMode, setYUnitMode] = useState<PicsUnitKind>('solicitacoes_fila');

  const obsResult = useMemo(
    () =>
      evaluateObservationModel({
        N: obsN,
        d: obsD,
        a: obsA,
        f: obsF,
        c: obsC,
        b: obsB,
      }),
    [obsN, obsD, obsA, obsF, obsC, obsB]
  );

  const activeWorld = useMemo(
    () => worlds.find((w) => w.id === selectedWorldId) ?? worlds[0],
    [worlds, selectedWorldId]
  );

  const worldDecomp = useMemo(
    () => evaluateMultiplicativeRatioDecomposition(activeWorld.t0, activeWorld.t1),
    [activeWorld]
  );

  const captureResult = useMemo(
    () => evaluateCaptureSensitivityBounds(observedRatio, cMin, cMax),
    [observedRatio, cMin, cMax]
  );

  const municipalResult = useMemo(
    () => evaluateMunicipalNetBalance(4659n, 4675n, BigInt(Math.max(0, Math.round(syntheticExits)))),
    [syntheticExits]
  );

  const marginsResult = useMemo(
    () => evaluateMarginsDecomposition(showEmpiricalPanelBlock ? null : SYNTHETIC_UNIT_PANEL),
    [showEmpiricalPanelBlock]
  );

  const flowResult = useMemo(
    () =>
      evaluateFlowConservation({
        qUnit: 'solicitacoes_fila',
        dUnit: 'solicitacoes_fila',
        yUnit: yUnitMode,
        xUnit: 'solicitacoes_fila',
        Q_t: BigInt(Math.max(0, Math.round(qVal))),
        D_t: BigInt(Math.max(0, Math.round(dVal))),
        Y_t: BigInt(Math.max(0, Math.round(yVal))),
        X_t: BigInt(Math.max(0, Math.round(xVal))),
      }),
    [qVal, dVal, yVal, xVal, yUnitMode]
  );

  const activeHypothesis = useMemo(
    () =>
      COMPETING_HYPOTHESES_H01_H13.find((h) => h.id === selectedHypId) ??
      COMPETING_HYPOTHESES_H01_H13[0],
    [selectedHypId]
  );

  return (
    <div className="space-y-8 min-w-0">
      {/* Modelo formal de observação R = N·d·a·f·c + b */}
      <section className="border border-[#e2ddd3] bg-white p-5 space-y-5 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
              Modelo formal de observação e não identificabilidade
            </h3>
            <p className="mt-1 text-sm text-[#44403c]">
              Demonstra por que a contagem registrada <em>R</em> combina seis parâmetros estruturais em um único
              número, sujeitos a restrições de domínio (<em>d</em>, <em>a</em> e <em>c</em> entre 0 e 1).
            </p>
          </div>
          <EpistemicMeta
            state="CALCULADO"
            genealogy="Simulação didática do modelo de observação"
            extra="Inferência condicionada a premissas"
          />
        </div>

        <MathFormula
          display
          latex="\begin{aligned}E &= N \cdot d \cdot a \cdot f, \qquad R = E \cdot c + b \\ \frac{R_{24}}{R_{22}} &= \frac{N_{24}}{N_{22}}\cdot\frac{d_{24}}{d_{22}}\cdot\frac{a_{24}}{a_{22}}\cdot\frac{f_{24}}{f_{22}}\cdot\frac{c_{24}}{c_{22}} \quad (b_{22}=b_{24}=0)\end{aligned}"
        />
        <p className="text-xs leading-relaxed text-[#57534e]">
          Onde <em>N</em> é a população de referência, <em>d</em> a fração com demanda, <em>a</em> a probabilidade de
          acesso, <em>f</em> a frequência média por usuário, <em>c</em> a taxa de captura no sistema de informação e{' '}
          <em>b</em> o componente aditivo de duplicidades ou ruído de registro.
        </p>

        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6 text-xs">
          {[
            { id: 'obs-N', label: 'N (População ≥ 0)', val: obsN, step: 100, set: setObsN },
            { id: 'obs-d', label: 'd (Demanda 0–1)', val: obsD, step: 0.05, set: setObsD },
            { id: 'obs-a', label: 'a (Acesso 0–1)', val: obsA, step: 0.05, set: setObsA },
            { id: 'obs-f', label: 'f (Frequência ≥ 0)', val: obsF, step: 0.2, set: setObsF },
            { id: 'obs-c', label: 'c (Captura 0–1)', val: obsC, step: 0.05, set: setObsC },
            { id: 'obs-b', label: 'b (Ruído/duplic. ≥ 0)', val: obsB, step: 10, set: setObsB },
          ].map((ctrl) => (
            <label key={ctrl.id} className="block space-y-1">
              <span className="text-[11px] font-medium text-[#57534e]">{ctrl.label}</span>
              <input
                type="number"
                step={ctrl.step}
                value={ctrl.val}
                onChange={(e) => ctrl.set(Number(e.target.value))}
                className="w-full border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1.5 text-xs text-[#1c1917] tabular-nums"
              />
            </label>
          ))}
        </div>

        {obsResult.status === 'VALIDO' && obsResult.value ? (
          <div className="grid gap-3 sm:grid-cols-3 text-xs">
            <div className="border border-[#e2ddd3] bg-[#faf7f1] p-3">
              <div className="text-[11px] font-medium text-[#57534e]">Eventos reais (E = N·d·a·f)</div>
              <div className="mt-1 text-lg font-semibold text-[#1e3a5f] tabular-nums">
                {obsResult.value.E_real.toFixed(2)}
              </div>
            </div>
            <div className="border border-[#e2ddd3] bg-[#faf7f1] p-3">
              <div className="text-[11px] font-medium text-[#57534e]">Registros observados (R = E·c + b)</div>
              <div className="mt-1 text-lg font-semibold text-[#8c3b19] tabular-nums">
                {obsResult.value.R_observed.toFixed(2)}
              </div>
            </div>
            <div className="border border-[#e2ddd3] bg-[#faf7f1] p-3">
              <div className="text-[11px] font-medium text-[#57534e]">Fração de ruído aditivo (b / R)</div>
              <div className="mt-1 text-lg font-semibold text-[#1c1917] tabular-nums">
                {(obsResult.value.noiseShareOfR * 100).toFixed(2)}%
              </div>
            </div>
          </div>
        ) : (
          <div className="border border-[#8c3b19]/50 bg-[#fdf3ee] p-3 text-xs text-[#7c2d12]">
            <strong>{formatEpistemicLabel(obsResult.status)}:</strong>{' '}
            {formatScientificErrorMessage(obsResult.reason)}
          </div>
        )}
      </section>

      {/* Cinco mundos observacionalmente equivalentes (W1–W5) */}
      <section className="border border-[#e2ddd3] bg-white p-5 space-y-5 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
              Cinco cenários observacionalmente equivalentes (W1–W5)
            </h3>
            <p className="mt-1 text-sm text-[#44403c]">
              Contramodelos exatos em que todos os cenários produzem o mesmo salto observado de 100 para 170 (+70%) nos
              registros <em>R</em>, podendo corresponder a expansão da procura (W1), ampliação da oferta (W2), maior
              frequência (W3), pura elevação da captura (W4) ou até queda real de −15% (W5).
            </p>
          </div>
          <EpistemicMeta
            state="CALCULADO"
            genealogy="Contramodelos determinísticos W1–W5"
            extra="Inferência condicionada a premissas"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {worlds.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setSelectedWorldId(w.id)}
              className={`border px-3 py-1.5 text-xs font-medium transition-colors tabular-nums ${
                selectedWorldId === w.id
                  ? 'border-[#8c3b19] bg-[#8c3b19] text-white'
                  : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#1c1917] hover:border-[#8c3b19]'
              }`}
            >
              {w.id}: R {w.r0}→{w.r1} | E {w.e0}→{w.e1} ({w.eGrowthPct >= 0 ? '+' : ''}
              {w.eGrowthPct.toFixed(0)}%)
            </button>
          ))}
        </div>

        <div className="border border-[#e2ddd3] bg-[#faf7f1] p-4 space-y-3 text-xs">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="font-serif text-lg font-semibold text-[#1c1917]">{activeWorld.title}</h4>
            <span className="text-xs font-semibold text-[#8c3b19] tabular-nums">
              Observado R: {activeWorld.r0} → {activeWorld.r1} (+{activeWorld.rGrowthPct.toFixed(1)}%) · Real E:{' '}
              {activeWorld.e0} → {activeWorld.e1} ({activeWorld.eGrowthPct >= 0 ? '+' : ''}
              {activeWorld.eGrowthPct.toFixed(1)}%)
            </span>
          </div>
          <p className="text-[#292524]">
            <strong>Mecanismo:</strong> {activeWorld.mechanism}
          </p>
          <p className="text-[#1e3a5f]">
            <strong>Implicação para a política pública:</strong> {activeWorld.policyImplication}
          </p>
          {worldDecomp.value ? (
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 border-t border-[#e2ddd3] pt-3 text-xs tabular-nums">
              <div>N₁/N₀ = {worldDecomp.value.ratioN.toFixed(2)}</div>
              <div>d₁/d₀ = {worldDecomp.value.ratioD.toFixed(2)}</div>
              <div>a₁/a₀ = {worldDecomp.value.ratioA.toFixed(2)}</div>
              <div>f₁/f₀ = {worldDecomp.value.ratioF.toFixed(2)}</div>
              <div>c₁/c₀ = {worldDecomp.value.ratioC.toFixed(2)}</div>
              <div className="font-semibold text-[#8c3b19]">
                R₁/R₀ = {worldDecomp.value.productRatioR.toFixed(2)}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Limites condicionais de sensibilidade à captura / subnotificação */}
      <section className="border border-[#e2ddd3] bg-white p-5 space-y-4 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
              Limites condicionais de sensibilidade à captura e subnotificação
            </h3>
            <p className="mt-1 text-sm text-[#44403c]">
              Sob a hipótese de captura limitada ao intervalo 0 &lt; <em>c</em><sub>mín</sub> ≤ <em>c</em><sub>máx</sub>{' '}
              ≤ 1 e ruído aditivo nulo (<em>b</em> = 0), determina a faixa algébrica de variação real compatível com a
              razão observada nos registros.
            </p>
          </div>
          <EpistemicMeta
            state="CALCULADO"
            genealogy="Limites algébricos condicionais (não constituem intervalo de confiança estatístico)"
            extra="Inferência condicionada a premissas"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3 text-xs">
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-[#57534e]">Razão observada (R₂₄ / R₂₂)</span>
            <input
              type="number"
              step="0.01"
              value={observedRatio}
              onChange={(e) => {
                setObservedRatio(Number(e.target.value));
                onMutateSource('capture_assumptions');
              }}
              className="w-full border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1.5 text-xs tabular-nums"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-[#57534e]">Captura mínima (0 &lt; cₘᵢₙ ≤ cₘₐₓ)</span>
            <input
              type="number"
              step="0.05"
              value={cMin}
              onChange={(e) => {
                setCMin(Number(e.target.value));
                onMutateSource('capture_assumptions');
              }}
              className="w-full border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1.5 text-xs tabular-nums"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-[#57534e]">Captura máxima (cₘᵢₙ ≤ cₘₐₓ ≤ 1)</span>
            <input
              type="number"
              step="0.05"
              value={cMax}
              onChange={(e) => {
                setCMax(Number(e.target.value));
                onMutateSource('capture_assumptions');
              }}
              className="w-full border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1.5 text-xs tabular-nums"
            />
          </label>
        </div>

        {captureResult.status === 'VALIDO' && captureResult.value ? (
          <div className="border border-[#1e3a5f]/30 bg-[#f4f7fa] p-4 space-y-2 text-xs">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <div className="text-[11px] font-medium text-[#57534e]">Limite inferior (E₂₄ / E₂₂)</div>
                <div className="mt-1 text-base font-semibold text-[#8c3b19] tabular-nums">
                  {captureResult.value.lowerBoundRatio.toFixed(4)} (
                  {captureResult.value.lowerBoundGrowthPct >= 0 ? '+' : ''}
                  {captureResult.value.lowerBoundGrowthPct.toFixed(1)}%)
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-[#57534e]">Limite superior (E₂₄ / E₂₂)</div>
                <div className="mt-1 text-base font-semibold text-[#1e3a5f] tabular-nums">
                  {captureResult.value.upperBoundRatio.toFixed(4)} (+
                  {captureResult.value.upperBoundGrowthPct.toFixed(1)}%)
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-[#57534e]">Admite queda real (E₂₄ &lt; E₂₂)?</div>
                <div className="mt-1 text-base font-semibold text-[#1c1917]">
                  {captureResult.value.admitsRealDecline ? 'Sim (limite inferior menor que 1)' : 'Não nesta faixa'}
                </div>
              </div>
            </div>
            <p className="text-[11px] text-[#44403c] border-t border-[#d6d0c4] pt-2">
              <strong>Observação metodológica:</strong> {captureResult.value.warning}
            </p>
          </div>
        ) : (
          <div className="border border-[#8c3b19]/50 bg-[#fdf3ee] p-3 text-xs text-[#7c2d12]">
            <strong>{formatEpistemicLabel(captureResult.status)}:</strong>{' '}
            {formatScientificErrorMessage(captureResult.reason)}
          </div>
        )}
      </section>

      {/* 13 Hipóteses concorrentes (H01–H13) */}
      <section className="border border-[#e2ddd3] bg-white p-5 space-y-4 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
              Hipóteses explicativas concorrentes (H01–H13)
            </h3>
            <p className="mt-1 text-sm text-[#44403c]">
              Apresentação estruturada sem atribuição de probabilidades arbitrárias e sem pressupor exclusividade mútua,
              uma vez que múltiplos mecanismos podem atuar de maneira combinada (H13).
            </p>
          </div>
          <EpistemicMeta
            state="ESTIMADO"
            genealogy="Conjunto de 13 hipóteses explicativas admissíveis"
            extra="Hipóteses explicativas pendentes de teste empírico discriminante"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {COMPETING_HYPOTHESES_H01_H13.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => setSelectedHypId(h.id)}
              className={`border px-2.5 py-1 text-xs font-medium transition-colors ${
                selectedHypId === h.id
                  ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white'
                  : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#1c1917] hover:border-[#1e3a5f]'
              }`}
            >
              {h.id}
            </button>
          ))}
        </div>

        <div className="border border-[#e2ddd3] bg-[#faf7f1] p-4 space-y-2 text-xs">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="font-serif text-lg font-semibold text-[#1c1917]">
              {activeHypothesis.id} — {activeHypothesis.title}
            </h4>
            <span className="text-xs font-medium text-[#8c3b19]">
              Parâmetro-alvo: {activeHypothesis.parameterTarget} · {formatEpistemicLabel(activeHypothesis.status)}
            </span>
          </div>
          <p className="text-[#292524]">
            <strong>Mecanismo:</strong> {activeHypothesis.mechanism}
          </p>
          <div className="grid gap-3 md:grid-cols-3 pt-2">
            <div className="border border-[#e2ddd3] bg-white p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#1e3a5f]">
                Evidência discriminante
              </div>
              <p className="mt-1 text-[#292524]">{activeHypothesis.discriminatingEvidence}</p>
            </div>
            <div className="border border-[#e2ddd3] bg-white p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#166534]">
                Critério de suporte
              </div>
              <p className="mt-1 text-[#292524]">{activeHypothesis.supportCriterion}</p>
            </div>
            <div className="border border-[#e2ddd3] bg-white p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#8c3b19]">
                Critério de refutação
              </div>
              <p className="mt-1 text-[#292524]">{activeHypothesis.refutationCriterion}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Margens extensiva/intensiva, balanço municipal e conservação de fluxo */}
      <section className="grid gap-6 lg:grid-cols-2 min-w-0">
        <div className="border border-[#e2ddd3] bg-white p-5 space-y-4 min-w-0">
          <div className="border-b border-[#e2ddd3] pb-3">
            <h3 className="font-serif text-xl font-semibold text-[#1c1917]">
              Margens extensiva e intensiva e balanço municipal (+16)
            </h3>
            <p className="mt-1 text-xs text-[#57534e]">
              O saldo líquido de 4.675 − 4.659 = +16 municípios é compatível com inúmeras combinações de municípios
              entrantes e saíntes.
            </p>
          </div>

          <MathFormula
            display
            latex="\begin{aligned}|M_{24}| - |M_{22}| &= |M_{24}\setminus M_{22}| - |M_{22}\setminus M_{24}| = +16 \\ \Delta R &= \sum_{\text{pres.}}(r_{i,24}-r_{i,22}) + \sum_{\text{entr.}}r_{i,24} - \sum_{\text{saínt.}}r_{i,22}\end{aligned}"
          />

          <label className="block space-y-1 text-xs">
            <span className="text-[11px] font-medium text-[#57534e]">
              Municípios saíntes hipotéticos (simulação didática): {syntheticExits}
            </span>
            <input
              type="range"
              min={0}
              max={1000}
              step={10}
              value={syntheticExits}
              onChange={(e) => setSyntheticExits(Number(e.target.value))}
              className="w-full accent-[#1e3a5f]"
            />
          </label>

          {municipalResult.value ? (
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="border border-[#e2ddd3] bg-[#faf7f1] p-2.5">
                <div className="text-[11px] text-[#57534e]">Persistentes</div>
                <div className="font-semibold tabular-nums">
                  {formatBigIntPtBr(municipalResult.value.syntheticPersistent)}
                </div>
              </div>
              <div className="border border-[#e2ddd3] bg-[#faf7f1] p-2.5">
                <div className="text-[11px] text-[#166534]">Entrantes</div>
                <div className="font-semibold text-[#166534] tabular-nums">
                  +{formatBigIntPtBr(municipalResult.value.syntheticEntrants)}
                </div>
              </div>
              <div className="border border-[#e2ddd3] bg-[#faf7f1] p-2.5">
                <div className="text-[11px] text-[#8c3b19]">Saíntes / Saldo</div>
                <div className="font-semibold text-[#8c3b19] tabular-nums">
                  −{formatBigIntPtBr(municipalResult.value.syntheticExits)} (+16)
                </div>
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowEmpiricalPanelBlock(true)}
              className={`border px-2.5 py-1 text-xs font-medium ${
                showEmpiricalPanelBlock
                  ? 'border-[#8c3b19] bg-[#8c3b19] text-white'
                  : 'border-[#d6d0c4] bg-white text-[#1c1917]'
              }`}
            >
              Dados agregados do SUS (sem painel por município)
            </button>
            <button
              type="button"
              onClick={() => setShowEmpiricalPanelBlock(false)}
              className={`border px-2.5 py-1 text-xs font-medium ${
                !showEmpiricalPanelBlock
                  ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white'
                  : 'border-[#d6d0c4] bg-white text-[#1c1917]'
              }`}
            >
              Demonstrar identidade em painel didático
            </button>
          </div>

          <div
            className={`border p-3 text-xs ${
              marginsResult.status === 'VALIDO'
                ? 'border-[#1e3a5f]/40 bg-[#f4f7fa] text-[#1e3a5f]'
                : 'border-[#8c3b19]/50 bg-[#fdf3ee] text-[#7c2d12]'
            }`}
          >
            <div className="text-xs font-semibold">{formatEpistemicLabel(marginsResult.status)}</div>
            <p className="mt-1">{formatScientificErrorMessage(marginsResult.reason)}</p>
            {marginsResult.value ? (
              <p className="mt-1 tabular-nums">
                Margem intensiva: {formatBigIntPtBr(marginsResult.value.intensiveMarginDelta)} | Entrantes: +
                {formatBigIntPtBr(marginsResult.value.extensiveEntrantsDelta)} | Saíntes: −
                {formatBigIntPtBr(marginsResult.value.extensiveExitsDelta)} ⇒ ΔR exato ={' '}
                {formatBigIntPtBr(marginsResult.value.netDeltaR)}
              </p>
            ) : null}
          </div>
        </div>

        <div className="border border-[#e2ddd3] bg-white p-5 space-y-4 min-w-0">
          <div className="border-b border-[#e2ddd3] pb-3">
            <h3 className="font-serif text-xl font-semibold text-[#1c1917]">
              Demanda reprimida e conservação de fluxo
            </h3>
            <p className="mt-1 text-xs text-[#57534e]">
              Requer unidades estritamente homogêneas, impedindo misturar procedimentos administrativos com solicitações
              em fila de espera.
            </p>
          </div>

          <MathFormula display latex="Q(t+1) = Q(t) + D(t) - Y(t) - X(t)" />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {[
              { label: 'Q(t) Fila inicial', val: qVal, set: setQVal },
              { label: 'D(t) Solicitações', val: dVal, set: setDVal },
              { label: 'Y(t) Atendidas', val: yVal, set: setYVal },
              { label: 'X(t) Desistências', val: xVal, set: setXVal },
            ].map((item) => (
              <label key={item.label} className="block space-y-1">
                <span className="text-[11px] text-[#57534e]">{item.label}</span>
                <input
                  type="number"
                  min={0}
                  value={item.val}
                  onChange={(e) => item.set(Number(e.target.value))}
                  className="w-full border border-[#d6d0c4] bg-[#fbf9f5] px-2 py-1 text-xs tabular-nums"
                />
              </label>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setYUnitMode('solicitacoes_fila')}
              className={`border px-2.5 py-1 text-xs font-medium ${
                yUnitMode === 'solicitacoes_fila'
                  ? 'border-[#166534] bg-[#166534] text-white'
                  : 'border-[#d6d0c4] bg-white text-[#1c1917]'
              }`}
            >
              Y(t) em solicitações (unidades homogêneas)
            </button>
            <button
              type="button"
              onClick={() => setYUnitMode('procedimentos')}
              className={`border px-2.5 py-1 text-xs font-medium ${
                yUnitMode === 'procedimentos'
                  ? 'border-[#8c3b19] bg-[#8c3b19] text-white'
                  : 'border-[#d6d0c4] bg-white text-[#1c1917]'
              }`}
            >
              Misturar Y(t) em procedimentos (verificar incompatibilidade)
            </button>
          </div>

          <div
            className={`border p-3 text-xs ${
              flowResult.status === 'VALIDO'
                ? 'border-[#166534]/40 bg-[#f0fdf4] text-[#14532d]'
                : 'border-[#8c3b19]/50 bg-[#fdf3ee] text-[#7c2d12]'
            }`}
          >
            <div className="text-xs font-semibold">{formatEpistemicLabel(flowResult.status)}</div>
            <p className="mt-1">{formatScientificErrorMessage(flowResult.reason)}</p>
            {flowResult.value ? (
              <p className="mt-1 font-semibold tabular-nums">
                Q(t+1) = {formatBigIntPtBr(flowResult.value.Q_next)} solicitações (variação líquida:{' '}
                {flowResult.value.netQueueChange >= 0n ? '+' : ''}
                {formatBigIntPtBr(flowResult.value.netQueueChange)})
              </p>
            ) : null}
            <p className="mt-1 text-[11px] opacity-90">
              Nota: Q(t) representa apenas a demanda expressa não atendida; a demanda potencial não registrada permanece
              invisível na fila.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
