/**
 * LVCRETIVS — Módulos Computacionais Determinísticos PRAMANA 5.1 (R01–R15, §4.1 Identificabilidade, §4.2 Cotas Numéricas)
 * Aritmética racional exata (BigInt Fraction) + validações estritas Fail-Closed.
 * 100% local e determinístico; todos os fixtures default são explicitamente sintéticos.
 */

// ---------------------------------------------------------------------------
// 1. Aritmética Racional Exata (BigInt) e Wrapper Fail-Closed
// ---------------------------------------------------------------------------

export interface Rational {
  readonly num: bigint;
  readonly den: bigint; // sempre > 0n
}

export type PramanaResult<T> =
  | { ok: true; value: T; warnings: string[] }
  | { ok: false; code: string; reason: string };

function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

export function frac(num: bigint | number, den: bigint | number = 1n): Rational {
  const n = typeof num === 'bigint' ? num : BigInt(Math.trunc(num));
  const d = typeof den === 'bigint' ? den : BigInt(Math.trunc(den));
  if (d === 0n) {
    throw new Error('Denominador racional zero não é permitido (Fail-Closed).');
  }
  if (n === 0n) {
    return { num: 0n, den: 1n };
  }
  const sign = d < 0n ? -1n : 1n;
  const an = (n * sign) < 0n ? -(n * sign) : n * sign;
  const ad = d < 0n ? -d : d;
  const g = gcdBig(an, ad);
  return {
    num: (n * sign) / g,
    den: ad / g,
  };
}

export function parseRational(input: string | number | Rational): Rational {
  if (typeof input === 'object' && input !== null && 'num' in input && 'den' in input) {
    return frac(input.num, input.den);
  }
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) {
      throw new Error(`Número não finito inválido para racional: ${input}`);
    }
    if (Number.isInteger(input)) {
      return frac(BigInt(input), 1n);
    }
    // Converte representação decimal limpa (evita artefato binário curto)
    return parseRational(input.toString());
  }
  const s = input.trim();
  if (!s) throw new Error('String vazia não representa racional.');
  if (s.includes('/')) {
    const parts = s.split('/');
    if (parts.length !== 2) throw new Error(`Fração inválida: "${s}"`);
    const n = BigInt(parts[0].trim());
    const d = BigInt(parts[1].trim());
    return frac(n, d);
  }
  // Notação decimal ex: -12.345
  const decMatch = /^([+-]?)(\d+)(?:\.(\d+))?$/.exec(s);
  if (decMatch) {
    const sign = decMatch[1] === '-' ? -1n : 1n;
    const intPart = decMatch[2];
    const fracPart = decMatch[3] ?? '';
    const den = 10n ** BigInt(fracPart.length);
    const combined = BigInt(intPart + fracPart) * sign;
    return frac(combined, den);
  }
  // Notação científica simples ex: 1e-5
  const numFallback = Number(s);
  if (!Number.isFinite(numFallback)) throw new Error(`Valor não numérico: "${s}"`);
  const sciParts = s.toLowerCase().split('e');
  if (sciParts.length === 2) {
    const mant = parseRational(sciParts[0]);
    const exp = Number(sciParts[1]);
    if (Number.isInteger(exp)) {
      if (exp >= 0) return frac(mant.num * (10n ** BigInt(exp)), mant.den);
      return frac(mant.num, mant.den * (10n ** BigInt(-exp)));
    }
  }
  throw new Error(`Não foi possível converter "${s}" para racional exato.`);
}

export function rAdd(a: Rational, b: Rational): Rational {
  return frac(a.num * b.den + b.num * a.den, a.den * b.den);
}
export function rSub(a: Rational, b: Rational): Rational {
  return frac(a.num * b.den - b.num * a.den, a.den * b.den);
}
export function rMul(a: Rational, b: Rational): Rational {
  return frac(a.num * b.num, a.den * b.den);
}
export function rDiv(a: Rational, b: Rational): Rational {
  if (b.num === 0n) throw new Error('Divisão por zero racional (Fail-Closed).');
  return frac(a.num * b.den, a.den * b.num);
}
export function rAbs(a: Rational): Rational {
  return a.num < 0n ? { num: -a.num, den: a.den } : a;
}
export function rPow(a: Rational, exp: number): Rational {
  if (!Number.isInteger(exp) || exp < 0) {
    throw new Error(`Expoente inteiro não negativo esperado, recebido ${exp}.`);
  }
  if (exp === 0) return frac(1n, 1n);
  return frac(a.num ** BigInt(exp), a.den ** BigInt(exp));
}
export function rCmp(a: Rational, b: Rational): number {
  const lhs = a.num * b.den;
  const rhs = b.num * a.den;
  return lhs < rhs ? -1 : lhs > rhs ? 1 : 0;
}
export function rEq(a: Rational, b: Rational): boolean {
  return a.num === b.num && a.den === b.den;
}
export function rToString(a: Rational): string {
  return a.den === 1n ? a.num.toString() : `${a.num.toString()}/${a.den.toString()}`;
}
export function rToNumber(a: Rational): number {
  return Number(a.num) / Number(a.den);
}

// ---------------------------------------------------------------------------
// 2. R01 — Canal Discreto de Shannon, Conjunta, Marginais e Dupla Reconciliação
// ---------------------------------------------------------------------------

export interface R01Output {
  syntheticOnly: true;
  joint_QQ_QR_RQ_RR: [string, string, string, string];
  P_Y_Q: string;
  P_Y_R: string;
  H_X: number;
  H_X_given_Y: number;
  I_XY: number;
  I_XY_reconciliation: number;
  reconciliationDiff: number;
  H_Y: number;
  H_Y_given_X: number;
  collapse_I: number;
  identity_I: number;
}

function binaryEntropyBits(p: number): number {
  if (p <= 0 || p >= 1) return 0;
  return -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
}

function shannonEntropy(probs: number[]): number {
  return probs.reduce((acc, p) => (p > 0 ? acc - p * Math.log2(p) : acc), 0);
}

export function runR01Canal(
  priorQInput: string | number = '1/2',
  kQGivenQInput: string | number = '1/5',
  kRGivenRInput: string | number = '1'
): PramanaResult<R01Output> {
  try {
    const pQ = parseRational(priorQInput);
    const kQQ = parseRational(kQGivenQInput);
    const kRR = parseRational(kRGivenRInput);
    const one = frac(1n, 1n);
    const zero = frac(0n, 1n);

    for (const [label, r] of [
      ['P(X=Q)', pQ],
      ['K(Q|Q)', kQQ],
      ['K(R|R)', kRR],
    ] as const) {
      if (rCmp(r, zero) < 0 || rCmp(r, one) > 0) {
        return {
          ok: false,
          code: 'PROB_OUT_OF_RANGE',
          reason: `${label}=${rToString(r)} fora de [0, 1].`,
        };
      }
    }

    const pR = rSub(one, pQ);
    const kRQ = rSub(one, kQQ); // K(Y=R | X=Q)
    const kQR = rSub(one, kRR); // K(Y=Q | X=R)

    const pQQ = rMul(pQ, kQQ);
    const pQR = rMul(pQ, kRQ);
    const pRQ = rMul(pR, kQR);
    const pRR = rMul(pR, kRR);

    const pYQ = rAdd(pQQ, pRQ);
    const pYR = rAdd(pQR, pRR);

    const pQNum = rToNumber(pQ);
    const pRNum = rToNumber(pR);
    const pYQNum = rToNumber(pYQ);
    const pYRNum = rToNumber(pYR);

    const hx = shannonEntropy([pQNum, pRNum]);
    const hy = shannonEntropy([pYQNum, pYRNum]);

    const hXGivenYQ = pYQNum > 0 ? binaryEntropyBits(rToNumber(rDiv(pQQ, pYQ))) : 0;
    const hXGivenYR = pYRNum > 0 ? binaryEntropyBits(rToNumber(rDiv(pQR, pYR))) : 0;
    const hXGivenY = pYQNum * hXGivenYQ + pYRNum * hXGivenYR;

    const hYGivenX =
      pQNum * binaryEntropyBits(rToNumber(kQQ)) + pRNum * binaryEntropyBits(rToNumber(kRR));

    const miBySubtraction = hx - hXGivenY;

    // Fórmula independente 2: soma direta KL Σ p(x,y) log2(p(x,y)/(p(x)p(y)))
    const cells = [
      { pxy: rToNumber(pQQ), px: pQNum, py: pYQNum },
      { pxy: rToNumber(pQR), px: pQNum, py: pYRNum },
      { pxy: rToNumber(pRQ), px: pRNum, py: pYQNum },
      { pxy: rToNumber(pRR), px: pRNum, py: pYRNum },
    ];
    let miByJointSum = 0;
    for (const c of cells) {
      if (c.pxy > 0) {
        miByJointSum += c.pxy * Math.log2(c.pxy / (c.px * c.py));
      }
    }
    const diff = Math.abs(miBySubtraction - miByJointSum);
    if (diff > 1e-12) {
      return {
        ok: false,
        code: 'MI_RECONCILIATION_MISMATCH',
        reason: `Divergência entre I(X;Y)=H(X)-H(X|Y) e soma conjunta: ${diff}.`,
      };
    }

    return {
      ok: true,
      value: {
        syntheticOnly: true,
        joint_QQ_QR_RQ_RR: [rToString(pQQ), rToString(pQR), rToString(pRQ), rToString(pRR)],
        P_Y_Q: rToString(pYQ),
        P_Y_R: rToString(pYR),
        H_X: Number.isInteger(hx) ? hx : hx,
        H_X_given_Y: hXGivenY,
        I_XY: miBySubtraction,
        I_XY_reconciliation: miByJointSum,
        reconciliationDiff: diff,
        H_Y: hy,
        H_Y_given_X: hYGivenX,
        collapse_I: 0,
        identity_I: 1,
      },
      warnings: [
        'Parâmetros de entrada e canal da torre são explicitamente sintéticos; I(X;Y) não mede verdade semântica nem fidelidade empírica.',
      ],
    };
  } catch (err) {
    return {
      ok: false,
      code: 'R01_INVALID_INPUT',
      reason: err instanceof Error ? err.message : 'Erro desconhecido em R01.',
    };
  }
}

// ---------------------------------------------------------------------------
// 3. R02 — Avaliador Proposicional Bivalente e Buscador de Contramodelos
// ---------------------------------------------------------------------------

export type Valuation = Record<string, boolean>;

export interface LogicEvaluationResult {
  id: string;
  label: string;
  variables: string[];
  valuations: number;
  premises_models: number;
  countermodels: Valuation[];
  valid_nonvacuous: boolean;
}

export type R02CaseId = 'R02_L1a' | 'R02_L1b' | 'R02_L2' | 'R02_L3a' | 'R02_L3b' | 'R02_L4';

export function evaluateBooleanConsequence(
  id: string,
  label: string,
  variables: string[],
  premisesFn: (v: Valuation) => boolean,
  conclusionFn: (v: Valuation) => boolean
): PramanaResult<LogicEvaluationResult> {
  if (variables.length === 0 || variables.length > 8) {
    return {
      ok: false,
      code: 'R02_INVALID_VARS',
      reason: 'Número de variáveis proposicionais deve estar entre 1 e 8 para enumeração completa.',
    };
  }
  const total = 1 << variables.length;
  let models = 0;
  const countermodels: Valuation[] = [];

  for (let mask = 0; mask < total; mask += 1) {
    const val: Valuation = {};
    // Ordena igual a itertools.product((False, True), repeat=n): bit mais significativo corresponde à primeira variável
    for (let idx = 0; idx < variables.length; idx += 1) {
      const bitPos = variables.length - 1 - idx;
      val[variables[idx]] = Boolean((mask >> bitPos) & 1);
    }
    if (premisesFn(val)) {
      models += 1;
      if (!conclusionFn(val)) {
        countermodels.push(val);
      }
    }
  }

  return {
    ok: true,
    value: {
      id,
      label,
      variables,
      valuations: total,
      premises_models: models,
      countermodels,
      valid_nonvacuous: models > 0 && countermodels.length === 0,
    },
    warnings: models === 0 ? ['Premissas inconsistentes (zero modelos satisfazem as premissas).'] : [],
  };
}

export function runR02Case(caseId: R02CaseId): PramanaResult<LogicEvaluationResult> {
  switch (caseId) {
    case 'R02_L1a':
      return evaluateBooleanConsequence(
        'R02_L1a',
        '((H ∧ A) → O) ∧ ¬O ⊨ ¬(H ∧ A)',
        ['H', 'A', 'O'],
        (v) => (!(v.H && v.A) || v.O) && !v.O,
        (v) => !(v.H && v.A)
      );
    case 'R02_L1b':
      return evaluateBooleanConsequence(
        'R02_L1b',
        '((H ∧ A) → O) ∧ ¬O ⊭ ¬H',
        ['H', 'A', 'O'],
        (v) => (!(v.H && v.A) || v.O) && !v.O,
        (v) => !v.H
      );
    case 'R02_L2':
      return evaluateBooleanConsequence(
        'R02_L2',
        '(H → O) ∧ O ⊭ H',
        ['H', 'O'],
        (v) => (!v.H || v.O) && v.O,
        (v) => v.H
      );
    case 'R02_L3a':
      return evaluateBooleanConsequence(
        'R02_L3a',
        'D ∧ ExactlyOne(A,B,C,E) ⊨ A ∨ B ∨ C ∨ E',
        ['D', 'A', 'B', 'C', 'E'],
        (v) => v.D && Number(v.A) + Number(v.B) + Number(v.C) + Number(v.E) === 1,
        (v) => v.A || v.B || v.C || v.E
      );
    case 'R02_L3b':
      return evaluateBooleanConsequence(
        'R02_L3b',
        'D ∧ ExactlyOne(A,B,C,E) ⊭ A',
        ['D', 'A', 'B', 'C', 'E'],
        (v) => v.D && Number(v.A) + Number(v.B) + Number(v.C) + Number(v.E) === 1,
        (v) => v.A
      );
    case 'R02_L4':
      return evaluateBooleanConsequence(
        'R02_L4',
        '((S ∧ C) → W) ∧ S ⊭ W',
        ['S', 'C', 'W'],
        (v) => (!(v.S && v.C) || v.W) && v.S,
        (v) => v.W
      );
  }
}

export function runAllR02Cases(): Record<R02CaseId, LogicEvaluationResult> {
  const ids: R02CaseId[] = ['R02_L1a', 'R02_L1b', 'R02_L2', 'R02_L3a', 'R02_L3b', 'R02_L4'];
  const out = {} as Record<R02CaseId, LogicEvaluationResult>;
  for (const id of ids) {
    const res = runR02Case(id);
    if (!res.ok) throw new Error(res.reason);
    out[id] = res.value;
  }
  return out;
}

// ---------------------------------------------------------------------------
// 4. R03 — Grain, Deduplicação, NULL, Inner Join e Máscara de Missingness
// ---------------------------------------------------------------------------

export interface R03RecordRow {
  rowId: number;
  eventId: string;
  personId: string | null;
  q: number;
}

export const DEFAULT_R03_ROWS: R03RecordRow[] = [
  { rowId: 1, eventId: 'e1', personId: 'p1', q: 2 },
  { rowId: 2, eventId: 'e1', personId: 'p1', q: 2 },
  { rowId: 3, eventId: 'e2', personId: 'p1', q: 1 },
  { rowId: 4, eventId: 'e3', personId: 'p2', q: 3 },
  { rowId: 5, eventId: 'e4', personId: 'p3', q: 1 },
  { rowId: 6, eventId: 'e5', personId: null, q: 4 },
];

export interface R03Output {
  syntheticOnly: true;
  rows: number;
  events: number;
  known_entities: number;
  unknown_events: number;
  sum_raw: number;
  sum_dedup: number;
  entity_bound: [number, number] | null;
  nullPreserved: boolean;
  missingnessMask: (0 | 1)[];
  innerJoinAnalysis?: {
    joinedRows: number;
    leftOrphans: number;
    rightOrphans: number;
    keyMultiplicities: { key: string; aCount: number; bCount: number; product: number }[];
  };
  positiveUniverseBounds?: {
    nPlus: number;
    uUnknown: number;
    totalN: number | null;
    bound: [number, number] | null;
  };
}

export function runR03Records(
  rows: R03RecordRow[] = DEFAULT_R03_ROWS,
  options?: {
    assumeOneToOneClosedUniverse?: boolean;
    leftJoinKeys?: string[];
    rightJoinKeys?: string[];
    knownPositives?: number;
    eligibleUnknowns?: number;
    completeUniverseN?: number | null;
  }
): PramanaResult<R03Output> {
  if (rows.length === 0) {
    return { ok: false, code: 'R03_EMPTY_ROWS', reason: 'Tabela de entrada vazia.' };
  }
  const eventMap = new Map<string, { personId: string | null; q: number }>();
  let sumRaw = 0;

  for (const r of rows) {
    if (!r.eventId.trim()) {
      return { ok: false, code: 'R03_MISSING_EVENT_KEY', reason: `Linha ${r.rowId} sem identificador de evento.` };
    }
    if (!Number.isFinite(r.q) || r.q < 0) {
      return { ok: false, code: 'R03_INVALID_Q', reason: `Quantidade q inválida (${r.q}) no evento ${r.eventId}.` };
    }
    sumRaw += r.q;
    const prev = eventMap.get(r.eventId);
    if (prev) {
      if (prev.personId !== r.personId || prev.q !== r.q) {
        return {
          ok: false,
          code: 'R03_CONFLICTING_DUPLICATE_KEY',
          reason: `Evento ${r.eventId} possui duplicata conflitante (${prev.personId}/${prev.q} vs ${r.personId}/${r.q}).`,
        };
      }
    } else {
      eventMap.set(r.eventId, { personId: r.personId, q: r.q });
    }
  }

  const knownSet = new Set<string>();
  let unknownEvents = 0;
  let sumDedup = 0;
  for (const ev of eventMap.values()) {
    sumDedup += ev.q;
    if (ev.personId === null || ev.personId.trim() === '') {
      unknownEvents += 1;
    } else {
      knownSet.add(ev.personId);
    }
  }

  const assumeOneToOne = options?.assumeOneToOneClosedUniverse ?? true;
  const knownCount = knownSet.size;
  const entityBound: [number, number] | null = assumeOneToOne
    ? [knownCount, knownCount + unknownEvents]
    : null;

  const missingnessMask: (0 | 1)[] = rows.map((r) => (r.personId === null || r.personId === '' ? 0 : 1));

  let innerJoinAnalysis: R03Output['innerJoinAnalysis'];
  if (options?.leftJoinKeys && options?.rightJoinKeys) {
    const aCounts = new Map<string, number>();
    const bCounts = new Map<string, number>();
    for (const k of options.leftJoinKeys) aCounts.set(k, (aCounts.get(k) ?? 0) + 1);
    for (const k of options.rightJoinKeys) bCounts.set(k, (bCounts.get(k) ?? 0) + 1);
    const allKeys = new Set([...aCounts.keys(), ...bCounts.keys()]);
    let joinedRows = 0;
    let leftOrphans = 0;
    let rightOrphans = 0;
    const keyMultiplicities: { key: string; aCount: number; bCount: number; product: number }[] = [];
    for (const k of allKeys) {
      const a = aCounts.get(k) ?? 0;
      const b = bCounts.get(k) ?? 0;
      const prod = a * b;
      joinedRows += prod;
      if (a > 0 && b === 0) leftOrphans += a;
      if (b > 0 && a === 0) rightOrphans += b;
      keyMultiplicities.push({ key: k, aCount: a, bCount: b, product: prod });
    }
    innerJoinAnalysis = { joinedRows, leftOrphans, rightOrphans, keyMultiplicities };
  }

  let positiveUniverseBounds: R03Output['positiveUniverseBounds'];
  if (options?.knownPositives !== undefined && options?.eligibleUnknowns !== undefined) {
    const nPlus = options.knownPositives;
    const uUnknown = options.eligibleUnknowns;
    const totalN = options.completeUniverseN ?? null;
    if (nPlus < 0 || uUnknown < 0) {
      return { ok: false, code: 'R03_NEGATIVE_COUNTS', reason: 'Contagens n+ e u devem ser não negativas.' };
    }
    positiveUniverseBounds = {
      nPlus,
      uUnknown,
      totalN,
      bound: totalN !== null && nPlus + uUnknown <= totalN ? [nPlus, nPlus + uUnknown] : null,
    };
  }

  return {
    ok: true,
    value: {
      syntheticOnly: true,
      rows: rows.length,
      events: eventMap.size,
      known_entities: knownCount,
      unknown_events: unknownEvents,
      sum_raw: sumRaw,
      sum_dedup: sumDedup,
      entity_bound: entityBound,
      nullPreserved: true,
      missingnessMask,
      innerJoinAnalysis,
      positiveUniverseBounds,
    },
    warnings: assumeOneToOne
      ? []
      : ['Cota superior de pessoas bloqueada: não foram declaradas premissas 1:1 evento→pessoa em universo fechado.'],
  };
}

// ---------------------------------------------------------------------------
// 5. R04 — Combinatória Exata e Espaço Admissível K(z) = 1
// ---------------------------------------------------------------------------

export interface R04Output {
  syntheticOnly: true;
  n: number;
  pares: number;
  trios: number;
  pares_dir: number;
  subsets_nonempty: number;
  n_factorial_str: string;
  n_factorial: number;
  admissibleCount?: number;
  theoreticalSubsetsSmall?: number;
}

export function factorialBig(n: number): bigint {
  let acc = 1n;
  for (let i = 2n; i <= BigInt(n); i += 1n) acc *= i;
  return acc;
}

export function combBig(n: number, k: number): bigint {
  if (k < 0 || k > n) return 0n;
  const kk = Math.min(k, n - k);
  let res = 1n;
  for (let i = 1; i <= kk; i += 1) {
    res = (res * BigInt(n - kk + i)) / BigInt(i);
  }
  return res;
}

export function runR04Combinatoria(
  n = 20,
  constraintDemo?: { numFactors: number; predicateK: (bits: number[]) => boolean }
): PramanaResult<R04Output> {
  if (!Number.isInteger(n) || n < 0 || n > 20) {
    return {
      ok: false,
      code: 'R04_INVALID_N',
      reason: 'n deve ser inteiro entre 0 e 20 para representação segura exata.',
    };
  }
  const pares = Number(combBig(n, 2));
  const trios = Number(combBig(n, 3));
  const paresDir = n >= 2 ? n * (n - 1) : 0;
  const subsetsNonempty = (1 << n) - 1;
  const fact = factorialBig(n);

  let admissibleCount: number | undefined;
  let theoreticalSubsetsSmall: number | undefined;
  if (constraintDemo) {
    if (!Number.isInteger(constraintDemo.numFactors) || constraintDemo.numFactors < 1 || constraintDemo.numFactors > 10) {
      return { ok: false, code: 'R04_INVALID_MASK_SIZE', reason: 'Filtro K(z) requer 1..10 fatores.' };
    }
    const total = 1 << constraintDemo.numFactors;
    theoreticalSubsetsSmall = total;
    let count = 0;
    for (let mask = 0; mask < total; mask += 1) {
      const bits: number[] = [];
      for (let i = 0; i < constraintDemo.numFactors; i += 1) {
        bits.push((mask >> i) & 1);
      }
      if (constraintDemo.predicateK(bits)) count += 1;
    }
    admissibleCount = count;
  }

  return {
    ok: true,
    value: {
      syntheticOnly: true,
      n,
      pares,
      trios,
      pares_dir: paresDir,
      subsets_nonempty: subsetsNonempty,
      n_factorial_str: fact.toString(),
      n_factorial: Number(fact),
      admissibleCount,
      theoreticalSubsetsSmall,
    },
    warnings: ['Cardinalidades combinatórias teóricas ≠ combinações empíricas viáveis; aplicar K(z)=1 antes de modelar.'],
  };
}

// ---------------------------------------------------------------------------
// 6. R05 — Incidência B, Coocorrência G=BᵀB, Booleana G^(b), Domínio AB e Determinante Exato
// ---------------------------------------------------------------------------

export const DEFAULT_R05_B: (0 | 1 | null)[][] = [
  [1, 1, 0],
  [1, 0, 1],
  [0, 1, 1],
  [1, 1, 1],
];

export const DEFAULT_R05_DET_MATRIX: number[][] = [
  [2, 1],
  [3, 4],
];

export interface R05Output {
  syntheticOnly: true;
  B: number[][];
  G: number[][];
  Boolean_G: number[][];
  det_example: number;
  detExactStr: string;
  pairwiseComparable?: {
    pair: string;
    comparableCount: number;
    totalEntities: number;
    coverage: number;
    cooccurrence: number;
  }[];
  productCheck?: {
    valid: boolean;
    C?: number[][];
    reason?: string;
  };
}

export function exactDeterminantRational(matrix: number[][]): PramanaResult<Rational> {
  const n = matrix.length;
  if (n === 0 || matrix.some((row) => row.length !== n)) {
    return { ok: false, code: 'R05_NON_SQUARE_MATRIX', reason: 'Determinante exige matriz quadrada não vazia.' };
  }
  const M: Rational[][] = matrix.map((row) => row.map((v) => parseRational(v)));
  let sign = 1n;
  let det = frac(1n, 1n);

  for (let col = 0; col < n; col += 1) {
    let pivotRow = -1;
    for (let r = col; r < n; r += 1) {
      if (M[r][col].num !== 0n) {
        pivotRow = r;
        break;
      }
    }
    if (pivotRow === -1) {
      return { ok: true, value: frac(0n, 1n), warnings: [] };
    }
    if (pivotRow !== col) {
      const tmp = M[col];
      M[col] = M[pivotRow];
      M[pivotRow] = tmp;
      sign = -sign;
    }
    const pivot = M[col][col];
    det = rMul(det, pivot);
    for (let r = col + 1; r < n; r += 1) {
      if (M[r][col].num === 0n) continue;
      const factor = rDiv(M[r][col], pivot);
      for (let c = col; c < n; c += 1) {
        M[r][c] = rSub(M[r][c], rMul(factor, M[col][c]));
      }
    }
  }
  if (sign < 0n) det = frac(-det.num, det.den);
  return { ok: true, value: det, warnings: [] };
}

export function multiplyMatricesWithDomainCheck(
  A: number[][],
  B: number[][],
  leftInnerAxisTag = 'predicado',
  rightInnerAxisTag = 'predicado'
): PramanaResult<number[][]> {
  if (A.length === 0 || B.length === 0 || A[0].length === 0 || B[0].length === 0) {
    return { ok: false, code: 'R05_EMPTY_MATRIX', reason: 'Matrizes não podem ser vazias.' };
  }
  const colsA = A[0].length;
  if (colsA !== B.length) {
    return {
      ok: false,
      code: 'R05_DIMENSION_MISMATCH',
      reason: `Dimensões incompatíveis: A é ${A.length}×${colsA} e B é ${B.length}×${B[0].length}.`,
    };
  }
  if (leftInnerAxisTag.trim().toLowerCase() !== rightInnerAxisTag.trim().toLowerCase()) {
    return {
      ok: false,
      code: 'R05_SEMANTIC_AXIS_MISMATCH',
      reason: `Incompatibilidade semântica no eixo k: "${leftInnerAxisTag}" ≠ "${rightInnerAxisTag}".`,
    };
  }
  const C: number[][] = Array.from({ length: A.length }, (_, i) =>
    Array.from({ length: B[0].length }, (__, j) => {
      let s = 0;
      for (let k = 0; k < colsA; k += 1) s += A[i][k] * B[k][j];
      return s;
    })
  );
  return { ok: true, value: C, warnings: [] };
}

export function runR05Matrix(
  B: (0 | 1 | null)[][] = DEFAULT_R05_B,
  detMatrix: number[][] = DEFAULT_R05_DET_MATRIX,
  domainMultTest?: { A: number[][]; B: number[][]; axisLeft: string; axisRight: string }
): PramanaResult<R05Output> {
  if (B.length === 0 || B[0].length === 0) {
    return { ok: false, code: 'R05_EMPTY_B', reason: 'Matriz de incidência B vazia.' };
  }
  const rows = B.length;
  const cols = B[0].length;
  if (B.some((r) => r.length !== cols)) {
    return { ok: false, code: 'R05_IRREGULAR_B', reason: 'Linhas de B possuem comprimentos distintos.' };
  }

  const numericB: number[][] = B.map((row) => row.map((v) => (v === null ? 0 : v)));
  const G: number[][] = Array.from({ length: cols }, () => Array(cols).fill(0));
  const BooleanG: number[][] = Array.from({ length: cols }, () => Array(cols).fill(0));
  const pairwiseComparable: NonNullable<R05Output['pairwiseComparable']> = [];

  for (let j = 0; j < cols; j += 1) {
    for (let k = 0; k < cols; k += 1) {
      let sum = 0;
      let comparable = 0;
      for (let i = 0; i < rows; i += 1) {
        if (B[i][j] !== null && B[i][k] !== null) {
          comparable += 1;
          sum += Number(B[i][j]) * Number(B[i][k]);
        }
      }
      G[j][k] = sum;
      BooleanG[j][k] = sum > 0 ? 1 : 0;
      if (j <= k) {
        pairwiseComparable.push({
          pair: `(col ${j + 1}, col ${k + 1})`,
          comparableCount: comparable,
          totalEntities: rows,
          coverage: comparable / rows,
          cooccurrence: sum,
        });
      }
    }
  }

  const detRes = exactDeterminantRational(detMatrix);
  if (!detRes.ok) return detRes;

  let productCheck: R05Output['productCheck'];
  if (domainMultTest) {
    const mult = multiplyMatricesWithDomainCheck(
      domainMultTest.A,
      domainMultTest.B,
      domainMultTest.axisLeft,
      domainMultTest.axisRight
    );
    productCheck = mult.ok
      ? { valid: true, C: mult.value }
      : { valid: false, reason: mult.reason };
  }

  return {
    ok: true,
    value: {
      syntheticOnly: true,
      B: numericB,
      G,
      Boolean_G: BooleanG,
      det_example: rToNumber(detRes.value),
      detExactStr: rToString(detRes.value),
      pairwiseComparable,
      productCheck,
    },
    warnings: B.some((r) => r.some((v) => v === null))
      ? ['Células ausentes (null) não foram convertidas em 0; coocorrência calculada somente sobre pares comparáveis.']
      : [],
  };
}

// ---------------------------------------------------------------------------
// 7. R06 — Mínimos Quadrados Exatos (OLS em ℚ) + Regressão Multivariada via QR
// ---------------------------------------------------------------------------

export interface R06Output {
  syntheticOnly: true;
  xbar: string;
  ybar: string;
  Sxx: string;
  Sxy: string;
  a: string;
  b: string;
  predictions: string[];
  resid: string[];
  SSE: string;
}

export function runR06Ols(
  xsInput: (string | number)[] = [1, 2, 3],
  ysInput: (string | number)[] = [2, 3, 5]
): PramanaResult<R06Output> {
  try {
    if (xsInput.length !== ysInput.length || xsInput.length < 2) {
      return {
        ok: false,
        code: 'R06_INVALID_LENGTH',
        reason: 'Vetores x e y devem ter o mesmo tamanho e ao menos 2 pontos.',
      };
    }
    const xs = xsInput.map(parseRational);
    const ys = ysInput.map(parseRational);
    const nFrac = frac(xs.length, 1);

    const xbar = rDiv(xs.reduce(rAdd, frac(0, 1)), nFrac);
    const ybar = rDiv(ys.reduce(rAdd, frac(0, 1)), nFrac);

    let sxx = frac(0, 1);
    let sxy = frac(0, 1);
    for (let i = 0; i < xs.length; i += 1) {
      const dx = rSub(xs[i], xbar);
      const dy = rSub(ys[i], ybar);
      sxx = rAdd(sxx, rMul(dx, dx));
      sxy = rAdd(sxy, rMul(dx, dy));
    }
    if (sxx.num <= 0n) {
      return {
        ok: false,
        code: 'R06_ZERO_SXX',
        reason: 'S_xx = 0 (todos os x são iguais): inclinação b é indefinida.',
      };
    }

    const b = rDiv(sxy, sxx);
    const a = rSub(ybar, rMul(b, xbar));
    const predictions = xs.map((x) => rAdd(a, rMul(b, x)));
    const resid = ys.map((y, i) => rSub(y, predictions[i]));
    const sse = resid.reduce((acc, r) => rAdd(acc, rMul(r, r)), frac(0, 1));

    return {
      ok: true,
      value: {
        syntheticOnly: true,
        xbar: rToString(xbar),
        ybar: rToString(ybar),
        Sxx: rToString(sxx),
        Sxy: rToString(sxy),
        a: rToString(a),
        b: rToString(b),
        predictions: predictions.map(rToString),
        resid: resid.map(rToString),
        SSE: rToString(sse),
      },
      warnings: ['OLS ajusta melhor projeção linear no treino; não implica causalidade nem validação externa.'],
    };
  } catch (err) {
    return {
      ok: false,
      code: 'R06_ERROR',
      reason: err instanceof Error ? err.message : 'Erro em R06.',
    };
  }
}

export interface MultiOlsQrResult {
  beta: number[];
  residuals: number[];
  sse: number;
  rDiagonal: number[];
  conditionApprox: number;
  illConditionedWarning: string | null;
}

export function solveMultiOlsQR(X: number[][], y: number[]): PramanaResult<MultiOlsQrResult> {
  const n = X.length;
  if (n === 0 || X[0].length === 0 || y.length !== n) {
    return { ok: false, code: 'QR_INVALID_DIMS', reason: 'Dimensões inválidas entre X e y.' };
  }
  const p = X[0].length;
  if (n < p) {
    return { ok: false, code: 'QR_UNDERDETERMINED', reason: `Subdeterminado: n=${n} < p=${p} colunas.` };
  }
  // Modified Gram-Schmidt para X = Q * R
  const Q: number[][] = X.map((row) => [...row]);
  const R: number[][] = Array.from({ length: p }, () => Array(p).fill(0));

  for (let j = 0; j < p; j += 1) {
    for (let i = 0; i < j; i += 1) {
      let dot = 0;
      for (let r = 0; r < n; r += 1) dot += Q[r][i] * Q[r][j];
      R[i][j] = dot;
      for (let r = 0; r < n; r += 1) Q[r][j] -= dot * Q[r][i];
    }
    let norm = 0;
    for (let r = 0; r < n; r += 1) norm += Q[r][j] * Q[r][j];
    norm = Math.sqrt(norm);
    if (!Number.isFinite(norm) || norm < 1e-12) {
      return {
        ok: false,
        code: 'QR_RANK_DEFICIENT',
        reason: `Matriz X com deficiência de posto ou colinearidade exata na coluna ${j + 1}.`,
      };
    }
    R[j][j] = norm;
    for (let r = 0; r < n; r += 1) Q[r][j] /= norm;
  }

  // Q^T y
  const qty: number[] = Array(p).fill(0);
  for (let j = 0; j < p; j += 1) {
    let s = 0;
    for (let r = 0; r < n; r += 1) s += Q[r][j] * y[r];
    qty[j] = s;
  }

  // Back-substitution R * beta = Q^T y
  const beta: number[] = Array(p).fill(0);
  for (let i = p - 1; i >= 0; i -= 1) {
    let s = qty[i];
    for (let j = i + 1; j < p; j += 1) s -= R[i][j] * beta[j];
    beta[i] = s / R[i][i];
  }

  const residuals = y.map((yi, r) => {
    let yhat = 0;
    for (let j = 0; j < p; j += 1) yhat += X[r][j] * beta[j];
    return yi - yhat;
  });
  const sse = residuals.reduce((acc, e) => acc + e * e, 0);
  const rDiag = R.map((row, i) => Math.abs(row[i]));
  const maxR = Math.max(...rDiag);
  const minR = Math.min(...rDiag);
  const condApprox = minR > 0 ? maxR / minR : Infinity;
  const warn =
    condApprox > 1e6
      ? `Condicionamento elevado em X (razão diagonal R ≈ ${condApprox.toExponential(2)}); resultados sensíveis a arredondamento.`
      : null;

  return {
    ok: true,
    value: { beta, residuals, sse, rDiagonal: rDiag, conditionApprox: condApprox, illConditionedWarning: warn },
    warnings: warn ? [warn] : [],
  };
}

// ---------------------------------------------------------------------------
// 8. R07 — EDA Descritiva (Média, Mediana, Variância n−1, Sem Exclusão Automática)
// ---------------------------------------------------------------------------

export interface R07Output {
  syntheticOnly: true;
  mean: string;
  median: string;
  variance_n_minus_1: string;
  sd_approx: number;
  meanMinusMedian: string;
  skewWarning: boolean;
}

export function runR07Eda(values: (string | number)[] = [1, 2, 3, 4, 10]): PramanaResult<R07Output> {
  try {
    if (values.length < 2) {
      return { ok: false, code: 'R07_TOO_FEW_OBS', reason: 'Variância amostral (n−1) exige ao menos 2 observações.' };
    }
    const rats = values.map(parseRational);
    const nFrac = frac(rats.length, 1);
    const mean = rDiv(rats.reduce(rAdd, frac(0, 1)), nFrac);
    const sorted = [...rats].sort(rCmp);
    const mid = Math.floor(sorted.length / 2);
    const median =
      sorted.length % 2 === 1 ? sorted[mid] : rDiv(rAdd(sorted[mid - 1], sorted[mid]), frac(2, 1));
    const sumSq = rats.reduce((acc, v) => {
      const d = rSub(v, mean);
      return rAdd(acc, rMul(d, d));
    }, frac(0, 1));
    const variance = rDiv(sumSq, frac(rats.length - 1, 1));
    const sdApprox = Math.sqrt(rToNumber(variance));
    const diff = rSub(mean, median);

    return {
      ok: true,
      value: {
        syntheticOnly: true,
        mean: rToString(mean),
        median: rToString(median),
        variance_n_minus_1: rToString(variance),
        sd_approx: sdApprox,
        meanMinusMedian: rToString(diff),
        skewWarning: diff.num !== 0n,
      },
      warnings: [
        'EDA é diagnóstica: não remover valores extremos (ex.: 10) automaticamente sem evidência de erro de instrumento.',
      ],
    };
  } catch (err) {
    return {
      ok: false,
      code: 'R07_ERROR',
      reason: err instanceof Error ? err.message : 'Erro em R07.',
    };
  }
}

// ---------------------------------------------------------------------------
// 9. R08 — Simpson Racional Exato & Pesos Estipulados
// ---------------------------------------------------------------------------

export interface R08Output {
  syntheticOnly: true;
  stratum_1_A: string;
  stratum_1_B: string;
  stratum_2_A: string;
  stratum_2_B: string;
  overall_A: string;
  overall_B: string;
  standardized_A: string;
  standardized_B: string;
  reversalDetected: boolean;
  causalPromotionBlocked: true;
}

export function runR08Simpson(
  s1A: [number, number] = [9, 10],
  s1B: [number, number] = [80, 100],
  s2A: [number, number] = [30, 100],
  s2B: [number, number] = [2, 10],
  w1Input: string | number = '1/2'
): PramanaResult<R08Output> {
  try {
    for (const [label, [suc, tot]] of [
      ['Estrato 1 A', s1A],
      ['Estrato 1 B', s1B],
      ['Estrato 2 A', s2A],
      ['Estrato 2 B', s2B],
    ] as const) {
      if (!Number.isInteger(suc) || !Number.isInteger(tot) || tot <= 0 || suc < 0 || suc > tot) {
        return {
          ok: false,
          code: 'R08_INVALID_COUNTS',
          reason: `${label}: contagens inválidas (${suc}/${tot}).`,
        };
      }
    }
    const w1 = parseRational(w1Input);
    if (rCmp(w1, frac(0, 1)) < 0 || rCmp(w1, frac(1, 1)) > 0) {
      return { ok: false, code: 'R08_INVALID_WEIGHT', reason: 'Peso padronizado w1 deve estar em [0, 1].' };
    }
    const w2 = rSub(frac(1, 1), w1);

    const r1A = frac(s1A[0], s1A[1]);
    const r1B = frac(s1B[0], s1B[1]);
    const r2A = frac(s2A[0], s2A[1]);
    const r2B = frac(s2B[0], s2B[1]);
    const ovA = frac(s1A[0] + s2A[0], s1A[1] + s2A[1]);
    const ovB = frac(s1B[0] + s2B[0], s1B[1] + s2B[1]);
    const stA = rAdd(rMul(w1, r1A), rMul(w2, r2A));
    const stB = rAdd(rMul(w1, r1B), rMul(w2, r2B));

    const diff1 = rCmp(r1A, r1B);
    const diff2 = rCmp(r2A, r2B);
    const diffOv = rCmp(ovA, ovB);
    const reversal = diff1 !== 0 && diff1 === diff2 && diffOv === -diff1;

    return {
      ok: true,
      value: {
        syntheticOnly: true,
        stratum_1_A: rToString(r1A),
        stratum_1_B: rToString(r1B),
        stratum_2_A: rToString(r2A),
        stratum_2_B: rToString(r2B),
        overall_A: rToString(ovA),
        overall_B: rToString(ovB),
        standardized_A: rToString(stA),
        standardized_B: rToString(stB),
        reversalDetected: reversal,
        causalPromotionBlocked: true,
      },
      warnings: [
        'Padronização com w₁/w₂ define população-alvo hipotética; promoção automática para efeito causal permanece bloqueada sem DAG válido.',
      ],
    };
  } catch (err) {
    return { ok: false, code: 'R08_ERROR', reason: err instanceof Error ? err.message : 'Erro em R08.' };
  }
}

// ---------------------------------------------------------------------------
// 10. R09 — Bayes Exato + Guarda Contra Dupla Contagem de Evidência Copiada
// ---------------------------------------------------------------------------

export interface R09Output {
  syntheticOnly: true;
  prior: string;
  likelihood_H: string;
  likelihood_notH: string;
  P_E: string;
  posterior: string;
  posteriorSecondCopyBlocked?: string;
}

export function runR09Bayes(
  priorInput: string | number = '1/10',
  likHInput: string | number = '4/5',
  likNotHInput: string | number = '1/5',
  includeExactDuplicateE2 = false
): PramanaResult<R09Output> {
  try {
    const prior = parseRational(priorInput);
    const likH = parseRational(likHInput);
    const likNotH = parseRational(likNotHInput);
    const zero = frac(0, 1);
    const one = frac(1, 1);

    for (const [k, v] of [
      ['P(H)', prior],
      ['P(E|H)', likH],
      ['P(E|¬H)', likNotH],
    ] as const) {
      if (rCmp(v, zero) < 0 || rCmp(v, one) > 0) {
        return { ok: false, code: 'R09_PROB_RANGE', reason: `${k}=${rToString(v)} fora de [0, 1].` };
      }
    }

    const num = rMul(prior, likH);
    const pE = rAdd(num, rMul(rSub(one, prior), likNotH));
    if (pE.num === 0n) {
      return { ok: false, code: 'R09_ZERO_EVIDENCE_PROB', reason: 'P(E) = 0 torna P(H|E) indefinido.' };
    }
    const post = rDiv(num, pE);

    return {
      ok: true,
      value: {
        syntheticOnly: true,
        prior: rToString(prior),
        likelihood_H: rToString(likH),
        likelihood_notH: rToString(likNotH),
        P_E: rToString(pE),
        posterior: rToString(post),
        posteriorSecondCopyBlocked: includeExactDuplicateE2 ? rToString(post) : undefined,
      },
      warnings: includeExactDuplicateE2
        ? ['Cópia E₂ = cópia exata(E₁): P(E₁,E₂|H)=P(E₁|H); multiplicação ingênua bloqueada para evitar dupla contagem.']
        : [],
    };
  } catch (err) {
    return { ok: false, code: 'R09_ERROR', reason: err instanceof Error ? err.message : 'Erro em R09.' };
  }
}

// ---------------------------------------------------------------------------
// 11. R10 & §4.2 — Diferenças Finitas, Trapézio, Simpson, Euler e Cotas de Erro
// ---------------------------------------------------------------------------

export interface R10Output {
  syntheticOnly: true;
  Dcentral: string;
  derivative: number;
  central_error: string;
  central_bound: string;
  centralNoiseTerm: string | null;
  trap: string;
  simpson: string;
  exact_integral: string;
  trap_error: string;
  trap_bound: string;
  simpson_error: string;
  simpson_bound: string;
  euler_y_prime_t: string;
  exact_y_1: string;
  euler_error: string;
  euler_bound: string;
}

export function runR10Calculus(opts?: {
  t?: string | number;
  hDiff?: string | number;
  nQuad?: number;
  nEuler?: number;
  etaNoise?: string | number;
}): PramanaResult<R10Output> {
  try {
    const t = parseRational(opts?.t ?? 1);
    const h0 = parseRational(opts?.hDiff ?? '1/10');
    const nQuad = opts?.nQuad ?? 4;
    const nEuler = opts?.nEuler ?? 4;
    const eta = opts?.etaNoise !== undefined ? parseRational(opts.etaNoise) : null;

    if (h0.num <= 0n) {
      return { ok: false, code: 'R10_NON_POSITIVE_H', reason: 'Passo h deve ser estritamente positivo.' };
    }
    if (!Number.isInteger(nQuad) || nQuad <= 0 || nQuad % 2 !== 0) {
      return {
        ok: false,
        code: 'R10_SIMPSON_REQUIRES_EVEN_N',
        reason: `Simpson composto exige n inteiro positivo e PAR (recebido n=${nQuad}).`,
      };
    }
    if (!Number.isInteger(nEuler) || nEuler <= 0) {
      return {
        ok: false,
        code: 'R10_INVALID_EULER_N',
        reason: `Método de Euler exige n inteiro positivo (recebido n=${nEuler}).`,
      };
    }
    if (eta && eta.num < 0n) {
      return { ok: false, code: 'R10_NEGATIVE_ETA', reason: 'Cota de ruído η deve ser ≥ 0.' };
    }

    // f(t) = t^3 => f'(t) = 3 t^2, |f'''| = M3 = 6
    const f3 = (x: Rational) => rPow(x, 3);
    const Dcentral = rDiv(rSub(f3(rAdd(t, h0)), f3(rSub(t, h0))), rMul(frac(2, 1), h0));
    const exactDeriv = rMul(frac(3, 1), rPow(t, 2));
    const centralError = rAbs(rSub(Dcentral, exactDeriv));
    const centralBound = rDiv(rMul(frac(6, 1), rPow(h0, 2)), frac(6, 1)); // M3 * h^2 / 6
    const centralNoiseTerm = eta ? rDiv(eta, h0) : null;

    // ∫_0^1 t^2 dt = 1/3; f''=2 (M2=2); f''''=0 (M4=0)
    const hq = frac(1, nQuad);
    const vals = Array.from({ length: nQuad + 1 }, (_, i) => rPow(rMul(frac(i, 1), hq), 2));
    let sumInterior = frac(0, 1);
    let sumOdd = frac(0, 1);
    let sumEven = frac(0, 1);
    for (let i = 1; i < nQuad; i += 1) {
      sumInterior = rAdd(sumInterior, vals[i]);
      if (i % 2 === 1) sumOdd = rAdd(sumOdd, vals[i]);
      else sumEven = rAdd(sumEven, vals[i]);
    }
    const endHalf = rDiv(rAdd(vals[0], vals[nQuad]), frac(2, 1));
    const trap = rMul(hq, rAdd(endHalf, sumInterior));
    const simpson = rMul(
      rDiv(hq, frac(3, 1)),
      rAdd(rAdd(vals[0], vals[nQuad]), rAdd(rMul(frac(4, 1), sumOdd), rMul(frac(2, 1), sumEven)))
    );
    const exactIntegral = frac(1, 3);
    const trapError = rAbs(rSub(trap, exactIntegral));
    const trapBound = rDiv(rMul(frac(2, 1), rPow(hq, 2)), frac(12, 1)); // (1-0)*M2*h^2/12
    const simpsonError = rAbs(rSub(simpson, exactIntegral));
    const simpsonBound = frac(0, 1);

    // Euler explícito y'(t)=t, y(0)=0 em [0,1]
    const he = frac(1, nEuler);
    let euler = frac(0, 1);
    for (let k = 0; k < nEuler; k += 1) {
      euler = rAdd(euler, rMul(he, rMul(frac(k, 1), he)));
    }
    const exactY1 = frac(1, 2);
    const eulerError = rAbs(rSub(exactY1, euler));
    const eulerBound = rDiv(rMul(frac(nEuler, 1), rPow(he, 2)), frac(2, 1));

    return {
      ok: true,
      value: {
        syntheticOnly: true,
        Dcentral: rToString(Dcentral),
        derivative: rToNumber(exactDeriv),
        central_error: rToString(centralError),
        central_bound: rToString(centralBound),
        centralNoiseTerm: centralNoiseTerm ? rToString(centralNoiseTerm) : null,
        trap: rToString(trap),
        simpson: rToString(simpson),
        exact_integral: '1/3',
        trap_error: rToString(trapError),
        trap_bound: rToString(trapBound),
        simpson_error: rToString(simpsonError),
        simpson_bound: rToString(simpsonBound),
        euler_y_prime_t: rToString(euler),
        exact_y_1: '1/2',
        euler_error: rToString(eulerError),
        euler_bound: rToString(eulerBound),
      },
      warnings:
        centralNoiseTerm && rCmp(centralNoiseTerm, centralBound) > 0
          ? [`Termo de amplificação de ruído η/h (${rToString(centralNoiseTerm)}) supera erro de truncamento (${rToString(centralBound)}): não reduzir h cegamente.`]
          : [],
    };
  } catch (err) {
    return { ok: false, code: 'R10_ERROR', reason: err instanceof Error ? err.message : 'Erro em R10.' };
  }
}

export interface NumericalBoundsInput {
  h: string | number;
  intervalLen: string | number;
  M2: string | number;
  M3: string | number;
  M4: string | number;
  eta: string | number;
}

export function evaluateNumericalBounds(inp: NumericalBoundsInput): PramanaResult<{
  centralTruncationBound: string;
  centralRoundingAmplification: string;
  totalCentralBound: string;
  trapezoidBound: string;
  simpsonBound: string;
}> {
  try {
    const h = parseRational(inp.h);
    const L = parseRational(inp.intervalLen);
    const M2 = parseRational(inp.M2);
    const M3 = parseRational(inp.M3);
    const M4 = parseRational(inp.M4);
    const eta = parseRational(inp.eta);
    if (h.num <= 0n || L.num <= 0n) {
      return { ok: false, code: 'NUM_INVALID_STEP', reason: 'h e comprimento do intervalo devem ser > 0.' };
    }
    if (M2.num < 0n || M3.num < 0n || M4.num < 0n || eta.num < 0n) {
      return { ok: false, code: 'NUM_NEGATIVE_BOUND', reason: 'Cotas M_k e η devem ser ≥ 0.' };
    }
    const cTrunc = rDiv(rMul(M3, rPow(h, 2)), frac(6, 1));
    const cNoise = rDiv(eta, h);
    const cTotal = rAdd(cTrunc, cNoise);
    const tBound = rDiv(rMul(rMul(L, M2), rPow(h, 2)), frac(12, 1));
    const sBound = rDiv(rMul(rMul(L, M4), rPow(h, 4)), frac(180, 1));
    return {
      ok: true,
      value: {
        centralTruncationBound: rToString(cTrunc),
        centralRoundingAmplification: rToString(cNoise),
        totalCentralBound: rToString(cTotal),
        trapezoidBound: rToString(tBound),
        simpsonBound: rToString(sBound),
      },
      warnings:
        rCmp(cNoise, cTrunc) > 0
          ? ['Erro de arredondamento/medição η/h excede erro de truncamento M₃h²/6.']
          : [],
    };
  } catch (err) {
    return { ok: false, code: 'NUM_BOUNDS_ERROR', reason: err instanceof Error ? err.message : 'Erro nas cotas numéricas.' };
  }
}

// ---------------------------------------------------------------------------
// 12. R11 — Balanço Discreto Estoque-Fluxo (Sem Atribuição Automática de Causa)
// ---------------------------------------------------------------------------

export interface R11Output {
  syntheticOnly: true;
  S0: number;
  I: number;
  O: number;
  S1: number;
  recorded_S1: number;
  residual: number;
  causeAutoAttributed: false;
}

export function runR11Balance(
  S0 = 100,
  I = 12,
  O = 7,
  recordedS1 = 104
): PramanaResult<R11Output> {
  if (![S0, I, O, recordedS1].every(Number.isFinite)) {
    return { ok: false, code: 'R11_NON_FINITE', reason: 'Entradas do balanço devem ser números finitos.' };
  }
  if (S0 < 0 || I < 0 || O < 0) {
    return { ok: false, code: 'R11_NEGATIVE_STOCK_FLOW', reason: 'Estoque inicial e fluxos I, O devem ser ≥ 0.' };
  }
  const S1 = S0 + I - O;
  const residual = recordedS1 - S1;
  return {
    ok: true,
    value: {
      syntheticOnly: true,
      S0,
      I,
      O,
      S1,
      recorded_S1: recordedS1,
      residual,
      causeAutoAttributed: false,
    },
    warnings:
      residual !== 0
        ? [`Resíduo de balanço (${residual}) detectado: investigar medição, perdas ou fluxos omitidos sem atribuir causa automática.`]
        : [],
  };
}

// ---------------------------------------------------------------------------
// 13. R12 — Razão Intervalar Positiva (Bloqueio Fail-Closed se 0 ∈ Denominador)
// ---------------------------------------------------------------------------

export interface R12Output {
  syntheticOnly: true;
  a: [number, number];
  b: [number, number];
  ratio: [string, string];
  approxBounds: [number, number];
  round_integer_unique: boolean;
}

export function runR12Interval(
  aLowInput: string | number = 98,
  aHighInput: string | number = 102,
  bLowInput: string | number = 9,
  bHighInput: string | number = 11
): PramanaResult<R12Output> {
  try {
    const aL = parseRational(aLowInput);
    const aU = parseRational(aHighInput);
    const bL = parseRational(bLowInput);
    const bU = parseRational(bHighInput);

    if (rCmp(aL, aU) > 0 || rCmp(bL, bU) > 0) {
      return { ok: false, code: 'R12_INVERTED_INTERVAL', reason: 'Extremo inferior excede extremo superior.' };
    }
    const zero = frac(0, 1);
    // Bloqueia se 0 ∈ [bL, bU]
    if (rCmp(bL, zero) <= 0 && rCmp(bU, zero) >= 0) {
      return {
        ok: false,
        code: 'R12_ZERO_IN_DENOMINATOR',
        reason: `Intervalo do denominador [${rToString(bL)}, ${rToString(bU)}] contém zero; razão intervalar indefinida (Fail-Closed).`,
      };
    }

    const candidates = [rDiv(aL, bL), rDiv(aL, bU), rDiv(aU, bL), rDiv(aU, bU)].sort(rCmp);
    const low = candidates[0];
    const high = candidates[3];
    const lowNum = rToNumber(low);
    const highNum = rToNumber(high);
    const integersInRange = Math.floor(highNum) - Math.ceil(lowNum) + 1;

    return {
      ok: true,
      value: {
        syntheticOnly: true,
        a: [rToNumber(aL), rToNumber(aU)],
        b: [rToNumber(bL), rToNumber(bU)],
        ratio: [rToString(low), rToString(high)],
        approxBounds: [lowNum, highNum],
        round_integer_unique: integersInRange === 1,
      },
      warnings: integersInRange !== 1 ? ['Intervalo não autoriza arredondamento para inteiro único.'] : [],
    };
  } catch (err) {
    return { ok: false, code: 'R12_ERROR', reason: err instanceof Error ? err.message : 'Erro em R12.' };
  }
}

// ---------------------------------------------------------------------------
// 14. R13 — Decisão Assimétrica, Classificação Seletiva e Brier
// ---------------------------------------------------------------------------

export interface R13Output {
  syntheticOnly: true;
  loss_wrong: number;
  loss_abstain: number;
  threshold_strict: string;
  threshold_lower: string;
  L_plus: string;
  L_minus: string;
  L_abstain: string;
  recommendedAction: 'AFIRMAR_H' | 'AFIRMAR_NAO_H' | 'ABSTER';
  uniform_4_guess_loss: string;
  brier_p1_y0: number;
  brierCustom: string;
  selective_example_coverage: string;
  selective_example_risk: string;
}

export function runR13Decision(opts?: {
  p?: string | number;
  lossWrong?: string | number;
  lossAbstain?: string | number;
  numUniformCandidates?: number;
  selBaseErrorP?: string | number;
  selAcceptErrA?: string | number;
  selAcceptOkB?: string | number;
  brierProb?: string | number;
  brierOutcome?: 0 | 1;
}): PramanaResult<R13Output> {
  try {
    const p = parseRational(opts?.p ?? '9/10'); // Em empate p=0.9, L_+=10 == L_A=10 => ABSTER
    const cw = parseRational(opts?.lossWrong ?? 100);
    const ca = parseRational(opts?.lossAbstain ?? 10);
    const zero = frac(0, 1);
    const one = frac(1, 1);

    if (rCmp(p, zero) < 0 || rCmp(p, one) > 0) {
      return { ok: false, code: 'R13_PROB_RANGE', reason: 'Probabilidade p fora de [0, 1].' };
    }
    if (cw.num <= 0n || ca.num < 0n) {
      return { ok: false, code: 'R13_INVALID_COSTS', reason: 'Custo de erro deve ser > 0 e abstenção ≥ 0.' };
    }

    const threshUpper = rCmp(ca, cw) >= 0 ? one : rSub(one, rDiv(ca, cw));
    const threshLower = rCmp(ca, cw) >= 0 ? zero : rDiv(ca, cw);

    const lPlus = rMul(rSub(one, p), cw);
    const lMinus = rMul(p, cw);
    // Empate estrito resolve em favor da abstenção
    let action: R13Output['recommendedAction'] = 'ABSTER';
    if (rCmp(lPlus, ca) < 0 && rCmp(lPlus, lMinus) <= 0) {
      action = 'AFIRMAR_H';
    } else if (rCmp(lMinus, ca) < 0 && rCmp(lMinus, lPlus) < 0) {
      action = 'AFIRMAR_NAO_H';
    }

    const kCand = opts?.numUniformCandidates ?? 4;
    if (!Number.isInteger(kCand) || kCand < 2) {
      return { ok: false, code: 'R13_INVALID_CANDS', reason: 'Número de candidatos deve ser inteiro ≥ 2.' };
    }
    const uniformLoss = rMul(frac(kCand - 1, kCand), cw);

    const sp = parseRational(opts?.selBaseErrorP ?? '1/5');
    const sa = parseRational(opts?.selAcceptErrA ?? '1/10');
    const sb = parseRational(opts?.selAcceptOkB ?? '4/5');
    for (const [label, v] of [
      ['p', sp],
      ['a', sa],
      ['b', sb],
    ] as const) {
      if (rCmp(v, zero) < 0 || rCmp(v, one) > 0) {
        return { ok: false, code: 'R13_SEL_PROB_RANGE', reason: `${label} seletivo fora de [0, 1].` };
      }
    }
    const coverage = rAdd(rMul(sp, sa), rMul(rSub(one, sp), sb));
    if (coverage.num <= 0n) {
      return { ok: false, code: 'R13_ZERO_COVERAGE', reason: 'Cobertura seletiva C = 0 torna risco seletivo indefinido (Fail-Closed).' };
    }
    const risk = rDiv(rMul(sp, sa), coverage);

    const bp = parseRational(opts?.brierProb ?? 1);
    const by = frac(opts?.brierOutcome ?? 0, 1);
    if (rCmp(bp, zero) < 0 || rCmp(bp, one) > 0) {
      return { ok: false, code: 'R13_BRIER_PROB', reason: 'Probabilidade para Brier fora de [0, 1].' };
    }
    const brierCustom = rPow(rSub(bp, by), 2);

    return {
      ok: true,
      value: {
        syntheticOnly: true,
        loss_wrong: rToNumber(cw),
        loss_abstain: rToNumber(ca),
        threshold_strict: rToString(threshUpper),
        threshold_lower: rToString(threshLower),
        L_plus: rToString(lPlus),
        L_minus: rToString(lMinus),
        L_abstain: rToString(ca),
        recommendedAction: action,
        uniform_4_guess_loss: rToString(uniformLoss),
        brier_p1_y0: 1,
        brierCustom: rToString(brierCustom),
        selective_example_coverage: rToString(coverage),
        selective_example_risk: rToString(risk),
      },
      warnings: ['Regra de decisão só pode operar após aprovação nos portões de evidência e calibração real de p.'],
    };
  } catch (err) {
    return { ok: false, code: 'R13_ERROR', reason: err instanceof Error ? err.message : 'Erro em R13.' };
  }
}

// ---------------------------------------------------------------------------
// 15. R14 — Alinhamento Temporal (t_e, t_r, t_p), Vazamento Futuro e MAE
// ---------------------------------------------------------------------------

export interface TemporalRecordSpec {
  id: string;
  tEvent: string;
  tReception: string;
  tProcessing: string;
  splitRole: 'train' | 'test';
}

export interface R14Output {
  syntheticOnly: true;
  actual: number[];
  forecast: number[];
  MAE: string;
  leakageDetected: boolean;
  clockInversions: string[];
  lagSummaryMs?: { id: string; receptionLagMs: number; processingLagMs: number }[];
}

export function runR14Temporal(
  actualInput: (string | number)[] = [10, 12, 13],
  forecastInput: (string | number)[] = [11, 11, 14],
  timelineRecords?: TemporalRecordSpec[]
): PramanaResult<R14Output> {
  try {
    if (actualInput.length !== forecastInput.length || actualInput.length === 0) {
      return { ok: false, code: 'R14_LENGTH_MISMATCH', reason: 'Séries observado e previsto devem ter mesmo tamanho > 0.' };
    }
    const acts = actualInput.map(parseRational);
    const fcs = forecastInput.map(parseRational);
    const sumAbs = acts.reduce((acc, a, i) => rAdd(acc, rAbs(rSub(a, fcs[i]))), frac(0, 1));
    const mae = rDiv(sumAbs, frac(acts.length, 1));

    const clockInversions: string[] = [];
    let leakageDetected = false;
    const lagSummaryMs: { id: string; receptionLagMs: number; processingLagMs: number }[] = [];

    if (timelineRecords && timelineRecords.length > 0) {
      let maxTrainEventMs = -Infinity;
      let minTestEventMs = Infinity;
      for (const rec of timelineRecords) {
        const te = Date.parse(rec.tEvent);
        const tr = Date.parse(rec.tReception);
        const tp = Date.parse(rec.tProcessing);
        if ([te, tr, tp].some((x) => !Number.isFinite(x))) {
          return { ok: false, code: 'R14_INVALID_TIMESTAMP', reason: `Timestamp inválido no registro ${rec.id}.` };
        }
        if (tr < te || tp < tr) {
          clockInversions.push(`${rec.id}: ordem temporal violada (t_e=${rec.tEvent}, t_r=${rec.tReception}, t_p=${rec.tProcessing})`);
        }
        lagSummaryMs.push({ id: rec.id, receptionLagMs: tr - te, processingLagMs: tp - tr });
        if (rec.splitRole === 'train') maxTrainEventMs = Math.max(maxTrainEventMs, te, tr);
        if (rec.splitRole === 'test') minTestEventMs = Math.min(minTestEventMs, te);
      }
      if (Number.isFinite(maxTrainEventMs) && Number.isFinite(minTestEventMs) && maxTrainEventMs >= minTestEventMs) {
        leakageDetected = true;
      }
    }

    if (leakageDetected) {
      return {
        ok: false,
        code: 'R14_FUTURE_LEAKAGE_DETECTED',
        reason: 'Vazamento futuro detectado: dados de treino incluem instantes iguais ou posteriores ao conjunto de teste.',
      };
    }

    return {
      ok: true,
      value: {
        syntheticOnly: true,
        actual: acts.map(rToNumber),
        forecast: fcs.map(rToNumber),
        MAE: rToString(mae),
        leakageDetected,
        clockInversions,
        lagSummaryMs: timelineRecords ? lagSummaryMs : undefined,
      },
      warnings: clockInversions.length > 0 ? ['Anomalia de relógio/registro (t_r < t_e ou t_p < t_r) detectada; checar fusos/reprocessamento.'] : [],
    };
  } catch (err) {
    return { ok: false, code: 'R14_ERROR', reason: err instanceof Error ? err.message : 'Erro em R14.' };
  }
}

// ---------------------------------------------------------------------------
// 16. R15 — Limite Unilateral Zero-Erro (Cálculo de Desenho Amostral Iid)
// ---------------------------------------------------------------------------

export interface R15Output {
  syntheticOnly: true;
  designCalculationOnly: true;
  n_min: number;
  delta: string;
  r0: string;
  upperBoundAtNMin: number;
}

export function runR15ZeroError(
  deltaInput: string | number = '1/20',
  r0Input: string | number = '1/100',
  maxSearchN = 10000
): PramanaResult<R15Output> {
  try {
    const delta = parseRational(deltaInput);
    const r0 = parseRational(r0Input);
    const zero = frac(0, 1);
    const one = frac(1, 1);

    if (rCmp(delta, zero) <= 0 || rCmp(delta, one) >= 0) {
      return { ok: false, code: 'R15_INVALID_DELTA', reason: 'δ deve estar em (0, 1).' };
    }
    if (rCmp(r0, zero) <= 0 || rCmp(r0, one) >= 0) {
      return { ok: false, code: 'R15_INVALID_R0', reason: 'Taxa r₀ deve estar em (0, 1).' };
    }

    const base = rSub(one, r0);
    let cur = base; // n = 1
    let nMin = -1;
    for (let n = 1; n <= maxSearchN; n += 1) {
      if (rCmp(cur, delta) <= 0) {
        nMin = n;
        break;
      }
      cur = rMul(cur, base);
    }
    if (nMin === -1) {
      return {
        ok: false,
        code: 'R15_EXCEEDS_MAX_N',
        reason: `n mínimo excede o teto de busca (${maxSearchN}) para os parâmetros dados.`,
      };
    }

    const upperBound = 1 - Math.pow(rToNumber(delta), 1 / nMin);
    return {
      ok: true,
      value: {
        syntheticOnly: true,
        designCalculationOnly: true,
        n_min: nMin,
        delta: rToString(delta),
        r0: rToString(r0),
        upperBoundAtNMin: upperBound,
      },
      warnings: [
        'Cálculo normativo de desenho sob i.i.d. e 0 erros; NÃO constitui amostra observada nem teste empírico de eficácia.',
      ],
    };
  } catch (err) {
    return { ok: false, code: 'R15_ERROR', reason: err instanceof Error ? err.message : 'Erro em R15.' };
  }
}

// ---------------------------------------------------------------------------
// 17. §4.1 — Identificabilidade Linear (Ax = b, q = cᵀx) & ATE Discreto Estratificado
// ---------------------------------------------------------------------------

export interface LinearIdentifiabilityResult {
  consistent: boolean;
  rankA: number;
  nullity: number;
  kernelBasis: string[][];
  identified: boolean;
  uniqueTargetValue: string | null;
  targetConstraintNote: string;
  exampleSolutions: string[][];
}

export function analyzeLinearIdentifiability(
  AInput: (string | number)[][],
  bInput: (string | number)[],
  cInput: (string | number)[]
): PramanaResult<LinearIdentifiabilityResult> {
  try {
    const m = AInput.length;
    if (m === 0 || AInput[0].length === 0) {
      return { ok: false, code: 'IDENT_EMPTY_A', reason: 'Matriz A não pode ser vazia.' };
    }
    const n = AInput[0].length;
    if (AInput.some((row) => row.length !== n) || bInput.length !== m || cInput.length !== n) {
      return { ok: false, code: 'IDENT_DIM_MISMATCH', reason: 'Dimensões incompatíveis entre A, b e c.' };
    }

    const aug: Rational[][] = AInput.map((row, i) => [
      ...row.map(parseRational),
      parseRational(bInput[i]),
    ]);
    const c = cInput.map(parseRational);

    // RREF em aug (m × (n + 1)) sobre os primeiros n+1 termos
    const pivotCols: number[] = [];
    let rowIdx = 0;
    for (let col = 0; col < n && rowIdx < m; col += 1) {
      let piv = -1;
      for (let r = rowIdx; r < m; r += 1) {
        if (aug[r][col].num !== 0n) {
          piv = r;
          break;
        }
      }
      if (piv === -1) continue;
      if (piv !== rowIdx) {
        const tmp = aug[rowIdx];
        aug[rowIdx] = aug[piv];
        aug[piv] = tmp;
      }
      const pv = aug[rowIdx][col];
      for (let k = col; k <= n; k += 1) aug[rowIdx][k] = rDiv(aug[rowIdx][k], pv);
      for (let r = 0; r < m; r += 1) {
        if (r === rowIdx || aug[r][col].num === 0n) continue;
        const factor = aug[r][col];
        for (let k = col; k <= n; k += 1) {
          aug[r][k] = rSub(aug[r][k], rMul(factor, aug[rowIdx][k]));
        }
      }
      pivotCols.push(col);
      rowIdx += 1;
    }

    // Verifica inconsistência: linha [0..0 | b' != 0]
    let consistent = true;
    for (let r = rowIdx; r < m; r += 1) {
      if (aug[r][n].num !== 0n) {
        consistent = false;
        break;
      }
    }

    const freeCols: number[] = [];
    const pivotSet = new Set(pivotCols);
    for (let col = 0; col < n; col += 1) {
      if (!pivotSet.has(col)) freeCols.push(col);
    }

    // Solução particular x0 (definindo variáveis livres = 0)
    const x0: Rational[] = Array(n).fill(frac(0, 1));
    if (consistent) {
      pivotCols.forEach((pCol, r) => {
        x0[pCol] = aug[r][n];
      });
    }

    // Base do núcleo ker(A)
    const kernelBasis: Rational[][] = freeCols.map((fCol) => {
      const z: Rational[] = Array(n).fill(frac(0, 1));
      z[fCol] = frac(1, 1);
      pivotCols.forEach((pCol, r) => {
        z[pCol] = frac(-aug[r][fCol].num, aug[r][fCol].den);
      });
      return z;
    });

    // q = c^T x é constante no espaço solução sse c^T z = 0 ∀z ∈ ker(A)
    const identified =
      consistent &&
      kernelBasis.every((z) => {
        const dot = z.reduce((acc, zi, idx) => rAdd(acc, rMul(c[idx], zi)), frac(0, 1));
        return dot.num === 0n;
      });

    const uniqueVal = identified
      ? rToString(x0.reduce((acc, xi, idx) => rAdd(acc, rMul(c[idx], xi)), frac(0, 1)))
      : null;

    const exampleSolutions: string[][] = [];
    if (consistent) {
      exampleSolutions.push(x0.map(rToString));
      if (kernelBasis.length > 0) {
        const x1 = x0.map((xi, idx) => rAdd(xi, kernelBasis[0][idx]));
        exampleSolutions.push(x1.map(rToString));
      }
    }

    return {
      ok: true,
      value: {
        consistent,
        rankA: pivotCols.length,
        nullity: freeCols.length,
        kernelBasis: kernelBasis.map((z) => z.map(rToString)),
        identified,
        uniqueTargetValue: uniqueVal,
        targetConstraintNote: !consistent
          ? 'Sistema Ax=b é inconsistente: nenhuma solução x satisfaz as observações declaradas.'
          : identified
            ? `c ∈ rowspace(A) (cᵀz = 0 ∀z ∈ ker(A)): q = cᵀx é pontualmente identificável (${uniqueVal}).`
            : `∃ z ∈ ker(A) com cᵀz ≠ 0: equivalência observacional impede identificação pontual de q.`,
        exampleSolutions,
      },
      warnings: !identified ? ['Alvo q não identificado pontualmente sob Ax=b: reportar intervalo/subespaço ou coletar variável adicional.'] : [],
    };
  } catch (err) {
    return {
      ok: false,
      code: 'IDENT_ERROR',
      reason: err instanceof Error ? err.message : 'Erro na análise linear.',
    };
  }
}

export type StratumCovariateRole = 'pre_treatment_confounder' | 'mediator' | 'collider' | 'post_exposure';

export interface DiscreteAteStratum {
  stratumLabel: string;
  weightPZ: string | number;
  meanYTreated: string | number;
  meanYControl: string | number;
  propensityTreated: string | number; // P(A=1|Z=z) para checar positividade em (0,1)
}

export interface DiscreteAteAssumptions {
  covariateRole: StratumCovariateRole;
  consistencyDeclared: boolean;
  conditionalExchangeabilityDeclared: boolean;
  noInterferenceDeclared: boolean;
}

export function evaluateDiscreteAteStratification(
  strata: DiscreteAteStratum[],
  assumptions: DiscreteAteAssumptions
): PramanaResult<{
  ate: string;
  ateNumeric: number;
  stratumEffects: { label: string; effect: string; weight: string }[];
}> {
  if (assumptions.covariateRole !== 'pre_treatment_confounder') {
    return {
      ok: false,
      code: 'ATE_FORBIDDEN_ADJUSTMENT',
      reason: `Bloqueado (Fail-Closed): não ajustar por variável do tipo "${assumptions.covariateRole}" (mediador, colisor ou pós-exposição distorce ou bloqueia ATE).`,
    };
  }
  if (!assumptions.consistencyDeclared || !assumptions.conditionalExchangeabilityDeclared || !assumptions.noInterferenceDeclared) {
    return {
      ok: false,
      code: 'ATE_MISSING_ASSUMPTIONS',
      reason: 'Bloqueado: consistência, intercambialidade condicional Y(a)⊥A|Z e ausência de interferência devem ser explicitamente declaradas.',
    };
  }
  if (strata.length === 0) {
    return { ok: false, code: 'ATE_EMPTY_STRATA', reason: 'Estratos vazios.' };
  }

  try {
    let sumWeights = frac(0, 1);
    let ate = frac(0, 1);
    const zero = frac(0, 1);
    const one = frac(1, 1);
    const stratumEffects: { label: string; effect: string; weight: string }[] = [];

    for (const s of strata) {
      const w = parseRational(s.weightPZ);
      const y1 = parseRational(s.meanYTreated);
      const y0 = parseRational(s.meanYControl);
      const prop = parseRational(s.propensityTreated);

      if (rCmp(w, zero) < 0) {
        return { ok: false, code: 'ATE_NEG_WEIGHT', reason: `Peso negativo em ${s.stratumLabel}.` };
      }
      if (w.num > 0n && (rCmp(prop, zero) <= 0 || rCmp(prop, one) >= 0)) {
        return {
          ok: false,
          code: 'ATE_POSITIVITY_VIOLATION',
          reason: `Violação de positividade em "${s.stratumLabel}": P(A=1|Z)=${rToString(prop)} precisa estar estritamente em (0,1).`,
        };
      }

      sumWeights = rAdd(sumWeights, w);
      const diff = rSub(y1, y0);
      ate = rAdd(ate, rMul(w, diff));
      stratumEffects.push({
        label: s.stratumLabel,
        effect: rToString(diff),
        weight: rToString(w),
      });
    }

    if (!rEq(sumWeights, one)) {
      return {
        ok: false,
        code: 'ATE_WEIGHTS_NOT_NORMALIZED',
        reason: `Soma dos pesos P(Z=z) = ${rToString(sumWeights)} ≠ 1.`,
      };
    }

    return {
      ok: true,
      value: {
        ate: rToString(ate),
        ateNumeric: rToNumber(ate),
        stratumEffects,
      },
      warnings: ['Identificação é estritamente condicional ao DAG e às premissas declaradas acima.'],
    };
  } catch (err) {
    return { ok: false, code: 'ATE_ERROR', reason: err instanceof Error ? err.message : 'Erro no cálculo de ATE.' };
  }
}

// ---------------------------------------------------------------------------
// 18. Oráculo de Reconciliação Integral contra Apêndice Técnico I (R01–R15)
// ---------------------------------------------------------------------------

export interface OracleReconciliationRow {
  moduleId: string;
  matches: boolean;
  detail: string;
}

export function verifyAgainstAppendixIOracle(oracleResults: Record<string, unknown>): {
  allMatched: boolean;
  rows: OracleReconciliationRow[];
} {
  const checks: OracleReconciliationRow[] = [];

  const r01 = runR01Canal();
  const o01 = oracleResults.R01_canal as Record<string, unknown>;
  const r01Ok =
    r01.ok &&
    JSON.stringify(r01.value.joint_QQ_QR_RQ_RR) === JSON.stringify(o01.joint_QQ_QR_RQ_RR) &&
    r01.value.P_Y_Q === o01.P_Y_Q &&
    r01.value.P_Y_R === o01.P_Y_R &&
    Math.abs(r01.value.I_XY - Number(o01.I_XY)) < 1e-12 &&
    Math.abs(r01.value.H_X_given_Y - Number(o01.H_X_given_Y)) < 1e-12 &&
    r01.value.reconciliationDiff < 1e-12;
  checks.push({ moduleId: 'R01_canal & reconciliação', matches: r01Ok, detail: r01.ok ? `I=${r01.value.I_XY.toFixed(12)}` : 'Erro' });

  const r02 = runAllR02Cases();
  const r02Ok = (Object.keys(r02) as R02CaseId[]).every((k) => {
    const o = oracleResults[k] as LogicEvaluationResult;
    return (
      r02[k].valuations === o.valuations &&
      r02[k].premises_models === o.premises_models &&
      r02[k].valid_nonvacuous === o.valid_nonvacuous &&
      JSON.stringify(r02[k].countermodels) === JSON.stringify(o.countermodels)
    );
  });
  checks.push({ moduleId: 'R02_L1a..L4', matches: r02Ok, detail: '6 casos bivalentes e contramodelos exatos' });

  const r03 = runR03Records();
  const o03 = oracleResults.R03_registros as Record<string, unknown>;
  const r03Ok =
    r03.ok &&
    r03.value.rows === o03.rows &&
    r03.value.events === o03.events &&
    r03.value.known_entities === o03.known_entities &&
    r03.value.unknown_events === o03.unknown_events &&
    r03.value.sum_raw === o03.sum_raw &&
    r03.value.sum_dedup === o03.sum_dedup &&
    JSON.stringify(r03.value.entity_bound) === JSON.stringify(o03.entity_bound);
  checks.push({ moduleId: 'R03_registros', matches: r03Ok, detail: r03.ok ? `raw=${r03.value.sum_raw}, dedup=${r03.value.sum_dedup}` : 'Erro' });

  const r04 = runR04Combinatoria();
  const o04 = oracleResults.R04_combinatoria as Record<string, unknown>;
  const r04Ok =
    r04.ok &&
    r04.value.pares === o04.pares &&
    r04.value.trios === o04.trios &&
    r04.value.pares_dir === o04.pares_dir &&
    r04.value.subsets_nonempty === o04.subsets_nonempty &&
    r04.value.n_factorial_str === '2432902008176640000';
  checks.push({ moduleId: 'R04_combinatoria', matches: r04Ok, detail: r04.ok ? `subsets=${r04.value.subsets_nonempty}` : 'Erro' });

  const r05 = runR05Matrix();
  const o05 = oracleResults.R05_matriz as Record<string, unknown>;
  const r05Ok =
    r05.ok &&
    JSON.stringify(r05.value.G) === JSON.stringify(o05.G) &&
    JSON.stringify(r05.value.Boolean_G) === JSON.stringify(o05.Boolean_G) &&
    r05.value.det_example === o05.det_example;
  checks.push({ moduleId: 'R05_matriz', matches: r05Ok, detail: r05.ok ? `det=${r05.value.det_example}` : 'Erro' });

  const r06 = runR06Ols();
  const o06 = oracleResults.R06_mq as Record<string, unknown>;
  const r06Ok =
    r06.ok &&
    r06.value.xbar === o06.xbar &&
    r06.value.ybar === o06.ybar &&
    r06.value.Sxx === o06.Sxx &&
    r06.value.Sxy === o06.Sxy &&
    r06.value.a === o06.a &&
    r06.value.b === o06.b &&
    JSON.stringify(r06.value.resid) === JSON.stringify(o06.resid) &&
    r06.value.SSE === o06.SSE;
  checks.push({ moduleId: 'R06_mq', matches: r06Ok, detail: r06.ok ? `a=${r06.value.a}, b=${r06.value.b}, SSE=${r06.value.SSE}` : 'Erro' });

  const r07 = runR07Eda();
  const o07 = oracleResults.R07_eda as Record<string, unknown>;
  const r07Ok =
    r07.ok &&
    r07.value.mean === o07.mean &&
    r07.value.median === o07.median &&
    r07.value.variance_n_minus_1 === o07.variance_n_minus_1 &&
    Math.abs(r07.value.sd_approx - Number(o07.sd_approx)) < 1e-12;
  checks.push({ moduleId: 'R07_eda', matches: r07Ok, detail: r07.ok ? `var=${r07.value.variance_n_minus_1}` : 'Erro' });

  const r08 = runR08Simpson();
  const o08 = oracleResults.R08_simpson as Record<string, unknown>;
  const r08Ok =
    r08.ok &&
    r08.value.overall_A === o08.overall_A &&
    r08.value.overall_B === o08.overall_B &&
    r08.value.standardized_A === o08.standardized_A &&
    r08.value.standardized_B === o08.standardized_B;
  checks.push({ moduleId: 'R08_simpson', matches: r08Ok, detail: r08.ok ? `std=${r08.value.standardized_A} vs ${r08.value.standardized_B}` : 'Erro' });

  const r09 = runR09Bayes();
  const o09 = oracleResults.R09_bayes as Record<string, unknown>;
  const r09Ok = r09.ok && r09.value.P_E === o09.P_E && r09.value.posterior === o09.posterior;
  checks.push({ moduleId: 'R09_bayes', matches: r09Ok, detail: r09.ok ? `post=${r09.value.posterior}` : 'Erro' });

  const r10 = runR10Calculus();
  const o10 = oracleResults.R10_calculus as Record<string, unknown>;
  const r10Ok =
    r10.ok &&
    r10.value.Dcentral === o10.Dcentral &&
    r10.value.central_error === o10.central_error &&
    r10.value.trap === o10.trap &&
    r10.value.simpson === o10.simpson &&
    r10.value.trap_error === o10.trap_error &&
    r10.value.euler_y_prime_t === o10.euler_y_prime_t &&
    r10.value.euler_error === o10.euler_error;
  checks.push({ moduleId: 'R10_calculus', matches: r10Ok, detail: r10.ok ? `D0=${r10.value.Dcentral}, T4=${r10.value.trap}` : 'Erro' });

  const r11 = runR11Balance();
  const o11 = oracleResults.R11_balance as Record<string, unknown>;
  const r11Ok = r11.ok && r11.value.S1 === o11.S1 && r11.value.residual === o11.residual;
  checks.push({ moduleId: 'R11_balance', matches: r11Ok, detail: r11.ok ? `res=${r11.value.residual}` : 'Erro' });

  const r12 = runR12Interval();
  const o12 = oracleResults.R12_interval as Record<string, unknown>;
  const r12Ok =
    r12.ok &&
    JSON.stringify(r12.value.ratio) === JSON.stringify(o12.ratio) &&
    r12.value.round_integer_unique === o12.round_integer_unique;
  checks.push({ moduleId: 'R12_interval', matches: r12Ok, detail: r12.ok ? `[${r12.value.ratio.join(', ')}]` : 'Erro' });

  const r13 = runR13Decision();
  const o13 = oracleResults.R13_decision as Record<string, unknown>;
  const r13Ok =
    r13.ok &&
    r13.value.threshold_strict === o13.threshold_strict &&
    r13.value.uniform_4_guess_loss === o13.uniform_4_guess_loss &&
    r13.value.selective_example_coverage === o13.selective_example_coverage &&
    r13.value.selective_example_risk === o13.selective_example_risk;
  checks.push({ moduleId: 'R13_decision', matches: r13Ok, detail: r13.ok ? `cov=${r13.value.selective_example_coverage}, risk=${r13.value.selective_example_risk}` : 'Erro' });

  const r14 = runR14Temporal();
  const o14 = oracleResults.R14_temporal as Record<string, unknown>;
  const r14Ok = r14.ok && r14.value.MAE === o14.MAE;
  checks.push({ moduleId: 'R14_temporal', matches: r14Ok, detail: r14.ok ? `MAE=${r14.value.MAE}` : 'Erro' });

  const r15 = runR15ZeroError();
  const o15 = oracleResults.R15_zero_error as Record<string, unknown>;
  const r15Ok = r15.ok && r15.value.n_min === o15.n_min;
  checks.push({ moduleId: 'R15_zero_error', matches: r15Ok, detail: r15.ok ? `n_min=${r15.value.n_min}` : 'Erro' });

  return {
    allMatched: checks.every((c) => c.matches),
    rows: checks,
  };
}
