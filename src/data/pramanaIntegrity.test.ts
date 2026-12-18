import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  PRAMANA_SOURCE_MANIFEST,
  PRAMANA_METAMATRIX_101,
  PRAMANA_ANNEXES_A01_A05,
  PRAMANA_W_CONFRONTO_106,
  PRAMANA_READING_EVIDENCE_19,
  PRAMANA_COMPLEMENTARY_H09,
  PRAMANA_CLAIMS_C01_C12,
  PRAMANA_LIMITATIONS_6,
  PRAMANA_AUDIT_A_L,
  PRAMANA_ACCESS_RECORDS_219,
  PRAMANA_HYPERLINK_GRAPH_STATS,
} from './generatedPramanaData.ts';
import { PRAMANA_SECTIONS_DATA } from './pramanaSectionsData.ts';
import { PRAMANA_COVERAGE_MATRIX } from './pramanaCoverageMatrix.ts';

test('PRAMANA 5.1 fonte única SHA-256 e isolamento de conteúdo autoral (A01/A02 fora do bundle)', () => {
  assert.equal(
    PRAMANA_SOURCE_MANIFEST.sha256,
    '7971e11cdd8cd124f75d746bf0905b97388b9a0c58c4fa64573cfbe13ceac2d5'
  );
  assert.equal(PRAMANA_SOURCE_MANIFEST.bytes, 2272835);
  assert.equal(PRAMANA_SOURCE_MANIFEST.coverageStatus, 'COBERTURA_PARCIAL');
  assert.equal(PRAMANA_SOURCE_MANIFEST.releaseAllowedGlobal, false);
  assert.equal(PRAMANA_SOURCE_MANIFEST.submissionReady, false);
  assert.equal(PRAMANA_SOURCE_MANIFEST.humanReviewRequired, true);

  // Garante que o texto espanhol de A01/A02 (ex.: trecho literal de Bosch 1976) não vazou para src/data/generatedPramanaData.ts
  const genText = fs.readFileSync(path.resolve(process.cwd(), 'src/data/generatedPramanaData.ts'), 'utf-8');
  assert.equal(genText.includes('<!-- BEGIN A02 EXACT -->'), false);
  assert.equal(genText.includes('Madre de los Enéadas'), false);
});

test('Metamatriz §12 integral preserva exatos 101 tópicos, 5 colunas originais e distribuição I..VI', () => {
  assert.equal(PRAMANA_METAMATRIX_101.length, 101);
  const byBook: Record<string, number> = { I: 0, II: 0, III: 0, IV: 0, V: 0, VI: 0 };
  for (const row of PRAMANA_METAMATRIX_101) {
    byBook[row.book] += 1;
    assert.ok(row.topicoTextualEPosicao.length > 5);
    assert.ok(row.aplicacaoContemporanea.length > 3);
    assert.ok(row.nexoELimite.length > 5);
    assert.ok(row.roteiro.length >= 2);
  }
  assert.deepEqual(byBook, { I: 14, II: 13, III: 14, IV: 18, V: 23, VI: 19 });
});

test('Seções §§1–14, Apêndice II (W001–W219, 14.373 arestas), C01–C12, Auditoria A–L e Matriz de Cobertura completos', () => {
  assert.equal(PRAMANA_SECTIONS_DATA.length, 14);
  for (let i = 0; i < 14; i += 1) {
    assert.equal(PRAMANA_SECTIONS_DATA[i].number, `§${i + 1}`);
    assert.equal(PRAMANA_SECTIONS_DATA[i].anchor, `pramana-s${i + 1}`);
  }
  // Valida que todas as fichas de fórmula têm os 11 campos preenchidos
  const allFormulas = PRAMANA_SECTIONS_DATA.flatMap((s) => s.formulas ?? []);
  assert.ok(allFormulas.length >= 6);
  for (const f of allFormulas) {
    assert.ok(f.notation.length > 2);
    assert.ok(f.symbols.length >= 1);
    assert.ok(f.units.length > 2);
    assert.ok(f.domain.length > 2);
    assert.ok(f.assumptions.length > 2);
    assert.ok(f.derivation.length > 2);
    assert.ok(f.stepByStep.length > 2);
    assert.ok(f.result.length > 2);
    assert.ok(f.interpretation.length > 2);
    assert.ok(f.limitations.length > 2);
    assert.ok(f.falsifier.length > 2);
  }

  assert.equal(PRAMANA_ANNEXES_A01_A05.length, 5);
  assert.equal(PRAMANA_W_CONFRONTO_106.length, 106);
  assert.equal(PRAMANA_READING_EVIDENCE_19.length, 19);
  assert.equal(PRAMANA_COMPLEMENTARY_H09.length, 9);
  assert.equal(PRAMANA_CLAIMS_C01_C12.length, 12);
  assert.equal(PRAMANA_LIMITATIONS_6.length, 6);
  assert.equal(PRAMANA_AUDIT_A_L.length, 12);
  assert.equal(PRAMANA_ACCESS_RECORDS_219.length, 219);
  assert.equal(PRAMANA_HYPERLINK_GRAPH_STATS.distinctUrlsAllRounds, 14373);
  assert.equal(PRAMANA_HYPERLINK_GRAPH_STATS.matchedDirectAttempts, 189);
  assert.equal(PRAMANA_HYPERLINK_GRAPH_STATS.unvisitedCandidates, 14184);

  const allowedStatuses = new Set(['presente', 'parcial', 'ausente', 'conflitante', 'não verificado']);
  assert.ok(PRAMANA_COVERAGE_MATRIX.length >= 15);
  for (const row of PRAMANA_COVERAGE_MATRIX) {
    assert.equal(allowedStatuses.has(row.status), true, `Status inválido: ${row.status}`);
  }
});
