import { useMemo, useState } from 'react';
import { AlertTriangle, ExternalLink, RotateCcw } from 'lucide-react';
import { GENERALIZATION_DOMAINS_7, PICS_LENSES_8 } from '../../data/clinamenData';
import { evaluatePainResidualExample, evaluatePicsSeries } from '../../math/clinamenFormalizationMath';
import { formatScientificErrorMessage } from '../../utils/scientificPresentation';
import { MathFormula } from '../MathFormula';

interface ClinamenPicsAndDomainsProps {
  onNavigateHash: (hash: string) => void;
}

export function ClinamenPicsAndDomains({ onNavigateHash }: ClinamenPicsAndDomainsProps) {
  const [p2022, setP2022] = useState(4203243);
  const [p2023, setP2023] = useState(5795791);
  const [p2024, setP2024] = useState(7156703);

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
      {/* 1. Caso PICS */}
      <div className="space-y-4 border border-[#D8D0C0] bg-[#FFFEFA] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8D0C0] pb-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8A4935]">
              Aplicação ilustrativa · Série documental das PICS (2022–2024)
            </span>
            <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#192E40]">
              Crescimento percentual dos procedimentos, oito lentes investigativas e exemplo hipotético de dor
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
              className="inline-flex items-center gap-1 border border-[#D8D0C0] bg-[#F6F3EB] px-2.5 py-1 text-xs font-medium hover:border-[#8A4935]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Restaurar valores documentais</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateHash('#lab-j')}
              className="inline-flex items-center gap-1 border border-[#192E40] bg-[#192E40] px-2.5 py-1 text-xs font-medium text-[#FFFEFA]"
            >
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
              <span>Abrir laboratório das PICS</span>
            </button>
          </div>
        </div>

        <div className="flex items-start gap-2 border border-[#8A4935]/30 bg-[#FBF3F2]/60 px-4 py-3 text-xs text-[#8A4935]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <strong>Limites interpretativos:</strong> Valores transcritos da documentação de referência, ainda
            sem conferência direta nos microdados administrativos primários. A variação de registros de
            procedimentos não demonstra aumento equivalente de usuários únicos, eficácia clínica ou relação
            causal.
          </div>
        </div>

        <MathFormula
          latex={String.raw`g = \frac{V_f - V_i}{V_i} \times 100 = \frac{7\,156\,703 - 4\,203\,243}{4\,203\,243} \times 100 = \frac{2\,953\,460}{4\,203\,243} \times 100 \approx 70{,}27\%`}
          notations={[
            { symbol: 'g', meaning: 'crescimento percentual acumulado no período' },
            { symbol: 'V_i', meaning: 'valor inicial da série (4.203.243 procedimentos em 2022)' },
            { symbol: 'V_f', meaning: 'valor final da série (7.156.703 procedimentos em 2024)' },
          ]}
          domainOrConditions="Requer V_i > 0 e compatibilidade de unidade e definição operacional entre os períodos comparados."
          interpretation="Mede a variação relativa do volume de procedimentos registrados entre 2022 e 2024 (precisão integral: 70,26622063011823%)."
        />

        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-3 text-xs lg:col-span-5">
            <div className="grid grid-cols-3 gap-2">
              {[
                { year: '2022', val: p2022, set: setP2022 },
                { year: '2023', val: p2023, set: setP2023 },
                { year: '2024', val: p2024, set: setP2024 },
              ].map((item) => (
                <label key={item.year} className="block border border-[#D8D0C0] bg-[#F6F3EB] p-2.5">
                  <span className="text-[11px] font-semibold text-[#52616A]">Ano {item.year}</span>
                  <input
                    type="number"
                    min={1}
                    value={item.val}
                    onChange={(e) => item.set(Number(e.target.value))}
                    className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1 text-xs tabular-nums"
                  />
                </label>
              ))}
            </div>

            {!picsEval.ok ? (
              <div className="border border-[#913E35]/40 bg-[#FBF3F2] p-3 text-[#913E35]">
                {formatScientificErrorMessage(picsEval.reason)}
              </div>
            ) : (
              <div className="space-y-2 border border-[#D8D0C0] bg-[#F6F3EB] p-4 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#52616A]">Variação 2022 → 2023:</span>
                  <span className="font-semibold text-[#192E40]">
                    +{picsEval.value.stepChangesPct[0].growthPct.toFixed(2).replace('.', ',')}% (+
                    {(p2023 - p2022).toLocaleString('pt-BR')})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#52616A]">Variação 2023 → 2024:</span>
                  <span className="font-semibold text-[#192E40]">
                    +{picsEval.value.stepChangesPct[1].growthPct.toFixed(2).replace('.', ',')}% (+
                    {(p2024 - p2023).toLocaleString('pt-BR')})
                  </span>
                </div>
                <div className="flex flex-wrap justify-between gap-1 border-t border-[#D8D0C0] pt-2">
                  <span className="font-semibold text-[#252A2D]">Crescimento acumulado (2022 → 2024):</span>
                  <span className="text-sm font-semibold text-[#8A4935]">
                    +{picsEval.value.cumulativeGrowthPct.toFixed(2).replace('.', ',')}% (exato:{' '}
                    {picsEval.value.cumulativeGrowthPct.toFixed(14).replace('.', ',')}%)
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Gráfico comparativo da série PICS */}
          <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-[13px] lg:col-span-7">
            <div className="mb-2 text-xs font-semibold text-[#192E40]">
              Procedimentos PICS registrados por ano (em milhões) — covariáveis ausentes não preenchidas
            </div>
            {picsEval.ok ? (
              <svg
                viewBox="0 0 420 175"
                className="h-44 w-full border border-[#D8D0C0] bg-[#FFFEFA]"
                role="img"
                aria-label="Gráfico de barras dos procedimentos PICS registrados em 2022, 2023 e 2024"
              >
                {[0.5, 1].map((frac) => (
                  <line
                    key={frac}
                    x1="48"
                    y1={140 - frac * 105}
                    x2="395"
                    y2={140 - frac * 105}
                    stroke="#D8D0C0"
                    strokeWidth="0.75"
                  />
                ))}
                <line x1="48" y1="18" x2="48" y2="140" stroke="#252A2D" strokeWidth="1" />
                <line x1="48" y1="140" x2="395" y2="140" stroke="#252A2D" strokeWidth="1" />
                <text
                  x="16"
                  y="82"
                  textAnchor="middle"
                  transform="rotate(-90 16 82)"
                  className="fill-[#52616A] text-[9px]"
                >
                  Milhões de registros
                </text>
                {(() => {
                  const maxV = Math.max(p2022, p2023, p2024, 1);
                  const bars = [
                    { yr: '2022', v: p2022, x: 85, fill: '#52616A' },
                    { yr: '2023', v: p2023, x: 195, fill: '#29465B' },
                    { yr: '2024', v: p2024, x: 305, fill: '#192E40' },
                  ];
                  return bars.map((b) => {
                    const h = (b.v / maxV) * 105;
                    const y = 140 - h;
                    return (
                      <g key={b.yr}>
                        <rect x={b.x} y={y} width="54" height={h} fill={b.fill} />
                        <text x={b.x + 27} y={y - 6} textAnchor="middle" className="fill-[#192E40] text-[10px]">
                          {(b.v / 1e6).toFixed(2).replace('.', ',')} M
                        </text>
                        <text
                          x={b.x + 27}
                          y="156"
                          textAnchor="middle"
                          className="fill-[#252A2D] text-[11px] font-semibold"
                        >
                          {b.yr}
                        </text>
                      </g>
                    );
                  });
                })()}
                <text x="220" y="170" textAnchor="middle" className="fill-[#52616A] text-[9px]">
                  Ano de registro
                </text>
              </svg>
            ) : null}
          </div>
        </div>

        {/* Exemplo hipotético de dor */}
        <div className="space-y-3 border border-[#D8D0C0] bg-[#F6F3EB] p-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold uppercase text-[#192E40]">
              Exemplo didático de variação de dor: resíduo individual frente a uma previsão de referência
            </div>
            <span className="font-medium text-[#8A4935]">
              Exemplo hipotético · não identifica efeito causal individual
            </span>
          </div>

          <MathFormula
            latex={String.raw`\text{melhora}_{\text{obs}} = \text{dor}_{\text{antes}} - \text{dor}_{\text{depois}},\qquad \text{resíduo} = \text{melhora}_{\text{obs}} - \text{melhora}_{\text{prevista}}`}
          />

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-xs font-medium text-[#252A2D]">
              Dor inicial (escala numérica)
              <input
                type="number"
                step={0.5}
                value={dorAntes}
                onChange={(e) => setDorAntes(Number(e.target.value))}
                className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1 tabular-nums"
              />
            </label>
            <label className="text-xs font-medium text-[#252A2D]">
              Dor observada posteriormente
              <input
                type="number"
                step={0.5}
                value={dorDepois}
                onChange={(e) => setDorDepois(Number(e.target.value))}
                className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1 tabular-nums"
              />
            </label>
            <label className="text-xs font-medium text-[#252A2D]">
              Melhora prevista (referência)
              <input
                type="number"
                step={0.5}
                value={melhoraPrevista}
                onChange={(e) => setMelhoraPrevista(Number(e.target.value))}
                className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1 tabular-nums"
              />
            </label>
          </div>

          {!painEval.ok ? (
            <div className="text-[#913E35]">{formatScientificErrorMessage(painEval.reason)}</div>
          ) : (
            <div className="grid gap-3 border border-[#D8D0C0] bg-[#FFFEFA] p-3 tabular-nums sm:grid-cols-3">
              <div>
                <span className="block text-[11px] uppercase text-[#52616A]">Melhora observada</span>
                <span className="text-base font-semibold text-[#192E40]">{painEval.value.melhoraObservada}</span>
              </div>
              <div>
                <span className="block text-[11px] uppercase text-[#52616A]">Resíduo (observada − prevista)</span>
                <span className="text-base font-semibold text-[#8A4935]">{painEval.value.residuo}</span>
              </div>
              <div className="self-center text-[11px] text-[#8A4935]">{painEval.value.causalLimitNote}</div>
            </div>
          )}
        </div>

        {/* Oito lentes investigativas separadas */}
        <div className="space-y-3 border-t border-[#D8D0C0] pt-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#192E40]">
            Oito lentes investigativas (covariáveis ausentes permanecem sem preenchimento arbitrário)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PICS_LENSES_8.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setSelectedLensId(l.id)}
                className={`border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  selectedLensId === l.id
                    ? 'border-[#192E40] bg-[#192E40] text-[#FFFEFA]'
                    : 'border-[#D8D0C0] bg-[#F6F3EB] text-[#252A2D] hover:border-[#8A4935]'
                }`}
              >
                {l.title}
              </button>
            ))}
          </div>

          <div className="space-y-2 border border-[#D8D0C0] bg-[#F6F3EB] p-4 text-xs">
            <h4 className="font-serif text-lg font-semibold text-[#192E40]">{activeLens.title}</h4>
            <p className="text-[#252A2D]">
              <strong>Questão investigativa:</strong> {activeLens.question}
            </p>
            <p className="text-[#192E40]">
              <strong>Evidência necessária (ausente na documentação atual):</strong> {activeLens.requiredEvidence}
            </p>
            <p className="text-[#8A4935]">
              <strong>Proteção contra interpretação falaciosa:</strong> {activeLens.antiFallacyLimit}
            </p>
            <label className="block pt-1">
              <span className="text-[11px] font-medium text-[#52616A]">
                Nota do analista para esta lente (não substitui dados ausentes)
              </span>
              <input
                type="text"
                value={lensNotes[activeLens.id] ?? ''}
                onChange={(e) =>
                  setLensNotes((prev) => ({ ...prev, [activeLens.id]: e.target.value }))
                }
                placeholder="Registrar fonte administrativa a solicitar ou pendência..."
                className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2.5 py-1.5 text-xs"
              />
            </label>
          </div>
        </div>
      </div>

      {/* 2. Generalização para sete domínios */}
      <div className="space-y-4 border border-[#D8D0C0] bg-[#FFFEFA] p-5">
        <div className="border-b border-[#D8D0C0] pb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#192E40]">
            Generalização estrutural em sete domínios (exemplos conceituais, sem casos empíricos fabricados)
          </span>
          <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#192E40]">
            Aplicação do método para além da saúde pública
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
                  ? 'border-[#192E40] bg-[#192E40] text-[#FFFEFA]'
                  : 'border-[#D8D0C0] bg-[#F6F3EB] text-[#252A2D] hover:border-[#192E40]'
              }`}
            >
              {dom.domain}
            </button>
          ))}
        </div>

        <div className="grid gap-3 text-xs md:grid-cols-3">
          <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-3">
            <div className="text-[11px] font-semibold uppercase text-[#52616A]">Fenômeno investigado</div>
            <p className="mt-1 text-[#252A2D]">{activeDomain.phenomenonExample}</p>
          </div>
          <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-3">
            <div className="text-[11px] font-semibold uppercase text-[#52616A]">Processo de mediação e registro</div>
            <p className="mt-1 text-[#252A2D]">{activeDomain.mediationExample}</p>
          </div>
          <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-3">
            <div className="text-[11px] font-semibold uppercase text-[#8A4935]">Risco clássico de confundimento</div>
            <p className="mt-1 text-[#8A4935]">{activeDomain.confusionRisk}</p>
          </div>
        </div>

        <div className="grid gap-2 text-xs sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 10 }, (_, idx) => idx + 1).map((stageNum) => (
            <div key={stageNum} className="border border-[#D8D0C0] bg-[#FFFEFA] p-2.5">
              <div className="text-xs font-semibold text-[#192E40]">Etapa {stageNum}</div>
              <p className="mt-1 leading-snug text-[#252A2D]">{activeDomain.stageNotes[stageNum]}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
