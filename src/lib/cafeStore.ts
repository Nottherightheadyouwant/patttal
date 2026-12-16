import { useEffect, useState } from 'react';
import {
  BUSINESS,
  MENU_ITEMS,
  type MenuItem,
  type ServiceWindow,
} from '../content';

export type GuestTier = 'First Visit' | 'Regular' | 'Leaf Patron';

export interface GuestVisitLog {
  id: string;
  date: string;
  windowLabel: string;
  dishes: string[];
  note: string;
}

export interface CrmGuest {
  id: string;
  name: string;
  phone: string;
  tier: GuestTier;
  visitsCount: number;
  lastVisitDate: string;
  favouriteDishes: string[];
  notes: string;
  visitLog: GuestVisitLog[];
  isSample: boolean;
}

export type FeedbackSentiment = 'Delighted' | 'Good' | 'Follow-up';

export interface CrmFeedback {
  id: string;
  guestName: string;
  date: string;
  dishTag: string;
  sentiment: FeedbackSentiment;
  note: string;
  resolved: boolean;
  isSample: boolean;
}

export interface CafeSettings {
  serviceWindows: ServiceWindow[];
  whatsappNumber: string;
  phoneNumber: string;
  praisedDish: string;
}

export interface CafeStoreState {
  guests: CrmGuest[];
  feedbacks: CrmFeedback[];
  menuItems: MenuItem[];
  settings: CafeSettings;
}

const STORAGE_KEY = 'patttal_cafe_crm_v1';
const CHANGE_EVENT = 'patttal-store-change';

/**
 * Sample demo CRM records for the owner pitch.
 * Clearly flagged `isSample: true` so demo records are never mistaken for real customer data.
 */
const INITIAL_STATE: CafeStoreState = {
  guests: [
    {
      id: 'guest-sample-1',
      name: 'Aarav Patel (Sample)',
      phone: '+91 98XXX X4102',
      tier: 'Leaf Patron',
      visitsCount: 7,
      lastVisitDate: '2026-12-15',
      favouriteDishes: ['Garlic Benne Dosa', 'Brass Davara Filter Coffee'],
      notes: 'Prefers corner table near window during evening service; extra roast on Garlic Benne Dosa.',
      visitLog: [
        {
          id: 'v-101',
          date: '2026-12-15',
          windowLabel: 'Evening & Dinner',
          dishes: ['Garlic Benne Dosa', 'Brass Davara Filter Coffee'],
          note: 'Loved the crisp garlic butter finish.',
        },
        {
          id: 'v-100',
          date: '2026-12-09',
          windowLabel: 'Morning & Lunch',
          dishes: ['Steamed Idli & Medu Vada', 'Brass Davara Filter Coffee'],
          note: 'Quick morning coffee & idli.',
        },
      ],
      isSample: true,
    },
    {
      id: 'guest-sample-2',
      name: 'Meera Shah (Sample)',
      phone: '+91 97XXX X2819',
      tier: 'Regular',
      visitsCount: 4,
      lastVisitDate: '2026-12-14',
      favouriteDishes: ['Garlic Benne Dosa', 'House South Indian Sweet'],
      notes: 'Family visits on weekends; praises cleanliness and cosy seating.',
      visitLog: [
        {
          id: 'v-102',
          date: '2026-12-14',
          windowLabel: 'Evening & Dinner',
          dishes: ['Garlic Benne Dosa', 'Classic Masala Dosa', 'House South Indian Sweet'],
          note: 'Table of 4; ordered dessert twice.',
        },
      ],
      isSample: true,
    },
    {
      id: 'guest-sample-3',
      name: 'Rohan Nair (Sample)',
      phone: '+91 99XXX X7734',
      tier: 'Regular',
      visitsCount: 3,
      lastVisitDate: '2026-12-12',
      favouriteDishes: ['Ghee Podi Roast', 'Tempered Curd Rice'],
      notes: 'Works nearby in Navrangpura; drops in during 12:30 PM lunch slot.',
      visitLog: [
        {
          id: 'v-103',
          date: '2026-12-12',
          windowLabel: 'Morning & Lunch',
          dishes: ['Ghee Podi Roast', 'Tempered Curd Rice'],
          note: 'Asked for less spice on sambar.',
        },
      ],
      isSample: true,
    },
    {
      id: 'guest-sample-4',
      name: 'Kavya Deshmukh (Sample)',
      phone: '+91 96XXX X1905',
      tier: 'First Visit',
      visitsCount: 1,
      lastVisitDate: '2026-12-16',
      favouriteDishes: ['Garlic Benne Dosa'],
      notes: 'Discovered via @patttal.india Instagram; first pattal plate experience.',
      visitLog: [
        {
          id: 'v-104',
          date: '2026-12-16',
          windowLabel: 'Evening & Dinner',
          dishes: ['Garlic Benne Dosa', 'Brass Davara Filter Coffee'],
          note: 'Mentioned authentic taste and hygiene.',
        },
      ],
      isSample: true,
    },
  ],
  feedbacks: [
    {
      id: 'fb-sample-1',
      guestName: 'Table 2 · Evening Walk-in (Sample)',
      date: '2026-12-16',
      dishTag: 'Garlic Benne Dosa',
      sentiment: 'Delighted',
      note: 'Praised crisp edges and roasted garlic butter aroma on the pattal leaf plate.',
      resolved: true,
      isSample: true,
    },
    {
      id: 'fb-sample-2',
      guestName: 'Meera Shah (Sample)',
      date: '2026-12-14',
      dishTag: 'House South Indian Sweet',
      sentiment: 'Delighted',
      note: 'Asked if sweet specials can be pre-booked for small family gatherings.',
      resolved: false,
      isSample: true,
    },
    {
      id: 'fb-sample-3',
      guestName: 'Table 5 · Lunch Guest (Sample)',
      date: '2026-12-13',
      dishTag: 'Brass Davara Filter Coffee',
      sentiment: 'Good',
      note: 'Requested jaggery sugar option alongside regular sugar on the coffee tray.',
      resolved: false,
      isSample: true,
    },
  ],
  menuItems: MENU_ITEMS.map((item) => ({ ...item })),
  settings: {
    serviceWindows: BUSINESS.serviceWindows.map((w) => ({ ...w })),
    whatsappNumber: BUSINESS.whatsappNumber ?? '',
    phoneNumber: BUSINESS.phoneNumber ?? '',
    praisedDish: BUSINESS.praisedDish,
  },
};

function cloneInitialState(): CafeStoreState {
  return JSON.parse(JSON.stringify(INITIAL_STATE)) as CafeStoreState;
}

export function loadCafeStore(): CafeStoreState {
  if (typeof window === 'undefined') return cloneInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneInitialState();
    const parsed = JSON.parse(raw) as Partial<CafeStoreState>;
    const base = cloneInitialState();
    return {
      guests: Array.isArray(parsed.guests) ? parsed.guests : base.guests,
      feedbacks: Array.isArray(parsed.feedbacks) ? parsed.feedbacks : base.feedbacks,
      menuItems: Array.isArray(parsed.menuItems) ? parsed.menuItems : base.menuItems,
      settings: parsed.settings ? { ...base.settings, ...parsed.settings } : base.settings,
    };
  } catch {
    return cloneInitialState();
  }
}

export function saveCafeStore(next: CafeStoreState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
  } catch {
    // Ignore storage quota / privacy errors
  }
}

export function resetCafeStore(): CafeStoreState {
  const fresh = cloneInitialState();
  saveCafeStore(fresh);
  return fresh;
}

export function useCafeStore(): [
  CafeStoreState,
  (updater: CafeStoreState | ((prev: CafeStoreState) => CafeStoreState)) => void,
] {
  const [state, setState] = useState<CafeStoreState>(() => loadCafeStore());

  useEffect(() => {
    const sync = () => setState(loadCafeStore());
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const updateState = (
    updater: CafeStoreState | ((prev: CafeStoreState) => CafeStoreState)
  ) => {
    setState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveCafeStore(next);
      return next;
    });
  };

  return [state, updateState];
}

export function computeTier(visits: number): GuestTier {
  if (visits >= 6) return 'Leaf Patron';
  if (visits >= 2) return 'Regular';
  return 'First Visit';
}
