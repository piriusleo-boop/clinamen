import { RotateCcw, AlertOctagon } from 'lucide-react';
import { MathFormula, type FormulaNotationItem } from '../MathFormula';
import {
  formatProvenanceLabel,
  formatScientificErrorMessage,
} from '../../utils/scientificPresentation';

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
  problemStatement?: string;
  notations?: FormulaNotationItem[];
  limits?: string;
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
  problemStatement,
  notations,
  limits,
}: LabMetaHeaderProps) {
  const provenanceLabel = formatProvenanceLabel(provenance);
  const formattedError = errorMessage ? formatScientificErrorMessage(errorMessage) : null;

  return (
    <div className="mb-[21px] space-y-[16px]">
      <div className="flex flex-wrap items-start justify-between gap-[13px] border-b border-[#D8D0C0] pb-[16px]">
        <div>
          <div className="flex flex-wrap items-center gap-x-[10px] gap-y-1 text-xs text-[#52616A]">
            <span className="font-semibold text-[#192E40]">Laboratório ({labCode})</span>
            <span aria-hidden="true" className="text-[#A38A55]">·</span>
            <span
              className={`font-medium ${
                provenance === 'DOCUMENTAL'
                  ? 'text-[#192E40]'
                  : provenance === 'INSERIDO'
                    ? 'text-[#365B49]'
                    : 'text-[#52616A]'
              }`}
            >
              Origem dos dados: {provenanceLabel}
            </span>
            <span aria-hidden="true" className="text-[#A38A55]">·</span>
            <span>Unidade de medida: {unit}</span>
          </div>
          <h3 className="mt-[5px] font-serif text-[26px] font-semibold leading-tight text-[#192E40]">
            {title}
          </h3>
          {problemStatement ? (
            <p className="prose-measure mt-[8px] text-sm leading-relaxed text-[#252A2D]">
              {problemStatement}
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 border border-[#D8D0C0] bg-[#F6F3EB] px-[13px] py-[7px] text-xs font-medium text-[#192E40] transition-colors duration-150 hover:border-[#192E40] hover:bg-[#E9E3D5] whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Restaurar exemplo</span>
        </button>
      </div>

      <div className="space-y-[13px]">
        <div className="min-w-0">
          <MathFormula
            latex={formulaLatex}
            title="Modelo matemático"
            notations={notations}
            domainOrConditions={assumptions}
            limits={limits}
          />
        </div>
        <div className="grid min-w-0 gap-[16px] border border-[#D8D0C0] bg-[#F6F3EB] px-[16px] py-[13px] text-xs lg:grid-cols-2">
          <div className="min-w-0">
            <div className="font-semibold text-[#29465B]">
              Cálculo com os valores atuais
            </div>
            <p className="mt-1 leading-relaxed text-[#252A2D] tabular-nums break-words">
              {substitutionText}
            </p>
          </div>
          <div className="min-w-0 border-t border-[#D8D0C0] pt-[8px] text-[#52616A] lg:border-t-0 lg:border-l lg:pl-[16px] lg:pt-0">
            <div className="font-semibold text-[#29465B]">
              Condições e escopo metodológico
            </div>
            <p className="mt-1 leading-relaxed">{assumptions}</p>
          </div>
        </div>
      </div>

      {formattedError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 border border-[#913E35] bg-[#FBF3F2] px-[16px] py-[13px] text-sm text-[#913E35]"
        >
          <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <div className="text-xs font-semibold">
              Cálculo não realizado — condição matemática não atendida
            </div>
            <p className="mt-0.5">{formattedError}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
