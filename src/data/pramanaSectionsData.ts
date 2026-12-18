/**
 * LVCRETIVS — Seções §§1–14 do Relatório PRAMANA 5.1 e Fichas Formais de Equações (11 campos obrigatórios)
 * Fonte única: private_corpus/RELATORIO_LUCRECIO_PRAMANA_5_1_7971e11c.md (L1–720)
 * Governança: TRUTHMODE OCKHAM EPISTÊMICO v3.0 · FAIL-CLOSED
 */
import type { EpistemicState } from '../math/causalDagAndGate';

export interface PramanaFormulaCardData {
  id: string;
  sectionRef: string;
  moduleRef: string;
  title: string;
  latex: string;
  notation: string;
  symbols: string[];
  units: string;
  domain: string;
  assumptions: string;
  derivation: string;
  stepByStep: string;
  result: string;
  interpretation: string;
  limitations: string;
  falsifier: string;
}

export interface PramanaTableData {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface PramanaCrossLink {
  label: string;
  target: string; // e.g., '#cap-2', '#lab-a', 'pramana:modules:R01'
}

export interface PramanaSectionData {
  id: string; // 's1' .. 's14'
  anchor: string; // 'pramana-s1' .. 'pramana-s14'
  number: string; // '§1' .. '§14'
  title: string;
  lineRange: string;
  epistemicState: EpistemicState;
  genealogy: string;
  summary: string;
  blocks: {
    subtitle?: string;
    paragraphs: string[];
  }[];
  tables?: PramanaTableData[];
  formulas?: PramanaFormulaCardData[];
  crossLinks: PramanaCrossLink[];
}

export const PRAMANA_SECTIONS_DATA: PramanaSectionData[] = [
  {
    id: 's1',
    anchor: 'pramana-s1',
    number: '§1',
    title: 'Resposta e tese central (inclui §1.1 Limite material da tarefa)',
    lineRange: 'L10–33',
    epistemicState: 'OBSERVADO',
    genealogy: '[OBSERVADO · A01] + [A — INFORMAÇÃO_INFERIDA_PELO_SISTEMA]',
    summary:
      'Traduz problemas epistemológicos de De rerum natura (referente, mediação, composição, pluralidade causal, temporalidade) em sete requisitos operacionais modernos, sob regime PROCESSAMENTO_INCOMPLETO e sem atribuir matemática moderna a Lucrécio.',
    blocks: [
      {
        subtitle: 'Tese central condicionada',
        paragraphs: [
          'O material atribuído a Lucrécio distingue coisas e propriedades, processos não diretamente visíveis e aparências sensíveis, composição e organização, causas alternativas e limites de conclusão. A documentação resulta de extração da edição declarada (Bosch, 1976), não de cotejo independente de manuscritos.',
          'O vínculo fértil com ciência de dados consiste em sete exigências operacionais: (1) identificar o referente antes de contar; (2) separar fenômeno, registro, representação e inferência; (3) reconhecer mecanismos de geração/medição; (4) decompor compostos preservando ordem e contexto; (5) investigar hipóteses rivais e recusar unicidade sem identificabilidade; (6) comparar observações temporalmente compatíveis; (7) usar matemática, estatística e documentação como controles que a analogia antiga não provê.',
        ],
      },
      {
        subtitle: '1.1 Limite material da tarefa e escopo de leitura',
        paragraphs: [
          'Os cinco anexos (A01–A05) foram verificados em bytes e hashes, com leitura dirigida da parte temática dos seis livros, sem inspeção palavra por palavra das linhas bilíngues/OCR nem acesso às imagens do PDF de 607 páginas. A varredura web cobriu 106 raízes e 113 sublinks adicionais, permanecendo não fechada recursivamente (14.184 URLs candidatas não abertas). Logo, a completude exaustiva literal permanece PROCESSAMENTO_INCOMPLETO / NÃO_VERIFICADO.',
        ],
      },
    ],
    crossLinks: [
      { label: 'Cap. 0 (Tese LVCRETIVS)', target: '#cap-0' },
      { label: 'Matriz §12 (101 Tópicos)', target: 'pramana:metamatrix' },
      { label: 'Cobertura PRAMANA 5.1', target: 'pramana:coverage' },
    ],
  },
  {
    id: 's2',
    anchor: 'pramana-s2',
    number: '§2',
    title: 'Contrato semântico, termos, premissas e genealogia',
    lineRange: 'L34–55',
    epistemicState: 'OBSERVADO',
    genealogy: '[O] + [A] + [T] — Separação estrita',
    summary:
      'Fixa referentes e proibições semânticas (dado ≠ bit, vazio ≠ NULL, simulacrum ≠ dataset, causa compatível ≠ causa identificada), separando marcadores genealógicos [O]/[A]/[T] e premissas P1–P4.',
    blocks: [
      {
        paragraphs: [
          'A notação [O] indica fundamento textual localizável; [A], analogia/adaptação contemporânea; [T], controle técnico atual. Essa genealogia não altera o estado epistêmico da evidência. Domínio de referência: análise científica geral com exemplos sintéticos adimensionais ou de unidade declarada, sem população empírica comum nem estimativa factual de efeito no mundo.',
          'Premissas admissíveis: P1 (reconstrução lógica de passagens explícitas), P2 (transposição requer equivalência de problema e estrutura), P3 (métodos modernos exigem requisitos próprios) e P4 (cálculos sintéticos são condicionais aos inputs). Contraexemplo: a discussão física do vazio não define NULL ou ausência em banco de dados.',
        ],
      },
    ],
    tables: [
      {
        caption: 'Contrato Semântico Canônico (§2 · L36–48)',
        headers: ['Termo', 'Referente adotado', 'Proibição ou restrição'],
        rows: [
          ['Lucrécio / obra', 'Argumentos localizáveis em A01 (português e latim–espanhol extraído)', 'Não atribuir ao autor conceitos que surgem apenas no relatório moderno'],
          ['Dado', 'Representação registrada de atributo, evento, relação ou medida em esquema', 'Bit, registro, medição e entidade não são equivalentes'],
          ['Informação', 'Representação interpretada; em Shannon, redução de incerteza sob distribuição', 'Não identificar significado ou verdade com entropia'],
          ['Conhecimento', 'Conclusão sustentada e revisável segundo evidência, inferência e método', 'Não confundir correção lógica, crença, documentação e verdade empírica'],
          ['Simulacrum', 'Formas/imagens materiais na doutrina antiga da percepção', 'Não traduzir literalmente por dataset, pacote de rede ou sensor'],
          ['Primordia', 'Constituintes físicos postulados no atomismo antigo', 'Não equivale a bit, átomo químico atual, linha de tabela ou indivíduo'],
          ['Causa', 'Mecanismo explicativo proposto / contraste intervencional sob modelo', 'Hipótese compatível ≠ causa identificada'],
          ['Vazio', 'Conceito físico do texto', 'Não equiparar a NULL, missing ou zero'],
          ['Movimento / tempo', 'Mudança/acontecimento no texto; temporalidade do registro e modelo', 'Não colapsar instante do evento, recepção e processamento'],
          ['Relação', 'Correspondência funcional entre problema antigo e método atual', 'Não inferir que Lucrécio antecipou formalmente o método moderno'],
          ['Matriz', 'Arranjo indexado de dados/predicados/coeficientes com regras de unidade', 'Não converter compatibilidade qualitativa em coeficiente observado'],
        ],
      },
    ],
    crossLinks: [
      { label: 'Cap. 3 (Contrato Semântico)', target: '#cap-3' },
      { label: 'Módulo R03 (Grain & NULL)', target: 'pramana:modules:R03' },
    ],
  },
  {
    id: 's3',
    anchor: 'pramana-s3',
    number: '§3',
    title: 'Fundamentos textuais por Livro (I–VI) e ciclo analítico (§3.7)',
    lineRange: 'L56–111',
    epistemicState: 'OBSERVADO',
    genealogy: '[OBSERVADO · A01 I–VI] + [A/T]',
    summary:
      'Mapeia cada um dos seis livros de A01 para nexos estruturais contemporâneos (proveniência, combinatória, nível de análise, cadeia observacional X→M→Y→T(Y)→q̂→c, vazamento temporal, pluralidade causal) e sintetiza nove etapas do ciclo analítico.',
    blocks: [
      {
        subtitle: 'Livros I–III (§3.1–§3.3)',
        paragraphs: [
          'Livro I (I.02–I.14, âncora "nullam rem e nilo gigni diuinitus umquam" L970): motiva proveniência de entradas e regras, reconciliação de fluxos e ponte observacional para variáveis latentes, sem deduzir conservação de bits da conservação da matéria.',
          'Livro II (II.02–II.13, âncora "concursus motus ordo positura figurae" L2234/5646): motiva chaves, ordem sequencial (AB ≠ BA), matriz de incidência separada de matriz de compatibilidade e fluxo interno vs. média constante, recusando equiparar o clinamen a ruído gaussiano ou PRNG.',
          'Livro III (III.02–III.11): separa unidade de análise e média agregada, destacando viés de seleção/atrito em medidas longitudinais.',
        ],
      },
      {
        subtitle: 'Livros IV–VI (§3.4–§3.6)',
        paragraphs: [
          'Livro IV (IV.01–IV.10, âncora "propter opinatus animi quos addimus ipsi" L9688): explicita a cadeia X → M → Y → T(Y) → q̂ → c, separando dado bruto (RAW), instrumento e interpretação.',
          'Livro V (V.04–V.23, âncora "paulatim docuit pedetemptim progredientis" L15142): motiva divisão cronológica sem vazamento futuro, viés de sobrevivência e contratos de viabilidade.',
          'Livro VI (VI.02–VI.19, âncora "non satis est, uerum pluris, unde una tamen sit" L16855): fundamenta o diagnóstico diferencial sob causas múltiplas sem presumir exclusividade ou exaustividade.',
        ],
      },
    ],
    tables: [
      {
        caption: 'Síntese por Etapas do Ciclo Analítico (§3.7 · L100–110)',
        headers: ['Etapa', 'Problema textual', 'Procedimento moderno independente', 'Artefato de saída'],
        rows: [
          ['Formulação', 'Referentes, propriedades, escopo (I.01, I.07)', 'Dicionário, pergunta, unidade, universo', 'contrato semântico'],
          ['Aquisição', 'Simulacros, propagação e condições (IV.01–IV.09)', 'Modelo de medição, coleta, OCR, calibragem, timestamps', 'RAW, metadados, logs'],
          ['Tratamento', 'Partes e arranjos (I.08, II.08–II.10)', 'Chave, dedup, join, dimensionalidade, máscara missing', 'CLEANED/HARMONIZED'],
          ['EDA', 'Aparências, contraste e diferenças (IV.05; VI.03)', 'Distribuição, qualidade, outliers, visualização contextual', 'diagnóstico'],
          ['Formalização', 'Princípios e objeções (I.10–I.12; V.03)', 'Predicados, tipos, condições, prova e contramodelos', 'IR, ledger'],
          ['Modelagem', 'Processos e efeitos (I.04; II.13; III.07)', 'Álgebra, dinâmica, estimadores, validação', 'modelo documentado'],
          ['Causalidade', 'Pluralidade de mecanismos (V.07, VI.11)', 'DAG/identificação, experimento, sensibilidade', 'estimand e limites'],
          ['Validação', 'Juízo adicionado, hipótese alternativa (IV.06, VI.11)', 'Erros numéricos, confirmação/refutação, holdout, revisão', 'resultados e refutadores'],
          ['Disseminação', 'Escrita/memória/experiência (V.23)', 'Proveniência, versão, auditoria, documentação', 'relatório reexecutável e revisável'],
        ],
      },
    ],
    crossLinks: [
      { label: 'Cap. 1 (Livros I–VI)', target: '#cap-1' },
      { label: 'Matriz §12 (101 Tópicos)', target: 'pramana:metamatrix' },
    ],
  },
  {
    id: 's4',
    anchor: 'pramana-s4',
    number: '§4',
    title: 'Confronto crítico com o relatório anterior e o registro da conversa',
    lineRange: 'L112–132',
    epistemicState: 'CONFLITANTE',
    genealogy: '[OBSERVADO · A02/A03] + [T — Correções PRAMANA 5.1]',
    summary:
      'Preserva o núcleo útil de A02/A03 enquanto corrige 12 extrapolações (conservação ≠ bits, canal identidade ≠ perda obrigatória, RAW ≠ realidade, VI.11 ≠ exclusividade, tempo em 3 variáveis, rejeição da tese de eficácia não medida e de antimatematismo global).',
    blocks: [
      {
        paragraphs: [
          'O registro da conversa (A02) é incompleto e incorpora A01; as 49 páginas de A03 coincidem textualmente com A02 após normalização de espaços (sem independência). A versão PRAMANA 5.1 mantém o que resiste a escrutínio e restringe afirmações excessivas, incluindo a correção da citação Bennett H07 (parrhesia 35 · 2022 · 119–151).',
          'Passagem adversarial interna: a tese forte de antecipação histórica não é necessária nem sustentada; se uma analogia não oferece distinção útil ou algoritmo verificável para o problema concreto, deve ser descartada.',
        ],
      },
    ],
    tables: [
      {
        caption: 'Confronto Crítico: O que Preservar vs. O que Corrigir (§4 · L116–129)',
        headers: ['Objeto do confronto', 'Preservar', 'Corrigir / restringir'],
        rows: [
          ['Princípio de conservação × proveniência', 'Ideia de transformação rastreável', 'Conservação física não implica preservação de todo dado ou informação'],
          ['Simulacros × sinal', 'Representação mediada, condições de recepção', 'Canal não precisa ter atenuação ou ruído; identidade é contramodelo; sinal, dado e sentido diferem'],
          ['Sentidos × RAW', 'Distinguir observação de juízo', 'OCR, instrumentos e coleta erram; RAW não garante veracidade'],
          ['Shannon e torre', 'Colapso observacional como modelo de perda', 'I(X;Y)=H(Y)−H(Y|X); H(N) exige ruído aditivo independente e bijeção; I ≠ capacidade ou taxa'],
          ['Causas múltiplas', 'Não precipitar seleção de causa singular', 'Exclusividade e exaustividade são hipóteses adicionais, não consequência geral de VI.11'],
          ['Regras de perda', 'Declarar custos e abstenção', 'Probabilidade uniforme, limiar e custo não se transportam ao domínio empírico automaticamente'],
          ['Analogia à falácia ecológica', 'Não transportar propriedades sem validar nível', 'Crítica à homeomeria difere do argumento estatístico sobre agregação'],
          ['Tempo e atraso', 'Distinguir eventos de registros', 'event time, ingest time e processing time são três variáveis distintas'],
          ['Classificação pré-analítica', 'Governança de dados e evidência', 'Relações também alcançam EDA, modelo inverso, séries, causalidade e refutação'],
          ['“Serventia intacta”', 'Hipótese interpretativa de utilidade', 'Sem benchmark ou métrica calibrada que demonstre eficácia ou superioridade'],
          ['Alegação de rejeição à matemática', 'Delimitar minima físicos', 'Não se infere recusa global de toda matemática a partir dos constituintes mínimos'],
          ['Autoridade historiográfica', 'Edições e interpretação contextual', 'Sem original/manuscrito; Bennett H07 traz parrhesia 35 · 2022 · 119–151'],
        ],
      },
    ],
    crossLinks: [
      { label: 'Cap. 2 (Terapêutica Epistêmica)', target: '#cap-2' },
      { label: 'Apêndice II & H07', target: 'pramana:appendices' },
    ],
  },
  {
    id: 's5',
    anchor: 'pramana-s5',
    number: '§5',
    title: 'Formalização lógica e identificabilidade (R02 & §5.5 Ax=b)',
    lineRange: 'L133–168',
    epistemicState: 'CALCULADO',
    genealogy: '[T — Lógica clássica bivalente e álgebra linear exata]',
    summary:
      'Formaliza Modus Tollens com hipóteses auxiliares A (L1a/L1b), afirmação ilegítima do consequente (L2), disjunção vs. causa única sob ExactlyOne artificial (L3a/L3b), falha de canal (L4) e o teorema de não identificabilidade em Ω_E e sistemas lineares Ax = b.',
    blocks: [
      {
        paragraphs: [
          'Os casos L1a–L4 são avaliados por enumeração exaustiva bivalente no módulo R02, distinguindo validade não vacilante (conjuntos de modelos das premissas não vazios sem contramodelo) de inferências inválidas com contramodelos explícitos.',
          'Em §5.5, quando dois mundos w1, w2 ∈ Ω_E possuem exatamente a mesma observação O(w1)=O(w2) mas alvos distintos q(w1)≠q(w2), nenhum estimador determinístico d(O) identifica pontualmente q. Em Ax=b, q=cᵀx é identificável se e somente se cᵀz=0 para todo z ∈ ker(A), isto é, c ∈ rowspace(A).',
        ],
      },
    ],
    formulas: [
      {
        id: 'f-s5-l1',
        sectionRef: '§5.1',
        moduleRef: 'R02',
        title: 'Modus Tollens com condições auxiliares (Duhem–Quine formal)',
        latex: String.raw`((H \land A) \to O) \land \neg O \models \neg(H \land A) \equiv \neg H \lor \neg A, \qquad \not\models \neg H`,
        notation: 'Lógica proposicional clássica bivalente; ⊨ consequência semântica.',
        symbols: ['H: hipótese substantiva', 'A: condições auxiliares (instrumento/medição)', 'O: previsão observável'],
        units: 'Booleano {false, true} (adimensional)',
        domain: 'Valorações V ∈ {0,1}³ (2³ = 8 casos)',
        assumptions: 'Bivalência clássica e implicação material.',
        derivation: 'Se H∧A fosse verdadeiro sob P1, seguiria O, contradizendo ¬O; porém H=V, A=F, O=F satisfaz P1 e P2 com ¬H=F.',
        stepByStep: '8 valorações → 3 modelos das premissas; L1a (¬(H∧A)) tem 0 contramodelos; L1b (¬H) tem contramodelo {H:true, A:false, O:false}.',
        result: 'L1a: valid_nonvacuous=true (3 modelos, 0 contramodelos); L1b: false (1 contramodelo).',
        interpretation: 'Falha de previsão O refuta o pacote (H∧A), exigindo auditar medição/escopo antes de descartar H.',
        limitations: 'Não atribui pesos probabilísticos às falhas em H versus A.',
        falsifier: 'Qualquer valoração onde as premissas sejam verdadeiras e ¬(H∧A) falsa (inexistente na lógica clássica).',
      },
      {
        id: 'f-s5-id',
        sectionRef: '§5.5',
        moduleRef: '§4.1',
        title: 'Identificabilidade linear em sistemas Ax = b e alvo q = cᵀx',
        latex: String.raw`Ax = b,\quad q = c^\top x \quad \text{identificado} \iff \forall z \in \ker(A),\; c^\top z = 0 \iff c \in \operatorname{rowspace}(A)`,
        notation: 'Álgebra linear sobre ℚ/ℝ; ker(A) = {z : Az = 0}.',
        symbols: ['A ∈ ℝ^{m×n}: matriz de observação', 'b ∈ ℝ^m: vetor observado', 'c ∈ ℝ^n: funcional alvo', 'z ∈ ker(A): perturbação invisível'],
        units: 'Compatíveis por coluna de A e coordenadas de c',
        domain: 'Sistema consistente (b ∈ colspace(A)); exemplo canônico x+y=10 com x,y ∈ ℝ ou ≥ 0',
        assumptions: 'Modelo linear exato Ax=b sem erro não modelado de especificação.',
        derivation: 'Toda solução escreve-se x₀+z com Az=0. Logo q(x₀+z) = cᵀx₀ + cᵀz é constante para todo z ∈ ker(A) sse cᵀz = 0, equivalendo a c ⟂ ker(A) = rowspace(A).',
        stepByStep: 'Em x+y=10: A=[1 1], ker(A)=span{(1,−1)}. Para q=x+y (c=[1,1]), cᵀ(1,−1)=0 (identificado: 10). Para q=x (c=[1,0]), cᵀ(1,−1)=1≠0 (não identificado; sob x,y≥0, x∈[0,10]).',
        result: 'q=x+y: 10 (único); q=x: ℝ irrestrito ou [0,10] com não negatividade.',
        interpretation: 'Equivalência observacional impede estimativa pontual; exige covariáveis/restrições adicionais ou reporte de intervalo admissível.',
        limitations: 'Não testa automaticamente se as equações Ax=b correspondem ao processo gerador real.',
        falsifier: 'Exibir z ∈ ker(A) com cᵀz ≠ 0 demonstra não identificabilidade pontual de q.',
      },
    ],
    crossLinks: [
      { label: 'Módulo Interativo R02 (Lógica)', target: 'pramana:modules:R02' },
      { label: 'Identificabilidade §4.1 (Ax=b)', target: 'pramana:modules:IDENT' },
      { label: 'Lab (c) Contramodelos', target: '#lab-c' },
    ],
  },
  {
    id: 's6',
    anchor: 'pramana-s6',
    number: '§6',
    title: 'Teoria da informação e medição: torre como exemplo sintético (R01)',
    lineRange: 'L169–208',
    epistemicState: 'CALCULADO',
    genealogy: '[A/T — Shannon (H08, 1948) sobre fixture sintético]',
    summary:
      'Define entropia H(X), entropia condicional H(X|Y) e informação mútua I(X;Y) para a torre binária {Q,R}, provando que canal identidade (I=1) refuta degradação universal, colapso (I=0) anula distinção e o canal parcial da torre gera I ≈ 0,108032 bit sob duas fórmulas concordantes.',
    blocks: [
      {
        paragraphs: [
          'Não existem medições históricas de torres; todas as probabilidades de entrada p(X) e a matriz estocástica por linhas K(y|x) são estipuladas. A redução a H(Y|X)=H(N) só vale sob ruído aditivo N independente em grupo discreto onde N ↦ X+N é bijetiva.',
          'Em medição Y = M(X,Z) + ε, não se assume independência, normalidade ou aditividade de ε sem justificativa. Em pipelines de dados, requer auditoria de RAW, código, unidade e taxa de erro de OCR.',
        ],
      },
    ],
    tables: [
      {
        caption: 'Distribuição Conjunta Sintética da Torre R01 (§6 · Exemplo 2 · L194–198)',
        headers: ['X / Y', 'Y = Q (Registrada Quadrada)', 'Y = R (Registrada Redonda)', 'Marginal p(X)'],
        rows: [
          ['X = Q (Real Quadrada)', '1/10 (0,10)', '2/5 (0,40)', '1/2 (0,50)'],
          ['X = R (Real Redonda)', '0 (0,00)', '1/2 (0,50)', '1/2 (0,50)'],
          ['Marginal p(Y)', '1/10 (0,10)', '9/10 (0,90)', '1'],
        ],
      },
    ],
    formulas: [
      {
        id: 'f-s6-shannon',
        sectionRef: '§6',
        moduleRef: 'R01',
        title: 'Entropia de Shannon, Entropia Condicional e Informação Mútua',
        latex: String.raw`H(X)=-\sum_x p(x)\log_2 p(x),\qquad I(X;Y)=H(X)-H(X\mid Y)=\sum_{x,y:p(x,y)>0}p(x,y)\log_2\frac{p(x,y)}{p(x)p(y)}`,
        notation: 'Logaritmo na base 2 (unidade bit); convenção 0·log₂0 := 0.',
        symbols: ['X ∈ {Q,R}: forma verdadeira sintética', 'Y ∈ {Q,R}: forma registrada', 'K(y|x): matriz do canal (soma por linha = 1)'],
        units: 'bits (não é taxa bits/s nem probabilidade de verdade semântica)',
        domain: 'p(x) ≥ 0, Σp(x)=1; K(y|x) ≥ 0, Σ_y K(y|x)=1',
        assumptions: 'Alfabeto finito, distribuição discreta normalizada e canal discreto sem memória.',
        derivation: 'Da regra da cadeia H(X,Y)=H(X)+H(Y|X)=H(Y)+H(X|Y) segue I(X;Y)=H(X)−H(X|Y)=H(Y)−H(Y|X), idêntico à divergência KL entre p(x,y) e p(x)p(y).',
        stepByStep: 'p(Q)=p(R)=1/2 ⇒ H(X)=1. K(R|Q)=4/5, K(R|R)=1 ⇒ p(Y=Q)=1/10, p(Y=R)=9/10 ⇒ p(X=Q|Y=R)=4/9 ⇒ H(X|Y)=(9/10)·h(4/9) ≈ 0,891968453854 bit.',
        result: 'I(X;Y) ≈ 0,108031546145600047 bit; H(Y) ≈ 0,468996 bit; H(Y|X) ≈ 0,360964 bit; identidade=1; colapso=0.',
        interpretation: 'Mede apenas redução de incerteza sintática sob modelo; I alto é compatível com erro factual sistemático se o canal permutar rótulos.',
        limitations: 'Não estima fidelidade empírica de torres reais; capacidade C = max_{p(x)} I(X;Y) difere de I para p fixo.',
        falsifier: 'Violação de normalização (Σp ≠ 1 ou linha de K ≠ 1) ou divergência > tolerância entre as duas fórmulas de I(X;Y).',
      },
    ],
    crossLinks: [
      { label: 'Módulo Interativo R01 (Canal & Reconciliação)', target: 'pramana:modules:R01' },
      { label: 'Lab (g) Canal da Torre', target: '#lab-g' },
      { label: 'Cap. 3 (Shannon)', target: '#cap-3' },
    ],
  },
  {
    id: 's7',
    anchor: 'pramana-s7',
    number: '§7',
    title: 'Engenharia de dados, identidade, combinatória e matrizes (R03–R05)',
    lineRange: 'L209–245',
    epistemicState: 'CALCULADO',
    genealogy: '[A/T — Relacional, combinatória e álgebra matricial]',
    summary:
      'Distingue grain linha ≠ evento ≠ pessoa preservando NULL e limites [3,4] (R03), cardinalidade de inner join Σa_k b_k, combinatória teórica vs. admissibilidade K(z)=1 para n=20 (R04), e matrizes de incidência G=BᵀB, booleana G^(b), comparabilidade sob ausência e determinante (R05).',
    blocks: [
      {
        paragraphs: [
          'Em R03, somar a coluna q sem deduplicar gera 13; por eventos únicos e1..e5 obtém-se 11; p5=NULL permanece sem coerção a zero nem atribuição automática. O intervalo [3,4] pessoas só é válido sob premissas explícitas de mapeamento 1:1 evento→pessoa.',
          'Em R04, n=20 produz 190 pares, 1.140 trios, 380 pares ordenados e 1.048.575 subconjuntos não vazios, porém o espaço admissível 𝒜={z∈{0,1}ⁿ : K(z)=1} exige checagem semântica, compatibilidade e segurança antes da avaliação.',
          'Em R05, B (4×3) gera matriz aritmética G=BᵀB com diagonal 3 e fora da diagonal 2, e matriz booleana G^(b) toda 1; produto AB exige compatibilidade semântica no eixo interno k, não apenas dimensão n.',
        ],
      },
    ],
    tables: [
      {
        caption: 'Relação Sintética R(linha, evento, pessoa, q) (§7.1 · R03 · L215–222)',
        headers: ['linha', 'evento', 'pessoa', 'q (itens)'],
        rows: [
          ['1', 'e1', 'p1', '2'],
          ['2', 'e1', 'p1', '2'],
          ['3', 'e2', 'p1', '1'],
          ['4', 'e3', 'p2', '3'],
          ['5', 'e4', 'p3', '1'],
          ['6', 'e5', 'NULL', '4'],
        ],
      },
    ],
    formulas: [
      {
        id: 'f-s7-join-comb',
        sectionRef: '§7.1–§7.3',
        moduleRef: 'R03–R05',
        title: 'Inner Join, Combinatória Restrita K(z)=1, Coocorrência e Determinante',
        latex: String.raw`|A\bowtie_k B|=\sum_k a_k b_k,\quad \binom{n}{k}=\frac{n!}{k!(n-k)!},\quad G=B^\top B,\quad \det\begin{pmatrix}a&b\\c&d\end{pmatrix}=ad-bc`,
        notation: 'a_k, b_k multiplicidades da chave k; B ∈ {0,1}^{4×3} matriz de incidência.',
        symbols: ['n: fatores distintos (20 em R04)', 'K(z): conjunção de restrições de admissibilidade', 'G_jk: contagem de entidades compartilhadas'],
        units: 'linhas / subconjuntos / entidades / escalar adimensional',
        domain: 'k inteiro com 0 ≤ k ≤ n; chaves não nulas em joins controlados',
        assumptions: 'Unicidade/semântica declarada das chaves; ausência de imputação automática de NULL.',
        derivation: 'Contagem por pares cartesianos por chave para join; arranjos n!/(n−k)! divididos por k!; produto interno de colunas de B.',
        stepByStep: 'R03: soma bruta=13, dedup=11, pessoas∈[3,4]. R04(n=20): C(20,2)=190, C(20,3)=1140, dir=380, 2²⁰−1=1.048.575. R05: det([[2,1],[3,4]])=8−3=5.',
        result: 'R03={rows:6, events:5, known:3, unk:1, raw:13, dedup:11}; R05 G diag=3, off=2, G^(b)=1, det=5.',
        interpretation: 'Multiplicação algébrica de matrizes ou joins válida dimensionalmente pode ser inválida semanticamente se unidades ou grãos divergirem.',
        limitations: 'Expansão fatorial de determinante é apenas conceitual; implementação geral usa eliminação gaussiana exata em ℚ.',
        falsifier: 'Violação de unicidade de chave (e1 com valores conflitantes) ou tentativa de join com multiplicidade >1 sem contrato explícito.',
      },
    ],
    crossLinks: [
      { label: 'Módulos R03 / R04 / R05', target: 'pramana:modules:R03' },
      { label: 'Cap. 3 (Dados & Joins)', target: '#cap-3' },
    ],
  },
  {
    id: 's8',
    anchor: 'pramana-s8',
    number: '§8',
    title: 'Estatística, modelagem, causalidade e séries temporais (R06–R09, R14, ATE)',
    lineRange: 'L246–292',
    epistemicState: 'CALCULADO',
    genealogy: '[T — Estatística, inferência causal e séries temporais]',
    summary:
      'Reúne EDA descritiva em z=(1,2,3,4,10) (R07), OLS exato em (1,2,3)→(2,3,5) (R06), paradoxo de Simpson com padronização 1/2 (R08), identificação discreta de ATE (positivity/exchangeability/consistency), Bayes com bloqueio de cópia duplicada (R09) e alinhamento temporal t_e/t_r/t_p + MAE (R14).',
    blocks: [
      {
        paragraphs: [
          'Em §8.1 (R07), a discrepância média=4 vs. mediana=3 motiva inspecionar caudas/medida, nunca excluir o valor 10 automaticamente. Em §8.2 (R06), OLS exige S_xx > 0 e usa QR/SVD quando mal condicionado.',
          'Em §8.3 (R08), A vence em ambos os estratos (90% vs. 80%; 30% vs. 20%), perde no agregado bruto (39/110 ≈ 35,5% vs. 82/110 ≈ 74,5%) e vence sob padronização igualitária (3/5 vs. 1/2).',
          'Em §8.5 (R09), atualizar com E2 idêntica a E1 exige P(E1,E2|H)=P(E1|H), bloqueando dupla contagem ingênua. Em §8.6 (R14), t_e (evento), t_r (recepção) e t_p (processamento) impedem vazamento futuro.',
        ],
      },
    ],
    tables: [
      {
        caption: 'Fixture Paradoxo de Simpson R08 (§8.3 · L264–268)',
        headers: ['Estrato', 'Grupo A (sucessos/total)', 'Grupo B (sucessos/total)'],
        rows: [
          ['Estrato 1', '9/10 (0,90)', '80/100 (0,80)'],
          ['Estrato 2', '30/100 (0,30)', '2/10 (0,20)'],
          ['Agregado bruto', '39/110 (≈ 0,3545)', '82/110 = 41/55 (≈ 0,7455)'],
        ],
      },
    ],
    formulas: [
      {
        id: 'f-s8-ols-ate',
        sectionRef: '§8.2 & §8.4',
        moduleRef: 'R06 & ATE',
        title: 'Mínimos Quadrados Ordinários (R06) e Identificação Causal Discreta (ATE)',
        latex: String.raw`b=\frac{S_{xy}}{S_{xx}},\; a=\bar y-b\bar x\;(S_{xx}>0),\qquad \text{ATE}=\sum_z\big(E[Y\mid A=1,Z=z]-E[Y\mid A=0,Z=z]\big)P(Z=z)`,
        notation: 'A ∈ {0,1} tratamento; Z pré-tratamento; Y desfecho.',
        symbols: ['S_xx, S_xy: soma de quadrados/produtos centrados', 'a, b: intercepto e inclinação OLS', 'ATE: efeito médio do tratamento na população'],
        units: 'Unidade de b é un(y)/un(x); ATE em unidade de Y',
        domain: 'S_xx > 0 (OLS); positividade 0 < P(A=1|Z=z) < 1 para todos os z com P(Z=z) > 0 (ATE)',
        assumptions: 'OLS: linearidade/convexidade estrita se colunas LI (não implica causalidade). ATE: consistência, intercambialidade condicional Y(a)⊥A|Z, positividade, sem interferência e sem ajustar mediador/colisor.',
        derivation: 'Zerando gradiente de SSE(a,b) no caso OLS; lei da esperança total + troca de E[Y(a)|Z] por E[Y|A=a,Z] sob intercambialidade/consistência.',
        stepByStep: 'R06: x̄=2, ȳ=10/3, S_xx=2, S_xy=3 ⇒ b=3/2, a=1/3, predições=(11/6,10/3,29/6), resíduos=(1/6,−1/3,1/6), SSE=1/6.',
        result: 'R06: a=1/3, b=3/2, SSE=1/6. R09: posterior=4/13. R08: padronizado A=3/5 vs B=1/2. R14: MAE=1.',
        interpretation: 'OLS estima melhor projeção linear sob o modelo; só se torna estimador causal se o desenho satisfizer identificação.',
        limitations: 'Não foi executado DoWhy/EconML nesta sessão; dados de treino não constituem validação externa.',
        falsifier: 'S_xx = 0 torna b indefinido; violação de positividade (estrato vazio em A=0 ou A=1) bloqueia cálculo de ATE.',
      },
    ],
    crossLinks: [
      { label: 'Módulos R06 / R07 / R08 / R09 / R14', target: 'pramana:modules:R06' },
      { label: 'Identificação ATE (§4.1)', target: 'pramana:modules:IDENT' },
      { label: 'Lab (b) Simpson', target: '#lab-b' },
    ],
  },
  {
    id: 's9',
    anchor: 'pramana-s9',
    number: '§9',
    title: 'Cálculo diferencial, integral, numérico, intervalos e conservação (R10–R12)',
    lineRange: 'L293–328',
    epistemicState: 'CALCULADO',
    genealogy: '[T — Análise numérica DLMF §§3.1–3.7 e aritmética racional/intervalar]',
    summary:
      'Executa diferença central em t³ com cota de truncamento M₃h²/6 e aviso de ruído η/h, quadratura de Trapézio e Simpson em t² (com n par obrigatório), Euler explícito em y\'=t, balanço estoque-fluxo com resíduo −1 (R11) e razão intervalar [98,102]/[9,11] com bloqueio se 0 ∈ denominador (R12).',
    blocks: [
      {
        paragraphs: [
          'Os métodos numéricos aqui implementados são estritamente modernos (DLMF W018–W024), usando aritmética racional exata (BigInt Fraction) sem reivindicar certificação externa transcendental.',
          'Em diferenciação numérica sob erro de medição η, diminuir h reduz erro de truncamento O(h²) mas amplifica erro de arredondamento/medição na ordem η/h. No balanço S₁=S₀+I−O (105 vs 104 registrado, resíduo −1), o código registra discrepância sem inventar causa omitida.',
        ],
      },
    ],
    formulas: [
      {
        id: 'f-s9-calc',
        sectionRef: '§9.1–§9.4',
        moduleRef: 'R10–R12',
        title: 'Diferença Central, Trapézio, Simpson, Euler, Balanço e Razão Intervalar',
        latex: String.raw`|D_0-f'(t)|\le \frac{M_3 h^2}{6} + \frac{\eta}{h},\quad |T_n-I|\le \frac{(b-a)h^2 M_2}{12},\quad |S_n-I|\le \frac{(b-a)h^4 M_4}{180},\quad \frac{[a_L,a_U]}{[b_L,b_U]}=\left[\frac{a_L}{b_U},\frac{a_U}{b_L}\right]`,
        notation: 'f(t)=t³ (R10 diff); ∫₀¹t²dt (R10 quad); y\'=t, y(0)=0 (R10 ODE); b_L > 0 para razão intervalar positiva.',
        symbols: ['M_k: cota sup |f^{(k)}| no intervalo', 'h=(b−a)/n: passo', 'η: ruído máximo por avaliação', 'B = S_rec − (S₀+I−O): resíduo'],
        units: 'f/t, ∫f dt, estoque u, razão adimensional/composta',
        domain: 'h > 0; n ≥ 1 inteiro (n par obrigatório em Simpson); 0 ∉ [b_L, b_U] em R12',
        assumptions: 'Regularidade C², C³ ou C⁴ conforme a cota; ausência de singularidades ou descontinuidades; compatibilidade de fronteira no balanço.',
        derivation: 'Expansões de Taylor em t±h, integração do erro de interpolação linear/cúbica e monotonicidade da divisão para intervalos estritamente positivos.',
        stepByStep: 'D₀(1, 1/10)=301/100 (err 1/100 = M₃h²/6). T₄(t²)=11/32 (err 1/96 = cota). S₄(t²)=1/3 (err 0). Euler(n=4)=3/8 (err 1/8). R11: 100+12−7=105, reg 104, res −1. R12: [98/11, 34/3].',
        result: 'Todos os valores e cotas de R10–R12 coincidem exatamente com Apêndice Técnico I.',
        interpretation: 'Alta resolução numérica não elimina erro de medição η nem violações de fronteira/denominador contendo zero.',
        limitations: 'Cotas clássicas assumem regularidade suave e aritmética exata.',
        falsifier: 'Passo n ímpar em Simpson, h ≤ 0 ou intervalo denominador contendo zero acionam bloqueio fail-closed.',
      },
    ],
    crossLinks: [
      { label: 'Módulos R10 / R11 / R12', target: 'pramana:modules:R10' },
      { label: 'Cotas Numéricas §4.2', target: 'pramana:modules:NUM' },
    ],
  },
  {
    id: 's10',
    anchor: 'pramana-s10',
    number: '§10',
    title: 'Decisão assimétrica, seletividade, Brier e desenho zero-erro (R13 & R15)',
    lineRange: 'L329–344',
    epistemicState: 'CALCULADO',
    genealogy: '[T — Teoria da decisão estatística e protocolo prospectivo]',
    summary:
      'Calcula perdas esperadas L_+, L_−, L_A com limiares estritos p>0,9 e p<0,1 (empate abstém) e perda 75 de chute uniforme entre 4 causas (R13); cobertura seletiva 33/50 e risco 1/33; Brier=1 para (p=1,y=0); e n_min=299 para limite unilateral r_U ≤ 0,01 com δ=0,05 sob zero erros (R15).',
    blocks: [
      {
        paragraphs: [
          'A minimização de perda esperada só é autorizada APÓS aprovação nos portões de evidência, ética e semântica, utilizando probabilidades genuinamente calibradas (nunca entropia linguística de LLM).',
          'O tamanho amostral n_min=299 (R15) é um cálculo puramente normativo de desenho iid hipotético — não representa amostra empírica testada nem prova de eficácia da analogia lucreciana.',
        ],
      },
    ],
    formulas: [
      {
        id: 'f-s10-dec',
        sectionRef: '§10.1–§10.2',
        moduleRef: 'R13 & R15',
        title: 'Decisão sob Abstenção, Risco Seletivo, Brier e Limite Unilateral Zero-Erro',
        latex: String.raw`L_+=(1-p)C_{FP},\; L_A=C_A,\qquad R=\frac{pa}{pa+(1-p)b},\qquad \text{Brier}=\frac{1}{N}\sum_{i=1}^N(p_i-y_i)^2,\qquad (1-r_0)^n \le \delta`,
        notation: 'Custo de acerto = 0; empate estrito resolve em favor da abstenção.',
        symbols: ['C_FP, C_FN, C_A: custos declarados', 'p=P(S), a=P(G|S), b=P(G|¬S)', 'δ: nível de significância unilateral', 'r₀: taxa máxima admissível'],
        units: 'unidades de perda / probabilidade / Brier ∈ [0,1] / inteiro n',
        domain: 'C_FP,C_FN>0, C_A≥0; cobertura C>0 para risco R; 0 < r₀ < 1, 0 < δ < 1',
        assumptions: 'Probabilidades calibradas (R13) e observações iid representativas sem dependência de cluster (R15).',
        derivation: 'Comparação direta de riscos esperados; Bayes para P(S|G); inversão binomial exata (1−r₀)^n ≤ δ.',
        stepByStep: '100(1−p)<10 ⇒ p>9/10; 4 equiprováveis ⇒ 100·3/4=75. Seletivo: p=1/5, a=1/10, b=4/5 ⇒ C=33/50, R=1/33. R15: (99/100)^299 ≤ 1/20 enquanto n=298 excede.',
        result: 'R13: threshold=9/10, guess_loss=75, coverage=33/50, risk=1/33, Brier=1. R15: n_min=299.',
        interpretation: 'Seletividade só reduz risco abaixo da taxa basal p quando a < b; cobertura zero não significa risco zero.',
        limitations: 'Dados em cluster, atrito ou viés de seleção invalidam a fórmula iid simples de R15.',
        falsifier: 'R ≥ p sempre que a ≥ b; cobertura C = 0 bloqueia risco seletivo.',
      },
    ],
    crossLinks: [
      { label: 'Módulos R13 & R15', target: 'pramana:modules:R13' },
      { label: 'Lab (e) Abstenção & C(τ)', target: '#lab-e' },
    ],
  },
  {
    id: 's11',
    anchor: 'pramana-s11',
    number: '§11',
    title: 'Arquitetura operacional proposta em 10 etapas, Ockham e portão PRAMANA',
    lineRange: 'L345–378',
    epistemicState: 'NÃO_VERIFICADO',
    genealogy: '[T — Governança operacional, PROV-DM (H06) e BFS em grafos]',
    summary:
      'Define o fluxo em 10 etapas (Contrato → RAW+SHA256 → Observação → Qualidade → Transformações ENTITY–ACTIVITY–AGENT → Lógica/Matemática → Estatística → Objeções → Conclusão atômica → Revisão com invalidação por BFS u→v preservando versões), além da parcimônia condicional de Ockham e do portão conjuntivo G = ∏ p_r.',
    blocks: [
      {
        paragraphs: [
          'Na aplicação interativa PRAMANA 5.1 deste ambiente, o fluxo em 10 etapas foi implementado como máquina de estados auditável em memória com trilha ENTITY–ACTIVITY–AGENT, histórico de versões imutável e invalidação localizada via busca em largura (BFS) no grafo dirigido de dependências u → v.',
          'Conforme o documento-fonte, a arquitetura descrita no relatório em PDF não configura implantação em ambiente produtivo externo nem rollback transacional de banco corporativo: trata-se de protocolo analítico e demonstrador determinístico local.',
        ],
      },
    ],
    formulas: [
      {
        id: 'f-s11-gate',
        sectionRef: '§11',
        moduleRef: 'WORKFLOW_BFS',
        title: 'Portão Conjuntivo PRAMANA e Invalidação Localizada por BFS (u → v)',
        latex: String.raw`G_c = \prod_{r \in \mathcal{R}(c)} p_r, \quad p_r \in \{0,1\}, \qquad \text{Revogar}(u) \implies \forall v \in \text{BFS}^+(u),\; \text{bloqueado}(v) = \text{true}`,
        notation: 'Grafo dirigido acíclico de dependência u → v (u fundamenta v).',
        symbols: ['p_r ∈ {0,1}: cumprimento do requisito material r', 'BFS⁺(u): descendentes alcançáveis a partir de u', 'G_c: portão do claim c'],
        units: 'Booleano / grafo discreto',
        domain: 'Conjunto finito de claims atômicos e arestas de proveniência',
        assumptions: 'Dependências declaradas explicitamente no ledger de transformações e evidências.',
        derivation: 'Produto conjuntivo garante bloqueio quando qualquer p_r=0; busca em largura propaga revogação a jusante preservando claims independentes intactos.',
        stepByStep: 'Ao revogar fonte ou alterar etapa upstream (ex.: RAW ou Qualidade), BFS percorre arestas u→v, marca descendentes como INVALIDADO_POR_DEPENDÊNCIA e zera apenas seus portões G_v, sem apagar versões anteriores.',
        result: 'Bloqueio estritamente localizado + preservação integral de versões históricas.',
        interpretation: 'Ockham só compara modelos que já ultrapassaram suficiência explicativa; nunca sacrifica identificação causal ou auditoria.',
        limitations: 'Depende do registro correto das arestas no grafo; não detecta dependências ocultas não declaradas.',
        falsifier: 'Modificação ou revogação de u deixando um descendente v ≠ u com status válido constituiria erro de propagação.',
      },
    ],
    crossLinks: [
      { label: 'Workflow §11 & Grafo BFS Interativo', target: 'pramana:workflow' },
      { label: 'Lab (k) Portão TRUTHMODE', target: '#lab-k' },
    ],
  },
  {
    id: 's12',
    anchor: 'pramana-s12',
    number: '§12',
    title: 'Metamatriz integral dos 101 tópicos temáticos fornecidos (I.01–VI.19)',
    lineRange: 'L379–486',
    epistemicState: 'OBSERVADO',
    genealogy: '[OBSERVADO · A01 cabeçalhos] + [A/T · correspondência exploratória]',
    summary:
      'Alinha todos os 101 cabeçalhos temáticos de A01 em 5 colunas integrais (ID, Tópico textual e posição em A01, Aplicação contemporânea, Nexo e limite, Roteiro), sem resumo ou exclusão, mantendo referências W como inventário documental candidato.',
    blocks: [
      {
        paragraphs: [
          'Distribuição exata verificada programaticamente: Livro I (14), Livro II (13), Livro III (14), Livro IV (18), Livro V (23), Livro VI (19), totalizando 101 tópicos de I.01 a VI.19 sem duplicatas.',
          'Acesse a tabela integral com busca e filtros por livro na aba "Metamatriz §12 (101)" desta área PRAMANA 5.1.',
        ],
      },
    ],
    crossLinks: [
      { label: 'Abrir Tabela Integral 101 Tópicos (§12)', target: 'pramana:metamatrix' },
      { label: 'Cap. 1 (Livros I–VI)', target: '#cap-1' },
    ],
  },
  {
    id: 's13',
    anchor: 'pramana-s13',
    number: '§13',
    title: 'Inventário, confronto das fontes atuais (A01–A05, W001–W106, H01–H09) e cobertura',
    lineRange: 'L487–665',
    epistemicState: 'CALCULADO',
    genealogy: '[OBSERVADO / CALCULADO — hashes, rotas HTTP/web e inventário de links]',
    summary:
      'Consolida hashes SHA-256 dos anexos A01–A05, estatísticas de cobertura e critério de parada (106 raízes + 113 sublinks = 219 tentados; 51.996 ocorrências / 14.373 URLs distintas; 14.184 não tentadas), tabela integral de confronto W001–W106, 19 âncoras de leitura §13.4 e fontes complementares H01–H09.',
    blocks: [
      {
        paragraphs: [
          'O critério de parada efetivo decorreu de escopo temático, disponibilidade técnica e orçamento de download — sem regra de exaustividade atingida (COBERTURA_PARCIAL). Páginas iniciais e repositórios não visitados em sua totalidade funcionam apenas como DESCOBERTA, nunca como certificação de execução de pacotes.',
          'A aba "Apêndices I–II & Cobertura" exibe todas as tabelas §13.1, §13.3 (106 linhas), §13.4 (19 linhas), §13.5 (H01–H09), os 219 registros ACCESS_RECORD completos e as estatísticas do grafo de 14.373 hiperlinks.',
        ],
      },
    ],
    crossLinks: [
      { label: 'Abrir §13 & Apêndice II (W001–W219)', target: 'pramana:appendices' },
      { label: 'Seção Auditoria LVCRETIVS', target: '#auditoria' },
    ],
  },
  {
    id: 's14',
    anchor: 'pramana-s14',
    number: '§14',
    title: 'Claims (C01–C12), divergências, limitações e Auditoria A–L',
    lineRange: 'L667–719',
    epistemicState: 'INSUFICIENTE',
    genealogy: '[T — Revisão manual A–L e códigos ISSUE_CODES]',
    summary:
      'Consolida o ledger C01–C12 do relatório PRAMANA 5.1, explicita que A01/A02/A03 compartilham linhagem não independente, enumera 6 limitações materiais para avanço, detalha a auditoria A–L, lista ISSUE_CODES ativos e bloqueia release global (release_allowed = false).',
    blocks: [
      {
        paragraphs: [
          'Conclusão calibrada (§14.3): existe relação textual e lógico-metodológica defendível entre a problematização lucreciana e a ciência de dados moderna enquanto disciplina de separar fenômeno, mediação, inferência, hipótese concorrente e abstenção; todavia, o mérito técnico decorre das provas e validações contemporâneas, e a tese forte de antecedência formal ou eficácia universal permanece bloqueada/não sustentada.',
          'Consulte os quadros integrais C01–C12, Matriz de Limitações e Auditoria A–L na aba "Apêndices I–II & Cobertura".',
        ],
      },
    ],
    crossLinks: [
      { label: 'Abrir §14, C01–C12 & Auditoria A–L', target: 'pramana:appendices' },
      { label: 'Matriz de Cobertura PRAMANA 5.1', target: 'pramana:coverage' },
    ],
  },
];
