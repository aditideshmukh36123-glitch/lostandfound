import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { NavFilter } from '../types';

interface NavbarProps {
  activeNav: NavFilter;
  activityCount: number;
  onSelectNav: (filter: NavFilter) => void;
  onOpenReport: () => void;
}

const NAV_ITEMS: { id: NavFilter; label: string }[] = [
  { id: 'all', label: 'Discover' },
  { id: 'lost', label: 'Lost' },
  { id: 'found', label: 'Found' },
  { id: 'activity', label: 'My Activity' },
];

export function Navbar({
  activeNav,
  activityCount,
  onSelectNav,
  onOpenReport,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (filter: NavFilter) => {
    onSelectNav(filter);
    setMobileMenuOpen(false);
    const section = document.getElementById('listings');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#171916] bg-[#EAECE6]/95 backdrop-blur-xs">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-10">
        {/* Zone 1: Bold typographic wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectNav('all');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-xl font-black tracking-[-0.04em] text-[#171916] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171916]"
        >
          FOUND.
        </a>

        {/* Zone 2: Minimal navigation links with slash dividers */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-3 text-[13px] font-medium"
        >
          {NAV_ITEMS.map((item, idx) => {
            const isActive = activeNav === item.id;
            return (
              <div key={item.id} className="flex items-center gap-3">
                {idx > 0 && (
                  <span
                    aria-hidden="true"
                    className="select-none font-mono text-[11px] text-[#9A9E93]"
                  >
                    /
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`relative px-1.5 py-0.5 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171916] ${
                    isActive
                      ? 'bg-[#C8F45A] font-semibold text-[#171916]'
                      : 'text-[#52554D] hover:text-[#171916]'
                  }`}
                >
                  {item.label}
                  {item.id === 'activity' && activityCount > 0 && (
                    <span className="ml-1 font-mono text-[11px] tabular-nums">
                      ({activityCount})
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </nav>

        {/* Zone 3: Crisp report action */}
        <div className="hidden md:flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenReport}
            className="inline-flex h-8 items-center justify-center border border-[#171916] bg-[#C8F45A] px-3.5 font-mono text-[11px] font-semibold tracking-wider text-[#171916] transition-colors duration-150 hover:bg-[#171916] hover:text-[#C8F45A] active:translate-y-px whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171916] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EAECE6]"
          >
            REPORT AN ITEM +
          </button>
        </div>

        {/* Mobile actions */}
        <div className="flex items-center gap-2 md:hidden shrink-0">
          <button
            type="button"
            onClick={onOpenReport}
            className="inline-flex h-8 items-center justify-center border border-[#171916] bg-[#C8F45A] px-2.5 font-mono text-[10px] font-semibold tracking-wider text-[#171916] whitespace-nowrap shrink-0"
          >
            REPORT +
          </button>
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center border border-[#171916] text-[#171916]"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="border-t border-[#171916] bg-[#EAECE6] md:hidden">
          <nav aria-label="Mobile" className="flex flex-col divide-y divide-[#C2C5BC] px-5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex h-11 items-center justify-between text-left text-sm font-medium ${
                    isActive ? 'font-bold text-[#171916]' : 'text-[#52554D]'
                  }`}
                >
                  <span>
                    {item.label}
                    {item.id === 'activity' && activityCount > 0 && (
                      <span className="ml-1.5 font-mono text-xs tabular-nums">
                        ({activityCount})
                      </span>
                    )}
                  </span>
                  {isActive && (
                    <span className="h-2 w-2 bg-[#C8F45A] border border-[#171916]" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
