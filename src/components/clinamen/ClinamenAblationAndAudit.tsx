import { useMemo, useState } from 'react';
import { AlertTriangle, ChevronLeft, ChevronRight, ExternalLink, Lock, ShieldAlert } from 'lucide-react';
import {
  ABLATION_CONFIGS_4,
  APPENDIX_6_FILES_INVENTORY,
  BIBLIOGRAPHY_P1_P6,
  CLINAMEN_ISSUE_CODES,
  EXTERNAL_RETRIEVED_SOURCES_3,
} from '../../data/clinamenData';
import {
  FORMALIZATION_6_FILES_SHA256,
  FORMALIZATION_HEADER,
  FORMALIZATION_PARTIAL_REPOS_4,
} from '../../data/clinamenFormalizationData';
import { FORMALIZATION_412_URLS } from '../../data/clinamenFormalizationUrls';
import {
  evaluateAblationBinaryMetrics,
  evaluateAblationProtocolGate,
  evaluateMulticlassConfusion,
  type AblationProtocolConfig,
} from '../../math/clinamenEngine';
import {
  checkSplitLeakage,
  evaluateValidationMetrics,
  runPairedBootstrapRiskDiff,
  type PairedBootstrapRow,
  type ValidationScoreRow,
} from '../../math/clinamenFormalizationMath';
import {
  CONSOLIDATION_CORPUS_HASHES,
  CONSOLIDATION_EXTERNAL_REFS_8,
  PDF_EXTRACTION_AUDIT_526,
  VALIDATION_M0_M6_CONFIGS,
} from '../../data/clinamenConsolidationData';
import { evaluateSimulatedCausalRecovery } from '../../math/clinamenConsolidationMath';
import { sanitizeUrl } from '../../utils/exportAndSecurity';
import { MathFormula } from '../MathFormula';

const DEFAULT_VAL_SCORES = [
  'obs1, 0.95, 1',
  'obs2, 0.88, 1',
  'obs3, 0.72, 0',
  'obs4, 0.72, 1',
  'obs5, 0.41, 0',
  'obs6, 0.15, 0',
].join('\n');

const PERFECT_VAL_SCORES = [
  'obs1, 1.0, 1',
  'obs2, 1.0, 1',
  'obs3, 0.0, 0',
  'obs4, 0.0, 0',
].join('\n');

const DEFAULT_BOOT_PAIRS = [
  'U01, 0.30, 0.22, true',
  'U02, 0.25, 0.20, true',
  'U03, 0.40, 0.31, true',
  'U04, 0.18, 0.19, false',
  'U05, 0.35, 0.24, true',
  'U06, 0.28, 0.21, true',
].join('\n');

function parseValScores(raw: string): { rows: ValidationScoreRow[]; error: string | null } {
  const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) return { rows: [], error: 'Informe observações "id, p, y".' };
  const rows: ValidationScoreRow[] = [];
  for (let i = 0; i < lines.length; i++) {
    const parts = lines[i].split(/[;,\t]+/).map((p) => p.trim());
    if (parts.length < 3) return { rows: [], error: `Linha ${i + 1}: esperado "id, p, y".` };
    rows.push({ id: parts[0], p: Number(parts[1]), y: Number(parts[2]) });
  }
  return { rows, error: null };
}

function parseBootPairs(raw: string): { pairs: PairedBootstrapRow[]; error: string | null } {
  const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) return { pairs: [], error: 'Informe pares "unidade, erro_basal, erro_candidato, classificado_ambos".' };
  const pairs: PairedBootstrapRow[] = [];
  for (let i = 0; i < lines.length; i++) {
    const parts = lines[i].split(/[;,\t]+/).map((p) => p.trim());
    if (parts.length < 4) return { pairs: [], error: `Linha ${i + 1}: esperado 4 colunas.` };
    pairs.push({
      unitId: parts[0],
      baselineError: Number(parts[1]),
      candidateError: Number(parts[2]),
      classifiedInBoth: parts[3].toLowerCase() !== 'false' && parts[3] !== '0',
    });
  }
  return { pairs, error: null };
}

const URLS_PAGE_SIZE = 25;

export function ClinamenAblationAndAudit() {
  const [protocolCfg, setProtocolCfg] = useState<AblationProtocolConfig>({
    baselineName: 'Detector robusto MAD / Limiar de escore convencional (A0)',
    datasetName: 'Conjunto independente a anexar (atualmente ausente)',
    originReference: 'Auditoria externa independente de origem (fenomenológica vs. instrumental vs. causal)',
    trainEndDate: '2023-12-31',
    testStartDate: '2024-01-01',
    externalSetName: 'Unidades externas fora da amostra de calibração',
    parametersSummary: 'Parâmetros congelados em treino: τ, mediana, MAD e ganho M_t',
    wFP: 1.0,
    wFN: 2.5,
    prespecifiedBenefitMargin: 0.05,
    independentRealDataAttached: false,
  });

  const protocolVerdict = useMemo(
    () => evaluateAblationProtocolGate(protocolCfg),
    [protocolCfg]
  );

  // F08 — Checador de vazamento por unidade e tempo
  const [splitUnit, setSplitUnit] = useState<'pessoa' | 'instituicao' | 'tempo'>('pessoa');
  const [trainIdsStr, setTrainIdsStr] = useState('ID-01, ID-02, ID-03');
  const [valIdsStr, setValIdsStr] = useState('ID-04, ID-05');
  const [testIdsStr, setTestIdsStr] = useState('ID-06, ID-07');
  const [leakTrainEnd, setLeakTrainEnd] = useState('2023-12-31');
  const [leakValStart, setLeakValStart] = useState('2024-01-01');
  const [leakValEnd, setLeakValEnd] = useState('2024-06-30');
  const [leakTestStart, setLeakTestStart] = useState('2024-07-01');

  const splitLeakEval = useMemo(
    () =>
      checkSplitLeakage({
        splitUnit,
        trainIds: trainIdsStr.split(/[,\n;]+/),
        valIds: valIdsStr.split(/[,\n;]+/),
        testIds: testIdsStr.split(/[,\n;]+/),
        trainEndDate: leakTrainEnd,
        valStartDate: leakValStart,
        valEndDate: leakValEnd,
        testStartDate: leakTestStart,
      }),
    [splitUnit, trainIdsStr, valIdsStr, testIdsStr, leakTrainEnd, leakValStart, leakValEnd, leakTestStart]
  );

  // F08 — Suíte AUROC, AUPRC & Brier
  const [valScoresStr, setValScoresStr] = useState(DEFAULT_VAL_SCORES);
  const [auprcConv, setAuprcConv] = useState<'step_right' | 'trapezoid'>('step_right');
  const valMetricsEval = useMemo(() => {
    const parsed = parseValScores(valScoresStr);
    if (parsed.error) return { ok: false as const, code: 'PARSE_ERROR', reason: parsed.error };
    return evaluateValidationMetrics(parsed.rows, auprcConv);
  }, [valScoresStr, auprcConv]);

  // F08 — Bootstrap Pareado para Diferença de Risco
  const [bootPairsStr, setBootPairsStr] = useState(DEFAULT_BOOT_PAIRS);
  const [bootUnit, setBootUnit] = useState('unidade de saúde independente');
  const [bootSeed, setBootSeed] = useState(42);
  const [bootN, setBootN] = useState(500);
  const [bootCi, setBootCi] = useState(0.95);
  const bootEval = useMemo(() => {
    const parsed = parseBootPairs(bootPairsStr);
    if (parsed.error) return { ok: false as const, code: 'PARSE_ERROR', reason: parsed.error };
    return runPairedBootstrapRiskDiff({
      pairs: parsed.pairs,
      nBoot: bootN,
      seed: bootSeed,
      ciLevel: bootCi,
      resamplingUnit: bootUnit,
    });
  }, [bootPairsStr, bootUnit, bootSeed, bootN, bootCi]);

  // Calculadora binária de ablação
  const [binTp, setBinTp] = useState(28);
  const [binFp, setBinFp] = useState(6);
  const [binTn, setBinTn] = useState(84);
  const [binFn, setBinFn] = useState(4);
  const binaryEval = useMemo(
    () =>
      evaluateAblationBinaryMetrics({
        tp: binTp,
        fp: binFp,
        tn: binTn,
        fn: binFn,
        wFP: protocolCfg.wFP,
        wFN: protocolCfg.wFN,
      }),
    [binTp, binFp, binTn, binFn, protocolCfg.wFP, protocolCfg.wFN]
  );

  // Calculadora multiclasse 3x3 (F05)
  const [aggRule, setAggRule] = useState<'macro' | 'weighted'>('macro');
  const [mcMatrix, setMcMatrix] = useState<number[][]>([
    [18, 2, 1],
    [3, 14, 2],
    [1, 1, 12],
  ]);
  const mcEval = useMemo(
    () =>
      evaluateMulticlassConfusion(
        mcMatrix,
        ['Fenômeno (F)', 'Mediação (M)', 'Semântica/Regime'],
        aggRule
      ),
    [mcMatrix, aggRule]
  );

  const updateMcCell = (r: number, c: number, val: number) => {
    setMcMatrix((prev) =>
      prev.map((row, ri) => (ri !== r ? row : row.map((v, ci) => (ci !== c ? v : val))))
    );
  };

  // F11 — Busca e paginação das 412 URLs históricas
  const [urlQuery, setUrlQuery] = useState('');
  const [urlStatusFilter, setUrlStatusFilter] = useState<'TODOS' | 'ABERTA_PARCIAL' | 'NÃO_ACESSADA'>('TODOS');
  const [urlPage, setUrlPage] = useState(1);

  const filteredUrls = useMemo(() => {
    const q = urlQuery.trim().toLowerCase();
    return FORMALIZATION_412_URLS.filter((u) => {
      if (urlStatusFilter !== 'TODOS' && u.status !== urlStatusFilter) return false;
      if (!q) return true;
      return u.url.toLowerCase().includes(q) || u.sources.toLowerCase().includes(q);
    });
  }, [urlQuery, urlStatusFilter]);

  const totalUrlPages = Math.max(1, Math.ceil(filteredUrls.length / URLS_PAGE_SIZE));
  const safeUrlPage = Math.min(urlPage, totalUrlPages);
  const pagedUrls = filteredUrls.slice((safeUrlPage - 1) * URLS_PAGE_SIZE, safeUrlPage * URLS_PAGE_SIZE);

  // Parte II §11 — Recuperação Causal Simulada Separada
  const [simTrueAte, setSimTrueAte] = useState(3.5);
  const [simConfounderZ, setSimConfounderZ] = useState(6.0);
  const [simPA1Z1, setSimPA1Z1] = useState(0.8);
  const [simPA1Z0, setSimPA1Z0] = useState(0.2);

  const simCausalRecoveryEval = useMemo(
    () =>
      evaluateSimulatedCausalRecovery({
        trueAte: simTrueAte,
        pZ1: 0.5,
        pA1GivenZ1: simPA1Z1,
        pA1GivenZ0: simPA1Z0,
        baseMeanZ0: 10,
        confounderEffectZ: simConfounderZ,
      }),
    [simTrueAte, simConfounderZ, simPA1Z1, simPA1Z0]
  );

  return (
    <div className="space-y-6">
      {/* 0. Parte II §11 — Bancada M0–M6 & Recuperação Causal Simulada Separada */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-3">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
              Parte II §§11–12 · Bancada M0–M6 &amp; Recuperação Causal Simulada (Estritamente Separada)
            </span>
            <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
              Escalonamento Progressivo M0–M6 (NÃO_PROCESSADO sem base real) e Teste em Mecanismo Simulado
            </h3>
          </div>
          <span className="border border-[#8c3b19] bg-[#fef2f2] px-3 py-1 font-mono text-xs font-semibold text-[#8c3b19]">
            M0–M6: NÃO_PROCESSADO
          </span>
        </div>

        <div className="overflow-x-auto border border-[#e2ddd3]">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono uppercase text-[#1c1917]">
                <th className="px-3 py-2">Camada / Nível</th>
                <th className="px-3 py-2">Componentes Ativos</th>
                <th className="px-3 py-2">Efeito Isolado na Comparação</th>
                <th className="px-3 py-2">Status Empírico</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3] bg-white">
              {VALIDATION_M0_M6_CONFIGS.map((tier) => (
                <tr key={tier.id}>
                  <td className="px-3 py-2 font-semibold text-[#1c1917] whitespace-nowrap">{tier.name}</td>
                  <td className="px-3 py-2 text-[#292524]">{tier.activeLayers}</td>
                  <td className="px-3 py-2 text-[#57534e]">{tier.isolatesEffect}</td>
                  <td className="px-3 py-2 font-mono font-semibold text-[#8c3b19] whitespace-nowrap">{tier.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border border-[#1e3a5f]/30 bg-[#fbf9f5] p-4 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono font-semibold text-[#1e3a5f]">
              Validador de Recuperação Causal Simulada (Mecanismo Conhecido ≠ Dados Reais)
            </span>
            <span className="border border-[#1e3a5f] bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#1e3a5f]">
              SIMULAÇÃO CONHECIDA
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-4 font-mono text-[11px]">
            <label>ATE verdadeiro <input type="number" step={0.5} value={simTrueAte} onChange={(e) => setSimTrueAte(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" /></label>
            <label>Efeito confundidor Z→Y <input type="number" step={0.5} value={simConfounderZ} onChange={(e) => setSimConfounderZ(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" /></label>
            <label>P(A=1|Z=1) <input type="number" step={0.05} min={0.05} max={0.95} value={simPA1Z1} onChange={(e) => setSimPA1Z1(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" /></label>
            <label>P(A=1|Z=0) <input type="number" step={0.05} min={0.05} max={0.95} value={simPA1Z0} onChange={(e) => setSimPA1Z0(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" /></label>
          </div>
          {!simCausalRecoveryEval.ok ? (
            <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-2.5 text-[#b91c1c]">{simCausalRecoveryEval.reason}</div>
          ) : (
            <div className="grid gap-2 sm:grid-cols-3 border border-[#e2ddd3] bg-white p-3 font-mono tabular-nums">
              <div>
                <span className="text-[10px] text-[#57534e] block">ASSOCIAÇÃO BRUTA (SEM AJUSTE)</span>
                <strong className="text-sm text-[#8c3b19]">{simCausalRecoveryEval.value.naiveObservedDiff.toFixed(4)}</strong>
                <span className="block text-[10px] text-[#8c3b19]">Viés: {simCausalRecoveryEval.value.naiveBias >= 0 ? '+' : ''}{simCausalRecoveryEval.value.naiveBias.toFixed(4)}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#57534e] block">PADRONIZAÇÃO EM Z (RECUPERADO)</span>
                <strong className="text-sm text-[#166534]">{simCausalRecoveryEval.value.standardizedZAdjustedAte.toFixed(4)}</strong>
                <span className="block text-[10px] text-[#166534]">Erro vs verdadeiro: {simCausalRecoveryEval.value.adjustedRecoveryError.toFixed(6)}</span>
              </div>
              <div className="font-sans text-[11px] text-[#44403c]">
                {simCausalRecoveryEval.value.disclaimer}
              </div>
            </div>
          )}
        </div>
      </div>
      {/* 1. Protocolo de Ablação (F08 & Apêndice A §9) */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-3">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
              F08 · Formalização §8 · Protocolo de Ablação, Anti-Vazamento &amp; Refutação
            </span>
            <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
              Comparação Estrutural A0–A3 e Bloqueio Fail-Closed Sem Base Independente
            </h3>
          </div>
          <span className="border border-[#8c3b19] bg-[#fef2f2] px-3 py-1 font-mono text-xs font-semibold text-[#8c3b19]">
            {protocolVerdict.operationalStatus}
          </span>
        </div>

        <div className="overflow-x-auto border border-[#e2ddd3]">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono uppercase text-[#1c1917]">
                <th className="px-3 py-2">Configuração</th>
                <th className="px-3 py-2">Componentes Ativos</th>
                <th className="px-3 py-2">O que Isola na Ablação</th>
                <th className="px-3 py-2">Status Nesta Execução</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3] bg-white">
              {ABLATION_CONFIGS_4.map((cfg) => (
                <tr key={cfg.id}>
                  <td className="px-3 py-2 font-semibold text-[#1c1917]">{cfg.name}</td>
                  <td className="px-3 py-2 text-[#292524]">{cfg.activeComponents.join(' + ')}</td>
                  <td className="px-3 py-2 text-[#57534e]">{cfg.isolates}</td>
                  <td className="px-3 py-2 font-mono font-semibold text-[#8c3b19] whitespace-nowrap">
                    {cfg.status} (Proposta)
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-3 md:grid-cols-3 text-xs border border-[#e2ddd3] bg-[#fbf9f5] p-4">
          <label className="block">
            <span className="font-mono text-[11px] font-semibold text-[#57534e]">Baseline</span>
            <input type="text" value={protocolCfg.baselineName} onChange={(e) => setProtocolCfg((p) => ({ ...p, baselineName: e.target.value }))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1.5" />
          </label>
          <label className="block">
            <span className="font-mono text-[11px] font-semibold text-[#57534e]">Referência de Origem</span>
            <input type="text" value={protocolCfg.originReference} onChange={(e) => setProtocolCfg((p) => ({ ...p, originReference: e.target.value }))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1.5" />
          </label>
          <label className="block">
            <span className="font-mono text-[11px] font-semibold text-[#57534e]">Validação Externa</span>
            <input type="text" value={protocolCfg.externalSetName} onChange={(e) => setProtocolCfg((p) => ({ ...p, externalSetName: e.target.value }))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1.5" />
          </label>
          <label className="block">
            <span className="font-mono text-[11px] font-semibold text-[#57534e]">Fim do Treino</span>
            <input type="date" value={protocolCfg.trainEndDate} onChange={(e) => setProtocolCfg((p) => ({ ...p, trainEndDate: e.target.value }))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1.5 font-mono" />
          </label>
          <label className="block">
            <span className="font-mono text-[11px] font-semibold text-[#57534e]">Início do Teste Temporal</span>
            <input type="date" value={protocolCfg.testStartDate} onChange={(e) => setProtocolCfg((p) => ({ ...p, testStartDate: e.target.value }))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1.5 font-mono" />
          </label>
          <label className="block">
            <span className="font-mono text-[11px] font-semibold text-[#57534e]">Margem Pré-Especificada de Benefício</span>
            <input type="number" step="0.01" value={protocolCfg.prespecifiedBenefitMargin} onChange={(e) => setProtocolCfg((p) => ({ ...p, prespecifiedBenefitMargin: Number(e.target.value) }))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1.5 font-mono" />
          </label>
        </div>

        <div className="border border-[#8c3b19]/30 bg-[#fef2f2]/70 p-4 text-xs space-y-1.5">
          <div className="flex items-center gap-2 font-mono font-semibold text-[#8c3b19]">
            <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Estado do Protocolo: {protocolVerdict.operationalStatus} · Anti-vazamento temporal:{' '}
              {protocolVerdict.leakageCheckPassed ? 'Íntegro' : 'VIOLADO'}
            </span>
          </div>
          <p className="text-[#1c1917]">{protocolVerdict.falsifierRule}</p>
          <ul className="list-disc pl-5 text-[#8c3b19] space-y-0.5">
            {protocolVerdict.issues.map((issue, idx) => (
              <li key={idx}>{issue}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* 2. F08 — Bancada Operacional: Checagem de Vazamento, AUROC/AUPRC/Brier e Bootstrap Pareado */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-5">
        <div className="border-b border-[#e2ddd3] pb-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1e3a5f]">
            F08 · Formalização §8 · Bancada de Validação Operacional
          </span>
          <h4 className="mt-0.5 font-serif text-xl font-semibold text-[#1c1917]">
            Detecção de Vazamento (Pessoa/Instituição/Tempo), AUROC / AUPRC / Brier e Bootstrap Pareado
          </h4>
        </div>

        {/* Checador de vazamento */}
        <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-4 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono font-semibold text-[#1c1917]">1. Checador de Vazamento na Partição</span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setTrainIdsStr('ID-01, ID-02, ID-03');
                  setValIdsStr('ID-04, ID-05');
                  setTestIdsStr('ID-06, ID-07');
                }}
                className="border border-[#d6d0c4] bg-white px-2 py-0.5 font-mono text-[11px]"
              >
                Partição Limpa
              </button>
              <button
                type="button"
                onClick={() => {
                  setTrainIdsStr('ID-01, ID-02, ID-03');
                  setValIdsStr('ID-02, ID-05');
                  setTestIdsStr('ID-03, ID-07');
                }}
                className="border border-[#8c3b19]/50 bg-white px-2 py-0.5 font-mono text-[11px] text-[#8c3b19]"
              >
                Simular Vazamento ID
              </button>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-4">
            <label className="font-mono text-[11px]">
              Unidade de separação
              <select value={splitUnit} onChange={(e) => setSplitUnit(e.target.value as 'pessoa' | 'instituicao' | 'tempo')} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1">
                <option value="pessoa">pessoa</option>
                <option value="instituicao">instituição</option>
                <option value="tempo">tempo</option>
              </select>
            </label>
            <label className="font-mono text-[11px]">
              IDs Treino
              <input type="text" value={trainIdsStr} onChange={(e) => setTrainIdsStr(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
            </label>
            <label className="font-mono text-[11px]">
              IDs Validação
              <input type="text" value={valIdsStr} onChange={(e) => setValIdsStr(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
            </label>
            <label className="font-mono text-[11px]">
              IDs Teste
              <input type="text" value={testIdsStr} onChange={(e) => setTestIdsStr(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
            </label>
          </div>
          <div className="grid gap-2 sm:grid-cols-4 font-mono text-[11px]">
            <label>Fim treino <input type="date" value={leakTrainEnd} onChange={(e) => setLeakTrainEnd(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" /></label>
            <label>Início val. <input type="date" value={leakValStart} onChange={(e) => setLeakValStart(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" /></label>
            <label>Fim val. <input type="date" value={leakValEnd} onChange={(e) => setLeakValEnd(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" /></label>
            <label>Início teste <input type="date" value={leakTestStart} onChange={(e) => setLeakTestStart(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" /></label>
          </div>

          <div className={`border p-2.5 text-xs font-mono ${splitLeakEval.leakageDetected ? 'border-[#b91c1c]/40 bg-[#fef2f2] text-[#b91c1c]' : 'border-[#166534]/30 bg-[#f0fdf4] text-[#166534]'}`}>
            {splitLeakEval.messages.join(' | ')}
          </div>
        </div>

        {/* AUROC / AUPRC / Brier & Bootstrap pareado */}
        <div className="grid gap-5 lg:grid-cols-2 text-xs">
          <div className="min-w-0 border border-[#e2ddd3] bg-[#fbf9f5] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono font-semibold text-[#1e3a5f]">2. Suíte AUROC, AUPRC &amp; Brier</span>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" onClick={() => setValScoresStr(DEFAULT_VAL_SCORES)} className="border border-[#d6d0c4] bg-white px-2 py-0.5 font-mono text-[11px]">
                  Exemplo c/ Empates
                </button>
                <button type="button" onClick={() => setValScoresStr(PERFECT_VAL_SCORES)} className="border border-[#166534]/50 bg-white px-2 py-0.5 font-mono text-[11px] text-[#166534]">
                  Previsão Perfeita (Brier=0)
                </button>
              </div>
            </div>
            <MathFormula latex={String.raw`\operatorname{Brier} = \frac{1}{N}\sum_{i=1}^N (p_i - Y_i)^2`} />
            <label className="block font-mono text-[11px]">
              Convenção AUPRC
              <select value={auprcConv} onChange={(e) => setAuprcConv(e.target.value as 'step_right' | 'trapezoid')} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1">
                <option value="step_right">Degrau à direita (Precisão média empírica)</option>
                <option value="trapezoid">Interpolação trapezoidal</option>
              </select>
            </label>
            <textarea rows={5} value={valScoresStr} onChange={(e) => setValScoresStr(e.target.value)} className="w-full border border-[#d6d0c4] bg-white p-2 font-mono text-[11px]" />
            {!valMetricsEval.ok ? (
              <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-2.5 text-[#b91c1c]">{valMetricsEval.reason}</div>
            ) : (
              <div className="grid grid-cols-3 gap-2 border border-[#e2ddd3] bg-white p-3 font-mono tabular-nums">
                <div>
                  <span className="text-[10px] text-[#57534e] block">BRIER</span>
                  <strong className="text-sm text-[#1e3a5f]">{valMetricsEval.value.brierScore.toFixed(6)}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-[#57534e] block">AUROC</span>
                  <strong className="text-sm">{valMetricsEval.value.auroc === null ? 'INDEFINIDO' : valMetricsEval.value.auroc.toFixed(6)}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-[#57534e] block">AUPRC</span>
                  <strong className="text-sm">{valMetricsEval.value.auprc === null ? 'INDEFINIDO' : valMetricsEval.value.auprc.toFixed(6)}</strong>
                </div>
              </div>
            )}
          </div>

          {/* Bootstrap pareado */}
          <div className="min-w-0 border border-[#e2ddd3] bg-[#fbf9f5] p-4 space-y-3">
            <div className="font-mono font-semibold text-[#8c3b19]">
              3. Bootstrap Pareado para Diferença de Risco (Seed Explícita)
            </div>
            <div className="grid grid-cols-4 gap-2 font-mono text-[11px]">
              <label className="col-span-2">
                Unidade reamostragem
                <input type="text" value={bootUnit} onChange={(e) => setBootUnit(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
              </label>
              <label>
                Seed (int)
                <input type="number" step={1} value={bootSeed} onChange={(e) => setBootSeed(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
              </label>
              <label>
                Replicações
                <input type="number" step={50} min={50} max={5000} value={bootN} onChange={(e) => setBootN(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
              </label>
            </div>
            <label className="block font-mono text-[11px]">
              Pares (unidade, risco_basal, risco_candidato, classificado_em_ambos)
              <textarea rows={4} value={bootPairsStr} onChange={(e) => setBootPairsStr(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white p-2 font-mono text-[11px]" />
            </label>
            <label className="block font-mono text-[11px]">
              Nível IC
              <input type="number" step={0.01} min={0.5} max={0.99} value={bootCi} onChange={(e) => setBootCi(Number(e.target.value))} className="ml-2 w-20 border border-[#d6d0c4] bg-white px-2 py-0.5" />
            </label>
            {!bootEval.ok ? (
              <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-2.5 text-[#b91c1c]">{bootEval.reason}</div>
            ) : (
              <div className="border border-[#e2ddd3] bg-white p-3 font-mono tabular-nums space-y-1 text-[11px]">
                <div className="font-semibold text-[#1e3a5f]">
                  ΔRisco observado (cand − basal) = {bootEval.value.observedRiskDiff.toFixed(6)} · IC {(bootEval.value.ciLevel * 100).toFixed(0)}% = [{bootEval.value.ciLower.toFixed(6)}, {bootEval.value.ciUpper.toFixed(6)}]
                </div>
                <div className="text-[#57534e]">
                  Unidade: {bootEval.value.resamplingUnit} · Seed={bootEval.value.seed} · B={bootEval.value.replications}
                </div>
                {bootEval.value.subsetComparabilityWarning ? (
                  <p className="font-sans text-[#8c3b19]">{bootEval.value.subsetComparabilityWarning}</p>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Calculadoras de Métricas Binárias e Multiclasse (F05) */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="min-w-0 border border-[#e2ddd3] bg-white p-5 space-y-3">
          <h4 className="font-serif text-lg font-semibold text-[#1c1917]">
            Avaliador Binário de Ablação (Exemplo Numérico de Fórmula)
          </h4>
          <p className="text-[11px] text-[#57534e]">
            Verifica precisão, recall, FPR, erro C e custo ponderado; denominações nulas retornam{' '}
            <code className="font-mono">INDEFINIDO</code>.
          </p>
          <div className="grid grid-cols-4 gap-2 text-xs">
            {[
              { lbl: 'TP', v: binTp, set: setBinTp },
              { lbl: 'FP', v: binFp, set: setBinFp },
              { lbl: 'TN', v: binTn, set: setBinTn },
              { lbl: 'FN', v: binFn, set: setBinFn },
            ].map((c) => (
              <label key={c.lbl} className="block border border-[#e2ddd3] bg-[#fbf9f5] p-2">
                <span className="font-mono text-[10px] font-semibold">{c.lbl}</span>
                <input type="number" min={0} value={c.v} onChange={(e) => c.set(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 font-mono text-xs" />
              </label>
            ))}
          </div>
          {!binaryEval.ok ? (
            <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-3 text-xs text-[#b91c1c]">{binaryEval.reason}</div>
          ) : (
            <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums bg-[#fbf9f5] border border-[#e2ddd3] p-3">
              <div>Precisão: {binaryEval.value.precision === null ? 'INDEFINIDO' : `${(binaryEval.value.precision * 100).toFixed(2)}%`}</div>
              <div>Recall: {binaryEval.value.recall === null ? 'INDEFINIDO' : `${(binaryEval.value.recall * 100).toFixed(2)}%`}</div>
              <div>FPR: {binaryEval.value.fpr === null ? 'INDEFINIDO' : `${(binaryEval.value.fpr * 100).toFixed(2)}%`}</div>
              <div>C=(FP+FN)/N: {(binaryEval.value.confusionC * 100).toFixed(2)}%</div>
              <div className="col-span-2 text-[#8c3b19]">Custo ponderado/obs: {binaryEval.value.weightedCostPerObs.toFixed(4)}</div>
            </div>
          )}
        </div>

        <div className="min-w-0 border border-[#e2ddd3] bg-white p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-serif text-lg font-semibold text-[#1c1917]">
              Matriz Multiclasse C = 1 − tr(M)/N (F05)
            </h4>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setMcMatrix([
                    [10, 0, 0],
                    [0, 8, 0],
                    [0, 0, 6],
                  ])
                }
                className="border border-[#166534]/50 bg-[#fbf9f5] px-2 py-1 font-mono text-[11px] text-[#166534]"
              >
                Diagonal Perfeita (C=0)
              </button>
              <select
                value={aggRule}
                onChange={(e) => setAggRule(e.target.value as 'macro' | 'weighted')}
                className="border border-[#d6d0c4] bg-white px-2 py-1 font-mono text-xs"
              >
                <option value="macro">Média Macro</option>
                <option value="weighted">Média Ponderada (suporte)</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs font-mono tabular-nums">
              <thead>
                <tr className="bg-[#f3efe7]">
                  <th className="border border-[#e2ddd3] px-2 py-1 text-left">Real \ Pred</th>
                  <th className="border border-[#e2ddd3] px-2 py-1">Fenômeno</th>
                  <th className="border border-[#e2ddd3] px-2 py-1">Mediação</th>
                  <th className="border border-[#e2ddd3] px-2 py-1">Semântica</th>
                </tr>
              </thead>
              <tbody>
                {['Fenômeno (F)', 'Mediação (M)', 'Semântica/Regime'].map((lbl, r) => (
                  <tr key={lbl}>
                    <td className="border border-[#e2ddd3] px-2 py-1 font-semibold bg-[#fbf9f5]">{lbl}</td>
                    {[0, 1, 2].map((c) => (
                      <td key={c} className="border border-[#e2ddd3] p-1">
                        <input type="number" min={0} value={mcMatrix[r][c]} onChange={(e) => updateMcCell(r, c, Number(e.target.value))} className="w-full border border-[#d6d0c4] px-1.5 py-0.5 text-center" />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!mcEval.ok ? (
            <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-3 text-xs text-[#b91c1c]">{mcEval.reason}</div>
          ) : (
            <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-3 text-xs font-mono tabular-nums space-y-1">
              <div className="font-semibold text-[#1e3a5f]">
                Confusão Global C = {(mcEval.value.overallConfusionC * 100).toFixed(2)}% · Precisão ({aggRule}):{' '}
                {mcEval.value.aggregatedPrecision === null ? 'INDEFINIDO' : `${(mcEval.value.aggregatedPrecision * 100).toFixed(2)}%`} · Recall ({aggRule}):{' '}
                {mcEval.value.aggregatedRecall === null ? 'INDEFINIDO' : `${(mcEval.value.aggregatedRecall * 100).toFixed(2)}%`}
              </div>
              <div className="text-[11px] text-[#57534e]">
                {mcEval.value.perClass
                  .map((pc) => `${pc.className}: P=${pc.precision === null ? 'INDEFINIDO' : (pc.precision * 100).toFixed(1) + '%'} R=${pc.recall === null ? 'INDEFINIDO' : (pc.recall * 100).toFixed(1) + '%'}`)
                  .join(' | ')}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. F10–F12 — Metadados Históricos (§§10–12): 4 Repositórios Parciais, 6 Hashes & 412 URLs */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-5">
        <div className="border-b border-[#e2ddd3] pb-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
            F10–F12 · Metadados Históricos Documentais (§§10–12 de LVCRETIVS_formalizacao_cientifica_d935b14d.md)
          </span>
          <h4 className="mt-0.5 font-serif text-xl font-semibold text-[#1c1917]">
            Verificação Externa Parcial (18/12/2026), 6 Anexos SHA-256 &amp; Catálogo Integral das 412 URLs
          </h4>
        </div>

        {/* §10 — 4 Repositórios ABERTA_PARCIAL */}
        <div className="space-y-2">
          <div className="font-mono text-xs font-semibold uppercase text-[#1e3a5f]">
            §10 · Quatro Páginas Iniciais Abertas em 18/12/2026 (Candidatos, NÃO Certificações)
          </div>
          <div className="grid gap-3 md:grid-cols-2 text-xs">
            {FORMALIZATION_PARTIAL_REPOS_4.map((repo) => (
              <div key={repo.name} className="min-w-0 border border-[#e2ddd3] bg-[#fbf9f5] p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#1c1917]">{repo.name} ({repo.domain})</span>
                  <span className="font-mono text-[10px] border border-[#8c3b19]/40 px-1.5 py-0.5 text-[#8c3b19]">{repo.status}</span>
                </div>
                <a
                  href={sanitizeUrl(repo.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-[#1e3a5f] hover:underline break-all"
                >
                  <span>{repo.url}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
                <p className="text-[11px] text-[#57534e]">{repo.note}</p>
              </div>
            ))}
          </div>
        </div>

        {/* §11 — 6 Arquivos SHA-256 */}
        <div className="overflow-x-auto border border-[#e2ddd3]">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs tabular-nums">
            <caption className="border-b border-[#e2ddd3] bg-[#f3efe7] px-3 py-2 text-left font-mono font-semibold uppercase text-[#1c1917]">
              §11 · Inventário SHA-256 dos 6 Anexos Decodificados no Documento de Formalização
            </caption>
            <thead>
              <tr className="border-b border-[#e2ddd3] bg-[#faf7f1] font-mono text-[#57534e]">
                <th className="px-3 py-1.5">Arquivo</th>
                <th className="px-3 py-1.5 text-right">Bytes</th>
                <th className="px-3 py-1.5 text-right">Linhas</th>
                <th className="px-3 py-1.5">SHA-256</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3] bg-white font-mono text-[11px]">
              {FORMALIZATION_6_FILES_SHA256.map((f) => (
                <tr key={f.filename}>
                  <td className="px-3 py-1.5 font-semibold text-[#1c1917] break-words">{f.filename}</td>
                  <td className="px-3 py-1.5 text-right">{f.bytes.toLocaleString('pt-BR')}</td>
                  <td className="px-3 py-1.5 text-right">{f.lines.toLocaleString('pt-BR')}</td>
                  <td className="px-3 py-1.5 break-all text-[#44403c]">{f.sha256}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* §11 — Catálogo Pesquisável & Paginado das 412 URLs */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-mono text-xs font-semibold uppercase text-[#1e3a5f]">
              §11 · Catálogo Offline das {FORMALIZATION_412_URLS.length} URLs Extraídas (Sem Consulta em Runtime)
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <input
                type="search"
                value={urlQuery}
                onChange={(e) => {
                  setUrlQuery(e.target.value);
                  setUrlPage(1);
                }}
                placeholder="Filtrar URL ou arquivo-fonte..."
                aria-label="Filtrar URLs extraídas na Seção 11"
                className="border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1 font-mono text-xs"
              />
              <select
                value={urlStatusFilter}
                onChange={(e) => {
                  setUrlStatusFilter(e.target.value as 'TODOS' | 'ABERTA_PARCIAL' | 'NÃO_ACESSADA');
                  setUrlPage(1);
                }}
                className="border border-[#d6d0c4] bg-white px-2 py-1 font-mono text-xs"
              >
                <option value="TODOS">Todos ({FORMALIZATION_412_URLS.length})</option>
                <option value="ABERTA_PARCIAL">ABERTA_PARCIAL (4)</option>
                <option value="NÃO_ACESSADA">NÃO_ACESSADA (408)</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto border border-[#e2ddd3]">
            <table className="w-full min-w-[720px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono text-[11px] uppercase text-[#1c1917]">
                  <th className="px-3 py-1.5">#</th>
                  <th className="px-3 py-1.5">URL Extraída</th>
                  <th className="px-3 py-1.5">Status</th>
                  <th className="px-3 py-1.5">Fonte(s)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2ddd3] bg-white font-mono text-[11px]">
                {pagedUrls.map((entry, idx) => (
                  <tr key={entry.url}>
                    <td className="px-3 py-1.5 text-[#78716c] tabular-nums">
                      {(safeUrlPage - 1) * URLS_PAGE_SIZE + idx + 1}
                    </td>
                    <td className="px-3 py-1.5 break-all">
                      <a
                        href={sanitizeUrl(entry.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#1e3a5f] hover:underline"
                      >
                        {entry.url}
                      </a>
                    </td>
                    <td className={`px-3 py-1.5 whitespace-nowrap font-semibold ${entry.status === 'ABERTA_PARCIAL' ? 'text-[#1e3a5f]' : 'text-[#8c3b19]'}`}>
                      {entry.status}
                    </td>
                    <td className="px-3 py-1.5 text-[#44403c]">{entry.sources}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#57534e]">
            <span>
              Exibindo {pagedUrls.length} de {filteredUrls.length} URL(s) filtradas · Página {safeUrlPage}/{totalUrlPages}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safeUrlPage <= 1}
                onClick={() => setUrlPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 border border-[#d6d0c4] bg-white px-2.5 py-1 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Anterior</span>
              </button>
              <button
                type="button"
                disabled={safeUrlPage >= totalUrlPages}
                onClick={() => setUrlPage((p) => Math.min(totalUrlPages, p + 1))}
                className="inline-flex items-center gap-1 border border-[#d6d0c4] bg-white px-2.5 py-1 disabled:opacity-40"
              >
                <span>Próxima</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* §12 — Limites Finais */}
        <div className="border border-[#8c3b19]/40 bg-[#fef2f2] p-3.5 text-xs text-[#8c3b19] space-y-1">
          <div className="font-mono font-semibold uppercase">
            §12 · Limites Finais &amp; Trava Epistêmica ({FORMALIZATION_HEADER.operationalState} · {FORMALIZATION_HEADER.coverageState})
          </div>
          <p>
            A exigência de varredura exaustiva não foi satisfeita. Não houve leitura integral das 18 mil linhas do corpus nem conferência com PDF original.{' '}
            <strong>Originalidade, eficácia e superioridade NÃO_VERIFICADAS.</strong>
          </p>
        </div>
      </div>

      {/* 5. Bibliografia Prioritária P1–P6 & 3 Fontes Externas (Apêndice A) */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-4">
        <div className="border-b border-[#e2ddd3] pb-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1e3a5f]">
            Apêndice A §8 · Prioridade Bibliográfica P1–P6 &amp; 3 Fontes Externas
          </span>
          <h4 className="mt-0.5 font-serif text-xl font-semibold text-[#1c1917]">
            Referências Transcritas com P6 como Controle Crítico
          </h4>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {BIBLIOGRAPHY_P1_P6.map((grp) => (
            <div
              key={grp.priority}
              className={`min-w-0 border p-4 text-xs space-y-1.5 ${
                grp.isCriticalControl ? 'border-[#8c3b19] bg-[#fef2f2]/60' : 'border-[#e2ddd3] bg-[#fbf9f5]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-semibold text-[#1e3a5f]">
                  {grp.priority} · {grp.title}
                </span>
                {grp.isCriticalControl ? (
                  <span className="font-mono text-[10px] font-semibold text-[#8c3b19] border border-[#8c3b19] px-1.5 py-0.5">
                    CONTROLE CRÍTICO
                  </span>
                ) : null}
              </div>
              <ul className="list-disc pl-4 space-y-0.5 text-[#1c1917]">
                {grp.entries.map((entry) => (
                  <li key={entry}>{entry}</li>
                ))}
              </ul>
              <p className={`text-[11px] ${grp.isCriticalControl ? 'text-[#8c3b19] font-semibold' : 'text-[#57534e]'}`}>
                {grp.epistemicNote}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <div className="font-mono text-xs font-semibold uppercase text-[#57534e]">
            Fontes Externas Recuperadas em Trechos (Apêndice A §8)
          </div>
          <div className="divide-y divide-[#e2ddd3] border border-[#e2ddd3] text-xs">
            {EXTERNAL_RETRIEVED_SOURCES_3.map((src) => {
              const safeHref = sanitizeUrl(src.url);
              return (
                <div key={src.id} className="p-3 bg-white flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="font-mono font-semibold text-[#1c1917]">
                      {src.id} · Escopo: {src.scope} · Âncora: {src.anchor}
                    </div>
                    <a
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-[#1e3a5f] hover:underline break-all"
                    >
                      <span>{src.url}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                    <p className="text-[11px] text-[#57534e]">{src.limitNote}</p>
                  </div>
                  <span className="font-mono text-[10px] text-[#8c3b19] border border-[#d6d0c4] px-2 py-0.5">
                    {src.accessStatus}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 6. Inventário SHA-256 Apêndice A §2 + 3 ISSUE_CODES */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-4">
        <div className="border-b border-[#e2ddd3] pb-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
            Apêndice A §2 e §10 · Inventário SHA-256 &amp; ISSUE_CODES Ativos
          </span>
          <h4 className="mt-0.5 font-serif text-xl font-semibold text-[#1c1917]">
            Proveniência dos 6 Arquivos do Relatório Preliminar e Trava de Revisão Humana
          </h4>
        </div>

        <div className="overflow-x-auto border border-[#e2ddd3]">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono uppercase text-[#1c1917]">
                <th className="px-3 py-2">Arquivo citado no Apêndice A §2</th>
                <th className="px-3 py-2">SHA-256 Relatado em §2</th>
                <th className="px-3 py-2">Conferência no Workspace Atual</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3] bg-white">
              {APPENDIX_6_FILES_INVENTORY.map((row) => (
                <tr key={row.filename}>
                  <td className="px-3 py-2 align-top">
                    <div className="font-mono font-semibold text-[#1c1917] break-all">{row.filename}</div>
                    <div className="text-[11px] text-[#57534e]">{row.duplicateGroupNote}</div>
                  </td>
                  <td className="px-3 py-2 align-top font-mono text-[11px] break-all text-[#44403c]">{row.reportedSha256}</td>
                  <td className="px-3 py-2 align-top font-mono text-[11px] text-[#8c3b19]">{row.liveWorkspaceCheck}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-3 md:grid-cols-3 text-xs">
          {CLINAMEN_ISSUE_CODES.map((ic) => (
            <div key={ic.code} className="min-w-0 border border-[#8c3b19]/40 bg-[#fef2f2]/60 p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 font-mono font-semibold text-[#8c3b19]">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{ic.code}</span>
              </div>
              <div className="font-mono text-[10px] uppercase text-[#57534e]">{ic.severity}</div>
              <p className="text-[#292524]">{ic.meaning}</p>
            </div>
          ))}
        </div>

        <div className="border border-[#1c1917]/20 bg-[#f6f2ea] px-4 py-3 text-xs text-[#1c1917] flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#8c3b19]" aria-hidden="true" />
          <div>
            <strong>Governança Fail-Closed (§10 / §12):</strong>{' '}
            <code className="font-mono">submission_ready = false</code> ·{' '}
            <code className="font-mono">release_allowed = false</code> ·{' '}
            <code className="font-mono">HUMAN_REVIEW_REQUIRED</code>. Release científico global não autorizado; necessária revisão humana independente.
          </div>
        </div>
      </div>

      {/* 7. Parte II §§1 & 5 — 8 Referências Externas Históricas, Hashes MD & Auditoria 526 Páginas PDF */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-5">
        <div className="border-b border-[#e2ddd3] pb-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1e3a5f]">
            Parte II §§1 &amp; 5 · Apêndice Integral §2 · Apêndice A §10
          </span>
          <h4 className="mt-0.5 font-serif text-xl font-semibold text-[#1c1917]">
            Oito Referências Externas Históricas (CausalTAD Homônimas Separadas), Hashes Base &amp; Auditoria de 526 Páginas PDF
          </h4>
        </div>

        <div className="grid gap-3 md:grid-cols-2 text-xs">
          {CONSOLIDATION_EXTERNAL_REFS_8.map((ref) => {
            const safeHref = sanitizeUrl(ref.url);
            const isHomonym = ref.id === 'EXT-06' || ref.id === 'EXT-07';
            return (
              <div
                key={ref.id}
                className={`min-w-0 border p-3.5 space-y-1 ${
                  isHomonym ? 'border-[#8c3b19] bg-[#fef2f2]/40' : 'border-[#e2ddd3] bg-[#fbf9f5]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-[#1c1917]">{ref.id} · {ref.title}</span>
                  <span className="font-mono text-[10px] border border-[#d6d0c4] bg-white px-1.5 py-0.5 text-[#57534e]">
                    {ref.verificationStatus}
                  </span>
                </div>
                <a
                  href={safeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-[#1e3a5f] hover:underline break-all"
                >
                  <span>{ref.url}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
                <p className="text-[#292524]">{ref.scopeSummary}</p>
                <p className={`text-[11px] ${isHomonym ? 'font-semibold text-[#8c3b19]' : 'text-[#57534e]'}`}>
                  {ref.criticalNote}
                </p>
              </div>
            );
          })}
        </div>

        <div className="overflow-x-auto border border-[#e2ddd3]">
          <table className="w-full min-w-[700px] border-collapse text-left text-xs tabular-nums">
            <caption className="border-b border-[#e2ddd3] bg-[#f3efe7] px-3 py-2 text-left font-mono font-semibold uppercase text-[#1c1917]">
              Três Documentos-Base Preservados na Consolidação Parte II (Hashes SHA-256 exatos)
            </caption>
            <thead>
              <tr className="border-b border-[#e2ddd3] bg-[#faf7f1] font-mono text-[#57534e]">
                <th className="px-3 py-1.5">Arquivo</th>
                <th className="px-3 py-1.5 text-right">Bytes</th>
                <th className="px-3 py-1.5 text-right">Linhas</th>
                <th className="px-3 py-1.5">SHA-256</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3] bg-white font-mono text-[11px]">
              {CONSOLIDATION_CORPUS_HASHES.map((h) => (
                <tr key={h.id}>
                  <td className="px-3 py-2 font-semibold text-[#1c1917] break-words">{h.name}</td>
                  <td className="px-3 py-2 text-right">{h.bytes.toLocaleString('pt-BR')}</td>
                  <td className="px-3 py-2 text-right">{h.lines.toLocaleString('pt-BR')}</td>
                  <td className="px-3 py-2 break-all text-[#44403c]">{h.sha256}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-4 space-y-2 text-xs">
          <div className="font-mono font-semibold text-[#8c3b19]">
            Auditoria Histórica de Extração Textual PDF ({PDF_EXTRACTION_AUDIT_526.totalExtractedPages} páginas · Apêndice A §10)
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {PDF_EXTRACTION_AUDIT_526.pdfs.map((pdf) => (
              <div key={pdf.title} className="border border-[#e2ddd3] bg-white p-3 space-y-1">
                <div className="font-semibold text-[#1c1917]">{pdf.title} ({pdf.pages} págs.)</div>
                <div className="font-mono text-[11px] text-[#57534e]">
                  Páginas com &lt; 50 caracteres: [{pdf.lowCharPagesUnder50.join(', ')}]
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[#57534e]">{PDF_EXTRACTION_AUDIT_526.note}</p>
        </div>
      </div>
    </div>
  );
}
