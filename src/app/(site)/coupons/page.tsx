import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Gift, ListChecks, Mail, ShoppingBasket, Store } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import AdSlot from '@/components/AdSlot';
import PriceTag from '@/components/PriceTag';
import {
  BAND,
  BODY,
  CtaBand,
  EDGE,
  FaqList,
  GRAY,
  Hero,
  INK,
  LINK,
  MUTED,
  MontserratScope,
  NotChecked,
  SectionHead,
  SourceTable,
  WHITE,
  usd,
} from '@/components/menu-pages/ui';
import { REWARD_VALUE_EST } from '@/components/menu-pages/extras';
import { absoluteUrl, generatePageSEO } from '@/lib/seo-config';
import { breadcrumbSchema, faqSchema } from '@/lib/seo/schema';
import { getDealValues } from '@/lib/deal-values';
import { getMenuItem } from '@/lib/content';
import { authors } from '@/data/authors';
import { coupons } from '@/data/coupons';
import { BRAND, PRICE_SOURCE, SITE_URL } from '@/lib/site-config';
import { checkedDate } from '@/lib/price-source';
import { PAGE_DATES } from '@/lib/page-dates';

/** Day this page's content last really changed. Update it with the content. */
const PAGE_UPDATED = PAGE_DATES['/coupons'];
const PAGE_PUBLISHED = '2026-09-17';

const CRUMBS = [
  { name: 'Home', path: '/' },
  { name: 'Coupons & Deals', path: '/coupons' },
];

/* ── Deal prices (reported, see coupons.ts) ─────────────────────────────── */
const CARRYOUT = 7.99;
const MIX = 6.99;
const COMBO = 19.99;

/* ── Menu prices from our store check ───────────────────────────────────── */
type Size = { name: string; price: number; verified?: boolean };
const sizeOf = (slug: string, name: string): Size | undefined =>
  getMenuItem(slug)?.sizes.find((s) => s.name === name);

const LARGE = sizeOf('classic-cheese-pizza', 'Large'); // $13.99, checked
const MEDIUM = sizeOf('classic-cheese-pizza', 'Medium'); // estimate
const XL = sizeOf('classic-cheese-pizza', 'Extra Large'); // estimate
const WINGS = sizeOf('chicken-wings', 'Plain');
const BITES = sizeOf('bread-bites', 'Parmesan');
const SCB = sizeOf('stuffed-cheesy-bread', 'Classic');
const PASTA = sizeOf('chicken-alfredo-pasta', 'Chicken Alfredo');
const SANDWICH = sizeOf('oven-baked-sandwiches', 'Italian');

/* ── Pizza per dollar ───────────────────────────────────────────────────── */
const AREA = (inches: number) => Math.PI * (inches / 2) ** 2;
const SQ_LARGE = AREA(14);
const SQ_MEDIUM = AREA(12);
const SQ_XL = AREA(16);

type PerDollar = { label: string; detail: string; price: number; area: number; deal: boolean; verified?: boolean };
const PER_DOLLAR: PerDollar[] = [
  { label: 'Carryout deal', detail: 'Large 14-inch, 1 topping', price: CARRYOUT, area: SQ_LARGE, deal: true },
  { label: 'Mix & Match', detail: 'Medium 12-inch, 2 toppings', price: MIX, area: SQ_MEDIUM, deal: true },
  { label: 'Perfect Combo', detail: 'Two medium pizzas, plus two sides', price: COMBO, area: SQ_MEDIUM * 2, deal: true },
  ...(XL ? [{ label: 'Menu price', detail: 'Extra large 16-inch cheese', price: XL.price, area: SQ_XL, deal: false, verified: XL.verified }] : []),
  ...(LARGE ? [{ label: 'Menu price', detail: 'Large 14-inch cheese', price: LARGE.price, area: SQ_LARGE, deal: false, verified: LARGE.verified }] : []),
  ...(MEDIUM ? [{ label: 'Menu price', detail: 'Medium 12-inch cheese', price: MEDIUM.price, area: SQ_MEDIUM, deal: false, verified: MEDIUM.verified }] : []),
];
const perDollar = (r: PerDollar) => r.area / r.price;
const CARRY_PD = SQ_LARGE / CARRYOUT;
const LARGE_PD = LARGE ? SQ_LARGE / LARGE.price : 0;
const MORE_PCT = LARGE_PD ? Math.round((CARRY_PD / LARGE_PD - 1) * 100) : 0;

/* ── Group planner ──────────────────────────────────────────────────────── */
// A large (8 slices) feeds about three people, a medium (8 smaller slices) about two.
const GROUPS = [1, 2, 3, 4, 6, 8];
function pickedUp(people: number) {
  const larges = Math.ceil(people / 3);
  // Mix & Match can be collected too, and for four people it is the cheaper of the two.
  const mix = delivered(people);
  if (mix.total < larges * CARRYOUT) return mix;
  return { text: `${larges} large ${larges === 1 ? 'pizza' : 'pizzas'} on the carryout deal`, total: larges * CARRYOUT };
}
function delivered(people: number) {
  // Mix & Match needs two items, and each medium pizza feeds about two people.
  const mediums = Math.max(2, Math.ceil(people / 2));
  return { text: `${mediums} medium pizzas on Mix & Match`, total: mediums * MIX };
}
const atMenu = (people: number) => (LARGE ? Math.ceil(people / 3) * LARGE.price : 0);

/* ── Mix & Match: what each slot saves ──────────────────────────────────── */
type Slot = { item: string; href: string; size?: Size; est?: number; note?: string };
const SLOTS: Slot[] = [
  { item: 'Medium 2-topping pizza', href: '/menus-prices/classic-cheese-pizza', est: REWARD_VALUE_EST },
  // The deal order is the 32-piece (Domino's, September 2, 2025); compared with two checked 16s.
  { item: '32-piece Bread Bites', href: '/menus-prices/bread-bites', est: BITES ? BITES.price * 2 : 11.98, note: 'as two 16s' },
  { item: 'Oven-baked sandwich', href: '/menus-prices/oven-baked-sandwiches', size: SANDWICH },
  { item: 'Stuffed Cheesy Bread', href: '/menus-prices/stuffed-cheesy-bread', size: SCB },
  { item: 'Chicken Alfredo pasta', href: '/menus-prices/chicken-alfredo-pasta', size: PASTA },
];
const slotPrice = (s: Slot) => s.size?.price ?? s.est ?? 0;

/* ── Rewards points on top of a deal ────────────────────────────────────── */
// Every signed-in order of $5 or more earns 10 points (see /rewards).
const BEST_CENTS = BITES ? BITES.price / 20 : 0.3; // 20 points buy 16 Bread Bites
const PIZZA_CENTS = REWARD_VALUE_EST / 60; // 60 points buy a medium 2-topping pizza
const AFTER_POINTS = [
  { deal: 'Carryout large pizza', price: CARRYOUT },
  { deal: 'Two Mix & Match items', price: MIX * 2 },
  { deal: 'Perfect Combo', price: COMBO },
];

/* ── Worked savings shared with the best-deals guide ────────────────────── */
const DEAL_VALUES = getDealValues();
const carryout = DEAL_VALUES.find((d) => d.coupon.id === 'cpn-carryout-deal');
const combo = DEAL_VALUES.find((d) => d.coupon.id === 'cpn-perfect-combo');

/* ── Where the sources disagree ─────────────────────────────────────────── */
const CONFLICTS = [
  {
    question: 'Which pizza the $7.99 carryout deal covers',
    claims: [
      'A large 1-topping pizza: Domino’s deals page wording and EatDrinkDeals (October 2026)',
      'All 1-topping pizzas: The Krazy Coupon Lady (December 2026)',
      'A medium 1-topping pizza: GrabOn (July 2026)',
    ],
    our: `We work it out on a large. If your store’s tile says medium, the deal saves about ${MEDIUM ? usd(MEDIUM.price - CARRYOUT) : '$4.00'} instead.`,
  },
  {
    question: 'What comes in the $19.99 Perfect Combo',
    claims: [
      'Two medium 1-topping pizzas, 16-piece Parmesan Bread Bites and 8-piece Cinnamon Twists: The Krazy Coupon Lady',
      'Two medium pizzas and two orders of Bread Bites: one deal site',
      'Some listings add a 2-liter drink',
    ],
    our: 'We count only the two pizzas and one order of Bread Bites, so our saving is the lowest it could be.',
  },
  {
    question: 'Whether every store charges the same',
    claims: [
      'Domino’s says some locations charge more',
      'Savings.com lists the carryout deal at $8.99 and Mix & Match from $7.99',
      'CouponCabin lists two medium 1-topping pizzas and 16 Bread Bites at $21.99',
    ],
    our: 'Every saving on this page uses the lowest reported price. Add a dollar per item if your store is one of the dearer ones.',
  },
  {
    question: 'How you have to order the carryout deal',
    claims: [
      'Domino’s fine print says you may need to ask for the offer',
      'EatDrinkDeals says phone orders no longer qualify',
    ],
    our: 'Order in the app or on the site with carryout selected, and check the total drops before you pay.',
  },
];

/* ── Ways to find a working code ────────────────────────────────────────── */
const CODE_STEPS = [
  {
    icon: Store,
    title: 'Your own store’s deals page',
    body: 'Enter your address on dominos.com or in the app, then open Deals. Stores choose which promotions they run, so this is the only complete list for you.',
  },
  {
    icon: ShoppingBasket,
    title: 'Switch to carryout first',
    body: 'Carryout-only prices do not show in delivery mode. Change the order type, then look at the deals again.',
  },
  {
    icon: Mail,
    title: 'Email and text sign-ups',
    body: 'Codes sent to subscribers are usually single use and tied to one account, which is why a friend’s code fails for you.',
  },
  {
    icon: Gift,
    title: 'Sign in for points',
    body: 'Deal orders of $5 or more still earn Rewards points when you are signed in, carryout included.',
  },
  {
    icon: ListChecks,
    title: 'Check the qualifying list',
    body: 'If a deal will not apply, one item in the basket is outside its list. Swap it and watch the total.',
  },
];

/* ── Warning signs ──────────────────────────────────────────────────────── */
const WARNINGS = [
  {
    title: 'The item would cost less at menu price',
    body: `16 Bread Bites are ${BITES ? usd(BITES.price) : '$5.99'} on the menu. The $6.99 Mix & Match order is 32, so if you only want 16, the deal costs a dollar more.`,
  },
  {
    title: 'The deal is delivery and the fee is not counted',
    body: 'A deal tile never includes the delivery fee or the tip. Compare checkout totals, not tile prices.',
  },
  {
    title: 'Extra toppings creep in',
    body: 'Deal prices cover one or two toppings. Each extra one adds to the price, and three extras can cancel most of a Mix & Match saving.',
  },
  {
    title: 'You add food to reach a minimum',
    body: 'Spending eight dollars more to unlock a five-dollar discount leaves you three dollars worse off, whatever the screen says.',
  },
];

const FAQS = [
  {
    question: `What is the best ${BRAND.name} deal right now?`,
    answer: `For one to three people who can pick up, the $7.99 carryout large. It gives ${CARRY_PD.toFixed(1)} square inches of pizza per dollar, ${MORE_PCT}% more than a large bought at the ${LARGE ? usd(LARGE.price) : '$13.99'} menu price we checked. For four people the $19.99 Perfect Combo is the better meal because it adds two sides.`,
  },
  {
    question: `Does ${BRAND.name} still have the $7.99 carryout deal?`,
    answer: 'It was reported as running in December 2026 by The Krazy Coupon Lady and shown on Domino’s deals page. It is carryout only, at participating stores, and some stores charge more. Reports differ on whether it covers a large or a medium pizza, so read your store’s tile.',
  },
  {
    question: `How much is the ${BRAND.name} Mix & Match deal?`,
    answer: `$6.99 each when you buy two or more qualifying items, with higher prices at some locations. It saves the most on a medium 2-topping pizza (about ${usd(REWARD_VALUE_EST - MIX)} by our estimate) and the least on pasta or Stuffed Cheesy Bread (${PASTA ? usd(PASTA.price - MIX) : '$1.50'}). The 32-piece Bread Bites save about $4.99 against two orders of 16.`,
  },
  {
    question: 'What comes with the Perfect Combo?',
    answer: 'Two medium 1-topping pizzas, 16-piece Parmesan Bread Bites and an 8-piece order of Cinnamon Twists for $19.99, according to The Krazy Coupon Lady in December 2026. Some listings add a 2-liter drink and some stores charge $21.99, so check the tile at your store.',
  },
  {
    question: `What is the cheapest way to feed four people at ${BRAND.name}?`,
    answer: `Two Mix & Match medium pizzas, ${usd(MIX * 2)} picked up or before the fee and tip for delivery. Two carryout larges at $7.99 each cost ${usd(CARRYOUT * 2)} if your store lets you use the deal twice, and are 36% more pizza. The Perfect Combo costs ${usd(COMBO)} and adds two sides. At menu price two large cheese pizzas were ${LARGE ? usd(LARGE.price * 2) : '$27.98'} at the store we checked.`,
  },
  {
    question: 'Do deal orders earn Domino’s Rewards points?',
    answer: `Yes, any signed-in order of $5 or more earns 10 points, once a day. Spent on Bread Bites, 10 points are worth about ${usd(BEST_CENTS * 10)}, which brings a $7.99 carryout pizza down to about ${usd(CARRYOUT - BEST_CENTS * 10)} in real terms.`,
  },
  {
    question: `Why is my ${BRAND.name} coupon not working?`,
    answer: 'Usually one of five things: your store is not running that offer, you are in delivery mode on a carryout-only deal, one item is outside the qualifying list, the code belongs to someone else’s account, or it has expired. Switching to carryout and checking the list fixes most of them.',
  },
  {
    question: `Can I use two ${BRAND.name} coupons on one order?`,
    answer: 'We could not confirm a national rule. One item takes one deal price, and stores can limit which deals combine, so add both and check that each discount shows in the cart total.',
  },
  {
    question: `Does ${BRAND.name} have a happy hour?`,
    answer: 'We found no US happy hour or time-of-day discount. The deals on this page apply whenever the store is open.',
  },
  {
    question: 'Are the deals on this page live codes?',
    answer: 'No. They are the national deals reported in December 2026, with savings worked out from menu prices we checked. We have not tested the deal prices at a checkout, and we do not list codes, because the only reliable list is your own store’s deals page.',
  },
];

const RELATED = [
  { href: '/posts/best-pizza-deals-this-month', title: 'Every deal ranked', text: 'The four deals in order of what they take off.' },
  { href: '/posts/mix-and-match-deal-explained', title: 'Mix & Match explained', text: 'Which items to put in each slot.' },
  { href: '/posts/carryout-vs-delivery-which-is-cheaper', title: 'Carryout or delivery', text: 'Where the price gap really comes from.' },
  { href: '/rewards', title: 'Rewards, priced', text: 'What each reward is worth per point.' },
];

const TITLE = `${BRAND.name} Coupons & Deals (${PAGE_UPDATED.slice(0, 4)})`;
const DESCRIPTION = `${BRAND.name} deals worked out at real menu prices: the $7.99 carryout large gives ${MORE_PCT}% more pizza per dollar than the menu. Best deal for 1 to 8 people.`;

export const metadata: Metadata = generatePageSEO({
  title: TITLE,
  description: DESCRIPTION,
  path: '/coupons',
  image: '/images/coupons-hero.jpg',
  imageAlt: `${BRAND.name} deals compared by price per square inch`,
  keywords: [
    'dominos coupons',
    'dominos deals',
    'dominos deals today',
    'dominos 7.99 carryout deal',
    'dominos mix and match deal',
    'dominos perfect combo',
    'best dominos deal',
    'dominos coupon not working',
  ],
});

const TH = 'px-4 py-3 font-bold';
const THR = 'px-3 py-3 text-right font-bold';

export default function CouponsPage() {
  const url = absoluteUrl('/coupons');
  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: `${BRAND.name} coupons and deals, worked out at real menu prices`,
    description: DESCRIPTION,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    datePublished: PAGE_PUBLISHED,
    dateModified: PAGE_UPDATED,
    inLanguage: 'en-US',
    image: absoluteUrl('/images/coupons-hero.jpg'),
    author: authors.map((a) => ({ '@type': 'Person', name: a.name, jobTitle: a.role, url: absoluteUrl(`/team#${a.slug}`) })),
    publisher: { '@id': `${SITE_URL}/#organization` },
  };

  return (
    <MontserratScope className="-mb-20">
      <JsonLd data={[pageSchema, breadcrumbSchema(CRUMBS), faqSchema(FAQS)]} />
      <div className={GRAY}>
        <div className="mx-auto max-w-5xl px-4">
          <Breadcrumbs crumbs={CRUMBS} />
        </div>
      </div>

      <Hero lead={`${BRAND.name} deals`} accent="worked out" updated={PAGE_UPDATED}>
        Three national deals were running in December 2026, on top of Rewards points. We priced the same
        food at a real store to show what each one saves, how much pizza a dollar buys, and which deal fits your group.
      </Hero>

      {/* ── The deals right now ────────────────────────────────────────── */}
      <section aria-labelledby="deals" className={`${WHITE} ${BAND}`}>
        <SectionHead
          id="deals"
          title="The deals running now"
          sub="Reported for US stores in December 2026. Your store chooses which ones it runs, and some charge more."
        />
        <div className="mx-auto mt-10 grid max-w-5xl gap-5 md:grid-cols-2">
          {coupons.map((c, i) => (
            <article key={c.id} id={c.id} className={`flex scroll-mt-32 flex-col ${EDGE} ${GRAY} ${i === 0 ? 'border-t-4 border-t-brand' : ''}`}>
              <div className="flex items-start justify-between gap-4 border-b border-[#E5E7EB] px-5 py-5">
                <div>
                  <p className={`text-[12px] font-bold uppercase tracking-[0.12em] ${i === 0 ? 'text-brand' : MUTED}`}>
                    {c.type}
                  </p>
                  <h3 className={`mt-1.5 text-[17px] font-extrabold uppercase leading-snug ${INK}`}>
                    {c.title.split(':')[0]}
                  </h3>
                </div>
                <p className="shrink-0 font-heading text-[1.9rem] font-extrabold leading-none text-brand">{c.discount}</p>
              </div>
              <div className="flex flex-1 flex-col px-5 py-5">
                <p className={`text-[15px] leading-relaxed ${BODY}`}>{c.desc}</p>
                <p className={`mt-4 ${EDGE} ${WHITE} px-4 py-3 text-[14px] leading-relaxed ${BODY}`}>
                  <strong className={INK}>How to get it:</strong> {c.howTo}
                </p>
                <p className={`mt-auto pt-4 text-[13px] ${MUTED}`}>
                  Best for: <strong className={INK}>{c.bestFor}</strong> · {c.expiry}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ── What each deal saves ───────────────────────────────────────── */}
      <section aria-labelledby="savings" className={`${GRAY} ${BAND}`}>
        <SectionHead
          id="savings"
          title="What each deal takes off"
          sub={`The same food at menu price and on the deal. Menu prices from ${PRICE_SOURCE.storeShort} on ${checkedDate}.`}
        />
        <div className={`relative mx-auto mt-10 max-w-5xl overflow-x-auto ${EDGE} ${WHITE}`}>
          <table className="w-full min-w-[40rem] text-left text-[14.5px]">
            <caption className="sr-only">Menu price against deal price for each {BRAND.name} deal</caption>
            <thead className="bg-navy text-[12px] uppercase tracking-[0.06em] text-white">
              <tr>
                <th scope="col" className={TH}>Deal and basket</th>
                <th scope="col" className={THR}>Menu price</th>
                <th scope="col" className={THR}>Deal price</th>
                <th scope="col" className={THR}>You save</th>
                <th scope="col" className={THR}>Per person</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {DEAL_VALUES.map((d) => (
                <tr key={d.coupon.id} className="align-top">
                  <th scope="row" className="px-4 py-4 font-normal">
                    <span className={`block font-bold ${INK}`}>{d.coupon.title.split(':')[0]}</span>
                    <span className={`mt-1 block text-[13px] ${MUTED}`}>
                      {d.lines.map((l, i) => (
                        <span key={`${l.slug}-${l.size}`}>
                          {i > 0 ? ', ' : ''}
                          {l.qty > 1 ? `${l.qty} × ` : ''}
                          <Link href={`/menus-prices/${l.slug}`} className="hover:text-navy hover:underline">
                            {['Small', 'Medium', 'Large', 'Extra Large'].includes(l.size) ? `${l.size} ${l.title}` : l.title}
                          </Link>
                        </span>
                      ))}
                    </span>
                  </th>
                  <td className="px-3 py-4 text-right">
                    <PriceTag price={d.menuPrice} verified={d.menuVerified} />
                  </td>
                  <td className={`px-3 py-4 text-right font-bold tabular-nums ${INK}`}>{usd(d.dealPrice)}</td>
                  <td className="px-3 py-4 text-right">
                    <span className="font-extrabold tabular-nums text-brand">{usd(d.saving)}</span>
                    <span className={`block text-[12.5px] ${MUTED}`}>{d.savingPct}% off</span>
                  </td>
                  <td className="px-3 py-4 text-right tabular-nums">
                    {usd(d.perPerson)}
                    <span className={`block text-[12.5px] ${MUTED}`}>feeds {d.feeds}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={`mx-auto mt-6 max-w-3xl space-y-4 text-[15.5px] leading-[1.75] ${BODY}`}>
          <p>
            The carryout large saves the most in percentage terms, at least{' '}
            {carryout ? `${carryout.savingPct}%` : '43%'}, and the real figure is higher because our menu price is for a
            cheese pizza with no topping. The same $7.99 on 8 wings saves only{' '}
            {WINGS ? usd(WINGS.price - CARRYOUT) : '$3.00'}, so if you want both, put the pizza on the deal.
          </p>
          <p>
            Our Perfect Combo figure leaves out the Cinnamon Twists and the toppings, which we have not priced, so{' '}
            {combo ? usd(combo.saving) : 'the saving'} is the lowest the saving could be. ✓ marks a price we checked; other
            menu prices are our estimates.
          </p>
        </div>
      </section>

      {/* ── Pizza per dollar ───────────────────────────────────────────── */}
      <section aria-labelledby="per-dollar" className={`${WHITE} ${BAND}`}>
        <SectionHead
          id="per-dollar"
          title="How much pizza a dollar buys"
          sub="Price alone hides the size. This is the area of pizza you get for each dollar, deal against menu."
        />
        <div className="mx-auto mt-10 grid max-w-5xl items-start gap-8 lg:grid-cols-[1.2fr_1fr]">
          <ul className="space-y-3">
            {PER_DOLLAR.map((r) => {
              const v = perDollar(r);
              const width = Math.round((v / CARRY_PD) * 100);
              return (
                <li key={`${r.label}-${r.detail}`} className={`${EDGE} ${r.deal ? GRAY : WHITE} px-4 py-3.5`}>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[14.5px]">
                      <span className={`font-bold ${INK}`}>{r.label}</span>
                      <span className={MUTED}> · {r.detail}</span>
                    </p>
                    <p className="shrink-0 text-[14.5px] font-extrabold tabular-nums text-brand">{v.toFixed(1)} sq in</p>
                  </div>
                  <div className="mt-2 h-2.5 bg-[#E5E7EB]" aria-hidden="true">
                    <div className={r.deal ? 'h-full bg-navy' : 'h-full bg-[#9CA3AF]'} style={{ width: `${width}%` }} />
                  </div>
                  <p className={`mt-1.5 text-[12.5px] ${MUTED}`}>
                    {r.deal ? usd(r.price) : <PriceTag price={r.price} verified={r.verified} />} for {Math.round(r.area)} square inches
                  </p>
                </li>
              );
            })}
          </ul>
          <div className={`space-y-4 text-[15.5px] leading-[1.75] ${BODY}`}>
            <p className={`${EDGE} border-t-4 border-t-brand ${GRAY} px-5 py-5 text-center`}>
              <span className="block font-heading text-[2.6rem] font-extrabold leading-none text-brand">{MORE_PCT}%</span>
              <span className={`mt-2 block text-[14px] ${BODY}`}>
                more pizza per dollar on the carryout deal than on a large at menu price
              </span>
            </p>
            <p>
              A 14-inch large is {Math.round(SQ_LARGE)} square inches. At $7.99 that is {CARRY_PD.toFixed(1)} square inches
              for every dollar, the best value on the menu by a clear margin.
            </p>
            <p>
              The Perfect Combo looks weaker on this measure because part of the $19.99 pays for two sides. Two mediums
              also give less pizza than two larges: {Math.round(SQ_MEDIUM * 2)} square inches against{' '}
              {Math.round(SQ_LARGE * 2)}.
            </p>
            <p>
              Away from deals, the extra large gives the most per dollar. Our{' '}
              <Link href="/posts/large-vs-medium-pizza-value" className={LINK}>
                size value guide
              </Link>{' '}
              covers why.
            </p>
          </div>
        </div>
      </section>

      {/* ── Group planner ──────────────────────────────────────────────── */}
      <section aria-labelledby="groups" className={`${GRAY} ${BAND}`}>
        <SectionHead
          id="groups"
          title="The cheapest order for your group"
          sub="We assume a large feeds about three people and a medium about two. Totals are before tax, delivery fee and tip."
        />
        <div className={`relative mx-auto mt-10 max-w-5xl overflow-x-auto ${EDGE} ${WHITE}`}>
          <table className="w-full min-w-[44rem] text-left text-[14.5px]">
            <caption className="sr-only">Cheapest {BRAND.name} order by group size, picked up or delivered</caption>
            <thead className="bg-navy text-[12px] uppercase tracking-[0.06em] text-white">
              <tr>
                <th scope="col" className={TH}>People</th>
                <th scope="col" className={TH}>If you pick up</th>
                <th scope="col" className={TH}>If it is delivered</th>
                <th scope="col" className={THR}>No deal</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {GROUPS.map((p) => {
                const a = pickedUp(p);
                const b = delivered(p);
                return (
                  <tr key={p} className="align-top">
                    <th scope="row" className={`px-4 py-3.5 font-extrabold ${INK}`}>{p}</th>
                    <td className="px-4 py-3.5">
                      <span className="font-extrabold tabular-nums text-brand">{usd(a.total)}</span>
                      <span className={`block text-[13px] ${MUTED}`}>{a.text}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`font-extrabold tabular-nums ${INK}`}>{usd(b.total)}</span>
                      <span className={`block text-[13px] ${MUTED}`}>{b.text}</span>
                    </td>
                    <td className={`px-3 py-3.5 text-right tabular-nums ${MUTED}`}>{usd(atMenu(p))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className={`mx-auto mt-6 max-w-3xl space-y-4 text-[15.5px] leading-[1.75] ${BODY}`}>
          <p>
            Picking up is never dearer. For four people the cheapest food is the same two Mix {'&'} Match mediums either
            way; for eight, picking up saves {usd(delivered(8).total - pickedUp(8).total)}. Delivery then adds its fee and a tip. The
            no-deal column is large cheese pizzas at the {LARGE ? usd(LARGE.price) : '$13.99'} menu price we checked.
          </p>
          <p>
            Where does the Perfect Combo fit? For four people it costs {usd(COMBO - MIX * 2)} more than two Mix {'&'} Match
            mediums, and that buys 16 Bread Bites ({BITES ? usd(BITES.price) : '$5.99'} on the menu) plus the Cinnamon
            Twists. If you want the sides anyway, the combo is the better buy. If you only want pizza, it is not.
          </p>
          <p className={`${EDGE} ${WHITE} px-5 py-4`}>
            <strong className={INK}>Before you rely on the pick-up column:</strong> it assumes your store lets you use the
            carryout deal on more than one pizza. The Krazy Coupon Lady lists it as $7.99 each, but stores can set limits,
            so add the second pizza and check the total. For a bigger party, our{' '}
            <Link href="/posts/group-ordering-pizza-for-a-party" className={LINK}>
              group ordering guide
            </Link>{' '}
            helps with quantities.
          </p>
        </div>
      </section>

      {/* ── Mix & Match slots ──────────────────────────────────────────── */}
      <section aria-labelledby="slots" className={`${WHITE} ${BAND}`}>
        <SectionHead
          id="slots"
          title="What to put in a Mix & Match slot"
          sub="Every slot costs $6.99, so the saving depends on what the item costs on the menu."
        />
        <div className="mx-auto mt-10 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {SLOTS.map((s, i) => {
            const price = slotPrice(s);
            const save = price - MIX;
            return (
              <Link
                key={s.item}
                href={s.href}
                className={`flex flex-col ${EDGE} ${i === 0 ? 'border-t-4 border-t-brand' : ''} ${GRAY} px-4 py-5 text-center transition-colors hover:border-navy`}
              >
                <p className={`text-[12px] font-bold uppercase tracking-[0.1em] ${i === 0 ? 'text-brand' : MUTED}`}>
                  {i === 0 ? 'Best slot' : i === 1 ? 'Good slot' : 'Small saving'}
                </p>
                <h3 className={`mt-2 text-[15px] font-extrabold uppercase leading-snug ${INK}`}>{s.item}</h3>
                <p className={`mt-3 font-heading text-[1.8rem] font-extrabold leading-none text-brand`}>
                  {usd(save)}
                </p>
                <p className={`mt-2 text-[13px] ${MUTED}`}>
                  saved · menu{' '}
                  {s.size ? <PriceTag price={s.size.price} verified={s.size.verified} /> : `${usd(price)} ${s.note ?? 'est.'}`}
                </p>
              </Link>
            );
          })}
        </div>
        <p className={`mx-auto mt-6 max-w-3xl text-center text-[15.5px] leading-[1.75] ${BODY}`}>
          A medium 2-topping pizza saves the most. Two of them cost {usd(MIX * 2)} on the deal
          against about {usd(REWARD_VALUE_EST * 2)} by our estimate. The Bread Bites in the deal are the 32-piece order;
          if you only want 16, they cost less off the menu. Sandwiches, pasta and cheesy bread save a dollar or two each. Our{' '}
          <Link href="/posts/mix-and-match-deal-explained" className={LINK}>
            Mix {'&'} Match guide
          </Link>{' '}
          works through more combinations.
        </p>
      </section>

      {/* ── Points on top ──────────────────────────────────────────────── */}
      <section aria-labelledby="points" className={`${GRAY} ${BAND}`}>
        <SectionHead
          id="points"
          title="What a deal really costs once points are counted"
          sub="Every signed-in order of $5 or more earns 10 Rewards points, deal orders included."
        />
        <div className={`relative mx-auto mt-10 max-w-4xl overflow-x-auto ${EDGE} ${WHITE}`}>
          <table className="w-full min-w-[34rem] text-left text-[14.5px]">
            <caption className="sr-only">Deal prices after the value of the Rewards points they earn</caption>
            <thead className="bg-navy text-[12px] uppercase tracking-[0.06em] text-white">
              <tr>
                <th scope="col" className={TH}>Deal</th>
                <th scope="col" className={THR}>Price</th>
                <th scope="col" className={THR}>Points spent on Bread Bites</th>
                <th scope="col" className={THR}>Points saved for a pizza</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {AFTER_POINTS.map((r) => (
                <tr key={r.deal}>
                  <th scope="row" className={`px-4 py-3.5 font-semibold ${INK}`}>{r.deal}</th>
                  <td className="px-3 py-3.5 text-right tabular-nums">{usd(r.price)}</td>
                  <td className="px-3 py-3.5 text-right font-extrabold tabular-nums text-brand">{usd(r.price - BEST_CENTS * 10)}</td>
                  <td className={`px-3 py-3.5 text-right font-bold tabular-nums ${INK}`}>{usd(r.price - PIZZA_CENTS * 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mx-auto mt-6 max-w-3xl text-center text-[15.5px] leading-[1.75] ${BODY}`}>
          10 points are worth about {usd(BEST_CENTS * 10)} if you spend them on 16 Bread Bites (20 points,{' '}
          {BITES ? usd(BITES.price) : '$5.99'} at the store we checked) and about {usd(PIZZA_CENTS * 10)} if you save for a
          medium pizza at our estimate. That makes the smallest deal order the best at earning points, since it earns the
          same 10 points as a $40 order. Only one order a day earns points.{' '}
          <Link href="/rewards" className={LINK}>
            How each reward is priced
          </Link>
        </p>
      </section>

      {/* ── Where sources disagree ─────────────────────────────────────── */}
      <section aria-labelledby="disagree" className={`${WHITE} ${BAND}`}>
        <SectionHead
          id="disagree"
          title="Where the deal reports disagree"
          sub="Deal roundups do not always match. Here is each conflict we found and the figure we used."
        />
        <div className="mx-auto mt-10 grid max-w-5xl gap-5 md:grid-cols-2">
          {CONFLICTS.map((c, i) => (
            <div key={c.question} className={`flex flex-col ${EDGE} ${GRAY}`}>
              <div className="flex items-center gap-3 border-b border-[#E5E7EB] px-5 py-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-navy font-heading text-[14px] font-extrabold text-white">
                  {i + 1}
                </span>
                <h3 className={`text-[15px] font-extrabold uppercase leading-snug ${INK}`}>{c.question}</h3>
              </div>
              <ul className={`flex-1 space-y-2 px-5 py-4 text-[14.5px] leading-relaxed ${BODY}`}>
                {c.claims.map((cl) => (
                  <li key={cl} className="flex gap-2.5">
                    <span className="mt-[9px] h-1.5 w-1.5 shrink-0 bg-brand" aria-hidden="true" />
                    {cl}
                  </li>
                ))}
              </ul>
              <p className={`border-t border-[#E5E7EB] ${WHITE} px-5 py-3.5 text-[14px] leading-relaxed ${BODY}`}>
                <strong className="text-navy-dark">What we used:</strong> {c.our}
              </p>
            </div>
          ))}
        </div>
      </section>

      <AdSlot slotId="coupons-mid" className="bg-[#F9FAFB] py-4" />

      {/* ── Finding codes that work ────────────────────────────────────── */}
      <section aria-labelledby="codes" className={`${GRAY} ${BAND}`}>
        <SectionHead
          id="codes"
          title="Where working codes turn up"
          sub="Codes on coupon sites are mostly expired or tied to someone else’s account. These five places are worth checking, in this order."
        />
        <div className="mx-auto mt-10 grid max-w-5xl items-stretch gap-6 lg:grid-cols-[1fr_1.3fr]">
          <div className={`relative min-h-[280px] overflow-hidden ${EDGE}`}>
            <Image
              src="/images/coupons-hero.jpg"
              alt="Coupons, percentage-off tags and a gift card on a table of pizza sides"
              fill
              sizes="(max-width: 1024px) 100vw, 440px"
              className="object-cover"
            />
          </div>
          <ol className="space-y-3">
            {CODE_STEPS.map((s, i) => (
              <li key={s.title} className={`flex gap-4 ${EDGE} ${WHITE} p-4`}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-navy/25 bg-navy-soft text-navy">
                  <s.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className={`text-[15px] font-extrabold uppercase tracking-[0.02em] ${INK}`}>
                    {i + 1}. {s.title}
                  </h3>
                  <p className={`mt-1 text-[14.5px] leading-relaxed ${BODY}`}>{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <p className={`mx-auto mt-6 max-w-3xl text-center text-[15px] leading-relaxed ${BODY}`}>
          Still not applying? Our guide to{' '}
          <Link href="/posts/best-pizza-deals-this-month#codes" className={LINK}>
            why coupon codes fail
          </Link>{' '}
          goes through each cause. We found no US{' '}
          <Link href="/posts/dominos-happy-hour" className={LINK}>
            happy hour
          </Link>
          , so the time of day does not change the price.
        </p>
      </section>

      {/* ── Warning signs ──────────────────────────────────────────────── */}
      <section aria-labelledby="warnings" className={`${WHITE} ${BAND}`}>
        <SectionHead id="warnings" title="Four signs a deal is not saving you money" />
        <ol className="mx-auto mt-10 grid max-w-5xl gap-4 md:grid-cols-2">
          {WARNINGS.map((w, i) => (
            <li key={w.title} className={`flex gap-4 ${EDGE} ${GRAY} p-5`}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-brand font-heading text-[15px] font-extrabold text-white">
                {i + 1}
              </span>
              <div>
                <h3 className={`text-[16px] font-bold ${INK}`}>{w.title}</h3>
                <p className={`mt-1.5 text-[15px] leading-relaxed ${BODY}`}>{w.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className={`mx-auto mt-6 max-w-3xl ${EDGE} ${GRAY} px-5 py-4 text-center text-[15px] leading-relaxed ${BODY}`}>
          <strong className={INK}>The 90-second check:</strong> build the basket on the deal, note the total, then build
          the same food at menu price or on another deal. Keep the cheaper one.
        </p>
      </section>

      {/* ── Sources ────────────────────────────────────────────────────── */}
      <section aria-labelledby="sources" className={`${GRAY} ${BAND}`}>
        <SectionHead
          id="sources"
          title="Where these figures come from"
          sub="Menu prices are from our own store check. Deal prices are reported, not tested at a checkout."
        />
        <SourceTable
          rows={[
            { figure: 'Carryout deal', value: usd(CARRYOUT), source: 'Reported' },
            { figure: 'Mix & Match, per item', value: usd(MIX), source: 'Reported' },
            { figure: 'Perfect Combo', value: usd(COMBO), source: 'Reported' },
            ...(LARGE ? [{ figure: 'Large cheese pizza', value: usd(LARGE.price), source: 'Checked' as const }] : []),
            ...(WINGS ? [{ figure: '8-piece wings', value: usd(WINGS.price), source: 'Checked' as const }] : []),
            ...(BITES ? [{ figure: '16-piece Bread Bites', value: usd(BITES.price), source: 'Checked' as const }] : []),
            ...(SANDWICH ? [{ figure: 'Oven-baked sandwich', value: usd(SANDWICH.price), source: 'Checked' as const }] : []),
            ...(MEDIUM ? [{ figure: 'Medium cheese pizza', value: usd(MEDIUM.price), source: 'Estimate' as const }] : []),
            { figure: 'Medium 2-topping pizza', value: usd(REWARD_VALUE_EST), source: 'Estimate' },
            { figure: 'Pizza sizes', value: '12, 14 and 16 inches', source: 'Published' },
          ]}
        />
        <p className={`mx-auto mt-5 max-w-3xl text-[14px] leading-relaxed ${MUTED}`}>
          Reported: Domino’s deals page wording as shown in search results,{' '}
          <a href="https://thekrazycouponlady.com/tips/store-hacks/dominos-pizza-deals" className={LINK} rel="noopener" target="_blank">
            The Krazy Coupon Lady
          </a>{' '}
          (updated December 10, 2026) and{' '}
          <a href="https://www.eatdrinkdeals.com/dominos-pizza-coupons-specials-2/" className={LINK} rel="noopener" target="_blank">
            EatDrinkDeals
          </a>{' '}
          (October 9, 2026). The conflicting figures come from GrabOn, Savings.com and CouponCabin. Checked: {PRICE_SOURCE.store}, {checkedDate}, before tax. Square inches are worked out from the
          published diameters.
        </p>
        <div className="mx-auto mt-10 max-w-3xl">
          <h3 className={`text-[16px] font-extrabold uppercase tracking-[0.03em] ${INK}`}>What we could not confirm</h3>
          <NotChecked
            items={[
              'Whether your store lets you use the carryout deal on more than one pizza in an order.',
              'Which items your store adds to or leaves out of Mix & Match beyond the list Domino’s publishes.',
              'The price of the Cinnamon Twists and of extra toppings, so two savings are minimums.',
              'When the next $9.99 any-pizza sale will run. The Krazy Coupon Lady says it happens a few times a year.',
            ]}
          />
        </div>
      </section>

      <FaqList id="faq" title="Coupons and deals questions" faqs={FAQS} tone="white" />

      {/* ── Keep reading ───────────────────────────────────────────────── */}
      <section aria-labelledby="related" className={`${GRAY} ${BAND}`}>
        <SectionHead id="related" title="Keep reading" />
        <ul className="mx-auto mt-9 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {RELATED.map((r) => (
            <li key={r.href}>
              <Link href={r.href} className={`group flex h-full flex-col ${EDGE} ${WHITE} p-5 transition-colors hover:border-navy`}>
                <h3 className={`text-[15px] font-extrabold uppercase ${INK} group-hover:text-navy`}>{r.title}</h3>
                <p className={`mt-1.5 flex-1 text-[14px] leading-relaxed ${BODY}`}>{r.text}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.06em] text-brand">
                  Read
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <CtaBand />
    </MontserratScope>
  );
}
