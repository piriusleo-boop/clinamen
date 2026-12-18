import { CheckCircle2, Calculator, Compass, AlertTriangle, HelpCircle, ShieldAlert } from 'lucide-react';
import type { EpistemicState } from '../math/causalDagAndGate';

interface EpistemicMetaProps {
  state: EpistemicState;
  genealogy?: string;
  extra?: string;
}

const STATE_CONFIG: Record<
  EpistemicState,
  { label: string; colorClass: string; Icon: typeof CheckCircle2 }
> = {
  OBSERVADO: {
    label: 'OBSERVADO',
    colorClass: 'text-[#1e3a5f]',
    Icon: CheckCircle2,
  },
  CALCULADO: {
    label: 'CALCULADO',
    colorClass: 'text-[#166534]',
    Icon: Calculator,
  },
  ESTIMADO: {
    label: 'ESTIMADO',
    colorClass: 'text-[#0369a1]',
    Icon: Compass,
  },
  NÃO_VERIFICADO: {
    label: 'NÃO_VERIFICADO',
    colorClass: 'text-[#92400e]',
    Icon: HelpCircle,
  },
  CONFLITANTE: {
    label: 'CONFLITANTE',
    colorClass: 'text-[#b91c1c]',
    Icon: AlertTriangle,
  },
  INSUFICIENTE: {
    label: 'INSUFICIENTE',
    colorClass: 'text-[#991b1b]',
    Icon: ShieldAlert,
  },
};

/**
 * Metadados tipográficos em linha (sem pílulas ou cápsulas decorativas).
 * Codificação dupla explícita: ícone geométrico + texto canônico em fonte monoespaçada.
 */
export function EpistemicMeta({ state, genealogy, extra }: EpistemicMetaProps) {
  const cfg = STATE_CONFIG[state];
  const Icon = cfg.Icon;

  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs tracking-wide text-[#57534e]">
      <span className={`inline-flex items-center gap-1.5 font-semibold ${cfg.colorClass}`}>
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{cfg.label}</span>
      </span>
      {genealogy ? (
        <>
          <span aria-hidden="true" className="text-[#a8a29e]">·</span>
          <span>{genealogy}</span>
        </>
      ) : null}
      {extra ? (
        <>
          <span aria-hidden="true" className="text-[#a8a29e]">·</span>
          <span>{extra}</span>
        </>
      ) : null}
    </div>
  );
}
