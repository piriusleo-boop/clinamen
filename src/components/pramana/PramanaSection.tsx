import { Download, ShieldAlert, Check } from 'lucide-react';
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
  onExportPramanaCoverageCsv: () => void;
  onExportPramanaJson: () => void;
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
  { key: 'report', label: '§§1–14 Relatório' },
  { key: 'metamatrix', label: 'Metamatriz §12 (101)' },
  { key: 'modules', label: 'Módulos R01–R15 & §4' },
  { key: 'workflow', label: 'Workflow §11 & BFS' },
  { key: 'appendices', label: 'Apêndices I–II & Cobertura' },
];

export function PramanaSection({
  activeTab,
  onSelectTab,
  activeModule,
  onSelectModule,
  onNavigateHash,
  onExportPramanaCoverageCsv,
  onExportPramanaJson,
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
      {/* Cabeçalho de Governança PRAMANA 5.1 (Fail-Closed) */}
      <header className="border border-[#e2ddd3] bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1 space-y-1">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#1e3a5f]">
              Integração Técnica &amp; Documental · Fonte Única Verificada ({PRAMANA_SOURCE_MANIFEST.referenceDate})
            </p>
            <h2 id="pramana-heading" className="font-serif text-3xl font-semibold text-[#1c1917]">
              RELATÓRIO LUCRÉCIO · PRAMANA 5.1
            </h2>
            <p className="font-mono text-[11px] text-[#57534e] break-all">
              SHA-256: {PRAMANA_SOURCE_MANIFEST.sha256} · {PRAMANA_SOURCE_MANIFEST.bytes.toLocaleString('pt-BR')} bytes ·{' '}
              {PRAMANA_SOURCE_MANIFEST.totalLines.toLocaleString('pt-BR')} linhas
            </p>
          </div>

          <button
            type="button"
            onClick={() => onMarkVisited('pramana')}
            className={`no-print inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
              isVisited
                ? 'border-[#166534]/40 bg-[#f0fdf4] text-[#166534]'
                : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#44403c] hover:border-[#8c3b19]'
            }`}
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isVisited ? 'PRAMANA 5.1 marcada como lida' : 'Marcar PRAMANA 5.1 como lida'}</span>
          </button>
        </div>

        {/* Faixa de Estado Global Fail-Closed */}
        <div className="flex flex-col gap-3 border border-[#8c3b19]/30 bg-[#fef2f2]/60 px-4 py-3 text-xs lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-start gap-2.5 text-[#1c1917]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#8c3b19]" aria-hidden="true" />
            <div>
              <span className="font-mono font-semibold text-[#8c3b19]">
                {PRAMANA_SOURCE_MANIFEST.operationalStatus} · {PRAMANA_SOURCE_MANIFEST.coverageStatus}
              </span>{' '}
              — <code className="font-mono">release_allowed = false</code> ·{' '}
              <code className="font-mono">submission_ready = false</code> ·{' '}
              <code className="font-mono">HUMAN_REVIEW_REQUIRED</code> · Execução 100% local (sem API Gemini).
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
            <button
              type="button"
              onClick={onExportPramanaCoverageCsv}
              className="inline-flex items-center gap-1 border border-[#d6d0c4] bg-white px-2.5 py-1 font-mono text-[11px] text-[#1c1917] hover:border-[#1e3a5f] whitespace-nowrap shrink-0"
            >
              <Download className="h-3 w-3" aria-hidden="true" />
              <span>Exportar Cobertura CSV</span>
            </button>
            <button
              type="button"
              onClick={onExportPramanaJson}
              className="inline-flex items-center gap-1 border border-[#d6d0c4] bg-white px-2.5 py-1 font-mono text-[11px] text-[#1c1917] hover:border-[#1e3a5f] whitespace-nowrap shrink-0"
            >
              <Download className="h-3 w-3" aria-hidden="true" />
              <span>Exportar JSON PRAMANA</span>
            </button>
          </div>
        </div>

        {/* Sub-navegação PRAMANA em 5 abas concisas */}
        <nav aria-label="Navegação interna PRAMANA 5.1" className="no-print flex flex-wrap gap-1.5 border-t border-[#e2ddd3] pt-3">
          {TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onSelectTab(tab.key)}
                className={`border px-3 py-1.5 font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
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

      {/* Conteúdo Ativo da Aba PRAMANA */}
      {activeTab === 'report' ? <PramanaReportSections onJumpTarget={handleJumpTarget} /> : null}
      {activeTab === 'metamatrix' ? <PramanaMetamatrixTable onJumpTarget={handleJumpTarget} /> : null}
      {activeTab === 'modules' ? (
        <PramanaModulesWorkbench activeModule={activeModule} onSelectModule={onSelectModule} />
      ) : null}
      {activeTab === 'workflow' ? <PramanaWorkflowPanel /> : null}
      {activeTab === 'appendices' ? (
        <PramanaAppendicesAndCoverage
          onJumpTarget={handleJumpTarget}
          onDownloadCoverageCsv={onExportPramanaCoverageCsv}
          onDownloadPramanaJson={onExportPramanaJson}
        />
      ) : null}
    </section>
  );
}
