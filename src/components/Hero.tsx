import { Search, X } from 'lucide-react';
import { HERO_PREVIEW_ITEMS } from '../data/items';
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

  const previewItems = HERO_PREVIEW_ITEMS.map((entry) => ({
    ...entry,
    item: items.find((i) => i.id === entry.id),
  })).filter(
    (entry): entry is (typeof HERO_PREVIEW_ITEMS)[number] & { item: LostFoundItem } =>
      Boolean(entry.item)
  );

  return (
    <section id="top" className="border-b border-[#20231D] bg-[#EAE9DF]">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left column: clear message, search, and two unmistakable actions */}
          <div className="lg:col-span-7">
            <h1 className="font-display text-[clamp(2.4rem,4.9vw,3.9rem)] font-black leading-[1.03] tracking-[-0.035em] text-[#20231D] text-balance">
              Lost something? Found something?{' '}
              <span className="inline-block bg-[#B8D957] px-2 pb-0.5 text-[#20231D]">
                Let&apos;s reunite.
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-base sm:text-lg leading-relaxed text-[#56594F]">
              Report lost belongings or help someone find theirs. Everything in one place.
            </p>

            {/* Prominent Search Bar */}
            <form
              onSubmit={handleSubmit}
              className="mt-8 max-w-xl"
              role="search"
              aria-label="Search lost and found items"
            >
              <div className="flex h-14 items-center gap-3 border border-[#20231D] bg-[#F2F1E9] px-4 focus-within:bg-[#F7F6F0]">
                <Search className="h-5 w-5 shrink-0 text-[#56594F]" aria-hidden="true" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search for keys, ID cards, wallets..."
                  className="h-full w-full bg-transparent text-base text-[#20231D] placeholder:text-[#6A6D62] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-[#56594F] hover:text-[#20231D]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </form>

            {/* Two large, clearly distinguishable action buttons */}
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => onOpenReport('lost')}
                className="inline-flex h-13 items-center justify-center border border-[#20231D] bg-[#20231D] px-6 text-sm font-bold tracking-[0.04em] text-[#EAE9DF] transition-colors hover:bg-[#353930] active:translate-y-px whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20231D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EAE9DF]"
              >
                I LOST SOMETHING
              </button>
              <button
                type="button"
                onClick={() => onOpenReport('found')}
                className="inline-flex h-13 items-center justify-center border border-[#20231D] bg-[#B8D957] px-6 text-sm font-bold tracking-[0.04em] text-[#20231D] transition-colors hover:bg-[#A9CB46] active:translate-y-px whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20231D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EAE9DF]"
              >
                I FOUND SOMETHING
              </button>
            </div>
          </div>

          {/* Right column: clean small editorial item collage */}
          <div className="lg:col-span-5">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {previewItems.map((entry, idx) => {
                const offset = idx % 2 === 1 ? 'sm:translate-y-4' : '';
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onSelectItem(entry.item)}
                    className={`group border border-[#C6C5BA] bg-[#F2F1E9] p-2 text-left transition-colors hover:border-[#20231D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20231D] ${offset}`}
                  >
                    <ItemImage
                      src={entry.item.image}
                      alt={entry.item.imageAlt}
                      category={entry.item.category}
                      name={entry.item.name}
                      className="aspect-[4/3] w-full"
                      imgClassName="group-hover:scale-[1.03]"
                    />
                    <div className="mt-2 flex items-center justify-between gap-2 px-0.5 text-xs">
                      <span className="font-semibold text-[#20231D] truncate">
                        {entry.label}
                      </span>
                      <span
                        className={`shrink-0 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                          entry.item.status === 'found'
                            ? 'bg-[#B8D957] text-[#20231D]'
                            : 'bg-[#20231D] text-[#EAE9DF]'
                        }`}
                      >
                        {entry.item.status === 'found' ? 'Found' : 'Lost'}
                      </span>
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
