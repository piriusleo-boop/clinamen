import { MathFormula } from '../MathFormula';
import type { PramanaFormulaCardData } from '../../data/pramanaSectionsData';

interface PramanaFormulaCardProps {
  formula: PramanaFormulaCardData;
  onJumpTarget: (target: string) => void;
}

export function PramanaFormulaCard({ formula, onJumpTarget }: PramanaFormulaCardProps) {
  return (
    <article className="border border-[#e2ddd3] bg-white p-4 space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2ddd3] pb-2.5">
        <div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8c3b19]">
            {formula.sectionRef} · Módulo {formula.moduleRef}
          </span>
          <h4 className="mt-0.5 font-serif text-lg font-semibold text-[#1c1917]">{formula.title}</h4>
        </div>
        <button
          type="button"
          onClick={() => onJumpTarget(`pramana:modules:${formula.moduleRef.split(' ')[0]}`)}
          className="border border-[#d6d0c4] bg-[#faf7f1] px-2.5 py-1 font-mono text-[11px] text-[#1e3a5f] transition-colors hover:border-[#1e3a5f] whitespace-nowrap shrink-0"
        >
          Abrir no módulo {formula.moduleRef}
        </button>
      </div>

      <MathFormula latex={formula.latex} title="Notação Canônica (KaTeX estrito)" />

      <div className="grid gap-3 md:grid-cols-2">
        <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-3 space-y-1.5">
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#57534e]">
              Notação &amp; Convenção
            </span>
            <p className="text-[#292524]">{formula.notation}</p>
          </div>
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#57534e]">
              Símbolos
            </span>
            <ul className="list-disc pl-4 text-[#292524]">
              {formula.symbols.map((sym, i) => (
                <li key={i}>{sym}</li>
              ))}
            </ul>
          </div>
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#57534e]">
              Unidades &amp; Domínio
            </span>
            <p className="text-[#292524]">
              <strong>Unidades:</strong> {formula.units}
            </p>
            <p className="text-[#292524]">
              <strong>Domínio:</strong> {formula.domain}
            </p>
          </div>
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#57534e]">
              Pressupostos
            </span>
            <p className="text-[#292524]">{formula.assumptions}</p>
          </div>
        </div>

        <div className="border border-[#e2ddd3] bg-[#fbf9f5] p-3 space-y-1.5">
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#57534e]">
              Derivação Analítica
            </span>
            <p className="text-[#292524]">{formula.derivation}</p>
          </div>
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#57534e]">
              Substituição Numérica Passo a Passo
            </span>
            <p className="font-mono text-[11px] leading-relaxed text-[#1c1917] tabular-nums">
              {formula.stepByStep}
            </p>
          </div>
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1e3a5f]">
              Resultado Verificado
            </span>
            <p className="font-mono text-[11px] font-semibold text-[#1e3a5f] tabular-nums">
              {formula.result}
            </p>
          </div>
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#57534e]">
              Interpretação, Limitações &amp; Falseador
            </span>
            <p className="text-[#292524]">
              <strong>Interpretação:</strong> {formula.interpretation}
            </p>
            <p className="text-[#57534e]">
              <strong>Limitações:</strong> {formula.limitations}
            </p>
            <p className="text-[#8c3b19]">
              <strong>Falseador:</strong> {formula.falsifier}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
