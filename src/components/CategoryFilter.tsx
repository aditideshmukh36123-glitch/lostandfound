import type { CategoryFilterValue } from '../types';
import { ITEM_CATEGORIES } from '../types';

interface CategoryFilterProps {
  selectedCategory: CategoryFilterValue;
  onSelectCategory: (category: CategoryFilterValue) => void;
  counts: Record<CategoryFilterValue, number>;
}

const ALL_CATEGORIES: CategoryFilterValue[] = ['All', ...ITEM_CATEGORIES];

export function CategoryFilter({
  selectedCategory,
  onSelectCategory,
  counts,
}: CategoryFilterProps) {
  return (
    <div className="border-b border-[#171916] bg-[#EAECE6]">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <div
          className="flex items-center gap-2 sm:gap-3 overflow-x-auto py-3.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label="Filter items by category"
        >
          {ALL_CATEGORIES.map((category, idx) => {
            const isActive = selectedCategory === category;
            const count = counts[category] ?? 0;
            const displayLabel = category === 'All' ? 'ALL' : category.toUpperCase();
            return (
              <div key={category} className="flex items-center gap-2 sm:gap-3 shrink-0">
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
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectCategory(category)}
                  className={`inline-flex items-center gap-1.5 px-2 py-1 font-mono text-[12px] tracking-[0.06em] whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171916] ${
                    isActive
                      ? 'bg-[#C8F45A] font-semibold text-[#171916]'
                      : 'text-[#52554D] hover:text-[#171916]'
                  }`}
                >
                  <span>{displayLabel}</span>
                  <span
                    className={`text-[10px] tabular-nums ${
                      isActive ? 'text-[#171916]/75' : 'text-[#7C8076]'
                    }`}
                  >
                    {String(count).padStart(2, '0')}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
