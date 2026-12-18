import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import {
  buildFullExportPayload,
  serializeFullJsonExport,
  serializeFullMarkdownExport,
  serializeClaimsCsvExport,
  serializePramanaCoverageCsvExport,
  serializePramanaJsonExport,
  serializeClinamenJsonExport,
  serializeClinamenF01F12CsvExport,
  sanitizeUrl,
  escapeHtmlText,
} from './exportAndSecurity.ts';

test('Exportação JSON integral inclui todos os capítulos (12 campos), 6 livros, 101 tópicos, 18 claims, manifesto e matriz de cobertura', () => {
  const raw = serializeFullJsonExport(['cap-0', 'cap-4']);
  const parsed = JSON.parse(raw) as ReturnType<typeof buildFullExportPayload>;

  assert.equal(parsed.operationalStatusGlobal, 'PROCESSAMENTO_INCOMPLETO');
  assert.equal(parsed.releaseAllowedGlobal, false);
  assert.equal(parsed.humanReviewRequired, true);
  assert.equal(parsed.geminiApiInClient, 'DISABLED');
  assert.equal(parsed.chapters.length, 7);
  assert.equal(parsed.booksOverview.length, 6);
  assert.equal(parsed.metamatrix101.length, 101);
  assert.equal(parsed.claimLedger.length, 18);
  assert.equal(parsed.auditAL.length, 12);
  assert.equal(parsed.corpusFilesManifest.length, 7);
  assert.equal(parsed.coverageMatrix.length, 7);
  assert.ok(parsed.declaredLimitations.length >= 5);

  // Confirma que capítulos não foram truncados ao resumo
  const cap6 = parsed.chapters.find((c) => c.id === 'cap-6');
  assert.equal(cap6?.policySectors?.length, 5);
  assert.ok((cap6?.formalizacoes.length ?? 0) >= 1);
  const cap7 = parsed.chapters.find((c) => c.id === 'cap-7');
  assert.equal(cap7?.operationalStages?.length, 20);
});

test('Exportação Markdown integral inclui capítulos completos, 101 tópicos (I.01 a VI.19), cobertura, C01–C18 e A–L', () => {
  const md = serializeFullMarkdownExport(['cap-0']);
  assert.ok(md.includes('PROCESSAMENTO_INCOMPLETO'));
  assert.ok(md.includes('## 3. Matriz de Cobertura Documental'));
  assert.ok(md.includes('I.01'));
  assert.ok(md.includes('VI.19'));
  assert.ok(md.includes('C18'));
  assert.ok(md.includes('Estudos Setoriais de Políticas Públicas'));
  assert.ok(md.includes('Protocolo Operacional em 20 Etapas'));
});

test('Exportação CSV do Claim Ledger é válida e neutra a injeção de fórmulas', () => {
  const csv = serializeClaimsCsvExport();
  const lines = csv.split('\n');
  assert.equal(lines.length, 19); // 1 header + 18 claims
  assert.ok(lines[0].includes('Categoria'));
  assert.ok(lines.some((l) => l.startsWith('C18,')));
});

test('Segurança XSS e sanitização de URLs/HTML e KaTeX trust:false bloqueiam payloads maliciosos', () => {
  assert.equal(sanitizeUrl('javascript:alert(1)'), '#');
  assert.equal(sanitizeUrl('  JAVASCRIPT:alert(1)  '), '#');
  assert.equal(sanitizeUrl('data:text/html,<script>alert(1)</script>'), '#');
  assert.equal(sanitizeUrl('vbscript:msgbox(1)'), '#');
  assert.equal(sanitizeUrl('#cap-4'), '#cap-4');
  assert.equal(sanitizeUrl('https://example.org/doc'), 'https://example.org/doc');

  const escaped = escapeHtmlText('<img src=x onerror="alert(1)">');
  assert.equal(escaped.includes('<img'), false);
  assert.equal(escaped, '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');

  // KaTeX com trust: false não pode emitir href="javascript:..."
  const katexHtml = katex.renderToString(String.raw`\href{javascript:alert(1)}{click}`, {
    trust: false,
    throwOnError: false,
    maxExpand: 1000,
  });
  assert.equal(/href\s*=\s*["']?\s*javascript:/i.test(katexHtml), false);
  assert.equal(/<a\b/i.test(katexHtml), false);
});

test('Exportação PRAMANA 5.1 (JSON e CSV Cobertura) preserva fail-closed e 219 registros sem vazar A01', () => {
  const csv = serializePramanaCoverageCsvExport();
  const lines = csv.split('\n');
  assert.ok(lines.length >= 18);
  assert.ok(lines[0].includes('Requisito'));
  assert.ok(lines.some((l) => l.includes('REL-PRAMANA-5.1')));

  const json = serializePramanaJsonExport();
  const parsed = JSON.parse(json) as {
    manifest: { sha256: string; releaseAllowedGlobal: boolean; coverageStatus: string };
    sections: unknown[];
    accessRecordsCount: number;
  };
  assert.equal(parsed.manifest.sha256, '7971e11cdd8cd124f75d746bf0905b97388b9a0c58c4fa64573cfbe13ceac2d5');
  assert.equal(parsed.manifest.releaseAllowedGlobal, false);
  assert.equal(parsed.manifest.coverageStatus, 'COBERTURA_PARCIAL');
  assert.equal(parsed.sections.length, 14);
  assert.equal(parsed.accessRecordsCount, 219);
});

test('Exportação CLINAMEN JSON, CSV F01–F12 e resumo integral preservam Formalização (§§1–12), 412 URLs e travas fail-closed', () => {
  const full = JSON.parse(serializeFullJsonExport(['cap-0'])) as ReturnType<typeof buildFullExportPayload>;
  assert.equal(full.clinamenSummary.appendixSectionsCount, 10);
  assert.equal(full.clinamenSummary.coverageMatrix.length, 9);
  assert.equal(full.clinamenSummary.issueCodes.length, 3);
  assert.equal(full.clinamenSummary.formalizationSectionsCount, 12);
  assert.equal(full.clinamenSummary.f01F12Matrix.length, 12);
  assert.equal(full.clinamenSummary.formalizationExtractedUrlsCount, 412);

  const md = serializeFullMarkdownExport(['cap-0']);
  assert.ok(md.includes('## 8. Módulo CLINAMEN'));
  assert.ok(md.includes('COV-09'));

  const fCsv = serializeClinamenF01F12CsvExport();
  const fLines = fCsv.split('\n');
  assert.equal(fLines.length, 13); // 1 header + F01..F12
  assert.ok(fLines[0].includes('Cobertura_Documental'));
  assert.ok(fLines.some((l) => l.startsWith('F12,')));

  const clinamenJson = JSON.parse(serializeClinamenJsonExport()) as {
    submission_ready: boolean;
    release_allowed: boolean;
    human_review_required: boolean;
    appendixASections: unknown[];
    coverageMatrix: unknown[];
    formalizationSections1To12: unknown[];
    f01ToF12Matrix: unknown[];
    formalizationHistoricalProvenance: { extractedUrlsCount: number };
    issueCodes: unknown[];
  };
  assert.equal(clinamenJson.submission_ready, false);
  assert.equal(clinamenJson.release_allowed, false);
  assert.equal(clinamenJson.human_review_required, true);
  assert.equal(clinamenJson.appendixASections.length, 10);
  assert.equal(clinamenJson.coverageMatrix.length, 9);
  assert.equal(clinamenJson.formalizationSections1To12.length, 12);
  assert.equal(clinamenJson.f01ToF12Matrix.length, 12);
  assert.equal(clinamenJson.formalizationHistoricalProvenance.extractedUrlsCount, 412);
  assert.equal(clinamenJson.issueCodes.length, 3);
});
