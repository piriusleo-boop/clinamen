import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialPramanaWorkflow,
  bfsDownstreamIds,
  revokeUpstreamNodeWithBfs,
  evaluateOckhamConditionalParsimony,
} from './pramanaWorkflow.ts';

test('Workflow §11 inicializa com 10 etapas, histórico v1 e ledger ENTITY-ACTIVITY-AGENT', () => {
  const wf = createInitialPramanaWorkflow();
  assert.equal(wf.stages.length, 10);
  assert.equal(wf.nodes.length, 7);
  assert.equal(wf.historySnapshots.length, 1);
  assert.ok(wf.provenanceLedger.length >= 2);
});

test('BFS em u → v invalida apenas descendentes alcançáveis, zera portão G e preserva versões + ramo independente', () => {
  const wf0 = createInitialPramanaWorkflow();
  const bfsFromDedup = bfsDownstreamIds(wf0.nodes, 'N3_DEDUP_CLEAN');
  assert.deepEqual(bfsFromDedup.sort(), ['N4_SIMPSON_ATE', 'N5_BAYES_OLS', 'N6_POLICY_CLAIM'].sort());

  const res = revokeUpstreamNodeWithBfs(
    wf0,
    'N3_DEDUP_CLEAN',
    'Chave de evento e1 apresentou divergência no arquivo bruto.'
  );

  // Origem + descendentes bloqueados com G = 0
  const nodeMap = new Map(res.nextState.nodes.map((n) => [n.id, n]));
  assert.equal(nodeMap.get('N3_DEDUP_CLEAN')?.status, 'REVOGADO_ORIGEM');
  assert.equal(nodeMap.get('N3_DEDUP_CLEAN')?.gateG, 0);
  assert.equal(nodeMap.get('N4_SIMPSON_ATE')?.status, 'INVALIDADO_BFS');
  assert.equal(nodeMap.get('N4_SIMPSON_ATE')?.gateG, 0);
  assert.equal(nodeMap.get('N5_BAYES_OLS')?.status, 'INVALIDADO_BFS');
  assert.equal(nodeMap.get('N6_POLICY_CLAIM')?.status, 'INVALIDADO_BFS');
  assert.equal(nodeMap.get('N6_POLICY_CLAIM')?.gateG, 0);

  // N1_RAW, N2_OBS_CANAL e ramo independente N7 permanecem ativos com G = 1
  assert.equal(nodeMap.get('N1_RAW_CORPUS')?.status, 'ATIVO');
  assert.equal(nodeMap.get('N1_RAW_CORPUS')?.gateG, 1);
  assert.equal(nodeMap.get('N7_IND_COMBINATORIA')?.status, 'ATIVO');
  assert.equal(nodeMap.get('N7_IND_COMBINATORIA')?.gateG, 1);

  // Histórico preservado (v1 intacto + v2 criado)
  assert.equal(res.nextState.historySnapshots.length, 2);
  assert.equal(res.nextState.historySnapshots[0].version, 1);
  assert.equal(res.nextState.historySnapshots[1].version, 2);
  assert.ok(res.nextState.provenanceLedger[res.nextState.provenanceLedger.length - 1].note.includes('N6_POLICY_CLAIM'));
});

test('Navalha de Ockham condicional recusa simplificação quando há perda explicativa ou causal', () => {
  const recusa = evaluateOckhamConditionalParsimony({
    candidateH2Name: 'Modelo ingênuo sem estrato Z',
    sameScopeAndEstimand: true,
    preservesExplanatorySufficiency: false,
    preservesCausalIdentification: false,
    performanceEquivalentOrBetter: true,
    removedAssumptions: 'Remove estrato Z',
    relevantLoss: 'Perde identificação de Simpson',
  });
  assert.equal(recusa.admissible, false);
  assert.equal(recusa.decision, 'RECUSAR_POR_INSUFICIENCIA_OU_PERDA');

  const aceita = evaluateOckhamConditionalParsimony({
    candidateH2Name: 'Modelo sem parâmetro redundante',
    sameScopeAndEstimand: true,
    preservesExplanatorySufficiency: true,
    preservesCausalIdentification: true,
    performanceEquivalentOrBetter: true,
    removedAssumptions: 'Remove variável constante colinear',
    relevantLoss: '',
  });
  assert.equal(aceita.admissible, true);
  assert.equal(aceita.decision, 'PREFERIR_PARCIMONIA');
});
