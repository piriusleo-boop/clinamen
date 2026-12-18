import { useCallback, useMemo, useState } from 'react';
import { Check, RefreshCw } from 'lucide-react';
import { EpistemicMeta } from '../EpistemicMeta';
import { MathFormula } from '../MathFormula';
import { PICS_MODULES_25, type PicsModule18Fields } from '../../data/picsModulesAndManifestData';
import {
  createInitialPicsDependencyLedger,
  invalidateDependentNodes,
  recomputeAllInvalidatedNodes,
  type DependencyGraphLedger,
} from '../../math/picsCaseStudyMath';
import { PicsNumericAndVersionLabs } from './PicsNumericAndVersionLabs';
import { PicsPhenomenologicalAndStations } from './PicsPhenomenologicalAndStations';
import { PicsIdentifiabilityAndFluxLabs } from './PicsIdentifiabilityAndFluxLabs';
import { PicsCausalMetamatrixAndAudit } from './PicsCausalMetamatrixAndAudit';
import type { EpistemicState } from '../../math/causalDagAndGate';
import type { PicsEpistemicStatus } from '../../math/picsCaseStudyMath';
import { formatEpistemicLabel, sanitizeScientificProse } from '../../utils/scientificPresentation';

function mapPicsToEpistemicState(status: PicsEpistemicStatus): EpistemicState {
  if (status === 'OBSERVADO') return 'OBSERVADO';
  if (status === 'INFERIDO_CONDICIONAL') return 'CALCULADO';
  if (status === 'HIPÓTESE') return 'ESTIMADO';
  if (status === 'NÃO_VERIFICADO' || status === 'PROPOSTA_NÃO_IMPLEMENTADA') return 'NÃO_VERIFICADO';
  return 'INSUFICIENTE';
}

export type PicsSubTabKey =
  | 'modulos'
  | 'numericos'
  | 'cadeias'
  | 'identificabilidade'
  | 'causal-metamatriz'
  | 'proveniencia';

interface PicsCaseStudySectionProps {
  activeTab: PicsSubTabKey;
  onSelectTab: (tab: PicsSubTabKey) => void;
  onNavigateHash: (hash: string) => void;
  isVisited: boolean;
  onMarkVisited: () => void;
}

const SUBTABS: { key: PicsSubTabKey; label: string; shortDesc: string }[] = [
  {
    key: 'modulos',
    label: 'Caracterização dos dados e 25 módulos',
    shortDesc: 'Roteiro analítico completo em 18 campos por módulo',
  },
  {
    key: 'numericos',
    label: 'Evolução quantitativa e versões',
    shortDesc: 'Crescimento 2022–2024, séries independentes, níveis de atenção e 19 conceitos',
  },
  {
    key: 'cadeias',
    label: 'Processo de produção da informação',
    shortDesc: 'Fenômeno assistencial, produção do indicador e 8 estações do SUS',
  },
  {
    key: 'identificabilidade',
    label: 'Hipóteses explicativas e identificabilidade',
    shortDesc: 'Mundos equivalentes, 13 hipóteses, limites de captura, margens e fluxo',
  },
  {
    key: 'causal-metamatriz',
    label: 'Inferência causal e quadro integrado',
    shortDesc: 'Condições causais, 8 dimensões, submatrizes tipadas e Livros I–VI',
  },
  {
    key: 'proveniencia',
    label: 'Proveniência e conclusões',
    shortDesc: 'Atualização de dependências, síntese modular e conclusões do estudo',
  },
];

export function PicsCaseStudySection({
  activeTab,
  onSelectTab,
  onNavigateHash,
  isVisited,
  onMarkVisited,
}: PicsCaseStudySectionProps) {
  const [selectedModuleId, setSelectedModuleId] = useState<string>('MOD05');
  const [moduleFilter, setModuleFilter] = useState<'all' | 'verified' | 'gaps'>('all');
  const [dependencyLedger, setDependencyLedger] = useState<DependencyGraphLedger>(() =>
    createInitialPicsDependencyLedger()
  );

  const handleMutateSource = useCallback((sourceKey: string) => {
    setDependencyLedger((prev) => invalidateDependentNodes(prev, sourceKey));
  }, []);

  const handleRecomputeDependencies = useCallback(() => {
    setDependencyLedger((prev) => recomputeAllInvalidatedNodes(prev));
  }, []);

  const invalidatedCount = useMemo(
    () => dependencyLedger.nodes.filter((n) => n.status === 'INVALIDADO_AGUARDANDO_RECALCULO').length,
    [dependencyLedger]
  );

  const filteredModules = useMemo(() => {
    if (moduleFilter === 'verified') return PICS_MODULES_25.filter((m) => !m.hasDocumentaryGap);
    if (moduleFilter === 'gaps') return PICS_MODULES_25.filter((m) => Boolean(m.hasDocumentaryGap));
    return PICS_MODULES_25;
  }, [moduleFilter]);

  const activeModule: PicsModule18Fields = useMemo(
    () => PICS_MODULES_25.find((m) => m.id === selectedModuleId) ?? PICS_MODULES_25[0],
    [selectedModuleId]
  );

  return (
    <section
      id="estudo-pics"
      aria-labelledby="estudo-pics-heading"
      className="scroll-mt-24 border-t-2 border-[#8c3b19] pt-8 space-y-6 min-w-0"
    >
      {/* Cabeçalho principal do Estudo de Caso PICS */}
      <div className="border border-[#e2ddd3] bg-[#f6f2ea] p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-4xl space-y-2 min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8c3b19]">
              Estudo de caso aplicado · Análise metodológica em 24 módulos e síntese final
            </p>
            <h2
              id="estudo-pics-heading"
              className="font-serif text-3xl font-semibold leading-tight text-[#1c1917] sm:text-4xl"
            >
              Estudo de caso das PICS: a terapêutica do confundimento na análise de políticas públicas
            </h2>
            <p className="text-sm leading-relaxed text-[#44403c]">
              Exame epistemológico, matemático e causal da variação administrativa de aproximadamente 70,27% nos
              procedimentos registrados de Práticas Integrativas e Complementares em Saúde (PICS) no Sistema Único de
              Saúde entre 2022 e 2024 (de 4.203.243 para 7.156.703 registros). Os cálculos empregam aritmética inteira
              de precisão exata, controle explícito de compatibilidade entre unidades, cenários observacionalmente
              equivalentes, verificação das condições para inferência causal e declaração transparente de lacunas
              documentais.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 max-w-full">
            <button
              type="button"
              onClick={onMarkVisited}
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors ${
                isVisited
                  ? 'border-[#166534] bg-[#f0fdf4] text-[#166534]'
                  : 'border-[#d6d0c4] bg-white text-[#1c1917] hover:border-[#8c3b19]'
              }`}
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isVisited ? 'Estudo de caso marcado como lido' : 'Marcar como lido'}</span>
            </button>
          </div>
        </div>

        <EpistemicMeta
          state="NÃO_VERIFICADO"
          genealogy="5 séries administrativas consolidadas (2022–2024), 24 módulos analíticos e 9 lacunas documentais declaradas"
          extra="Análise incompleta; requer revisão humana qualificada antes de decisões práticas"
        />

        {/* Faixa reativa de atualização de cálculos dependentes */}
        {invalidatedCount > 0 ? (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 border border-[#8c3b19] bg-[#fdf3ee] px-4 py-2.5 text-xs"
          >
            <span className="text-[#7c2d12]">
              Atualização de dependências: {invalidatedCount} bloco(s) derivado(s) aguarda(m) novo cálculo após
              alteração nos parâmetros da análise (revisão #{dependencyLedger.revision}).
            </span>
            <button
              type="button"
              onClick={handleRecomputeDependencies}
              className="inline-flex items-center gap-1.5 border border-[#8c3b19] bg-[#8c3b19] px-3 py-1 text-xs font-medium text-white hover:bg-[#733014]"
            >
              <RefreshCw className="h-3 w-3" aria-hidden="true" />
              <span>Recalcular resultados dependentes</span>
            </button>
          </div>
        ) : null}

        {/* Sub-navegação interna do Estudo de Caso das PICS */}
        <nav aria-label="Etapas do Estudo de Caso das PICS" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 pt-2">
          {SUBTABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onSelectTab(tab.key)}
                aria-pressed={active}
                className={`border px-3.5 py-2.5 text-left transition-colors ${
                  active
                    ? 'border-[#8c3b19] bg-[#8c3b19] text-white'
                    : 'border-[#d6d0c4] bg-white text-[#1c1917] hover:border-[#8c3b19]'
                }`}
              >
                <div className="text-xs font-semibold leading-snug">{tab.label}</div>
                <div className={`mt-0.5 text-[11px] ${active ? 'text-[#fde8dd]' : 'text-[#57534e]'}`}>
                  {tab.shortDesc}
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Aba 1: Caracterização dos dados e 25 módulos analíticos */}
      {activeTab === 'modulos' ? (
        <div className="grid gap-6 lg:grid-cols-12 items-start min-w-0">
          <div className="lg:col-span-4 border border-[#e2ddd3] bg-white p-4 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2ddd3] pb-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#1c1917]">
                Sequência modular ({filteredModules.length} de 25)
              </h3>
              <div className="flex gap-1">
                {[
                  { id: 'all', label: 'Todos (25)' },
                  { id: 'verified', label: 'Documentados (16)' },
                  { id: 'gaps', label: 'Com lacuna (9)' },
                ].map((flt) => (
                  <button
                    key={flt.id}
                    type="button"
                    onClick={() => setModuleFilter(flt.id as typeof moduleFilter)}
                    className={`border px-2 py-0.5 text-[11px] font-medium ${
                      moduleFilter === flt.id
                        ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white'
                        : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#44403c]'
                    }`}
                  >
                    {flt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-[640px] overflow-y-auto space-y-1 pr-1">
              {filteredModules.map((mod) => {
                const isSelected = mod.id === activeModule.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setSelectedModuleId(mod.id)}
                    className={`flex w-full items-start justify-between gap-2 border px-2.5 py-2 text-left text-xs transition-colors ${
                      isSelected
                        ? 'border-[#8c3b19] bg-[#faf4ec] font-semibold text-[#8c3b19]'
                        : 'border-[#e2ddd3] bg-white text-[#292524] hover:bg-[#faf7f1]'
                    }`}
                  >
                    <span className="leading-snug min-w-0">{sanitizeScientificProse(mod.title)}</span>
                    <span
                      className={`text-[10px] font-medium shrink-0 ${
                        mod.hasDocumentaryGap ? 'text-[#8c3b19]' : 'text-[#166534]'
                      }`}
                    >
                      {mod.hasDocumentaryGap
                        ? 'Lacuna documental'
                        : mod.estadoEpistemologico === 'INFERIDO_CONDICIONAL'
                          ? 'Condicional'
                          : mod.estadoEpistemologico === 'OBSERVADO'
                            ? 'Observado'
                            : 'Hipótese'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <article className="lg:col-span-8 border border-[#e2ddd3] bg-white p-5 space-y-4 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-3">
              <div className="min-w-0">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#8c3b19]">
                  Módulo {activeModule.order} de 25 · Estrutura analítica em 18 campos
                </span>
                <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
                  {sanitizeScientificProse(activeModule.title)}
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <EpistemicMeta
                  state={mapPicsToEpistemicState(activeModule.estadoEpistemologico)}
                  genealogy={`Módulo ${activeModule.order} de 25`}
                  extra={formatEpistemicLabel(activeModule.estadoEpistemologico)}
                />
                {activeModule.targetSubTab !== 'modulos' ? (
                  <button
                    type="button"
                    onClick={() => onSelectTab(activeModule.targetSubTab)}
                    className="border border-[#1e3a5f] bg-[#1e3a5f] px-3 py-1 text-xs font-medium text-white hover:bg-[#162d4b]"
                  >
                    Abrir laboratório correspondente
                  </button>
                ) : null}
              </div>
            </div>

            {activeModule.hasDocumentaryGap ? (
              <div className="border border-[#8c3b19] bg-[#fdf3ee] p-3.5 text-xs text-[#7c2d12]">
                <strong>Lacuna documental declarada:</strong> A fonte documental específica correspondente a{' '}
                <strong>{activeModule.title}</strong> não está disponível na documentação consultada. Para evitar
                conclusões sem evidências suficientes, nenhum dado foi preenchido por estimativa e as operações
                dependentes permanecem suspensas até a apresentação das fontes primárias.
              </div>
            ) : null}

            <MathFormula display latex={activeModule.formalizacaoMatematica} title="8. Formalização matemática" />

            <dl className="grid gap-3 sm:grid-cols-2 text-xs">
              {[
                ['1. Objeto da investigação', activeModule.objetoInvestigacao],
                ['2. Pergunta científica', activeModule.perguntaCientifica],
                ['3. Fundamento lucreciano', activeModule.fundamentoLucreciano],
                ['4. Correspondência metodológica contemporânea', activeModule.correspondenciaContemporanea],
                ['5. Dados e respectivas unidades', activeModule.dadosEUnidades],
                ['6. Explicação descritiva', activeModule.explicacaoDescritiva],
                ['7. Nexos lógicos', activeModule.nexosLogicos],
                ['9. Pressupostos', activeModule.pressupostos],
                ['10. Hipóteses concorrentes', activeModule.hipotesesConcorrentes],
                ['11. Confundidores possíveis', activeModule.confundidoresPossiveis],
                ['12. Evidências necessárias', activeModule.evidenciasNecessarias],
                ['13. Critérios de refutação', activeModule.criteriosRefutacao],
                ['14. Resultados efetivamente calculados', activeModule.resultadosCalculados],
                ['15. Limitações', activeModule.limitacoes],
                ['16. Proveniência', activeModule.proveniencia],
                ['17. Estado epistemológico', formatEpistemicLabel(activeModule.estadoEpistemologico)],
                ['18. Laboratório interativo vinculado', activeModule.laboratorioInterativo],
              ].map(([label, content]) => (
                <div key={label} className="border border-[#e2ddd3] bg-[#fbf9f5] p-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#57534e]">
                    {label}
                  </dt>
                  <dd className="mt-1 leading-relaxed text-[#292524]">{sanitizeScientificProse(content)}</dd>
                </div>
              ))}
            </dl>
          </article>
        </div>
      ) : null}

      {activeTab === 'numericos' ? (
        <PicsNumericAndVersionLabs onMutateSource={handleMutateSource} />
      ) : null}

      {activeTab === 'cadeias' ? <PicsPhenomenologicalAndStations /> : null}

      {activeTab === 'identificabilidade' ? (
        <PicsIdentifiabilityAndFluxLabs onMutateSource={handleMutateSource} />
      ) : null}

      {activeTab === 'causal-metamatriz' ? (
        <PicsCausalMetamatrixAndAudit
          mode="causal-metamatriz"
          dependencyLedger={dependencyLedger}
          onRecomputeDependencies={handleRecomputeDependencies}
          onNavigateHash={onNavigateHash}
        />
      ) : null}

      {activeTab === 'proveniencia' ? (
        <PicsCausalMetamatrixAndAudit
          mode="proveniencia"
          dependencyLedger={dependencyLedger}
          onRecomputeDependencies={handleRecomputeDependencies}
          onNavigateHash={onNavigateHash}
        />
      ) : null}
    </section>
  );
}
