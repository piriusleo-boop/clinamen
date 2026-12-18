import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { CHAPTERS_DATA } from './chaptersData.ts';
import { BOOKS_OVERVIEW, METAMATRIX_101 } from './booksData.ts';
import {
  WORKSPACE_FILES_INVENTORY,
  CLAIM_LEDGER_ENTRIES,
  AUDITORIA_A_L,
  GLOSSARY_TERMS,
  READING_TRAIL,
} from './auditAndGlossaryData.ts';
import {
  CORPUS_INGESTION_METADATA,
  GENERATED_CORPUS_FILES,
  GENERATED_EXTERNAL_HOSTS,
} from './generatedCorpusManifest.ts';
import { GENERATED_CORPUS_INDEX } from './generatedCorpusIndex.ts';
import { CORPUS_COVERAGE_MATRIX, EXTENDED_CLAIM_LEDGER } from './coverageMatrixData.ts';

test('Metamatriz tem exatamente 101 tópicos distribuídos nos 6 livros (I:14, II:13, III:14, IV:18, V:23, VI:19)', () => {
  assert.equal(BOOKS_OVERVIEW.length, 6);
  assert.equal(METAMATRIX_101.length, 101);
  const counts: Record<string, number> = { I: 0, II: 0, III: 0, IV: 0, V: 0, VI: 0 };
  const ids = new Set<string>();
  for (const item of METAMATRIX_101) {
    counts[item.book] += 1;
    assert.equal(ids.has(item.id), false, `ID duplicado na metamatriz: ${item.id}`);
    ids.add(item.id);
  }
  assert.deepEqual(counts, { I: 14, II: 13, III: 14, IV: 18, V: 23, VI: 19 });
});

test('Capítulos 0 e 2–7 possuem os 12 campos normativos, 5 setores de política pública e 20 etapas operacionais', () => {
  assert.equal(CHAPTERS_DATA.length, 7);
  for (const ch of CHAPTERS_DATA) {
    assert.ok(ch.pergunta.length > 10);
    assert.ok(ch.fundamentoTextual.length > 10);
    assert.ok(ch.contextoHistorico.length > 10);
    assert.ok(ch.problemaModerno.length > 10);
    assert.ok(ch.nexoLogico.length > 10);
    assert.ok(ch.formalizacoes.length >= 1);
    assert.ok(ch.exemplo.length > 10);
    assert.ok(ch.contraexemplo.length > 10);
    assert.ok(ch.condicoesValidade.length >= 1);
    assert.ok(ch.limitacoes.length >= 1);
    assert.ok(ch.referencias.length >= 1);
    assert.ok(ch.relacaoAnteriores.length > 10);
  }
  const cap6 = CHAPTERS_DATA.find((c) => c.id === 'cap-6');
  assert.equal(cap6?.policySectors?.length, 5);
  const cap7 = CHAPTERS_DATA.find((c) => c.id === 'cap-7');
  assert.equal(cap7?.operationalStages?.length, 20);
});

test('Manifesto dos 7 arquivos confere byte a byte e SHA-256 com /private_corpus e nenhum arquivo bruto está em /public', () => {
  assert.equal(GENERATED_CORPUS_FILES.length, 7);
  assert.equal(WORKSPACE_FILES_INVENTORY.length, 7);
  assert.equal(CORPUS_INGESTION_METADATA.allUtf8Valid, true);
  assert.equal(CORPUS_INGESTION_METADATA.externalUrlsVerifiedByScript, 0);
  assert.ok(GENERATED_EXTERNAL_HOSTS.length > 100);
  assert.ok(GENERATED_CORPUS_INDEX.length >= 500);

  const privateDir = path.resolve(process.cwd(), 'private_corpus');
  for (const rec of GENERATED_CORPUS_FILES) {
    const filePath = path.join(privateDir, rec.privateFilename);
    assert.equal(fs.existsSync(filePath), true, `Arquivo esperado em private_corpus ausente: ${rec.privateFilename}`);
    const buf = fs.readFileSync(filePath);
    const sha = crypto.createHash('sha256').update(buf).digest('hex');
    assert.equal(buf.length, rec.bytes, `Bytes divergentes em ${rec.originalName}`);
    assert.equal(sha, rec.sha256, `SHA-256 divergente em ${rec.originalName}`);
  }

  // Garante que /public/assets/aistudio não existe
  const publicAistudio = path.resolve(process.cwd(), 'public/assets/aistudio');
  assert.equal(fs.existsSync(publicAistudio), false, 'Corpus privado NÃO pode existir em public/assets/aistudio');
});

test('Claim Ledger expandido (C01–C18), Matriz de Cobertura (7 segmentos) e Auditoria A–L estão completos', () => {
  assert.equal(EXTENDED_CLAIM_LEDGER.length, 18);
  assert.equal(CLAIM_LEDGER_ENTRIES.length, 18);
  assert.equal(CORPUS_COVERAGE_MATRIX.length, 7);
  assert.equal(AUDITORIA_A_L.length, 12);
  assert.ok(GLOSSARY_TERMS.length >= 12);
  assert.equal(READING_TRAIL.length, 10);
});

test('Auditoria e README não contêm promessas indevidas de Offline-First nem ausência garantida de alucinações', () => {
  const auditSource = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuditSection.tsx'), 'utf-8');
  const readmeSource = fs.readFileSync(path.resolve(process.cwd(), 'README.md'), 'utf-8');
  assert.equal(auditSource.includes('ausência de alucinações e privacidade integral'), false);
  assert.equal(auditSource.includes('Modo Offline-First'), false);
  assert.equal(auditSource.includes('18 mil versos/linhas'), false);
  assert.equal(readmeSource.includes('- **Offline-First'), false);
});
