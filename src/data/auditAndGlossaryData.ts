/**
 * LVCRETIVS — Dados de Auditoria, Inventário Verificado dos 7 Arquivos, Claims Ledger, Glossário e Trilha de Leitura
 * Governança: TRUTHMODE OCKHAM EPISTÊMICO v3.0.
 */

import type { EpistemicState, OperationalStatus } from '../math/causalDagAndGate';

import { GENERATED_CORPUS_FILES } from './generatedCorpusManifest';
import { EXTENDED_CLAIM_LEDGER } from './coverageMatrixData';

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

export const WORKSPACE_FILES_INVENTORY: WorkspaceFileRecord[] = GENERATED_CORPUS_FILES.map((f) => ({
  id: f.id,
  originalName: f.originalName,
  workspaceFilename: f.privateFilename,
  bytes: f.bytes,
  lines: f.lines,
  sha256: f.sha256,
  readingLevel: f.readingLevel,
  status: f.status,
  role: f.role,
}));

export interface ClaimLedgerEntry {
  id: string;
  statement: string;
  state: EpistemicState;
  genealogy: string;
  support: string;
  falsifierOrStatus: string;
}

export const CLAIM_LEDGER_ENTRIES: ClaimLedgerEntry[] = EXTENDED_CLAIM_LEDGER.map((c) => ({
  id: c.id,
  statement: c.statement,
  state: c.state,
  genealogy: c.genealogy,
  support: c.support,
  falsifierOrStatus: c.falsifierOrStatus,
}));

export interface AccessRecordSummary {
  id: string;
  target: string;
  accessStatus: 'ABERTA_PARCIAL' | 'LOCAL' | 'INACESSÍVEL' | 'NÃO_ACESSADA';
  locator: string;
  scopeNote: string;
}

export const ACCESS_RECORDS_SUMMARY: AccessRecordSummary[] = [
  { id: 'A01–F06', target: 'Corpus local Lucrecio_De_Rerum_Natura.md (private_corpus/)', accessStatus: 'LOCAL', locator: '923.983 B · 18.286 linhas Markdown (não versos)', scopeNote: 'Estrutura indexada por script; Parte I (101 tópicos) e âncoras latinas curtas verificadas; texto espanhol sob direitos autorais não republicado.' },
  { id: 'F01–F05, F07', target: 'Cinco arquivos metodológicos + Relatório Pramana 5.1', accessStatus: 'LOCAL', locator: 'Diretório privado private_corpus/ (fora de public/ e dist/)', scopeNote: 'Todos os 7 arquivos validados em UTF-8 e SHA-256 por scripts/buildCorpusArtifacts.ts.' },
  { id: 'EXT-URLS', target: '14.861 URLs externas distintas (723 domínios) citadas em F01–F07', accessStatus: 'NÃO_ACESSADA', locator: 'Inventário agregado em generatedCorpusManifest.ts', scopeNote: 'URLs extraídas por script sem download nem verificação de conteúdo externo.' },
  { id: 'H01', target: 'Stanford Encyclopedia of Philosophy — Lucretius (citado em F07)', accessStatus: 'NÃO_ACESSADA', locator: 'plato.stanford.edu/entries/lucretius/', scopeNote: 'Referenciado em F07; não reaberto diretamente nesta execução local.' },
  { id: 'H02', target: 'Stanford Encyclopedia of Philosophy — Epicurus (citado em F07)', accessStatus: 'NÃO_ACESSADA', locator: 'plato.stanford.edu/entries/epicurus/', scopeNote: 'Referenciado em F07 para método das explicações múltiplas; não reaberto nesta execução.' },
  { id: 'H06', target: 'W3C PROV-DM (The PROV Data Model, citado em F07)', accessStatus: 'NÃO_ACESSADA', locator: 'w3.org/TR/prov-dm/', scopeNote: 'Referenciado em F07 para proveniência Entity–Activity–Agent; não reaberto nesta execução.' },
  { id: 'H07', target: 'Bennett (2022) — Lucretius, Strong Misreading and Whig History', accessStatus: 'NÃO_ACESSADA', locator: 'parrhesia 35 · pp. 119–151 (citado em F07)', scopeNote: 'Referenciado em F07 como controle crítico anti-anacronismo; não reaberto diretamente.' },
  { id: 'H05, H09', target: 'ISKO DIKW / Philosant 3019 (registrados em F07 como indisponíveis)', accessStatus: 'INACESSÍVEL', locator: 'Falha de acesso documentada em F07', scopeNote: 'Nenhum apoio utilizado a partir destas rotas.' },
];

export interface AuditRow {
  code: string;
  dimension: string;
  verifiedPointer: string;
  materialGap: string;
}

export const AUDITORIA_A_L: AuditRow[] = [
  { code: 'A', dimension: 'Identidade e contrato', verifiedPointer: 'Cap. 0, Cap. 3 e 7 arquivos em private_corpus/ com SHA-256 gerados por script', materialGap: 'Edição crítica integral em papel e imagens do PDF original não estão no workspace' },
  { code: 'B', dimension: 'Fontes e prova de acesso', verifiedPointer: 'Manifesto de 7 arquivos locais + inventário de 14.861 URLs distintas (0 acessadas)', materialGap: 'URLs externas inventariadas permanecem com status NÃO_ACESSADA' },
  { code: 'C', dimension: 'Tempo e versionamento', verifiedPointer: 'Data de referência 16–18/12/2026; timestamps de evento/recepção/processo separados', materialGap: 'Repositórios web externos não possuem commit SHA congelado universalmente' },
  { code: 'D', dimension: 'Dados e granularidade', verifiedPointer: 'Fixtures sintéticos (R03, Simpson, Torre) + série documental PICS 2022–2024', materialGap: 'Nenhuma amostra populacional real auditada fora da série agregada PICS' },
  { code: 'E', dimension: 'Método inferencial', verifiedPointer: 'DAGs (4 presets fixos com violações simultâneas), contramodelo, OVB, 11 métodos e 20 etapas', materialGap: 'Aplicação empírica em política pública real ainda NÃO_PROCESSADA; Lab (a) restrito a 4 presets fixos' },
  { code: 'F', dimension: 'Computação local', verifiedPointer: 'Módulos TypeScript puros verificados por node:test (incluindo estabilidade em pesos 1e200)', materialGap: 'Sem solver formal externo (Lean/Coq) para provas formais mecanizadas' },
  { code: 'G', dimension: 'Confronto de fontes', verifiedPointer: 'Prova de linhagem compartilhada F06⊂F07 (200/200 linhas amostradas) e controle anti-anacronismo', materialGap: 'Ausência de revisão sistemática exaustiva da bibliografia internacional' },
  { code: 'H', dimension: 'Falseabilidade', verifiedPointer: 'Claim Ledger expandido (C01–C18) com categoria, falseador/prova/testemunho e desenho M0–M6', materialGap: 'Ensaio prospectivo de eficácia (C09) e rechecagem do PDF de 49 p. (C03) permanecem NÃO_VERIFICADO' },
  { code: 'I', dimension: 'Interpretação e genealogia', verifiedPointer: 'Distinção estrita dos 4 estratos ([O], [H], [C], [A/T]) e bloqueio de anacronismo (C10)', materialGap: 'Revisão interna sem júri filológico externo independente' },
  { code: 'J', dimension: 'Redação e fórmulas', verifiedPointer: '101 tópicos mapeados, fórmulas KaTeX locais (trust: false) e exportação integral JSON/MD/CSV', materialGap: 'Inspeção visual do fac-símile espanhol original não executada' },
  { code: 'K', dimension: 'Regras TRUTHMODE OCKHAM', verifiedPointer: 'Portão estruturado com RAZOR_GATE comparativo, sem autopromoção de estado e sem selo global', materialGap: 'Certificação global intencionalmente bloqueada (PROCESSAMENTO_INCOMPLETO)' },
  { code: 'L', dimension: 'Segurança e privacidade', verifiedPointer: 'private_corpus/ excluído de public/ e dist/; Gemini desativado; KaTeX trust:false; CSV anti-fórmula', materialGap: 'Fontes Google carregam via rede (não é Offline-First); CSV local fica apenas na memória do navegador' },
];

export const ISSUE_CODES_CATALOG = [
  { code: 'PROCESSAMENTO_INCOMPLETO', severity: 'Informativo Estrutural', meaning: 'F06 (18.286 linhas Markdown, não versos) e F07 (37.130 linhas) indexados estruturalmente sem republicação autoral; 14.861 URLs externas não acessadas.' },
  { code: 'SOURCE_INDEPENDENCE_UNVERIFIED', severity: 'Atenção', meaning: 'F06 e F07 compartilham linhagem textual (200/200 linhas amostradas) e não contam como corroboração independente.' },
  { code: 'FALSIFIER_SEARCH_NOT_RUN', severity: 'Bloqueio C09', meaning: 'Avaliação empírica comparativa M0–M6 em políticas públicas reais ainda não executada.' },
  { code: 'OCK_HISTORICAL_ANACHRONISM', severity: 'Controlado por Genealogia', meaning: 'Risco de atribuir formalismo moderno a Lucrécio mitigado pela separação [O] vs. [A/T].' },
  { code: 'HUMAN_REVIEW_REQUIRED', severity: 'Obrigatório', meaning: 'Qualquer decisão pública, clínica, financeira ou jurídica exige validação e revisão humana independente.' },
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
