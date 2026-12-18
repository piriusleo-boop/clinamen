import { MathFormula } from '../MathFormula';
import type { PramanaFormulaCardData } from '../../data/pramanaSectionsData';

interface PramanaFormulaCardProps {
  formula: PramanaFormulaCardData;
  onJumpTarget: (target: string) => void;
}

export function PramanaFormulaCard({ formula, onJumpTarget }: PramanaFormulaCardProps) {
  return (
    <article className="border border-[#D8D0C0] border-t-2 border-t-[#A38A55] bg-[#FFFEFA] p-[16px] space-y-[13px] text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8D0C0] pb-[10px]">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#29465B]">
            {formula.sectionRef} · Módulo correspondente
          </span>
          <h4 className="mt-0.5 font-serif text-xl font-semibold text-[#192E40]">{formula.title}</h4>
        </div>
        <button
          type="button"
          onClick={() => onJumpTarget(`pramana:modules:${formula.moduleRef.split(' ')[0]}`)}
          className="border border-[#D8D0C0] bg-[#F6F3EB] px-2.5 py-1 text-xs font-medium text-[#192E40] transition-colors hover:border-[#192E40] whitespace-nowrap shrink-0"
        >
          Abrir demonstração interativa
        </button>
      </div>

      <MathFormula display latex={formula.latex} title="Expressão matemática" />

      <div className="grid gap-[13px] md:grid-cols-2">
        <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-[13px] space-y-[8px]">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#52616A]">
              Notação e convenção
            </span>
            <p className="text-[#252A2D]">{formula.notation}</p>
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#52616A]">
              Significado dos símbolos
            </span>
            <ul className="list-disc pl-4 text-[#252A2D]">
              {formula.symbols.map((sym, i) => (
                <li key={i}>{sym}</li>
              ))}
            </ul>
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#52616A]">
              Unidades e domínio de validade
            </span>
            <p className="text-[#252A2D]">
              <strong>Unidades:</strong> {formula.units}
            </p>
            <p className="text-[#252A2D]">
              <strong>Domínio:</strong> {formula.domain}
            </p>
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#52616A]">
              Pressupostos
            </span>
            <p className="text-[#252A2D]">{formula.assumptions}</p>
          </div>
        </div>

        <div className="border border-[#D8D0C0] bg-[#F6F3EB] p-[13px] space-y-[8px]">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#52616A]">
              Derivação analítica
            </span>
            <p className="text-[#252A2D]">{formula.derivation}</p>
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#52616A]">
              Substituição numérica passo a passo
            </span>
            <p className="text-xs leading-relaxed text-[#252A2D] tabular-nums">
              {formula.stepByStep}
            </p>
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#192E40]">
              Resultado verificado
            </span>
            <p className="text-xs font-semibold text-[#192E40] tabular-nums">
              {formula.result}
            </p>
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#52616A]">
              Interpretação, limitações e critério de refutação
            </span>
            <p className="text-[#252A2D]">
              <strong>Interpretação:</strong> {formula.interpretation}
            </p>
            <p className="text-[#52616A]">
              <strong>Limitações:</strong> {formula.limitations}
            </p>
            <p className="text-[#8A4935]">
              <strong>Critério de refutação:</strong> {formula.falsifier}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
