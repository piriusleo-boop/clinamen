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

function formatMethodStatus(status: string): string {
  switch (status) {
    case 'IMPLEMENTADO_NO_APP':
      return 'Operacional neste ambiente';
    case 'PARCIAL_EM_LAB':
      return 'Disponível parcialmente nos laboratórios';
    case 'CATALOGO_CONCEITUAL':
      return 'Referência metodológica';
    default:
      return status;
  }
}

export function ClinamenAnomaliesAndMethods({ onNavigateHash }: ClinamenAnomaliesAndMethodsProps) {
  const [records, setRecords] = useState<Record<string, CategoryLedgerRecord>>(() => {
    const initial: Record<string, CategoryLedgerRecord> = {};
    for (const cat of ANOMALY_CATEGORIES_10) {
      initial[cat.id] = {
        selected: cat.id === 'instrumental' || cat.id === 'semantica' || cat.id === 'estrutural',
        hypothesis: cat.focus,
        favorableEvidence: `Exemplo típico a verificar: ${cat.exampleHint}`,
        alternativeHypothesis: 'Variação aleatória ou confundimento por alteração no processo de registro.',
        suggestedTest: 'Confrontar com os dados originais, o dicionário de códigos e um grupo comparador.',
        outcome: 'NÃO_EXECUTADA',
      };
    }
    return initial;
  });

  const [methodFilter, setMethodFilter] = useState<
    'ALL' | 'IMPLEMENTADO_NO_APP' | 'PARCIAL_EM_LAB' | 'CATALOGO_CONCEITUAL'
  >('ALL');
  const [qualitativeNotes, setQualitativeNotes] = useState<
    { id: string; source: string; finding: string; limit: string }[]
  >([
    {
      id: 'Nota 1',
      source: 'Exame documental do caso das PICS',
      finding:
        'A série de procedimentos (4.203.243 para 7.156.703) não discrimina usuários únicos nem a expansão de unidades cadastradas.',
      limit: 'Observação qualitativa não estima frequência populacional isoladamente.',
    },
  ]);
  const [newSource, setNewSource] = useState('Portaria ou norma operacional');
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
  const [clinicalChecks, setClinicalChecks] = useState<
    Record<string, 'VERIFICAR' | 'REGISTRADO' | 'AUSENTE_SEM_DESCARTAR'>
  >({
    delirium: 'AUSENTE_SEM_DESCARTAR',
    sedacao: 'AUSENTE_SEM_DESCARTAR',
    fragilidade: 'AUSENTE_SEM_DESCARTAR',
  });

  const addQualitativeEntry = () => {
    if (!newSource.trim() || !newFinding.trim()) return;
    setQualitativeNotes((prev) => [
      ...prev,
      {
        id: `Nota ${prev.length + 1}`,
        source: newSource.trim(),
        finding: newFinding.trim(),
        limit: newLimit.trim() || 'Sem nota de limite adicional.',
      },
    ]);
    setNewFinding('');
  };

  return (
    <div className="space-y-6">
      {/* 1. Dez categorias de investigação de anomalias */}
      <div className="space-y-4 border border-[#e2ddd3] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
              Tipologia investigativa · Dez categorias candidatas de anomalia
            </span>
            <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1c1917]">
              Seleção múltipla e registro de hipóteses concorrentes
            </h3>
          </div>
          <span className="border border-[#d6d0c4] bg-[#fbf9f5] px-3 py-1 text-xs font-medium text-[#1c1917] tabular-nums">
            Selecionadas: {selectedCount} de 10
          </span>
        </div>

        <div className="border border-[#1e3a5f]/30 bg-[#f8fafc] px-4 py-2.5 text-xs text-[#1e3a5f]">
          <strong>Distinção metodológica:</strong> As dez categorias abaixo orientam a investigação da origem
          de um desvio e não substituem a classificação epistêmica das evidências (informação observada,
          resultado calculado, resultado estimado, informação não verificada, evidências divergentes ou
          evidências insuficientes).
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {ANOMALY_CATEGORIES_10.map((cat) => {
            const rec = records[cat.id];
            return (
              <div
                key={cat.id}
                className={`space-y-2.5 border p-4 text-xs transition-colors ${
                  rec.selected ? 'border-[#8c3b19] bg-[#fbf9f5]' : 'border-[#e2ddd3] bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <label className="inline-flex cursor-pointer items-start gap-2">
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
                    aria-label={`Situação da investigação para ${cat.label}`}
                    value={rec.outcome}
                    onChange={(e) =>
                      setRecords((prev) => ({
                        ...prev,
                        [cat.id]: { ...prev[cat.id], outcome: e.target.value as InvestigationOutcome },
                      }))
                    }
                    className="border border-[#d6d0c4] bg-white px-2 py-1 text-[11px]"
                  >
                    <option value="NÃO_EXECUTADA">Não avaliada</option>
                    <option value="INDETERMINADA">Indeterminada</option>
                    <option value="CONFIRMADA">Confirmada</option>
                    <option value="REFUTADA">Refutada</option>
                  </select>
                </div>

                {rec.selected ? (
                  <div className="grid gap-2 border-t border-[#e2ddd3] pt-2">
                    <label className="block">
                      <span className="text-[11px] font-medium text-[#57534e]">Hipótese investigativa</span>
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
                      <span className="text-[11px] font-medium text-[#57534e]">Hipótese alternativa concorrente</span>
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
                      <span className="text-[11px] font-medium text-[#57534e]">Evidência e teste sugerido</span>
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

      {/* 2. Catálogo dos dez métodos candidatos */}
      <div className="space-y-4 border border-[#e2ddd3] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2ddd3] pb-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1e3a5f]">
              Catálogo metodológico · Dez métodos candidatos
            </span>
            <h4 className="mt-0.5 font-serif text-xl font-semibold text-[#1c1917]">
              Finalidade, dados de entrada, pressupostos, resultados e limites
            </h4>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <Filter className="h-3.5 w-3.5 text-[#57534e]" aria-hidden="true" />
            {(
              [
                { id: 'ALL', label: 'Todos (10)' },
                { id: 'IMPLEMENTADO_NO_APP', label: 'Operacionais' },
                { id: 'PARCIAL_EM_LAB', label: 'Parciais' },
                { id: 'CATALOGO_CONCEITUAL', label: 'Referência' },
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
          <strong>Ressalva:</strong> Nenhum dos dez métodos candidatos foi comparado experimentalmente em bases
          reais independentes nesta interface.
        </p>

        <div className="overflow-x-auto border border-[#e2ddd3]">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#e2ddd3] bg-[#f3efe7] text-[11px] font-semibold uppercase text-[#1c1917]">
                <th className="px-3 py-2">Método</th>
                <th className="px-3 py-2">Finalidade e dados de entrada</th>
                <th className="px-3 py-2">Pressupostos e resultados</th>
                <th className="px-3 py-2">Limites</th>
                <th className="px-3 py-2">Disponibilidade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ddd3] bg-white">
              {filteredMethods.map((m) => (
                <tr key={m.id} className="hover:bg-[#fbf9f5]">
                  <td className="px-3 py-2.5 align-top font-semibold text-[#1c1917]">{m.name}</td>
                  <td className="px-3 py-2.5 align-top text-[#292524]">
                    <div>{m.purpose}</div>
                    <div className="mt-1 text-[11px] text-[#57534e]">
                      <strong>Dados de entrada:</strong> {m.inputs}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 align-top text-[#292524]">
                    <div>
                      <strong>Pressupostos:</strong> {m.assumptions}
                    </div>
                    <div className="mt-1 text-[11px] text-[#57534e]">
                      <strong>Resultados:</strong> {m.outputs}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 align-top text-[#8c3b19]">{m.limits}</td>
                  <td className="px-3 py-2.5 align-top text-[11px]">
                    <div
                      className={`font-semibold ${
                        m.implementationStatus === 'IMPLEMENTADO_NO_APP'
                          ? 'text-[#166534]'
                          : m.implementationStatus === 'PARCIAL_EM_LAB'
                            ? 'text-[#1e3a5f]'
                            : 'text-[#8c3b19]'
                      }`}
                    >
                      {formatMethodStatus(m.implementationStatus)}
                    </div>
                    {m.linkedAppHash ? (
                      <button
                        type="button"
                        onClick={() => onNavigateHash(m.linkedAppHash!)}
                        className="mt-1 inline-flex items-center gap-1 text-left font-medium text-[#1e3a5f] hover:underline"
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

      {/* 3. Registro qualitativo estruturado */}
      <div className="space-y-3 border border-[#e2ddd3] bg-white p-5">
        <div className="flex items-center gap-2 border-b border-[#e2ddd3] pb-2">
          <FileText className="h-4 w-4 text-[#1e3a5f]" aria-hidden="true" />
          <h4 className="font-serif text-lg font-semibold text-[#1c1917]">
            Registro qualitativo de campo e documentação (sem pontuações numéricas arbitrárias)
          </h4>
        </div>
        <div className="grid gap-2 text-xs sm:grid-cols-4">
          <input
            type="text"
            value={newSource}
            onChange={(e) => setNewSource(e.target.value)}
            placeholder="Documento, entrevista ou portaria"
            className="border border-[#d6d0c4] px-2.5 py-1.5"
          />
          <input
            type="text"
            value={newFinding}
            onChange={(e) => setNewFinding(e.target.value)}
            placeholder="Observação qualitativa verificável..."
            className="border border-[#d6d0c4] px-2.5 py-1.5 sm:col-span-2"
          />
          <div className="flex gap-2">
            <input
              type="text"
              value={newLimit}
              onChange={(e) => setNewLimit(e.target.value)}
              placeholder="Limite interpretativo"
              className="min-w-0 flex-1 border border-[#d6d0c4] px-2.5 py-1.5"
            />
            <button
              type="button"
              onClick={addQualitativeEntry}
              className="shrink-0 border border-[#1e3a5f] bg-[#1e3a5f] px-3 py-1.5 text-xs font-medium text-white"
            >
              Registrar
            </button>
          </div>
        </div>
        <ul className="divide-y divide-[#e2ddd3] border border-[#e2ddd3] text-xs">
          {qualitativeNotes.map((n) => (
            <li key={n.id} className="bg-[#fbf9f5] px-3 py-2.5">
              <div className="font-semibold text-[#1c1917]">
                {n.id} · {n.source}
              </div>
              <p className="mt-0.5 text-[#292524]">{n.finding}</p>
              <p className="mt-0.5 text-[11px] text-[#8c3b19]">Limite: {n.limit}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* 4. Transformação temporal, contexto clínico e detectores */}
      <div className="space-y-4 border border-[#e2ddd3] bg-white p-5">
        <div className="border-b border-[#e2ddd3] pb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#8c3b19]">
            Alterações temporais, contexto clínico e métodos de detecção
          </span>
          <h4 className="mt-0.5 font-serif text-xl font-semibold text-[#1c1917]">
            Mudanças de regime, fatores clínicos contextuais e separação entre métodos avaliados e candidatos
          </h4>
        </div>

        <div className="grid gap-4 text-xs lg:grid-cols-2">
          <div className="min-w-0 space-y-2.5 border border-[#e2ddd3] bg-[#fbf9f5] p-4">
            <div className="font-semibold text-[#1e3a5f]">Verificação de alterações estruturais ao longo do tempo</div>
            <div className="grid gap-2 sm:grid-cols-2">
              {(
                [
                  ['regime', 'Mudança de regime operacional'],
                  ['tendencia', 'Tendência secular de longo prazo'],
                  ['sazonalidade', 'Sazonalidade e calendário'],
                  ['composicao', 'Composição demográfica e de risco'],
                  ['mudancaInstitucional', 'Portaria ou regra institucional de registro'],
                ] as const
              ).map(([k, lbl]) => (
                <label
                  key={k}
                  className="inline-flex cursor-pointer items-center gap-2 border border-[#e2ddd3] bg-white px-2.5 py-2"
                >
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
              Fatores marcados nesta análise: {Object.values(structuralAudits).filter(Boolean).length} de 5. Uma
              referência desatualizada sem segmentação gera falsos desvios.
            </p>
          </div>

          <div className="min-w-0 space-y-2.5 border border-[#e2ddd3] bg-[#fbf9f5] p-4">
            <div className="font-semibold text-[#8c3b19]">
              Verificação clínica contextual (ausência de registro não implica irrelevância)
            </div>
            <div className="space-y-2">
              {CLINICAL_CONTEXT_CHECKLIST_3.map((item) => (
                <div key={item.id} className="space-y-1 border border-[#e2ddd3] bg-white p-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="font-serif text-sm text-[#1c1917]">{item.term}</strong>
                    <select
                      aria-label={`Situação documental para ${item.term}`}
                      value={clinicalChecks[item.id]}
                      onChange={(e) =>
                        setClinicalChecks((p) => ({
                          ...p,
                          [item.id]: e.target.value as 'VERIFICAR' | 'REGISTRADO' | 'AUSENTE_SEM_DESCARTAR',
                        }))
                      }
                      className="border border-[#d6d0c4] bg-[#fbf9f5] px-2 py-0.5 text-[11px]"
                    >
                      <option value="AUSENTE_SEM_DESCARTAR">Ausente no registro (não descartado)</option>
                      <option value="VERIFICAR">Em verificação</option>
                      <option value="REGISTRADO">Registrado em prontuário</option>
                    </select>
                  </div>
                  <p className="text-[#292524]">{item.question}</p>
                  <p className="text-[11px] text-[#8c3b19]">{item.rule}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-3 text-xs md:grid-cols-2 lg:grid-cols-5">
          {DETECTOR_CANDIDATE_METHODS_CATALOG.map((d) => (
            <div key={d.id} className="min-w-0 space-y-1.5 border border-[#e2ddd3] bg-[#fbf9f5] p-3">
              <div className="text-[11px] font-semibold text-[#1e3a5f]">{d.executionStatus}</div>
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
