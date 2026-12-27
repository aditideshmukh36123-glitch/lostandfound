import { ArrowUpRight, Search, X } from 'lucide-react';
import { HERO_BOARD_SPECIMENS } from '../data/items';
import type { ItemStatus, LostFoundItem } from '../types';
import { ItemImage } from './ItemImage';

interface HeroProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  onOpenReport: (initialStatus: ItemStatus) => void;
  items: LostFoundItem[];
  onSelectItem: (item: LostFoundItem) => void;
}

const SPECIMEN_LAYOUT_CLASSES = [
  'col-span-6 -rotate-[2deg] self-start z-10',
  'col-span-6 rotate-[1.8deg] mt-8 sm:mt-10 z-20',
  'col-span-6 rotate-[1.4deg] -mt-3 sm:-mt-4 ml-2 z-20',
  'col-span-6 -rotate-[1.6deg] mt-3 sm:mt-4 -ml-1 z-10',
];

export function Hero({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onOpenReport,
  items,
  onSelectItem,
}: HeroProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
  };

  const specimens = HERO_BOARD_SPECIMENS.map((spec) => ({
    ...spec,
    item: items.find((it) => it.id === spec.id),
  })).filter(
    (entry): entry is (typeof HERO_BOARD_SPECIMENS)[number] & { item: LostFoundItem } =>
      Boolean(entry.item)
  );

  return (
    <section
      id="top"
      className="border-b border-[#171916] bg-[#EAECE6]"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <div className="grid items-stretch lg:grid-cols-12">
          {/* Left editorial typography column */}
          <div className="flex flex-col justify-between py-12 sm:py-16 lg:col-span-7 lg:border-r lg:border-[#C2C5BC] lg:py-16 lg:pr-12">
            <div>
              <h1 className="font-display text-[clamp(3.1rem,6.9vw,6.1rem)] font-black uppercase leading-[0.9] tracking-[-0.045em] text-[#171916]">
                <span className="block">LOST THINGS.</span>
                <span className="mt-1.5 block">
                  <span className="inline-block bg-[#C8F45A] px-2 pb-0.5 text-[#171916]">
                    FOUND
                  </span>{' '}
                  HERE.
                </span>
              </h1>

              <p className="mt-7 max-w-md text-[15px] sm:text-base leading-relaxed text-[#52554D]">
                A better way to find what disappears around campus.
              </p>
            </div>

            {/* Search & Contrasting Action Controls */}
            <div className="mt-10 lg:mt-14 max-w-xl">
              <form
                onSubmit={handleSubmit}
                role="search"
                aria-label="Search campus inventory"
              >
                <div className="group flex h-13 sm:h-14 items-center gap-3 border border-[#171916] bg-[#EAECE6] px-4 transition-colors duration-150 focus-within:bg-[#F3F5F0]">
                  <Search
                    className="h-4 w-4 shrink-0 text-[#52554D] transition-colors group-focus-within:text-[#171916]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search an item, location or category..."
                    className="h-full w-full bg-transparent text-sm sm:text-[15px] text-[#171916] placeholder:text-[#6A6E65] focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => onSearchChange('')}
                      aria-label="Clear search"
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center text-[#52554D] hover:text-[#171916]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </form>

              <div className="mt-3.5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenReport('lost')}
                  className="inline-flex h-11 items-center justify-center border border-[#171916] bg-[#171916] px-5 font-mono text-xs font-medium tracking-wider text-[#EAECE6] transition-colors duration-150 hover:bg-[#C8F45A] hover:text-[#171916] active:translate-y-px whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171916] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EAECE6]"
                >
                  + I LOST SOMETHING
                </button>
                <button
                  type="button"
                  onClick={() => onOpenReport('found')}
                  className="inline-flex h-11 items-center justify-center border border-[#171916] bg-[#C8F45A] px-5 font-mono text-xs font-semibold tracking-wider text-[#171916] transition-colors duration-150 hover:bg-[#171916] hover:text-[#C8F45A] active:translate-y-px whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171916] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EAECE6]"
                >
                  + I FOUND SOMETHING
                </button>
              </div>
            </div>
          </div>

          {/* Right physical collection board composition */}
          <div className="relative border-t border-[#C2C5BC] py-10 sm:py-14 lg:col-span-5 lg:border-t-0 lg:py-14 lg:pl-10 flex flex-col justify-center">
            {/* Subtle top hairline caption */}
            <div className="mb-6 flex items-center justify-between font-mono text-[10px] tracking-[0.14em] text-[#52554D]">
              <span>COLLECTION BOARD</span>
              <span className="tabular-nums">01 — 04</span>
            </div>

            {/* Asymmetric pinned specimen grid */}
            <div className="relative grid grid-cols-12 gap-3 sm:gap-4 p-2 sm:p-3">
              {/* Hairline board crosshairs */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t border-l border-[#171916]/40"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t border-r border-[#171916]/40"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b border-l border-[#171916]/40"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b border-r border-[#171916]/40"
              />

              {specimens.map((spec, idx) => {
                const isFound = spec.item.status === 'found';
                return (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => onSelectItem(spec.item)}
                    className={`group text-left transition-transform duration-200 ease-out hover:rotate-0 hover:scale-[1.03] hover:z-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171916] ${
                      SPECIMEN_LAYOUT_CLASSES[idx] ?? 'col-span-6'
                    }`}
                  >
                    <div className="relative border border-[#171916]/80 bg-[#F2F3EE] p-1.5 transition-colors group-hover:border-[#171916]">
                      {/* Subtle pin mark */}
                      <span
                        aria-hidden="true"
                        className={`mx-auto mb-1.5 block h-1.5 w-6 ${
                          isFound ? 'bg-[#C8F45A]' : 'bg-[#171916]/15'
                        }`}
                      />
                      <ItemImage
                        src={spec.item.image}
                        alt={spec.item.imageAlt}
                        category={spec.item.category}
                        name={spec.item.name}
                        refCode={spec.item.refCode}
                        className="aspect-[4/3] w-full"
                        imgClassName="group-hover:scale-[1.04]"
                      />
                      <div className="mt-1.5 flex items-center justify-between gap-1 px-0.5 font-mono text-[10px] tracking-wider text-[#171916]">
                        <span className="truncate">
                          {spec.fig} — {spec.shortLabel}
                        </span>
                        <ArrowUpRight
                          className="h-3 w-3 shrink-0 text-[#52554D] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#171916]"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
