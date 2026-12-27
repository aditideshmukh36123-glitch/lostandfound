export type ItemStatus = 'lost' | 'found';

export type ItemCategory =
  | 'ID Cards'
  | 'Electronics'
  | 'Keys'
  | 'Bags'
  | 'Accessories'
  | 'Other';

export type NavFilter = 'all' | 'lost' | 'found' | 'activity';

export type CategoryFilterValue = 'All' | ItemCategory;

export interface LostFoundItem {
  id: string;
  name: string;
  category: ItemCategory;
  status: ItemStatus;
  location: string;
  date: string;
  dateSort: string;
  description: string;
  image?: string;
  imageAlt: string;
  reporterName: string;
  refCode: string;
  userSubmitted?: boolean;
}

export const ITEM_CATEGORIES: ItemCategory[] = [
  'ID Cards',
  'Electronics',
  'Keys',
  'Bags',
  'Accessories',
  'Other',
];
