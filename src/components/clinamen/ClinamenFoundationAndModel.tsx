import { useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, Plus, RotateCcw, ShieldAlert } from 'lucide-react';
import {
  CLINAMEN_BOOK_CORRESPONDENCES,
  PHENOMENOLOGICAL_CHAIN_6,
} from '../../data/clinamenData';
import {
  CAUSAL_CHAIN_4,
  CONCEPT_DISTINCTIONS_6,
  INFORMATIONAL_CHAIN_6,
  OBS_SYMBOLS_LEGEND,
} from '../../data/clinamenFormalizationData';
import {
  applyImmutableTransform,
  evaluateAnalyticClinamen,
  simulateObservationalModel,
  validateDataRecord6Attr,
  type DataGranularity,
  type DataRecord6Attr,
  type DataTransformRecord,
} from '../../math/clinamenEngine';
import {
  CAUSAL_CANDIDATE_METHODS_CATALOG,
  DEFAULT_CONTRACT_12,
  FIVE_GOVERNANCE_LAYERS,
  type AnalyticContract12,
} from '../../data/clinamenConsolidationData';
import {
  evaluateAipwEstimator,
  evaluateCountermodels,
  evaluateIpwEstimator,
  evaluateStandardizationATE,
  evaluateTrainTestResidualsMad,
  parseAndAuditCsvTable,
  simulateTwoEquationSystem,
  type PairedObsPred,
  type PropensityRow,
  type StratumStandardizationInput,
} from '../../math/clinamenFormalizationMath';
import {
  DEFAULT_CLINAMEN_DAG,
  DEFAULT_COMPETING_HYPOTHESES,
  evaluateCompetingHypotheses,
  evaluateEditableDag,
  evaluateEValueForMetric,
  type CompetingHypothesis,
  type DagEdge,
  type ForbiddenOrAllowedEValueMetric,
} from '../../math/clinamenConsolidationMath';
import { formatScientificErrorMessage } from '../../utils/scientificPresentation';
import { EpistemicMeta } from '../EpistemicMeta';
import { MathFormula } from '../MathFormula';

interface ClinamenFoundationAndModelProps {
  onNavigateHash: (hash: string) => void;
}

const INITIAL_RECORDS: DataRecord6Attr[] = [
  {
    id: 'RAW-01',
    valor: 7156703,
    isMissing: false,
    significado: 'Procedimentos PICS registrados no ano',
    tempo: '2024 (t_e: jan–dez/2024)',
    unidade: 'procedimentos',
    proveniencia: 'Anexo documental LVCRETIVS (transcrito)',
    contexto: 'Brasil agregado · sem revalidação SIASUS',
    granularidade: 'periodo',
  },
  {
    id: 'RAW-02',
    valor: null,
    isMissing: true,
    significado: 'Usuários únicos atendidos em PICS',
    tempo: '2024',
    unidade: 'indivíduos',
    proveniencia: 'Ausente nos anexos analisados',
    contexto: 'Denominador não informado — preservado como NULL ≠ 0',
    granularidade: 'individuo',
  },
];

const CSV_PRESET_VALID = [
  'unidade_id,valor,unidade,periodo',
  'U01,120,procedimentos,2024-01',
  'U01,120,procedimentos,2024-01',
  'U02,ausente,procedimentos,2024-01',
  'U03,85,procedimentos,2024-01',
].join('\n');

const CSV_PRESET_INVALID_KEY = [
  'unidade_id,valor,unidade,periodo',
  'U01,120,procedimentos,2024-01',
  'chave_invalida,90,procedimentos,2024-01',
  'U03,NULL,procedimentos,2024-01',
].join('\n');

const CSV_PRESET_INCOMPATIBLE_UNITS = [
  'unidade_id,valor,unidade,periodo',
  'U01,120,procedimentos,2024-01',
  'U02,42,individuos,2024-01',
].join('\n');

const DEFAULT_MAD_TRAIN = 'U1, 102, 100\nU2, 98, 100\nU3, 104, 100\nU4, 96, 100\nU5, 100, 100';
const DEFAULT_MAD_EVAL = 'E1, 108, 100\nE2, 99, 100\nE3, 114, 100';
const ZERO_MAD_TRAIN = 'U1, 100, 100\nU2, 100, 100\nU3, 100, 100';
const ZERO_MAD_EVAL = 'E1, 105, 100\nE2, 98, 100';

const DEFAULT_CAUSAL_ROWS = [
  'id,a,y,e,m0,m1',
  'P1,1,12,0.50,8,12',
  'P2,1,10,0.40,7,11',
  'P3,0,7,0.35,7,11',
  'P4,0,6,0.25,6,10',
  'P5,1,14,0.65,9,13',
  'P6,0,8,0.55,8,12',
].join('\n');

const EXTREME_E_CAUSAL_ROWS = [
  'id,a,y,e,m0,m1',
  'P1,1,12,1.00,8,12',
  'P2,0,7,0.00,7,11',
].join('\n');

function parseObsPredLines(raw: string): { pairs: PairedObsPred[]; error: string | null } {
  const lines = raw
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return { pairs: [], error: 'Informe ao menos um par "rótulo, observado, esperado".' };
  const pairs: PairedObsPred[] = [];
  for (let i = 0; i < lines.length; i++) {
    const parts = lines[i].split(/[;,\t]+/).map((p) => p.trim());
    if (parts.length < 3) {
      return { pairs: [], error: `Linha ${i + 1}: formato esperado "rótulo, observado, esperado".` };
    }
    const observed = Number(parts[1]);
    const expected = Number(parts[2]);
    pairs.push({ label: parts[0], observed, expected });
  }
  return { pairs, error: null };
}

function parsePropensityCsv(raw: string): { rows: PropensityRow[]; error: string | null } {
  const lines = raw
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return { rows: [], error: 'Informe cabeçalho e ao menos uma observação.' };
  const rows: PropensityRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(/[;,\t]+/).map((p) => p.trim());
    if (parts.length < 6) {
      return { rows: [], error: `Linha ${i + 1}: esperado id,a,y,e,m0,m1.` };
    }
    rows.push({
      id: parts[0],
      a: Number(parts[1]),
      y: Number(parts[2]),
      e: Number(parts[3]),
      m0: Number(parts[4]),
      m1: Number(parts[5]),
    });
  }
  return { rows, error: null };
}

export function ClinamenFoundationAndModel({ onNavigateHash }: ClinamenFoundationAndModelProps) {
  const [selectedChainId, setSelectedChainId] = useState<string>('fenomeno');

  // F02 / Parte II §6 — Contrato Analítico de 12 Atributos + Privacidade/Acesso
  const [analyticContract12, setAnalyticContract12] = useState<AnalyticContract12>(DEFAULT_CONTRACT_12);

  // F02 — Importador CSV/Tabela
  const [csvText, setCsvText] = useState(CSV_PRESET_VALID);
  const [entityKeyCol, setEntityKeyCol] = useState('unidade_id');
  const [valueCol, setValueCol] = useState('valor');
  const [unitCol, setUnitCol] = useState('unidade');
  const [periodCol, setPeriodCol] = useState('periodo');
  const [keyMarkedValid, setKeyMarkedValid] = useState(true);

  const csvAudit = useMemo(
    () =>
      parseAndAuditCsvTable(
        csvText,
        { entityKeyCol, valueCol, unitCol, periodCol },
        { keyMarkedValid }
      ),
    [csvText, entityKeyCol, valueCol, unitCol, periodCol, keyMarkedValid]
  );

  // Registro estruturado da cadeia observacional + contrato d=(v,s,t,u,p,c)
  const [obsProtocol, setObsProtocol] = useState({
    fenomeno: 'Utilização efetiva de Práticas Integrativas na rede básica',
    manifestacao: 'Atendimentos realizados por equipes habilitadas',
    instrumento: 'Prontuário eletrônico / SIASUS v2024 (regra de digitação vigente)',
    regraCaptura: 'Contagem por código de procedimento (1 pessoa pode gerar N registros)',
    registro: 'Tabela anual agregada 2022–2024 sem vínculo de CPF/CNS único',
    transformacao: 'Cálculo de taxa acumulada (P_2024 / P_2022 − 1) × 100',
    inferencia: 'Aumento descritivo de +70,26622063011823% nos registros administrativos',
    conclusao: 'INSUFICIENTE para afirmar eficácia clínica ou aumento de usuários únicos',
  });

  const [rawRecords, setRawRecords] = useState<DataRecord6Attr[]>(INITIAL_RECORDS);
  const [transforms, setTransforms] = useState<DataTransformRecord[]>(() => {
    const t0 = applyImmutableTransform(INITIAL_RECORDS[0], 'normalizar_milhares', 'v1', 0.001, '2026-12-18T11:00:00Z');
    const t1 = applyImmutableTransform(INITIAL_RECORDS[1], 'normalizar_milhares', 'v1', 0.001, '2026-12-18T11:00:00Z');
    return [t0, t1].filter((r): r is { ok: true; value: DataTransformRecord } => r.ok).map((r) => r.value);
  });

  // Novo registro d=(v,s,t,u,p,c)
  const [newId, setNewId] = useState('RAW-03');
  const [newValStr, setNewValStr] = useState('142');
  const [newSignificado, setNewSignificado] = useState('Atendimentos mensais UBS piloto');
  const [newTempo, setNewTempo] = useState('2024-05');
  const [newUnidade, setNewUnidade] = useState('atendimentos');
  const [newProveniencia, setNewProveniencia] = useState('Planilha local simulada');
  const [newContexto, setNewContexto] = useState('Unidade A · pré-reclassificação');
  const [newGran, setNewGran] = useState<DataGranularity>('unidade');
  const [scaleFactor, setScaleFactor] = useState(1);
  const [recordError, setRecordError] = useState<string | null>(null);

  // Simulador X_t = M_t(F_t) + ε_t (estritamente sintético)
  const [fSeriesStr, setFSeriesStr] = useState('10, 10, 11, 10, 12, 11');
  const [gain, setGain] = useState(1.2);
  const [offset, setOffset] = useState(3);
  const [lagSteps, setLagSteps] = useState(1);
  const [censorFloor, setCensorFloor] = useState<string>('14');
  const [noiseStr, setNoiseStr] = useState('0.2, -0.4, 0.5, -0.1, 0.3, -0.2');

  const simResult = useMemo(() => {
    const fArr = fSeriesStr.split(/[\s,;]+/).filter(Boolean).map(Number);
    const nArr = noiseStr.split(/[\s,;]+/).filter(Boolean).map(Number);
    const floorVal = censorFloor.trim() === '' ? null : Number(censorFloor);
    return simulateObservationalModel({
      phenomenonSeries: fArr,
      gain,
      offset,
      lagSteps,
      censorFloor: floorVal,
      noiseSeries: nArr,
    });
  }, [fSeriesStr, gain, offset, lagSteps, censorFloor, noiseStr]);

  // F03 — Sistema Acoplado de Duas Equações (F_{t+1}, X_t)
  const [twoEqGainBase, setTwoEqGainBase] = useState(1.0);
  const [twoEqGainInt, setTwoEqGainInt] = useState(1.5);
  const [twoEqOffsetInt, setTwoEqOffsetInt] = useState(2.0);
  const twoEqEval = useMemo(
    () =>
      simulateTwoEquationSystem({
        f0: 10,
        exposureA: [0, 1, 1, 0, 1],
        covariateZ: [1, 1, 2, 1, 2],
        latentU: [0.5, 0.4, 0.6, 0.3, 0.5],
        processNoiseEta: [0.1, -0.2, 0.1, 0.0, 0.2],
        obsNoiseEps: [0.05, -0.05, 0.1, -0.1, 0.0],
        alphaF: 0.75,
        betaA: 2.0,
        gammaZ: 0.5,
        deltaU: 0.4,
        gainM: twoEqGainBase,
        offsetM: 0,
        gainMIntervened: twoEqGainInt,
        offsetMIntervened: twoEqOffsetInt,
      }),
    [twoEqGainBase, twoEqGainInt, twoEqOffsetInt]
  );

  // F03 — Bancada Treino/Avaliação de Resíduos & MAD
  const [madTrainText, setMadTrainText] = useState(DEFAULT_MAD_TRAIN);
  const [madEvalText, setMadEvalText] = useState(DEFAULT_MAD_EVAL);
  const [madUnit, setMadUnit] = useState('procedimentos/mês');
  const [madRefDesc, setMadRefDesc] = useState('Mediana histórica congelada exclusivamente no treino');

  const madEval = useMemo(() => {
    const tr = parseObsPredLines(madTrainText);
    if (tr.error) return { ok: false as const, code: 'PARSE_TRAIN', reason: tr.error };
    const ev = parseObsPredLines(madEvalText);
    if (ev.error) return { ok: false as const, code: 'PARSE_EVAL', reason: ev.error };
    return evaluateTrainTestResidualsMad({
      trainPairs: tr.pairs,
      evalPairs: ev.pairs,
      unit: madUnit,
      referenceDesc: madRefDesc,
    });
  }, [madTrainText, madEvalText, madUnit, madRefDesc]);

  // Clinamen analítico δ = observado − esperado
  const [deltaObs, setDeltaObs] = useState('7156703');
  const [deltaExp, setDeltaExp] = useState('5795791');
  const [deltaRef, setDeltaRef] = useState('Ano anterior (2023 transcrito)');
  const [deltaUnit, setDeltaUnit] = useState('procedimentos PICS / ano');
  const [deltaPeriod, setDeltaPeriod] = useState('2024 vs 2023');
  const [deltaMethod, setDeltaMethod] = useState('Diferença direta frente ao período prévio');

  const deltaCalc = useMemo(() => {
    const obs = deltaObs.trim() === '' ? null : Number(deltaObs);
    const exp = deltaExp.trim() === '' ? null : Number(deltaExp);
    return evaluateAnalyticClinamen({
      observed: obs,
      expected: exp,
      referenceLabel: deltaRef,
      unit: deltaUnit,
      period: deltaPeriod,
      estimationMethod: deltaMethod,
    });
  }, [deltaObs, deltaExp, deltaRef, deltaUnit, deltaPeriod, deltaMethod]);

  // F04 — Padronização, IPW, AIPW, Contramodelos & E-value
  const [causalTab, setCausalTab] = useState<'std' | 'ipw' | 'aipw' | 'counter_e'>('std');
  const [stdStrata, setStdStrata] = useState<StratumStandardizationInput[]>([
    { stratum: 'Z = 0 (Baixo risco)', meanY1: 12.0, meanY0: 8.0, pZ: 0.6, n1: 30, n0: 45 },
    { stratum: 'Z = 1 (Alto risco)', meanY1: 18.0, meanY0: 11.0, pZ: 0.4, n1: 40, n0: 20 },
  ]);
  const stdEval = useMemo(() => evaluateStandardizationATE(stdStrata), [stdStrata]);

  const [propCsv, setPropCsv] = useState(DEFAULT_CAUSAL_ROWS);
  const [propOrigin, setPropOrigin] = useState('Modelo logístico congelado no treino (Z observado)');
  const ipwEval = useMemo(() => {
    const parsed = parsePropensityCsv(propCsv);
    if (parsed.error) return { ok: false as const, code: 'PARSE_ERROR', reason: parsed.error };
    return evaluateIpwEstimator(parsed.rows, propOrigin);
  }, [propCsv, propOrigin]);
  const aipwEval = useMemo(() => {
    const parsed = parsePropensityCsv(propCsv);
    if (parsed.error) return { ok: false as const, code: 'PARSE_ERROR', reason: parsed.error };
    return evaluateAipwEstimator(parsed.rows, propOrigin);
  }, [propCsv, propOrigin]);

  const [cmP, setCmP] = useState(0.5);
  const [rrInput, setRrInput] = useState(2);
  const [eValueMetricType, setEValueMetricType] = useState<ForbiddenOrAllowedEValueMetric>('RR');
  const cmEval = useMemo(() => evaluateCountermodels(cmP), [cmP]);
  const eValEval = useMemo(
    () => evaluateEValueForMetric(rrInput, eValueMetricType),
    [rrInput, eValueMetricType]
  );

  // Parte II §4 & §7.2–7.3 — Hipóteses Concorrentes H_E & DAG Causal Editável {A, Y, Z, U, M, K}
  const [hypotheses, setHypotheses] = useState<CompetingHypothesis[]>(DEFAULT_COMPETING_HYPOTHESES);
  const [newHypTitle, setNewHypTitle] = useState('');
  const [newHypPro, setNewHypPro] = useState('');
  const [newHypTest, setNewHypTest] = useState('');
  const hypothesesEval = useMemo(() => evaluateCompetingHypotheses(hypotheses), [hypotheses]);

  const [dagEdges, setDagEdges] = useState<DagEdge[]>(DEFAULT_CLINAMEN_DAG.edges);
  const [dagAdjustmentIds, setDagAdjustmentIds] = useState<string[]>(['Z']);
  const [dagEstimand, setDagEstimand] = useState<'ATE_TOTAL' | 'EFEITO_DIRETO'>('ATE_TOTAL');
  const [newEdgeFrom, setNewEdgeFrom] = useState<string>('Z');
  const [newEdgeTo, setNewEdgeTo] = useState<string>('M');
  const dagEval = useMemo(
    () => evaluateEditableDag(DEFAULT_CLINAMEN_DAG.nodes, dagEdges, dagAdjustmentIds, dagEstimand),
    [dagEdges, dagAdjustmentIds, dagEstimand]
  );

  const handleAddHypothesis = () => {
    const title = newHypTitle.trim();
    if (!title) return;
    setHypotheses((prev) => [
      ...prev,
      {
        id: `H${prev.length + 1}`,
        title,
        proEvidence: newHypPro.trim() || 'Evidência preliminar declarada pelo investigador.',
        conEvidence: 'Pendente de teste discriminante sob desenho empírico controlado.',
        discriminatingTest: newHypTest.trim() || 'Comparação controlada com desfecho negativo.',
        status: 'INDETERMINADA',
      },
    ]);
    setNewHypTitle('');
    setNewHypPro('');
    setNewHypTest('');
  };

  const toggleDagAdjustment = (id: string) => {
    setDagAdjustmentIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleAddDagEdge = () => {
    if (newEdgeFrom === newEdgeTo) return;
    setDagEdges((prev) => {
      if (prev.some((e) => e.from === newEdgeFrom && e.to === newEdgeTo)) return prev;
      return [...prev, { from: newEdgeFrom, to: newEdgeTo }];
    });
  };

  const activeChainNode =
    PHENOMENOLOGICAL_CHAIN_6.find((n) => n.id === selectedChainId) ?? PHENOMENOLOGICAL_CHAIN_6[0];

  const handleAddRecord = () => {
    const parsedVal = newValStr.trim() === '' || newValStr.trim().toUpperCase() === 'NULL' ? null : Number(newValStr);
    if (newValStr.trim() !== '' && newValStr.trim().toUpperCase() !== 'NULL' && !Number.isFinite(parsedVal)) {
      setRecordError('Valor inválido: informe número finito ou deixe vazio/NULL para ausente.');
      return;
    }
    const validated = validateDataRecord6Attr({
      id: newId,
      valor: parsedVal,
      significado: newSignificado,
      tempo: newTempo,
      unidade: newUnidade,
      proveniencia: newProveniencia,
      contexto: newContexto,
      granularidade: newGran,
    });
    if (!validated.ok) {
      setRecordError(validated.reason);
      return;
    }
    const tr = applyImmutableTransform(validated.value, `escala_${scaleFactor}`, `v${transforms.length + 1}`, scaleFactor);
    if (!tr.ok) {
      setRecordError(tr.reason);
      return;
    }
    setRecordError(null);
    setRawRecords((prev) => [...prev, validated.value]);
    setTransforms((prev) => [...prev, tr.value]);
    setNewId(`RAW-0${rawRecords.length + 2}`);
  };

  const resetSim = () => {
    setFSeriesStr('10, 10, 11, 10, 12, 11');
    setGain(1.2);
    setOffset(3);
    setLagSteps(1);
    setCensorFloor('14');
    setNoiseStr('0.2, -0.4, 0.5, -0.1, 0.3, -0.2');
  };

  return (
    <div className="space-y-8">
      {/* 1. Fundamento filosófico (6 livros) & F01: Cadeia Causal vs Informacional + 6 Distinções */}
      <section className="border border-[#e2ddd3] bg-white p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2ddd3] pb-3">
          <div>
            <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
              F01 · Fundamentos e Nexos: Seis Livros, Cadeia Causal vs. Informacional e Taxonomia
            </h3>
            <p className="mt-1 text-xs text-[#57534e]">
              Separação rigorosa contra anacronismo: analogias contemporâneas inspiradas em Lucrécio, <strong>sem atribuir estatística moderna ao autor antigo</strong>.
            </p>
          </div>
          <EpistemicMeta state="OBSERVADO" genealogy="Formalização §1 · Apêndice A §3" />
        </div>

        {/* Cadeia Causal vs Informacional */}
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="border border-[#1e3a5f]/30 bg-[#fbf9f5] p-4 space-y-3">
            <div className="font-mono text-xs font-semibold uppercase text-[#1e3a5f]">
              1. Cadeia Causal (4 Elos Geradores)
            </div>
            <div className="grid gap-2 sm:grid-cols-2 text-xs">
              {CAUSAL_CHAIN_4.map((item) => (
                <div key={item.order} className="border border-[#e2ddd3] bg-white p-2.5">
                  <div className="font-mono font-semibold text-[#1e3a5f]">
                    {item.order}. {item.label}
                  </div>
                  <p className="mt-1 text-[#292524]">{item.role}</p>
                  <p className="mt-1 text-[11px] text-[#57534e]">{item.interventionEffect}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-[#8c3b19]/30 bg-[#fbf9f5] p-4 space-y-3">
            <div className="font-mono text-xs font-semibold uppercase text-[#8c3b19]">
              2. Cadeia Informacional (6 Elos de Medição e Leitura)
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 text-xs">
              {INFORMATIONAL_CHAIN_6.map((item) => (
                <div key={item.order} className="border border-[#e2ddd3] bg-white p-2.5">
                  <div className="font-mono font-semibold text-[#8c3b19]">
                    {item.order}. {item.label}
                  </div>
                  <p className="mt-1 text-[#292524]">{item.role}</p>
                  <p className="mt-1 text-[11px] text-[#57534e]">{item.interventionEffect}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 6 Distinções Conceituais (§1) */}
        <div className="space-y-2">
          <div className="font-mono text-xs font-semibold uppercase text-[#57534e]">
            Distinções Conceituais Obrigatórias (§1): Dado, Entidade, Desvio, Anomalia, Erro e Confundimento
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            {CONCEPT_DISTINCTIONS_6.map((cd) => (
              <div key={cd.term} className="border border-[#e2ddd3] bg-[#faf7f1] p-3">
                <div className="font-mono font-semibold text-[#1c1917]">{cd.term}</div>
                <p className="mt-1 text-[#292524]">{cd.definition}</p>
                <p className="mt-1 text-[11px] text-[#8c3b19]">{cd.mustNotConfuseWith}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto border border-[#e2ddd3]">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono uppercase text-[#1c1917]">
                <th className="px-3 py-2">Livro</th>
                <th className="px-3 py-2">Núcleo Temático</th>
                <th className="px-3 py-2">Analogia Contemporânea</th>
                <th className="px-3 py-2">Limite Anti-Anacronismo</th>
                <th className="px-3 py-2">Navegação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3]">
              {CLINAMEN_BOOK_CORRESPONDENCES.map((row) => (
                <tr key={row.book} className="hover:bg-[#fbf9f5]">
                  <td className="px-3 py-2 font-serif text-sm font-semibold text-[#8c3b19]">Livro {row.book}</td>
                  <td className="px-3 py-2 font-medium text-[#1c1917]">{row.lucretianTheme}</td>
                  <td className="px-3 py-2 font-mono font-semibold text-[#1e3a5f]">{row.proposedCorrespondence}</td>
                  <td className="px-3 py-2 text-[#44403c]">{row.analogyBoundary}</td>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => onNavigateHash(row.appTargetHash)}
                      className="font-mono text-[11px] text-[#1e3a5f] underline underline-offset-2 hover:text-[#8c3b19] whitespace-nowrap"
                    >
                      Abrir {row.appTargetHash}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Diagrama navegável de 6 elos & Registro fenomenológico estruturado */}
      <section className="border border-[#e2ddd3] bg-white p-5 space-y-4">
        <div className="border-b border-[#e2ddd3] pb-3">
          <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
            Cadeia Fenomenológica Navegável &amp; Registro Estruturado de Mediação
          </h3>
          <p className="mt-1 text-xs text-[#57534e]">
            Um desvio no registro não implica desvio no fenômeno. Selecione cada elo para inspecionar os riscos de confusão.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Cadeia fenomenológica em 6 elos">
          {PHENOMENOLOGICAL_CHAIN_6.map((node, idx) => {
            const active = node.id === activeChainNode.id;
            return (
              <div key={node.id} className="flex items-center gap-1.5">
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedChainId(node.id)}
                  className={`border px-3 py-1.5 font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#1e3a5f] bg-[#1e3a5f] font-semibold text-white'
                      : 'border-[#d6d0c4] bg-[#faf7f1] text-[#1c1917] hover:border-[#8c3b19]'
                  }`}
                >
                  {node.order}. {node.label}
                </button>
                {idx < PHENOMENOLOGICAL_CHAIN_6.length - 1 ? (
                  <ArrowRight className="h-3.5 w-3.5 text-[#78716c]" aria-hidden="true" />
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="grid gap-4 border border-[#e2ddd3] bg-[#faf7f1] p-4 md:grid-cols-3 text-xs">
          <div>
            <div className="font-mono text-[11px] font-semibold uppercase text-[#1e3a5f]">Função do Elo</div>
            <p className="mt-1 text-[#1c1917]">{activeChainNode.role}</p>
          </div>
          <div>
            <div className="font-mono text-[11px] font-semibold uppercase text-[#8c3b19]">Risco de Confusão</div>
            <p className="mt-1 text-[#292524]">{activeChainNode.confusionRisk}</p>
          </div>
          <div>
            <div className="font-mono text-[11px] font-semibold uppercase text-[#166534]">Artefato Exigido</div>
            <p className="mt-1 text-[#292524]">{activeChainNode.artifactProduced}</p>
          </div>
        </div>

        <div className="grid gap-3 pt-2 text-xs sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              ['fenomeno', '1. Fenômeno'],
              ['manifestacao', '2. Manifestação observada'],
              ['instrumento', '3. Instrumento e versão'],
              ['regraCaptura', '4. Regra de captura'],
              ['registro', '5. Registro bruto'],
              ['transformacao', '6. Transformação derivada'],
              ['inferencia', '7. Inferência'],
              ['conclusao', '8. Conclusão calibrada'],
            ] as const
          ).map(([field, label]) => (
            <label key={field} className="block font-medium text-[#1c1917]">
              {label}
              <textarea
                rows={2}
                value={obsProtocol[field]}
                onChange={(e) => setObsProtocol((prev) => ({ ...prev, [field]: e.target.value }))}
                className="mt-1 w-full border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1.5 text-xs text-[#1c1917]"
              />
            </label>
          ))}
        </div>
      </section>

      {/* 3. F02 / Parte II §6 — Contrato Analítico de 12 Atributos, 5 Camadas & Importador CSV Auditável */}
      <section className="border border-[#e2ddd3] bg-white p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2ddd3] pb-3">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
              F02 · Parte II §6 · 5 Camadas de Governança, Contrato de 12 Atributos &amp; Auditoria CSV
            </span>
            <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
              Contrato Analítico de 12 Atributos &amp; Importador CSV/Tabela com Mapeamento Explícito
            </h3>
          </div>
          <EpistemicMeta state="CALCULADO" genealogy="Verificação de qualidade de tabela de dados" />
        </div>

        {/* 5 Camadas de Governança */}
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5 text-[11px]">
          {FIVE_GOVERNANCE_LAYERS.map((g) => (
            <div key={g.layer} className="border border-[#e2ddd3] bg-[#fbf9f5] p-2.5 flex flex-col justify-between gap-1.5">
              <div>
                <div className="font-semibold text-[#1e3a5f]">{g.layer}</div>
                <p className="mt-1 text-[#292524]">{g.attributes}</p>
              </div>
              <p className="border-t border-[#e2ddd3] pt-1 text-[#8c3b19] font-medium">{g.blockRule}</p>
            </div>
          ))}
        </div>

        {/* Contrato de 12 atributos + verificações de governança */}
        <div className="space-y-3 border border-[#e2ddd3] bg-[#faf7f1] p-4 text-xs">
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ['objeto', '1. Objeto'],
                ['finalidade', '2. Finalidade'],
                ['populacao', '3. População'],
                ['unidade', '4. Unidade'],
                ['granularidade', '5. Granularidade'],
                ['periodo', '6. Período'],
                ['comparador', '7. Comparador'],
                ['exposicao', '8. Exposição'],
                ['resultado', '9. Resultado'],
                ['estimando', '10. Estimando'],
                ['criterioAnomalia', '11. Critério de anomalia'],
                ['criterioParada', '12. Critério de parada'],
              ] as const
            ).map(([k, lbl]) => (
              <label key={k} className="block font-medium text-[#1c1917]">
                {lbl}
                <input
                  type="text"
                  value={analyticContract12[k]}
                  onChange={(e) => setAnalyticContract12((p) => ({ ...p, [k]: e.target.value }))}
                  className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 text-xs"
                />
              </label>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-4 border-t border-[#e2ddd3] pt-2.5 text-xs">
            <label className="inline-flex items-center gap-2 text-[#1c1917]">
              <input
                type="checkbox"
                checked={analyticContract12.privacidadeMinimizacao}
                onChange={(e) =>
                  setAnalyticContract12((p) => ({ ...p, privacidadeMinimizacao: e.target.checked }))
                }
              />
              <span>Minimização e privacidade verificadas (sem exposição de dados pessoais identificáveis)</span>
            </label>
            <label className="inline-flex items-center gap-2 text-[#1c1917]">
              <input
                type="checkbox"
                checked={analyticContract12.controleAcessoAuditado}
                onChange={(e) =>
                  setAnalyticContract12((p) => ({ ...p, controleAcessoAuditado: e.target.checked }))
                }
              />
              <span>Controle de acesso verificado (integridade do arquivo não equivale a verdade empírica)</span>
            </label>
          </div>
        </div>

        {/* Importador CSV */}
        <div className="grid gap-4 lg:grid-cols-12 text-xs">
          <div className="min-w-0 lg:col-span-5 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setCsvText(CSV_PRESET_VALID);
                  setKeyMarkedValid(true);
                }}
                className="border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1 font-mono text-[11px] hover:border-[#1e3a5f]"
              >
                Caso Duplicado + Ausente
              </button>
              <button
                type="button"
                onClick={() => {
                  setCsvText(CSV_PRESET_INVALID_KEY);
                  setKeyMarkedValid(true);
                }}
                className="border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1 font-mono text-[11px] hover:border-[#8c3b19]"
              >
                Chave Inválida (Bloqueio)
              </button>
              <button
                type="button"
                onClick={() => setCsvText('unidade_id,valor,unidade,periodo')}
                className="border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1 font-mono text-[11px] hover:border-[#8c3b19]"
              >
                Tabela N = 0
              </button>
              <button
                type="button"
                onClick={() => {
                  setCsvText(CSV_PRESET_INCOMPATIBLE_UNITS);
                  setKeyMarkedValid(true);
                }}
                className="border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1 font-mono text-[11px] hover:border-[#8c3b19]"
              >
                Unidades Incompatíveis
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="font-mono text-[11px]">
                Coluna chave entidade
                <input type="text" value={entityKeyCol} onChange={(e) => setEntityKeyCol(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" />
              </label>
              <label className="font-mono text-[11px]">
                Coluna valor
                <input type="text" value={valueCol} onChange={(e) => setValueCol(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" />
              </label>
              <label className="font-mono text-[11px]">
                Coluna unidade
                <input type="text" value={unitCol} onChange={(e) => setUnitCol(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" />
              </label>
              <label className="font-mono text-[11px]">
                Coluna período
                <input type="text" value={periodCol} onChange={(e) => setPeriodCol(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" />
              </label>
            </div>

            <label className="inline-flex items-center gap-2 font-mono text-[11px]">
              <input
                type="checkbox"
                checked={keyMarkedValid}
                onChange={(e) => setKeyMarkedValid(e.target.checked)}
              />
              <span>Chave de entidade homologada pelo domínio</span>
            </label>

            <textarea
              rows={5}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              aria-label="Entrada CSV para auditoria de qualidade"
              className="w-full border border-[#d6d0c4] bg-[#fbf9f5] p-2 font-mono text-xs"
            />
          </div>

          <div className="min-w-0 lg:col-span-7 space-y-3">
            {!csvAudit.ok ? (
              <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-4 text-xs text-[#b91c1c] flex items-start gap-2">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-mono font-semibold">Auditoria bloqueada ({csvAudit.code})</div>
                  <p className="mt-1">{csvAudit.reason}</p>
                </div>
              </div>
            ) : (
              <>
                <div className="grid gap-2 sm:grid-cols-4 tabular-nums">
                  <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-2.5">
                    <div className="font-mono text-[10px] uppercase text-[#57534e]">Registros (N)</div>
                    <div className="font-mono text-base font-semibold text-[#1c1917]">{csvAudit.value.nTotal}</div>
                  </div>
                  <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-2.5">
                    <div className="font-mono text-[10px] uppercase text-[#57534e]">Ausência (≠ 0)</div>
                    <div className="font-mono text-base font-semibold text-[#8c3b19]">
                      {(csvAudit.value.missingRateValue * 100).toFixed(1)}% ({csvAudit.value.missingCountValue}/{csvAudit.value.nTotal})
                    </div>
                  </div>
                  <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-2.5">
                    <div className="font-mono text-[10px] uppercase text-[#57534e]">Duplicação</div>
                    <div className="font-mono text-sm font-semibold text-[#1e3a5f]">
                      {csvAudit.value.duplicationRate === null
                        ? 'Bloqueado (chave inválida)'
                        : `${(csvAudit.value.duplicationRate * 100).toFixed(1)}%`}
                    </div>
                  </div>
                  <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-2.5">
                    <div className="font-mono text-[10px] uppercase text-[#57534e]">Comparabilidade</div>
                    <div className={`font-mono text-sm font-semibold ${csvAudit.value.unitsComparable ? 'text-[#166534]' : 'text-[#b91c1c]'}`}>
                      {csvAudit.value.unitsComparable ? `OK (${csvAudit.value.unitsFound.join(', ') || 's/u'})` : `BLOQUEADA (${csvAudit.value.unitsFound.length} unidades)`}
                    </div>
                  </div>
                </div>

                <p className="border border-[#e2ddd3] bg-[#faf7f1] px-3 py-2 text-[11px] text-[#44403c]">
                  <strong>Regra de duplicação:</strong> {csvAudit.value.duplicationReason}
                  {!csvAudit.value.unitsComparable
                    ? ' Soma agregada bloqueada por unidades incompatíveis.'
                    : ` Soma sobre valores válidos presentes: ${csvAudit.value.aggregateSumIfComparable?.toLocaleString('pt-BR')}.`}
                </p>

                {csvAudit.value.conflicts.length > 0 ? (
                  <div className="border border-[#8c3b19]/30 bg-[#fef2f2] p-2.5 text-[11px] text-[#8c3b19]">
                    <strong>Conflitos preservados nos dados originais:</strong> {csvAudit.value.conflicts.join(' · ')}
                  </div>
                ) : null}

                <div className="overflow-x-auto border border-[#e2ddd3]">
                  <table className="w-full border-collapse text-left text-[11px] tabular-nums">
                    <thead>
                      <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono">
                        <th className="px-2 py-1.5">Linha</th>
                        <th className="px-2 py-1.5">Chave</th>
                        <th className="px-2 py-1.5 text-right">Valor original</th>
                        <th className="px-2 py-1.5">Unidade · Período</th>
                        <th className="px-2 py-1.5">Conflito</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e2ddd3] bg-white">
                      {csvAudit.value.rows.map((r) => (
                        <tr key={r.rowIndex}>
                          <td className="px-2 py-1 font-mono">#{r.rowIndex}</td>
                          <td className={`px-2 py-1 font-mono ${r.keyValid ? 'text-[#1c1917]' : 'text-[#b91c1c] font-semibold'}`}>
                            {r.entityKey || '(vazio)'}
                          </td>
                          <td className="px-2 py-1 text-right font-mono">
                            {r.isMissing ? <span className="text-[#8c3b19]">Ausente</span> : r.value}
                          </td>
                          <td className="px-2 py-1 font-mono">{r.unit} · {r.period}</td>
                          <td className="px-2 py-1 text-[#8c3b19]">{r.conflictNote ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 4. Contrato de Dado d=(v,s,t,u,p,c), NULL != 0 e RAW vs Transformações */}
      <section className="border border-[#e2ddd3] bg-white p-5 space-y-4">
        <div className="border-b border-[#e2ddd3] pb-3">
          <h3 className="font-serif text-2xl font-semibold text-[#1c1917]">
            Contrato de Dado Elementar <span className="font-mono text-lg">d = (valor, significado, tempo, unidade, proveniência, contexto)</span>
          </h3>
          <p className="mt-1 text-xs text-[#57534e]">
            Separa registros originais imutáveis de transformações derivadas versionadas e preserva valores ausentes (dado ausente nunca equivale a zero).
          </p>
        </div>

        <div className="grid gap-3 border border-[#e2ddd3] bg-[#faf7f1] p-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <label className="font-medium">
            Identificador do registro
            <input type="text" value={newId} onChange={(e) => setNewId(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 font-mono" />
          </label>
          <label className="font-medium">
            Valor (deixe em branco para dado ausente)
            <input type="text" value={newValStr} onChange={(e) => setNewValStr(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 font-mono" />
          </label>
          <label className="font-medium">
            Significado
            <input type="text" value={newSignificado} onChange={(e) => setNewSignificado(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
          </label>
          <label className="font-medium">
            Tempo
            <input type="text" value={newTempo} onChange={(e) => setNewTempo(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 font-mono" />
          </label>
          <label className="font-medium">
            Unidade
            <input type="text" value={newUnidade} onChange={(e) => setNewUnidade(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
          </label>
          <label className="font-medium">
            Proveniência
            <input type="text" value={newProveniencia} onChange={(e) => setNewProveniencia(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
          </label>
          <label className="font-medium">
            Contexto
            <input type="text" value={newContexto} onChange={(e) => setNewContexto(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="font-medium">
              Granularidade
              <select value={newGran} onChange={(e) => setNewGran(e.target.value as DataGranularity)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 font-mono">
                <option value="linha">linha</option>
                <option value="evento">evento</option>
                <option value="individuo">indivíduo</option>
                <option value="unidade">unidade</option>
                <option value="periodo">período</option>
              </select>
            </label>
            <label className="font-medium">
              Escala deriv.
              <input type="number" step={0.1} value={scaleFactor} onChange={(e) => setScaleFactor(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1 font-mono" />
            </label>
          </div>
          <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={handleAddRecord}
              className="inline-flex items-center gap-1.5 border border-[#1e3a5f] bg-[#1e3a5f] px-3 py-1.5 font-mono text-xs text-white hover:bg-[#162d4b]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Registrar Dado Bruto Imutável &amp; Gerar Transformação</span>
            </button>
            {recordError ? (
              <span className="font-mono text-xs font-semibold text-[#b91c1c]">{recordError}</span>
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="overflow-x-auto border border-[#e2ddd3]">
            <table className="w-full border-collapse text-left text-xs tabular-nums">
              <caption className="border-b border-[#e2ddd3] bg-[#f3efe7] px-3 py-2 text-left text-xs font-semibold text-[#1c1917]">
                Dados originais imutáveis ({rawRecords.length} registros)
              </caption>
              <thead>
                <tr className="border-b border-[#e2ddd3] font-mono text-[#57534e]">
                  <th className="px-2.5 py-1.5">ID · Gran.</th>
                  <th className="px-2.5 py-1.5 text-right">Valor</th>
                  <th className="px-2.5 py-1.5">Contrato (s, t, u, p, c)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2ddd3]">
                {rawRecords.map((r) => (
                  <tr key={r.id}>
                    <td className="px-2.5 py-2 font-mono font-semibold text-[#1c1917] whitespace-nowrap">
                      <div>{r.id}</div>
                      <div className="text-[10px] font-normal text-[#78716c]">{r.granularidade}</div>
                    </td>
                    <td className="px-2.5 py-2 text-right font-mono font-semibold">
                      {r.isMissing ? (
                        <span className="text-[#8c3b19]">Ausente</span>
                      ) : (
                        r.valor?.toLocaleString('pt-BR')
                      )}
                    </td>
                    <td className="px-2.5 py-2 text-[11px] text-[#44403c]">
                      <strong>{r.significado}</strong> · {r.tempo} · {r.unidade} · {r.proveniencia} · {r.contexto}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="overflow-x-auto border border-[#e2ddd3]">
            <table className="w-full border-collapse text-left text-xs tabular-nums">
              <caption className="border-b border-[#e2ddd3] bg-[#f3efe7] px-3 py-2 text-left text-xs font-semibold text-[#1c1917]">
                Transformações derivadas versionadas ({transforms.length})
              </caption>
              <thead>
                <tr className="border-b border-[#e2ddd3] font-mono text-[#57534e]">
                  <th className="px-2.5 py-1.5">Origem · Regra</th>
                  <th className="px-2.5 py-1.5 text-right">Saída</th>
                  <th className="px-2.5 py-1.5">Nota de linhagem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2ddd3]">
                {transforms.map((tr) => (
                  <tr key={tr.id}>
                    <td className="px-2.5 py-2 font-mono whitespace-nowrap">
                      <span className="font-semibold text-[#1e3a5f]">{tr.sourceRecordId}</span> · {tr.ruleName} ({tr.version})
                    </td>
                    <td className="px-2.5 py-2 text-right font-mono font-semibold">
                      {tr.preservedMissing ? (
                        <span className="text-[#8c3b19]">Ausente preservado</span>
                      ) : (
                        tr.computedValue?.toLocaleString('pt-BR', { maximumFractionDigits: 3 })
                      )}
                    </td>
                    <td className="px-2.5 py-2 text-[11px] text-[#44403c]">{tr.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 5. F03 — Sistema Acoplado F_{t+1} e X_t + Bancada Treino/Avaliação MAD */}
      <section className="border border-[#e2ddd3] bg-white p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2ddd3] pb-3">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1e3a5f]">
              F03 · Formalização §3 · Processo, Observação e Resíduos MAD (Treino vs Avaliação)
            </span>
            <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
              Equações Acopladas <span className="font-mono text-lg">(F_t, X_t)</span> &amp; Escore Robusto MAD com Bloqueio
            </h3>
          </div>
          <EpistemicMeta state="CALCULADO" genealogy="Simulação de processo, observação e desvio robusto (MAD)" />
        </div>

        <div className="grid gap-4 lg:grid-cols-12 text-xs">
          {/* Equações F_{t+1}, X_t e legenda F, A, Z, U, M, η, ε */}
          <div className="min-w-0 lg:col-span-6 space-y-3 border border-[#e2ddd3] bg-[#fbf9f5] p-4">
            <MathFormula latex={String.raw`F_{t+1} = f(F_t, A_t, Z_t, U_t) + \eta_t, \qquad X_t = M_t(F_t, Z_t, U_t) + \varepsilon_t`} />
            <div className="grid gap-1.5 sm:grid-cols-2">
              {OBS_SYMBOLS_LEGEND.map((item) => (
                <div key={item.symbol} className="border border-[#e2ddd3] bg-white px-2.5 py-1.5">
                  <span className="font-mono font-semibold text-[#8c3b19]">{item.symbol}</span>{' '}
                  <span className="font-semibold text-[#1c1917]">({item.name}):</span>{' '}
                  <span className="text-[#44403c]">{item.description}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <label className="font-mono text-[11px]">
                Ganho M base
                <input type="number" step={0.1} value={twoEqGainBase} onChange={(e) => setTwoEqGainBase(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
              </label>
              <label className="font-mono text-[11px]">
                Ganho M (intervenção)
                <input type="number" step={0.1} value={twoEqGainInt} onChange={(e) => setTwoEqGainInt(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
              </label>
              <label className="font-mono text-[11px]">
                Desloc. M (intervenção)
                <input type="number" step={0.5} value={twoEqOffsetInt} onChange={(e) => setTwoEqOffsetInt(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
              </label>
            </div>

            {twoEqEval.ok ? (
              <>
                <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
                  <table className="w-full border-collapse text-right font-mono text-[11px] tabular-nums">
                    <thead>
                      <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] text-[#57534e]">
                        <th className="px-2 py-1 text-left">t</th>
                        <th className="px-2 py-1">F_t (invariante)</th>
                        <th className="px-2 py-1">X_t base</th>
                        <th className="px-2 py-1">X_t (M alterado)</th>
                        <th className="px-2 py-1">ΔX só por M_t</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e2ddd3]">
                      {twoEqEval.value.points.map((pt) => (
                        <tr key={pt.t}>
                          <td className="px-2 py-1 text-left">t={pt.t}</td>
                          <td className="px-2 py-1 font-semibold text-[#1e3a5f]">{pt.fPhenomenon.toFixed(3)}</td>
                          <td className="px-2 py-1">{pt.xBaseline.toFixed(3)}</td>
                          <td className="px-2 py-1 text-[#8c3b19]">{pt.xIntervenedM.toFixed(3)}</td>
                          <td className="px-2 py-1 font-semibold">{pt.diffXOnlyFromM >= 0 ? '+' : ''}{pt.diffXOnlyFromM.toFixed(3)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-[11px] text-[#166534] font-medium">
                  Prova sintética verificada: intervir em M_t alterou X_t mantendo a trajetória de F_t integralmente invariante. Não há identificação automática de F, M, U a partir de X.
                </p>
              </>
            ) : (
              <p className="text-[#b91c1c] font-mono">{twoEqEval.reason}</p>
            )}
          </div>

          {/* Bancada Treino/Avaliação MAD */}
          <div className="min-w-0 lg:col-span-6 space-y-3 border border-[#e2ddd3] bg-[#fbf9f5] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono text-xs font-semibold uppercase text-[#8c3b19]">
                Ajuste de Referência no Treino &amp; Escore Robusto MAD na Avaliação
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setMadTrainText(DEFAULT_MAD_TRAIN);
                    setMadEvalText(DEFAULT_MAD_EVAL);
                  }}
                  className="border border-[#d6d0c4] bg-white px-2 py-1 font-mono text-[11px] hover:border-[#1e3a5f]"
                >
                  Treino Disperso
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMadTrainText(ZERO_MAD_TRAIN);
                    setMadEvalText(ZERO_MAD_EVAL);
                  }}
                  className="border border-[#8c3b19]/50 bg-white px-2 py-1 font-mono text-[11px] text-[#8c3b19]"
                >
                  Caso MAD = 0 no Treino
                </button>
              </div>
            </div>

            <MathFormula latex={String.raw`S = \frac{|\delta - \operatorname{mediana}_{\text{treino}}(\delta)|}{1{,}4826 \cdot \operatorname{MAD}_{\text{treino}}}, \quad \operatorname{MAD} > 0`} />

            <div className="grid gap-2 sm:grid-cols-2">
              <label className="font-mono text-[11px]">
                Unidade
                <input type="text" value={madUnit} onChange={(e) => setMadUnit(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
              </label>
              <label className="font-mono text-[11px]">
                Referência de treino
                <input type="text" value={madRefDesc} onChange={(e) => setMadRefDesc(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white px-2 py-1" />
              </label>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <label className="font-mono text-[11px]">
                Treino (id, obs, prev) — ajusta mediana &amp; MAD
                <textarea rows={4} value={madTrainText} onChange={(e) => setMadTrainText(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white p-2 font-mono text-[11px]" />
              </label>
              <label className="font-mono text-[11px]">
                Avaliação (id, obs, prev) — nunca recalcula MAD
                <textarea rows={4} value={madEvalText} onChange={(e) => setMadEvalText(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-white p-2 font-mono text-[11px]" />
              </label>
            </div>

            {!madEval.ok ? (
              <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-3 text-[#b91c1c]">{madEval.reason}</div>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-2 tabular-nums bg-white border border-[#e2ddd3] p-2.5 font-mono text-[11px]">
                  <div>Mediana treino: <strong>{madEval.value.trainMedian.toFixed(3)}</strong></div>
                  <div>MAD treino: <strong>{madEval.value.trainMad.toFixed(3)}</strong></div>
                  <div>1,4826·MAD: <strong>{madEval.value.scaleSigma === null ? 'Indefinido' : madEval.value.scaleSigma.toFixed(4)}</strong></div>
                </div>
                {madEval.value.madZeroBlocked ? (
                  <div className="border border-[#8c3b19]/40 bg-[#fef2f2] p-2.5 text-[11px] font-medium text-[#8c3b19]">
                    {madEval.value.madZeroNote}
                  </div>
                ) : null}
                <div className="overflow-x-auto border border-[#e2ddd3] bg-white">
                  <table className="w-full border-collapse text-right font-mono text-[11px] tabular-nums">
                    <thead>
                      <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] text-[#57534e]">
                        <th className="px-2 py-1 text-left">Avaliação</th>
                        <th className="px-2 py-1">δ = obs − prev</th>
                        <th className="px-2 py-1">|δ − med|</th>
                        <th className="px-2 py-1">Escore S</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e2ddd3]">
                      {madEval.value.evalItems.map((it) => (
                        <tr key={it.label}>
                          <td className="px-2 py-1 text-left font-semibold">{it.label}</td>
                          <td className="px-2 py-1">{it.delta >= 0 ? '+' : ''}{it.delta.toFixed(3)}</td>
                          <td className="px-2 py-1">{it.absDevFromTrainMed.toFixed(3)}</td>
                          <td className="px-2 py-1 font-semibold text-[#8c3b19]">
                            {it.robustScoreS === null ? 'Indefinido (MAD = 0)' : it.robustScoreS.toFixed(4)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-[11px] text-[#57534e]">{madEval.value.causalityWarning}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6. Modelo X_t = M_t(F_t) + ε_t & Clinamen Analítico δ */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="min-w-0 border border-[#e2ddd3] bg-white p-5 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2ddd3] pb-2">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8c3b19]">
                Simulação didática direcional (atraso e censura)
              </span>
              <h4 className="font-serif text-xl font-semibold text-[#1c1917]">
                Modelo Observacional <span className="font-mono text-base">X_t = M_t(F_t) + ε_t</span>
              </h4>
            </div>
            <button type="button" onClick={resetSim} className="inline-flex items-center gap-1 border border-[#d6d0c4] px-2.5 py-1 font-mono text-[11px] hover:border-[#8c3b19]">
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Restaurar</span>
            </button>
          </div>

          <MathFormula latex={String.raw`X_t = M_t(F_t) + \varepsilon_t = (\text{ganho}\cdot F_{t-\text{atraso}} + \text{desloc.}) + \varepsilon_t`} />

          <div className="grid gap-2.5 sm:grid-cols-2">
            <label className="font-medium">
              Série do Fenômeno F_t
              <input type="text" value={fSeriesStr} onChange={(e) => setFSeriesStr(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" />
            </label>
            <label className="font-medium">
              Série de Ruído ε_t
              <input type="text" value={noiseStr} onChange={(e) => setNoiseStr(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono" />
            </label>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <label className="font-medium">Ganho <input type="number" step={0.1} value={gain} onChange={(e) => setGain(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
            <label className="font-medium">Desloc. <input type="number" step={0.5} value={offset} onChange={(e) => setOffset(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
            <label className="font-medium">Atraso t <input type="number" min={0} step={1} value={lagSteps} onChange={(e) => setLagSteps(Number(e.target.value))} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
            <label className="font-medium">Corte min <input type="text" value={censorFloor} onChange={(e) => setCensorFloor(e.target.value)} placeholder="vazio=sem" className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
          </div>

          {simResult.ok ? (
            <>
              <div className="overflow-x-auto border border-[#e2ddd3]">
                <table className="w-full border-collapse text-right font-mono text-[11px] tabular-nums">
                  <thead>
                    <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] text-[#57534e]">
                      <th className="px-2 py-1 text-left">t</th>
                      <th className="px-2 py-1">F_t</th>
                      <th className="px-2 py-1">M_t(F)</th>
                      <th className="px-2 py-1">ε_t</th>
                      <th className="px-2 py-1">X_t observado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e2ddd3]">
                    {simResult.value.points.map((pt) => (
                      <tr key={pt.t}>
                        <td className="px-2 py-1 text-left">t={pt.t}</td>
                        <td className="px-2 py-1">{pt.fVal.toFixed(2)}</td>
                        <td className="px-2 py-1">{pt.mediatedVal !== null ? pt.mediatedVal.toFixed(2) : pt.censored ? 'CENSURADO' : 'ATRASO'}</td>
                        <td className="px-2 py-1">{pt.noiseVal.toFixed(2)}</td>
                        <td className="px-2 py-1 font-semibold text-[#1e3a5f]">
                          {pt.xObserved !== null ? pt.xObserved.toFixed(2) : 'Ausente'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="border border-[#e2ddd3] bg-[#faf7f1] p-2.5 text-[11px] text-[#57534e]">
                {simResult.value.identifiabilityWarning}
              </p>
            </>
          ) : (
            <p className="font-mono text-xs text-[#b91c1c]">{simResult.reason}</p>
          )}
        </section>

        <section className="min-w-0 border border-[#e2ddd3] bg-white p-5 space-y-3 text-xs">
          <div className="border-b border-[#e2ddd3] pb-2">
            <span className="font-mono text-[11px] font-semibold uppercase text-[#1e3a5f]">
              Discrepância Sinalizada Sob Referência (Bloqueia se Referência Ausente)
            </span>
            <h4 className="font-serif text-xl font-semibold text-[#1c1917]">
              Clinamen Analítico <span className="font-mono text-base">δ = observado − esperado</span>
            </h4>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="font-medium">Observado <input type="text" value={deltaObs} onChange={(e) => setDeltaObs(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
            <label className="font-medium">Esperado <input type="text" value={deltaExp} onChange={(e) => setDeltaExp(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1 font-mono tabular-nums" /></label>
            <label className="font-medium">Referência (obrigatória) <input type="text" value={deltaRef} onChange={(e) => setDeltaRef(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1" /></label>
            <label className="font-medium">Unidade <input type="text" value={deltaUnit} onChange={(e) => setDeltaUnit(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1" /></label>
            <label className="font-medium">Período <input type="text" value={deltaPeriod} onChange={(e) => setDeltaPeriod(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1" /></label>
            <label className="font-medium">Método de estimação <input type="text" value={deltaMethod} onChange={(e) => setDeltaMethod(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1" /></label>
          </div>

          {deltaCalc.ok ? (
            <div className="space-y-2 border border-[#e2ddd3] bg-[#faf7f1] p-3.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-mono text-lg font-semibold text-[#1c1917] tabular-nums">
                  δ = {deltaCalc.value.delta >= 0 ? '+' : ''}{deltaCalc.value.delta.toLocaleString('pt-BR')} {deltaCalc.value.unit}
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#1e3a5f]">
                  Sinal: {deltaCalc.value.sign}
                  {deltaCalc.value.relativePct !== null
                    ? ` (${deltaCalc.value.relativePct >= 0 ? '+' : ''}${deltaCalc.value.relativePct.toFixed(2)}%)`
                    : ''}
                </span>
              </div>
              <div className="text-[11px] text-[#44403c]">
                Referência: <strong>{deltaCalc.value.referenceLabel}</strong> · Período: {deltaCalc.value.period} · Método: {deltaCalc.value.estimationMethod}
              </div>
              <div className="flex items-start gap-2 border-t border-[#e2ddd3] pt-2 text-[11px] font-medium text-[#8c3b19]">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{deltaCalc.value.interpretationLimit}</span>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-2 border border-[#b91c1c]/40 bg-[#fef2f2] p-3 text-xs text-[#991b1b]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{deltaCalc.reason}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onNavigateHash('#lab-f')}
              className="font-mono text-[11px] text-[#1e3a5f] underline underline-offset-2 hover:text-[#8c3b19]"
            >
              Abrir Lab (f) para escore robusto MAD multi-pontos →
            </button>
          </div>
        </section>
      </div>

      {/* 7. F04 — Bancada de Estimadores Causais: Padronização, IPW, AIPW, Contramodelos & E-value */}
      <section className="border border-[#e2ddd3] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-3">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
              F04 · Formalização §4 · Pluralidade Causal H_E, Identificação e Estimadores Separados
            </span>
            <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
              Padronização ATE, IPW, AIPW, Contramodelos &amp; E-value
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs">
            <button type="button" onClick={() => onNavigateHash('#lab-a')} className="border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1 text-xs font-medium text-[#1e3a5f] hover:border-[#1e3a5f]">
              Lab (a) Diagrama causal
            </button>
            <button type="button" onClick={() => onNavigateHash('#lab-b')} className="border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1 font-mono text-[11px] text-[#1e3a5f] hover:border-[#1e3a5f]">
              Lab (b) Simpson
            </button>
            <button type="button" onClick={() => onNavigateHash('#lab-c')} className="border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1 font-mono text-[11px] text-[#1e3a5f] hover:border-[#1e3a5f]">
              Lab (c) Contramodelos
            </button>
            <button type="button" onClick={() => onNavigateHash('#lab-h')} className="border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1 font-mono text-[11px] text-[#1e3a5f] hover:border-[#1e3a5f]">
              Lab (h) E-value/ATT
            </button>
          </div>
        </div>

        <div className="flex flex-wrap border border-[#d6d0c4] w-fit">
          {(
            [
              ['std', 'Padronização ATE'],
              ['ipw', 'IPW (Propensão)'],
              ['aipw', 'AIPW (Dupla Robustez)'],
              ['counter_e', 'Contramodelos & E-value'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setCausalTab(key)}
              className={`px-3 py-1.5 font-mono text-xs whitespace-nowrap shrink-0 transition-colors ${
                causalTab === key ? 'bg-[#1e3a5f] text-white' : 'bg-white text-[#44403c] hover:bg-[#faf7f1]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Subaba Padronização */}
        {causalTab === 'std' ? (
          <div className="space-y-3 text-xs">
            <MathFormula latex={String.raw`\operatorname{ATE} = E[Y(1)-Y(0)] = \sum_z \bigl(E[Y \mid A=1, Z=z] - E[Y \mid A=0, Z=z]\bigr)\, P(Z=z)`} />
            <div className="overflow-x-auto border border-[#e2ddd3]">
              <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] text-[#1c1917]">
                    <th className="px-2.5 py-1.5">Estrato Z</th>
                    <th className="px-2.5 py-1.5">E[Y|A=1,Z]</th>
                    <th className="px-2.5 py-1.5">E[Y|A=0,Z]</th>
                    <th className="px-2.5 py-1.5">P(Z=z)</th>
                    <th className="px-2.5 py-1.5">n₁ / n₀</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ddd3]">
                  {stdStrata.map((s, idx) => (
                    <tr key={s.stratum}>
                      <td className="px-2.5 py-1.5 font-semibold">{s.stratum}</td>
                      <td className="px-2.5 py-1.5">
                        <input
                          type="number"
                          step={0.5}
                          value={s.meanY1}
                          onChange={(e) =>
                            setStdStrata((p) => p.map((r, i) => (i === idx ? { ...r, meanY1: Number(e.target.value) } : r)))
                          }
                          className="w-24 border border-[#d6d0c4] px-2 py-0.5"
                        />
                      </td>
                      <td className="px-2.5 py-1.5">
                        <input
                          type="number"
                          step={0.5}
                          value={s.meanY0}
                          onChange={(e) =>
                            setStdStrata((p) => p.map((r, i) => (i === idx ? { ...r, meanY0: Number(e.target.value) } : r)))
                          }
                          className="w-24 border border-[#d6d0c4] px-2 py-0.5"
                        />
                      </td>
                      <td className="px-2.5 py-1.5">
                        <input
                          type="number"
                          step={0.05}
                          value={s.pZ}
                          onChange={(e) =>
                            setStdStrata((p) => p.map((r, i) => (i === idx ? { ...r, pZ: Number(e.target.value) } : r)))
                          }
                          className="w-20 border border-[#d6d0c4] px-2 py-0.5"
                        />
                      </td>
                      <td className="px-2.5 py-1.5">
                        {s.n1} / {s.n0}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!stdEval.ok ? (
              <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-3 text-[#b91c1c]">{stdEval.reason}</div>
            ) : (
              <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-3 space-y-1.5 tabular-nums">
                <div className="font-mono text-base font-semibold text-[#1e3a5f]">
                  ATE padronizado = {stdEval.value.ate.toFixed(4)}
                </div>
                <div className="font-mono text-[11px] text-[#44403c]">
                  Substituição: {stdEval.value.strataContributions.map((c) => `(${c.diff.toFixed(2)}) × P = ${c.weightedContribution.toFixed(3)}`).join(' + ')}
                </div>
                <div className="text-[11px] text-[#8c3b19]">
                  Premissas de identificação exigidas: {stdEval.value.identificationAssumptions.join(' · ')}
                </div>
              </div>
            )}
          </div>
        ) : null}

        {/* Subaba IPW e AIPW */}
        {causalTab === 'ipw' || causalTab === 'aipw' ? (
          <div className="grid gap-4 lg:grid-cols-12 text-xs">
            <div className="min-w-0 lg:col-span-5 space-y-2.5">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setPropCsv(DEFAULT_CAUSAL_ROWS)}
                  className="border border-[#d6d0c4] bg-[#fbf9f5] px-2.5 py-1 font-mono text-[11px] hover:border-[#1e3a5f]"
                >
                  Amostra Válida (0 &lt; e &lt; 1)
                </button>
                <button
                  type="button"
                  onClick={() => setPropCsv(EXTREME_E_CAUSAL_ROWS)}
                  className="border border-[#8c3b19]/50 bg-[#fbf9f5] px-2.5 py-1 font-mono text-[11px] text-[#8c3b19]"
                >
                  Testar Bloqueio e=0 / e=1
                </button>
              </div>
              <label className="block font-mono text-[11px]">
                Origem das propensões e(Z) e modelos m₀, m₁
                <input type="text" value={propOrigin} onChange={(e) => setPropOrigin(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] px-2 py-1" />
              </label>
              <label className="block font-mono text-[11px]">
                Observações (id, a, y, e, m0, m1)
                <textarea rows={6} value={propCsv} onChange={(e) => setPropCsv(e.target.value)} className="mt-1 w-full border border-[#d6d0c4] bg-[#fbf9f5] p-2 font-mono text-[11px]" />
              </label>
            </div>

            <div className="min-w-0 lg:col-span-7 space-y-3">
              <MathFormula
                latex={
                  causalTab === 'ipw'
                    ? String.raw`\widehat{\operatorname{ATE}}_{\mathrm{IPW}} = \frac{1}{n}\sum_{i=1}^n \left[\frac{A_i Y_i}{e(Z_i)} - \frac{(1-A_i)Y_i}{1-e(Z_i)}\right], \quad 0 < e(Z_i) < 1`
                    : String.raw`\begin{aligned}
\widehat{\operatorname{ATE}}_{\mathrm{AIPW}} = \frac{1}{n}\sum_{i=1}^n \Bigl[&\bigl(m_1(Z_i)-m_0(Z_i)\bigr) \\
&+ \frac{A_i(Y_i-m_1(Z_i))}{e(Z_i)} - \frac{(1-A_i)(Y_i-m_0(Z_i))}{1-e(Z_i)}\Bigr]
\end{aligned}`
                }
              />
              {(() => {
                const activeRes = causalTab === 'ipw' ? ipwEval : aipwEval;
                if (!activeRes.ok) {
                  return (
                    <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-3 text-[#b91c1c] flex items-start gap-2">
                      <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <div className="font-mono font-semibold">Cálculo bloqueado ({activeRes.code})</div>
                        <p className="mt-1">{activeRes.reason}</p>
                      </div>
                    </div>
                  );
                }
                const val = activeRes.value;
                return (
                  <div className="space-y-2 border border-[#e2ddd3] bg-[#fbf9f5] p-3.5 tabular-nums">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-mono text-lg font-semibold text-[#1e3a5f]">
                        ATE ({val.estimator}) = {val.estimate.toFixed(4)}
                      </span>
                      <span className="font-mono text-[11px] text-[#57534e]">
                        N={val.n} (A=1: {val.treatedCount} | A=0: {val.controlCount}) · ESS ≈ {val.effectiveSampleSize.toFixed(2)} · Peso máx = {val.maxIpwWeight.toFixed(2)}
                      </span>
                    </div>
                    {val.extremeWeightWarning ? (
                      <p className="border border-[#8c3b19]/30 bg-[#fef2f2] p-2 text-[11px] text-[#8c3b19]">{val.extremeWeightWarning}</p>
                    ) : null}
                    <p className="text-[11px] text-[#8c3b19] font-medium">{val.epistemicWarning}</p>
                  </div>
                );
              })()}
            </div>
          </div>
        ) : null}

        {/* Subaba Contramodelos & E-value */}
        {causalTab === 'counter_e' ? (
          <div className="grid gap-4 lg:grid-cols-2 text-xs">
            <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-4 space-y-2.5">
              <div className="font-mono font-semibold text-[#1e3a5f]">
                Contramodelos de Reichenbach (§4): Mesma Lei P(X,Y), Intervenções Opostas
              </div>
              <label className="block font-mono text-[11px]">
                Parâmetro p = P(X=1) = P(U=1) ∈ [0, 1]
                <input type="number" min={0} max={1} step={0.05} value={cmP} onChange={(e) => setCmP(Number(e.target.value))} className="mt-1 w-40 border border-[#d6d0c4] bg-white px-2 py-1" />
              </label>
              {cmEval.ok ? (
                <div className="space-y-1.5 border border-[#e2ddd3] bg-white p-3 font-mono text-[11px] tabular-nums">
                  <div>Modelo M1 (A=X→Y): P(X=1,Y=1)={(cmEval.value.joint.p11 * 100).toFixed(1)}% · ATE do(X) = <strong>{cmEval.value.modelA.ate.toFixed(1)}</strong></div>
                  <div>Modelo M2 (U→X, U→Y): P(X=1,Y=1)={(cmEval.value.joint.p11 * 100).toFixed(1)}% · ATE do(X) = <strong>{cmEval.value.modelB.ate.toFixed(1)}</strong></div>
                  <div className="pt-1 text-[#8c3b19] font-sans">Distribuições observacionais idênticas P(X=x,Y=y) geram efeitos de intervenção opostos (ATE = 1 vs 0): associação não identifica causalidade.</div>
                </div>
              ) : (
                <p className="text-[#b91c1c]">{cmEval.reason}</p>
              )}
            </div>

            <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-4 space-y-2.5">
              <div className="font-mono font-semibold text-[#8c3b19]">
                E-value para Razão de Riscos (RR ≥ 1): Guarda Contra Métricas Proibidas (Parte II §7.4)
              </div>
              <MathFormula latex={String.raw`\operatorname{E-value} = RR + \sqrt{RR(RR - 1)}, \qquad RR = 2 \implies 2 + \sqrt{2} \approx 3{,}4142`} />
              <div className="flex flex-wrap items-end gap-3">
                <label className="block font-mono text-[11px]">
                  Tipo de métrica informada
                  <select
                    value={eValueMetricType}
                    onChange={(e) => setEValueMetricType(e.target.value as ForbiddenOrAllowedEValueMetric)}
                    className="mt-1 block border border-[#d6d0c4] bg-white px-2 py-1 font-mono"
                  >
                    <option value="RR">Razão de riscos causal (permitida)</option>
                    <option value="AUC">Área sob a curva (não permitida para este cálculo)</option>
                    <option value="RESIDUO">Resíduo δ (não permitido para este cálculo)</option>
                    <option value="SCORE">Pontuação arbitrária (não permitida para este cálculo)</option>
                  </select>
                </label>
                <label className="block text-xs font-medium">
                  Valor (razão de riscos ≥ 1)
                  <input type="number" step={0.1} min={1} value={rrInput} onChange={(e) => setRrInput(Number(e.target.value))} className="mt-1 block w-32 border border-[#d6d0c4] bg-white px-2 py-1 tabular-nums" />
                </label>
              </div>
              {eValEval.ok ? (
                <div className="border border-[#e2ddd3] bg-white p-3 space-y-1 tabular-nums">
                  <div className="text-base font-semibold text-[#1e3a5f]">
                    Valor E = {eValEval.value.eValue.toFixed(4)}
                  </div>
                  <p className="text-xs text-[#57534e]">Válido apenas para razão de riscos causal (RR ≥ 1); não se aplica a áreas sob curva, pontuações arbitrárias ou resíduos.</p>
                </div>
              ) : (
                <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-2.5 text-[#b91c1c] text-xs">{formatScientificErrorMessage(eValEval.reason)}</div>
              )}
            </div>
          </div>
        ) : null}

        {/* Bancada Editável de Hipóteses Concorrentes e Diagrama Causal */}
        <div className="grid gap-6 lg:grid-cols-12 border-t border-[#e2ddd3] pt-5 text-xs">
          {/* Quadro de Hipóteses */}
          <div className="min-w-0 lg:col-span-5 space-y-3 border border-[#e2ddd3] bg-[#fbf9f5] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2ddd3] pb-2">
              <div>
                <div className="text-[11px] font-semibold uppercase text-[#8c3b19]">
                  Pluralidade causal
                </div>
                <h4 className="font-serif text-lg font-semibold text-[#1c1917]">
                  Quadro editável de hipóteses concorrentes
                </h4>
              </div>
              {hypothesesEval.ok ? (
                <EpistemicMeta state={hypothesesEval.value.epistemicState} genealogy="Avaliação de hipóteses concorrentes" />
              ) : null}
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {hypotheses.map((h) => (
                <div key={h.id} className="border border-[#e2ddd3] bg-white p-2.5 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono font-semibold text-[#1c1917]">{h.title}</span>
                    <select
                      aria-label={`Estado da hipótese ${h.id}`}
                      value={h.status}
                      onChange={(e) =>
                        setHypotheses((prev) =>
                          prev.map((row) =>
                            row.id === h.id
                              ? { ...row, status: e.target.value as CompetingHypothesis['status'] }
                              : row
                          )
                        )
                      }
                      className="border border-[#d6d0c4] bg-[#fbf9f5] px-1.5 py-0.5 font-mono text-[10px] shrink-0"
                    >
                      <option value="COMPATÍVEL">COMPATÍVEL</option>
                      <option value="INDETERMINADA">INDETERMINADA</option>
                      <option value="REFUTADA">REFUTADA</option>
                    </select>
                  </div>
                  <div className="text-[11px] text-[#44403c]">
                    <strong>Prós:</strong> {h.proEvidence} · <strong>Contras:</strong> {h.conEvidence}
                  </div>
                  <div className="text-[11px] text-[#1e3a5f]">
                    <strong>Teste discriminante:</strong> {h.discriminatingTest}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid gap-1.5 border-t border-[#e2ddd3] pt-2">
              <input
                type="text"
                value={newHypTitle}
                onChange={(e) => setNewHypTitle(e.target.value)}
                placeholder="Nova hipótese concorrente (ex.: H₄ — Mudança de codificação)"
                className="w-full border border-[#d6d0c4] bg-white px-2 py-1 text-xs"
              />
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={newHypPro}
                  onChange={(e) => setNewHypPro(e.target.value)}
                  placeholder="Evidência favorável"
                  className="w-full border border-[#d6d0c4] bg-white px-2 py-1 text-xs"
                />
                <input
                  type="text"
                  value={newHypTest}
                  onChange={(e) => setNewHypTest(e.target.value)}
                  placeholder="Teste discriminante"
                  className="w-full border border-[#d6d0c4] bg-white px-2 py-1 text-xs"
                />
              </div>
              <button
                type="button"
                onClick={handleAddHypothesis}
                className="w-fit border border-[#1e3a5f] bg-[#1e3a5f] px-2.5 py-1 font-mono text-[11px] text-white hover:bg-[#162d4b] whitespace-nowrap shrink-0"
              >
                + Adicionar Hipótese em H_E
              </button>
            </div>

            {hypothesesEval.ok ? (
              <div className="border border-[#e2ddd3] bg-white p-2.5 text-[11px] text-[#44403c]">
                <strong>Subdeterminação:</strong> {hypothesesEval.value.conclusion}
              </div>
            ) : (
              <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-2.5 text-[11px] text-[#b91c1c]">
                {hypothesesEval.reason}
              </div>
            )}
          </div>

          {/* Diagrama causal direcionado e sem ciclos */}
          <div className="min-w-0 lg:col-span-7 space-y-3 border border-[#e2ddd3] bg-[#fbf9f5] p-4">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#e2ddd3] pb-2">
              <div>
                <div className="text-[11px] font-semibold uppercase text-[#1e3a5f]">
                  Verificador editável de diagrama causal direcionado e sem ciclos
                </div>
                <h4 className="font-serif text-lg font-semibold text-[#1c1917]">
                  Estrutura &#123;A, Y, Z, U, M, K&#125;: caminhos, colisores, mediadores e ciclos
                </h4>
              </div>
              <select
                aria-label="Estimando alvo do diagrama causal"
                value={dagEstimand}
                onChange={(e) => setDagEstimand(e.target.value as 'ATE_TOTAL' | 'EFEITO_DIRETO')}
                className="border border-[#d6d0c4] bg-white px-2 py-1 text-xs"
              >
                <option value="ATE_TOTAL">Estimando: efeito médio total</option>
                <option value="EFEITO_DIRETO">Estimando: efeito direto</option>
              </select>
            </div>

            {/* Botões rápidos de cenário */}
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setDagEdges(DEFAULT_CLINAMEN_DAG.edges);
                  setDagAdjustmentIds(['Z']);
                  setDagEstimand('ATE_TOTAL');
                }}
                className="border border-[#d6d0c4] bg-white px-2.5 py-1 text-xs hover:border-[#1e3a5f] whitespace-nowrap shrink-0"
              >
                Diagrama padrão (ajuste em Z)
              </button>
              <button
                type="button"
                onClick={() => {
                  setDagEdges(DEFAULT_CLINAMEN_DAG.edges);
                  setDagAdjustmentIds(['Z', 'K']);
                  setDagEstimand('ATE_TOTAL');
                }}
                className="border border-[#8c3b19]/50 bg-white px-2.5 py-1 font-mono text-[11px] text-[#8c3b19] whitespace-nowrap shrink-0"
              >
                Abrir Colisor K (viés)
              </button>
              <button
                type="button"
                onClick={() => {
                  setDagEdges(DEFAULT_CLINAMEN_DAG.edges);
                  setDagAdjustmentIds(['Z', 'M']);
                  setDagEstimand('ATE_TOTAL');
                }}
                className="border border-[#8c3b19]/50 bg-white px-2.5 py-1 font-mono text-[11px] text-[#8c3b19] whitespace-nowrap shrink-0"
              >
                Condicionar Mediador M
              </button>
              <button
                type="button"
                onClick={() => {
                  setDagEdges((prev) =>
                    prev.some((e) => e.from === 'Y' && e.to === 'A')
                      ? prev
                      : [...prev, { from: 'Y', to: 'A' }]
                  );
                }}
                className="border border-[#b91c1c]/60 bg-[#fef2f2] px-2.5 py-1 font-mono text-[11px] text-[#b91c1c] whitespace-nowrap shrink-0"
              >
                Simular Ciclo Y→A (bloqueio)
              </button>
            </div>

            {/* Conjunto de ajuste proposto */}
            <div className="flex flex-wrap items-center gap-3 border border-[#e2ddd3] bg-white px-3 py-2 font-mono text-[11px]">
              <span className="font-semibold text-[#57534e]">Ajustar sobre:</span>
              {(['Z', 'U', 'M', 'K'] as const).map((nodeId) => (
                <label key={nodeId} className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={dagAdjustmentIds.includes(nodeId)}
                    onChange={() => toggleDagAdjustment(nodeId)}
                  />
                  <span>{nodeId}</span>
                </label>
              ))}
            </div>

            {/* Editor de arestas */}
            <div className="space-y-2 border border-[#e2ddd3] bg-white p-2.5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                <span className="font-semibold text-[#57534e]">Arestas ({dagEdges.length}):</span>
                <select
                  aria-label="Nó de origem da aresta"
                  value={newEdgeFrom}
                  onChange={(e) => setNewEdgeFrom(e.target.value)}
                  className="border border-[#d6d0c4] bg-[#fbf9f5] px-1.5 py-0.5"
                >
                  {DEFAULT_CLINAMEN_DAG.nodes.map((n) => (
                    <option key={n.id} value={n.id}>{n.id}</option>
                  ))}
                </select>
                <span>→</span>
                <select
                  aria-label="Nó de destino da aresta"
                  value={newEdgeTo}
                  onChange={(e) => setNewEdgeTo(e.target.value)}
                  className="border border-[#d6d0c4] bg-[#fbf9f5] px-1.5 py-0.5"
                >
                  {DEFAULT_CLINAMEN_DAG.nodes.map((n) => (
                    <option key={n.id} value={n.id}>{n.id}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddDagEdge}
                  className="border border-[#1e3a5f] px-2 py-0.5 text-[#1e3a5f] hover:bg-[#faf7f1] whitespace-nowrap shrink-0"
                >
                  + Aresta
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                {dagEdges.map((e) => (
                  <button
                    key={`${e.from}->${e.to}`}
                    type="button"
                    title="Clique para remover esta aresta"
                    onClick={() =>
                      setDagEdges((prev) =>
                        prev.filter((item) => !(item.from === e.from && item.to === e.to))
                      )
                    }
                    className="border border-[#d6d0c4] bg-[#fbf9f5] px-2 py-0.5 hover:border-[#b91c1c] hover:text-[#b91c1c]"
                  >
                    {e.from}→{e.to} ×
                  </button>
                ))}
              </div>
            </div>

            {!dagEval.ok ? (
              <div className="border border-[#b91c1c]/40 bg-[#fef2f2] p-3 text-[#b91c1c] flex items-start gap-2">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-mono font-semibold">Bloqueio Estrutural ({dagEval.code})</div>
                  <p className="mt-1">{dagEval.reason}</p>
                </div>
              </div>
            ) : (
              <div className="space-y-2 border border-[#e2ddd3] bg-white p-3 text-[11px]">
                <div className={`font-mono font-semibold ${dagEval.value.identifiableUnderProposedAdjustment ? 'text-[#166534]' : 'text-[#8c3b19]'}`}>
                  {dagEval.value.summary}
                </div>
                {dagEval.value.colliderBiasWarnings.map((w, idx) => (
                  <div key={`col-${idx}`} className="border border-[#b91c1c]/30 bg-[#fef2f2] px-2 py-1 text-[#b91c1c]">
                    {w}
                  </div>
                ))}
                {dagEval.value.mediatorWarnings.map((w, idx) => (
                  <div key={`med-${idx}`} className="border border-[#8c3b19]/30 bg-[#fef2f2] px-2 py-1 text-[#8c3b19]">
                    {w}
                  </div>
                ))}
                {dagEval.value.latentWarnings.map((w, idx) => (
                  <div key={`lat-${idx}`} className="border border-[#8c3b19]/30 bg-[#fef2f2] px-2 py-1 text-[#8c3b19]">
                    {w}
                  </div>
                ))}
                <div className="grid gap-2 sm:grid-cols-2 pt-1 font-mono">
                  <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-2">
                    <div className="font-semibold text-[#1e3a5f]">Caminhos Causais ({dagEval.value.causalPaths.length})</div>
                    <ul className="mt-1 space-y-1 text-[10px]">
                      {dagEval.value.causalPaths.map((p, idx) => (
                        <li key={idx}>
                          <span className="font-semibold">{p.nodes.join(' → ')}</span> ({p.status})
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-2">
                    <div className="font-semibold text-[#8c3b19]">Caminhos Não Causais ({dagEval.value.nonCausalPaths.length})</div>
                    <ul className="mt-1 space-y-1 text-[10px]">
                      {dagEval.value.nonCausalPaths.map((p, idx) => (
                        <li key={idx}>
                          <span className="font-semibold">{p.nodes.join(' — ')}</span> ({p.status})
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Catálogo de Métodos Causais Candidatos */}
        <div className="space-y-2 border-t border-[#e2ddd3] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase text-[#57534e]">
              Catálogo de métodos causais candidatos e seus limites interpretativos
            </span>
            <EpistemicMeta state="NÃO_VERIFICADO" genealogy="Catálogo conceitual de métodos causais" />
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            {CAUSAL_CANDIDATE_METHODS_CATALOG.map((card) => (
              <div key={card.id} className="border border-[#e2ddd3] bg-[#fbf9f5] p-3 flex flex-col justify-between gap-1.5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-[#1c1917]">{card.name}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#292524]">{card.applicability}</p>
                  <p className="mt-1 text-[10px] text-[#57534e]"><strong>Premissas:</strong> {card.assumptions}</p>
                  <p className="mt-1 text-[10px] text-[#8c3b19]"><strong>Limites:</strong> {card.limits}</p>
                </div>
                <div className="border-t border-[#e2ddd3] pt-1 text-[11px] font-medium text-[#1e3a5f]">
                  Situação: {card.executionStatus}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-[#166534] font-mono">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>H_E = &#123;H : H compatível com E&#125;. Compatibilidade observacional ou dupla robustez NÃO prova confirmação causal.</span>
        </div>
      </section>
    </div>
  );
}
