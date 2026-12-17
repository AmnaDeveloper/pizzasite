/**
 * The day each page's content last really changed. Pages show it as "Last
 * updated" and the sitemap sends it as lastmod, so both always agree.
 *
 * Update a date only when the page's content changes — never just to look
 * fresh. Posts carry their own dateModified in posts.json.
 */
export const PAGE_DATES = {
  '/': '2026-12-17',
  '/menus-prices': '2026-12-17',
  '/coupons': '2026-12-17',
  '/delivery-near-me': '2026-12-17',
  '/posts': '2026-12-17',
  '/calculator': '2026-12-17',
  '/party-calculator': '2026-12-17',
  '/rewards': '2026-12-17',
  '/hours': '2026-12-17',
  '/drinks': '2026-12-17',
  '/store-locator': '2026-12-01',
  '/about': '2026-12-17',
  '/team': '2026-12-17',
  '/contact': '2026-12-17',
  '/privacy-policy': '2026-12-01',
  '/terms': '2026-12-01',
  '/cookies': '2026-12-01',
  '/disclaimer': '2026-12-17',
  '/accessibility': '2026-12-17',
} as const;

/** All menu item pages share one template and one data file, so one date. */
export const MENU_ITEMS_UPDATED = '2026-11-12';
