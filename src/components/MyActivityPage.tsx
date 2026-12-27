import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import type { ItemClaim, LostFoundItem } from '../types';
import { ItemImage } from './ItemImage';
import { ClaimStatusBadge, StatusBadge, getDisplayStatus } from './StatusBadge';

type ActivityTab = 'reports' | 'claims';

interface MyActivityPageProps {
  reports: LostFoundItem[];
  allItems: LostFoundItem[];
  claims: ItemClaim[];
  onSelectItem: (item: LostFoundItem) => void;
  onOpenReport: () => void;
  onBrowseItems: () => void;
}

export function MyActivityPage({
  reports,
  allItems,
  claims,
  onSelectItem,
  onOpenReport,
  onBrowseItems,
}: MyActivityPageProps) {
  const [activeTab, setActiveTab] = useState<ActivityTab>('reports');

  return (
    <section className="border-b border-[#20231D] bg-[#EAE9DF] py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        {/* Heading */}
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-black tracking-[-0.03em] text-[#20231D]">
            Your Activity
          </h1>
          <p className="mt-2 text-base text-[#56594F]">
            Keep track of the items you&apos;ve reported and claims you&apos;ve made.
          </p>
        </div>

        {/* Two simple tabs */}
        <div
          className="mt-8 inline-flex border border-[#20231D]"
          role="tablist"
          aria-label="Activity sections"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reports'}
            onClick={() => setActiveTab('reports')}
            className={`h-11 px-5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#20231D] ${
              activeTab === 'reports'
                ? 'bg-[#B8D957] text-[#20231D]'
                : 'bg-[#EAE9DF] text-[#56594F] hover:bg-[#E0DFD4] hover:text-[#20231D]'
            }`}
          >
            My Reports
            {reports.length > 0 && (
              <span className="ml-2 font-mono text-xs tabular-nums">
                ({reports.length})
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'claims'}
            onClick={() => setActiveTab('claims')}
            className={`h-11 border-l border-[#20231D] px-5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#20231D] ${
              activeTab === 'claims'
                ? 'bg-[#B8D957] text-[#20231D]'
                : 'bg-[#EAE9DF] text-[#56594F] hover:bg-[#E0DFD4] hover:text-[#20231D]'
            }`}
          >
            My Claims
            {claims.length > 0 && (
              <span className="ml-2 font-mono text-xs tabular-nums">
                ({claims.length})
              </span>
            )}
          </button>
        </div>

        {/* Tab content */}
        <div className="mt-6" role="tabpanel">
          {activeTab === 'reports' ? (
            reports.length > 0 ? (
              <ul className="divide-y divide-[#C6C5BA] border border-[#20231D] bg-[#F2F1E9]">
                {reports.map((item) => {
                  const displayStatus = getDisplayStatus(item, claims);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onSelectItem(item)}
                        className="group flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-[#F6F5EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#20231D] sm:gap-5 sm:p-5"
                      >
                        <ItemImage
                          src={item.image}
                          alt={item.imageAlt}
                          category={item.category}
                          name={item.name}
                          className="h-16 w-20 shrink-0 border border-[#DCDCD2] sm:h-[72px] sm:w-24"
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                            <p className="truncate font-display text-base font-bold text-[#20231D]">
                              {item.name}
                            </p>
                            <StatusBadge status={displayStatus} />
                          </div>

                          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#56594F]">
                            <span className="font-medium text-[#20231D]">
                              {item.status === 'found' ? 'Found' : 'Lost'} report
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{item.location}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{item.date}</span>
                          </div>
                        </div>

                        <ChevronRight
                          className="hidden h-4 w-4 shrink-0 text-[#56594F] transition-transform group-hover:translate-x-0.5 group-hover:text-[#20231D] sm:block"
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="border border-[#C6C5BA] bg-[#F2F1E9] px-6 py-14 text-center">
                <p className="font-display text-lg font-bold text-[#20231D]">
                  You haven&apos;t reported anything yet.
                </p>
                <button
                  type="button"
                  onClick={onOpenReport}
                  className="mt-5 inline-flex h-11 items-center justify-center border border-[#20231D] bg-[#B8D957] px-5 text-sm font-semibold text-[#20231D] transition-colors hover:bg-[#20231D] hover:text-[#EAE9DF]"
                >
                  Report an Item
                </button>
              </div>
            )
          ) : claims.length > 0 ? (
            <ul className="divide-y divide-[#C6C5BA] border border-[#20231D] bg-[#F2F1E9]">
              {claims.map((claim) => {
                const item = allItems.find((i) => i.id === claim.itemId);
                const itemDisplayStatus = item
                  ? getDisplayStatus(item, claims)
                  : null;

                return (
                  <li key={claim.id}>
                    {item ? (
                      <button
                        type="button"
                        onClick={() => onSelectItem(item)}
                        className="group flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-[#F6F5EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#20231D] sm:gap-5 sm:p-5"
                      >
                        <ItemImage
                          src={item.image}
                          alt={item.imageAlt}
                          category={item.category}
                          name={item.name}
                          className="h-16 w-20 shrink-0 border border-[#DCDCD2] sm:h-[72px] sm:w-24"
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                            <p className="truncate font-display text-base font-bold text-[#20231D]">
                              {item.name}
                            </p>
                            <ClaimStatusBadge status={claim.status} />
                          </div>

                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#56594F]">
                            <span className="tabular-nums">
                              Claimed {claim.submittedAt}
                            </span>
                            {itemDisplayStatus && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1.5">
                                  <span>Item status:</span>
                                  <StatusBadge status={itemDisplayStatus} />
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <ChevronRight
                          className="hidden h-4 w-4 shrink-0 text-[#56594F] transition-transform group-hover:translate-x-0.5 group-hover:text-[#20231D] sm:block"
                          aria-hidden="true"
                        />
                      </button>
                    ) : (
                      <div className="flex items-center justify-between gap-4 p-4 sm:p-5">
                        <div className="min-w-0">
                          <p className="truncate font-display text-base font-bold text-[#20231D]">
                            Unavailable item
                          </p>
                          <p className="mt-1 text-xs text-[#56594F] tabular-nums">
                            Claimed {claim.submittedAt}
                          </p>
                        </div>
                        <ClaimStatusBadge status={claim.status} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="border border-[#C6C5BA] bg-[#F2F1E9] px-6 py-14 text-center">
              <p className="font-display text-lg font-bold text-[#20231D]">
                You haven&apos;t submitted any claims yet.
              </p>
              <button
                type="button"
                onClick={onBrowseItems}
                className="mt-5 inline-flex h-11 items-center justify-center border border-[#20231D] bg-[#B8D957] px-5 text-sm font-semibold text-[#20231D] transition-colors hover:bg-[#20231D] hover:text-[#EAE9DF]"
              >
                Browse Items
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
