import { Search, Menu, X } from 'lucide-react';
import { ClinamenEmblem, HellenicMeanderFrieze } from './HellenicGeometry';

export type PrimarySectionKey =
  | 'fundamentos'
  | 'metodo'
  | 'inferencia'
  | 'labs'
  | 'clinamen'
  | 'estudo-pics'
  | 'pramana'
  | 'auditoria';

interface TopBarProps {
  activeSection: PrimarySectionKey;
  onNavigateSection: (section: PrimarySectionKey, hash: string) => void;
  onOpenSearch: () => void;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
}

const NAV_ITEMS: { key: PrimarySectionKey; label: string; hash: string }[] = [
  { key: 'fundamentos', label: 'Fundamentos', hash: '#cap-0' },
  { key: 'metodo', label: 'Método de análise', hash: '#cap-2' },
  { key: 'inferencia', label: 'Inferência e causalidade', hash: '#cap-4' },
  { key: 'labs', label: 'Laboratórios', hash: '#labs' },
  { key: 'clinamen', label: 'Terapêutica do confundimento', hash: '#clinamen' },
  { key: 'estudo-pics', label: 'Estudo de caso das PICS', hash: '#estudo-pics' },
  { key: 'pramana', label: 'Formalização matemática e estatística', hash: '#pramana' },
  { key: 'auditoria', label: 'Evidências e validação científica', hash: '#auditoria' },
];

export function TopBar({
  activeSection,
  onNavigateSection,
  onOpenSearch,
  mobileMenuOpen,
  onToggleMobileMenu,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-t-2 border-t-[#A38A55] border-b border-[#D8D0C0] bg-[#F6F3EB]">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-[8px] px-[13px] py-[10px] sm:px-[16px] 2xl:gap-[13px] 2xl:px-[21px]">
        {/* Pórtico institucional: emblema geométrico + inscrição clássica CLINAMEN */}
        <a
          href="#cap-0"
          onClick={(e) => {
            e.preventDefault();
            onNavigateSection('fundamentos', '#cap-0');
          }}
          className="inline-flex items-center gap-[7px] whitespace-nowrap shrink-0 text-[#192E40] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#192E40]"
        >
          <ClinamenEmblem size={26} className="shrink-0" />
          <span className="font-serif text-[19px] font-semibold tracking-[0.15em] text-[#192E40] leading-none 2xl:text-[21px] 2xl:tracking-[0.18em]">
            CLINAMEN
          </span>
        </a>

        {/* Navegação principal em 8 seções científicas */}
        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-[9px] xl:flex 2xl:gap-[14px]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.key;
            return (
              <a
                key={item.key}
                href={item.hash}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection(item.key, item.hash);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 border-b-2 py-[5px] text-[11px] font-medium tracking-[-0.01em] transition-colors duration-150 2xl:text-[11.5px] 2xl:tracking-normal ${
                  isActive
                    ? 'border-[#192E40] text-[#192E40]'
                    : 'border-transparent text-[#52616A] hover:border-[#A38A55] hover:text-[#192E40]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Busca de glossário + menu responsivo */}
        <div className="flex items-center gap-[8px] shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex min-h-[36px] items-center gap-[6px] whitespace-nowrap shrink-0 border border-[#D8D0C0] bg-[#FFFEFA] px-[10px] py-[6px] text-[11px] font-medium text-[#192E40] transition-colors duration-150 hover:border-[#192E40] hover:bg-[#E9E3D5] 2xl:px-[13px] 2xl:text-xs"
          >
            <Search className="h-3.5 w-3.5 text-[#52616A]" aria-hidden="true" />
            <span className="hidden sm:inline">Glossário</span>
            <span className="sm:hidden">Buscar</span>
          </button>

          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu de navegação'}
            className="inline-flex h-[40px] w-[40px] items-center justify-center border border-[#D8D0C0] bg-[#FFFEFA] text-[#192E40] transition-colors hover:border-[#192E40] xl:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Friso de meandro helênico legível sob o entablamento superior (§10) */}
      <div className="border-t border-[#A38A55]/50 bg-[#EFEAE0]">
        <div className="mx-auto max-w-[1440px] px-[13px] sm:px-[21px]">
          <HellenicMeanderFrieze tiles={70} className="opacity-85" />
        </div>
      </div>

      {/* Menu expandido em telas menores que xl */}
      {mobileMenuOpen ? (
        <nav
          aria-label="Navegação secundária"
          className="border-t border-[#D8D0C0] bg-[#FFFEFA] px-[13px] py-[13px] xl:hidden"
        >
          <ul className="grid gap-[5px] sm:grid-cols-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.key;
              return (
                <li key={item.key}>
                  <a
                    href={item.hash}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateSection(item.key, item.hash);
                    }}
                    className={`flex min-h-[44px] items-center px-[10px] py-[8px] text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#E9E3D5] text-[#192E40] underline decoration-[#80683C] underline-offset-4'
                        : 'text-[#252A2D] hover:bg-[#F6F3EB] hover:text-[#192E40]'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
