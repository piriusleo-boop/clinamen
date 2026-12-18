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
        label: 'Perturbação apenas na Cadeia A (fenômeno real varia; registro R permanece inalterado)',
        realEvents: 'E sobe de 200 para 260 (+30% de utilização real)',
        capture: 'Captura c cai de 0,50 para 0,3846 por falha temporária de envio ou digitação',
        observedR: 'R permanece em 100 → 100 (0% observado)',
        lesson:
          'A Cadeia A mudou substancialmente (+30% real), mas a Cadeia B absorveu o sinal na perda de captura, demonstrando que estabilidade no registro não comprova estabilidade no fenômeno real.',
      };
    }
    if (demoMode === 'b_only') {
      return {
        label: 'Perturbação apenas na Cadeia B (fenômeno real constante; registro R cresce +70%)',
        realEvents: 'E permanece exatamente constante em 200 → 200 (0% de mudança real)',
        capture: 'Captura c sobe de 0,50 para 0,85 por qualificação dos sistemas PEC, SISAB e SIGTAP',
        observedR: 'R salta de 100 para 170 (+70% observado)',
        lesson:
          'A Cadeia B alterou-se isoladamente e produziu um aumento de +70% nos registros administrativos sem qualquer alteração na procura, na oferta física ou no desfecho clínico da Cadeia A.',
      };
    }
    return {
      label: 'Referência inicial — Cadeia A (fenômeno assistencial) em contraste com a Cadeia B (produção do indicador)',
      realEvents: 'E = 200 eventos assistenciais reais (Cadeia A)',
      capture: 'c = 0,50 taxa de captura e transmissão (Cadeia B)',
      observedR: 'R = 100 registros administrativos divulgados',
      lesson:
        'Utilize os controles acima para perturbar a Cadeia A e a Cadeia B de forma independente; selecione qualquer um dos 24 nós para consultar seus dez campos analíticos.',
    };
  }, [demoMode]);

  return (
    <div className="space-y-8 min-w-0">
      {/* Cadeias fenomenológicas duplas */}
      <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-5 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8D0C0] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#192E40]">
              Cadeias fenomenológicas duplas (Cadeia A e Cadeia B)
            </h3>
            <p className="mt-1 text-sm text-[#252A2D]">
              Separação estrutural entre o fenômeno assistencial (Cadeia A, 12 etapas) e o processo institucional de
              produção do indicador (Cadeia B, 12 etapas). Selecione qualquer etapa para examinar seus dez campos
              analíticos.
            </p>
          </div>
          <EpistemicMeta state="OBSERVADO" genealogy="24 etapas estruturais com 10 campos analíticos por etapa" />
        </div>

        {/* Demonstração didática de independência parcial A vs B */}
        <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#8A4935]">
              Demonstração didática: a Cadeia A e a Cadeia B podem variar de modo independente
            </span>
            <div className="flex flex-wrap gap-1.5 max-w-full">
              {[
                { key: 'baseline', label: 'Cenário inicial' },
                { key: 'a_only', label: 'Variar A sem alterar R' },
                { key: 'b_only', label: 'Variar B sem alterar A (+70% em R)' },
              ].map((btn) => (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => setDemoMode(btn.key as typeof demoMode)}
                  className={`border px-2.5 py-1 text-xs font-medium transition-colors ${
                    demoMode === btn.key
                      ? 'border-[#192E40] bg-[#192E40] text-[#FFFEFA]'
                      : 'border-[#D8D0C0] bg-[#FFFEFA] text-[#252A2D] hover:border-[#192E40]'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 text-xs">
            <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-3">
              <div className="text-[11px] font-medium text-[#52616A]">Cadeia A (Realidade assistencial)</div>
              <div className="mt-1 font-medium text-[#252A2D]">{demoMetrics.realEvents}</div>
            </div>
            <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-3">
              <div className="text-[11px] font-medium text-[#52616A]">Cadeia B (Canal de captura)</div>
              <div className="mt-1 font-medium text-[#192E40]">{demoMetrics.capture}</div>
            </div>
            <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-3">
              <div className="text-[11px] font-medium text-[#52616A]">Indicador divulgado (R)</div>
              <div className="mt-1 font-semibold text-[#8A4935]">{demoMetrics.observedR}</div>
            </div>
          </div>
          <p className="text-xs text-[#252A2D]">{demoMetrics.lesson}</p>
        </div>

        {/* Grades de seleção das Cadeias A e B */}
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-2 min-w-0">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[#192E40]">
              Cadeia A — Fenômeno assistencial (A01–A12)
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
                        ? 'border-[#192E40] bg-[#192E40] text-[#FFFEFA]'
                        : 'border-[#D8D0C0] bg-[#F6F3EB] text-[#252A2D] hover:border-[#192E40]'
                    }`}
                  >
                    <span className="text-[11px] font-semibold opacity-80">{node.id}</span>
                    <div className="font-medium leading-snug">{node.title}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 min-w-0">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[#8A4935]">
              Cadeia B — Produção do indicador (B01–B12)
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
                        ? 'border-[#192E40] bg-[#192E40] text-[#FFFEFA]'
                        : 'border-[#D8D0C0] bg-[#F6F3EB] text-[#252A2D] hover:border-[#8A4935]'
                    }`}
                  >
                    <span className="text-[11px] font-semibold opacity-80">{node.id}</span>
                    <div className="font-medium leading-snug">{node.title}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Painel de detalhe com os 10 campos analíticos */}
        <div className="border border-[#252A2D]/20 bg-[#F6F3EB] p-5 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D8D0C0] pb-2">
            <h4 className="font-serif text-lg font-semibold text-[#192E40]">
              Etapa {selectedNode.id} (Cadeia {selectedNode.chain}) — {selectedNode.title}
            </h4>
            <span className="text-xs text-[#52616A]">10 campos analíticos</span>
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
              <div key={label} className="border border-[#D8D0C0] bg-[#FFFEFA] p-3">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#52616A]">
                  {label}
                </dt>
                <dd className="mt-1 leading-relaxed text-[#252A2D]">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Reconstrução em 8 estações de produção da informação no SUS */}
      <section className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-4 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8D0C0] pb-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#192E40]">
              Reconstrução em 8 estações de produção da informação no SUS
            </h3>
            <p className="mt-1 text-sm text-[#252A2D]">
              Rastreia cada etapa técnica desde as condições de realização assistencial até a divulgação pública
              (SISAB, SIA, BPA, CNES, SIGTAP, FP, FAI, FAC e PEC), distinguindo expressamente o indicador da Atenção
              Primária por 1.000 cadastrados do percentual nacional agregado APS+MAC.
            </p>
          </div>
          <EpistemicMeta state="OBSERVADO" genealogy="Arquitetura informacional do SUS em 8 estações" />
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {INDICATOR_PRODUCTION_STATIONS_8.map((st) => (
            <article key={st.id} className="border border-[#D8D0C0] bg-[#F6F3EB] p-4 space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-serif text-base font-semibold text-[#192E40]">
                  Estação {st.step} ({st.id}) — {st.title}
                </h4>
                <span className="text-[11px] font-medium text-[#192E40]">
                  {st.systemsInvolved.join(' · ')}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#252A2D]">{st.operation}</p>
              <p className="text-xs text-[#192E40]">
                <strong>Distinção essencial:</strong> {st.keyDistinction}
              </p>
              <p className="text-xs text-[#8A4935]">
                <strong>Risco de confundimento:</strong> {st.auditRisk}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
