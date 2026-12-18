/**
 * LVCRETIVS — Dados de Auditoria, Inventário Verificado dos 7 Arquivos, Claims Ledger, Glossário e Trilha de Leitura
 * Governança: TRUTHMODE OCKHAM EPISTÊMICO v3.0.
 */

import type { EpistemicState, OperationalStatus } from '../math/causalDagAndGate';

export interface WorkspaceFileRecord {
  id: string;
  originalName: string;
  workspaceFilename: string;
  bytes: number;
  lines: number;
  sha256: string;
  readingLevel: string;
  status: OperationalStatus;
  role: string;
}

export const WORKSPACE_FILES_INVENTORY: WorkspaceFileRecord[] = [
  {
    id: 'F01',
    originalName: 'CONFUNDIMENTO_POLITICAS_PUBLICAS.md',
    workspaceFilename: 'CONFUNDIMENTO_POLITICAS_PUBLICAS_ca8843e8.md',
    bytes: 28882,
    lines: 533,
    sha256: 'ca8843e820b0b136f9931913d259d728d3f878dd5915a631053d46d229a649a5',
    readingLevel: 'Leitura integral executada (533 linhas)',
    status: 'PROCESSADO',
    role: 'Tese condicionada sobre confundimento causal, contramodelo, Simpson, ICER/NMB e protocolo de 12 pontos',
  },
  {
    id: 'F02',
    originalName: 'LVCRETIVS_consolidacao_ampliada.md',
    workspaceFilename: 'LVCRETIVS_consolidacao_ampliada_f8c05340.md',
    bytes: 44099,
    lines: 325,
    sha256: 'f8c0534054aaf85bf889358c776e7f80d938161a8c04e44016f91290c5689eda',
    readingLevel: 'Leitura integral executada (325 linhas)',
    status: 'PROCESSADO',
    role: 'Consolidação fenomenológico-causal em 5 camadas, 20 etapas, 10 categorias de anomalia e PICS',
  },
  {
    id: 'F03',
    originalName: 'LVCRETIVS_curva_de_confusao.md',
    workspaceFilename: 'LVCRETIVS_curva_de_confusao_dec1b42a.md',
    bytes: 7157,
    lines: 68,
    sha256: 'dec1b42a629075d5f339eed35b3e1accf6c226027d580bb5fed0194fe69d8b50',
    readingLevel: 'Leitura integral executada (68 linhas)',
    status: 'PROCESSADO',
    role: 'Modelo quadrático C(τ)=0,42(1−τ)²+0,58τ², ponderação de custos e vetor de 8 dimensões',
  },
  {
    id: 'F04',
    originalName: 'LVCRETIVS_formalizacao_cientifica.md',
    workspaceFilename: 'LVCRETIVS_formalizacao_cientifica_d935b14d.md',
    bytes: 45267,
    lines: 494,
    sha256: 'd935b14dd1e68e246011f64c6f5467d96d8c3c8ee3ffada07a0ab03fc37a6cc2',
    readingLevel: 'Leitura integral executada (494 linhas)',
    status: 'PROCESSADO',
    role: 'Formalização matemática (F_t, X_t, MAD, Mahalanobis, CUSUM, IPW/AIPW, superfície λ, abstenção, PICS)',
  },
  {
    id: 'F05',
    originalName: 'LVCRETIVS_metodo_fenomenologico_preliminar.md',
    workspaceFilename: 'LVCRETIVS_metodo_fenomenologico_preliminar_ebc7ba37.md',
    bytes: 7674,
    lines: 57,
    sha256: 'ebc7ba37a3bd359e3688d8119f0c66ebde75a746feef76448744a7d7de6864a8',
    readingLevel: 'Leitura integral executada (57 linhas)',
    status: 'PROCESSADO',
    role: 'Documento preliminar com prioridades bibliográficas P1–P6 e desenho inicial em 10 etapas',
  },
  {
    id: 'F06',
    originalName: 'Lucrecio_De_Rerum_Natura.md',
    workspaceFilename: 'Lucrecio_De_Rerum_Natura_88780438.md',
    bytes: 923983,
    lines: 18287,
    sha256: '88780438a7821b4b6084c4eb9961dc4098faa547514a979776640be70c540c83',
    readingLevel: 'Parte I integral (L1–L730) + registro de cobertura (L18230–L18287) + âncoras latinas selecionadas; corpus completo em disco',
    status: 'PROCESSAMENTO_INCOMPLETO',
    role: 'Extração técnica dos 6 livros (101 tópicos temáticos) e testemunho bilíngue Bosch 1976 (Valentí Fiol)',
  },
  {
    id: 'F07',
    originalName: 'RELATORIO_LUCRECIO_PRAMANA_5_1.md',
    workspaceFilename: 'RELATORIO_LUCRECIO_PRAMANA_5_1_7971e11c.md',
    bytes: 2272835,
    lines: 37131,
    sha256: '7971e11cdd8cd124f75d746bf0905b97388b9a0c58c4fa64573cfbe13ceac2d5',
    readingLevel: 'Seções 1–14 + Apêndice Técnico I (L1–L1090) lidas; apêndice de transcrição integral não lido palavra por palavra',
    status: 'PROCESSAMENTO_INCOMPLETO',
    role: 'Relatório técnico ampliado com Metamatriz 101, cálculos R01–R15, Claims C01–C12 e Auditoria A–L',
  },
];

export interface ClaimLedgerEntry {
  id: string;
  statement: string;
  state: EpistemicState;
  genealogy: string;
  support: string;
  falsifierOrStatus: string;
}

export const CLAIM_LEDGER_ENTRIES: ClaimLedgerEntry[] = [
  { id: 'C01', statement: 'O documento A01 contém exatamente 101 tópicos temáticos distribuídos pelos seis livros (I:14, II:13, III:14, IV:18, V:23, VI:19).', state: 'OBSERVADO', genealogy: '[O] + [T]', support: 'Cabeçalhos e matriz observados em Lucrecio_De_Rerum_Natura.md L33–L710 e Relatório §12.', falsifierOrStatus: 'Ausência ou duplicata de cabeçalho na sequência I.01–VI.19.' },
  { id: 'C02', statement: 'Os arquivos de transcrição e extração do poema compartilham linhagem comum e não contam como fontes históricas independentes.', state: 'CALCULADO', genealogy: '[T]', support: 'Confronto byte a byte documentado no relatório §13.1.', falsifierOrStatus: 'Demonstração de independência textual de manuscrito.' },
  { id: 'C03', statement: 'As 49 páginas do PDF anterior alinham-se ao registro após normalização de espaços em branco.', state: 'CALCULADO', genealogy: '[T]', support: 'Comparação registrada no relatório §13.1 e §14.1.', falsifierOrStatus: 'Página divergente após normalização.' },
  { id: 'C04', statement: 'A distinção lucreciana entre impressão sensível e opinatus animi autoriza analogia operacional com dado bruto vs. inferência.', state: 'OBSERVADO', genealogy: '[O] + [A]', support: 'DRN IV.353–465 (IV.05–IV.06); contexto em H01, H02 e H03.', falsifierOrStatus: 'Leitura textual que elimine tal distinção (restrita como analogia, não identidade).' },
  { id: 'C05', statement: 'A regra da pluralidade de causas (DRN V.526 e VI.704) é análoga à não identificação sob equivalência observacional.', state: 'OBSERVADO', genealogy: '[O] + [A/T]', support: 'DRN V.526–533, VI.703–711; contramodelos de Bernoulli e DAGs (Cap. 4).', falsifierOrStatus: 'Evidência discriminante ou intervenção que identifique mecanismo único.' },
  { id: 'C06', statement: 'No modelo sintético da torre com p=0,5 e K(R|Q)=0,8, a informação mútua é I(X;Y) ≈ 0,108032 bit.', state: 'CALCULADO', genealogy: '[T]', support: 'Motor matemático puro verificado por testes unitários locais (R01).', falsifierOrStatus: 'Divergência numérica sob recomputação conjunta.' },
  { id: 'C07', statement: 'Valorações bivalentes refutam inferências causais/lógicas por inversão ou falha de condição auxiliar (R02_L1–L4).', state: 'CALCULADO', genealogy: '[T]', support: 'Tabela verdade exaustiva e contramodelos explícitos.', falsifierOrStatus: 'Valoração omitida ou erro de tabela verdade.' },
  { id: 'C08', statement: 'Os cálculos sintéticos de dedup, OLS, Simpson, ATT, E-value, ICER, curva quadrática, abstenção e PICS (70,27%) fecham sob entradas declaradas.', state: 'CALCULADO', genealogy: '[T]', support: 'Suíte determinística verificada em lvcretivsMath.test.ts.', falsifierOrStatus: 'Inconsistência algébrica ou divisão por zero não bloqueada.' },
  { id: 'C09', statement: 'O uso prático do método LVCRETIVS completo (M6) melhora a precisão e reduz erros em avaliações reais frente a M0.', state: 'NÃO_VERIFICADO', genealogy: '[A/T]', support: 'Desenho prospectivo definido no Cap. 7 (§M0–M6); nenhum ensaio em campo executado.', falsifierOrStatus: 'Risco seletivo igual ou pior sob mesma cobertura em estudo independente.' },
  { id: 'C10', statement: 'Lucrécio teria formulado matemática estatística, teoria da informação de Shannon ou inferência causal formal.', state: 'INSUFICIENTE', genealogy: '[H]', support: 'Bloqueado pela governança genealógica [O] ≠ [T] e pela crítica H07 (Bennett).', falsifierOrStatus: 'Exigiria evidência documental histórica independente (refutado/bloqueado).' },
  { id: 'C11', statement: 'Todos os 14.373 sublinks externos citados nos catálogos foram lidos e auditados integralmente.', state: 'NÃO_VERIFICADO', genealogy: '[T]', support: 'Relatório §13.2 registra apenas abertura parcial de raízes selecionadas.', falsifierOrStatus: 'Inventário de links não visitados demonstra incompletude.' },
  { id: 'C12', statement: 'Esta aplicação substitui edição filológica crítica ou parecer técnico oficial para decisão clínica/pública.', state: 'INSUFICIENTE', genealogy: '[T]', support: 'Regime explícito PROCESSAMENTO_INCOMPLETO; sem validação empírica nem revisão humana externa.', falsifierOrStatus: 'Bloqueado para uso decisório direto sem revisão humana independente.' },
];

export interface AccessRecordSummary {
  id: string;
  target: string;
  accessStatus: 'ABERTA_PARCIAL' | 'LOCAL' | 'INACESSÍVEL';
  locator: string;
  scopeNote: string;
}

export const ACCESS_RECORDS_SUMMARY: AccessRecordSummary[] = [
  { id: 'A01–F06', target: 'Corpus local Lucrecio_De_Rerum_Natura_88780438.md', accessStatus: 'LOCAL', locator: '923.983 B · L1–730 + âncoras latinas', scopeNote: 'Leitura semântica integral da Parte I (101 resumos) e verificação de versos latinos-chave.' },
  { id: 'F01–F05, F07', target: 'Cinco arquivos metodológicos + Relatório Pramana 5.1', accessStatus: 'LOCAL', locator: 'Workspace /public/assets/aistudio/', scopeNote: 'Todos os 7 arquivos verificados por SHA-256 em disco.' },
  { id: 'H01', target: 'Stanford Encyclopedia of Philosophy — Lucretius', accessStatus: 'ABERTA_PARCIAL', locator: 'plato.stanford.edu/entries/lucretius/', scopeNote: 'Contexto doutrinário; não leitura integral de bibliografia secundária.' },
  { id: 'H02', target: 'Stanford Encyclopedia of Philosophy — Epicurus', accessStatus: 'ABERTA_PARCIAL', locator: 'plato.stanford.edu/entries/epicurus/', scopeNote: 'Apoio ao método das explicações múltiplas.' },
  { id: 'H06', target: 'W3C PROV-DM (The PROV Data Model)', accessStatus: 'ABERTA_PARCIAL', locator: 'w3.org/TR/prov-dm/', scopeNote: 'Modelo Entity–Activity–Agent de proveniência.' },
  { id: 'H07', target: 'Bennett (2022) — Lucretius, Strong Misreading and Whig History', accessStatus: 'ABERTA_PARCIAL', locator: 'parrhesia 35 · pp. 119–151', scopeNote: 'Controle crítico anti-anacronismo histórico.' },
  { id: 'H08', target: 'Claude Shannon (1948) — Mathematical Theory of Communication', accessStatus: 'ABERTA_PARCIAL', locator: 'Trecho introdutório L0–L35', scopeNote: 'Separação sintaxe vs. semântica e entropia condicional.' },
  { id: 'W018–W022', target: 'NIST DLMF Chapter 3 (Numerical Methods)', accessStatus: 'ABERTA_PARCIAL', locator: 'dlmf.nist.gov/3.1, 3.4, 3.5', scopeNote: 'Medidas de erro, diferenciação e quadratura.' },
  { id: 'W054, W095, W099', target: 'NIST EDA Handbook / DoWhy / The Turing Way', accessStatus: 'ABERTA_PARCIAL', locator: 'Subpáginas introdutórias inventariadas', scopeNote: 'Referenciais de método; código remoto não executado.' },
  { id: 'H05, H09', target: 'ISKO DIKW / Philosant 3019', accessStatus: 'INACESSÍVEL', locator: 'Falha / intermediação sem conteúdo', scopeNote: 'Nenhum apoio utilizado a partir destas rotas.' },
];

export interface AuditRow {
  code: string;
  dimension: string;
  verifiedPointer: string;
  materialGap: string;
}

export const AUDITORIA_A_L: AuditRow[] = [
  { code: 'A', dimension: 'Identidade e contrato', verifiedPointer: 'Cap. 0, Cap. 3 e 7 arquivos locais com SHA-256 exato', materialGap: 'Edição crítica integral em papel e imagens do PDF (607 p.) não inspecionadas' },
  { code: 'B', dimension: 'Fontes e prova de acesso', verifiedPointer: 'Inventário de 7 arquivos locais e registro H01–H09 / W001–W106', materialGap: 'Links inventariados não equivalem a leitura exaustiva dos destinos externos' },
  { code: 'C', dimension: 'Tempo e versionamento', verifiedPointer: 'Data de referência 16–18/12/2026; timestamps de evento/recepção/processo separados', materialGap: 'Repositórios web externos não possuem commit SHA congelado universalmente' },
  { code: 'D', dimension: 'Dados e granularidade', verifiedPointer: 'Fixtures sintéticos (R03, Simpson, Torre) + série documental PICS 2022–2024', materialGap: 'Nenhuma amostra populacional real auditada fora da série agregada PICS' },
  { code: 'E', dimension: 'Método inferencial', verifiedPointer: 'DAGs, potencial, contramodelo, OVB, 11 métodos causais e protocolo em 20 etapas', materialGap: 'Aplicação empírica em política pública real ainda NÃO_PROCESSADA' },
  { code: 'F', dimension: 'Computação local', verifiedPointer: 'Módulos TypeScript puros verificados por suíte determinística (node:test)', materialGap: 'Sem solver formal externo (Lean/Coq) para funções transcendentes' },
  { code: 'G', dimension: 'Confronto de fontes', verifiedPointer: 'Separação de linhagem documental (C02) e crítica anti-anacronismo (H07)', materialGap: 'Ausência de revisão sistemática exaustiva da bibliografia internacional' },
  { code: 'H', dimension: 'Falseabilidade', verifiedPointer: 'Falseadores explícitos por claim (C01–C12) e desenho M0–M6', materialGap: 'Ensaio prospectivo de eficácia (C09) permanece NÃO_VERIFICADO' },
  { code: 'I', dimension: 'Interpretação e genealogia', verifiedPointer: 'Distinção estrita dos 4 estratos ([O], [H], [C], [A/T]) em todo o texto', materialGap: 'Revisão interna automatizada/assistida sem júri filológico externo' },
  { code: 'J', dimension: 'Redação e fórmulas', verifiedPointer: '101 tópicos mapeados, fórmulas KaTeX locais e tabelas acessíveis', materialGap: 'Inspeção visual das páginas originais do fac-símile espanhol não executada' },
  { code: 'K', dimension: 'Regras TRUTHMODE OCKHAM', verifiedPointer: 'Estados fechados, bloqueio de NaN/divisão por zero e proteção CSV anti-fórmula', materialGap: 'Certificação global intencionalmente bloqueada (PROCESSAMENTO_INCOMPLETO)' },
  { code: 'L', dimension: 'Segurança e privacidade', verifiedPointer: 'Aplicação 100% estática local; corpus bruto privado; Gemini desativado sem chave', materialGap: 'Importação local de CSV opera apenas em memória do navegador sem persistência remota' },
];

export const ISSUE_CODES_CATALOG = [
  { code: 'PROCESSAMENTO_INCOMPLETO', severity: 'Informativo Estrutural', meaning: 'Corpus bilingue de 18 mil linhas e sublinks externos lidos seletivamente, não palavra por palavra.' },
  { code: 'SOURCE_INDEPENDENCE_UNVERIFIED', severity: 'Atenção', meaning: 'Documentos do mesmo tronco não são somados como corroboração independente.' },
  { code: 'FALSIFIER_SEARCH_NOT_RUN', severity: 'Bloqueio C09', meaning: 'Avaliação empírica comparativa M0–M6 em campo ainda não executada.' },
  { code: 'OCK_HISTORICAL_ANACHRONISM', severity: 'Controlado por Genealogia', meaning: 'Risco de atribuir formalismo moderno a Lucrécio mitigado pela separação [O] vs. [A/T].' },
  { code: 'HUMAN_REVIEW_REQUIRED', severity: 'Obrigatório', meaning: 'Qualquer decisão pública, clínica ou acadêmica exige validação e revisão humana independente.' },
];

export interface GlossaryTerm {
  term: string;
  category: 'Lucrécio [O]' | 'Causalidade [T]' | 'Dados & Shannon [T]' | 'Confusão & Ockham [A/T]';
  definition: string;
  restriction: string;
  deepLink: string;
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  { term: 'Primordia rerum / Semina rerum', category: 'Lucrécio [O]', definition: 'Corpos elementares indivisíveis e indestrutíveis no atomismo antigo de Lucrécio (DRN I.01).', restriction: 'Não equivale a bit, átomo químico moderno nem registro de tabela.', deepLink: '#livro-I' },
  { term: 'Inane (Vazio)', category: 'Lucrécio [O]', definition: 'Espaço desocupado e impalpável que permite o movimento e a variação de densidade (I.05).', restriction: 'Não define valor ausente (NULL), lacuna de coleta ou zero numérico.', deepLink: '#livro-I' },
  { term: 'Clinâmen', category: 'Lucrécio [O]', definition: 'Desvio mínimo de trajetória atômica sem lugar e tempo determinados (DRN II.216–293). Analogicamente, resíduo δ_i = X_i − X̂_i.', restriction: 'Clinâmen analítico não prova indeterminismo nem identifica confundidor.', deepLink: '#livro-II' },
  { term: 'Simulacra', category: 'Lucrécio [O]', definition: 'Películas sutis emitidas pelas superfícies dos objetos que alcançam os órgãos sensoriais (DRN IV.01).', restriction: 'Analogia com sinal/mediação; não equivale a pacote digital ou sensor eletrônico.', deepLink: '#livro-IV' },
  { term: 'Opinatus animi', category: 'Lucrécio [O]', definition: 'Juízo ou suposição acrescentada pelo espírito à impressão sensível imediata (DRN IV.465).', restriction: 'A confiabilidade da impressão não valida inferência causal apressada.', deepLink: '#cap-2' },
  { term: 'Pluris causas (Método das explicações múltiplas)', category: 'Lucrécio [O]', definition: 'Regra de manter todas as explicações naturais compatíveis quando a evidência não discrimina uma só (DRN V.526, VI.704).', restriction: 'Compatibilidade não implica exclusividade nem esgotamento de causas.', deepLink: '#livro-VI' },
  { term: 'Dado d = (v, s, t, u, p, c)', category: 'Dados & Shannon [T]', definition: 'Sêxtupla contratual: valor, significado, tempo, unidade, proveniência e contexto.', restriction: 'Mudar qualquer componente altera comparabilidade e semântica do indicador.', deepLink: '#cap-3' },
  { term: 'Informação Mútua I(X; Y)', category: 'Dados & Shannon [T]', definition: 'Redução de incerteza distribucional sobre X ao observar Y: H(X) − H(X|Y) em bits.', restriction: 'Não mede verdade semântica nem eficácia clínica.', deepLink: '#cap-3' },
  { term: 'Confundidor (Z ou U)', category: 'Causalidade [T]', definition: 'Causa comum anterior à exposição A e ao desfecho Y que abre caminho não causal de porta dos fundos.', restriction: 'Nem toda covariável é confundidor; ajustar mediador ou colisor produz viés.', deepLink: '#cap-4' },
  { term: 'Mediador (M) e Colisor (K)', category: 'Causalidade [T]', definition: 'M transmite parte do efeito (A → M → Y); K recebe setas de ambos (A → K ← Y).', restriction: 'Controlar M bloqueia efeito total; condicionar K abre associação espúria.', deepLink: '#lab-a' },
  { term: 'Paradoxo de Simpson', category: 'Causalidade [T]', definition: 'Inversão da direção de associação ao agregar estratos heterogêneos com composição desigual.', restriction: 'A decisão entre dado bruto e ajustado depende da estrutura causal (DAG), não da aritmética.', deepLink: '#lab-b' },
  { term: 'Curva de Confusão C(τ)', category: 'Confusão & Ockham [A/T]', definition: 'Taxa de erro classificatório (FP+FN)/N expressa em função do limiar de decisão τ.', restriction: 'Mede desacordo frente a uma referência; não quantifica viés causal B.', deepLink: '#lab-d' },
  { term: 'Abstenção Seletiva (Q vs. R_sel)', category: 'Confusão & Ockham [A/T]', definition: 'Opção de suspender conclusão quando suporte falha: mede-se cobertura Q e erro nos classificados R_sel.', restriction: 'Cobertura Q = 0 torna R_sel indefinido, não zero.', deepLink: '#lab-e' },
  { term: 'Parcimônia Condicional (Ockham)', category: 'Confusão & Ockham [A/T]', definition: 'Critério de desempate entre modelos que já demonstraram suficiência empírica e identificação.', restriction: 'Nunca autoriza cortar confundidores necessários para simplificar a narrativa.', deepLink: '#lab-k' },
];

export interface ReadingTrailStep {
  id: string;
  label: string;
  targetHash: string;
  minutesEstimate: string;
  purpose: string;
}

export const READING_TRAIL: ReadingTrailStep[] = [
  { id: 'trail-0', label: 'Cap. 0 · Tese e Governança', targetHash: '#cap-0', minutesEstimate: '5 min', purpose: 'Compreender a tese condicionada e os seis estados canônicos.' },
  { id: 'trail-1', label: 'Cap. 1 · Livros I–VI & 101 Tópicos', targetHash: '#cap-1', minutesEstimate: '10 min', purpose: 'Inspecionar os quatro estratos sem anacronismo.' },
  { id: 'trail-2', label: 'Cap. 2 · Terapêutica Epistêmica', targetHash: '#cap-2', minutesEstimate: '6 min', purpose: 'Separar erro de instrumento, viés cognitivo e confundimento.' },
  { id: 'trail-3', label: 'Cap. 3 · Dados e Shannon', targetHash: '#cap-3', minutesEstimate: '8 min', purpose: 'Explorar d=(v,s,t,u,p,c), joins, torre e cálculo exato.' },
  { id: 'trail-4', label: 'Cap. 4 · Causalidade e DAGs', targetHash: '#cap-4', minutesEstimate: '10 min', purpose: 'Dominar D_obs = ATT + B, contramodelos e 11 métodos.' },
  { id: 'trail-5', label: 'Cap. 5 · Curva de Confusão', targetHash: '#cap-5', minutesEstimate: '8 min', purpose: 'Analisar C(τ), superfície λ, MAD e abstenção.' },
  { id: 'trail-6', label: 'Cap. 6 · Políticas Públicas & PICS', targetHash: '#cap-6', minutesEstimate: '9 min', purpose: 'Estudar 5 setores, Simpson, ICER/NMB e PICS.' },
  { id: 'trail-7', label: 'Cap. 7 · 20 Etapas e Validação', targetHash: '#cap-7', minutesEstimate: '8 min', purpose: 'Revisar bloqueios localizados e ablações M0–M6.' },
  { id: 'trail-labs', label: 'Laboratórios Interativos (a–k)', targetHash: '#labs', minutesEstimate: '15 min', purpose: 'Simular contramodelos, curvas e testes determinísticos.' },
  { id: 'trail-audit', label: 'Auditoria, Ledger e Limites', targetHash: '#auditoria', minutesEstimate: '6 min', purpose: 'Verificar SHA-256, Claims C01–C12 e auditoria A–L.' },
];
