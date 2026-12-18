import { useMemo, useState } from 'react';
import { EpistemicMeta } from '../EpistemicMeta';
import {
  CHAIN_A_NODES_12,
  CHAIN_B_NODES_12,
  INDICATOR_PRODUCTION_STATIONS_8,
  type PhenomenologicalNode,
} from '../../data/picsCaseStudyData';

export function PicsPhenomenologicalAndStations() {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('A04');
  const [demoMode, setDemoMode] = useState<'baseline' | 'a_only' | 'b_only'>('baseline');

  const allNodes = useMemo(() => [...CHAIN_A_NODES_12, ...CHAIN_B_NODES_12], []);
  const selectedNode: PhenomenologicalNode = useMemo(
    () => allNodes.find((n) => n.id === selectedNodeId) ?? CHAIN_A_NODES_12[0],
    [allNodes, selectedNodeId]
  );

  const demoMetrics = useMemo(() => {
    if (demoMode === 'a_only') {
      return {
        label: 'Perturbação apenas na Cadeia A (Fenômeno real varia; Registro R permanece inalterado)',
        realEvents: 'E sobe de 200 → 260 (+30% de utilização real)',
        capture: 'Captura c cai de 0,50 → 0,3846 por falha temporária de envio/digitação',
        observedR: 'R permanece em 100 → 100 (0% observado)',
        lesson:
          'A Cadeia A mudou substancialmente (+30% real), mas a Cadeia B absorveu o sinal na perda de captura — provando que estabilidade em R não prova estabilidade no mundo real.',
      };
    }
    if (demoMode === 'b_only') {
      return {
        label: 'Perturbação apenas na Cadeia B (Fenômeno real constante; Registro R salta +70%)',
        realEvents: 'E permanece exatamente constante em 200 → 200 (0% de mudança real)',
        capture: 'Captura c sobe de 0,50 → 0,85 por qualificação de PEC/SISAB/SIGTAP',
        observedR: 'R salta de 100 → 170 (+70% observado)',
        lesson:
          'A Cadeia B mudou sozinha e produziu +70% nos registros administrativos sem qualquer alteração na procura, na oferta física ou no desfecho clínico da Cadeia A.',
      };
    }
    return {
      label: 'Referência basal — Cadeia A (Fenômeno Assistencial) vs. Cadeia B (Produção do Indicador)',
      realEvents: 'E = 200 eventos assistenciais reais (Cadeia A)',
      capture: 'c = 0,50 taxa de captura e transmissão (Cadeia B)',
      observedR: 'R = 100 registros administrativos divulgados',
      lesson:
        'Use os botões acima para perturbar A independentemente de B e B independentemente de A; clique em qualquer um dos 24 nós para abrir o painel de 10 campos.',
    };
  }, [demoMode]);

  return (
    <div className="space-y-8 min-w-0">
      {/* §9 — Cadeias Fenomenológicas Duplas */}
      <section className="border border-[#e2ddd3] bg-white p-5 space-y-5 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
              §9 · Cadeias Fenomenológicas Duplas (Cadeia A: 12 Nós · Cadeia B: 12 Nós)
            </h3>
            <p className="mt-1 text-sm text-[#44403c]">
              Separação estrutural entre o fenômeno assistencial (Cadeia A) e o processo institucional de produção do indicador (Cadeia B).
              Clique em qualquer nó para inspecionar os 10 campos normativos.
            </p>
          </div>
          <EpistemicMeta state="OBSERVADO" genealogy="24 nós × 10 campos (§9)" />
        </div>

        {/* Demonstração interativa de independência parcial A vs B */}
        <div className="border border-[#e2ddd3] bg-[#faf7f1] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold uppercase text-[#8c3b19]">
              Demonstração interativa: A pode variar sem B e B sem A (ilustração sintética)
            </span>
            <div className="flex flex-wrap gap-1.5 max-w-full">
              {[
                { key: 'baseline', label: 'Estado basal' },
                { key: 'a_only', label: 'Variar A sem alterar R' },
                { key: 'b_only', label: 'Variar B sem alterar A (+70% em R)' },
              ].map((btn) => (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => setDemoMode(btn.key as typeof demoMode)}
                  className={`border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                    demoMode === btn.key
                      ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white'
                      : 'border-[#d6d0c4] bg-white text-[#1c1917] hover:border-[#1e3a5f]'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 text-xs">
            <div className="border border-[#e2ddd3] bg-white p-3">
              <div className="font-mono text-[10px] uppercase text-[#57534e]">Cadeia A (Realidade assistencial)</div>
              <div className="mt-1 font-medium text-[#1c1917]">{demoMetrics.realEvents}</div>
            </div>
            <div className="border border-[#e2ddd3] bg-white p-3">
              <div className="font-mono text-[10px] uppercase text-[#57534e]">Cadeia B (Canal de captura)</div>
              <div className="mt-1 font-medium text-[#1e3a5f]">{demoMetrics.capture}</div>
            </div>
            <div className="border border-[#e2ddd3] bg-white p-3">
              <div className="font-mono text-[10px] uppercase text-[#57534e]">Indicador divulgado R</div>
              <div className="mt-1 font-mono font-semibold text-[#8c3b19]">{demoMetrics.observedR}</div>
            </div>
          </div>
          <p className="text-xs text-[#44403c]">{demoMetrics.lesson}</p>
        </div>

        {/* Grades de seleção das Cadeias A e B */}
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-2 min-w-0">
            <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1e3a5f]">
              Cadeia A — Fenômeno Assistencial (A01–A12)
            </h4>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {CHAIN_A_NODES_12.map((node) => {
                const active = selectedNode.id === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedNodeId(node.id)}
                    className={`border px-3 py-2 text-left text-xs transition-colors ${
                      active
                        ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white'
                        : 'border-[#e2ddd3] bg-[#fbf9f5] text-[#1c1917] hover:border-[#1e3a5f]'
                    }`}
                  >
                    <span className="font-mono text-[10px] opacity-80">{node.id}</span>
                    <div className="font-medium leading-snug">{node.title}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 min-w-0">
            <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
              Cadeia B — Produção do Indicador (B01–B12)
            </h4>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {CHAIN_B_NODES_12.map((node) => {
                const active = selectedNode.id === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedNodeId(node.id)}
                    className={`border px-3 py-2 text-left text-xs transition-colors ${
                      active
                        ? 'border-[#8c3b19] bg-[#8c3b19] text-white'
                        : 'border-[#e2ddd3] bg-[#fbf9f5] text-[#1c1917] hover:border-[#8c3b19]'
                    }`}
                  >
                    <span className="font-mono text-[10px] opacity-80">{node.id}</span>
                    <div className="font-medium leading-snug">{node.title}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Painel de detalhe com os 10 campos obrigatórios */}
        <div className="border border-[#1c1917]/20 bg-[#fbf9f5] p-5 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#e2ddd3] pb-2">
            <h4 className="font-serif text-lg font-semibold text-[#1c1917]">
              Nó {selectedNode.id} (Cadeia {selectedNode.chain}) — {selectedNode.title}
            </h4>
            <span className="font-mono text-[11px] text-[#57534e]">
              10 campos normativos (§9)
            </span>
          </div>
          <dl className="grid gap-3 sm:grid-cols-2 text-xs">
            {[
              ['1. Entrada', selectedNode.entrada],
              ['2. Processo', selectedNode.processo],
              ['3. Saída', selectedNode.saida],
              ['4. Instrumento', selectedNode.instrumento],
              ['5. Possíveis confundidores', selectedNode.possiveisConfundidores],
              ['6. Evidência disponível', selectedNode.evidenciaDisponivel],
              ['7. Evidência ausente', selectedNode.evidenciaAusente],
              ['8. Limites de interpretação', selectedNode.limitesInterpretacao],
              ['9. Hipóteses de alteração', selectedNode.hipotesesAlteracao],
              ['10. Correspondência lucreciana', selectedNode.correspondenciaLucreciana],
            ].map(([label, text]) => (
              <div key={label} className="border border-[#e2ddd3] bg-white p-3">
                <dt className="font-mono text-[10px] font-semibold uppercase text-[#57534e]">
                  {label}
                </dt>
                <dd className="mt-1 leading-relaxed text-[#292524]">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* §10 — 8 Estações Investigativas de Produção do Indicador */}
      <section className="border border-[#e2ddd3] bg-white p-5 space-y-4 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
              §10 · Reconstrução em 8 Estações (SISAB, SIA, BPA, CNES, SIGTAP, FP, FAI, FAC, PEC)
            </h3>
            <p className="mt-1 text-sm text-[#44403c]">
              Rastreia cada etapa técnica desde as condições de realização até a divulgação pública, distinguindo
              expressamente o indicador APS por 1.000 cadastrados do percentual nacional APS+MAC.
            </p>
          </div>
          <EpistemicMeta state="OBSERVADO" genealogy="Arquitetura informacional SUS (§10)" />
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {INDICATOR_PRODUCTION_STATIONS_8.map((st) => (
            <article key={st.id} className="border border-[#e2ddd3] bg-[#fbf9f5] p-4 space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-serif text-base font-semibold text-[#1c1917]">
                  Estação {st.step} ({st.id}) — {st.title}
                </h4>
                <span className="font-mono text-[10px] text-[#1e3a5f]">
                  {st.systemsInvolved.join(' · ')}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#292524]">{st.operation}</p>
              <p className="text-xs text-[#1e3a5f]">
                <strong>Distinção crítica:</strong> {st.keyDistinction}
              </p>
              <p className="text-xs text-[#8c3b19]">
                <strong>Risco de auditoria:</strong> {st.auditRisk}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
