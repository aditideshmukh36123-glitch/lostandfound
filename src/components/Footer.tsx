import type { NavFilter } from '../types';

interface FooterProps {
  onSelectNav: (filter: NavFilter) => void;
  onOpenReport: () => void;
}

export function Footer({ onSelectNav, onOpenReport }: FooterProps) {
  const handleLink = (filter: NavFilter) => {
    onSelectNav(filter);
    const el = document.getElementById('listings');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="bg-[#EAECE6]">
      {/* Bottom editorial statement */}
      <div className="border-t border-[#171916]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-5 py-16 sm:px-8 sm:py-24 lg:flex-row lg:items-end lg:px-10">
          <h2 className="font-display text-[clamp(2.5rem,6vw,5.25rem)] font-black uppercase leading-[0.92] tracking-[-0.04em] text-[#171916]">
            <span className="block">ONE CAMPUS.</span>
            <span className="block">
              FEWER{' '}
              <span className="inline-block bg-[#C8F45A] px-2 pb-0.5">
                LOST
              </span>{' '}
              THINGS.
            </span>
          </h2>

          <button
            type="button"
            onClick={onOpenReport}
            className="inline-flex h-12 items-center justify-center border border-[#171916] bg-[#171916] px-6 font-mono text-xs font-medium tracking-wider text-[#EAECE6] transition-colors hover:bg-[#C8F45A] hover:text-[#171916] whitespace-nowrap shrink-0"
          >
            REPORT AN ITEM +
          </button>
        </div>
      </div>

      {/* Minimal footer bar */}
      <div className="border-t border-[#171916]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <div className="flex items-center gap-4">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-display text-lg font-black tracking-[-0.04em] text-[#171916]"
            >
              FOUND.
            </a>
            <span className="font-mono text-[11px] text-[#52554D]">
              CAMPUS LOST &amp; FOUND
            </span>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11px] tracking-[0.06em] text-[#52554D]"
          >
            <button
              type="button"
              onClick={() => handleLink('all')}
              className="hover:text-[#171916]"
            >
              DISCOVER
            </button>
            <span aria-hidden="true" className="text-[#9A9E93]">/</span>
            <button
              type="button"
              onClick={() => handleLink('lost')}
              className="hover:text-[#171916]"
            >
              LOST
            </button>
            <span aria-hidden="true" className="text-[#9A9E93]">/</span>
            <button
              type="button"
              onClick={() => handleLink('found')}
              className="hover:text-[#171916]"
            >
              FOUND
            </button>
            <span aria-hidden="true" className="text-[#9A9E93]">/</span>
            <button
              type="button"
              onClick={() => handleLink('activity')}
              className="hover:text-[#171916]"
            >
              MY ACTIVITY
            </button>
            <span aria-hidden="true" className="text-[#9A9E93]">/</span>
            <span className="tabular-nums">© 2026</span>
          </nav>
        </div>
      </div>
    </footer>
  );
}
