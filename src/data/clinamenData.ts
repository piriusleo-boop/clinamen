/**
 * LVCRETIVS — Dados Documentais Estruturados do Módulo CLINAMEN
 * Fonte científica única: Apêndice A ("LVCRETIVS — Método lucreciano de análise fenomenológica e detecção de anomalias",
 * correspondente a LVCRETIVS_metodo_fenomenologico_preliminar.md em private_corpus/).
 * Governança: TRUTHMODE OCKHAM EPISTÊMICO v3.0 — Fail-Closed, Proveniência e Não-Invenção de Evidência.
 */

import type { EpistemicState } from '../math/causalDagAndGate';

export type CoverageStatusValue = 'existente' | 'parcial' | 'ausente' | 'não verificado';

export interface AppendixSection {
  id: string;
  anchor: string;
  number: string;
  title: string;
  verbatimBody: string;
  epistemicState: EpistemicState;
  operationalSummary: string;
  functionalTargetTab: ClinamenTabKey;
}

export type ClinamenTabKey =
  | 'overview'
  | 'terapeutica'
  | 'foundation'
  | 'workflow'
  | 'curve'
  | 'anomalies'
  | 'pics'
  | 'ablation';

export const APPENDIX_A_HEADER = {
  title: 'LVCRETIVS — Método lucreciano de análise fenomenológica e detecção de anomalias',
  subtitle:
    'Relatório preliminar. Cobertura parcial; processamento incompleto quanto à revisão semântica integral, pesquisa bibliográfica e validação empírica.',
  sourceFile: 'LVCRETIVS_metodo_fenomenologico_preliminar_ebc7ba37.md',
  sha256Local: 'ebc7ba37a3bd359e3688d8119f0c66ebde75a746feef76448744a7d7de6864a8',
  operationalState: 'PROCESSAMENTO_INCOMPLETO' as const,
  coverageState: 'COBERTURA_PARCIAL' as const,
};

/**
 * Reprodução integral e literal das 10 seções do Apêndice A (LVCRETIVS_metodo_fenomenologico_preliminar.md),
 * preservando cada proposição, ressalva, URL, hash e código de pendência.
 */
export const APPENDIX_A_SECTIONS: AppendixSection[] = [
  {
    id: 'ap-1',
    anchor: 'clinamen-ap-1',
    number: '1',
    title: 'Objeto',
    verbatimBody:
      'Integrar filosofia natural lucreciana, fenomenologia da mediação e ciência de dados. PICS é exemplo, não limite. Átomo = dado é analogia, não identidade física. Clinamen é inspiração heurística, não algoritmo antigo.',
    epistemicState: 'OBSERVADO',
    operationalSummary:
      'Estabelece o escopo interdisciplinar com barreira explícita contra anacronismo (analogia ≠ identidade física nem atribuição de algoritmo a Lucrécio).',
    functionalTargetTab: 'overview',
  },
  {
    id: 'ap-2',
    anchor: 'clinamen-ap-2',
    number: '2',
    title: 'Corpus',
    verbatimBody:
      'Seis arquivos foram integralmente carregados e decodificados; dois registros da conversa são duplicatas digitais. A inspeção semântica foi parcial. Inventário SHA-256:\n' +
      '- Lucrecio_Conversa_Registro_Parcial (1).md: `ae61293d28a908f57899176dc6db61c7fb0a815a2231eb5920f77d6a88e9164e`\n' +
      '- Lucrecio_Conversa_Registro_Parcial.md: `ae61293d28a908f57899176dc6db61c7fb0a815a2231eb5920f77d6a88e9164e`\n' +
      '- Lucrecio_De_Rerum_Natura.md: `88780438a7821b4b6084c4eb9961dc4098faa547514a979776640be70c540c83`\n' +
      '- RELATORIO_CONSOLIDADO_LVCRETIVS_PRAMANA_PICS_70_2026-12-17 (1).md: `1aae9081a396b8001128c705827e9e6f4cc2d8f6e117f403d415d0394cf7fffa`\n' +
      '- RELATORIO_LUCRECIO_PRAMANA_PICS_70_POR_CENTO (1).md: `4428c01b8e830ed6c8a09f404e2609e62e81aca5b627df3ea8da91a81b105425`\n' +
      '- classifica_o_por_prioridade_e_obras_de_refer_ncia_lucr_cio_an_lise_de_dados_e_fenomenologia.md: `14fd070d1d5f36313668570932b714ef8c8cbe82ddf37e97c2fd49530c812a0a`',
    epistemicState: 'OBSERVADO',
    operationalSummary:
      'Registra o inventário SHA-256 relatado no relatório preliminar (com identificação de duplicata digital e nota de que 5 dos 6 arquivos originais não constam como anexos separados no runtime atual).',
    functionalTargetTab: 'ablation',
  },
  {
    id: 'ap-3',
    anchor: 'clinamen-ap-3',
    number: '3',
    title: 'Fundamento filosófico',
    verbatimBody:
      'Livro I: unidades elementares e vazio; II: movimento, composição e clinamen; III: mente; IV: simulacros, percepção e juízo; V: formação e transformação; VI: explicações naturais. Correspondências propostas: dado elementar, variação, cognição, mediação instrumental, mudança estrutural, hipóteses concorrentes. A interpretação acadêmica consultada na Stanford Encyclopedia of Philosophy distingue o desvio atômico e sua controvertida relação com liberdade. Não atribuir estatística ou fenomenologia moderna a Lucrécio.',
    epistemicState: 'OBSERVADO',
    operationalSummary:
      'Mapeia os 6 livros de De rerum natura às 6 correspondências contemporâneas propostas sem anacronismo.',
    functionalTargetTab: 'foundation',
  },
  {
    id: 'ap-4',
    anchor: 'clinamen-ap-4',
    number: '4',
    title: 'Modelo fenomenológico',
    verbatimBody:
      'Fenômeno → manifestação → instrumento → registro → análise → conhecimento. Um desvio no registro não implica desvio no fenômeno. O dado elementar d=(valor, significado, tempo, unidade, proveniência, contexto) depende da granularidade. O clinamen analítico pode ser representado por delta = observado − esperado; não equivale necessariamente a erro. Modelo observacional proposto X_t=M_t(F_t)+epsilon_t: fenômeno, mediação e resíduo podem mudar, e sua separação exige identificação.',
    epistemicState: 'OBSERVADO',
    operationalSummary:
      'Define a cadeia de 6 elos, o contrato de 6 atributos d, o clinamen analítico δ e o modelo observacional X_t = M_t(F_t) + ε_t.',
    functionalTargetTab: 'foundation',
  },
  {
    id: 'ap-5',
    anchor: 'clinamen-ap-5',
    number: '5',
    title: 'Curva da confusão',
    verbatimBody:
      'Proposta, não definição recuperada dos anexos: C(tau)=P(classificação sob limiar tau diferente da referência). Estimador (FP+FN)/(TP+TN+FP+FN). A curva depende de referência válida, prevalência, limiar e custos. Ilustração arbitrária: FP(t)=0,42(1−t)^2, FN(t)=0,58t^2, C=FP+FN, com t entre 0 e 1. Não é resultado empírico. Dimensões adicionais: semântica, ontológica, instrumental, estatística, classificatória, causal, temporal e epistemológica; preservar vetor antes de agregar. Não confundir com matriz de confusão ou incerteza probabilística.',
    epistemicState: 'CALCULADO',
    operationalSummary:
      'Separa definição empírica C(τ) sobre referência válida, matriz em limiar fixo, ilustração quadrática sintética e vetor de 8 dimensões.',
    functionalTargetTab: 'curve',
  },
  {
    id: 'ap-6',
    anchor: 'clinamen-ap-6',
    number: '6',
    title: 'Método em dez etapas',
    verbatimBody:
      '1. Delimitação fenomenológica.\n' +
      '2. Decomposição elementar.\n' +
      '3. Reconstrução da mediação.\n' +
      '4. Validação semântica.\n' +
      '5. Reconstrução da regularidade.\n' +
      '6. Detecção do clinamen.\n' +
      '7. Mensuração da confusão.\n' +
      '8. Investigação multidimensional.\n' +
      '9. Refutação e parcimônia condicional.\n' +
      '10. Validação e conhecimento.\n\n' +
      'Tipos candidatos: elementar, relacional, contextual, coletiva, temporal, semântica, instrumental, estrutural, epistemológica e emergente. São categorias de investigação, não estados epistemológicos. Métodos candidatos: estatística robusta, resíduos, densidade, análise multivariada, pontos de mudança, séries temporais, teoria da informação, aprendizado de máquina, análise causal e qualitativa. Nenhum foi comparado experimentalmente nesta execução.',
    epistemicState: 'OBSERVADO',
    operationalSummary:
      'Estrutura operacional de 10 etapas com invalidação à jusante, 10 categorias investigativas de anomalia e 10 métodos candidatos.',
    functionalTargetTab: 'workflow',
  },
  {
    id: 'ap-7',
    anchor: 'clinamen-ap-7',
    number: '7',
    title: 'Caso PICS',
    verbatimBody:
      'O relatório anexado registra 4.203.243 procedimentos em 2022, 5.795.791 em 2023 e 7.156.703 em 2024, com variação acumulada de 70,27%. Valores transcritos, não revalidados na fonte administrativa. Procedimentos não equivalem a pessoas ou demanda. Hipóteses: utilização, oferta, registro, classificação, frequência por usuário, distribuição territorial, composição e mudança institucional. A magnitude isolada não estabelece anomalia. Outros domínios: economia, administração pública, epidemiologia, meio ambiente, engenharia, ciência experimental e ciências sociais.',
    epistemicState: 'CALCULADO',
    operationalSummary:
      'Analisa a série PICS (+70,27% transcrito) por 8 lentes investigativas separadas e generaliza o fluxo de 10 etapas para 7 domínios.',
    functionalTargetTab: 'pics',
  },
  {
    id: 'ap-8',
    anchor: 'clinamen-ap-8',
    number: '8',
    title: 'Prioridade bibliográfica',
    verbatimBody:
      'Ordenação proposta para o objetivo integrado; referências candidatas transcritas do catálogo anexado, sem nova abertura integral: P1 Heelan, Natural Science as a Hermeneutic of Instrumentation; Ihde, Technology and the Lifeworld; Verbeek, What Things Do. P2 Bogen e Woodward, Saving the Phenomena; Woodward, Data, Phenomena, Signal, and Noise; Leonelli, What Counts as Scientific Data? A Relational Framework. P3 Lucrécio, De rerum natura; Serres, The Birth of Physics; Nail, Lucretius I: An Ontology of Motion; Lehoux, What Did the Romans Know? P4 Ruff et al., A Unifying Review of Deep and Shallow Anomaly Detection. P5 Varela, Neurophenomenology; Petitot et al., Naturalizing Phenomenology. P6 Husserl, The Crisis of European Sciences and Transcendental Phenomenology; Moran, Why Phenomenology Cannot be Naturalized. P6 é controle crítico, não convergência presumida.\n\n' +
      'Fontes externas efetivamente recuperadas em trechos:\n' +
      '- https://plato.stanford.edu/entries/lucretius/ — seções dos livros I–VI; âncora: “Atomic motion and the swerve”.\n' +
      '- https://plato.stanford.edu/entries/freedom-ancient/ — §2.4; âncora: “The role of the swerve in protecting our freedom”.\n' +
      '- https://arxiv.org/abs/2009.11732 — resumo; âncora: “common underlying principles”. Não é leitura integral nem comprovação de revisão por pares da versão recuperada.',
    epistemicState: 'NÃO_VERIFICADO',
    operationalSummary:
      'Preserva integralmente P1–P6 (com P6 como controle crítico) e as 3 fontes externas recuperadas em trechos, sem reabertura integral.',
    functionalTargetTab: 'ablation',
  },
  {
    id: 'ap-9',
    anchor: 'clinamen-ap-9',
    number: '9',
    title: 'Pertinência, relevância e novidade',
    verbatimBody:
      'Pertinência conceitual: integrar detecção e investigação da origem do desvio. Relevância potencial: reduzir confusão entre fenômeno e registro. Novidade não verificada: combinação filosófico-metodológica é candidata, não prova de ineditismo. Resíduos, classificação e erros já são instrumentos candidatos, não reivindicações de invenção. Hipótese testável: acrescentar a reconstrução da mediação e a variável de confusão a detectores convencionais melhora a classificação da origem de anomalias em dados independentes. Comparar com baselines sob mesmas condições, validação temporal e externa, métricas de precisão, recall, falsos alertas e custo. Realizar ablação de cada componente. Refutador: ausência de benefício relevante ou piora sob protocolo pré-especificado. Nenhum teste empírico executado.',
    epistemicState: 'NÃO_VERIFICADO',
    operationalSummary:
      'Define o protocolo comparativo com 4 configurações de ablação em status NÃO_PROCESSADO até haver dados independentes reais.',
    functionalTargetTab: 'ablation',
  },
  {
    id: 'ap-10',
    anchor: 'clinamen-ap-10',
    number: '10',
    title: 'Auditoria e limites',
    verbatimBody:
      'MODO CRÍTICO; cobertura parcial. Leitura computacional dos seis anexos, inspeção seletiva, busca externa exploratória e formulação conceitual realizadas. Revisão semântica integral, busca sistemática de novidade, verificação integral das fontes, validação dos modelos e revisão humana não realizadas. Estados: OBSERVADO para conteúdo documental inspecionado; NÃO_VERIFICADO para novidade, desempenho e generalização; INSUFICIENTE para inferência causal. ISSUE_CODES: FALSIFIER_SEARCH_NOT_RUN, REPRODUCIBILITY_INCOMPLETE, SOURCE_INDEPENDENCE_UNVERIFIED. Release científico global não autorizado. Necessária revisão humana. Este arquivo é uma sistematização preliminar, não transcrição literal integral da resposta nem relatório final certificado.',
    epistemicState: 'INSUFICIENTE',
    operationalSummary:
      'Explicitamente mantém PROCESSAMENTO_INCOMPLETO, os 3 ISSUE_CODES originais, bloqueio de certificação global e exigência de revisão humana.',
    functionalTargetTab: 'ablation',
  },
];

// ---------------------------------------------------------------------------
// §3 — Fundamento Filosófico (6 Livros e 6 Correspondências) & Cadeia de 6 Elos
// ---------------------------------------------------------------------------

export interface BookCorrespondence {
  book: 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI';
  lucretianTheme: string;
  proposedCorrespondence: string;
  analogyBoundary: string;
  appTargetHash: string;
}

export const CLINAMEN_BOOK_CORRESPONDENCES: BookCorrespondence[] = [
  {
    book: 'I',
    lucretianTheme: 'Unidades elementares e vazio',
    proposedCorrespondence: 'Dado elementar',
    analogyBoundary:
      'Átomo ↔ dado e vazio ↔ campo ausente são analogias heurísticas; não atribuem modelo relacional ou teoria física moderna a Lucrécio.',
    appTargetHash: '#livro-I',
  },
  {
    book: 'II',
    lucretianTheme: 'Movimento, composição e clinamen',
    proposedCorrespondence: 'Variação',
    analogyBoundary:
      'O clinamen (desvio atômico mínimo sem tempo/lugar fixos; SEP: relação controvertida com liberdade) inspira o resíduo δ = observado − esperado, não um algoritmo antigo.',
    appTargetHash: '#livro-II',
  },
  {
    book: 'III',
    lucretianTheme: 'Mente',
    proposedCorrespondence: 'Cognição',
    analogyBoundary:
      'A materialidade e falibilidade do julgamento humano orientam o controle interpretativo contra viés cognitivo, sem reduzir estatística à psicologia.',
    appTargetHash: '#livro-III',
  },
  {
    book: 'IV',
    lucretianTheme: 'Simulacros, percepção e juízo',
    proposedCorrespondence: 'Mediação instrumental',
    analogyBoundary:
      'Simulacra recebidos pelos sentidos vs. opinatus animi inspiram separar sinal mediado de inferência; um registro correto pode receber leitura equivocada.',
    appTargetHash: '#livro-IV',
  },
  {
    book: 'V',
    lucretianTheme: 'Formação e transformação',
    proposedCorrespondence: 'Mudança estrutural',
    analogyBoundary:
      'A transformação histórica dos sistemas motiva separar quebra de regime institucional/estrutural de erro pontual de coleta.',
    appTargetHash: '#livro-V',
  },
  {
    book: 'VI',
    lucretianTheme: 'Explicações naturais',
    proposedCorrespondence: 'Hipóteses concorrentes',
    analogyBoundary:
      'A regra de preservar explicações compatíveis com os fenômenos fundamenta o controle de hipóteses alternativas e pluralidade causal sem atribuir causalidade formal de Pearl/Rubin ao poema.',
    appTargetHash: '#livro-VI',
  },
];

export interface PhenomenologicalChainNode {
  id: string;
  order: number;
  label: string;
  role: string;
  confusionRisk: string;
  artifactProduced: string;
}

export const PHENOMENOLOGICAL_CHAIN_6: PhenomenologicalChainNode[] = [
  {
    id: 'fenomeno',
    order: 1,
    label: 'Fenômeno (F_t)',
    role: 'Processo ou evento real no mundo que gera ocorrências.',
    confusionRisk: 'Confundir conceito teórico ou alvo decisório com sua manifestação observável.',
    artifactProduced: 'Definição fenomenológica, população e unidade-alvo.',
  },
  {
    id: 'manifestacao',
    order: 2,
    label: 'Manifestação',
    role: 'Sinal ou expressão empiricamente acessível emitida pelo fenômeno.',
    confusionRisk: 'Omitir manifestações silenciosas, subnotificação ou seleção por busca ativa.',
    artifactProduced: 'Mapa de observabilidade e escopo espacial/temporal.',
  },
  {
    id: 'instrumento',
    order: 3,
    label: 'Instrumento (M_t)',
    role: 'Sensor, formulário, portaria, algoritmo de captura, regra de codificação e operador humano.',
    confusionRisk: 'Mudança de regra M_t (CID, software, tabela) tomada como mudança real em F_t.',
    artifactProduced: 'Documentação do instrumento, versão e regra de captura.',
  },
  {
    id: 'registro',
    order: 4,
    label: 'Registro (X_t)',
    role: 'Dado armazenado bruto conforme contrato d = (valor, significado, tempo, unidade, proveniência, contexto).',
    confusionRisk: 'Coerção de ausente/NULL para zero, duplicação em joins ou mistura de granularidade.',
    artifactProduced: 'Camada RAW imutável + hash e timestamps separados.',
  },
  {
    id: 'analise',
    order: 5,
    label: 'Análise (δ, C(τ), Modelos)',
    role: 'Transformações versionadas, estimação de regularidade esperada e mensuração de discrepâncias.',
    confusionRisk: 'Equacionar resíduo δ ou taxa de erro C(τ) automaticamente a erro, fraude ou efeito causal.',
    artifactProduced: 'Transformações derivadas rastreáveis e vetor de 8 dimensões.',
  },
  {
    id: 'conhecimento',
    order: 6,
    label: 'Conhecimento (Revisável)',
    role: 'Proposição calibrada ao suporte empírico, acompanhada de falsificadores e limites.',
    confusionRisk: 'Conclusão normativa ou causal que excede a evidência (opinatus animi contemporâneo).',
    artifactProduced: 'Registro calibrado + encaminhamento para revisão humana.',
  },
];

// ---------------------------------------------------------------------------
// §4 — Correspondência entre Fluxos (Apêndice A 10 etapas vs Cap. 7 20 etapas vs PRAMANA §11)
// ---------------------------------------------------------------------------

export interface WorkflowCorrespondenceRow {
  clinamenStage: number;
  clinamenName: string;
  cap7Stages20: string;
  pramanaStage10: string;
  distinctionNote: string;
}

export const WORKFLOW_CORRESPONDENCE_TABLE: WorkflowCorrespondenceRow[] = [
  {
    clinamenStage: 1,
    clinamenName: '1. Delimitação fenomenológica',
    cap7Stages20: 'Etapa 1 (Delimitação contratual)',
    pramanaStage10: 'S01 (Contrato)',
    distinctionNote: 'Apêndice A enfatiza explicitar fenômeno F antes do registro X.',
  },
  {
    clinamenStage: 2,
    clinamenName: '2. Decomposição elementar',
    cap7Stages20: 'Etapas 2–3 (Decomposição e proveniência)',
    pramanaStage10: 'S02 (RAW + SHA-256)',
    distinctionNote: 'Contrato d=(v,s,t,u,p,c) e granularidade por unidade elementar.',
  },
  {
    clinamenStage: 3,
    clinamenName: '3. Reconstrução da mediação',
    cap7Stages20: 'Etapa 4 (Reconstrução da mediação M_t)',
    pramanaStage10: 'S03 (Modelo de observação)',
    distinctionNote: 'Separa instrumento e regra de captura antes de rodar detectores.',
  },
  {
    clinamenStage: 4,
    clinamenName: '4. Validação semântica',
    cap7Stages20: 'Etapa 5 (Qualidade e semântica)',
    pramanaStage10: 'S04–S05 (Qualidade e transformações)',
    distinctionNote: 'Garante NULL ≠ 0, unicidade de chave e compatibilidade de unidade.',
  },
  {
    clinamenStage: 5,
    clinamenName: '5. Reconstrução da regularidade',
    cap7Stages20: 'Etapas 6–7 (Regularidade e transformação temporal)',
    pramanaStage10: 'S06–S07 (Modelo lógico e estatístico)',
    distinctionNote: 'Estima valor esperado congelado em referência antes do desvio.',
  },
  {
    clinamenStage: 6,
    clinamenName: '6. Detecção do clinamen',
    cap7Stages20: 'Etapas 13–14 (Clinâmen δ e triagem)',
    pramanaStage10: 'S07 (Cálculos R07/R11)',
    distinctionNote: 'Computa δ = observado − esperado sem atribuir causa imediata.',
  },
  {
    clinamenStage: 7,
    clinamenName: '7. Mensuração da confusão',
    cap7Stages20: 'Etapas 15–16 (Confronto e curva C(τ))',
    pramanaStage10: 'S07 (Curvas R12)',
    distinctionNote: 'Exige referência válida; caso matriz única, emite apenas ponto fixo.',
  },
  {
    clinamenStage: 8,
    clinamenName: '8. Investigação multidimensional',
    cap7Stages20: 'Etapas 8–12 & 17 (DAG, latentes, 8 dimensões)',
    pramanaStage10: 'S08 (Objeções e contramodelos)',
    distinctionNote: 'Investiga 8 dimensões e 10 categorias candidatas de anomalia.',
  },
  {
    clinamenStage: 9,
    clinamenName: '9. Refutação e parcimônia condicional',
    cap7Stages20: 'Etapa 18 (Refutação e Ockham)',
    pramanaStage10: 'S08 (Ockham condicional)',
    distinctionNote: 'Testa hipóteses concorrentes; parcimônia só após suficiência.',
  },
  {
    clinamenStage: 10,
    clinamenName: '10. Validação e conhecimento',
    cap7Stages20: 'Etapas 19–20 (Ablação, holdout e revisão)',
    pramanaStage10: 'S09–S10 (Conclusão e Revisão BFS)',
    distinctionNote: 'Mantém bloqueio fail-closed até validação independente e revisão humana.',
  },
];

// ---------------------------------------------------------------------------
// §6 — 10 Categorias Investigativas de Anomalia & 10 Métodos Candidatos
// ---------------------------------------------------------------------------

export interface AnomalyCategoryDef {
  id: string;
  label: string;
  focus: string;
  exampleHint: string;
}

export const ANOMALY_CATEGORIES_10: AnomalyCategoryDef[] = [
  { id: 'elementar', label: '1. Elementar', focus: 'Valor isolado no registro d_i fora de faixa esperada.', exampleHint: 'Dose, idade ou valor monetário discrepante.' },
  { id: 'relacional', label: '2. Relacional', focus: 'Inconsistência entre atributos ou chaves vinculadas.', exampleHint: 'Vínculo incompatível entre entidade, categoria e período.' },
  { id: 'contextual', label: '3. Contextual', focus: 'Desvio apenas aparente quando não condicionado a Z.', exampleHint: 'Taxa elevada explicada por gravidade ou porte da unidade.' },
  { id: 'coletiva', label: '4. Coletiva', focus: 'Conjunto/cluster anômalo embora pontos individuais pareçam normais.', exampleHint: 'Picos simultâneos ou repetições em lote no fechamento.' },
  { id: 'temporal', label: '5. Temporal', focus: 'Quebra de série, defasagem t_r − t_e ou mudança sazonal.', exampleHint: 'Atraso de notificação concentrado em trimestre específico.' },
  { id: 'semantica', label: '6. Semântica', focus: 'Alteração de definição, unidade ou rótulo sob mesmo nome.', exampleHint: 'Troca silenciosa entre procedimento e usuário único.' },
  { id: 'instrumental', label: '7. Instrumental', focus: 'Artefato introduzido pelo mediador M_t ou falha de captura.', exampleHint: 'Campo vazio convertido em zero ou erro de formulário/OCR.' },
  { id: 'estrutural', label: '8. Estrutural', focus: 'Alteração real na regra geradora, oferta ou elegibilidade.', exampleHint: 'Portaria ou critério de inclusão alterado no período.' },
  { id: 'epistemologica', label: '9. Epistemológica', focus: 'Conclusão ou rótulo que ultrapassa o suporte disponível.', exampleHint: 'Atribuir eficácia causal sem comparador ou sem referência.' },
  { id: 'emergente', label: '10. Emergente', focus: 'Padrão que só se manifesta na agregação ou interação.', exampleHint: 'Inversão de sinal entre estratos e total agregado (Simpson).' },
];

export interface CandidateMethodDef {
  id: string;
  name: string;
  purpose: string;
  inputs: string;
  assumptions: string;
  outputs: string;
  limits: string;
  implementationStatus: 'IMPLEMENTADO_NO_APP' | 'PARCIAL_EM_LAB' | 'CATALOGO_CONCEITUAL';
  linkedAppHash: string | null;
  linkedAppLabel: string;
}

export const CANDIDATE_METHODS_10: CandidateMethodDef[] = [
  {
    id: 'estatistica_robusta',
    name: '1. Estatística robusta',
    purpose: 'Detectar desvios de escala resistente a valores extremos.',
    inputs: 'Série univariada numérica finita e referência congelada.',
    assumptions: 'MAD > 0; aproximação normal apenas se constante 1,4826 aplicável.',
    outputs: 'Mediana, MAD e escore robusto S_i.',
    limits: 'Bloqueia quando >50% dos valores coincidem com a mediana (MAD = 0).',
    implementationStatus: 'IMPLEMENTADO_NO_APP',
    linkedAppHash: '#lab-f',
    linkedAppLabel: 'Lab (f) Resíduos MAD',
  },
  {
    id: 'residuos',
    name: '2. Resíduos (δ = observado − esperado)',
    purpose: 'Quantificar discrepância sinalizada frente a modelo de regularidade.',
    inputs: 'Valores observados, referência esperada com unidade, período e método.',
    assumptions: 'Mesma escala e unidade entre observado e esperado.',
    outputs: 'Resíduo assinalado δ_i e taxa relativa (quando esperado ≠ 0).',
    limits: 'Resíduo não identifica erro, fraude, efeito causal ou anomalia substantiva.',
    implementationStatus: 'IMPLEMENTADO_NO_APP',
    linkedAppHash: '#clinamen',
    linkedAppLabel: 'Simulador δ neste módulo & Lab (f)',
  },
  {
    id: 'densidade',
    name: '3. Métodos baseados em densidade',
    purpose: 'Identificar pontos em regiões de baixa densidade local no espaço de atributos.',
    inputs: 'Vetor de atributos contínuos padronizados e métrica de distância.',
    assumptions: 'Comparabilidade de escalas e estabilidade da vizinhança local.',
    outputs: 'Escore relativo de isolamento ou densidade local.',
    limits: 'Sensível à dimensionalidade e escolha de escala; não implementado como motor LOF dedicado nesta versão.',
    implementationStatus: 'CATALOGO_CONCEITUAL',
    linkedAppHash: '#cap-5',
    linkedAppLabel: 'Referenciado no Cap. 5 (sem motor LOF)',
  },
  {
    id: 'analise_multivariada',
    name: '4. Análise multivariada',
    purpose: 'Capturar desvios conjuntos entre variáveis correlacionadas (ex.: matriz de coocorrência/covariância).',
    inputs: 'Matriz de observações multivariadas sem valores ausentes não tratados.',
    assumptions: 'Invertibilidade de Σ (para Mahalanobis) ou estrutura linear estável.',
    outputs: 'Matriz de coocorrência G = B^T B, distância conjunta ou projeção.',
    limits: 'R05 implementa coocorrência B^T B e determinante; Mahalanobis completo é conceitual aqui.',
    implementationStatus: 'PARCIAL_EM_LAB',
    linkedAppHash: '#pramana-modules',
    linkedAppLabel: 'PRAMANA R05 (Coocorrência) & Cap. 5',
  },
  {
    id: 'pontos_de_mudanca',
    name: '5. Pontos de mudança (Change-point / CUSUM)',
    purpose: 'Sinalizar deslocamentos persistentes de média ou regime ao longo do tempo.',
    inputs: 'Série ordenada cronologicamente e desvio-alvo / tolerância k.',
    assumptions: 'Alinhamento estrito de tempo do evento t_e e ausência de mudança silenciosa de unidade.',
    outputs: 'Acumulado unilateral/bilateral e instante candidato de ruptura.',
    limits: 'Não distingue ruptura substantiva de mudança de portaria ou sistema M_t.',
    implementationStatus: 'PARCIAL_EM_LAB',
    linkedAppHash: '#cap-5',
    linkedAppLabel: 'Cap. 5 (CUSUM formalizado) & R11 balanço',
  },
  {
    id: 'series_temporais',
    name: '6. Séries temporais',
    purpose: 'Modelar tendência, sazonalidade, defasagens e variação acumulada ao longo de períodos.',
    inputs: 'Observações indexadas por período com granularidade homogênea.',
    assumptions: 'Denominadores e calendários comparáveis entre períodos.',
    outputs: 'Variação interanual, crescimento acumulado e inspeção de defasagem.',
    limits: 'Três pontos anuais agregados (caso PICS) não identificam sazonalidade nem tendência estrutural.',
    implementationStatus: 'PARCIAL_EM_LAB',
    linkedAppHash: '#lab-j',
    linkedAppLabel: 'Lab (j) Série PICS & R14 temporal',
  },
  {
    id: 'teoria_da_informacao',
    name: '7. Teoria da informação (Shannon)',
    purpose: 'Medir perda ou preservação de informação distribucional através de canal de mediação.',
    inputs: 'Distribuição prévia p(x) e matriz estocástica K(y|x).',
    assumptions: 'Linhas da matriz somam 1; entropia mede dependência estatística, não verdade.',
    outputs: 'H(X), H(Y), H(X|Y), H(Y|X) e informação mútua I(X;Y) em bits.',
    limits: 'Não mensura significado semântico nem acurácia factual sem modelo.',
    implementationStatus: 'IMPLEMENTADO_NO_APP',
    linkedAppHash: '#lab-g',
    linkedAppLabel: 'Lab (g) Canal de Shannon & R01',
  },
  {
    id: 'aprendizado_de_maquina',
    name: '8. Aprendizado de máquina (detectores convencionais / escores)',
    purpose: 'Gerar escores classificatórios S(X) sob limiar τ para triagem ou comparação de ablação.',
    inputs: 'Conjunto rotulado com divisão treino/teste por tempo e unidade sem vazamento.',
    assumptions: 'Referência Y válida e estável fora da amostra.',
    outputs: 'Predição Ŷ_τ, matriz de confusão e curva C(τ).',
    limits: 'Escore bruto sem referência é apenas ordenação não calibrada; nenhum modelo ML foi treinado em dados reais aqui.',
    implementationStatus: 'PARCIAL_EM_LAB',
    linkedAppHash: '#lab-d',
    linkedAppLabel: 'Lab (d) Curva C(τ) & Avaliador empírico neste módulo',
  },
  {
    id: 'analise_causal',
    name: '9. Análise causal (DAGs, Simpson, ATT, E-value)',
    purpose: 'Separar associação bruta de efeito causal identificado sob pressupostos explícitos.',
    inputs: 'Grafo DAG (A, Y, Z, U, M, K), estratos ou limites de viés B.',
    assumptions: 'Consistência, positividade, intercambialidade condicional ou limites parciais explícitos.',
    outputs: 'Caminhos bloqueados/abertos, ATE/ATT padronizado ou limites de sensibilidade.',
    limits: 'Sem desenho identificador válido, dados observacionais não identificam efeito causal único.',
    implementationStatus: 'IMPLEMENTADO_NO_APP',
    linkedAppHash: '#lab-a',
    linkedAppLabel: 'Labs (a), (b), (c), (h)',
  },
  {
    id: 'qualitativa',
    name: '10. Investigação qualitativa e documental',
    purpose: 'Verificar regras institucionais, portarias, manuais de preenchimento e entrevistas de campo.',
    inputs: 'Registros textuais, normas operacionais, diários de sistema e auditorias humanas.',
    assumptions: 'Proveniência explícita, acesso direto ao texto e ausência de extrapolação anedótica.',
    outputs: 'Registro qualitativo estruturado de hipóteses, lacunas e objeções.',
    limits: 'Substitui cegueira de dados agregados por contexto real, mas não estima frequências populacionais isoladamente.',
    implementationStatus: 'IMPLEMENTADO_NO_APP',
    linkedAppHash: '#clinamen',
    linkedAppLabel: 'Registro qualitativo estruturado neste módulo',
  },
];

// ---------------------------------------------------------------------------
// §7 — Lentes PICS & 7 Domínios de Generalização
// ---------------------------------------------------------------------------

export interface PicsLensDef {
  id: string;
  title: string;
  question: string;
  requiredEvidence: string;
  antiFallacyLimit: string;
}

export const PICS_LENSES_8: PicsLensDef[] = [
  { id: 'utilizacao', title: '1. Utilização', question: 'Houve aumento real da procura efetivada pelos usuários?', requiredEvidence: 'Série de atendimentos individuais padronizada por faixa etária e demanda.', antiFallacyLimit: 'Procedimentos totais não distinguem 10 pessoas com 10 sessões de 100 pessoas com 1 sessão.' },
  { id: 'oferta', title: '2. Oferta', question: 'Foram abertos novos serviços, equipes ou horas habilitadas?', requiredEvidence: 'Cadastro CNES de estabelecimentos, profissionais e carga horária PICS em 2022–2024.', antiFallacyLimit: 'Expansão de oferta explica elevação de volume sem implicar mudança epidemiológica.' },
  { id: 'registro', title: '3. Registro', question: 'Mudou a obrigatoriedade ou facilidade de digitação no prontuário/SIASUS?', requiredEvidence: 'Histórico de versões de sistema, integração e-SUS/RNDS e subnotificação prévia em 2022.', antiFallacyLimit: 'Salto de captura digital imita crescimento substantivo mesmo com fenômeno F estacionário.' },
  { id: 'classificacao', title: '4. Classificação', question: 'Códigos de procedimentos foram reclassificados, desdobrados ou incluídos?', requiredEvidence: 'Tabela SIGTAP 2022–2024 e notas técnicas de compatibilidade entre códigos.', antiFallacyLimit: 'Desmembrar 1 atendimento em 2 códigos dobra contagem sem alterar cuidado real.' },
  { id: 'frequencia_usuario', title: '5. Frequência por usuário', question: 'Aumentou a quantidade média de sessões por pessoa atendida?', requiredEvidence: 'Contagem de usuários únicos (CNS/CPF pseudonimizado) como denominador.', antiFallacyLimit: 'Sem denominador de usuários únicos, é impossível separar novos usuários de recorrência.' },
  { id: 'territorio', title: '6. Distribuição territorial', question: 'O crescimento foi homogêneo ou concentrado em poucos municípios/UF?', requiredEvidence: 'Série desagregada por município/UF e porte populacional.', antiFallacyLimit: 'Totais nacionais somam regiões com dinâmicas opostas e mutações administrativas isoladas.' },
  { id: 'composicao', title: '7. Composição de práticas', question: 'Quais modalidades (acupuntura, fitoterapia, meditação etc.) responderam pela variação?', requiredEvidence: 'Desagregação por código específico de prática integrativa.', antiFallacyLimit: 'Média global oculta substituição entre práticas simples e complexas.' },
  { id: 'mudanca_institucional', title: '8. Mudança institucional', question: 'Portarias, incentivos financeiros ou metas alteraram os incentivos de registro?', requiredEvidence: 'Atos normativos federais/estaduais/municipais de financiamento e credenciamento.', antiFallacyLimit: 'Financiamento vinculado ao código altera comportamento de registro independentemente de demanda clínica.' },
];

export interface DomainGeneralizationDef {
  id: string;
  domain: string;
  phenomenonExample: string;
  mediationExample: string;
  confusionRisk: string;
  stageNotes: Record<number, string>;
}

export const GENERALIZATION_DOMAINS_7: DomainGeneralizationDef[] = [
  {
    id: 'economia',
    domain: '1. Economia',
    phenomenonExample: 'Variação de preços, emprego ou renda real no período t.',
    mediationExample: 'Mudança de cesta de índice, pesquisa amostral, informalidade ou revisão cadastral.',
    confusionRisk: 'Tratar revisão de metodologia de índice ou base cadastral como choque macroeconômico.',
    stageNotes: {
      1: 'Definir agregado, moeda constante/nominal e população econômica.',
      2: 'Separar estabelecimento, vínculo, transação e domicílio.',
      3: 'Documentar metodologia de pesquisa, pesos da cesta e deflator.',
      4: 'Checar alterações de CNAE/CBO e valores omissos não declarados.',
      5: 'Ajustar referência prévia mantendo comparação no mesmo regime.',
      6: 'Calcular resíduo δ sobre série deflacionada e documentar unidade.',
      7: 'Avaliar erros de classificação setorial somente com padrão auditado.',
      8: 'Cruzar dimensões semântica, temporal e causal (choques simultâneos).',
      9: 'Testar explicação institucional/metodológica antes de atribuir causalidade.',
      10: 'Publicar limites de revisão e submeter a revisão econômica independente.',
    },
  },
  {
    id: 'administracao_publica',
    domain: '2. Administração Pública',
    phenomenonExample: 'Execução de serviços, compras, contratos ou metas setoriais.',
    mediationExample: 'Sistemas de empenho/liquidação, regras de prestação de contas e prazos fiscais.',
    confusionRisk: 'Confundir pico de liquidação orçamentária em dezembro com ganho de eficiência.',
    stageNotes: {
      1: 'Distinguir insumo/produto administrativo de impacto social final.',
      2: 'Separar contrato, empenho, item, unidade gestora e beneficiário.',
      3: 'Modelar calendário fiscal, reenvios e integrações entre sistemas.',
      4: 'Auditar códigos de despesa e evitar duplicação em aditivos.',
      5: 'Estimar padrão histórico ajustado por porte e ciclo orçamentário.',
      6: 'Apurar δ entre execução observada e orçamento de referência.',
      7: 'Separar alertas de conformidade de erro classificatório sem referência.',
      8: 'Separar anomalias coletivas/temporais de falha de controle.',
      9: 'Confrontar hipótese de irregularidade com reclassificação contábil.',
      10: 'Encaminhar achados apenas como triagem para auditoria humana.',
    },
  },
  {
    id: 'epidemiologia',
    domain: '3. Epidemiologia',
    phenomenonExample: 'Incidência real de agravo ou evento vital em população definida.',
    mediationExample: 'Critério de definição de caso, disponibilidade de testes, vigilância passiva/ativa.',
    confusionRisk: 'Confundir ampliação de testagem diagnóstica com explosão de incidência real.',
    stageNotes: {
      1: 'Definir caso suspeito/confirmado, denominador populacional e janela.',
      2: 'Separar notificação, exame laboratorial, internação e paciente único.',
      3: 'Reconstruir defasagem t_r − t_e e taxa de testagem.',
      4: 'Verificar mudança de CID/ficha de notificação e duplicidades.',
      5: 'Estimar linha de base por faixa etária e semana epidemiológica.',
      6: 'Calcular excesso δ preservando unidade (casos/100 mil hab.).',
      7: 'Medir C(τ) sobre definição padrão ouro quando disponível.',
      8: 'Examinar dimensões instrumental, temporal e causal (comorbidades).',
      9: 'Testar artefato de vigilância frente a transmissão real.',
      10: 'Submeter síntese à vigilância epidemiológica para revisão.',
    },
  },
  {
    id: 'meio_ambiente',
    domain: '4. Meio Ambiente',
    phenomenonExample: 'Concentração de poluentes, vazão hidrológica ou cobertura vegetal.',
    mediationExample: 'Calibração de sensores, cobertura de nuvens em satélite e resolução espacial.',
    confusionRisk: 'Tomar troca de sensor ou falha de calibração como melhoria ou degradação abrupta.',
    stageNotes: {
      1: 'Fixar grandeza física, área geográfica e janela sazonal.',
      2: 'Registrar estação, pixel/grade, timestamp UTC e unidade física.',
      3: 'Documentar histórico de calibração, manutenção e algoritmos de imagem.',
      4: 'Preservar leitura ausente por nuvem/falha separada de zero físico.',
      5: 'Estimar sazonalidade e variabilidade natural em série limpa.',
      6: 'Detectar clinâmen δ entre leitura de estação e série esperada.',
      7: 'Avaliar detecção de eventos extremos frente a referência calibrada.',
      8: 'Inspecionar deriva instrumental vs. mudança ecológica estrutural.',
      9: 'Confrontar alerta ambiental com registro de manutenção do sensor.',
      10: 'Registrar limitações de cobertura espacial antes de decisão.',
    },
  },
  {
    id: 'engenharia',
    domain: '5. Engenharia',
    phenomenonExample: 'Integridade mecânica, elétrica ou operacional de sistema físico.',
    mediationExample: 'Taxa de amostragem, ruído eletromagnético, filtro de telemetria e quantização.',
    confusionRisk: 'Confundir aliasing/ruído de sensor ou atualização de firmware com falha de componente.',
    stageNotes: {
      1: 'Especificar subsistema, modo operacional e tolerância nominal.',
      2: 'Alinhar sinal físico, unidade SI, frequência de amostragem e lote.',
      3: 'Modelar função de transferência M_t, ganho e atraso de telemetria.',
      4: 'Separar pacotes perdidos/timeout de leitura nula em repouso.',
      5: 'Construir envelope operacional nominal por regime de carga.',
      6: 'Medir resíduo δ = leitura − modelo físico nominal.',
      7: 'Avaliar falso alarme vs. falha não detectada sob custo de parada.',
      8: 'Analisar dimensões instrumental, temporal e estrutural.',
      9: 'Eliminar falhas de sensor/transmissão antes de diagnosticar peça.',
      10: 'Exigir inspeção física/bancada humana antes de certificar manutenção.',
    },
  },
  {
    id: 'ciencia_experimental',
    domain: '6. Ciência Experimental',
    phenomenonExample: 'Sinal físico, químico ou biológico sob condições controladas de bancada.',
    mediationExample: 'Reagentes, lotes, deriva térmica, alinhamento óptico e pipeline de software.',
    confusionRisk: 'Atribuir efeito experimental a tratamento quando houve efeito de lote (batch effect).',
    stageNotes: {
      1: 'Definir desfecho primário, unidade experimental e controle negativo.',
      2: 'Ligar leitura bruta ao lote, placa, operador e timestamp.',
      3: 'Caracterizar instrumento, branco (blank) e curva de calibração.',
      4: 'Garantir comparabilidade de escalas e tratamento explícito de detecção abaixo do limite.',
      5: 'Ajustar linha de base em controles negativos e blocos experimentais.',
      6: 'Computar desvio δ em relação ao controle compatível.',
      7: 'Quantificar concordância com padrões calibrados independentes.',
      8: 'Separar variação estatística, deriva instrumental e confundimento de lote.',
      9: 'Buscar hipóteses alternativas (contaminação, deriva) antes de confirmar mecanismo.',
      10: 'Submeter a replicação independente e revisão por pares.',
    },
  },
  {
    id: 'ciencias_sociais',
    domain: '7. Ciências Sociais',
    phenomenonExample: 'Atitudes, mobilidade, participação institucional ou desigualdade social.',
    mediationExample: 'Questionários, desenho amostral, não resposta diferencial e desejabilidade social.',
    confusionRisk: 'Confundir mudança na formulação da pergunta ou taxa de resposta com mudança cultural.',
    stageNotes: {
      1: 'Delimitar construto teórico, população-alvo e período histórico.',
      2: 'Distinguir respondente, domicílio, onda longitudinal e peso amostral.',
      3: 'Documentar instrumento de coleta, modo (presencial/online) e fraseado.',
      4: 'Harmonizar categorias preservando "não sabe/não respondeu" distinto de valor.',
      5: 'Estimar regularidade ponderada com diagnóstico de não resposta.',
      6: 'Sinalizar desvios δ entre ondas sem presumir ruptura substantiva.',
      7: 'Avaliar discordância classificatória somente frente a critério auditado.',
      8: 'Investigar dimensões semântica, ontológica e epistemológica.',
      9: 'Confrontar explicação por viés de instrumento com mudança social real.',
      10: 'Declarar limites interpretativos e restrições de generalização.',
    },
  },
];

// ---------------------------------------------------------------------------
// §8 — 4 Configurações Propostas de Ablação
// ---------------------------------------------------------------------------

export interface AblationConfigSpec {
  id: 'A0' | 'A1' | 'A2' | 'A3';
  name: string;
  activeComponents: string[];
  isolates: string;
  status: 'NÃO_PROCESSADO';
}

export const ABLATION_CONFIGS_4: AblationConfigSpec[] = [
  {
    id: 'A0',
    name: '1. Detector convencional (Baseline)',
    activeComponents: ['Escore ou regra estatística padrão sobre dados disponíveis'],
    isolates: 'Linha de base sem reconstrução de mediação nem variável de confusão.',
    status: 'NÃO_PROCESSADO',
  },
  {
    id: 'A1',
    name: '2. Detector convencional + Reconstrução da mediação (M_t)',
    activeComponents: ['Baseline', 'Modelo de instrumento M_t, defasagem e regras de captura'],
    isolates: 'Redução de falsos alertas oriundos de artefatos de registro/instrumento.',
    status: 'NÃO_PROCESSADO',
  },
  {
    id: 'A2',
    name: '3. Detector convencional + Variável/curva de confusão (C(τ) / 8 dimensões)',
    activeComponents: ['Baseline', 'Curva C(τ), separação de limiar e vetor de 8 dimensões'],
    isolates: 'Ganho de discriminação de limiar, custos assimétricos e sinalização de dimensões sem suporte.',
    status: 'NÃO_PROCESSADO',
  },
  {
    id: 'A3',
    name: '4. Detector + Mediação + Variável de confusão (Integrado)',
    activeComponents: ['Baseline', 'Mediação M_t', 'Curva/vetor de confusão'],
    isolates: 'Efeito conjunto e verificação contra o falsificador (ausência de benefício relevante ou piora).',
    status: 'NÃO_PROCESSADO',
  },
];

// ---------------------------------------------------------------------------
// §9 — Bibliografia P1–P6, 3 Fontes Externas & Inventário SHA-256 do Apêndice A
// ---------------------------------------------------------------------------

export interface BibliographyPriorityGroup {
  priority: 'P1' | 'P2' | 'P3' | 'P4' | 'P5' | 'P6';
  title: string;
  entries: string[];
  epistemicNote: string;
  isCriticalControl?: boolean;
}

export const BIBLIOGRAPHY_P1_P6: BibliographyPriorityGroup[] = [
  {
    priority: 'P1',
    title: 'Hermenêutica e filosofia da técnica / instrumentação',
    entries: [
      'Heelan, Natural Science as a Hermeneutic of Instrumentation',
      'Ihde, Technology and the Lifeworld',
      'Verbeek, What Things Do',
    ],
    epistemicNote: 'Referência candidata transcrita do catálogo anexado; sem nova abertura integral.',
  },
  {
    priority: 'P2',
    title: 'Epistemologia dos dados, sinal, ruído e fenômeno',
    entries: [
      'Bogen e Woodward, Saving the Phenomena',
      'Woodward, Data, Phenomena, Signal, and Noise',
      'Leonelli, What Counts as Scientific Data? A Relational Framework',
    ],
    epistemicNote: 'Referência candidata transcrita do catálogo anexado; sem nova abertura integral.',
  },
  {
    priority: 'P3',
    title: 'Lucrécio e epistemologia antiga',
    entries: [
      'Lucrécio, De rerum natura',
      'Serres, The Birth of Physics',
      'Nail, Lucretius I: An Ontology of Motion',
      'Lehoux, What Did the Romans Know?',
    ],
    epistemicNote: 'Referência candidata transcrita do catálogo anexado; leituras secundárias sem verificação integral ao vivo.',
  },
  {
    priority: 'P4',
    title: 'Revisão unificada de detecção de anomalias',
    entries: ['Ruff et al., A Unifying Review of Deep and Shallow Anomaly Detection'],
    epistemicNote: 'Resumo consultado em fonte externa exploratória (arXiv:2009.11732); não é leitura integral.',
  },
  {
    priority: 'P5',
    title: 'Naturalização e neurofenomenologia',
    entries: [
      'Varela, Neurophenomenology',
      'Petitot et al., Naturalizing Phenomenology',
    ],
    epistemicNote: 'Referência candidata transcrita do catálogo anexado; sem nova abertura integral.',
  },
  {
    priority: 'P6',
    title: 'Controle crítico anti-naturalização (NÃO convergência presumida)',
    entries: [
      'Husserl, The Crisis of European Sciences and Transcendental Phenomenology',
      'Moran, Why Phenomenology Cannot be Naturalized',
    ],
    epistemicNote: 'CRÍTICO: P6 é controle crítico contra redução fisicalista ou naturalização ingênua, NÃO convergência presumida.',
    isCriticalControl: true,
  },
];

export interface RetrievedExternalSource {
  id: string;
  url: string;
  scope: string;
  anchor: string;
  limitNote: string;
  accessStatus: 'TRECHO_RELATADO_EM_APENDICE_A';
}

export const EXTERNAL_RETRIEVED_SOURCES_3: RetrievedExternalSource[] = [
  {
    id: 'EXT-SEP-LUCRETIUS',
    url: 'https://plato.stanford.edu/entries/lucretius/',
    scope: 'seções dos livros I–VI',
    anchor: '“Atomic motion and the swerve”',
    limitNote: 'Trecho consultado e relatado no Apêndice A; URL não reaberta em tempo real nesta compilação estática.',
    accessStatus: 'TRECHO_RELATADO_EM_APENDICE_A',
  },
  {
    id: 'EXT-SEP-FREEDOM',
    url: 'https://plato.stanford.edu/entries/freedom-ancient/',
    scope: '§2.4',
    anchor: '“The role of the swerve in protecting our freedom”',
    limitNote: 'Distingue o desvio atômico e sua controvertida relação com liberdade; não autoriza anacronismo estatístico.',
    accessStatus: 'TRECHO_RELATADO_EM_APENDICE_A',
  },
  {
    id: 'EXT-ARXIV-RUFF',
    url: 'https://arxiv.org/abs/2009.11732',
    scope: 'resumo',
    anchor: '“common underlying principles”',
    limitNote: 'Não é leitura integral nem comprovação de revisão por pares da versão recuperada.',
    accessStatus: 'TRECHO_RELATADO_EM_APENDICE_A',
  },
];

export interface AppendixFileInventoryRow {
  filename: string;
  reportedSha256: string;
  duplicateGroupNote: string;
  liveWorkspaceCheck: string;
}

export const APPENDIX_6_FILES_INVENTORY: AppendixFileInventoryRow[] = [
  {
    filename: 'Lucrecio_Conversa_Registro_Parcial (1).md',
    reportedSha256: 'ae61293d28a908f57899176dc6db61c7fb0a815a2231eb5920f77d6a88e9164e',
    duplicateGroupNote: 'Duplicata digital idêntica ao arquivo abaixo (mesmo SHA-256).',
    liveWorkspaceCheck: 'NÃO_VERIFICADO_AO_VIVO (arquivo não presente em private_corpus/ nesta compilação)',
  },
  {
    filename: 'Lucrecio_Conversa_Registro_Parcial.md',
    reportedSha256: 'ae61293d28a908f57899176dc6db61c7fb0a815a2231eb5920f77d6a88e9164e',
    duplicateGroupNote: 'Par original/duplicata de Lucrecio_Conversa_Registro_Parcial (1).md.',
    liveWorkspaceCheck: 'NÃO_VERIFICADO_AO_VIVO (arquivo não presente em private_corpus/ nesta compilação)',
  },
  {
    filename: 'Lucrecio_De_Rerum_Natura.md',
    reportedSha256: '88780438a7821b4b6084c4eb9961dc4098faa547514a979776640be70c540c83',
    duplicateGroupNote: 'Arquivo-tronco textual de De rerum natura.',
    liveWorkspaceCheck: 'CONFERE_COM_PRIVATE_CORPUS (private_corpus/Lucrecio_De_Rerum_Natura_88780438.md)',
  },
  {
    filename: 'RELATORIO_CONSOLIDADO_LVCRETIVS_PRAMANA_PICS_70_2026-12-17 (1).md',
    reportedSha256: '1aae9081a396b8001128c705827e9e6f4cc2d8f6e117f403d415d0394cf7fffa',
    duplicateGroupNote: 'Relatório anterior citado no Apêndice A §2.',
    liveWorkspaceCheck: 'NÃO_VERIFICADO_AO_VIVO (arquivo não presente em private_corpus/ nesta compilação)',
  },
  {
    filename: 'RELATORIO_LUCRECIO_PRAMANA_PICS_70_POR_CENTO (1).md',
    reportedSha256: '4428c01b8e830ed6c8a09f404e2609e62e81aca5b627df3ea8da91a81b105425',
    duplicateGroupNote: 'Relatório anterior citado no Apêndice A §2.',
    liveWorkspaceCheck: 'NÃO_VERIFICADO_AO_VIVO (arquivo não presente em private_corpus/ nesta compilação)',
  },
  {
    filename: 'classifica_o_por_prioridade_e_obras_de_refer_ncia_lucr_cio_an_lise_de_dados_e_fenomenologia.md',
    reportedSha256: '14fd070d1d5f36313668570932b714ef8c8cbe82ddf37e97c2fd49530c812a0a',
    duplicateGroupNote: 'Catálogo bibliográfico prioritário P1–P6 citado no Apêndice A §2 e §8.',
    liveWorkspaceCheck: 'NÃO_VERIFICADO_AO_VIVO (arquivo não presente em private_corpus/ nesta compilação)',
  },
];

export const CLINAMEN_ISSUE_CODES = [
  {
    code: 'FALSIFIER_SEARCH_NOT_RUN',
    severity: 'Bloqueio de Validação',
    meaning: 'Busca sistemática de contraexemplos empíricos e teste prospectivo comparativo (ablação A0–A3) não executados sobre dados reais independentes.',
  },
  {
    code: 'REPRODUCIBILITY_INCOMPLETE',
    severity: 'Bloqueio Estrutural',
    meaning: 'Revalidação em fonte primária administrativa do SUS (PICS), reabertura integral de P1–P6 e verificação ao vivo de 5/6 arquivos relatados no Apêndice A §2 pendentes.',
  },
  {
    code: 'SOURCE_INDEPENDENCE_UNVERIFIED',
    severity: 'Atenção de Linhagem',
    meaning: 'Inclui duplicata digital em §2 (Lucrecio_Conversa_Registro_Parcial) e compartilhamento de tronco entre documentos do mesmo projeto.',
  },
] as const;

// ---------------------------------------------------------------------------
// §10 — Matriz de Cobertura e Rastreabilidade Bidirecional (CLINAMEN)
// ---------------------------------------------------------------------------

export interface ClinamenCoverageRow {
  id: string;
  sectionRef: string;
  requirement: string;
  status: CoverageStatusValue;
  explanationRef: string;
  functionalRef: string;
  testRef: string;
  limitationNote: string;
}

export const CLINAMEN_COVERAGE_MATRIX: ClinamenCoverageRow[] = [
  {
    id: 'COV-01',
    sectionRef: 'Apêndice A §§1–10 (texto integral)',
    requirement: 'Seção navegável "Método fenomenológico e detecção de anomalias" com texto literal e âncoras',
    status: 'existente',
    explanationRef: '#clinamen-ap-1 a #clinamen-ap-10 (Overview e Apêndice A)',
    functionalRef: 'ClinamenSection.tsx + TopBar + SidebarIndex + Busca',
    testRef: 'clinamenEngine.test.ts (integridade literal das 10 seções)',
    limitationNote: 'Sistematização preliminar com status PROCESSAMENTO_INCOMPLETO.',
  },
  {
    id: 'COV-02',
    sectionRef: 'Apêndice A §3',
    requirement: 'Seis livros I–VI e seis correspondências propostas sem anacronismo',
    status: 'existente',
    explanationRef: 'Cap. 1 + Tab Fundamento (#clinamen)',
    functionalRef: 'ClinamenFoundationAndModel.tsx + links para #livro-I..VI',
    testRef: 'clinamenEngine.test.ts (6 livros e 6 correspondências)',
    limitationNote: 'Analogias conceituais contemporâneas; não atribui estatística moderna a Lucrécio.',
  },
  {
    id: 'COV-03',
    sectionRef: 'Apêndice A §4',
    requirement: 'Diagrama 6 elos, contrato d=(v,s,t,u,p,c), NULL≠0, modelo X_t=M_t(F_t)+ε_t e clinamen δ',
    status: 'existente',
    explanationRef: 'Cap. 2, Cap. 3 + Tab Fundamento (#clinamen)',
    functionalRef: 'clinamenEngine.ts + ClinamenFoundationAndModel.tsx',
    testRef: 'clinamenEngine.test.ts (6 atributos, NULL≠0, bloqueio δ sem referência)',
    limitationNote: 'Simulador F/M/ε é sintético; sem suposições identificadoras não recupera F de X.',
  },
  {
    id: 'COV-04',
    sectionRef: 'Apêndice A §6 (Parte 1)',
    requirement: 'Fluxo operacional em 10 etapas com estado, bloqueio, salvar/retomar e invalidação à jusante',
    status: 'existente',
    explanationRef: 'Correspondência explícita com Cap. 7 (20 etapas) e PRAMANA §11',
    functionalRef: 'clinamenEngine.ts + ClinamenWorkflowTenStages.tsx',
    testRef: 'clinamenEngine.test.ts (10 etapas + invalidação de etapas dependentes)',
    limitationNote: 'Persistência local em memória/localStorage do navegador, sem backend externo.',
  },
  {
    id: 'COV-05',
    sectionRef: 'Apêndice A §5',
    requirement: 'Curva empírica C(τ) vs matriz única, ilustração 0,42/0,2436/0,58, custos separados e vetor 8D',
    status: 'existente',
    explanationRef: 'Cap. 5 + Lab (d) + Tab Curva & 8 Dimensões',
    functionalRef: 'lvcretivsMath.ts + clinamenEngine.ts + ClinamenCurveAndDimensions.tsx',
    testRef: 'clinamenEngine.test.ts (empírica, matriz única, 0,42/0,2436/0,58, rejeição de rótulo inválido/0-denom, vetor 8D)',
    limitationNote: 'Curva quadrática é sintética; vetor 8D não agrega sem contrato e não zera desconhecidos.',
  },
  {
    id: 'COV-06',
    sectionRef: 'Apêndice A §6 (Parte 2)',
    requirement: '10 categorias de investigação + catálogo dos 10 métodos candidatos + registro qualitativo',
    status: 'parcial',
    explanationRef: 'Cap. 5 + Tab Anomalias & 10 Métodos',
    functionalRef: 'ClinamenAnomaliesAndMethods.tsx (reutiliza Labs a/b/c/d/f/g/h)',
    testRef: 'clinamenEngine.test.ts (10 categorias distintas de estados + 10 métodos)',
    limitationNote: 'Estatística robusta, resíduos, Shannon e causal têm motores; densidade/LOF completo e ML treinado em base real constam apenas no catálogo conceitual.',
  },
  {
    id: 'COV-07',
    sectionRef: 'Apêndice A §7',
    requirement: 'Caso PICS (+70,27% transcrito), 8 lentes investigativas e generalização a 7 domínios',
    status: 'parcial',
    explanationRef: 'Cap. 6 + Lab (j) + Tab PICS & 7 Domínios',
    functionalRef: 'evaluatePicsSeries + ClinamenPicsAndDomains.tsx',
    testRef: 'clinamenEngine.test.ts (70,27% exato e 7 domínios)',
    limitationNote: 'Totais PICS não revalidados na fonte SUS; 7 domínios têm fluxos sem inventar casos empíricos.',
  },
  {
    id: 'COV-08',
    sectionRef: 'Apêndice A §9',
    requirement: 'Protocolo de ablação (4 configurações), métricas, anti-vazamento e bloqueio NÃO_PROCESSADO',
    status: 'parcial',
    explanationRef: 'Cap. 7 + Tab Ablação & Bibliografia',
    functionalRef: 'clinamenEngine.ts + ClinamenAblationAndAudit.tsx',
    testRef: 'clinamenEngine.test.ts (precisão, recall, FP, multiclasse, bloqueio sem dados reais)',
    limitationNote: 'Nenhum experimento real foi rodado; permanece NÃO_PROCESSADO sem dataset real independente.',
  },
  {
    id: 'COV-09',
    sectionRef: 'Apêndice A §§2, 8, 10',
    requirement: 'Bibliografia P1–P6, 3 fontes externas, inventário 6 hashes SHA-256 e 3 ISSUE_CODES',
    status: 'não verificado',
    explanationRef: 'Auditoria + Tab Ablação & Bibliografia',
    functionalRef: 'ClinamenAblationAndAudit.tsx + AuditSection.tsx',
    testRef: 'clinamenEngine.test.ts (P1–P6 com P6 crítico, 3 URLs, 3 ISSUE_CODES)',
    limitationNote: 'Fontes externas não abertas integralmente ao vivo; 5/6 arquivos de §2 relatados sem presença física em private_corpus/.',
  },
];
