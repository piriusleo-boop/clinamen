import { ShieldAlert, Check } from 'lucide-react';
import { PRAMANA_SOURCE_MANIFEST } from '../../data/generatedPramanaData';
import { PramanaReportSections } from './PramanaReportSections';
import { PramanaMetamatrixTable } from './PramanaMetamatrixTable';
import { PramanaModulesWorkbench, type PramanaModuleKey } from './PramanaModulesWorkbench';
import { PramanaWorkflowPanel } from './PramanaWorkflowPanel';
import { PramanaAppendicesAndCoverage } from './PramanaAppendicesAndCoverage';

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
      className="scroll-mt-24 space-y-6 border-t-2 border-[#1e3a5f] pt-8"
    >
      {/* Cabeçalho da seção de Formalização Matemática e Estatística */}
      <header className="border border-[#e2ddd3] bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1e3a5f]">
              Fundamentação formal e verificação matemática · Referência de {PRAMANA_SOURCE_MANIFEST.referenceDate}
            </p>
            <h2 id="pramana-heading" className="font-serif text-3xl font-semibold text-[#1c1917]">
              Formalização matemática e estatística
            </h2>
            <p className="text-sm leading-relaxed text-[#44403c]">
              Síntese formal dos fundamentos de teoria da informação, lógica, qualidade de dados, combinatória,
              álgebra matricial, estatística, probabilidade condicional, cálculo e decisão sob incerteza aplicados à
              análise do confundimento.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onMarkVisited('pramana')}
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              isVisited
                ? 'border-[#166534]/40 bg-[#f0fdf4] text-[#166534]'
                : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#44403c] hover:border-[#8c3b19]'
            }`}
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isVisited ? 'Seção marcada como lida' : 'Marcar como lida'}</span>
          </button>
        </div>

        {/* Nota metodológica de escopo e revisão humana */}
        <div className="flex items-start gap-2.5 border border-[#8c3b19]/30 bg-[#fef2f2]/60 px-4 py-3 text-xs text-[#1c1917]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#8c3b19]" aria-hidden="true" />
          <div className="leading-relaxed">
            <strong className="text-[#8c3b19]">Escopo metodológico:</strong> os 17 módulos interativos operam sobre
            exemplos didáticos e demonstrações determinísticas. A aplicação destes instrumentos a decisões práticas ou
            avaliações de políticas públicas reais exige revisão humana qualificada e dados primários verificados.
          </div>
        </div>

        {/* Sub-navegação interna */}
        <nav
          aria-label="Subseções de formalização matemática e estatística"
          className="flex flex-wrap gap-1.5 border-t border-[#e2ddd3] pt-3"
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
                    ? 'border-[#8c3b19] bg-[#8c3b19] text-white'
                    : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#1c1917] hover:border-[#8c3b19]'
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
