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
import { HellenicMeanderFrieze, PlatonicSolidMedallion } from './HellenicGeometry';

export type LabKey = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i' | 'j' | 'k';

export const LAB_DEFINITIONS: { key: LabKey; label: string; shortTitle: string }[] = [
  { key: 'a', label: '(a) Diagramas causais', shortTitle: 'Diagramas causais direcionados e sem ciclos' },
  { key: 'b', label: '(b) Paradoxo de Simpson', shortTitle: 'Paradoxo de Simpson e padronização' },
  { key: 'c', label: '(c) Modelos alternativos', shortTitle: 'Modelos alternativos com a mesma distribuição observada' },
  { key: 'd', label: '(d) Curva de confusão', shortTitle: 'Curva de confusão, minimização e matriz classificatória' },
  { key: 'e', label: '(e) Sensibilidade e terapêutica', shortTitle: 'Superfície de sensibilidade, abstenção e mensuração da terapêutica' },
  { key: 'f', label: '(f) Observações atípicas', shortTitle: 'Resíduos e detecção robusta por desvio mediano absoluto' },
  { key: 'g', label: '(g) Canal de informação', shortTitle: 'Entropia e informação mútua no exemplo da torre' },
  { key: 'h', label: '(h) Limites causais e viés', shortTitle: 'Identificação parcial, sensibilidade e variável omitida' },
  { key: 'i', label: '(i) Avaliação econômica', shortTitle: 'Razão custo-efetividade e benefício monetário líquido sob viés' },
  { key: 'j', label: '(j) Série das PICS', shortTitle: 'Crescimento percentual da série documental PICS (2022–2024)' },
  { key: 'k', label: '(k) Validação e condições', shortTitle: 'Verificação de condições necessárias e parcimônia condicional' },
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
      className="scroll-mt-24 border-b border-[#D8D0C0] pb-[55px] pt-[8px]"
    >
      <div className="mb-[21px]">
        <HellenicMeanderFrieze tiles={52} className="opacity-65" />
      </div>

      <header className="observatory-entablature mb-[26px] space-y-[13px] p-[21px] sm:p-[26px]">
        <div className="flex items-start justify-between gap-[16px]">
          <div className="min-w-0 flex-1 space-y-[10px]">
            <div className="flex flex-wrap items-center justify-between gap-[13px]">
              <div className="flex items-center gap-[8px]">
                <span className="h-px w-[21px] bg-[#A38A55]" aria-hidden="true" />
                <span className="text-xs font-semibold tracking-[0.06em] text-[#29465B]">
                  Bancadas de investigação · Laboratórios analíticos (a–k)
                </span>
              </div>
              <button
                type="button"
                onClick={() => onMarkVisited('labs')}
                className="text-xs font-medium text-[#52616A] underline decoration-[#A38A55] underline-offset-4 transition-colors hover:text-[#192E40]"
              >
                {isVisited ? 'Consultado neste percurso' : 'Marcar como consultado'}
              </button>
            </div>

            <h2
              id="labs-title"
              className="font-serif text-[30px] font-semibold leading-[1.15] tracking-tight text-[#192E40] sm:text-[36px]"
            >
              Laboratórios de análise do confundimento, mensuração e inferência causal
            </h2>
            <p className="prose-measure text-[15.5px] leading-relaxed text-[#52616A]">
              Cada laboratório verifica rigorosamente as condições matemáticas de domínio e de
              denominadores antes de produzir resultados, explicitando o modelo matemático, a
              substituição numérica, a unidade de medida, a origem dos dados e as limitações de
              interpretação.
            </p>
          </div>
          <PlatonicSolidMedallion solid="cube" size={55} className="hidden sm:block" />
        </div>
        <EpistemicMeta
          state="CALCULADO"
          genealogy="Cálculo analítico e numérico verificável com controle de domínio"
        />
      </header>

      {/* Seletor dos 11 laboratórios */}
      <nav aria-label="Seleção de laboratório" className="mb-[26px]">
        <div className="flex flex-wrap gap-[6px]" role="tablist">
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
                className={`border px-[13px] py-[7px] text-xs transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#192E40] bg-[#192E40] font-semibold text-[#FFFEFA]'
                    : 'border-[#D8D0C0] bg-[#FFFEFA] text-[#252A2D] hover:border-[#192E40] hover:bg-[#E9E3D5]'
                }`}
              >
                {lab.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Laboratório ativo */}
      <div className="observatory-plaque p-[16px] sm:p-[26px]">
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
