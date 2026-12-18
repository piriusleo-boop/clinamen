/**
 * Deterministically parses private_corpus/RELATORIO_LUCRECIO_PRAMANA_5_1_7971e11c.md
 * and emits src/data/generatedPramanaData.ts with strict SHA-256 and structural assertions.
 * Never exports copyrighted literary blocks (Apêndice Documental A01/A02/A03 prose).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const EXPECTED_SHA256 = '7971e11cdd8cd124f75d746bf0905b97388b9a0c58c4fa64573cfbe13ceac2d5';
const EXPECTED_BYTES = 2272835;
const SOURCE_PATH = path.resolve(process.cwd(), 'private_corpus/RELATORIO_LUCRECIO_PRAMANA_5_1_7971e11c.md');
const OUTPUT_PATH = path.resolve(process.cwd(), 'src/data/generatedPramanaData.ts');

function parseMarkdownTable(lines: string[], startHeaderPrefix: string, fromLine = 0, toLine = lines.length): string[][] {
  let headerIdx = -1;
  for (let i = fromLine; i < Math.min(toLine, lines.length); i += 1) {
    if (lines[i].startsWith(startHeaderPrefix)) {
      headerIdx = i;
      break;
    }
  }
  if (headerIdx === -1) {
    throw new Error(`Tabela não encontrada: ${startHeaderPrefix}`);
  }
  const rows: string[][] = [];
  // skip header and separator |---|
  for (let i = headerIdx + 2; i < Math.min(toLine, lines.length); i += 1) {
    const line = lines[i];
    if (!line.startsWith('|')) break;
    // split respecting escaped \|
    const cells: string[] = [];
    let current = '';
    for (let c = 1; c < line.length; c += 1) {
      if (line[c] === '\\' && line[c + 1] === '|') {
        current += '|';
        c += 1;
      } else if (line[c] === '|') {
        cells.push(current.trim());
        current = '';
      } else {
        current += line[c];
      }
    }
    rows.push(cells);
  }
  return rows;
}

function extractBetween(lines: string[], startMarker: string, endMarker: string, fromLine = 0): { text: string; startLine: number; endLine: number } {
  let s = -1;
  for (let i = fromLine; i < lines.length; i += 1) {
    if (lines[i].includes(startMarker)) {
      s = i;
      break;
    }
  }
  if (s === -1) throw new Error(`Marcador inicial ausente: ${startMarker}`);
  let e = -1;
  for (let i = s + 1; i < lines.length; i += 1) {
    if (lines[i].trim() === endMarker) {
      e = i;
      break;
    }
  }
  if (e === -1) throw new Error(`Marcador final ausente após ${startMarker}: ${endMarker}`);
  return {
    text: lines.slice(s + 1, e).join('\n'),
    startLine: s + 2,
    endLine: e,
  };
}

function mapAccessRecordRow(c: string[]) {
  const id = c[0] ?? '';
  const numId = Number(id.replace(/^W/, ''));
  const bytesRaw = c[6] ?? '';
  const linksRaw = c[8] ?? '';
  return {
    id,
    pai: c[1] ?? '',
    url: c[2] ?? '',
    utc: c[3] ?? '',
    httpStatus: c[4] ?? '',
    acessoDireto: c[5] ?? '',
    bytes: /^\d+$/.test(bytesRaw) ? Number(bytesRaw) : null,
    sha256: c[7] ?? '',
    links: /^\d+$/.test(linksRaw) ? Number(linksRaw) : null,
    ancora: c[9] ?? '',
    retornoWeb: c[10] ?? '',
    urlFinal: c[11] ?? '—',
    group: (numId <= 106 ? 'roots' : 'additional') as 'roots' | 'additional',
  };
}

function main() {
  const buf = fs.readFileSync(SOURCE_PATH);
  const sha = crypto.createHash('sha256').update(buf).digest('hex');
  if (sha !== EXPECTED_SHA256 || buf.length !== EXPECTED_BYTES) {
    throw new Error(`Integridade falhou: bytes=${buf.length}, sha=${sha}`);
  }

  const text = buf.toString('utf-8');
  const lines = text.split('\n');

  // 1. Metamatriz §12 (L383..485)
  const metamatrixRaw = parseMarkdownTable(lines, '| ID | Tópico textual e posição em A01 |', 378, 490);
  if (metamatrixRaw.length !== 101) {
    throw new Error(`Esperados 101 tópicos em §12, encontrados ${metamatrixRaw.length}`);
  }
  const metamatrix101 = metamatrixRaw.map((cells, idx) => {
    const id = cells[0];
    const book = id.split('.')[0] as 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI';
    return {
      id,
      book,
      reportLine: 385 + idx,
      topicoTextualEPosicao: cells[1],
      aplicacaoContemporanea: cells[2],
      nexoELimite: cells[3],
      roteiro: cells[4],
    };
  });

  // 2. §13.1 Annexes A01–A05
  const annexesRaw = parseMarkdownTable(lines, '| ID | Nome exato |', 487, 505);
  const annexes = annexesRaw.map((c) => ({
    id: c[0],
    nomeExato: c[1],
    bytes: Number(c[2]),
    extensaoENivel: c[3],
    sha256: c[4],
  }));

  // 3. §13.3 Methodological confrontation table W001–W106
  const rootsConfrontoRaw = parseMarkdownTable(lines, '| Fonte | Título/descritor da rota direta (limitado) |', 511, 626);
  if (rootsConfrontoRaw.length !== 106) {
    throw new Error(`Esperados 106 linhas em §13.3, encontrados ${rootsConfrontoRaw.length}`);
  }
  const wConfronto106 = rootsConfrontoRaw.map((c) => ({
    fonte: c[0],
    titulo: c[1],
    tema: c[2],
    relacaoERestricao: c[3],
    secao: c[4],
  }));

  // 4. §13.4 Evidência de leitura contextual efetivamente utilizada
  const readingEvidenceRaw = parseMarkdownTable(lines, '| ID | Acesso e localizador |', 624, 651);
  const readingEvidence19 = readingEvidenceRaw.map((c) => ({
    id: c[0],
    acessoELocalizador: c[1],
    ancora: c[2],
    entailmentLimitado: c[3],
  }));

  // 5. §13.5 Fontes complementares H01–H09
  const complementaryRaw = parseMarkdownTable(lines, '| ID | URL, retorno e ponteiro |', 650, 666);
  const complementaryH09 = complementaryRaw.map((c) => ({
    id: c[0],
    urlERetorno: c[1],
    ancora: c[2],
    papelELimitacao: c[3],
  }));

  // 6. §14.1 C01–C12, §14.2 Limitations, §14.3 Audit A–L
  const claimsRaw = parseMarkdownTable(lines, '| Claim | Enunciado |', 667, 688);
  const claims12 = claimsRaw.map((c) => ({
    claim: c[0],
    enunciado: c[1],
    estadoOrigem: c[2],
    suporteECondicao: c[3],
    falseadorOuSituacao: c[4],
  }));

  const limitationsRaw = parseMarkdownTable(lines, '| Requisito | Status |', 688, 700);
  const limitations6 = limitationsRaw.map((c) => ({
    requisito: c[0],
    status: c[1],
    condicaoConcreta: c[2],
  }));

  const auditRaw = parseMarkdownTable(lines, '| Item | Verificação e ponteiro |', 699, 718);
  const audit12 = auditRaw.map((c) => ({
    item: c[0],
    verificacaoEPonteiro: c[1],
    lacunaMaterial: c[2],
  }));

  const issueCodesLine = lines.find((l, i) => i >= 710 && i <= 720 && l.startsWith('**ISSUE_CODES:**')) ?? '';

  // 7. Apêndice Técnico I: Python script & JSON oracle
  const pyRef = extractBetween(lines, '```python', '```', 722);
  const jsonRef = extractBetween(lines, '```json', '```', pyRef.endLine);
  const referenceOracle = JSON.parse(jsonRef.text);

  // 8. Apêndice Técnico II: W001–W219 ACCESS_RECORD + fetch scripts + TSV hyperlink stats
  const accessTableRaw = parseMarkdownTable(lines, '| ID | Pai | URL solicitada |', 1087, 1320);
  const accessRecords = accessTableRaw.map(mapAccessRecordRow);
  if (accessRecords.length !== 219) {
    throw new Error(`Esperados 219 ACCESS_RECORDs, encontrados ${accessRecords.length}`);
  }

  const pyFetchRoots = extractBetween(lines, '# fetch_roots.py', '```', 1312);
  const pyFetchSub = extractBetween(lines, '# fetch_sub.py', '```', pyFetchRoots.endLine);
  const pyFetchMore = extractBetween(lines, '# fetch_more.py', '```', pyFetchSub.endLine);

  // 9. Hyperlink TSV summary (L1434..15808)
  const originCounts = new Map<string, { total: number; attempted: number }>();
  const hostCounts = new Map<string, { total: number; attempted: number; sampleUrl: string }>();
  let totalDistinctUrls = 0;
  let exactAttemptedUrls = 0;
  let unvisitedUrls = 0;
  const sampleAttemptedEdges: { origins: string; url: string; exact: boolean }[] = [];

  for (let i = 1434; i < 15809; i += 1) {
    const row = lines[i];
    if (!row || row.startsWith('```') || row.startsWith('origens\t')) continue;
    const parts = row.split('\t');
    if (parts.length < 3) continue;
    const originsStr = parts[0].trim();
    const url = parts[1].trim();
    const exact = parts[2].trim() === 'SIM';
    totalDistinctUrls += 1;
    if (exact) {
      exactAttemptedUrls += 1;
      if (sampleAttemptedEdges.length < 60) {
        sampleAttemptedEdges.push({ origins: originsStr, url, exact });
      }
    } else {
      unvisitedUrls += 1;
    }

    for (const orig of originsStr.split(',')) {
      const o = orig.trim();
      if (!o) continue;
      const cur = originCounts.get(o) ?? { total: 0, attempted: 0 };
      cur.total += 1;
      if (exact) cur.attempted += 1;
      originCounts.set(o, cur);
    }

    try {
      const host = new URL(url).hostname.toLowerCase();
      const hc = hostCounts.get(host) ?? { total: 0, attempted: 0, sampleUrl: url };
      hc.total += 1;
      if (exact) hc.attempted += 1;
      hostCounts.set(host, hc);
    } catch {
      // ignore malformed URL
    }
  }

  if (totalDistinctUrls !== 14373 || exactAttemptedUrls !== 189 || unvisitedUrls !== 14184) {
    throw new Error(`Contagem TSV inesperada: total=${totalDistinctUrls}, sim=${exactAttemptedUrls}, nao=${unvisitedUrls}`);
  }

  const topOrigins = Array.from(originCounts.entries())
    .map(([originId, stats]) => ({ originId, ...stats }))
    .sort((a, b) => b.total - a.total || a.originId.localeCompare(b.originId))
    .slice(0, 40);

  const topHosts = Array.from(hostCounts.entries())
    .map(([host, stats]) => ({ host, total: stats.total, attempted: stats.attempted, sampleUrl: stats.sampleUrl }))
    .sort((a, b) => b.total - a.total || a.host.localeCompare(b.host))
    .slice(0, 45);

  const headerBoundary = {
    reportFilename: 'RELATORIO_LUCRECIO_PRAMANA_5_1.md',
    privateFilename: 'RELATORIO_LUCRECIO_PRAMANA_5_1_7971e11c.md',
    sha256: EXPECTED_SHA256,
    bytes: EXPECTED_BYTES,
    totalLines: lines.length - 1, // trailing newline
    referenceDate: '2026-12-16',
    operationalStatus: 'PROCESSAMENTO_INCOMPLETO',
    coverageStatus: 'COBERTURA_PARCIAL',
    releaseAllowedGlobal: false,
    submissionReady: false,
    humanReviewRequired: true,
    copyrightExclusionNote:
      'Apêndice Documental (A02 L15816–37008 contendo A01 integral L16061–34353 e texto extraído A03 L34358–37003) permanece isolado em private_corpus/ e NÃO é empacotado em src/ nem servido em dist/.',
  };

  const outContent = `/**
 * ARQUIVO GERADO DETERMINISTICAMENTE por scripts/buildPramanaArtifacts.ts
 * Fonte única: private_corpus/RELATORIO_LUCRECIO_PRAMANA_5_1_7971e11c.md
 * SHA-256: ${EXPECTED_SHA256} (${EXPECTED_BYTES} bytes)
 */

export const PRAMANA_SOURCE_MANIFEST = ${JSON.stringify(headerBoundary, null, 2)} as const;

export interface PramanaMetamatrixRow {
  id: string;
  book: 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI';
  reportLine: number;
  topicoTextualEPosicao: string;
  aplicacaoContemporanea: string;
  nexoELimite: string;
  roteiro: string;
}

export const PRAMANA_METAMATRIX_101: PramanaMetamatrixRow[] = ${JSON.stringify(metamatrix101, null, 2)};

export const PRAMANA_ANNEXES_A01_A05 = ${JSON.stringify(annexes, null, 2)} as const;

export const PRAMANA_W_CONFRONTO_106 = ${JSON.stringify(wConfronto106, null, 2)} as const;

export const PRAMANA_READING_EVIDENCE_19 = ${JSON.stringify(readingEvidence19, null, 2)} as const;

export const PRAMANA_COMPLEMENTARY_H09 = ${JSON.stringify(complementaryH09, null, 2)} as const;

export const PRAMANA_CLAIMS_C01_C12 = ${JSON.stringify(claims12, null, 2)} as const;

export const PRAMANA_LIMITATIONS_6 = ${JSON.stringify(limitations6, null, 2)} as const;

export const PRAMANA_AUDIT_A_L = ${JSON.stringify(audit12, null, 2)} as const;

export const PRAMANA_ISSUE_CODES_NOTE = ${JSON.stringify(issueCodesLine)};

export const PRAMANA_APPENDIX_I_PYTHON = ${JSON.stringify(pyRef.text)};

export const PRAMANA_APPENDIX_I_ORACLE = ${JSON.stringify(referenceOracle, null, 2)} as const;

export interface PramanaAccessRecord {
  id: string;
  pai: string;
  url: string;
  utc: string;
  httpStatus: string;
  acessoDireto: string;
  bytes: number | null;
  sha256: string;
  links: number | null;
  ancora: string;
  retornoWeb: string;
  urlFinal: string;
  group: 'roots' | 'additional';
}

export const PRAMANA_ACCESS_RECORDS_219: PramanaAccessRecord[] = ${JSON.stringify(accessRecords, null, 2)};

export const PRAMANA_FETCH_SCRIPTS = {
  fetch_roots: ${JSON.stringify('# fetch_roots.py\n' + pyFetchRoots.text)},
  fetch_sub: ${JSON.stringify('# fetch_sub.py\n' + pyFetchSub.text)},
  fetch_more: ${JSON.stringify('# fetch_more.py\n' + pyFetchMore.text)},
} as const;

export const PRAMANA_HYPERLINK_GRAPH_STATS = ${JSON.stringify(
    {
      rawOccurrencesAllRounds: 51996,
      rawOccurrencesRoots: 31938,
      distinctUrlsRoots: 11592,
      distinctUrlsAllRounds: totalDistinctUrls,
      matchedDirectAttempts: exactAttemptedUrls,
      unvisitedCandidates: unvisitedUrls,
      distinctHostCount: hostCounts.size,
      distinctOriginCount: originCounts.size,
      topOriginsByOutdegree: topOrigins,
      topHostsByDistinctUrls: topHosts,
      sampleAttemptedEdges,
    },
    null,
    2
  )} as const;
`;

  fs.writeFileSync(OUTPUT_PATH, outContent, 'utf-8');
  console.log(`Generated ${OUTPUT_PATH} (${outContent.length} bytes), 101 topics, 106 confronto, 219 access records, ${totalDistinctUrls} distinct TSV URLs verified.`);
}

main();
