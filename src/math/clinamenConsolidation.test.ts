import test from 'node:test';
import assert from 'node:assert/strict';
import {
  APENDICE_A_CURVA_SECTIONS_1_10,
  APENDICE_INTEGRAL_SECTIONS_1_14,
  CAUSAL_CANDIDATE_METHODS_CATALOG,
  CLINICAL_CONTEXT_CHECKLIST_3,
  CONSOLIDATION_CORPUS_HASHES,
  CONSOLIDATION_EXTERNAL_REFS_8,
  CONSOLIDATION_PART2_HEADER,
  CONSOLIDATION_PART2_SECTIONS_1_12,
  CONSOLIDATION_STAGES_20,
  DEFAULT_CONTRACT_12,
  DETECTOR_CANDIDATE_METHODS_CATALOG,
  FIVE_GOVERNANCE_LAYERS,
  PART2_COVERAGE_MATRIX,
  PDF_EXTRACTION_AUDIT_526,
  SYNTHETIC_COMPARATIVE_CURVES_11,
  VALIDATION_M0_M6_CONFIGS,
} from '../data/clinamenConsolidationData';
import {
  applyLocalizedConflictBlock,
  compareDetectorsS0S1,
  createInitialClinamen20Workflow,
  DEFAULT_CLINAMEN_DAG,
  DEFAULT_COMPETING_HYPOTHESES,
  evaluateComparativeCurve11,
  evaluateCompetingHypotheses,
  evaluateEditableDag,
  evaluateEValueForMetric,
  evaluateSensitivitySurface,
  evaluateSimulatedCausalRecovery,
  evaluateValidationBenchM0M6,
  evaluateWeightedRiskPositiveCosts,
  getTransitiveDependents,
  revertClinamen20Workflow,
  updateClinamen20Stage,
} from './clinamenConsolidationMath';
import {
  buildFullExportPayload,
  serializeClinamenJsonExport,
  serializeClinamenPart2CoverageCsvExport,
} from '../utils/exportAndSecurity';

test('Integridade documental Parte II: seções, apêndices, SHA-256, 526 páginas e 8 referências externas', () => {
  assert.equal(CONSOLIDATION_PART2_HEADER.releaseAllowed, false);
  assert.equal(CONSOLIDATION_PART2_HEADER.submissionReady, false);
  assert.equal(CONSOLIDATION_PART2_HEADER.humanReviewRequired, true);
  assert.equal(CONSOLIDATION_PART2_HEADER.empiricalValidationStatus, 'NÃO_PROCESSADO');

  assert.equal(CONSOLIDATION_PART2_SECTIONS_1_12.length, 12);
  assert.equal(APENDICE_INTEGRAL_SECTIONS_1_14.length, 14);
  assert.equal(APENDICE_A_CURVA_SECTIONS_1_10.length, 10);
  assert.equal(FIVE_GOVERNANCE_LAYERS.length, 5);
  assert.equal(Object.keys(DEFAULT_CONTRACT_12).length, 14); // 12 atributos + 2 controles privacidade/acesso
  assert.equal(CONSOLIDATION_STAGES_20.length, 20);
  assert.equal(PART2_COVERAGE_MATRIX.length, 12);
  assert.equal(VALIDATION_M0_M6_CONFIGS.length, 7);
  assert.equal(CLINICAL_CONTEXT_CHECKLIST_3.length, 3);
  assert.ok(CAUSAL_CANDIDATE_METHODS_CATALOG.length >= 7);
  assert.ok(DETECTOR_CANDIDATE_METHODS_CATALOG.length >= 5);

  // Hashes SHA-256 originais
  assert.equal(CONSOLIDATION_CORPUS_HASHES.length, 3);
  assert.deepEqual(
    CONSOLIDATION_CORPUS_HASHES.map((h) => h.bytes),
    [29013, 7157, 7674]
  );
  assert.equal(
    CONSOLIDATION_CORPUS_HASHES[0].sha256,
    '3ad9e5a90eccd4173ba87cedad30a0e742c685e4a2cbf649a0c7e63af85e8469'
  );

  // Auditoria de 526 páginas (177 + 349)
  assert.equal(PDF_EXTRACTION_AUDIT_526.totalExtractedPages, 526);
  assert.equal(PDF_EXTRACTION_AUDIT_526.pdfs[0].pages + PDF_EXTRACTION_AUDIT_526.pdfs[1].pages, 526);
  assert.deepEqual(PDF_EXTRACTION_AUDIT_526.pdfs[0].lowCharPagesUnder50, [1, 177]);
  assert.deepEqual(
    PDF_EXTRACTION_AUDIT_526.pdfs[1].lowCharPagesUnder50,
    [45, 71, 111, 217, 263, 283, 315, 341, 349]
  );

  // Separação estrita entre homônimos CausalTAD (EXT-06 Li vs EXT-07 Wang)
  assert.equal(CONSOLIDATION_EXTERNAL_REFS_8.length, 8);
  const ext06 = CONSOLIDATION_EXTERNAL_REFS_8.find((r) => r.id === 'EXT-06')!;
  const ext07 = CONSOLIDATION_EXTERNAL_REFS_8.find((r) => r.id === 'EXT-07')!;
  assert.match(ext06.title, /Li et al\./);
  assert.match(ext06.title, /trajetórias/);
  assert.match(ext07.title, /Wang et al\./);
  assert.match(ext07.title, /tabulares/);
  assert.notEqual(ext06.url, ext07.url);
});

test('Fluxo reversível em 20 etapas: bloqueio localizado, preservação a montante e reversão v1', () => {
  const wf1 = createInitialClinamen20Workflow('2026-12-18T10:00:00.000Z');
  assert.equal(wf1.workflowVersion, 1);
  assert.equal(wf1.stages.length, 20);
  assert.equal(wf1.stages[0].workflowStatus, 'CONCLUIDA');
  assert.equal(wf1.stages[4].workflowStatus, 'CONCLUIDA'); // Etapa 5 inicialmente CONCLUIDA

  // Simular progresso nas etapas 6 e 13 para confirmar invalidação transitiva a jusante
  const wf2 = updateClinamen20Stage(
    wf1,
    6,
    { workflowStatus: 'CONCLUIDA', operationalStatus: 'PROCESSADO', epistemicState: 'CALCULADO' },
    'Conclui etapa 6 de teste'
  );
  const wf3 = updateClinamen20Stage(
    wf2,
    13,
    { workflowStatus: 'CONCLUIDA', operationalStatus: 'PROCESSADO', epistemicState: 'CALCULADO', humanReviewed: true },
    'Conclui etapa 13 de teste'
  );

  // Aplicar bloqueio localizado na Etapa 5
  const wfBlocked = applyLocalizedConflictBlock(
    wf3,
    5,
    'Unidades incompatíveis detectadas na amostra PICS.'
  );
  const s1 = wfBlocked.stages.find((s) => s.stageNumber === 1)!;
  const s4 = wfBlocked.stages.find((s) => s.stageNumber === 4)!;
  const s5 = wfBlocked.stages.find((s) => s.stageNumber === 5)!;
  const s6 = wfBlocked.stages.find((s) => s.stageNumber === 6)!;
  const s13 = wfBlocked.stages.find((s) => s.stageNumber === 13)!;

  // Etapas 1–4 a montante permanecem preservadas
  assert.equal(s1.workflowStatus, 'CONCLUIDA');
  assert.equal(s4.workflowStatus, 'CONCLUIDA');
  // Etapa 5 bloqueada localmente com estado CONFLITANTE
  assert.equal(s5.workflowStatus, 'BLOQUEADA');
  assert.equal(s5.epistemicState, 'CONFLITANTE');
  // Etapas dependentes a jusante com progresso são invalidadas
  assert.ok(getTransitiveDependents(5).includes(6));
  assert.ok(getTransitiveDependents(5).includes(13));
  assert.equal(s6.workflowStatus, 'INVALIDADA_MONTANTE');
  assert.equal(s13.workflowStatus, 'INVALIDADA_MONTANTE');
  assert.equal(s13.humanReviewed, false);

  // Reversão limpa para v1
  const reverted = revertClinamen20Workflow(wfBlocked, 1);
  assert.equal(reverted.ok, true);
  if (reverted.ok) {
    assert.equal(reverted.value.stages.find((s) => s.stageNumber === 5)!.workflowStatus, 'CONCLUIDA');
    assert.equal(reverted.value.stages.find((s) => s.stageNumber === 6)!.workflowStatus, 'PENDENTE');
    assert.equal(reverted.value.history.at(-1)?.revertedFromVersion, 1);
  }
});

test('Validador editável de DAG {A, Y, Z, U, M, K}: ciclos, colisores, mediadores e latentes', () => {
  // Padrão com ajuste em Z: bloqueia Z, mas deixa via latente U aberta (não identificado)
  const baseRes = evaluateEditableDag(DEFAULT_CLINAMEN_DAG.nodes, DEFAULT_CLINAMEN_DAG.edges, ['Z'], 'ATE_TOTAL');
  assert.equal(baseRes.ok, true);
  if (baseRes.ok) {
    assert.equal(baseRes.value.causalPaths.length, 2); // A->Y e A->M->Y
    assert.ok(baseRes.value.openNonCausalPaths.some((p) => p.nodes.includes('U')));
    assert.equal(baseRes.value.colliderBiasWarnings.length, 0);
    assert.equal(baseRes.value.mediatorWarnings.length, 0);
  }

  // Condicionar colisor K abre viés de colisor
  const colliderRes = evaluateEditableDag(DEFAULT_CLINAMEN_DAG.nodes, DEFAULT_CLINAMEN_DAG.edges, ['Z', 'K'], 'ATE_TOTAL');
  assert.equal(colliderRes.ok, true);
  if (colliderRes.ok) {
    assert.ok(colliderRes.value.colliderBiasWarnings.length >= 1);
    assert.ok(colliderRes.value.openNonCausalPaths.some((p) => p.status === 'ABERTO_POR_COLISOR'));
  }

  // Condicionar mediador M sob ATE_TOTAL gera bloqueio de caminho causal
  const mediatorRes = evaluateEditableDag(DEFAULT_CLINAMEN_DAG.nodes, DEFAULT_CLINAMEN_DAG.edges, ['Z', 'M'], 'ATE_TOTAL');
  assert.equal(mediatorRes.ok, true);
  if (mediatorRes.ok) {
    assert.ok(mediatorRes.value.mediatorWarnings.length >= 1);
    assert.ok(mediatorRes.value.blockedCausalPaths.length >= 1);
    assert.equal(mediatorRes.value.identifiableUnderProposedAdjustment, false);
  }

  // Condicionar latente U gera alerta empírico
  const latentRes = evaluateEditableDag(DEFAULT_CLINAMEN_DAG.nodes, DEFAULT_CLINAMEN_DAG.edges, ['Z', 'U'], 'ATE_TOTAL');
  assert.equal(latentRes.ok, true);
  if (latentRes.ok) {
    assert.ok(latentRes.value.latentWarnings.length >= 1);
    assert.equal(latentRes.value.identifiableUnderProposedAdjustment, false);
  }

  // Simular ciclo Y -> A bloqueia com DAG_CYCLE
  const cycleRes = evaluateEditableDag(
    DEFAULT_CLINAMEN_DAG.nodes,
    [...DEFAULT_CLINAMEN_DAG.edges, { from: 'Y', to: 'A' }],
    ['Z'],
    'ATE_TOTAL'
  );
  assert.equal(cycleRes.ok, false);
  if (!cycleRes.ok) {
    assert.equal(cycleRes.code, 'DAG_CYCLE');
  }
});

test('Quadro de hipóteses concorrentes H_E preserva subdeterminação ativa', () => {
  const res = evaluateCompetingHypotheses(DEFAULT_COMPETING_HYPOTHESES);
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.value.underdeterminationActive, true);
    assert.equal(res.value.epistemicState, 'INSUFICIENTE');
  }
  const allRefuted = DEFAULT_COMPETING_HYPOTHESES.map((h) => ({ ...h, status: 'REFUTADA' as const }));
  const resRefuted = evaluateCompetingHypotheses(allRefuted);
  assert.equal(resRefuted.ok, true);
  if (resRefuted.ok) {
    assert.equal(resRefuted.value.epistemicState, 'CONFLITANTE');
  }
});

test('Comparador S0 vs S1: calcula ΔS em escala/amostra idênticas e bloqueia quando incompatíveis', () => {
  const okRes = compareDetectorsS0S1({
    s0Scores: [2.5, 1.0, 4.0],
    s1Scores: [1.5, 1.0, 2.0],
    scale0: 'z-MAD',
    scale1: 'z-MAD',
    sampleSignature0: 'amostra-2024',
    sampleSignature1: 'amostra-2024',
  });
  assert.equal(okRes.ok, true);
  if (okRes.ok) {
    assert.equal(okRes.value.comparable, true);
    assert.equal(okRes.value.deltaSBlocked, false);
    assert.deepEqual(okRes.value.deltaS, [1.0, 0.0, 2.0]);
  }

  const blockedRes = compareDetectorsS0S1({
    s0Scores: [2.5, 1.0, 4.0],
    s1Scores: [0.8, 0.2],
    scale0: 'z-MAD',
    scale1: 'probabilidade',
    sampleSignature0: 'amostra-A',
    sampleSignature1: 'amostra-B',
  });
  assert.equal(blockedRes.ok, true);
  if (blockedRes.ok) {
    assert.equal(blockedRes.value.comparable, false);
    assert.equal(blockedRes.value.deltaSBlocked, true);
    assert.equal(blockedRes.value.deltaS, null);
    assert.deepEqual(blockedRes.value.s0Scores, [2.5, 1.0, 4.0]);
    assert.deepEqual(blockedRes.value.s1Scores, [0.8, 0.2]);
  }
});

test('Guarda de domínio E-value e curvas comparativas de 11 pontos + risco ponderado positivo', () => {
  const rr2 = evaluateEValueForMetric(2, 'RR');
  assert.equal(rr2.ok, true);
  if (rr2.ok) {
    assert.ok(Math.abs(rr2.value.eValue - (2 + Math.SQRT2)) < 1e-12);
  }

  for (const forbidden of ['AUC', 'RESIDUO', 'SCORE'] as const) {
    const blocked = evaluateEValueForMetric(2, forbidden);
    assert.equal(blocked.ok, false);
    if (!blocked.ok) {
      assert.equal(blocked.code, 'FORBIDDEN_EVALUE_METRIC');
    }
  }

  const curveRes = evaluateComparativeCurve11(SYNTHETIC_COMPARATIVE_CURVES_11);
  assert.equal(curveRes.ok, true);
  if (curveRes.ok) {
    assert.equal(curveRes.value.provenance, 'SINTÉTICO');
    assert.equal(curveRes.value.points.length, 11);
    assert.equal(curveRes.value.minC0Pct, 24.4);
    assert.equal(curveRes.value.minC1Pct, 13.0);
    assert.equal(curveRes.value.maxDeltaCPct, 11.4);
    assert.equal(curveRes.value.maxDeltaTau, 0.4);
  }

  const zeroCost = evaluateWeightedRiskPositiveCosts(0, 0, 0.5, 0.2, 0.2);
  assert.equal(zeroCost.ok, false);
  if (!zeroCost.ok) {
    assert.equal(zeroCost.code, 'ZERO_COST_SUM');
  }

  const surf0 = evaluateSensitivitySurface(0.42, 0);
  assert.equal(surf0.ok, true);
  if (surf0.ok) {
    assert.ok(Math.abs(surf0.value.surfaceValue - 0.2436) < 1e-9);
    assert.ok(Math.abs(surf0.value.minimaxTau - 9 / 22) < 1e-12);
  }
});

test('Recuperação causal simulada separada e bancada de validação M0–M6 (NÃO_PROCESSADO vs ativo)', () => {
  const rec = evaluateSimulatedCausalRecovery({
    trueAte: 4.0,
    pZ1: 0.4,
    pA1GivenZ1: 0.8,
    pA1GivenZ0: 0.2,
    baseMeanZ0: 10,
    confounderEffectZ: 6,
  });
  assert.equal(rec.ok, true);
  if (rec.ok) {
    assert.equal(rec.value.provenance, 'SIMULACAO_MECANISMO_CONHECIDO_SEPARADA_DE_DADOS_REAIS');
    assert.notEqual(rec.value.naiveBias, 0);
    assert.ok(Math.abs(rec.value.adjustedRecoveryError) < 1e-12);
  }

  const benchUnattached = evaluateValidationBenchM0M6({
    realDataAttached: false,
    splitInput: {
      splitUnit: 'pessoa',
      trainIds: ['P1', 'P2'],
      valIds: ['P3'],
      testIds: ['P4'],
      trainEndDate: '2023-06-30',
      valStartDate: '2023-07-01',
      valEndDate: '2023-12-31',
      testStartDate: '2024-01-01',
    },
  });
  assert.equal(benchUnattached.ok, true);
  if (benchUnattached.ok) {
    assert.equal(benchUnattached.value.globalStatus, 'NÃO_PROCESSADO');
    assert.ok(benchUnattached.value.tiers.every((t) => t.status === 'NÃO_PROCESSADO'));
  }

  const benchLeak = evaluateValidationBenchM0M6({
    realDataAttached: true,
    splitInput: {
      splitUnit: 'pessoa',
      trainIds: ['P1', 'P2'],
      valIds: ['P3'],
      testIds: ['P2', 'P4'],
      trainEndDate: '2023-06-30',
      valStartDate: '2023-07-01',
      valEndDate: '2023-12-31',
      testStartDate: '2024-01-01',
    },
    counts: { tp: 10, fp: 2, tn: 15, fn: 3, abstained: 5, costFP: 1, costFN: 5, foldErrors: [0.1, 0.2] },
  });
  assert.equal(benchLeak.ok, false);
  if (!benchLeak.ok) {
    assert.equal(benchLeak.code, 'SPLIT_LEAKAGE');
  }

  const benchOk = evaluateValidationBenchM0M6({
    realDataAttached: true,
    splitInput: {
      splitUnit: 'pessoa',
      trainIds: ['P1', 'P2'],
      valIds: ['P3'],
      testIds: ['P4', 'P5'],
      trainEndDate: '2023-06-30',
      valStartDate: '2023-07-01',
      valEndDate: '2023-12-31',
      testStartDate: '2024-01-01',
    },
    counts: { tp: 18, fp: 2, tn: 18, fn: 2, abstained: 10, costFP: 1, costFN: 5, foldErrors: [0.1, 0.1] },
  });
  assert.equal(benchOk.ok, true);
  if (benchOk.ok && benchOk.value.metrics) {
    assert.equal(benchOk.value.globalStatus, 'PROCESSADO');
    assert.ok(Math.abs(benchOk.value.metrics.precision! - 0.9) < 1e-12);
    assert.ok(Math.abs(benchOk.value.metrics.coverageQ - 0.8) < 1e-12);
    assert.ok(Math.abs(benchOk.value.metrics.selectiveError! - 0.1) < 1e-12);
  }
});

test('Exportadores incluem Parte II completa sem quebrar chaves existentes', () => {
  const full = buildFullExportPayload(['clinamen-p2-1']);
  assert.equal(full.clinamenSummary.consolidationPart2.part2SectionsCount, 12);
  assert.equal(full.clinamenSummary.consolidationPart2.part2CoverageMatrix.length, 12);

  const parsed = JSON.parse(serializeClinamenJsonExport());
  assert.equal(parsed.submission_ready, false);
  assert.equal(parsed.release_allowed, false);
  assert.equal(parsed.consolidationPart2.part2CoverageMatrix.length, 12);
  assert.equal(parsed.consolidationPart2.externalRefs8.length, 8);

  const csv = serializeClinamenPart2CoverageCsvExport();
  assert.match(csv, /P2-01/);
  assert.match(csv, /P2-12/);
});
