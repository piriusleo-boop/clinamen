import { CheckCircle2, Calculator, Compass, AlertTriangle, HelpCircle, ShieldAlert } from 'lucide-react';
import type { EpistemicState } from '../math/causalDagAndGate';
import { formatEpistemicLabel } from '../utils/scientificPresentation';

interface EpistemicMetaProps {
  state: EpistemicState;
  genealogy?: string;
  extra?: string;
}

const STATE_CONFIG: Record<
  EpistemicState,
  { colorClass: string; Icon: typeof CheckCircle2 }
> = {
  OBSERVADO: {
    colorClass: 'text-[#1e3a5f]',
    Icon: CheckCircle2,
  },
  CALCULADO: {
    colorClass: 'text-[#166534]',
    Icon: Calculator,
  },
  ESTIMADO: {
    colorClass: 'text-[#0369a1]',
    Icon: Compass,
  },
  NÃO_VERIFICADO: {
    colorClass: 'text-[#92400e]',
    Icon: HelpCircle,
  },
  CONFLITANTE: {
    colorClass: 'text-[#b91c1c]',
    Icon: AlertTriangle,
  },
  INSUFICIENTE: {
    colorClass: 'text-[#991b1b]',
    Icon: ShieldAlert,
  },
};

/**
 * Metadados epistêmicos em linguagem natural e tipografia editorial.
 */
export function EpistemicMeta({ state, genealogy, extra }: EpistemicMetaProps) {
  const cfg = STATE_CONFIG[state];
  const Icon = cfg.Icon;
  const label = formatEpistemicLabel(state);

  return (
    <div className="flex flex-col gap-y-1 text-xs text-[#57534e] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2.5">
      <span className={`inline-flex items-center gap-1.5 font-semibold ${cfg.colorClass}`}>
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
      {genealogy ? (
        <>
          <span aria-hidden="true" className="hidden text-[#a8a29e] sm:inline">·</span>
          <span>{genealogy}</span>
        </>
      ) : null}
      {extra ? (
        <>
          <span aria-hidden="true" className="hidden text-[#a8a29e] sm:inline">·</span>
          <span>{extra}</span>
        </>
      ) : null}
    </div>
  );
}
