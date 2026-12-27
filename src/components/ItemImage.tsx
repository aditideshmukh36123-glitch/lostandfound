import { useState } from 'react';
import {
  Briefcase,
  CreditCard,
  Glasses,
  Headphones,
  KeyRound,
  Package,
  Wallet,
} from 'lucide-react';
import type { ItemCategory } from '../types';

interface ItemImageProps {
  src?: string;
  alt: string;
  category: ItemCategory;
  name: string;
  className?: string;
  imgClassName?: string;
}

const CATEGORY_ICON_MAP: Record<ItemCategory, typeof Package> = {
  Electronics: Headphones,
  'ID Card': CreditCard,
  Bags: Briefcase,
  Wallet,
  Accessories: Glasses,
  Keys: KeyRound,
  Other: Package,
};

export function ItemImage({
  src,
  alt,
  category,
  name,
  className = '',
  imgClassName = '',
}: ItemImageProps) {
  const [failed, setFailed] = useState(false);
  const Icon = CATEGORY_ICON_MAP[category] || Package;

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-[#E2E1D6] p-4 text-[#20231D] overflow-hidden ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="flex h-11 w-11 items-center justify-center border border-[#20231D]/40 bg-[#EAE9DF] text-[#20231D]">
          <Icon className="h-5 w-5" strokeWidth={1.5} />
        </div>
        <span className="mt-2 text-xs text-[#56594F]">{category}</span>
        <span className="sr-only">{name}</span>
      </div>
    );
  }

  const isStudioCutout = src.startsWith('/src/assets/images/');

  return (
    <div className={`relative overflow-hidden bg-[#E5E4DA] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover transition-transform duration-200 ease-out ${
          isStudioCutout ? 'mix-blend-multiply' : ''
        } ${imgClassName}`}
      />
    </div>
  );
}
