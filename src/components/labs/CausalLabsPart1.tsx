import { useMemo, useState } from 'react';
import { evaluateDagPaths, type DagPresetId } from '../../math/causalDagAndGate';
import { evaluateSimpson, evaluateCountermodels } from '../../math/lvcretivsMath';
import { LabMetaHeader } from './LabMetaHeader';
import { EpistemicMeta } from '../EpistemicMeta';

// ---------------------------------------------------------------------------
// Lab (a) — DAGs e Caminhos Causais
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
    <section id="lab-a" aria-label="Laboratório A: DAGs e caminhos causais" className="scroll-mt-24">
      <LabMetaHeader
        labCode="a"
        title="DAGs Causais (4 Presets Fixos): Confundidor (Z), Mediador (M), Colisor (K) e Latente (U)"
        provenance="SINTÉTICO"
        unit="Estrutura qualitativa de caminhos (d-separação — sem estimação numérica)"
        assumptions={result.scopeRestrictionNote}
        formulaLatex={String.raw`P(Y=y \mid do(A=a)) = \sum_z P(Y=y \mid A=a, Z=z)P(Z=z), \qquad \text{CDE}(m) = \mathbb{E}[Y(1,m) - Y(0,m)]`}
        substitutionText={`Cenário=${preset} | Condicionando em: {${activeSelection || '∅'}} → ${result.identificationLabel}`}
        onReset={reset}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'confounding', label: 'Estrutura Completa (Z, M, K)' },
            { id: 'mediation', label: 'Armadilha do Mediador (M)' },
            { id: 'collider', label: 'Viés de Colisor (K)' },
            { id: 'unobserved', label: 'Latente Não Observado (U)' },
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
              <span className="font-mono text-xs font-semibold uppercase text-[#57534e]">
                Conjunto de Condicionamento (controles inaplicáveis ao preset ficam desabilitados)
              </span>
              <EpistemicMeta state={result.epistemicState} extra={result.identificationLabel} />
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
                <span>Ajustar Confundidor Z {!applicable.condZ ? '(inaplicável)' : ''}</span>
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
                <span>Ajustar Mediador M {!applicable.condM ? '(inaplicável)' : '(pós-tratamento)'}</span>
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
                <span>Filtrar/Condicionar Colisor K {!applicable.condK ? '(inaplicável)' : ''}</span>
              </label>

              <label
                className="inline-flex cursor-not-allowed items-center gap-2 border border-[#ece7dc] bg-[#f5f3ef] px-3 py-1.5 text-xs text-[#78716c]"
                title={applicable.disabledReasons.condU}
              >
                <input type="checkbox" checked={false} disabled className="h-4 w-4" />
                <span>Ajustar Latente U (sempre indisponível)</span>
              </label>
            </div>

            <p className="mb-4 text-[11px] leading-relaxed text-[#57534e]">
              <strong>Sobre U latente:</strong> {applicable.disabledReasons.condU}
            </p>

            {/* SVG DAG acessível */}
            <svg
              viewBox="0 0 560 270"
              role="img"
              aria-label={`Grafo causal DAG para cenário ${preset}`}
              className="h-auto w-full border border-[#ece7dc] bg-[#fbf9f5]"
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

              {/* Arestas Z -> A e Z -> Y */}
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

              {/* Arestas U -> A e U -> Y (se unobserved) */}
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

              {/* A -> Y direto */}
              <line
                x1="138"
                y1="148"
                x2="420"
                y2="148"
                stroke="#1e3a5f"
                strokeWidth="2.5"
                markerEnd="url(#arrow-blue)"
              />

              {/* A -> M -> Y */}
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

              {/* A -> K <- Y */}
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

              {/* Nós */}
              {preset !== 'collider' ? (
                <g transform="translate(280,40)">
                  <rect
                    x="-26"
                    y="-18"
                    width="52"
                    height="36"
                    fill={condZ ? '#1e3a5f' : '#ffffff'}
                    stroke="#1c1917"
                    strokeWidth="1.5"
                  />
                  <text
                    textAnchor="middle"
                    dy="4"
                    className="font-mono text-xs font-bold"
                    fill={condZ ? '#ffffff' : '#1c1917'}
                  >
                    Z {condZ ? '[✓]' : ''}
                  </text>
                </g>
              ) : null}

              {preset === 'unobserved' ? (
                <g transform="translate(155,40)">
                  <circle r="20" fill="#fef2f2" stroke="#b91c1c" strokeWidth="1.8" strokeDasharray="4 2" />
                  <text textAnchor="middle" dy="4" className="font-mono text-xs font-bold" fill="#991b1b">
                    U (lat)
                  </text>
                </g>
              ) : null}

              <g transform="translate(110,148)">
                <circle r="24" fill="#1e3a5f" />
                <text textAnchor="middle" dy="4" className="font-mono text-sm font-bold" fill="#ffffff">
                  A
                </text>
                <text textAnchor="middle" dy="38" className="font-sans text-[11px]" fill="#57534e">
                  Intervenção
                </text>
              </g>

              {preset === 'confounding' || preset === 'mediation' ? (
                <g transform="translate(280,104)">
                  <rect
                    x="-24"
                    y="-16"
                    width="48"
                    height="32"
                    fill={condM ? '#8c3b19' : '#ffffff'}
                    stroke="#44403c"
                    strokeWidth="1.5"
                  />
                  <text
                    textAnchor="middle"
                    dy="4"
                    className="font-mono text-xs font-bold"
                    fill={condM ? '#ffffff' : '#1c1917'}
                  >
                    M {condM ? '[✗]' : ''}
                  </text>
                </g>
              ) : null}

              <g transform="translate(450,148)">
                <circle r="24" fill="#8c3b19" />
                <text textAnchor="middle" dy="4" className="font-mono text-sm font-bold" fill="#ffffff">
                  Y
                </text>
                <text textAnchor="middle" dy="38" className="font-sans text-[11px]" fill="#57534e">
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
                    className="font-mono text-xs font-bold"
                    fill={condK ? '#ffffff' : '#1c1917'}
                  >
                    K {condK ? '[!]' : ''}
                  </text>
                </g>
              ) : null}
            </svg>
          </div>
        </div>

        <div className="min-w-0 space-y-4 lg:col-span-5">
          <div className="border border-[#e2ddd3] bg-white p-4 space-y-2.5">
            <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1c1917]">
              Separação Estrita: Validade Gráfica · Estimando · Estimação Numérica
            </h4>
            <div className="text-xs leading-relaxed text-[#292524]">
              <strong>1. Validade gráfica:</strong> {result.graphicalValidity}
            </div>
            <div className="text-xs leading-relaxed text-[#292524]">
              <strong>2. Identificação do estimando:</strong> {result.estimandIdentification}
            </div>
            {result.cdeDefinitionNote ? (
              <div className="border border-[#e2ddd3] bg-[#faf7f1] p-2.5 text-xs leading-relaxed text-[#8c3b19]">
                {result.cdeDefinitionNote}
              </div>
            ) : null}
            <div className="text-xs leading-relaxed text-[#57534e]">
              <strong>3. Estimação numérica:</strong> {result.numericalEstimationStatus}
            </div>
            <p className="border-t border-[#e2ddd3] pt-2 text-xs text-[#1e3a5f]">
              <strong>Recomendação:</strong> {result.recommendedAdjustment}
            </p>
          </div>

          {result.simultaneousIssues.length > 0 ? (
            <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-4">
              <h4 className="font-mono text-xs font-semibold uppercase text-[#991b1b]">
                Violações Simultâneas Ativas ({result.simultaneousIssues.length})
              </h4>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#7f1d1d]">
                {result.simultaneousIssues.map((iss) => (
                  <li key={iss.code}>
                    <span className="font-mono font-semibold">{iss.pathNodes}</span> [{iss.code}]: {iss.description}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <caption className="border-b border-[#e2ddd3] bg-[#f3efe7] px-3 py-2 text-left font-mono font-semibold uppercase text-[#1c1917]">
                Todos os Caminhos no Grafo
              </caption>
              <tbody className="divide-y divide-[#e2ddd3]">
                {result.paths.map((p) => (
                  <tr key={p.id}>
                    <td className="px-3 py-2 align-top font-mono font-semibold text-[#1c1917]">
                      <div>{p.nodes}</div>
                      <div
                        className={`mt-0.5 text-[11px] ${
                          p.status === 'VIÉS_INDUZIDO' ||
                          (p.status === 'ABERTO' && p.kind !== 'causal_direto' && p.kind !== 'causal_mediado') ||
                          (p.status === 'BLOQUEADO' && p.kind === 'causal_mediado')
                            ? 'text-[#b91c1c]'
                            : 'text-[#166534]'
                        }`}
                      >
                        {p.status}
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
    ? `Bruto A=${(calc.value.crudeTreatedRate * 100).toFixed(1)}% vs B=${(calc.value.crudeControlRate * 100).toFixed(1)}% (${(calc.value.crudeDiff * 100).toFixed(1)} p.p.) | Padronizado=${(calc.value.standardizedDiff * 100).toFixed(1)} p.p.`
    : 'Entradas inválidas para o cálculo estratificado';

  return (
    <section id="lab-b" aria-label="Laboratório B: Paradoxo de Simpson" className="scroll-mt-24">
      <LabMetaHeader
        labCode="b"
        title="Paradoxo de Simpson e Padronização por Estratos em Políticas Públicas"
        provenance="SINTÉTICO"
        unit="Proporção e pontos percentuais (p.p.)"
        assumptions="Estrato (qualificação prévia) é confundidor pré-tratamento suficiente com positividade nos dois estratos."
        formulaLatex={String.raw`\mu_a(w_1) = w_1 P(Y=1\mid A=a, Z=1) + (1-w_1) P(Y=1\mid A=a, Z=2)`}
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
          Fixture Políticas Públicas (§7: +38 vs −10 p.p.)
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
          Fixture Relatório R08 (+10 p.p. estratos vs −39,1 p.p. bruto)
        </button>
      </div>

      <div className="grid min-w-0 gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 lg:col-span-6">
          <div className="border border-[#e2ddd3] bg-white p-4">
            <h4 className="mb-3 font-mono text-xs font-semibold uppercase text-[#57534e]">
              Contagens Editáveis (Sucessos / Total)
            </h4>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-medium text-[#1c1917]">Estrato 1 · Participantes (A)</label>
                <div className="mt-1 flex items-center gap-1.5">
                  <input type="number" min={0} value={s1ASuc} onChange={(e) => setS1ASuc(Number(e.target.value))} className="w-20 border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" aria-label="Sucessos estrato 1 grupo A" />
                  <span>/</span>
                  <input type="number" min={1} value={s1ATot} onChange={(e) => setS1ATot(Number(e.target.value))} className="w-20 border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" aria-label="Total estrato 1 grupo A" />
                </div>
              </div>
              <div>
                <label className="block font-medium text-[#1c1917]">Estrato 1 · Controle (B)</label>
                <div className="mt-1 flex items-center gap-1.5">
                  <input type="number" min={0} value={s1BSuc} onChange={(e) => setS1BSuc(Number(e.target.value))} className="w-20 border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" aria-label="Sucessos estrato 1 grupo B" />
                  <span>/</span>
                  <input type="number" min={1} value={s1BTot} onChange={(e) => setS1BTot(Number(e.target.value))} className="w-20 border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" aria-label="Total estrato 1 grupo B" />
                </div>
              </div>
              <div>
                <label className="block font-medium text-[#1c1917]">Estrato 2 · Participantes (A)</label>
                <div className="mt-1 flex items-center gap-1.5">
                  <input type="number" min={0} value={s2ASuc} onChange={(e) => setS2ASuc(Number(e.target.value))} className="w-20 border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" aria-label="Sucessos estrato 2 grupo A" />
                  <span>/</span>
                  <input type="number" min={1} value={s2ATot} onChange={(e) => setS2ATot(Number(e.target.value))} className="w-20 border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" aria-label="Total estrato 2 grupo A" />
                </div>
              </div>
              <div>
                <label className="block font-medium text-[#1c1917]">Estrato 2 · Controle (B)</label>
                <div className="mt-1 flex items-center gap-1.5">
                  <input type="number" min={0} value={s2BSuc} onChange={(e) => setS2BSuc(Number(e.target.value))} className="w-20 border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" aria-label="Sucessos estrato 2 grupo B" />
                  <span>/</span>
                  <input type="number" min={1} value={s2BTot} onChange={(e) => setS2BTot(Number(e.target.value))} className="w-20 border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" aria-label="Total estrato 2 grupo B" />
                </div>
              </div>
            </div>

            <div className="mt-4 border-t border-[#e2ddd3] pt-3">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="simpson-w1" className="font-medium text-[#1c1917]">
                  Peso populacional padronizado do Estrato 1 (w₁)
                </label>
                <span className="font-mono tabular-nums text-[#1e3a5f]">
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
                <span className="font-mono text-xs font-semibold uppercase text-[#1c1917]">
                  Comparação Bruto vs. Estratificado/Padronizado
                </span>
                <span
                  className={`font-mono text-xs font-semibold ${
                    calc.value.reversalDetected ? 'text-[#b91c1c]' : 'text-[#166534]'
                  }`}
                >
                  {calc.value.reversalDetected
                    ? `INVERSÃO DE SIMPSON ATIVA (discrepância ${(calc.value.discrepancy * 100).toFixed(1)} p.p.)`
                    : 'Sem inversão de sinal entre agregado e estratos'}
                </span>
              </div>

              {/* SVG gráfico de barras horizontais comparando A vs B */}
              <svg
                viewBox="0 0 460 190"
                role="img"
                aria-label="Comparação de taxas entre Grupo A e Grupo B por estrato e agregado"
                className="h-auto w-full bg-[#fbf9f5] p-2"
              >
                {[
                  { label: 'Estrato 1', rA: calc.value.s1TreatedRate, rB: calc.value.s1ControlRate, y: 20 },
                  { label: 'Estrato 2', rA: calc.value.s2TreatedRate, rB: calc.value.s2ControlRate, y: 65 },
                  { label: 'Padronizado', rA: calc.value.standardizedTreatedRate, rB: calc.value.standardizedControlRate, y: 110 },
                  { label: 'Bruto Agreg.', rA: calc.value.crudeTreatedRate, rB: calc.value.crudeControlRate, y: 155 },
                ].map((row) => (
                  <g key={row.label} transform={`translate(0,${row.y})`}>
                    <text x="4" y="12" className="font-mono text-[10px]" fill="#1c1917">
                      {row.label}
                    </text>
                    <rect x="95" y="0" width={Math.max(2, row.rA * 290)} height="10" fill="#1e3a5f" />
                    <text x={100 + row.rA * 290} y="9" className="font-mono text-[10px]" fill="#1e3a5f">
                      A {(row.rA * 100).toFixed(1)}%
                    </text>
                    <rect x="95" y="12" width={Math.max(2, row.rB * 290)} height="10" fill="#8c3b19" />
                    <text x={100 + row.rB * 290} y="21" className="font-mono text-[10px]" fill="#8c3b19">
                      B {(row.rB * 100).toFixed(1)}%
                    </text>
                  </g>
                ))}
              </svg>

              <table className="w-full border-collapse text-left text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono text-[#57534e]">
                    <th className="px-2.5 py-2">Nível</th>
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
                    <td className="px-2.5 py-1.5 font-medium">Padronizado (w₁={w1.toFixed(2)})</td>
                    <td className="px-2.5 py-1.5 text-right">{(calc.value.standardizedTreatedRate * 100).toFixed(2)}%</td>
                    <td className="px-2.5 py-1.5 text-right">{(calc.value.standardizedControlRate * 100).toFixed(2)}%</td>
                    <td className="px-2.5 py-1.5 text-right font-semibold text-[#1e3a5f]">
                      {(calc.value.standardizedDiff * 100).toFixed(2)} p.p.
                    </td>
                  </tr>
                  <tr className="bg-[#faf7f1]">
                    <td className="px-2.5 py-1.5 font-semibold">Agregado Bruto</td>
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
// Lab (c) — Contramodelos Causais
// ---------------------------------------------------------------------------

export function LabCountermodels() {
  const [p, setP] = useState(0.5);
  const calc = useMemo(() => evaluateCountermodels(p), [p]);

  return (
    <section id="lab-c" aria-label="Laboratório C: Contramodelos causais" className="scroll-mt-24">
      <LabMetaHeader
        labCode="c"
        title="Contramodelos Causais: Mesma Distribuição Conjunta P(A,Y), Efeitos Distintos"
        provenance="SINTÉTICO"
        unit="Probabilidade e ATE contrafactual"
        assumptions="Modelo A: A ~ Bernoulli(p), Y=A (efeito direto). Modelo B: U ~ Bernoulli(p), A=U, Y=U (causa comum pura)."
        formulaLatex={String.raw`\text{P}_\text{A}(A=a,Y=y) = \text{P}_\text{B}(A=a,Y=y) \;\not\implies\; \text{ATE}_A = \text{ATE}_B`}
        substitutionText={
          calc.ok
            ? `p = ${p.toFixed(2)} | P(0,0)=${calc.value.joint.p00.toFixed(2)}, P(1,1)=${calc.value.joint.p11.toFixed(2)} | ATE(A)=${calc.value.modelA.ate} vs ATE(B)=${calc.value.modelB.ate}`
            : 'Parâmetro p fora de [0,1]'
        }
        onReset={() => setP(0.5)}
        errorMessage={!calc.ok ? calc.reason : null}
      />

      <div className="mb-4 border border-[#e2ddd3] bg-white p-4">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="countermodel-p" className="font-medium text-[#1c1917]">
            Probabilidade basal p = P(A=1) = P(U=1)
          </label>
          <span className="font-mono font-semibold tabular-nums text-[#1e3a5f]">p = {p.toFixed(2)}</span>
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
            <h4 className="font-mono text-xs font-semibold uppercase text-[#57534e]">
              Distribuição Observacional Idêntica P(A, Y)
            </h4>
            <table className="mt-3 w-full border-collapse text-center text-xs tabular-nums">
              <thead>
                <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono">
                  <th className="px-3 py-2 text-left">A \ Y</th>
                  <th className="px-3 py-2">Y = 0</th>
                  <th className="px-3 py-2">Y = 1</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2ddd3]">
                <tr>
                  <td className="px-3 py-2 text-left font-mono font-semibold">A = 0</td>
                  <td className="px-3 py-2 font-semibold text-[#1c1917]">{calc.value.joint.p00.toFixed(2)}</td>
                  <td className="px-3 py-2 text-[#78716c]">{calc.value.joint.p01.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-left font-mono font-semibold">A = 1</td>
                  <td className="px-3 py-2 text-[#78716c]">{calc.value.joint.p10.toFixed(2)}</td>
                  <td className="px-3 py-2 font-semibold text-[#1c1917]">{calc.value.joint.p11.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
            <p className="mt-3 text-xs text-[#44403c]">
              Nenhuma amostra observacional de (A, Y) — nem com n → ∞ — distingue qual modelo gerou os dados.
            </p>
          </div>

          <div className="border border-[#e2ddd3] bg-white p-4">
            <h4 className="font-mono text-xs font-semibold uppercase text-[#8c3b19]">
              Contraste Intervencional do(A)
            </h4>
            <table className="mt-3 w-full border-collapse text-left text-xs tabular-nums">
              <thead>
                <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono">
                  <th className="px-3 py-2">Modelo Estrutural</th>
                  <th className="px-3 py-2 text-right">P(Y=1 | do(A=1))</th>
                  <th className="px-3 py-2 text-right">P(Y=1 | do(A=0))</th>
                  <th className="px-3 py-2 text-right">ATE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2ddd3]">
                <tr>
                  <td className="px-3 py-2 font-medium">Modelo A (A → Y)</td>
                  <td className="px-3 py-2 text-right">{calc.value.modelA.pY1GivenDoA1.toFixed(2)}</td>
                  <td className="px-3 py-2 text-right">{calc.value.modelA.pY1GivenDoA0.toFixed(2)}</td>
                  <td className="px-3 py-2 text-right font-semibold text-[#166534]">
                    {calc.value.modelA.ate.toFixed(2)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium">Modelo B (A ← U → Y)</td>
                  <td className="px-3 py-2 text-right">{calc.value.modelB.pY1GivenDoA1.toFixed(2)}</td>
                  <td className="px-3 py-2 text-right">{calc.value.modelB.pY1GivenDoA0.toFixed(2)}</td>
                  <td className="px-3 py-2 text-right font-semibold text-[#b91c1c]">
                    {calc.value.modelB.ate.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="mt-3 text-xs text-[#44403c]">
              Em B, intervir em A quebra a seta U → A, deixando Y = U independente da intervenção (ATE = 0).
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
