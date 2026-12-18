import { Check } from 'lucide-react';
import { READING_TRAIL } from '../data/auditAndGlossaryData';

interface SidebarIndexProps {
  activeHash: string;
  visitedIds: string[];
  onNavigateHash: (hash: string) => void;
}

const TRAIL_DISPLAY_LABELS: Record<string, string> = {
  '#cap-0': 'Apresentação e tese científica',
  '#cap-1': 'Os seis livros de Lucrécio',
  '#cap-2': 'Método de análise do confundimento',
  '#cap-3': 'Modelos causais e validação',
  '#cap-4': 'Inferência e causalidade',
  '#cap-5': 'Análise de políticas públicas e sociais',
  '#cap-6': 'Estudo aplicado às PICS',
  '#cap-7': 'Critérios de validação e revisão humana',
  '#labs': 'Laboratórios interativos',
  '#auditoria': 'Evidências e validação científica',
};

export function SidebarIndex({
  activeHash,
  visitedIds,
  onNavigateHash,
}: SidebarIndexProps) {
  const visitedSet = new Set(visitedIds);
  const progressPct = Math.round((visitedIds.length / READING_TRAIL.length) * 100);

  return (
    <aside
      aria-label="Sumário e trilha de leitura"
      className="hidden lg:sticky lg:top-[84px] lg:block lg:max-h-[calc(100vh-100px)] lg:w-[276px] lg:shrink-0 lg:overflow-y-auto lg:pr-[8px]"
    >
      <div className="border border-[#D8D0C0] border-t-2 border-t-[#A38A55] bg-[#FFFEFA] p-[16px]">
        <div className="border-b border-[#D8D0C0] pb-[13px]">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-serif text-[16px] font-semibold tracking-wide text-[#192E40]">
              Galeria metodológica
            </h2>
            <span className="text-xs font-medium text-[#52616A] tabular-nums">
              {visitedIds.length}/{READING_TRAIL.length} ({progressPct}%)
            </span>
          </div>
          <div className="mt-[8px] h-[5px] w-full bg-[#E9E3D5]" aria-hidden="true">
            <div
              className="h-full bg-[#192E40] transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="mt-[8px] text-[11px] leading-snug text-[#52616A]">
            Registro das seções consultadas nesta leitura, distinto da verificação das evidências científicas.
          </p>
        </div>

        <nav aria-label="Sumário dos capítulos" className="mt-[13px]">
          <ul className="space-y-[3px]">
            {READING_TRAIL.map((step) => {
              const stepKey = step.targetHash.replace('#', '');
              const isVisited = visitedSet.has(stepKey);
              const isCurrent =
                activeHash === step.targetHash ||
                (step.targetHash === '#labs' && activeHash.startsWith('#lab-'));
              const displayLabel = TRAIL_DISPLAY_LABELS[step.targetHash] ?? step.label;
              return (
                <li key={step.id}>
                  <a
                    href={step.targetHash}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHash(step.targetHash);
                    }}
                    className={`flex items-start justify-between gap-2 px-[8px] py-[6px] text-xs transition-colors duration-150 ${
                      isCurrent
                        ? 'bg-[#E9E3D5] font-semibold text-[#192E40]'
                        : 'text-[#252A2D] hover:bg-[#F6F3EB] hover:text-[#192E40]'
                    }`}
                  >
                    <span className="leading-snug">{displayLabel}</span>
                    <span className="flex items-center gap-1 shrink-0 text-[11px] text-[#52616A] tabular-nums">
                      {isVisited ? (
                        <Check className="h-3.5 w-3.5 text-[#365B49]" aria-label="Consultado" />
                      ) : (
                        step.minutesEstimate
                      )}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-[13px] border-t border-[#D8D0C0] pt-[13px]">
          <div className="mb-[5px] font-serif text-[15px] font-semibold text-[#192E40]">
            Terapêutica do confundimento
          </div>
          <ul className="space-y-[2px] text-xs">
            {[
              { label: 'Síntese metodológica e quadros de análise', hash: '#clinamen' },
              { label: 'Estudo textual e passagens em latim', hash: '#clinamen-terapeutica' },
              { label: 'Mensuração da terapêutica', hash: '#lab-e-terapeutica' },
              { label: 'Fundamentos, critérios e diagrama causal', hash: '#clinamen-foundation' },
              { label: 'Sequência reversível de análise', hash: '#clinamen-workflow' },
              { label: 'Curva de confusão e oito dimensões', hash: '#clinamen-curve' },
              { label: 'Anomalias, contexto e métodos de detecção', hash: '#clinamen-anomalies' },
              { label: 'Aplicação às PICS e sete domínios', hash: '#clinamen-pics' },
              { label: 'Contribuição dos componentes e referências', hash: '#clinamen-ablation' },
            ].map((item) => {
              const isCurrent = activeHash === item.hash;
              return (
                <li key={item.hash}>
                  <a
                    href={item.hash}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHash(item.hash);
                    }}
                    className={`block px-[8px] py-[5px] transition-colors duration-150 ${
                      isCurrent
                        ? 'bg-[#E9E3D5] font-semibold text-[#192E40]'
                        : 'text-[#252A2D] hover:bg-[#F6F3EB] hover:text-[#192E40]'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-[13px] border-t border-[#D8D0C0] pt-[13px]">
          <div className="mb-[5px] font-serif text-[15px] font-semibold text-[#192E40]">
            Estudo de caso das PICS
          </div>
          <ul className="space-y-[2px] text-xs">
            {[
              { label: 'Caracterização dos dados e 24 módulos', hash: '#estudo-pics' },
              { label: 'Evolução quantitativa e versões da série', hash: '#pics-numericos' },
              { label: 'Processo de produção da informação', hash: '#pics-cadeias' },
              { label: 'Hipóteses explicativas e identificabilidade', hash: '#pics-identificabilidade' },
              { label: 'Inferência causal e articulação com Lucrécio', hash: '#pics-causal' },
              { label: 'Origem documental e conclusões', hash: '#pics-proveniencia' },
            ].map((item) => {
              const isCurrent = activeHash === item.hash;
              return (
                <li key={item.hash}>
                  <a
                    href={item.hash}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHash(item.hash);
                    }}
                    className={`block min-w-0 px-[8px] py-[5px] transition-colors duration-150 ${
                      isCurrent
                        ? 'bg-[#E9E3D5] font-semibold text-[#192E40]'
                        : 'text-[#252A2D] hover:bg-[#F6F3EB] hover:text-[#192E40]'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-[13px] border-t border-[#D8D0C0] pt-[13px]">
          <div className="mb-[5px] font-serif text-[15px] font-semibold text-[#29465B]">
            Formalização matemática e estatística
          </div>
          <ul className="space-y-[2px] text-xs">
            {[
              { label: 'Exposição formal completa', hash: '#pramana' },
              { label: 'Quadro integrado de análise (101 tópicos)', hash: '#pramana-metamatrix' },
              { label: 'Módulos matemáticos e estatísticos', hash: '#pramana-modules' },
              { label: 'Etapas da análise e percurso de dependências', hash: '#pramana-workflow' },
              { label: 'Cobertura temática e apêndices', hash: '#pramana-coverage' },
            ].map((item) => {
              const isCurrent = activeHash === item.hash;
              return (
                <li key={item.hash}>
                  <a
                    href={item.hash}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHash(item.hash);
                    }}
                    className={`block px-[8px] py-[5px] transition-colors duration-150 ${
                      isCurrent
                        ? 'bg-[#E9E3D5] font-semibold text-[#192E40]'
                        : 'text-[#252A2D] hover:bg-[#F6F3EB] hover:text-[#192E40]'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </aside>
  );
}
