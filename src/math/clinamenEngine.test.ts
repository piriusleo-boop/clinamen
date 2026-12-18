import test from 'node:test';
import assert from 'node:assert/strict';
import {
  APPENDIX_A_SECTIONS,
  APPENDIX_6_FILES_INVENTORY,
  BIBLIOGRAPHY_P1_P6,
  CANDIDATE_METHODS_10,
  CLINAMEN_BOOK_CORRESPONDENCES,
  CLINAMEN_COVERAGE_MATRIX,
  CLINAMEN_ISSUE_CODES,
  EXTERNAL_RETRIEVED_SOURCES_3,
  GENERALIZATION_DOMAINS_7,
  PHENOMENOLOGICAL_CHAIN_6,
  PICS_LENSES_8,
  WORKFLOW_CORRESPONDENCE_TABLE,
  ANOMALY_CATEGORIES_10,
  ABLATION_CONFIGS_4,
} from '../data/clinamenData.ts';
import {
  applyImmutableTransform,
  createInitialClinamenWorkflow,
  evaluateAblationBinaryMetrics,
  evaluateAblationProtocolGate,
  evaluateAnalyticClinamen,
  evaluateConfusionDimensions8,
  evaluateEmpiricalConfusionCurve,
  evaluateMulticlassConfusion,
  evaluatePicsSeries,
  evaluateQuadraticConfusion,
  INITIAL_CONFUSION_DIMENSIONS_8,
  simulateObservationalModel,
  updateClinamenStageWithInvalidation,
  validateDataRecord6Attr,
} from './clinamenEngine.ts';

test('Apêndice A preserva literalmente as 10 seções, 6 hashes, P1–P6, 3 URLs e 3 ISSUE_CODES', () => {
  assert.equal(APPENDIX_A_SECTIONS.length, 10);
  const fullVerbatim = APPENDIX_A_SECTIONS.map((s) => s.verbatimBody).join('\n');

  assert.ok(fullVerbatim.includes('Átomo = dado é analogia, não identidade física.'));
  assert.ok(fullVerbatim.includes('Clinamen é inspiração heurística, não algoritmo antigo.'));
  assert.ok(fullVerbatim.includes('C(tau)=P(classificação sob limiar tau diferente da referência).'));
  assert.ok(fullVerbatim.includes('70,27%'));

  // 6 arquivos com hashes SHA-256 exatos
  assert.equal(APPENDIX_6_FILES_INVENTORY.length, 6);
  assert.equal(
    APPENDIX_6_FILES_INVENTORY[0].reportedSha256,
    APPENDIX_6_FILES_INVENTORY[1].reportedSha256
  );

  // P1–P6 com P6 controle crítico
  assert.equal(BIBLIOGRAPHY_P1_P6.length, 6);
  const p6 = BIBLIOGRAPHY_P1_P6.find((b) => b.priority === 'P6');
  assert.equal(p6?.isCriticalControl, true);
  assert.ok(p6?.entries.some((e) => e.includes('Husserl')));
  assert.ok(p6?.entries.some((e) => e.includes('Moran')));

  // 3 URLs recuperadas
  assert.equal(EXTERNAL_RETRIEVED_SOURCES_3.length, 3);
  assert.deepEqual(
    EXTERNAL_RETRIEVED_SOURCES_3.map((u) => u.url),
    [
      'https://plato.stanford.edu/entries/lucretius/',
      'https://plato.stanford.edu/entries/freedom-ancient/',
      'https://arxiv.org/abs/2009.11732',
    ]
  );

  // 3 ISSUE_CODES originais
  assert.deepEqual(
    CLINAMEN_ISSUE_CODES.map((c) => c.code),
    ['FALSIFIER_SEARCH_NOT_RUN', 'REPRODUCIBILITY_INCOMPLETE', 'SOURCE_INDEPENDENCE_UNVERIFIED']
  );
});

test('Fundamento filosófico (6 livros), cadeia 6 elos, 10 categorias, 10 métodos, PICS 8 lentes e 7 domínios estão completos', () => {
  assert.equal(CLINAMEN_BOOK_CORRESPONDENCES.length, 6);
  assert.equal(PHENOMENOLOGICAL_CHAIN_6.length, 6);
  assert.equal(ANOMALY_CATEGORIES_10.length, 10);
  assert.equal(CANDIDATE_METHODS_10.length, 10);
  assert.equal(PICS_LENSES_8.length, 8);
  assert.equal(GENERALIZATION_DOMAINS_7.length, 7);
  assert.equal(WORKFLOW_CORRESPONDENCE_TABLE.length, 10);
  assert.equal(ABLATION_CONFIGS_4.length, 4);
  assert.ok(CLINAMEN_COVERAGE_MATRIX.length >= 9);
});

test('Contrato de dado d=(v,s,t,u,p,c), preservação de NULL≠0 e registro bruto imutável', () => {
  const validMissing = validateDataRecord6Attr({
    id: 'REC-NULL',
    valor: null,
    significado: 'Atendimentos PICS',
    tempo: '2024-03',
    unidade: 'procedimentos',
    proveniencia: 'SIASUS local',
    contexto: 'Atenção Primária',
    granularidade: 'unidade',
  });
  assert.equal(validMissing.ok, true);
  if (!validMissing.ok) return;
  assert.equal(validMissing.value.isMissing, true);
  assert.equal(validMissing.value.valor, null);

  const trMissing = applyImmutableTransform(validMissing.value, 'ajuste_escala', 'v1', 100);
  assert.equal(trMissing.ok, true);
  if (!trMissing.ok) return;
  assert.equal(trMissing.value.computedValue, null);
  assert.equal(trMissing.value.preservedMissing, true);

  const invalidContract = validateDataRecord6Attr({
    id: 'REC-BAD',
    valor: 10,
    significado: '',
    tempo: '2024',
    unidade: 'un',
    proveniencia: 'src',
    contexto: 'ctx',
    granularidade: 'evento',
  });
  assert.equal(invalidContract.ok, false);
});

test('Modelo X_t = M_t(F_t) + ε_t e clinamen analítico δ com bloqueio sem referência', () => {
  const sim = simulateObservationalModel({
    phenomenonSeries: [10, 12, 14],
    gain: 1.5,
    offset: 2,
    lagSteps: 0,
    censorFloor: 18,
    noiseSeries: [0.5, -0.2, 0.1],
  });
  assert.equal(sim.ok, true);
  if (!sim.ok) return;
  assert.equal(sim.value.provenanceLabel, 'SINTÉTICO');
  // t=0: 1.5*10+2 = 17 < 18 => censored
  assert.equal(sim.value.points[0].censored, true);
  assert.equal(sim.value.points[0].xObserved, null);
  // t=1: 1.5*12+2 = 20 + (-0.2) = 19.8
  assert.equal(sim.value.points[1].xObserved, 19.8);

  const blockedDelta = evaluateAnalyticClinamen({
    observed: 120,
    expected: 100,
    referenceLabel: '',
    unit: 'procedimentos',
    period: '2024-Q1',
    estimationMethod: 'mediana',
  });
  assert.equal(blockedDelta.ok, false);
  if (!blockedDelta.ok) assert.equal(blockedDelta.code, 'MISSING_REFERENCE');

  const negDelta = evaluateAnalyticClinamen({
    observed: 85,
    expected: 100,
    referenceLabel: 'Linha base 2023',
    unit: 'atendimentos',
    period: '2024-02',
    estimationMethod: 'média móvel 3m',
  });
  assert.equal(negDelta.ok, true);
  if (negDelta.ok) {
    assert.equal(negDelta.value.delta, -15);
    assert.equal(negDelta.value.sign, 'NEGATIVO');
    assert.equal(negDelta.value.unit, 'atendimentos');
  }
});

test('Fluxo de 10 etapas invalida etapas dependentes à jusante ao alterar etapa a montante', () => {
  let wf = createInitialClinamenWorkflow('2026-12-18T11:00:00Z');
  // Concluir etapas 5 e 6
  wf = updateClinamenStageWithInvalidation(wf, 5, { status: 'CONCLUIDA', epistemicState: 'CALCULADO', humanReviewed: true }, 'Validar etapa 5');
  wf = updateClinamenStageWithInvalidation(wf, 6, { status: 'CONCLUIDA', epistemicState: 'CALCULADO', humanReviewed: true }, 'Validar etapa 6');
  assert.equal(wf.stages[4].status, 'CONCLUIDA');
  assert.equal(wf.stages[5].status, 'CONCLUIDA');

  // Alterar etapa 3 (a montante) deve invalidar 4, 5 e 6!
  wf = updateClinamenStageWithInvalidation(wf, 3, { evidence: 'Instrumento M_t revisado' }, 'Editar etapa 3');
  assert.equal(wf.stages[3].status, 'INVALIDADA_MONTANTE');
  assert.equal(wf.stages[4].status, 'INVALIDADA_MONTANTE');
  assert.equal(wf.stages[5].status, 'INVALIDADA_MONTANTE');
  assert.equal(wf.stages[5].humanReviewed, false);
  // Etapas 1 e 2 anteriores permanecem intactas
  assert.equal(wf.stages[0].status, 'CONCLUIDA');
  assert.equal(wf.stages[1].status, 'CONCLUIDA');
});

test('Curva empírica C(τ) trata igualdade de limiar, rejeita rótulo inválido/classe vazia e confere ilustração 0,42/0,2436/0,58', () => {
  const emp = evaluateEmpiricalConfusionCurve(
    [
      { score: 0.5, label: 1 },
      { score: 0.5, label: 0 },
      { score: 0.8, label: 1 },
      { score: 0.2, label: 0 },
    ],
    [0.5],
    '>=',
    'Auditoria Y',
    'Amostra teste'
  );
  assert.equal(emp.ok, true);
  if (emp.ok) {
    // Em >= 0.5: TP=2, FP=1, TN=1, FN=0 -> C=(1+0)/4 = 0.25
    assert.equal(emp.value.points[0].confusionC, 0.25);
  }

  const empStrict = evaluateEmpiricalConfusionCurve(
    [
      { score: 0.5, label: 1 },
      { score: 0.5, label: 0 },
      { score: 0.8, label: 1 },
      { score: 0.2, label: 0 },
    ],
    [0.5],
    '>',
    'Auditoria Y',
    'Amostra teste'
  );
  assert.equal(empStrict.ok, true);
  if (empStrict.ok) {
    // Em > 0.5: TP=1, FP=0, TN=2, FN=1 -> C=(0+1)/4 = 0.25, FPR=0, FNR=0.5
    assert.equal(empStrict.value.points[0].fpr, 0);
    assert.equal(empStrict.value.points[0].fnr, 0.5);
  }

  const badLabel = evaluateEmpiricalConfusionCurve(
    [{ score: 0.5, label: 'SIM' }, { score: 0.2, label: 0 }],
    [0.5],
    '>=',
    'Ref',
    'Pop'
  );
  assert.equal(badLabel.ok, false);

  const emptyPos = evaluateEmpiricalConfusionCurve(
    [{ score: 0.2, label: 0 }, { score: 0.6, label: 0 }],
    [0.5],
    '>=',
    'Ref',
    'Pop'
  );
  assert.equal(emptyPos.ok, false);

  // Curva quadrática ilustrativa do Apêndice A §5
  const c0 = evaluateQuadraticConfusion(0, 0.58, 1, 1);
  const cMin = evaluateQuadraticConfusion(0.42, 0.58, 1, 1);
  const c1 = evaluateQuadraticConfusion(1, 0.58, 1, 1);
  assert.equal(c0.ok && cMin.ok && c1.ok, true);
  if (c0.ok && cMin.ok && c1.ok) {
    assert.ok(Math.abs(c0.value.point.totalConfusion - 0.42) < 1e-12);
    assert.ok(Math.abs(cMin.value.point.totalConfusion - 0.2436) < 1e-12);
    assert.ok(Math.abs(c1.value.point.totalConfusion - 0.58) < 1e-12);
  }
});

test('Vetor das 8 dimensões não zera desconhecidos nem agrega sem contrato válido', () => {
  const noContract = evaluateConfusionDimensions8(INITIAL_CONFUSION_DIMENSIONS_8);
  assert.equal(noContract.ok, true);
  if (noContract.ok) {
    assert.equal(noContract.value.aggregateScore, null);
    assert.equal(noContract.value.aggregationStatus, 'NAO_AGREGADO_POR_PADRAO');
    assert.equal(noContract.value.unverifiedIds.length, 7);
  }

  const uniformWeights = {
    semantica: 0.125,
    ontologica: 0.125,
    instrumental: 0.125,
    estatistica: 0.125,
    classificatoria: 0.125,
    causal: 0.125,
    temporal: 0.125,
    epistemologica: 0.125,
  };
  const blockedMissing = evaluateConfusionDimensions8(INITIAL_CONFUSION_DIMENSIONS_8, {
    declared: true,
    normalized: true,
    weights: uniformWeights,
  });
  assert.equal(blockedMissing.ok, true);
  if (blockedMissing.ok) {
    assert.equal(blockedMissing.value.aggregateScore, null);
    assert.equal(blockedMissing.value.aggregationStatus, 'BLOQUEADO_DIMENSAO_AUSENTE');
  }
});

test('Série PICS calcula +70,27% e protocolo de ablação permanece NÃO_PROCESSADO sem dados reais', () => {
  const pics = evaluatePicsSeries([
    { year: 2022, procedures: 4203243 },
    { year: 2023, procedures: 5795791 },
    { year: 2024, procedures: 7156703 },
  ]);
  assert.equal(pics.ok, true);
  if (pics.ok) {
    assert.equal(pics.value.cumulativeGrowthPct.toFixed(2), '70.27');
  }

  const gate = evaluateAblationProtocolGate({
    baselineName: 'MAD + Z-score',
    datasetName: 'Conjunto exploratório',
    originReference: 'Auditoria independente',
    trainEndDate: '2023-12-31',
    testStartDate: '2024-01-01',
    externalSetName: 'Holdout UF B',
    parametersSummary: 'tau=0.42',
    wFP: 1,
    wFN: 5,
    prespecifiedBenefitMargin: 0.05,
    independentRealDataAttached: false,
  });
  assert.equal(gate.operationalStatus, 'NÃO_PROCESSADO');
  assert.equal(gate.leakageCheckPassed, true);

  const leakGate = evaluateAblationProtocolGate({
    baselineName: 'MAD',
    datasetName: 'Dataset',
    originReference: 'Ref',
    trainEndDate: '2024-06-01',
    testStartDate: '2024-01-01',
    externalSetName: 'Holdout',
    parametersSummary: 'tau=0.5',
    wFP: 1,
    wFN: 1,
    prespecifiedBenefitMargin: 0.05,
    independentRealDataAttached: false,
  });
  assert.equal(leakGate.operationalStatus, 'BLOQUEADO_VAZAMENTO_OU_CONTRATO');
  assert.equal(leakGate.leakageCheckPassed, false);

  // Métricas binárias + denominador zero indefinido + multiclasse
  const binZeroPred = evaluateAblationBinaryMetrics({ tp: 0, fp: 0, tn: 10, fn: 5, wFP: 1, wFN: 2 });
  assert.equal(binZeroPred.ok, true);
  if (binZeroPred.ok) {
    assert.equal(binZeroPred.value.precision, null);
    assert.equal(binZeroPred.value.recall, 0);
  }

  const mc = evaluateMulticlassConfusion(
    [
      [8, 1, 1],
      [2, 7, 1],
      [0, 1, 9],
    ],
    ['Regular', 'Instrumental', 'Estrutural'],
    'macro'
  );
  assert.equal(mc.ok, true);
  if (mc.ok) {
    assert.equal(mc.value.n, 30);
    assert.ok(Math.abs(mc.value.overallConfusionC - 6 / 30) < 1e-12);
  }
});
