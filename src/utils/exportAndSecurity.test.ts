import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import * as securityModule from './exportAndSecurity.ts';
import { sanitizeUrl, escapeHtmlText } from './exportAndSecurity.ts';

test('Segurança XSS, sanitização de URLs/HTML e KaTeX trust:false bloqueiam payloads perigosos', () => {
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

test('Nenhuma rotina de exportação de arquivos permanece exportada no módulo de segurança', () => {
  const exportedKeys = Object.keys(securityModule);
  assert.deepEqual(exportedKeys.sort(), ['escapeHtmlText', 'sanitizeUrl']);
});
