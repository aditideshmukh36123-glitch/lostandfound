import { ArrowUpRight } from 'lucide-react';
import type { LostFoundItem } from '../types';
import { ItemImage } from './ItemImage';

interface ItemCardProps {
  item: LostFoundItem;
  onSelect: (item: LostFoundItem) => void;
  hasInquiry?: boolean;
}

export function ItemCard({ item, onSelect, hasInquiry = false }: ItemCardProps) {
  const isFound = item.status === 'found';

  return (
    <article className="swiss-enter group border-b border-r border-[#C2C5BC] bg-[#EAECE6]">
      <button
        type="button"
        onClick={() => onSelect(item)}
        className="flex h-full w-full flex-col p-5 sm:p-6 text-left transition-colors duration-150 hover:bg-[#E1E4DC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#171916]"
      >
        {/* Top technical metadata line */}
        <div className="mb-4 flex items-center justify-between gap-3 font-mono text-[11px] tracking-[0.06em]">
          <span className="text-[#52554D] tabular-nums">NO. {item.refCode}</span>
          <span
            className={`inline-flex items-center gap-1.5 font-semibold ${
              isFound
                ? 'bg-[#C8F45A] px-1.5 py-0.5 text-[#171916]'
                : 'text-[#B8391A]'
            }`}
          >
            {!isFound && (
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 bg-[#B8391A]"
              />
            )}
            {isFound ? 'FOUND' : 'LOST'}
          </span>
        </div>

        {/* Crisp archival studio photo */}
        <ItemImage
          src={item.image}
          alt={item.imageAlt}
          category={item.category}
          name={item.name}
          refCode={item.refCode}
          className="aspect-[4/3] w-full border border-[#D4D7CE]"
          imgClassName="group-hover:scale-[1.03]"
        />

        {/* Item name & concise metadata */}
        <div className="mt-5 flex flex-1 flex-col">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-lg font-bold leading-snug tracking-[-0.02em] text-[#171916]">
              {item.name}
            </h3>
            <ArrowUpRight
              className="mt-0.5 h-4 w-4 shrink-0 text-[#6A6E65] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#171916]"
              aria-hidden="true"
            />
          </div>

          <div className="mt-auto pt-5 flex items-end justify-between gap-4 border-t border-[#D2D5CC] font-mono text-[11px] text-[#52554D]">
            <span className="truncate">{item.location}</span>
            <span className="shrink-0 tabular-nums">{item.date}</span>
          </div>

          {(item.userSubmitted || hasInquiry) && (
            <div className="mt-2 font-mono text-[10px] tracking-[0.06em] text-[#4A523B]">
              {item.userSubmitted ? 'POSTED BY YOU' : 'MESSAGE SENT'}
            </div>
          )}
        </div>
      </button>
    </article>
  );
}
