import { useMemo } from 'react';
import katex from 'katex';

export interface FormulaNotationItem {
  symbol: string;
  meaning: string;
}

interface MathFormulaProps {
  latex: string;
  display?: boolean;
  title?: string;
  explanation?: string;
  notations?: FormulaNotationItem[];
  domainOrConditions?: string;
  interpretation?: string;
  limits?: string;
}

/**
 * Renderiza expressões matemáticas com composição tipográfica formal via KaTeX (§22).
 * Superfície mineral limpa (#FFFEFA), moldura superior/inferior discreta e zero ornamentação interna.
 */
export function MathFormula({
  latex,
  display = true,
  title,
  explanation,
  notations,
  domainOrConditions,
  interpretation,
  limits,
}: MathFormulaProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: display,
        throwOnError: false,
        strict: 'ignore',
        trust: false,
        maxExpand: 1000,
        output: 'htmlAndMathml',
      });
    } catch {
      return '';
    }
  }, [latex, display]);

  if (!display) {
    return (
      <span
        className="inline-block max-w-full overflow-x-auto align-middle text-[0.95em] text-[#252A2D]"
        dangerouslySetInnerHTML={html ? { __html: html } : undefined}
      >
        {!html ? <span className="text-xs italic">{latex}</span> : null}
      </span>
    );
  }

  return (
    <figure className="my-[16px] min-w-0 max-w-full overflow-hidden border border-[#D8D0C0] border-t-[#A38A55] bg-[#FFFEFA] px-[21px] py-[16px]">
      {title ? (
        <figcaption className="mb-[8px] text-xs font-semibold text-[#29465B]">
          {title}
        </figcaption>
      ) : null}
      <div
        className="min-w-0 max-w-full overflow-x-auto py-[5px] text-[#192E40]"
        dangerouslySetInnerHTML={html ? { __html: html } : undefined}
      >
        {!html ? <span className="block text-xs text-[#252A2D]">{latex}</span> : null}
      </div>
      {explanation ? (
        <p className="mt-[13px] text-sm leading-relaxed text-[#252A2D]">{explanation}</p>
      ) : null}
      {notations && notations.length > 0 ? (
        <div className="mt-[13px] border-t border-[#D8D0C0] pt-[10px]">
          <div className="text-xs font-semibold text-[#29465B]">
            Significado dos símbolos
          </div>
          <dl className="mt-[8px] grid gap-x-[21px] gap-y-[5px] text-xs text-[#252A2D] sm:grid-cols-2">
            {notations.map((item) => (
              <div key={item.symbol} className="flex items-baseline gap-2">
                <dt className="shrink-0 font-semibold text-[#192E40]">{item.symbol}:</dt>
                <dd className="leading-relaxed text-[#52616A]">{item.meaning}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
      {domainOrConditions ? (
        <p className="mt-[8px] text-xs leading-relaxed text-[#252A2D]">
          <strong className="text-[#192E40]">Condições de validade e domínio:</strong> {domainOrConditions}
        </p>
      ) : null}
      {interpretation ? (
        <p className="mt-[5px] text-xs leading-relaxed text-[#252A2D]">
          <strong className="text-[#192E40]">Interpretação:</strong> {interpretation}
        </p>
      ) : null}
      {limits ? (
        <p className="mt-[5px] text-xs leading-relaxed text-[#52616A]">
          <strong className="text-[#8A4935]">Limitações:</strong> {limits}
        </p>
      ) : null}
    </figure>
  );
}
