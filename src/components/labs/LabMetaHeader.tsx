import { RotateCcw, AlertOctagon } from 'lucide-react';
import { MathFormula } from '../MathFormula';

export type DataProvenance = 'SINTÉTICO' | 'DOCUMENTAL' | 'INSERIDO';

interface LabMetaHeaderProps {
  labCode: string;
  title: string;
  provenance: DataProvenance;
  unit: string;
  assumptions: string;
  formulaLatex: string;
  substitutionText: string;
  onReset: () => void;
  errorMessage?: string | null;
}

export function LabMetaHeader({
  labCode,
  title,
  provenance,
  unit,
  assumptions,
  formulaLatex,
  substitutionText,
  onReset,
  errorMessage,
}: LabMetaHeaderProps) {
  return (
    <div className="mb-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2ddd3] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs tracking-wide text-[#57534e]">
            <span className="font-semibold uppercase text-[#8c3b19]">Lab ({labCode})</span>
            <span aria-hidden="true" className="text-[#a8a29e]">·</span>
            <span
              className={`font-semibold ${
                provenance === 'DOCUMENTAL'
                  ? 'text-[#1e3a5f]'
                  : provenance === 'INSERIDO'
                    ? 'text-[#166534]'
                    : 'text-[#57534e]'
              }`}
            >
              PROVENIÊNCIA: {provenance}
            </span>
            <span aria-hidden="true" className="text-[#a8a29e]">·</span>
            <span>Unidade: {unit}</span>
          </div>
          <h3 className="mt-1 font-serif text-2xl font-semibold text-[#1c1917]">{title}</h3>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 border border-[#d6d0c4] bg-white px-3 py-1.5 font-mono text-xs text-[#292524] transition-colors hover:border-[#8c3b19] hover:text-[#8c3b19] whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Restaurar padrão</span>
        </button>
      </div>

      <div className="space-y-3">
        <div className="min-w-0">
          <MathFormula latex={formulaLatex} title="Fórmula Ativa" />
        </div>
        <div className="grid min-w-0 gap-4 border-t border-b border-[#e2ddd3] bg-[#faf7f1] px-4 py-3 text-xs lg:grid-cols-2">
          <div className="min-w-0">
            <div className="font-mono font-semibold uppercase tracking-wider text-[#57534e]">
              Substituição Numérica Corrente
            </div>
            <p className="mt-1 font-mono leading-relaxed text-[#1c1917] tabular-nums break-words">
              {substitutionText}
            </p>
          </div>
          <div className="min-w-0 border-t border-[#e2ddd3] pt-2 text-[#44403c] lg:border-t-0 lg:pt-0">
            <div className="font-mono font-semibold uppercase tracking-wider text-[#57534e]">
              Pressupostos &amp; Escopo
            </div>
            <p className="mt-1 leading-relaxed">{assumptions}</p>
          </div>
        </div>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 border border-[#b91c1c] bg-[#fef2f2] px-4 py-3 text-sm text-[#991b1b]"
        >
          <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <div className="font-mono text-xs font-semibold uppercase">
              Bloqueio Fail-Closed · Indefinido
            </div>
            <p className="mt-0.5">{errorMessage}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
