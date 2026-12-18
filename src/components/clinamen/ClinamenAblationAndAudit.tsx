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
import {
  formatEpistemicLabel,
  formatIssueCodeLabel,
  formatScientificErrorMessage,
} from '../../utils/scientificPresentation';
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
      {/* 0. Avaliação comparativa progressiva M0–M6 e recuperação causal simulada */}
      <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8D0C0] pb-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8A4935]">
              Avaliação comparativa progressiva (M0 a M6) e simulação causal controlada
            </span>
            <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#192E40]">
              Avaliação da contribuição de cada componente e teste em mecanismo simulado
            </h3>
          </div>
          <span className="border border-[#8A4935] bg-[#FBF3F2] px-3 py-1 text-xs font-semibold text-[#8A4935]">
            {formatEpistemicLabel('NÃO_PROCESSADO')} em dados reais
          </span>
        </div>

        <div className="overflow-x-auto border border-[#D8D0C0]">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#D8D0C0] bg-[#E9E3D5] text-[11px] font-semibold uppercase text-[#252A2D]">
                <th className="px-3 py-2">Camada ou nível</th>
                <th className="px-3 py-2">Componentes ativos</th>
                <th className="px-3 py-2">Efeito isolado na comparação</th>
                <th className="px-3 py-2">Situação empírica</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D0C0] bg-[#FFFEFA]">
              {VALIDATION_M0_M6_CONFIGS.map((tier) => (
                <tr key={tier.id}>
                  <td className="px-3 py-2 font-semibold text-[#252A2D] whitespace-nowrap">{tier.name}</td>
                  <td className="px-3 py-2 text-[#252A2D]">{tier.activeLayers}</td>
                  <td className="px-3 py-2 text-[#52616A]">{tier.isolatesEffect}</td>
                  <td className="px-3 py-2 font-semibold text-[#8A4935] whitespace-nowrap">{formatEpistemicLabel(tier.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border border-[#192E40]/30 bg-[#F6F3EB] p-4 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-[#192E40]">
              Validador de Recuperação Causal Simulada (Mecanismo Conhecido ≠ Dados Reais)
            </span>
            <span className="border border-[#192E40] bg-[#FFFEFA] px-2 py-0.5 text-[10px] font-semibold text-[#192E40]">
              SIMULAÇÃO CONHECIDA
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-4 font-mono text-[11px]">
            <label>ATE verdadeiro <input type="number" step={0.5} value={simTrueAte} onChange={(e) => setSimTrueAte(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1" /></label>
            <label>Efeito confundidor Z→Y <input type="number" step={0.5} value={simConfounderZ} onChange={(e) => setSimConfounderZ(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1" /></label>
            <label>P(A=1|Z=1) <input type="number" step={0.05} min={0.05} max={0.95} value={simPA1Z1} onChange={(e) => setSimPA1Z1(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1" /></label>
            <label>P(A=1|Z=0) <input type="number" step={0.05} min={0.05} max={0.95} value={simPA1Z0} onChange={(e) => setSimPA1Z0(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1" /></label>
          </div>
          {!simCausalRecoveryEval.ok ? (
            <div className="border border-[#913E35]/40 bg-[#FBF3F2] p-2.5 text-[#913E35]">{simCausalRecoveryEval.reason}</div>
          ) : (
            <div className="grid gap-2 sm:grid-cols-3 border border-[#D8D0C0] bg-[#FFFEFA] p-3 font-mono tabular-nums">
              <div>
                <span className="text-[10px] text-[#52616A] block">ASSOCIAÇÃO BRUTA (SEM AJUSTE)</span>
                <strong className="text-sm text-[#8A4935]">{simCausalRecoveryEval.value.naiveObservedDiff.toFixed(4)}</strong>
                <span className="block text-[10px] text-[#8A4935]">Viés: {simCausalRecoveryEval.value.naiveBias >= 0 ? '+' : ''}{simCausalRecoveryEval.value.naiveBias.toFixed(4)}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#52616A] block">PADRONIZAÇÃO EM Z (RECUPERADO)</span>
                <strong className="text-sm text-[#365B49]">{simCausalRecoveryEval.value.standardizedZAdjustedAte.toFixed(4)}</strong>
                <span className="block text-[10px] text-[#365B49]">Erro vs verdadeiro: {simCausalRecoveryEval.value.adjustedRecoveryError.toFixed(6)}</span>
              </div>
              <div className="font-sans text-[11px] text-[#252A2D]">
                {simCausalRecoveryEval.value.disclaimer}
              </div>
            </div>
          )}
        </div>
      </div>
      {/* 1. Protocolo de avaliação da contribuição de cada componente */}
      <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8D0C0] pb-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8A4935]">
              Protocolo comparativo · Proteção contra uso indevido de informações e critério de refutação
            </span>
            <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#192E40]">
              Comparação estrutural entre configurações (A0 a A3) sem concluir sem base independente
            </h3>
          </div>
          <span className="border border-[#8A4935] bg-[#FBF3F2] px-3 py-1 text-xs font-semibold text-[#8A4935]">
            {formatEpistemicLabel(protocolVerdict.operationalStatus)}
          </span>
        </div>

        <div className="overflow-x-auto border border-[#D8D0C0]">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#D8D0C0] bg-[#E9E3D5] text-[11px] font-semibold uppercase text-[#252A2D]">
                <th className="px-3 py-2">Configuração</th>
                <th className="px-3 py-2">Componentes ativos</th>
                <th className="px-3 py-2">Contribuição avaliada</th>
                <th className="px-3 py-2">Situação atual</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D0C0] bg-[#FFFEFA]">
              {ABLATION_CONFIGS_4.map((cfg) => (
                <tr key={cfg.id}>
                  <td className="px-3 py-2 font-semibold text-[#252A2D]">{cfg.name}</td>
                  <td className="px-3 py-2 text-[#252A2D]">{cfg.activeComponents.join(' + ')}</td>
                  <td className="px-3 py-2 text-[#52616A]">{cfg.isolates}</td>
                  <td className="px-3 py-2 font-semibold text-[#8A4935] whitespace-nowrap">
                    {formatEpistemicLabel(cfg.status)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-3 md:grid-cols-3 text-xs border border-[#D8D0C0] bg-[#F6F3EB] p-4">
          <label className="block">
            <span className="text-xs font-semibold text-[#52616A]">Método de referência</span>
            <input type="text" value={protocolCfg.baselineName} onChange={(e) => setProtocolCfg((p) => ({ ...p, baselineName: e.target.value }))} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1.5" />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-[#52616A]">Referência de origem</span>
            <input type="text" value={protocolCfg.originReference} onChange={(e) => setProtocolCfg((p) => ({ ...p, originReference: e.target.value }))} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1.5" />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-[#52616A]">Validação externa</span>
            <input type="text" value={protocolCfg.externalSetName} onChange={(e) => setProtocolCfg((p) => ({ ...p, externalSetName: e.target.value }))} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1.5" />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-[#52616A]">Fim do período de ajuste</span>
            <input type="date" value={protocolCfg.trainEndDate} onChange={(e) => setProtocolCfg((p) => ({ ...p, trainEndDate: e.target.value }))} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1.5" />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-[#52616A]">Início do período de avaliação</span>
            <input type="date" value={protocolCfg.testStartDate} onChange={(e) => setProtocolCfg((p) => ({ ...p, testStartDate: e.target.value }))} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1.5" />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-[#52616A]">Margem mínima de benefício</span>
            <input type="number" step="0.01" value={protocolCfg.prespecifiedBenefitMargin} onChange={(e) => setProtocolCfg((p) => ({ ...p, prespecifiedBenefitMargin: Number(e.target.value) }))} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1.5 tabular-nums" />
          </label>
        </div>

        <div className="border border-[#8A4935]/30 bg-[#FBF3F2]/70 p-4 text-xs space-y-1.5">
          <div className="flex items-center gap-2 font-semibold text-[#8A4935]">
            <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Situação do protocolo: {formatEpistemicLabel(protocolVerdict.operationalStatus)} · Separação temporal:{' '}
              {protocolVerdict.leakageCheckPassed ? 'Íntegra' : 'Violada'}
            </span>
          </div>
          <p className="text-[#252A2D]">{protocolVerdict.falsifierRule}</p>
          <ul className="list-disc pl-5 text-[#8A4935] space-y-0.5">
            {protocolVerdict.issues.map((issue, idx) => (
              <li key={idx}>{issue}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* 2. Ambiente de validação estatística: separação de amostras, AUROC/AUPRC/Brier e reamostragem pareada */}
      <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-5">
        <div className="border-b border-[#D8D0C0] pb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#192E40]">
            Ambiente de validação estatística
          </span>
          <h4 className="mt-0.5 font-serif text-xl font-semibold text-[#192E40]">
            Verificação de uso indevido de informações, métricas probabilísticas (AUROC, AUPRC, Brier) e reamostragem estatística pareada
          </h4>
        </div>

        {/* Verificador de sobreposição entre partições */}
        <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-4 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-[#252A2D]">1. Verificador de sobreposição entre amostras de ajuste e avaliação</span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setTrainIdsStr('ID-01, ID-02, ID-03');
                  setValIdsStr('ID-04, ID-05');
                  setTestIdsStr('ID-06, ID-07');
                }}
                className="border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-0.5 font-mono text-[11px]"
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
                className="border border-[#8A4935]/50 bg-[#FFFEFA] px-2 py-0.5 font-mono text-[11px] text-[#8A4935]"
              >
                Simular Vazamento ID
              </button>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-4">
            <label className="text-[11px]">
              Unidade de separação
              <select value={splitUnit} onChange={(e) => setSplitUnit(e.target.value as 'pessoa' | 'instituicao' | 'tempo')} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1">
                <option value="pessoa">pessoa</option>
                <option value="instituicao">instituição</option>
                <option value="tempo">tempo</option>
              </select>
            </label>
            <label className="text-[11px]">
              IDs Treino
              <input type="text" value={trainIdsStr} onChange={(e) => setTrainIdsStr(e.target.value)} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1" />
            </label>
            <label className="text-[11px]">
              IDs Validação
              <input type="text" value={valIdsStr} onChange={(e) => setValIdsStr(e.target.value)} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1" />
            </label>
            <label className="text-[11px]">
              IDs Teste
              <input type="text" value={testIdsStr} onChange={(e) => setTestIdsStr(e.target.value)} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1" />
            </label>
          </div>
          <div className="grid gap-2 sm:grid-cols-4 font-mono text-[11px]">
            <label>Fim treino <input type="date" value={leakTrainEnd} onChange={(e) => setLeakTrainEnd(e.target.value)} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1" /></label>
            <label>Início val. <input type="date" value={leakValStart} onChange={(e) => setLeakValStart(e.target.value)} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1" /></label>
            <label>Fim val. <input type="date" value={leakValEnd} onChange={(e) => setLeakValEnd(e.target.value)} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1" /></label>
            <label>Início teste <input type="date" value={leakTestStart} onChange={(e) => setLeakTestStart(e.target.value)} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1" /></label>
          </div>

          <div className={`border p-2.5 text-xs font-mono ${splitLeakEval.leakageDetected ? 'border-[#913E35]/40 bg-[#FBF3F2] text-[#913E35]' : 'border-[#365B49]/30 bg-[#EFF5F2] text-[#365B49]'}`}>
            {splitLeakEval.messages.join(' | ')}
          </div>
        </div>

        {/* AUROC / AUPRC / Brier & Bootstrap pareado */}
        <div className="grid gap-5 lg:grid-cols-2 text-xs">
          <div className="min-w-0 border border-[#D8D0C0] bg-[#F6F3EB] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-[#192E40]">2. Suíte AUROC, AUPRC &amp; Brier</span>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" onClick={() => setValScoresStr(DEFAULT_VAL_SCORES)} className="border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-0.5 font-mono text-[11px]">
                  Exemplo c/ Empates
                </button>
                <button type="button" onClick={() => setValScoresStr(PERFECT_VAL_SCORES)} className="border border-[#365B49]/50 bg-[#FFFEFA] px-2 py-0.5 font-mono text-[11px] text-[#365B49]">
                  Previsão Perfeita (Brier=0)
                </button>
              </div>
            </div>
            <MathFormula latex={String.raw`\operatorname{Brier} = \frac{1}{N}\sum_{i=1}^N (p_i - Y_i)^2`} />
            <label className="block text-[11px]">
              Convenção AUPRC
              <select value={auprcConv} onChange={(e) => setAuprcConv(e.target.value as 'step_right' | 'trapezoid')} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1">
                <option value="step_right">Degrau à direita (Precisão média empírica)</option>
                <option value="trapezoid">Interpolação trapezoidal</option>
              </select>
            </label>
            <textarea rows={5} value={valScoresStr} onChange={(e) => setValScoresStr(e.target.value)} className="w-full border border-[#D8D0C0] bg-[#FFFEFA] p-2 font-mono text-[11px]" />
            {!valMetricsEval.ok ? (
              <div className="border border-[#913E35]/40 bg-[#FBF3F2] p-2.5 text-[#913E35]">{valMetricsEval.reason}</div>
            ) : (
              <div className="grid grid-cols-3 gap-2 border border-[#D8D0C0] bg-[#FFFEFA] p-3 font-mono tabular-nums">
                <div>
                  <span className="text-[10px] text-[#52616A] block">BRIER</span>
                  <strong className="text-sm text-[#192E40]">{valMetricsEval.value.brierScore.toFixed(6)}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-[#52616A] block">AUROC</span>
                  <strong className="text-sm">{valMetricsEval.value.auroc === null ? 'Indefinido' : valMetricsEval.value.auroc.toFixed(6)}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-[#52616A] block">AUPRC</span>
                  <strong className="text-sm">{valMetricsEval.value.auprc === null ? 'Indefinido' : valMetricsEval.value.auprc.toFixed(6)}</strong>
                </div>
              </div>
            )}
          </div>

          {/* Reamostragem estatística pareada */}
          <div className="min-w-0 border border-[#D8D0C0] bg-[#F6F3EB] p-4 space-y-3">
            <div className="font-semibold text-[#8A4935]">
              3. Reamostragem estatística pareada para diferença de risco (semente explícita)
            </div>
            <div className="grid grid-cols-4 gap-2 text-xs">
              <label className="col-span-2">
                Unidade de reamostragem
                <input type="text" value={bootUnit} onChange={(e) => setBootUnit(e.target.value)} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1" />
              </label>
              <label>
                Semente (inteiro)
                <input type="number" step={1} value={bootSeed} onChange={(e) => setBootSeed(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1" />
              </label>
              <label>
                Replicações
                <input type="number" step={50} min={50} max={5000} value={bootN} onChange={(e) => setBootN(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1" />
              </label>
            </div>
            <label className="block text-[11px]">
              Pares (unidade, risco_basal, risco_candidato, classificado_em_ambos)
              <textarea rows={4} value={bootPairsStr} onChange={(e) => setBootPairsStr(e.target.value)} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] p-2 font-mono text-[11px]" />
            </label>
            <label className="block text-[11px]">
              Nível IC
              <input type="number" step={0.01} min={0.5} max={0.99} value={bootCi} onChange={(e) => setBootCi(Number(e.target.value))} className="ml-2 w-20 border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-0.5" />
            </label>
            {!bootEval.ok ? (
              <div className="border border-[#913E35]/40 bg-[#FBF3F2] p-2.5 text-[#913E35]">{bootEval.reason}</div>
            ) : (
              <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-3 font-mono tabular-nums space-y-1 text-[11px]">
                <div className="font-semibold text-[#192E40]">
                  ΔRisco observado (cand − basal) = {bootEval.value.observedRiskDiff.toFixed(6)} · IC {(bootEval.value.ciLevel * 100).toFixed(0)}% = [{bootEval.value.ciLower.toFixed(6)}, {bootEval.value.ciUpper.toFixed(6)}]
                </div>
                <div className="text-[#52616A]">
                  Unidade: {bootEval.value.resamplingUnit} · Semente = {bootEval.value.seed} · B = {bootEval.value.replications}
                </div>
                {bootEval.value.subsetComparabilityWarning ? (
                  <p className="font-sans text-[#8A4935]">{bootEval.value.subsetComparabilityWarning}</p>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Calculadoras de Métricas Binárias e Multiclasse (F05) */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="min-w-0 border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-3">
          <h4 className="font-serif text-lg font-semibold text-[#192E40]">
            Avaliador binário de classificação (exemplo numérico)
          </h4>
          <p className="text-xs text-[#52616A]">
            Verifica precisão, sensibilidade, taxa de falso positivo, taxa de confusão C e custo ponderado; denominadores nulos retornam{' '}
            <strong>indefinido</strong>.
          </p>
          <div className="grid grid-cols-4 gap-2 text-xs">
            {[
              { lbl: 'VP', v: binTp, set: setBinTp },
              { lbl: 'FP', v: binFp, set: setBinFp },
              { lbl: 'VN', v: binTn, set: setBinTn },
              { lbl: 'FN', v: binFn, set: setBinFn },
            ].map((c) => (
              <label key={c.lbl} className="block border border-[#D8D0C0] bg-[#F6F3EB] p-2">
                <span className="text-[10px] font-semibold">{c.lbl}</span>
                <input type="number" min={0} value={c.v} onChange={(e) => c.set(Number(e.target.value))} className="mt-1 w-full border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1 font-mono text-xs" />
              </label>
            ))}
          </div>
          {!binaryEval.ok ? (
            <div className="border border-[#913E35]/40 bg-[#FBF3F2] p-3 text-xs text-[#913E35]">{binaryEval.reason}</div>
          ) : (
            <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums bg-[#F6F3EB] border border-[#D8D0C0] p-3">
              <div>Precisão: {binaryEval.value.precision === null ? 'Indefinido' : `${(binaryEval.value.precision * 100).toFixed(2)}%`}</div>
              <div>Sensibilidade: {binaryEval.value.recall === null ? 'Indefinido' : `${(binaryEval.value.recall * 100).toFixed(2)}%`}</div>
              <div>FPR: {binaryEval.value.fpr === null ? 'Indefinido' : `${(binaryEval.value.fpr * 100).toFixed(2)}%`}</div>
              <div>C=(FP+FN)/N: {(binaryEval.value.confusionC * 100).toFixed(2)}%</div>
              <div className="col-span-2 text-[#8A4935]">Custo ponderado/obs: {binaryEval.value.weightedCostPerObs.toFixed(4)}</div>
            </div>
          )}
        </div>

        <div className="min-w-0 border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-serif text-lg font-semibold text-[#192E40]">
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
                className="border border-[#365B49]/50 bg-[#F6F3EB] px-2 py-1 font-mono text-[11px] text-[#365B49]"
              >
                Diagonal Perfeita (C=0)
              </button>
              <select
                value={aggRule}
                onChange={(e) => setAggRule(e.target.value as 'macro' | 'weighted')}
                className="border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1 font-mono text-xs"
              >
                <option value="macro">Média Macro</option>
                <option value="weighted">Média Ponderada (suporte)</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs font-mono tabular-nums">
              <thead>
                <tr className="bg-[#E9E3D5]">
                  <th className="border border-[#D8D0C0] px-2 py-1 text-left">Real \ Pred</th>
                  <th className="border border-[#D8D0C0] px-2 py-1">Fenômeno</th>
                  <th className="border border-[#D8D0C0] px-2 py-1">Mediação</th>
                  <th className="border border-[#D8D0C0] px-2 py-1">Semântica</th>
                </tr>
              </thead>
              <tbody>
                {['Fenômeno (F)', 'Mediação (M)', 'Semântica/Regime'].map((lbl, r) => (
                  <tr key={lbl}>
                    <td className="border border-[#D8D0C0] px-2 py-1 font-semibold bg-[#F6F3EB]">{lbl}</td>
                    {[0, 1, 2].map((c) => (
                      <td key={c} className="border border-[#D8D0C0] p-1">
                        <input type="number" min={0} value={mcMatrix[r][c]} onChange={(e) => updateMcCell(r, c, Number(e.target.value))} className="w-full border border-[#D8D0C0] px-1.5 py-0.5 text-center" />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!mcEval.ok ? (
            <div className="border border-[#913E35]/40 bg-[#FBF3F2] p-3 text-xs text-[#913E35]">{mcEval.reason}</div>
          ) : (
            <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-3 text-xs font-mono tabular-nums space-y-1">
              <div className="font-semibold text-[#192E40]">
                Confusão Global C = {(mcEval.value.overallConfusionC * 100).toFixed(2)}% · Precisão ({aggRule === 'macro' ? 'macro' : 'ponderada'}):{' '}
                {mcEval.value.aggregatedPrecision === null ? 'Indefinido' : `${(mcEval.value.aggregatedPrecision * 100).toFixed(2)}%`} · Sensibilidade ({aggRule === 'macro' ? 'macro' : 'ponderada'}):{' '}
                {mcEval.value.aggregatedRecall === null ? 'Indefinido' : `${(mcEval.value.aggregatedRecall * 100).toFixed(2)}%`}
              </div>
              <div className="text-[11px] text-[#52616A]">
                {mcEval.value.perClass
                  .map((pc) => `${pc.className}: P=${pc.precision === null ? 'Indefinido' : (pc.precision * 100).toFixed(1) + '%'} R=${pc.recall === null ? 'Indefinido' : (pc.recall * 100).toFixed(1) + '%'}`)
                  .join(' | ')}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. Fontes externas consultadas e catálogo de referências */}
      <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-5">
        <div className="border-b border-[#D8D0C0] pb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#8A4935]">
            Documentação de referência e catálogo de endereços citados
          </span>
          <h4 className="mt-0.5 font-serif text-xl font-semibold text-[#192E40]">
            Fontes consultadas parcialmente, documentos anexos e catálogo de referências externas
          </h4>
        </div>

        {/* Quatro repositórios consultados parcialmente */}
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase text-[#192E40]">
            Quatro repositórios consultados parcialmente (referências candidatas, não certificações)
          </div>
          <div className="grid gap-3 md:grid-cols-2 text-xs">
            {FORMALIZATION_PARTIAL_REPOS_4.map((repo) => (
              <div key={repo.name} className="min-w-0 border border-[#D8D0C0] bg-[#F6F3EB] p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#252A2D]">{repo.name} ({repo.domain})</span>
                  <span className="text-[11px] border border-[#8A4935]/40 px-1.5 py-0.5 text-[#8A4935]">
                    {formatEpistemicLabel(repo.status)}
                  </span>
                </div>
                <a
                  href={sanitizeUrl(repo.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-[#192E40] hover:underline break-all"
                >
                  <span>{repo.url}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
                <p className="text-[11px] text-[#52616A]">{repo.note}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Inventário dos 6 documentos da formalização (sem hashes ou contagens de bytes) */}
        <div className="overflow-x-auto border border-[#D8D0C0]">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs">
            <caption className="border-b border-[#D8D0C0] bg-[#E9E3D5] px-3 py-2 text-left text-xs font-semibold uppercase text-[#252A2D]">
              Documentos incorporados na formalização científica ({FORMALIZATION_6_FILES_SHA256.length} arquivos de referência)
            </caption>
            <thead>
              <tr className="border-b border-[#D8D0C0] bg-[#F6F3EB] text-[#52616A]">
                <th className="px-3 py-1.5">Documento</th>
                <th className="px-3 py-1.5">Situação de consulta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D0C0] bg-[#FFFEFA]">
              {FORMALIZATION_6_FILES_SHA256.map((f) => (
                <tr key={f.filename}>
                  <td className="px-3 py-1.5 font-medium text-[#252A2D] break-words">{f.filename}</td>
                  <td className="px-3 py-1.5 text-[#252A2D]">Incorporado para consulta documental</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Catálogo pesquisável das 412 referências externas */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold uppercase text-[#192E40]">
              Catálogo das {FORMALIZATION_412_URLS.length} referências externas citadas nos documentos
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <input
                type="search"
                value={urlQuery}
                onChange={(e) => {
                  setUrlQuery(e.target.value);
                  setUrlPage(1);
                }}
                placeholder="Filtrar endereço ou documento de origem..."
                aria-label="Filtrar endereços externos citados"
                className="border border-[#D8D0C0] bg-[#F6F3EB] px-2.5 py-1 text-xs"
              />
              <select
                value={urlStatusFilter}
                onChange={(e) => {
                  setUrlStatusFilter(e.target.value as 'TODOS' | 'ABERTA_PARCIAL' | 'NÃO_ACESSADA');
                  setUrlPage(1);
                }}
                className="border border-[#D8D0C0] bg-[#FFFEFA] px-2 py-1 text-xs"
              >
                <option value="TODOS">Todas ({FORMALIZATION_412_URLS.length})</option>
                <option value="ABERTA_PARCIAL">Consultadas parcialmente (4)</option>
                <option value="NÃO_ACESSADA">Não consultadas (408)</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto border border-[#D8D0C0]">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#D8D0C0] bg-[#E9E3D5] text-[11px] font-semibold uppercase text-[#252A2D]">
                  <th className="px-3 py-1.5">#</th>
                  <th className="px-3 py-1.5">Endereço citado</th>
                  <th className="px-3 py-1.5">Situação de acesso</th>
                  <th className="px-3 py-1.5">Documento de origem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8D0C0] bg-[#FFFEFA] text-xs">
                {pagedUrls.map((entry, idx) => (
                  <tr key={entry.url}>
                    <td className="px-3 py-1.5 text-[#52616A] tabular-nums">
                      {(safeUrlPage - 1) * URLS_PAGE_SIZE + idx + 1}
                    </td>
                    <td className="px-3 py-1.5 break-all">
                      <a
                        href={sanitizeUrl(entry.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#192E40] hover:underline"
                      >
                        {entry.url}
                      </a>
                    </td>
                    <td className={`px-3 py-1.5 whitespace-nowrap font-semibold ${entry.status === 'ABERTA_PARCIAL' ? 'text-[#192E40]' : 'text-[#8A4935]'}`}>
                      {formatEpistemicLabel(entry.status)}
                    </td>
                    <td className="px-3 py-1.5 text-[#252A2D]">{entry.sources}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#52616A]">
            <span>
              Exibindo {pagedUrls.length} de {filteredUrls.length} referências · Página {safeUrlPage} de {totalUrlPages}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safeUrlPage <= 1}
                onClick={() => setUrlPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 border border-[#D8D0C0] bg-[#FFFEFA] px-2.5 py-1 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Anterior</span>
              </button>
              <button
                type="button"
                disabled={safeUrlPage >= totalUrlPages}
                onClick={() => setUrlPage((p) => Math.min(totalUrlPages, p + 1))}
                className="inline-flex items-center gap-1 border border-[#D8D0C0] bg-[#FFFEFA] px-2.5 py-1 disabled:opacity-40"
              >
                <span>Próxima</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Limites finais */}
        <div className="border border-[#8A4935]/40 bg-[#FBF3F2] p-3.5 text-xs text-[#8A4935] space-y-1">
          <div className="font-semibold uppercase">
            Limites declarados · {formatEpistemicLabel(FORMALIZATION_HEADER.operationalState)} · {formatEpistemicLabel(FORMALIZATION_HEADER.coverageState)}
          </div>
          <p>
            A varredura documental exaustiva não foi concluída e não houve conferência integral com os arquivos originais em PDF.{' '}
            <strong>Originalidade, eficácia e superioridade empírica permanecem não verificadas.</strong>
          </p>
        </div>
      </div>

      {/* 5. Bibliografia Prioritária P1–P6 & 3 Fontes Externas (Apêndice A) */}
      <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-4">
        <div className="border-b border-[#D8D0C0] pb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#192E40]">
            Apêndice A §8 · Prioridade Bibliográfica P1–P6 &amp; 3 Fontes Externas
          </span>
          <h4 className="mt-0.5 font-serif text-xl font-semibold text-[#192E40]">
            Referências Transcritas com P6 como Controle Crítico
          </h4>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {BIBLIOGRAPHY_P1_P6.map((grp) => (
            <div
              key={grp.priority}
              className={`min-w-0 border p-4 text-xs space-y-1.5 ${
                grp.isCriticalControl ? 'border-[#8A4935] bg-[#FBF3F2]/60' : 'border-[#D8D0C0] bg-[#F6F3EB]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#192E40]">
                  {grp.priority} · {grp.title}
                </span>
                {grp.isCriticalControl ? (
                  <span className="text-[10px] font-semibold text-[#8A4935] border border-[#8A4935] px-1.5 py-0.5">
                    CONTROLE CRÍTICO
                  </span>
                ) : null}
              </div>
              <ul className="list-disc pl-4 space-y-0.5 text-[#252A2D]">
                {grp.entries.map((entry) => (
                  <li key={entry}>{entry}</li>
                ))}
              </ul>
              <p className={`text-[11px] ${grp.isCriticalControl ? 'text-[#8A4935] font-semibold' : 'text-[#52616A]'}`}>
                {grp.epistemicNote}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <div className="font-mono text-xs font-semibold uppercase text-[#52616A]">
            Fontes Externas Recuperadas em Trechos (Apêndice A §8)
          </div>
          <div className="divide-y divide-[#D8D0C0] border border-[#D8D0C0] text-xs">
            {EXTERNAL_RETRIEVED_SOURCES_3.map((src) => {
              const safeHref = sanitizeUrl(src.url);
              return (
                <div key={src.id} className="p-3 bg-[#FFFEFA] flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="font-mono font-semibold text-[#252A2D]">
                      {src.id} · Escopo: {src.scope} · Âncora: {src.anchor}
                    </div>
                    <a
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-[#192E40] hover:underline break-all"
                    >
                      <span>{src.url}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                    <p className="text-[11px] text-[#52616A]">{src.limitNote}</p>
                  </div>
                  <span className="text-[10px] text-[#8A4935] border border-[#D8D0C0] px-2 py-0.5">
                    {src.accessStatus}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 6. Proveniência documental e alertas de prudência */}
      <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-4">
        <div className="border-b border-[#D8D0C0] pb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#8A4935]">
            Proveniência documental e condições para considerar a análise concluída
          </span>
          <h4 className="mt-0.5 font-serif text-xl font-semibold text-[#192E40]">
            Documentos de origem do relatório preliminar e alertas metodológicos ativos
          </h4>
        </div>

        <div className="overflow-x-auto border border-[#D8D0C0]">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#D8D0C0] bg-[#E9E3D5] text-[11px] font-semibold uppercase text-[#252A2D]">
                <th className="px-3 py-2">Documento citado</th>
                <th className="px-3 py-2">Nota sobre duplicação ou equivalência</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D0C0] bg-[#FFFEFA]">
              {APPENDIX_6_FILES_INVENTORY.map((row) => (
                <tr key={row.filename}>
                  <td className="px-3 py-2 align-top font-medium text-[#252A2D] break-words">{row.filename}</td>
                  <td className="px-3 py-2 align-top text-[#52616A]">{row.duplicateGroupNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-3 md:grid-cols-3 text-xs">
          {CLINAMEN_ISSUE_CODES.map((ic) => (
            <div key={ic.code} className="min-w-0 border border-[#8A4935]/40 bg-[#FBF3F2]/60 p-3.5 space-y-1">
              <div className="flex items-start gap-1.5 font-semibold text-[#8A4935]">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{formatIssueCodeLabel(ic.code)}</span>
              </div>
              <p className="text-[#252A2D]">{ic.meaning}</p>
            </div>
          ))}
        </div>

        <div className="border border-[#252A2D]/20 bg-[#F6F3EB] px-4 py-3 text-xs text-[#252A2D] flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#8A4935]" aria-hidden="true" />
          <div>
            <strong>Condição necessária para considerar a análise concluída:</strong> A validação empírica externa ainda
            não foi realizada; toda decisão prática ou institucional baseada nestes instrumentos exige revisão humana
            qualificada e independente.
          </div>
        </div>
      </div>

      {/* 7. Oito referências externas históricas e nota sobre leitura óptica de PDFs */}
      <div className="border border-[#D8D0C0] bg-[#FFFEFA] p-5 space-y-5">
        <div className="border-b border-[#D8D0C0] pb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#192E40]">
            Referências externas e avaliação da qualidade de transcrição
          </span>
          <h4 className="mt-0.5 font-serif text-xl font-semibold text-[#192E40]">
            Oito referências externas históricas (com separação de obras homônimas) e revisão de páginas digitalizadas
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
                  isHomonym ? 'border-[#8A4935] bg-[#FBF3F2]/40' : 'border-[#D8D0C0] bg-[#F6F3EB]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#252A2D]">{ref.id} · {ref.title}</span>
                  <span className="text-[11px] border border-[#D8D0C0] bg-[#FFFEFA] px-1.5 py-0.5 text-[#52616A]">
                    {formatEpistemicLabel(ref.verificationStatus)}
                  </span>
                </div>
                <a
                  href={safeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-[#192E40] hover:underline break-all"
                >
                  <span>{ref.url}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
                <p className="text-[#252A2D]">{ref.scopeSummary}</p>
                <p className={`text-[11px] ${isHomonym ? 'font-semibold text-[#8A4935]' : 'text-[#52616A]'}`}>
                  {ref.criticalNote}
                </p>
              </div>
            );
          })}
        </div>

        <div className="overflow-x-auto border border-[#D8D0C0]">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs">
            <caption className="border-b border-[#D8D0C0] bg-[#E9E3D5] px-3 py-2 text-left text-xs font-semibold uppercase text-[#252A2D]">
              Documentos-base preservados na consolidação metodológica ({CONSOLIDATION_CORPUS_HASHES.length} documentos)
            </caption>
            <thead>
              <tr className="border-b border-[#D8D0C0] bg-[#F6F3EB] text-[#52616A]">
                <th className="px-3 py-1.5">Documento</th>
                <th className="px-3 py-1.5">Situação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D0C0] bg-[#FFFEFA]">
              {CONSOLIDATION_CORPUS_HASHES.map((h) => (
                <tr key={h.id}>
                  <td className="px-3 py-2 font-medium text-[#252A2D] break-words">{h.name}</td>
                  <td className="px-3 py-2 text-[#252A2D]">Preservado como documento de referência</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-4 space-y-2 text-xs">
          <div className="font-semibold text-[#8A4935]">
            Verificação de leitura textual das edições digitalizadas ({PDF_EXTRACTION_AUDIT_526.totalExtractedPages} páginas avaliadas)
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {PDF_EXTRACTION_AUDIT_526.pdfs.map((pdf) => (
              <div key={pdf.title} className="border border-[#D8D0C0] bg-[#FFFEFA] p-3 space-y-1">
                <div className="font-semibold text-[#252A2D]">{pdf.title} ({pdf.pages} páginas)</div>
                <div className="text-[11px] text-[#52616A]">
                  Páginas com baixo conteúdo textual extraído: {pdf.lowCharPagesUnder50.join(', ')}
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[#52616A]">{PDF_EXTRACTION_AUDIT_526.note}</p>
        </div>
      </div>
    </div>
  );
}
