export type UserRole = 'student' | 'admin';

export type ItemStatus = 'lost' | 'found';

export type ListingStatus = 'lost' | 'found' | 'pending_verification' | 'returned';

export type ItemCategory =
  | 'ID Card'
  | 'Electronics'
  | 'Keys'
  | 'Bags'
  | 'Wallet'
  | 'Accessories'
  | 'Other';

export type BrowseFilter = 'all' | 'lost' | 'found';

export type ActiveSection =
  | 'home'
  | 'browse'
  | 'reports'
  | 'report'
  | 'detail'
  | 'login'
  | 'signup'
  | 'admin';

export interface StudentUser {
  id: string;
  fullName: string;
  email: string;
  collegeName: string;
  role: UserRole;
  createdAt: string;
}

export interface LostFoundItem {
  id: string;
  /** ID of the student who submitted the report (optional for legacy/demo records). */
  userId?: string;
  name: string;
  category: ItemCategory;
  status: ItemStatus;
  /** Optional explicit lifecycle override (e.g. when confirmed returned). */
  lifecycleStatus?: 'returned';
  resolved?: boolean;
  resolvedAt?: string;
  location: string;
  date: string;
  description: string;
  image?: string;
  imageAlt: string;
  reporterName: string;
  contactEmail?: string;
  /** Stored only for FOUND reports; never rendered publicly to claimants. */
  privateDetail?: string;
  userSubmitted?: boolean;
}

export type ClaimStatus =
  | 'pending_verification'
  | 'approved'
  | 'rejected'
  | 'returned';

export interface ItemClaim {
  id: string;
  /** ID of the student who submitted the claim (optional for legacy records). */
  userId?: string;
  itemId: string;
  fullName: string;
  collegeEmail: string;
  itemDescription: string;
  identifyingDetail: string;
  status: ClaimStatus;
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface FoundResponse {
  id: string;
  /** ID of the student who submitted the response (optional for legacy records). */
  userId?: string;
  itemId: string;
  foundLocation: string;
  details: string;
  contactEmail: string;
  submittedAt: string;
}

export interface ItemResolutionRecord {
  itemId: string;
  resolvedAt: string;
  approvedClaimId: string;
  resolvedBy: string;
}

export const ITEM_CATEGORIES: ItemCategory[] = [
  'ID Card',
  'Electronics',
  'Keys',
  'Bags',
  'Wallet',
  'Accessories',
  'Other',
];
