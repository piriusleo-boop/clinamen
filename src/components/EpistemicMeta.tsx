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
    colorClass: 'text-[#192E40]',
    Icon: CheckCircle2,
  },
  CALCULADO: {
    colorClass: 'text-[#365B49]',
    Icon: Calculator,
  },
  ESTIMADO: {
    colorClass: 'text-[#29465B]',
    Icon: Compass,
  },
  NÃO_VERIFICADO: {
    colorClass: 'text-[#80521E]',
    Icon: HelpCircle,
  },
  CONFLITANTE: {
    colorClass: 'text-[#913E35]',
    Icon: AlertTriangle,
  },
  INSUFICIENTE: {
    colorClass: 'text-[#913E35]',
    Icon: ShieldAlert,
  },
};

/**
 * Metadados epistêmicos em linguagem natural e tipografia editorial.
 * Os estados funcionais combinam sempre cor e texto explícito (§10, §32).
 */
export function EpistemicMeta({ state, genealogy, extra }: EpistemicMetaProps) {
  const cfg = STATE_CONFIG[state];
  const Icon = cfg.Icon;
  const label = formatEpistemicLabel(state);

  return (
    <div className="flex flex-col gap-y-1 text-xs text-[#52616A] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-[10px]">
      <span className={`inline-flex items-center gap-1.5 font-semibold ${cfg.colorClass}`}>
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
      {genealogy ? (
        <>
          <span aria-hidden="true" className="hidden text-[#A38A55] sm:inline">·</span>
          <span>{genealogy}</span>
        </>
      ) : null}
      {extra ? (
        <>
          <span aria-hidden="true" className="hidden text-[#A38A55] sm:inline">·</span>
          <span>{extra}</span>
        </>
      ) : null}
    </div>
  );
}
