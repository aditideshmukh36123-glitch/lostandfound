import type { LostFoundItem } from '../types';

export const INITIAL_ITEMS: LostFoundItem[] = [
  {
    id: 'item-1',
    name: 'Student ID Card & Lanyard',
    category: 'ID Card',
    status: 'found',
    location: 'Science Library, 2nd Floor',
    date: 'Dec 27, 2026',
    description:
      'Black ID holder on a thin black lanyard with a silver clip. Turned in at the main front desk.',
    image: '/src/assets/images/swiss_id_card_1798371886201.jpg',
    imageAlt: 'Student ID badge holder and black lanyard',
    reporterName: 'Maya R.',
  },
  {
    id: 'item-2',
    name: 'Black Leather Wallet',
    category: 'Wallet',
    status: 'lost',
    location: 'West Commons Dining',
    date: 'Dec 27, 2026',
    description:
      'Slim black pebble-grain leather wallet with two card slots inside. Last seen near the east window booths.',
    image: '/src/assets/images/swiss_wallet_1798371886116.jpg',
    imageAlt: 'Black leather bifold wallet',
    reporterName: 'Daniel K.',
  },
  {
    id: 'item-3',
    name: 'Brass Keys on Carabiner',
    category: 'Keys',
    status: 'found',
    location: 'North Quad Bike Rack',
    date: 'Dec 26, 2026',
    description:
      'Set of brass and silver keys clipped to a black carabiner with a braided green cord tag.',
    image: '/src/assets/images/swiss_keys_1798371886261.jpg',
    imageAlt: 'Brass and steel keys on black carabiner',
    reporterName: 'Priya S.',
  },
  {
    id: 'item-4',
    name: 'Matte Black Headphones',
    category: 'Electronics',
    status: 'lost',
    location: 'Architecture Studio 304',
    date: 'Dec 26, 2026',
    description:
      'Over-ear matte black wireless headphones. Left on a drafting table near the north side.',
    image: '/src/assets/images/swiss_headphones_1798371886672.jpg',
    imageAlt: 'Matte black over-ear wireless headphones',
    reporterName: 'Leo T.',
  },
  {
    id: 'item-5',
    name: 'Black Insulated Water Bottle',
    category: 'Other',
    status: 'found',
    location: 'Rec Center, Court 2',
    date: 'Dec 25, 2026',
    description:
      'Plain matte black stainless steel water bottle with a loop cap. Kept behind the check-in desk.',
    image: '/src/assets/images/swiss_bottle_1798371887413.jpg',
    imageAlt: 'Black insulated stainless steel water bottle',
    reporterName: 'Samira N.',
  },
  {
    id: 'item-6',
    name: 'Dark Olive Canvas Backpack',
    category: 'Bags',
    status: 'found',
    location: 'Engineering Hall Lobby',
    date: 'Dec 25, 2026',
    description:
      'Dark olive-charcoal backpack with a front zip pocket. Has a grid notebook inside.',
    image: '/src/assets/images/swiss_backpack_1798371888771.jpg',
    imageAlt: 'Dark olive-charcoal canvas backpack',
    reporterName: 'Omar A.',
  },
  {
    id: 'item-7',
    name: 'White USB-C Laptop Charger',
    category: 'Electronics',
    status: 'lost',
    location: 'Auditorium B, Row G',
    date: 'Dec 24, 2026',
    description:
      'White laptop power adapter with a braided cable wrapped in a velcro strap near the aisle outlet.',
    imageAlt: 'Laptop charger placeholder',
    reporterName: 'Hannah W.',
  },
  {
    id: 'item-8',
    name: 'Round Reading Glasses',
    category: 'Accessories',
    status: 'found',
    location: 'Humanities Café Patio',
    date: 'Dec 23, 2026',
    description:
      'Round tortoiseshell frame glasses in a soft grey sleeve. Found on the outdoor bench.',
    imageAlt: 'Reading glasses placeholder',
    reporterName: 'Ethan B.',
  },
  {
    id: 'item-9',
    name: 'Residence Hall Keycard',
    category: 'ID Card',
    status: 'lost',
    location: 'South Shuttle Stop',
    date: 'Dec 22, 2026',
    description:
      'Plain white dorm keycard with a small scratch along the top edge. Dropped boarding the shuttle.',
    imageAlt: 'Keycard placeholder',
    reporterName: 'Nora C.',
  },
];

export const HERO_PREVIEW_ITEMS = [
  { id: 'item-3', label: 'Keys' },
  { id: 'item-1', label: 'ID Card' },
  { id: 'item-4', label: 'Headphones' },
  { id: 'item-2', label: 'Wallet' },
] as const;
