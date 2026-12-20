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
import {
  ClinamenEmblem,
  ObservatoryCorniceTransition,
} from './components/HellenicGeometry';
import { ObservatoryRotundaHero } from './components/ObservatoryRotundaHero';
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
    <div className="min-h-screen bg-[#F6F3EB] text-[#252A2D]">
      <TopBar
        activeSection={activeSection}
        onNavigateSection={handleSelectSection}
        onOpenSearch={() => setSearchOpen(true)}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
      />

      <ObservatoryRotundaHero
        visitedCount={visitedIds.length}
        progressPct={progressPct}
        onNavigateHash={navigateToHash}
      />

      {/* Corpo Principal: Galeria de Leitura + Bancadas de Investigação com pilastras laterais sutis em telas muito largas (§10) */}
      <div className="relative w-full">
        {/* Pilastras arquitetônicas externas apenas em monitores > 1536px — zero redução à largura de leitura/matrizes */}
        <div
          aria-hidden="true"
          className="observatory-pilaster-strip pointer-events-none absolute inset-y-0 left-0 hidden w-[26px] border-r border-[#D8D0C0]/80 2xl:block"
        />
        <div
          aria-hidden="true"
          className="observatory-pilaster-strip pointer-events-none absolute inset-y-0 right-0 hidden w-[26px] border-l border-[#D8D0C0]/80 2xl:block"
        />

        <div className="mx-auto flex max-w-[1440px] items-start gap-[34px] px-[16px] py-[34px] sm:px-[21px] lg:px-[34px] lg:py-[55px]">
        <SidebarIndex
          activeHash={activeHash}
          visitedIds={visitedIds}
          onNavigateHash={(hash) => navigateToHash(hash)}
        />

        <main className="min-w-0 flex-1 space-y-[55px]">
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
      </div>

      {/* Encerramento institucional em pedra com cornija e friso de meandro (§10, §18) */}
      <footer className="bg-[#E9E3D5] text-xs text-[#52616A]">
        <ObservatoryCorniceTransition />
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-[21px] px-[16px] py-[34px] sm:px-[21px] md:flex-row md:items-center lg:px-[34px]">
          <div className="flex items-start gap-[13px]">
            <ClinamenEmblem size={38} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-serif text-[19px] font-semibold tracking-[0.16em] text-[#192E40]">
                CLINAMEN
              </p>
              <p className="mt-[3px] text-[#252A2D]">
                Terapêutica epistemológica do confundimento — estudo metodológico e formal sobre
                inferência causal na avaliação de políticas públicas e sociais.
              </p>
            </div>
          </div>
          <div className="border border-[#D8D0C0] bg-[#FFFEFA] px-[14px] py-[10px] text-xs font-medium text-[#80521E]">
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
