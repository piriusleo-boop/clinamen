/**
 * LVCRETIVS — Motor Matemático e Estatístico da Formalização Científica (§§1–9)
 * Reutiliza funções base de lvcretivsMath.ts e implementa os novos motores determinísticos F01–F09
 * com governança fail-closed: rejeita entradas não finitas, propensões nos extremos, matriz singular
 * sem regularização explícita, vazamentos de divisão e chaves inválidas.
 */

import {
  evaluateCountermodels,
  evaluateEValue,
  evaluatePicsSeries,
  evaluateSensitivitySurface,
  type CalcResult,
} from './lvcretivsMath';
import { evaluateMulticlassConfusion } from './clinamenEngine';

export {
  evaluateCountermodels,
  evaluateEValue,
  evaluateMulticlassConfusion,
  evaluatePicsSeries,
  evaluateSensitivitySurface,
};

function isFiniteNum(x: unknown): x is number {
  return typeof x === 'number' && Number.isFinite(x);
}

function medianOfSorted(sorted: number[]): number {
  const n = sorted.length;
  const mid = Math.floor(n / 2);
  return n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

// ---------------------------------------------------------------------------
// F02 — Importador CSV/Tabela com Mapeamento Explícito, Ausência e Duplicidade
// ---------------------------------------------------------------------------

export interface CsvColumnMapping {
  entityKeyCol: string;
  valueCol: string;
  unitCol?: string;
  periodCol?: string;
}

export interface AuditedCsvRow {
  rowIndex: number;
  rawCells: Record<string, string>;
  entityKey: string;
  keyValid: boolean;
  value: number | null;
  isMissing: boolean;
  unit: string;
  period: string;
  conflictNote: string | null;
}

export interface CsvQualityAuditResult {
  nTotal: number;
  headers: string[];
  rawLinesPreserved: string[];
  rows: AuditedCsvRow[];
  missingCountValue: number;
  missingRateValue: number;
  missingCountByColumn: Record<string, { missing: number; rate: number }>;
  entityKeyValid: boolean;
  distinctKeysCount: number | null;
  duplicationRate: number | null;
  duplicationReason: string;
  unitsFound: string[];
  unitsComparable: boolean;
  aggregateSumIfComparable: number | null;
  conflicts: string[];
}

const MISSING_TOKENS = new Set(['', 'null', 'na', 'n/a', 'nan', 'none', '-', 'ausente']);

function parseMissingOrFiniteNumber(raw: string): { isMissing: boolean; value: number | null; invalidNumber: boolean } {
  const trimmed = raw.trim();
  if (MISSING_TOKENS.has(trimmed.toLowerCase())) {
    return { isMissing: true, value: null, invalidNumber: false };
  }
  // Suporta vírgula decimal simples apenas quando não há ponto milhar ambíguo
  const normalized = trimmed.includes(',') && !trimmed.includes('.') ? trimmed.replace(',', '.') : trimmed;
  const num = Number(normalized);
  if (!Number.isFinite(num)) {
    return { isMissing: false, value: null, invalidNumber: true };
  }
  return { isMissing: false, value: num, invalidNumber: false };
}

export function parseAndAuditCsvTable(
  rawText: string,
  mapping: CsvColumnMapping,
  options: { keyMarkedValid?: boolean; delimiter?: ',' | ';' | '\t' | 'auto' } = {}
): CalcResult<CsvQualityAuditResult> {
  if (!rawText || !rawText.trim()) {
    return {
      ok: false,
      code: 'UNDEFINED_N_ZERO',
      reason: 'INDEFINIDO: tabela vazia (N = 0). Não é possível calcular taxa de ausência nem duplicidade.',
    };
  }
  if (rawText.length > 100_000) {
    return { ok: false, code: 'TABLE_TOO_LARGE', reason: 'Tabela excede o limite local de 100 KB.' };
  }

  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) {
    return { ok: false, code: 'UNDEFINED_N_ZERO', reason: 'INDEFINIDO: N = 0 registros.' };
  }

  const firstLine = lines[0];
  const sep =
    options.delimiter && options.delimiter !== 'auto'
      ? options.delimiter
      : firstLine.includes('\t')
        ? '\t'
        : firstLine.includes(';')
          ? ';'
          : ',';

  const splitRow = (line: string) =>
    line.split(sep).map((cell) => cell.trim().replace(/^["']|["']$/g, ''));

  const headers = splitRow(lines[0]);
  if (lines.length < 2) {
    return {
      ok: false,
      code: 'UNDEFINED_N_ZERO',
      reason: 'INDEFINIDO: apenas cabeçalho encontrado (N = 0 linhas de dados).',
    };
  }

  const keyIdx = headers.indexOf(mapping.entityKeyCol);
  const valIdx = headers.indexOf(mapping.valueCol);
  if (valIdx === -1) {
    return {
      ok: false,
      code: 'MISSING_VALUE_MAPPING',
      reason: `Coluna mapeada para valor ("${mapping.valueCol}") não existe no cabeçalho.`,
    };
  }

  const unitIdx = mapping.unitCol ? headers.indexOf(mapping.unitCol) : -1;
  const periodIdx = mapping.periodCol ? headers.indexOf(mapping.periodCol) : -1;

  const rows: AuditedCsvRow[] = [];
  const conflicts: string[] = [];
  const missingByCol: Record<string, number> = {};
  for (const h of headers) missingByCol[h] = 0;

  let missingCountValue = 0;
  let allKeysNonEmptyAndFormatOk = keyIdx !== -1 && (options.keyMarkedValid ?? true);
  const keySeenPeriods = new Map<string, { val: number | null; unit: string; rowIdx: number }>();
  const distinctKeys = new Set<string>();
  const unitsSet = new Set<string>();

  for (let i = 1; i < lines.length; i++) {
    const cells = splitRow(lines[i]);
    if (cells.length !== headers.length) {
      return {
        ok: false,
        code: 'MALFORMED_ROW',
        reason: `Linha ${i + 1}: número de colunas (${cells.length}) difere do cabeçalho (${headers.length}).`,
      };
    }

    const rawCells: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      rawCells[headers[c]] = cells[c];
      if (MISSING_TOKENS.has(cells[c].trim().toLowerCase())) {
        missingByCol[headers[c]] += 1;
      }
    }

    const rawKey = keyIdx !== -1 ? cells[keyIdx] : '';
    const keyValidThisRow =
      rawKey.length > 0 &&
      !/^(invalid|invalida|chave_invalida|null|na|n\/a|-|\*|\?)$/i.test(rawKey) &&
      (options.keyMarkedValid ?? true);
    if (!keyValidThisRow) {
      allKeysNonEmptyAndFormatOk = false;
    }

    const parsedNum = parseMissingOrFiniteNumber(cells[valIdx]);
    if (parsedNum.invalidNumber) {
      return {
        ok: false,
        code: 'INVALID_NUMERIC_TOKEN',
        reason: `Linha ${i + 1} (${mapping.valueCol}): valor "${cells[valIdx]}" não é numérico finito nem ausente declarado.`,
      };
    }
    if (parsedNum.isMissing) missingCountValue += 1;

    const unit = unitIdx !== -1 && cells[unitIdx] ? cells[unitIdx] : 'sem_unidade';
    const period = periodIdx !== -1 && cells[periodIdx] ? cells[periodIdx] : 'único';
    if (!parsedNum.isMissing) {
      unitsSet.add(unit);
    }

    let conflictNote: string | null = null;
    if (keyValidThisRow) {
      distinctKeys.add(rawKey);
      const composite = `${rawKey}::${period}`;
      const prev = keySeenPeriods.get(composite);
      if (prev) {
        if (prev.val !== parsedNum.value || prev.unit !== unit) {
          conflictNote = `Conflito com linha ${prev.rowIdx}: chave "${rawKey}" em "${period}" possui registros divergentes preservados em RAW.`;
        } else {
          conflictNote = `Registro duplicado exato da linha ${prev.rowIdx} para chave "${rawKey}".`;
        }
        conflicts.push(`Linha ${i + 1}: ${conflictNote}`);
      } else {
        keySeenPeriods.set(composite, { val: parsedNum.value, unit, rowIdx: i + 1 });
      }
    }

    rows.push({
      rowIndex: i + 1,
      rawCells,
      entityKey: rawKey,
      keyValid: keyValidThisRow,
      value: parsedNum.value,
      isMissing: parsedNum.isMissing,
      unit,
      period,
      conflictNote,
    });
  }

  const nTotal = rows.length;
  const missingRateValue = missingCountValue / nTotal;
  const missingCountByColumn: Record<string, { missing: number; rate: number }> = {};
  for (const h of headers) {
    missingCountByColumn[h] = {
      missing: missingByCol[h],
      rate: missingByCol[h] / nTotal,
    };
  }

  let distinctKeysCount: number | null = null;
  let duplicationRate: number | null = null;
  let duplicationReason = '';
  if (!allKeysNonEmptyAndFormatOk) {
    duplicationReason =
      'Bloqueado (chave inválida): a taxa de duplicação (N − n_chaves_distintas)/N só é definida quando a chave de entidade é válida em todos os registros.';
  } else {
    distinctKeysCount = distinctKeys.size;
    duplicationRate = (nTotal - distinctKeysCount) / nTotal;
    duplicationReason = `(${nTotal} − ${distinctKeysCount}) / ${nTotal} com chave de entidade validada.`;
  }

  const unitsFound = Array.from(unitsSet);
  const unitsComparable = unitsFound.length <= 1;
  let aggregateSumIfComparable: number | null = null;
  if (unitsComparable) {
    aggregateSumIfComparable = rows.reduce((acc, r) => acc + (r.value ?? 0), 0);
  }

  return {
    ok: true,
    value: {
      nTotal,
      headers,
      rawLinesPreserved: lines,
      rows,
      missingCountValue,
      missingRateValue,
      missingCountByColumn,
      entityKeyValid: allKeysNonEmptyAndFormatOk,
      distinctKeysCount,
      duplicationRate,
      duplicationReason,
      unitsFound,
      unitsComparable,
      aggregateSumIfComparable,
      conflicts,
    },
  };
}

// ---------------------------------------------------------------------------
// F03 — Equações F_{t+1} & X_t + Resíduos MAD com Separação Treino/Avaliação
// ---------------------------------------------------------------------------

export interface TwoEqParams {
  f0: number;
  exposureA: number[];
  covariateZ: number[];
  latentU: number[];
  processNoiseEta: number[];
  obsNoiseEps: number[];
  alphaF: number;
  betaA: number;
  gammaZ: number;
  deltaU: number;
  gainM: number;
  offsetM: number;
  gainMIntervened: number;
  offsetMIntervened: number;
}

export interface TwoEqPoint {
  t: number;
  fPhenomenon: number;
  xBaseline: number;
  xIntervenedM: number;
  diffXOnlyFromM: number;
}

export interface TwoEqResult {
  points: TwoEqPoint[];
  phenomenonInvariantUnderMIntervention: boolean;
}

export function simulateTwoEquationSystem(p: TwoEqParams): CalcResult<TwoEqResult> {
  const n = p.exposureA.length;
  if (
    n === 0 ||
    p.covariateZ.length !== n ||
    p.latentU.length !== n ||
    p.processNoiseEta.length !== n ||
    p.obsNoiseEps.length !== n
  ) {
    return {
      ok: false,
      code: 'SERIES_LENGTH_MISMATCH',
      reason: 'As séries A_t, Z_t, U_t, η_t e ε_t devem ser não vazias e ter o mesmo comprimento.',
    };
  }
  const scalars = [p.f0, p.alphaF, p.betaA, p.gammaZ, p.deltaU, p.gainM, p.offsetM, p.gainMIntervened, p.offsetMIntervened];
  if (
    scalars.some((v) => !isFiniteNum(v)) ||
    [...p.exposureA, ...p.covariateZ, ...p.latentU, ...p.processNoiseEta, ...p.obsNoiseEps].some((v) => !isFiniteNum(v))
  ) {
    return { ok: false, code: 'NON_FINITE', reason: 'Todos os parâmetros e séries do sistema de equações devem ser finitos.' };
  }

  const points: TwoEqPoint[] = [];
  let fCurr = p.f0;
  for (let t = 0; t < n; t++) {
    const xBase = p.gainM * fCurr + 0.25 * p.covariateZ[t] + 0.15 * p.latentU[t] + p.offsetM + p.obsNoiseEps[t];
    const xIntM =
      p.gainMIntervened * fCurr + 0.25 * p.covariateZ[t] + 0.15 * p.latentU[t] + p.offsetMIntervened + p.obsNoiseEps[t];
    points.push({
      t,
      fPhenomenon: fCurr,
      xBaseline: xBase,
      xIntervenedM: xIntM,
      diffXOnlyFromM: xIntM - xBase,
    });
    fCurr =
      p.alphaF * fCurr +
      p.betaA * p.exposureA[t] +
      p.gammaZ * p.covariateZ[t] +
      p.deltaU * p.latentU[t] +
      p.processNoiseEta[t];
  }

  return {
    ok: true,
    value: {
      points,
      phenomenonInvariantUnderMIntervention: true,
    },
  };
}

export interface PairedObsPred {
  label?: string;
  observed: number;
  expected: number;
}

export interface TrainEvalResidualItem {
  label: string;
  observed: number;
  expected: number;
  delta: number;
  absDevFromTrainMed: number;
  robustScoreS: number | null;
}

export interface TrainTestMadResult {
  unit: string;
  referenceDesc: string;
  trainMedian: number;
  trainMad: number;
  scaleSigma: number | null;
  madZeroBlocked: boolean;
  madZeroNote: string | null;
  trainItems: TrainEvalResidualItem[];
  evalItems: TrainEvalResidualItem[];
  causalityWarning: string;
}

export function evaluateTrainTestResidualsMad(input: {
  trainPairs: PairedObsPred[];
  evalPairs: PairedObsPred[];
  unit: string;
  referenceDesc: string;
}): CalcResult<TrainTestMadResult> {
  if (!input.referenceDesc.trim() || !input.unit.trim()) {
    return {
      ok: false,
      code: 'MISSING_REFERENCE',
      reason: 'Bloqueado: unidade e descrição da referência ajustada no treino são obrigatórias.',
    };
  }
  if (!Array.isArray(input.trainPairs) || input.trainPairs.length === 0 || !Array.isArray(input.evalPairs) || input.evalPairs.length === 0) {
    return {
      ok: false,
      code: 'EMPTY_SPLIT',
      reason: 'Treino e avaliação devem conter ao menos um par (observado, previsto).',
    };
  }
  const allPairs = [...input.trainPairs, ...input.evalPairs];
  if (allPairs.some((p) => !isFiniteNum(p.observed) || !isFiniteNum(p.expected))) {
    return { ok: false, code: 'NON_FINITE', reason: 'Todos os valores observados e previstos devem ser finitos.' };
  }

  const trainDeltas = input.trainPairs.map((p) => p.observed - p.expected);
  const trainMed = medianOfSorted([...trainDeltas].sort((a, b) => a - b));
  const trainAbsDevs = trainDeltas.map((d) => Math.abs(d - trainMed));
  const trainMad = medianOfSorted([...trainAbsDevs].sort((a, b) => a - b));

  const madZeroBlocked = trainMad <= 0;
  const scaleSigma = madZeroBlocked ? null : 1.4826 * trainMad;

  const mapItem = (p: PairedObsPred, idx: number, prefix: string): TrainEvalResidualItem => {
    const delta = p.observed - p.expected;
    const absDevFromTrainMed = Math.abs(delta - trainMed);
    return {
      label: p.label || `${prefix}-${idx + 1}`,
      observed: p.observed,
      expected: p.expected,
      delta,
      absDevFromTrainMed,
      robustScoreS: scaleSigma !== null ? absDevFromTrainMed / scaleSigma : null,
    };
  };

  return {
    ok: true,
    value: {
      unit: input.unit.trim(),
      referenceDesc: input.referenceDesc.trim(),
      trainMedian: trainMed,
      trainMad,
      scaleSigma,
      madZeroBlocked,
      madZeroNote: madZeroBlocked
        ? 'MAD = 0 no treino: escore robusto S bloqueado (INDEFINIDO) por denominador nulo; resíduos δ e mediana são preservados.'
        : null,
      trainItems: input.trainPairs.map((p, i) => mapItem(p, i, 'TR')),
      evalItems: input.evalPairs.map((p, i) => mapItem(p, i, 'EV')),
      causalityWarning:
        'Resíduo δ = X − X̂ é discrepância descritiva sob referência de treino: NÃO prova indeterminismo nem identifica confundidor ou causa.',
    },
  };
}

// ---------------------------------------------------------------------------
// F04 — Padronização, IPW & AIPW
// ---------------------------------------------------------------------------

export interface StratumStandardizationInput {
  stratum: string;
  meanY1: number;
  meanY0: number;
  pZ: number;
  n1: number;
  n0: number;
}

export interface StandardizationResult {
  ate: number;
  sumPZ: number;
  strataContributions: { stratum: string; diff: number; weightedContribution: number }[];
  identificationAssumptions: string[];
}

export function evaluateStandardizationATE(strata: StratumStandardizationInput[]): CalcResult<StandardizationResult> {
  if (!Array.isArray(strata) || strata.length === 0) {
    return { ok: false, code: 'EMPTY_STRATA', reason: 'Forneça ao menos um estrato Z para padronização.' };
  }
  let sumPZ = 0;
  const strataContributions: { stratum: string; diff: number; weightedContribution: number }[] = [];
  let ate = 0;

  for (const s of strata) {
    if (!isFiniteNum(s.meanY1) || !isFiniteNum(s.meanY0) || !isFiniteNum(s.pZ) || s.pZ < 0) {
      return { ok: false, code: 'INVALID_STRATUM_VALUE', reason: `Estrato "${s.stratum}": médias e pesos P(Z=z) devem ser finitos e P(Z=z) ≥ 0.` };
    }
    if (!Number.isInteger(s.n1) || !Number.isInteger(s.n0) || s.n1 <= 0 || s.n0 <= 0) {
      return {
        ok: false,
        code: 'POSITIVITY_VIOLATION',
        reason: `Violação de suporte/positividade no estrato "${s.stratum}": ambos os braços (A=1 e A=0) exigem n > 0.`,
      };
    }
    sumPZ += s.pZ;
    const diff = s.meanY1 - s.meanY0;
    const weightedContribution = diff * s.pZ;
    ate += weightedContribution;
    strataContributions.push({ stratum: s.stratum, diff, weightedContribution });
  }

  if (Math.abs(sumPZ - 1) > 1e-6) {
    return {
      ok: false,
      code: 'WEIGHTS_SUM',
      reason: `Os pesos populacionais P(Z=z) devem somar 1.0 (soma atual: ${sumPZ.toFixed(6)}).`,
    };
  }

  return {
    ok: true,
    value: {
      ate,
      sumPZ,
      strataContributions,
      identificationAssumptions: [
        'Consistência: Y = Y(a) quando A = a.',
        'Positividade: 0 < P(A=1|Z=z) < 1 para todo estrato com P(Z=z) > 0.',
        'Intercambialidade condicional: Y(1), Y(0) ⊥ A | Z (ausência de confundimento latente U).',
      ],
    },
  };
}

export interface PropensityRow {
  id: string;
  a: 0 | 1 | number;
  y: number;
  e: number;
  m0?: number;
  m1?: number;
}

export interface IpwAipwRowContrib {
  id: string;
  a: 0 | 1;
  y: number;
  e: number;
  ipwWeight: number;
  contribution: number;
}

export interface CausalWeightEstimatorResult {
  estimator: 'IPW' | 'AIPW';
  n: number;
  estimate: number;
  treatedCount: number;
  controlCount: number;
  minPropensity: number;
  maxPropensity: number;
  maxIpwWeight: number;
  effectiveSampleSize: number;
  extremeWeightWarning: string | null;
  originDeclared: string;
  rows: IpwAipwRowContrib[];
  epistemicWarning: string;
}

export function evaluateIpwEstimator(rows: PropensityRow[], propensityOrigin: string): CalcResult<CausalWeightEstimatorResult> {
  if (!propensityOrigin.trim()) {
    return { ok: false, code: 'MISSING_ORIGIN', reason: 'Declare a origem das propensões e(Z) antes do cálculo IPW.' };
  }
  if (!Array.isArray(rows) || rows.length === 0) {
    return { ok: false, code: 'EMPTY_N', reason: 'INDEFINIDO: N = 0 linhas fornecidas para IPW.' };
  }

  const outRows: IpwAipwRowContrib[] = [];
  let sumContrib = 0;
  let sumW = 0;
  let sumW2 = 0;
  let minE = 1;
  let maxE = 0;
  let maxW = 0;
  let treatedCount = 0;
  let controlCount = 0;

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (r.a !== 0 && r.a !== 1) {
      return { ok: false, code: 'INVALID_TREATMENT', reason: `Linha ${i + 1}: tratamento A deve ser estritamente 0 ou 1.` };
    }
    if (!isFiniteNum(r.y) || !isFiniteNum(r.e)) {
      return { ok: false, code: 'NON_FINITE', reason: `Linha ${i + 1}: desfecho Y e propensão e(Z) devem ser finitos.` };
    }
    if (r.e <= 0 || r.e >= 1) {
      return {
        ok: false,
        code: 'POSITIVITY_EXTREME_E',
        reason: `Bloqueado (violação de positividade): propensão e = ${r.e} na linha ${i + 1} (exige-se estritamente 0 < e < 1; e = 0 ou 1 proibido).`,
      };
    }

    const contribution = r.a === 1 ? (r.a * r.y) / r.e : -((1 - r.a) * r.y) / (1 - r.e);
    const ipwWeight = r.a === 1 ? 1 / r.e : 1 / (1 - r.e);
    if (r.a === 1) treatedCount += 1;
    else controlCount += 1;

    minE = Math.min(minE, r.e);
    maxE = Math.max(maxE, r.e);
    maxW = Math.max(maxW, ipwWeight);
    sumW += ipwWeight;
    sumW2 += ipwWeight * ipwWeight;
    sumContrib += contribution;
    outRows.push({ id: r.id || `obs-${i + 1}`, a: r.a, y: r.y, e: r.e, ipwWeight, contribution });
  }

  const n = outRows.length;
  const effectiveSampleSize = sumW2 > 0 ? (sumW * sumW) / sumW2 : 0;
  const extremeWeightWarning =
    maxW >= 10
      ? `Peso extremo detectado (máx = ${maxW.toFixed(2)}): não é realizado corte silencioso; avalie suporte/positividade.`
      : treatedCount === 0 || controlCount === 0
        ? 'Atenção: ausência de observações em um dos braços de tratamento compromete a estimativa empírica.'
        : null;

  return {
    ok: true,
    value: {
      estimator: 'IPW',
      n,
      estimate: sumContrib / n,
      treatedCount,
      controlCount,
      minPropensity: minE,
      maxPropensity: maxE,
      maxIpwWeight: maxW,
      effectiveSampleSize,
      extremeWeightWarning,
      originDeclared: propensityOrigin.trim(),
      rows: outRows,
      epistemicWarning:
        'Estimativa numérica IPW separada de identificação causal: requer consistência, positividade e ausência de confundimento latente U.',
    },
  };
}

export function evaluateAipwEstimator(rows: PropensityRow[], modelOrigin: string): CalcResult<CausalWeightEstimatorResult> {
  if (!modelOrigin.trim()) {
    return { ok: false, code: 'MISSING_ORIGIN', reason: 'Declare a origem das propensões e(Z) e dos modelos m0, m1.' };
  }
  if (!Array.isArray(rows) || rows.length === 0) {
    return { ok: false, code: 'EMPTY_N', reason: 'INDEFINIDO: N = 0 linhas fornecidas para AIPW.' };
  }

  const outRows: IpwAipwRowContrib[] = [];
  let sumContrib = 0;
  let sumW = 0;
  let sumW2 = 0;
  let minE = 1;
  let maxE = 0;
  let maxW = 0;
  let treatedCount = 0;
  let controlCount = 0;

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (r.a !== 0 && r.a !== 1) {
      return { ok: false, code: 'INVALID_TREATMENT', reason: `Linha ${i + 1}: tratamento A deve ser estritamente 0 ou 1.` };
    }
    if (!isFiniteNum(r.y) || !isFiniteNum(r.e) || !isFiniteNum(r.m0) || !isFiniteNum(r.m1)) {
      return { ok: false, code: 'NON_FINITE', reason: `Linha ${i + 1}: Y, e(Z), m0 e m1 devem ser números finitos.` };
    }
    if (r.e <= 0 || r.e >= 1) {
      return {
        ok: false,
        code: 'POSITIVITY_EXTREME_E',
        reason: `Bloqueado (violação de positividade): propensão e = ${r.e} na linha ${i + 1} (exige-se estritamente 0 < e < 1).`,
      };
    }

    const contribution =
      r.m1 - r.m0 + (r.a * (r.y - r.m1)) / r.e - ((1 - r.a) * (r.y - r.m0)) / (1 - r.e);
    const ipwWeight = r.a === 1 ? 1 / r.e : 1 / (1 - r.e);
    if (r.a === 1) treatedCount += 1;
    else controlCount += 1;

    minE = Math.min(minE, r.e);
    maxE = Math.max(maxE, r.e);
    maxW = Math.max(maxW, ipwWeight);
    sumW += ipwWeight;
    sumW2 += ipwWeight * ipwWeight;
    sumContrib += contribution;
    outRows.push({ id: r.id || `obs-${i + 1}`, a: r.a, y: r.y, e: r.e, ipwWeight, contribution });
  }

  const n = outRows.length;
  const effectiveSampleSize = sumW2 > 0 ? (sumW * sumW) / sumW2 : 0;
  const extremeWeightWarning =
    maxW >= 10
      ? `Peso extremo detectado (máx = ${maxW.toFixed(2)}): mantido sem corte automático para inspeção.`
      : treatedCount === 0 || controlCount === 0
        ? 'Atenção: ausência de observações em um dos braços de tratamento.'
        : null;

  return {
    ok: true,
    value: {
      estimator: 'AIPW',
      n,
      estimate: sumContrib / n,
      treatedCount,
      controlCount,
      minPropensity: minE,
      maxPropensity: maxE,
      maxIpwWeight: maxW,
      effectiveSampleSize,
      extremeWeightWarning,
      originDeclared: modelOrigin.trim(),
      rows: outRows,
      epistemicWarning:
        'Dupla robustez (AIPW) protege contra má especificação de UM dos modelos (propensão ou desfecho), mas NÃO elimina confundimento latente U.',
    },
  };
}

// ---------------------------------------------------------------------------
// F05 — Mahalanobis, CUSUM Unilateral, Matriz com Denominador Parcial, Curva Empírica
// ---------------------------------------------------------------------------

export interface MahalanobisResult {
  dimension: number;
  distanceSquared: number;
  distance: number;
  regularized: boolean;
  ridgeLambda: number;
  solutionVector: number[];
}

export function evaluateMahalanobis(
  x: number[],
  mu: number[],
  sigma: number[][],
  ridgeLambda = 0
): CalcResult<MahalanobisResult> {
  const d = x.length;
  if (d === 0 || mu.length !== d || sigma.length !== d || sigma.some((row) => row.length !== d)) {
    return {
      ok: false,
      code: 'DIMENSION_MISMATCH',
      reason: 'Vetor x, média μ e matriz de covariância Σ devem ter dimensão compatível d×d com d ≥ 1.',
    };
  }
  if (!isFiniteNum(ridgeLambda) || ridgeLambda < 0) {
    return { ok: false, code: 'INVALID_RIDGE', reason: 'Parâmetro de regularização λ deve ser finito e ≥ 0.' };
  }
  if (x.some((v) => !isFiniteNum(v)) || mu.some((v) => !isFiniteNum(v)) || sigma.some((r) => r.some((v) => !isFiniteNum(v)))) {
    return { ok: false, code: 'NON_FINITE', reason: 'Entradas x, μ e Σ devem conter apenas números finitos.' };
  }

  for (let i = 0; i < d; i++) {
    for (let j = i + 1; j < d; j++) {
      if (Math.abs(sigma[i][j] - sigma[j][i]) > 1e-8) {
        return { ok: false, code: 'NON_SYMMETRIC_SIGMA', reason: 'Matriz Σ deve ser simétrica (Σ_ij = Σ_ji).' };
      }
    }
  }

  // Σ_eff = Σ + ridgeLambda * I
  const eff: number[][] = sigma.map((row, i) => row.map((v, j) => (i === j ? v + ridgeLambda : v)));

  // Fatoração de Cholesky L * L^T = Σ_eff para verificar definibilidade positiva e resolver sistema linear sem inversão explícita
  const L: number[][] = Array.from({ length: d }, () => Array(d).fill(0));
  for (let i = 0; i < d; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = eff[i][j];
      for (let k = 0; k < j; k++) {
        sum -= L[i][k] * L[j][k];
      }
      if (i === j) {
        if (sum <= 1e-12) {
          return {
            ok: false,
            code: 'SINGULAR_COVARIANCE',
            reason:
              ridgeLambda === 0
                ? 'Bloqueado: matriz de covariância Σ singular ou não definida positiva. Habilite regularização explícita λI ou justifique alternativa.'
                : `Bloqueado: mesmo com regularização λ=${ridgeLambda}, Σ + λI permanece singular ou indefinida.`,
          };
        }
        L[i][j] = Math.sqrt(sum);
      } else {
        L[i][j] = sum / L[j][j];
      }
    }
  }

  const diff = x.map((xi, i) => xi - mu[i]);
  // Resolve L y = diff
  const y = Array(d).fill(0);
  for (let i = 0; i < d; i++) {
    let s = diff[i];
    for (let k = 0; k < i; k++) s -= L[i][k] * y[k];
    y[i] = s / L[i][i];
  }
  // Resolve L^T v = y (=> Σ_eff v = diff)
  const v = Array(d).fill(0);
  for (let i = d - 1; i >= 0; i--) {
    let s = y[i];
    for (let k = i + 1; k < d; k++) s -= L[k][i] * v[k];
    v[i] = s / L[i][i];
  }

  const distanceSquared = diff.reduce((acc, di, i) => acc + di * v[i], 0);
  if (!isFiniteNum(distanceSquared) || distanceSquared < -1e-12) {
    return { ok: false, code: 'NUMERIC_ERROR', reason: 'Erro numérico ao calcular distância de Mahalanobis.' };
  }
  const safeD2 = Math.max(0, distanceSquared);

  return {
    ok: true,
    value: {
      dimension: d,
      distanceSquared: safeD2,
      distance: Math.sqrt(safeD2),
      regularized: ridgeLambda > 0,
      ridgeLambda,
      solutionVector: v,
    },
  };
}

export interface CusumStepResult {
  t: number;
  r: number;
  g: number;
  signal: boolean; // estritamente G_t > h
}

export interface UnilateralCusumResult {
  k: number;
  h: number;
  autoReset: boolean;
  steps: CusumStepResult[];
  signalIndices: number[];
  maxG: number;
}

export function evaluateUnilateralCusum(
  series: number[],
  k: number,
  h: number,
  autoReset = false
): CalcResult<UnilateralCusumResult> {
  if (!Array.isArray(series) || series.length === 0) {
    return { ok: false, code: 'EMPTY_SERIES', reason: 'Série r_t não pode ser vazia para CUSUM.' };
  }
  if (!isFiniteNum(k) || !isFiniteNum(h) || h <= 0) {
    return { ok: false, code: 'INVALID_CUSUM_PARAMS', reason: 'Parâmetros k (finito) e h (> 0 finito) são obrigatórios.' };
  }
  if (series.some((v) => !isFiniteNum(v))) {
    return { ok: false, code: 'NON_FINITE', reason: 'Todos os valores r_t da série devem ser finitos.' };
  }

  const steps: CusumStepResult[] = [];
  const signalIndices: number[] = [];
  let gPrev = 0;
  let maxG = 0;

  for (let i = 0; i < series.length; i++) {
    const r = series[i];
    const g = Math.max(0, gPrev + r - k);
    // Regra estrita da Seção 5: sinal apenas quando G_t > h (G_t = h não emite sinal!)
    const signal = g > h;
    if (signal) signalIndices.push(i + 1);
    maxG = Math.max(maxG, g);
    steps.push({ t: i + 1, r, g, signal });
    gPrev = signal && autoReset ? 0 : g;
  }

  return {
    ok: true,
    value: {
      k,
      h,
      autoReset,
      steps,
      signalIndices,
      maxG,
    },
  };
}

export interface PartialDenomConfusionMetrics {
  n: number;
  vp: number;
  vn: number;
  fp: number;
  fn: number;
  prevalence: number;
  fpOverN: number;
  fnOverN: number;
  totalError: number;
  fpr: number | null;
  fnr: number | null;
  balancedError: number | null;
  precision: number | null;
  recall: number | null;
  specificity: number | null;
  f1: number | null;
  undefinedMetrics: string[];
}

export function evaluateClassificationMatrixPartial(
  vp: number,
  vn: number,
  fp: number,
  fn: number
): CalcResult<PartialDenomConfusionMetrics> {
  const counts = [vp, vn, fp, fn];
  if (counts.some((c) => !isFiniteNum(c) || c < 0 || !Number.isInteger(c))) {
    return { ok: false, code: 'INVALID_COUNTS', reason: 'VP, VN, FP e FN devem ser inteiros não negativos.' };
  }
  const n = vp + vn + fp + fn;
  if (n <= 0) {
    return { ok: false, code: 'EMPTY_MATRIX', reason: 'INDEFINIDO: N = VP + VN + FP + FN é zero.' };
  }

  const posTotal = vp + fn;
  const negTotal = vn + fp;
  const predPos = vp + fp;

  const fpr = negTotal > 0 ? fp / negTotal : null;
  const fnr = posTotal > 0 ? fn / posTotal : null;
  const specificity = negTotal > 0 ? vn / negTotal : null;
  const recall = posTotal > 0 ? vp / posTotal : null;
  const precision = predPos > 0 ? vp / predPos : null;
  const balancedError = fpr !== null && fnr !== null ? (fpr + fnr) / 2 : null;
  const f1 =
    precision !== null && recall !== null && precision + recall > 0
      ? (2 * precision * recall) / (precision + recall)
      : null;

  const undefinedMetrics: string[] = [];
  if (fpr === null) undefinedMetrics.push('FPR (FP+VN=0)');
  if (specificity === null) undefinedMetrics.push('Especificidade (VN+FP=0)');
  if (fnr === null) undefinedMetrics.push('FNR (FN+VP=0)');
  if (recall === null) undefinedMetrics.push('Recall (VP+FN=0)');
  if (precision === null) undefinedMetrics.push('Precisão (VP+FP=0)');
  if (balancedError === null) undefinedMetrics.push('Erro balanceado');

  return {
    ok: true,
    value: {
      n,
      vp,
      vn,
      fp,
      fn,
      prevalence: posTotal / n,
      fpOverN: fp / n,
      fnOverN: fn / n,
      totalError: (fp + fn) / n,
      fpr,
      fnr,
      balancedError,
      precision,
      recall,
      specificity,
      f1,
      undefinedMetrics,
    },
  };
}

export interface FullEmpiricalThresholdPoint extends PartialDenomConfusionMetrics {
  tau: number;
}

export interface EmpiricalAllThresholdsCurveResult {
  referenceDef: string;
  populationScope: string;
  n: number;
  positiveCount: number;
  negativeCount: number;
  prevalence: number;
  distinctScoresCount: number;
  points: FullEmpiricalThresholdPoint[];
}

export function evaluateEmpiricalCurveAllThresholds(
  records: { score: number; label: unknown }[],
  referenceDef: string,
  populationScope: string
): CalcResult<EmpiricalAllThresholdsCurveResult> {
  if (!referenceDef.trim() || !populationScope.trim()) {
    return {
      ok: false,
      code: 'MISSING_REFERENCE',
      reason: 'Bloqueado: definição da referência Y e escopo populacional são obrigatórios.',
    };
  }
  if (!Array.isArray(records) || records.length === 0) {
    return { ok: false, code: 'EMPTY_N', reason: 'INDEFINIDO: conjunto vazio (N = 0).' };
  }

  const clean: { score: number; y: 0 | 1 }[] = [];
  let pos = 0;
  let neg = 0;
  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    if (!isFiniteNum(r.score)) {
      return { ok: false, code: 'NON_FINITE', reason: `Registro #${i + 1}: escore não finito.` };
    }
    if (r.label === 1 || r.label === true) {
      clean.push({ score: r.score, y: 1 });
      pos += 1;
    } else if (r.label === 0 || r.label === false) {
      clean.push({ score: r.score, y: 0 });
      neg += 1;
    } else {
      return { ok: false, code: 'INVALID_LABEL', reason: `Registro #${i + 1}: rótulo inválido "${String(r.label)}".` };
    }
  }

  const distinctScores = Array.from(new Set(clean.map((r) => r.score))).sort((a, b) => a - b);
  const maxScore = distinctScores[distinctScores.length - 1];
  const thresholds = [...distinctScores, Number((maxScore + 1e-6).toFixed(6))];

  const points: FullEmpiricalThresholdPoint[] = [];
  for (const tau of thresholds) {
    let vp = 0;
    let vn = 0;
    let fp = 0;
    let fn = 0;
    for (const r of clean) {
      const predPos = r.score >= tau;
      if (predPos && r.y === 1) vp += 1;
      else if (predPos && r.y === 0) fp += 1;
      else if (!predPos && r.y === 0) vn += 1;
      else fn += 1;
    }
    const m = evaluateClassificationMatrixPartial(vp, vn, fp, fn);
    if (!m.ok) return m;
    points.push({ tau, ...m.value });
  }

  return {
    ok: true,
    value: {
      referenceDef: referenceDef.trim(),
      populationScope: populationScope.trim(),
      n: clean.length,
      positiveCount: pos,
      negativeCount: neg,
      prevalence: pos / clean.length,
      distinctScoresCount: distinctScores.length,
      points,
    },
  };
}

// ---------------------------------------------------------------------------
// F06 — Demonstração Quadrática & Risco Generalizado (Inclusive Custos Zero)
// ---------------------------------------------------------------------------

export const QUADRATIC_REFERENCE_TAUS = [0, 0.2, 0.4, 0.42, 0.6, 0.8, 1] as const;

export interface GeneralizedQuadraticResult {
  tau: number;
  pi: number;
  wFP: number;
  wFN: number;
  a: number;
  b: number;
  conditionalFpr: number;
  conditionalFnr: number;
  fpOverN: number;
  fnOverN: number;
  syntheticC: number;
  syntheticDerivativeCPrime: number;
  syntheticSecondDeriv: number;
  weightedRiskR: number;
  optimalTauMinRisk: number | null;
  minRiskRStar: number;
  optimumNotUnique: boolean;
  optimumNote: string;
  bayesPosteriorThreshold: number | null;
  referenceTable: {
    tau: number;
    fpOverN: number;
    fnOverN: number;
    cTotal: number;
    weightedRiskR: number;
  }[];
  syntheticBoundaryWarning: string;
}

export function evaluateGeneralizedQuadraticRisk(
  tau: number,
  pi = 0.58,
  wFP = 1,
  wFN = 1
): CalcResult<GeneralizedQuadraticResult> {
  if (!isFiniteNum(tau) || tau < 0 || tau > 1) {
    return { ok: false, code: 'DOMAIN_TAU', reason: 'Limiar τ deve estar em [0, 1].' };
  }
  if (!isFiniteNum(pi) || pi < 0 || pi > 1) {
    return { ok: false, code: 'DOMAIN_PI', reason: 'Prevalência π deve estar em [0, 1].' };
  }
  if (!isFiniteNum(wFP) || !isFiniteNum(wFN) || wFP < 0 || wFN < 0) {
    return { ok: false, code: 'NEGATIVE_COST', reason: 'Custos w_FP e w_FN devem ser finitos e não negativos.' };
  }

  const conditionalFpr = Math.pow(1 - tau, 2);
  const conditionalFnr = Math.pow(tau, 2);
  const fpOverN = (1 - pi) * conditionalFpr;
  const fnOverN = pi * conditionalFnr;
  const syntheticC = fpOverN + fnOverN;
  const syntheticDerivativeCPrime = 2 * tau - 2 * (1 - pi);
  const syntheticSecondDeriv = 2;

  const a = wFP * (1 - pi);
  const b = wFN * pi;
  const sumAB = a + b;
  const weightedRiskR = a * conditionalFpr + b * conditionalFnr;

  let optimalTauMinRisk: number | null = null;
  let minRiskRStar = 0;
  let optimumNotUnique = false;
  let optimumNote = '';

  if (sumAB === 0) {
    optimumNotUnique = true;
    optimalTauMinRisk = null;
    minRiskRStar = 0;
    optimumNote = 'Risco constante R(τ) = 0 e ótimo não único (a + b = 0; custos efetivos nulos).';
  } else {
    const scale = Math.max(a, b);
    const na = a / scale;
    const nb = b / scale;
    optimalTauMinRisk = na / (na + nb);
    minRiskRStar = scale * ((na * nb) / (na + nb));
    optimumNote = `Ótimo único τ* = a / (a + b) = ${optimalTauMinRisk.toFixed(6)}.`;
  }

  const bayesPosteriorThreshold = wFP + wFN > 0 ? wFP / (wFP + wFN) : null;

  const referenceTable = QUADRATIC_REFERENCE_TAUS.map((tVal) => {
    const cFpr = Math.pow(1 - tVal, 2);
    const cFnr = Math.pow(tVal, 2);
    const fpN = (1 - pi) * cFpr;
    const fnN = pi * cFnr;
    return {
      tau: tVal,
      fpOverN: fpN,
      fnOverN: fnN,
      cTotal: fpN + fnN,
      weightedRiskR: a * cFpr + b * cFnr,
    };
  });

  return {
    ok: true,
    value: {
      tau,
      pi,
      wFP,
      wFN,
      a,
      b,
      conditionalFpr,
      conditionalFnr,
      fpOverN,
      fnOverN,
      syntheticC,
      syntheticDerivativeCPrime,
      syntheticSecondDeriv,
      weightedRiskR,
      optimalTauMinRisk,
      minRiskRStar,
      optimumNotUnique,
      optimumNote,
      bayesPosteriorThreshold,
      referenceTable,
      syntheticBoundaryWarning:
        'Modelo sintético ilustrativo, não ajuste empírico. Regra de Bayes p ≥ w_FP/(w_FP+w_FN) aplica-se apenas a probabilidades posteriores calibradas e custos positivos.',
    },
  };
}

// ---------------------------------------------------------------------------
// F07 — Estratificação Cq(τ) e Abstenção por Contagens
// ---------------------------------------------------------------------------

export interface StratifiedConfusionStratum {
  name: string;
  qWeight: number;
  c0: number;
  c1: number;
  hasSupport: boolean;
}

export interface StratifiedConfusionResult {
  cq0: number;
  cq1: number;
  deltaC: number;
  strataContributions: { name: string; qWeight: number; c0: number; c1: number; contrib0: number; contrib1: number }[];
  causalWarning: string;
}

export function evaluateStratifiedConfusionCq(strata: StratifiedConfusionStratum[]): CalcResult<StratifiedConfusionResult> {
  if (!Array.isArray(strata) || strata.length === 0) {
    return { ok: false, code: 'EMPTY_STRATA', reason: 'Forneça ao menos um estrato Z para calcular C_q(τ).' };
  }
  let sumQ = 0;
  let cq0 = 0;
  let cq1 = 0;
  const strataContributions: StratifiedConfusionResult['strataContributions'] = [];

  for (const s of strata) {
    if (!s.hasSupport) {
      return {
        ok: false,
        code: 'MISSING_SUPPORT',
        reason: `Bloqueado: estrato "${s.name}" sem suporte válido para C(τ|z).`,
      };
    }
    if (!isFiniteNum(s.qWeight) || s.qWeight < 0 || !isFiniteNum(s.c0) || !isFiniteNum(s.c1) || s.c0 < 0 || s.c0 > 1 || s.c1 < 0 || s.c1 > 1) {
      return {
        ok: false,
        code: 'INVALID_STRATUM',
        reason: `Estrato "${s.name}": q(z) ≥ 0 e C(τ|z) ∈ [0, 1] são obrigatórios.`,
      };
    }
    sumQ += s.qWeight;
    const contrib0 = s.qWeight * s.c0;
    const contrib1 = s.qWeight * s.c1;
    cq0 += contrib0;
    cq1 += contrib1;
    strataContributions.push({ name: s.name, qWeight: s.qWeight, c0: s.c0, c1: s.c1, contrib0, contrib1 });
  }

  if (Math.abs(sumQ - 1) > 1e-6) {
    return { ok: false, code: 'WEIGHTS_SUM', reason: `Pesos q(z) devem somar 1.0 (atual: ${sumQ.toFixed(6)}).` };
  }

  return {
    ok: true,
    value: {
      cq0,
      cq1,
      deltaC: cq0 - cq1,
      strataContributions,
      causalWarning: 'C_q(τ) e ΔC = C_0 − C_1 não são automaticamente causais e não comprovam remoção de confundimento.',
    },
  };
}

export interface AbstentionCountsResult {
  nTotal: number;
  classifiedCount: number;
  abstainedCount: number;
  classifiedErrors: number;
  coverageQ: number;
  abstentionRate: number;
  selectiveError: number | null;
  statusNote: string;
}

export function evaluateAbstentionCounts(
  classifiedErrors: number,
  classifiedCount: number,
  abstainedCount: number
): CalcResult<AbstentionCountsResult> {
  if (
    !Number.isInteger(classifiedErrors) ||
    !Number.isInteger(classifiedCount) ||
    !Number.isInteger(abstainedCount) ||
    classifiedErrors < 0 ||
    classifiedCount < 0 ||
    abstainedCount < 0
  ) {
    return { ok: false, code: 'INVALID_COUNTS', reason: 'Contagens de erro, classificados e abstenções devem ser inteiros ≥ 0.' };
  }
  if (classifiedErrors > classifiedCount) {
    return { ok: false, code: 'ERRORS_EXCEED_CLASSIFIED', reason: 'Erros entre classificados não podem exceder o total de classificados.' };
  }
  const nTotal = classifiedCount + abstainedCount;
  if (nTotal <= 0) {
    return { ok: false, code: 'EMPTY_N', reason: 'INDEFINIDO: N total = 0.' };
  }

  const coverageQ = classifiedCount / nTotal;
  const abstentionRate = abstainedCount / nTotal;
  const selectiveError = classifiedCount > 0 ? classifiedErrors / classifiedCount : null;

  return {
    ok: true,
    value: {
      nTotal,
      classifiedCount,
      abstainedCount,
      classifiedErrors,
      coverageQ,
      abstentionRate,
      selectiveError,
      statusNote:
        selectiveError === null
          ? 'Cobertura Q = 0: erro seletivo é INDEFINIDO (nunca zero).'
          : `Cobertura Q = ${(coverageQ * 100).toFixed(2)}% e erro seletivo = ${(selectiveError * 100).toFixed(2)}% reportados conjuntamente.`,
    },
  };
}

// ---------------------------------------------------------------------------
// F08 — Validação Operacional: Vazamento, AUROC/AUPRC/Brier, Bootstrap Pareado
// ---------------------------------------------------------------------------

export interface SplitLeakageCheckInput {
  splitUnit: 'pessoa' | 'instituicao' | 'tempo';
  trainIds: string[];
  valIds: string[];
  testIds: string[];
  trainEndDate: string;
  valStartDate: string;
  valEndDate: string;
  testStartDate: string;
}

export interface SplitLeakageResult {
  leakageDetected: boolean;
  overlapTrainVal: string[];
  overlapTrainTest: string[];
  overlapValTest: string[];
  temporalViolation: boolean;
  messages: string[];
}

export function checkSplitLeakage(input: SplitLeakageCheckInput): SplitLeakageResult {
  const trSet = new Set(input.trainIds.map((s) => s.trim()).filter(Boolean));
  const valSet = new Set(input.valIds.map((s) => s.trim()).filter(Boolean));
  const teSet = new Set(input.testIds.map((s) => s.trim()).filter(Boolean));

  const overlapTrainVal = Array.from(trSet).filter((id) => valSet.has(id));
  const overlapTrainTest = Array.from(trSet).filter((id) => teSet.has(id));
  const overlapValTest = Array.from(valSet).filter((id) => teSet.has(id));

  const temporalViolation = !(
    input.trainEndDate &&
    input.valStartDate &&
    input.valEndDate &&
    input.testStartDate &&
    input.trainEndDate < input.valStartDate &&
    input.valEndDate <= input.testStartDate &&
    input.trainEndDate < input.testStartDate
  );

  const messages: string[] = [];
  if (overlapTrainVal.length > 0) messages.push(`Sobreposição (${input.splitUnit}) entre treino e validação: ${overlapTrainVal.join(', ')}`);
  if (overlapTrainTest.length > 0) messages.push(`Sobreposição (${input.splitUnit}) entre treino e teste: ${overlapTrainTest.join(', ')}`);
  if (overlapValTest.length > 0) messages.push(`Sobreposição (${input.splitUnit}) entre validação e teste: ${overlapValTest.join(', ')}`);
  if (temporalViolation) messages.push('Violação temporal: exige-se fim_treino < início_validação ≤ fim_validação ≤ início_teste.');
  if (messages.length === 0) messages.push(`Sem vazamento detectado por unidade (${input.splitUnit}) nem temporal.`);

  return {
    leakageDetected: overlapTrainVal.length > 0 || overlapTrainTest.length > 0 || overlapValTest.length > 0 || temporalViolation,
    overlapTrainVal,
    overlapTrainTest,
    overlapValTest,
    temporalViolation,
    messages,
  };
}

export interface ValidationScoreRow {
  id: string;
  p: number; // probabilidade predita ∈ [0,1]
  y: 0 | 1 | number;
}

export interface ValidationMetricsSuiteResult {
  n: number;
  positiveCount: number;
  negativeCount: number;
  brierScore: number;
  auroc: number | null;
  auprc: number | null;
  auprcConvention: 'step_right' | 'trapezoid';
  undefinedNotes: string[];
}

export function evaluateValidationMetrics(
  records: ValidationScoreRow[],
  auprcConvention: 'step_right' | 'trapezoid' = 'step_right'
): CalcResult<ValidationMetricsSuiteResult> {
  if (!Array.isArray(records) || records.length === 0) {
    return { ok: false, code: 'EMPTY_N', reason: 'INDEFINIDO: N = 0 observações para métricas de validação.' };
  }
  const clean: { p: number; y: 0 | 1 }[] = [];
  let pos = 0;
  let neg = 0;
  let brierSum = 0;

  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    if (r.y !== 0 && r.y !== 1) {
      return { ok: false, code: 'INVALID_LABEL', reason: `Registro #${i + 1}: rótulo Y deve ser estritamente 0 ou 1.` };
    }
    if (!isFiniteNum(r.p) || r.p < 0 || r.p > 1) {
      return { ok: false, code: 'INVALID_PROBABILITY', reason: `Registro #${i + 1}: probabilidade p deve estar em [0, 1].` };
    }
    if (r.y === 1) pos += 1;
    else neg += 1;
    brierSum += Math.pow(r.p - r.y, 2);
    clean.push({ p: r.p, y: r.y });
  }

  const brierScore = brierSum / clean.length;
  const undefinedNotes: string[] = [];

  // AUROC com empates exatos (rank médio / Mann-Whitney U)
  let auroc: number | null = null;
  if (pos === 0 || neg === 0) {
    undefinedNotes.push('AUROC indefinida (exige ambas as classes Y=1 e Y=0).');
  } else {
    const indexed = clean.map((r, idx) => ({ ...r, idx })).sort((a, b) => a.p - b.p);
    let rankSumPos = 0;
    let i = 0;
    while (i < indexed.length) {
      let j = i;
      while (j + 1 < indexed.length && indexed[j + 1].p === indexed[i].p) j++;
      const avgRank = (i + 1 + (j + 1)) / 2;
      for (let k = i; k <= j; k++) {
        if (indexed[k].y === 1) rankSumPos += avgRank;
      }
      i = j + 1;
    }
    auroc = (rankSumPos - (pos * (pos + 1)) / 2) / (pos * neg);
  }

  // AUPRC com ordenação decrescente e agrupamento de empates + convenção declarada
  let auprc: number | null = null;
  if (pos === 0) {
    undefinedNotes.push('AUPRC indefinida (nenhum positivo Y=1 na referência).');
  } else {
    const desc = [...clean].sort((a, b) => b.p - a.p);
    const prPoints: { recall: number; precision: number }[] = [];
    let tp = 0;
    let fp = 0;
    let idx = 0;
    while (idx < desc.length) {
      const scoreVal = desc[idx].p;
      while (idx < desc.length && desc[idx].p === scoreVal) {
        if (desc[idx].y === 1) tp += 1;
        else fp += 1;
        idx++;
      }
      prPoints.push({ recall: tp / pos, precision: tp / (tp + fp) });
    }
    if (auprcConvention === 'step_right') {
      let prevRecall = 0;
      let area = 0;
      for (const pt of prPoints) {
        area += (pt.recall - prevRecall) * pt.precision;
        prevRecall = pt.recall;
      }
      auprc = area;
    } else {
      let prevRecall = 0;
      let prevPrec = prPoints[0]?.precision ?? 1;
      let area = 0;
      for (const pt of prPoints) {
        area += (pt.recall - prevRecall) * ((prevPrec + pt.precision) / 2);
        prevRecall = pt.recall;
        prevPrec = pt.precision;
      }
      auprc = area;
    }
  }

  return {
    ok: true,
    value: {
      n: clean.length,
      positiveCount: pos,
      negativeCount: neg,
      brierScore,
      auroc,
      auprc,
      auprcConvention,
      undefinedNotes,
    },
  };
}

export interface PairedBootstrapRow {
  unitId: string;
  baselineError: number;
  candidateError: number;
  classifiedInBoth: boolean;
}

export interface PairedBootstrapResult {
  nUnits: number;
  replications: number;
  seed: number;
  ciLevel: number;
  ciMethod: 'percentil';
  resamplingUnit: string;
  observedRiskDiff: number; // candidate - baseline (negativo = redução de erro)
  bootstrapMeanDiff: number;
  ciLower: number;
  ciUpper: number;
  subsetComparabilityWarning: string | null;
}

function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function runPairedBootstrapRiskDiff(input: {
  pairs: PairedBootstrapRow[];
  nBoot: number;
  seed: number;
  ciLevel?: number;
  resamplingUnit: string;
}): CalcResult<PairedBootstrapResult> {
  const ciLevel = input.ciLevel ?? 0.95;
  if (!Array.isArray(input.pairs) || input.pairs.length === 0) {
    return { ok: false, code: 'EMPTY_N', reason: 'INDEFINIDO: N = 0 unidades pareadas para bootstrap.' };
  }
  if (!Number.isInteger(input.nBoot) || input.nBoot < 50 || input.nBoot > 10000) {
    return { ok: false, code: 'INVALID_NBOOT', reason: 'Número de replicações bootstrap deve ser inteiro entre 50 e 10.000.' };
  }
  if (!Number.isInteger(input.seed)) {
    return { ok: false, code: 'INVALID_SEED', reason: 'Seed deve ser um número inteiro explícito.' };
  }
  if (!isFiniteNum(ciLevel) || ciLevel <= 0 || ciLevel >= 1) {
    return { ok: false, code: 'INVALID_CI', reason: 'Nível do IC deve estar estritamente entre 0 e 1 (ex.: 0,95).' };
  }
  if (!input.resamplingUnit.trim()) {
    return { ok: false, code: 'MISSING_RESAMPLING_UNIT', reason: 'Declare explicitamente a unidade de reamostragem independente.' };
  }
  if (input.pairs.some((p) => !isFiniteNum(p.baselineError) || !isFiniteNum(p.candidateError))) {
    return { ok: false, code: 'NON_FINITE', reason: 'Valores de risco/erro pareados devem ser finitos.' };
  }

  const diffs = input.pairs.map((p) => p.candidateError - p.baselineError);
  const nUnits = diffs.length;
  const observedRiskDiff = diffs.reduce((acc, d) => acc + d, 0) / nUnits;

  const rng = createMulberry32(input.seed);
  const bootMeans: number[] = [];
  for (let b = 0; b < input.nBoot; b++) {
    let sum = 0;
    for (let i = 0; i < nUnits; i++) {
      const pick = Math.floor(rng() * nUnits);
      sum += diffs[pick];
    }
    bootMeans.push(sum / nUnits);
  }
  bootMeans.sort((a, b) => a - b);

  const alpha = 1 - ciLevel;
  const lowIdx = Math.max(0, Math.floor((alpha / 2) * (input.nBoot - 1)));
  const highIdx = Math.min(input.nBoot - 1, Math.ceil((1 - alpha / 2) * (input.nBoot - 1)));
  const bootstrapMeanDiff = bootMeans.reduce((acc, v) => acc + v, 0) / input.nBoot;

  const nonComparableCount = input.pairs.filter((p) => !p.classifiedInBoth).length;
  const subsetComparabilityWarning =
    nonComparableCount > 0
      ? `Alerta de comparabilidade: ${nonComparableCount} unidade(s) têm subconjunto classificado distinto por abstenção; avalie cobertura e custo conjuntamente.`
      : null;

  return {
    ok: true,
    value: {
      nUnits,
      replications: input.nBoot,
      seed: input.seed,
      ciLevel,
      ciMethod: 'percentil',
      resamplingUnit: input.resamplingUnit.trim(),
      observedRiskDiff,
      bootstrapMeanDiff,
      ciLower: bootMeans[lowIdx],
      ciUpper: bootMeans[highIdx],
      subsetComparabilityWarning,
    },
  };
}

// ---------------------------------------------------------------------------
// F09 — Exemplo Hipotético de Dor (8 → 3, prevista 2, resíduo 3)
// ---------------------------------------------------------------------------

export interface PainResidualExampleResult {
  dorAntes: number;
  dorDepois: number;
  melhoraObservada: number;
  melhoraPrevista: number;
  residuo: number;
  causalLimitNote: string;
}

export function evaluatePainResidualExample(
  dorAntes = 8,
  dorDepois = 3,
  melhoraPrevista = 2
): CalcResult<PainResidualExampleResult> {
  if (!isFiniteNum(dorAntes) || !isFiniteNum(dorDepois) || !isFiniteNum(melhoraPrevista)) {
    return { ok: false, code: 'NON_FINITE', reason: 'Escores de dor e melhora prevista devem ser finitos.' };
  }
  const melhoraObservada = dorAntes - dorDepois;
  const residuo = melhoraObservada - melhoraPrevista;
  return {
    ok: true,
    value: {
      dorAntes,
      dorDepois,
      melhoraObservada,
      melhoraPrevista,
      residuo,
      causalLimitNote:
        'Exemplo estritamente hipotético (§9): melhora observada − prevista = resíduo, NÃO identifica efeito causal individual nem eficácia clínica.',
    },
  };
}
