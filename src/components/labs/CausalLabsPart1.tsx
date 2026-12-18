import { useMemo, useState } from 'react';
import { evaluateDagPaths, type DagPresetId } from '../../math/causalDagAndGate';
import { evaluateSimpson, evaluateCountermodels } from '../../math/lvcretivsMath';
import { LabMetaHeader } from './LabMetaHeader';
import { EpistemicMeta } from '../EpistemicMeta';
import { formatIssueCodeLabel, sanitizeScientificProse } from '../../utils/scientificPresentation';

const PATH_STATUS_LABELS: Record<string, string> = {
  ABERTO: 'Caminho aberto',
  BLOQUEADO: 'Caminho bloqueado',
  VIÉS_INDUZIDO: 'Viés induzido por condicionamento',
};

const PRESET_LABELS: Record<DagPresetId, string> = {
  confounding: 'Estrutura completa (Z, M e K)',
  mediation: 'Armadilha do mediador (M)',
  collider: 'Viés de colisor (K)',
  unobserved: 'Fator não observado (U)',
};

// ---------------------------------------------------------------------------
// Lab (a) — Diagramas causais direcionados e sem ciclos
// ---------------------------------------------------------------------------

export function LabDag() {
  const [preset, setPreset] = useState<DagPresetId>('confounding');
  const [condZ, setCondZ] = useState(false);
  const [condM, setCondM] = useState(false);
  const [condK, setCondK] = useState(false);

  const result = useMemo(
    () => evaluateDagPaths({ preset, condZ, condM, condK, condU: false }),
    [preset, condZ, condM, condK]
  );

  const applicable = result.applicableControls;

  const activeSelection = [
    applicable.condZ && condZ ? 'Z' : '',
    applicable.condM && condM ? 'M' : '',
    applicable.condK && condK ? 'K' : '',
  ]
    .filter(Boolean)
    .join(', ');

  const reset = () => {
    setPreset('confounding');
    setCondZ(false);
    setCondM(false);
    setCondK(false);
  };

  return (
    <section id="lab-a" aria-label="Laboratório A: Diagramas causais direcionados e sem ciclos" className="scroll-mt-24">
      <LabMetaHeader
        labCode="a"
        title="Diagrama causal direcionado e sem ciclos: confundidor (Z), mediador (M), colisor (K) e fator não observado (U)"
        problemStatement="Avalia quais caminhos entre a intervenção e o desfecho permanecem abertos ou bloqueados conforme as variáveis selecionadas para ajuste estatístico."
        provenance="SINTÉTICO"
        unit="Estrutura qualitativa de dependência causal (sem estimação numérica)"
        assumptions={sanitizeScientificProse(result.scopeRestrictionNote)}
        formulaLatex={String.raw`P(Y=y \mid do(A=a)) = \sum_z P(Y=y \mid A=a, Z=z)P(Z=z), \qquad \text{CDE}(m) = \mathbb{E}[Y(1,m) - Y(0,m)]`}
        notations={[
          { symbol: 'A', meaning: 'intervenção ou exposição sob avaliação' },
          { symbol: 'Y', meaning: 'desfecho ou resultado de interesse' },
          { symbol: 'Z', meaning: 'confundidor pré-tratamento (causa comum observada de A e Y)' },
          { symbol: 'M, K, U', meaning: 'mediador pós-tratamento (M), colisor (K) e causa comum não observada (U)' },
        ]}
        substitutionText={`Cenário: ${PRESET_LABELS[preset]} | Variáveis ajustadas: {${activeSelection || 'nenhuma'}} → ${sanitizeScientificProse(result.identificationLabel)}`}
        onReset={reset}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'confounding', label: 'Estrutura completa (Z, M e K)' },
            { id: 'mediation', label: 'Armadilha do mediador (M)' },
            { id: 'collider', label: 'Viés de colisor (K)' },
            { id: 'unobserved', label: 'Fator não observado (U)' },
          ] as const
        ).map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPreset(p.id)}
            className={`border px-3 py-1.5 text-xs transition-colors ${
              preset === p.id
                ? 'border-[#1e3a5f] bg-[#1e3a5f] font-medium text-white'
                : 'border-[#d6d0c4] bg-white text-[#292524] hover:border-[#1e3a5f]'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid min-w-0 gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 lg:col-span-7">
          <div className="border border-[#e2ddd3] bg-white p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#57534e]">
                Variáveis selecionadas para ajuste (opções inaplicáveis ao cenário permanecem desativadas)
              </span>
              <EpistemicMeta state={result.epistemicState} extra={sanitizeScientificProse(result.identificationLabel)} />
            </div>

            <div className="mb-3 grid gap-2 sm:grid-cols-2">
              <label
                className={`inline-flex items-center gap-2 border px-3 py-1.5 text-xs ${
                  applicable.condZ
                    ? 'cursor-pointer border-[#d6d0c4] bg-[#faf7f1] text-[#1c1917]'
                    : 'cursor-not-allowed border-[#ece7dc] bg-[#f5f3ef] text-[#78716c]'
                }`}
                title={applicable.disabledReasons.condZ}
              >
                <input
                  type="checkbox"
                  checked={applicable.condZ ? condZ : false}
                  disabled={!applicable.condZ}
                  onChange={(e) => setCondZ(e.target.checked)}
                  className="h-4 w-4 accent-[#1e3a5f]"
                />
                <span>Ajustar confundidor Z {!applicable.condZ ? '(não presente)' : ''}</span>
              </label>

              <label
                className={`inline-flex items-center gap-2 border px-3 py-1.5 text-xs ${
                  applicable.condM
                    ? 'cursor-pointer border-[#d6d0c4] bg-[#faf7f1] text-[#1c1917]'
                    : 'cursor-not-allowed border-[#ece7dc] bg-[#f5f3ef] text-[#78716c]'
                }`}
                title={applicable.disabledReasons.condM}
              >
                <input
                  type="checkbox"
                  checked={applicable.condM ? condM : false}
                  disabled={!applicable.condM}
                  onChange={(e) => setCondM(e.target.checked)}
                  className="h-4 w-4 accent-[#8c3b19]"
                />
                <span>Ajustar mediador M {!applicable.condM ? '(não presente)' : '(pós-tratamento)'}</span>
              </label>

              <label
                className={`inline-flex items-center gap-2 border px-3 py-1.5 text-xs ${
                  applicable.condK
                    ? 'cursor-pointer border-[#d6d0c4] bg-[#faf7f1] text-[#1c1917]'
                    : 'cursor-not-allowed border-[#ece7dc] bg-[#f5f3ef] text-[#78716c]'
                }`}
                title={applicable.disabledReasons.condK}
              >
                <input
                  type="checkbox"
                  checked={applicable.condK ? condK : false}
                  disabled={!applicable.condK}
                  onChange={(e) => setCondK(e.target.checked)}
                  className="h-4 w-4 accent-[#b91c1c]"
                />
                <span>Filtrar pelo colisor K {!applicable.condK ? '(não presente)' : ''}</span>
              </label>

              <label
                className="inline-flex cursor-not-allowed items-center gap-2 border border-[#ece7dc] bg-[#f5f3ef] px-3 py-1.5 text-xs text-[#78716c]"
                title={applicable.disabledReasons.condU}
              >
                <input type="checkbox" checked={false} disabled className="h-4 w-4" />
                <span>Ajustar fator não observado U (indisponível)</span>
              </label>
            </div>

            <p className="mb-4 text-[11px] leading-relaxed text-[#57534e]">
              <strong>Sobre o fator não observado U:</strong> {applicable.disabledReasons.condU}
            </p>

            {/* Diagrama causal SVG com título e legenda */}
            <div className="border border-[#ece7dc] bg-[#fbf9f5] p-2">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-[#57534e]">
                <span className="font-semibold text-[#1c1917]">
                  Diagrama causal direcionado — {PRESET_LABELS[preset]}
                </span>
                <span>Azul: caminho causal · Vermelho: caminho de viés aberto · Tracejado: bloqueado</span>
              </div>
              <svg
                viewBox="0 0 560 270"
                role="img"
                aria-label={`Diagrama causal para o cenário ${PRESET_LABELS[preset]}`}
                className="h-auto w-full"
              >
                <defs>
                  <marker id="arrow-ink" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                    <path d="M0,0 L0,6 L7,3 z" fill="#44403c" />
                  </marker>
                  <marker id="arrow-red" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                    <path d="M0,0 L0,6 L7,3 z" fill="#b91c1c" />
                  </marker>
                  <marker id="arrow-blue" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                    <path d="M0,0 L0,6 L7,3 z" fill="#1e3a5f" />
                  </marker>
                </defs>

                {preset !== 'collider' ? (
                  <>
                    <line
                      x1="265"
                      y1="52"
                      x2="132"
                      y2="132"
                      stroke={condZ ? '#a8a29e' : '#b91c1c'}
                      strokeWidth={condZ ? 1.5 : 2.4}
                      strokeDasharray={condZ ? '4 4' : undefined}
                      markerEnd={condZ ? 'url(#arrow-ink)' : 'url(#arrow-red)'}
                    />
                    <line
                      x1="295"
                      y1="52"
                      x2="428"
                      y2="132"
                      stroke={condZ ? '#a8a29e' : '#b91c1c'}
                      strokeWidth={condZ ? 1.5 : 2.4}
                      strokeDasharray={condZ ? '4 4' : undefined}
                      markerEnd={condZ ? 'url(#arrow-ink)' : 'url(#arrow-red)'}
                    />
                  </>
                ) : null}

                {preset === 'unobserved' ? (
                  <>
                    <line
                      x1="150"
                      y1="58"
                      x2="115"
                      y2="128"
                      stroke="#b91c1c"
                      strokeWidth="2.4"
                      strokeDasharray="5 3"
                      markerEnd="url(#arrow-red)"
                    />
                    <line
                      x1="175"
                      y1="52"
                      x2="422"
                      y2="136"
                      stroke="#b91c1c"
                      strokeWidth="2.4"
                      strokeDasharray="5 3"
                      markerEnd="url(#arrow-red)"
                    />
                  </>
                ) : null}

                <line
                  x1="138"
                  y1="148"
                  x2="420"
                  y2="148"
                  stroke="#1e3a5f"
                  strokeWidth="2.5"
                  markerEnd="url(#arrow-blue)"
                />

                {preset === 'confounding' || preset === 'mediation' ? (
                  <>
                    <line
                      x1="134"
                      y1="138"
                      x2="255"
                      y2="110"
                      stroke={condM ? '#a8a29e' : '#1e3a5f'}
                      strokeWidth="2"
                      strokeDasharray={condM ? '4 4' : undefined}
                      markerEnd="url(#arrow-ink)"
                    />
                    <line
                      x1="305"
                      y1="110"
                      x2="424"
                      y2="138"
                      stroke={condM ? '#a8a29e' : '#1e3a5f'}
                      strokeWidth="2"
                      strokeDasharray={condM ? '4 4' : undefined}
                      markerEnd="url(#arrow-ink)"
                    />
                  </>
                ) : null}

                {preset === 'confounding' || preset === 'collider' ? (
                  <>
                    <line
                      x1="130"
                      y1="164"
                      x2="256"
                      y2="220"
                      stroke={condK ? '#b91c1c' : '#78716c'}
                      strokeWidth={condK ? 2.4 : 1.5}
                      markerEnd={condK ? 'url(#arrow-red)' : 'url(#arrow-ink)'}
                    />
                    <line
                      x1="430"
                      y1="164"
                      x2="304"
                      y2="220"
                      stroke={condK ? '#b91c1c' : '#78716c'}
                      strokeWidth={condK ? 2.4 : 1.5}
                      markerEnd={condK ? 'url(#arrow-red)' : 'url(#arrow-ink)'}
                    />
                  </>
                ) : null}

                {preset !== 'collider' ? (
                  <g transform="translate(280,40)">
                    <rect
                      x="-28"
                      y="-18"
                      width="56"
                      height="36"
                      fill={condZ ? '#1e3a5f' : '#ffffff'}
                      stroke="#1c1917"
                      strokeWidth="1.5"
                    />
                    <text
                      textAnchor="middle"
                      dy="4"
                      className="text-xs font-bold"
                      fill={condZ ? '#ffffff' : '#1c1917'}
                    >
                      Z {condZ ? '(aj.)' : ''}
                    </text>
                  </g>
                ) : null}

                {preset === 'unobserved' ? (
                  <g transform="translate(155,40)">
                    <circle r="22" fill="#fef2f2" stroke="#b91c1c" strokeWidth="1.8" strokeDasharray="4 2" />
                    <text textAnchor="middle" dy="4" className="text-[11px] font-bold" fill="#991b1b">
                      U (lat.)
                    </text>
                  </g>
                ) : null}

                <g transform="translate(110,148)">
                  <circle r="24" fill="#1e3a5f" />
                  <text textAnchor="middle" dy="4" className="text-sm font-bold" fill="#ffffff">
                    A
                  </text>
                  <text textAnchor="middle" dy="38" className="text-[11px]" fill="#57534e">
                    Intervenção
                  </text>
                </g>

                {preset === 'confounding' || preset === 'mediation' ? (
                  <g transform="translate(280,104)">
                    <rect
                      x="-26"
                      y="-16"
                      width="52"
                      height="32"
                      fill={condM ? '#8c3b19' : '#ffffff'}
                      stroke="#44403c"
                      strokeWidth="1.5"
                    />
                    <text
                      textAnchor="middle"
                      dy="4"
                      className="text-xs font-bold"
                      fill={condM ? '#ffffff' : '#1c1917'}
                    >
                      M {condM ? '(aj.)' : ''}
                    </text>
                  </g>
                ) : null}

                <g transform="translate(450,148)">
                  <circle r="24" fill="#8c3b19" />
                  <text textAnchor="middle" dy="4" className="text-sm font-bold" fill="#ffffff">
                    Y
                  </text>
                  <text textAnchor="middle" dy="38" className="text-[11px]" fill="#57534e">
                    Desfecho
                  </text>
                </g>

                {preset === 'confounding' || preset === 'collider' ? (
                  <g transform="translate(280,228)">
                    <rect
                      x="-28"
                      y="-16"
                      width="56"
                      height="32"
                      fill={condK ? '#b91c1c' : '#ffffff'}
                      stroke="#44403c"
                      strokeWidth="1.5"
                    />
                    <text
                      textAnchor="middle"
                      dy="4"
                      className="text-xs font-bold"
                      fill={condK ? '#ffffff' : '#1c1917'}
                    >
                      K {condK ? '(aj.)' : ''}
                    </text>
                  </g>
                ) : null}
              </svg>
            </div>
          </div>
        </div>

        <div className="min-w-0 space-y-4 lg:col-span-5">
          <div className="border border-[#e2ddd3] bg-white p-4 space-y-2.5">
            <h4 className="text-xs font-semibold text-[#1c1917]">
              Interpretação: estrutura gráfica, identificabilidade e estimação
            </h4>
            <div className="text-xs leading-relaxed text-[#292524]">
              <strong>1. Validade gráfica:</strong> {sanitizeScientificProse(result.graphicalValidity)}
            </div>
            <div className="text-xs leading-relaxed text-[#292524]">
              <strong>2. Identificação do estimando:</strong> {sanitizeScientificProse(result.estimandIdentification)}
            </div>
            {result.cdeDefinitionNote ? (
              <div className="border border-[#e2ddd3] bg-[#faf7f1] p-2.5 text-xs leading-relaxed text-[#8c3b19]">
                {sanitizeScientificProse(result.cdeDefinitionNote)}
              </div>
            ) : null}
            <div className="text-xs leading-relaxed text-[#57534e]">
              <strong>3. Estimação numérica:</strong> {sanitizeScientificProse(result.numericalEstimationStatus)}
            </div>
            <p className="border-t border-[#e2ddd3] pt-2 text-xs text-[#1e3a5f]">
              <strong>Recomendação metodológica:</strong> {result.recommendedAdjustment}
            </p>
          </div>

          {result.simultaneousIssues.length > 0 ? (
            <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-4">
              <h4 className="text-xs font-semibold text-[#991b1b]">
                Condições causais violadas ({result.simultaneousIssues.length})
              </h4>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#7f1d1d]">
                {result.simultaneousIssues.map((iss) => (
                  <li key={iss.code}>
                    <span className="font-semibold">{iss.pathNodes}</span> ({formatIssueCodeLabel(iss.code)}): {iss.description}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <caption className="border-b border-[#e2ddd3] bg-[#f3efe7] px-3 py-2 text-left font-semibold text-[#1c1917]">
                Caminhos no diagrama causal
              </caption>
              <tbody className="divide-y divide-[#e2ddd3]">
                {result.paths.map((p) => (
                  <tr key={p.id}>
                    <td className="px-3 py-2 align-top font-semibold text-[#1c1917]">
                      <div>{p.nodes}</div>
                      <div
                        className={`mt-0.5 text-[11px] font-medium ${
                          p.status === 'VIÉS_INDUZIDO' ||
                          (p.status === 'ABERTO' && p.kind !== 'causal_direto' && p.kind !== 'causal_mediado') ||
                          (p.status === 'BLOQUEADO' && p.kind === 'causal_mediado')
                            ? 'text-[#b91c1c]'
                            : 'text-[#166534]'
                        }`}
                      >
                        {PATH_STATUS_LABELS[p.status] ?? p.status}
                      </div>
                    </td>
                    <td className="px-3 py-2 align-top text-[#44403c]">
                      <div className="font-medium text-[#1c1917]">{p.label}</div>
                      <div>{p.explanation}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Lab (b) — Paradoxo de Simpson e Padronização
// ---------------------------------------------------------------------------

export function LabSimpson() {
  const [s1ASuc, setS1ASuc] = useState(72);
  const [s1ATot, setS1ATot] = useState(90);
  const [s1BSuc, setS1BSuc] = useState(9);
  const [s1BTot, setS1BTot] = useState(10);
  const [s2ASuc, setS2ASuc] = useState(2);
  const [s2ATot, setS2ATot] = useState(10);
  const [s2BSuc, setS2BSuc] = useState(27);
  const [s2BTot, setS2BTot] = useState(90);
  const [w1, setW1] = useState(0.5);

  const calc = useMemo(
    () =>
      evaluateSimpson({
        s1TreatedSuccess: s1ASuc,
        s1TreatedTotal: s1ATot,
        s1ControlSuccess: s1BSuc,
        s1ControlTotal: s1BTot,
        s2TreatedSuccess: s2ASuc,
        s2TreatedTotal: s2ATot,
        s2ControlSuccess: s2BSuc,
        s2ControlTotal: s2BTot,
        weight1: w1,
        weight2: 1 - w1,
      }),
    [s1ASuc, s1ATot, s1BSuc, s1BTot, s2ASuc, s2ATot, s2BSuc, s2BTot, w1]
  );

  const reset = () => {
    setS1ASuc(72);
    setS1ATot(90);
    setS1BSuc(9);
    setS1BTot(10);
    setS2ASuc(2);
    setS2ATot(10);
    setS2BSuc(27);
    setS2BTot(90);
    setW1(0.5);
  };

  const subText = calc.ok
    ? `Agregado bruto: A = ${(calc.value.crudeTreatedRate * 100).toFixed(1)}% vs. B = ${(calc.value.crudeControlRate * 100).toFixed(1)}% (${(calc.value.crudeDiff * 100).toFixed(1)} p.p.) | Padronizado: ${(calc.value.standardizedDiff * 100).toFixed(1)} p.p.`
    : 'Entradas inválidas para o cálculo estratificado';

  return (
    <section id="lab-b" aria-label="Laboratório B: Paradoxo de Simpson" className="scroll-mt-24">
      <LabMetaHeader
        labCode="b"
        title="Paradoxo de Simpson e padronização por estratos em políticas públicas"
        problemStatement="Demonstra como a agregação de grupos com composição desigual pode inverter o sentido da diferença observada entre participantes e grupo de comparação."
        provenance="SINTÉTICO"
        unit="Proporção (%) e diferença em pontos percentuais (p.p.)"
        assumptions="O estrato representa um confundidor pré-tratamento suficiente, com presença de ambos os grupos (positividade) em cada estrato."
        formulaLatex={String.raw`\mu_a(w_1) = w_1 P(Y=1\mid A=a, Z=1) + (1-w_1) P(Y=1\mid A=a, Z=2)`}
        notations={[
          { symbol: 'μₐ(w₁)', meaning: 'taxa padronizada esperada sob a intervenção a' },
          { symbol: 'w₁, 1−w₁', meaning: 'pesos populacionais dos estratos 1 e 2 (com soma igual a 1)' },
          { symbol: 'P(Y=1 | A=a, Z=z)', meaning: 'taxa de sucesso observada no estrato z para o grupo a' },
        ]}
        substitutionText={subText}
        onReset={reset}
        errorMessage={!calc.ok ? calc.reason : null}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={reset}
          className="border border-[#d6d0c4] bg-white px-3 py-1.5 text-xs text-[#292524] hover:border-[#8c3b19]"
        >
          Exemplo de políticas públicas (+38 p.p. bruto vs. −10 p.p. padronizado)
        </button>
        <button
          type="button"
          onClick={() => {
            setS1ASuc(9); setS1ATot(10); setS1BSuc(80); setS1BTot(100);
            setS2ASuc(30); setS2ATot(100); setS2BSuc(2); setS2BTot(10);
            setW1(0.5);
          }}
          className="border border-[#d6d0c4] bg-white px-3 py-1.5 text-xs text-[#292524] hover:border-[#8c3b19]"
        >
          Exemplo alternativo (+10 p.p. nos estratos vs. −39,1 p.p. no agregado)
        </button>
      </div>

      <div className="grid min-w-0 gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 lg:col-span-6">
          <div className="border border-[#e2ddd3] bg-white p-4">
            <h4 className="mb-3 text-xs font-semibold text-[#57534e]">
              Dados de entrada por estrato (sucessos / total de observações)
            </h4>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-medium text-[#1c1917]">Estrato 1 · Participantes (A)</label>
                <div className="mt-1 flex items-center gap-1.5">
                  <input type="number" min={0} value={s1ASuc} onChange={(e) => setS1ASuc(Number(e.target.value))} className="w-20 border border-[#d6d0c4] px-2 py-1 tabular-nums" aria-label="Sucessos estrato 1 grupo A" />
                  <span>/</span>
                  <input type="number" min={1} value={s1ATot} onChange={(e) => setS1ATot(Number(e.target.value))} className="w-20 border border-[#d6d0c4] px-2 py-1 tabular-nums" aria-label="Total estrato 1 grupo A" />
                </div>
              </div>
              <div>
                <label className="block font-medium text-[#1c1917]">Estrato 1 · Comparação (B)</label>
                <div className="mt-1 flex items-center gap-1.5">
                  <input type="number" min={0} value={s1BSuc} onChange={(e) => setS1BSuc(Number(e.target.value))} className="w-20 border border-[#d6d0c4] px-2 py-1 tabular-nums" aria-label="Sucessos estrato 1 grupo B" />
                  <span>/</span>
                  <input type="number" min={1} value={s1BTot} onChange={(e) => setS1BTot(Number(e.target.value))} className="w-20 border border-[#d6d0c4] px-2 py-1 tabular-nums" aria-label="Total estrato 1 grupo B" />
                </div>
              </div>
              <div>
                <label className="block font-medium text-[#1c1917]">Estrato 2 · Participantes (A)</label>
                <div className="mt-1 flex items-center gap-1.5">
                  <input type="number" min={0} value={s2ASuc} onChange={(e) => setS2ASuc(Number(e.target.value))} className="w-20 border border-[#d6d0c4] px-2 py-1 tabular-nums" aria-label="Sucessos estrato 2 grupo A" />
                  <span>/</span>
                  <input type="number" min={1} value={s2ATot} onChange={(e) => setS2ATot(Number(e.target.value))} className="w-20 border border-[#d6d0c4] px-2 py-1 tabular-nums" aria-label="Total estrato 2 grupo A" />
                </div>
              </div>
              <div>
                <label className="block font-medium text-[#1c1917]">Estrato 2 · Comparação (B)</label>
                <div className="mt-1 flex items-center gap-1.5">
                  <input type="number" min={0} value={s2BSuc} onChange={(e) => setS2BSuc(Number(e.target.value))} className="w-20 border border-[#d6d0c4] px-2 py-1 tabular-nums" aria-label="Sucessos estrato 2 grupo B" />
                  <span>/</span>
                  <input type="number" min={1} value={s2BTot} onChange={(e) => setS2BTot(Number(e.target.value))} className="w-20 border border-[#d6d0c4] px-2 py-1 tabular-nums" aria-label="Total estrato 2 grupo B" />
                </div>
              </div>
            </div>

            <div className="mt-4 border-t border-[#e2ddd3] pt-3">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="simpson-w1" className="font-medium text-[#1c1917]">
                  Peso populacional padronizado do Estrato 1 (w₁)
                </label>
                <span className="tabular-nums font-medium text-[#1e3a5f]">
                  w₁ = {w1.toFixed(2)} · w₂ = {(1 - w1).toFixed(2)}
                </span>
              </div>
              <input
                id="simpson-w1"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={w1}
                onChange={(e) => setW1(Number(e.target.value))}
                className="mt-2 w-full accent-[#1e3a5f]"
              />
            </div>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-6">
          {calc.ok ? (
            <div className="overflow-x-auto space-y-4 border border-[#e2ddd3] bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#1c1917]">
                  Comparação entre resultado agregado e resultado padronizado
                </span>
                <span
                  className={`text-xs font-semibold ${
                    calc.value.reversalDetected ? 'text-[#b91c1c]' : 'text-[#166534]'
                  }`}
                >
                  {calc.value.reversalDetected
                    ? `Inversão de Simpson detectada (discrepância de ${(calc.value.discrepancy * 100).toFixed(1)} p.p.)`
                    : 'Sem inversão de sinal entre agregado e estratos'}
                </span>
              </div>

              <div className="border border-[#ece7dc] bg-[#fbf9f5] p-2">
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#57534e]">
                  <span className="font-semibold text-[#1c1917]">Taxas de sucesso por estrato e no agregado (%)</span>
                  <span>Azul: Participantes (A) · Terracota: Comparação (B) · Dados sintéticos</span>
                </div>
                <svg
                  viewBox="0 0 460 198"
                  role="img"
                  aria-label="Comparação de taxas percentuais entre Grupo A e Grupo B por estrato e agregado"
                  className="h-auto w-full"
                >
                  {[
                    { label: 'Estrato 1', rA: calc.value.s1TreatedRate, rB: calc.value.s1ControlRate, y: 18 },
                    { label: 'Estrato 2', rA: calc.value.s2TreatedRate, rB: calc.value.s2ControlRate, y: 62 },
                    { label: 'Padronizado', rA: calc.value.standardizedTreatedRate, rB: calc.value.standardizedControlRate, y: 106 },
                    { label: 'Agregado bruto', rA: calc.value.crudeTreatedRate, rB: calc.value.crudeControlRate, y: 150 },
                  ].map((row) => (
                    <g key={row.label} transform={`translate(0,${row.y})`}>
                      <text x="4" y="13" className="text-[10px] font-medium" fill="#1c1917">
                        {row.label}
                      </text>
                      <rect x="98" y="0" width={Math.max(2, row.rA * 280)} height="10" fill="#1e3a5f" />
                      <text x={103 + row.rA * 280} y="9" className="text-[10px] tabular-nums" fill="#1e3a5f">
                        A: {(row.rA * 100).toFixed(1)}%
                      </text>
                      <rect x="98" y="12" width={Math.max(2, row.rB * 280)} height="10" fill="#8c3b19" />
                      <text x={103 + row.rB * 280} y="21" className="text-[10px] tabular-nums" fill="#8c3b19">
                        B: {(row.rB * 100).toFixed(1)}%
                      </text>
                    </g>
                  ))}
                  <line x1="98" y1="184" x2="378" y2="184" stroke="#a8a29e" strokeWidth="1" />
                  <text x="98" y="196" className="text-[9px]" fill="#57534e">0%</text>
                  <text x="228" y="196" className="text-[9px]" fill="#57534e">50%</text>
                  <text x="360" y="196" className="text-[9px]" fill="#57534e">100%</text>
                </svg>
              </div>

              <table className="w-full border-collapse text-left text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-semibold text-[#57534e]">
                    <th className="px-2.5 py-2">Nível de análise</th>
                    <th className="px-2.5 py-2 text-right">Grupo A</th>
                    <th className="px-2.5 py-2 text-right">Grupo B</th>
                    <th className="px-2.5 py-2 text-right">Diferença (A − B)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3]">
                  <tr>
                    <td className="px-2.5 py-1.5 font-medium">Estrato 1</td>
                    <td className="px-2.5 py-1.5 text-right">{(calc.value.s1TreatedRate * 100).toFixed(2)}%</td>
                    <td className="px-2.5 py-1.5 text-right">{(calc.value.s1ControlRate * 100).toFixed(2)}%</td>
                    <td className="px-2.5 py-1.5 text-right">{(calc.value.s1Diff * 100).toFixed(2)} p.p.</td>
                  </tr>
                  <tr>
                    <td className="px-2.5 py-1.5 font-medium">Estrato 2</td>
                    <td className="px-2.5 py-1.5 text-right">{(calc.value.s2TreatedRate * 100).toFixed(2)}%</td>
                    <td className="px-2.5 py-1.5 text-right">{(calc.value.s2ControlRate * 100).toFixed(2)}%</td>
                    <td className="px-2.5 py-1.5 text-right">{(calc.value.s2Diff * 100).toFixed(2)} p.p.</td>
                  </tr>
                  <tr>
                    <td className="px-2.5 py-1.5 font-medium">Padronizado (w₁ = {w1.toFixed(2)})</td>
                    <td className="px-2.5 py-1.5 text-right">{(calc.value.standardizedTreatedRate * 100).toFixed(2)}%</td>
                    <td className="px-2.5 py-1.5 text-right">{(calc.value.standardizedControlRate * 100).toFixed(2)}%</td>
                    <td className="px-2.5 py-1.5 text-right font-semibold text-[#1e3a5f]">
                      {(calc.value.standardizedDiff * 100).toFixed(2)} p.p.
                    </td>
                  </tr>
                  <tr className="bg-[#faf7f1]">
                    <td className="px-2.5 py-1.5 font-semibold">Agregado bruto</td>
                    <td className="px-2.5 py-1.5 text-right">{(calc.value.crudeTreatedRate * 100).toFixed(2)}%</td>
                    <td className="px-2.5 py-1.5 text-right">{(calc.value.crudeControlRate * 100).toFixed(2)}%</td>
                    <td className="px-2.5 py-1.5 text-right font-semibold text-[#8c3b19]">
                      {(calc.value.crudeDiff * 100).toFixed(2)} p.p.
                    </td>
                  </tr>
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
// Lab (c) — Modelos alternativos que contradizem a conclusão observacional
// ---------------------------------------------------------------------------

export function LabCountermodels() {
  const [p, setP] = useState(0.5);
  const calc = useMemo(() => evaluateCountermodels(p), [p]);

  return (
    <section id="lab-c" aria-label="Laboratório C: Modelos alternativos causais" className="scroll-mt-24">
      <LabMetaHeader
        labCode="c"
        title="Modelos alternativos: mesma distribuição observada P(A, Y), efeitos causais opostos"
        problemStatement="Mostra formalmente que a observação isolada da distribuição conjunta entre intervenção e desfecho não identifica se há efeito causal real ou apenas causa comum."
        provenance="SINTÉTICO"
        unit="Probabilidade e efeito causal médio (ATE)"
        assumptions="Modelo A: intervenção causa diretamente o desfecho (Y = A). Modelo B: fator latente U causa ambos (A = U e Y = U), com efeito causal nulo."
        formulaLatex={String.raw`\text{P}_\text{A}(A=a,Y=y) = \text{P}_\text{B}(A=a,Y=y) \;\not\implies\; \text{ATE}_A = \text{ATE}_B`}
        notations={[
          { symbol: 'P(A=a, Y=y)', meaning: 'probabilidade conjunta observada dos valores de A e Y' },
          { symbol: 'do(A=a)', meaning: 'intervenção externa que fixa a exposição A no valor a' },
          { symbol: 'ATE', meaning: 'efeito causal médio populacional: P(Y=1 | do(A=1)) − P(Y=1 | do(A=0))' },
        ]}
        substitutionText={
          calc.ok
            ? `p = ${p.toFixed(2)} | P(0,0) = ${calc.value.joint.p00.toFixed(2)}, P(1,1) = ${calc.value.joint.p11.toFixed(2)} | Efeito médio no Modelo A = ${calc.value.modelA.ate} vs. Modelo B = ${calc.value.modelB.ate}`
            : 'Parâmetro p fora do intervalo válido [0, 1]'
        }
        onReset={() => setP(0.5)}
        errorMessage={!calc.ok ? calc.reason : null}
      />

      <div className="mb-4 border border-[#e2ddd3] bg-white p-4">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="countermodel-p" className="font-medium text-[#1c1917]">
            Probabilidade basal p = P(A = 1) = P(U = 1)
          </label>
          <span className="font-semibold tabular-nums text-[#1e3a5f]">p = {p.toFixed(2)}</span>
        </div>
        <input
          id="countermodel-p"
          type="range"
          min={0.05}
          max={0.95}
          step={0.05}
          value={p}
          onChange={(e) => setP(Number(e.target.value))}
          className="mt-2 w-full accent-[#1e3a5f]"
        />
      </div>

      {calc.ok ? (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="border border-[#e2ddd3] bg-white p-4">
            <h4 className="text-xs font-semibold text-[#57534e]">
              Distribuição observacional idêntica nos dois modelos — P(A, Y)
            </h4>
            <table className="mt-3 w-full border-collapse text-center text-xs tabular-nums">
              <thead>
                <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-semibold">
                  <th className="px-3 py-2 text-left">A \ Y</th>
                  <th className="px-3 py-2">Y = 0</th>
                  <th className="px-3 py-2">Y = 1</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2ddd3]">
                <tr>
                  <td className="px-3 py-2 text-left font-semibold">A = 0</td>
                  <td className="px-3 py-2 font-semibold text-[#1c1917]">{calc.value.joint.p00.toFixed(2)}</td>
                  <td className="px-3 py-2 text-[#78716c]">{calc.value.joint.p01.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-left font-semibold">A = 1</td>
                  <td className="px-3 py-2 text-[#78716c]">{calc.value.joint.p10.toFixed(2)}</td>
                  <td className="px-3 py-2 font-semibold text-[#1c1917]">{calc.value.joint.p11.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
            <p className="mt-3 text-xs leading-relaxed text-[#44403c]">
              Nenhuma amostra exclusivamente observacional de (A, Y), independentemente do tamanho amostral, permite distinguir qual dos dois modelos gerou os dados.
            </p>
          </div>

          <div className="border border-[#e2ddd3] bg-white p-4">
            <h4 className="text-xs font-semibold text-[#8c3b19]">
              Contraste sob intervenção externa — do(A)
            </h4>
            <table className="mt-3 w-full border-collapse text-left text-xs tabular-nums">
              <thead>
                <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-semibold">
                  <th className="px-3 py-2">Modelo estrutural</th>
                  <th className="px-3 py-2 text-right">P(Y=1 | do(A=1))</th>
                  <th className="px-3 py-2 text-right">P(Y=1 | do(A=0))</th>
                  <th className="px-3 py-2 text-right">Efeito médio (ATE)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2ddd3]">
                <tr>
                  <td className="px-3 py-2 font-medium">Modelo A (efeito direto A → Y)</td>
                  <td className="px-3 py-2 text-right">{calc.value.modelA.pY1GivenDoA1.toFixed(2)}</td>
                  <td className="px-3 py-2 text-right">{calc.value.modelA.pY1GivenDoA0.toFixed(2)}</td>
                  <td className="px-3 py-2 text-right font-semibold text-[#166534]">
                    {calc.value.modelA.ate.toFixed(2)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium">Modelo B (causa comum A ← U → Y)</td>
                  <td className="px-3 py-2 text-right">{calc.value.modelB.pY1GivenDoA1.toFixed(2)}</td>
                  <td className="px-3 py-2 text-right">{calc.value.modelB.pY1GivenDoA0.toFixed(2)}</td>
                  <td className="px-3 py-2 text-right font-semibold text-[#b91c1c]">
                    {calc.value.modelB.ate.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="mt-3 text-xs leading-relaxed text-[#44403c]">
              No Modelo B, intervir em A rompe a dependência em relação à causa comum U, tornando Y independente da intervenção e resultando em efeito causal nulo (ATE = 0).
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
