'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { ChevronDown, Menu, X, Pizza, Info } from 'lucide-react';
import { NAV_LINKS, NOT_AFFILIATED_SHORT } from '@/lib/site-config';
import type { MenuNavGroup } from '@/lib/nav';
import { montserrat } from '@/lib/fonts';

const MENU_HREF = '/menus-prices';
/** Logo wordmark: matches the domain, with an unofficial tag so it never reads as Domino's own site. */
const LOGO_NAME = 'Domino’s Menus';

export default function Header({ menuNav = [] }: { menuNav?: MenuNavGroup[] }) {
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  // Every link in the drawer closes it on click, so there is no effect
  // watching the route — navigating away always tears the drawer down anyway.
  const closeMenu = () => setOpen(false);

  const isActive = (href: string) =>
    pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-surface/95 backdrop-blur">
      {/* The unaffiliated notice sits above the logo so it is impossible to miss. */}
      <div className="bg-navy text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-5 py-1.5 sm:px-8 text-[13px] leading-snug">
          <Info className="hidden h-3.5 w-3.5 shrink-0 sm:block" aria-hidden="true" />
          <p>{NOT_AFFILIATED_SHORT}</p>
        </div>
      </div>

      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5" aria-label={`${LOGO_NAME}, unofficial guide, home`}>
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-white">
            <Pizza className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex items-center gap-2 whitespace-nowrap">
            <span className="text-lg font-extrabold tracking-tight text-ink">{LOGO_NAME}</span>
            <span className="hidden border border-[#E5E7EB] px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.1em] text-[#6B7280] sm:inline-block lg:hidden xl:inline-block">
              Unofficial guide
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const cls = `flex items-center gap-1 whitespace-nowrap px-2.5 py-2 text-sm font-semibold transition-colors xl:px-3 ${
                isActive(link.href) ? 'bg-navy text-white hover:bg-navy-dark' : 'text-ink hover:bg-navy hover:text-white'
              }`;
              if (link.href !== MENU_HREF || !menuNav.length) {
                return (
                  <li key={link.href}>
                    <Link href={link.href} aria-current={isActive(link.href) ? 'page' : undefined} className={cls}>
                      {link.label}
                    </Link>
                  </li>
                );
              }
              // Menu & Prices opens a panel of every menu item page on hover or keyboard focus.
              return (
                <li key={link.href} className="group">
                  <Link
                    href={link.href}
                    aria-current={isActive(link.href) ? 'page' : undefined}
                    aria-haspopup="true"
                    className={`${cls} group-hover:bg-navy group-hover:text-white group-focus-within:bg-navy group-focus-within:text-white`}
                  >
                    {link.label}
                    <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180" aria-hidden="true" />
                  </Link>
                  <div className="invisible absolute right-5 top-[calc(100%-1rem)] z-50 pt-4 opacity-0 sm:right-8 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                    <div
                      className={`${montserrat.className} grid w-[min(54rem,calc(100vw-3rem))] grid-cols-[15rem_1fr] border border-[#E5E7EB] bg-white shadow-[0_18px_40px_rgba(17,24,39,0.14)]`}
                    >
                      <div className="flex flex-col border-r border-[#E5E7EB] bg-[#F9FAFB] p-6">
                        <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-brand">Menu &amp; prices</p>
                        <p className="mt-2 text-[19px] font-extrabold uppercase leading-tight text-[#111827]">
                          Every item, priced by size
                        </p>
                        <p className="mt-3 text-[13.5px] leading-relaxed text-[#4B5563]">
                          Prices checked at a real store, with calories and what each size is worth.
                        </p>
                        <Link
                          href={MENU_HREF}
                          className="mt-auto inline-flex items-center justify-center gap-2 bg-brand px-4 py-3 text-[12.5px] font-extrabold uppercase tracking-[0.06em] text-white transition-colors hover:bg-brand-dark"
                        >
                          Full menu
                          <span aria-hidden="true">&rarr;</span>
                        </Link>
                      </div>
                      <div className="grid grid-cols-3 gap-x-6 gap-y-6 p-6">
                        {menuNav.map((g) => (
                          <div key={g.category}>
                            <p className="border-b-2 border-[#111827] pb-1.5 text-[11.5px] font-extrabold uppercase tracking-[0.1em] text-[#111827]">
                              {g.category}
                            </p>
                            <ul className="mt-2 space-y-0.5">
                              {g.items.map((it) => {
                                const here = pathname === it.href;
                                return (
                                  <li key={it.href}>
                                    <Link
                                      href={it.href}
                                      aria-current={here ? 'page' : undefined}
                                      className={`-mx-2 block px-2 py-1.5 text-[13.5px] font-semibold leading-snug transition-colors ${
                                        here ? 'bg-navy-soft text-navy-dark' : 'text-[#374151] hover:bg-navy-soft hover:text-navy-dark'
                                      }`}
                                    >
                                      {it.label}
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/coupons"
            className="hidden whitespace-nowrap bg-brand px-4 py-2.5 text-[13px] font-extrabold uppercase tracking-[0.06em] text-white transition-colors hover:bg-brand-dark sm:inline-block"
          >
            See Deals
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="border border-line p-2 text-ink transition-colors hover:bg-navy hover:text-white lg:hidden"
          >
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            {open ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {open ? (
        <nav id="mobile-nav" aria-label="Mobile" className="max-h-[calc(100dvh-7.5rem)] overflow-y-auto overscroll-contain border-t border-line lg:hidden">
          <ul className="mx-auto max-w-6xl px-5 py-2 sm:px-8">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <div className="flex items-stretch">
                  <Link
                    href={link.href}
                    onClick={closeMenu}
                    className={`block flex-1 px-3 py-3 text-base font-semibold transition-colors ${
                      isActive(link.href) ? 'bg-navy text-white' : 'text-ink hover:bg-navy hover:text-white'
                    }`}
                  >
                    {link.label}
                  </Link>
                  {link.href === MENU_HREF && menuNav.length ? (
                    <button
                      type="button"
                      onClick={() => setMenuOpen((v) => !v)}
                      aria-expanded={menuOpen}
                      aria-controls="mobile-menu-items"
                      className="border-l border-line px-4 text-ink transition-colors hover:bg-navy hover:text-white"
                    >
                      <span className="sr-only">{menuOpen ? 'Hide menu items' : 'Show menu items'}</span>
                      <ChevronDown className={`h-5 w-5 transition-transform ${menuOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
                {link.href === MENU_HREF && menuOpen ? (
                  <div id="mobile-menu-items" className="mb-2 border-l-4 border-navy bg-[#F9FAFB] px-3 py-2">
                    {menuNav.map((g) => (
                      <div key={g.category} className="py-1.5">
                        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B7280]">{g.category}</p>
                        <ul>
                          {g.items.map((it) => (
                            <li key={it.href}>
                              <Link
                                href={it.href}
                                onClick={closeMenu}
                                className={`block px-2 py-2 text-[15px] font-semibold ${
                                  pathname === it.href ? 'bg-navy text-white' : 'text-ink hover:bg-navy hover:text-white'
                                }`}
                              >
                                {it.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : null}
              </li>
            ))}
            <li>
              <Link
                href="/about"
                onClick={closeMenu}
                className={`block px-3 py-3 text-base font-semibold transition-colors ${
                  isActive('/about') ? 'bg-navy text-white' : 'text-ink hover:bg-navy hover:text-white'
                }`}
              >
                About Us
              </Link>
            </li>
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
