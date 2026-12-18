import { LabDag, LabSimpson, LabCountermodels } from './labs/CausalLabsPart1';
import {
  LabConfusionCurve,
  LabSensitivityAbstention,
  LabRobustMad,
  LabInfoChannel,
} from './labs/CurveAndAnomalyLabsPart2';
import {
  LabAttAndEValue,
  LabIcerNmb,
  LabPicsSeries,
  LabChecklistAndGate,
} from './labs/PolicyAndAuditLabsPart3';
import { EpistemicMeta } from './EpistemicMeta';

export type LabKey = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i' | 'j' | 'k';

export const LAB_DEFINITIONS: { key: LabKey; label: string; shortTitle: string }[] = [
  { key: 'a', label: '(a) DAGs', shortTitle: 'DAGs e Caminhos Causais' },
  { key: 'b', label: '(b) Simpson', shortTitle: 'Paradoxo de Simpson' },
  { key: 'c', label: '(c) Contramodelos', shortTitle: 'Contramodelos P(A,Y)' },
  { key: 'd', label: '(d) Curva C(τ)', shortTitle: 'Curva de Confusão & Matriz' },
  { key: 'e', label: '(e) Sensibilidade', shortTitle: 'Superfície λ, Abstenção & Mensuração Terapêutica' },
  { key: 'f', label: '(f) Resíduos MAD', shortTitle: 'Clinâmen Analítico & MAD' },
  { key: 'g', label: '(g) Shannon', shortTitle: 'Canal de Informação (Torre)' },
  { key: 'h', label: '(h) ATT & E-value', shortTitle: 'Limites Parciais ATT' },
  { key: 'i', label: '(i) ICER & NMB', shortTitle: 'Eficiência sob Viés' },
  { key: 'j', label: '(j) PICS & CSV', shortTitle: 'Série PICS 2022–2024' },
  { key: 'k', label: '(k) OCKHAM Gate', shortTitle: 'Checklist & Portão Epistêmico' },
];

interface LabsWorkspaceProps {
  activeLab: LabKey;
  onSelectLab: (lab: LabKey) => void;
  isVisited: boolean;
  onMarkVisited: (id: string) => void;
}

export function LabsWorkspace({
  activeLab,
  onSelectLab,
  isVisited,
  onMarkVisited,
}: LabsWorkspaceProps) {
  return (
    <article
      id="labs"
      aria-labelledby="labs-title"
      className="scroll-mt-24 border-b border-[#e2ddd3] pb-14 pt-2"
    >
      <header className="mb-6 space-y-3 border-b border-[#e2ddd3] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#8c3b19]">
            Laboratórios Computacionais (a–k) · Execução Local Determinística
          </span>
          <button
            type="button"
            onClick={() => onMarkVisited('labs')}
            className="font-mono text-xs text-[#57534e] underline decoration-[#d6d0c4] underline-offset-4 transition-colors hover:text-[#1c1917]"
          >
            {isVisited ? 'Concluído na trilha de leitura' : 'Marcar como lido na trilha'}
          </button>
        </div>

        <h2
          id="labs-title"
          className="font-serif text-3xl font-semibold tracking-tight text-[#1c1917] sm:text-4xl"
        >
          Instrumentação Interativa de Confundimento, Confusão e Auditoria
        </h2>
        <p className="text-base text-[#57534e]">
          Todos os simuladores validam domínio e denominadores de forma fail-closed, exibem fórmula,
          substituição numérica, unidade, pressupostos e proveniência explícita.
        </p>
        <EpistemicMeta
          state="CALCULADO"
          genealogy="Motor puro determinístico em TypeScript · Sem chamada a LLM"
        />
      </header>

      {/* Seletor dos 11 Laboratórios */}
      <nav aria-label="Seleção de laboratório interativo" className="no-print mb-8">
        <div className="flex flex-wrap gap-1.5" role="tablist">
          {LAB_DEFINITIONS.map((lab) => {
            const active = lab.key === activeLab;
            return (
              <button
                key={lab.key}
                type="button"
                role="tab"
                aria-selected={active}
                title={lab.shortTitle}
                onClick={() => onSelectLab(lab.key)}
                className={`border px-3 py-1.5 font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#8c3b19] bg-[#8c3b19] font-semibold text-white'
                    : 'border-[#d6d0c4] bg-white text-[#292524] hover:border-[#8c3b19]'
                }`}
              >
                {lab.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Laboratório Ativo */}
      <div className="border border-[#e2ddd3] bg-[#fcfaf6] p-4 sm:p-6">
        {activeLab === 'a' ? <LabDag /> : null}
        {activeLab === 'b' ? <LabSimpson /> : null}
        {activeLab === 'c' ? <LabCountermodels /> : null}
        {activeLab === 'd' ? <LabConfusionCurve /> : null}
        {activeLab === 'e' ? <LabSensitivityAbstention /> : null}
        {activeLab === 'f' ? <LabRobustMad /> : null}
        {activeLab === 'g' ? <LabInfoChannel /> : null}
        {activeLab === 'h' ? <LabAttAndEValue /> : null}
        {activeLab === 'i' ? <LabIcerNmb /> : null}
        {activeLab === 'j' ? <LabPicsSeries /> : null}
        {activeLab === 'k' ? <LabChecklistAndGate /> : null}
      </div>
    </article>
  );
}
