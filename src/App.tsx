/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { TopBar, type PrimarySectionKey } from './components/TopBar';
import { SidebarIndex } from './components/SidebarIndex';
import { ChapterRenderer } from './components/ChapterRenderer';
import { BooksSection } from './components/BooksSection';
import { LabsWorkspace, type LabKey } from './components/LabsWorkspace';
import { AuditSection } from './components/AuditSection';
import { PramanaSection, type PramanaTabKey } from './components/pramana/PramanaSection';
import { type PramanaModuleKey } from './components/pramana/PramanaModulesWorkbench';
import { ClinamenSection } from './components/clinamen/ClinamenSection';
import { type ClinamenTabKey } from './data/clinamenData';
import { PicsCaseStudySection, type PicsSubTabKey } from './components/pics/PicsCaseStudySection';
import { GlossaryAndSearchModal } from './components/GlossaryAndSearchModal';
import { EpistemicMeta } from './components/EpistemicMeta';
import { CHAPTERS_DATA } from './data/chaptersData';
import { type BookOverview } from './data/booksData';
import { READING_TRAIL } from './data/auditAndGlossaryData';

const TRAIL_STORAGE_KEY = 'lvcretivs_visited_trail_v1';

const VALID_TRAIL_IDS = new Set([
  'cap-0',
  'cap-1',
  'cap-2',
  'cap-3',
  'cap-4',
  'cap-5',
  'cap-6',
  'cap-7',
  'labs',
  'auditoria',
]);

function mapHashToPrimarySection(hash: string): PrimarySectionKey {
  if (hash.startsWith('#cap-0') || hash.startsWith('#cap-1') || hash.startsWith('#livro-')) {
    return 'fundamentos';
  }
  if (hash.startsWith('#cap-2') || hash.startsWith('#cap-3')) {
    return 'metodo';
  }
  if (
    hash.startsWith('#cap-4') ||
    hash.startsWith('#cap-5') ||
    hash.startsWith('#cap-6') ||
    hash.startsWith('#cap-7')
  ) {
    return 'inferencia';
  }
  if (hash.startsWith('#lab')) {
    return 'labs';
  }
  if (hash.startsWith('#clinamen')) {
    return 'clinamen';
  }
  if (hash.startsWith('#estudo-pics') || hash.startsWith('#pics-')) {
    return 'estudo-pics';
  }
  if (hash.startsWith('#pramana')) {
    return 'pramana';
  }
  if (hash.startsWith('#auditoria')) {
    return 'auditoria';
  }
  return 'fundamentos';
}

function loadVisitedTrail(): string[] {
  try {
    const raw = window.localStorage.getItem(TRAIL_STORAGE_KEY);
    if (!raw) return ['cap-0'];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return ['cap-0'];
    const valid = parsed.filter((id): id is string => typeof id === 'string' && VALID_TRAIL_IDS.has(id));
    return valid.length > 0 ? valid : ['cap-0'];
  } catch {
    return ['cap-0'];
  }
}

export default function App() {
  const [activeHash, setActiveHash] = useState<string>(() =>
    typeof window !== 'undefined' && window.location.hash ? window.location.hash : '#cap-0'
  );
  const [activeBook, setActiveBook] = useState<BookOverview['id']>('I');
  const [activeLab, setActiveLab] = useState<LabKey>('a');
  const [pramanaTab, setPramanaTab] = useState<PramanaTabKey>('report');
  const [pramanaModule, setPramanaModule] = useState<PramanaModuleKey>('R01');
  const [clinamenTab, setClinamenTab] = useState<ClinamenTabKey>('overview');
  const [clinamenVisited, setClinamenVisited] = useState<boolean>(false);
  const [picsTab, setPicsTab] = useState<PicsSubTabKey>('modulos');
  const [picsVisited, setPicsVisited] = useState<boolean>(false);
  const [visitedIds, setVisitedIds] = useState<string[]>(() => loadVisitedTrail());
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pramanaVisited, setPramanaVisited] = useState<boolean>(false);

  const chapterMap = useMemo(() => {
    const map = new Map(CHAPTERS_DATA.map((ch) => [ch.id, ch]));
    return map;
  }, []);

  const markVisited = useCallback((id: string) => {
    if (!VALID_TRAIL_IDS.has(id)) return;
    setVisitedIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        window.localStorage.setItem(TRAIL_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignora indisponibilidade em navegação privada
      }
      return next;
    });
  }, []);

  const navigateToHash = useCallback(
    (rawHash: string, updateUrl = true) => {
      const normalized = rawHash.startsWith('#') ? rawHash : `#${rawHash}`;
      setActiveHash(normalized);
      setMobileMenuOpen(false);

      const labMatch = /^#lab-([a-k])(?:-[a-z0-9-]+)?$/.exec(normalized);
      if (labMatch) {
        setActiveLab(labMatch[1] as LabKey);
        markVisited('labs');
      } else if (normalized === '#labs') {
        markVisited('labs');
      }

      const bookMatch = /^#livro-(I|II|III|IV|V|VI)$/.exec(normalized);
      if (bookMatch) {
        setActiveBook(bookMatch[1] as BookOverview['id']);
        markVisited('cap-1');
      }

      let scrollTargetId = labMatch
        ? normalized === `#lab-${labMatch[1]}`
          ? 'labs'
          : normalized.slice(1)
        : normalized.slice(1);
      if (normalized.startsWith('#pramana')) {
        if (normalized === '#pramana-metamatrix' || normalized === '#pramana-s12-table') {
          setPramanaTab('metamatrix');
          scrollTargetId = 'pramana';
        } else if (normalized === '#pramana-modules') {
          setPramanaTab('modules');
          scrollTargetId = 'pramana';
        } else if (normalized === '#pramana-workflow') {
          setPramanaTab('workflow');
          scrollTargetId = 'pramana';
        } else if (
          normalized === '#pramana-coverage' ||
          normalized === '#pramana-appendices' ||
          normalized === '#pramana-appendix-1' ||
          normalized === '#pramana-appendix-2' ||
          normalized === '#pramana-audit-14'
        ) {
          setPramanaTab('appendices');
          scrollTargetId = 'pramana';
        } else if (/^#pramana-s([1-9]|1[0-4])$/.test(normalized)) {
          setPramanaTab('report');
          scrollTargetId = normalized.slice(1);
        } else {
          scrollTargetId = 'pramana';
        }
      } else if (normalized.startsWith('#clinamen')) {
        if (normalized === '#clinamen-terapeutica' || normalized.startsWith('#clinamen-ter-')) {
          setClinamenTab('terapeutica');
          scrollTargetId = normalized.slice(1);
        } else if (normalized === '#clinamen-foundation') {
          setClinamenTab('foundation');
          scrollTargetId = 'clinamen';
        } else if (normalized === '#clinamen-workflow') {
          setClinamenTab('workflow');
          scrollTargetId = 'clinamen';
        } else if (normalized === '#clinamen-curve') {
          setClinamenTab('curve');
          scrollTargetId = 'clinamen';
        } else if (normalized === '#clinamen-anomalies') {
          setClinamenTab('anomalies');
          scrollTargetId = 'clinamen';
        } else if (normalized === '#clinamen-pics') {
          setClinamenTab('pics');
          scrollTargetId = 'clinamen';
        } else if (normalized === '#clinamen-ablation') {
          setClinamenTab('ablation');
          scrollTargetId = 'clinamen';
        } else if (
          normalized === '#clinamen-coverage' ||
          normalized === '#clinamen-f01-f12' ||
          normalized === '#clinamen-part2-matrix' ||
          /^#clinamen-p2-/.test(normalized) ||
          /^#clinamen-ap-([1-9]|10)$/.test(normalized) ||
          /^#clinamen-form-([1-9]|1[0-2])$/.test(normalized)
        ) {
          setClinamenTab('overview');
          scrollTargetId = normalized.slice(1);
        } else {
          scrollTargetId = 'clinamen';
        }
      } else if (normalized.startsWith('#estudo-pics') || normalized.startsWith('#pics-')) {
        if (normalized === '#pics-numericos') {
          setPicsTab('numericos');
        } else if (normalized === '#pics-cadeias') {
          setPicsTab('cadeias');
        } else if (normalized === '#pics-identificabilidade') {
          setPicsTab('identificabilidade');
        } else if (normalized === '#pics-causal') {
          setPicsTab('causal-metamatriz');
        } else if (normalized === '#pics-proveniencia') {
          setPicsTab('proveniencia');
        } else {
          setPicsTab('modulos');
        }
        scrollTargetId = 'estudo-pics';
      }

      const cleanId = normalized.slice(1);
      if (VALID_TRAIL_IDS.has(cleanId)) {
        markVisited(cleanId);
      }

      if (updateUrl && typeof window !== 'undefined') {
        window.history.replaceState(null, '', normalized);
      }

      window.requestAnimationFrame(() => {
        const el = document.getElementById(scrollTargetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (
          normalized.startsWith('#pramana') ||
          normalized.startsWith('#clinamen') ||
          normalized.startsWith('#estudo-pics') ||
          normalized.startsWith('#pics-') ||
          normalized.startsWith('#lab-')
        ) {
          window.setTimeout(() => {
            const fallbackId = normalized.startsWith('#clinamen')
              ? 'clinamen'
              : normalized.startsWith('#estudo-pics') || normalized.startsWith('#pics-')
                ? 'estudo-pics'
                : normalized.startsWith('#pramana')
                  ? 'pramana'
                  : 'labs';
            const deferredEl = document.getElementById(scrollTargetId) ?? document.getElementById(fallbackId);
            if (deferredEl) {
              deferredEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 60);
        }
      });
    },
    [markVisited]
  );

  useEffect(() => {
    const syncFromLocation = () => {
      const current = window.location.hash;
      if (!current) return;
      navigateToHash(current, false);
    };
    syncFromLocation();
    window.addEventListener('hashchange', syncFromLocation);
    return () => window.removeEventListener('hashchange', syncFromLocation);
  }, [navigateToHash]);

  const handleSelectSection = useCallback(
    (_section: PrimarySectionKey, hash: string) => {
      navigateToHash(hash);
    },
    [navigateToHash]
  );

  const handleSelectLab = useCallback(
    (lab: LabKey) => {
      setActiveLab(lab);
      const nextHash = `#lab-${lab}`;
      setActiveHash(nextHash);
      markVisited('labs');
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', nextHash);
      }
    },
    [markVisited]
  );

  const activeSection = mapHashToPrimarySection(activeHash);
  const visitedSet = new Set(visitedIds);
  const progressPct = Math.round((visitedIds.length / READING_TRAIL.length) * 100);

  const cap0 = chapterMap.get('cap-0');
  const cap2 = chapterMap.get('cap-2');
  const cap3 = chapterMap.get('cap-3');
  const cap4 = chapterMap.get('cap-4');
  const cap5 = chapterMap.get('cap-5');
  const cap6 = chapterMap.get('cap-6');
  const cap7 = chapterMap.get('cap-7');

  return (
    <div className="min-h-screen bg-[#fbf9f5] text-[#1c1917]">
      <TopBar
        activeSection={activeSection}
        onNavigateSection={handleSelectSection}
        onOpenSearch={() => setSearchOpen(true)}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
      />

      {/* Abertura Editorial */}
      <section
        aria-label="Apresentação científica"
        className="border-b border-[#e2ddd3] bg-[#f6f2ea]"
      >
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <div className="max-w-4xl space-y-4">
            <p className="text-xs font-semibold tracking-[0.08em] text-[#8c3b19] uppercase">
              Estudo científico, formalização matemática e laboratórios analíticos
            </p>
            <h1 className="font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-[#1c1917] sm:text-5xl">
              CLINAMEN — Terapêutica epistemológica do confundimento na avaliação de políticas públicas e sociais
            </h1>
            <p className="prose-measure text-base leading-relaxed text-[#44403c] sm:text-lg">
              Sem identificação causal, associação observacional não autoriza decisão pública; e sem
              distinção rigorosa entre confundimento, erro de instrumento e colisão, o juízo causal
              permanece prematuro. Reconstrução crítica dos seis livros de <em>De rerum natura</em>, de
              Lucrécio, articulada à formalização matemática e estatística, a laboratórios analíticos
              e ao estudo de caso das Práticas Integrativas e Complementares em Saúde (PICS).
            </p>
            <EpistemicMeta
              state="OBSERVADO"
              genealogy="Base documental reunida para estudo (sete fontes principais)"
              extra="Situação da análise: Análise incompleta · Revisão humana indispensável"
            />
          </div>

          {/* Quadro sintético do escopo científico */}
          <div className="mt-8 grid gap-px border border-[#e2ddd3] bg-[#e2ddd3] sm:grid-cols-3">
            <div className="bg-[#fbf9f5] p-4">
              <div className="text-xs font-semibold text-[#57534e]">
                Base filosófica e documental
              </div>
              <div className="mt-1 font-serif text-2xl font-semibold text-[#1c1917] tabular-nums">
                6 livros · 101 tópicos
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#57534e]">
                Separação rigorosa entre texto original de Lucrécio, contexto histórico, interpretação epistemológica, aplicação metodológica e formalização matemática.
              </p>
            </div>

            <div className="bg-[#fbf9f5] p-4">
              <div className="text-xs font-semibold text-[#57534e]">
                Instrumentos de cálculo e verificação
              </div>
              <div className="mt-1 font-serif text-2xl font-semibold text-[#1c1917] tabular-nums">
                11 laboratórios analíticos
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#57534e]">
                Diagramas causais, paradoxo de Simpson, modelos alternativos, curva de confusão, detecção de observações atípicas, entropia, efeito causal, avaliação econômica e PICS.
              </p>
            </div>

            <div className="bg-[#fbf9f5] p-4">
              <div className="text-xs font-semibold text-[#57534e]">
                Critério de prudência científica
              </div>
              <div className="mt-1 font-serif text-xl font-semibold text-[#8c3b19]">
                Análise incompleta
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#57534e]">
                Não concluir sem evidências suficientes: hipóteses ainda não testadas e fontes pendentes permanecem explicitamente declaradas para revisão humana.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigateToHash('#cap-0')}
              className="border border-[#8c3b19] bg-[#8c3b19] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#733014] whitespace-nowrap shrink-0"
            >
              Iniciar leitura em Fundamentos
            </button>
            <button
              type="button"
              onClick={() => navigateToHash('#labs')}
              className="border border-[#d6d0c4] bg-white px-3.5 py-2 text-xs font-medium text-[#1c1917] transition-colors hover:border-[#1e3a5f] hover:text-[#1e3a5f] whitespace-nowrap shrink-0"
            >
              Abrir laboratórios
            </button>
            <button
              type="button"
              onClick={() => navigateToHash('#clinamen')}
              className="border border-[#8c3b19] bg-white px-3.5 py-2 text-xs font-medium text-[#8c3b19] transition-colors hover:bg-[#8c3b19] hover:text-white whitespace-nowrap shrink-0"
            >
              Terapêutica do confundimento
            </button>
            <button
              type="button"
              onClick={() => navigateToHash('#estudo-pics')}
              className="border border-[#8c3b19] bg-[#faf4ec] px-3.5 py-2 text-xs font-medium text-[#8c3b19] transition-colors hover:bg-[#8c3b19] hover:text-white whitespace-nowrap shrink-0"
            >
              Estudo de caso das PICS
            </button>
            <button
              type="button"
              onClick={() => navigateToHash('#pramana')}
              className="border border-[#1e3a5f] bg-[#1e3a5f] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#162d4b] whitespace-nowrap shrink-0"
            >
              Formalização matemática e estatística
            </button>
            <button
              type="button"
              onClick={() => navigateToHash('#auditoria')}
              className="border border-[#d6d0c4] bg-white px-3.5 py-2 text-xs font-medium text-[#1c1917] transition-colors hover:border-[#8c3b19] whitespace-nowrap shrink-0"
            >
              Evidências e validação científica
            </button>
          </div>

          {/* Barra compacta móvel (< lg) apenas para acompanhamento do percurso de leitura */}
          <div className="mt-6 border border-[#e2ddd3] bg-white p-3 lg:hidden">
            <div className="flex items-center justify-between gap-2 text-xs text-[#1c1917]">
              <span className="font-medium">Percurso de leitura</span>
              <span className="text-[#57534e] tabular-nums">
                {visitedIds.length} de {READING_TRAIL.length} seções consultadas ({progressPct}%)
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full bg-[#e2ddd3]" aria-hidden="true">
              <div
                className="h-full bg-[#8c3b19] transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Corpo Principal: Sumário Lateral + Conteúdo Científico */}
      <div className="mx-auto flex max-w-[1440px] items-start gap-10 px-4 py-10 sm:px-6 lg:px-8">
        <SidebarIndex
          activeHash={activeHash}
          visitedIds={visitedIds}
          onNavigateHash={(hash) => navigateToHash(hash)}
        />

        <main className="min-w-0 flex-1 space-y-14">
          {cap0 ? (
            <ChapterRenderer
              chapter={cap0}
              isVisited={visitedSet.has('cap-0')}
              onMarkVisited={markVisited}
              onJumpToHash={(hash) => navigateToHash(hash)}
            />
          ) : null}

          <BooksSection
            activeBook={activeBook}
            onSelectBook={setActiveBook}
            isVisited={visitedSet.has('cap-1')}
            onMarkVisited={markVisited}
          />

          {cap2 ? (
            <ChapterRenderer
              chapter={cap2}
              isVisited={visitedSet.has('cap-2')}
              onMarkVisited={markVisited}
              onJumpToHash={(hash) => navigateToHash(hash)}
            />
          ) : null}

          {cap3 ? (
            <ChapterRenderer
              chapter={cap3}
              isVisited={visitedSet.has('cap-3')}
              onMarkVisited={markVisited}
              onJumpToHash={(hash) => navigateToHash(hash)}
            />
          ) : null}

          {cap4 ? (
            <ChapterRenderer
              chapter={cap4}
              isVisited={visitedSet.has('cap-4')}
              onMarkVisited={markVisited}
              onJumpToHash={(hash) => navigateToHash(hash)}
            />
          ) : null}

          {cap5 ? (
            <ChapterRenderer
              chapter={cap5}
              isVisited={visitedSet.has('cap-5')}
              onMarkVisited={markVisited}
              onJumpToHash={(hash) => navigateToHash(hash)}
            />
          ) : null}

          {cap6 ? (
            <ChapterRenderer
              chapter={cap6}
              isVisited={visitedSet.has('cap-6')}
              onMarkVisited={markVisited}
              onJumpToHash={(hash) => navigateToHash(hash)}
            />
          ) : null}

          {cap7 ? (
            <ChapterRenderer
              chapter={cap7}
              isVisited={visitedSet.has('cap-7')}
              onMarkVisited={markVisited}
              onJumpToHash={(hash) => navigateToHash(hash)}
            />
          ) : null}

          <LabsWorkspace
            activeLab={activeLab}
            onSelectLab={handleSelectLab}
            isVisited={visitedSet.has('labs')}
            onMarkVisited={markVisited}
          />

          <ClinamenSection
            activeTab={clinamenTab}
            activeHash={activeHash}
            onSelectTab={setClinamenTab}
            onNavigateHash={(hash) => navigateToHash(hash)}
            isVisited={clinamenVisited}
            onMarkVisited={() => setClinamenVisited(true)}
          />

          <PicsCaseStudySection
            activeTab={picsTab}
            onSelectTab={setPicsTab}
            onNavigateHash={(hash) => navigateToHash(hash)}
            isVisited={picsVisited}
            onMarkVisited={() => setPicsVisited(true)}
          />

          <PramanaSection
            activeTab={pramanaTab}
            onSelectTab={setPramanaTab}
            activeModule={pramanaModule}
            onSelectModule={setPramanaModule}
            onNavigateHash={(hash) => navigateToHash(hash)}
            isVisited={pramanaVisited}
            onMarkVisited={() => setPramanaVisited(true)}
          />

          <AuditSection
            isVisited={visitedSet.has('auditoria')}
            onMarkVisited={markVisited}
          />
        </main>
      </div>

      <footer className="border-t border-[#e2ddd3] bg-[#f3efe7] py-8 text-xs text-[#57534e]">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-4 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <p className="font-serif text-sm font-semibold text-[#1c1917]">
              CLINAMEN — Terapêutica epistemológica do confundimento
            </p>
            <p className="mt-1">
              Estudo metodológico e formal sobre inferência causal na avaliação de políticas públicas e sociais.
            </p>
          </div>
          <div className="text-xs font-medium text-[#8c3b19]">
            Situação atual: Análise incompleta · Revisão humana indispensável
          </div>
        </div>
      </footer>

      <GlossaryAndSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigateHash={(hash) => navigateToHash(hash)}
      />
    </div>
  );
}
