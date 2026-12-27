import type { BrowseFilter, ItemClaim, LostFoundItem } from '../types';
import { ItemCard } from './ItemCard';
import { getDisplayStatus } from './StatusBadge';

interface ItemsGridProps {
  items: LostFoundItem[];
  claims: ItemClaim[];
  heading: string;
  isReportsView: boolean;
  browseFilter: BrowseFilter;
  onSelectFilter: (filter: BrowseFilter) => void;
  searchQuery: string;
  onClearFilters: () => void;
  onOpenReport: () => void;
  onSelectItem: (item: LostFoundItem) => void;
}

const FILTERS: { id: BrowseFilter; label: string }[] = [
  { id: 'all', label: 'All Items' },
  { id: 'lost', label: 'Lost' },
  { id: 'found', label: 'Found' },
];

export function ItemsGrid({
  items,
  claims,
  heading,
  isReportsView,
  browseFilter,
  onSelectFilter,
  searchQuery,
  onClearFilters,
  onOpenReport,
  onSelectItem,
}: ItemsGridProps) {
  return (
    <section
      id="browse"
      className="scroll-mt-16 border-b border-[#20231D] bg-[#EAE9DF] py-14 sm:py-18"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Heading + 3 simple filters */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-black tracking-[-0.03em] text-[#20231D]">
              {heading}
            </h2>
            {searchQuery.trim() && (
              <p className="mt-1.5 text-sm text-[#56594F]">
                Showing results for “{searchQuery.trim()}”
              </p>
            )}
          </div>

          {!isReportsView && (
            <div
              className="inline-flex self-start border border-[#20231D] sm:self-auto"
              role="group"
              aria-label="Filter items"
            >
              {FILTERS.map((filter, idx) => {
                const active = browseFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => onSelectFilter(filter.id)}
                    className={`h-10 px-4 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#20231D] ${
                      idx > 0 ? 'border-l border-[#20231D]' : ''
                    } ${
                      active
                        ? filter.id === 'lost'
                          ? 'bg-[#20231D] text-[#EAE9DF]'
                          : 'bg-[#B8D957] text-[#20231D]'
                        : 'bg-[#EAE9DF] text-[#56594F] hover:bg-[#E0DFD4] hover:text-[#20231D]'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Grid or Empty State */}
        {items.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                displayStatus={getDisplayStatus(item, claims)}
                onSelect={onSelectItem}
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 border border-[#C6C5BA] bg-[#F2F1E9] px-6 py-14 text-center">
            <p className="font-display text-xl font-bold text-[#20231D]">
              {isReportsView ? 'No reports yet' : 'No matching items found'}
            </p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-[#56594F]">
              {isReportsView
                ? 'Items you post or message will appear here so you can easily keep track of them.'
                : 'Try a different search term or switch back to All Items.'}
            </p>
            <div className="mt-6">
              {isReportsView ? (
                <button
                  type="button"
                  onClick={onOpenReport}
                  className="inline-flex h-10 items-center justify-center border border-[#20231D] bg-[#B8D957] px-5 text-sm font-semibold text-[#20231D] transition-colors hover:bg-[#20231D] hover:text-[#EAE9DF]"
                >
                  Report an Item
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClearFilters}
                  className="inline-flex h-10 items-center justify-center border border-[#20231D] bg-[#EAE9DF] px-5 text-sm font-semibold text-[#20231D] transition-colors hover:bg-[#20231D] hover:text-[#EAE9DF]"
                >
                  Show All Items
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
