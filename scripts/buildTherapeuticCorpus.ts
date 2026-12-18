/**
 * LVCRETIVS / CLINAMEN — Extrator Autocontido e Gerador de Manifesto (§5 e §7)
 * Extrai exatamente os 1.080.081 bytes após INICIO_CORPUS_DOCUMENTAL para private_corpus/,
 * verifica SHA-256 e 20.035 linhas, particiona as 515 unidades contíguas do índice §7 com
 * prova de concatenação byte a byte, e gera os artefatos TypeScript públicos sem expor
 * traduções modernas sob direitos autorais (bloco espanhol do Apêndice 6 excluído).
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const EXPECTED_BYTES = 1080081;
const EXPECTED_SHA256 = 'e0cc5150951984ab048fc75c2636ed555476a742287d2de33ab5857f297e6bdf';
const EXPECTED_LINES = 20035;

const ROOT = process.cwd();
const SOURCE_CMD_PATH = path.join(ROOT, 'public/assets/aistudio/COMANDO_CLINAMEN_TERAPEUTICA_INTEGRAL_f3efdc75.md');
const PRIVATE_CORPUS_DIR = path.join(ROOT, 'private_corpus');
const PRIVATE_REPORT_PATH = path.join(PRIVATE_CORPUS_DIR, 'RELATORIO_TERAPEUTICA_INTEGRAL_e0cc5150.md');
const OUT_MANIFEST_PATH = path.join(ROOT, 'src/data/generatedTherapeuticManifest.ts');
const OUT_LATIN_PATH = path.join(ROOT, 'src/data/generatedLatinCorpus.ts');

interface IntervalSpec {
  startLine: number;
  endLine: number;
  title: string;
}

function sha256Buf(buf: Buffer): string {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function extractIfNeeded(): { payloadBuf: Buffer; intervals: IntervalSpec[] } {
  fs.mkdirSync(PRIVATE_CORPUS_DIR, { recursive: true });

  if (!fs.existsSync(SOURCE_CMD_PATH)) {
    throw new Error(`Comando de origem não encontrado em ${SOURCE_CMD_PATH}.`);
  }

  const fullRaw = fs.readFileSync(SOURCE_CMD_PATH);
  const markerBuf = Buffer.from('INICIO_CORPUS_DOCUMENTAL\n', 'utf8');
  const markerIdx = fullRaw.indexOf(markerBuf);
  if (markerIdx === -1) {
    throw new Error('Marcador INICIO_CORPUS_DOCUMENTAL\\n não encontrado.');
  }

  const preambleText = fullRaw.subarray(0, markerIdx).toString('utf8');
  const payloadBuf = fullRaw.subarray(markerIdx + markerBuf.length);

  if (payloadBuf.length !== EXPECTED_BYTES) {
    throw new Error(`Tamanho divergente: esperado ${EXPECTED_BYTES}, obtido ${payloadBuf.length}`);
  }
  const actualSha = sha256Buf(payloadBuf);
  if (actualSha !== EXPECTED_SHA256) {
    throw new Error(`SHA-256 divergente: esperado ${EXPECTED_SHA256}, obtido ${actualSha}`);
  }

  fs.writeFileSync(PRIVATE_REPORT_PATH, payloadBuf);

  // Parse §7 intervals from command preamble
  const sec7Idx = preambleText.indexOf('## 7. Índice de processamento obrigatório');
  if (sec7Idx === -1) {
    throw new Error('Seção §7 não encontrada no preâmbulo do comando.');
  }
  const sec7Text = preambleText.slice(sec7Idx);
  const intervalRegex = /^- L(\d+)–L(\d+): (.+)$/gm;
  const intervals: IntervalSpec[] = [];
  let match: RegExpExecArray | null;
  while ((match = intervalRegex.exec(sec7Text)) !== null) {
    intervals.push({
      startLine: Number(match[1]),
      endLine: Number(match[2]),
      title: match[3].trim(),
    });
  }

  if (intervals.length !== 515) {
    throw new Error(`Esperados 515 intervalos na §7, encontrados ${intervals.length}`);
  }

  return { payloadBuf, intervals };
}

function computeLineByteOffsets(buf: Buffer): { starts: number[]; ends: number[] } {
  const starts: number[] = [];
  const ends: number[] = [];
  let lineStart = 0;
  for (let i = 0; i < buf.length; i++) {
    if (buf[i] === 0x0a) {
      starts.push(lineStart);
      ends.push(i + 1); // inclusive of \n
      lineStart = i + 1;
    }
  }
  if (lineStart < buf.length) {
    starts.push(lineStart);
    ends.push(buf.length);
  }
  return { starts, ends };
}

function classifyUnit(startLine: number, title: string): {
  kind:
    | 'synthesis'
    | 'appendix_1'
    | 'appendix_2'
    | 'appendix_3'
    | 'appendix_4'
    | 'appendix_5'
    | 'appendix_6_meta'
    | 'appendix_6_pt'
    | 'appendix_6_bilingual_spread'
    | 'appendix_6_coverage';
  appendixId: 'SINTESE' | 'AP1' | 'AP2' | 'AP3' | 'AP4' | 'AP5' | 'AP6';
  routeAnchor: string;
} {
  if (startLine <= 227) {
    return { kind: 'synthesis', appendixId: 'SINTESE', routeAnchor: '#clinamen-terapeutica' };
  }
  if (startLine <= 768) {
    return { kind: 'appendix_1', appendixId: 'AP1', routeAnchor: '#clinamen-ter-ap1' };
  }
  if (startLine <= 1101) {
    return { kind: 'appendix_2', appendixId: 'AP2', routeAnchor: '#clinamen' };
  }
  if (startLine <= 1177) {
    return { kind: 'appendix_3', appendixId: 'AP3', routeAnchor: '#clinamen-curve' };
  }
  if (startLine <= 1679) {
    return { kind: 'appendix_4', appendixId: 'AP4', routeAnchor: '#clinamen-f01-f12' };
  }
  if (startLine <= 1744) {
    return { kind: 'appendix_5', appendixId: 'AP5', routeAnchor: '#clinamen-ap-1' };
  }
  if (startLine <= 1778) {
    return { kind: 'appendix_6_meta', appendixId: 'AP6', routeAnchor: '#clinamen-ter-latim' };
  }
  if (startLine <= 2456) {
    const bookMatch = /^([IV]+)\./.exec(title) || /^LIVRO ([IV]+)/.exec(title);
    const book = bookMatch ? bookMatch[1] : 'I';
    return { kind: 'appendix_6_pt', appendixId: 'AP6', routeAnchor: `#livro-${book}` };
  }
  if (startLine <= 19994) {
    return { kind: 'appendix_6_bilingual_spread', appendixId: 'AP6', routeAnchor: '#clinamen-ter-latim' };
  }
  return { kind: 'appendix_6_coverage', appendixId: 'AP6', routeAnchor: '#clinamen-ter-latim' };
}

function main() {
  const { payloadBuf, intervals } = extractIfNeeded();
  const { starts, ends } = computeLineByteOffsets(payloadBuf);

  if (starts.length !== EXPECTED_LINES) {
    throw new Error(`Linhas divergentes: esperado ${EXPECTED_LINES}, obtido ${starts.length}`);
  }

  // Build 515 contiguous units and verify round-trip concatenation
  const seenContentHashToId = new Map<string, string>();
  const units = intervals.map((iv, idx) => {
    const id = `U${String(idx + 1).padStart(3, '0')}`;
    const byteStart = starts[iv.startLine - 1];
    const byteEnd = ends[iv.endLine - 1];
    const slice = payloadBuf.subarray(byteStart, byteEnd);
    const sha256 = sha256Buf(slice);
    const normalizedHash = sha256Buf(Buffer.from(slice.toString('utf8').trim(), 'utf8'));
    const classification = classifyUnit(iv.startLine, iv.title);

    let duplicateOfId: string | null = null;
    if (seenContentHashToId.has(normalizedHash)) {
      duplicateOfId = seenContentHashToId.get(normalizedHash)!;
    } else {
      seenContentHashToId.set(normalizedHash, id);
    }

    const copyrightPolicy: 'PUBLICAVEL' | 'LATIM_CONSULTA_ESPANHOL_EXCLUIDO' =
      classification.kind === 'appendix_6_bilingual_spread'
        ? 'LATIM_CONSULTA_ESPANHOL_EXCLUIDO'
        : 'PUBLICAVEL';

    const routeAnchor =
      classification.kind === 'synthesis'
        ? `#clinamen-ter-${id.toLowerCase()}`
        : classification.routeAnchor;

    return {
      id,
      title: iv.title,
      startLine: iv.startLine,
      endLine: iv.endLine,
      byteStart,
      byteEnd,
      byteLength: byteEnd - byteStart,
      sha256,
      kind: classification.kind,
      appendixId: classification.appendixId,
      duplicateOfId,
      copyrightPolicy,
      routeAnchor,
    };
  });

  // Strict byte-level concatenation proof
  const reassembled = Buffer.concat(units.map((u) => payloadBuf.subarray(u.byteStart, u.byteEnd)));
  if (reassembled.length !== EXPECTED_BYTES) {
    throw new Error(`Concatenação falhou no tamanho: ${reassembled.length} !== ${EXPECTED_BYTES}`);
  }
  const reassembledSha = sha256Buf(reassembled);
  if (reassembledSha !== EXPECTED_SHA256) {
    throw new Error(`Concatenação falhou no SHA-256: ${reassembledSha} !== ${EXPECTED_SHA256}`);
  }

  // Extract Synthesis verbatim sections (L1–L227)
  const synthesisSections = units
    .filter((u) => u.kind === 'synthesis')
    .map((u) => ({
      id: u.id,
      anchor: `clinamen-ter-${u.id.toLowerCase()}`,
      title: u.title,
      startLine: u.startLine,
      endLine: u.endLine,
      byteStart: u.byteStart,
      byteEnd: u.byteEnd,
      sha256: u.sha256,
      markdownBody: payloadBuf.subarray(u.byteStart, u.byteEnd).toString('utf8').trim(),
    }));

  // Extract Appendix 1 structured text (L228–L349; excluding 418 raw URLs L350–L768 which stay summarized)
  const appendix1Sections = units
    .filter((u) => u.kind === 'appendix_1')
    .map((u) => ({
      id: u.id,
      title: u.title,
      startLine: u.startLine,
      endLine: u.endLine,
      sha256: u.sha256,
      isUrlListSummaryOnly: u.startLine >= 350,
      body:
        u.startLine >= 350
          ? 'Lista bruta de 417 endereços extraídos (não auditados integralmente; preservada no corpus privado private_corpus/RELATORIO_TERAPEUTICA_INTEGRAL_e0cc5150.md L350–L768 e inventariada sem promoção a verificação externa).'
          : payloadBuf.subarray(u.byteStart, u.byteEnd).toString('utf8').trim(),
    }));

  // Extract Appendix 6 metadata + coverage record (L1745–L1778 and L19995–L20035)
  const appendix6MetaAndRecord = units
    .filter((u) => u.kind === 'appendix_6_meta' || u.kind === 'appendix_6_coverage')
    .map((u) => ({
      id: u.id,
      title: u.title,
      startLine: u.startLine,
      endLine: u.endLine,
      sha256: u.sha256,
      body: payloadBuf.subarray(u.byteStart, u.byteEnd).toString('utf8').trim(),
    }));

  // Extract ONLY Latin blocks from Appendix 6 Part II (strictly excluding Spanish translation)
  const latinSpreads: {
    id: string;
    unitId: string;
    book: 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI';
    pdfPages: string;
    printedPages: string;
    startLine: number;
    endLine: number;
    sha256: string;
    latinText: string;
  }[] = [];

  const spreadUnits = units.filter((u) => u.kind === 'appendix_6_bilingual_spread');
  const latinBlockRegex = /\*\*Latim — texto de origem · PDF ([^\n]+)\*\*\n\n```text\n([\s\S]*?)```/;

  for (const u of spreadUnits) {
    const titleMatch = /^Livro (I|II|III|IV|V|VI) — PDF ([^ ]+) \(páginas impressas ([^)]+)\)$/.exec(u.title);
    if (!titleMatch) continue;
    const rawSlice = payloadBuf.subarray(u.byteStart, u.byteEnd).toString('utf8');
    const lm = latinBlockRegex.exec(rawSlice);
    if (!lm) continue;
    const latinText = lm[2].trimEnd();
    latinSpreads.push({
      id: `LAT-${String(latinSpreads.length + 1).padStart(3, '0')}`,
      unitId: u.id,
      book: titleMatch[1] as 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI',
      pdfPages: titleMatch[2],
      printedPages: titleMatch[3],
      startLine: u.startLine,
      endLine: u.endLine,
      sha256: sha256Buf(Buffer.from(latinText, 'utf8')),
      latinText,
    });
  }

  // Verify zero Spanish translation markers leaked into latinSpreads
  for (const sp of latinSpreads) {
    if (sp.latinText.includes('Espanhol — tradução')) {
      throw new Error(`Vazamento de bloco espanhol detectado em ${sp.id}`);
    }
  }

  const duplicateCount = units.filter((u) => u.duplicateOfId !== null).length;

  const manifestTs = `/* eslint-disable */
/**
 * ARQUIVO GERADO DETERMINISTICAMENTE por scripts/buildTherapeuticCorpus.ts
 * Fonte privada: private_corpus/RELATORIO_TERAPEUTICA_INTEGRAL_e0cc5150.md
 * NÃO contém tradução espanhola protegida do Apêndice 6.
 */

export interface TherapeuticManifestUnit {
  id: string;
  title: string;
  startLine: number;
  endLine: number;
  byteStart: number;
  byteEnd: number;
  byteLength: number;
  sha256: string;
  kind:
    | 'synthesis'
    | 'appendix_1'
    | 'appendix_2'
    | 'appendix_3'
    | 'appendix_4'
    | 'appendix_5'
    | 'appendix_6_meta'
    | 'appendix_6_pt'
    | 'appendix_6_bilingual_spread'
    | 'appendix_6_coverage';
  appendixId: 'SINTESE' | 'AP1' | 'AP2' | 'AP3' | 'AP4' | 'AP5' | 'AP6';
  duplicateOfId: string | null;
  copyrightPolicy: 'PUBLICAVEL' | 'LATIM_CONSULTA_ESPANHOL_EXCLUIDO';
  routeAnchor: string;
}

export interface TherapeuticSynthesisSection {
  id: string;
  anchor: string;
  title: string;
  startLine: number;
  endLine: number;
  byteStart: number;
  byteEnd: number;
  sha256: string;
  markdownBody: string;
}

export interface TherapeuticAppendixSection {
  id: string;
  title: string;
  startLine: number;
  endLine: number;
  sha256: string;
  isUrlListSummaryOnly?: boolean;
  body: string;
}

export const THERAPEUTIC_CORPUS_META = {
  privateFilename: 'RELATORIO_TERAPEUTICA_INTEGRAL_e0cc5150.md',
  exactBytes: ${EXPECTED_BYTES},
  exactLines: ${EXPECTED_LINES},
  sha256: '${EXPECTED_SHA256}',
  totalUnits: ${units.length},
  duplicateUnitsDetected: ${duplicateCount},
  latinSpreadsExtracted: ${latinSpreads.length},
  spanishTranslationExcludedFromPublicBundle: true,
  byteLevelRoundTripVerified: true,
  embeddedAppendicesInventory: [
    {
      appendixId: 'AP1',
      filename: 'CONFUNDIMENTO_POLITICAS_PUBLICAS.md',
      bytes: 28882,
      sha256: 'ca8843e820b0b136f9931913d259d728d3f878dd5915a631053d46d229a649a5',
      lineRange: 'L228–L768',
      note: 'Reprodução integral no corpus privado; lista bruta de endereços não auditados L350–L768.',
    },
    {
      appendixId: 'AP2',
      filename: 'LVCRETIVS_consolidacao_ampliada (1).md',
      bytes: 44099,
      sha256: 'f8c0534054aaf85bf889358c776e7f80d938161a8c04e44016f91290c5689eda',
      lineRange: 'L769–L1101',
      note: 'Inclui Parte II (§§1–12), Apêndice Integral (§§1–14), Apêndice A (Curva) e Apêndice B (Preliminar).',
    },
    {
      appendixId: 'AP3',
      filename: 'LVCRETIVS_curva_de_confusao.md',
      bytes: 7157,
      sha256: 'dec1b42a629075d5f339eed35b3e1accf6c226027d580bb5fed0194fe69d8b50',
      lineRange: 'L1102–L1177',
      note: 'Ocorrência integral preservada; compartilha conteúdo com Apêndice A embutido no AP2 (L968–L1038).',
    },
    {
      appendixId: 'AP4',
      filename: 'LVCRETIVS_formalizacao_cientifica.md',
      bytes: 45267,
      sha256: 'd935b14dd1e68e246011f64c6f5467d96d8c3c8ee3ffada07a0ab03fc37a6cc2',
      lineRange: 'L1178–L1679',
      note: 'Formalização matemática e estatística (§§1–12) e inventário de 412 cadeias URL.',
    },
    {
      appendixId: 'AP5',
      filename: 'LVCRETIVS_metodo_fenomenologico_preliminar (1).md',
      bytes: 7674,
      sha256: 'ebc7ba37a3bd359e3688d8119f0c66ebde75a746feef76448744a7d7de6864a8',
      lineRange: 'L1680–L1744',
      note: 'Versão histórica preliminar em 10 etapas; compartilha conteúdo com Apêndice B embutido no AP2 (L1039–L1101).',
    },
    {
      appendixId: 'AP6',
      filename: 'Lucrecio_De_Rerum_Natura.md',
      bytes: 923983,
      sha256: '88780438a7821b4b6084c4eb9961dc4098faa547514a979776640be70c540c83',
      lineRange: 'L1745–L20035',
      note: 'Extração temática em português (101 tópicos) + texto latino consultável (Bosch, Barcelona, 1976); tradução espanhola moderna excluída da interface pública por direitos autorais.',
    },
  ] as const,
} as const;

export const THERAPEUTIC_SYNTHESIS_SECTIONS: TherapeuticSynthesisSection[] = ${JSON.stringify(synthesisSections, null, 2)};

export const THERAPEUTIC_APPENDIX_1_SECTIONS: TherapeuticAppendixSection[] = ${JSON.stringify(appendix1Sections, null, 2)};

export const THERAPEUTIC_APPENDIX_6_RECORD: TherapeuticAppendixSection[] = ${JSON.stringify(appendix6MetaAndRecord, null, 2)};

export const THERAPEUTIC_MANIFEST_UNITS_515: TherapeuticManifestUnit[] = ${JSON.stringify(units, null, 2)};
`;

  const latinTs = `/* eslint-disable */
/**
 * ARQUIVO GERADO DETERMINISTICAMENTE por scripts/buildTherapeuticCorpus.ts
 * Contém exclusivamente o texto primário latino extraído do Apêndice 6 (L2466–L19994)
 * de private_corpus/RELATORIO_TERAPEUTICA_INTEGRAL_e0cc5150.md.
 * Tradução espanhola moderna (Bosch, Barcelona, 1976) estritamente excluída por direitos autorais.
 */

export interface LatinCorpusSpread {
  id: string;
  unitId: string;
  book: 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI';
  pdfPages: string;
  printedPages: string;
  startLine: number;
  endLine: number;
  sha256: string;
  latinText: string;
}

export const LATIN_EDITION_METADATA = {
  workTitle: 'De rerum natura (texto latino extraído do corpus documental)',
  editionIdentified: 'Bosch, Barcelona, 1976; dois volumes bilíngues (arquivo-fonte Lucrecio. - De la Naturaleza - De Rerum Natura.pdf)',
  pdfSourceBytes: 15143119,
  pdfSourceSha256: '201d11330be2022413fcff3fbfff81b4661ea6d71a7de634fe9f58f70ec13a15',
  totalSpreads: ${latinSpreads.length},
  completenessStatus: 'SELETIVO_COM_EXCLUSOES_DELIBERADAS_E_LACUNAS_OCR' as const,
  spanishTranslationPolicy:
    'A tradução moderna em espanhol presente na edição bilíngue anexa foi estritamente excluída da interface e dos pacotes públicos por direitos autorais; apenas o texto latino antigo do corpus é exibido para consulta documental.',
  ocrAndLacunaeWarning:
    'Texto oriundo de camada OCR sem conferência filológica linha a linha. Pode conter caracteres trocados, lacunas, hifens de fim de linha e marcas marginais ⟦n⟧ não certificadas verso a verso. Nenhum verso foi inventado ou completado por memória.',
  deliberateExclusions: [
    'Livro I: PDF 72–73 e trecho inicial de 74–75 (invocação); digressão em 82–83; trecho inicial de 136–137.',
    'Livro III: trecho inicial de 236–237 (elogio).',
    'Livro IV: PDF 324–325 e trecho inicial de 326–327 (proêmio repetido).',
    'Livro V: trecho inicial de 416–417 (elogio).',
    'Livro VI: trecho inicial de 522–523 (elogio).',
    'Excluídos globalmente: capas, índices, introdução, cronologia, bibliografia, notas de rodapé e aparato crítico.',
  ] as const,
} as const;

export const LATIN_CORPUS_SPREADS: LatinCorpusSpread[] = ${JSON.stringify(latinSpreads, null, 2)};
`;

  fs.writeFileSync(OUT_MANIFEST_PATH, manifestTs, 'utf8');
  fs.writeFileSync(OUT_LATIN_PATH, latinTs, 'utf8');

  console.log('EXTRACTION & MANIFEST OK:', {
    privateReportPath: PRIVATE_REPORT_PATH,
    bytes: payloadBuf.length,
    sha256: reassembledSha,
    lines: starts.length,
    units: units.length,
    duplicateUnits: duplicateCount,
    latinSpreads: latinSpreads.length,
  });
}

main();
