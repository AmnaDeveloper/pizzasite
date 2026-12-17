import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { CalendarClock, CalendarDays, Gift, Coins } from 'lucide-react';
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
  HeroSplit,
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
import { generatePageSEO } from '@/lib/seo-config';
import { breadcrumbSchema, faqSchema } from '@/lib/seo/schema';
import PointsCalculator from '@/components/PointsCalculator';
import { PAGE_DATES } from '@/lib/page-dates';
import { getMenuItem } from '@/lib/content';
import { BRAND } from '@/lib/site-config';
import { checkedDate } from '@/lib/price-source';

/** Day this page's content last really changed. Update it with the content. */
const PAGE_UPDATED = PAGE_DATES['/rewards'];

const CRUMBS = [
  { name: 'Home', path: '/' },
  { name: 'Rewards', path: '/rewards' },
];

/* ── Program terms ──────────────────────────────────────────────────────────
 * Earning and redemption tiers: Domino's own September 2023 announcement.
 * Daily limit, tip exclusion, 48-hour posting, one reward per order and the
 * 180-day expiry: Domino's FAQ as quoted by AwardWallet, and The Points Guy.
 */
const POINTS_PER_ORDER = 10;
const MIN_ORDER = 5;
const EXPIRY_DAYS = 180;

/* ── Reward values, from the prices we checked ──────────────────────────── */
type Size = { name: string; price: number; verified?: boolean };
const sizeOf = (slug: string, name: string): Size | undefined =>
  getMenuItem(slug)?.sizes.find((s) => s.name === name);

const BITES = sizeOf('bread-bites', 'Parmesan'); // 16 pieces
const WATER = sizeOf('two-liter-soda', 'Dasani water'); // 20 oz
const SCB = sizeOf('stuffed-cheesy-bread', 'Classic');
const PASTA = sizeOf('chicken-alfredo-pasta', 'Chicken Alfredo');
const SANDWICH = sizeOf('oven-baked-sandwiches', 'Italian');
const PIZZA: Size = { name: 'Medium 2-topping', price: REWARD_VALUE_EST, verified: false };

const cents = (price: number, points: number) => (price / points) * 100;

/*
 * A second store for comparison: menu prices The Points Guy published for one
 * north Georgia Domino's in its July 16, 2026 guide. Reported, not checked by us.
 */
const GEORGIA = {
  dip: 1.06,
  drink: 3.2,
  bites16: 6.41,
  bites32: 8.55,
  scb: 9.08,
  pizza: 17.64,
  pasta: 9.08,
  sandwich: 9.08,
  cakes: 9.08,
};
const COMPARE: { item: string; points: number; ours?: Size; theirs: number }[] = [
  { item: '16-piece Bread Bites', points: 20, ours: BITES, theirs: GEORGIA.bites16 },
  { item: '20 oz drink', points: 20, ours: WATER, theirs: GEORGIA.drink },
  { item: 'Dipping cup', points: 20, theirs: GEORGIA.dip },
  { item: 'Stuffed Cheesy Bread', points: 40, ours: SCB, theirs: GEORGIA.scb },
  { item: '32-piece Bread Bites', points: 40, theirs: GEORGIA.bites32 },
  { item: 'Medium 2-topping pizza', points: 60, ours: PIZZA, theirs: GEORGIA.pizza },
  { item: 'Oven-Baked Sandwich', points: 60, ours: SANDWICH, theirs: GEORGIA.sandwich },
  { item: 'Pasta', points: 60, ours: PASTA, theirs: GEORGIA.pasta },
  { item: '3-piece Lava Crunch Cakes', points: 60, theirs: GEORGIA.cakes },
];

type Reward = { item: string; href?: string; size?: Size; note?: string };
const TIERS: { points: number; orders: number; rewards: Reward[] }[] = [
  {
    points: 20,
    orders: 2,
    rewards: [
      { item: '16-piece Parmesan Bread Bites', href: '/menus-prices/bread-bites', size: BITES },
      { item: '20 oz drink', href: '/menus-prices/two-liter-soda', size: WATER, note: 'priced as a 20 oz Dasani' },
      { item: 'Dipping cup', note: 'not priced by us' },
    ],
  },
  {
    points: 40,
    orders: 4,
    rewards: [
      { item: 'Stuffed Cheesy Bread', href: '/menus-prices/stuffed-cheesy-bread', size: SCB },
      { item: '32-piece Bread Bites', note: 'in a 2026 report; not priced' },
      { item: 'Bread Twists', note: 'in the 2023 list; not priced' },
    ],
  },
  {
    points: 60,
    orders: 6,
    rewards: [
      { item: 'Medium 2-topping pizza', href: '/menus-prices/hand-tossed-build-your-own', size: PIZZA, note: 'our estimate' },
      { item: 'Oven-Baked Sandwich', href: '/menus-prices/oven-baked-sandwiches', size: SANDWICH },
      { item: 'Pasta', href: '/menus-prices/chicken-alfredo-pasta', size: PASTA },
      { item: '3-piece Chocolate Lava Crunch Cakes', note: 'not priced by us' },
    ],
  },
];

/* Best and worst value per point among the rewards we could price. */
const PRICED = TIERS.flatMap((t) =>
  t.rewards.filter((r) => r.size).map((r) => ({ ...r, points: t.points, c: cents(r.size!.price, t.points) })),
);
const BEST = PRICED.reduce((a, b) => (b.c > a.c ? b : a));
const WORST = PRICED.reduce((a, b) => (b.c < a.c ? b : a));

/* Three ways to spend 60 points (six qualifying orders). */
const PLANS = [
  BITES && {
    title: 'Bread Bites three times',
    how: 'Redeem 20 points on three separate orders',
    total: BITES.price * 3,
    verified: Boolean(BITES.verified),
  },
  {
    title: 'One medium pizza',
    how: 'Save all 60 points for one redemption',
    total: PIZZA.price,
    verified: false,
  },
  PASTA && {
    title: 'One pasta',
    how: 'Spend all 60 points on the pasta',
    total: PASTA.price,
    verified: Boolean(PASTA.verified),
  },
].filter((p): p is NonNullable<typeof p> => Boolean(p));

const ORDER_SIZES = [10, 20, 40];
const pct = (perOrder: number, order: number) => Math.round((perOrder / order) * 100);

const RULES = [
  {
    icon: Coins,
    title: `${POINTS_PER_ORDER} points per order`,
    body: `Any signed-in order of $${MIN_ORDER} or more earns the same ${POINTS_PER_ORDER} points. Tips and donations do not count toward the $${MIN_ORDER}.`,
  },
  {
    icon: CalendarDays,
    title: 'One order a day',
    body: 'Only one order per calendar day earns points. A second order the same day earns nothing.',
  },
  {
    icon: Gift,
    title: 'One reward per order',
    body: 'Rewards unlock at 20, 40 and 60 points, and you can redeem one per order, online or in the app.',
  },
  {
    icon: CalendarClock,
    title: `${EXPIRY_DAYS} days to expiry`,
    body: `Points expire after ${EXPIRY_DAYS} days with no earning or redeeming. Any qualifying order resets the clock.`,
  },
];

const MISTAKES = [
  {
    title: 'Two orders on the same day',
    body: 'Lunch and dinner on one day earn 10 points, not 20. If you order twice in a week, put the orders on different days.',
  },
  {
    title: 'Counting the tip toward the $5',
    body: `The minimum is measured before tips and donations. A $4.50 order with a $1 tip earns nothing.`,
  },
  {
    title: 'Spending 60 points on pasta or a sandwich',
    body:
      PASTA && SANDWICH
        ? `The pasta was ${usd(PASTA.price)} and the sandwich ${usd(SANDWICH.price)} in the cart we checked. The same 60 points get a medium 2-topping pizza, which we estimate at ${usd(PIZZA.price)} and The Points Guy found at ${usd(GEORGIA.pizza)} in north Georgia.`
        : 'Pasta and sandwiches are the cheapest items on the 60-point list, so they give the least back for the points.',
  },
  {
    title: 'Checking out as a guest',
    body: 'Points are tied to your Domino’s profile. An order placed without signing in has nothing to attach them to.',
  },
  {
    title: 'Letting six months pass',
    body: `After ${EXPIRY_DAYS} days with no activity the whole balance goes. If you order only a few times a year, one small order before the deadline keeps it.`,
  },
];

/** Rewards next to the other ways to cut the same order. Same figures as the home page. */
const LEVERS = [
  { lever: 'Switch to carryout', saving: '$13 to $19', effort: 'Pick it up yourself', href: '/posts/carryout-vs-delivery-which-is-cheaper' },
  { lever: 'Order from a deal, not the menu', saving: '$2 to $8', effort: 'Open the deals page first', href: '/coupons' },
  { lever: 'Buy drinks elsewhere', saving: '$2 to $5', effort: 'One extra stop', href: '/drinks' },
  { lever: 'Rewards points', saving: `About ${usd(PIZZA.price / 6)} an order`, effort: 'Sign in before you pay', href: '#value' },
];

const FAQS = [
  {
    question: `How do ${BRAND.name} Rewards points work?`,
    answer: `You earn ${POINTS_PER_ORDER} points on each signed-in order of $${MIN_ORDER} or more, not counting tips or donations, for one order per calendar day. Rewards unlock at 20, 40 and 60 points, and you can redeem one reward per order on the website or app.`,
  },
  {
    question: `How many orders does a free ${BRAND.name} pizza take?`,
    answer: `Six qualifying orders on six different days. That gives 60 points, the price of a medium 2-topping pizza, which we estimate at ${usd(PIZZA.price)} at menu price.`,
  },
  {
    question: `What is the best ${BRAND.name} reward to spend points on?`,
    answer: `By value per point, ${BEST.item} at ${BEST.points} points: ${usd(BEST.size!.price)} of food, about ${BEST.c.toFixed(0)} cents a point. The weakest of those we priced is ${WORST.item.toLowerCase()} at ${WORST.points} points, about ${WORST.c.toFixed(0)} cents a point. Prices are from the Columbus, Ohio store we checked on ${checkedDate}; a north Georgia store priced by The Points Guy in 2026 also put Bread Bites first and the pizza second.`,
  },
  {
    question: 'Is it better to save for the free pizza or spend points early?',
    answer: `Check two prices at your store: 16-piece Bread Bites and a medium 2-topping pizza. If the pizza costs less than three times the Bread Bites, spending 20 points at a time gets more food. At our Columbus store three Bread Bites came to ${BITES ? usd(BITES.price * 3) : 'more than the pizza'}; in north Georgia, ${usd(GEORGIA.bites16 * 3)} against a ${usd(GEORGIA.pizza)} pizza.`,
  },
  {
    question: 'Does every Domino’s take part in Rewards?',
    answer: 'No. Not every US city has a participating store, and stores outside the US are not part of the program. The app shows whether your store takes part once you choose it.',
  },
  {
    question: `Do ${BRAND.name} Rewards points expire?`,
    answer: `Yes, after ${EXPIRY_DAYS} days with no earning or redeeming on the account. Any qualifying order resets that window for the whole balance. Bonus points from promotions can carry their own expiry dates.`,
  },
  {
    question: 'Does the tip count toward the $5 minimum?',
    answer: `No. The $${MIN_ORDER} is measured before tips and donations, so the food has to reach $${MIN_ORDER} on its own.`,
  },
  {
    question: 'Can I earn points on two orders in one day?',
    answer: 'No. Only one order per calendar day earns points, so a second order that day earns nothing even if it is over the minimum.',
  },
  {
    question: 'Can I use two rewards on one order?',
    answer: 'No. One reward can be redeemed per order. If you have 40 points, you can take two 20-point rewards, but only on two different orders.',
  },
  {
    question: 'How long do points take to show up?',
    answer: 'Points are reported to post about 48 hours after the order, so points from tonight’s order may not be there for tomorrow’s.',
  },
  {
    question: 'Is Domino’s Rewards worth joining?',
    answer: `If you order more than a few times a year, yes. It is free, and six orders return a medium pizza or three orders of Bread Bites. It is not worth placing an order you did not want just to reach the next tier: spending $${MIN_ORDER}+ to move 10 points closer is not a saving.`,
  },
];

export const metadata: Metadata = generatePageSEO({
  title: `${BRAND.name} Rewards: What Each Reward Is Worth`,
  description:
    'Domino’s Rewards gives 10 points per $5 order, one order a day. We priced every reward at a real store: Bread Bites give 30¢ a point, pasta 14¢.',
  path: '/rewards',
  keywords: [
    'dominos rewards',
    'dominos rewards points',
    'dominos rewards menu',
    'how many points for a free pizza dominos',
    'do dominos points expire',
    'best dominos reward',
  ],
});

export default function RewardsPage() {
  return (
    <MontserratScope className="-mb-20">
      <JsonLd data={[breadcrumbSchema(CRUMBS), faqSchema(FAQS)]} />
      <div className={GRAY}>
        <div className="mx-auto max-w-5xl px-4">
          <Breadcrumbs crumbs={CRUMBS} />
        </div>
      </div>

      <HeroSplit
        eyebrow={`${BRAND.name} Rewards`}
        title="What every reward is really worth"
        updated={PAGE_UPDATED}
        intro={
          <>
            {POINTS_PER_ORDER} points for every order of ${MIN_ORDER} or more, whatever you spend. We priced each reward at a
            real store to show which ones give you the most food for your points.
          </>
        }
        aside={
          <ul className="grid gap-3">
            {TIERS.map((t, i) => (
              <li key={t.points} className={`flex items-center gap-5 ${EDGE} ${i === 2 ? 'border-l-4 border-l-brand' : ''} ${WHITE} px-5 py-4`}>
                <span className="font-heading text-[2.2rem] font-extrabold leading-none text-brand">{t.points}</span>
                <span className="text-[14px] leading-snug text-[#374151]">
                  <span className="block font-bold uppercase tracking-[0.06em] text-[#111827]">points · {t.orders} orders</span>
                  {t.rewards.map((r) => r.item).slice(0, 2).join(', ')}
                </span>
              </li>
            ))}
          </ul>
        }
      />

      {/* ── The rules ──────────────────────────────────────────────────── */}
      <section aria-labelledby="rules" className={`${WHITE} ${BAND}`}>
        <SectionHead
          id="rules"
          title="How the program works"
          sub="Four rules decide everything. The one most people miss is the daily limit."
        />
        <div className="mx-auto mt-10 grid max-w-5xl items-stretch gap-6 lg:grid-cols-[1fr_1.15fr]">
          <div className={`relative min-h-[260px] overflow-hidden ${EDGE}`}>
            <Image
              src="/images/rewards-hero.jpg"
              alt="A phone showing a pizza ordering app next to a wrapped pizza box"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 480px"
              className="object-cover"
            />
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {RULES.map((r) => (
              <li key={r.title} className={`${EDGE} ${GRAY} p-5`}>
                <span className="flex h-10 w-10 items-center justify-center border border-navy/25 bg-navy-soft text-navy">
                  <r.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className={`mt-3 text-[15px] font-extrabold uppercase tracking-[0.03em] ${INK}`}>{r.title}</h3>
                <p className={`mt-1.5 text-[14.5px] leading-relaxed ${BODY}`}>{r.body}</p>
              </li>
            ))}
          </ul>
        </div>
        <p className={`mx-auto mt-6 max-w-3xl text-center text-[15.5px] leading-relaxed ${BODY}`}>
          Because the points are the same at $5 and at $50, the program pays for how often you order,
          not how much you spend. Two $20 orders on different days earn twice what one $40 order does.
        </p>
      </section>

      {/* ── Every reward, priced ───────────────────────────────────────── */}
      <section aria-labelledby="value" className={`${GRAY} ${BAND}`}>
        <SectionHead
          id="value"
          title="Every reward, and what it is worth"
          sub={`Menu prices from the Columbus, Ohio store we checked on ${checkedDate}, divided by the points each reward costs.`}
        />
        <div className="mx-auto mt-10 grid max-w-5xl gap-5 lg:grid-cols-3">
          {TIERS.map((t) => (
            <div key={t.points} className={`flex flex-col ${EDGE} ${WHITE}`}>
              <div className="border-b border-[#E5E7EB] px-5 py-5 text-center">
                <p className="font-heading text-[2.4rem] font-extrabold leading-none text-brand">{t.points}</p>
                <p className={`mt-1 text-[12px] font-bold uppercase tracking-[0.12em] ${MUTED}`}>
                  points · {t.orders} orders
                </p>
              </div>
              <ul className="flex-1 divide-y divide-[#E5E7EB]">
                {t.rewards.map((r) => {
                  const best = r.item === BEST.item;
                  return (
                    <li key={r.item} className={`px-5 py-3.5 ${best ? 'bg-navy-soft' : ''}`}>
                      <div className="flex items-baseline justify-between gap-3">
                        <span className={`text-[14.5px] font-semibold ${INK}`}>
                          {r.href ? (
                            <Link href={r.href} className="hover:text-navy hover:underline">
                              {r.item}
                            </Link>
                          ) : (
                            r.item
                          )}
                        </span>
                        {r.size ? (
                          <span className="shrink-0 text-[14.5px] font-extrabold text-brand">
                            <PriceTag price={r.size.price} verified={r.size.verified} />
                          </span>
                        ) : null}
                      </div>
                      <p className={`mt-0.5 text-[12.5px] ${MUTED}`}>
                        {r.size ? (
                          <>
                            <strong className={best ? 'text-navy-dark' : INK}>
                              {cents(r.size.price, t.points).toFixed(1)}¢ a point
                            </strong>
                            {best ? ' · best value' : ''}
                            {r.note ? ` · ${r.note}` : ''}
                          </>
                        ) : (
                          r.note
                        )}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <p className={`mx-auto mt-6 max-w-3xl text-center text-[13.5px] leading-relaxed ${MUTED}`}>
          The reward list is Domino’s 2023 announcement, checked against a 2026 report from one store.
          The 40-point list differs between them, so check what your store’s app shows.
        </p>
      </section>

      {/* ── Points calculator ──────────────────────────────────────────── */}
      {BITES ? (
        <section aria-labelledby="pace" className={`${WHITE} ${BAND}`}>
          <SectionHead
            id="pace"
            title="When will you get there?"
            sub="Pick your balance and how often you order. It assumes evenly spaced orders of $5 or more."
          />
          <PointsCalculator bites={BITES.price} />
        </section>
      ) : null}

      {/* ── Best way to spend 60 points ────────────────────────────────── */}
      <section aria-labelledby="spend" className={`${WHITE} ${BAND} border-t border-[#E5E7EB]`}>
        <SectionHead
          id="spend"
          title="Three ways to spend 60 points"
          sub="Six orders earn 60 points. What you get for them depends on when you redeem."
        />
        <div className="mx-auto mt-10 grid max-w-4xl gap-5 md:grid-cols-3">
          {PLANS.map((p, i) => (
            <div
              key={p.title}
              className={`${EDGE} ${i === 0 ? 'border-t-4 border-t-brand' : ''} ${GRAY} px-5 py-6 text-center`}
            >
              <p className={`text-[12px] font-bold uppercase tracking-[0.12em] ${i === 0 ? 'text-brand' : MUTED}`}>
                {i === 0 ? 'Most food' : i === 1 ? 'One big reward' : 'Least food'}
              </p>
              <h3 className={`mt-2 font-heading text-[17px] font-extrabold uppercase ${INK}`}>{p.title}</h3>
              <p className="mt-3 font-heading text-[2rem] font-extrabold leading-none text-brand">
                {usd(p.total)}
                {p.verified ? null : <span className={`ml-1 text-[13px] font-semibold ${MUTED}`}>est.</span>}
              </p>
              <p className={`mt-3 text-[14px] leading-relaxed ${BODY}`}>{p.how}</p>
              <p className={`mt-1 text-[13px] ${MUTED}`}>{usd(Math.round(Math.round(p.total * 100) / 6) / 100)} back per order</p>
            </div>
          ))}
        </div>
        <div className={`mx-auto mt-8 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          {BITES ? (
            <p>
              Spending points as soon as you reach 20 gets more food than saving for the pizza. Three orders
              of Bread Bites come to {usd(BITES.price * 3)} at the price we checked, against about{' '}
              {usd(PIZZA.price)} for the medium pizza by our estimate. The catch is that it is three sides,
              not a meal.
            </p>
          ) : null}
          <p>
            Our pizza figure is an estimate and probably on the low side: The Points Guy found a medium
            2-topping at {usd(GEORGIA.pizza)} in north Georgia this year. Even there, three orders of Bread
            Bites came to {usd(GEORGIA.bites16 * 3)}, so the order of the three plans holds at both stores.
          </p>
          <p className={`${EDGE} ${GRAY} px-5 py-4`}>
            <strong className={INK}>The rule for your store:</strong> look up the price of 16-piece Bread
            Bites and of a medium 2-topping pizza. If the pizza costs less than three times the Bread
            Bites, small rewards give more food. If it costs more, save for the pizza. Either way, skip
            the pasta and sandwiches: they are the cheapest things on the 60-point list.
          </p>
        </div>
      </section>

      {/* ── Two stores compared ─────────────────────────────────────────── */}
      <section aria-labelledby="two-stores" className={`${GRAY} ${BAND}`}>
        <SectionHead
          id="two-stores"
          title="Two stores, same ranking"
          sub="Our Columbus prices next to a north Georgia store priced by The Points Guy in July 2026. The prices differ; the order of the rewards barely does."
        />
        <div className={`mx-auto mt-10 max-w-4xl relative overflow-x-auto ${EDGE} ${WHITE}`}>
          <table className="w-full min-w-[36rem] text-left text-[14.5px]">
            <caption className="sr-only">Reward values per point at two Domino’s stores</caption>
            <thead className="bg-navy text-[12px] uppercase tracking-[0.06em] text-white">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Reward</th>
                <th scope="col" className="px-3 py-3 text-right font-bold">Points</th>
                <th scope="col" className="px-3 py-3 text-right font-bold">Columbus, OH</th>
                <th scope="col" className="px-3 py-3 text-right font-bold">North Georgia</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {COMPARE.map((row) => (
                <tr key={row.item}>
                  <th scope="row" className={`px-4 py-3 font-semibold ${INK}`}>{row.item}</th>
                  <td className="px-3 py-3 text-right tabular-nums">{row.points}</td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {row.ours ? (
                      <>
                        <span className="font-bold text-brand">
                          <PriceTag price={row.ours.price} verified={row.ours.verified} />
                        </span>
                        <span className={`block text-[12.5px] ${MUTED}`}>
                          {cents(row.ours.price, row.points).toFixed(0)}¢ a point
                        </span>
                      </>
                    ) : (
                      <span className={`text-[13px] ${MUTED}`}>not priced</span>
                    )}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    <span className={`font-bold ${INK}`}>{usd(row.theirs)}</span>
                    <span className={`block text-[12.5px] ${MUTED}`}>
                      {cents(row.theirs, row.points).toFixed(0)}¢ a point
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mx-auto mt-5 max-w-3xl text-center text-[14.5px] leading-relaxed ${BODY}`}>
          At both stores the 16-piece Bread Bites give the most per point and the medium pizza comes
          second. The dipping cup is the weakest reward on the list, at about 5¢ a point in Georgia.
          Columbus drink price is for a 20 oz Dasani; Georgia figures are as published, not checked by us.
        </p>
      </section>

      {/* ── What it is worth per order ─────────────────────────────────── */}
      <section aria-labelledby="per-order" className={`${WHITE} ${BAND}`}>
        <SectionHead
          id="per-order"
          title="What you get back per order"
          sub="Because every order earns the same points, small orders get the biggest share back."
        />
        <div className={`mx-auto mt-10 max-w-3xl relative overflow-x-auto ${EDGE} ${WHITE}`}>
          <table className="w-full min-w-[30rem] text-left text-[14.5px]">
            <caption className="sr-only">Share of each order returned in rewards, by order size and how points are spent</caption>
            <thead className="bg-navy text-[12px] uppercase tracking-[0.06em] text-white">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Order size</th>
                {PLANS.slice(0, 2).map((p) => (
                  <th key={p.title} scope="col" className="px-4 py-3 text-right font-bold">
                    {p.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {ORDER_SIZES.map((o) => (
                <tr key={o}>
                  <th scope="row" className={`px-4 py-3 font-semibold ${INK}`}>
                    ${o} order
                  </th>
                  {PLANS.slice(0, 2).map((p) => (
                    <td key={p.title} className="px-4 py-3 text-right font-extrabold tabular-nums text-brand">
                      {pct(p.total / 6, o)}%
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mx-auto mt-5 max-w-3xl text-center text-[14.5px] leading-relaxed ${BODY}`}>
          On a $10 carryout order the points are worth a quarter of what you paid or more. On a $40
          family order they are worth well under a tenth, which is why rewards matter far less
          than how you order.
        </p>
      </section>

      {/* ── Mistakes ───────────────────────────────────────────────────── */}
      <section aria-labelledby="mistakes" className={`${GRAY} ${BAND}`}>
        <SectionHead id="mistakes" title="Five ways people lose points" />
        <ol className="mx-auto mt-10 max-w-3xl space-y-3.5">
          {MISTAKES.map((m, i) => (
            <li key={m.title} className={`flex gap-4 ${EDGE} ${WHITE} p-5`}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-navy font-heading text-[15px] font-extrabold text-white">
                {i + 1}
              </span>
              <div>
                <h3 className={`text-[16.5px] font-bold ${INK}`}>{m.title}</h3>
                <p className={`mt-1.5 text-[15px] leading-relaxed ${BODY}`}>{m.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <AdSlot slotId="rewards-mid" className="bg-[#F9FAFB] py-4" />

      {/* ── Rewards against the other savings ──────────────────────────── */}
      <section aria-labelledby="context" className={`${WHITE} ${BAND}`}>
        <SectionHead
          id="context"
          title="Rewards against the other savings"
          sub="On a single order, points are the smallest saving available. Use them on top of the others."
        />
        <div className={`mx-auto mt-10 max-w-3xl relative overflow-x-auto ${EDGE} ${WHITE}`}>
          <table className="w-full min-w-[30rem] text-left text-[14.5px]">
            <caption className="sr-only">Typical saving from each way to pay less on one order</caption>
            <thead className="bg-navy text-[12px] uppercase tracking-[0.06em] text-white">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">What you do</th>
                <th scope="col" className="px-4 py-3 text-right font-bold">Typical saving</th>
                <th scope="col" className="px-4 py-3 font-bold">What it takes</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {LEVERS.map((l) => (
                <tr key={l.lever}>
                  <th scope="row" className="px-4 py-3 font-semibold">
                    <Link href={l.href} className={`${INK} hover:text-navy hover:underline`}>
                      {l.lever}
                    </Link>
                  </th>
                  <td className="px-4 py-3 text-right font-extrabold tabular-nums text-brand">{l.saving}</td>
                  <td className="px-4 py-3">{l.effort}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mx-auto mt-5 max-w-3xl text-center text-[14.5px] leading-relaxed ${BODY}`}>
          The order that saves the most is carryout, built inside a deal, without the drinks, with you
          signed in. Our{' '}
          <Link href="/posts/how-to-save-money-on-pizza-delivery" className={LINK}>
            money-saving guide
          </Link>{' '}
          prices one family order three ways.
        </p>
      </section>

      {/* ── Sources and gaps ───────────────────────────────────────────── */}
      <section aria-labelledby="sources" className={`${GRAY} ${BAND}`}>
        <SectionHead
          id="sources"
          title="Where these figures come from"
          sub="Program rules are published or reported. Prices are from our own store check."
        />
        <SourceTable
          rows={[
            { figure: 'Points per $5+ order', value: `${POINTS_PER_ORDER}`, source: 'Published' },
            { figure: 'Reward tiers', value: '20, 40, 60 points', source: 'Published' },
            { figure: 'One earning order per day', value: '1', source: 'Reported' },
            { figure: 'One reward per order', value: '1', source: 'Reported' },
            { figure: 'Expiry after inactivity', value: `${EXPIRY_DAYS} days`, source: 'Reported' },
            ...(BITES ? [{ figure: '16-piece Bread Bites', value: usd(BITES.price), source: 'Checked' as const }] : []),
            ...(SCB ? [{ figure: 'Stuffed Cheesy Bread', value: usd(SCB.price), source: 'Checked' as const }] : []),
            ...(PASTA ? [{ figure: 'Pasta', value: usd(PASTA.price), source: 'Checked' as const }] : []),
            { figure: 'Medium 2-topping pizza', value: usd(PIZZA.price), source: 'Estimate' },
            { figure: 'North Georgia reward prices', value: 'July 2026', source: 'Reported' },
          ]}
        />
        <p className={`mx-auto mt-5 max-w-3xl text-[14px] leading-relaxed ${MUTED}`}>
          Published: Domino’s{' '}
          <a href="https://media.dominos.com/stories/dominos-rewards-story" className={LINK} rel="noopener" target="_blank">
            September 2023 Rewards announcement
          </a>
          . Reported: the program FAQ as quoted by AwardWallet, and The Points Guy’s July 2026 guide, which is also the source of the north Georgia prices.
        </p>
        <div className="mx-auto mt-10 max-w-3xl">
          <h3 className={`text-[16px] font-extrabold uppercase tracking-[0.03em] ${INK}`}>What we could not confirm</h3>
          <div className="mt-4">
            <NotChecked
              items={[
                'Whether a reward can be used on the same order as a coupon. Add both and the cart total will show it.',
                'Whether orders placed through a third-party delivery app earn points. They are not placed on your Domino’s profile.',
                'Which items your store lists at 40 points: Bread Twists in 2023, 32-piece Bread Bites in a 2026 report.',
                'The current member-only deals, which change and are shown only in the app or after signing in.',
              ]}
            />
          </div>
        </div>
      </section>

      <FaqList id="faq" title="Rewards questions" faqs={FAQS} tone="white" />
      <CtaBand />
    </MontserratScope>
  );
}
