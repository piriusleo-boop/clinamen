/**
 * LVCRETIVS — Módulo de Exportação Integral (JSON / Markdown / CSV) e Sanitização Defensiva
 * Exporta capítulos completos (todos os 12 campos normativos, formalizações, tabelas, 5 setores, 20 etapas),
 * 6 Livros + 101 tópicos, Claim Ledger expandido (C01–C18), Auditoria A–L, Manifesto do Corpus,
 * Matriz de Cobertura e Limites Declarados — independentemente do estado de abas na UI.
 */

import { CHAPTERS_DATA } from '../data/chaptersData';
import { BOOKS_OVERVIEW, METAMATRIX_101 } from '../data/booksData';
import {
  ACCESS_RECORDS_SUMMARY,
  AUDITORIA_A_L,
  GLOSSARY_TERMS,
  ISSUE_CODES_CATALOG,
} from '../data/auditAndGlossaryData';
import {
  CORPUS_INGESTION_METADATA,
  GENERATED_CORPUS_FILES,
  GENERATED_EXTERNAL_HOSTS,
} from '../data/generatedCorpusManifest';
import { CORPUS_COVERAGE_MATRIX, EXTENDED_CLAIM_LEDGER } from '../data/coverageMatrixData';
import { buildSafeCsv } from '../math/lvcretivsMath';

/**
 * Sanitiza URLs para impedir esquemas perigosos (javascript:, data:, vbscript:).
 * Retorna '#' se a URL não for segura.
 */
export function sanitizeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '#';
  } catch {
    return '#';
  }
}

/**
 * Escapa caracteres HTML sensíveis em texto puro.
 */
export function escapeHtmlText(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface FullExportPayload {
  schemaVersion: string;
  application: string;
  governance: string;
  operationalStatusGlobal: 'PROCESSAMENTO_INCOMPLETO';
  releaseAllowedGlobal: false;
  humanReviewRequired: true;
  geminiApiInClient: 'DISABLED';
  generatedAtIso: string;
  readerTrailVisitedIds: string[];
  readerTrailNote: string;
  corpusIngestionMetadata: typeof CORPUS_INGESTION_METADATA;
  corpusFilesManifest: typeof GENERATED_CORPUS_FILES;
  externalHostsInventorySummary: {
    totalDistinctHosts: number;
    totalDistinctExternalUrls: number;
    verifiedExternalUrls: number;
    status: 'NÃO_ACESSADA';
    topHosts: typeof GENERATED_EXTERNAL_HOSTS;
  };
  coverageMatrix: typeof CORPUS_COVERAGE_MATRIX;
  chapters: typeof CHAPTERS_DATA;
  booksOverview: typeof BOOKS_OVERVIEW;
  metamatrix101: typeof METAMATRIX_101;
  claimLedger: typeof EXTENDED_CLAIM_LEDGER;
  auditAL: typeof AUDITORIA_A_L;
  accessRecords: typeof ACCESS_RECORDS_SUMMARY;
  issueCodes: typeof ISSUE_CODES_CATALOG;
  glossary: typeof GLOSSARY_TERMS;
  declaredLimitations: string[];
}

export function buildFullExportPayload(visitedIds: string[]): FullExportPayload {
  return {
    schemaVersion: 'lvcretivs-export-v3.0',
    application: 'LVCRETIVS — Terapêutica epistêmica do confundimento na avaliação de políticas públicas e sociais',
    governance: 'TRUTHMODE OCKHAM EPISTÊMICO v3.0',
    operationalStatusGlobal: 'PROCESSAMENTO_INCOMPLETO',
    releaseAllowedGlobal: false,
    humanReviewRequired: true,
    geminiApiInClient: 'DISABLED',
    generatedAtIso: new Date().toISOString(),
    readerTrailVisitedIds: [...visitedIds],
    readerTrailNote:
      'A trilha marcada pelo leitor reflete apenas marcações locais no navegador (localStorage) e NÃO equivale a cobertura documental verificada nem validação científica.',
    corpusIngestionMetadata: CORPUS_INGESTION_METADATA,
    corpusFilesManifest: GENERATED_CORPUS_FILES,
    externalHostsInventorySummary: {
      totalDistinctHosts: GENERATED_EXTERNAL_HOSTS.length,
      totalDistinctExternalUrls: CORPUS_INGESTION_METADATA.totalDistinctExternalUrls,
      verifiedExternalUrls: CORPUS_INGESTION_METADATA.externalUrlsVerifiedByScript,
      status: 'NÃO_ACESSADA',
      topHosts: GENERATED_EXTERNAL_HOSTS.slice(0, 50),
    },
    coverageMatrix: CORPUS_COVERAGE_MATRIX,
    chapters: CHAPTERS_DATA,
    booksOverview: BOOKS_OVERVIEW,
    metamatrix101: METAMATRIX_101,
    claimLedger: EXTENDED_CLAIM_LEDGER,
    auditAL: AUDITORIA_A_L,
    accessRecords: ACCESS_RECORDS_SUMMARY,
    issueCodes: ISSUE_CODES_CATALOG,
    glossary: GLOSSARY_TERMS,
    declaredLimitations: [
      'Estado operacional global: PROCESSAMENTO_INCOMPLETO (sem certificação global).',
      'Nenhuma política pública real foi auditada em microdados primários nesta compilação.',
      'As 14.861 URLs externas distintas inventariadas nos 7 arquivos não foram acessadas nem verificadas (status NÃO_ACESSADA).',
      'F06 (Lucrecio_De_Rerum_Natura.md) e F07 (RELATORIO_LUCRECIO_PRAMANA_5_1.md) compartilham linhagem comum e não contam como fontes independentes; a tradução bilíngue sob direitos autorais não é republicada.',
      'Arquivos brutos do corpus permanecem isolados em private_corpus/ fora de public/ e dist/.',
      'Aplicação estática determinística no navegador sem chave/chamada à API Gemini; não é declarada “Offline-First” (fontes usam rede com fallback local) nem “isenta de erro”.',
      'Qualquer decisão clínica, pública, financeira ou jurídica exige revisão humana independente.',
    ],
  };
}

export function serializeFullJsonExport(visitedIds: string[]): string {
  return JSON.stringify(buildFullExportPayload(visitedIds), null, 2);
}

export function serializeFullMarkdownExport(visitedIds: string[]): string {
  const payload = buildFullExportPayload(visitedIds);
  const lines: string[] = [];

  lines.push('# LVCRETIVS — Exportação Integral da Obra, Metamatriz, Manifesto e Auditoria');
  lines.push('');
  lines.push(`- **Governança:** ${payload.governance}`);
  lines.push(`- **Status Operacional Global:** ${payload.operationalStatusGlobal}`);
  lines.push(`- **Liberação Global Automática (release_allowed):** false`);
  lines.push(`- **Revisão Humana Obrigatória:** sim`);
  lines.push(`- **API Gemini no Cliente:** DESATIVADA`);
  lines.push(`- **Gerado em:** ${payload.generatedAtIso}`);
  lines.push(
    `- **Trilha marcada pelo leitor (localStorage):** ${payload.readerTrailVisitedIds.length} seções (${
      payload.readerTrailVisitedIds.join(', ') || 'nenhuma'
    }) — não equivale a cobertura verificada.`
  );
  lines.push('');

  lines.push('## 1. Limites Declarados');
  for (const lim of payload.declaredLimitations) {
    lines.push(`- ${lim}`);
  }
  lines.push('');

  lines.push('## 2. Manifesto Verificado dos 7 Arquivos Locais (private_corpus/)');
  lines.push('| ID | Arquivo | Bytes | Linhas Markdown | Cabeçalhos | URLs Distintas | Status | SHA-256 |');
  lines.push('|---|---|---:|---:|---:|---:|---|---|');
  for (const f of payload.corpusFilesManifest) {
    lines.push(
      `| ${f.id} | ${f.originalName} | ${f.bytes} | ${f.lines} | ${f.headingCount} | ${f.distinctExternalUrls} | ${f.status} | \`${f.sha256}\` |`
    );
  }
  lines.push('');
  lines.push(`> **Nota linhas vs. versos:** ${payload.corpusIngestionMetadata.linesVsVersesNote}`);
  lines.push(`> **Nota de linhagem:** ${payload.corpusIngestionMetadata.lineageNote}`);
  lines.push('');

  lines.push('## 3. Matriz de Cobertura Documental (Segmento → Capítulo → Claim → Fórmula/Lab → Teste)');
  for (const row of payload.coverageMatrix) {
    lines.push(`### ${row.segmentId} — ${row.sourceFile} (${row.lineRange})`);
    lines.push(`- **Status:** ${row.coverageStatus}`);
    lines.push(`- **Capítulos:** ${row.chapters.join(', ')}`);
    lines.push(`- **Claims:** ${row.claims.join(', ')}`);
    lines.push(`- **Fórmulas e Labs:** ${row.formulasAndLabs.join('; ')}`);
    lines.push(`- **Testes Unitários:** ${row.unitTests.join('; ')}`);
    lines.push(`- **Exclusões, Duplicatas e Lacunas:** ${row.exclusionsDuplicatesOrGaps}`);
    lines.push('');
  }

  lines.push('## 4. Capítulos Completos (0 e 2–7 com todos os 12 campos normativos)');
  for (const ch of payload.chapters) {
    lines.push(`### ${ch.numberLabel} — ${ch.title}`);
    lines.push(`*${ch.subtitle}*`);
    lines.push('');
    lines.push(`- **Estado Epistêmico:** ${ch.epistemicState} · **Genealogia:** ${ch.genealogyTag}`);
    lines.push(`- **1. Pergunta orientadora:** ${ch.pergunta}`);
    lines.push(`- **2. Fundamento textual [O]:** ${ch.fundamentoTextual}`);
    lines.push(`- **3. Contexto histórico [H]:** ${ch.contextoHistorico}`);
    lines.push(`- **4. Problema moderno [A]:** ${ch.problemaModerno}`);
    lines.push(`- **5. Nexo lógico explícito [A/T]:** ${ch.nexoLogico}`);
    lines.push(`- **6. Formalizações matemáticas:**`);
    for (const fm of ch.formalizacoes) {
      lines.push(`  - **${fm.title}:** \`${fm.latex}\` — ${fm.explanation}`);
    }
    lines.push(`- **7. Exemplo numérico / caso aplicado:** ${ch.exemplo}`);
    lines.push(`- **8. Contraexemplo / falha possível:** ${ch.contraexemplo}`);
    lines.push(`- **9. Condições de validade:** ${ch.condicoesValidade.join('; ')}`);
    lines.push(`- **10. Limitações declaradas:** ${ch.limitacoes.join('; ')}`);
    lines.push(`- **11. Referências documentais:** ${ch.referencias.join('; ')}`);
    lines.push(`- **12. Relação com capítulos anteriores:** ${ch.relacaoAnteriores}`);

    if (ch.tables && ch.tables.length > 0) {
      lines.push('');
      for (const tb of ch.tables) {
        lines.push(`#### ${tb.caption}`);
        lines.push(`| ${tb.headers.join(' | ')} |`);
        lines.push(`| ${tb.headers.map(() => '---').join(' | ')} |`);
        for (const r of tb.rows) {
          lines.push(`| ${r.join(' | ')} |`);
        }
        lines.push('');
      }
    }

    if (ch.policySectors && ch.policySectors.length > 0) {
      lines.push('#### Estudos Setoriais de Políticas Públicas (5 Setores)');
      lines.push('| Setor | Intervenção | População | Comparador | Desfecho | DAG | Hipótese Alternativa | Limite |');
      lines.push('|---|---|---|---|---|---|---|---|');
      for (const s of ch.policySectors) {
        lines.push(
          `| ${s.sector} | ${s.intervention} | ${s.population} | ${s.comparator} | ${s.outcome} | ${s.dagSummary} | ${s.alternativeHypothesis} | ${s.limit} |`
        );
      }
      lines.push('');
    }

    if (ch.operationalStages && ch.operationalStages.length > 0) {
      lines.push('#### Protocolo Operacional em 20 Etapas');
      lines.push('| Etapa | Nome | Entrada | Operação | Saída | Condição de Bloqueio | Condição de Retomada |');
      lines.push('|---:|---|---|---|---|---|---|');
      for (const st of ch.operationalStages) {
        lines.push(
          `| ${st.stage} | ${st.name} | ${st.input} | ${st.operation} | ${st.output} | ${st.blockCondition} | ${st.resumeCondition} |`
        );
      }
      lines.push('');
    }
    lines.push('');
  }

  lines.push('## 5. Os Seis Livros de De rerum natura e a Metamatriz Completa de 101 Tópicos');
  for (const b of payload.booksOverview) {
    lines.push(`### ${b.roman} — ${b.title} (${b.subsectionCount} tópicos · ${b.pdfRange})`);
    lines.push(`- **Estado:** ${b.epistemicState}`);
    lines.push(`- **Âncora Latina:** "${b.latinAnchor}" (${b.latinLocator})`);
    lines.push(`- **Texto Antigo [O]:** ${b.stratumAncient}`);
    lines.push(`- **Reconstrução Histórico-Semântica [H]:** ${b.stratumHistoricalSemantic}`);
    lines.push(`- **Comentário Acadêmico [C]:** ${b.stratumAcademicComment}`);
    lines.push(`- **Adaptação Contemporânea [A/T]:** ${b.stratumContemporaryAdaptation}`);
    lines.push(`- **Limite de Escopo:** ${b.scopeLimit}`);
    lines.push('');
  }

  lines.push('### Metamatriz Integral (101 Tópicos: I.01–VI.19)');
  lines.push('| ID | Livro | Título | Linha F06 | Rota | Síntese Textual [O] | Nexo e Limite [A/T] | Aplicação Contemporânea |');
  lines.push('|---|---|---|---:|---|---|---|---|');
  for (const m of payload.metamatrix101) {
    lines.push(
      `| ${m.id} | ${m.book} | ${m.title} | L${m.lineInCorpus} | ${m.route} | ${m.textSummary} | ${m.nexusAndLimit} | ${m.contemporaryApplication} |`
    );
  }
  lines.push('');

  lines.push('## 6. CLAIM_LEDGER Expandido (C01–C18)');
  lines.push('| ID | Categoria | Estado | Genealogia | Segmento | Enunciado | Suporte | Falseador / Situação |');
  lines.push('|---|---|---|---|---|---|---|---|');
  for (const c of payload.claimLedger) {
    lines.push(
      `| ${c.id} | ${c.category} | ${c.state} | ${c.genealogy} | ${c.segmentRef} | ${c.statement} | ${c.support} | ${c.falsifierOrStatus} |`
    );
  }
  lines.push('');

  lines.push('## 7. Auditoria A–L');
  lines.push('| Código | Dimensão | Ponteiro Verificado | Lacuna Material |');
  lines.push('|---|---|---|---|');
  for (const a of payload.auditAL) {
    lines.push(`| ${a.code} | ${a.dimension} | ${a.verifiedPointer} | ${a.materialGap} |`);
  }
  lines.push('');

  return lines.join('\n');
}

export function serializeClaimsCsvExport(): string {
  return buildSafeCsv(
    ['ID', 'Categoria', 'Estado', 'Genealogia', 'Segmento', 'Enunciado', 'Suporte', 'Falseador_ou_Situacao'],
    EXTENDED_CLAIM_LEDGER.map((c) => [
      c.id,
      c.category,
      c.state,
      c.genealogy,
      c.segmentRef,
      c.statement,
      c.support,
      c.falsifierOrStatus,
    ])
  );
}
