import { useMemo, useState } from 'react';
import { AlertTriangle, ExternalLink, RotateCcw } from 'lucide-react';
import { GENERALIZATION_DOMAINS_7, PICS_LENSES_8 } from '../../data/clinamenData';
import { evaluatePainResidualExample, evaluatePicsSeries } from '../../math/clinamenFormalizationMath';
import { MathFormula } from '../MathFormula';

interface ClinamenPicsAndDomainsProps {
  onNavigateHash: (hash: string) => void;
}

export function ClinamenPicsAndDomains({ onNavigateHash }: ClinamenPicsAndDomainsProps) {
  const [p2022, setP2022] = useState(4203243);
  const [p2023, setP2023] = useState(5795791);
  const [p2024, setP2024] = useState(7156703);

  // Exemplo hipotético de dor (§9): 8 -> 3, melhora prevista = 2 => resíduo = 3
  const [dorAntes, setDorAntes] = useState(8);
  const [dorDepois, setDorDepois] = useState(3);
  const [melhoraPrevista, setMelhoraPrevista] = useState(2);

  const [selectedLensId, setSelectedLensId] = useState<string>(PICS_LENSES_8[0].id);
  const [lensNotes, setLensNotes] = useState<Record<string, string>>({});
  const [selectedDomainId, setSelectedDomainId] = useState<string>(GENERALIZATION_DOMAINS_7[0].id);

  const picsEval = useMemo(
    () =>
      evaluatePicsSeries([
        { year: 2022, procedures: p2022 },
        { year: 2023, procedures: p2023 },
        { year: 2024, procedures: p2024 },
      ]),
    [p2022, p2023, p2024]
  );

  const painEval = useMemo(
    () => evaluatePainResidualExample(dorAntes, dorDepois, melhoraPrevista),
    [dorAntes, dorDepois, melhoraPrevista]
  );

  const activeLens = PICS_LENSES_8.find((l) => l.id === selectedLensId) ?? PICS_LENSES_8[0];
  const activeDomain =
    GENERALIZATION_DOMAINS_7.find((d) => d.id === selectedDomainId) ?? GENERALIZATION_DOMAINS_7[0];

  return (
    <div className="space-y-6">
      {/* 1. Caso PICS (Formalização §9 & Apêndice A §7) */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-3">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
              F09 · Formalização §9 · Caso PICS (4.203.243 → 5.795.791 → 7.156.703 · +70,26622063011823%)
            </span>
            <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
              Cálculo Documental da Série Transcrita, 8 Lentes e Exemplo Hipotético de Dor
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setP2022(4203243);
                setP2023(5795791);
                setP2024(7156703);
                setDorAntes(8);
                setDorDepois(3);
                setMelhoraPrevista(2);
              }}
              className="inline-flex items-center gap-1 border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1 font-mono text-xs hover:border-[#8c3b19]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Restaurar valores documentais</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateHash('#lab-j')}
              className="inline-flex items-center gap-1 border border-[#1e3a5f] bg-[#1e3a5f] px-2.5 py-1 font-mono text-xs text-white"
            >
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
              <span>Abrir Lab (j)</span>
            </button>
          </div>
        </div>

        <div className="border border-[#8c3b19]/30 bg-[#fef2f2]/60 px-4 py-3 text-xs text-[#8c3b19] flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <strong>Ressalvas obrigatórias (§9):</strong> Valores transcritos do relatório anexado,{' '}
            <strong>não revalidados administrativamente (SIASUS/MS)</strong>. Não demonstra anomalia, usuários únicos, eficácia ou causalidade; sem referência não há curva empírica.
          </div>
        </div>

        <MathFormula latex={String.raw`100 \times \left(\frac{7\,156\,703}{4\,203\,243} - 1\right) = 70{,}26622063011823\%`} />

        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3 text-xs">
            <div className="grid grid-cols-3 gap-2">
              {[
                { year: '2022', val: p2022, set: setP2022 },
                { year: '2023', val: p2023, set: setP2023 },
                { year: '2024', val: p2024, set: setP2024 },
              ].map((item) => (
                <label key={item.year} className="block border border-[#e2ddd3] bg-[#fbf9f5] p-2.5">
                  <span className="font-mono text-[11px] font-semibold text-[#57534e]">
                    PICS {item.year}
                  </span>
                  <input
                    type="number"
                    min={1}
                    value={item.val}
                    onChange={(e) => item.set(Number(e.target.value))}
                    className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 font-mono text-xs tabular-nums"
                  />
                </label>
              ))}
            </div>

            {!picsEval.ok ? (
              <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-3 text-[#b91c1c]">
                {picsEval.reason}
              </div>
            ) : (
              <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-4 space-y-2 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#57534e]">Variação 2022 → 2023:</span>
                  <span className="font-mono font-semibold text-[#1e3a5f]">
                    +{picsEval.value.stepChangesPct[0].growthPct.toFixed(4).replace('.', ',')}% (+{(p2023 - p2022).toLocaleString('pt-BR')})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#57534e]">Variação 2023 → 2024:</span>
                  <span className="font-mono font-semibold text-[#1e3a5f]">
                    +{picsEval.value.stepChangesPct[1].growthPct.toFixed(4).replace('.', ',')}% (+{(p2024 - p2023).toLocaleString('pt-BR')})
                  </span>
                </div>
                <div className="flex flex-wrap justify-between gap-1 border-t border-[#e2ddd3] pt-2">
                  <span className="font-semibold text-[#1c1917]">Acumulada 2022 → 2024 (precisão integral):</span>
                  <span className="font-mono text-sm font-semibold text-[#8c3b19]">
                    +{picsEval.value.cumulativeGrowthPct.toFixed(14).replace('.', ',')}% ({picsEval.value.cumulativeGrowthPct.toFixed(2).replace('.', ',')}%)
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Gráfico comparativo da série PICS */}
          <div className="lg:col-span-7 border border-[#e2ddd3] bg-[#fbf9f5] p-3">
            <div className="mb-2 font-mono text-[11px] font-semibold text-[#57534e]">
              Série Transcrita de Procedimentos PICS (2022–2024) — Covariáveis Ausentes Não Preenchidas
            </div>
            {picsEval.ok ? (
              <svg viewBox="0 0 420 165" className="w-full h-44 bg-white border border-[#e2ddd3]" role="img" aria-label="Série PICS 2022 a 2024">
                {(() => {
                  const maxV = Math.max(p2022, p2023, p2024, 1);
                  const bars = [
                    { yr: '2022', v: p2022, x: 75, fill: '#78716c' },
                    { yr: '2023', v: p2023, x: 185, fill: '#1e3a5f' },
                    { yr: '2024', v: p2024, x: 295, fill: '#8c3b19' },
                  ];
                  return bars.map((b) => {
                    const h = (b.v / maxV) * 105;
                    const y = 135 - h;
                    return (
                      <g key={b.yr}>
                        <rect x={b.x} y={y} width="54" height={h} fill={b.fill} />
                        <text x={b.x + 27} y={y - 6} textAnchor="middle" className="fill-[#1c1917] text-[10px] font-mono">
                          {(b.v / 1e6).toFixed(2)}M
                        </text>
                        <text x={b.x + 27} y="152" textAnchor="middle" className="fill-[#57534e] text-[11px] font-mono font-semibold">
                          {b.yr}
                        </text>
                      </g>
                    );
                  });
                })()}
              </svg>
            ) : null}
          </div>
        </div>

        {/* Exemplo Hipotético de Dor (§9) */}
        <div className="border border-[#e2ddd3] bg-[#faf7f1] p-4 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-mono text-xs font-semibold uppercase text-[#1e3a5f]">
              Exemplo Hipotético de Dor (§9): Resíduo Individual Sob Previsão Contrafactual Arbitrária
            </div>
            <span className="font-mono text-[11px] text-[#8c3b19]">HIPOTÉTICO · NÃO IDENTIFICA EFEITO INDIVIDUAL</span>
          </div>

          <MathFormula latex={String.raw`\text{melhora}_{\text{obs}} = \text{dor}_{\text{antes}} - \text{dor}_{\text{depois}},\qquad \text{resíduo} = \text{melhora}_{\text{obs}} - \text{melhora}_{\text{prevista}}`} />

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="font-mono text-[11px]">
              Dor inicial
              <input type="number" step={0.5} value={dorAntes} onChange={(e) => setDorAntes(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 tabular-nums" />
            </label>
            <label className="font-mono text-[11px]">
              Dor observada após
              <input type="number" step={0.5} value={dorDepois} onChange={(e) => setDorDepois(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 tabular-nums" />
            </label>
            <label className="font-mono text-[11px]">
              Melhora prevista (referência)
              <input type="number" step={0.5} value={melhoraPrevista} onChange={(e) => setMelhoraPrevista(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 tabular-nums" />
            </label>
          </div>

          {!painEval.ok ? (
            <div className="text-[#b91c1c] font-mono">{painEval.reason}</div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-3 border border-[#e2ddd3] bg-white p-3 font-mono tabular-nums">
              <div>
                <span className="text-[10px] uppercase text-[#57534e] block">Melhora observada</span>
                <span className="text-base font-semibold text-[#1e3a5f]">{painEval.value.melhoraObservada}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-[#57534e] block">Resíduo (obs − prevista)</span>
                <span className="text-base font-semibold text-[#8c3b19]">{painEval.value.residuo}</span>
              </div>
              <div className="font-sans text-[11px] text-[#8c3b19] self-center">
                {painEval.value.causalLimitNote}
              </div>
            </div>
          )}
        </div>

        {/* 8 Lentes Investigativas Separadas */}
        <div className="border-t border-[#e2ddd3] pt-4 space-y-3">
          <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1e3a5f]">
            8 Lentes Investigativas Separadas (Covariáveis Ausentes Permanecem NULL)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PICS_LENSES_8.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setSelectedLensId(l.id)}
                className={`border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  selectedLensId === l.id
                    ? 'border-[#8c3b19] bg-[#8c3b19] text-white'
                    : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#1c1917] hover:border-[#8c3b19]'
                }`}
              >
                {l.title}
              </button>
            ))}
          </div>

          <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-4 text-xs space-y-2">
            <h4 className="font-serif text-lg font-semibold text-[#1c1917]">{activeLens.title}</h4>
            <p className="text-[#292524]">
              <strong>Questão investigativa:</strong> {activeLens.question}
            </p>
            <p className="text-[#1e3a5f]">
              <strong>Evidência necessária (atualmente ausente nos anexos):</strong> {activeLens.requiredEvidence}
            </p>
            <p className="text-[#8c3b19]">
              <strong>Barreira contra falácia:</strong> {activeLens.antiFallacyLimit}
            </p>
            <label className="block pt-1">
              <span className="font-mono text-[10px] uppercase text-[#57534e]">
                Nota do analista para esta lente (não preenche dados ausentes)
              </span>
              <input
                type="text"
                value={lensNotes[activeLens.id] ?? ''}
                onChange={(e) =>
                  setLensNotes((prev) => ({ ...prev, [activeLens.id]: e.target.value }))
                }
                placeholder="Registrar fonte administrativa a solicitar ou pendência..."
                className="mt-1 w-full border border-[#d6d0c4] bg-white px-2.5 py-1.5 text-xs"
              />
            </label>
          </div>
        </div>
      </div>

      {/* 2. Generalização para 7 Domínios */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-4">
        <div className="border-b border-[#e2ddd3] pb-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1e3a5f]">
            Apêndice A §7 · Generalização Estrutural em 7 Domínios (Sem Inventar Casos Empíricos)
          </span>
          <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
            Aplicação do Fluxo Além da Saúde Pública
          </h3>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {GENERALIZATION_DOMAINS_7.map((dom) => (
            <button
              key={dom.id}
              type="button"
              onClick={() => setSelectedDomainId(dom.id)}
              className={`border px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedDomainId === dom.id
                  ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white'
                  : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#1c1917] hover:border-[#1e3a5f]'
              }`}
            >
              {dom.domain}
            </button>
          ))}
        </div>

        <div className="grid gap-3 md:grid-cols-3 text-xs">
          <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-3">
            <div className="font-mono text-[10px] uppercase text-[#57534e]">Fenômeno Típico (F_t)</div>
            <p className="mt-1 text-[#1c1917]">{activeDomain.phenomenonExample}</p>
          </div>
          <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-3">
            <div className="font-mono text-[10px] uppercase text-[#57534e]">Mediação Típica (M_t)</div>
            <p className="mt-1 text-[#1c1917]">{activeDomain.mediationExample}</p>
          </div>
          <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-3">
            <div className="font-mono text-[10px] uppercase text-[#8c3b19]">Risco Clássico de Confusão</div>
            <p className="mt-1 text-[#8c3b19]">{activeDomain.confusionRisk}</p>
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5 text-xs">
          {Array.from({ length: 10 }, (_, idx) => idx + 1).map((stageNum) => (
            <div key={stageNum} className="border border-[#e2ddd3] bg-white p-2.5">
              <div className="font-mono text-[11px] font-semibold text-[#1e3a5f]">
                Etapa {stageNum}
              </div>
              <p className="mt-1 text-[#292524] leading-snug">{activeDomain.stageNotes[stageNum]}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
