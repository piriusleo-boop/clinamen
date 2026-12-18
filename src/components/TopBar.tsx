import { Search, Menu, X } from 'lucide-react';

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
  { key: 'metodo', label: 'Método', hash: '#cap-2' },
  { key: 'inferencia', label: 'Inferência', hash: '#cap-4' },
  { key: 'labs', label: 'Laboratórios', hash: '#labs' },
  { key: 'clinamen', label: 'Clinamen', hash: '#clinamen' },
  { key: 'estudo-pics', label: 'Estudo PICS', hash: '#estudo-pics' },
  { key: 'pramana', label: 'PRAMANA 5.1', hash: '#pramana' },
  { key: 'auditoria', label: 'Auditoria', hash: '#auditoria' },
];

export function TopBar({
  activeSection,
  onNavigateSection,
  onOpenSearch,
  mobileMenuOpen,
  onToggleMobileMenu,
}: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#e2ddd3] bg-[#fbf9f5]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:gap-8 lg:px-8">
        {/* Zona 1: Marca (1 linha) */}
        <a
          href="#cap-0"
          onClick={(e) => {
            e.preventDefault();
            onNavigateSection('fundamentos', '#cap-0');
          }}
          className="flex items-baseline gap-2.5 whitespace-nowrap shrink-0 text-[#1c1917] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1e3a5f]"
        >
          <span className="font-serif text-xl font-semibold tracking-[0.06em] sm:text-2xl">
            LVCRETIVS
          </span>
          <span className="hidden font-mono text-[11px] uppercase tracking-widest text-[#78716c] xl:inline">
            OCKHAM v3.0
          </span>
        </a>

        {/* Zona 2: Navegação Desktop (linha única, concisa) */}
        <nav aria-label="Navegação principal" className="hidden items-center gap-4 lg:gap-6 md:flex">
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
                className={`whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-[#8c3b19] text-[#1c1917]'
                    : 'border-transparent text-[#57534e] hover:text-[#1c1917]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zona 3: Ação primária única + Menu móvel */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 border border-[#d6d0c4] bg-white px-3 py-1.5 text-sm font-medium text-[#1c1917] transition-colors hover:border-[#8c3b19] hover:text-[#8c3b19]"
          >
            <Search className="h-4 w-4 text-[#57534e]" aria-hidden="true" />
            <span className="hidden sm:inline">Índice e Glossário</span>
            <span className="sm:hidden">Buscar</span>
          </button>

          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu de navegação'}
            className="inline-flex items-center justify-center border border-[#d6d0c4] bg-white p-1.5 text-[#1c1917] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menu móvel expandido apenas ao acionar */}
      {mobileMenuOpen ? (
        <nav
          aria-label="Navegação móvel"
          className="border-t border-[#e2ddd3] bg-[#fbf9f5] px-4 py-3 md:hidden"
        >
          <ul className="flex flex-col gap-1">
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
                    className={`block px-2 py-2 text-sm font-medium ${
                      isActive ? 'text-[#8c3b19] underline underline-offset-4' : 'text-[#44403c]'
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
