import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateDagPaths,
  getDagApplicableControls,
  evaluateTruthmodeOckhamGate,
  evaluateChecklistProgress,
  searchCorpusIndexPaginated,
  type StructuredClaimRecord,
  type DagPresetId,
} from './causalDagAndGate.ts';

// ---------------------------------------------------------------------------
// 1. Testes Exaustivos de DAGs Causais (15.1)
// ---------------------------------------------------------------------------

test('DAG confounding: relata todas as violações simultâneas sem ocultar porta dos fundos Z', () => {
  const allThree = evaluateDagPaths({ preset: 'confounding', condZ: false, condM: true, condK: true });
  assert.equal(allThree.identificationState, 'MÚLTIPLAS_VIOLAÇÕES_SIMULTÂNEAS');
  assert.equal(allThree.epistemicState, 'CONFLITANTE');
  const codes = allThree.simultaneousIssues.map((i) => i.code);
  assert.deepEqual(codes, ['BACKDOOR_Z_OPEN', 'MEDIATOR_M_CONDITIONED', 'COLLIDER_K_CONDITIONED']);
  assert.ok(allThree.cdeDefinitionNote?.includes('CDE(m) = E[Y(1, m) − Y(0, m)]'));

  const zAndM = evaluateDagPaths({ preset: 'confounding', condZ: false, condM: true, condK: false });
  assert.deepEqual(
    zAndM.simultaneousIssues.map((i) => i.code),
    ['BACKDOOR_Z_OPEN', 'MEDIATOR_M_CONDITIONED']
  );

  const identified = evaluateDagPaths({ preset: 'confounding', condZ: true, condM: false, condK: false });
  assert.equal(identified.identificationState, 'IDENTIFICÁVEL');
  assert.equal(identified.identificationLabel, 'IDENTIFICÁVEL (sob o DAG e hipóteses declarados)');
  assert.equal(identified.epistemicState, 'CALCULADO');
  assert.equal(identified.simultaneousIssues.length, 0);
});

test('DAG nunca retorna ESTIMADO em nenhuma combinação dos 4 presets e desabilita U latente sempre', () => {
  const presets: DagPresetId[] = ['confounding', 'mediation', 'collider', 'unobserved'];
  for (const preset of presets) {
    const app = getDagApplicableControls(preset);
    assert.equal(app.condU, false);
    for (const condZ of [false, true]) {
      for (const condM of [false, true]) {
        for (const condK of [false, true]) {
          const res = evaluateDagPaths({ preset, condZ, condM, condK, condU: true });
          assert.notEqual(res.epistemicState as string, 'ESTIMADO');
          assert.ok(res.numericalEstimationStatus.includes('NÃO_EXECUTADA'));
          if (preset === 'unobserved') {
            assert.ok(res.simultaneousIssues.some((i) => i.code === 'LATENT_U_OPEN'));
          }
        }
      }
    }
  }
});

test('DAG collider e mediation reportam controles inaplicáveis corretamente e não afirmam independência marginal', () => {
  const colApp = getDagApplicableControls('collider');
  assert.equal(colApp.condZ, false);
  assert.equal(colApp.condM, false);
  assert.equal(colApp.condK, true);

  const colClean = evaluateDagPaths({ preset: 'collider', condZ: true, condM: true, condK: false });
  assert.equal(colClean.identificationState, 'IDENTIFICÁVEL');
  const colPath = colClean.paths.find((p) => p.kind === 'colisor');
  assert.ok(colPath?.explanation.includes('não implica independência marginal'));

  const medBoth = evaluateDagPaths({ preset: 'mediation', condZ: false, condM: true, condK: true });
  assert.deepEqual(
    medBoth.simultaneousIssues.map((i) => i.code),
    ['BACKDOOR_Z_OPEN', 'MEDIATOR_M_CONDITIONED']
  );
});

// ---------------------------------------------------------------------------
// 2. Testes do Portão Estruturado TRUTHMODE OCKHAM v3.0 & RAZOR_GATE (15.2)
// ---------------------------------------------------------------------------

function makeValidEmpiricalRecord(): StructuredClaimRecord {
  return {
    claimId: 'TEST-01',
    claimCategory: 'EMPÍRICO',
    statement: 'A taxa caiu de 12% para 9% no estrato ajustado.',
    referent: 'Taxa anual de internações no estrato Z=1',
    scope: 'Município A, 2022–2024',
    requestedTargetState: 'OBSERVADO',
    sourceAccessLevel: 'ABERTA_SUFICIENTE',
    accessAttempted: true,
    accessFailureReason: '',
    sourceId: 'DOC-A',
    sourceVersion: 'sha256-abc',
    excerpt: 'Estrato Z=1: 12,0% (2022) para 9,0% (2024).',
    locator: 'doc_a.md · L42',
    entailmentVerified: true,
    corroborationRequirement: 'FONTE_ÚNICA_LIMITADA',
    corroborationStatus: 'FONTE_ÚNICA',
    hasUnresolvedConflict: false,
    assumptions: ['Registro homogêneo'],
    dependencies: [],
    falsifier: 'Divergência nos microdados primários oficiais.',
    falsifierSearchStatus: 'EXECUTADA_SEM_REFUTAÇÃO',
    formalProofOrDerivation: '',
    philologicalWitness: '',
    normativeCriterion: '',
    alternativeHypothesis: 'Mudança de protocolo hospitalar.',
    razorComparison: {
      hasSimplerCandidate: false,
      sameScopeAndTarget: false,
      simplerExplanatoryAdequacy: false,
      simplerPerformanceEquivalentOrBetter: false,
      assumptionsRemoved: '',
      relevantLosses: '',
    },
    consequentialDecision: false,
  };
}

test('Portão OCKHAM: fonte aberta sem entailment verificado é bloqueada', () => {
  const rec = makeValidEmpiricalRecord();
  rec.entailmentVerified = false;
  const v = evaluateTruthmodeOckhamGate(rec);
  assert.equal(v.releaseAllowed, false);
  assert.ok(v.issueCodes.includes('UNVERIFIED_ENTAILMENT'));
  assert.equal(v.effectiveState, 'INSUFICIENTE');
  assert.equal(v.requestedStateHonored, false);
});

test('Portão OCKHAM: múltiplas fontes independentes exigidas bloqueiam fonte única ou fontes dependentes', () => {
  const rec = makeValidEmpiricalRecord();
  rec.corroborationRequirement = 'MÚLTIPLAS_FONTES_INDEPENDENTES';
  rec.corroborationStatus = 'MÚLTIPLAS_FONTES_DEPENDENTES';
  const v = evaluateTruthmodeOckhamGate(rec);
  assert.equal(v.releaseAllowed, false);
  assert.ok(v.issueCodes.includes('DEPENDENT_SOURCES_ONLY'));

  rec.corroborationStatus = 'CORROBORAÇÃO_NÃO_AVALIADA';
  const v2 = evaluateTruthmodeOckhamGate(rec);
  assert.equal(v2.releaseAllowed, false);
  assert.ok(v2.issueCodes.includes('INDEPENDENCE_UNVERIFIED'));

  rec.corroborationStatus = 'MÚLTIPLAS_FONTES_INDEPENDENTES';
  const v3 = evaluateTruthmodeOckhamGate(rec);
  assert.equal(v3.releaseAllowed, true);
  assert.equal(v3.effectiveState, 'OBSERVADO');
});

test('Portão OCKHAM: separa SOURCE_NOT_OPENED (NÃO_PROCESSADO) de INACESSÍVEL (ACESSO_INDISPONÍVEL)', () => {
  const recNotOpened = makeValidEmpiricalRecord();
  recNotOpened.sourceAccessLevel = 'NÃO_ACESSADA';
  recNotOpened.accessAttempted = false;
  const v1 = evaluateTruthmodeOckhamGate(recNotOpened);
  assert.equal(v1.releaseAllowed, false);
  assert.equal(v1.operationalStatus, 'NÃO_PROCESSADO');
  assert.ok(v1.issueCodes.includes('SOURCE_NOT_OPENED'));

  const recInacc = makeValidEmpiricalRecord();
  recInacc.sourceAccessLevel = 'INACESSÍVEL';
  recInacc.accessAttempted = true;
  recInacc.accessFailureReason = 'HTTP 403 / paywall';
  const v2 = evaluateTruthmodeOckhamGate(recInacc);
  assert.equal(v2.releaseAllowed, false);
  assert.equal(v2.operationalStatus, 'ACESSO_INDISPONÍVEL');
  assert.ok(v2.issueCodes.includes('SOURCE_INACCESSIBLE'));
});

test('Portão OCKHAM: identidade matemática aceita prova formal sem exigir falseador empírico', () => {
  const rec = makeValidEmpiricalRecord();
  rec.claimCategory = 'MATEMÁTICO';
  rec.requestedTargetState = 'CALCULADO';
  rec.falsifier = '';
  rec.falsifierSearchStatus = 'NÃO_EXECUTADA';
  rec.alternativeHypothesis = '';
  rec.formalProofOrDerivation = 'Derivação exata de H(X) - H(X|Y) verificada por node:test.';
  const v = evaluateTruthmodeOckhamGate(rec);
  assert.equal(v.releaseAllowed, true);
  assert.equal(v.effectiveState, 'CALCULADO');
  assert.equal(v.operationalStatus, 'PROCESSADO');
});

test('Portão OCKHAM: empírico sem busca de falseador, conflito não resolvido, dependência e decisão consequencial', () => {
  const recUnsearched = makeValidEmpiricalRecord();
  recUnsearched.falsifierSearchStatus = 'NÃO_EXECUTADA';
  const v1 = evaluateTruthmodeOckhamGate(recUnsearched);
  assert.equal(v1.releaseAllowed, false);
  assert.equal(v1.effectiveState, 'NÃO_VERIFICADO');
  assert.ok(v1.issueCodes.includes('FALSIFIER_SEARCH_NOT_RUN'));

  const recConflict = makeValidEmpiricalRecord();
  recConflict.hasUnresolvedConflict = true;
  const v2 = evaluateTruthmodeOckhamGate(recConflict);
  assert.equal(v2.releaseAllowed, false);
  assert.equal(v2.effectiveState, 'CONFLITANTE');

  const recDep = makeValidEmpiricalRecord();
  recDep.dependencies = [{ claimId: 'C09', status: 'BLOQUEADA' }];
  const v3 = evaluateTruthmodeOckhamGate(recDep);
  assert.equal(v3.releaseAllowed, false);
  assert.equal(v3.blockedByDependenciesOnly, true);

  const recDecision = makeValidEmpiricalRecord();
  recDecision.consequentialDecision = true;
  const v4 = evaluateTruthmodeOckhamGate(recDecision);
  assert.equal(v4.humanReviewRequired, true);
  assert.equal(v4.releaseAllowed, false);
  assert.ok(v4.issueCodes.includes('HUMAN_REVIEW_REQUIRED'));
});

test('RAZOR_GATE: não recomenda simplificar quando há perda relevante; recomenda quando há equivalência sem perda', () => {
  const recLoss = makeValidEmpiricalRecord();
  recLoss.razorComparison = {
    hasSimplerCandidate: true,
    sameScopeAndTarget: true,
    simplerExplanatoryAdequacy: true,
    simplerPerformanceEquivalentOrBetter: true,
    assumptionsRemoved: 'Remove confundidor Z',
    relevantLosses: 'Perde identificação causal de porta dos fundos.',
  };
  const vLoss = evaluateTruthmodeOckhamGate(recLoss);
  assert.equal(vLoss.razorGateVerdict, 'NÃO_SIMPLIFICAR_POR_PERDA_RELEVANTE');

  const recSimpler = makeValidEmpiricalRecord();
  recSimpler.razorComparison = {
    hasSimplerCandidate: true,
    sameScopeAndTarget: true,
    simplerExplanatoryAdequacy: true,
    simplerPerformanceEquivalentOrBetter: true,
    assumptionsRemoved: 'Remove termo redundante sem ganho preditivo',
    relevantLosses: '',
  };
  const vSimpler = evaluateTruthmodeOckhamGate(recSimpler);
  assert.equal(vSimpler.razorGateVerdict, 'PREFERIR_MAIS_SIMPLES');
  assert.ok(vSimpler.issueCodes.includes('OCKHAM_PARSIMONY_PREFER_SIMPLER'));
});

test('Checklist 12 passos distingue PREENCHIDO de validação científica', () => {
  const full = evaluateChecklistProgress(Array(12).fill(true));
  assert.equal(full.readinessStatus, 'PREENCHIDO_SEM_VALIDAÇÃO_EXTERNA');
  assert.ok(full.statusLabel.includes('PREENCHIDO'));
  assert.ok(full.statusLabel.includes('não equivale a validação'));
});

test('Busca paginada não trunca silenciosamente em 30 itens e preserva acentos na exibição', () => {
  const entries = Array.from({ length: 45 }, (_, i) => ({
    id: `E-${String(i + 1).padStart(2, '0')}`,
    title: `Seção de Confundimento e Clinâmen #${i + 1}`,
    category: 'Corpus',
    origin: `arquivo.md · L${i + 1}`,
    keywords: 'confundimento clinamen simulacra',
    summary: `Resumo acentuado sobre terapêutica epistêmica item ${i + 1}.`,
    hashTarget: '#cap-2',
  }));

  const p1 = searchCorpusIndexPaginated(entries, 'clinamen', 1, 20);
  assert.equal(p1.total, 45);
  assert.equal(p1.totalPages, 3);
  assert.equal(p1.items.length, 20);
  assert.ok(p1.items[0].title.includes('Clinâmen')); // acento preservado na exibição

  const p3 = searchCorpusIndexPaginated(entries, 'clinamen', 3, 20);
  assert.equal(p3.page, 3);
  assert.equal(p3.items.length, 5);
});
