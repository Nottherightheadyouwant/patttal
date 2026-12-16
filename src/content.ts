/**
 * Single source of truth for Patttal Cafe content.
 *
 * Verified facts are marked as confirmed.
 * Every unknown (menu items, prices, descriptions, phone/WhatsApp, gallery photos)
 * carries a `TODO` comment and is flagged `isSample: true` where displayed in the UI.
 */

export interface ServiceWindow {
  label: string;
  openHour: number;
  openMinute: number;
  closeHour: number;
  closeMinute: number;
  display: string;
}

export type MenuCategory =
  | 'Dosa'
  | 'Idli and Vada'
  | 'Rice'
  | 'Sweets'
  | 'Beverages';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  /** TODO: Confirm actual dish descriptions with the owner */
  description: string;
  /** TODO: Confirm real menu pricing in INR with the owner */
  priceLabel: string;
  /** Highlights guest-praised dishes without inventing claims */
  guestPraised?: boolean;
  /** Marks placeholder/sample content in the UI */
  isSample: boolean;
}

export interface GalleryPhoto {
  id: string;
  /** Path relative to /public, e.g. '/assets/photos/interior.webp' */
  src: string;
  alt: string;
  caption: string;
  isPlaceholder: boolean;
}

export const BUSINESS = {
  name: 'Patttal Cafe',
  tagline: 'Authentic South Indian Flavour',
  instagramHandle: '@patttal.india',
  instagramUrl: 'https://www.instagram.com/patttal.india/',
  address:
    'Shop No. 3, Asmi Apartment, near Fire Station, Memnagar, Sarvottam Nagar Society, Navrangpura, Ahmedabad, Gujarat 380009',
  shortLocation: 'Memnagar · Navrangpura, Ahmedabad',
  coordinates: {
    lat: 23.0447912,
    lng: 72.5511531,
  },
  directionsUrl:
    'https://www.google.com/maps/search/?api=1&query=23.0447912,72.5511531',
  timezone: 'Asia/Kolkata',
  hoursSummary: 'All seven days · 10:00 AM – 3:00 PM & 6:00 PM – 11:00 PM (IST)',
  serviceWindows: [
    {
      label: 'Morning & Lunch',
      openHour: 10,
      openMinute: 0,
      closeHour: 15,
      closeMinute: 0,
      display: '10:00 AM – 3:00 PM',
    },
    {
      label: 'Evening & Dinner',
      openHour: 18,
      openMinute: 0,
      closeHour: 23,
      closeMinute: 0,
      display: '6:00 PM – 11:00 PM',
    },
  ] satisfies ServiceWindow[],
  googleRating: {
    score: '4.9',
    count: 108,
    asOf: '16 December 2026',
  },
  praisedDish: 'Garlic Benne Dosa',
  /**
   * TODO: Add verified WhatsApp number (digits with country code, e.g. '9198XXXXXXXX')
   * once provided by the owner. The WhatsApp Reserve button remains hidden while null.
   */
  whatsappNumber: null as string | null,
  /**
   * TODO: Add verified phone number if the owner wants a Call button in Visit.
   */
  phoneNumber: null as string | null,
} as const;

export const GREETINGS = [
  { script: 'Tamil', text: 'வணக்கம்' },
  { script: 'Kannada', text: 'ನಮಸ್ಕಾರ' },
  { script: 'Telugu', text: 'నమస్కారం' },
  { script: 'Malayalam', text: 'നമസ്കാരം' },
] as const;

export const ASSETS = {
  /**
   * Primary logo file supplied by the cafe in /public/assets/
   * Checks logo.jpg, logo.png, then logo.svg without altering the artwork.
   */
  logoCandidates: [
    '/assets/logo.jpg',
    '/assets/logo.png',
    '/assets/logo.svg',
  ],
} as const;

/**
 * Verbatim excerpts from Google reviews — do not alter wording or attach names.
 */
export const GOOGLE_REVIEWS = [
  {
    id: 'rev-1',
    quote: 'real taste of authentic South Indian food',
    source: 'From Google reviews',
  },
  {
    id: 'rev-2',
    quote: 'The garlic banne dosa was yummm and dessert was delicious',
    source: 'From Google reviews',
  },
  {
    id: 'rev-3',
    quote: 'great in taste with utmost hygiene',
    source: 'From Google reviews',
  },
  {
    id: 'rev-4',
    quote: 'very cosy for south indian food',
    source: 'From Google reviews',
  },
] as const;

export const MENU_CATEGORIES: MenuCategory[] = [
  'Dosa',
  'Idli and Vada',
  'Rice',
  'Sweets',
  'Beverages',
];

/**
 * TODO: Replace all sample menu items, descriptions, and prices with Patttal Cafe's
 * actual menu card before launch. Only "Garlic Benne Dosa" is confirmed as a guest-praised dish.
 */
export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'garlic-benne-dosa',
    name: 'Garlic Benne Dosa',
    category: 'Dosa',
    description:
      'Praised by guests — crisp golden dosa finished with roasted garlic butter.', // TODO: Replace with exact kitchen description
    priceLabel: 'Price on menu', // TODO: Confirm price
    guestPraised: true,
    isSample: true,
  },
  {
    id: 'sample-masala-dosa',
    name: 'Classic Masala Dosa', // TODO: Confirm menu item name
    category: 'Dosa',
    description: 'Fermented rice-lentil crepe with spiced potato palya, chutneys, and sambar.',
    priceLabel: 'Sample price',
    isSample: true,
  },
  {
    id: 'sample-ghee-roast',
    name: 'Ghee Podi Roast', // TODO: Confirm menu item name
    category: 'Dosa',
    description: 'Thin crisp roast brushed with house-style podi and warm ghee.',
    priceLabel: 'Sample price',
    isSample: true,
  },
  {
    id: 'sample-idli-vada',
    name: 'Steamed Idli & Medu Vada', // TODO: Confirm menu item name
    category: 'Idli and Vada',
    description: 'Soft steamed rice cakes paired with crisp urad dal vada and sambar.',
    priceLabel: 'Sample price',
    isSample: true,
  },
  {
    id: 'sample-thatte-idli',
    name: 'Podi Idli Platter', // TODO: Confirm menu item name
    category: 'Idli and Vada',
    description: 'Pillow-soft idli tossed gently with aromatic lentil podi.',
    priceLabel: 'Sample price',
    isSample: true,
  },
  {
    id: 'sample-curd-rice',
    name: 'Tempered Curd Rice', // TODO: Confirm menu item name
    category: 'Rice',
    description: 'Cooling yoghurt rice finished with mustard seeds, curry leaves, and ginger.',
    priceLabel: 'Sample price',
    isSample: true,
  },
  {
    id: 'sample-bisibele',
    name: 'Bisi Bele Bath', // TODO: Confirm menu item name
    category: 'Rice',
    description: 'Slow-simmered lentil and rice comfort bowl with warm aromatic spices.',
    priceLabel: 'Sample price',
    isSample: true,
  },
  {
    id: 'sample-sweet',
    name: 'House South Indian Sweet', // TODO: Confirm exact dessert name praised in reviews
    category: 'Sweets',
    description: 'Warm traditional dessert served fresh to finish the meal.',
    priceLabel: 'Sample price',
    isSample: true,
  },
  {
    id: 'sample-filter-coffee',
    name: 'Brass Davara Filter Coffee', // TODO: Confirm beverage list & pricing
    category: 'Beverages',
    description: 'Freshly brewed decoction frothed between brass davara and tumbler.',
    priceLabel: 'Sample price',
    isSample: true,
  },
];

/**
 * TODO: Add real cafe food and interior WebP images inside /public/assets/photos/
 * and register their paths here. Placeholder frames render cleanly until added.
 */
export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'photo-1',
    src: '/assets/photos/garlic-benne-dosa.webp',
    alt: 'Garlic Benne Dosa served at Patttal Cafe (placeholder frame)',
    caption: 'Garlic Benne Dosa — add photo to public/assets/photos/',
    isPlaceholder: true,
  },
  {
    id: 'photo-2',
    src: '/assets/photos/banana-leaf-spread.webp',
    alt: 'Traditional meal served on banana leaf (placeholder frame)',
    caption: 'Served on the leaf — add photo to public/assets/photos/',
    isPlaceholder: true,
  },
  {
    id: 'photo-3',
    src: '/assets/photos/cafe-interior.webp',
    alt: 'Cosy dining space at Patttal Cafe (placeholder frame)',
    caption: 'Cosy dining room — add photo to public/assets/photos/',
    isPlaceholder: true,
  },
  {
    id: 'photo-4',
    src: '/assets/photos/filter-coffee.webp',
    alt: 'Filter coffee in brass davara tumbler (placeholder frame)',
    caption: 'Filter coffee pour — add photo to public/assets/photos/',
    isPlaceholder: true,
  },
];
