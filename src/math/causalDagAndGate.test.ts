import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateDagPaths,
  evaluateTruthmodeOckhamGate,
  evaluateChecklistProgress,
  searchCorpusIndex,
  type SearchableEntry,
} from './causalDagAndGate.ts';

test('DAG confounding: sem Z fica CONFUNDIDO_ABERTO; com Z vira IDENTIFICÁVEL; com K vira VIÉS_DE_COLISOR', () => {
  const open = evaluateDagPaths({ preset: 'confounding', condZ: false, condM: false, condK: false, condU: false });
  assert.equal(open.identificationState, 'CONFUNDIDO_ABERTO');
  assert.equal(open.epistemicState, 'INSUFICIENTE');

  const identified = evaluateDagPaths({ preset: 'confounding', condZ: true, condM: false, condK: false, condU: false });
  assert.equal(identified.identificationState, 'IDENTIFICÁVEL');
  assert.equal(identified.epistemicState, 'CALCULADO');

  const colliderBias = evaluateDagPaths({ preset: 'confounding', condZ: true, condM: false, condK: true, condU: false });
  assert.equal(colliderBias.identificationState, 'VIÉS_DE_COLISOR');
  assert.equal(colliderBias.epistemicState, 'CONFLITANTE');
});

test('DAG não observado U permanece fail-closed INSUFICIENTE mesmo ajustando Z', () => {
  const lat = evaluateDagPaths({ preset: 'unobserved', condZ: true, condM: false, condK: false, condU: false });
  assert.equal(lat.identificationState, 'BLOQUEADO_NÃO_OBSERVADO');
  assert.equal(lat.epistemicState, 'INSUFICIENTE');
});

test('TRUTHMODE OCKHAM Gate bloqueia publicação se fonte não aberta ou falseador ausente', () => {
  const blockedSource = evaluateTruthmodeOckhamGate({
    claimId: 'C_TEST_1',
    claimText: 'Taxa caiu 20%.',
    proposedState: 'OBSERVADO',
    sourceOpened: false,
    hasExactLocator: true,
    independenceTested: true,
    falsifier: 'Dados brutos mostrarem aumento.',
    alternativeHypothesis: 'Subnotificação sazonal.',
    assumptionsCount: 1,
    simplerAlternativeAvailable: false,
  });
  assert.equal(blockedSource.releaseAllowed, false);
  assert.equal(blockedSource.effectiveState, 'NÃO_VERIFICADO');
  assert.ok(blockedSource.issueCodes.includes('SOURCE_NOT_OPENED'));

  const blockedFalsifier = evaluateTruthmodeOckhamGate({
    claimId: 'C_TEST_2',
    claimText: 'Política causou redução de internações.',
    proposedState: 'CALCULADO',
    sourceOpened: true,
    hasExactLocator: true,
    independenceTested: true,
    falsifier: '   ',
    alternativeHypothesis: 'Tendência prévia.',
    assumptionsCount: 2,
    simplerAlternativeAvailable: false,
  });
  assert.equal(blockedFalsifier.releaseAllowed, false);
  assert.equal(blockedFalsifier.effectiveState, 'INSUFICIENTE');
  assert.ok(blockedFalsifier.issueCodes.includes('FALSIFIER_MISSING'));

  const allowed = evaluateTruthmodeOckhamGate({
    claimId: 'C_TEST_3',
    claimText: 'Série PICS cresceu 70,27% entre 2022 e 2024.',
    proposedState: 'CALCULADO',
    sourceOpened: true,
    hasExactLocator: true,
    independenceTested: false,
    falsifier: 'Revisão dos microdados oficiais do SUS divergir de 4.203.243 ou 7.156.703.',
    alternativeHypothesis: 'Expansão de registro/codificação administrativa sem aumento real de oferta.',
    assumptionsCount: 3,
    simplerAlternativeAvailable: true,
  });
  assert.equal(allowed.releaseAllowed, true);
  assert.equal(allowed.effectiveState, 'CALCULADO');
  assert.ok(allowed.issueCodes.includes('OCKHAM_PARSIMONY_ALERT'));
});

test('Checklist evaluator contabiliza itens faltantes e bloqueia prontidão parcial', () => {
  const partial = evaluateChecklistProgress([true, false, true, false]);
  assert.equal(partial.completedCount, 2);
  assert.equal(partial.readinessStatus, 'INCOMPLETO_FAIL_CLOSED');
  assert.deepEqual(partial.missingIndices, [2, 4]);

  const full = evaluateChecklistProgress([true, true, true]);
  assert.equal(full.readinessStatus, 'PRONTO_CONDICIONAL');
  assert.equal(full.missingIndices.length, 0);
});

test('Busca determinística normaliza acentos e trata entrada potencialmente maliciosa como texto literal', () => {
  const entries: SearchableEntry[] = [
    {
      id: 'II.05',
      title: 'O clinamen dos átomos',
      category: 'Livro II',
      keywords: 'declínio variação aleatoriedade',
      summary: 'Desvio mínimo evita determinismo rígido.',
      hashTarget: '#livro-II-05',
    },
    {
      id: 'cap-4',
      title: 'Inferência Causal e Confundimento',
      category: 'Capítulo',
      keywords: 'simpson dag contrafactual',
      summary: 'Separação entre associação observada e intervenção.',
      hashTarget: '#cap-4',
    },
  ];
  const res1 = searchCorpusIndex(entries, 'clinamen variacao');
  assert.equal(res1.length, 1);
  assert.equal(res1[0].id, 'II.05');

  const resInjection = searchCorpusIndex(entries, '.*[<script>]');
  assert.equal(resInjection.length, 0);
});
