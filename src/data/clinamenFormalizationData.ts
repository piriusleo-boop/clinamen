/**
 * LVCRETIVS — Dados Documentais Estruturados de Formalização Científica, Lógica, Matemática e Estatística
 * Fonte científica exclusiva: private_corpus/LVCRETIVS_formalizacao_cientifica_d935b14d.md (Seções 1–9 + Metadados históricos 10–12).
 * Governança: TRUTHMODE OCKHAM EPISTÊMICO v3.0 — Fail-Closed, Proveniência e Separação Documental / Funcional / Empírica.
 */

import type { EpistemicState } from '../math/causalDagAndGate';
import type { ClinamenTabKey } from './clinamenData';

export interface FormalizationSection {
  id: string;
  anchor: string;
  number: string;
  title: string;
  scopeKind: 'NÚCLEO_CIENTÍFICO' | 'METADADO_HISTÓRICO';
  verbatimBody: string;
  epistemicState: EpistemicState;
  operationalSummary: string;
  functionalTargetTab: ClinamenTabKey;
}

export const FORMALIZATION_HEADER = {
  title: 'LVCRETIVS — Formalização científica, lógica, matemática e estatística',
  sourceFile: 'LVCRETIVS_formalizacao_cientifica_d935b14d.md',
  sha256Local: 'd935b14dd1e68e246011f64c6f5467d96d8c3c8ee3ffada07a0ab03fc37a6cc2',
  statusLine:
    'Estado: PROCESSAMENTO_INCOMPLETO. Especificação metodológica e demonstrações condicionais, não certificação científica. Seis anexos integralmente carregados como bytes e inventariados; leitura semântica seletiva. Não houve auditoria integral dos repositórios, nem validação empírica. As auditorias históricas nos anexos não são desta execução.',
  operationalState: 'PROCESSAMENTO_INCOMPLETO' as const,
  coverageState: 'COBERTURA_PARCIAL' as const,
  releaseAllowed: false as const,
  submissionReady: false as const,
};

export const FORMALIZATION_SECTIONS_1_12: FormalizationSection[] = [
  {
    id: 'form-1',
    anchor: 'clinamen-form-1',
    number: '1',
    title: 'Fundamentos e nexos',
    scopeKind: 'NÚCLEO_CIENTÍFICO',
    verbatimBody:
      'Livros I–VI: decomposição elementar; movimento e clinâmen; julgamento; simulacros e mediação; transformação estrutural; pluralidade de explicações. São analogias contemporâneas, não atribuição de estatística moderna a Lucrécio. Cadeia causal: antecedentes → mecanismo → fenômeno → manifestação. Cadeia informacional: manifestação → instrumento → registro → transformação → interpretação → conclusão. Distinguir dado, entidade, desvio, anomalia, erro e confundimento.',
    epistemicState: 'OBSERVADO',
    operationalSummary:
      'Apresenta os 6 livros sem anacronismo, as duas cadeias separadas (causal e informacional) e a taxonomia conceitual de 6 termos.',
    functionalTargetTab: 'foundation',
  },
  {
    id: 'form-2',
    anchor: 'clinamen-form-2',
    number: '2',
    title: 'Contrato e qualidade',
    scopeKind: 'NÚCLEO_CIENTÍFICO',
    verbatimBody:
      'Definir população, unidade, período, estimando, referência, comparador, custo e critério de parada. Dado d=(valor, significado, tempo, unidade, proveniência, contexto). Preservar originais e conflitos. Taxa de ausência = n_ausentes/N; duplicação = (N−n_chaves_distintas)/N, apenas se a chave for válida. Não converter ausência em zero. Testar comparabilidade e denominadores antes de agregar.',
    epistemicState: 'OBSERVADO',
    operationalSummary:
      'Contrato analítico de 8 campos, importador CSV/tabela com mapeamento explícito, taxa de ausência, duplicação condicionada à chave válida e bloqueio de unidades incompatíveis.',
    functionalTargetTab: 'foundation',
  },
  {
    id: 'form-3',
    anchor: 'clinamen-form-3',
    number: '3',
    title: 'Processo e observação',
    scopeKind: 'NÚCLEO_CIENTÍFICO',
    verbatimBody:
      'F_{t+1}=f(F_t,A_t,Z_t,U_t)+\\eta_t, X_t=M_t(F_t,Z_t,U_t)+\\epsilon_t. F é fenômeno; A exposição; Z covariáveis observadas; U latentes; M mediação; η perturbação de processo; ε erro de observação. Não há identificação automática dos componentes. O clinâmen analítico é o resíduo δ=X−X̂, não prova de indeterminismo nem confundidor. Para resíduos comparáveis, MAD=mediana(|δ−mediana(δ)|); escore robusto S=|δ−mediana(δ)|/(1,4826 MAD), se MAD>0. O fator é aproximação de consistência normal; MAD zero exige alternativa justificada. Ajustar referência no treino, não no teste.',
    epistemicState: 'CALCULADO',
    operationalSummary:
      'Simulação acoplada das equações de processo e observação (mostrando intervenção em M_t alterar X_t sem alterar F_t) e laboratório de resíduos treino/avaliação com MAD=0 preservando δ e mediana.',
    functionalTargetTab: 'foundation',
  },
  {
    id: 'form-4',
    anchor: 'clinamen-form-4',
    number: '4',
    title: 'Pluralidade causal',
    scopeKind: 'NÚCLEO_CIENTÍFICO',
    verbatimBody:
      'H_E={H: H compatível com E}. Compatibilidade não implica confirmação. Contramodelos: X~Bernoulli(0,5), Y=X versus U~Bernoulli(0,5), X=U,Y=U. Distribuições observacionais iguais; efeitos de intervenção 1 e 0. Logo associação não identifica causalidade. DAG: A←Z→Y, A→Y, A→M→Y, A→K←Y. Ajustar confundidor válido, não indiscriminadamente mediador ou colisor. ATE=E[Y(1)-Y(0)]=Σ_z(E[Y|A=1,Z=z]-E[Y|A=0,Z=z])P(Z=z). A igualdade exige consistência, positividade e intercambialidade condicional. Propensão e(Z)=P(A=1|Z). Estimador IPW: média de AY/e−(1−A)Y/(1−e). AIPW: média de m1−m0+A(Y−m1)/e−(1−A)(Y−m0)/(1−e). Exige identificação e condições de estimação; dupla robustez não elimina confundimento latente. E-value para RR≥1: RR+√(RR(RR−1)); RR=2 dá 3,4142. Não aplicar diretamente a escores.',
    epistemicState: 'CALCULADO',
    operationalSummary:
      'Integra contramodelos, DAG (confundidor Z, mediador M, colisor K), calculadoras reais de Padronização, IPW, AIPW (bloqueando e=0 ou 1) e E-value (RR≥1).',
    functionalTargetTab: 'foundation',
  },
  {
    id: 'form-5',
    anchor: 'clinamen-form-5',
    number: '5',
    title: 'Detecção e classificação',
    scopeKind: 'NÚCLEO_CIENTÍFICO',
    verbatimBody:
      'Distância de Mahalanobis: D²=(x−μ)\'Σ⁻¹(x−μ), se covariância invertível; regularizar ou justificar alternativa. CUSUM unilateral: G_t=max(0,G_{t−1}+r_t−k), sinal quando G_t>h; calibrar k,h para o regime. Isolation Forest, LOF e modelos de estado são candidatos, não integrações certificadas. Anomalia é desvio relativo a referência, não causa. Ŷτ=1[S≥τ]. C(τ)=P(Ŷτ≠Y); estimador (FP+FN)/N. FPR=FP/(FP+VN); FNR=FN/(FN+VP); π=P(Y=1). Pela probabilidade total C=(1−π)FPR+πFNR. Erro balanceado=(FPR+FNR)/2. Denominadores nulos tornam métricas indefinidas. Multiclasse C=1−tr(M)/N. Referência imperfeita limita a interpretação.',
    epistemicState: 'CALCULADO',
    operationalSummary:
      'Motores determinísticos para Mahalanobis (com bloqueio singular/regularização explícita), CUSUM unilateral (sinal estrito G_t > h), curva empírica S >= τ com empates, matriz com classe única preservando erro total e multiclasse.',
    functionalTargetTab: 'curve',
  },
  {
    id: 'form-6',
    anchor: 'clinamen-form-6',
    number: '6',
    title: 'Demonstração quadrática',
    scopeKind: 'NÚCLEO_CIENTÍFICO',
    verbatimBody:
      'C=.42(1−τ)²+.58τ²=τ²−.84τ+.42, τ∈[0,1]. C\'=2τ−.84, C\'\'=2>0. Mínimo τ=.42, C=.2436 (24,36%). Modelo sintético, não ajuste empírico. Pode ser realizado por distribuições condicionais de escores com FPR=(1−τ)² e FNR=τ² no intervalo. R=a(1−τ)²+bτ², a=wFP(1−π), b=wFNπ. Para a,b≥0 e a+b>0, τ*=a/(a+b), R*=ab/(a+b). Para probabilidade posterior calibrada p, a regra de Bayes é classificar positivo se p≥wFP/(wFP+wFN), com custos positivos; não confundir com limiar do escore sintético.',
    epistemicState: 'CALCULADO',
    operationalSummary:
      'Tabela completa (τ ∈ {0, 0,2, 0,4, 0,42, 0,6, 0,8, 1}), derivadas C\' e C\'\', risco generalizado suportando custos zero (R=0, ótimo não único) e regra de Bayes distinta do limiar sintético.',
    functionalTargetTab: 'curve',
  },
  {
    id: 'form-7',
    anchor: 'clinamen-form-7',
    number: '7',
    title: 'Sensibilidade, abstenção e multidimensionalidade',
    scopeKind: 'NÚCLEO_CIENTÍFICO',
    verbatimBody:
      'Cq(τ)=Σz q(z)C(τ|z), com suporte; não é automaticamente causal. ΔC=C0−C1 não comprova remoção de confundimento. Superfície sintética C(τ,λ)=.42(1−τ)²+.58τ²+.12λτ(1−τ), λ∈[0,1]. Mínimo (.84−.12λ)/(2(1−.12λ)), λ=1 dá 9/22. λ não é confundimento estimado. Minimax: argminτ supλ R(τ,λ), justificar cenários. Cobertura Q=P(classificado); erro seletivo=P(erro|classificado). Reportar ambos. Vetor de oito dimensões: ontológica, semântica, instrumental, estatística, classificatória, causal, temporal, epistemológica. Não somar unidades incompatíveis. Índice Σw_j c_j somente após normalização e validação, w≥0, Σw=1. Dimensão não verificada não recebe zero.',
    epistemicState: 'CALCULADO',
    operationalSummary:
      'Calculadora C_q(τ) estratificada com ΔC, superfície minimax C(τ,λ) (λ=1 → 9/22), abstenção seletiva (Q=0 → erro seletivo INDEFINIDO) e vetor 8D validado.',
    functionalTargetTab: 'curve',
  },
  {
    id: 'form-8',
    anchor: 'clinamen-form-8',
    number: '8',
    title: 'Validação',
    scopeKind: 'NÚCLEO_CIENTÍFICO',
    verbatimBody:
      'Pré-especificar margem de benefício, amostra, custos, referência independente. Separar treino/validação/teste por pessoa, instituição e tempo conforme desenho. Comparar detector basal e ablações de semântica, mediação, contexto, ajuste causal e abstenção. Métricas: precisão VP/(VP+FP), recall VP/(VP+FN), F1=2VP/(2VP+FP+FN), especificidade VN/(VN+FP), AUROC, AUPRC, calibração Brier= média (p−Y)². Usar bootstrap pareado com unidade de reamostragem apropriada para diferença de risco. Simular mecanismos conhecidos separadamente de dados reais. Refutador: ausência de benefício pré-especificado, piora, mascaramento ou instabilidade. Revisão humana para decisões consequenciais.',
    epistemicState: 'NÃO_VERIFICADO',
    operationalSummary:
      'Bancada completa de validação: checagem de vazamento por pessoa/instituição/tempo, ablação completa, AUROC/AUPRC/Brier, bootstrap pareado com seed explícita e refutador sem dados reais.',
    functionalTargetTab: 'ablation',
  },
  {
    id: 'form-9',
    anchor: 'clinamen-form-9',
    number: '9',
    title: 'PICS: cálculo documental',
    scopeKind: 'NÚCLEO_CIENTÍFICO',
    verbatimBody:
      'Totais dos anexos: 4.203.243 (2022), 5.795.791 (2023), 7.156.703 (2024). Crescimento 2022–2024 = 100(7156703/4203243−1)=70,26622063011823%. Não revalidado administrativamente. Não demonstra anomalia, usuários únicos, eficácia ou causalidade. Investigar oferta, utilização, registro, classificação, frequência, composição territorial e mudança institucional. Sem referência não há curva empírica. Exemplo hipotético: dor 8→3, melhora 5, melhora prevista 2, resíduo 3; não identifica efeito individual.',
    epistemicState: 'CALCULADO',
    operationalSummary:
      'Crescimento exato 70,26622063011823% (com ressalvas), 8 lentes investigativas e exemplo hipotético dor 8→3 (melhora 5, prevista 2, resíduo 3).',
    functionalTargetTab: 'pics',
  },
  {
    id: 'form-10',
    anchor: 'clinamen-form-10',
    number: '10',
    title: 'Verificação externa parcial (Metadado Histórico)',
    scopeKind: 'METADADO_HISTÓRICO',
    verbatimBody:
      'Páginas iniciais abertas em 18/12/2026: https://github.com/scipy/scipy (computação científica), https://github.com/scikit-learn/scikit-learn (aprendizado de máquina), https://github.com/py-why/dowhy (inferência causal), https://github.com/sympy/sympy (álgebra simbólica). Não foram auditados código, commits, testes ou documentação integral. SciPy, scikit-learn, DoWhy e SymPy são candidatos, não certificações. Os demais endereços não foram acessados nesta execução. Nenhuma biblioteca externa foi executada para validar o método; aritmética verificada com Python e frações exatas.',
    epistemicState: 'OBSERVADO',
    operationalSummary:
      'Preservado como registro histórico documental do arquivo de origem; sem consulta ao vivo ou certificação nesta aplicação.',
    functionalTargetTab: 'ablation',
  },
  {
    id: 'form-11',
    anchor: 'clinamen-form-11',
    number: '11',
    title: 'Registro integral de inventário (Metadado Histórico)',
    scopeKind: 'METADADO_HISTÓRICO',
    verbatimBody:
      'Inventário SHA-256 dos 6 anexos decodificados no documento de formalização científica e catálogo das 412 cadeias distintas de URLs extraídas sem normalização semântica (4 ABERTA_PARCIAL, 408 NÃO_ACESSADA).',
    epistemicState: 'OBSERVADO',
    operationalSummary:
      'Tabela dos 6 arquivos SHA-256 + tabela filtrável/paginada das 412 URLs históricas em Modo Proveniência.',
    functionalTargetTab: 'ablation',
  },
  {
    id: 'form-12',
    anchor: 'clinamen-form-12',
    number: '12',
    title: 'Limites finais (Metadado Histórico)',
    scopeKind: 'METADADO_HISTÓRICO',
    verbatimBody:
      'A exigência de varredura exaustiva não foi satisfeita. O inventário não comprova reputação, licença, pertinência ou validade de cada projeto. Não houve leitura semântica integral de 18 mil linhas do corpus lucreciano, nem conferência com PDF original. A escolha de quatro projetos para consulta foi uma priorização de viabilidade, não uma autorização para reduzir o escopo. Originalidade, eficácia e superioridade NÃO_VERIFICADAS.',
    epistemicState: 'INSUFICIENTE',
    operationalSummary:
      'Bloqueia afirmações de originalidade, eficácia, superioridade ou cobertura exaustiva; exige revisão humana.',
    functionalTargetTab: 'ablation',
  },
];

// ---------------------------------------------------------------------------
// F01: Cadeias Causal & Informacional + Distinções Conceituais (§1)
// ---------------------------------------------------------------------------

export interface ChainLinkItem {
  order: number;
  label: string;
  role: string;
  interventionEffect: string;
}

export const CAUSAL_CHAIN_4: ChainLinkItem[] = [
  {
    order: 1,
    label: 'Antecedentes',
    role: 'Condições prévias, contexto populacional Z_t, exposição A_t e latentes U_t.',
    interventionEffect: 'Alterar A_t ou Z_t atua na origem geradora antes do mecanismo.',
  },
  {
    order: 2,
    label: 'Mecanismo',
    role: 'Função geradora f(F_t, A_t, Z_t, U_t) que transforma antecedentes e estado prévio.',
    interventionEffect: 'Mudanças estruturais (regra/política) modificam o próprio mecanismo f.',
  },
  {
    order: 3,
    label: 'Fenômeno (F_t)',
    role: 'Processo real em curso F_{t+1} = f(F_t, A_t, Z_t, U_t) + η_t.',
    interventionEffect: 'Permanece inalterado quando intervimos apenas no instrumento M_t!',
  },
  {
    order: 4,
    label: 'Manifestação',
    role: 'Expressão empírica acessível emitida pelo fenômeno antes da captura instrumental.',
    interventionEffect: 'Limite entre cadeia geradora do fenômeno e cadeia de medição informacional.',
  },
];

export const INFORMATIONAL_CHAIN_6: ChainLinkItem[] = [
  {
    order: 1,
    label: 'Manifestação',
    role: 'Ponto de contato entre fenômeno F_t e aparato observacional.',
    interventionEffect: 'Subnotificação ou cobertura seletiva afetam o que chega ao instrumento.',
  },
  {
    order: 2,
    label: 'Instrumento (M_t)',
    role: 'Sensor, prontuário, portaria, algoritmo de coleta ou critério humano que produz X_t = M_t(F_t, Z_t, U_t) + ε_t.',
    interventionEffect: 'Intervenção em M_t altera X_t mesmo com F_t constante!',
  },
  {
    order: 3,
    label: 'Registro (X_t)',
    role: 'Dado armazenado bruto conforme contrato d = (v, s, t, u, p, c).',
    interventionEffect: 'Deve permanecer imutável (RAW) para auditar discrepâncias.',
  },
  {
    order: 4,
    label: 'Transformação',
    role: 'Agregações, limpezas, escalas ou resíduos versionados a partir de RAW.',
    interventionEffect: 'Coerção de ausência para zero aqui cria artefatos irreversíveis.',
  },
  {
    order: 5,
    label: 'Interpretação',
    role: 'Leitura sob modelo, referência e restrições de identificação.',
    interventionEffect: 'Separar discrepância descritiva δ de erro, fraude ou efeito causal.',
  },
  {
    order: 6,
    label: 'Conclusão',
    role: 'Enunciado calibrado, limitado pela evidência e sujeito a revisão humana.',
    interventionEffect: 'Bloqueio fail-closed se faltar referência, comparador ou validação independente.',
  },
];

export interface ConceptDistinction {
  term: string;
  definition: string;
  mustNotConfuseWith: string;
}

export const CONCEPT_DISTINCTIONS_6: ConceptDistinction[] = [
  {
    term: 'Dado (d)',
    definition: 'Tupla estruturada d = (valor, significado, tempo, unidade, proveniência, contexto) em granularidade declarada.',
    mustNotConfuseWith: 'Não é o fenômeno em si nem entidade única sem validação de chave.',
  },
  {
    term: 'Entidade',
    definition: 'Unidade real identificável (pessoa, estabelecimento, município) sustentada por chave válida.',
    mustNotConfuseWith: 'Procedimentos ou linhas repetidas não equivalem automaticamente a indivíduos únicos.',
  },
  {
    term: 'Desvio (δ)',
    definition: 'Discrepância sinalizada observada − prevista sob modelo de regularidade e unidade explícita.',
    mustNotConfuseWith: 'Não é prova de indeterminismo, erro, fraude ou anomalia substantiva.',
  },
  {
    term: 'Anomalia',
    definition: 'Desvio relativo a uma referência congelada que satisfaz critério operacional explícito.',
    mustNotConfuseWith: 'Não identifica causa nem distingue sozinha fenômeno F_t de mediação M_t.',
  },
  {
    term: 'Erro',
    definition: 'Falha classificatória (Ŷ_τ ≠ Y), erro de medição ε_t ou equívoco procedimental verificável.',
    mustNotConfuseWith: 'Nem todo clinâmen δ é erro; pode refletir variação estrutural ou mudança de regime.',
  },
  {
    term: 'Confundimento',
    definition: 'Distorção de associação por variável comum ou estrutura causal (ex.: A ← Z → Y, colisor K).',
    mustNotConfuseWith: 'Diferente de erro classificatório C(τ) ou resíduo estatístico isolado.',
  },
];

// ---------------------------------------------------------------------------
// F03: Legenda dos Símbolos F, A, Z, U, M, η, ε (§3)
// ---------------------------------------------------------------------------

export const OBS_SYMBOLS_LEGEND = [
  { symbol: 'F_t', name: 'Fenômeno', description: 'Estado real do processo-alvo no instante t; não diretamente observado.' },
  { symbol: 'A_t', name: 'Exposição / Ação', description: 'Intervenção, política ou exposição atuando sobre a evolução de F_{t+1}.' },
  { symbol: 'Z_t', name: 'Covariáveis observadas', description: 'Atributos mensurados que influenciam tanto o processo quanto o instrumento.' },
  { symbol: 'U_t', name: 'Fatores latentes', description: 'Causas ou contextos não medidos; não são eliminados automaticamente por resíduos ou dupla robustez.' },
  { symbol: 'M_t', name: 'Mediação instrumental', description: 'Regra de captura, sensor, formulário, código ou portaria que transforma F_t em sinal.' },
  { symbol: 'η_t', name: 'Perturbação de processo', description: 'Inovação ou variabilidade dinâmica intrínseca na transição F_t → F_{t+1}.' },
  { symbol: 'ε_t', name: 'Erro de observação', description: 'Ruído aditivo do canal ou da leitura na produção do registro X_t.' },
];

// ---------------------------------------------------------------------------
// Metadados Históricos (§10 e §11)
// ---------------------------------------------------------------------------

export const FORMALIZATION_PARTIAL_REPOS_4 = [
  {
    name: 'SciPy',
    url: 'https://github.com/scipy/scipy',
    domain: 'Computação científica',
    openedDate: '18/12/2026',
    status: 'ABERTA_PARCIAL' as const,
    note: 'Página inicial aberta em 18/12/2026 no documento-fonte; código, commits e testes não auditados. Candidato, não certificação.',
  },
  {
    name: 'scikit-learn',
    url: 'https://github.com/scikit-learn/scikit-learn',
    domain: 'Aprendizado de máquina',
    openedDate: '18/12/2026',
    status: 'ABERTA_PARCIAL' as const,
    note: 'Página inicial aberta em 18/12/2026 no documento-fonte; código, commits e testes não auditados. Candidato, não certificação.',
  },
  {
    name: 'DoWhy',
    url: 'https://github.com/py-why/dowhy',
    domain: 'Inferência causal',
    openedDate: '18/12/2026',
    status: 'ABERTA_PARCIAL' as const,
    note: 'Página inicial aberta em 18/12/2026 no documento-fonte; código, commits e testes não auditados. Candidato, não certificação.',
  },
  {
    name: 'SymPy',
    url: 'https://github.com/sympy/sympy',
    domain: 'Álgebra simbólica',
    openedDate: '18/12/2026',
    status: 'ABERTA_PARCIAL' as const,
    note: 'Página inicial aberta em 18/12/2026 no documento-fonte; código, commits e testes não auditados. Candidato, não certificação.',
  },
];

export const FORMALIZATION_6_FILES_SHA256 = [
  {
    filename: 'LVCRETIVS_consolidacao_ampliada (1).md',
    bytes: 44099,
    lines: 324,
    sha256: 'f8c0534054aaf85bf889358c776e7f80d938161a8c04e44016f91290c5689eda',
  },
  {
    filename: 'LVCRETIVS_curva_de_confusao.md',
    bytes: 7157,
    lines: 67,
    sha256: 'dec1b42a629075d5f339eed35b3e1accf6c226027d580bb5fed0194fe69d8b50',
  },
  {
    filename: 'Lucrecio_De_Rerum_Natura.md',
    bytes: 923983,
    lines: 18286,
    sha256: '88780438a7821b4b6084c4eb9961dc4098faa547514a979776640be70c540c83',
  },
  {
    filename: 'REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md',
    bytes: 1630,
    lines: 40,
    sha256: 'b746fb03e0c5a11d502adc9cb74c350a7374e37425ee87a5e70eaf9bc697d3b5',
  },
  {
    filename: 'lista_consolidada.md',
    bytes: 2634,
    lines: 91,
    sha256: 'e4a21369b17b7a0427f2cf766e634d5c7aecc89865ffee4f75543f8de7c575fc',
  },
  {
    filename: 'lista_estatistica.md',
    bytes: 14234,
    lines: 377,
    sha256: '210175ccc5d90271898a86809b6dd97e84de24fbce2b3cdb63ce567e4eae8049',
  },
];

// ---------------------------------------------------------------------------
// Matriz Bidirecional F01–F12 (Documental vs Funcional vs Empírica)
// ---------------------------------------------------------------------------

export interface FormalizationCoverageRow {
  reqId: 'F01' | 'F02' | 'F03' | 'F04' | 'F05' | 'F06' | 'F07' | 'F08' | 'F09' | 'F10' | 'F11' | 'F12';
  secaoFonte: string;
  titulo: string;
  coberturaDocumental: 'COMPLETA' | 'METADADO_HISTÓRICO';
  coberturaFuncional: 'IMPLEMENTADA' | 'PARCIAL_CANDIDATO' | 'SOMENTE_REGISTRO';
  validacaoEmpirica: 'NÃO_EXECUTADA';
  componente: string;
  funcao: string;
  teste: string;
  resultadoObservado: string;
  lacuna: string;
}

export const F01_F12_COVERAGE_MATRIX: FormalizationCoverageRow[] = [
  {
    reqId: 'F01',
    secaoFonte: '§1 Fundamentos e nexos',
    titulo: 'Livros I–VI, cadeia causal, cadeia informacional e 6 distinções',
    coberturaDocumental: 'COMPLETA',
    coberturaFuncional: 'IMPLEMENTADA',
    validacaoEmpirica: 'NÃO_EXECUTADA',
    componente: 'ClinamenFoundationAndModel.tsx',
    funcao: 'CAUSAL_CHAIN_4 + INFORMATIONAL_CHAIN_6 + simulateTwoEquationSystem',
    teste: 'clinamenFormalization.test.ts (F01/F03 cadeias & intervenção em M_t)',
    resultadoObservado: 'Intervenção em M_t altera X_t preservando F_t; analogia separada de atribuição histórica.',
    lacuna: 'Analogia filosófica não constitui prova empírica nem método histórico de Lucrécio.',
  },
  {
    reqId: 'F02',
    secaoFonte: '§2 Contrato e qualidade',
    titulo: 'Contrato analítico 8 campos, importador CSV mapeado, ausência e duplicação',
    coberturaDocumental: 'COMPLETA',
    coberturaFuncional: 'IMPLEMENTADA',
    validacaoEmpirica: 'NÃO_EXECUTADA',
    componente: 'ClinamenFoundationAndModel.tsx',
    funcao: 'parseAndAuditCsvTable + validateDataRecord6Attr + applyImmutableTransform',
    teste: 'clinamenFormalization.test.ts (N=0, chave inválida, ausência ≠ 0, duplicidade)',
    resultadoObservado: 'N=0 retorna INDEFINIDO; chave inválida bloqueia duplicidade; RAW imutável e NULL preservado.',
    lacuna: 'Sem microdados externos reais conectados.',
  },
  {
    reqId: 'F03',
    secaoFonte: '§3 Processo e observação',
    titulo: 'Equações F_{t+1} e X_t, legenda F/A/Z/U/M/η/ε e resíduo MAD treino/teste',
    coberturaDocumental: 'COMPLETA',
    coberturaFuncional: 'IMPLEMENTADA',
    validacaoEmpirica: 'NÃO_EXECUTADA',
    componente: 'ClinamenFoundationAndModel.tsx',
    funcao: 'simulateTwoEquationSystem + evaluateTrainTestResidualsMad',
    teste: 'clinamenFormalization.test.ts (MAD=0 bloqueia S mantendo δ e mediana)',
    resultadoObservado: 'Separação treino/avaliação aplicada; quando MAD=0 mantém resíduos δ e mediana bloqueando só S.',
    lacuna: 'Não há identificação automática de F, M, U a partir de X.',
  },
  {
    reqId: 'F04',
    secaoFonte: '§4 Pluralidade causal',
    titulo: 'Contramodelos, DAG, Padronização, IPW, AIPW e E-value',
    coberturaDocumental: 'COMPLETA',
    coberturaFuncional: 'IMPLEMENTADA',
    validacaoEmpirica: 'NÃO_EXECUTADA',
    componente: 'ClinamenFoundationAndModel.tsx + Labs (a,b,c,h)',
    funcao: 'evaluateStandardizationATE + evaluateIpwEstimator + evaluateAipwEstimator + evaluateEValue',
    teste: 'clinamenFormalization.test.ts (e=0/1 bloqueado, ATE 1 vs 0, RR=2 → 3.41421356)',
    resultadoObservado: 'Bloqueia propensão e=0 ou 1; E-value RR=2 exato; distingue estimativa numérica de identificação causal.',
    lacuna: 'Dupla robustez não remove confundimento latente U.',
  },
  {
    reqId: 'F05',
    secaoFonte: '§5 Detecção e classificação',
    titulo: 'Mahalanobis, CUSUM unilateral, curva empírica S≥τ e multiclasse',
    coberturaDocumental: 'COMPLETA',
    coberturaFuncional: 'PARCIAL_CANDIDATO',
    validacaoEmpirica: 'NÃO_EXECUTADA',
    componente: 'ClinamenCurveAndDimensions.tsx + ClinamenAblationAndAudit.tsx',
    funcao: 'evaluateMahalanobis + evaluateUnilateralCusum + evaluateClassificationMatrixPartial + evaluateEmpiricalCurveAllThresholds + evaluateMulticlassConfusion',
    teste: 'clinamenFormalization.test.ts (Σ singular, G=h sem sinal, VP=10 FN=5 erro=1/3 FPR=INDEF, diag C=0)',
    resultadoObservado: 'Σ singular bloqueia sem ridge; G=h não emite sinal; classe única calcula erro=1/3 mantendo FPR INDEFINIDO; diag=0.',
    lacuna: 'Isolation Forest, LOF e modelos de estado permanecem apenas candidatos.',
  },
  {
    reqId: 'F06',
    secaoFonte: '§6 Demonstração quadrática',
    titulo: 'Tabela completa C(τ), derivadas, risco generalizado R(τ) e regra de Bayes',
    coberturaDocumental: 'COMPLETA',
    coberturaFuncional: 'IMPLEMENTADA',
    validacaoEmpirica: 'NÃO_EXECUTADA',
    componente: 'ClinamenCurveAndDimensions.tsx + Lab (d)',
    funcao: 'evaluateGeneralizedQuadraticRisk + evaluateQuadraticConfusion',
    teste: 'clinamenFormalization.test.ts (tabela 7 pontos, custos zero R=0 ótimo não único)',
    resultadoObservado: 'Tabela completa em precisão interna; custos zero retornam R=0 e marcam ótimo não único.',
    lacuna: 'Curva quadrática é modelo sintético ilustrativo, não ajuste empírico.',
  },
  {
    reqId: 'F07',
    secaoFonte: '§7 Sensibilidade, abstenção e 8D',
    titulo: 'Cq(τ) por estratos, superfície λ=1 (9/22), abstenção Q=0 e vetor 8D',
    coberturaDocumental: 'COMPLETA',
    coberturaFuncional: 'IMPLEMENTADA',
    validacaoEmpirica: 'NÃO_EXECUTADA',
    componente: 'ClinamenCurveAndDimensions.tsx + Lab (e)',
    funcao: 'evaluateStratifiedConfusionCq + evaluateSensitivitySurface + evaluateAbstentionCounts + evaluateConfusionDimensions8',
    teste: 'clinamenFormalization.test.ts (λ=1 → 9/22, cobertura Q=0, vetor 8D)',
    resultadoObservado: 'Cq(τ) mostra ΔC sem alegar remoção causal; λ=1=9/22; Q=0 bloqueia erro seletivo.',
    lacuna: 'Parâmetro λ e pesos de dimensões sem dados reais empíricos.',
  },
  {
    reqId: 'F08',
    secaoFonte: '§8 Validação',
    titulo: 'Protocolo anti-vazamento, ablação, AUROC/AUPRC/Brier e bootstrap pareado',
    coberturaDocumental: 'COMPLETA',
    coberturaFuncional: 'IMPLEMENTADA',
    validacaoEmpirica: 'NÃO_EXECUTADA',
    componente: 'ClinamenAblationAndAudit.tsx',
    funcao: 'checkSplitLeakage + evaluateValidationMetrics + runPairedBootstrapRiskDiff + evaluateAblationProtocolGate',
    teste: 'clinamenFormalization.test.ts (Brier=0, bootstrap seed reproduzível, vazamento)',
    resultadoObservado: 'Previsão perfeita produz Brier=0; mesma seed reproduz bootstrap; vazamento é bloqueado.',
    lacuna: 'Protocolo permanece NÃO_PROCESSADO até existir dataset real independente.',
  },
  {
    reqId: 'F09',
    secaoFonte: '§9 PICS: cálculo documental',
    titulo: 'Série 2022–2024 (70,26622063011823%), 8 lentes e exemplo dor 8→3',
    coberturaDocumental: 'COMPLETA',
    coberturaFuncional: 'IMPLEMENTADA',
    validacaoEmpirica: 'NÃO_EXECUTADA',
    componente: 'ClinamenPicsAndDomains.tsx + Lab (j)',
    funcao: 'evaluatePicsSeries + evaluatePainResidualExample',
    teste: 'clinamenFormalization.test.ts (70.26622063011823% e dor 8→3 → resíduo 3)',
    resultadoObservado: 'Taxa exata reproduzida; dor 8→3 produz melhora 5, prevista 2, resíduo 3 sem inferência causal individual.',
    lacuna: 'Totais transcritos sem revalidação na fonte administrativa SUS.',
  },
  {
    reqId: 'F10',
    secaoFonte: '§10 Verificação externa parcial',
    titulo: 'Registro histórico de abertura parcial em 18/12/2026 (4 repositórios)',
    coberturaDocumental: 'METADADO_HISTÓRICO',
    coberturaFuncional: 'SOMENTE_REGISTRO',
    validacaoEmpirica: 'NÃO_EXECUTADA',
    componente: 'ClinamenAblationAndAudit.tsx',
    funcao: 'FORMALIZATION_PARTIAL_REPOS_4',
    teste: 'clinamenFormalization.test.ts (4 repositórios ABERTA_PARCIAL preservados)',
    resultadoObservado: 'SciPy, scikit-learn, DoWhy e SymPy exibidos exclusivamente como candidatos históricos.',
    lacuna: 'Código, commits, testes e documentação dessas bibliotecas não foram auditados.',
  },
  {
    reqId: 'F11',
    secaoFonte: '§11 Registro integral de inventário',
    titulo: '6 arquivos SHA-256 e 412 URLs extraídas (NÃO_ACESSADA)',
    coberturaDocumental: 'METADADO_HISTÓRICO',
    coberturaFuncional: 'SOMENTE_REGISTRO',
    validacaoEmpirica: 'NÃO_EXECUTADA',
    componente: 'ClinamenAblationAndAudit.tsx',
    funcao: 'FORMALIZATION_6_FILES_SHA256 + FORMALIZATION_412_URLS',
    teste: 'clinamenFormalization.test.ts (6 hashes + 412 URLs sem links vazados)',
    resultadoObservado: 'Inventário pesquisável de 412 URLs preservado offline sem fetch automático.',
    lacuna: 'Endereços não foram acessados nem verificados em runtime.',
  },
  {
    reqId: 'F12',
    secaoFonte: '§12 Limites finais',
    titulo: 'Travas fail-closed de não certificação e revisão humana',
    coberturaDocumental: 'METADADO_HISTÓRICO',
    coberturaFuncional: 'SOMENTE_REGISTRO',
    validacaoEmpirica: 'NÃO_EXECUTADA',
    componente: 'ClinamenSection.tsx + ClinamenAblationAndAudit.tsx + exportAndSecurity.ts',
    funcao: 'FORMALIZATION_HEADER + serializeClinamenJsonExport',
    teste: 'exportAndSecurity.test.ts (release_allowed=false, submission_ready=false)',
    resultadoObservado: 'Originalidade, eficácia e superioridade explicitamente marcadas como NÃO_VERIFICADAS.',
    lacuna: 'Varredura exaustiva e leitura integral das 18 mil linhas não satisfeitas.',
  },
];
