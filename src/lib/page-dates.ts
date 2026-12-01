/**
 * The day each page's content last really changed. Pages show it as "Last
 * updated" and the sitemap sends it as lastmod, so both always agree.
 *
 * Update a date only when the page's content changes — never just to look
 * fresh. Posts carry their own dateModified in posts.json.
 */
export const PAGE_DATES = {
  '/': '2026-11-30',
  '/menus-prices': '2026-11-30',
  '/coupons': '2026-11-30',
  '/delivery-near-me': '2026-11-30',
  '/posts': '2026-11-30',
  '/rewards': '2026-11-29',
  '/hours': '2026-11-30',
  '/drinks': '2026-12-01',
  '/store-locator': '2026-12-01',
  '/about': '2026-12-01',
  '/team': '2026-12-01',
  '/contact': '2026-12-01',
  '/privacy-policy': '2026-12-01',
  '/terms': '2026-12-01',
  '/cookies': '2026-12-01',
  '/disclaimer': '2026-12-01',
  '/accessibility': '2026-12-01',
} as const;

/** All menu item pages share one template and one data file, so one date. */
export const MENU_ITEMS_UPDATED = '2026-11-12';
