import { useMemo } from 'react';
import katex from 'katex';

interface MathFormulaProps {
  latex: string;
  display?: boolean;
  title?: string;
  explanation?: string;
}

/**
 * Renderiza expressões LaTeX localmente via KaTeX com proteção explícita contra XSS/DoS
 * (trust: false bloqueia \href/\htmlClass/\htmlStyle perigosos; maxExpand limita recursão).
 */
export function MathFormula({ latex, display = true, title, explanation }: MathFormulaProps) {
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
        {!html ? <code className="font-mono text-xs">{latex}</code> : null}
      </span>
    );
  }

  return (
    <figure className="my-4 min-w-0 max-w-full overflow-hidden border-t border-b border-[#e2ddd3] bg-[#faf7f1] px-4 py-3.5">
      {title ? (
        <figcaption className="mb-2 text-xs font-medium tracking-wide text-[#57534e] uppercase">
          {title}
        </figcaption>
      ) : null}
      <div
        className="min-w-0 max-w-full overflow-x-auto py-1 text-[#1c1917]"
        dangerouslySetInnerHTML={html ? { __html: html } : undefined}
      >
        {!html ? <code className="block font-mono text-xs text-stone-700">{latex}</code> : null}
      </div>
      {explanation ? (
        <p className="mt-2.5 text-sm leading-relaxed text-[#44403c]">{explanation}</p>
      ) : null}
    </figure>
  );
}
