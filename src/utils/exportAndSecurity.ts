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
import {
  PRAMANA_ACCESS_RECORDS_219,
  PRAMANA_APPENDIX_I_ORACLE,
  PRAMANA_AUDIT_A_L,
  PRAMANA_CLAIMS_C01_C12,
  PRAMANA_HYPERLINK_GRAPH_STATS,
  PRAMANA_LIMITATIONS_6,
  PRAMANA_SOURCE_MANIFEST,
} from '../data/generatedPramanaData';
import { PRAMANA_COVERAGE_MATRIX } from '../data/pramanaCoverageMatrix';
import { PRAMANA_SECTIONS_DATA } from '../data/pramanaSectionsData';
import {
  APPENDIX_A_HEADER,
  APPENDIX_A_SECTIONS,
  BIBLIOGRAPHY_P1_P6,
  CLINAMEN_COVERAGE_MATRIX,
  CLINAMEN_ISSUE_CODES,
} from '../data/clinamenData';
import {
  F01_F12_COVERAGE_MATRIX,
  FORMALIZATION_6_FILES_SHA256,
  FORMALIZATION_HEADER,
  FORMALIZATION_PARTIAL_REPOS_4,
  FORMALIZATION_SECTIONS_1_12,
} from '../data/clinamenFormalizationData';
import { FORMALIZATION_412_URLS } from '../data/clinamenFormalizationUrls';
import {
  APENDICE_A_CURVA_SECTIONS_1_10,
  APENDICE_INTEGRAL_SECTIONS_1_14,
  CONSOLIDATION_CORPUS_HASHES,
  CONSOLIDATION_EXTERNAL_REFS_8,
  CONSOLIDATION_PART2_HEADER,
  CONSOLIDATION_PART2_SECTIONS_1_12,
  FIVE_GOVERNANCE_LAYERS,
  PART2_COVERAGE_MATRIX,
  PDF_EXTRACTION_AUDIT_526,
  VALIDATION_M0_M6_CONFIGS,
} from '../data/clinamenConsolidationData';
import { buildSafeCsv } from '../math/lvcretivsMath';
import { THERAPEUTIC_CORPUS_META } from '../data/generatedTherapeuticManifest';
import { LATIN_EDITION_METADATA } from '../data/generatedLatinCorpus';
import {
  THERAPEUTIC_CORRESPONDENCE_MATRIX,
  THERAPEUTIC_FORMULA_CARDS,
} from '../data/therapeuticReportData';
import {
  COMPETING_HYPOTHESES_H01_H13,
  PICS_19_CONCEPTS_REGISTRY,
  PICS_EMPIRICAL_INDICATORS_5,
  PICS_MANDATORY_CONCLUSION_5,
  PICS_METAMATRIX_MM01_MM24,
} from '../data/picsCaseStudyData';
import {
  PICS_MODULES_25,
  PICS_ORCHESTRATION_MANIFEST_25,
  PICS_ORCHESTRATION_OPERATIONAL_NOTE,
} from '../data/picsModulesAndManifestData';
import { formatBigIntPtBr } from '../math/picsCaseStudyMath';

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
  pramanaManifest: typeof PRAMANA_SOURCE_MANIFEST;
  pramanaCoverageMatrix: typeof PRAMANA_COVERAGE_MATRIX;
  pramanaSectionsSummary: {
    id: string;
    number: string;
    title: string;
    lineRange: string;
    epistemicState: string;
  }[];
  pramanaAppendixIOracle: typeof PRAMANA_APPENDIX_I_ORACLE;
  pramanaClaimsC01C12: typeof PRAMANA_CLAIMS_C01_C12;
  pramanaLimitations: typeof PRAMANA_LIMITATIONS_6;
  pramanaAuditAL: typeof PRAMANA_AUDIT_A_L;
  pramanaAccessSummary: {
    totalRecords: number;
    rootsCount: number;
    additionalCount: number;
    distinctUrlsAllRounds: number;
    matchedDirectAttempts: number;
    unvisitedCandidates: number;
  };
  clinamenSummary: {
    header: typeof APPENDIX_A_HEADER;
    appendixSectionsCount: number;
    coverageMatrix: typeof CLINAMEN_COVERAGE_MATRIX;
    issueCodes: typeof CLINAMEN_ISSUE_CODES;
    formalizationHeader: typeof FORMALIZATION_HEADER;
    formalizationSectionsCount: number;
    f01F12Matrix: typeof F01_F12_COVERAGE_MATRIX;
    formalizationExtractedUrlsCount: number;
    consolidationPart2: {
      header: typeof CONSOLIDATION_PART2_HEADER;
      part2SectionsCount: number;
      apendiceIntegralSectionsCount: number;
      apendiceACurvaSectionsCount: number;
      corpusHashes: typeof CONSOLIDATION_CORPUS_HASHES;
      pdfAudit526: typeof PDF_EXTRACTION_AUDIT_526;
      externalRefsCount: number;
      part2CoverageMatrix: typeof PART2_COVERAGE_MATRIX;
      validationTiersM0M6: typeof VALIDATION_M0_M6_CONFIGS;
    };
  };
  therapeuticReportSummary: {
    corpusMeta: typeof THERAPEUTIC_CORPUS_META;
    latinEditionMetadata: typeof LATIN_EDITION_METADATA;
    formulaCards: typeof THERAPEUTIC_FORMULA_CARDS;
    correspondenceMatrix: typeof THERAPEUTIC_CORRESPONDENCE_MATRIX;
  };
  picsCaseStudySummary: {
    title: string;
    modulesCount: number;
    conceptsCount: number;
    hypothesesCount: number;
    metamatrixCount: number;
    documentaryGapModules: string[];
    operationalNote: string;
    manifest: typeof PICS_ORCHESTRATION_MANIFEST_25;
    mandatoryConclusion5: typeof PICS_MANDATORY_CONCLUSION_5;
  };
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
    pramanaManifest: PRAMANA_SOURCE_MANIFEST,
    pramanaCoverageMatrix: PRAMANA_COVERAGE_MATRIX,
    pramanaSectionsSummary: PRAMANA_SECTIONS_DATA.map((s) => ({
      id: s.id,
      number: s.number,
      title: s.title,
      lineRange: s.lineRange,
      epistemicState: s.epistemicState,
    })),
    pramanaAppendixIOracle: PRAMANA_APPENDIX_I_ORACLE,
    pramanaClaimsC01C12: PRAMANA_CLAIMS_C01_C12,
    pramanaLimitations: PRAMANA_LIMITATIONS_6,
    pramanaAuditAL: PRAMANA_AUDIT_A_L,
    pramanaAccessSummary: {
      totalRecords: PRAMANA_ACCESS_RECORDS_219.length,
      rootsCount: PRAMANA_ACCESS_RECORDS_219.filter((r) => r.group === 'roots').length,
      additionalCount: PRAMANA_ACCESS_RECORDS_219.filter((r) => r.group === 'additional').length,
      distinctUrlsAllRounds: PRAMANA_HYPERLINK_GRAPH_STATS.distinctUrlsAllRounds,
      matchedDirectAttempts: PRAMANA_HYPERLINK_GRAPH_STATS.matchedDirectAttempts,
      unvisitedCandidates: PRAMANA_HYPERLINK_GRAPH_STATS.unvisitedCandidates,
    },
    clinamenSummary: {
      header: APPENDIX_A_HEADER,
      appendixSectionsCount: APPENDIX_A_SECTIONS.length,
      coverageMatrix: CLINAMEN_COVERAGE_MATRIX,
      issueCodes: CLINAMEN_ISSUE_CODES,
      formalizationHeader: FORMALIZATION_HEADER,
      formalizationSectionsCount: FORMALIZATION_SECTIONS_1_12.length,
      f01F12Matrix: F01_F12_COVERAGE_MATRIX,
      formalizationExtractedUrlsCount: FORMALIZATION_412_URLS.length,
      consolidationPart2: {
        header: CONSOLIDATION_PART2_HEADER,
        part2SectionsCount: CONSOLIDATION_PART2_SECTIONS_1_12.length,
        apendiceIntegralSectionsCount: APENDICE_INTEGRAL_SECTIONS_1_14.length,
        apendiceACurvaSectionsCount: APENDICE_A_CURVA_SECTIONS_1_10.length,
        corpusHashes: CONSOLIDATION_CORPUS_HASHES,
        pdfAudit526: PDF_EXTRACTION_AUDIT_526,
        externalRefsCount: CONSOLIDATION_EXTERNAL_REFS_8.length,
        part2CoverageMatrix: PART2_COVERAGE_MATRIX,
        validationTiersM0M6: VALIDATION_M0_M6_CONFIGS,
      },
    },
    therapeuticReportSummary: {
      corpusMeta: THERAPEUTIC_CORPUS_META,
      latinEditionMetadata: LATIN_EDITION_METADATA,
      formulaCards: THERAPEUTIC_FORMULA_CARDS,
      correspondenceMatrix: THERAPEUTIC_CORRESPONDENCE_MATRIX,
    },
    picsCaseStudySummary: {
      title:
        'ESTUDO DE CASO — PICS: A TERAPÊUTICA DO CONFUNDIMENTO APLICADA À ANÁLISE DE POLÍTICAS PÚBLICAS',
      modulesCount: PICS_MODULES_25.length,
      conceptsCount: PICS_19_CONCEPTS_REGISTRY.length,
      hypothesesCount: COMPETING_HYPOTHESES_H01_H13.length,
      metamatrixCount: PICS_METAMATRIX_MM01_MM24.length,
      documentaryGapModules: PICS_MODULES_25.filter((m) => m.hasDocumentaryGap).map((m) => m.id),
      operationalNote: PICS_ORCHESTRATION_OPERATIONAL_NOTE,
      manifest: PICS_ORCHESTRATION_MANIFEST_25,
      mandatoryConclusion5: PICS_MANDATORY_CONCLUSION_5,
    },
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

  lines.push('## 8. Módulo CLINAMEN — Apêndice A (§§1–10), Formalização (§§1–12) & Matrizes F01–F12');
  lines.push(`- **Estado:** ${payload.clinamenSummary.header.operationalState} · ${payload.clinamenSummary.header.coverageState}`);
  lines.push(`- **Seções Apêndice A:** ${payload.clinamenSummary.appendixSectionsCount} · **Seções Formalização:** ${payload.clinamenSummary.formalizationSectionsCount}`);
  lines.push(`- **URLs Históricas Inventariadas (Formalização §11):** ${payload.clinamenSummary.formalizationExtractedUrlsCount} (4 ABERTA_PARCIAL, 408 NÃO_ACESSADA)`);
  for (const c of payload.clinamenSummary.coverageMatrix) {
    lines.push(`- **${c.id} (${c.status})** [${c.sectionRef}]: ${c.requirement} — ${c.limitationNote}`);
  }
  lines.push('');
  lines.push('### Matriz F01–F12 (Documental vs Funcional vs Empírica)');
  lines.push('| ID | Seção | Documental | Funcional | Empírica | Componente | Teste | Lacuna |');
  lines.push('|---|---|---|---|---|---|---|---|');
  for (const f of payload.clinamenSummary.f01F12Matrix) {
    lines.push(
      `| ${f.reqId} | ${f.secaoFonte} | ${f.coberturaDocumental} | ${f.coberturaFuncional} | ${f.validacaoEmpirica} | ${f.componente} | ${f.teste} | ${f.lacuna} |`
    );
  }
  lines.push('### Matriz Parte II Consolidada (P2-01..P2-12)');
  lines.push('| ID | Referência | Tópico | Rota/Aba | Status | Teste | Lacuna |');
  lines.push('|---|---|---|---|---|---|---|');
  for (const p2 of payload.clinamenSummary.consolidationPart2.part2CoverageMatrix) {
    lines.push(
      `| ${p2.id} | ${p2.part2Ref} | ${p2.topic} | ${p2.routeOrTab} | ${p2.statusExecucao} | ${p2.testRef} | ${p2.gapNote} |`
    );
  }
  lines.push('');

  lines.push('## 9. Relatório Consolidado da Terapêutica Epistemológica (20.035 linhas · 515 Unidades)');
  lines.push(
    `- **Corpus Privado:** \`private_corpus/${payload.therapeuticReportSummary.corpusMeta.privateFilename}\` (${payload.therapeuticReportSummary.corpusMeta.exactBytes} bytes · ${payload.therapeuticReportSummary.corpusMeta.exactLines} linhas · SHA-256 \`${payload.therapeuticReportSummary.corpusMeta.sha256}\`)`
  );
  lines.push(
    `- **Consulta Latina (Apêndice 6):** ${payload.therapeuticReportSummary.latinEditionMetadata.totalSpreads} blocos latinos (${payload.therapeuticReportSummary.latinEditionMetadata.editionIdentified}; tradução espanhola moderna excluída por direitos autorais).`
  );
  lines.push('');
  lines.push('### Matriz Granular de Correspondência §2 (COR-01..COR-19)');
  lines.push('| ID | Unidades | Linhas | Título | Estado | Componente | Teste | Lacuna/Conflito |');
  lines.push('|---|---|---|---|---|---|---|---|');
  for (const cor of payload.therapeuticReportSummary.correspondenceMatrix) {
    lines.push(
      `| ${cor.id} | ${cor.unitRange} | ${cor.lineRange} | ${cor.documentTitle} | ${cor.status} | ${cor.renderedComponent} | ${cor.testEvidence} | ${cor.gapOrConflictNote} |`
    );
  }
  lines.push('');

  lines.push('## 10. Estudo de Caso — PICS (24 Módulos + ETAPA25 · Conclusão §25)');
  lines.push(`- **Título:** ${payload.picsCaseStudySummary.title}`);
  lines.push(`- **Módulos:** ${payload.picsCaseStudySummary.modulesCount} (MOD01–MOD24 + ETAPA25) · **Conceitos:** ${payload.picsCaseStudySummary.conceptsCount} · **Hipóteses:** ${payload.picsCaseStudySummary.hypothesesCount}`);
  lines.push(`- **Módulos com lacuna documental verificada (NÃO_VERIFICADO):** ${payload.picsCaseStudySummary.documentaryGapModules.join(', ')}`);
  lines.push(`- **Nota operacional §23:** ${payload.picsCaseStudySummary.operationalNote}`);
  lines.push('');
  for (const pt of payload.picsCaseStudySummary.mandatoryConclusion5) {
    lines.push(`${pt.number}. **${pt.title}** [${pt.epistemicStatus}]: ${pt.statement}`);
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

export function serializePramanaCoverageCsvExport(): string {
  return buildSafeCsv(
    ['Fonte', 'Secao', 'Linhas', 'Requisito', 'Natureza', 'Componente', 'Funcao', 'Teste', 'Resultado', 'Pendencia', 'Status'],
    PRAMANA_COVERAGE_MATRIX.map((row) => [
      row.source_id,
      row.secao,
      row.linhas,
      row.requisito,
      row.natureza,
      row.componente,
      row.funcao,
      row.teste,
      row.resultado,
      row.pendencia,
      row.status,
    ])
  );
}

export function serializePramanaJsonExport(): string {
  return JSON.stringify(
    {
      manifest: PRAMANA_SOURCE_MANIFEST,
      coverageMatrix: PRAMANA_COVERAGE_MATRIX,
      sections: PRAMANA_SECTIONS_DATA,
      claimsC01C12: PRAMANA_CLAIMS_C01_C12,
      limitations: PRAMANA_LIMITATIONS_6,
      auditAL: PRAMANA_AUDIT_A_L,
      appendixIOracle: PRAMANA_APPENDIX_I_ORACLE,
      accessRecordsCount: PRAMANA_ACCESS_RECORDS_219.length,
      hyperlinkGraphStats: {
        rawOccurrencesAllRounds: PRAMANA_HYPERLINK_GRAPH_STATS.rawOccurrencesAllRounds,
        distinctUrlsAllRounds: PRAMANA_HYPERLINK_GRAPH_STATS.distinctUrlsAllRounds,
        matchedDirectAttempts: PRAMANA_HYPERLINK_GRAPH_STATS.matchedDirectAttempts,
        unvisitedCandidates: PRAMANA_HYPERLINK_GRAPH_STATS.unvisitedCandidates,
      },
    },
    null,
    2
  );
}

export function serializeClinamenF01F12CsvExport(): string {
  return buildSafeCsv(
    [
      'ID',
      'Secao_Fonte',
      'Titulo',
      'Cobertura_Documental',
      'Cobertura_Funcional',
      'Validacao_Empirica',
      'Componente',
      'Funcao',
      'Teste',
      'Resultado_Observado',
      'Lacuna',
    ],
    F01_F12_COVERAGE_MATRIX.map((r) => [
      r.reqId,
      r.secaoFonte,
      r.titulo,
      r.coberturaDocumental,
      r.coberturaFuncional,
      r.validacaoEmpirica,
      r.componente,
      r.funcao,
      r.teste,
      r.resultadoObservado,
      r.lacuna,
    ])
  );
}

export function serializeClinamenPart2CoverageCsvExport(): string {
  return buildSafeCsv(
    ['ID', 'Referencia_Parte_II', 'Topico', 'Rota_ou_Aba', 'Componente', 'Funcao_Logica', 'Teste', 'Status_Execucao', 'Nota_Lacuna'],
    PART2_COVERAGE_MATRIX.map((r) => [
      r.id,
      r.part2Ref,
      r.topic,
      r.routeOrTab,
      r.component,
      r.logicFunction,
      r.testRef,
      r.statusExecucao,
      r.gapNote,
    ])
  );
}

export function serializeClinamenJsonExport(): string {
  return JSON.stringify(
    {
      governance: 'TRUTHMODE OCKHAM EPISTÊMICO v3.0',
      submission_ready: false,
      release_allowed: false,
      human_review_required: true,
      header: APPENDIX_A_HEADER,
      appendixASections: APPENDIX_A_SECTIONS,
      coverageMatrix: CLINAMEN_COVERAGE_MATRIX,
      formalizationHeader: FORMALIZATION_HEADER,
      formalizationSections1To12: FORMALIZATION_SECTIONS_1_12,
      f01ToF12Matrix: F01_F12_COVERAGE_MATRIX,
      formalizationHistoricalProvenance: {
        partialRepos4: FORMALIZATION_PARTIAL_REPOS_4,
        filesSha256: FORMALIZATION_6_FILES_SHA256,
        extractedUrlsCount: FORMALIZATION_412_URLS.length,
      },
      consolidationPart2: {
        header: CONSOLIDATION_PART2_HEADER,
        part2Sections1To12: CONSOLIDATION_PART2_SECTIONS_1_12,
        apendiceIntegral1To14: APENDICE_INTEGRAL_SECTIONS_1_14,
        apendiceACurva1To10: APENDICE_A_CURVA_SECTIONS_1_10,
        governanceLayers5: FIVE_GOVERNANCE_LAYERS,
        corpusHashes: CONSOLIDATION_CORPUS_HASHES,
        pdfAudit526: PDF_EXTRACTION_AUDIT_526,
        externalRefs8: CONSOLIDATION_EXTERNAL_REFS_8,
        validationTiersM0M6: VALIDATION_M0_M6_CONFIGS,
        part2CoverageMatrix: PART2_COVERAGE_MATRIX,
      },
      therapeuticReport: {
        corpusMeta: THERAPEUTIC_CORPUS_META,
        latinEditionMetadata: LATIN_EDITION_METADATA,
        formulaCards: THERAPEUTIC_FORMULA_CARDS,
        correspondenceMatrix: THERAPEUTIC_CORRESPONDENCE_MATRIX,
      },
      bibliographyP1P6: BIBLIOGRAPHY_P1_P6,
      issueCodes: CLINAMEN_ISSUE_CODES,
    },
    null,
    2
  );
}

export function serializePicsCaseStudyJsonExport(): string {
  return JSON.stringify(
    {
      schemaVersion: 'clinamen-pics-case-study-v3.0',
      title:
        'ESTUDO DE CASO — PICS: A TERAPÊUTICA DO CONFUNDIMENTO APLICADA À ANÁLISE DE POLÍTICAS PÚBLICAS',
      governance: 'TRUTHMODE OCKHAM EPISTÊMICO v3.0',
      operationalStatusGlobal: 'PROCESSAMENTO_INCOMPLETO',
      releaseAllowedGlobal: false,
      humanReviewRequired: true,
      operationalNote: PICS_ORCHESTRATION_OPERATIONAL_NOTE,
      empiricalIndicators5: PICS_EMPIRICAL_INDICATORS_5.map((ind) => ({
        ...ind,
        v2022: ind.v2022.toString(),
        v2023: ind.v2023.toString(),
        v2024: ind.v2024.toString(),
      })),
      concepts19: PICS_19_CONCEPTS_REGISTRY,
      hypothesesH01H13: COMPETING_HYPOTHESES_H01_H13,
      metamatrixMM01MM24: PICS_METAMATRIX_MM01_MM24,
      modules25: PICS_MODULES_25,
      orchestrationManifest25: PICS_ORCHESTRATION_MANIFEST_25,
      mandatoryConclusion5: PICS_MANDATORY_CONCLUSION_5,
    },
    null,
    2
  );
}

export function serializePicsCaseStudyMarkdownExport(): string {
  const lines: string[] = [];
  lines.push('# ESTUDO DE CASO — PICS: A TERAPÊUTICA DO CONFUNDIMENTO APLICADA À ANÁLISE DE POLÍTICAS PÚBLICAS');
  lines.push('');
  lines.push('- **Governança:** TRUTHMODE OCKHAM EPISTÊMICO v3.0 (FAIL-CLOSED)');
  lines.push('- **Status Global:** PROCESSAMENTO_INCOMPLETO · release_allowed = false · HUMAN_REVIEW_REQUIRED');
  lines.push(`- **Nota Operacional (§23):** ${PICS_ORCHESTRATION_OPERATIONAL_NOTE}`);
  lines.push('');
  lines.push('## 1. Núcleo Empírico (2022–2024)');
  lines.push('| Indicador | Universo | 2022 | 2023 | 2024 |');
  lines.push('|---|---|---:|---:|---:|');
  for (const ind of PICS_EMPIRICAL_INDICATORS_5) {
    lines.push(
      `| ${ind.label} | ${ind.universe} | ${formatBigIntPtBr(ind.v2022)} | ${formatBigIntPtBr(ind.v2023)} | ${formatBigIntPtBr(ind.v2024)} |`
    );
  }
  lines.push('');
  lines.push('## 2. Sequência Modular (MOD01–MOD24 + ETAPA25)');
  for (const mod of PICS_MODULES_25) {
    lines.push(`### ${mod.title} [${mod.estadoEpistemologico}]`);
    lines.push(`- **Objeto:** ${mod.objetoInvestigacao}`);
    lines.push(`- **Pergunta científica:** ${mod.perguntaCientifica}`);
    lines.push(`- **Formalização:** \`${mod.formalizacaoMatematica}\``);
    lines.push(`- **Resultados:** ${mod.resultadosCalculados}`);
    lines.push(`- **Limitações:** ${mod.limitacoes}`);
    lines.push('');
  }
  lines.push('## 3. Conclusão Obrigatória (§25)');
  for (const pt of PICS_MANDATORY_CONCLUSION_5) {
    lines.push(`${pt.number}. **${pt.title}** [${pt.epistemicStatus}]: ${pt.statement}`);
  }
  return lines.join('\n');
}

export function serializePicsManifestCsvExport(): string {
  return buildSafeCsv(
    [
      'module_id',
      'source_hash',
      'source_range',
      'dependencies',
      'input_tokens',
      'output_tokens',
      'implemented_components',
      'coverage',
      'tests_executed',
      'unresolved_issues',
      'operational_status',
    ],
    PICS_ORCHESTRATION_MANIFEST_25.map((row) => [
      row.module_id,
      row.source_hash,
      row.source_range,
      row.dependencies.join('; '),
      row.input_tokens,
      row.output_tokens,
      row.implemented_components.join('; '),
      row.coverage,
      row.tests_executed.join('; '),
      row.unresolved_issues.join(' | '),
      row.operational_status,
    ])
  );
}

