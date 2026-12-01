/**
 * The Menu & Prices dropdown: every menu item page, grouped by category.
 * Built on the server so the header gets names and links, not the full menu data.
 */
import { menuItems } from './content';

export type MenuNavGroup = { category: string; items: { href: string; label: string }[] };

/** Build-your-own pages are reached from the full menu, so the panel leaves them out. */
const HIDDEN = new Set(['Build Your Own']);

export function getMenuNav(): MenuNavGroup[] {
  const groups = new Map<string, MenuNavGroup>();
  for (const item of menuItems) {
    if (HIDDEN.has(item.category)) continue;
    const g = groups.get(item.category) ?? { category: item.category, items: [] };
    g.items.push({ href: `/menus-prices/${item.slug}`, label: item.title });
    groups.set(item.category, g);
  }
  return [...groups.values()];
}
