/**
 * LVCRETIVS — Capítulos 0 e 2–7 (O Capítulo 1 é representado em BooksData + Metamatriz 101)
 * Cada capítulo contém obrigatoriamente os 12 campos normativos:
 * Pergunta, Fundamento textual [O], Contexto histórico [H], Problema moderno [A],
 * Nexo lógico explícito [A/T], Formalização, Exemplo, Contraexemplo, Condições de validade,
 * Limitações, Referências, Relação com capítulos anteriores.
 */

import type { EpistemicState } from '../math/causalDagAndGate';

export interface ChapterFormalization {
  title: string;
  latex: string;
  explanation: string;
}

export interface ChapterTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface PolicySectorStudy {
  sector: string;
  intervention: string;
  population: string;
  comparator: string;
  outcome: string;
  dagSummary: string;
  alternativeHypothesis: string;
  limit: string;
}

export interface OperationalStageRow {
  stage: number;
  name: string;
  input: string;
  operation: string;
  output: string;
  nexus: string;
  assumption: string;
  blockCondition: string;
  resumeCondition: string;
}

export interface MonographChapter {
  id: string; // 'cap-0', 'cap-2'..'cap-7'
  numberLabel: string;
  title: string;
  subtitle: string;
  epistemicState: EpistemicState;
  genealogyTag: string;
  pergunta: string;
  fundamentoTextual: string;
  contextoHistorico: string;
  problemaModerno: string;
  nexoLogico: string;
  formalizacoes: ChapterFormalization[];
  exemplo: string;
  contraexemplo: string;
  condicoesValidade: string[];
  limitacoes: string[];
  referencias: string[];
  relacaoAnteriores: string;
  tables?: ChapterTable[];
  policySectors?: PolicySectorStudy[];
  operationalStages?: OperationalStageRow[];
}

export const CHAPTERS_DATA: MonographChapter[] = [
  {
    id: 'cap-0',
    numberLabel: 'Capítulo 0',
    title: 'Apresentação, Tese Condicionada e Arquitetura Epistêmica',
    subtitle: 'Governança TRUTHMODE OCKHAM v3.0 aplicada à avaliação e ciência de dados',
    epistemicState: 'OBSERVADO',
    genealogyTag: '[O] + [A] + [T] — Síntese arquitetural',
    pergunta:
      'Como distinguir aparência estatística, mediação de registro e efeito causal legítimo sem fabricar certeza onde há confundimento não identificado?',
    fundamentoTextual:
      '[OBSERVADO · DRN I.150, IV.353–465, V.526, VI.704] O poema de Lucrécio estabelece três pilares metódicos: (1) nada nasce do nada ou retorna ao nada (exigência de rastreamento material); (2) os sentidos captam o sinal disponível, enquanto o erro nasce dos juízos precipitados (opinatus animi); (3) diante de fenômenos cuja causa particular não é imediatamente discriminável, é necessário preservar hipóteses concorrentes (pluris causas) antes de eleger uma única explicação.',
    contextoHistorico:
      '[H] Na edição bilíngue de Eduard Valentí Fiol (Bosch, 1976), a doutrina epicurista aparece como terapêutica do medo e da superstição causal. Como advertem a Stanford Encyclopedia of Philosophy (H01) e M. J. Bennett (H07, 2022), a reconstrução metodológica contemporânea não deve cometer anacronismo ("Whig history") nem atribuir matemática formal moderna ao poeta latino.',
    problemaModerno:
      '[A] Avaliações de políticas públicas, painéis administrativos e detectores de anomalias confundem frequentemente divergências de cobertura, viés de seleção, atraso de notificação ou erro classificatório com eficácia ou fracasso causal da intervenção.',
    nexoLogico:
      '[A/T] Tese condicionada: uma política pública ou programa social cuja avaliação esteja comprometida por confundimento causal relevante, não identificado ou inadequadamente controlado não dispõe de fundamento científico suficiente para atribuir os resultados observados à intervenção — comprometendo impacto, eficácia, efetividade e eficiência incremental. Todavia, a presença de confundidores NÃO implica ineficácia da política nem invalida métricas descritivas válidas (execução física, cobertura, gasto por atendimento).',
    formalizacoes: [
      {
        title: 'Portão conjuntivo de liberação epistêmica (Fail-Closed)',
        latex: String.raw`G = \prod_{r \in \mathcal{R}} p_r, \quad p_r \in \{0,1\}, \qquad G = 0 \implies \text{Bloqueio localizado do claim}`,
        explanation:
          'Se qualquer requisito material r (prova de acesso, contrato semântico, identificação ou falseador) falhar (p_r = 0), o portão G anula-se para aquela afirmação específica, mantendo válidas as descrições que satisfizeram seus próprios requisitos.',
      },
      {
        title: 'Separação entre genealogia e estado epistêmico',
        latex: String.raw`\text{Estado} \in \{\text{OBSERVADO}, \text{CALCULADO}, \text{ESTIMADO}, \text{NÃO\_VERIFICADO}, \text{CONFLITANTE}, \text{INSUFICIENTE}\}`,
        explanation:
          'A origem [O] (texto antigo), [A] (analogia contemporânea) ou [T] (controle técnico atual) qualifica a genealogia da afirmação; os seis estados canônicos governam exclusivamente o suporte de evidência.',
      },
    ],
    exemplo:
      'Uma secretaria registra aumento de 70,27% nos procedimentos de PICS entre 2022 e 2024. Sob LVCRETIVS, o crescimento percentual dos registros é CALCULADO como métrica descritiva administrativa, enquanto a inferência causal de que a política reduziu internações hospitalares é bloqueada como INSUFICIENTE até que haja comparador e controle de confundidores.',
    contraexemplo:
      'Tese absoluta refutada: afirmar que "nenhuma política pública pode jamais ser avaliada por dados observacionais". Contraexemplo formal: quando há randomização válida, descontinuidade nítida (RDD) ou satisfação estrita da porta dos fundos com positividade e suporte, a identificação pontual ou parcial é matematicamente válida.',
    condicoesValidade: [
      'Separação explícita entre dado bruto (RAW), modelo de medição, estimando causal e decisão prática.',
      'Declaração prévia de escopo: demonstrações em dados sintéticos não equivalem a validação em população real.',
      'Preservação integral dos estados não verificados sem coerção de ausência a zero.',
    ],
    limitacoes: [
      'Esta obra digital opera em regime PROCESSAMENTO_INCOMPLETO quanto à revisão filológica integral do latim original e não realiza avaliação empírica de programas governamentais reais.',
      'O módulo opcional de IA generativa permanece desativado nesta compilação estática (sem backend seguro para credenciais e sem chamada à API Gemini).',
    ],
    referencias: [
      'Lucrecio_De_Rerum_Natura.md (A01, Parte I e Parte II)',
      'CONFUNDIMENTO_POLITICAS_PUBLICAS.md (§1, §2, §16)',
      'RELATORIO_LUCRECIO_PRAMANA_5_1.md (§1, §2, §11)',
    ],
    relacaoAnteriores:
      'Ponto de partida normativo da monografia: define o contrato epistêmico que governa os seis livros de Lucrécio (Cap. 1), a terapêutica (Cap. 2) e toda a formalização matemática, causal e operacional subsequente (Caps. 3–7).',
    tables: [
      {
        caption: 'As Cinco Camadas de Governança do Sistema LVCRETIVS',
        headers: ['Camada', 'Escopo de Controle', 'Bloqueio Típico'],
        rows: [
          ['1. Contratual', 'Objeto, população, unidade, comparador, estimando, critério de parada', 'Referente indefinido'],
          ['2. Proveniência', 'Origem, versão, SHA-256, timestamp de acesso, conflitos preservados', 'Fonte não verificável'],
          ['3. Semântica', 'Significado, unidade, grain (linha ≠ evento ≠ pessoa), distinção null/zero', 'Incompatibilidade conceitual'],
          ['4. Fenomenológica', 'Reconstrução da cadeia F → M → X → T(X) → c (mediação instrumental)', 'Mecanismo de registro ignorado'],
          ['5. Inferencial e Bloqueio', 'Identificação causal, sensibilidade, refutadores, abstenção seletiva', 'Não identificação / excesso de escopo'],
        ],
      },
      {
        caption: 'Taxonomia Fechada TRUTHMODE OCKHAM v3.0',
        headers: ['Categoria', 'Valores Permitidos', 'Regra Operacional'],
        rows: [
          ['Estados Epistêmicos', 'OBSERVADO · CALCULADO · ESTIMADO · NÃO_VERIFICADO · CONFLITANTE · INSUFICIENTE', 'Lista fechada; nunca criar rótulos híbridos informais'],
          ['Status Operacionais', 'PROCESSADO · NÃO_PROCESSADO · PROCESSAMENTO_INCOMPLETO · ACESSO_INDISPONÍVEL', 'Transparência obrigatória sobre o grau de leitura'],
          ['Genealogia', '[O] Texto antigo · [A] Analogia moderna · [T] Técnica formal atual', 'Impede anacronismo histórico entre Lucrécio e ciência de dados'],
        ],
      },
    ],
  },
  {
    id: 'cap-2',
    numberLabel: 'Capítulo 2',
    title: 'Terapêutica Epistêmica do Juízo Precipitado',
    subtitle: 'Da aparência imediata à conclusão calibrada por hipóteses concorrentes',
    epistemicState: 'OBSERVADO',
    genealogyTag: '[O] + [A] + [T] — Epistemologia e lógica diagnóstica',
    pergunta:
      'Por que observadores racionais convertem sinais ambíguos em diagnósticos causais rígidos e qual sequência lógica substitui o juízo precipitado?',
    fundamentoTextual:
      '[OBSERVADO · A01 IV.05–IV.06, VI.01] Em DRN IV.379–386 e IV.465, Lucrécio opõe o testemunho imediato da recepção material ao "opinatus animi" — a suposição acrescentada pela mente ao interpretar uma torre quadrada vista de longe como redonda, ou um remo imerso como quebrado. No Livro I e no Livro VI, o medo nasce de preencher lacunas causais com atribuições arbitrárias.',
    contextoHistorico:
      '[H] Na tradição epicurista (epistolografia a Heródoto e Pítocles, contextualizada em H02), a canônica separa a evidência sensível (aisthesis / prolepsis) do juízo inferencial que aguarda confirmação (epimartyresis) ou não refutação (ouk antimartyresis).',
    problemaModerno:
      '[A] Em ciência de dados e avaliação pública, o equivalente contemporâneo do opinatus animi é pular da visualização de um pico no painel ou de um coeficiente estatisticamente significativo diretamente para uma explicação única e para decisões punitivas ou alocativas.',
    nexoLogico:
      '[A/T] A lógica proposicional formal (Modus Tollens com hipóteses auxiliares A) demonstra que refutar uma previsão O implica ¬H ∨ ¬A, nunca ¬H isolado; inversamente, observar O sob H → O não demonstra H (falácia da afirmação do consequente). Logo, é preciso substituir a escalada precipitada por uma cadência disciplinada de oito etapas.',
    formalizacoes: [
      {
        title: 'Modus Tollens com condições auxiliares (Duhem–Quine operacional)',
        latex: String.raw`((H \land A) \to O) \land \neg O \models \neg (H \land A) \equiv \neg H \lor \neg A, \qquad \not\models \neg H`,
        explanation:
          'Contramodelo verificado em R02_L1b: H=V, A=F, O=F satisfaz as premissas mas falsifica ¬H. Uma anomalia ou falha de previsão pode decorrer do instrumento ou modelo auxiliar A, não da hipótese substantiva H.',
      },
      {
        title: 'Inversão ilegítima (compatibilidade ≠ confirmação)',
        latex: String.raw`(H \to O) \land O \not\models H, \qquad \mathcal{H}_E = \{H_j : E \text{ compatível com } H_j\}`,
        explanation:
          'Contramodelo R02_L2: H=F, O=V. Ver um resultado compatível com a política não prova que a política o produziu quando |H_E| > 1.',
      },
    ],
    exemplo:
      'Após implantação de triagem digital numa rede de saúde, cai o registro de casos graves no sistema. Juízo precipitado: "o programa preveniu agravos". Sequência terapêutica: verifica mediação (mudança de codificação CID, fila de digitação, atrito de retorno) antes de estimar efeito.',
    contraexemplo:
      'Supor que "toda divergência entre grupos é viés cognitivo do analista". Em sistemas com erro sistemático de instrumento ou mudança real de composição demográfica, treinar melhor o avaliador sem corrigir o modelo de medição mantém a distorção intacta.',
    condicoesValidade: [
      'A busca por hipóteses rivais deve produzir previsões discriminantes observáveis.',
      'Erro de instrumento (A) e efeito causal (H) exigem testes separados quando ambos explicam O.',
    ],
    limitacoes: [
      'A sequência terapêutica organiza o raciocínio investigativo, mas não substitui coleta empírica discriminante quando os dados observados têm suporte insuficiente.',
    ],
    referencias: [
      'Lucrecio_De_Rerum_Natura.md (IV.05, IV.06, VI.01, VI.11)',
      'RELATORIO_LUCRECIO_PRAMANA_5_1.md (§5.1–§5.4, R02)',
      'Epicureanism and Scientific Debates (pp. 109–111, 243–244)',
    ],
    relacaoAnteriores:
      'Traduz os fundamentos textuais dos Livros IV e VI (Cap. 1) em higiene inferencial prévia à formalização estatística e informacional do Capítulo 3.',
    tables: [
      {
        caption: 'Contraste Estrutural: Patologia do Juízo vs. Terapêutica Epistêmica',
        headers: ['Sequência Precipitada (Patologia)', 'Sequência Terapêutica LVCRETIVS (Controle)'],
        rows: [
          ['1. Aparência bruta no painel / texto', '1. Descrição contratual do referente e do escopo'],
          ['2. Juízo imediato (opinatus animi)', '2. Reconstrução da mediação instrumental e institucional'],
          ['3. Eleição de hipótese única', '3. Enumeração aberta de hipóteses concorrentes (H_E)'],
          ['4. Atribuição causal direta', '4. Teste de identificação causal (DAG / contrafactual)'],
          ['5. Decisão vulnerável / punitiva', '5. Estimação com suporte e incerteza propagada'],
          ['—', '6. Análise de sensibilidade e limites parciais'],
          ['—', '7. Tentativa ativa de refutação e contramodelos'],
          ['—', '8. Conclusão calibrada ou abstenção localizada'],
        ],
      },
      {
        caption: 'Distinção de Sete Fenômenos Epistêmicos e Metodológicos',
        headers: ['Fenômeno', 'Definição Operacional', 'Confusão Típica a Evitar'],
        rows: [
          ['Medo / lacuna afetiva', 'Inquietação diante de danos não compreendidos', 'Confundir urgência política com evidência causal'],
          ['Superstição causal', 'Preencher lacuna observacional com agência não verificada', 'Atribuir a causa única narrativa sem mecanismo testável'],
          ['Viés cognitivo', 'Distorção sistemática de julgamento sob ancoragem/confirmação', 'Reduzir falhas estatísticas estruturais a mera psicologia'],
          ['Erro de medição (ε / M)', 'Desvio entre fenômeno F e registro X na cadeia instrumental', 'Interpretar falha de sensor/OCR como mudança no mundo'],
          ['Confundimento causal', 'Caminho não causal aberto via causa comum A ← Z → Y', 'Tratar correlação bruta ou significância como efeito do programa'],
          ['Confusão classificatória', 'Taxa de desacordo C(τ) = (FP + FN)/N frente a uma referência', 'Usar curva de erro de classificador como medida causal'],
          ['Insuficiência epistêmica', 'Ausência de identificação ou dados para sustentar ponto único', 'Interpretar ausência de evidência como prova de efeito nulo'],
        ],
      },
    ],
  },
  {
    id: 'cap-3',
    numberLabel: 'Capítulo 3',
    title: 'Contrato Semântico, Dados, Informação e Cálculo Numérico',
    subtitle: 'Da granularidade e teoria da informação de Shannon aos balanços discretos',
    epistemicState: 'CALCULADO',
    genealogyTag: '[A] + [T] — Engenharia semântica, Shannon e cálculo verificado',
    pergunta:
      'Como formalizar o dado, sua perda ao longo da mediação observacional e as operações algébricas e numéricas válidas sem misturar unidades nem identidades?',
    fundamentoTextual:
      '[OBSERVADO · A01 I.02, I.03, I.07, I.09, II.08, IV.05, VI.09] A distinção entre entidades, propriedades e eventos (I.07), o exemplo das letras combinadas em palavras (I.11, II.08), a perda de nitidez dos simulacros da torre à distância (IV.05) e o balanço de entradas e saídas de água no mar (VI.09) motivam a separação estrutural das representações.',
    contextoHistorico:
      '[H] Os cálculos modernos derivam de Claude Shannon (H08, 1948), do manual NIST/SEMATECH (W054), DLMF §§3.1–3.5 (W018–W022) e álgebra relacional/linear — não existindo no mundo antigo.',
    problemaModerno:
      '[A] Pipelines reais multiplicam linhas em joins sem chave única, confundem NULL com zero, agregam eventos heterogêneos e inferem que canais sem perda existem ou que entropia mede verdade semântica.',
    nexoLogico:
      '[A/T] Todo dado exige a séxtupla d = (v, s, t, u, p, c). Um join A ⋈_k B gera ∑ a_k b_k linhas; a redução de incerteza num canal discreto K(y|x) mede-se por I(X;Y) = H(X) − H(X|Y); e processos temporais distinguem estritamente tempo do evento (t_e), recepção (t_r) e processamento (t_p).',
    formalizacoes: [
      {
        title: 'Contrato de Dado, Join e Modelo Processo–Observação',
        latex: String.raw`d_i = (v_i, s_i, t_i, u_i, p_i, c_i), \quad |A \bowtie_k B| = \sum_k a_k b_k, \quad F_{t+1} = f(F_t, A_t, Z_t, U_t) + \eta_t, \quad X_t = M_t(F_t, Z_t, U_t) + \varepsilon_t`,
        explanation:
          'Distingue valor, significado, tempo, unidade, proveniência e contexto; contabiliza multiplicidade de joins e separa dinâmica latente F_t da função de mediação M_t.',
      },
      {
        title: 'Teoria da Informação de Shannon e Torre Sintética (R01)',
        latex: String.raw`H(X) = -\sum_x p(x)\log_2 p(x), \quad I(X;Y) = H(X) - H(X\mid Y) = \sum_{x,y:p(x,y)>0} p(x,y)\log_2\frac{p(x,y)}{p(x)p(y)}`,
        explanation:
          'Com p(Q)=p(R)=1/2 e canal assimétrico K(R|Q)=4/5, K(Q|Q)=1/5, K(R|R)=1: H(X)=1 bit, H(X|Y)=(9/10)h(4/9) ≈ 0,891968 bit e I(X;Y) ≈ 0,108032 bit.',
      },
      {
        title: 'Coocorrência Matricial, Mínimos Quadrados e Cálculo Numérico (R05, R06, R10, R11)',
        latex: String.raw`G = B^T B, \quad b = \frac{S_{xy}}{S_{xx}}, \quad T_n = h\left[\frac{f(t_0)+f(t_n)}{2}+\sum_{i=1}^{n-1}f(t_i)\right], \quad S_{k+1} = S_k + I_k - O_k`,
        explanation:
          'Em x=(1,2,3), y=(2,3,5): b=3/2, a=1/3, SSE=1/6. Em ∫₀¹ t² dt = 1/3 com n=4: Trapézio T₄ = 11/32 (erro 1/96), Simpson S₄ = 1/3 (erro 0). Balanço discreto S₀=100, I=12, O=7 → S₁=105; se registrado 104, resíduo B = −1.',
      },
    ],
    exemplo:
      'Fixture R03 com 6 registros (e1 duplicado com p1, q=2): soma bruta = 13 itens; após deduplicação por evento único e_k, soma = 11 itens em 5 eventos, 3 pessoas identificadas (p1, p2, p3) e 1 evento sem pessoa (NULL preservado), implicando cota [3, 4] pessoas sob cobertura fechada.',
    contraexemplo:
      'Não identificação inversa em sistemas subdeterminados: x + y = 10 no domínio real possui solução infinita (t, 10−t). O somatório q = x + y = 10 é identificado, mas x individualmente não é. Mesmo com x, y ≥ 0, sabe-se apenas que x ∈ [0, 10]; arredondar ou escolher um ponto arbitrário viola a identificabilidade. Igualmente, o canal identidade Y = X (I = 1 bit) refuta a tese de que todo canal de registro necessariamente perde informação.',
    condicoesValidade: [
      'Multiplicação de matrizes e somas exigem mesma unidade e alinhamento de chave.',
      'Regras de quadratura (Trapézio C², Simpson C⁴) e diferenças finitas exigem regularidade compatível e controle de erro de medição η/h.',
      'Separar estritamente t_e, t_r e t_p impede vazamento futuro em validações temporais.',
    ],
    limitacoes: [
      'A informação mútua de Shannon quantifica dependência probabilística no modelo adotado, não veracidade factual nem relevância semântica do dado.',
      'Aritmética intervalar [98/11, 102/9] ≈ [8,91; 11,33] fica indefinida se o intervalo do denominador contiver zero.',
    ],
    referencias: [
      'RELATORIO_LUCRECIO_PRAMANA_5_1.md (§5.5, §§6–9, Apêndice R01–R12)',
      'LVCRETIVS_formalizacao_cientifica.md (§§2–3)',
      'Claude Shannon, A Mathematical Theory of Communication (H08); DLMF §§3.1–3.5 (W018–W022)',
    ],
    relacaoAnteriores:
      'Instrumentaliza matematicamente a cadeia perceptiva e os problemas de decomposição apresentados nos Caps. 0–2, preparando a base para a identificação causal do Cap. 4.',
    tables: [
      {
        caption: 'Síntese de Cálculos de Referência Verificados (Fixtures R01, R03–R07, R10–R12)',
        headers: ['Módulo', 'Entrada Sintética / Parâmetros', 'Resultado Exato / Calculado', 'Restrição Crítica'],
        rows: [
          ['R01 Canal (Torre)', 'p=(0.5,0.5); K(R|Q)=0.8, K(R|R)=1', 'H(X|Y) ≈ 0.891968 bit; I(X;Y) ≈ 0.108032 bit', 'Parâmetros estipulados; não mede torre real'],
          ['R03 Deduplicação', '6 linhas, e1 repetida, e5 sem pessoa (NULL)', '5 eventos, soma=11 (bruta 13), pessoas ∈ [3, 4]', 'NULL não vira zero; cota só com universo fechado'],
          ['R04 Combinatória', 'n = 20 fatores binários', 'Pares=190; trios=1.140; subconj.=1.048.575', 'Possibilidade combinatória ≠ plausibilidade causal'],
          ['R05 Coocorrência', 'Matriz B (4×3) binária', 'G = B^T B: diag=3, pares=2; det([2,1;3,4])=5', 'Comparar apenas pares observados; preservar eixos'],
          ['R06 OLS Mín. Quad.', 'x=(1,2,3), y=(2,3,5)', 'b = 3/2, a = 1/3, SSE = 1/6', 'Ajuste descritivo convexo ≠ relação causal'],
          ['R10 Diferenciação/Int.', 'f(t)=t³, h=0.1 em t=1; ∫₀¹ t² dt (n=4)', 'D₀ = 301/100 (erro 0.01); T₄=11/32; S₄=1/3; Euler=3/8', 'Truncamento teórico supõe medições exatas'],
          ['R11 Balanço Discreto', 'S₀=100, I=12, O=7, reg.=104', 'S₁ esperado=105; resíduo B = −1', 'Resíduo não identifica o fluxo omitido'],
        ],
      },
    ],
  },
  {
    id: 'cap-4',
    numberLabel: 'Capítulo 4',
    title: 'Inferência Causal, DAGs e Confundimento',
    subtitle: 'Resultados potenciais, contramodelos observacionais, OVB e identificação',
    epistemicState: 'CALCULADO',
    genealogyTag: '[O] + [A] + [T] — Inferência causal formal (Rubin / Pearl)',
    pergunta:
      'Quando uma diferença observada entre participantes e não participantes representa o efeito causal de uma intervenção e o que impede sua identificação?',
    fundamentoTextual:
      '[OBSERVADO · A01 V.07, VI.11; DRN V.526–533, VI.703–711] O preceito de pluralidade causal (ao ver um cadáver, enumerar frio, doença, ferro ou veneno antes de declarar causa) corresponde exatamente ao problema moderno de distinguir causas concorrentes compatíveis com um mesmo observado.',
    contextoHistorico:
      '[H] A formalização moderna apoia-se em Neyman–Rubin (resultados potenciais Y(1), Y(0)), nos grafos acíclicos dirigidos (DAGs) de Pearl e em Hernán & Robins (Causal Inference: What If), totalmente posteriores à Antiguidade.',
    problemaModerno:
      '[A] Em políticas públicas, grupos tratados diferem dos não tratados em gravidade, renda prévia, capacidade institucional ou adesão. Além disso, analistas frequentemente ajustam covariáveis pós-tratamento (mediadores M ou colisores K), destruindo a identificação em vez de corrigi-la.',
    nexoLogico:
      '[A/T] A decomposição D_obs = ATT + B mostra que o viés de seleção basal B confunde-se aditivamente com o efeito médio nos tratados ATT. Pelo contramodelo de Bernoulli(0.5), duas estruturas causais com ATE = 1 e ATE = 0 geram exatamente a mesma distribuição conjunta P(A, Y): a identificação deve sempre preceder a estimação.',
    formalizacoes: [
      {
        title: 'Decomposição dos Resultados Potenciais e Fórmula de Padronização (G-formula)',
        latex: String.raw`D_{\text{obs}} = E[Y \mid A=1] - E[Y \mid A=0] = \text{ATT} + B, \qquad B = E[Y(0)\mid A=1] - E[Y(0)\mid A=0]`,
        explanation:
          'ATT = D_obs − B. Sem identificar ou delimitar B, D_obs não recupera o impacto causal.',
      },
      {
        title: 'Identificação por Intercambialidade Condicional e Viés de Variável Omitida (OVB)',
        latex: String.raw`\text{ATE} = \sum_z \big(E[Y\mid A=1, Z=z] - E[Y\mid A=0, Z=z]\big)P(Z=z), \qquad \tilde{\beta} = \beta + \gamma \frac{\operatorname{Cov}(A,Z)}{\operatorname{Var}(A)}`,
        explanation:
          'Válida sob consistência, intercambialidade condicional Y(a) ⊥ A | Z, positividade 0 < P(A=1|Z=z) < 1 e ausência de interferência relevante.',
      },
      {
        title: 'Estimadores IPW, AIPW (Duplamente Robusto), Limites Parciais e E-value',
        latex: String.raw`\widehat{\text{ATE}}_{\text{AIPW}} = \frac{1}{n}\sum_i \left[\hat m_1(Z_i)-\hat m_0(Z_i)+\frac{A_i(Y_i-\hat m_1(Z_i))}{\hat e(Z_i)}-\frac{(1-A_i)(Y_i-\hat m_0(Z_i))}{1-\hat e(Z_i)}\right], \quad E\text{-value} = RR + \sqrt{RR(RR-1)}`,
        explanation:
          'Limites de sensibilidade: se B ∈ [b_min, b_max], então ATT ∈ [D_obs − b_max, D_obs − b_min]. Para RR = 2, E-value ≈ 3,4142. O erro quadrático médio MSE = Var + Bias² prova que aumentar n não elimina viés estrutural.',
      },
    ],
    exemplo:
      'Contramodelo A vs B (Lab c): no Modelo A, A ~ Bernoulli(0,5) e Y = A (ATE = 1); no Modelo B, U ~ Bernoulli(0,5), A = U e Y = U (ATE = 0). Ambos apresentam P(A=0,Y=0)=P(A=1,Y=1)=0,5. Sem conhecimento do mecanismo ou intervenção do(A), nenhuma amostra finita ou infinita da mesma conjunta distingue ATE = 1 de ATE = 0.',
    contraexemplo:
      'Ajustar indiscriminadamente por todas as variáveis disponíveis: se ajustarmos pelo mediador M (A → M → Y), bloqueamos parte do efeito causal que queríamos medir; se condicionarmos no colisor K (A → K ← Y, ex.: selecionar apenas beneficiários ativos ou hospitalizados), criamos associação espúria mesmo quando o efeito real é zero.',
    condicoesValidade: [
      'Consistência (SUTVA): versão bem definida do tratamento e ausência de interferência não modelada.',
      'Positividade: probabilidade estritamente positiva de tratar e não tratar em todo estrato Z.',
      'Intercambialidade condicional: ausência de confundidores latentes U não bloqueados por Z.',
    ],
    limitacoes: [
      'Estimadores duplamente robustos (AIPW) protegem contra má especificação de um dos modelos auxiliares (propensão ou desfecho), mas NÃO corrigem confundimento não observado U.',
      'O E-value avalia sensibilidade sob premissas específicas de risco relativo; não deve ser aplicado diretamente a escores brutos de anomalia ou AUC.',
    ],
    referencias: [
      'CONFUNDIMENTO_POLITICAS_PUBLICAS.md (§§3–8, §§11–12)',
      'LVCRETIVS_formalizacao_cientifica.md (§4)',
      'Hernán & Robins (Causal Inference: What If); VanderWeele & Ding (E-value, 2018); DoWhy/EconML',
    ],
    relacaoAnteriores:
      'Aproveita o contrato de dados e não identificação do Cap. 3 e aplica a disciplina anti-precipitação do Cap. 2 diretamente à decomposição do viés em políticas públicas.',
    tables: [
      {
        caption: 'Comparativo de Onze Métodos Causais e Seus Limites de Identificação',
        headers: ['Método', 'Condição Central de Identificação', 'Limitação / Risco Principal'],
        rows: [
          ['1. Experimento Randomizado (RCT)', 'Alocação aleatória válida entre grupos', 'Perdas de seguimento, não adesão e transbordamento (spillover)'],
          ['2. Regressão com Ajuste', 'Intercambialidade condicional + especificação funcional correta', 'Extrapolação fora do suporte comum; confundimento não medido'],
          ['3. Pareamento (Matching)', 'Suporte comum e equilíbrio em covariáveis observadas Z', 'Descarta casos sem par; sensível a latentes U'],
          ['4. Padronização (G-formula)', 'Consistência, positividade e intercambialidade condicional dado Z', 'Depende da especificação do modelo de desfecho condicional'],
          ['5. Ponderação (IPW)', 'Propensão e(Z)=P(A=1|Z) bem especificada e afastada de 0 e 1', 'Variância explosiva com pesos extremos'],
          ['6. Duplamente Robusto (AIPW)', 'Identificação causal válida + ao menos um modelo (e ou m) correto', 'Não corrige confundimento não observado U'],
          ['7. Diferenças em Diferenças (DiD)', 'Tendências paralelas contrafactuais + ausência de antecipação', 'Choques diferenciais pós-intervenção e sensibilidade a escala'],
          ['8. Regressão Descontínua (RDD)', 'Continuidade dos potenciais no ponto de corte, sem manipulação', 'Estima apenas efeito local no limiar (LATE local)'],
          ['9. Variável Instrumental (VI)', 'Relevância, independência, exclusão e monotonicidade (para LATE)', 'Instrumento fraco ou violação da restrição de exclusão'],
          ['10. Controle Sintético', 'Combinação prévia reproduz trajetória sem choques específicos', 'Interpolação pobre com poucos doadores ou choques regionais'],
          ['11. Métodos Longitudinais g', 'Intercambialidade sequencial e positividade ao longo do tempo', 'Exigência elevada de dados históricos sem omissão estrutural'],
        ],
      },
    ],
  },
  {
    id: 'cap-5',
    numberLabel: 'Capítulo 5',
    title: 'Anomalias, Clinâmen Analítico e Curva de Confusão',
    subtitle: 'Detecção robusta, curva classificatória, superfície de sensibilidade e abstenção',
    epistemicState: 'CALCULADO',
    genealogyTag: '[A] + [T] — Análise de desvios, risco ponderado e abstenção',
    pergunta:
      'Como medir e decompor desvios estatísticos e erros classificatórios sem equiparar um resíduo ou uma taxa de erro a confundimento causal?',
    fundamentoTextual:
      '[OBSERVADO · A01 II.04, IV.05–06] O clinamen de DRN II.216–293 designa desvio mínimo em relação à trajetória uniforme; já as aparências enganosas do Livro IV lembram que o desacordo entre o registro e a classificação esperada exige exame de limiar e mediação.',
    contextoHistorico:
      '[H] O escore robusto via MAD remonta à estatística robusta moderna (Huber/Hampel); a distância de Mahalanobis, CUSUM e a teoria de decisão com opção de rejeição/abstenção (Chow) pertencem à estatística e teoria da decisão do século XX–XXI.',
    problemaModerno:
      '[A] Em auditorias de políticas, usa-se frequentemente um detector de anomalias único (como z-score ou Isolation Forest) e declara-se fraude ou falha da política onde há mudança de protocolo, cauda natural ou limiar de decisão mal calibrado em termos de custo assimétrico.',
    nexoLogico:
      '[A/T] O clinâmen analítico δ_i = X_i − X̂_i é apenas um resíduo condicional à referência de treino. Já a curva de confusão classificatória C(τ) = (FP+FN)/N = (1−π)FPR + πFNR mede erro preditivo em função do limiar τ — objeto distinto do viés causal B. Ao admitir incerteza estrutural λ e custos desiguais (w_FP, w_FN), emerge a necessidade conjunta de superfície de sensibilidade, critério minimax e abstenção seletiva (cobertura Q vs. erro seletivo R).',
    formalizacoes: [
      {
        title: 'Clinâmen Analítico (Escore MAD), Mahalanobis e CUSUM',
        latex: String.raw`\delta_i = X_i - \widehat{X}_i, \quad S_i = \frac{|\delta_i - \operatorname{mediana}(\delta)|}{1{,}4826 \cdot \operatorname{MAD}(\delta)} \;(\text{MAD}>0), \quad D^2 = (x-\mu)^T\Sigma^{-1}(x-\mu), \quad G_t = \max(0, G_{t-1} + r_t - k)`,
        explanation:
          'Se MAD = 0, o escore robusto fica indefinido e o sistema bloqueia o cálculo em vez de dividir por zero. Mahalanobis exige matriz Σ invertível.',
      },
      {
        title: 'Curva Quadrática Sintética, Risco Ponderado e Superfície de Sensibilidade',
        latex: String.raw`C(\tau) = 0{,}42(1-\tau)^2 + 0{,}58\tau^2 \implies \tau^* = 0{,}42,\; C^* = 0{,}2436; \qquad \tau_R^* = \frac{w_{FP}(1-\pi)}{w_{FP}(1-\pi)+w_{FN}\pi}; \qquad C(\tau,\lambda) = C(\tau) + 0{,}12\lambda\tau(1-\tau)`,
        explanation:
          'Na superfície parametrizada por λ ∈ [0,1], o mínimo desloca-se para (0,84 − 0,12λ)/(2(1 − 0,12λ)); em λ=1 atinge τ = 9/22 ≈ 0,4091. Sob regra de Bayes com probabilidade posterior calibrada p, classifica-se positivo se p ≥ w_FP/(w_FP + w_FN).',
      },
      {
        title: 'Abstenção Seletiva: Cobertura Q e Risco Seletivo R',
        latex: String.raw`Q = P(G=1) = p\cdot a + (1-p)\cdot b, \qquad R_{\text{sel}} = P(S=1 \mid G=1) = \frac{p\cdot a}{Q} \quad (Q>0)`,
        explanation:
          'Reduzir o risco seletivo aumentando a abstenção sacrifica cobertura Q. Cobertura Q = 0 torna R_sel indefinido, nunca zero.',
      },
    ],
    exemplo:
      'No modelo sintético com π = 0,58 e custos iguais (w_FP = w_FN = 1), em τ = 0 temos C = 42,00%; em τ = 0,42 atingimos o mínimo C = 24,36% (14,13% FP + 10,23% FN); em τ = 1 temos C = 58,00%. Na abstenção com p=1/5, a=1/10, b=4/5: cobertura Q = 33/50 (66%) e risco seletivo R = 1/33 (≈ 3,03%).',
    contraexemplo:
      'Tomar ΔC = C_0 − C_1 > 0 após incluir covariável Z no detector como prova de remoção de confundimento causal, ou agregar as oito dimensões de confusão em um escore único quando alguma dimensão é NÃO_VERIFICADA atribuindo-lhe zero.',
    condicoesValidade: [
      'A referência de regularidade (mediana, MAD, regressão) deve ser ajustada exclusivamente no conjunto de treino/referência e congelada para avaliação.',
      'Ambas as classes positivas e negativas precisam existir (FP+VN > 0 e FN+VP > 0) para que erro balanceado e curva sejam definidos.',
    ],
    limitacoes: [
      'A curva quadrática C(τ) é um modelo didático suave; curvas empíricas reais apresentam degraus, descontinuidades e múltiplos mínimos locais.',
      'O parâmetro λ da superfície não é um grau de confundimento medido empiricamente, e sim um cenário hipotético de perturbação.',
    ],
    referencias: [
      'LVCRETIVS_curva_de_confusao.md',
      'LVCRETIVS_consolidacao_ampliada.md (§8)',
      'LVCRETIVS_formalizacao_cientifica.md (§§5–7)',
    ],
    relacaoAnteriores:
      'Estende o conceito de resíduo e perda informacional do Cap. 3 e separa a confusão classificatória da identificação causal tratada no Cap. 4.',
    tables: [
      {
        caption: 'Dez Categorias de Anomalia (Não Mutuamente Exclusivas)',
        headers: ['Categoria', 'Foco Analítico', 'Exemplo Típico'],
        rows: [
          ['1. Elementar', 'Valor isolado no dado d_i', 'Dose, valor monetário ou idade fora de faixa'],
          ['2. Relacional', 'Violação entre colunas ou vínculos entre entidades', 'Beneficiário menor de idade recebendo aposentadoria padrão'],
          ['3. Contextual', 'Desvio condicional a Z (porte, região, gravidade)', 'Custo médio elevado apenas porque unidade atende alta complexidade'],
          ['4. Coletiva', 'Padrão anômalo de conjunto/cluster sem anomalia individual', 'Surto localizado de registros idênticos no fim do mês'],
          ['5. Temporal', 'Quebra de regime, atraso ou deslocamento de tendência', 'Salto abrupto após mudança de portaria ou tabela SIGTAP'],
          ['6. Semântica', 'Mudança de definição, código ou unidade mantendo rótulo', 'Procedimento vs. pessoa única contados como equivalentes'],
          ['7. Instrumental', 'Artefato de sensor, formulário, OCR ou software', 'Campo ausente codificado silenciosamente como zero'],
          ['8. Estrutural', 'Alteração na topologia ou nos mecanismos geradores', 'Mudança na regra de elegibilidade do programa'],
          ['9. Epistemológica', 'Alegação de conclusão que excede a evidência disponível', 'Atribuir eficácia causal sem comparador nem sensibilidade'],
          ['10. Emergente', 'Propriedade que só surge na interação agregada', 'Paradoxo de Simpson entre estratos locais e média global'],
        ],
      },
      {
        caption: 'Vetor de Oito Dimensões da Confusão (Não Agregar Sem Contrato)',
        headers: ['Dimensão', 'Referente Avaliado', 'Indicador Candidato'],
        rows: [
          ['1. Ontológica', 'Identidade da entidade / unidade', 'Taxa de discordância de chaves/entidades verificadas'],
          ['2. Semântica', 'Significado e comparabilidade de variáveis', 'Proporção de incompatibilidades conceituais'],
          ['3. Instrumental', 'Fidelidade da mediação e coleta', 'Erro absoluto/relativo frente a padrão calibrado'],
          ['4. Estatística', 'Regularidade e generalização preditiva', 'Erro fora da amostra (MAE, Brier, RMSE)'],
          ['5. Classificatória', 'Decisão sob limiar τ', 'C(τ) = (FP + FN)/N e erro balanceado'],
          ['6. Causal', 'Atribuição de mecanismo e efeito', 'Discrepância frente a estimando identificado / limites ATT'],
          ['7. Temporal', 'Alinhamento t_e, t_r, t_p e estabilidade', 'Proporção de janelas incompatíveis ou vazamento'],
          ['8. Epistemológica', 'Adequação entre afirmação e evidência', 'Proporção de claims com falhas / bloqueios sem suporte'],
        ],
      },
    ],
  },
  {
    id: 'cap-6',
    numberLabel: 'Capítulo 6',
    title: 'Políticas Públicas, Avaliação Social e Caso PICS',
    subtitle: 'Cadeia de resultados, cinco áreas setoriais sintéticas, Simpson, ICER/NMB e PICS 2022–2024',
    epistemicState: 'OBSERVADO',
    genealogyTag: '[A] + [T] — Aplicação governamental e documental sob governança',
    pergunta:
      'Como aplicar a separação entre descrição administrativa válida e identificação causal nas principais áreas de políticas públicas e na série documental de PICS?',
    fundamentoTextual:
      '[OBSERVADO · A01 VI.17–19] Na Peste de Atenas, Lucrécio distingue o curso observado dos agravos, o deslocamento populacional campo–cidade e a exposição diferenciada dos cuidadores vs. abandono — mostrando por que assistência, seleção amostral e contexto ambiental entrelaçam-se no desfecho coletivo.',
    contextoHistorico:
      '[H] Na avaliação moderna (Banco Mundial, Impact Evaluation in Practice, p. 8; critérios da OCDE), efetividade e impacto exigem contrafactual explícito, distintos da eficiência operacional Q/C e da execução física/orçamentária.',
    problemaModerno:
      '[A] Gestores públicos frequentemente comparam taxas brutas entre municípios participantes e não participantes (sujeitas ao Paradoxo de Simpson) ou calculam razão custo-efetividade incremental (ICER) usando diferenças observadas contaminadas por viés positivo B, superestimando drasticamente a eficiência econômica.',
    nexoLogico:
      '[A/T] Ao longo da cadeia Insumos → Atividades → Produtos → Resultados → Impactos, métricas descritivas são legítimas nos três primeiros elos, enquanto impacto exige desenho identificador. No plano econômico, se ΔE_obs = ΔE_causal + B, o ICER observado fica distorcido na proporção ΔE_causal / (ΔE_causal + B), e o NMB sofre distorção λB − B_c.',
    formalizacoes: [
      {
        title: 'Eficiência Econômica Distorcida por Viés Causal (ICER e NMB)',
        latex: String.raw`\text{ICER}_{\text{obs}} = \frac{\Delta C}{\Delta E_{\text{causal}} + B}, \qquad \text{NMB}_{\text{real}} = \lambda\Delta E_{\text{causal}} - \Delta C, \qquad \text{Distorção}_{\text{NMB}} = \lambda B - B_c`,
        explanation:
          'Exemplo sintético: ΔC = R$ 1.000.000, efeito causal real = 100 unidades, viés positivo B = +100 → efeito observado = 200. O ICER real é R$ 10.000/unidade, mas o observado aparenta R$ 5.000/unidade (falsa eficiência dobrada).',
      },
      {
        title: 'Crescimento Documental da Série PICS (2022–2024)',
        latex: String.raw`\Delta_{\%}(2022\to 2024) = \left(\frac{7.156.703}{4.203.243} - 1\right)\times 100 \approx 70{,}2662\% \approx 70{,}27\%`,
        explanation:
          'Totais observados nos anexos (não revalidados na fonte primária do SUS): 4.203.243 (2022), 5.795.791 (2023) e 7.156.703 (2024) procedimentos.',
      },
    ],
    exemplo:
      'Paradoxo de Simpson sintético em programa de emprego (§7 de CONFUNDIMENTO_POLITICAS_PUBLICAS): na alta qualificação, participantes empregam-se em 72/90 = 80% vs. 9/10 = 90% (−10 p.p.); na baixa qualificação, 2/10 = 20% vs. 27/90 = 30% (−10 p.p.). Agregado, porém, participantes mostram 74% vs. 36% (+38 p.p. bruto!), invertendo o sinal em 48 pontos percentuais devido à concentração desproporcional de qualificados no grupo participante.',
    contraexemplo:
      'Exemplo clínico hipotético em PICS: dor cai de 8 para 3 após sessão (redução bruta de 5 pontos); se a redução esperada por regressão à média e curso natural fosse 2, o resíduo é 3 pontos. Tomar o 5 ou o 3 isoladamente como eficácia causal sem grupo comparador falha frente às hipóteses alternativas (regressão à média, cointervenção, efeito de expectativa, seleção de retorno). Da mesma forma, o aumento de 70,27% em procedimentos PICS não prova aumento equivalente de usuários únicos nem efetividade clínica.',
    condicoesValidade: [
      'Em ICER, efeito causal nulo (ΔE = 0) ou negativo torna a razão custo-efetividade ambígua ou indefinida como razão simples, exigindo análise no plano de custo-efetividade ou NMB.',
      'Séries de produção administrativa (como PICS) exigem denominadores populacionais, identificação de usuários únicos e histórico institucional para testar hipóteses.',
    ],
    limitacoes: [
      'Os cinco cenários setoriais abaixo são construções sintéticas de desenho avaliativo; nenhum programa público real teve seus microdados empíricos auditados nesta sessão.',
      'Os três totais anuais de PICS são números transcritos de documento anexo, não revalidados diretamente no SIASUS/e-SUS.',
    ],
    referencias: [
      'CONFUNDIMENTO_POLITICAS_PUBLICAS.md (§§2, 7, 9, 10, 13)',
      'LVCRETIVS_consolidacao_ampliada.md (§10)',
      'Banco Mundial (Impact Evaluation in Practice, p. 8); OCDE (Evaluation Criteria)',
    ],
    relacaoAnteriores:
      'Concretiza o aparato causal do Cap. 4 e as curvas/resíduos do Cap. 5 em decisões reais de gestão pública, orçamento e avaliação de saúde coletiva.',
    policySectors: [
      {
        sector: '1. Saúde Pública (Atenção Básica / PICS)',
        intervention: 'Oferta ampliada de Práticas Integrativas ou triagem clínica em UBS (A)',
        population: 'Usuários adultos atendidos na rede de atenção primária no período T',
        comparator: 'Unidades/usuários elegíveis sem expansão da oferta no mesmo período',
        outcome: 'Escala de dor funcional ou internações evitáveis em 6 meses (Y)',
        dagSummary: 'Z: gravidade basal, comorbidades, acesso territorial, equipe UBS; U: expectativa de cura / autocuidado; M: adesão à consulta subsequente; K: seleção apenas por retorno',
        alternativeHypothesis: 'Expansão de codificação no prontuário eletrônico, regressão à média em pacientes no pico de dor ou uso simultâneo de medicação',
        limit: 'Três totais anuais de procedimentos não identificam usuários únicos nem efeito clínico individual.',
      },
      {
        sector: '2. Educação (Reforço Escolar / Tempo Integral)',
        intervention: 'Adesão de escolas ou alunos ao turno ampliado (A)',
        population: 'Estudantes do ensino fundamental II da rede pública estadual/municipal',
        comparator: 'Estudantes de escolas regulares elegíveis ainda não convertidas',
        outcome: 'Proficiência padronizada em matemática e leitura + taxa de permanência (Y)',
        dagSummary: 'Z: nível socioeconômico basal, proficiência prévia, infraestrutura escolar; U: engajamento familiar não medido; M: frequência escolar pós-adesão; K: presença na prova externa',
        alternativeHypothesis: 'Seleção voluntária de diretores mais mobilizados ou exclusão seletiva de alunos com baixa frequência no dia da avaliação',
        limit: 'Comparar apenas presentes na prova induz viés de colisor K.',
      },
      {
        sector: '3. Assistência Social (Transferência Condicionada)',
        intervention: 'Inclusão e permanência ativa em benefício focalizado (A)',
        population: 'Domicílios elegíveis próximos à linha de corte do Cadastro Único',
        comparator: 'Domicílios imediatamente acima do limiar ou em fila de espera',
        outcome: 'Insegurança alimentar severa e frequência escolar infantil (Y)',
        dagSummary: 'Z: renda declarada prévia, composição familiar, choque local; U: redes informais de apoio; M: acesso a serviços municipais; K: atualização cadastral ativa',
        alternativeHypothesis: 'Subnotificação estratégica de renda próxima ao corte (manipulação em RDD) ou atualização cadastral disparada por crise pontual',
        limit: 'Se houver manipulação da pontuação de corte, a descontinuidade perde validade local.',
      },
      {
        sector: '4. Emprego e Qualificação Profissional',
        intervention: 'Conclusão de curso técnico de qualificação para o trabalho (A)',
        population: 'Trabalhadores cadastrados em agências públicas de intermediação',
        comparator: 'Inscritos não alocados por limite de vagas ou sorteio',
        outcome: 'Vínculo formal em 12 meses e rendimento salarial real (Y)',
        dagSummary: 'Z: escolaridade e experiência prévia (alta vs. baixa qualificação); U: motivação e rede de indicação; M: encaminhamento pela agência; K: formalização em registro parcial',
        alternativeHypothesis: 'Paradoxo de Simpson: candidatos com maior qualificação basal concentram-se no curso e já possuem maior empregabilidade prévia (+38 p.p. bruto vs. −10 p.p. estratificado)',
        limit: 'Avaliar apenas egressos que concluíram o curso mistura seleção de atrito com efeito formativo.',
      },
      {
        sector: '5. Habitação e Saneamento Urbano',
        intervention: 'Reassentamento ou ligação domiciliar à rede de esgoto/água tratada (A)',
        population: 'Domicílios em assentamentos precários elegíveis no município',
        comparator: 'Setores censitários comparáveis na segunda fase do cronograma',
        outcome: 'Incidência de doenças de veiculação hídrica e valorização/segurança de posse (Y)',
        dagSummary: 'Z: renda territorial, topografia, distância de curso d’água; U: mobilização comunitária; M: mudança na qualidade da água intradomiciliar; K: busca ativa em unidade de saúde local',
        alternativeHypothesis: 'Transbordamento espacial (spillover) da melhoria sanitária para vizinhos controles ou gentrificação/rotatividade dos moradores originais',
        limit: 'Violação de SUTVA por efeitos ambientais em vizinhança exige desenho por conglomerados (clusters).',
      },
    ],
  },
  {
    id: 'cap-7',
    numberLabel: 'Capítulo 7',
    title: 'Método Operacional em 20 Etapas e Protocolo de Validação',
    subtitle: 'Fluxo auditável, ablações M0–M6, bootstrap pareado, refutadores e revisão humana',
    epistemicState: 'OBSERVADO',
    genealogyTag: '[T] — Protocolo operacional e validação prospectiva',
    pergunta:
      'Como operacionalizar ponta a ponta uma investigação auditável com pontos de bloqueio localizados e como validar se a metodologia completa (M6) supera detectores basais (M0)?',
    fundamentoTextual:
      '[OBSERVADO · A01 V.23] O fechamento do Livro V articula a acumulação gradual passo a passo (pedetemptim progredientis) mediante experiência, registro escrito e revisão contínua dos erros anteriores.',
    contextoHistorico:
      '[H] Integra diretrizes modernas de reprodutibilidade computacional (The Turing Way W099), proveniência W3C PROV-DM (H06) e engenharia de desenhos causais (DoWhy W095).',
    problemaModerno:
      '[A] Projetos de ciência de dados pulam diretamente da tabela bruta para o modelo preditivo final (M0), sem ablação, sem separação temporal/por entidade, sem teste de refutação e com selos genéricos de "aprovado" que escondem falhas de cobertura.',
    nexoLogico:
      '[A/T] O protocolo estrutura-se em 5 macroetapas e 20 etapas operacionais reversíveis. Cada etapa define entrada, operação, saída, critério de bloqueio e condição objetiva de retomada. A hipótese de utilidade do método completo (M6) permanece NÃO_VERIFICADA até que ablações prospectivas (M0→M6) com bootstrap pareado demonstrem ganho em cobertura comparável sem piora nem mascaramento.',
    formalizacoes: [
      {
        title: 'Regra de Amostra Zero-Erro e Calibração Brier (R13, R15)',
        latex: String.raw`\text{Brier} = \frac{1}{N}\sum_{i=1}^N (p_i - y_i)^2, \qquad P(0 \text{ erros} \mid r_0) = (1-r_0)^n \le \delta \implies n_{\min} = 299 \; (r_0=0{,}01,\; \delta=0{,}05)`,
        explanation:
          'Mesmo para atestar limite unilateral de 1% de erro com 95% de confiança em casos iid sem falhas, exigem-se ao menos 299 casos adjudicados independentemente (desenho prospectivo hipotético R15, não executado aqui).',
      },
    ],
    exemplo:
      'Desenho comparativo M0–M6: avaliar um detector convencional de desvios administrativos (M0) frente a versões incrementais com semântica (M1), mediação (M2), contexto (M3), ajuste causal observável (M4), sensibilidade a latentes (M5) e método completo com abstenção (M6), todos sob o mesmo conjunto teste separado por tempo e instituição.',
    contraexemplo:
      'Falsificador explícito da própria metodologia LVCRETIVS (C09): se um ensaio prospectivo independente, sob mesma cobertura Q e mesmo orçamento de auditoria, demonstrar risco seletivo igual ou pior em M6 comparado a M0, ou perda material de utilidade/latência sem ganho em identificação de origem do desvio, a superioridade prática do método é refutada.',
    condicoesValidade: [
      'Divisão treino/validação/teste por unidade independente (pessoa, instituição e janela cronológica), impedindo vazamento.',
      'Parcimônia aplicada somente após suficiência explicativa — nunca para cortar confundidores necessários ou resolver não identificação.',
      'Revisão humana obrigatória antes de qualquer decisão clínica, jurídica ou alocativa consequencial.',
    ],
    limitacoes: [
      'A especificação em 20 etapas e o confronto M0–M6 são arquitetura metodológica proposta; nenhum detector foi treinado em base pública real nem o ensaio M0–M6 foi executado nesta entrega.',
    ],
    referencias: [
      'LVCRETIVS_consolidacao_ampliada.md (§§7, 9, 11)',
      'LVCRETIVS_formalizacao_cientifica.md (§8)',
      'RELATORIO_LUCRECIO_PRAMANA_5_1.md (§§10.2, 11, R15)',
    ],
    relacaoAnteriores:
      'Amarra todas as peças anteriores — contrato e semântica (Cap. 3), DAGs e identificação (Cap. 4), anomalias e abstenção (Cap. 5) e avaliação social (Cap. 6) — num protocolo operacional fechável apenas por evidência e revisão humana.',
    tables: [
      {
        caption: 'Protocolo de Ablação Comparativa (M0–M6) e Métricas de Validação',
        headers: ['Configuração', 'Componentes Ativos', 'O que Isola na Ablação'],
        rows: [
          ['M0 — Basal', 'Detector estatístico ou classificador padrão sobre dados brutos', 'Linha de base sem reconstrução semântica ou causal'],
          ['M1 — Semântica', 'M0 + contrato d=(v,s,t,u,p,c), dedup e máscaras de ausência', 'Ganho de limpeza de chaves, unidades e grain'],
          ['M2 — Mediação', 'M1 + modelo de atraso, registro e instrumentalidade M_t', 'Redução de falsos alertas oriundos do aparelho de captura'],
          ['M3 — Contexto', 'M2 + estratificação por porte, sazonalidade e heterogeneidade', 'Separação entre variação legítima e desvio anômalo'],
          ['M4 — Causal Observável', 'M3 + DAG, identificação e ajuste por conjunto válido {Z}', 'Impacto do controle de confundidores observados'],
          ['M5 — Latentes', 'M4 + proxies, controles negativos, limites parciais e E-value', 'Robustez a confundidores não medidos U'],
          ['M6 — LVCRETIVS Completo', 'M5 + curva ponderada, superfície de sensibilidade, abstenção e auditoria', 'Custo seletivo, cobertura Q e proteção contra conclusão precipitada'],
        ],
      },
    ],
    operationalStages: [
      { stage: 1, name: 'Delimitação contratual', input: 'Demanda e pergunta inicial', operation: 'Fixar fenômeno, população, unidade, período, comparador e estimando', output: 'Contrato semântico v1', nexus: 'Não detectar nem calcular sem referente', assumption: 'Escopo decisório é explícito', blockCondition: 'Referente ou estimando indefinido', resumeCondition: 'Assinatura de contrato com população e comparador' },
      { stage: 2, name: 'Decomposição elementar', input: 'Dicionário e esquema', operation: 'Mapear d=(v,s,t,u,p,c) e separar linha, evento e pessoa', output: 'Mapa de granularidade (grain)', nexus: 'Comparar apenas unidades homogêneas', assumption: 'Chaves identificáveis nos registros', blockCondition: 'Granularidade incompatível ou ambígua', resumeCondition: 'Definição explícita de chave única por nível' },
      { stage: 3, name: 'Auditoria de proveniência', input: 'Arquivos / fontes brutas', operation: 'Calcular SHA-256, registrar versão, timestamp e duplicatas', output: 'Camada RAW imutável + ACCESS_RECORD', nexus: 'Distinguir bytes recebidos de veracidade', assumption: 'Origem e versão acessíveis', blockCondition: 'Fonte não verificável ou fechada', resumeCondition: 'Abertura direta e registro de hash/localizador' },
      { stage: 4, name: 'Reconstrução da mediação', input: 'Protocolos de coleta / sistemas', operation: 'Modelar M_t, filtros, OCR, atrasos t_r − t_e e regras de preenchimento', output: 'Diagrama da cadeia informacional', nexus: 'Desvio pode nascer no instrumento M', assumption: 'Metadados operacionais disponíveis', blockCondition: 'Instrumento ou regra de captura opacos', resumeCondition: 'Documentação mínima do fluxo de registro' },
      { stage: 5, name: 'Qualidade e semântica', input: 'RAW + mapa de mediação', operation: 'Auditar missing (NULL ≠ 0), deduplicar eventos, testar joins e unidades', output: 'Camada CLEANED/HARMONIZED + máscaras', nexus: 'Cálculo exato sobre semântica falsa é inválido', assumption: 'Regras aditivas justificadas', blockCondition: 'Conflito não resolvido ou join multiplicado', resumeCondition: 'Reconciliação de cardinalidade e órfãos' },
      { stage: 6, name: 'Estimação da regularidade', input: 'Conjunto de referência (treino)', operation: 'Ajustar mediana, MAD, regressão ou série temporal de base', output: 'Modelo de referência congelado', nexus: 'Anomalia existe apenas frente a uma referência', assumption: 'Dados de referência não vazam teste', blockCondition: 'Referência insuficiente ou MAD = 0 sem alternativa', resumeCondition: 'Ampliação da base ou métrica não degenerada' },
      { stage: 7, name: 'Análise de transformação temporal', input: 'Série longitudinal histórica', operation: 'Checar mudanças de regime, sazonalidade, composição e portarias', output: 'Registro de quebras estruturais', nexus: 'Referência obsoleta gera falsos positivos', assumption: 'Timestamps t_e, t_r, t_p alinhados', blockCondition: 'Regimes incomparáveis ou vazamento futuro', resumeCondition: 'Estratificação por período ou rolling origin' },
      { stage: 8, name: 'Enumeração de hipóteses', input: 'Diagnóstico exploratório (EDA)', operation: 'Listar H_E: efeito real, medição, seleção, contexto, cointervenção', output: 'Matriz aberta de hipóteses concorrentes', nexus: 'Associação não seleciona causa única', assumption: 'Lista mantida aberta até discriminação', blockCondition: 'Alternativas rivais omitidas', resumeCondition: 'Registro explícito de ao menos uma hipótese rival' },
      { stage: 9, name: 'Construção do DAG causal', input: 'Teoria da mudança e temporalidade', operation: 'Definir A, Y, Z, U, M, K com justificação da ordem temporal', output: 'Grafo acíclico dirigido explícito', nexus: 'Ajuste incorreto (M ou K) cria viés', assumption: 'Aciclicidade e precedência temporal', blockCondition: 'Estrutura causal não fundamentada', resumeCondition: 'Revisão substantiva de setas e tempos' },
      { stage: 10, name: 'Teste de identificação', input: 'DAG + estimando ATE/ATT', operation: 'Verificar porta dos fundos, positividade, consistência e SUTVA', output: 'Declaração IDENTIFICADO / PARCIAL / INSUFICIENTE', nexus: 'Estimação não corrige não identificação', assumption: 'Ausência de confundidor U crítico aberto', blockCondition: 'Não identificação pontual por U aberto', resumeCondition: 'Novo desenho (IV/RDD) ou adoção de limites parciais' },
      { stage: 11, name: 'Ajuste de observáveis', input: 'Conjunto válido {Z}', operation: 'Aplicar padronização, IPW, AIPW, DiD ou pareamento e checar equilíbrio', output: 'Estimativa ajustada S₁ + diagnósticos de suporte', nexus: 'Bloquear caminhos não causais válidos', assumption: 'Suporte comum não degenerado', blockCondition: 'Violação grave de positividade / suporte', resumeCondition: 'Restrição declarada de subpopulação ou abstenção' },
      { stage: 12, name: 'Latentes e sensibilidade causal', input: 'Estimativa S₁ + hipóteses sobre U', operation: 'Calcular limites de Manski, E-value, controles negativos e placebo', output: 'Intervalo de sensibilidade estrutural', nexus: 'Postular U=0 sem teste não é prova', assumption: 'Plausibilidade explícita dos cenários', blockCondition: 'Hipóteses de sensibilidade infundadas', resumeCondition: 'Especificação clara de parâmetros de choque' },
      { stage: 13, name: 'Cálculo do clinâmen analítico', input: 'Observado X e previsto X̂', operation: 'Computar resíduo δ_i e escore robusto S_i', output: 'Vetor de discrepâncias residuais', nexus: 'Resíduo é sinal descritivo, nunca causa', assumption: 'Escala homogênea entre comparados', blockCondition: 'Escore indefinido ou denominador nulo', resumeCondition: 'Normalização válida e verificação de domínio' },
      { stage: 14, name: 'Classificação preliminar', input: 'Escore S_i e limiar τ', operation: 'Rotular anomalias candidatas nas 10 categorias sem fechar causa', output: 'Inventário preliminar rotulado', nexus: 'Organizar triagem sem veredito final', assumption: 'Critério de corte documentado', blockCondition: 'Critério de corte arbitrário ou ausente', resumeCondition: 'Justificação explícita de limiar ou custo' },
      { stage: 15, name: 'Confronto entre detectores', input: 'S₀ (bruto) vs. S₁ (ajustado)', operation: 'Comparar persistência/desaparecimento preservando ambos os escores', output: 'Tabela de divergências S₀ vs. S₁', nexus: 'Desaparecimento pode ser explicação ou mascaramento', assumption: 'Mesmas unidades e população', blockCondition: 'Escalas ou amostras incompatíveis', resumeCondition: 'Alinhamento estrito de amostra e métrica' },
      { stage: 16, name: 'Mensuração da curva de confusão', input: 'Predições Ŷ_τ e referência Y', operation: 'Computar FPR, FNR, C(τ), erro balanceado, matriz e risco ponderado', output: 'Curva C(τ) e ponto ótimo sob custos', nexus: 'Sem referência adjudicada não há curva empírica', assumption: 'Ambas as classes existem na referência', blockCondition: 'Referência ausente ou denominador nulo', resumeCondition: 'Adjudicação de padrão de referência independente' },
      { stage: 17, name: 'Superfície λ, abstenção e 8 dimensões', input: 'Curva, limiares e matriz multidimensional', operation: 'Avaliar C(τ,λ), minimax, Q vs. R_sel e vetor das 8 dimensões', output: 'Painel de sensibilidade e perfil vetorial', nexus: 'Evitar colapso de incerteza em índice único', assumption: 'Cenários λ e pesos w justificados', blockCondition: 'Cenários sem fundamento ou soma indevida de NÃO_VERIFICADO', resumeCondition: 'Separação vetorial sem coerção a zero' },
      { stage: 18, name: 'Refutação e parcimônia condicional', input: 'Modelos concorrentes suficientes', operation: 'Executar busca ativa de contraexemplos; desempatar por Ockham só após suficiência', output: 'Registro de refutadores e sobreviventes', nexus: 'Não sacrificar mecanismo essencial por simplicidade', assumption: 'Candidatos têm suficiência comparável', blockCondition: 'Alternativas permanecem empiricamente indistinguíveis', resumeCondition: 'Abstenção ou proposição de experimento discriminante' },
      { stage: 19, name: 'Validação independente e ablação', input: 'M0–M6 e holdout externo/temporal', operation: 'Executar ablações com bootstrap pareado por unidade apropriada', output: 'Estimativas de desempenho fora da amostra', nexus: 'Ajuste em treino não comprova utilidade', assumption: 'Independência do conjunto de teste', blockCondition: 'Teste ausente, vazado ou com piora relevante', resumeCondition: 'Coleta prospectiva adjudicada com protocolo congelado' },
      { stage: 20, name: 'Síntese calibrada e revisão humana', input: 'Claims atômicos, ledger e limitações', operation: 'Emitir conclusões proporcionais ao suporte, bloquear excedentes e encaminhar revisão', output: 'Relatório versionado com revisão humana', nexus: 'Conhecimento revisável, fail-closed', assumption: 'Rastreabilidade integral preservada', blockCondition: 'Conclusão excede evidência ou omite limite', resumeCondition: 'Revisão humana independente e liberação localizada' },
    ],
  },
];
