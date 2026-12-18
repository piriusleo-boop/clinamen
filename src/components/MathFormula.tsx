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
 * Renderiza expressões matemáticas com composição tipográfica formal via KaTeX
 * (com proteção contra entrada maliciosa e limite de recursão).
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
        className="inline-block max-w-full overflow-x-auto align-middle text-[0.95em] text-stone-900"
        dangerouslySetInnerHTML={html ? { __html: html } : undefined}
      >
        {!html ? <span className="text-xs italic">{latex}</span> : null}
      </span>
    );
  }

  return (
    <figure className="my-4 min-w-0 max-w-full overflow-hidden border-t border-b border-[#e2ddd3] bg-[#faf7f1] px-4 py-3.5">
      {title ? (
        <figcaption className="mb-2 text-xs font-semibold text-[#57534e]">
          {title}
        </figcaption>
      ) : null}
      <div
        className="min-w-0 max-w-full overflow-x-auto py-1 text-[#1c1917]"
        dangerouslySetInnerHTML={html ? { __html: html } : undefined}
      >
        {!html ? <span className="block text-xs text-stone-700">{latex}</span> : null}
      </div>
      {explanation ? (
        <p className="mt-2.5 text-sm leading-relaxed text-[#44403c]">{explanation}</p>
      ) : null}
      {notations && notations.length > 0 ? (
        <div className="mt-3 border-t border-[#e8e3d9] pt-2.5">
          <div className="text-xs font-semibold text-[#57534e]">
            Significado dos símbolos
          </div>
          <dl className="mt-1.5 grid gap-x-6 gap-y-1 text-xs text-[#44403c] sm:grid-cols-2">
            {notations.map((item) => (
              <div key={item.symbol} className="flex items-baseline gap-2">
                <dt className="shrink-0 font-semibold text-[#1c1917]">{item.symbol}:</dt>
                <dd className="leading-relaxed">{item.meaning}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
      {domainOrConditions ? (
        <p className="mt-2 text-xs leading-relaxed text-[#44403c]">
          <strong className="text-[#1c1917]">Condições de validade e domínio:</strong> {domainOrConditions}
        </p>
      ) : null}
      {interpretation ? (
        <p className="mt-1.5 text-xs leading-relaxed text-[#44403c]">
          <strong className="text-[#1c1917]">Interpretação:</strong> {interpretation}
        </p>
      ) : null}
      {limits ? (
        <p className="mt-1.5 text-xs leading-relaxed text-[#78716c]">
          <strong className="text-[#57534e]">Limitações:</strong> {limits}
        </p>
      ) : null}
    </figure>
  );
}
