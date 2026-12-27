import type { ListingStatus, LostFoundItem } from '../types';
import { ItemImage } from './ItemImage';
import { StatusBadge } from './StatusBadge';

interface ItemCardProps {
  item: LostFoundItem;
  displayStatus: ListingStatus;
  onSelect: (item: LostFoundItem) => void;
}

export function ItemCard({ item, displayStatus, onSelect }: ItemCardProps) {
  return (
    <article className="swiss-enter group">
      <button
        type="button"
        onClick={() => onSelect(item)}
        className="flex h-full w-full flex-col border border-[#C6C5BA] bg-[#F2F1E9] p-3.5 text-left transition-colors duration-150 hover:border-[#20231D] hover:bg-[#F6F5EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20231D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EAE9DF]"
      >
        <ItemImage
          src={item.image}
          alt={item.imageAlt}
          category={item.category}
          name={item.name}
          className="aspect-[4/3] w-full border border-[#DCDCD2]"
          imgClassName="group-hover:scale-[1.03]"
        />

        <div className="mt-3.5 flex flex-1 flex-col">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-base font-bold leading-snug text-[#20231D]">
              {item.name}
            </h3>
            <StatusBadge status={displayStatus} />
          </div>

          <div className="mt-auto pt-3 flex items-center justify-between gap-3 border-t border-[#DCDCD2] text-xs text-[#56594F]">
            <span className="truncate">{item.location}</span>
            <span className="shrink-0 tabular-nums">{item.date}</span>
          </div>
        </div>
      </button>
    </article>
  );
}
