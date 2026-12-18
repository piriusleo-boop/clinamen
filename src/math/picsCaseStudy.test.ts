import test from 'node:test';
import assert from 'node:assert/strict';
import {
  authorizeSemanticOperation,
  createInitialPicsDependencyLedger,
  evaluateCaptureSensitivityBounds,
  evaluateCareComposition2024,
  evaluateExactExponentialTest,
  evaluateFiveEquivalentWorlds,
  evaluateFlowConservation,
  evaluateMarginsDecomposition,
  evaluateMetamatrixCellOperation,
  evaluateModalityAggregation,
  evaluateMultiplicativeRatioDecomposition,
  evaluateMunicipalNetBalance,
  evaluateObservationModel,
  evaluatePicsCausalEligibility,
  evaluatePicsGrowthMetrics,
  evaluateVersionDivergence,
  invalidateDependentNodes,
  recomputeAllInvalidatedNodes,
  type SemanticOperand,
} from './picsCaseStudyMath';
import {
  CHAIN_A_NODES_12,
  CHAIN_B_NODES_12,
  COMPETING_HYPOTHESES_H01_H13,
  INDICATOR_PRODUCTION_STATIONS_8,
  PICS_19_CONCEPTS_REGISTRY,
  PICS_APS_MODALITIES_2024,
  PICS_BOOKS_ARTICULATION_6,
  PICS_CARE_COMPOSITION_2024,
  PICS_CAUSAL_DAG_NODES_14,
  PICS_EMPIRICAL_INDICATORS_5,
  PICS_MANDATORY_CONCLUSION_5,
  PICS_METAMATRIX_MM01_MM24,
  PICS_PRELIMINARY_SERIES_2017_2023,
  PICS_VERSION_COMPARISONS_4,
} from '../data/picsCaseStudyData';
import {
  PICS_MODULES_25,
  PICS_ORCHESTRATION_MANIFEST_25,
} from '../data/picsModulesAndManifestData';
import {
  serializePicsCaseStudyJsonExport,
  serializePicsCaseStudyMarkdownExport,
  serializePicsManifestCsvExport,
} from '../utils/exportAndSecurity';
import { buildSafeCsv } from './lvcretivsMath';

test('§24.01 & §24.02 — Núcleo empírico (5 indicadores), incrementos BigInt exatos, CAGR e identidade multiplicativa', () => {
  assert.equal(PICS_EMPIRICAL_INDICATORS_5.length, 5);
  const proc = PICS_EMPIRICAL_INDICATORS_5[0];
  const res = evaluatePicsGrowthMetrics(proc.v2022, proc.v2023, proc.v2024);
  assert.equal(res.status, 'VALIDO');
  assert.ok(res.value);
  assert.equal(res.value.delta22to23, 1592548n);
  assert.equal(res.value.delta23to24, 1360912n);
  assert.equal(res.value.delta22to24, 2953460n);
  assert.ok(Math.abs(res.value.g22to24Pct - 70.26622063011822) < 1e-9);
  assert.ok(Math.abs(res.value.cagr22to24Pct - (Math.sqrt(7156703 / 4203243) - 1) * 100) < 1e-12);
  assert.ok(Math.abs(res.value.cagr22to24Pct - 30.48609911792068) < 1e-9);
  assert.equal(res.value.multiplicativeIdentityHolds, true);

  // Demais 4 indicadores
  const part = evaluatePicsGrowthMetrics(4909576n, 7287950n, 9006182n);
  const eq = evaluatePicsGrowthMetrics(19173n, 21403n, 23883n);
  const est = evaluatePicsGrowthMetrics(17947n, 18970n, 20941n);
  const mun = evaluatePicsGrowthMetrics(4659n, 4640n, 4675n);
  assert.ok(Math.abs((part.value?.g22to24Pct ?? 0) - 83.44113626105391) < 1e-6);
  assert.ok(Math.abs((eq.value?.g22to24Pct ?? 0) - 24.565795650133) < 1e-6);
  assert.ok(Math.abs((est.value?.g22to24Pct ?? 0) - 16.68245389201538) < 1e-6);
  assert.ok(Math.abs((mun.value?.g22to24Pct ?? 0) - 0.34342133505044) < 1e-6);
});

test('§24.03 — Teste exponencial exato em BigInt: R_2023² − R_2022 × R_2024 = 3.509.831.527.852', () => {
  const exp = evaluateExactExponentialTest(4203243n, 5795791n, 7156703n);
  assert.equal(exp.status, 'VALIDO');
  assert.ok(exp.value);
  assert.equal(exp.value.exactGeometricResidual, 3509831527852n);
  assert.equal(exp.value.isExactExponential, false);
  assert.equal(exp.value.endpointCurve.length, 3);
});

test('§24.04 — Divergências de versão (trilhas independentes, soma 21.845.745 e 4 diffs exatos)', () => {
  const div = evaluateVersionDivergence(PICS_PRELIMINARY_SERIES_2017_2023, PICS_VERSION_COMPARISONS_4);
  assert.equal(div.status, 'VALIDO');
  assert.ok(div.value);
  assert.equal(div.value.preliminarySum2017to2023, 21845745n);
  assert.deepEqual(
    div.value.diffs.map((d) => d.difference),
    [493n, 75164n, 487n, 99956n]
  );
  assert.equal(div.value.silentConcatenationBlocked, true);
});

test('§24.05 — Composição APS+MAC 2024 e preservação sem correção da divergência de 30.247 participantes', () => {
  const care = evaluateCareComposition2024(
    PICS_CARE_COMPOSITION_2024.apsProcedures,
    PICS_CARE_COMPOSITION_2024.macProcedures,
    PICS_CARE_COMPOSITION_2024.chartApsParticipants,
    PICS_CARE_COMPOSITION_2024.chartMacParticipants,
    PICS_CARE_COMPOSITION_2024.nationalTableParticipants
  );
  assert.equal(care.status, 'VALIDO');
  assert.ok(care.value);
  assert.equal(care.value.totalProcedures, 7156703n);
  assert.equal(care.value.chartParticipantsSum, 9036429n);
  assert.equal(care.value.participantsDivergence, 30247n);
  assert.equal(care.value.historicalBaseReconstructionBlocked, true);
});

test('§24.06 — Modalidades APS 2024: bloqueia soma heterogênea e permite subtotal homogêneo', () => {
  assert.equal(PICS_APS_MODALITIES_2024.length, 6);
  const blocked = evaluateModalityAggregation(PICS_APS_MODALITIES_2024, ['MOD-AURIC', 'MOD-YOGA']);
  assert.equal(blocked.status, 'BLOQUEADO_SEMANTICO');
  assert.equal(blocked.value?.totalSelected, null);

  const validAtend = evaluateModalityAggregation(PICS_APS_MODALITIES_2024, ['MOD-AURIC', 'MOD-AROMA']);
  assert.equal(validAtend.status, 'VALIDO');
  assert.equal(validAtend.value?.totalSelected, 929920n + 106077n);
});

test('§24.07 & §24.08 — 19 conceitos, registro positivo (§21) e preservação estrita NULL ≠ 0', () => {
  assert.equal(PICS_19_CONCEPTS_REGISTRY.length, 19);

  const proc24: SemanticOperand = {
    label: 'Proc APS+MAC 2024',
    concept: 'procedimento',
    unit: 'procedimentos',
    universe: 'APS+MAC_NACIONAL',
    version: 'MS_2022_2024',
    granularity: 'agregado_anual',
    value: 7156703n,
  };
  const eqAps24: SemanticOperand = {
    label: 'Equipes APS 2024',
    concept: 'oferta',
    unit: 'equipes_aps',
    universe: 'APS_NACIONAL',
    version: 'MS_2022_2024',
    granularity: 'unidade_aps',
    value: 23883n,
  };
  const nullOperand: SemanticOperand = { ...proc24, value: null };

  // Bloqueia razão entre universos incompatíveis (APS+MAC / APS)
  const crossUniverse = authorizeSemanticOperation('RATIO', proc24, eqAps24);
  assert.equal(crossUniverse.authorized, false);
  assert.equal(crossUniverse.status, 'BLOQUEADO_SEMANTICO');

  // Bloqueia soma direta de taxas
  const directRateAdd = authorizeSemanticOperation('RATE_DIRECT_ADD', proc24, proc24);
  assert.equal(directRateAdd.authorized, false);

  // Preserva NULL ≠ 0
  const nullCheck = authorizeSemanticOperation('SUM', proc24, nullOperand);
  assert.equal(nullCheck.authorized, false);
  assert.equal(nullCheck.status, 'INSUFICIENTE');

  const nullGrowth = evaluatePicsGrowthMetrics(4203243n, null, 7156703n);
  assert.equal(nullGrowth.status, 'INSUFICIENTE');
  assert.equal(nullGrowth.value, null);
});

test('§24.09 & §24.10 — Cadeias Fenomenológicas A/B (12+12 nós × 10 campos) e 8 Estações SUS', () => {
  assert.equal(CHAIN_A_NODES_12.length, 12);
  assert.equal(CHAIN_B_NODES_12.length, 12);
  assert.equal(INDICATOR_PRODUCTION_STATIONS_8.length, 8);
  for (const n of [...CHAIN_A_NODES_12, ...CHAIN_B_NODES_12]) {
    assert.ok(n.entrada && n.processo && n.saida && n.instrumento && n.correspondenciaLucreciana);
  }
});

test('§24.11 & §24.12 — Modelo de observação R = N·d·a·f·c + b e 5 Mundos Equivalentes W1–W5 (todos 100 → 170)', () => {
  const domainErr = evaluateObservationModel({ N: 1000, d: 1.5, a: 0.5, f: 2, c: 1, b: 0 });
  assert.equal(domainErr.status, 'ERRO_DOMINIO');

  const worlds = evaluateFiveEquivalentWorlds();
  assert.equal(worlds.length, 5);
  for (const w of worlds) {
    assert.equal(w.matches100to170, true, `${w.id} deve gerar R: 100 → 170`);
  }
  const w5 = worlds.find((w) => w.id === 'W5');
  assert.ok(w5 && Math.abs(w5.eGrowthPct - -15) < 1e-9);

  // Decomposição multiplicativa bloqueia quando b > 0
  const bNonZero = evaluateMultiplicativeRatioDecomposition(
    { N: 1000, d: 0.1, a: 0.5, f: 2, c: 1, b: 5 },
    { N: 1000, d: 0.17, a: 0.5, f: 2, c: 1, b: 0 }
  );
  assert.equal(bNonZero.status, 'BLOQUEADO_SEMANTICO');
});

test('§24.13 & §24.14 — Sensibilidade à captura [0,85; 3,4] (−15% a +240%) e 13 Hipóteses H01–H13', () => {
  const bounds = evaluateCaptureSensitivityBounds(1.7, 0.5, 1.0);
  assert.equal(bounds.status, 'VALIDO');
  assert.ok(bounds.value);
  assert.ok(Math.abs(bounds.value.lowerBoundRatio - 0.85) < 1e-9);
  assert.ok(Math.abs(bounds.value.upperBoundRatio - 3.4) < 1e-9);
  assert.equal(bounds.value.admitsRealDecline, true);

  // Domínio inválido c_min > c_max ou c_min <= 0 bloqueado
  assert.equal(evaluateCaptureSensitivityBounds(1.7, 0.8, 0.5).status, 'ERRO_DOMINIO');
  assert.equal(evaluateCaptureSensitivityBounds(1.7, 0, 1).status, 'ERRO_DOMINIO');

  assert.equal(COMPETING_HYPOTHESES_H01_H13.length, 13);
});

test('§24.15 & §24.16 — Margens extensiva/intensiva, saldo municipal +16 e conservação de fluxo Q(t+1)', () => {
  // Bloqueio empírico sem IDs
  assert.equal(evaluateMarginsDecomposition(null).status, 'INSUFICIENTE');

  // Identidade exata em painel sintético
  const syntheticMargins = evaluateMarginsDecomposition([
    { unitId: 'U1', r2022: 100n, r2024: 150n },
    { unitId: 'U2', r2022: null, r2024: 80n },
    { unitId: 'U3', r2022: 40n, r2024: null },
  ]);
  assert.equal(syntheticMargins.status, 'VALIDO');
  assert.equal(syntheticMargins.value?.identityExactMatch, true);
  assert.equal(syntheticMargins.value?.netDeltaR, 90n);

  // Balanço municipal +16
  const munBal = evaluateMunicipalNetBalance(4659n, 4675n, 250n);
  assert.equal(munBal.status, 'VALIDO');
  assert.equal(munBal.value?.netBalance, 16n);
  assert.equal(munBal.value?.syntheticEntrants, 266n);
  assert.equal(munBal.value?.identityHolds, true);

  // Conservação de fluxo Q(t+1) homogênea vs heterogênea bloqueada
  const flowOk = evaluateFlowConservation({
    qUnit: 'solicitacoes_fila',
    dUnit: 'solicitacoes_fila',
    yUnit: 'solicitacoes_fila',
    xUnit: 'solicitacoes_fila',
    Q_t: 500n,
    D_t: 320n,
    Y_t: 210n,
    X_t: 60n,
  });
  assert.equal(flowOk.status, 'VALIDO');
  assert.equal(flowOk.value?.Q_next, 550n);

  const flowBlocked = evaluateFlowConservation({
    qUnit: 'solicitacoes_fila',
    dUnit: 'solicitacoes_fila',
    yUnit: 'procedimentos',
    xUnit: 'solicitacoes_fila',
    Q_t: 500n,
    D_t: 320n,
    Y_t: 210n,
    X_t: 60n,
  });
  assert.equal(flowBlocked.status, 'BLOQUEADO_SEMANTICO');
});

test('§24.17, §24.18, §24.19 & §24.20 — Gate causal, DAG 14 nós, MM01–MM24 tipada e 6 Livros', () => {
  assert.equal(PICS_CAUSAL_DAG_NODES_14.length, 14);
  const gate = evaluatePicsCausalEligibility({
    annualTotalsCount: 3,
    hasUnitLevelPanel: false,
    hasExplicitPolicyInterventionDate: false,
    hasUnexposedOrStaggeredComparator: false,
    hasPreTreatmentTrends: false,
    hasDenominatorPopulation: false,
    hasCaptureAudit: false,
    hasOutcomeDistinctFromUtilization: false,
  });
  assert.equal(gate.status, 'BLOQUEADO_SEMANTICO');
  assert.equal(gate.value?.causalInferenceAuthorized, false);

  // Metamatriz MM01–MM24 tipada e bloqueio entre tipos incompatíveis e lacunas documentais
  assert.equal(PICS_METAMATRIX_MM01_MM24.length, 24);
  assert.equal(evaluateMetamatrixCellOperation('contagem', 'hipotese', 'SOMAR').status, 'BLOQUEADO_SEMANTICO');
  assert.equal(evaluateMetamatrixCellOperation('predicado', 'gate', 'CONJUGAR_LOGICO').status, 'VALIDO');
  assert.equal(evaluateMetamatrixCellOperation('contagem', 'contagem', 'SOMAR', false).status, 'INSUFICIENTE');

  // 6 Livros articulados
  assert.equal(PICS_BOOKS_ARTICULATION_6.length, 6);
});

test('§24.21–§24.24 — 24 Módulos + ETAPA25 (18 campos), Invalidação reativa, Manifesto §23, Conclusão §25 e CSV seguro', () => {
  assert.equal(PICS_MODULES_25.length, 25);
  assert.equal(PICS_ORCHESTRATION_MANIFEST_25.length, 25);
  assert.equal(PICS_MANDATORY_CONCLUSION_5.length, 5);
  assert.equal(PICS_MODULES_25[0].id, 'MOD01');
  assert.equal(PICS_MODULES_25[24].id, 'ETAPA25');

  // Invalidação reativa de derivados (§22)
  const initial = createInitialPicsDependencyLedger();
  const invalidated = invalidateDependentNodes(initial, 'capture_assumptions');
  assert.equal(invalidated.revision, 2);
  const capNode = invalidated.nodes.find((n) => n.nodeId === 'capture-bounds');
  assert.equal(capNode?.status, 'INVALIDADO_AGUARDANDO_RECALCULO');
  const recomputed = recomputeAllInvalidatedNodes(invalidated);
  assert.equal(recomputed.nodes.every((n) => n.status === 'ATUALIZADO'), true);

  // Exportações JSON, MD e CSV sanitizado (sem formula injection)
  const jsonExport = JSON.parse(serializePicsCaseStudyJsonExport());
  assert.equal(jsonExport.releaseAllowedGlobal, false);
  assert.equal(jsonExport.humanReviewRequired, true);
  assert.equal(jsonExport.modules25.length, 25);

  const mdExport = serializePicsCaseStudyMarkdownExport();
  assert.ok(mdExport.includes('ESTUDO DE CASO — PICS'));
  assert.ok(mdExport.includes('ETAPA25'));

  const csvExport = serializePicsManifestCsvExport();
  assert.ok(csvExport.includes('MOD01') && csvExport.includes('ETAPA25'));

  const evilCsv = buildSafeCsv(['col'], [['=CMD()'], ['+1+1'], ['-2'], ['@SUM(A1)']]);
  assert.ok(evilCsv.includes("'=CMD()"));
  assert.ok(evilCsv.includes("'+1+1"));
  assert.ok(evilCsv.includes("'-2"));
  assert.ok(evilCsv.includes("'@SUM(A1)"));
});
