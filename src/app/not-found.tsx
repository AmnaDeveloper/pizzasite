import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { MontserratScope } from '@/components/menu-pages/ui';
import Header from '@/components/layout/Header';
import { getMenuNav } from '@/lib/nav';
import Footer from '@/components/layout/Footer';
import { NAV_LINKS, SITE_NAME } from '@/lib/site-config';
import posts from '@/data/posts.json';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
};

const POPULAR = [
  { href: '/menus-prices', label: 'Menu & prices', desc: '20 items with sizes, prices and calories' },
  { href: '/coupons', label: 'Coupons & deals', desc: 'The deals we could confirm, and what each one saves' },
  { href: '/delivery-near-me', label: 'Delivery cost', desc: 'What delivery adds to a real order, at every fee' },
  { href: '/posts', label: 'Money-saving guides', desc: `${posts.length} guides, each built on checked prices or published data` },
  { href: '/hours', label: 'Opening hours', desc: 'Opening and closing times across 297 stores' },
];

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header menuNav={getMenuNav()} />
      <main id="main" className="flex-1">
        <MontserratScope>
        <div className="mx-auto max-w-4xl px-4 py-16">
          <p className="text-[5rem] font-extrabold leading-none tracking-tight text-brand sm:text-[7rem]">404</p>
          <h1 className="mt-4 text-[2rem] font-extrabold uppercase leading-tight tracking-[0.01em] text-[#111827] sm:text-[2.6rem]">
            We could not find that page
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-muted">
            The address may be mistyped, or the page may have moved. {SITE_NAME} has{' '}
            {posts.length} guides and a page for every menu item; the links below cover what
            most people come looking for.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-brand px-5 py-3 text-base font-bold text-white transition-colors hover:bg-brand-dark"
            >
              Back to the homepage
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 border border-navy px-5 py-3 text-base font-bold text-navy transition-colors hover:bg-navy hover:text-white"
            >
              Report a broken link
            </Link>
          </div>

          <section aria-labelledby="popular" className="mt-12">
            <h2
              id="popular"
              className="text-[1.4rem] font-extrabold uppercase tracking-[0.01em] text-[#111827]"
            >
              The pages people are usually looking for
            </h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {POPULAR.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="block border border-[#E5E7EB] bg-white p-4 transition-colors hover:border-navy"
                  >
                    <span className="block text-base font-extrabold text-ink">
                      {item.label}
                    </span>
                    <span className="mt-1 block text-[15px] leading-relaxed text-ink-muted">
                      {item.desc}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <nav aria-label="Main sections" className="mt-10">
            <h2 className="text-sm font-bold uppercase tracking-wide text-ink-muted">
              Or jump straight to a section
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-block border border-[#E5E7EB] px-3.5 py-1.5 text-sm font-semibold text-ink transition-colors hover:border-navy hover:text-navy"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        </MontserratScope>
      </main>
      <Footer />
    </div>
  );
}
