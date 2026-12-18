/**
 * LVCRETIVS — Matriz de Cobertura Documental (Segmento → Capítulo → Claim → Fórmula/Lab → Teste)
 * e Registro Explícito de Exclusões, Duplicatas e Lacunas (TRUTHMODE OCKHAM EPISTÊMICO v3.0).
 */

import type { EpistemicState, OperationalStatus } from '../math/causalDagAndGate';

export interface CoverageMatrixRow {
  segmentId: string;
  sourceFile: string;
  lineRange: string;
  chapters: string[];
  claims: string[];
  formulasAndLabs: string[];
  unitTests: string[];
  coverageStatus: OperationalStatus;
  exclusionsDuplicatesOrGaps: string;
}

export const CORPUS_COVERAGE_MATRIX: CoverageMatrixRow[] = [
  {
    segmentId: 'SEG-F01-A',
    sourceFile: 'CONFUNDIMENTO_POLITICAS_PUBLICAS.md',
    lineRange: 'L1–L532 (integral)',
    chapters: ['Cap. 0', 'Cap. 4', 'Cap. 6'],
    claims: ['C05', 'C08', 'C13', 'C18'],
    formulasAndLabs: [
      'D_obs = ATT + B (Lab a, Lab c)',
      'Paradoxo de Simpson (Lab b)',
      'OVB, E-value, ATT bounds (Lab h)',
      'ICER / NMB (Lab i)',
      'Checklist 12 pontos (Lab k)',
    ],
    unitTests: [
      'lvcretivsMath.test.ts (Simpson, Contramodelo, ATT, E-value, ICER/NMB)',
      'causalDagAndGate.test.ts (DAG 4 presets simultâneos, Checklist 12 pontos)',
    ],
    coverageStatus: 'PROCESSADO',
    exclusionsDuplicatesOrGaps:
      '415 URLs bibliográficas citadas no corpo do documento foram inventariadas pelo script, mas NÃO acessadas em tempo de execução (status NÃO_ACESSADA).',
  },
  {
    segmentId: 'SEG-F02-A',
    sourceFile: 'LVCRETIVS_consolidacao_ampliada.md',
    lineRange: 'L1–L324 (integral)',
    chapters: ['Cap. 2', 'Cap. 6', 'Cap. 7'],
    claims: ['C04', 'C08', 'C09'],
    formulasAndLabs: [
      'Arquitetura em 5 camadas e 20 etapas (Cap. 7)',
      '10 categorias de anomalia (Cap. 2, Cap. 5)',
      'Série documental PICS 2022–2024 (Lab j)',
    ],
    unitTests: [
      'lvcretivsMath.test.ts (PICS +70,27% crescimento e aviso de ausência de contrafactual)',
      'dataIntegrity.test.ts (integridade estrutural das 20 etapas e 5 setores)',
    ],
    coverageStatus: 'PROCESSADO',
    exclusionsDuplicatesOrGaps:
      'Avaliação prospectiva comparativa M0–M6 em políticas públicas reais permanece NÃO_VERIFICADO (nenhum ensaio de campo executado).',
  },
  {
    segmentId: 'SEG-F03-A',
    sourceFile: 'LVCRETIVS_curva_de_confusao.md',
    lineRange: 'L1–L67 (integral)',
    chapters: ['Cap. 5'],
    claims: ['C08', 'C15'],
    formulasAndLabs: [
      'C(τ) = 0,42(1−τ)² + 0,58τ² e R(τ) = w_FP·FP(τ) + w_FN·FN(τ) (Lab d)',
      'Vetor de 8 dimensões e distinção FP/N vs FPR, FN/N vs FNR (Lab d)',
    ],
    unitTests: [
      'lvcretivsMath.test.ts (C(τ), pesos isolados zero, pesos extremos 1e200 sem overflow/NaN, distinção τ* vs posterior calibrado)',
    ],
    coverageStatus: 'PROCESSADO',
    exclusionsDuplicatesOrGaps:
      'Os coeficientes 0,42 e 0,58 pertencem exclusivamente ao modelo quadrático sintético de trabalho; não constituem lei empírica universal.',
  },
  {
    segmentId: 'SEG-F04-A',
    sourceFile: 'LVCRETIVS_formalizacao_cientifica.md',
    lineRange: 'L1–L493 (integral)',
    chapters: ['Cap. 3', 'Cap. 5', 'Cap. 6', 'Cap. 7'],
    claims: ['C06', 'C08', 'C15'],
    formulasAndLabs: [
      'Sêxtupla d=(v,s,t,u,p,c) e deduplicação/joins (Cap. 3)',
      'Superfície λ, Abstenção seletiva Q vs R_sel (Lab e)',
      'MAD, escore z robusto e CUSUM unilateral (Lab f)',
      'Série PICS e decomposição observacional (Lab j)',
    ],
    unitTests: [
      'lvcretivsMath.test.ts (Abstenção Q=0 indefinido, MAD=0 bloqueio de divisão, CUSUM, Shannon)',
    ],
    coverageStatus: 'PROCESSADO',
    exclusionsDuplicatesOrGaps:
      '412 URLs referenciadas no documento permanecem com status NÃO_ACESSADA; estimadores semiparamétricos AIPW/TMLE estão formalizados nos capítulos sem microdados públicos reais acoplados.',
  },
  {
    segmentId: 'SEG-F05-A',
    sourceFile: 'LVCRETIVS_metodo_fenomenologico_preliminar.md',
    lineRange: 'L1–L56 (integral)',
    chapters: ['Cap. 2', 'Cap. 7'],
    claims: ['C04', 'C09'],
    formulasAndLabs: [
      'Prioridades bibliográficas P1–P6 e desenho preliminar em 10 etapas (incorporado e expandido em 20 etapas no Cap. 7)',
    ],
    unitTests: ['dataIntegrity.test.ts (verificação de SHA-256, bytes, linhas e indexação de seções)'],
    coverageStatus: 'PROCESSADO',
    exclusionsDuplicatesOrGaps:
      'Sobreposição parcial com F02 (desenho de 10 etapas expandido para 20 etapas em F02); registrada como evolução interna do mesmo projeto, não como fonte independente.',
  },
  {
    segmentId: 'SEG-F06-A',
    sourceFile: 'Lucrecio_De_Rerum_Natura.md',
    lineRange: 'L1–L18286 (estrutura indexada; Parte I L1–L730 + âncoras latinas)',
    chapters: ['Cap. 1 (Livros I–VI e Metamatriz 101)', 'Cap. 2', 'Cap. 3'],
    claims: ['C01', 'C02', 'C04', 'C05', 'C10', 'C16'],
    formulasAndLabs: [
      'Metamatriz completa de 101 tópicos (I:14, II:13, III:14, IV:18, V:23, VI:19)',
      'Canal da Torre I(X;Y) ≈ 0,108032 bit (Lab g — camada analítica [T], não atribuída a Lucrécio)',
    ],
    unitTests: [
      'dataIntegrity.test.ts (101 tópicos exatos, distribuição por livro, SHA-256, exclusão de F06 de public/dist)',
      'lvcretivsMath.test.ts (Torre I(X;Y) ≈ 0,108032 bit)',
    ],
    coverageStatus: 'PROCESSAMENTO_INCOMPLETO',
    exclusionsDuplicatesOrGaps:
      'EXCLUSÃO POR DIREITOS AUTORAIS: o texto integral da tradução espanhola (Bosch 1976 / Valentí Fiol) não é republicado nem servido em dist/. As 18.286 linhas são linhas Markdown do arquivo, não 18 mil versos latinos (o poema possui ~7.415 hexâmetros).',
  },
  {
    segmentId: 'SEG-F07-A',
    sourceFile: 'RELATORIO_LUCRECIO_PRAMANA_5_1.md',
    lineRange: 'L1–L37130 (Seções 1–14 + Apêndice I lidos; apêndice espelhado deduplicado)',
    chapters: ['Cap. 0', 'Cap. 1', 'Cap. 3', 'Auditoria A–L'],
    claims: ['C01', 'C02', 'C03', 'C06', 'C07', 'C11', 'C12', 'C14', 'C16', 'C17'],
    formulasAndLabs: [
      'Cálculos R01–R15 (Labs a–j)',
      'Portão TRUTHMODE OCKHAM v3.0 + RAZOR_GATE (Lab k)',
      'Inventário de 14.466 URLs distintas no arquivo (todas marcadas NÃO_ACESSADA)',
    ],
    unitTests: [
      'causalDagAndGate.test.ts (Portão estruturado, RAZOR_GATE, falhas simultâneas, paginação)',
      'exportAndSecurity.test.ts (exportação completa JSON/MD/CSV, sanitização XSS e anti-injeção CSV)',
    ],
    coverageStatus: 'PROCESSAMENTO_INCOMPLETO',
    exclusionsDuplicatesOrGaps:
      'DUPLICATA DE LINHAGEM: 200/200 linhas longas amostradas de F06 ocorrem literalmente em F07 (mesmo tronco, não corroboração independente). LACUNA: 14.861 URLs distintas em todo o corpus (723 hosts) não foram baixadas nem auditadas pelo script.',
  },
];

export interface ExtendedClaimLedgerEntry {
  id: string;
  category: 'EMPÍRICO' | 'MATEMÁTICO' | 'HISTÓRICO' | 'NORMATIVO';
  statement: string;
  state: EpistemicState;
  genealogy: string;
  support: string;
  falsifierOrStatus: string;
  segmentRef: string;
}

export const EXTENDED_CLAIM_LEDGER: ExtendedClaimLedgerEntry[] = [
  {
    id: 'C01',
    category: 'HISTÓRICO',
    statement: 'O documento F06 (Lucrecio_De_Rerum_Natura.md) contém exatamente 101 tópicos temáticos distribuídos pelos seis livros (I:14, II:13, III:14, IV:18, V:23, VI:19).',
    state: 'OBSERVADO',
    genealogy: '[O] + [T]',
    support: 'Cabeçalhos e matriz observados em F06 (L33–L710) e verificados por dataIntegrity.test.ts.',
    falsifierOrStatus: 'Ausência, duplicata ou contagem divergente na sequência I.01–VI.19.',
    segmentRef: 'SEG-F06-A',
  },
  {
    id: 'C02',
    category: 'EMPÍRICO',
    statement: 'Os arquivos F06 e F07 compartilham linhagem textual comum (200/200 linhas longas amostradas de F06 ocorrem em F07) e não contam como fontes independentes.',
    state: 'CALCULADO',
    genealogy: '[T]',
    support: 'Verificação executada por scripts/buildCorpusArtifacts.ts em private_corpus/.',
    falsifierOrStatus: 'Demonstração de proveniência textual e editorial independente entre F06 e F07.',
    segmentRef: 'SEG-F07-A',
  },
  {
    id: 'C03',
    category: 'EMPÍRICO',
    statement: 'As 49 páginas do PDF anterior alinham-se ao registro textual após normalização de espaços em branco, conforme relatado em F07 (§13.1 e §14.1).',
    state: 'NÃO_VERIFICADO',
    genealogy: '[T]',
    support: 'Relato secundário em F07 §13.1; o binário PDF original de 49 páginas não está presente em private_corpus/ para rechecagem direta nesta execução.',
    falsifierOrStatus: 'Reexecução direta sobre o arquivo PDF original mostrando divergência de página após normalização.',
    segmentRef: 'SEG-F07-A',
  },
  {
    id: 'C04',
    category: 'HISTÓRICO',
    statement: 'A distinção lucreciana entre impressão sensível e opinatus animi autoriza analogia operacional com dado bruto vs. inferência, sem equivalência técnica.',
    state: 'OBSERVADO',
    genealogy: '[O] + [A]',
    support: 'DRN IV.353–465 (IV.05–IV.06) em F06; delimitação anti-anacronismo no Cap. 1 e Cap. 2.',
    falsifierOrStatus: 'Leitura filológica crítica que invalide a distinção entre sensação e acréscimo de juízo no Livro IV.',
    segmentRef: 'SEG-F06-A',
  },
  {
    id: 'C05',
    category: 'HISTÓRICO',
    statement: 'A regra da pluralidade de causas (DRN V.526 e VI.704) é análoga à não identificação sob equivalência observacional.',
    state: 'OBSERVADO',
    genealogy: '[O] + [A/T]',
    support: 'DRN V.526–533, VI.703–711 (F06); contramodelos de Bernoulli e DAGs (Cap. 4, F01).',
    falsifierOrStatus: 'Evidência filológica contrária ou demonstração de que equivalência observacional não admite múltiplos modelos.',
    segmentRef: 'SEG-F01-A',
  },
  {
    id: 'C06',
    category: 'MATEMÁTICO',
    statement: 'No modelo sintético da torre com p=0,5 e K(R|Q)=0,8, a informação mútua é I(X;Y) ≈ 0,108032 bit.',
    state: 'CALCULADO',
    genealogy: '[T]',
    support: 'Derivação analítica exata e suíte determinística em lvcretivsMath.test.ts.',
    falsifierOrStatus: 'Divergência aritmética ao recomputar H(Y) − H(Y|X) sob os mesmos parâmetros.',
    segmentRef: 'SEG-F04-A',
  },
  {
    id: 'C07',
    category: 'MATEMÁTICO',
    statement: 'Valorações bivalentes refutam inferências causais/lógicas inválidas por inversão ou falha de condição auxiliar.',
    state: 'CALCULADO',
    genealogy: '[T]',
    support: 'Tabela verdade exaustiva e contramodelos verificados no motor matemático.',
    falsifierOrStatus: 'Contraexemplo na tabela verdade que contradiga a validade demonstrada.',
    segmentRef: 'SEG-F07-A',
  },
  {
    id: 'C08',
    category: 'MATEMÁTICO',
    statement: 'Os cálculos sintéticos (Simpson, contramodelo, ATT, E-value, ICER/NMB, C(τ), abstenção, MAD, CUSUM e série PICS +70,27%) fecham sob entradas válidas e bloqueiam entradas inválidas.',
    state: 'CALCULADO',
    genealogy: '[T]',
    support: 'Suíte unitária em lvcretivsMath.test.ts executada via node:test.',
    falsifierOrStatus: 'Falha numérica, divisão por zero silenciosa, overflow para NaN ou violação de domínio em qualquer teste.',
    segmentRef: 'SEG-F04-A',
  },
  {
    id: 'C09',
    category: 'EMPÍRICO',
    statement: 'O uso prático do método LVCRETIVS completo (M6) melhora a precisão e reduz erros em avaliações reais frente a M0.',
    state: 'NÃO_VERIFICADO',
    genealogy: '[A/T]',
    support: 'Desenho prospectivo definido no Cap. 7 (§M0–M6); nenhum ensaio em campo executado.',
    falsifierOrStatus: 'Estudo prospectivo independente exibindo risco seletivo igual ou pior sob mesma cobertura.',
    segmentRef: 'SEG-F02-A',
  },
  {
    id: 'C10',
    category: 'HISTÓRICO',
    statement: 'Lucrécio teria formulado matemática estatística, teoria da informação de Shannon ou inferência causal formal.',
    state: 'INSUFICIENTE',
    genealogy: '[H]',
    support: 'Bloqueado pela governança genealógica [O] ≠ [T] e pela crítica anti-anacronismo (Cap. 1).',
    falsifierOrStatus: 'Exigiria evidência documental primária independente no texto antigo (rejeitada/bloqueada).',
    segmentRef: 'SEG-F06-A',
  },
  {
    id: 'C11',
    category: 'EMPÍRICO',
    statement: 'Todas as 14.861 URLs externas distintas inventariadas nos 7 arquivos locais foram acessadas e verificadas integralmente.',
    state: 'NÃO_VERIFICADO',
    genealogy: '[T]',
    support: 'scripts/buildCorpusArtifacts.ts registra 0 URLs externas acessadas nesta execução (status NÃO_ACESSADA).',
    falsifierOrStatus: 'Log auditável de acesso, status HTTP e hash de conteúdo para o conjunto das URLs externas.',
    segmentRef: 'SEG-F07-A',
  },
  {
    id: 'C12',
    category: 'NORMATIVO',
    statement: 'Esta aplicação substitui edição filológica crítica ou parecer técnico oficial para decisão clínica ou de política pública.',
    state: 'INSUFICIENTE',
    genealogy: '[T]',
    support: 'Regime explícito PROCESSAMENTO_INCOMPLETO; sem validação empírica nem revisão humana externa.',
    falsifierOrStatus: 'Norma institucional formal após revisão independente e validação empírica completa (bloqueado).',
    segmentRef: 'SEG-F07-A',
  },
  {
    id: 'C13',
    category: 'MATEMÁTICO',
    statement: 'No Lab (a), a validade gráfica estrutural (d-separação nos 4 presets fixos) não equivale à estimação numérica e reporta simultaneamente todos os caminhos problemáticos (porta dos fundos aberta, mediador bloqueado, colisor condicionado e latente U).',
    state: 'CALCULADO',
    genealogy: '[T]',
    support: 'Implementado em src/math/causalDagAndGate.ts e testado exaustivamente para todas as combinações de controles em causalDagAndGate.test.ts.',
    falsifierOrStatus: 'Combinação de controles onde uma falha estrutural oculte outra ou emita estado ESTIMADO sem estimador numérico.',
    segmentRef: 'SEG-F01-A',
  },
  {
    id: 'C14',
    category: 'NORMATIVO',
    statement: 'O portão TRUTHMODE OCKHAM v3.0 (Lab k) exige registro estruturado de evidência (categoria, acesso, versão, trecho, localizador, suporte, corroboração, teste por categoria e RAZOR_GATE comparativo) e impede autopromoção de estado.',
    state: 'CALCULADO',
    genealogy: '[T]',
    support: 'Implementado em evaluateTruthmodeOckhamGate (src/math/causalDagAndGate.ts) e coberto por testes negativos em causalDagAndGate.test.ts.',
    falsifierOrStatus: 'Caso de teste em que claim sem suporte/corroboração/teste apropriado receba releaseAllowed=true ou promova proposedState sem evidência.',
    segmentRef: 'SEG-F07-A',
  },
  {
    id: 'C15',
    category: 'MATEMÁTICO',
    statement: 'A curva quadrática de risco R(τ) é numericamente estável inclusive sob pesos extremos (ex.: 1e200) ou peso isolado zero, e distingue expressamente FP/N de FPR, FN/N de FNR e limiar sintético τ* de posterior calibrado.',
    state: 'CALCULADO',
    genealogy: '[T]',
    support: 'Escalonamento numérico por M = max(a, b) em evaluateQuadraticConfusion (src/math/lvcretivsMath.ts) + testes de fronteira.',
    falsifierOrStatus: 'Entrada válida gerando NaN, Infinity ou confusão entre R(τ), C(τ), FPR e probabilidade posterior.',
    segmentRef: 'SEG-F03-A',
  },
  {
    id: 'C16',
    category: 'EMPÍRICO',
    statement: 'Os 7 arquivos brutos do corpus privado permanecem isolados em private_corpus/ fora de public/ e não são empacotados nem servidos em dist/.',
    state: 'OBSERVADO',
    genealogy: '[T]',
    support: 'Verificado por inspeção de diretório e por dataIntegrity.test.ts após build.',
    falsifierOrStatus: 'Presença de qualquer um dos 7 arquivos .md brutos em public/ ou dist/.',
    segmentRef: 'SEG-F06-A',
  },
  {
    id: 'C17',
    category: 'NORMATIVO',
    statement: 'A trilha marcada pelo leitor no menu lateral representa exclusivamente marcações locais de navegação em localStorage, distintas da cobertura documental verificada do corpus.',
    state: 'OBSERVADO',
    genealogy: '[T]',
    support: 'Separação explícita em SidebarIndex.tsx e AuditSection.tsx.',
    falsifierOrStatus: 'Rótulo que confunda progresso local de leitura com cobertura científica ou validação do corpus.',
    segmentRef: 'SEG-F07-A',
  },
  {
    id: 'C18',
    category: 'NORMATIVO',
    statement: 'Esta compilação estática executa lógica determinística no navegador sem chave ou chamada à API Gemini, mas não é declarada “Offline-First” nem “livre de alucinações” (fontes tipográficas usam rede com fallback local; erros humanos/de código continuam possíveis).',
    state: 'OBSERVADO',
    genealogy: '[T]',
    support: 'Inspeção de index.html, AuditSection.tsx e ausência de Service Worker.',
    falsifierOrStatus: 'Afirmação residual de “Offline-First” ou promessa absoluta de “ausência de alucinações” na interface ou documentação.',
    segmentRef: 'SEG-F01-A',
  },
];
