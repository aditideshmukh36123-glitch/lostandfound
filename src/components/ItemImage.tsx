import { useState } from 'react';
import {
  Briefcase,
  CreditCard,
  Glasses,
  Headphones,
  KeyRound,
  Package,
} from 'lucide-react';
import type { ItemCategory } from '../types';

interface ItemImageProps {
  src?: string;
  alt: string;
  category: ItemCategory;
  name: string;
  refCode?: string;
  className?: string;
  imgClassName?: string;
}

const CATEGORY_ICON_MAP: Record<ItemCategory, typeof Package> = {
  Electronics: Headphones,
  'ID Cards': CreditCard,
  Bags: Briefcase,
  Accessories: Glasses,
  Keys: KeyRound,
  Other: Package,
};

export function ItemImage({
  src,
  alt,
  category,
  name,
  refCode,
  className = '',
  imgClassName = '',
}: ItemImageProps) {
  const [failed, setFailed] = useState(false);
  const Icon = CATEGORY_ICON_MAP[category] || Package;

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col justify-between bg-[#E1E4DC] p-4 text-[#171916] overflow-hidden ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #171916 1px, transparent 1px), linear-gradient(to bottom, #171916 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="relative flex items-center justify-between font-mono text-[10px] tracking-wider text-[#52554D] tabular-nums">
          <span>NO. {refCode ?? '---'}</span>
          <span>NO PHOTO</span>
        </div>
        <div className="relative flex flex-1 items-center justify-center py-3">
          <div className="flex h-12 w-12 items-center justify-center border border-[#171916] bg-[#EAECE6] text-[#171916]">
            <Icon className="h-5 w-5" strokeWidth={1.5} />
          </div>
        </div>
        <div className="relative flex items-center justify-between font-mono text-[10px] tracking-wider text-[#52554D]">
          <span className="truncate">{category.toUpperCase()}</span>
          <span className="sr-only">{name}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#E5E7E1] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover mix-blend-multiply transition-transform duration-300 ease-out ${imgClassName}`}
      />
    </div>
  );
}
