import { RotateCcw } from 'lucide-react';
import type {
  LostFoundItem,
  NavFilter,
} from '../types';
import { ItemCard } from './ItemCard';

interface ItemsGridProps {
  items: LostFoundItem[];
  activeNav: NavFilter;
  searchQuery: string;
  inquiryIds: string[];
  onClearFilters: () => void;
  onOpenReport: () => void;
  onSelectItem: (item: LostFoundItem) => void;
}

const HEADING_MAP: Record<NavFilter, string> = {
  all: 'RECENTLY REPORTED',
  lost: 'LOST ITEMS',
  found: 'FOUND ITEMS',
  activity: 'MY ACTIVITY',
};

const LABEL_MAP: Record<NavFilter, string> = {
  all: 'CAMPUS INVENTORY / 001',
  lost: 'MISSING BELONGINGS / 002',
  found: 'RECOVERED OBJECTS / 003',
  activity: 'SESSION LOG / 004',
};

export function ItemsGrid({
  items,
  activeNav,
  searchQuery,
  inquiryIds,
  onClearFilters,
  onOpenReport,
  onSelectItem,
}: ItemsGridProps) {
  const isActivity = activeNav === 'activity';

  return (
    <section id="listings" className="scroll-mt-14 bg-[#EAECE6]">
      {/* Section Header Band */}
      <div className="border-b border-[#C2C5BC]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 py-8 sm:flex-row sm:items-end sm:justify-between sm:px-8 sm:py-10 lg:px-10">
          <div>
            <p className="font-mono text-[11px] tracking-[0.12em] text-[#52554D]">
              {LABEL_MAP[activeNav]}
            </p>
            <h2 className="mt-2 font-display text-[clamp(2rem,4vw,3.1rem)] font-black uppercase leading-none tracking-[-0.035em] text-[#171916]">
              {HEADING_MAP[activeNav]}
            </h2>
          </div>

          <div className="flex items-center gap-4 font-mono text-[12px] text-[#52554D] tabular-nums">
            <span>
              {String(items.length).padStart(2, '0')}{' '}
              {items.length === 1 ? 'RECORD' : 'RECORDS'}
              {searchQuery.trim() ? ` / “${searchQuery.trim().toUpperCase()}”` : ''}
            </span>
          </div>
        </div>
      </div>

      {/* Hairline Editorial Grid */}
      {items.length > 0 ? (
        <div className="mx-auto max-w-[1440px]">
          <div className="grid grid-cols-1 border-l border-[#C2C5BC] sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                onSelect={onSelectItem}
                hasInquiry={inquiryIds.includes(item.id)}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-[1440px] border-b border-[#C2C5BC] px-5 py-20 text-center sm:px-8 lg:px-10">
          <p className="font-display text-2xl font-bold uppercase tracking-[-0.02em] text-[#171916]">
            {isActivity ? 'No activity yet' : 'No matching records'}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#52554D]">
            {isActivity
              ? 'Items you report or send a claim note on during this session will appear here.'
              : 'Try broadening your search terms or clearing the active category filter.'}
          </p>
          <div className="mt-7 flex items-center justify-center gap-3">
            {isActivity ? (
              <button
                type="button"
                onClick={onOpenReport}
                className="inline-flex h-10 items-center justify-center border border-[#171916] bg-[#C8F45A] px-5 font-mono text-xs font-semibold tracking-wider text-[#171916] transition-colors hover:bg-[#171916] hover:text-[#C8F45A]"
              >
                REPORT AN ITEM +
              </button>
            ) : (
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex h-10 items-center gap-2 border border-[#171916] bg-transparent px-4 font-mono text-xs font-medium tracking-wider text-[#171916] transition-colors hover:bg-[#171916] hover:text-[#EAECE6]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                RESET FILTERS
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
