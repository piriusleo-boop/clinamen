/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { TopBar, type PrimarySectionKey } from './components/TopBar';
import { SidebarIndex } from './components/SidebarIndex';
import { ChapterRenderer } from './components/ChapterRenderer';
import { BooksSection } from './components/BooksSection';
import { LabsWorkspace, type LabKey } from './components/LabsWorkspace';
import { AuditSection } from './components/AuditSection';
import { GlossaryAndSearchModal } from './components/GlossaryAndSearchModal';
import { EpistemicMeta } from './components/EpistemicMeta';
import { CHAPTERS_DATA } from './data/chaptersData';
import { BOOKS_OVERVIEW, METAMATRIX_101, type BookOverview } from './data/booksData';
import {
  AUDITORIA_A_L,
  CLAIM_LEDGER_ENTRIES,
  READING_TRAIL,
  WORKSPACE_FILES_INVENTORY,
} from './data/auditAndGlossaryData';
import { buildSafeCsv } from './math/lvcretivsMath';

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

function triggerLocalDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function App() {
  const [activeHash, setActiveHash] = useState<string>(() =>
    typeof window !== 'undefined' && window.location.hash ? window.location.hash : '#cap-0'
  );
  const [activeBook, setActiveBook] = useState<BookOverview['id']>('I');
  const [activeLab, setActiveLab] = useState<LabKey>('a');
  const [visitedIds, setVisitedIds] = useState<string[]>(() => loadVisitedTrail());
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
        // Ignora indisponibilidade de storage em modo privado
      }
      return next;
    });
  }, []);

  const navigateToHash = useCallback(
    (rawHash: string, updateUrl = true) => {
      const normalized = rawHash.startsWith('#') ? rawHash : `#${rawHash}`;
      setActiveHash(normalized);
      setMobileMenuOpen(false);

      const labMatch = /^#lab-([a-k])$/.exec(normalized);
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

      const cleanId = normalized.slice(1);
      if (VALID_TRAIL_IDS.has(cleanId)) {
        markVisited(cleanId);
      }

      if (updateUrl && typeof window !== 'undefined') {
        window.history.replaceState(null, '', normalized);
      }

      window.requestAnimationFrame(() => {
        const targetId = labMatch ? 'labs' : cleanId;
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

  const handleExportJson = useCallback(() => {
    const payload = {
      project: 'LVCRETIVS',
      governance: 'TRUTHMODE OCKHAM EPISTÊMICO v3.0',
      operationalStatus: 'PROCESSAMENTO_INCOMPLETO',
      releaseAllowedGlobal: false,
      offlineMode: true,
      geminiApiInClient: 'DISABLED',
      exportedAt: new Date().toISOString(),
      booksOverview: BOOKS_OVERVIEW,
      metamatrixCount: METAMATRIX_101.length,
      chapters: CHAPTERS_DATA.map((c) => ({
        id: c.id,
        title: c.title,
        epistemicState: c.epistemicState,
        pergunta: c.pergunta,
      })),
      claimLedger: CLAIM_LEDGER_ENTRIES,
      auditoriaAL: AUDITORIA_A_L,
      workspaceInventory: WORKSPACE_FILES_INVENTORY,
    };
    triggerLocalDownload(
      'lvcretivs-monografia-auditoria.json',
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
  }, []);

  const handleExportMarkdown = useCallback(() => {
    const lines: string[] = [
      '# LVCRETIVS — Terapêutica Epistêmica do Confundimento',
      '',
      '- **Governança:** TRUTHMODE OCKHAM EPISTÊMICO v3.0',
      '- **Estado Operacional:** PROCESSAMENTO_INCOMPLETO (`release_allowed_global = false`)',
      '- **Execução:** 100% local e determinística (Gemini API desativada no cliente)',
      '',
      '## Capítulos da Monografia',
      '',
      ...CHAPTERS_DATA.flatMap((c) => [
        `### ${c.numberLabel}: ${c.title} [${c.epistemicState}]`,
        `- **Pergunta:** ${c.pergunta}`,
        `- **Nexo Lógico [A/T]:** ${c.nexoLogico}`,
        '',
      ]),
      '## CLAIM_LEDGER (C01–C12)',
      '',
      '| Claim | Genealogia | Estado | Enunciado | Falseador / Situação |',
      '|---|---|---|---|---|',
      ...CLAIM_LEDGER_ENTRIES.map(
        (c) => `| ${c.id} | ${c.genealogy} | ${c.state} | ${c.statement} | ${c.falsifierOrStatus} |`
      ),
    ];
    triggerLocalDownload(
      'lvcretivs-resumo-epistemico.md',
      lines.join('\n'),
      'text/markdown;charset=utf-8'
    );
  }, []);

  const handleExportAuditCsv = useCallback(() => {
    const headers = ['Claim_ID', 'Genealogia', 'Estado', 'Enunciado', 'Suporte', 'Falseador_ou_Situacao'];
    const rows = CLAIM_LEDGER_ENTRIES.map((c) => [
      c.id,
      c.genealogy,
      c.state,
      c.statement,
      c.support,
      c.falsifierOrStatus,
    ]);
    const csv = buildSafeCsv(headers, rows);
    triggerLocalDownload('lvcretivs-claim-ledger.csv', csv, 'text/csv;charset=utf-8');
  }, []);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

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

      {/* Abertura Editorial da Monografia */}
      <section
        aria-label="Apresentação da monografia LVCRETIVS"
        className="border-b border-[#e2ddd3] bg-[#f6f2ea]"
      >
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <div className="max-w-4xl space-y-4">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#8c3b19]">
              Monografia Científica &amp; Laboratórios Interativos · TRUTHMODE OCKHAM EPISTÊMICO v3.0
            </p>
            <h1 className="font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-[#1c1917] sm:text-5xl">
              LVCRETIVS — Terapêutica epistêmica do confundimento na avaliação de políticas públicas e sociais
            </h1>
            <p className="prose-measure text-base leading-relaxed text-[#44403c] sm:text-lg">
              Sem identificação causal, associação observacional não autoriza decisão pública; e sem
              discriminação rigorosa entre confundimento, erro de instrumento e colisão, o juízo causal
              é prematuro. Reconstrução crítica dos seis livros de <em>De rerum natura</em> com
              formalização matemática, 11 simuladores determinísticos e auditoria de proveniência.
            </p>
            <EpistemicMeta
              state="OBSERVADO"
              genealogy="Corpus local verificado (7 arquivos · SHA-256)"
              extra="Estado global: PROCESSAMENTO_INCOMPLETO · Revisão humana obrigatória"
            />
          </div>

          {/* Sumário tabular compacto acima da dobra + navegação direta */}
          <div className="mt-8 grid gap-px border border-[#e2ddd3] bg-[#e2ddd3] sm:grid-cols-3">
            <div className="bg-[#fbf9f5] p-4">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#57534e]">
                Arquitetura Textual
              </div>
              <div className="mt-1 font-serif text-2xl font-semibold text-[#1c1917] tabular-nums">
                6 Livros · 101 Tópicos
              </div>
              <p className="mt-1 text-xs text-[#57534e]">
                Separação estrita entre texto antigo [O], reconstrução [H], comentário [C] e técnica [A/T].
              </p>
            </div>

            <div className="bg-[#fbf9f5] p-4">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#57534e]">
                Instrumentação Determinística
              </div>
              <div className="mt-1 font-serif text-2xl font-semibold text-[#1c1917] tabular-nums">
                11 Laboratórios (a–k)
              </div>
              <p className="mt-1 text-xs text-[#57534e]">
                DAGs, Simpson, contramodelos, C(τ), MAD, Shannon, ATT/E-value, ICER/NMB, PICS e OCKHAM Gate.
              </p>
            </div>

            <div className="bg-[#fbf9f5] p-4">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#57534e]">
                Regime Fail-Closed
              </div>
              <div className="mt-1 font-serif text-xl font-semibold text-[#8c3b19]">
                PROCESSAMENTO_INCOMPLETO
              </div>
              <p className="mt-1 text-xs text-[#57534e]">
                Zero certificação global automática; API Gemini desativada no cliente estático.
              </p>
            </div>
          </div>

          <div className="no-print mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigateToHash('#cap-0')}
              className="border border-[#8c3b19] bg-[#8c3b19] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#733014] whitespace-nowrap shrink-0"
            >
              Iniciar Leitura (Cap. 0)
            </button>
            <button
              type="button"
              onClick={() => navigateToHash('#labs')}
              className="border border-[#d6d0c4] bg-white px-4 py-2 text-sm font-medium text-[#1c1917] transition-colors hover:border-[#1e3a5f] hover:text-[#1e3a5f] whitespace-nowrap shrink-0"
            >
              Abrir Laboratórios (a–k)
            </button>
            <button
              type="button"
              onClick={() => navigateToHash('#auditoria')}
              className="border border-[#d6d0c4] bg-white px-4 py-2 text-sm font-medium text-[#1c1917] transition-colors hover:border-[#8c3b19] whitespace-nowrap shrink-0"
            >
              Auditoria &amp; SHA-256
            </button>
          </div>

          {/* Barra compacta móvel (< lg) para Trilha e Exportação */}
          <div className="no-print mt-6 border border-[#e2ddd3] bg-white p-3 lg:hidden">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs text-[#1c1917] tabular-nums">
                Trilha de Leitura: {visitedIds.length}/{READING_TRAIL.length} ({progressPct}%)
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1 border border-[#d6d0c4] bg-[#faf7f1] px-2.5 py-1 font-mono text-[11px] text-[#1c1917]"
                >
                  <Printer className="h-3 w-3" aria-hidden="true" />
                  <span>Imprimir</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1 border border-[#d6d0c4] bg-white px-2 py-1 font-mono text-[11px] text-[#1c1917]"
                >
                  <Download className="h-3 w-3" aria-hidden="true" />
                  <span>JSON</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportMarkdown}
                  className="inline-flex items-center gap-1 border border-[#d6d0c4] bg-white px-2 py-1 font-mono text-[11px] text-[#1c1917]"
                >
                  <Download className="h-3 w-3" aria-hidden="true" />
                  <span>MD</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportAuditCsv}
                  className="inline-flex items-center gap-1 border border-[#d6d0c4] bg-white px-2 py-1 font-mono text-[11px] text-[#1c1917]"
                >
                  <Download className="h-3 w-3" aria-hidden="true" />
                  <span>CSV</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Corpo Principal: Sumário Sticky + Monografia & Laboratórios */}
      <div className="mx-auto flex max-w-[1440px] items-start gap-10 px-4 py-10 sm:px-6 lg:px-8">
        <SidebarIndex
          activeHash={activeHash}
          visitedIds={visitedIds}
          onNavigateHash={(hash) => navigateToHash(hash)}
          onExportJson={handleExportJson}
          onExportMarkdown={handleExportMarkdown}
          onExportAuditCsv={handleExportAuditCsv}
          onPrint={handlePrint}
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

          <AuditSection
            isVisited={visitedSet.has('auditoria')}
            onMarkVisited={markVisited}
          />
        </main>
      </div>

      <footer className="border-t border-[#e2ddd3] bg-[#f3efe7] py-8 text-xs text-[#57534e]">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-4 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <p className="font-mono font-semibold text-[#1c1917]">
              LVCRETIVS · TRUTHMODE OCKHAM EPISTÊMICO v3.0
            </p>
            <p className="mt-1">
              Execução 100% local, estática e determinística. Chamadas à API Gemini desativadas no cliente.
            </p>
          </div>
          <div className="font-mono text-[11px] text-[#8c3b19]">
            STATUS GLOBAL: PROCESSAMENTO_INCOMPLETO · REVISÃO HUMANA OBRIGATÓRIA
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
