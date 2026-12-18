import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatEpistemicLabel,
  formatScientificErrorMessage,
  formatProvenanceLabel,
  formatCoverageStatusLabel,
  formatIssueCodeLabel,
  sanitizeScientificProse,
} from './scientificPresentation.ts';

test('Estados epistemológicos e operacionais convertem para linguagem natural conforme §6', () => {
  assert.equal(formatEpistemicLabel('OBSERVADO'), 'Informação observada');
  assert.equal(formatEpistemicLabel('CALCULADO'), 'Resultado calculado');
  assert.equal(formatEpistemicLabel('ESTIMADO'), 'Resultado estimado');
  assert.equal(formatEpistemicLabel('NÃO_VERIFICADO'), 'Informação não verificada');
  assert.equal(formatEpistemicLabel('CONFLITANTE'), 'Evidências divergentes');
  assert.equal(formatEpistemicLabel('INSUFICIENTE'), 'Evidências insuficientes');
  assert.equal(formatEpistemicLabel('PROCESSADO'), 'Análise realizada');
  assert.equal(formatEpistemicLabel('NÃO_PROCESSADO'), 'Análise ainda não realizada');
  assert.equal(formatEpistemicLabel('PROCESSAMENTO_INCOMPLETO'), 'Análise incompleta');
  assert.equal(formatEpistemicLabel('ACESSO_INDISPONÍVEL'), 'Informação indisponível para consulta');
  assert.equal(formatEpistemicLabel('ABERTA_PARCIAL'), 'Fonte consultada parcialmente');
  assert.equal(formatEpistemicLabel('ABERTA_INTEGRAL'), 'Fonte consultada integralmente');
  assert.equal(
    formatEpistemicLabel('FALSEÁVEL_NÃO_TESTADO'),
    'Hipótese que pode ser testada, mas ainda não foi avaliada'
  );
});

test('Mensagens de erro técnicas convertem para explicações naturais conforme §21', () => {
  assert.equal(
    formatScientificErrorMessage('INVALID_INPUT'),
    'Informe um valor numérico válido para realizar o cálculo.'
  );
  assert.equal(
    formatScientificErrorMessage('DIVISION_BY_ZERO'),
    'O cálculo não pode ser realizado porque o denominador é igual a zero.'
  );
  assert.equal(
    formatScientificErrorMessage('MISSING_CLASS'),
    'Não há observações desta classe. Sua taxa de erro específica não pode ser calculada.'
  );
  assert.equal(
    formatScientificErrorMessage('SINGULAR_MATRIX'),
    'A matriz não permite realizar esta operação de forma única. Verifique a dependência entre as variáveis.'
  );
  assert.equal(
    formatScientificErrorMessage('POSITIVITY_VIOLATION'),
    'Os grupos comparados não possuem observações suficientes em determinadas condições. A estimação causal pretendida não está sustentada por esses dados.'
  );
  assert.equal(
    formatScientificErrorMessage('NOT_IDENTIFIED'),
    'Os dados disponíveis não permitem determinar unicamente a grandeza investigada.'
  );
});

test('Proveniência, cobertura e códigos de pendência formatam sem jargão computacional', () => {
  assert.equal(formatProvenanceLabel('SINTÉTICO'), 'Exemplo didático e simulação');
  assert.equal(formatProvenanceLabel('DOCUMENTAL'), 'Dados documentados');
  assert.equal(formatProvenanceLabel('INSERIDO'), 'Dados informados na análise');
  assert.equal(formatCoverageStatusLabel('testada'), 'Verificada');
  assert.ok(formatIssueCodeLabel('HUMAN_REVIEW_REQUIRED').includes('Revisão humana'));
});

test('Sanitizador remove hashes, caminhos técnicos, scripts e códigos internos de textos exibidos', () => {
  const sample =
    '7 arquivos em private_corpus/ com SHA-256 gerados por script; scripts/buildCorpusArtifacts.ts; BigInt; NÃO_VERIFICADO; PROCESSAMENTO_INCOMPLETO; Fail-Closed; exportação integral JSON/MD/CSV';
  const cleaned = sanitizeScientificProse(sample);
  assert.equal(cleaned.includes('private_corpus'), false);
  assert.equal(cleaned.includes('SHA-256'), false);
  assert.equal(cleaned.includes('buildCorpusArtifacts'), false);
  assert.equal(cleaned.includes('BigInt'), false);
  assert.equal(cleaned.includes('NÃO_VERIFICADO'), false);
  assert.equal(cleaned.includes('PROCESSAMENTO_INCOMPLETO'), false);
  assert.equal(cleaned.includes('Fail-Closed'), false);
  assert.equal(cleaned.includes('JSON/MD/CSV'), false);
});
