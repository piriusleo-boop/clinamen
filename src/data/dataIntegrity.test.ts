import test from 'node:test';
import assert from 'node:assert/strict';
import { BOOKS_OVERVIEW, METAMATRIX_101 } from './booksData.ts';
import { CHAPTERS_DATA } from './chaptersData.ts';
import { WORKSPACE_FILES_INVENTORY, CLAIM_LEDGER_ENTRIES, AUDITORIA_A_L } from './auditAndGlossaryData.ts';

test('Metamatriz integral contém exatamente 101 tópicos temáticos distribuídos pelos 6 livros', () => {
  assert.equal(BOOKS_OVERVIEW.length, 6);
  assert.equal(METAMATRIX_101.length, 101);

  const expectedCounts: Record<string, number> = { I: 14, II: 13, III: 14, IV: 18, V: 23, VI: 19 };
  for (const b of BOOKS_OVERVIEW) {
    const items = METAMATRIX_101.filter((m) => m.book === b.id);
    assert.equal(items.length, expectedCounts[b.id], `Contagem do Livro ${b.id}`);
    assert.equal(b.subsectionCount, expectedCounts[b.id]);
  }
  const uniqueIds = new Set(METAMATRIX_101.map((m) => m.id));
  assert.equal(uniqueIds.size, 101);
});

test('Capítulos 0 e 2–7 possuem os 12 campos normativos preenchidos', () => {
  assert.equal(CHAPTERS_DATA.length, 7);
  for (const ch of CHAPTERS_DATA) {
    assert.ok(ch.pergunta.trim().length > 10);
    assert.ok(ch.fundamentoTextual.trim().length > 10);
    assert.ok(ch.contextoHistorico.trim().length > 10);
    assert.ok(ch.problemaModerno.trim().length > 10);
    assert.ok(ch.nexoLogico.trim().length > 10);
    assert.ok(ch.formalizacoes.length >= 1);
    assert.ok(ch.exemplo.trim().length > 10);
    assert.ok(ch.contraexemplo.trim().length > 10);
    assert.ok(ch.condicoesValidade.length >= 1);
    assert.ok(ch.limitacoes.length >= 1);
    assert.ok(ch.referencias.length >= 1);
    assert.ok(ch.relacaoAnteriores.trim().length > 10);
  }
  const cap6 = CHAPTERS_DATA.find((c) => c.id === 'cap-6');
  assert.equal(cap6?.policySectors?.length, 5);
  const cap7 = CHAPTERS_DATA.find((c) => c.id === 'cap-7');
  assert.equal(cap7?.operationalStages?.length, 20);
});

test('Inventário auditado registra exatamente 7 arquivos com SHA-256 válido, 12 claims e Auditoria A-L', () => {
  assert.equal(WORKSPACE_FILES_INVENTORY.length, 7);
  for (const f of WORKSPACE_FILES_INVENTORY) {
    assert.match(f.sha256, /^[0-9a-f]{64}$/);
    assert.ok(f.bytes > 0 && f.lines > 0);
  }
  assert.equal(CLAIM_LEDGER_ENTRIES.length, 12);
  assert.equal(AUDITORIA_A_L.length, 12);
});
