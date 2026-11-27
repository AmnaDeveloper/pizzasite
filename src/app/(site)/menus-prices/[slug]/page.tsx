import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck,
  Flame,
  Leaf,
  ShieldCheck,
  Store,
  Users,
} from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import MenuItemCard from '@/components/MenuItemCard';
import PriceNote from '@/components/PriceNote';
import FaqAccordion from '@/components/FaqAccordion';
import AdSlot from '@/components/AdSlot';
import JsonLd from '@/components/JsonLd';
import SizeValueChart from '@/components/SizeValueChart';
import { absoluteUrl, generatePageSEO } from '@/lib/seo-config';
import { breadcrumbSchema, faqSchema, menuItemSchema } from '@/lib/seo/schema';
import { getMenuItem, getRelatedMenuItems, menuSlugs } from '@/lib/content';
import {
  DIAMETER,
  cheapestRoute,
  generatedFaqs,
  isPizza,
  refSize,
  proseName,
  isPlural,
  displayName,
  isBuildYourOwn,
  toppingLadder,
  specialtyVersusBuild,
  crustComparison,
  buildYourOwnFaqs,
  impliedToppingPrices,
  perPieceRows,
  sidesPlan,
  servingBasis,
  categoryPeers,
  pieceFaqs,
  lowerFirst,
  money,
  pizzaRanking,
  quickAnswer,
  seoDescription,
  seoTitle,
  servingPlan,
  sizeOf,
  wholeLargeCalories,
} from '@/lib/menu-item-insights';
import { authors } from '@/data/authors';
import { BRAND, NOT_AFFILIATED_SHORT, SITE_URL } from '@/lib/site-config';
import { monthYearOf, formatLongDate, toIsoDate } from '@/lib/utils/date';
import { MENU_ITEMS_UPDATED } from '@/lib/page-dates';
import PriceTag from '@/components/PriceTag';
import { CUSTOM_MENU_PAGES } from '@/components/menu-pages/registry';

/**
 * Date the item pages' content last changed. Shown on the page and
 * sent as dateModified — update it whenever prices or copy change, never just
 * to look fresh.
 */
const ITEMS_UPDATED = MENU_ITEMS_UPDATED;
const ITEMS_PUBLISHED = '2026-09-17';

/** Statically generate every menu item at build time. */
export function generateStaticParams() {
  return menuSlugs.map((slug) => ({ slug }));
}

/** Re-render at most once a day so the month in the title stays current. */
export const revalidate = 86400;
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = getMenuItem(slug);
  if (!item) return { title: 'Item not found' };

  const name = proseName(item);
  const custom = CUSTOM_MENU_PAGES[slug];
  return generatePageSEO({
    title: custom?.title ?? seoTitle(item, monthYearOf(ITEMS_UPDATED)),
    description: custom?.description ?? seoDescription(item),
    path: `/menus-prices/${item.slug}`,
    image: item.image,
    imageAlt: item.imageAlt,
    type: 'article',
    publishedTime: ITEMS_PUBLISHED,
    modifiedTime: custom?.updated ?? ITEMS_UPDATED,
    keywords: custom?.keywords ?? [
      `dominos ${name} price`,
      `${BRAND.name.toLowerCase()} ${name} price`,
      `how much is a ${name} at dominos`,
      `dominos ${name} calories`,
      `dominos ${name} sizes`,
      ...(isBuildYourOwn(item) ? ['dominos build your own pizza price', 'dominos topping prices'] : []),
    ],
  });
}

const H2 = 'scroll-mt-32 text-2xl font-extrabold tracking-tight text-navy-dark sm:text-[1.75rem]';

export default async function MenuItemPage({ params }: Props) {
  const { slug } = await params;
  const item = getMenuItem(slug);
  if (!item) notFound();

  const Custom = CUSTOM_MENU_PAGES[slug]?.Component;
  if (Custom) return <Custom item={item} />;

  const url = absoluteUrl(`/menus-prices/${item.slug}`);
  const pizza = isPizza(item);
  const name = proseName(item);
  const byo = isBuildYourOwn(item);
  const ladder = toppingLadder(item);
  const versus = specialtyVersusBuild(item);
  const crusts = byo ? crustComparison() : [];
  const toppingPrices = impliedToppingPrices();
  const pieces = perPieceRows(item);
  const sideGroups = sidesPlan(item);
  const peers = categoryPeers(item);
  const flatTopping =
    toppingPrices.length > 0 && toppingPrices.every((t) => t.price === toppingPrices[0].price)
      ? toppingPrices[0].price
      : null;
  const plural = isPlural(item);
  // "a pepperoni pizza", "the chicken alfredo pasta", "chicken wings".
  const theItem = plural ? name : `${pizza ? 'a' : 'the'} ${name}`;
  const related = getRelatedMenuItems(slug, 3);
  const route = cheapestRoute(item);
  const plan = servingPlan(item);
  const ranking = pizzaRanking(item);
  const rankIndex = ranking.findIndex((r) => r.current);
  const wholeCalories = wholeLargeCalories(item);

  // Ties matter: several pizzas share the lowest large price.
  const current = ranking[rankIndex];
  const cheapest = ranking[0];
  const tiedWith = current ? ranking.filter((r) => !r.current && r.large === current.large) : [];
  const cheaperCount = current ? ranking.filter((r) => r.large < current.large).length : 0;
  const compareSentence = !current
    ? ''
    : cheaperCount === 0
      ? `At ${money(current.large)} for a large it is the ${tiedWith.length ? 'joint-' : ''}cheapest pizza on the menu${
          tiedWith.length ? `, level with the ${tiedWith.map((t) => t.title).join(' and ')}` : ''
        } — the reference price every topping and specialty premium is measured against.`
      : `At ${money(current.large)} for a large, ${cheaperCount} of the ${ranking.length} pizzas cost less. It is ${money(
          current.large - cheapest.large,
        )} more than the cheapest large on the menu.`;
  const large = isPizza(item) ? refSize(item) : undefined;
  const lowPrice = Math.min(...item.sizes.map((s) => s.price));

  // This pizza's own per-square-inch numbers, smallest size against the biggest.
  const sized = item.sizes
    .filter((s) => DIAMETER[s.name])
    .map((s) => ({ ...s, cents: (s.price / (Math.PI * (DIAMETER[s.name] / 2) ** 2)) * 100 }))
    .sort((a, b) => DIAMETER[a.name] - DIAMETER[b.name]);
  const smallest = sized[0];
  const biggest = sized[sized.length - 1];
  const sizeValueSentence =
    sized.length > 1
      ? `A ${smallest.name.toLowerCase()} ${name} works out at about ${smallest.cents.toFixed(1)}¢ per square inch; the ${biggest.name.toLowerCase()} is about ${biggest.cents.toFixed(1)}¢ — ${Math.round((1 - biggest.cents / smallest.cents) * 100)}% less for the same pizza.`
      : `The ${name} comes in one size, so there is no size choice to make — the chart shows how its price per square inch compares.`;

  // Generated head-query FAQs first, then the item's own editorial FAQs.
  // One question per topic: the generated and editorial sets both ask "how
  // much is it" and "how many calories", and asking twice on one page reads
  // as filler (and duplicates the FAQ markup).
  const faqTopic = (q: string): string | null => {
    if (/topping|build|specialty|sweet tea|save|lighter|compare/i.test(q)) return null;
    if (/^how much (is|are)\b/i.test(q)) return 'price';
    if (/how many calories/i.test(q)) return 'calories';
    if (/how many (pieces|cakes|wings|come in)/i.test(q) && !/people|person/i.test(q)) return 'count';
    return null;
  };
  const seenTopics = new Set<string>();
  const faqs = [
    ...generatedFaqs(item),
    ...buildYourOwnFaqs(item),
    // The count question is pointless when the name already says it ("8-piece").
    ...(/\d+-piece/i.test(item.title) ? [] : pieceFaqs(item)),
    ...item.faqs.filter((f) => !/how many people/i.test(f.question) || !pizza),
  ].filter((f) => {
    const topic = faqTopic(f.question);
    if (!topic) return true;
    if (seenTopics.has(topic)) return false;
    seenTopics.add(topic);
    return true;
  });

  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Menu & Prices', path: '/menus-prices' },
    { name: item.title, path: `/menus-prices/${item.slug}` },
  ];

  const h1 = byo
    ? `${BRAND.name} ${displayName(item)}: Build-Your-Own Prices & Toppings`
    : pizza
      ? `${BRAND.name} ${displayName(item)}: Price, Sizes & Calories`
      : `${BRAND.name} ${displayName(item)}: Price & Calories`;

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: h1,
    description: seoDescription(item),
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    about: { '@id': `${url}#item` },
    image: absoluteUrl(item.image),
    datePublished: ITEMS_PUBLISHED,
    dateModified: ITEMS_UPDATED,
    inLanguage: 'en-US',
    author: authors.map((a) => ({
      '@type': 'Person',
      name: a.name,
      jobTitle: a.role,
      url: absoluteUrl(`/team#${a.slug}`),
    })),
    publisher: { '@id': `${SITE_URL}/#organization` },
  };

  const jump = [
    { href: '#prices', label: 'Prices by size' },
    ...(pizza ? [{ href: '#best-size', label: 'Best-value size' }] : []),
    ...(route ? [{ href: '#cheapest', label: 'Cheapest way to buy' }] : []),
    ...(ladder.length ? [{ href: '#toppings', label: 'What toppings cost' }] : []),
    ...(versus.length ? [{ href: '#build-or-specialty', label: 'Build vs specialty' }] : []),
    ...(crusts.length > 1 ? [{ href: '#crusts', label: 'Crusts compared' }] : []),
    ...(plan.length || sideGroups.length ? [{ href: '#how-many', label: 'How many to order' }] : []),
    ...(pieces.length ? [{ href: '#per-piece', label: 'Price per piece' }] : []),
    ...(peers.length > 1 ? [{ href: '#compare', label: `Compare ${item.category.toLowerCase()}` }] : []),
    { href: '#nutrition', label: 'Calories & ingredients' },
    { href: '#faq', label: 'FAQ' },
  ];

  return (
    <>
      <JsonLd
        data={[
          articleSchema,
          menuItemSchema(item),
          breadcrumbSchema(crumbs),
          faqSchema(faqs),
        ]}
      />

      <div className="mx-auto max-w-5xl px-4">
        <Breadcrumbs crumbs={crumbs} />
      </div>

      <article className="mx-auto max-w-5xl px-4 pb-16">
        {/* ── Header ───────────────────────────────────────────────────── */}
        <header>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/menus-prices"
              className="rounded-full bg-navy-soft px-3 py-1 text-[12px] font-bold uppercase tracking-wide text-navy-dark hover:bg-navy hover:text-white"
            >
              {item.category}
            </Link>
          </div>
          <h1 className="mt-3 text-[2.1rem] font-extrabold leading-[1.1] tracking-tight text-ink sm:text-[2.6rem]">
            {h1}
          </h1>
          <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-ink-muted">
            {item.description}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-navy" aria-hidden="true" />
              By{' '}
              {authors.map((a, i) => (
                <span key={a.slug}>
                  {i > 0 ? ' & ' : ''}
                  <Link href={`/team#${a.slug}`} className="font-semibold text-navy hover:underline">
                    {a.name}
                  </Link>
                </span>
              ))}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarCheck className="h-4 w-4 text-navy" aria-hidden="true" />
              Page updated{' '}
              <time dateTime={toIsoDate(ITEMS_UPDATED)}>{formatLongDate(ITEMS_UPDATED)}</time>
            </span>
          </div>
        </header>

        {/* ── Quick answer + image ─────────────────────────────────────── */}
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.05fr_1fr]">
          <div className="relative order-2 aspect-[3/2] overflow-hidden rounded-card border border-line lg:order-1">
            <Image
              src={item.image}
              alt={item.imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 520px"
              className="object-cover"
            />
            {/* Stock photo, not Domino's own: say so, so nobody reads it as the real item. */}
            <p className="absolute bottom-2 left-2 rounded bg-black/65 px-2 py-0.5 text-[11px] font-semibold text-white">
              Illustrative photo, not a {BRAND.name} product photo
            </p>
          </div>

          <section
            aria-labelledby="quick-answer"
            className="order-1 flex flex-col rounded-card bg-navy p-6 text-white lg:order-2"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">
              Quick answer
            </p>
            <h2 id="quick-answer" className="mt-1.5 text-xl font-extrabold leading-snug">
              How much {plural ? 'are' : 'is'} {plural ? '' : pizza ? 'a ' : 'the '}
              {BRAND.name} {name}?
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-white/90">{quickAnswer(item)}</p>
            <dl className="mt-auto grid grid-cols-3 gap-2 pt-5 text-center">
              <div className="rounded-md bg-white/10 px-2 py-3">
                <dt className="text-[11px] font-bold uppercase tracking-wide text-white/80">
                  {pizza && large ? large.name : 'Price'}
                </dt>
                <dd className="mt-1 text-xl font-black tabular-nums">
                  {(() => {
                    const shown = pizza && large ? large : item.sizes.find((sz) => sz.price === lowPrice)!;
                    return (
                      <>
                        {money(shown.price)}
                        <span className="block text-[11px] font-bold uppercase tracking-wide text-white/80">
                          {shown.verified ? '✓ checked' : 'estimate'}
                        </span>
                      </>
                    );
                  })()}
                </dd>
              </div>
              <div className="rounded-md bg-white/10 px-2 py-3">
                <dt className="text-[11px] font-bold uppercase tracking-wide text-white/80">
                  {route ? 'On a deal' : 'Options'}
                </dt>
                <dd className="mt-1 text-xl font-black tabular-nums">
                  {route ? money(route.dealPrice) : item.sizes.length}
                  {route ? (
                    <span className="block text-[11px] font-bold uppercase tracking-wide text-white/80">reported</span>
                  ) : null}
                </dd>
              </div>
              <div className="rounded-md bg-white/10 px-2 py-3">
                <dt className="text-[11px] font-bold uppercase tracking-wide text-white/80">
                  Calories
                </dt>
                <dd className="mt-1 text-xl font-black tabular-nums">{item.calories}</dd>
              </div>
            </dl>
            <p className="mt-2 text-[12px] leading-snug text-white/80">{item.caloriesNote}</p>
          </section>
        </div>

        {/* ── On this page ─────────────────────────────────────────────── */}
        <nav aria-label="On this page" className="mt-8">
          <ul className="flex flex-wrap gap-1 rounded-card border border-line bg-surface-alt p-1.5 sm:rounded-full">
            {jump.map((j) => (
              <li key={j.href}>
                <a
                  href={j.href}
                  className="inline-block rounded-full px-3.5 py-1.5 text-[13px] font-semibold text-ink transition-colors hover:bg-surface hover:text-navy"
                >
                  {j.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* ── Prices by size ───────────────────────────────────────────── */}
        <section aria-labelledby="prices" className="mt-12">
          <h2 id="prices" className={H2}>
            {BRAND.name} {name} prices by size
          </h2>
          <div className="table-scroll mt-5 overflow-hidden rounded-card border border-line">
            <table className="w-full text-[15px]">
              <caption className="sr-only">
                {BRAND.name} prices by size for the {name}, checked and estimated
              </caption>
              <thead>
                <tr className="bg-navy text-left text-[11px] uppercase tracking-wide text-white">
                  <th scope="col" className="px-4 py-3 font-bold">{pizza ? 'Size' : 'Option'}</th>
                  <th scope="col" className="px-4 py-3 font-bold">Detail</th>
                  {pizza ? (
                    <th scope="col" className="px-3 py-3 text-right font-bold">Slices</th>
                  ) : null}
                  <th scope="col" className="px-4 py-3 text-right font-bold">Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {item.sizes.map((size) => (
                  <tr key={size.name} className="odd:bg-surface even:bg-surface-alt">
                    <th scope="row" className="px-4 py-3.5 text-left font-bold text-ink">
                      {size.name}
                    </th>
                    <td className="px-4 py-3.5 text-ink-muted">{size.detail}</td>
                    {/* No per-slice price: slice size differs by pizza size, so it
                        contradicts the per-square-inch value table below. */}
                    {pizza ? (
                      <td className="px-3 py-3.5 text-right tabular-nums text-ink-muted">
                        {size.slices ?? '—'}
                      </td>
                    ) : null}
                    <td className="px-4 py-3.5 text-right text-[16px] font-extrabold text-brand">
                      <PriceTag price={size.price} verified={size.verified} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PriceNote className="mt-3" />
          <p className="mt-3 text-[14px] leading-relaxed text-ink-muted">
            Compare it with everything else on the{' '}
            <Link href="/menus-prices" className="font-semibold text-navy underline underline-offset-2">
              {BRAND.name} menu with prices
            </Link>
            .
          </p>
        </section>

        {/* ── Best-value size (pizzas) ─────────────────────────────────── */}
        {pizza ? (
          <section aria-labelledby="best-size" className="mt-14">
            <h2 id="best-size" className={H2}>
              Which size {name} is the best value?
            </h2>
            <p className="mt-3 max-w-3xl text-[16px] leading-relaxed text-ink-muted">
              {sizeValueSentence}
            </p>
            <div className="mt-5">
              <SizeValueChart item={item} />
            </div>
            <p className="mt-3 text-[14px] leading-relaxed text-ink-muted">
              <Link
                href="/posts/large-vs-medium-pizza-value"
                className="font-semibold text-navy underline underline-offset-2"
              >
                Large vs medium, worked through
              </Link>
              .
            </p>
          </section>
        ) : null}

        {/* ── Cheapest way to buy it ───────────────────────────────────── */}
        {route ? (
          <section aria-labelledby="cheapest" className="mt-14">
            <h2 id="cheapest" className={H2}>
              The cheapest way to buy {theItem}
            </h2>
            <div className="mt-5 grid gap-5 rounded-card border border-brand/30 bg-brand-soft/60 p-5 sm:grid-cols-[auto_1fr] sm:items-center sm:p-6">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                  <Store className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[12px] font-bold uppercase tracking-wide text-brand-dark">
                    {route.dealName}
                  </p>
                  <p className="text-[2rem] font-black leading-none tabular-nums text-brand">
                    {money(route.dealPrice)}
                  </p>
                  <p className="mt-1 text-[13px] text-ink-muted">
                    vs <span className="line-through">{money(route.menuPrice)}</span> at menu price
                  </p>
                </div>
              </div>
              <div className="sm:border-l sm:border-brand/25 sm:pl-6">
                <p className="text-[16px] font-extrabold text-ink">
                  Saves {money(route.saving)} ({route.savingPct}%) on a {route.sizeLabel}
                </p>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted">{route.how}</p>
                <p className="mt-2 text-[13px] text-ink-muted">
                  Reported deal price, not tested at checkout — participation is store by store.{' '}
                  <Link href={`/coupons#${route.couponId}`} className="font-semibold text-navy underline underline-offset-2">
                    How this deal works
                  </Link>
                </p>
              </div>
            </div>
          </section>
        ) : null}

        {/* ── Price per piece (sides, chicken, desserts) ───────────────── */}
        {pieces.length ? (
          <section aria-labelledby="per-piece" className="mt-14">
            <h2 id="per-piece" className={H2}>
              {BRAND.name} {name}: price per {pieces[0].unit.replace(/s$/, '')}
            </h2>
            <p className="mt-3 max-w-3xl text-[16px] leading-relaxed text-ink-muted">
              {pieces.length > 1
                ? `The large size doubles the count but not the price, so each ${pieces[0].unit.replace(/s$/, '')} costs less. Here is what you pay per ${pieces[0].unit.replace(/s$/, '')} in each size.`
                : `What one ${pieces[0].unit.replace(/s$/, '')} works out at, so you can compare it with other items on the menu.`}
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {pieces.map((r, i) => {
                const best = pieces.length > 1 && i === pieces.length - 1;
                return (
                  <div
                    key={r.size}
                    className={`rounded-card border p-5 ${best ? 'border-brand/40 bg-brand-soft/60' : 'border-line bg-surface'}`}
                  >
                    <p className="text-[12px] font-bold uppercase tracking-wide text-ink-muted">
                      {r.size.toLowerCase() === `${r.pieces} ${r.unit}`.toLowerCase()
                        ? `${r.pieces} ${r.unit}`
                        : `${r.size} · ${r.pieces} ${r.unit}`}
                    </p>
                    <p className="mt-2 flex items-baseline gap-2">
                      <span className="text-[2rem] font-black leading-none tabular-nums text-brand">
                        {money(r.perPiece)}
                      </span>
                      <span className="text-[14px] text-ink-muted">per {r.unit.replace(/s$/, '')}</span>
                    </p>
                    <p className="mt-2 text-[14px] text-ink-muted">
                      {money(r.price)} for {r.pieces} {r.unit}
                      {best
                        ? ` — ${Math.round((1 - r.perPiece / pieces[0].perPiece) * 100)}% less per ${r.unit.replace(/s$/, '')} than the ${pieces[0].size.toLowerCase()}`
                        : ''}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* ── How many to order (sides, chicken, desserts) ─────────────── */}
        {sideGroups.length ? (
          <section aria-labelledby="how-many" className="mt-14">
            <h2 id="how-many" className={H2}>
              How {plural ? 'many' : 'much'} {name} to order for a group
            </h2>
            <p className="mt-3 max-w-3xl text-[16px] leading-relaxed text-ink-muted">
              Planning on {servingBasis(item)}, this is the cheapest combination of sizes
              for each group and what it costs at menu price.
            </p>
            <div className="table-scroll mt-5 overflow-hidden rounded-card border border-line">
              <table className="w-full min-w-[30rem] text-[15px]">
                <caption className="sr-only">
                  Cheapest {name} order by group size
                </caption>
                <thead>
                  <tr className="bg-navy text-left text-[11px] uppercase tracking-wide text-white">
                    <th scope="col" className="px-4 py-3 font-bold">People</th>
                    <th scope="col" className="px-4 py-3 font-bold">Order</th>
                    <th scope="col" className="px-3 py-3 text-right font-bold">You get</th>
                    <th scope="col" className="px-4 py-3 text-right font-bold">Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {sideGroups.map((g) => (
                    <tr key={g.people} className="odd:bg-surface even:bg-surface-alt">
                      <th scope="row" className="px-4 py-3 text-left font-semibold text-ink">
                        <span className="inline-flex items-center gap-2">
                          <Users className="h-4 w-4 text-navy" aria-hidden="true" />
                          {g.people} people
                        </span>
                      </th>
                      <td className="px-4 py-3 text-ink">{g.combo}</td>
                      <td className="px-3 py-3 text-right tabular-nums text-ink-muted">
                        {g.pieces} {g.unit}
                      </td>
                      <td className="px-4 py-3 text-right font-extrabold tabular-nums text-brand">
                        {money(g.price)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[14px] leading-relaxed text-ink-muted">
              Feeding a crowd?{' '}
              <Link href="/drinks" className="font-semibold text-navy underline underline-offset-2">
                Our drinks & sides guide
              </Link>{' '}
              covers which sides go furthest per dollar.
            </p>
          </section>
        ) : null}

        {/* ── Compare within the category ──────────────────────────────── */}
        {peers.length > 1 ? (
          <section aria-labelledby="compare" className="mt-14">
            <h2 id="compare" className={H2}>
              {item.title} vs other {BRAND.name} {item.category.toLowerCase()}
            </h2>
            <p className="mt-3 max-w-3xl text-[16px] leading-relaxed text-ink-muted">
              Every item in the {item.category.toLowerCase()} section, cheapest first, with
              the starting price and calories.
            </p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {peers.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/menus-prices/${p.slug}`}
                    aria-current={p.current ? 'page' : undefined}
                    className={`flex h-full flex-col rounded-card border p-4 transition-colors ${
                      p.current
                        ? 'border-brand bg-brand-soft/60'
                        : 'border-line bg-surface hover:border-navy'
                    }`}
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="text-[16px] font-extrabold text-ink">{p.title}</span>
                      <span className="text-[18px] font-black tabular-nums text-brand">
                        {money(p.from)}
                      </span>
                    </span>
                    <span className="mt-1 text-[13px] text-ink-muted">
                      {p.detail}
                      {p.perPiece ? ` · ${money(p.perPiece)} per ${p.unit!.replace(/s$/, '')}` : ''}
                    </span>
                    <span className="mt-1 text-[13px] text-ink-muted">
                      {p.calories} cal — {lowerFirst(p.caloriesNote)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {/* ── What toppings cost (build your own) ──────────────────────── */}
        {ladder.length ? (
          <section aria-labelledby="toppings" className="mt-14">
            <h2 id="toppings" className={H2}>
              What toppings cost on a {BRAND.name} {name}
            </h2>
            <p className="mt-3 max-w-3xl text-[16px] leading-relaxed text-ink-muted">
              {flatTopping
                ? `On these prices a pepperoni pizza costs ${money(flatTopping)} more than a cheese pizza at every size, so ${money(flatTopping)} is what one topping adds. Here is the ${name} with up to five toppings.`
                : `Each topping adds the gap between a cheese and a pepperoni pizza of the same size. Here is the ${name} with up to five toppings.`}
            </p>
            <p className="mt-5 text-[12px] font-semibold text-ink-muted md:hidden">
              Swipe the table sideways to see up to five toppings →
            </p>
            <div className="table-scroll mt-2 overflow-hidden rounded-card border border-line md:mt-5">
              <table className="w-full min-w-[36rem] text-[15px]">
                <caption className="sr-only">
                  Price of a {BRAND.name} {name} by size and number of toppings (base price checked where marked; topping charge estimated)
                </caption>
                <thead>
                  <tr className="bg-navy text-left text-[11px] uppercase tracking-wide text-white">
                    <th scope="col" className="px-4 py-3 font-bold">Size</th>
                    {[0, 1, 2, 3, 4, 5].map((n) => (
                      <th key={n} scope="col" className="px-3 py-3 text-right font-bold">
                        {n === 0 ? 'Cheese only' : `${n} topping${n > 1 ? 's' : ''}`}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {ladder.map((row) => (
                    <tr key={row.size} className="odd:bg-surface even:bg-surface-alt">
                      <th scope="row" className="whitespace-nowrap px-4 py-3 text-left font-bold text-ink">
                        {row.size}
                        <span className="ml-1.5 text-[13px] font-medium text-ink-muted">
                          {DIAMETER[row.size]}″
                        </span>
                      </th>
                      {row.prices.map((p, i) => (
                        <td
                          key={i}
                          className={`px-3 py-3 text-right ${i === 0 ? 'font-extrabold text-brand' : 'text-ink'}`}
                        >
                          <PriceTag price={p} verified={i === 0 && Boolean(sizeOf(item, row.size)?.verified)} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[14px] leading-relaxed text-ink-muted">
              Assumes every topping costs the same as pepperoni. Premium toppings such as
              chicken, steak or extra cheese can cost more, and some stores charge more per
              topping on larger sizes — check the running total as you build. Free changes
              worth knowing: light or extra sauce, light cheese, well-done bake and square
              cut.
            </p>
          </section>
        ) : null}

        {/* ── Build your own vs specialty ──────────────────────────────── */}
        {versus.length ? (
          <section aria-labelledby="build-or-specialty" className="mt-14">
            <h2 id="build-or-specialty" className={H2}>
              Build your own or order a specialty pizza?
            </h2>
            <p className="mt-3 max-w-3xl text-[16px] leading-relaxed text-ink-muted">
              We added up each specialty pizza’s toppings on a large build-your-own and put it
              next to the specialty’s own price. The label on each row shows which is the
              cheaper way to get the same pizza.
            </p>
            <ul className="mt-5 grid gap-3">
              {versus.map((v) => {
                const specialtyWins = v.difference > 0;
                return (
                  <li
                    key={v.slug}
                    className="grid grid-cols-2 gap-3 rounded-card border border-line bg-surface p-4 sm:grid-cols-[1.4fr_1fr_1fr_1.1fr] sm:items-center sm:gap-4"
                  >
                    <div className="col-span-2 sm:col-span-1">
                      <Link
                        href={`/menus-prices/${v.slug}`}
                        className="text-[16px] font-extrabold text-ink hover:text-navy hover:underline"
                      >
                        {v.title}
                      </Link>
                      <p className="mt-0.5 text-[13px] leading-snug text-ink-muted">
                        {v.toppings.length} toppings: {v.toppings.join(', ').toLowerCase()}
                      </p>
                    </div>
                    <p className="text-[14px] text-ink-muted">
                      <span className="block text-[11px] font-bold uppercase tracking-wide">Specialty</span>
                      <PriceTag price={v.specialty} verified={v.specialtyVerified} className="text-[16px] font-bold text-ink" />
                    </p>
                    <p className="text-[14px] text-ink-muted">
                      <span className="block text-[11px] font-bold uppercase tracking-wide">Built yourself</span>
                      <PriceTag price={v.built} className="text-[16px] font-bold text-ink" />
                    </p>
                    <p
                      className={`col-span-2 rounded-md px-3 py-2 text-[13px] font-bold sm:col-span-1 ${
                        specialtyWins ? 'bg-brand-soft text-brand-dark' : 'bg-navy-soft text-navy-dark'
                      }`}
                    >
                      {specialtyWins
                        ? `Specialty saves ${money(v.difference)}`
                        : v.difference === 0
                          ? 'Same price either way'
                          : `Building saves ${money(-v.difference)}`}
                    </p>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-[14px] leading-relaxed text-ink-muted">
              The rule that falls out of it: with four or more toppings, check the specialty
              section first; with two or three, build your own. Chicken is often a premium
              topping, so the chicken pizzas’ “building saves” figure can shrink at your
              store.
            </p>
          </section>
        ) : null}

        {/* ── Crusts compared ──────────────────────────────────────────── */}
        {crusts.length > 1 ? (
          <section aria-labelledby="crusts" className="mt-14">
            <h2 id="crusts" className={H2}>
              Hand tossed vs thin crust vs pan: price and calories
            </h2>
            <p className="mt-3 max-w-3xl text-[16px] leading-relaxed text-ink-muted">
              The same build-your-own pizza on each crust, side by side.
            </p>
            <ul className="mt-5 grid gap-4 md:grid-cols-3">
              {crusts.map((c) => {
                const current = c.slug === item.slug;
                return (
                  <li key={c.slug}>
                    <Link
                      href={`/menus-prices/${c.slug}`}
                      aria-current={current ? 'page' : undefined}
                      className={`flex h-full flex-col rounded-card border p-5 transition-colors ${
                        current
                          ? 'border-brand bg-brand-soft/60'
                          : 'border-line bg-surface hover:border-navy'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-[17px] font-extrabold text-ink">{c.name}</span>
                        {current ? (
                          <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold uppercase text-white">
                            This page
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-3 grid grid-cols-2 gap-2 text-[13px] text-ink-muted">
                        <span>
                          <span className="block text-[11px] font-bold uppercase tracking-wide">{c.refName}</span>
                          <PriceTag price={c.large} verified={c.largeVerified} className="text-[18px] font-extrabold text-brand" />
                        </span>
                        <span>
                          <span className="block text-[11px] font-bold uppercase tracking-wide">Cal / slice</span>
                          <span className="text-[18px] font-extrabold tabular-nums text-ink">{c.calories}</span>
                        </span>
                      </span>
                      <span className="mt-3 text-[13px] leading-snug text-ink-muted">
                        Sizes: {c.sizes.join(', ').toLowerCase()} · from {money(c.smallest)}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-[14px] leading-relaxed text-ink-muted">
              Calories are per slice of the size shown, with no toppings.{' '}
              <Link
                href="/posts/hand-tossed-vs-thin-crust-vs-pan"
                className="font-semibold text-navy underline underline-offset-2"
              >
                Which crust to order, compared in full
              </Link>
              .
            </p>
          </section>
        ) : null}

        {/* ── How many to order (pizzas) ───────────────────────────────── */}
        {plan.length && large ? (
          <section aria-labelledby="how-many" className="mt-14">
            <h2 id="how-many" className={H2}>
              How many {name}s to order for a group
            </h2>
            <p className="mt-3 max-w-3xl text-[16px] leading-relaxed text-ink-muted">
              A {large.name.toLowerCase()} {name} is cut into {large.slices} slices, enough for{' '}
              {Math.floor(large.slices! / 3)} adults at three slices each. The table scales that up
              {route ? ', with the carryout deal price alongside the menu price' : ''}.
            </p>
            <div className="table-scroll mt-5 overflow-hidden rounded-card border border-line">
              <table className="w-full min-w-[30rem] text-[15px]">
                <caption className="sr-only">
                  Number of {large.name.toLowerCase()} {name}s and cost by group size
                </caption>
                <thead>
                  <tr className="bg-navy text-left text-[11px] uppercase tracking-wide text-white">
                    <th scope="col" className="px-4 py-3 font-bold">People</th>
                    <th scope="col" className="px-3 py-3 text-right font-bold">{large.name} pizzas</th>
                    <th scope="col" className="px-3 py-3 text-right font-bold">Slices</th>
                    <th scope="col" className="px-3 py-3 text-right font-bold">Menu price</th>
                    {route ? (
                      <th scope="col" className="px-4 py-3 text-right font-bold">On carryout deal</th>
                    ) : null}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {plan.map((p) => (
                    <tr key={p.people} className="odd:bg-surface even:bg-surface-alt">
                      <th scope="row" className="px-4 py-3 text-left font-semibold text-ink">
                        <span className="inline-flex items-center gap-2">
                          <Users className="h-4 w-4 text-navy" aria-hidden="true" />
                          {p.people} people
                        </span>
                      </th>
                      <td className="px-3 py-3 text-right font-bold tabular-nums text-ink">{p.pizzas}</td>
                      <td className="px-3 py-3 text-right tabular-nums text-ink-muted">{p.slices}</td>
                      <td className="px-3 py-3 text-right tabular-nums text-ink">{money(p.menuCost)}</td>
                      {route && p.dealCost !== null ? (
                        <td className="px-4 py-3 text-right font-extrabold tabular-nums text-brand">
                          {money(p.dealCost)}
                        </td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[14px] leading-relaxed text-ink-muted">
              Ordering for eight or more, or adding sides? —{' '}
              <Link
                href="/posts/group-ordering-pizza-for-a-party"
                className="font-semibold text-navy underline underline-offset-2"
              >
                our group ordering guide
              </Link>{' '}
              works through it.
            </p>
          </section>
        ) : null}

        {/* ── Editorial notes ──────────────────────────────────────────── */}
        <section aria-label={`About the ${name}`} className="mt-14">
          <div
            className="prose-guide max-w-3xl"
            dangerouslySetInnerHTML={{ __html: item.fullContent }}
          />
        </section>

        <AdSlot slotId="menu-item-mid" className="my-10 !px-0" />

        {/* ── Price compared with other pizzas ─────────────────────────── */}
        {ranking.length > 1 && rankIndex >= 0 ? (
          <section aria-labelledby="compare" className="mt-14">
            <h2 id="compare" className={H2}>
              How the {name} compares with other {BRAND.name} pizzas
            </h2>
            <p className="mt-3 max-w-3xl text-[16px] leading-relaxed text-ink-muted">
              {compareSentence}
            </p>
            <ol className="mt-5 grid gap-2 sm:grid-cols-2">
              {ranking.map((r, i) => (
                <li key={r.slug}>
                  <Link
                    href={`/menus-prices/${r.slug}`}
                    aria-current={r.current ? 'page' : undefined}
                    className={`flex items-center justify-between gap-3 rounded-md border px-4 py-2.5 text-[15px] transition-colors ${
                      r.current
                        ? 'border-brand bg-brand-soft font-extrabold text-brand-dark'
                        : 'border-line bg-surface text-ink hover:border-navy hover:text-navy'
                    }`}
                  >
                    <span>
                      <span className="mr-2 text-[12px] font-bold text-ink-muted">{i + 1}.</span>
                      {r.title}
                    </span>
                    <PriceTag price={r.large} verified={r.verified} className="font-bold" />
                  </Link>
                </li>
              ))}
            </ol>
            <p className="mt-2 text-[13px] text-ink-muted">Large ({DIAMETER.Large}″) prices; ✓ = checked at a Columbus, Ohio store, est. = estimate.</p>
          </section>
        ) : null}

        {/* ── Nutrition & allergens ────────────────────────────────────── */}
        <section aria-labelledby="nutrition" className="mt-14">
          <h2 id="nutrition" className={H2}>
            {BRAND.name} {name} calories, ingredients & allergy note
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            <div className="rounded-card border border-line bg-surface p-5">
              <h3 className="flex items-center gap-2 text-lg font-extrabold text-navy-dark">
                <Flame className="h-5 w-5" aria-hidden="true" />
                Calories
              </h3>
              <p className="mt-3 text-[2rem] font-black leading-none tabular-nums text-ink">
                {item.calories}
              </p>
              <p className="mt-1.5 text-[13px] leading-snug text-ink-muted">{item.caloriesNote}</p>
              {wholeCalories ? (
                <p className="mt-3 border-t border-line pt-3 text-[14px] text-ink">
                  Whole large: about <strong>{wholeCalories.toLocaleString('en-US')}</strong>{' '}
                  calories
                </p>
              ) : null}
              <Link
                href="/posts/pizza-calories-and-nutrition-guide"
                className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-bold text-navy hover:text-brand"
              >
                What changes the number
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="rounded-card border border-line bg-surface p-5">
              <h3 className="flex items-center gap-2 text-lg font-extrabold text-navy-dark">
                <Leaf className="h-5 w-5" aria-hidden="true" />
                Ingredients
              </h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {item.ingredients.map((ing) => (
                  <li key={ing} className="rounded-full bg-surface-alt px-3 py-1 text-sm text-ink">
                    {ing}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[12px] leading-snug text-ink-muted">
                Main components from the menu description, not the full recipe.
              </p>
            </div>

            <div className="rounded-card border border-brand/30 bg-brand-soft p-5">
              <h3 className="flex items-center gap-2 text-lg font-extrabold text-brand-dark">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                Allergens
              </h3>
              <p className="mt-3 text-sm leading-snug text-brand-dark">
                We do not list allergens. Check {BRAND.name}’s own allergen details for
                your exact order, and with a severe allergy speak to the store — see our{' '}
                <Link href="/posts/gluten-free-pizza-options-guide" className="underline">
                  gluten-free guide
                </Link>
                .
              </p>
            </div>
          </div>
        </section>

        {/* ── FAQ ──────────────────────────────────────────────────────── */}
        <section aria-labelledby="faq" className="mt-14">
          <h2 id="faq" className={H2}>
            {BRAND.name} {name}: questions people ask
          </h2>
          <FaqAccordion faqs={faqs} headingId={`faq-${item.slug}`} className="mt-5" labelledBy="faq" />
        </section>

        {/* ── Related ──────────────────────────────────────────────────── */}
        <section aria-labelledby="related" className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="related" className={H2}>
              {pizza ? 'Other pizzas to compare' : 'Related items'}
            </h2>
            <Link
              href="/menus-prices"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-navy hover:text-brand"
            >
              Menu & prices
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <MenuItemCard key={r.id} item={r} />
            ))}
          </div>
          <ul className="mt-6 flex flex-wrap gap-2 text-[14px]">
            {[
              { href: '/coupons', label: `${BRAND.name} coupons & deals compared` },
              { href: '/posts/hand-tossed-vs-thin-crust-vs-pan', label: 'Hand tossed vs thin vs pan' },
              { href: '/posts/carryout-vs-delivery-which-is-cheaper', label: 'Carryout vs delivery cost' },
            ].map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 font-semibold text-ink hover:border-navy hover:text-navy"
                >
                  {l.label}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-10 rounded-card border border-line bg-surface-alt p-4 text-[13px] leading-relaxed text-ink-muted">
          {NOT_AFFILIATED_SHORT}
        </p>
      </article>
    </>
  );
}
