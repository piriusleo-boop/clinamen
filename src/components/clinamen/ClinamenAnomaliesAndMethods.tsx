import { useMemo, useState } from 'react';
import { ExternalLink, FileText, Filter } from 'lucide-react';
import { ANOMALY_CATEGORIES_10, CANDIDATE_METHODS_10 } from '../../data/clinamenData';
import {
  CLINICAL_CONTEXT_CHECKLIST_3,
  DETECTOR_CANDIDATE_METHODS_CATALOG,
} from '../../data/clinamenConsolidationData';

interface ClinamenAnomaliesAndMethodsProps {
  onNavigateHash: (hash: string) => void;
}

type InvestigationOutcome = 'CONFIRMADA' | 'REFUTADA' | 'INDETERMINADA' | 'NÃO_EXECUTADA';

interface CategoryLedgerRecord {
  selected: boolean;
  hypothesis: string;
  favorableEvidence: string;
  alternativeHypothesis: string;
  suggestedTest: string;
  outcome: InvestigationOutcome;
}

export function ClinamenAnomaliesAndMethods({ onNavigateHash }: ClinamenAnomaliesAndMethodsProps) {
  const [records, setRecords] = useState<Record<string, CategoryLedgerRecord>>(() => {
    const initial: Record<string, CategoryLedgerRecord> = {};
    for (const cat of ANOMALY_CATEGORIES_10) {
      initial[cat.id] = {
        selected: cat.id === 'instrumental' || cat.id === 'semantica' || cat.id === 'estrutural',
        hypothesis: cat.focus,
        favorableEvidence: `Exemplo típico a verificar: ${cat.exampleHint}`,
        alternativeHypothesis: 'Variação aleatória ou confundimento por mudança de mediador M_t.',
        suggestedTest: 'Confrontar com registro bruto RAW, dicionário de códigos e grupo comparador.',
        outcome: 'NÃO_EXECUTADA',
      };
    }
    return initial;
  });

  const [methodFilter, setMethodFilter] = useState<'ALL' | 'IMPLEMENTADO_NO_APP' | 'PARCIAL_EM_LAB' | 'CATALOGO_CONCEITUAL'>('ALL');
  const [qualitativeNotes, setQualitativeNotes] = useState<
    { id: string; source: string; finding: string; limit: string }[]
  >([
    {
      id: 'QUAL-01',
      source: 'Auditoria documental Apêndice A §7',
      finding: 'Procedimentos PICS (4,20M -> 7,15M) não discriminam usuários únicos nem expansão CNES/e-SUS.',
      limit: 'Observação qualitativa não estima frequência populacional isoladamente.',
    },
  ]);
  const [newSource, setNewSource] = useState('Portaria / Norma Operacional');
  const [newFinding, setNewFinding] = useState('');
  const [newLimit, setNewLimit] = useState('Exige confirmação em fonte administrativa primária.');

  const filteredMethods = useMemo(
    () =>
      methodFilter === 'ALL'
        ? CANDIDATE_METHODS_10
        : CANDIDATE_METHODS_10.filter((m) => m.implementationStatus === methodFilter),
    [methodFilter]
  );

  const selectedCount = useMemo(
    () => Object.values(records).filter((r) => r.selected).length,
    [records]
  );

  const [structuralAudits, setStructuralAudits] = useState({
    regime: false,
    tendencia: true,
    sazonalidade: true,
    composicao: false,
    mudancaInstitucional: true,
  });
  const [clinicalChecks, setClinicalChecks] = useState<Record<string, 'VERIFICAR' | 'REGISTRADO' | 'AUSENTE_SEM_DESCARTAR'>>({
    delirium: 'AUSENTE_SEM_DESCARTAR',
    sedacao: 'AUSENTE_SEM_DESCARTAR',
    fragilidade: 'AUSENTE_SEM_DESCARTAR',
  });

  const addQualitativeEntry = () => {
    if (!newSource.trim() || !newFinding.trim()) return;
    setQualitativeNotes((prev) => [
      ...prev,
      {
        id: `QUAL-0${prev.length + 1}`,
        source: newSource.trim(),
        finding: newFinding.trim(),
        limit: newLimit.trim() || 'Sem nota de limite adicional.',
      },
    ]);
    setNewFinding('');
  };

  return (
    <div className="space-y-6">
      {/* 1. 10 Categorias Investigativas */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-3">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
              Apêndice A §6 · 10 Tipos Candidatos de Anomalia (Categorias de Investigação)
            </span>
            <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
              Seleção Múltipla e Registro de Hipóteses Concorrentes
            </h3>
          </div>
          <span className="border border-[#d6d0c4] bg-[#fbf9f5] px-3 py-1 font-mono text-xs text-[#1c1917] tabular-nums">
            Selecionadas: {selectedCount} / 10
          </span>
        </div>

        <div className="border border-[#1e3a5f]/30 bg-[#f8fafc] px-4 py-2.5 text-xs text-[#1e3a5f]">
          <strong>Distinção normativa:</strong> Os 10 tipos abaixo são{' '}
          <strong>categorias de investigação</strong>, e <strong>não</strong> estados epistemológicos da taxonomia canônica (
          <code className="font-mono">OBSERVADO | CALCULADO | INFERIDO | NÃO_VERIFICADO | INSUFICIENTE</code>).
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {ANOMALY_CATEGORIES_10.map((cat) => {
            const rec = records[cat.id];
            return (
              <div
                key={cat.id}
                className={`border p-4 text-xs space-y-2.5 transition-colors ${
                  rec.selected ? 'border-[#8c3b19] bg-[#fbf9f5]' : 'border-[#e2ddd3] bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <label className="inline-flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rec.selected}
                      onChange={(e) =>
                        setRecords((prev) => ({
                          ...prev,
                          [cat.id]: { ...prev[cat.id], selected: e.target.checked },
                        }))
                      }
                      className="mt-0.5"
                    />
                    <span>
                      <strong className="font-serif text-base text-[#1c1917]">{cat.label}</strong>
                      <span className="block text-[11px] text-[#57534e]">{cat.focus}</span>
                    </span>
                  </label>
                  <select
                    aria-label={`Desfecho de investigação para ${cat.label}`}
                    value={rec.outcome}
                    onChange={(e) =>
                      setRecords((prev) => ({
                        ...prev,
                        [cat.id]: { ...prev[cat.id], outcome: e.target.value as InvestigationOutcome },
                      }))
                    }
                    className="border border-[#d6d0c4] bg-white px-2 py-1 font-mono text-[10px]"
                  >
                    <option value="NÃO_EXECUTADA">NÃO_EXECUTADA</option>
                    <option value="INDETERMINADA">INDETERMINADA</option>
                    <option value="CONFIRMADA">CONFIRMADA</option>
                    <option value="REFUTADA">REFUTADA</option>
                  </select>
                </div>

                {rec.selected ? (
                  <div className="grid gap-2 pt-1 border-t border-[#e2ddd3]">
                    <label className="block">
                      <span className="font-mono text-[10px] text-[#57534e]">Hipótese investigativa</span>
                      <input
                        type="text"
                        value={rec.hypothesis}
                        onChange={(e) =>
                          setRecords((prev) => ({
                            ...prev,
                            [cat.id]: { ...prev[cat.id], hypothesis: e.target.value },
                          }))
                        }
                        className="mt-0.5 w-full border border-[#d6d0c4] bg-white px-2 py-1 text-xs"
                      />
                    </label>
                    <label className="block">
                      <span className="font-mono text-[10px] text-[#57534e]">Hipótese alternativa concorrente</span>
                      <input
                        type="text"
                        value={rec.alternativeHypothesis}
                        onChange={(e) =>
                          setRecords((prev) => ({
                            ...prev,
                            [cat.id]: { ...prev[cat.id], alternativeHypothesis: e.target.value },
                          }))
                        }
                        className="mt-0.5 w-full border border-[#d6d0c4] bg-white px-2 py-1 text-xs"
                      />
                    </label>
                    <label className="block">
                      <span className="font-mono text-[10px] text-[#57534e]">Evidência &amp; Teste sugerido</span>
                      <input
                        type="text"
                        value={`${rec.favorableEvidence} | Teste: ${rec.suggestedTest}`}
                        onChange={(e) =>
                          setRecords((prev) => ({
                            ...prev,
                            [cat.id]: { ...prev[cat.id], suggestedTest: e.target.value },
                          }))
                        }
                        className="mt-0.5 w-full border border-[#d6d0c4] bg-white px-2 py-1 text-xs"
                      />
                    </label>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Catálogo dos 10 Métodos Candidatos */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2ddd3] pb-3">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1e3a5f]">
              Apêndice A §6 · 10 Métodos Candidatos (Reuso de Labs a–k &amp; Catálogo Transparente)
            </span>
            <h4 className="mt-0.5 font-serif text-xl font-semibold text-[#1c1917]">
              Finalidade, Entradas, Pressupostos, Saídas, Limites e Status Real
            </h4>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
            <Filter className="h-3.5 w-3.5 text-[#57534e]" aria-hidden="true" />
            {(
              [
                { id: 'ALL', label: 'Todos (10)' },
                { id: 'IMPLEMENTADO_NO_APP', label: 'Implementados' },
                { id: 'PARCIAL_EM_LAB', label: 'Parciais' },
                { id: 'CATALOGO_CONCEITUAL', label: 'Catálogo Conceitual' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setMethodFilter(f.id)}
                className={`border px-2.5 py-1 transition-colors ${
                  methodFilter === f.id
                    ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white'
                    : 'border-[#d6d0c4] bg-[#fbf9f5] text-[#44403c]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-[#8c3b19]">
          <strong>Ressalva de Apêndice A §6:</strong> Nenhum dos 10 métodos candidatos foi comparado experimentalmente sobre dados reais independentes nesta execução.
        </p>

        <div className="overflow-x-auto border border-[#e2ddd3]">
          <table className="w-full min-w-[900px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] font-mono uppercase text-[#1c1917]">
                <th className="px-3 py-2">Método</th>
                <th className="px-3 py-2">Finalidade &amp; Entradas</th>
                <th className="px-3 py-2">Pressupostos &amp; Saídas</th>
                <th className="px-3 py-2">Limites</th>
                <th className="px-3 py-2">Implementação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3] bg-white">
              {filteredMethods.map((m) => (
                <tr key={m.id} className="hover:bg-[#fbf9f5]">
                  <td className="px-3 py-2.5 align-top font-semibold text-[#1c1917]">
                    {m.name}
                  </td>
                  <td className="px-3 py-2.5 align-top text-[#292524]">
                    <div>{m.purpose}</div>
                    <div className="mt-1 text-[11px] text-[#57534e]">
                      <strong>Entradas:</strong> {m.inputs}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 align-top text-[#292524]">
                    <div>
                      <strong>Pressupostos:</strong> {m.assumptions}
                    </div>
                    <div className="mt-1 text-[11px] text-[#57534e]">
                      <strong>Saídas:</strong> {m.outputs}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 align-top text-[#8c3b19]">{m.limits}</td>
                  <td className="px-3 py-2.5 align-top font-mono text-[11px]">
                    <div
                      className={`font-semibold ${
                        m.implementationStatus === 'IMPLEMENTADO_NO_APP'
                          ? 'text-[#166534]'
                          : m.implementationStatus === 'PARCIAL_EM_LAB'
                            ? 'text-[#1e3a5f]'
                            : 'text-[#8c3b19]'
                      }`}
                    >
                      {m.implementationStatus}
                    </div>
                    {m.linkedAppHash ? (
                      <button
                        type="button"
                        onClick={() => onNavigateHash(m.linkedAppHash!)}
                        className="mt-1 inline-flex items-center gap-1 text-[#1e3a5f] hover:underline text-left"
                      >
                        <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>{m.linkedAppLabel}</span>
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Registro Qualitativo Estruturado (sem pontuação numérica arbitrária) */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-3">
        <div className="flex items-center gap-2 border-b border-[#e2ddd3] pb-2">
          <FileText className="h-4 w-4 text-[#1e3a5f]" aria-hidden="true" />
          <h4 className="font-serif text-lg font-semibold text-[#1c1917]">
            Registro Qualitativo de Campo &amp; Documentação (Sem Escores Numéricos Arbitrários)
          </h4>
        </div>
        <div className="grid gap-2 sm:grid-cols-4 text-xs">
          <input
            type="text"
            value={newSource}
            onChange={(e) => setNewSource(e.target.value)}
            placeholder="Documento / Entrevista / Portaria"
            className="border border-[#d6d0c4] px-2.5 py-1.5"
          />
          <input
            type="text"
            value={newFinding}
            onChange={(e) => setNewFinding(e.target.value)}
            placeholder="Achado qualitativo observável..."
            className="sm:col-span-2 border border-[#d6d0c4] px-2.5 py-1.5"
          />
          <div className="flex gap-2">
            <input
              type="text"
              value={newLimit}
              onChange={(e) => setNewLimit(e.target.value)}
              placeholder="Limite interpretativo"
              className="flex-1 min-w-0 border border-[#d6d0c4] px-2.5 py-1.5"
            />
            <button
              type="button"
              onClick={addQualitativeEntry}
              className="border border-[#1e3a5f] bg-[#1e3a5f] px-3 py-1.5 font-mono text-xs text-white shrink-0"
            >
              Registrar
            </button>
          </div>
        </div>
        <ul className="divide-y divide-[#e2ddd3] border border-[#e2ddd3] text-xs">
          {qualitativeNotes.map((n) => (
            <li key={n.id} className="px-3 py-2.5 bg-[#fbf9f5]">
              <div className="font-mono font-semibold text-[#1c1917]">
                {n.id} · {n.source}
              </div>
              <p className="mt-0.5 text-[#292524]">{n.finding}</p>
              <p className="mt-0.5 text-[11px] text-[#8c3b19]">Limite: {n.limit}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* 4. Parte II §7.4 & §9 — Regimes, Tendência, Sazonalidade, Composição & Checklist Clínico Contextual */}
      <div className="border border-[#e2ddd3] bg-white p-5 space-y-4">
        <div className="border-b border-[#e2ddd3] pb-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
            Parte II §7.4 &amp; §9 · Transformação Temporal, Contexto Clínico &amp; Catálogo de Detectores
          </span>
          <h4 className="mt-0.5 font-serif text-xl font-semibold text-[#1c1917]">
            Regimes / Composição, Delirium–Sedação–Fragilidade e Separação de Detectores Executados vs. Candidatos
          </h4>
        </div>

        <div className="grid gap-4 lg:grid-cols-2 text-xs">
          <div className="min-w-0 border border-[#e2ddd3] bg-[#fbf9f5] p-4 space-y-2.5">
            <div className="font-mono font-semibold text-[#1e3a5f]">
              Auditoria Estrutural (Etapa 7 — Transformação &amp; Ruptura)
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {(
                [
                  ['regime', 'Mudança de regime operacional'],
                  ['tendencia', 'Tendência secular de longo prazo'],
                  ['sazonalidade', 'Sazonalidade e calendário'],
                  ['composicao', 'Composição demográfica / risco'],
                  ['mudancaInstitucional', 'Portaria / regra institucional M_t'],
                ] as const
              ).map(([k, lbl]) => (
                <label key={k} className="inline-flex items-center gap-2 border border-[#e2ddd3] bg-white px-2.5 py-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={structuralAudits[k]}
                    onChange={(e) => setStructuralAudits((p) => ({ ...p, [k]: e.target.checked }))}
                  />
                  <span>{lbl}</span>
                </label>
              ))}
            </div>
            <p className="text-[11px] text-[#57534e]">
              Ativos nesta investigação: {Object.values(structuralAudits).filter(Boolean).length}/5. Referência obsoleta sem segmentação gera falsos desvios.
            </p>
          </div>

          <div className="min-w-0 border border-[#e2ddd3] bg-[#fbf9f5] p-4 space-y-2.5">
            <div className="font-mono font-semibold text-[#8c3b19]">
              Checklist Clínico Contextual (Ausência de Registro ≠ Irrelevância)
            </div>
            <div className="space-y-2">
              {CLINICAL_CONTEXT_CHECKLIST_3.map((item) => (
                <div key={item.id} className="border border-[#e2ddd3] bg-white p-2.5 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="font-serif text-sm text-[#1c1917]">{item.term}</strong>
                    <select
                      aria-label={`Status documental para ${item.term}`}
                      value={clinicalChecks[item.id]}
                      onChange={(e) =>
                        setClinicalChecks((p) => ({
                          ...p,
                          [item.id]: e.target.value as 'VERIFICAR' | 'REGISTRADO' | 'AUSENTE_SEM_DESCARTAR',
                        }))
                      }
                      className="border border-[#d6d0c4] bg-[#fbf9f5] px-2 py-0.5 font-mono text-[10px]"
                    >
                      <option value="AUSENTE_SEM_DESCARTAR">AUSENTE_SEM_DESCARTAR (≠ 0)</option>
                      <option value="VERIFICAR">EM VERIFICAÇÃO</option>
                      <option value="REGISTRADO">REGISTRADO EM PRONTUÁRIO</option>
                    </select>
                  </div>
                  <p className="text-[#292524]">{item.question}</p>
                  <p className="text-[11px] text-[#8c3b19]">{item.rule}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5 text-xs">
          {DETECTOR_CANDIDATE_METHODS_CATALOG.map((d) => (
            <div key={d.id} className="min-w-0 border border-[#e2ddd3] bg-[#fbf9f5] p-3 space-y-1.5">
              <div className="font-mono text-[10px] font-semibold text-[#1e3a5f]">{d.executionStatus}</div>
              <div className="font-semibold text-[#1c1917]">{d.name}</div>
              <p className="text-[11px] text-[#292524]">{d.applicability}</p>
              <p className="text-[11px] text-[#8c3b19]">{d.limits}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
