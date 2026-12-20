import { ShieldAlert, Check } from 'lucide-react';
import { PRAMANA_SOURCE_MANIFEST } from '../../data/generatedPramanaData';
import { PramanaReportSections } from './PramanaReportSections';
import { PramanaMetamatrixTable } from './PramanaMetamatrixTable';
import { PramanaModulesWorkbench, type PramanaModuleKey } from './PramanaModulesWorkbench';
import { PramanaWorkflowPanel } from './PramanaWorkflowPanel';
import { PramanaAppendicesAndCoverage } from './PramanaAppendicesAndCoverage';
import { HellenicMeanderFrieze, PlatonicSolidMedallion } from '../HellenicGeometry';

export type PramanaTabKey = 'report' | 'metamatrix' | 'modules' | 'workflow' | 'appendices';

interface PramanaSectionProps {
  activeTab: PramanaTabKey;
  onSelectTab: (tab: PramanaTabKey) => void;
  activeModule: PramanaModuleKey;
  onSelectModule: (m: PramanaModuleKey) => void;
  onNavigateHash: (hash: string) => void;
  isVisited: boolean;
  onMarkVisited: (id: string) => void;
}

const VALID_MODULE_KEYS = new Set<PramanaModuleKey>([
  'R01',
  'R02',
  'R03',
  'R04',
  'R05',
  'R06',
  'R07',
  'R08',
  'R09',
  'R10',
  'R11',
  'R12',
  'R13',
  'R14',
  'R15',
  'IDENT',
  'NUM',
]);

function normalizeModuleToken(token: string): PramanaModuleKey | null {
  const clean = token.trim();
  if (VALID_MODULE_KEYS.has(clean as PramanaModuleKey)) {
    return clean as PramanaModuleKey;
  }
  if (clean.startsWith('§4.1') || clean === 'IDENT') return 'IDENT';
  if (clean.startsWith('§4.2') || clean === 'NUM') return 'NUM';
  const rMatch = /(R\d{2})/.exec(clean);
  if (rMatch && VALID_MODULE_KEYS.has(rMatch[1] as PramanaModuleKey)) {
    return rMatch[1] as PramanaModuleKey;
  }
  return null;
}

const TABS: { key: PramanaTabKey; label: string }[] = [
  { key: 'report', label: 'Exposição teórica (§§1–14)' },
  { key: 'metamatrix', label: 'Quadro integrado (101 tópicos)' },
  { key: 'modules', label: 'Módulos de cálculo (17)' },
  { key: 'workflow', label: 'Etapas da análise e dependências' },
  { key: 'appendices', label: 'Apêndices, fontes e validação' },
];

export function PramanaSection({
  activeTab,
  onSelectTab,
  activeModule,
  onSelectModule,
  onNavigateHash,
  isVisited,
  onMarkVisited,
}: PramanaSectionProps) {
  const handleJumpTarget = (target: string) => {
    if (target.startsWith('pramana:modules:')) {
      const rawMod = target.slice('pramana:modules:'.length);
      if (rawMod.includes('WORKFLOW')) {
        onSelectTab('workflow');
        return;
      }
      const mod = normalizeModuleToken(rawMod);
      if (mod) {
        onSelectModule(mod);
      }
      onSelectTab('modules');
      return;
    }
    if (target === 'pramana:metamatrix') {
      onSelectTab('metamatrix');
      return;
    }
    if (target === 'pramana:workflow') {
      onSelectTab('workflow');
      return;
    }
    if (target === 'pramana:appendices' || target === 'pramana:coverage') {
      onSelectTab('appendices');
      return;
    }
    if (target.startsWith('#pramana-s')) {
      onSelectTab('report');
      onNavigateHash(target);
      return;
    }
    if (target.startsWith('#')) {
      onNavigateHash(target);
    }
  };

  return (
    <section
      id="pramana"
      aria-labelledby="pramana-heading"
      className="scroll-mt-24 space-y-[21px] pt-[8px]"
    >
      <HellenicMeanderFrieze className="mb-[8px]" />

      {/* Cabeçalho da seção de Formalização Matemática e Estatística */}
      <header className="observatory-entablature p-[21px] sm:p-[34px] space-y-[16px]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1 space-y-[8px]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#29465B]">
              Fundamentação formal e verificação matemática · Referência de {PRAMANA_SOURCE_MANIFEST.referenceDate}
            </p>
            <h2 id="pramana-heading" className="font-serif text-3xl font-semibold text-[#192E40] sm:text-4xl">
              Formalização matemática e estatística
            </h2>
            <p className="text-sm leading-relaxed text-[#252A2D]">
              Síntese formal dos fundamentos de teoria da informação, lógica, qualidade de dados, combinatória,
              álgebra matricial, estatística, probabilidade condicional, cálculo e decisão sob incerteza aplicados à
              análise do confundimento.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-[13px]">
            <button
              type="button"
              onClick={() => onMarkVisited('pramana')}
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                isVisited
                  ? 'border-[#365B49]/40 bg-[#EFF5F2] text-[#365B49]'
                  : 'border-[#D8D0C0] bg-[#F6F3EB] text-[#252A2D] hover:border-[#29465B]'
              }`}
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isVisited ? 'Seção marcada como lida' : 'Marcar como lida'}</span>
            </button>
            <PlatonicSolidMedallion solid="icosahedron" size={55} className="hidden sm:block" />
          </div>
        </div>

        {/* Nota metodológica de escopo e revisão humana */}
        <div className="flex items-start gap-2.5 border border-[#8A4935]/30 bg-[#FAF5EB] px-[16px] py-[13px] text-xs text-[#252A2D]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#8A4935]" aria-hidden="true" />
          <div className="leading-relaxed">
            <strong className="text-[#8A4935]">Escopo metodológico:</strong> os 17 módulos interativos operam sobre
            exemplos didáticos e demonstrações determinísticas. A aplicação destes instrumentos a decisões práticas ou
            avaliações de políticas públicas reais exige revisão humana qualificada e dados primários verificados.
          </div>
        </div>

        {/* Sub-navegação interna */}
        <nav
          aria-label="Subseções de formalização matemática e estatística"
          className="flex flex-wrap gap-[8px] border-t border-[#D8D0C0] pt-[13px]"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onSelectTab(tab.key)}
                className={`border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#192E40] bg-[#192E40] text-[#FFFEFA]'
                    : 'border-[#D8D0C0] bg-[#F6F3EB] text-[#252A2D] hover:border-[#29465B] hover:text-[#192E40]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Conteúdo ativo */}
      {activeTab === 'report' ? <PramanaReportSections onJumpTarget={handleJumpTarget} /> : null}
      {activeTab === 'metamatrix' ? <PramanaMetamatrixTable onJumpTarget={handleJumpTarget} /> : null}
      {activeTab === 'modules' ? (
        <PramanaModulesWorkbench activeModule={activeModule} onSelectModule={onSelectModule} />
      ) : null}
      {activeTab === 'workflow' ? <PramanaWorkflowPanel /> : null}
      {activeTab === 'appendices' ? (
        <PramanaAppendicesAndCoverage onJumpTarget={handleJumpTarget} />
      ) : null}
    </section>
  );
}
