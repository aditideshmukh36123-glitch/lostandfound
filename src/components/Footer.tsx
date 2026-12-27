import type { ActiveSection } from '../types';

interface FooterProps {
  onNavigate: (section: ActiveSection) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#EAE9DF]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home');
            }}
            className="font-display text-lg font-black tracking-[-0.04em] text-[#20231D]"
          >
            FOUND.
          </a>
          <p className="mt-1 text-sm text-[#56594F]">
            Lost &amp; found for campus, made simple.
          </p>
        </div>

        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center gap-6 text-sm text-[#56594F]"
        >
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="transition-colors hover:text-[#20231D]"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => onNavigate('browse')}
            className="transition-colors hover:text-[#20231D]"
          >
            Browse Items
          </button>
          <button
            type="button"
            onClick={() => onNavigate('reports')}
            className="transition-colors hover:text-[#20231D]"
          >
            My Reports
          </button>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="transition-colors hover:text-[#20231D]"
          >
            Admin
          </button>
          <span className="text-[#56594F]/80">© 2026 FOUND.</span>
        </nav>
      </div>
    </footer>
  );
}
