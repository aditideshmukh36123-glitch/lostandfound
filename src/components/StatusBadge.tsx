import { Check, X } from 'lucide-react';
import type {
  ClaimStatus,
  ItemClaim,
  ListingStatus,
  LostFoundItem,
} from '../types';

export function getDisplayStatus(
  item: LostFoundItem,
  claims: ItemClaim[]
): ListingStatus {
  const itemClaims = claims.filter((claim) => claim.itemId === item.id);
  if (
    item.lifecycleStatus === 'returned' ||
    item.resolved ||
    itemClaims.some(
      (claim) => claim.status === 'approved' || claim.status === 'returned'
    )
  ) {
    return 'returned';
  }
  if (itemClaims.some((claim) => claim.status === 'pending_verification')) {
    return 'pending_verification';
  }
  return item.status;
}

interface StatusBadgeProps {
  status: ListingStatus;
  size?: 'sm' | 'md';
}

const STATUS_STYLES: Record<
  ListingStatus,
  { label: string; className: string; showCheck?: boolean }
> = {
  found: {
    label: 'Found',
    className: 'bg-[#B8D957] text-[#20231D]',
  },
  lost: {
    label: 'Lost',
    className: 'bg-[#20231D] text-[#EAE9DF]',
  },
  pending_verification: {
    label: 'Pending Verification',
    className: 'border border-[#20231D] bg-[#EAE9DF] text-[#20231D]',
  },
  returned: {
    label: 'Returned',
    className: 'border border-[#56594F] bg-[#E0DFD4] text-[#20231D]',
    showCheck: true,
  },
};

export function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const config = STATUS_STYLES[status];
  const sizeClass =
    size === 'md' ? 'px-2.5 py-1 text-xs' : 'px-2 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 font-semibold uppercase tracking-wide whitespace-nowrap ${sizeClass} ${config.className}`}
    >
      {config.showCheck && (
        <Check className="h-3 w-3 shrink-0" strokeWidth={2.5} aria-hidden="true" />
      )}
      {config.label}
    </span>
  );
}

interface ClaimStatusBadgeProps {
  status: ClaimStatus;
}

const CLAIM_STATUS_STYLES: Record<
  ClaimStatus,
  { label: string; className: string; icon?: 'check' | 'x' }
> = {
  pending_verification: {
    label: 'Pending Verification',
    className: 'border border-[#20231D] bg-[#EAE9DF] text-[#20231D]',
  },
  approved: {
    label: 'Approved',
    className: 'bg-[#B8D957] text-[#20231D]',
    icon: 'check',
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-[#20231D] text-[#EAE9DF]',
    icon: 'x',
  },
  returned: {
    label: 'Approved',
    className: 'bg-[#B8D957] text-[#20231D]',
    icon: 'check',
  },
};

export function ClaimStatusBadge({ status }: ClaimStatusBadgeProps) {
  const config = CLAIM_STATUS_STYLES[status] ?? CLAIM_STATUS_STYLES.pending_verification;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide whitespace-nowrap ${config.className}`}
    >
      {config.icon === 'check' && (
        <Check className="h-3 w-3 shrink-0" strokeWidth={2.5} aria-hidden="true" />
      )}
      {config.icon === 'x' && (
        <X className="h-3 w-3 shrink-0" strokeWidth={2.5} aria-hidden="true" />
      )}
      {config.label}
    </span>
  );
}
