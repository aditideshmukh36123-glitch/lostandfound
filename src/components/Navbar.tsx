import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { ActiveSection, StudentUser } from '../types';

interface NavbarProps {
  activeSection: ActiveSection;
  reportsCount: number;
  currentUser: StudentUser | null;
  onNavigate: (section: ActiveSection) => void;
  onOpenReport: () => void;
  onOpenLogin: () => void;
  onLogout: () => void;
}

export function Navbar({
  activeSection,
  reportsCount,
  currentUser,
  onNavigate,
  onOpenReport,
  onOpenLogin,
  onLogout,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (section: ActiveSection) => {
    onNavigate(section);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#20231D] bg-[#EAE9DF]/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        {/* Logo */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleNav('home');
          }}
          className="font-display text-xl font-black tracking-[-0.04em] text-[#20231D] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20231D]"
        >
          FOUND.
        </a>

        {/* Primary Links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20231D] ${
              activeSection === 'home'
                ? 'font-semibold text-[#20231D] underline decoration-[#B8D957] decoration-2 underline-offset-8'
                : 'text-[#56594F] hover:text-[#20231D]'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNav('browse')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20231D] ${
              activeSection === 'browse'
                ? 'font-semibold text-[#20231D] underline decoration-[#B8D957] decoration-2 underline-offset-8'
                : 'text-[#56594F] hover:text-[#20231D]'
            }`}
          >
            Browse Items
          </button>
          <button
            type="button"
            onClick={() => handleNav('reports')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20231D] ${
              activeSection === 'reports'
                ? 'font-semibold text-[#20231D] underline decoration-[#B8D957] decoration-2 underline-offset-8'
                : 'text-[#56594F] hover:text-[#20231D]'
            }`}
          >
            My Reports
            {currentUser && reportsCount > 0 && (
              <span className="ml-1.5 font-mono text-xs tabular-nums">
                ({reportsCount})
              </span>
            )}
          </button>
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-4 shrink-0">
          {currentUser ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleNav('reports')}
                className="max-w-[140px] truncate text-sm font-semibold text-[#20231D] hover:underline underline-offset-4"
                title={currentUser.fullName}
              >
                {currentUser.fullName}
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="text-xs font-medium text-[#56594F] underline underline-offset-4 transition-colors hover:text-[#20231D] whitespace-nowrap shrink-0"
              >
                Log out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="text-sm font-medium text-[#56594F] transition-colors hover:text-[#20231D] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20231D]"
            >
              Login
            </button>
          )}
          <button
            type="button"
            onClick={onOpenReport}
            className="inline-flex h-10 items-center justify-center border border-[#20231D] bg-[#B8D957] px-4 text-sm font-semibold text-[#20231D] transition-colors hover:bg-[#20231D] hover:text-[#EAE9DF] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20231D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EAE9DF]"
          >
            Report an Item
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden shrink-0">
          <button
            type="button"
            onClick={onOpenReport}
            className="inline-flex h-9 items-center justify-center border border-[#20231D] bg-[#B8D957] px-3 text-xs font-semibold text-[#20231D] whitespace-nowrap shrink-0"
          >
            Report an Item
          </button>
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center border border-[#20231D] text-[#20231D]"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile"
          className="border-t border-[#20231D] bg-[#EAE9DF] px-5 py-2 md:hidden"
        >
          <div className="flex flex-col divide-y divide-[#C6C5BA]">
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="flex h-11 items-center text-left text-sm font-medium text-[#20231D]"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleNav('browse')}
              className="flex h-11 items-center text-left text-sm font-medium text-[#20231D]"
            >
              Browse Items
            </button>
            <button
              type="button"
              onClick={() => handleNav('reports')}
              className="flex h-11 items-center justify-between text-left text-sm font-medium text-[#20231D]"
            >
              <span>My Reports</span>
              {currentUser && reportsCount > 0 && (
                <span className="font-mono text-xs tabular-nums">({reportsCount})</span>
              )}
            </button>
            {currentUser ? (
              <div className="flex h-11 items-center justify-between text-sm">
                <span className="truncate font-semibold text-[#20231D]">
                  {currentUser.fullName}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogout();
                  }}
                  className="text-xs font-medium text-[#56594F] underline underline-offset-4 hover:text-[#20231D]"
                >
                  Log out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenLogin();
                }}
                className="flex h-11 items-center text-left text-sm font-medium text-[#56594F]"
              >
                Login
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
