/**
 * AUTO-GERADO por scripts/buildCorpusArtifacts.ts a partir de /private_corpus.
 * Não editar manualmente — reexecutar: npx --yes tsx scripts/buildCorpusArtifacts.ts
 * Nenhum arquivo bruto do corpus privado é servido em /public ou /dist.
 */

import type { OperationalStatus } from '../math/causalDagAndGate';

export interface GeneratedCorpusFileRecord {
  id: string;
  originalName: string;
  privateFilename: string;
  bytes: number;
  lines: number;
  utf8Valid: boolean;
  sha256: string;
  headingCount: number;
  externalUrlOccurrences: number;
  distinctExternalUrls: number;
  copyrightRestricted: boolean;
  readingLevel: string;
  status: OperationalStatus;
  role: string;
}

export interface ExternalHostInventoryRecord {
  host: string;
  distinctUrls: number;
  occurrences: number;
  fileIds: string[];
  accessStatus: 'NÃO_ACESSADA';
}

export const CORPUS_INGESTION_METADATA = {
  generatorScript: 'scripts/buildCorpusArtifacts.ts',
  sourceDirectory: 'private_corpus/ (fora de public/ e excluído de dist/)',
  fileCount: 7,
  totalBytes: 3329897,
  totalMarkdownLines: 56888,
  allUtf8Valid: true,
  totalIndexedSections: 1010,
  totalExternalUrlOccurrences: 15650,
  totalDistinctExternalUrls: 14861,
  externalUrlsVerifiedByScript: 0,
  f06TopicHeadingMatches: 101,
  lineageCheckF06InF07SampledLines: 200,
  lineageCheckF06InF07MatchedLines: 200,
  lineageNote:
    'Linhas longas de F06 (Lucrecio_De_Rerum_Natura.md) ocorrem literalmente dentro de F07 (RELATORIO_LUCRECIO_PRAMANA_5_1.md), confirmando linhagem documental compartilhada (não contam como fontes independentes).',
  linesVsVersesNote:
    'As 18286 linhas de F06 são linhas de arquivo Markdown (incluindo cabeçalhos, espaços, metadados e colunas bilíngues), não 18 mil versos latinos (o De rerum natura possui cerca de 7.415 hexâmetros latinos em seis livros).',
} as const;

export const GENERATED_CORPUS_FILES: GeneratedCorpusFileRecord[] = [
  {
    "id": "F01",
    "originalName": "CONFUNDIMENTO_POLITICAS_PUBLICAS.md",
    "privateFilename": "CONFUNDIMENTO_POLITICAS_PUBLICAS_ca8843e8.md",
    "bytes": 28882,
    "lines": 532,
    "utf8Valid": true,
    "sha256": "ca8843e820b0b136f9931913d259d728d3f878dd5915a631053d46d229a649a5",
    "headingCount": 19,
    "externalUrlOccurrences": 417,
    "distinctExternalUrls": 415,
    "copyrightRestricted": false,
    "readingLevel": "Leitura estrutural e semântica integral via script e síntese editorial",
    "status": "PROCESSADO",
    "role": "Tese condicionada sobre confundimento causal, contramodelo, Simpson, ICER/NMB e protocolo de 12 pontos"
  },
  {
    "id": "F02",
    "originalName": "LVCRETIVS_consolidacao_ampliada.md",
    "privateFilename": "LVCRETIVS_consolidacao_ampliada_f8c05340.md",
    "bytes": 44099,
    "lines": 324,
    "utf8Valid": true,
    "sha256": "f8c0534054aaf85bf889358c776e7f80d938161a8c04e44016f91290c5689eda",
    "headingCount": 58,
    "externalUrlOccurrences": 11,
    "distinctExternalUrls": 10,
    "copyrightRestricted": false,
    "readingLevel": "Leitura estrutural e semântica integral via script e síntese editorial",
    "status": "PROCESSADO",
    "role": "Consolidação fenomenológico-causal em 5 camadas, 20 etapas, 10 categorias de anomalia e PICS"
  },
  {
    "id": "F03",
    "originalName": "LVCRETIVS_curva_de_confusao.md",
    "privateFilename": "LVCRETIVS_curva_de_confusao_dec1b42a.md",
    "bytes": 7157,
    "lines": 67,
    "utf8Valid": true,
    "sha256": "dec1b42a629075d5f339eed35b3e1accf6c226027d580bb5fed0194fe69d8b50",
    "headingCount": 11,
    "externalUrlOccurrences": 0,
    "distinctExternalUrls": 0,
    "copyrightRestricted": false,
    "readingLevel": "Leitura estrutural e semântica integral via script e síntese editorial",
    "status": "PROCESSADO",
    "role": "Modelo quadrático C(τ)=0,42(1−τ)²+0,58τ², ponderação de custos e vetor de 8 dimensões"
  },
  {
    "id": "F04",
    "originalName": "LVCRETIVS_formalizacao_cientifica.md",
    "privateFilename": "LVCRETIVS_formalizacao_cientifica_d935b14d.md",
    "bytes": 45267,
    "lines": 493,
    "utf8Valid": true,
    "sha256": "d935b14dd1e68e246011f64c6f5467d96d8c3c8ee3ffada07a0ab03fc37a6cc2",
    "headingCount": 14,
    "externalUrlOccurrences": 416,
    "distinctExternalUrls": 412,
    "copyrightRestricted": false,
    "readingLevel": "Leitura estrutural e semântica integral via script e síntese editorial",
    "status": "PROCESSADO",
    "role": "Formalização matemática (F_t, X_t, MAD, Mahalanobis, CUSUM, IPW/AIPW, superfície λ, abstenção, PICS)"
  },
  {
    "id": "F05",
    "originalName": "LVCRETIVS_metodo_fenomenologico_preliminar.md",
    "privateFilename": "LVCRETIVS_metodo_fenomenologico_preliminar_ebc7ba37.md",
    "bytes": 7674,
    "lines": 56,
    "utf8Valid": true,
    "sha256": "ebc7ba37a3bd359e3688d8119f0c66ebde75a746feef76448744a7d7de6864a8",
    "headingCount": 11,
    "externalUrlOccurrences": 3,
    "distinctExternalUrls": 3,
    "copyrightRestricted": false,
    "readingLevel": "Leitura estrutural e semântica integral via script e síntese editorial",
    "status": "PROCESSADO",
    "role": "Documento preliminar com prioridades bibliográficas P1–P6 e desenho inicial em 10 etapas"
  },
  {
    "id": "F06",
    "originalName": "Lucrecio_De_Rerum_Natura.md",
    "privateFilename": "Lucrecio_De_Rerum_Natura_88780438.md",
    "bytes": 923983,
    "lines": 18286,
    "utf8Valid": true,
    "sha256": "88780438a7821b4b6084c4eb9961dc4098faa547514a979776640be70c540c83",
    "headingCount": 376,
    "externalUrlOccurrences": 0,
    "distinctExternalUrls": 0,
    "copyrightRestricted": true,
    "readingLevel": "Indexação estrutural integral das linhas Markdown por script + leitura semântica da Parte I (101 tópicos) e âncoras latinas; transcrição bilíngue completa não reproduzida na interface por direitos autorais",
    "status": "PROCESSAMENTO_INCOMPLETO",
    "role": "Extração técnica dos 6 livros (101 tópicos temáticos) e testemunho bilíngue Bosch 1976 (Valentí Fiol)"
  },
  {
    "id": "F07",
    "originalName": "RELATORIO_LUCRECIO_PRAMANA_5_1.md",
    "privateFilename": "RELATORIO_LUCRECIO_PRAMANA_5_1_7971e11c.md",
    "bytes": 2272835,
    "lines": 37130,
    "utf8Valid": true,
    "sha256": "7971e11cdd8cd124f75d746bf0905b97388b9a0c58c4fa64573cfbe13ceac2d5",
    "headingCount": 521,
    "externalUrlOccurrences": 14803,
    "distinctExternalUrls": 14466,
    "copyrightRestricted": true,
    "readingLevel": "Indexação estrutural integral de cabeçalhos/URLs por script + leitura semântica das Seções 1–14 e Apêndice Técnico I; apêndice de transcrição espelhado de F06 excluído da republicação",
    "status": "PROCESSAMENTO_INCOMPLETO",
    "role": "Relatório técnico ampliado com Metamatriz 101, cálculos R01–R15, Claims C01–C12, Auditoria A–L e apêndice documental"
  }
];

export const GENERATED_EXTERNAL_HOSTS: ExternalHostInventoryRecord[] = [
  {
    "host": "dlmf.nist.gov",
    "distinctUrls": 3157,
    "occurrences": 3197,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "github.com",
    "distinctUrls": 2814,
    "occurrences": 3155,
    "fileIds": [
      "F01",
      "F04",
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "isa-afp.org",
    "distinctUrls": 1697,
    "occurrences": 1700,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "netlib.org",
    "distinctUrls": 884,
    "occurrences": 892,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.jmlr.org",
    "distinctUrls": 835,
    "occurrences": 838,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "docs.scipy.org",
    "distinctUrls": 725,
    "occurrences": 737,
    "fileIds": [
      "F01",
      "F04",
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "people.math.sc.edu",
    "distinctUrls": 477,
    "occurrences": 480,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "docs.sympy.org",
    "distinctUrls": 398,
    "occurrences": 409,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.openintro.org",
    "distinctUrls": 268,
    "occurrences": 275,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "math-comp.github.io",
    "distinctUrls": 259,
    "occurrences": 261,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.randomservices.org",
    "distinctUrls": 218,
    "occurrences": 220,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "leanprover-community.github.io",
    "distinctUrls": 208,
    "occurrences": 223,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "flintlib.org",
    "distinctUrls": 182,
    "occurrences": 185,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.statlect.com",
    "distinctUrls": 131,
    "occurrences": 137,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.itl.nist.gov",
    "distinctUrls": 125,
    "occurrences": 140,
    "fileIds": [
      "F01",
      "F04",
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.pywhy.org",
    "distinctUrls": 125,
    "occurrences": 130,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "cran.r-project.org",
    "distinctUrls": 103,
    "occurrences": 202,
    "fileIds": [
      "F01",
      "F04",
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "textbooks.aimath.org",
    "distinctUrls": 92,
    "occurrences": 98,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "probability4datascience.com",
    "distinctUrls": 70,
    "occurrences": 72,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "swcarpentry.github.io",
    "distinctUrls": 70,
    "occurrences": 83,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.jstatsoft.org",
    "distinctUrls": 62,
    "occurrences": 68,
    "fileIds": [
      "F01",
      "F04",
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "pydata-sphinx-theme.readthedocs.io",
    "distinctUrls": 55,
    "occurrences": 56,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.netlib.org",
    "distinctUrls": 55,
    "occurrences": 56,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "camo.githubusercontent.com",
    "distinctUrls": 54,
    "occurrences": 54,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "islp.readthedocs.io",
    "distinctUrls": 54,
    "occurrences": 58,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "avehtari.github.io",
    "distinctUrls": 52,
    "occurrences": 56,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "lectures.scientific-python.org",
    "distinctUrls": 45,
    "occurrences": 48,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.boost.org",
    "distinctUrls": 42,
    "occurrences": 45,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.jirka.org",
    "distinctUrls": 42,
    "occurrences": 48,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "book.the-turing-way.org",
    "distinctUrls": 37,
    "occurrences": 41,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.chebfun.org",
    "distinctUrls": 32,
    "occurrences": 35,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "inferentialthinking.com",
    "distinctUrls": 31,
    "occurrences": 40,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "datacarpentry.github.io",
    "distinctUrls": 30,
    "occurrences": 35,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "en.wikipedia.org",
    "distinctUrls": 28,
    "occurrences": 28,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "r.geocompx.org",
    "distinctUrls": 27,
    "occurrences": 28,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ds100.org",
    "distinctUrls": 26,
    "occurrences": 27,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "isabelle.in.tum.de",
    "distinctUrls": 26,
    "occurrences": 28,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "tobydriscoll.net",
    "distinctUrls": 25,
    "occurrences": 28,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.inference.org.uk",
    "distinctUrls": 25,
    "occurrences": 29,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "flocq.gitlabpages.inria.fr",
    "distinctUrls": 22,
    "occurrences": 24,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "people.math.wisc.edu",
    "distinctUrls": 22,
    "occurrences": 24,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "personal.math.ubc.ca",
    "distinctUrls": 21,
    "occurrences": 25,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "worldbank.github.io",
    "distinctUrls": 21,
    "occurrences": 22,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.ocw.mit.edu",
    "distinctUrls": 20,
    "occurrences": 22,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "math.mit.edu",
    "distinctUrls": 19,
    "occurrences": 21,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "doi.org",
    "distinctUrls": 18,
    "occurrences": 23,
    "fileIds": [
      "F01",
      "F02",
      "F04",
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "fncbook.com",
    "distinctUrls": 16,
    "occurrences": 20,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.linkedin.com",
    "distinctUrls": 16,
    "occurrences": 16,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "arxiv.org",
    "distinctUrls": 15,
    "occurrences": 21,
    "fileIds": [
      "F01",
      "F02",
      "F04",
      "F05",
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "immersivemath.com",
    "distinctUrls": 15,
    "occurrences": 18,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "web.stanford.edu",
    "distinctUrls": 15,
    "occurrences": 19,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.statlearning.com",
    "distinctUrls": 15,
    "occurrences": 17,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "docs.github.com",
    "distinctUrls": 13,
    "occurrences": 13,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "creativecommons.org",
    "distinctUrls": 12,
    "occurrences": 12,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "people.sc.fsu.edu",
    "distinctUrls": 12,
    "occurrences": 14,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "twitter.com",
    "distinctUrls": 12,
    "occurrences": 12,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.nist.gov",
    "distinctUrls": 12,
    "occurrences": 14,
    "fileIds": [
      "F01",
      "F04",
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "learn.mit.edu",
    "distinctUrls": 11,
    "occurrences": 11,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.amazon.com",
    "distinctUrls": 11,
    "occurrences": 11,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.cambridge.org",
    "distinctUrls": 11,
    "occurrences": 11,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.openmathlib.org",
    "distinctUrls": 11,
    "occurrences": 13,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "plato.stanford.edu",
    "distinctUrls": 10,
    "occurrences": 22,
    "fileIds": [
      "F01",
      "F02",
      "F04",
      "F05",
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "discrete.openmathbooks.org",
    "distinctUrls": 9,
    "occurrences": 10,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "mml-book.github.io",
    "distinctUrls": 9,
    "occurrences": 11,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.cs.cornell.edu",
    "distinctUrls": 9,
    "occurrences": 10,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.youtube.com",
    "distinctUrls": 9,
    "occurrences": 9,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.lulu.com",
    "distinctUrls": 8,
    "occurrences": 8,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "mystmd.org",
    "distinctUrls": 7,
    "occurrences": 7,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.cs.toronto.edu",
    "distinctUrls": 7,
    "occurrences": 8,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.shoup.net",
    "distinctUrls": 7,
    "occurrences": 8,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "pandas.pydata.org",
    "distinctUrls": 6,
    "occurrences": 6,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.acm.org",
    "distinctUrls": 6,
    "occurrences": 7,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "docs.python.org",
    "distinctUrls": 5,
    "occurrences": 5,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "geocompx.org",
    "distinctUrls": 5,
    "occurrences": 5,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "jupyterbook.org",
    "distinctUrls": 5,
    "occurrences": 5,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "medium.com",
    "distinctUrls": 5,
    "occurrences": 5,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ndownloader.figshare.com",
    "distinctUrls": 5,
    "occurrences": 5,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "numpy.org",
    "distinctUrls": 5,
    "occurrences": 5,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "web.archive.org",
    "distinctUrls": 5,
    "occurrences": 5,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.aims.ac.za",
    "distinctUrls": 5,
    "occurrences": 5,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.microsoft.com",
    "distinctUrls": 5,
    "occurrences": 5,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "mybinder.org",
    "distinctUrls": 4,
    "occurrences": 4,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "orcid.org",
    "distinctUrls": 4,
    "occurrences": 4,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "pypi.org",
    "distinctUrls": 4,
    "occurrences": 4,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "raw.githubusercontent.com",
    "distinctUrls": 4,
    "occurrences": 4,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.facebook.com",
    "distinctUrls": 4,
    "occurrences": 4,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.stat.columbia.edu",
    "distinctUrls": 4,
    "occurrences": 4,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.tandfonline.com",
    "distinctUrls": 4,
    "occurrences": 5,
    "fileIds": [
      "F01",
      "F04",
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.turing.ac.uk",
    "distinctUrls": 4,
    "occurrences": 4,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "aimath.org",
    "distinctUrls": 3,
    "occurrences": 4,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "bioconductor.org",
    "distinctUrls": 3,
    "occurrences": 6,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "carpentries.github.io",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "carpentries.org",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "carpentries.slack.com",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "courses.students.ubc.ca",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "epubs.siam.org",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "github.blog",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "icl.utk.edu",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "jupyter.org",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "learn.github.com",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "linkedin.com",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "mathworld.wolfram.com",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "matplotlib.org",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "nbviewer.jupyter.org",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "numfocus.org",
    "distinctUrls": 3,
    "occurrences": 6,
    "fileIds": [
      "F01",
      "F04",
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "oeis.org",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "proceedings.mlr.press",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "rocq-prover.org",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "statweb.stanford.edu",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "users.aalto.fi",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.anaconda.com",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.cs.cmu.edu",
    "distinctUrls": 3,
    "occurrences": 4,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.isko.org",
    "distinctUrls": 3,
    "occurrences": 4,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.math.ubc.ca",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.sagemath.org",
    "distinctUrls": 3,
    "occurrences": 4,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.sphinx-doc.org",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.stanford.edu",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.w3.org",
    "distinctUrls": 3,
    "occurrences": 4,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.zotero.org",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "youtube.com",
    "distinctUrls": 3,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "zenodo.org",
    "distinctUrls": 3,
    "occurrences": 4,
    "fileIds": [
      "F01",
      "F04",
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "allcontributors.org",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "bitbucket.org",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "bookdown.org",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "books.google.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "bsky.app",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "buttondown.email",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "code.visualstudio.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "codeload.github.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "codespaces.new",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "colab.research.google.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "cvxr.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "discord.gg",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "docs.google.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "docs.jupyter.org",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "dx.doi.org",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "fitelson.org",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "fosstodon.org",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "github.community",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "groups.google.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "hastie.su.domains",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "help.github.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "history.siam.org",
    "distinctUrls": 2,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "icl.cs.utk.edu",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ipython.org",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "jirilebl.github.io",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "joss.theoj.org",
    "distinctUrls": 2,
    "occurrences": 4,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "journals.openedition.org",
    "distinctUrls": 2,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "leanprover.zulipchat.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "link.springer.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "math.okstate.edu",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "mitocw.zendesk.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "mtm.ufsc.br",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "open.umn.edu",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "opensource.org",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "otexts.com",
    "distinctUrls": 2,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "parrhesiajournal.org",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "pradyunsg.me",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "projecteuclid.org",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "rafalab.dfci.harvard.edu",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "rafalab.github.io",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "rdrr.io",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "reference.wolfram.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "scipy.org",
    "distinctUrls": 2,
    "occurrences": 4,
    "fileIds": [
      "F01",
      "F04",
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "sites.google.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "software-carpentry.org",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "sourceforge.net",
    "distinctUrls": 2,
    "occurrences": 3,
    "fileIds": [
      "F01",
      "F04",
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "support.github.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "sympa.inria.fr",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.allbookstores.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.amstat.org",
    "distinctUrls": 2,
    "occurrences": 3,
    "fileIds": [
      "F01",
      "F04",
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.booksprice.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.commerce.gov",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.datacarpentry.org",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.edfinity.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.ee.ucla.edu",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.foastat.org",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.githubstatus.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.gnu.org",
    "distinctUrls": 2,
    "occurrences": 4,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.ime.unicamp.br",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.imperial.ac.uk",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.inferentialthinking.com",
    "distinctUrls": 2,
    "occurrences": 4,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.instagram.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.loria.fr",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.mathworks.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.mdpi.com",
    "distinctUrls": 2,
    "occurrences": 4,
    "fileIds": [
      "F01",
      "F02",
      "F04",
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.netlify.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.oecd.org",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F01"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.overleaf.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.r-project.org",
    "distinctUrls": 2,
    "occurrences": 5,
    "fileIds": [
      "F01",
      "F04",
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.routledge.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.seas.ucla.edu",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.worldbank.org",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "x.com",
    "distinctUrls": 2,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "abelsiqueira.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "accessibility.mit.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "achintyarao.in",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "aclanthology.org",
    "distinctUrls": 1,
    "occurrences": 3,
    "fileIds": [
      "F01",
      "F02",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "activecalculus.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "alexmorley.me",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "alexwlchan.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "amca01.wordpress.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "amzn.to",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "anaconda.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "anaconda.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "andreaczhang.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "andreasancheztapia.netlify.app",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "anicusan.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "anjackson.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "annabelelizabethwhipp.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "aphp.github.io",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "api.pageplace.de",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "appliedcombinatorics.org",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "arduin.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "aryanuwu.myportfolio.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "asmakacem.me",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "aspdenlab.weebly.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "aspiegler.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "asquera.de",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "bandism.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "barbaravreede.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "bast.fr",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "bayes.club",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "beckigreen.netlify.app",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "benkrikler.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "bit.ly",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "blogs.mathworks.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "bookstore.siam.org",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "bors.mathlib.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "brianoneil.netlify.app",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "brill.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "brndnlee.me",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "bsipocz.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "buymeacoffee.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "calculus.math.pitt.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "canvas.cornell.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "causalcoat.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "causalinference.gitlab.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ccmlab.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "centre-borelli.github.io",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "cghlewis.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "chandlerklein.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "chjh.nl",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "chrisdburr.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "chrisholdgraf.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "christopherlovell.co.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "class.stanford.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "cli.github.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "cltk.org",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "cms.csuglab.cornell.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "cocalc.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "codoa.ch",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "collinschwantes.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "coq.discourse.group",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "cradledincaricature.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "csd.utexas.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ctomlinson.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "cv.shearer.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "cvxopt.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "cvxpy.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "damtp.cam.ac.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "dannygarside.co.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "data.cdrc.ac.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "data.mlr.press",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "data8.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "datahub.berkeley.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "datalets.ch",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "dblana.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "dblp.uni-trier.de",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "denero.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "dept.stat.lsa.umich.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "devel.isa-afp.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "developercertificate.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "dhairya-agrawal.vercel.app",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "dilbert.engr.ucdavis.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "dimewiki.worldbank.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "discord.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "discuss.scientific-python.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "djvu.sourceforge.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "dl.lateralis.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "dmponline.dcc.ac.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "doaj.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "docs.cltk.org",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "docs.lean-lang.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "docs.pymc.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "docs.pytest.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "documents1.worldbank.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F01"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "dplyr.tidyverse.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "dprep-book.hannesdatta.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "dprep.hannesdatta.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "dpshelio.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "drive.google.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "edchalstrey.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "edfinity.co",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "edstem.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "egpbos.nl",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "emalliaraki.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "emdupre.me",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "emmyft.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "en.wikibooks.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "erambler.co.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "erictleung.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "espace.library.uq.edu.au",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "evelinag.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "fa.bianp.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "fable.tidyverts.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "faculty.washi",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "faculty.washington.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "feasts.tidyverts.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "federiconanni.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "figshare.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "flavio2018.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "foss4g.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "francescooper.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "geocompx.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "gertjan.dev",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ggplot2.tidyverse.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ggtime.tidyverts.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "giam.southernct.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "git-scm.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "git.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "github-pages.arc.ucl.ac.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "github.careers",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "githubuniverse.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "gitlab.gwdg.de",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "gitlab.inria.fr",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "gitter.im",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "giving.mit.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "gkiar.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "gmbernardoharrington.netlify.app",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "goodnewssandy.netlify.app",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "graphviz.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "greglusk.co",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "greglusk.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "greptilian.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "gretl.sourceforge.net",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "groups.csail.mit.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "growupboron.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "guillaume.melquiond.fr",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "guiomarniso.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "gurubase.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "hal.science",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "hanneoberman.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "hannesdatta.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "haoye.us",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "hdl.handle.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "herbsutter.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "hesim-dev.github.io",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "homepages.warwick.ac.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "hrcak.srce.hr",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "http.cs.berkeley.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "huixinng.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ia801502.us.archive.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ianhinder.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ideas.repec.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "iep.utm.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "imstat.org",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "inconsistentrecords.co.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "informathix.tuxfamily.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "informationcake.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "inria.hal.science",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "inwaves.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ipython.readthedocs.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "isi-web.org",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "itunes.apple.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "jakubnowosad.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "jamiejquinn.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "jeffe.cs.illinois.edu",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "jending.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "jerrydevos.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "jiblm.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "jigsaw.w3.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "jmlr.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "jmsallan.netlify.app",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "join.slack.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "journal.r-project.org",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "journals.ope",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "journals.plos.org",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "juliastats.org",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "julieta.aranc.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "jupyterlab.readthedocs.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "katehertweck.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "katrionagoldmann.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "kkmann.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "krrank.live",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "laboratoria.la",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "labrary.online",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "lacion.rbind.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "landing.runestone.academy",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "lean-lang.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "leanpub.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "lexicon.cnr.it",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "libguides.princeton.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "librarycarpentry.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "link.springer.com.libproxy.mit.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ljk.imag.fr",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "localhost",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "log.lateralis.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "lubridate.tidyverse.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "marcosellys.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "martinagvilas.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "mastodon.social",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "math-atlas.sourceforge.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "math.berkeley.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "math.libretexts.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "math.nist.gov",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "math.oscarlevin.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "math.univ-lyon1.fr",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "mathbook.pugetsound.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "mathinstitutes.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "mathworks.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "mayaandersongonzalez.hcommons.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "mbjoseph.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "mc-stan.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "mcmc-jags.sourceforge.io",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "mednche.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "melissawm.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "mentat.za.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "mhauru.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "mikey24-7.xyz",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "mitpress.mit.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ml-evs.science",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "mml-book.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "monumenta.ch",
    "distinctUrls": 1,
    "occurrences": 3,
    "fileIds": [
      "F01",
      "F02",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "mosorio.dev",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "networkx.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "nicolas.thiery.name",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "nl.linkedin.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "nolski.rocks",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "nordholmen.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "nordstrommath.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "npscience.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "nsf.gov",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "octave.org",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ocw.mit.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "odsc.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ohdsi.github.io",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "oieltd.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "opam.ocaml.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "openjournals.theoj.org",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "openlearning.mit.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "openlearninglibrary.mit.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "openwebwork.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "orionopenscience.podbean.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ornithos.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "otexts.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "outlook.office365.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "owainkenwayucl.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "p.ier.re",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "pabrod.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "pages.saclay.inria.fr",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "parrhesiajo",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "patricia-loto.netlify.app",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "pepy.tech",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "pergamos.lib.uoa.gr",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "philipdarke.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "pkg.robjhyndman.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "pkgs.rstudio.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "plato.stanfo",
    "distinctUrls": 1,
    "occurrences": 3,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "plausible.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "plotnine.readthedocs.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "posit.co",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ppintosilva.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "pranavmahajan25.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "pre-commit.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "pretextbook.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "publish.illinois.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "py-why.github.io",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "pydata.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "pygraphviz.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "pywhy.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "r-universe.dev",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "radifar.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "rainsworth.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ramanujan.math.trinity.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "readthedocs.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "realrichi3.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "remi-gau.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "research.colling.net.nz",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "research.ncl.ac.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "researchers.ms.unimelb.edu.au",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "reshamas.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "resolver.caltech.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "rgaiacs.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "rhian.rbind.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "richarddushime.netlify.app",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "richardhammack.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "richardjacton.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "rmarkdown.rstudio.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "rocq-prover.zulipchat.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "rohitmidha23.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ropensci.org",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "row1.ca",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "rplant.netlify.app",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "rpy2.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "rss.org.uk",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "rstudio.cloud",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "sadielbartholomew.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "sansonegroup.eng.ox.ac.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "saranjeetkaur.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "scholar.google.co.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "scholar.google.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "scikit-learn.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "scipy.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "scispace.co",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "scispace.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "sdruskat.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "seaborn.pydata.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "search.barnesandnoble.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "semopy.com",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "services.publishing.umich.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ses.library.usyd.edu.au",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "setuptools.readthedocs.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "shanidsajjatuz.is-a.dev",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "siam.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "sibasmarak.blogspot.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "sigmoid.social",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "simiode.qubeshub.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "simonduerr.eu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "sites.rutgers.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "skills.github.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "sksahu.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "slack-invite.carpentries.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "snastase.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "socialimpact.github.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "software.intel.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "sphinx-book-theme.readthedocs.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "sphinx-themes.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "spier.hu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "spot.colorado.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "squidfunk.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "sradicwebster.me",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "srishti-nema.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "stackoverflow.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "stanford.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "static1.squa",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "static1.squarespace.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "statistics.berkeley.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "stats.oarc.ucla.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "stefanjanssen.nl",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "steinhardt.nyu.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "sukhdeep-portfolio-lyart.vercel.app",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "supportukrainenow.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "susana465.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "sympy.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "sympygamma.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "the-turing-way.start.page",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "theabstract.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "thegithubshop.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "tibble.tidyverse.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "tidyr.tidyverse.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "tidyverse.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "tilburgsciencehub.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "tilburguniversity.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "towardsdatascience.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "trotts.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "tsibble.tidyverts.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "tsibbledata.tidyverts.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "turingway.crowdin.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "tzovar.as",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ucl-arc.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "ucla.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "uhra.herts.a",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "uhra.herts.ac.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "uibk.ac.at",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "uk.cambridge.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "user-images.githubusercontent.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "users.aber.ac.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "uzh.ch",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "valentina.borghesani.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "validator.w3.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "vamsiindugu.vercel.app",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "varlotta.xyz",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "warrickball.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "warwick.ac.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "web.uvic.ca",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "whitakerlab.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "wiebketoussaint.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "winpython.github.io",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www-sop.inria.fr",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.addtoany.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.adina-wagner.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.aimath.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.aleesteele.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.amazon.ca",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.amazon.co.jp",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.amazon.co.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.ams.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.annakrystalli.me",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.astro.psu.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.astro.rug.nl",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.biggerbooks.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.biometricsociety.org",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.bitsandchips.me",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.c-economics.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.cambri",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.campusi.com",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.caporasolab.us",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.cmake.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.crcpress.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.createspace.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.cs.berkeley.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.cs.kent.ac.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.cs.umd.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.cs.utk.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.cup.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.danielawitten.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.davidstansby.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.differentialequations.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.directtextbook.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.djvuzone.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.dorienhuijser.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.drrebeccawilson.co.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.e-booksdirectory.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.edx.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.eecis.udel.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.elsevier.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.erasmus-epidemiology.nl",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.ericrscott.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.esapubs.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.fatiando.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.fetchbook.info",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.fil.ion.ucl.ac.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.flypig.co.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.gapminder.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.garethmjames.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.getmarkup.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.github.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.glerean.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.goodreads.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.google.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.hoang.co.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.hsph.harvard.edu",
    "distinctUrls": 1,
    "occurrences": 3,
    "fileIds": [
      "F01",
      "F02",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.ime.un",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.isko.or",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.jabezsamson.in",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.jamesmyatt.co.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.jannetta.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.jearly.co.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.jetbrains.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.jykao.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.kalahari.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.kdd.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.kent.ac.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.learnbayesstats.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.lse.ac.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.lukeconibear.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.madrimasd.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.marc.mezzarobba.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.math.uiuc.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.math.uwaterloo.ca",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.math.wisc.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.mathjax.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.maths.tcd.ie",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.metafor-project.org",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.mn.uio.no",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.mrc-bsu.cam.ac.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.ms.uky.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.mtome.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.nag.co.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.ncl.ac.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.netlib.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.nsf.gov",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.numpy.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.octave.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.oeg-upm.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.oeglobal.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.ohdsi.org",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.onlinecourses.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.openepi.com",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.opensciencefair.eu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.ornl.gov",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.penonek.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.pinterest.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.pinterest.it",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.pnas.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.python.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.quackit.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.reddit.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.resear",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.researchgate.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.reviews.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.robinlovelace.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.robots.ox.ac.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.rstudio.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.rz.rwth-aachen.de",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.saral.it",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.science.gov",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.scimagojr.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.siam.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.software.ac.uk",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.softwareheritage.org",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F01",
      "F04"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.solon-karapanagiotis.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.springer.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.spyder-ide.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.statisticssolutions.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.statsmodels.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.steinertriples.fr",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.svrijn.nl",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.tabedizioni.it",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.tacc.utexas.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.tandfo",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.tarekallamjr.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.tiktok.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.top500.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.tudelft.nl",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.twinreality.blog",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.twitch.tv",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.uah.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.usa.gov",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.utk.edu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.veronikach.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.vldb.or",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.vldb.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.westerling.nu",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www.withouthotair.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www2.slideshare.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "www2.tcs.ifi.lmu.de",
    "distinctUrls": 1,
    "occurrences": 2,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "xcorr.net",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "xianblog.wordpress.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "yabellini.netlify.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "yihui.org",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  },
  {
    "host": "yo-yehudi.com",
    "distinctUrls": 1,
    "occurrences": 1,
    "fileIds": [
      "F07"
    ],
    "accessStatus": "NÃO_ACESSADA"
  }
];
