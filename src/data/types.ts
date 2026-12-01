/** Shared content types. Every data file in this folder is typed against these. */

export interface Faq {
  question: string;
  answer: string;
}

export interface Author {
  slug: string;
  name: string;
  role: string;
  bio: string;
  /** Two or three sentences on why this person is qualified — used for E-E-A-T. */
  credentials: string;
  avatar: string;
  avatarAlt: string;
  email?: string;
  twitter?: string;
  linkedin?: string;
}

export type PostCategory =
  | 'Saving Money'
  | 'Menu Explained'
  | 'Comparisons'
  | 'Ordering'
  | 'Rewards'
  | 'Nutrition';

export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  category: PostCategory;
  tags: string[];
  /** Author slug — resolved against data/authors.ts */
  author: string;
  datePublished: string;
  dateModified: string;
  /** Minutes, shown as "8 min read". */
  readTime: number;
  image: string;
  imageAlt: string;
  keywords: string[];
  featured?: boolean;
  /** Optional price context block rendered above the article body. */
  pricing?: {
    label: string;
    from: number;
    to: number;
    note: string;
  };
  faqs: Faq[];
  /** Page design for this guide, so guides do not all look alike. */
  layout?: 'split' | 'banner' | 'centered' | 'data' | 'ribbon' | 'stacked';
  /** Sanitised HTML written by our editors. Rendered with dangerouslySetInnerHTML. */
  content: string;
}

export type MenuCategory =
  | 'Specialty Pizza'
  | 'Build Your Own'
  | 'Sides'
  | 'Chicken'
  | 'Pasta & Sandwiches'
  | 'Desserts'
  | 'Drinks';

export interface MenuSize {
  name: string;
  detail: string;
  /** Price in USD. */
  price: number;
  /**
   * True only when this exact price was copied from a real store's menu
   * (PRICE_SOURCE in site-config says which store and when). Everything else
   * is an estimate and is labeled "est." on the page.
   */
  verified?: boolean;
  slices?: number;
}

export interface MenuItem {
  id: string;
  slug: string;
  category: MenuCategory;
  title: string;
  /**
   * The name people actually search for, when it differs from the menu title
   * ("Hand Tossed Pizza" for "Hand-Tossed Build Your Own"). Used in the page
   * title, H1 and running text; the menu title stays in cards and breadcrumbs.
   */
  seoName?: string;
  description: string;
  /** Long-form HTML for the item detail page. */
  fullContent: string;
  /** Lowest example price across sizes. */
  price: number;
  currency: string;
  /** Calories for the default/reference serving. */
  calories: number;
  caloriesNote: string;
  image: string;
  imageAlt: string;
  ingredients: string[];
  allergens: string[];
  sizes: MenuSize[];
  faqs: Faq[];
  /** Slugs of related menu items for internal linking. */
  related?: string[];
  popular?: boolean;
}

export interface Coupon {
  id: string;
  /** Headline saving, e.g. "$7.99" or "50% off". */
  discount: string;
  title: string;
  desc: string;
  /** Who the offer suits, in a few words — shown as the card's "Best for" line. */
  bestFor: string;
  /** ISO date or a phrase like "Ongoing". */
  expiry: string;
  tags: string[];
  featured?: boolean;
  /** How the deal is actually redeemed. */
  howTo: string;
  type: 'Carryout' | 'Delivery' | 'Bundle' | 'Loyalty' | 'National';
}

export interface LocationHours {
  day: string;
  open: string;
  close: string;
}

export interface Location {
  city: string;
  state: string;
  /** Two-letter code, used in LocalBusiness schema. */
  stateCode: string;
  slug: string;
  title: string;
  description: string;
  /** Example address of a representative store area — not a real store record. */
  address: string;
  phone: string;
  hours: LocationHours[];
  population: string;
  storeCountNote: string;
  /** Neighborhoods used for internal linking and unique on-page copy. */
  neighborhoods: string[];
  latitude: number;
  longitude: number;
}
