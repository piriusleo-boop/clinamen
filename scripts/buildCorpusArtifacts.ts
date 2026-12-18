/**
 * Build-time corpus ingestion script for LVCRETIVS (TRUTHMODE OCKHAM EPISTÊMICO v3.0).
 * Reads the 7 local files from /private_corpus (never from /public), validates UTF-8,
 * computes exact SHA-256, byte count, line count, external URL inventory, lineage checks,
 * and emits:
 *   - src/data/generatedCorpusManifest.ts
 *   - src/data/generatedCorpusIndex.ts
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

interface KnownDocMeta {
  id: string;
  canonicalName: string;
  expectedSha256: string;
  copyrightRestricted: boolean;
  defaultHashTarget: string;
  role: string;
  readingLevel: string;
  status: 'PROCESSADO' | 'PROCESSAMENTO_INCOMPLETO';
}

const KNOWN_BY_SHA: Record<string, KnownDocMeta> = {
  ca8843e820b0b136f9931913d259d728d3f878dd5915a631053d46d229a649a5: {
    id: 'F01',
    canonicalName: 'CONFUNDIMENTO_POLITICAS_PUBLICAS.md',
    expectedSha256: 'ca8843e820b0b136f9931913d259d728d3f878dd5915a631053d46d229a649a5',
    copyrightRestricted: false,
    defaultHashTarget: '#cap-6',
    role: 'Tese condicionada sobre confundimento causal, contramodelo, Simpson, ICER/NMB e protocolo de 12 pontos',
    readingLevel: 'Leitura estrutural e semântica integral via script e síntese editorial',
    status: 'PROCESSADO',
  },
  f8c0534054aaf85bf889358c776e7f80d938161a8c04e44016f91290c5689eda: {
    id: 'F02',
    canonicalName: 'LVCRETIVS_consolidacao_ampliada.md',
    expectedSha256: 'f8c0534054aaf85bf889358c776e7f80d938161a8c04e44016f91290c5689eda',
    copyrightRestricted: false,
    defaultHashTarget: '#cap-7',
    role: 'Consolidação fenomenológico-causal em 5 camadas, 20 etapas, 10 categorias de anomalia e PICS',
    readingLevel: 'Leitura estrutural e semântica integral via script e síntese editorial',
    status: 'PROCESSADO',
  },
  dec1b42a629075d5f339eed35b3e1accf6c226027d580bb5fed0194fe69d8b50: {
    id: 'F03',
    canonicalName: 'LVCRETIVS_curva_de_confusao.md',
    expectedSha256: 'dec1b42a629075d5f339eed35b3e1accf6c226027d580bb5fed0194fe69d8b50',
    copyrightRestricted: false,
    defaultHashTarget: '#cap-5',
    role: 'Modelo quadrático C(τ)=0,42(1−τ)²+0,58τ², ponderação de custos e vetor de 8 dimensões',
    readingLevel: 'Leitura estrutural e semântica integral via script e síntese editorial',
    status: 'PROCESSADO',
  },
  d935b14dd1e68e246011f64c6f5467d96d8c3c8ee3ffada07a0ab03fc37a6cc2: {
    id: 'F04',
    canonicalName: 'LVCRETIVS_formalizacao_cientifica.md',
    expectedSha256: 'd935b14dd1e68e246011f64c6f5467d96d8c3c8ee3ffada07a0ab03fc37a6cc2',
    copyrightRestricted: false,
    defaultHashTarget: '#cap-5',
    role: 'Formalização matemática (F_t, X_t, MAD, Mahalanobis, CUSUM, IPW/AIPW, superfície λ, abstenção, PICS)',
    readingLevel: 'Leitura estrutural e semântica integral via script e síntese editorial',
    status: 'PROCESSADO',
  },
  ebc7ba37a3bd359e3688d8119f0c66ebde75a746feef76448744a7d7de6864a8: {
    id: 'F05',
    canonicalName: 'LVCRETIVS_metodo_fenomenologico_preliminar.md',
    expectedSha256: 'ebc7ba37a3bd359e3688d8119f0c66ebde75a746feef76448744a7d7de6864a8',
    copyrightRestricted: false,
    defaultHashTarget: '#cap-2',
    role: 'Documento preliminar com prioridades bibliográficas P1–P6 e desenho inicial em 10 etapas',
    readingLevel: 'Leitura estrutural e semântica integral via script e síntese editorial',
    status: 'PROCESSADO',
  },
  '88780438a7821b4b6084c4eb9961dc4098faa547514a979776640be70c540c83': {
    id: 'F06',
    canonicalName: 'Lucrecio_De_Rerum_Natura.md',
    expectedSha256: '88780438a7821b4b6084c4eb9961dc4098faa547514a979776640be70c540c83',
    copyrightRestricted: true,
    defaultHashTarget: '#cap-1',
    role: 'Extração técnica dos 6 livros (101 tópicos temáticos) e testemunho bilíngue Bosch 1976 (Valentí Fiol)',
    readingLevel:
      'Indexação estrutural integral das linhas Markdown por script + leitura semântica da Parte I (101 tópicos) e âncoras latinas; transcrição bilíngue completa não reproduzida na interface por direitos autorais',
    status: 'PROCESSAMENTO_INCOMPLETO',
  },
  '7971e11cdd8cd124f75d746bf0905b97388b9a0c58c4fa64573cfbe13ceac2d5': {
    id: 'F07',
    canonicalName: 'RELATORIO_LUCRECIO_PRAMANA_5_1.md',
    expectedSha256: '7971e11cdd8cd124f75d746bf0905b97388b9a0c58c4fa64573cfbe13ceac2d5',
    copyrightRestricted: true,
    defaultHashTarget: '#auditoria',
    role: 'Relatório técnico ampliado com Metamatriz 101, cálculos R01–R15, Claims C01–C12, Auditoria A–L e apêndice documental',
    readingLevel:
      'Indexação estrutural integral de cabeçalhos/URLs por script + leitura semântica das Seções 1–14 e Apêndice Técnico I; apêndice de transcrição espelhado de F06 excluído da republicação',
    status: 'PROCESSAMENTO_INCOMPLETO',
  },
};

function cleanMarkdownInline(raw: string): string {
  return raw
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*_>#]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function limitWords(text: string, maxWords: number): string {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return words.join(' ');
  return words.slice(0, maxWords).join(' ') + '…';
}

function inferHashTarget(fileMeta: KnownDocMeta, title: string, lineText: string): string {
  const t = `${title} ${lineText}`.toLowerCase();
  if (/livro\s+vi\b|\bvi\.\d+/.test(t)) return '#livro-VI';
  if (/livro\s+v\b|\bv\.\d+/.test(t)) return '#livro-V';
  if (/livro\s+iv\b|\biv\.\d+/.test(t)) return '#livro-IV';
  if (/livro\s+iii\b|\biii\.\d+/.test(t)) return '#livro-III';
  if (/livro\s+ii\b|\bii\.\d+/.test(t)) return '#livro-II';
  if (/livro\s+i\b|\bi\.\d+/.test(t)) return '#livro-I';
  if (/simpson|icer|nmb|pics|saúde|educação|assistência|segurança|meio ambiente/.test(t)) return '#cap-6';
  if (/curva de confus|absten|mad|mahalanobis|cusum|superfície/.test(t)) return '#cap-5';
  if (/dag|confund|contramodelo|att|ovb|e-value|colisor|mediador/.test(t)) return '#cap-4';
  if (/shannon|entropia|torre|sêxtupla|join|dedup|proveniência/.test(t)) return '#cap-3';
  if (/fenomenol|opinatus|simulacr|terapêutica|erros/.test(t)) return '#cap-2';
  if (/20 etapas|protocolo|ablaç|validação|m0|m6/.test(t)) return '#cap-7';
  if (/claim|auditoria|access_record|sha-256|link/.test(t)) return '#auditoria';
  return fileMeta.defaultHashTarget;
}

const STOPWORDS = new Set([
  'para', 'como', 'mais', 'menos', 'entre', 'sobre', 'pelo', 'pela', 'pelos', 'pelas',
  'com', 'sem', 'das', 'dos', 'uma', 'uns', 'umas', 'que', 'por', 'não', 'nao', 'sua',
  'seu', 'suas', 'seus', 'esta', 'este', 'isto', 'isso', 'essa', 'esse', 'aqui', 'onde',
  'quando', 'tambem', 'também', 'pode', 'podem', 'sendo', 'foram', 'seja', 'cada', 'todo',
  'toda', 'todos', 'todas', 'muito', 'muita', 'entre', 'outro', 'outra', 'outros', 'outras',
  'from', 'with', 'that', 'this', 'have', 'into', 'http', 'https', 'www', 'html', 'markdown',
]);

function extractKeyTokens(text: string, maxTokens: number): string[] {
  const counts = new Map<string, number>();
  const words = text
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[^\p{L}\p{N}_-]+/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !/^\d+$/.test(w));

  for (const raw of words) {
    const lower = raw.toLowerCase();
    if (STOPWORDS.has(lower)) continue;
    counts.set(lower, (counts.get(lower) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, maxTokens)
    .map(([tok]) => tok);
}

const privateDir = path.resolve(process.cwd(), 'private_corpus');
if (!fs.existsSync(privateDir)) {
  throw new Error(`Diretório private_corpus não encontrado em ${privateDir}`);
}

const entries = fs
  .readdirSync(privateDir)
  .filter((name) => name.endsWith('.md'))
  .sort();

const decoder = new TextDecoder('utf-8', { fatal: true });

interface ManifestFile {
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
  status: 'PROCESSADO' | 'PROCESSAMENTO_INCOMPLETO';
  role: string;
}

interface IndexedCorpusSection {
  id: string;
  fileId: string;
  sourceFile: string;
  sectionTitle: string;
  startLine: number;
  endLine: number;
  excerpt: string;
  keywords: string;
  hashTarget: string;
  copyrightRestricted: boolean;
}

const manifestFiles: ManifestFile[] = [];
const allIndexSections: IndexedCorpusSection[] = [];
const globalUrlSet = new Set<string>();
const hostCounts = new Map<string, { host: string; distinctUrls: Set<string>; occurrences: number; fileIds: Set<string> }>();
const rawTextById = new Map<string, string>();

const URL_REGEX = /https?:\/\/[^\s<>"'`)\]]+/g;

for (const filename of entries) {
  const fullPath = path.join(privateDir, filename);
  const buffer = fs.readFileSync(fullPath);
  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');

  let utf8Valid = true;
  let text = '';
  try {
    text = decoder.decode(buffer);
  } catch {
    utf8Valid = false;
    text = buffer.toString('utf-8');
  }

  const meta = KNOWN_BY_SHA[sha256];
  if (!meta) {
    throw new Error(`Arquivo não reconhecido por SHA-256: ${filename} (${sha256})`);
  }
  rawTextById.set(meta.id, text);

  // Split lines accurately (count \n separated lines; trailing newline does not create phantom empty line)
  const rawLines = text.split(/\r?\n/);
  const lineCount = rawLines.length > 0 && rawLines[rawLines.length - 1] === '' ? rawLines.length - 1 : rawLines.length;

  // URL scan across full file
  const fileUrlSet = new Set<string>();
  let fileUrlOccurrences = 0;
  const matches = text.match(URL_REGEX) ?? [];
  for (const rawUrl of matches) {
    const cleaned = rawUrl.replace(/[.,;:!?]+$/, '');
    fileUrlOccurrences++;
    fileUrlSet.add(cleaned);
    globalUrlSet.add(cleaned);
    try {
      const u = new URL(cleaned);
      const host = u.hostname.toLowerCase();
      let bucket = hostCounts.get(host);
      if (!bucket) {
        bucket = { host, distinctUrls: new Set<string>(), occurrences: 0, fileIds: new Set<string>() };
        hostCounts.set(host, bucket);
      }
      bucket.occurrences++;
      bucket.distinctUrls.add(cleaned);
      bucket.fileIds.add(meta.id);
    } catch {
      // Malformed URL string inside markdown — ignored for host bucket
    }
  }

  // Extract section headings & line spans
  interface HeadingPos {
    line: number; // 1-indexed
    level: number;
    title: string;
  }
  const headings: HeadingPos[] = [];
  for (let i = 0; i < lineCount; i++) {
    const line = rawLines[i];
    const m = /^(#{1,4})\s+(.+?)\s*$/.exec(line);
    if (m) {
      const cleanedTitle = cleanMarkdownInline(m[2]);
      if (cleanedTitle.length > 0) {
        headings.push({ line: i + 1, level: m[1].length, title: cleanedTitle });
      }
    }
  }

  // Build section index records (cap giant raw-transcription appendix headings for F06/F07 while indexing all primary headings)
  // Note: for F06 & F07, avoid bundling copyrighted Spanish transcription body lines; only index structural headings,
  // line spans, and safe short metadata/anchors.
  const sectionsToEmit: HeadingPos[] =
    headings.length > 0
      ? headings
      : [{ line: 1, level: 1, title: meta.canonicalName }];

  let sectionSeq = 0;
  for (let idx = 0; idx < sectionsToEmit.length; idx++) {
    const h = sectionsToEmit[idx];
    const nextLine = idx + 1 < sectionsToEmit.length ? sectionsToEmit[idx + 1].line - 1 : lineCount;
    const startLine = h.line;
    const endLine = Math.max(startLine, nextLine);

    // For F07 after the main report body (Apêndice de transcrição integral espelhado de F06), collapse repetitive page markers
    const isMirrorPageHeading =
      meta.copyrightRestricted &&
      (/^p[áa]gina\s+\d+/i.test(h.title) || /^folio\s+\d+/i.test(h.title) || /^p\.\s*\d+/i.test(h.title));
    if (isMirrorPageHeading) continue;

    sectionSeq++;
    const sliceLines = rawLines.slice(startLine, Math.min(endLine, startLine + 40));
    const joinedBody = sliceLines.join(' ');
    const cleanedBody = cleanMarkdownInline(joinedBody);

    let excerpt: string;
    let keywords: string;

    if (meta.copyrightRestricted) {
      // Strictly respect copyright: emit only heading metadata, line range, and at most 12-word anchor/terms.
      const anchor = cleanedBody ? limitWords(cleanedBody, 12) : '';
      excerpt = anchor
        ? `Localizador L${startLine}–L${endLine} (${meta.canonicalName}) · Âncora curta: ${anchor}`
        : `Seção indexada em ${meta.canonicalName}, linhas L${startLine}–L${endLine}.`;
      keywords = extractKeyTokens(`${h.title} ${anchor}`, 14).join(' ');
    } else {
      excerpt = cleanedBody.length > 180 ? `${cleanedBody.slice(0, 177).trimEnd()}…` : cleanedBody || h.title;
      // Extract representative tokens across the entire section span so search matches terms anywhere in the section
      const fullSectionText = rawLines.slice(startLine - 1, Math.min(endLine, startLine + 250)).join(' ');
      keywords = extractKeyTokens(`${h.title} ${fullSectionText}`, 24).join(' ');
    }

    allIndexSections.push({
      id: `${meta.id}-S${String(sectionSeq).padStart(3, '0')}`,
      fileId: meta.id,
      sourceFile: meta.canonicalName,
      sectionTitle: h.title,
      startLine,
      endLine,
      excerpt,
      keywords,
      hashTarget: inferHashTarget(meta, h.title, excerpt),
      copyrightRestricted: meta.copyrightRestricted,
    });
  }

  manifestFiles.push({
    id: meta.id,
    originalName: meta.canonicalName,
    privateFilename: filename,
    bytes: buffer.length,
    lines: lineCount,
    utf8Valid,
    sha256,
    headingCount: headings.length,
    externalUrlOccurrences: fileUrlOccurrences,
    distinctExternalUrls: fileUrlSet.size,
    copyrightRestricted: meta.copyrightRestricted,
    readingLevel: meta.readingLevel,
    status: meta.status,
    role: meta.role,
  });
}

manifestFiles.sort((a, b) => a.id.localeCompare(b.id));

// Lineage verification: check how much of F06 headings/lines appear inside F07
const f06Text = rawTextById.get('F06') ?? '';
const f07Text = rawTextById.get('F07') ?? '';
const f06SampleLines = f06Text
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter((l) => l.length >= 40)
  .slice(0, 200);
let f06SharedInF07 = 0;
for (const sample of f06SampleLines) {
  if (f07Text.includes(sample)) f06SharedInF07++;
}

// Count actual Latin verse-like numbered anchors in F06 vs total Markdown lines
const f06Lines = f06Text.split(/\r?\n/);
const f06TopicHeadings = f06Lines.filter((l) => /^#{2,4}\s+(I|II|III|IV|V|VI)\.\d+/.test(l)).length;

const topHosts = Array.from(hostCounts.values())
  .map((h) => ({
    host: h.host,
    distinctUrls: h.distinctUrls.size,
    occurrences: h.occurrences,
    fileIds: Array.from(h.fileIds).sort(),
    accessStatus: 'NÃO_ACESSADA' as const,
  }))
  .sort((a, b) => b.distinctUrls - a.distinctUrls || a.host.localeCompare(b.host));

const totalBytes = manifestFiles.reduce((acc, f) => acc + f.bytes, 0);
const totalLines = manifestFiles.reduce((acc, f) => acc + f.lines, 0);
const totalUrlOccurrences = manifestFiles.reduce((acc, f) => acc + f.externalUrlOccurrences, 0);

const generatedManifestTs = `/**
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
  fileCount: ${manifestFiles.length},
  totalBytes: ${totalBytes},
  totalMarkdownLines: ${totalLines},
  allUtf8Valid: ${manifestFiles.every((f) => f.utf8Valid)},
  totalIndexedSections: ${allIndexSections.length},
  totalExternalUrlOccurrences: ${totalUrlOccurrences},
  totalDistinctExternalUrls: ${globalUrlSet.size},
  externalUrlsVerifiedByScript: 0,
  f06TopicHeadingMatches: ${f06TopicHeadings},
  lineageCheckF06InF07SampledLines: ${f06SampleLines.length},
  lineageCheckF06InF07MatchedLines: ${f06SharedInF07},
  lineageNote:
    'Linhas longas de F06 (Lucrecio_De_Rerum_Natura.md) ocorrem literalmente dentro de F07 (RELATORIO_LUCRECIO_PRAMANA_5_1.md), confirmando linhagem documental compartilhada (não contam como fontes independentes).',
  linesVsVersesNote:
    'As ${manifestFiles.find((f) => f.id === 'F06')?.lines ?? 0} linhas de F06 são linhas de arquivo Markdown (incluindo cabeçalhos, espaços, metadados e colunas bilíngues), não 18 mil versos latinos (o De rerum natura possui cerca de 7.415 hexâmetros latinos em seis livros).',
} as const;

export const GENERATED_CORPUS_FILES: GeneratedCorpusFileRecord[] = ${JSON.stringify(manifestFiles, null, 2)};

export const GENERATED_EXTERNAL_HOSTS: ExternalHostInventoryRecord[] = ${JSON.stringify(topHosts, null, 2)};
`;

const generatedIndexTs = `/**
 * AUTO-GERADO por scripts/buildCorpusArtifacts.ts a partir de /private_corpus.
 * Índice integral de seções e linhas dos 7 arquivos locais, respeitando restrições
 * de direitos autorais em F06/F07 (somente cabeçalhos, localizadores e âncoras curtas).
 */

export interface CorpusSectionIndexEntry {
  id: string;
  fileId: string;
  sourceFile: string;
  sectionTitle: string;
  startLine: number;
  endLine: number;
  excerpt: string;
  keywords: string;
  hashTarget: string;
  copyrightRestricted: boolean;
}

export const GENERATED_CORPUS_INDEX: CorpusSectionIndexEntry[] = ${JSON.stringify(allIndexSections, null, 2)};
`;

fs.writeFileSync(path.resolve(process.cwd(), 'src/data/generatedCorpusManifest.ts'), generatedManifestTs, 'utf-8');
fs.writeFileSync(path.resolve(process.cwd(), 'src/data/generatedCorpusIndex.ts'), generatedIndexTs, 'utf-8');

console.log(
  JSON.stringify(
    {
      filesProcessed: manifestFiles.length,
      totalBytes,
      totalLines,
      indexedSections: allIndexSections.length,
      totalUrlOccurrences,
      totalDistinctExternalUrls: globalUrlSet.size,
      distinctHosts: topHosts.length,
      f06SharedInF07: `${f06SharedInF07}/${f06SampleLines.length}`,
      perFile: manifestFiles.map((f) => ({
        id: f.id,
        name: f.originalName,
        bytes: f.bytes,
        lines: f.lines,
        headings: f.headingCount,
        distinctUrls: f.distinctExternalUrls,
      })),
    },
    null,
    2
  )
);
