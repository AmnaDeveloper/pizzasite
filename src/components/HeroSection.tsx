import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BadgeCheck, Clock } from 'lucide-react';
import { PAGE_DATES } from '@/lib/page-dates';
import { getHeadlinePrices, menuItems } from '@/lib/content';
import { BRAND, CURRENCY_SYMBOL, PRICE_SOURCE } from '@/lib/site-config';
import { currentYear, formatLongDate, toIsoDate } from '@/lib/utils/date';
import { checkedDate } from '@/lib/price-source';

/** Date the homepage figures were last checked. Update it with the content. */
const HOME_UPDATED = PAGE_DATES['/'];

const money = (n: number) => `${CURRENCY_SYMBOL}${n.toFixed(2)}`;

/**
 * Homepage hero, split in two. The left half is white with the headline (black
 * with one red block), a short answer-first paragraph, two buttons and three
 * checked prices as tiles. The right half is the food photo running to the edge
 * of the screen, with a small card saying where the prices come from.
 * On phones the photo sits on top and the text follows.
 */
export default function HeroSection() {
  const year = currentYear();
  // Only checked prices lead the hero.
  const tiles = getHeadlinePrices()
    .filter((p) => p.verified)
    .slice(0, 3);
  const largeCheese = tiles.find((t) => t.slug === 'classic-cheese-pizza');

  return (
    <section className="border-b border-[#E5E7EB] bg-white">
      <div className="grid lg:min-h-[600px] lg:grid-cols-2">
        {/* Photo: first on phones, right half on desktop. */}
        <div className="relative aspect-[16/10] lg:order-2 lg:aspect-auto">
          <Image
            src="/images/home-hero.jpg"
            alt="Overhead view of a table with pepperoni and veggie pizzas, wings, breadsticks and dipping sauces"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          <div className="absolute bottom-6 left-6 hidden max-w-sm items-start gap-3 border border-[#E5E7EB] bg-white p-4 sm:flex">
            <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-navy" aria-hidden="true" />
            <p className="text-[13px] leading-snug text-[#374151]">
              <span className="block font-heading text-[13px] font-extrabold uppercase tracking-[0.06em] text-[#111827]">
                Checked at a real store
              </span>
              {PRICE_SOURCE.store}, {checkedDate}, before tax.
            </p>
          </div>
        </div>

        {/* Text: left half, aligned to the page's 6xl container. */}
        <div className="flex items-center px-5 py-12 sm:px-8 sm:py-16 lg:order-1 lg:py-20 lg:pl-[max(2rem,calc((100vw-72rem)/2+2rem))] lg:pr-14">
          <div className="w-full max-w-xl">
            <p className="inline-flex items-center gap-2 border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5 text-[12px] font-bold uppercase tracking-[0.1em] text-[#374151]">
              <Clock className="h-3.5 w-3.5 text-navy" aria-hidden="true" />
              Updated <time dateTime={toIsoDate(HOME_UPDATED)}>{formatLongDate(HOME_UPDATED)}</time>
            </p>

            <h1 className="mt-6 font-heading text-[2.6rem] font-extrabold uppercase leading-[1.02] tracking-tight text-[#111827] sm:text-[3.5rem] lg:text-[3.2rem] xl:text-[3.6rem]">
              <span className="sm:whitespace-nowrap">{BRAND.name} menu</span>
              <span className="mt-2 block w-fit bg-brand px-3 pb-1 pt-0.5 text-white">prices {year}</span>
            </h1>

            <p className="mt-6 text-[17px] leading-relaxed text-[#374151]">
              Prices for all {menuItems.length} core {BRAND.name} items by size, with calories, and
              the deals that actually lower your total. Every price is marked as checked at a
              real store or as our estimate.
              {largeCheese ? ` A large cheese pizza was ${money(largeCheese.price)} when we checked.` : ''}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="#prices"
                className="inline-flex items-center gap-2.5 bg-brand px-6 py-4 text-[14px] font-extrabold uppercase tracking-[0.06em] text-white transition-colors hover:bg-brand-dark"
              >
                See menu {'&'} prices
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/coupons"
                className="inline-flex items-center gap-2.5 border-2 border-[#111827] px-6 py-[14px] text-[14px] font-extrabold uppercase tracking-[0.06em] text-[#111827] transition-colors hover:bg-[#111827] hover:text-white"
              >
                Deals {'&'} coupons
              </Link>
            </div>

            {tiles.length ? (
              <ul className="mt-10 grid grid-cols-3 border border-[#E5E7EB]" aria-label="Checked prices">
                {tiles.map((t, i) => (
                  <li key={t.slug} className={i > 0 ? 'border-l border-[#E5E7EB]' : ''}>
                    <Link
                      href={`/menus-prices/${t.slug}`}
                      className="block h-full bg-[#F9FAFB] px-3 py-4 text-center transition-colors hover:bg-navy-soft sm:px-4"
                    >
                      <span className="block font-heading text-[1.35rem] font-extrabold leading-none text-brand sm:text-[1.6rem]">
                        {money(t.price)}
                      </span>
                      <span className="mt-2 block text-[11.5px] font-bold uppercase leading-snug tracking-[0.06em] text-[#4B5563]">
                        {t.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
