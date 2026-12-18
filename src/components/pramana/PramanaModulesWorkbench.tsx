import { useMemo, useState } from 'react';
import { AlertOctagon, CheckCircle2, Download, RotateCcw } from 'lucide-react';
import { PRAMANA_APPENDIX_I_ORACLE } from '../../data/generatedPramanaData';
import {
  runR01Canal,
  runR02Case,
  runR03Records,
  runR04Combinatoria,
  runR05Matrix,
  runR06Ols,
  solveMultiOlsQR,
  runR07Eda,
  runR08Simpson,
  runR09Bayes,
  runR10Calculus,
  evaluateNumericalBounds,
  runR11Balance,
  runR12Interval,
  runR13Decision,
  runR14Temporal,
  runR15ZeroError,
  analyzeLinearIdentifiability,
  evaluateDiscreteAteStratification,
  verifyAgainstAppendixIOracle,
  type R02CaseId,
  type StratumCovariateRole,
} from '../../math/pramanaModules';
import { MathFormula } from '../MathFormula';

export type PramanaModuleKey =
  | 'R01'
  | 'R02'
  | 'R03'
  | 'R04'
  | 'R05'
  | 'R06'
  | 'R07'
  | 'R08'
  | 'R09'
  | 'R10'
  | 'R11'
  | 'R12'
  | 'R13'
  | 'R14'
  | 'R15'
  | 'IDENT'
  | 'NUM';

const MODULE_TABS: { key: PramanaModuleKey; label: string; section: string }[] = [
  { key: 'R01', label: 'R01 Canal', section: '§6' },
  { key: 'R02', label: 'R02 Lógica', section: '§5' },
  { key: 'R03', label: 'R03 Grain/Join', section: '§7.1' },
  { key: 'R04', label: 'R04 Combinatória', section: '§7.2' },
  { key: 'R05', label: 'R05 Matrizes', section: '§7.3' },
  { key: 'R06', label: 'R06 OLS/QR', section: '§8.2' },
  { key: 'R07', label: 'R07 EDA', section: '§8.1' },
  { key: 'R08', label: 'R08 Simpson', section: '§8.3' },
  { key: 'R09', label: 'R09 Bayes', section: '§8.5' },
  { key: 'R10', label: 'R10 Cálculo', section: '§9' },
  { key: 'R11', label: 'R11 Balanço', section: '§9.3' },
  { key: 'R12', label: 'R12 Intervalo', section: '§9.4' },
  { key: 'R13', label: 'R13 Decisão', section: '§10.1' },
  { key: 'R14', label: 'R14 Temporal', section: '§8.6' },
  { key: 'R15', label: 'R15 Zero-Erro', section: '§10.2' },
  { key: 'IDENT', label: '§4.1 Ax=b & ATE', section: '§5.5/§8.4' },
  { key: 'NUM', label: '§4.2 Cotas Num.', section: '§9' },
];

interface PramanaModulesWorkbenchProps {
  activeModule: PramanaModuleKey;
  onSelectModule: (m: PramanaModuleKey) => void;
}

function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function PramanaModulesWorkbench({ activeModule, onSelectModule }: PramanaModulesWorkbenchProps) {
  const oracleReport = useMemo(
    () => verifyAgainstAppendixIOracle(PRAMANA_APPENDIX_I_ORACLE.results as unknown as Record<string, unknown>),
    []
  );

  // R01 state
  const [r01PQ, setR01PQ] = useState('1/2');
  const [r01KQQ, setR01KQQ] = useState('1/5');
  const [r01KRR, setR01KRR] = useState('1');
  const resR01 = useMemo(() => runR01Canal(r01PQ, r01KQQ, r01KRR), [r01PQ, r01KQQ, r01KRR]);

  // R02 state
  const [r02Case, setR02Case] = useState<R02CaseId>('R02_L1b');
  const resR02 = useMemo(() => runR02Case(r02Case), [r02Case]);

  // R03 state
  const [r03OneToOne, setR03OneToOne] = useState(true);
  const [r03ConflictMode, setR03ConflictMode] = useState(false);
  const [r03JoinLeft, setR03JoinLeft] = useState('k1,k1,k2');
  const [r03JoinRight, setR03JoinRight] = useState('k1,k1,k1,k3');
  const resR03 = useMemo(() => {
    const customRows = r03ConflictMode
      ? [
          { rowId: 1, eventId: 'e1', personId: 'p1', q: 2 },
          { rowId: 2, eventId: 'e1', personId: 'p1', q: 9 },
        ]
      : undefined;
    return runR03Records(customRows, {
      assumeOneToOneClosedUniverse: r03OneToOne,
      leftJoinKeys: r03JoinLeft.split(',').map((s) => s.trim()).filter(Boolean),
      rightJoinKeys: r03JoinRight.split(',').map((s) => s.trim()).filter(Boolean),
      knownPositives: 12,
      eligibleUnknowns: 5,
      completeUniverseN: 30,
    });
  }, [r03OneToOne, r03ConflictMode, r03JoinLeft, r03JoinRight]);

  // R04 state
  const [r04N, setR04N] = useState(20);
  const [r04ForbidAC, setR04ForbidAC] = useState(true);
  const resR04 = useMemo(
    () =>
      runR04Combinatoria(r04N, {
        numFactors: 3,
        predicateK: ([a, b, c]) => a + b + c >= 1 && (!r04ForbidAC || !(a === 1 && c === 1)),
      }),
    [r04N, r04ForbidAC]
  );

  // R05 state
  const [r05MissingMode, setR05MissingMode] = useState(false);
  const [r05AxisRight, setR05AxisRight] = useState('predicado');
  const resR05 = useMemo(
    () =>
      runR05Matrix(
        r05MissingMode
          ? [
              [1, 1, 0],
              [1, null, 1],
              [0, 1, 1],
              [1, 1, 1],
            ]
          : undefined,
        undefined,
        {
          A: [[1, 2]],
          B: [[3], [4]],
          axisLeft: 'predicado',
          axisRight: r05AxisRight,
        }
      ),
    [r05MissingMode, r05AxisRight]
  );

  // R06 state
  const [r06Xs, setR06Xs] = useState('1, 2, 3');
  const [r06Ys, setR06Ys] = useState('2, 3, 5');
  const [r06CollinearQr, setR06CollinearQr] = useState(false);
  const resR06 = useMemo(() => {
    const xs = r06Xs.split(',').map((s) => s.trim()).filter(Boolean);
    const ys = r06Ys.split(',').map((s) => s.trim()).filter(Boolean);
    return runR06Ols(xs, ys);
  }, [r06Xs, r06Ys]);
  const resR06Qr = useMemo(
    () =>
      solveMultiOlsQR(
        r06CollinearQr
          ? [
              [1, 2],
              [2, 4],
              [3, 6],
            ]
          : [
              [1, 1],
              [1, 2],
              [1, 3],
            ],
        [2, 3, 5]
      ),
    [r06CollinearQr]
  );

  // R07 state
  const [r07Series, setR07Series] = useState('1, 2, 3, 4, 10');
  const resR07 = useMemo(
    () => runR07Eda(r07Series.split(',').map((s) => s.trim()).filter(Boolean)),
    [r07Series]
  );

  // R08 state
  const [r08W1, setR08W1] = useState('1/2');
  const resR08 = useMemo(() => runR08Simpson([9, 10], [80, 100], [30, 100], [2, 10], r08W1), [r08W1]);

  // R09 state
  const [r09Prior, setR09Prior] = useState('1/10');
  const [r09LikH, setR09LikH] = useState('4/5');
  const [r09LikNotH, setR09LikNotH] = useState('1/5');
  const [r09DupCopy, setR09DupCopy] = useState(true);
  const resR09 = useMemo(
    () => runR09Bayes(r09Prior, r09LikH, r09LikNotH, r09DupCopy),
    [r09Prior, r09LikH, r09LikNotH, r09DupCopy]
  );

  // R10 state
  const [r10HDiff, setR10HDiff] = useState('1/10');
  const [r10NQuad, setR10NQuad] = useState(4);
  const [r10Eta, setR10Eta] = useState('0');
  const resR10 = useMemo(
    () => runR10Calculus({ t: 1, hDiff: r10HDiff, nQuad: r10NQuad, nEuler: 4, etaNoise: r10Eta }),
    [r10HDiff, r10NQuad, r10Eta]
  );

  // R11 state
  const [r11S0, setR11S0] = useState(100);
  const [r11I, setR11I] = useState(12);
  const [r11O, setR11O] = useState(7);
  const [r11Rec, setR11Rec] = useState(104);
  const resR11 = useMemo(() => runR11Balance(r11S0, r11I, r11O, r11Rec), [r11S0, r11I, r11O, r11Rec]);

  // R12 state
  const [r12AL, setR12AL] = useState('98');
  const [r12AU, setR12AU] = useState('102');
  const [r12BL, setR12BL] = useState('9');
  const [r12BU, setR12BU] = useState('11');
  const resR12 = useMemo(() => runR12Interval(r12AL, r12AU, r12BL, r12BU), [r12AL, r12AU, r12BL, r12BU]);

  // R13 state
  const [r13P, setR13P] = useState('9/10');
  const [r13SelA, setR13SelA] = useState('1/10');
  const [r13SelB, setR13SelB] = useState('4/5');
  const resR13 = useMemo(
    () => runR13Decision({ p: r13P, lossWrong: 100, lossAbstain: 10, selAcceptErrA: r13SelA, selAcceptOkB: r13SelB }),
    [r13P, r13SelA, r13SelB]
  );

  // R14 state
  const [r14Actual, setR14Actual] = useState('10, 12, 13');
  const [r14Forecast, setR14Forecast] = useState('11, 11, 14');
  const [r14LeakMode, setR14LeakMode] = useState(false);
  const resR14 = useMemo(() => {
    const acts = r14Actual.split(',').map((s) => s.trim()).filter(Boolean);
    const fcs = r14Forecast.split(',').map((s) => s.trim()).filter(Boolean);
    const recs = [
      { id: 'obs-1', tEvent: '2026-01-01T10:00:00Z', tReception: '2026-01-01T12:00:00Z', tProcessing: '2026-01-01T13:00:00Z', splitRole: 'train' as const },
      {
        id: 'obs-2',
        tEvent: r14LeakMode ? '2026-02-10T10:00:00Z' : '2026-01-05T10:00:00Z',
        tReception: r14LeakMode ? '2026-02-11T10:00:00Z' : '2026-01-05T12:00:00Z',
        tProcessing: r14LeakMode ? '2026-02-11T11:00:00Z' : '2026-01-05T13:00:00Z',
        splitRole: 'train' as const,
      },
      { id: 'obs-3', tEvent: '2026-02-01T10:00:00Z', tReception: '2026-02-01T11:00:00Z', tProcessing: '2026-02-01T12:00:00Z', splitRole: 'test' as const },
    ];
    return runR14Temporal(acts, fcs, recs);
  }, [r14Actual, r14Forecast, r14LeakMode]);

  // R15 state
  const [r15Delta, setR15Delta] = useState('1/20');
  const [r15R0, setR15R0] = useState('1/100');
  const resR15 = useMemo(() => runR15ZeroError(r15Delta, r15R0), [r15Delta, r15R0]);

  // §4.1 Identifiability + ATE state
  const [identPreset, setIdentPreset] = useState<'sum_id' | 'x_unid' | 'inconsistent'>('x_unid');
  const resIdent = useMemo(() => {
    if (identPreset === 'sum_id') return analyzeLinearIdentifiability([[1, 1]], [10], [1, 1]);
    if (identPreset === 'x_unid') return analyzeLinearIdentifiability([[1, 1]], [10], [1, 0]);
    return analyzeLinearIdentifiability([[1, 1], [1, 1]], [10, 12], [1, 1]);
  }, [identPreset]);

  const [ateRole, setAteRole] = useState<StratumCovariateRole>('pre_treatment_confounder');
  const [ateProp1, setAteProp1] = useState('1/11');
  const resAte = useMemo(
    () =>
      evaluateDiscreteAteStratification(
        [
          { stratumLabel: 'Estrato Z=1', weightPZ: '1/2', meanYTreated: '9/10', meanYControl: '4/5', propensityTreated: ateProp1 },
          { stratumLabel: 'Estrato Z=2', weightPZ: '1/2', meanYTreated: '3/10', meanYControl: '1/5', propensityTreated: '10/11' },
        ],
        {
          covariateRole: ateRole,
          consistencyDeclared: true,
          conditionalExchangeabilityDeclared: true,
          noInterferenceDeclared: true,
        }
      ),
    [ateRole, ateProp1]
  );

  // §4.2 Numerical bounds state
  const [numH, setNumH] = useState('1/100');
  const [numEta, setNumEta] = useState('1/10');
  const resNum = useMemo(
    () => evaluateNumericalBounds({ h: numH, intervalLen: 1, M2: 2, M3: 6, M4: 0, eta: numEta }),
    [numH, numEta]
  );

  const activeResultMap: Record<PramanaModuleKey, unknown> = {
    R01: resR01,
    R02: resR02,
    R03: resR03,
    R04: resR04,
    R05: resR05,
    R06: { ols: resR06, qr: resR06Qr },
    R07: resR07,
    R08: resR08,
    R09: resR09,
    R10: resR10,
    R11: resR11,
    R12: resR12,
    R13: resR13,
    R14: resR14,
    R15: resR15,
    IDENT: { linear: resIdent, ate: resAte },
    NUM: resNum,
  };

  return (
    <section id="pramana-modules" className="space-y-5">
      {/* Banner de reconciliação com Apêndice Técnico I */}
      <div className="border border-[#e2ddd3] bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#166534]" aria-hidden="true" />
            <span className="font-mono text-xs font-semibold uppercase text-[#166534]">
              Oráculo Apêndice Técnico I (calculos.json): {oracleReport.allMatched ? '15/15 MÓDULOS RECONCILIADOS EXATAMENTE' : 'DIVERGÊNCIA'}
            </span>
          </div>
          <span className="font-mono text-[11px] text-[#8c3b19]">
            DADOS_EXPLICITAMENTE_SINTÉTICOS · Execução Local Determinística
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Módulos computacionais R01 a R15 e seções 4.1 e 4.2">
          {MODULE_TABS.map((t) => {
            const active = activeModule === t.key;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectModule(t.key)}
                className={`border px-2.5 py-1 font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#1e3a5f] bg-[#1e3a5f] font-semibold text-white'
                    : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#292524] hover:border-[#8c3b19]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Área ativa do módulo selecionado */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2ddd3] pb-3">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase text-[#8c3b19]">
              Módulo {activeModule} · {MODULE_TABS.find((t) => t.key === activeModule)?.section}
            </span>
            <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
              {MODULE_TABS.find((t) => t.key === activeModule)?.label}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => downloadJson(`pramana_${activeModule.toLowerCase()}.json`, activeResultMap[activeModule])}
            className="inline-flex items-center gap-1.5 border border-[#d6d0c4] bg-[#faf7f1] px-3 py-1.5 font-mono text-[11px] text-[#1c1917] hover:border-[#1e3a5f] whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Exportar JSON ({activeModule})</span>
          </button>
        </div>

        {/* R01 */}
        {activeModule === 'R01' ? (
          <div className="space-y-4">
            <MathFormula latex={String.raw`I(X;Y)=H(X)-H(X\mid Y)=\sum_{x,y:p(x,y)>0}p(x,y)\log_2\frac{p(x,y)}{p(x)p(y)}`} />
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => { setR01PQ('1/2'); setR01KQQ('1/5'); setR01KRR('1'); }} className="border border-[#d6d0c4] px-2.5 py-1 hover:border-[#1e3a5f]">
                Torre Parcial (I≈0,108032)
              </button>
              <button type="button" onClick={() => { setR01PQ('1/2'); setR01KQQ('1'); setR01KRR('1'); }} className="border border-[#d6d0c4] px-2.5 py-1 hover:border-[#166534]">
                Canal Identidade (I=1)
              </button>
              <button type="button" onClick={() => { setR01PQ('1/2'); setR01KQQ('0'); setR01KRR('1'); }} className="border border-[#d6d0c4] px-2.5 py-1 hover:border-[#8c3b19]">
                Colapso Constante (I=0)
              </button>
              <button type="button" onClick={() => setR01PQ('1.2')} className="border border-[#b91c1c]/40 bg-[#fef2f2] px-2.5 py-1 text-[#991b1b]">
                Testar P(Q)=1,2 (Falha Fail-Closed)
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="font-medium">P(X=Q) <input type="text" value={r01PQ} onChange={(e) => setR01PQ(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <label className="font-medium">K(Y=Q | X=Q) <input type="text" value={r01KQQ} onChange={(e) => setR01KQQ(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <label className="font-medium">K(Y=R | X=R) <input type="text" value={r01KRR} onChange={(e) => setR01KRR(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
            </div>
            <ResultBlock result={resR01} />
          </div>
        ) : null}

        {/* R02 */}
        {activeModule === 'R02' ? (
          <div className="space-y-4">
            <MathFormula latex={String.raw`((H\land A)\to O)\land \neg O \models \neg(H\land A), \qquad ((H\land A)\to O)\land \neg O \not\models \neg H`} />
            <div className="flex flex-wrap gap-1.5">
              {(['R02_L1a', 'R02_L1b', 'R02_L2', 'R02_L3a', 'R02_L3b', 'R02_L4'] as R02CaseId[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setR02Case(c)}
                  className={`border px-2.5 py-1 font-mono ${r02Case === c ? 'border-[#8c3b19] bg-[#8c3b19] text-white' : 'border-[#d6d0c4]'}`}
                >
                  {c}
                </button>
              ))}
            </div>
            <ResultBlock result={resR02} />
          </div>
        ) : null}

        {/* R03 */}
        {activeModule === 'R03' ? (
          <div className="space-y-4">
            <MathFormula latex={String.raw`|A \bowtie_k B| = \sum_k a_k b_k, \qquad n_+ \le N_+ \le n_+ + u`} />
            <div className="flex flex-wrap gap-3 items-center">
              <label className="inline-flex items-center gap-2 border border-[#d6d0c4] px-3 py-1.5">
                <input type="checkbox" checked={r03OneToOne} onChange={(e) => setR03OneToOne(e.target.checked)} className="accent-[#1e3a5f]" />
                <span>Assumir 1:1 evento→pessoa fechado ([3, 4])</span>
              </label>
              <label className="inline-flex items-center gap-2 border border-[#b91c1c]/40 bg-[#fef2f2] px-3 py-1.5 text-[#991b1b]">
                <input type="checkbox" checked={r03ConflictMode} onChange={(e) => setR03ConflictMode(e.target.checked)} className="accent-[#b91c1c]" />
                <span>Simular chave e1 conflitante (q=2 vs q=9)</span>
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="font-medium">Chaves Tabela A (inner join) <input type="text" value={r03JoinLeft} onChange={(e) => setR03JoinLeft(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <label className="font-medium">Chaves Tabela B (inner join) <input type="text" value={r03JoinRight} onChange={(e) => setR03JoinRight(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
            </div>
            <ResultBlock result={resR03} />
          </div>
        ) : null}

        {/* R04 */}
        {activeModule === 'R04' ? (
          <div className="space-y-4">
            <MathFormula latex={String.raw`\binom{n}{k}=\frac{n!}{k!(n-k)!}, \qquad \mathcal{A}=\{z\in\{0,1\}^m : K(z)=1\}`} />
            <div className="flex flex-wrap items-center gap-3">
              <label className="font-medium">n fatores (0..20) <input type="number" min={0} max={25} value={r04N} onChange={(e) => setR04N(Number(e.target.value))} className="ml-2 w-20 border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <label className="inline-flex items-center gap-2 border border-[#d6d0c4] px-3 py-1.5">
                <input type="checkbox" checked={r04ForbidAC} onChange={(e) => setR04ForbidAC(e.target.checked)} className="accent-[#1e3a5f]" />
                <span>Aplicar restrição semântica K(z): proibir A=1 ∧ C=1</span>
              </label>
              <button type="button" onClick={() => setR04N(25)} className="border border-[#b91c1c]/40 bg-[#fef2f2] px-2.5 py-1 text-[#991b1b]">Testar n=25 (Bloqueio)</button>
              <button type="button" onClick={() => setR04N(20)} className="border border-[#d6d0c4] px-2.5 py-1 inline-flex items-center gap-1"><RotateCcw className="h-3 w-3" />n=20</button>
            </div>
            <ResultBlock result={resR04} />
          </div>
        ) : null}

        {/* R05 */}
        {activeModule === 'R05' ? (
          <div className="space-y-4">
            <MathFormula latex={String.raw`G = B^\top B, \qquad G^{(b)}_{jk}=\bigvee_i (B_{ij}\land B_{ik}), \qquad \det\begin{pmatrix}2&1\\3&4\end{pmatrix}=5`} />
            <div className="flex flex-wrap gap-3">
              <label className="inline-flex items-center gap-2 border border-[#d6d0c4] px-3 py-1.5">
                <input type="checkbox" checked={r05MissingMode} onChange={(e) => setR05MissingMode(e.target.checked)} className="accent-[#1e3a5f]" />
                <span>Inserir ausência (NULL) em B[2,2] (recalcula denominador pareado)</span>
              </label>
              <button type="button" onClick={() => setR05AxisRight(r05AxisRight === 'predicado' ? 'municipio_id' : 'predicado')} className="border border-[#b91c1c]/40 bg-[#fef2f2] px-2.5 py-1 text-[#991b1b]">
                Alternar eixo direito de AB ({r05AxisRight})
              </button>
            </div>
            <ResultBlock result={resR05} />
          </div>
        ) : null}

        {/* R06 */}
        {activeModule === 'R06' ? (
          <div className="space-y-4">
            <MathFormula latex={String.raw`b = \frac{S_{xy}}{S_{xx}}\;(S_{xx}>0), \qquad a = \bar y - b\bar x, \qquad X = QR`} />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="font-medium">Vetor x <input type="text" value={r06Xs} onChange={(e) => setR06Xs(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <label className="font-medium">Vetor y <input type="text" value={r06Ys} onChange={(e) => setR06Ys(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => { setR06Xs('1, 2, 3'); setR06Ys('2, 3, 5'); setR06CollinearQr(false); }} className="border border-[#d6d0c4] px-2.5 py-1">Fixture R06 (x=1,2,3; y=2,3,5)</button>
              <button type="button" onClick={() => setR06Xs('2, 2, 2')} className="border border-[#b91c1c]/40 bg-[#fef2f2] px-2.5 py-1 text-[#991b1b]">Testar S_xx = 0 (Bloqueio)</button>
              <button type="button" onClick={() => setR06CollinearQr((v) => !v)} className="border border-[#8c3b19]/40 bg-[#faf7f1] px-2.5 py-1 text-[#8c3b19]">
                {r06CollinearQr ? 'Desligar' : 'Simular'} colinearidade no solver QR
              </button>
            </div>
            <ResultBlock result={{ olsExact: resR06, qrMulti: resR06Qr }} />
          </div>
        ) : null}

        {/* R07 */}
        {activeModule === 'R07' ? (
          <div className="space-y-4">
            <MathFormula latex={String.raw`s^2 = \frac{1}{n-1}\sum_{i=1}^n (z_i - \bar z)^2`} />
            <div className="flex flex-wrap items-end gap-2">
              <label className="flex-1 min-w-[220px] font-medium">Série z <input type="text" value={r07Series} onChange={(e) => setR07Series(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <button type="button" onClick={() => setR07Series('1, 2, 3, 4, 10')} className="border border-[#d6d0c4] px-2.5 py-1.5">Padrão R07</button>
              <button type="button" onClick={() => setR07Series('5')} className="border border-[#b91c1c]/40 bg-[#fef2f2] px-2.5 py-1.5 text-[#991b1b]">Testar n=1 (Bloqueio)</button>
            </div>
            <ResultBlock result={resR07} />
          </div>
        ) : null}

        {/* R08 */}
        {activeModule === 'R08' ? (
          <div className="space-y-4">
            <MathFormula latex={String.raw`\mu_a(w_1)=w_1 P(Y=1\mid A=a, Z=1) + (1-w_1)P(Y=1\mid A=a, Z=2)`} />
            <div className="flex flex-wrap items-end gap-2">
              <label className="font-medium">Peso padronizado w₁ ∈ [0, 1] <input type="text" value={r08W1} onChange={(e) => setR08W1(e.target.value)} className="mt-1 w-28 border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <button type="button" onClick={() => setR08W1('1/2')} className="border border-[#d6d0c4] px-2.5 py-1.5">Padrão w₁=1/2</button>
              <button type="button" onClick={() => setR08W1('1.5')} className="border border-[#b91c1c]/40 bg-[#fef2f2] px-2.5 py-1.5 text-[#991b1b]">Testar w₁=1,5 (Bloqueio)</button>
            </div>
            <ResultBlock result={resR08} />
          </div>
        ) : null}

        {/* R09 */}
        {activeModule === 'R09' ? (
          <div className="space-y-4">
            <MathFormula latex={String.raw`P(H\mid E)=\frac{P(E\mid H)P(H)}{P(E)}, \qquad E_2 = \text{cópia}(E_1) \implies P(E_1, E_2 \mid H) = P(E_1\mid H)`} />
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="font-medium">Prior P(H) <input type="text" value={r09Prior} onChange={(e) => setR09Prior(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <label className="font-medium">P(E | H) <input type="text" value={r09LikH} onChange={(e) => setR09LikH(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <label className="font-medium">P(E | ¬H) <input type="text" value={r09LikNotH} onChange={(e) => setR09LikNotH(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
            </div>
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex items-center gap-2 border border-[#d6d0c4] px-3 py-1">
                <input type="checkbox" checked={r09DupCopy} onChange={(e) => setR09DupCopy(e.target.checked)} className="accent-[#1e3a5f]" />
                <span>Ativar guarda contra cópia E₂=E₁</span>
              </label>
              <button type="button" onClick={() => { setR09LikH('0'); setR09LikNotH('0'); }} className="border border-[#b91c1c]/40 bg-[#fef2f2] px-2.5 py-1 text-[#991b1b]">Testar P(E)=0 (Bloqueio)</button>
              <button type="button" onClick={() => { setR09Prior('1/10'); setR09LikH('4/5'); setR09LikNotH('1/5'); }} className="border border-[#d6d0c4] px-2.5 py-1">Restaurar R09</button>
            </div>
            <ResultBlock result={resR09} />
          </div>
        ) : null}

        {/* R10 */}
        {activeModule === 'R10' ? (
          <div className="space-y-4">
            <MathFormula latex={String.raw`D_0 = \frac{f(t+h)-f(t-h)}{2h}, \quad T_4=\frac{11}{32}, \quad S_4=\frac{1}{3}, \quad y_{\text{Euler}}(1)=\frac{3}{8}`} />
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="font-medium">Passo h (diff) <input type="text" value={r10HDiff} onChange={(e) => setR10HDiff(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <label className="font-medium">n quadratura (par p/ Simpson) <input type="number" value={r10NQuad} onChange={(e) => setR10NQuad(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <label className="font-medium">Ruído medida η <input type="text" value={r10Eta} onChange={(e) => setR10Eta(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => { setR10HDiff('1/10'); setR10NQuad(4); setR10Eta('0'); }} className="border border-[#d6d0c4] px-2.5 py-1">Padrão R10</button>
              <button type="button" onClick={() => setR10NQuad(3)} className="border border-[#b91c1c]/40 bg-[#fef2f2] px-2.5 py-1 text-[#991b1b]">Testar n=3 ímpar (Bloqueia Simpson)</button>
            </div>
            <ResultBlock result={resR10} />
          </div>
        ) : null}

        {/* R11 */}
        {activeModule === 'R11' ? (
          <div className="space-y-4">
            <MathFormula latex={String.raw`S_{k+1} = S_k + I_k - O_k, \qquad B_{\text{res}} = S_{\text{rec}} - S_{k+1}`} />
            <div className="grid gap-3 sm:grid-cols-4">
              <label className="font-medium">S₀ <input type="number" value={r11S0} onChange={(e) => setR11S0(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <label className="font-medium">Entradas I <input type="number" value={r11I} onChange={(e) => setR11I(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <label className="font-medium">Saídas O <input type="number" value={r11O} onChange={(e) => setR11O(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <label className="font-medium">Registrado S₁ <input type="number" value={r11Rec} onChange={(e) => setR11Rec(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
            </div>
            <ResultBlock result={resR11} />
          </div>
        ) : null}

        {/* R12 */}
        {activeModule === 'R12' ? (
          <div className="space-y-4">
            <MathFormula latex={String.raw`a\in[a_L,a_U],\; b\in[b_L,b_U]\;(0\notin[b_L,b_U]) \implies \frac{a}{b}\in\left[\frac{a_L}{b_U},\frac{a_U}{b_L}\right]`} />
            <div className="grid gap-3 sm:grid-cols-4">
              <label className="font-medium">a_L <input type="text" value={r12AL} onChange={(e) => setR12AL(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <label className="font-medium">a_U <input type="text" value={r12AU} onChange={(e) => setR12AU(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <label className="font-medium">b_L <input type="text" value={r12BL} onChange={(e) => setR12BL(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <label className="font-medium">b_U <input type="text" value={r12BU} onChange={(e) => setR12BU(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => { setR12AL('98'); setR12AU('102'); setR12BL('9'); setR12BU('11'); }} className="border border-[#d6d0c4] px-2.5 py-1">Padrão R12 ([98,102]/[9,11])</button>
              <button type="button" onClick={() => { setR12BL('-1'); setR12BU('2'); }} className="border border-[#b91c1c]/40 bg-[#fef2f2] px-2.5 py-1 text-[#991b1b]">Testar 0 ∈ [-1, 2] (Falha Fail-Closed)</button>
            </div>
            <ResultBlock result={resR12} />
          </div>
        ) : null}

        {/* R13 */}
        {activeModule === 'R13' ? (
          <div className="space-y-4">
            <MathFormula latex={String.raw`L_+=(1-p)C_{FP},\; L_-=pC_{FN},\; L_A=C_A,\qquad C=pa+(1-p)b,\; R=\frac{pa}{C}`} />
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="font-medium">p = P(H) (empate 9/10 abstém) <input type="text" value={r13P} onChange={(e) => setR13P(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <label className="font-medium">Seletivo a = P(G|S) <input type="text" value={r13SelA} onChange={(e) => setR13SelA(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <label className="font-medium">Seletivo b = P(G|¬S) <input type="text" value={r13SelB} onChange={(e) => setR13SelB(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => { setR13P('9/10'); setR13SelA('1/10'); setR13SelB('4/5'); }} className="border border-[#d6d0c4] px-2.5 py-1">Padrão R13 (Empate p=0,9)</button>
              <button type="button" onClick={() => setR13P('19/20')} className="border border-[#d6d0c4] px-2.5 py-1">p = 0,95 (Afirma H)</button>
              <button type="button" onClick={() => { setR13SelA('0'); setR13SelB('0'); }} className="border border-[#b91c1c]/40 bg-[#fef2f2] px-2.5 py-1 text-[#991b1b]">Testar Cobertura C = 0 (Bloqueio)</button>
            </div>
            <ResultBlock result={resR13} />
          </div>
        ) : null}

        {/* R14 */}
        {activeModule === 'R14' ? (
          <div className="space-y-4">
            <MathFormula latex={String.raw`\text{MAE}=\frac{1}{n}\sum_{i=1}^n |y_i-\widehat y_i|, \qquad t_e^{\text{treino}} \le t_r^{\text{treino}} < t_e^{\text{teste}}`} />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="font-medium">Observado y <input type="text" value={r14Actual} onChange={(e) => setR14Actual(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <label className="font-medium">Previsto ŷ <input type="text" value={r14Forecast} onChange={(e) => setR14Forecast(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
            </div>
            <label className="inline-flex items-center gap-2 border border-[#b91c1c]/40 bg-[#fef2f2] px-3 py-1.5 text-[#991b1b]">
              <input type="checkbox" checked={r14LeakMode} onChange={(e) => setR14LeakMode(e.target.checked)} className="accent-[#b91c1c]" />
              <span>Simular vazamento futuro (treino t_e=2026-02-10 ≥ teste 2026-02-01)</span>
            </label>
            <ResultBlock result={resR14} />
          </div>
        ) : null}

        {/* R15 */}
        {activeModule === 'R15' ? (
          <div className="space-y-4">
            <MathFormula latex={String.raw`P(0\mid r)=(1-r)^n,\qquad r_U=1-\delta^{1/n},\qquad (1-r_0)^n \le \delta`} />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="font-medium">Confiança unilateral δ <input type="text" value={r15Delta} onChange={(e) => setR15Delta(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <label className="font-medium">Taxa admissível r₀ <input type="text" value={r15R0} onChange={(e) => setR15R0(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
            </div>
            <ResultBlock result={resR15} />
          </div>
        ) : null}

        {/* §4.1 IDENT */}
        {activeModule === 'IDENT' ? (
          <div className="space-y-4">
            <MathFormula latex={String.raw`Ax=b,\; q=c^\top x\text{ identificado}\iff c\in\operatorname{rowspace}(A) \quad|\quad \text{ATE}=\sum_z(E[Y|1,z]-E[Y|0,z])P(Z=z)`} />
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setIdentPreset('sum_id')} className={`border px-2.5 py-1 ${identPreset === 'sum_id' ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white' : 'border-[#d6d0c4]'}`}>
                x+y=10, alvo q=x+y (Identificado)
              </button>
              <button type="button" onClick={() => setIdentPreset('x_unid')} className={`border px-2.5 py-1 ${identPreset === 'x_unid' ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white' : 'border-[#d6d0c4]'}`}>
                x+y=10, alvo q=x (Não identificado, ker≠0)
              </button>
              <button type="button" onClick={() => setIdentPreset('inconsistent')} className={`border px-2.5 py-1 ${identPreset === 'inconsistent' ? 'border-[#b91c1c] bg-[#b91c1c] text-white' : 'border-[#d6d0c4]'}`}>
                Sistema inconsistente (x+y=10 &amp; x+y=12)
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 border-t border-[#e2ddd3] pt-3">
              <label className="font-medium">
                Papel da covariável Z no ajuste de ATE discreto
                <select value={ateRole} onChange={(e) => setAteRole(e.target.value as StratumCovariateRole)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 font-mono">
                  <option value="pre_treatment_confounder">pre_treatment_confounder (Válido sob premissas)</option>
                  <option value="mediator">mediator (Bloqueio Fail-Closed)</option>
                  <option value="collider">collider (Bloqueio Fail-Closed)</option>
                  <option value="post_exposure">post_exposure (Bloqueio Fail-Closed)</option>
                </select>
              </label>
              <label className="font-medium">
                Positividade P(A=1|Z=1) (0 ou 1 viola positividade)
                <input type="text" value={ateProp1} onChange={(e) => setAteProp1(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" />
              </label>
            </div>

            <ResultBlock result={{ identifiabilityAxEqB: resIdent, discreteAte: resAte }} />
          </div>
        ) : null}

        {/* §4.2 NUM */}
        {activeModule === 'NUM' ? (
          <div className="space-y-4">
            <MathFormula latex={String.raw`|D_0-f'|\le \frac{M_3 h^2}{6} + \frac{\eta}{h}, \qquad |T_n-I|\le \frac{(b-a)h^2 M_2}{12}, \qquad |S_n-I|\le \frac{(b-a)h^4 M_4}{180}`} />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="font-medium">Passo h <input type="text" value={numH} onChange={(e) => setNumH(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
              <label className="font-medium">Ruído η por avaliação <input type="text" value={numEta} onChange={(e) => setNumEta(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" /></label>
            </div>
            <ResultBlock result={resNum} />
          </div>
        ) : null}
      </div>
    </section>
  );
}

function ResultBlock({ result }: { result: unknown }) {
  const isObj = typeof result === 'object' && result !== null;
  const maybeFail = isObj && 'ok' in result && (result as { ok: boolean }).ok === false;
  const reason = maybeFail ? (result as unknown as { reason?: string }).reason ?? 'Bloqueio de domínio' : null;
  const code = maybeFail ? (result as unknown as { code?: string }).code ?? 'FAIL_CLOSED' : null;

  return (
    <div className="space-y-2">
      {maybeFail ? (
        <div role="alert" className="flex items-start gap-2 border border-[#b91c1c] bg-[#fef2f2] p-3 text-[#991b1b]">
          <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <div className="font-mono text-[11px] font-semibold uppercase">Bloqueio Fail-Closed · {code}</div>
            <p className="mt-0.5">{reason}</p>
          </div>
        </div>
      ) : null}

      <pre className="max-h-96 overflow-auto border border-[#e2ddd3] bg-[#faf7f1] p-3 font-mono text-[11px] leading-relaxed text-[#1c1917] tabular-nums">
        {JSON.stringify(
          result,
          (_k, v) => (typeof v === 'bigint' ? v.toString() : v),
          2
        )}
      </pre>
    </div>
  );
}
