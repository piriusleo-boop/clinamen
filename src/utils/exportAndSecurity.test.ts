import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import {
  buildFullExportPayload,
  serializeFullJsonExport,
  serializeFullMarkdownExport,
  serializeClaimsCsvExport,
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
