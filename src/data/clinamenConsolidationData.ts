/**
 * LVCRETIVS — Dados Documentais e Estruturais da Consolidação Ampliada (PARTE II)
 * Fonte científica exclusiva: private_corpus/LVCRETIVS_consolidacao_ampliada_f8c05340.md
 * Governança: TRUTHMODE OCKHAM EPISTÊMICO v3.0 — FAIL-CLOSED, Proveniência, Semântica, Causalidade e Revisão Humana.
 * Proibido inventar referências externas, valores empíricos, intervalos não observados ou executar IA/LLM.
 */

import type { EpistemicState } from '../math/causalDagAndGate';
import type { ClinamenTabKey } from './clinamenData';

export type OperationalExecStatus =
  | 'PROCESSADO'
  | 'NÃO_PROCESSADO'
  | 'PROCESSAMENTO_INCOMPLETO'
  | 'ACESSO_INDISPONÍVEL';

export type MatrixExecStatus = 'documental' | 'computacional' | 'testada' | 'pendente';

export const CONSOLIDATION_PART2_HEADER = {
  title:
    'LVCRETIVS — Método fenomenológico-causal de análise de dados, detecção de anomalias e mensuração multidimensional da confusão (Parte II Consolidada)',
  sourceFile: 'LVCRETIVS_consolidacao_ampliada_f8c05340.md',
  sha256Local: 'f8c0534054aaf85bf889358c776e7f80d938161a8c04e44016f91290c5689eda',
  statusLine:
    'Especificação científica proposta, não software certificado, validação empírica ou aprovação clínica. Regime falibilista, fail-closed, proveniência, identificação causal, refutação e parcimônia condicional.',
  operationalState: 'PROCESSAMENTO_INCOMPLETO' as const,
  empiricalValidationStatus: 'NÃO_PROCESSADO' as const,
  noveltyAndSuperiorityStatus: 'NÃO_VERIFICADO' as const,
  releaseAllowed: false as const,
  submissionReady: false as const,
  humanReviewRequired: true as const,
};

// ---------------------------------------------------------------------------
// Hashes SHA-256 Originais & Auditoria PDF (Parte II §1, Apêndice §2 e Apêndice A §10)
// ---------------------------------------------------------------------------

export const CONSOLIDATION_CORPUS_HASHES = [
  {
    id: 'MD-CONSOLIDADA',
    name: 'LVCRETIVS_metodologia_consolidada.md',
    bytes: 29013,
    lines: 236,
    sha256: '3ad9e5a90eccd4173ba87cedad30a0e742c685e4a2cbf649a0c7e63af85e8469',
    note: 'Documento-base preservado integralmente no Apêndice integral (§§1–14) e nos dois apêndices originais.',
  },
  {
    id: 'MD-CURVA',
    name: 'LVCRETIVS_curva_de_confusao.md',
    bytes: 7157,
    lines: 67,
    sha256: 'dec1b42a629075d5f339eed35b3e1accf6c226027d580bb5fed0194fe69d8b50',
    note: 'Documento original da curva de confusão reproduzido integralmente no Apêndice A (§§1–10).',
  },
  {
    id: 'MD-PRELIMINAR',
    name: 'LVCRETIVS_metodo_fenomenologico_preliminar.md',
    bytes: 7674,
    lines: 56,
    sha256: 'ebc7ba37a3bd359e3688d8119f0c66ebde75a746feef76448744a7d7de6864a8',
    note: 'Relatório preliminar reproduzido integralmente no Apêndice B (§§1–10).',
  },
];

export const PDF_EXTRACTION_AUDIT_526 = {
  totalExtractedPages: 526,
  pdfs: [
    {
      title: 'Digital Hermeneutics (Romele, 2020)',
      pages: 177,
      lowCharPagesUnder50: [1, 177],
    },
    {
      title: 'Epicureanism and Scientific Debates (coletânea)',
      pages: 349,
      lowCharPagesUnder50: [45, 71, 111, 217, 263, 283, 315, 341, 349],
    },
  ],
  note:
    'Extração textual executada historicamente nos dois PDFs (526 páginas ao todo); inspeção semântica seletiva, sem leitura integral humana ou visual de todas as páginas.',
};

// ---------------------------------------------------------------------------
// 8 Referências Externas Históricas (Parte II §5)
// ---------------------------------------------------------------------------

export interface ExternalRefRecord8 {
  id: string;
  title: string;
  url: string;
  scopeSummary: string;
  criticalNote: string;
  verificationStatus: 'REGISTRO_DOCUMENTAL_HISTÓRICO';
}

export const CONSOLIDATION_EXTERNAL_REFS_8: ExternalRefRecord8[] = [
  {
    id: 'EXT-01',
    title: 'Texto latino DRN II.216–293 (monumenta.ch)',
    url: 'https://monumenta.ch/latein/text.php?hide_apparatus=1&inframe=1&level=4&links=1&rumpfid=Lucretius%2C+De+Rerum+Natura%2C+++++p2%2C+++++p6&tabelle=Lucretius',
    scopeSummary: 'Passagem recuperada no documento-fonte sobre o desvio mínimo (clinamen), sem lugar/tempo fixos.',
    criticalNote: 'Registro histórico documental; não reaberto ao vivo no navegador.',
    verificationStatus: 'REGISTRO_DOCUMENTAL_HISTÓRICO',
  },
  {
    id: 'EXT-02',
    title: 'Stanford Encyclopedia of Philosophy — Lucretius',
    url: 'https://plato.stanford.edu/entries/lucretius/',
    scopeSummary: 'Trechos sobre estrutura, simulacros e múltiplas explicações; não leitura integral.',
    criticalNote: 'Registro histórico documental; não atribui estatística moderna ao autor antigo.',
    verificationStatus: 'REGISTRO_DOCUMENTAL_HISTÓRICO',
  },
  {
    id: 'EXT-03',
    title: 'Hernán & Robins — Causal Inference: What If',
    url: 'https://www.hsph.harvard.edu/miguel-hernan/wp-content/uploads/sites/1268/2024/01/hernanrobins_WhatIf_2jan24.pdf',
    scopeSummary: 'Trecho sobre identificação e estimação, intercambialidade, positividade e consistência.',
    criticalNote: 'Referência metodológica histórica; não validada em runtime externo.',
    verificationStatus: 'REGISTRO_DOCUMENTAL_HISTÓRICO',
  },
  {
    id: 'EXT-04',
    title: 'VanderWeele, Ding & Mathur — Technical Considerations in the Use of the E-Value',
    url: 'https://doi.org/10.1515/jci-2018-0007',
    scopeSummary: 'Resumo e trecho de formalização: sensibilidade ao confundimento não mensurado (RR ≥ 1).',
    criticalNote: 'Não aplicar E-value diretamente a AUC, escores genéricos ou resíduos δ.',
    verificationStatus: 'REGISTRO_DOCUMENTAL_HISTÓRICO',
  },
  {
    id: 'EXT-05',
    title: 'Chen et al. — SCID: Fine-grained multivariate time series anomaly detection via causal inference',
    url: 'https://doi.org/10.1016/j.knosys.2025.114765',
    scopeSummary: 'Resumo editorial: representação causal espaço-temporal e contrafactual.',
    criticalNote: 'Candidato bibliográfico não verificado integralmente nem testado experimentalmente.',
    verificationStatus: 'REGISTRO_DOCUMENTAL_HISTÓRICO',
  },
  {
    id: 'EXT-06',
    title: 'Li et al. — CausalTAD (para trajetórias)',
    url: 'https://arxiv.org/abs/2412.18820',
    scopeSummary: 'Resumo: critério interventional de anomalia para trajetórias e preferência viária como causa comum.',
    criticalNote: 'ATENÇÃO HOMÔNIMA: trabalho distinto de Wang et al. (CausalTAD para dados tabulares). Não confundir.',
    verificationStatus: 'REGISTRO_DOCUMENTAL_HISTÓRICO',
  },
  {
    id: 'EXT-07',
    title: 'Wang et al. — CausalTAD (para dados tabulares)',
    url: 'https://aclanthology.org/2026.emnlp-main.506/',
    scopeSummary: 'Resumo: ordenação causal de colunas tabulares para LLM.',
    criticalNote: 'ATENÇÃO HOMÔNIMA: distinto de Li et al. (CausalTAD para trajetórias). Não confundir os dois trabalhos homônimos.',
    verificationStatus: 'REGISTRO_DOCUMENTAL_HISTÓRICO',
  },
  {
    id: 'EXT-08',
    title: 'Ensemble Variability as a Signal of Confounding in Medical Imaging Models',
    url: 'https://www.mdpi.com/2504-4990/8/6/146',
    scopeSummary: 'Resumo e trechos metodológicos: sinais indiretos de shortcut learning sem rótulos explícitos do confundidor.',
    criticalNote: 'Não identifica necessariamente a causa; candidato documental.',
    verificationStatus: 'REGISTRO_DOCUMENTAL_HISTÓRICO',
  },
];

// ---------------------------------------------------------------------------
// Seções Literais da Parte II Consolidada (§§1–12), Apêndice Integral (§§1–14) & Apêndice A Curva (§§1–10)
// ---------------------------------------------------------------------------

export interface ConsolidationDocSection {
  id: string;
  anchor: string;
  number: string;
  title: string;
  body: string;
  epistemicState: EpistemicState;
  operationalSummary: string;
  functionalTargetTab: ClinamenTabKey;
}

export const CONSOLIDATION_PART2_SECTIONS_1_12: ConsolidationDocSection[] = [
  {
    id: 'p2-s1',
    anchor: 'clinamen-p2-s1',
    number: '1',
    title: 'Objeto e auditoria',
    body:
      'O objeto é investigar a origem do desvio, distinguindo fenômeno, manifestação, dado, interpretação, regularidade, anomalia, erro, confundimento e conhecimento. O arquivo-base LVCRETIVS_metodologia_consolidada.md foi lido integralmente: 29.013 bytes, 236 linhas físicas, SHA-256 3ad9e5a90eccd4173ba87cedad30a0e742c685e4a2cbf649a0c7e63af85e8469. Suas 14 seções e dois apêndices são preservados integralmente ao final. As auditorias históricas ali reproduzidas não são auditorias desta execução. A pesquisa externa foi focalizada em passagens e resumos; não houve revisão sistemática, leitura integral de todos os artigos, execução de detectores ou validação clínica.',
    epistemicState: 'OBSERVADO',
    operationalSummary: 'Fixa o objeto, preservação integral de §§1–14 + Apêndices e hash do arquivo-base (29.013 B).',
    functionalTargetTab: 'ablation',
  },
  {
    id: 'p2-s2',
    anchor: 'clinamen-p2-s2',
    number: '2',
    title: 'Duas cadeias e seis fundamentos',
    body:
      'Cadeia causal: antecedentes → mecanismos → fenômeno → manifestação. Cadeia informacional: manifestação → percepção/instrumentação → mediação institucional → registro → processamento → interpretação → conhecimento provisório. A representação observada não deve ser presumida idêntica ao fenômeno investigado. Livros I–VI: constituição elementar; movimento e clinâmen; mente e julgamento; simulacros; transformação; pluralidade de explicações. Correspondências modernas são analogias, não atribuições de ciência contemporânea ao autor antigo.',
    epistemicState: 'OBSERVADO',
    operationalSummary: 'Cadeia causal (4 elos) vs cadeia informacional estendida (7 elos incl. mediação institucional e processamento) e Livros I–VI sem anacronismo.',
    functionalTargetTab: 'foundation',
  },
  {
    id: 'p2-s3',
    anchor: 'clinamen-p2-s3',
    number: '3',
    title: 'Clinâmen e indeterminação',
    body:
      'DRN II.216–293: desvio mínimo, sem lugar e tempo fixos, encontros entre partículas e discussão da necessidade e liberdade. II.04 é numeração dependente da edição. O clinâmen analítico δ_i=X_i−Xhat_i é resíduo, não confundidor, nem prova de indeterminismo. Distinguir indeterminação ontológica, epistemológica, incerteza estatística e inadequação do modelo. Um mecanismo determinístico desconhecido pode parecer imprevisível. Modelo candidato F_(t+1)=f(F_t,A_t,Z_t,U_t)+η_t; X_t=M_t(F_t,Z_t,U_t)+ε_t. F é fenômeno, A exposição, Z observáveis, U latentes, η perturbação do processo, M mediação, ε erro de observação. Decomposição aditiva candidata do resíduo em fenômeno, contexto, mediação, latente, modelo e ruído não é universal nem identificável automaticamente. Não inventar U.',
    epistemicState: 'CALCULADO',
    operationalSummary: 'Distinção de 4 formas de indeterminação, simulação F/X sem invenção de U e alerta sobre decomposição aditiva não identificável.',
    functionalTargetTab: 'foundation',
  },
  {
    id: 'p2-s4',
    anchor: 'clinamen-p2-s4',
    number: '4',
    title: 'Pluralidade causal e contramodelos',
    body:
      'DRN V.526–533 e VI.703–711: preservar explicações naturais concorrentes quando a evidência não discrimina. A frase “o fenômeno observado não identifica, por si só, a causa” é síntese moderna, não citação literal. H_E={H_j: E compatível com H_j}; compatibilidade não é confirmação; causas podem coexistir. Contramodelo A: X~Bernoulli(0,5), Y=X. B: U~Bernoulli(0,5), X=U, Y=U. Ambos P(0,0)=P(1,1)=0,5 e demais células zero. Sob do(X=1), P(Y=1)=1 no A e 0,5 no B; sob do(X=0), 0 e 0,5. Efeitos 1 e 0. Logo distribuição observacional não identifica efeito. Mais dados da mesma distribuição não resolvem necessariamente o problema.',
    epistemicState: 'CALCULADO',
    operationalSummary: 'Bancada editável de hipóteses concorrentes H_E e simulador dos contramodelos A e B (efeitos 1 e 0).',
    functionalTargetTab: 'foundation',
  },
  {
    id: 'p2-s5',
    anchor: 'clinamen-p2-s5',
    number: '5',
    title: 'Pesquisa externa e contraste',
    body:
      'Oito referências externas históricas (DRN II.216–293 monumenta.ch; SEP Lucretius; Hernán e Robins What If; VanderWeele, Ding e Mathur E-Value; Chen et al. SCID; Li et al. CausalTAD para trajetórias; Wang et al. CausalTAD para dados tabulares — não confundir os dois trabalhos homônimos; Ensemble Variability em imagens médicas MDPI).\n\n' +
      'Detectores convencionais priorizam desvio; detectores causais investigam relações sob hipóteses; LVCRETIVS propõe integrar ainda contrato semântico, proveniência, mediação, pluralidade causal, curva de erro, abstenção e auditoria. Não se reivindica invenção da detecção causal, superioridade ou originalidade demonstrada. Referências P1–P6 do documento-base permanecem candidatas quando não verificadas nesta execução.',
    epistemicState: 'NÃO_VERIFICADO',
    operationalSummary: 'Exibe as 8 referências históricas com separação explícita entre CausalTAD trajetórias (Li et al.) e tabulares (Wang et al.).',
    functionalTargetTab: 'ablation',
  },
  {
    id: 'p2-s6',
    anchor: 'clinamen-p2-s6',
    number: '6',
    title: 'Cinco camadas de governança',
    body:
      '1. Contratual: objeto, finalidade, população, unidade, granularidade, período, comparador, exposição, resultado, estimando, critério de anomalia e parada.\n' +
      '2. Proveniência: origem, versão, hash, data, localização, transformações, estado de verificação; preservar originais e conflitos. Hash comprova identidade digital, não verdade.\n' +
      '3. Semântica: referentes, significado, unidade, comparabilidade; distinguir fenômeno, manifestação, dado, regularidade, desvio, anomalia, artefato, confundidor, mediador, colisor, latente, erro e indeterminação.\n' +
      '4. Fenomenológica: reconstruir ambas as cadeias, incluindo mediação instrumental, institucional e intersubjetiva.\n' +
      '5. Inferencial e bloqueio: identificação, estimação, detecção, sensibilidade, refutação, validação e abstenção. Proveniência e semântica são transversais.',
    epistemicState: 'OBSERVADO',
    operationalSummary: 'Contrato ampliado para 12 atributos + camada RAW/hash + semântica de 13 termos + mediação tríplice.',
    functionalTargetTab: 'foundation',
  },
  {
    id: 'p2-s7',
    anchor: 'clinamen-p2-s7',
    number: '7',
    title: 'Cinco macroetapas operacionais (7.1 a 7.5)',
    body:
      '7.1 Descrição fenomenológica: d_i=(valor, significado, tempo, unidade, proveniência, contexto), prontuário/ficha/dor/função/UBS/gravidade/duração/sociodemografia/cointervenções; proteger privacidade, minimizar dados e controlar acesso.\n' +
      '7.2 Modelo causal: DAG A←Z→Y, A→Y, U→A e U→Y, A→M→Y, A→K←Y. Gravidade, duração, expectativa (prévia confunde; posterior medeia), vínculo, cointervenção, UBS, adesão e seleção por retorno. ATE=E[Y(1)−Y(0)].\n' +
      '7.3 Operacionalização do confundimento: padronização, estratificação, regressão, pareamento, propensão, IPW, AIPW, métodos longitudinais, efeitos fixos, instrumentos, proxies, latentes, controles negativos, generativos, deep causal, ensembles e sensibilidade; não ajustar mediador para efeito total nem condicionar colisor sem justificativa; não imputar causas por IA.\n' +
      '7.4 Detecção robusta: estatística robusta MAD |δ_i−mediana(δ)|/(1,4826 MAD(δ)), Isolation Forest/LOF/autoencoders candidatos; preservar S0 e S1, ΔS=S0−S1 somente em escalas comparáveis; E-value RR≥1 (RR=2 → 3,414213562373095) sem aplicar a AUC/escore/resíduo; delirium, sedação e fragilidade.\n' +
      '7.5 Interpretação falibilista: 9 causas candidatas; resposta real não prova efeito terapêutico individual; exigir revisão humana.',
    epistemicState: 'CALCULADO',
    operationalSummary: 'DAG editável com bloqueio de ciclos/colisores/mediadores, S0 vs S1, catálogo de métodos NÃO_PROCESSADO e checklist delirium/sedação/fragilidade.',
    functionalTargetTab: 'foundation',
  },
  {
    id: 'p2-s8',
    anchor: 'clinamen-p2-s8',
    number: '8',
    title: 'Curvas e confusão multidimensional',
    body:
      'C(τ)=P(Yhat_τ≠Y)=(FP+FN)/N, C=(1−π)FPR+πFNR, balanceada (FPR+FNR)/2. Modelo sintético C=0,42(1−τ)^2+0,58τ²=τ²−0,84τ+0,42, mínimo τ=0,42 e C=0,2436. R=wFP(1−π)FPR+wFNπFNR (pesos não negativos e soma positiva). C_q=ΣC(τ|z)q(z) com suporte; ΔC=C0−C1 não prova remoção causal. Curvas sintéticas de 11 pontos (convencional [42..58] vs ajustado [42..58]). Superfície C(τ,λ) com minimax (λ=1 → 9/22). Abstenção (cobertura Q e erro seletivo conjuntamente); multiclasse 1−tr(M)/N. Vetor de oito dimensões preservado sem agregação automática e sem zerar ausência.',
    epistemicState: 'CALCULADO',
    operationalSummary: 'Curva empírica, matriz única, demonstração quadrática, curva comparativa sintética de 11 pontos, minimax 9/22, abstenção Q e vetor 8D.',
    functionalTargetTab: 'curve',
  },
  {
    id: 'p2-s9',
    anchor: 'clinamen-p2-s9',
    number: '9',
    title: 'Protocolo de vinte etapas e bloqueios',
    body:
      'Etapas 1 a 20: (1) Delimitar objeto e contrato [Referente indefinido]; (2) Decompor unidades e dados [Granularidade incompatível]; (3) Auditar proveniência [Fonte não verificável]; (4) Reconstruir mediação [Instrumento desconhecido]; (5) Validar semântica e qualidade [Conflito não resolvido]; (6) Estimar regularidade [Referência insuficiente]; (7) Investigar transformação [Regime incomparável]; (8) Enumerar hipóteses [Alternativas não examinadas]; (9) Construir DAG [Estrutura causal não fundamentada]; (10) Identificar estimando [Não identificação]; (11) Ajustar observáveis [Sem suporte ou conjunto válido]; (12) Investigar latentes [Hipóteses insuficientes]; (13) Calcular clinâmen [Escore inválido]; (14) Classificar preliminarmente [Critério ausente]; (15) Comparar detectores [Escalas ou amostras incompatíveis]; (16) Mensurar curva [Referência classificatória ausente]; (17) Sensibilidade e dimensões [Cenários sem fundamento]; (18) Refutar e aplicar parcimônia [Alternativas indistinguíveis]; (19) Validar independentemente [Teste ausente ou falho]; (20) Síntese e revisão [Conclusão excede evidência]. Bloqueio é localizado. Estados OBSERVADO, CALCULADO, ESTIMADO, NÃO_VERIFICADO, CONFLITANTE, INSUFICIENTE. Operacionais PROCESSADO, NÃO_PROCESSADO, PROCESSAMENTO_INCOMPLETO, ACESSO_INDISPONÍVEL. Dez tipos de anomalia.',
    epistemicState: 'OBSERVADO',
    operationalSummary: 'Fluxo interativo reversível completo de 20 etapas com histórico de versões, restauração e bloqueio localizado.',
    functionalTargetTab: 'workflow',
  },
  {
    id: 'p2-s10',
    anchor: 'clinamen-p2-s10',
    number: '10',
    title: 'Aplicação ilustrativa às PICS',
    body:
      'Totais documentais não revalidados: 2022 4.203.243; 2023 5.795.791; 2024 7.156.703 procedimentos. Crescimento calculado por código 70,26622063011823%, arredondado 70,27%. Não implica aumento de pessoas, demanda, eficácia, anomalia ou efeito de política. Investigar oferta, utilização, registro, classificação, frequência, composição territorial e mudança institucional. Exemplo clínico hipotético: dor 8→3, redução 5 pontos; se esperada redução 2, resíduo de melhora 3 pontos. Hipóteses: resposta real, regressão à média, história natural, cointervenção, expectativa, medição ou seleção.',
    epistemicState: 'CALCULADO',
    operationalSummary: 'Calculadora PICS exata (70,26622063011823%), dor 8→3 (resíduo 3), hipóteses concorrentes e 7 domínios genéricos.',
    functionalTargetTab: 'pics',
  },
  {
    id: 'p2-s11',
    anchor: 'clinamen-p2-s11',
    number: '11',
    title: 'Validação e refutação',
    body:
      'Comparar M0 convencional, M1 semântica, M2 mediação, M3 contexto, M4 ajuste observável, M5 latentes, M6 completo com sensibilidade e abstenção. Pré-especificar desfechos, custos, margem de benefício, amostras e parada. Separar treino, validação e teste por tempo, pessoa e instituição quando pertinente; evitar vazamento; testar externamente e por ablação. Métricas precisão, recall, especificidade, F1, AUROC, AUPRC, erro total/balanceado, custo, cobertura, erro seletivo, estabilidade e intervalos. Simular mecanismos conhecidos para validar recuperação causal separadamente. Refutadores: ausência de benefício relevante, piora, vieses, mascaramento, instabilidade. Parcimônia apenas após suficiência e não para resolver não identificação. Não demonstrada novidade, eficácia ou generalização.',
    epistemicState: 'NÃO_VERIFICADO',
    operationalSummary: 'Bancada configurável M0–M6 (NÃO_PROCESSADO sem base real), detecção de vazamento e validação causal simulada separada.',
    functionalTargetTab: 'ablation',
  },
  {
    id: 'p2-s12',
    anchor: 'clinamen-p2-s12',
    number: '12',
    title: 'Síntese e limites',
    body:
      'Leitura do MD PROCESSADO; pesquisa focalizada PROCESSAMENTO_INCOMPLETO quanto à revisão integral externa; validação empírica NÃO_PROCESSADO; novidade e superioridade NÃO_VERIFICADO. A arquitetura em cinco camadas, o contramodelo e os bloqueios são propostas de consolidação, não resultados de testes. O núcleo é investigar a origem do desvio sem converter aparência estatística em causa.',
    epistemicState: 'INSUFICIENTE',
    operationalSummary: 'Trava global: sem certificação, release bloqueado e revisão humana obrigatória.',
    functionalTargetTab: 'ablation',
  },
];

export const APENDICE_INTEGRAL_SECTIONS_1_14: ConsolidationDocSection[] = [
  {
    id: 'p2-int-1',
    anchor: 'clinamen-p2-int-1',
    number: '1',
    title: 'Objeto e estatuto',
    body:
      'Reconstrução contemporânea da filosofia natural de Lucrécio aplicada à análise de dados. Fenômeno ≠ dado ≠ interpretação; desvio ≠ anomalia ≠ erro; associação ≠ causalidade. Não atribuir estatística moderna ao autor antigo. Proposta metodológica, não software nem validação experimental.',
    epistemicState: 'OBSERVADO',
    operationalSummary: 'Estatuto metodológico preservado no Apêndice integral §1.',
    functionalTargetTab: 'foundation',
  },
  {
    id: 'p2-int-2',
    anchor: 'clinamen-p2-int-2',
    number: '2',
    title: 'Corpus e auditoria',
    body:
      'Leitura integral dos dois MD atuais e consideração do texto do usuário. Curva: 7157 bytes, 67 linhas, SHA-256 dec1b42a629075d5f339eed35b3e1accf6c226027d580bb5fed0194fe69d8b50. Preliminar: 7674 bytes, 56 linhas, SHA-256 ebc7ba37a3bd359e3688d8119f0c66ebde75a746feef76448744a7d7de6864a8. As referências internas e os anexos de trabalhos anteriores não foram reabertos. Os dois documentos são reproduzidos integralmente nos apêndices para preservar todos os dados e ressalvas originais. As afirmações históricas de execução nesses apêndices não descrevem a execução atual.',
    epistemicState: 'OBSERVADO',
    operationalSummary: 'Registra hashes de Curva (7.157 B) e Preliminar (7.674 B) sem reabrir anexos antigos.',
    functionalTargetTab: 'ablation',
  },
  {
    id: 'p2-int-3',
    anchor: 'clinamen-p2-int-3',
    number: '3',
    title: 'Fundamentos filosóficos',
    body:
      'Livros I–VI: I Átomos e vazio → Decomposição elementar; II Movimento e clinamen → Investigação do desvio e emergência; III Mente e julgamento → Controle interpretativo; IV Simulacros → Mediação instrumental; V Formação e transformação → Mudança estrutural; VI Explicações naturais → Hipóteses concorrentes. Dado elementar d_i=(v_i,s_i,t_i,u_i,p_i,c_i). Fenômeno → manifestação → instrumentação → registro → interpretação → conhecimento. X_t=M_t(F_t)+ε_t; clinamen analítico δ_i=x_i−xhat_i; H_E={H_j: E compatível com H_j}.',
    epistemicState: 'OBSERVADO',
    operationalSummary: 'Mapeamento filosófico dos 6 livros e cadeia informacional com equação X_t.',
    functionalTargetTab: 'foundation',
  },
  {
    id: 'p2-int-4',
    anchor: 'clinamen-p2-int-4',
    number: '4',
    title: 'Correções de consistência',
    body:
      'Simulacro/dado e clinamen/desvio são analogias. Clinamen/confundidor latente não são equivalentes. Confundimento causal, confusão classificatória e confusão epistemológica são distintos. Ajustar todas as variáveis pode introduzir viés. Instrumentos podem identificar efeitos sob hipóteses, não necessariamente estimar o confundidor. Fatores latentes não são automaticamente causas. SCID e CausalTAD são candidatos bibliográficos não verificados nesta execução. A curva de erro não mede diretamente confundimento causal. Superioridade e originalidade não demonstradas.',
    epistemicState: 'OBSERVADO',
    operationalSummary: 'Travões contra ajuste indiscriminado de colisores/mediadores e contra atribuição indevida de causalidade à curva.',
    functionalTargetTab: 'foundation',
  },
  {
    id: 'p2-int-5',
    anchor: 'clinamen-p2-int-5',
    number: '5',
    title: 'Modelo causal',
    body:
      'DAG elementar A ← Z → Y, com possível A → Y; mediador A → M → Y; colisor A → K ← Y. Ajuste discreto válido: P(Y=y|do(A=a))=Σ_z P(Y=y|A=a,Z=z)P(Z=z). Métodos candidatos: estratificação, regressão, padronização, propensão, pareamento, efeitos fixos (não eliminam confundimento temporal automaticamente). Latente U: A=f_A(Z,U,ε_A); Y=f_Y(A,Z,U,ε_Y). Não fabricar valores de U.',
    epistemicState: 'CALCULADO',
    operationalSummary: 'Simulador e validador do DAG editável + catálogo explícito de métodos causais.',
    functionalTargetTab: 'foundation',
  },
  {
    id: 'p2-int-6',
    anchor: 'clinamen-p2-int-6',
    number: '6',
    title: 'Curva classificatória',
    body:
      'Yhat_τ=1[S(X)≥τ], C(τ)=P(Yhat_τ≠Y)=(FP+FN)/N. Modelo sintético: C_FP=0,42(1−τ)^2, C_FN=0,58τ^2, C=τ²−0,84τ+0,42; tabela de 7 limiares (0; 0,20; 0,40; 0,42; 0,60; 0,80; 1). Risco ponderado R=w_FP(1−π)FPR+w_FN π FNR; mínimo a/(a+b) e risco ab/(a+b) para pesos não negativos e soma positiva.',
    epistemicState: 'CALCULADO',
    operationalSummary: 'Curva empírica, matriz de limiar fixo, tabela quadrática 7 pontos e risco ponderado.',
    functionalTargetTab: 'curve',
  },
  {
    id: 'p2-int-7',
    anchor: 'clinamen-p2-int-7',
    number: '7',
    title: 'Ampliação causal',
    body:
      'C(τ|Z=z); C_q=Σ_z C(τ|z)q(z) com suporte suficiente. ΔC=C0−C1 não prova remoção causal. Exemplo sintético de 11 pontos (limiares 0 a 1 por 0,1): convencional [42,34.6,29.2,25.8,24.4,25,27.6,32.2,38.8,47.4,58]; ajustado [42,30,22,16,13,14,18,25,35,46,58]. Superfície sintética C(τ,λ)=0,42(1−τ)²+0,58τ²+0,12λτ(1−τ); minimax λ=1 em 9/22.',
    epistemicState: 'CALCULADO',
    operationalSummary: 'Curvas comparativas sintéticas de 11 pontos, C_q estratificado e superfície minimax 9/22.',
    functionalTargetTab: 'curve',
  },
  {
    id: 'p2-int-8',
    anchor: 'clinamen-p2-int-8',
    number: '8',
    title: 'Confusão multidimensional',
    body:
      'Oito dimensões (Ontológica, Semântica, Instrumental, Estatística, Classificatória, Causal, Temporal, Epistemológica). Preservar vetor; agregação só com normalização, pesos e validação justificados. Ausência de evidência não é zero. Abstenção ⊥: cobertura Q=P(classificado), erro seletivo P(erro|classificado). Multiclasse C=1−tr(M)/N.',
    epistemicState: 'CALCULADO',
    operationalSummary: 'Vetor de 8 dimensões, abstenção seletiva Q=0 protegida e matriz multiclasse.',
    functionalTargetTab: 'curve',
  },
  {
    id: 'p2-int-9',
    anchor: 'clinamen-p2-int-9',
    number: '9',
    title: 'Vinte etapas operacionais',
    body:
      'Ampliação proposta das dez etapas originais. Fluxo reversível de 20 etapas (1 Delimitação a 20 Síntese), preservando versões e evidências. Escore robusto |δ_i−mediana(δ)|/(1,4826 MAD(δ)) com MAD>0. Dez categorias de anomalia não mutuamente exclusivas.',
    epistemicState: 'OBSERVADO',
    operationalSummary: 'Fluxo de 20 etapas reversível com histórico de versões e restauração no app.',
    functionalTargetTab: 'workflow',
  },
  {
    id: 'p2-int-10',
    anchor: 'clinamen-p2-int-10',
    number: '10',
    title: 'Diagnóstico e interpretação',
    body:
      'Diferenciar anomalia genuína, artefato instrumental, artefato semântico, variação contextual, confundimento, inadequação do modelo, mudança estrutural, causas múltiplas e indeterminação. Fluxo: detectar → verificar registro e semântica → verificar mediação → investigar contexto e causas → buscar evidência discriminante → validar ou abster-se. Estados: OBSERVADO, CALCULADO, ESTIMADO, NÃO_VERIFICADO, CONFLITANTE, INSUFICIENTE.',
    epistemicState: 'OBSERVADO',
    operationalSummary: 'Fluxo diagnóstico em 6 passos e os 6 estados epistêmicos canônicos no fluxo.',
    functionalTargetTab: 'anomalies',
  },
  {
    id: 'p2-int-11',
    anchor: 'clinamen-p2-int-11',
    number: '11',
    title: 'PICS',
    body:
      '2022: 4.203.243; 2023: 5.795.791; 2024: 7.156.703 procedimentos; acumulado +70,26622063011823% (70,27%). Fonte administrativa não revalidada. Três totais anuais não permitem curva empírica, identificação causal ou estimação de latentes.',
    epistemicState: 'CALCULADO',
    operationalSummary: 'Série PICS com precisão integral e separação estrita de usuários únicos.',
    functionalTargetTab: 'pics',
  },
  {
    id: 'p2-int-12',
    anchor: 'clinamen-p2-int-12',
    number: '12',
    title: 'Validação e falseabilidade',
    body:
      'Comparar M0 a M6 sob mesmas condições de treino/teste, custos e referência. Métricas: precisão, recall, especificidade, F1, AUROC, AUPRC, confusão total e balanceada, custo, cobertura, erro seletivo, estabilidade. Validar causalidade separadamente com mecanismos simulados conhecidos.',
    epistemicState: 'NÃO_VERIFICADO',
    operationalSummary: 'Bancada configurável M0–M6 e validador simulado de recuperação causal separado.',
    functionalTargetTab: 'ablation',
  },
  {
    id: 'p2-int-13',
    anchor: 'clinamen-p2-int-13',
    number: '13',
    title: 'Bibliografia e limites',
    body:
      'Preserva P1–P6, Romele, Tsouna e coletânea como referências do apêndice curva; SCID e CausalTAD permanecem candidatos. Leitura dos MD: PROCESSADO. Validação científica global: PROCESSAMENTO_INCOMPLETO.',
    epistemicState: 'OBSERVADO',
    operationalSummary: 'Registro documental dos limites bibliográficos.',
    functionalTargetTab: 'ablation',
  },
  {
    id: 'p2-int-14',
    anchor: 'clinamen-p2-int-14',
    number: '14',
    title: 'Síntese',
    body:
      'Seis princípios: constituição elementar; investigação do desvio; distinção percepção/julgamento; mediação fenomenológica; transformação; pluralidade causal. A contribuição é uma proposta de investigação da origem do desvio, não garantia de recuperação da causa verdadeira.',
    epistemicState: 'OBSERVADO',
    operationalSummary: 'Síntese dos 6 princípios e cadeia epistêmica integral.',
    functionalTargetTab: 'overview',
  },
];

export const APENDICE_A_CURVA_SECTIONS_1_10: ConsolidationDocSection[] = [
  {
    id: 'curva-1',
    anchor: 'clinamen-p2-curva-1',
    number: '1',
    title: 'Delimitação',
    body:
      'A investigação integra a contribuição de Tito Lucrécio Caro, particularmente De rerum natura, à análise de dados, identificação de anomalias e mensuração da confusão. Trata-se de reconstrução contemporânea, não de atribuição de estatística moderna a Lucrécio.',
    epistemicState: 'OBSERVADO',
    operationalSummary: 'Delimitação anti-anacronismo da curva de confusão.',
    functionalTargetTab: 'foundation',
  },
  {
    id: 'curva-2',
    anchor: 'clinamen-p2-curva-2',
    number: '2',
    title: 'Fundamento filosófico',
    body:
      'Livros I–VI, dado elementar d_i=(v_i,s_i,t_i,u_i,p_i,c_i), clinamen δ_i=x_i−xhat_i. Livro IV, 379–386 (coletânea Epicureanism and Scientific Debates, pp. 109–111) distingue percepção e julgamento. Voula Tsouna (pp. 243–244) examina DRN V.526–533 e VI.703–711 e H_E={H_j: E compatível com H_j}.',
    epistemicState: 'OBSERVADO',
    operationalSummary: 'Âncoras textuais da coletânea e pluralidade de Tsouna.',
    functionalTargetTab: 'foundation',
  },
  {
    id: 'curva-3',
    anchor: 'clinamen-p2-curva-3',
    number: '3',
    title: 'Hermenêutica digital',
    body:
      'Romele, Digital Hermeneutics (2020), pp. 1–22 distingue realidade e representação digital (X_t=M_t(F_t)+ε_t). A discussão de Shannon, pp. 25–26, distingue sintaxe, significado e referência; erro classificatório não esgota confusão epistemológica.',
    epistemicState: 'OBSERVADO',
    operationalSummary: 'Fundamenta mediação hermenêutica e canal de Shannon.',
    functionalTargetTab: 'foundation',
  },
  {
    id: 'curva-4',
    anchor: 'clinamen-p2-curva-4',
    number: '4',
    title: 'Formalização',
    body:
      'Yhat_τ=1[S(X)≥τ], C(τ)=P(Yhat_τ≠Y)=(FP+FN)/N com N>0. C=(1−π)FPR+πFNR; balanceada (FPR+FNR)/2 quando ambas as classes existem.',
    epistemicState: 'CALCULADO',
    operationalSummary: 'Formalização matemática da curva classificatória.',
    functionalTargetTab: 'curve',
  },
  {
    id: 'curva-5',
    anchor: 'clinamen-p2-curva-5',
    number: '5',
    title: 'Modelo ilustrativo',
    body:
      'C_FP=0,42(1−τ)², C_FN=0,58τ², C=τ²−0,84τ+0,42; mínimo em τ=0,42 com 24,36%. Tabela de 7 linhas (0,00; 0,20; 0,40; 0,42; 0,60; 0,80; 1,00). Generalização C=(1−π)(1−τ)²+πτ², mínimo em 1−π. Não há dados empíricos.',
    epistemicState: 'CALCULADO',
    operationalSummary: 'Tabela quadrática recalculada de 7 pontos em precisão integral.',
    functionalTargetTab: 'curve',
  },
  {
    id: 'curva-6',
    anchor: 'clinamen-p2-curva-6',
    number: '6',
    title: 'Ponderação',
    body:
      'R(τ)=w_FP(1−π)FPR+w_FN π FNR. No exemplo quadrático, τ*=w_FP(1−π)/(w_FP(1−π)+w_FN π) para pesos não negativos e denominador positivo. Minimizar frequência e custo são objetivos distintos.',
    epistemicState: 'CALCULADO',
    operationalSummary: 'Otimização ponderada separada da frequência pura.',
    functionalTargetTab: 'curve',
  },
  {
    id: 'curva-7',
    anchor: 'clinamen-p2-curva-7',
    number: '7',
    title: 'Confusão multidimensional',
    body:
      'Tabela de 8 dimensões (Objeto e Indicador candidato). Preservar vetor; agregação apenas com normalização e validação. Para K classes C=1−tr(M)/N. Para abstenção reportar cobertura e erro seletivo conjuntamente.',
    epistemicState: 'CALCULADO',
    operationalSummary: 'Vetor 8D, multiclasse e abstenção conjunta.',
    functionalTargetTab: 'curve',
  },
  {
    id: 'curva-8',
    anchor: 'clinamen-p2-curva-8',
    number: '8',
    title: 'Aplicação ilustrativa às PICS',
    body:
      'Procedimentos PICS 2022 (4.203.243), 2023 (5.795.791) e 2024 (7.156.703); aumento acumulado 70,27%. Sem referência de classificação não há curva empírica calculável.',
    epistemicState: 'CALCULADO',
    operationalSummary: 'Integração PICS no Apêndice A (Curva).',
    functionalTargetTab: 'pics',
  },
  {
    id: 'curva-9',
    anchor: 'clinamen-p2-curva-9',
    number: '9',
    title: 'Protocolo de validação',
    body:
      'Delimitar, decompor, reconstruir mediação, validar semântica, estimar regularidade, detectar desvio, medir confusão, investigar dimensões, refutar hipóteses e validar conhecimento. A curva classificatória é taxa de erro em função do limiar; não reivindicar invenção dessa matemática.',
    epistemicState: 'NÃO_VERIFICADO',
    operationalSummary: 'Cadência de validação e trava anti-originalidade.',
    functionalTargetTab: 'ablation',
  },
  {
    id: 'curva-10',
    anchor: 'clinamen-p2-curva-10',
    number: '10',
    title: 'Corpus e limites',
    body:
      'Extração textual em 2 PDFs (526 páginas: Romele 177 páginas; Coletânea 349 páginas). Páginas com < 50 caracteres: Romele 1 e 177; coletânea 45, 71, 111, 217, 263, 283, 315, 341 e 349. Estado operacional PROCESSAMENTO_INCOMPLETO.',
    epistemicState: 'INSUFICIENTE',
    operationalSummary: 'Auditoria explícita das 526 páginas e páginas de baixa extração.',
    functionalTargetTab: 'ablation',
  },
];

// ---------------------------------------------------------------------------
// 5 Camadas de Governança & Contrato de 12 Atributos (Parte II §6)
// ---------------------------------------------------------------------------

export const FIVE_GOVERNANCE_LAYERS = [
  {
    layer: '1. Contratual',
    attributes:
      'Objeto, finalidade, população, unidade, granularidade, período, comparador, exposição, resultado, estimando, critério de anomalia e critério de parada (12 atributos).',
    blockRule: 'Bloqueia execução inferencial se referente ou estimando estiverem indefinidos.',
  },
  {
    layer: '2. Proveniência (Transversal)',
    attributes:
      'Origem, versão, hash SHA-256, data, localização, transformações e estado de verificação; preserva originais imutáveis e conflitos.',
    blockRule: 'Hash comprova identidade digital do arquivo, NÃO comprova verdade científica.',
  },
  {
    layer: '3. Semântica (Transversal)',
    attributes:
      'Referentes, significado, unidade, comparabilidade; separa fenômeno, manifestação, dado, regularidade, desvio, anomalia, artefato, confundidor, mediador, colisor, latente, erro e indeterminação.',
    blockRule: 'Cálculo exato sobre unidades ou referentes incompatíveis produz artefato.',
  },
  {
    layer: '4. Fenomenológica',
    attributes:
      'Reconstrói cadeias causal e informacional, incluindo mediação instrumental, institucional e intersubjetiva.',
    blockRule: 'Não atribuir ao fenômeno desvio originado no registro ou mediação.',
  },
  {
    layer: '5. Inferencial e Bloqueio',
    attributes:
      'Identificação, estimação, detecção, sensibilidade, refutação, validação e abstenção com bloqueio localizado.',
    blockRule: 'Não identificação causal não invalida descrição válida, mas proíbe conclusão causal.',
  },
];

export interface AnalyticContract12 {
  objeto: string;
  finalidade: string;
  populacao: string;
  unidade: string;
  granularidade: string;
  periodo: string;
  comparador: string;
  exposicao: string;
  resultado: string;
  estimando: string;
  criterioAnomalia: string;
  criterioParada: string;
  privacidadeMinimizacao: boolean;
  controleAcessoAuditado: boolean;
}

export const DEFAULT_CONTRACT_12: AnalyticContract12 = {
  objeto: 'Origem do desvio entre fenômeno clínico/administrativo e registro observacional',
  finalidade: 'Investigação fenomenológico-causal de anomalias (sem uso decisório automatizado)',
  populacao: 'População-alvo sob cobertura declarada (ex.: rede básica APS 2022–2024)',
  unidade: 'Procedimentos registrados vs. indivíduos únicos (não permutáveis)',
  granularidade: 'Série anual agregada (no exemplo PICS) ou evento/linha auditado',
  periodo: 'Jan/2022 a Dez/2024 (corte temporal sem vazamento futuro)',
  comparador: 'Detector basal sem mediação/contexto (M0) ou braço não exposto A=0 ajustado',
  exposicao: 'Exposição/intervenção declarada A (ex.: política ou protocolo terapêutico)',
  resultado: 'Desfecho Y ∈ {0, 1} sob referência válida ou discrepância δ = X − X̂',
  estimando: 'Discrepância descritiva δ ou ATE = E[Y(1) − Y(0)] quando identificável',
  criterioAnomalia: '|δ_i − mediana(δ)| / (1,4826 · MAD(δ)) com MAD > 0 em escalas comparáveis',
  criterioParada: 'Evidência suficiente, orçamento esgotado ou bloqueio identificável registrado',
  privacidadeMinimizacao: true,
  controleAcessoAuditado: true,
};

// ---------------------------------------------------------------------------
// Catálogo Completo de Métodos Causais & Detectores (Parte II §7.3 & §7.4)
// ---------------------------------------------------------------------------

export interface CandidateMethodApplicabilityCard {
  id: string;
  category: 'CAUSAL' | 'DETECTOR';
  name: string;
  applicability: string;
  assumptions: string;
  limits: string;
  executionStatus: OperationalExecStatus | 'IMPLEMENTADO_LOCALMENTE';
}

export const CAUSAL_CANDIDATE_METHODS_CATALOG: CandidateMethodApplicabilityCard[] = [
  {
    id: 'padronizacao',
    category: 'CAUSAL',
    name: 'Padronização discreta & Estratificação',
    applicability: 'Estimativa de ATE = Σ_z (E[Y|A=1,Z=z]−E[Y|A=0,Z=z])P(Z=z) em estratos observáveis.',
    assumptions: 'Consistência, positividade em cada estrato e intercambialidade condicional em Z.',
    limits: 'Bloqueia se n1=0 ou n0=0 em estrato com P(Z=z)>0; não controla latentes U.',
    executionStatus: 'IMPLEMENTADO_LOCALMENTE',
  },
  {
    id: 'propensao_ipw_aipw',
    category: 'CAUSAL',
    name: 'Escore de propensão e(Z), IPW, AIPW & Pareamento',
    applicability: 'Ponderação inversa e dupla robustez para ajuste de confundidores observados Z.',
    assumptions: '0 < e(Z) < 1 estrito; especificação correta (ao menos um modelo em AIPW).',
    limits: 'Bloqueado se e=0 ou e=1; dupla robustez não elimina confundimento latente U.',
    executionStatus: 'IMPLEMENTADO_LOCALMENTE',
  },
  {
    id: 'regressao',
    category: 'CAUSAL',
    name: 'Regressão & Métodos Longitudinais',
    applicability: 'Modelagem paramétrica de desfecho e trajetórias repetidas com confundimento variante no tempo.',
    assumptions: 'Forma funcional correta e ausência de condicionamento indevido de mediadores/colisores.',
    limits: 'Ajuste longitudinal completo (g-formula/MSM) sem execução automática nesta versão.',
    executionStatus: 'NÃO_PROCESSADO',
  },
  {
    id: 'efeitos_fixos',
    category: 'CAUSAL',
    name: 'Efeitos Fixos em Painel',
    applicability: 'Controle de heterogeneidade não observada invariante no tempo entre unidades/indivíduos.',
    assumptions: 'Exogeneidade estrita e estabilidade estrutural no painel.',
    limits: 'NÃO eliminam confundimento variante no tempo automaticamente; exige dados em painel.',
    executionStatus: 'NÃO_PROCESSADO',
  },
  {
    id: 'variaveis_instrumentais',
    category: 'CAUSAL',
    name: 'Variáveis Instrumentais (VI)',
    applicability: 'Identificação local (LATE) quando há confundidor não mensurado U e instrumento válido V.',
    assumptions: 'Relevância (V→A), Independência (V ⊥ U,Y), Exclusão (sem via V→Y fora de A) e monotonicidade/homogeneidade.',
    limits: 'Instrumentos exigem condições fortes conforme o estimando e NÃO recuperam necessariamente o valor de U.',
    executionStatus: 'NÃO_PROCESSADO',
  },
  {
    id: 'proxies_latentes',
    category: 'CAUSAL',
    name: 'Proxies, Modelos Latentes & Controles Negativos',
    applicability: 'Sondagem de viés residual quando U é parcialmente refletido por proxies W ou desfechos/exposições negativos.',
    assumptions: 'Estrutura causal específica de proxies negativos positivos/nulos e independência condicional.',
    limits: 'Exigem hipóteses próprias testáveis; não fabricar valores sintéticos para U.',
    executionStatus: 'NÃO_PROCESSADO',
  },
  {
    id: 'generativos_deep_ensembles',
    category: 'CAUSAL',
    name: 'Modelos Generativos, Aprendizado Causal Profundo & Ensembles',
    applicability: 'Estimação não linear flexível de CATE/nuisance ou sinalização indireta via variabilidade de ensemble.',
    assumptions: 'Identificação prévia garantida por desenho; separação amostra treino/corte cruzado.',
    limits: 'Variabilidade de ensemble (ex.: imagens médicas) sinaliza shortcut learning sem identificar necessariamente a causa. Não imputar causas por IA.',
    executionStatus: 'NÃO_PROCESSADO',
  },
];

export const DETECTOR_CANDIDATE_METHODS_CATALOG: CandidateMethodApplicabilityCard[] = [
  {
    id: 'estatistica_robusta_mad',
    category: 'DETECTOR',
    name: 'Estatística Robusta (Mediana & MAD)',
    applicability: 'Detecção de desvios univariados com resistência a outliers via |δ − med|/(1,4826·MAD).',
    assumptions: 'MAD > 0 no conjunto de treino; fator 1,4826 pressupõe consistência assintótica normal.',
    limits: 'Bloqueia escore S quando MAD = 0 mantendo resíduos δ brutos.',
    executionStatus: 'IMPLEMENTADO_LOCALMENTE',
  },
  {
    id: 'mahalanobis_cusum',
    category: 'DETECTOR',
    name: 'Análise Multivariada (Mahalanobis) & Pontos de Mudança (CUSUM)',
    applicability: 'Distância multivariada Σ⁻¹ e monitoramento sequencial G_t > h.',
    assumptions: 'Simetria e definibilidade positiva de Σ (ou ridge λ explícito); alinhamento cronológico t_e.',
    limits: 'Sinaliza discrepância matemática, sem separar fenômeno F_t de ruptura institucional M_t.',
    executionStatus: 'IMPLEMENTADO_LOCALMENTE',
  },
  {
    id: 'isolation_forest',
    category: 'DETECTOR',
    name: 'Isolation Forest',
    applicability: 'Particionamento aleatório recursivo para anomalias tabulares em alta dimensão.',
    assumptions: 'Atributos comparáveis sem mistura de unidades nem vazamento futuro.',
    limits: 'Apenas candidato catalogado: não executado nem validado sobre dados reais neste runtime.',
    executionStatus: 'NÃO_PROCESSADO',
  },
  {
    id: 'lof',
    category: 'DETECTOR',
    name: 'Local Outlier Factor (LOF / Densidade)',
    applicability: 'Detecção por razão de densidade local frente aos k-vizinhos mais próximos.',
    assumptions: 'Espaço métrico padronizado e tamanho amostral suficiente por estrato.',
    limits: 'Apenas candidato catalogado: permanece NÃO_PROCESSADO sem execução empírica.',
    executionStatus: 'NÃO_PROCESSADO',
  },
  {
    id: 'autoencoders_estado',
    category: 'DETECTOR',
    name: 'Autoencoders & Modelos de Estado Espaço-Temporal',
    applicability: 'Erro de reconstrução não linear e filtragem latente dinâmica em séries multivariadas.',
    assumptions: 'Estacionariedade do regime de treino ou adaptação explícita de mudanças.',
    limits: 'Candidatos conceituais em NÃO_PROCESSADO; sem auditoria ou benchmark empírico.',
    executionStatus: 'NÃO_PROCESSADO',
  },
];

export const CLINICAL_CONTEXT_CHECKLIST_3 = [
  {
    id: 'delirium',
    term: 'Delirium',
    question: 'Alteração aguda de atenção/consciência distorceu o relato de dor ou resposta clínica?',
    rule: 'Ausência de registro no prontuário ≠ ausência clínica; pertinência exige verificação documental.',
  },
  {
    id: 'sedacao',
    term: 'Sedação',
    question: 'Nível de sedação ou analgesia concomitante interferiu na manifestação ou medição de M_t?',
    rule: 'Candidato contextual obrigatório em séries clínicas; ausência exige verificação de prontuário.',
  },
  {
    id: 'fragilidade',
    term: 'Fragilidade',
    question: 'Reserva fisiológica/funcional basal confunde comparação entre estabelecimentos ou coortes?',
    rule: 'Sem escore validado, não imputar zero nem presumir irrelevância clínica.',
  },
];

// ---------------------------------------------------------------------------
// Curva Comparativa Sintética de 11 Pontos (Parte II §8 / Apêndice §7)
// ---------------------------------------------------------------------------

export interface SyntheticComparativeCurvePoint11 {
  tau: number;
  c0ConventionalPct: number;
  c1AdjustedPct: number;
  deltaCPct: number; // C0 - C1
}

export const SYNTHETIC_COMPARATIVE_CURVES_11: SyntheticComparativeCurvePoint11[] = [
  { tau: 0.0, c0ConventionalPct: 42.0, c1AdjustedPct: 42.0, deltaCPct: 0.0 },
  { tau: 0.1, c0ConventionalPct: 34.6, c1AdjustedPct: 30.0, deltaCPct: 4.6 },
  { tau: 0.2, c0ConventionalPct: 29.2, c1AdjustedPct: 22.0, deltaCPct: 7.2 },
  { tau: 0.3, c0ConventionalPct: 25.8, c1AdjustedPct: 16.0, deltaCPct: 9.8 },
  { tau: 0.4, c0ConventionalPct: 24.4, c1AdjustedPct: 13.0, deltaCPct: 11.4 },
  { tau: 0.5, c0ConventionalPct: 25.0, c1AdjustedPct: 14.0, deltaCPct: 11.0 },
  { tau: 0.6, c0ConventionalPct: 27.6, c1AdjustedPct: 18.0, deltaCPct: 9.6 },
  { tau: 0.7, c0ConventionalPct: 32.2, c1AdjustedPct: 25.0, deltaCPct: 7.2 },
  { tau: 0.8, c0ConventionalPct: 38.8, c1AdjustedPct: 35.0, deltaCPct: 3.8 },
  { tau: 0.9, c0ConventionalPct: 47.4, c1AdjustedPct: 46.0, deltaCPct: 1.4 },
  { tau: 1.0, c0ConventionalPct: 58.0, c1AdjustedPct: 58.0, deltaCPct: 0.0 },
];

// ---------------------------------------------------------------------------
// Protocolo Reversível de 20 Etapas (Parte II §9 & Apêndice §9)
// ---------------------------------------------------------------------------

export interface ConsolidationStage20Def {
  stageNumber: number;
  id: string;
  title: string;
  operationAndNexus: string;
  logicalNexus: string;
  blockCondition: string;
  resumeCondition: string;
  dependsOn: number[]; // Grafo de dependência explícito (permite bloqueio localizado sem travar descrições independentes)
  defaultEpistemicState: EpistemicState;
  defaultOpStatus: OperationalExecStatus;
  defaultWorkflowStatus: 'PENDENTE' | 'CONCLUIDA' | 'BLOQUEADA' | 'INVALIDADA_MONTANTE';
  defaultEvidence: string;
}

export const CONSOLIDATION_STAGES_20: ConsolidationStage20Def[] = [
  {
    stageNumber: 1,
    id: 'E01',
    title: '1. Delimitação',
    operationAndNexus: 'Delimitar objeto e contrato (fenômeno, população, unidade, período, finalidade e critérios).',
    logicalNexus: 'Não detectar nem inferir sem definir referente e contrato semântico.',
    blockCondition: 'Referente indefinido',
    resumeCondition: 'Preencher os 12 atributos do contrato analítico em Fundamento & Contrato.',
    dependsOn: [],
    defaultEpistemicState: 'OBSERVADO',
    defaultOpStatus: 'PROCESSADO',
    defaultWorkflowStatus: 'CONCLUIDA',
    defaultEvidence: 'Contrato de 12 atributos delimitado para modo metodológico.',
  },
  {
    stageNumber: 2,
    id: 'E02',
    title: '2. Decomposição',
    operationAndNexus: 'Decompor unidades e dados d=(v,s,t,u,p,c), granularidade e entidades.',
    logicalNexus: 'Comparar apenas unidades identificadas (procedimento ≠ pessoa).',
    blockCondition: 'Granularidade incompatível',
    resumeCondition: 'Explicitar granularidade e preservar valores ausentes (NULL ≠ 0).',
    dependsOn: [1],
    defaultEpistemicState: 'OBSERVADO',
    defaultOpStatus: 'PROCESSADO',
    defaultWorkflowStatus: 'CONCLUIDA',
    defaultEvidence: 'Camada RAW estruturada com separação de ausências.',
  },
  {
    stageNumber: 3,
    id: 'E03',
    title: '3. Proveniência',
    operationAndNexus: 'Auditar proveniência: fonte, versão, transformações, correções, originais e hash.',
    logicalNexus: 'Distinguir registro de fenômeno; hash comprova identidade digital, não verdade.',
    blockCondition: 'Fonte não verificável',
    resumeCondition: 'Registrar SHA-256, origem e linhagem de cada transformação.',
    dependsOn: [2],
    defaultEpistemicState: 'OBSERVADO',
    defaultOpStatus: 'PROCESSADO',
    defaultWorkflowStatus: 'CONCLUIDA',
    defaultEvidence: 'Hashes SHA-256 verificados para os documentos-base.',
  },
  {
    stageNumber: 4,
    id: 'E04',
    title: '4. Mediação',
    operationAndNexus: 'Reconstruir mediação: sensores, protocolos, amostragem, armazenamento, institucional e modelo M_t.',
    logicalNexus: 'Desvio pode surgir na mediação M_t com fenômeno F_t inalterado.',
    blockCondition: 'Instrumento desconhecido',
    resumeCondition: 'Documentar versão de instrumento e regras de captura vigentes.',
    dependsOn: [2, 3],
    defaultEpistemicState: 'OBSERVADO',
    defaultOpStatus: 'PROCESSADO',
    defaultWorkflowStatus: 'CONCLUIDA',
    defaultEvidence: 'Cadeias causal (4 elos) e informacional (7 elos) documentadas.',
  },
  {
    stageNumber: 5,
    id: 'E05',
    title: '5. Semântica e qualidade',
    operationAndNexus: 'Validar semântica e qualidade: ausências, duplicidades, unidades, classificação e conflitos.',
    logicalNexus: 'Cálculo numericamente exato sobre definições incompatíveis produz significado falso.',
    blockCondition: 'Conflito não resolvido',
    resumeCondition: 'Conciliar unidades ou manter conflito explícito em RAW bloqueando agregações.',
    dependsOn: [2, 3, 4],
    defaultEpistemicState: 'OBSERVADO',
    defaultOpStatus: 'PROCESSADO',
    defaultWorkflowStatus: 'CONCLUIDA',
    defaultEvidence: 'Auditoria de ausência, duplicidade e comparabilidade de unidades ativa.',
  },
  {
    stageNumber: 6,
    id: 'E06',
    title: '6. Regularidade',
    operationAndNexus: 'Estimar regularidade esperada (estatística robusta, regressão, densidade ou séries) usando histórico congelado.',
    logicalNexus: 'Desvio só existe frente a referência explicitada no treino, sem vazamento.',
    blockCondition: 'Referência insuficiente',
    resumeCondition: 'Fixar modelo de referência com período e unidade declarados.',
    dependsOn: [4, 5],
    defaultEpistemicState: 'CALCULADO',
    defaultOpStatus: 'PROCESSAMENTO_INCOMPLETO',
    defaultWorkflowStatus: 'PENDENTE',
    defaultEvidence: 'Bancada MAD treino/avaliação pronta; aguarda base empírica congelada.',
  },
  {
    stageNumber: 7,
    id: 'E07',
    title: '7. Transformação',
    operationAndNexus: 'Investigar transformação: regimes, tendências, sazonalidade, composição e mudanças institucionais.',
    logicalNexus: 'Referência obsoleta produz alertas espúrios por quebra estrutural ou calendário.',
    blockCondition: 'Regime incomparável',
    resumeCondition: 'Segmentar ou documentar mudança de portaria/sistema entre períodos.',
    dependsOn: [5, 6],
    defaultEpistemicState: 'NÃO_VERIFICADO',
    defaultOpStatus: 'NÃO_PROCESSADO',
    defaultWorkflowStatus: 'PENDENTE',
    defaultEvidence: 'Checklist de regime, tendência, sazonalidade e composição aguardando microdados.',
  },
  {
    stageNumber: 8,
    id: 'E08',
    title: '8. Hipóteses',
    operationAndNexus: 'Enumerar hipóteses concorrentes H_E, evidências favoráveis/contrárias e testes discriminantes.',
    logicalNexus: 'Associação não seleciona causa única; compatibilidade ≠ confirmação.',
    blockCondition: 'Alternativas não examinadas',
    resumeCondition: 'Registrar ao menos duas explicações concorrentes e teste discriminante.',
    dependsOn: [1, 4, 5],
    defaultEpistemicState: 'OBSERVADO',
    defaultOpStatus: 'PROCESSAMENTO_INCOMPLETO',
    defaultWorkflowStatus: 'PENDENTE',
    defaultEvidence: 'Contramodelos A/B e quadro H_E estruturados.',
  },
  {
    stageNumber: 9,
    id: 'E09',
    title: '9. DAG',
    operationAndNexus: 'Construir DAG: exposição A, resultado Y, confundidores Z, latentes U, mediadores M, colisores K e seleção.',
    logicalNexus: 'Ajuste adequado depende estritamente da estrutura causal.',
    blockCondition: 'Estrutura causal não fundamentada',
    resumeCondition: 'Validar grafo acíclico sem laços direcionados.',
    dependsOn: [8],
    defaultEpistemicState: 'OBSERVADO',
    defaultOpStatus: 'PROCESSADO',
    defaultWorkflowStatus: 'PENDENTE',
    defaultEvidence: 'Validador interativo de DAG e caminhos abertos operacional.',
  },
  {
    stageNumber: 10,
    id: 'E10',
    title: '10. Identificação',
    operationAndNexus: 'Identificar estimando (efeito total/direto, condições e conjunto de ajuste) ou declarar insuficiência.',
    logicalNexus: 'Estimação estatística sofisticada não resolve não identificação estrutural.',
    blockCondition: 'Não identificação',
    resumeCondition: 'Definir conjunto de ajuste válido sem condicionar colisores ou mediadores indevidos.',
    dependsOn: [9],
    defaultEpistemicState: 'INSUFICIENTE',
    defaultOpStatus: 'PROCESSAMENTO_INCOMPLETO',
    defaultWorkflowStatus: 'PENDENTE',
    defaultEvidence: 'Identificação bloqueada na ausência de controle de U em dados reais.',
  },
  {
    stageNumber: 11,
    id: 'E11',
    title: '11. Observáveis',
    operationAndNexus: 'Ajustar confundidores observáveis Z fundamentados (padronização, pareamento, IPW, AIPW).',
    logicalNexus: 'Bloquear caminhos não causais válidos preservando suporte e positividade 0 < e(Z) < 1.',
    blockCondition: 'Sem suporte ou conjunto válido',
    resumeCondition: 'Conferir suporte por estrato e positividade antes de estimar.',
    dependsOn: [5, 10],
    defaultEpistemicState: 'NÃO_VERIFICADO',
    defaultOpStatus: 'NÃO_PROCESSADO',
    defaultWorkflowStatus: 'PENDENTE',
    defaultEvidence: 'Calculadoras de Padronização, IPW e AIPW aguardando amostra real.',
  },
  {
    stageNumber: 12,
    id: 'E12',
    title: '12. Latentes',
    operationAndNexus: 'Investigar latentes: proxies, instrumentos, modelos latentes e análise de sensibilidade (E-value / λ).',
    logicalNexus: 'Postular fator latente U não é demonstrá-lo; nunca fabricar valores de U.',
    blockCondition: 'Hipóteses insuficientes',
    resumeCondition: 'Declarar premissas de IV/proxies/E-value e preservar indeterminação.',
    dependsOn: [9, 10],
    defaultEpistemicState: 'NÃO_VERIFICADO',
    defaultOpStatus: 'NÃO_PROCESSADO',
    defaultWorkflowStatus: 'PENDENTE',
    defaultEvidence: 'Avaliador de sensibilidade E-value (RR≥1) e catálogo de VI/proxies estruturados.',
  },
  {
    stageNumber: 13,
    id: 'E13',
    title: '13. Clinamen',
    operationAndNexus: 'Calcular resíduo δ = X − X̂ e escore robusto MAD |δ − med|/(1,4826·MAD).',
    logicalNexus: 'Escore de desvio não é diagnóstico causal nem prova de indeterminismo.',
    blockCondition: 'Escore inválido',
    resumeCondition: 'Garantir MAD > 0 (ou alternativa justificada) e unidade preservada.',
    dependsOn: [5, 6, 7],
    defaultEpistemicState: 'CALCULADO',
    defaultOpStatus: 'PROCESSAMENTO_INCOMPLETO',
    defaultWorkflowStatus: 'PENDENTE',
    defaultEvidence: 'Simulador δ e escore robusto treino/avaliação disponíveis.',
  },
  {
    stageNumber: 14,
    id: 'E14',
    title: '14. Classificação preliminar',
    operationAndNexus: 'Inventariar anomalias candidatas segundo as 10 categorias investigativas (multi-rótulo).',
    logicalNexus: 'Orientar diagnóstico diferencial sem confundir categoria investigativa com estado epistêmico.',
    blockCondition: 'Critério ausente',
    resumeCondition: 'Vincular categoria investigativa a critério de anomalia do contrato.',
    dependsOn: [13],
    defaultEpistemicState: 'NÃO_VERIFICADO',
    defaultOpStatus: 'NÃO_PROCESSADO',
    defaultWorkflowStatus: 'PENDENTE',
    defaultEvidence: 'Matriz editável das 10 categorias de anomalia configurada.',
  },
  {
    stageNumber: 15,
    id: 'E15',
    title: '15. Comparar detectores',
    operationAndNexus: 'Comparar escores S0 (antes) e S1 (depois do ajuste); calcular ΔS = S0 − S1 apenas em escalas comparáveis.',
    logicalNexus: 'Persistência, desaparecimento ou aumento do desvio não provam causa por si sós.',
    blockCondition: 'Escalas ou amostras incompatíveis',
    resumeCondition: 'Confirmar mesma amostra, período e escala antes de calcular ΔS.',
    dependsOn: [11, 13, 14],
    defaultEpistemicState: 'NÃO_VERIFICADO',
    defaultOpStatus: 'NÃO_PROCESSADO',
    defaultWorkflowStatus: 'PENDENTE',
    defaultEvidence: 'Comparador S0 vs S1 com trava de comparabilidade de escalas implementado.',
  },
  {
    stageNumber: 16,
    id: 'E16',
    title: '16. Curva',
    operationAndNexus: 'Mensurar curva C(τ), balanceada, ponderada R(τ), estratificada C_q(τ) e matriz multiclasse.',
    logicalNexus: 'Sem referência válida Y não há erro empírico calculável.',
    blockCondition: 'Referência classificatória ausente',
    resumeCondition: 'Vincular padrão Y ∈ {0,1} auditado e separar curvas sintéticas de empíricas.',
    dependsOn: [5, 14],
    defaultEpistemicState: 'CALCULADO',
    defaultOpStatus: 'PROCESSAMENTO_INCOMPLETO',
    defaultWorkflowStatus: 'PENDENTE',
    defaultEvidence: 'Curvas sintéticas (quadrática + 11 pontos comparativos) calculadas; base empírica ausente.',
  },
  {
    stageNumber: 17,
    id: 'E17',
    title: '17. Sensibilidade e dimensões',
    operationAndNexus: 'Avaliar sensibilidade (limiar, custos, λ minimax 9/22, abstenção Q) e vetor das 8 dimensões.',
    logicalNexus: 'Dependência de hipóteses limita conclusão; ausência nas dimensões nunca vira zero.',
    blockCondition: 'Cenários sem fundamento',
    resumeCondition: 'Preservar vetor 8D e reportar cobertura Q conjuntamente com erro seletivo.',
    dependsOn: [12, 16],
    defaultEpistemicState: 'CALCULADO',
    defaultOpStatus: 'PROCESSAMENTO_INCOMPLETO',
    defaultWorkflowStatus: 'PENDENTE',
    defaultEvidence: 'Superfície minimax e vetor 8D com trava contra coerção a zero.',
  },
  {
    stageNumber: 18,
    id: 'E18',
    title: '18. Refutar e aplicar parcimônia',
    operationAndNexus: 'Buscar evidência contrária e aplicar parcimônia condicional somente após suficiência explicativa.',
    logicalNexus: 'Não selecionar causa arbitrariamente nem cortar confundidores necessários com Ockham.',
    blockCondition: 'Alternativas indistinguíveis',
    resumeCondition: 'Executar busca de falsificadores e manter explicações indistinguíveis abertas.',
    dependsOn: [8, 10, 15, 17],
    defaultEpistemicState: 'INSUFICIENTE',
    defaultOpStatus: 'NÃO_PROCESSADO',
    defaultWorkflowStatus: 'PENDENTE',
    defaultEvidence: 'ISSUE_CODE ativo: FALSIFIER_SEARCH_NOT_RUN.',
  },
  {
    stageNumber: 19,
    id: 'E19',
    title: '19. Validar independentemente',
    operationAndNexus: 'Comparar M0–M6 em split por tempo/pessoa/instituição, validação externa, ablação e recuperação simulada.',
    logicalNexus: 'Coerência interna em treino ou simulação não implica eficácia empírica.',
    blockCondition: 'Teste ausente ou falho',
    resumeCondition: 'Anexar base externa sem vazamento e rodar refutadores pré-especificados.',
    dependsOn: [16, 17, 18],
    defaultEpistemicState: 'INSUFICIENTE',
    defaultOpStatus: 'NÃO_PROCESSADO',
    defaultWorkflowStatus: 'PENDENTE',
    defaultEvidence: 'Bancada M0–M6 permanece NÃO_PROCESSADO sem base empírica independente.',
  },
  {
    stageNumber: 20,
    id: 'E20',
    title: '20. Síntese e revisão',
    operationAndNexus: 'Emitir síntese calibrada (alegação, evidência, método, pressupostos, limites) e submeter à revisão humana.',
    logicalNexus: 'Conhecimento é proporcional ao suporte; decisão final exige revisão humana.',
    blockCondition: 'Conclusão excede evidência',
    resumeCondition: 'Registrar aprovação humana formal e resolver pendências de bloqueio.',
    dependsOn: [18, 19],
    defaultEpistemicState: 'INSUFICIENTE',
    defaultOpStatus: 'PROCESSAMENTO_INCOMPLETO',
    defaultWorkflowStatus: 'PENDENTE',
    defaultEvidence: 'Trava ativa: HUMAN_REVIEW_REQUIRED · release_allowed = false.',
  },
];

// ---------------------------------------------------------------------------
// Bancada M0–M6 (Parte II §11 & Apêndice §12)
// ---------------------------------------------------------------------------

export interface ValidationTierM0M6 {
  id: 'M0' | 'M1' | 'M2' | 'M3' | 'M4' | 'M5' | 'M6';
  name: string;
  activeLayers: string;
  isolatesEffect: string;
  status: OperationalExecStatus;
}

export const VALIDATION_M0_M6_CONFIGS: ValidationTierM0M6[] = [
  {
    id: 'M0',
    name: 'M0 — Detector convencional (Baseline)',
    activeLayers: 'Escore/resíduo bruto sobre X sem camadas adicionais',
    isolatesEffect: 'Referência basal sem semântica, mediação ou tratamento causal.',
    status: 'NÃO_PROCESSADO',
  },
  {
    id: 'M1',
    name: 'M1 — Semântica & qualidade',
    activeLayers: 'M0 + contrato d, unidades homogêneas, NULL ≠ 0, chaves válidas',
    isolatesEffect: 'Redução de alertas oriundos de duplicidade, coerção e unidades mistas.',
    status: 'NÃO_PROCESSADO',
  },
  {
    id: 'M2',
    name: 'M2 — Mediação fenomenológica (M_t)',
    activeLayers: 'M1 + reconstrução instrumental, institucional e defasagens',
    isolatesEffect: 'Separação de artefatos de registro/instrumento frente ao fenômeno F_t.',
    status: 'NÃO_PROCESSADO',
  },
  {
    id: 'M3',
    name: 'M3 — Contexto & transformação temporal',
    activeLayers: 'M2 + regimes, sazonalidade, composição e checklist clínico (delirium/sedação/fragilidade)',
    isolatesEffect: 'Controle de alertas falsos por mudança estrutural ou condição contextual legítima.',
    status: 'NÃO_PROCESSADO',
  },
  {
    id: 'M4',
    name: 'M4 — Ajuste observável (DAG + Z)',
    activeLayers: 'M3 + padronização, pareamento, propensão, IPW/AIPW sobre conjunto válido',
    isolatesEffect: 'Mitigação de confundimento observável mantendo positividade.',
    status: 'NÃO_PROCESSADO',
  },
  {
    id: 'M5',
    name: 'M5 — Latentes & hipóteses concorrentes (U)',
    activeLayers: 'M4 + instrumentos, proxies, controles negativos e análise de sensibilidade',
    isolatesEffect: 'Avaliação da robustez frente a confundimento não mensurado.',
    status: 'NÃO_PROCESSADO',
  },
  {
    id: 'M6',
    name: 'M6 — Completo com sensibilidade, 8D e abstenção',
    activeLayers: 'M5 + curva C(τ), minimax, abstenção seletiva Q, vetor 8D e refutação',
    isolatesEffect: 'Ganho global calibrado por custo/cobertura sob revisão humana.',
    status: 'NÃO_PROCESSADO',
  },
];

// ---------------------------------------------------------------------------
// Matriz Bidirecional Completa da Consolidação Parte II (Rastreabilidade)
// ---------------------------------------------------------------------------

export interface Part2CoverageMatrixRow {
  id: string;
  part2Ref: string;
  topic: string;
  routeOrTab: string;
  component: string;
  logicFunction: string;
  testRef: string;
  statusExecucao: MatrixExecStatus;
  gapNote: string;
}

export const PART2_COVERAGE_MATRIX: Part2CoverageMatrixRow[] = [
  {
    id: 'P2-01',
    part2Ref: 'Parte II §1 · Apêndice §§1–2 · A §10',
    topic: 'Objeto, auditoria, SHA-256 (29.013 B, 7.157 B, 7.674 B) e 526 págs. PDF',
    routeOrTab: '#clinamen (Visão Consolidada & Auditoria)',
    component: 'ClinamenSection.tsx + ClinamenAblationAndAudit.tsx',
    logicFunction: 'CONSOLIDATION_CORPUS_HASHES + PDF_EXTRACTION_AUDIT_526',
    testRef: 'clinamenConsolidation.test.ts (P2 hashes & 526 pgs)',
    statusExecucao: 'testada',
    gapNote: 'Auditorias históricas preservadas sem reabertura automática dos PDFs.',
  },
  {
    id: 'P2-02',
    part2Ref: 'Parte II §§2–3 · Apêndice §§3–4',
    topic: 'Duas cadeias, 6 livros, F_{t+1}/X_t, δ e 4 tipos de indeterminação',
    routeOrTab: '#clinamen-foundation',
    component: 'ClinamenFoundationAndModel.tsx',
    logicFunction: 'simulateTwoEquationSystem + evaluateAnalyticClinamen + evaluateTrainTestResidualsMad',
    testRef: 'clinamenFormalization.test.ts + clinamenConsolidation.test.ts',
    statusExecucao: 'testada',
    gapNote: 'Decomposição aditiva do resíduo não identifica F/M/U automaticamente.',
  },
  {
    id: 'P2-03',
    part2Ref: 'Parte II §4 · Apêndice §5',
    topic: 'Pluralidade H_E editável e contramodelos A e B (efeitos 1 e 0)',
    routeOrTab: '#clinamen-foundation',
    component: 'ClinamenFoundationAndModel.tsx',
    logicFunction: 'evaluateCountermodels + evaluateHypothesisLedger',
    testRef: 'clinamenConsolidation.test.ts (contramodelos 1 vs 0)',
    statusExecucao: 'testada',
    gapNote: 'Compatibilidade observacional com dados não prova causa.',
  },
  {
    id: 'P2-04',
    part2Ref: 'Parte II §5',
    topic: '8 referências históricas (Li et al. vs Wang et al. CausalTAD distintos) & contraste',
    routeOrTab: '#clinamen-ablation',
    component: 'ClinamenAblationAndAudit.tsx',
    logicFunction: 'CONSOLIDATION_EXTERNAL_REFS_8',
    testRef: 'clinamenConsolidation.test.ts (8 refs & alerta homônimo CausalTAD)',
    statusExecucao: 'documental',
    gapNote: 'Registros documentais históricos não verificados ao vivo.',
  },
  {
    id: 'P2-05',
    part2Ref: 'Parte II §6 · §7.1',
    topic: '5 camadas, contrato de 12 atributos, privacidade/minimização e RAW/NULL ≠ 0',
    routeOrTab: '#clinamen-foundation',
    component: 'ClinamenFoundationAndModel.tsx',
    logicFunction: 'DEFAULT_CONTRACT_12 + validateDataRecord6Attr + parseAndAuditCsvTable',
    testRef: 'clinamenConsolidation.test.ts (12 atributos, importador inválido, unidades)',
    statusExecucao: 'testada',
    gapNote: 'Microdados externos reais não acoplados nesta compilação.',
  },
  {
    id: 'P2-06',
    part2Ref: 'Parte II §§7.2–7.3',
    topic: 'DAG editável (ciclos, colisores K, mediadores M), padronização, IPW/AIPW & métodos NÃO_PROCESSADO',
    routeOrTab: '#clinamen-foundation',
    component: 'ClinamenFoundationAndModel.tsx',
    logicFunction: 'evaluateEditableDag + evaluateStandardizationATE + evaluateIpwEstimator + evaluateAipwEstimator',
    testRef: 'clinamenConsolidation.test.ts (DAG ciclo/colisor/mediador, positividade)',
    statusExecucao: 'testada',
    gapNote: 'VI, efeitos fixos, proxies, controles negativos e deep causal permanecem NÃO_PROCESSADO.',
  },
  {
    id: 'P2-07',
    part2Ref: 'Parte II §§7.4–7.5',
    topic: 'Regularidade, MAD=0, comparador S0 vs S1, E-value (bloqueado p/ AUC/δ) & contexto clínico',
    routeOrTab: '#clinamen-anomalies + #clinamen-foundation',
    component: 'ClinamenAnomaliesAndMethods.tsx + ClinamenCurveAndDimensions.tsx',
    logicFunction: 'compareDetectorsS0S1 + evaluateEValueForMetric + DETECTOR_CANDIDATE_METHODS_CATALOG',
    testRef: 'clinamenConsolidation.test.ts (S0 vs S1 bloqueio escala, E-value AUC bloqueado)',
    statusExecucao: 'testada',
    gapNote: 'Isolation Forest, LOF e autoencoders apenas catalogados (NÃO_PROCESSADO).',
  },
  {
    id: 'P2-08',
    part2Ref: 'Parte II §8 · Apêndice §§6–8 · A §§4–7',
    topic: 'Curva empírica, quadrática 0,2436, 11 pontos comparativos, R(τ), C_q, 9/22, abstenção Q e 8D',
    routeOrTab: '#clinamen-curve',
    component: 'ClinamenCurveAndDimensions.tsx',
    logicFunction: 'evaluateComparativeCurve11 + evaluateGeneralizedQuadraticRisk + evaluateSensitivitySurface + evaluateConfusionDimensions8',
    testRef: 'clinamenConsolidation.test.ts (11 pts, minimax 9/22, Q=0, λ=0, C_q)',
    statusExecucao: 'testada',
    gapNote: 'Curvas quadrática e de 11 pontos são estritamente sintéticas.',
  },
  {
    id: 'P2-09',
    part2Ref: 'Parte II §9 · Apêndice §9',
    topic: 'Protocolo reversível em 20 etapas, estados, bloqueio localizado e reversão de versão',
    routeOrTab: '#clinamen-workflow',
    component: 'ClinamenWorkflowTenStages.tsx',
    logicFunction: 'createInitialClinamen20Workflow + updateClinamen20Stage + revertClinamen20Workflow',
    testRef: 'clinamenConsolidation.test.ts (20 etapas, bloqueio localizado, reversão)',
    statusExecucao: 'testada',
    gapNote: 'Persistência local em navegador sem servidor externo.',
  },
  {
    id: 'P2-10',
    part2Ref: 'Parte II §10 · Apêndice §11',
    topic: 'PICS (70,26622063011823%), dor 8→3 (resíduo 3), hipóteses & 7 domínios',
    routeOrTab: '#clinamen-pics',
    component: 'ClinamenPicsAndDomains.tsx',
    logicFunction: 'evaluatePicsSeries + evaluatePainResidualExample',
    testRef: 'clinamenConsolidation.test.ts (70,26622063011823%, dor resíduo 3)',
    statusExecucao: 'testada',
    gapNote: 'Totais transcritos sem revalidação administrativa no SIASUS/MS.',
  },
  {
    id: 'P2-11',
    part2Ref: 'Parte II §11 · §12',
    topic: 'Bancada M0–M6, métricas completas, recuperação causal simulada separada & refutação',
    routeOrTab: '#clinamen-ablation',
    component: 'ClinamenAblationAndAudit.tsx',
    logicFunction: 'evaluateSimulatedCausalRecovery + evaluateValidationBenchM0M6 + checkSplitLeakage',
    testRef: 'clinamenConsolidation.test.ts (M0-M6 NÃO_PROCESSADO, vazamento, simulação)',
    statusExecucao: 'testada',
    gapNote: 'Validação empírica M0–M6 permanece NÃO_PROCESSADO / pendente de microdados reais.',
  },
  {
    id: 'P2-12',
    part2Ref: 'Parte II §12 · Apêndice §14',
    topic: 'Síntese final e travas HUMAN_REVIEW_REQUIRED (novidade/eficácia NÃO_VERIFICADAS)',
    routeOrTab: '#clinamen',
    component: 'ClinamenSection.tsx + exportAndSecurity.ts',
    logicFunction: 'CONSOLIDATION_PART2_HEADER + serializeClinamenJsonExport',
    testRef: 'exportAndSecurity.test.ts + clinamenConsolidation.test.ts',
    statusExecucao: 'pendente',
    gapNote: 'Aguardando revisão humana externa e dados empíricos independentes.',
  },
];
