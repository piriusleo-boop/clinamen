/**
 * Camada de apresentação científica em linguagem natural (português brasileiro formal).
 * Mantém intactas as distinções epistemológicas, operacionais e de validação internas,
 * traduzindo códigos internos para formulações claras, objetivas e cientificamente rigorosas.
 */

export const EPISTEMIC_STATE_LABELS: Record<string, string> = {
  OBSERVADO: 'Informação observada',
  CALCULADO: 'Resultado calculado',
  ESTIMADO: 'Resultado estimado',
  NÃO_VERIFICADO: 'Informação não verificada',
  CONFLITANTE: 'Evidências divergentes',
  INSUFICIENTE: 'Evidências insuficientes',
  PROCESSADO: 'Análise realizada',
  NÃO_PROCESSADO: 'Análise ainda não realizada',
  PROCESSAMENTO_INCOMPLETO: 'Análise incompleta',
  ACESSO_INDISPONÍVEL: 'Informação indisponível para consulta',
  ABERTA_PARCIAL: 'Fonte consultada parcialmente',
  ABERTA_SUFICIENTE: 'Fonte consultada em extensão suficiente',
  ABERTA_INTEGRAL: 'Fonte consultada integralmente',
  NÃO_ACESSADA: 'Fonte não consultada',
  LOCALIZADA: 'Fonte localizada, ainda não consultada',
  INACESSÍVEL: 'Informação indisponível para consulta',
  FALSEÁVEL_NÃO_TESTADO: 'Hipótese que pode ser testada, mas ainda não foi avaliada',
  TESTE_EXECUTADO_SOBREVIVEU: 'Hipótese submetida a teste sem refutação no escopo analisado',
  TESTE_EXECUTADO_REFUTADO: 'Hipótese refutada pelas evidências analisadas',
  NÃO_FALSEÁVEL_COMO_FORMULADO: 'Formulação não passível de teste empírico direto',
  HIPÓTESE: 'Hipótese explicativa',
  INFERIDO_CONDICIONAL: 'Inferência condicionada a premissas',
  BLOQUEADO: 'Conclusão não autorizada pelos dados disponíveis',
  PROPOSTA_NÃO_IMPLEMENTADA: 'Proposta metodológica ainda não avaliada empiricamente',
  LACUNA_DOCUMENTAL_NAO_VERIFICADO: 'Informação documental não disponível para verificação',
  VALIDADO_INTERNO: 'Verificação interna concluída',
  INVALIDADO_AGUARDANDO_RECALCULO: 'Resultados dependentes exigem novo cálculo',
  ATUALIZADO: 'Cálculo atualizado',
  COBERTURA_ALTA: 'Cobertura elevada',
  COBERTURA_PARCIAL: 'Cobertura parcial',
  COBERTURA_INSUFICIENTE: 'Cobertura insuficiente',
  SEMANTICAMENTE_VALIDADO: 'Definição e unidades compatíveis',
  SEMÂNTICA_NÃO_VERIFICADA: 'Definição ou unidade não verificada',
  SEMANTICAMENTE_INCOMPATÍVEL: 'Grandezas incompatíveis entre si',
  MATEMATICAMENTE_VALIDADO: 'Consistência matemática verificada',
  MATEMATICAMENTE_NÃO_VALIDADO: 'Consistência matemática não verificada',
  OPERAÇÃO_INCOMPATÍVEL: 'Operação matemática não aplicável a estas grandezas',
  DISPONIVEL_NO_CORPUS_LOCAL: 'Disponível na documentação consultada',
  BLOQUEIO_POR_LACUNA: 'Análise interrompida por ausência de documentação',
  CONCLUIDA: 'Etapa concluída',
  PENDENTE: 'Etapa pendente',
  BLOQUEADA: 'Etapa bloqueada por pendência metodológica',
  INVALIDADA_MONTANTE: 'Etapa a revisar após alteração anterior',
  SINTÉTICO: 'Exemplo didático e simulação',
  DOCUMENTAL: 'Dados documentados',
  INSERIDO: 'Dados informados na análise',
  LOCAL: 'Documentação consultada localmente',
  EXECUTADO_VERIFICADO: 'Análise concluída e verificada',
  LACUNA_DOCUMENTAL_BLOQUEADA: 'Interrompido por lacuna documental',
  VERIFICADO_LOCAL: 'Verificado na documentação consultada',
  VALIDO: 'Operação válida',
  ATIVO: 'Etapa ativa',
  REVOGADO_ORIGEM: 'Origem alterada ou revogada',
  INVALIDADO_BFS: 'Dependente invalidado (requer revisão)',
  VALIDADO: 'Etapa verificada',
  REVOGADO: 'Etapa revogada',
  BLOQUEADO_DEPENDENCIA: 'Bloqueada por revisão anterior',
};

export function formatEpistemicLabel(code: string): string {
  const trimmed = code.trim();
  if (trimmed in EPISTEMIC_STATE_LABELS) {
    return EPISTEMIC_STATE_LABELS[trimmed];
  }
  const upper = trimmed.toUpperCase();
  if (upper in EPISTEMIC_STATE_LABELS) {
    return EPISTEMIC_STATE_LABELS[upper];
  }
  return trimmed;
}

export const ISSUE_CODE_NATURAL_LABELS: Record<string, string> = {
  PROCESSAMENTO_INCOMPLETO: 'Análise em andamento com itens ainda não verificados',
  SOURCE_INDEPENDENCE_UNVERIFIED: 'Independência entre fontes concordantes ainda não confirmada',
  FALSIFIER_SEARCH_NOT_RUN: 'Teste empírico comparativo ainda não executado em dados reais',
  OCK_HISTORICAL_ANACHRONISM: 'Controle histórico contra atribuição de métodos modernos a autores antigos',
  HUMAN_REVIEW_REQUIRED: 'Revisão humana qualificada obrigatória antes de decisões práticas',
  REPRODUCIBILITY_INCOMPLETE: 'Reprodução empírica completa ainda dependente de dados primários',
  CAUSAL_IDENTIFICATION_MISSING: 'Condições necessárias para identificação causal ainda não satisfeitas',
  UNIT_MISMATCH: 'Unidades de medida incompatíveis entre as séries comparadas',
  MISSING_AS_ZERO_RISK: 'Informação ausente preservada sem conversão indevida em zero',
  SUBSET_AS_TOTAL_RISK: 'Subconjunto parcial não deve ser interpretado como universo completo',
  DEFINITION_DRIFT_RISK: 'Possível alteração de definição operacional ao longo do período',
  SOURCE_NOT_OPENED: 'Fonte citada mas ainda não consultada integralmente',
};

export function formatIssueCodeLabel(code: string): string {
  const trimmed = code.trim();
  return ISSUE_CODE_NATURAL_LABELS[trimmed] ?? trimmed.replace(/_/g, ' ').toLowerCase();
}

export const ERROR_MESSAGE_MAP: Record<string, string> = {
  INVALID_INPUT: 'Informe um valor numérico válido para realizar o cálculo.',
  DIVISION_BY_ZERO: 'O cálculo não pode ser realizado porque o denominador é igual a zero.',
  MISSING_CLASS: 'Não há observações desta classe. Sua taxa de erro específica não pode ser calculada.',
  SINGULAR_MATRIX: 'A matriz não permite realizar esta operação de forma única. Verifique a dependência entre as variáveis.',
  POSITIVITY_VIOLATION:
    'Os grupos comparados não possuem observações suficientes em determinadas condições. A estimação causal pretendida não está sustentada por esses dados.',
  NOT_IDENTIFIED: 'Os dados disponíveis não permitem determinar unicamente a grandeza investigada.',
};

/**
 * Converte mensagens técnicas ou códigos de erro internos em explicações naturais em português,
 * preservando a especificidade matemática do bloqueio sem substituir indefinidos por zero.
 */
export function formatScientificErrorMessage(rawMessage: string | null | undefined): string | null {
  if (!rawMessage) return null;
  const trimmed = rawMessage.trim();
  if (!trimmed) return null;

  if (trimmed in ERROR_MESSAGE_MAP) {
    return ERROR_MESSAGE_MAP[trimmed];
  }

  if (/\bINVALID_INPUT\b/i.test(trimmed)) {
    return ERROR_MESSAGE_MAP.INVALID_INPUT;
  }
  if (/\bDIVISION_BY_ZERO\b/i.test(trimmed)) {
    return ERROR_MESSAGE_MAP.DIVISION_BY_ZERO;
  }
  if (/\bMISSING_CLASS\b/i.test(trimmed)) {
    return ERROR_MESSAGE_MAP.MISSING_CLASS;
  }
  if (/\bSINGULAR_MATRIX\b/i.test(trimmed)) {
    return ERROR_MESSAGE_MAP.SINGULAR_MATRIX;
  }
  if (/\bPOSITIVITY_VIOLATION\b/i.test(trimmed)) {
    return ERROR_MESSAGE_MAP.POSITIVITY_VIOLATION;
  }
  if (/\bNOT_IDENTIFIED\b/i.test(trimmed)) {
    return ERROR_MESSAGE_MAP.NOT_IDENTIFIED;
  }

  // Limpa prefixos internos redundantes mantendo a explicação matemática natural
  return trimmed
    .replace(/\bFAIL-CLOSED\b:?\s*/gi, '')
    .replace(/\bBLOQUEIO\s+FAIL-CLOSED\b:?\s*/gi, '')
    .replace(/\bOPERAÇÃO_INCOMPATÍVEL\b:?\s*/g, 'Operação incompatível: ')
    .replace(/\bSEMANTICAMENTE_INCOMPATÍVEL\b:?\s*/g, 'Grandezas incompatíveis: ')
    .replace(/\bNÃO_VERIFICADO\b/g, 'informação não verificada')
    .replace(/\bINSUFICIENTE\b/g, 'evidências insuficientes')
    .replace(/\bCONFLITANTE\b/g, 'evidências divergentes')
    .replace(/\bBigInt\b/g, 'aritmética inteira de precisão exata')
    .replace(/\bDAG\b/g, 'diagrama causal direcionado e sem ciclos')
    .trim();
}

/**
 * Formata rótulos de proveniência de dados para exibição científica clara.
 */
export function formatProvenanceLabel(provenance: 'SINTÉTICO' | 'DOCUMENTAL' | 'INSERIDO'): string {
  switch (provenance) {
    case 'DOCUMENTAL':
      return 'Dados documentados';
    case 'INSERIDO':
      return 'Dados informados na análise';
    case 'SINTÉTICO':
    default:
      return 'Exemplo didático e simulação';
  }
}

/**
 * Converte status de cobertura textual/metodológica para linguagem natural.
 */
export function formatCoverageStatusLabel(status: string): string {
  const map: Record<string, string> = {
    COMPLETA: 'Documentação completa',
    METADADO_HISTÓRICO: 'Registro histórico',
    IMPLEMENTADA: 'Operacional na interface',
    PARCIAL_CANDIDATO: 'Operacional com limitações declaradas',
    DOCUMENTAL: 'Apresentação documental',
    NAO_VALIDADO: 'Ainda não avaliado empiricamente',
    'NÃO_VALIDADO': 'Ainda não avaliado empiricamente',
    testada: 'Verificada',
    documental: 'Documentada',
    computacional: 'Cálculo operacional',
    pendente: 'Pendente de evidência empírica',
    existente: 'Disponível',
    parcial: 'Parcialmente disponível',
    ausente: 'Ausente',
    conflitante: 'Divergente',
    presente: 'Presente',
    'não verificado': 'Não verificada',
  };
  return map[status] ?? formatEpistemicLabel(status);
}

/**
 * Converte textos descritivos provenientes de registros documentais ou de cálculo para
 * linguagem científica formal em português, removendo referências a arquivos internos,
 * hashes criptográficos, rotas técnicas, jargão computacional e códigos de estado brutos.
 */
export function sanitizeScientificProse(raw: string): string {
  if (!raw) return raw;
  return raw
    .replace(
      /private_corpus\/ excluído de public\/ e dist\/; Gemini desativado; KaTeX trust:false; CSV anti-fórmula/g,
      'Documentação de referência isolada da publicação, sem integração externa automática e com proteção contra injeção em fórmulas e tabelas'
    )
    .replace(
      /em private_corpus\/ com SHA-256 gerados por script/g,
      'da base documental consultada com integridade verificada'
    )
    .replace(/\(private_corpus\/\)/g, '(base documental consultada)')
    .replace(/private_corpus\//g, 'base documental local ')
    .replace(
      /:\s*\d[\d.]*\s*bytes,\s*\d[\d.]*\s*linhas físicas,\s*SHA-256\s+[0-9a-f]{32,64}/gi,
      ' (leitura integral e integridade documental verificadas)'
    )
    .replace(/SHA-256\s+[0-9a-f]{32,64}/gi, 'integridade documental verificada')
    .replace(/\+\s*hash do arquivo-base\s*\(\d[\d.]*\s*B\)/gi, 'e conferência de integridade do documento-base')
    .replace(/por scripts\/buildCorpusArtifacts\.ts/g, 'na conferência estrutural da documentação')
    .replace(/scripts\/buildCorpusArtifacts\.ts/g, 'a conferência estrutural da documentação')
    .replace(/\bSHA-256\b/g, 'verificação de integridade')
    .replace(/e exportação integral JSON\/MD\/CSV/g, 'e revisão estruturada na interface')
    .replace(/exportação integral JSON\/MD\/CSV/g, 'revisão estruturada na interface')
    .replace(/fórmulas KaTeX locais \(trust:\s*false\)/g, 'notação matemática renderizada com segurança')
    .replace(/KaTeX trust:\s*false/g, 'renderização matemática protegida')
    .replace(/suíte determinística em lvcretivsMath\.test\.ts/gi, 'verificação determinística dos cálculos')
    .replace(/Suíte unitária em lvcretivsMath\.test\.ts executada via node:test/gi, 'Verificação determinística executada sobre os cálculos matemáticos')
    .replace(/verificados por node:test/gi, 'verificados por testes determinísticos')
    .replace(/Módulos TypeScript puros/g, 'Rotinas matemáticas determinísticas')
    .replace(/overflow para NaN/g, 'indefinição numérica')
    .replace(/\(não é Offline-First\)/g, '(com carregamento de tipografia por rede)')
    .replace(/\(BigInt\)/g, '(precisão inteira exata)')
    .replace(/\bBigInt\b/g, 'precisão inteira exata')
    .replace(/\bRAZOR_GATE\b/g, 'critério comparativo de parcimônia')
    .replace(/\bPROCESSAMENTO_INCOMPLETO\b/g, 'análise incompleta')
    .replace(/\bNÃO_ACESSADA\b/g, 'fonte não consultada')
    .replace(/\bNÃO_PROCESSADA\b/g, 'análise ainda não realizada')
    .replace(/\bNÃO_VERIFICADO\b/g, 'informação não verificada')
    .replace(/\bNÃO_EXECUTADA\b/g, 'Não executada')
    .replace(/\[OBSERVADO\b/g, '[Observado')
    .replace(/\bCALCULADO\b/g, 'calculado')
    .replace(/\bESTIMADO\b/g, 'estimado')
    .replace(/\bINSUFICIENTE\b/g, 'insuficiente')
    .replace(/\(Fail-Closed\)/gi, '(bloqueio preventivo)')
    .replace(/\bFail-Closed\b/gi, 'bloqueio preventivo')
    .replace(/Bloqueio localizado do claim/g, 'Bloqueio localizado da afirmação')
    .replace(/\bClaim Ledger\b/g, 'Registro de proposições')
    .replace(/\bClaims e pipeline\b/g, 'Proposições e etapas analíticas')
    .replace(/\bMetamatriz\b/g, 'Quadro integrado')
    .replace(/\bmetamatriz\b/g, 'quadro integrado')
    .replace(/\bpipeline\b/g, 'sequência analítica')
    .replace(/4 presets acíclicos fixos/g, '4 cenários causais pré-definidos')
    .replace(/4 presets fixos/g, '4 cenários pré-definidos')
    .replace(/nos 4 presets/g, 'nos 4 cenários')
    .replace(/NÃO IDENTIFICÁVEL — PORTA DOS FUNDOS ABERTA/g, 'Não identificável — porta dos fundos aberta')
    .replace(/NÃO IDENTIFICÁVEL/g, 'Não identificável')
    .replace(/IDENTIFICÁVEL/g, 'Identificável')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

