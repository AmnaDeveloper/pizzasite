import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Car, CheckCircle2, CloudRain, ListOrdered, MapPin, Smartphone, Store, Trees } from 'lucide-react';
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
  HeroStat,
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
import { absoluteUrl, generatePageSEO } from '@/lib/seo-config';
import { breadcrumbSchema, faqSchema } from '@/lib/seo/schema';
import { getMenuItem } from '@/lib/content';
import { BRAND, NOT_AFFILIATED_SHORT, PRICE_SOURCE, SITE_URL } from '@/lib/site-config';
import { authors } from '@/data/authors';
import { checkedDate } from '@/lib/price-source';
import { PAGE_DATES } from '@/lib/page-dates';

/** Day this page's content last really changed. Update it with the content. */
const PAGE_UPDATED = PAGE_DATES['/delivery-near-me'];

const CRUMBS = [
  { name: 'Home', path: '/' },
  { name: 'Delivery Near Me', path: '/delivery-near-me' },
];

/* ── Company figures ────────────────────────────────────────────────────────
 * US store count and the full-year 2025 channel split: CFO Sandeep Reddy on
 * Domino's Q4 2025 earnings call, February 23, 2026.
 */
const US_STORES = 7186;
const DELIVERY_ORDERS = 45; // % of US transactions
const DELIVERY_SALES = 56; // % of US sales
const CARRYOUT_ORDERS = 100 - DELIVERY_ORDERS;
const CARRYOUT_SALES = 100 - DELIVERY_SALES;
// Average delivery ticket against average carryout ticket, from the split above.
const TICKET_GAP = Math.round(((DELIVERY_SALES / DELIVERY_ORDERS) / (CARRYOUT_SALES / CARRYOUT_ORDERS) - 1) * 100);

/* ── Delivery fee and tip ──────────────────────────────────────────────────
 * Domino's publishes no national fee. Third-party guides from 2026 put it
 * between $3.99 and $7.99, set by each store. We show the whole range.
 */
const FEES = [3.99, 5.99, 7.99];
const TIPS = [3, 5];
const TIP_RATE = 0.15;
const tipFor = (food: number) => Math.max(3, Math.round(food * TIP_RATE * 100) / 100);

/* ── Menu prices from our store check ───────────────────────────────────── */
type Size = { name: string; price: number; verified?: boolean };
const sizeOf = (slug: string, name: string): Size | undefined =>
  getMenuItem(slug)?.sizes.find((s) => s.name === name);
const LARGE = sizeOf('classic-cheese-pizza', 'Large');
const WINGS = sizeOf('chicken-wings', 'Plain');
const SODA = sizeOf('two-liter-soda', 'Coke');
const CARRYOUT_DEAL = 7.99;
const MIX = 6.99;

const LARGE_P = LARGE?.price ?? 13.99;
const WINGS_P = WINGS?.price ?? 10.99;
const SODA_P = SODA?.price ?? 4.49;

/** The same food, picked up and delivered. */
const BASKETS = [
  {
    name: 'One large pizza',
    food: 'Large 1-topping pizza',
    carryout: CARRYOUT_DEAL,
    carryoutHow: '$7.99 carryout deal',
    delivered: LARGE_P,
    deliveredHow: 'menu price from the $13.99 plain cheese large; no deal for delivery',
  },
  {
    name: 'Dinner for two',
    food: 'Two Mix & Match items',
    carryout: MIX * 2,
    carryoutHow: 'Mix & Match',
    delivered: MIX * 2,
    deliveredHow: 'Mix & Match works for delivery too',
  },
  {
    name: 'Family order',
    food: 'Two large pizzas, 8 wings, a 2-liter',
    carryout: CARRYOUT_DEAL * 3 + SODA_P,
    carryoutHow: 'pizzas and wings on the carryout deal',
    delivered: LARGE_P * 2 + WINGS_P + SODA_P,
    deliveredHow: 'menu prices, from $13.99 a large',
  },
].map((b) => {
  const fee = FEES[1];
  const tip = tipFor(b.delivered);
  const total = b.delivered + fee + tip;
  return { ...b, fee, tip, total, extra: total - b.carryout };
});

/* ── Fee and tip as a share of the food ─────────────────────────────────── */
const FOOD_TOTALS = [15, 30, 60];

/* ── Is the drive worth it ──────────────────────────────────────────────── */
// IRS standard business mileage rate for 2026: 72.5 cents a mile (IR-2025-128), covering fuel and wear.
const MILE = 0.725;

/* ── Zones and store assignment ─────────────────────────────────────────── */
const ZONE_FACTS = [
  {
    icon: MapPin,
    title: 'Your address picks the store',
    body: 'For delivery, your street belongs to one store’s zone. Zones follow driving time, so the store nearest on a map is not always the one that brings your order.',
  },
  {
    icon: Store,
    title: 'That store picks your deals',
    body: 'Stores choose which promotions they run. If a national deal is missing from your delivery store’s page, no code will make it appear.',
  },
  {
    icon: Car,
    title: 'Carryout lets you choose',
    body: 'Switch to carryout and you can order from any store you are willing to drive to, with that store’s deals and prices.',
  },
  {
    icon: Trees,
    title: 'No address? Use Pinpoint',
    body: 'Domino’s Pinpoint Delivery, announced in June 2023, lets you drop a pin in the Domino’s app at a park, beach or ball field.',
  },
];

/* ── What sets the wait ─────────────────────────────────────────────────── */
const WAIT = [
  { icon: ListOrdered, title: 'Orders ahead of yours', body: 'At the dinner peak the queue in the kitchen is usually the longest part of the wait, not the drive.' },
  { icon: Car, title: 'Stops on the driver’s run', body: 'A driver may carry several orders. If yours is the third stop, it rides through two other deliveries first.' },
  { icon: MapPin, title: 'Where you sit in the zone', body: 'An address at the edge of the zone means a longer round trip than one close to the store.' },
  { icon: CloudRain, title: 'Weather and staffing', body: 'Rain, snow and a short closing crew stretch every quote, and none of it shows from outside.' },
];

const CHECKLIST = [
  'Pick delivery or carryout before you add anything. Carryout-only prices never show in delivery mode.',
  'Sign in first, so the order earns Rewards points.',
  'Open your store’s deals page before the menu, and build the order from inside a deal.',
  'Put the gate code, buzzer and unit number in the delivery instructions.',
  'Compare the checkout total with the carryout total for the same food before you pay.',
];

const FAQS = [
  {
    question: `How much is the ${BRAND.name} delivery fee?`,
    answer: `Each store sets its own fee and ${BRAND.name} does not publish a national one. Third-party guides from 2026 put it between $3.99 and $7.99. You see your store’s fee at checkout once you enter your address.`,
  },
  {
    question: `How much more does ${BRAND.name} delivery cost than carryout?`,
    answer: `On one large pizza, at least ${usd(BASKETS[0].extra)} more with a $5.99 fee and a $3 tip, because the $7.99 carryout deal is not offered for delivery and the pizza goes back to menu price, which starts at the ${usd(LARGE_P)} plain cheese large we checked. On two Mix & Match items the gap is only the fee and tip, ${usd(BASKETS[1].extra)}.`,
  },
  {
    question: 'Does the delivery fee go to the driver?',
    answer: 'Third-party guides report that it does not. The fee is a store charge. The tip is what reaches the driver, so cutting the tip because you paid a fee takes money from the driver, not the store.',
  },
  {
    question: `Is the ${BRAND.name} $7.99 deal available for delivery?`,
    answer: 'No. It is reported as carryout only. Mix & Match at $6.99 each is reported to work for delivery as well as carryout, at participating stores.',
  },
  {
    question: `Is there a minimum order for ${BRAND.name} delivery?`,
    answer: 'We could not confirm a national minimum. One 2026 cost guide says $10 to $12 is common where a minimum applies. Your store’s checkout will tell you if your order is too small.',
  },
  {
    question: `Can ${BRAND.name} deliver to a park or a beach?`,
    answer: 'Yes, through Pinpoint Delivery, announced in June 2023. In the Domino’s app you drop a pin on the map where you will be, such as a park or ball field, and the driver brings the order there if it is inside a store’s delivery area.',
  },
  {
    question: `Does ${BRAND.name} deliver through DoorDash and Uber Eats?`,
    answer: `Yes. ${BRAND.name} joined Uber Eats in 2023 and later added DoorDash. Restaurant Dive reported in April 2026 that ${BRAND.name} own drivers still deliver those orders. App prices and fees are set separately, so compare the same order in both places.`,
  },
  {
    question: `What happens if my ${BRAND.name} delivery is late or wrong?`,
    answer: `There has been no timed delivery guarantee in the US since the 1990s. For a wrong or cold order, contact the store first. In 2019 ${BRAND.name} promoted Delivery Insurance, which offered Rewards members 20% off a future order or points toward a free pizza. We could not confirm its current terms.`,
  },
  {
    question: 'How long does delivery take?',
    answer: 'Your store gives an estimate when you order, and that is the best figure you will get. We have not timed deliveries ourselves. Expect the quote to run long on Friday and Saturday evenings.',
  },
  {
    question: 'Why is a store farther away delivering to me?',
    answer: 'Zones are drawn around driving time, so a store across a river or a highway can be closer on a map but slower by road. Switch to carryout if you would rather use the nearer store.',
  },
];

export const metadata: Metadata = generatePageSEO({
  title: `${BRAND.name} Delivery: Fees, Zones and the Real Cost`,
  description: `What ${BRAND.name} delivery adds to an order, worked out at real menu prices. One large pizza costs at least ${usd(BASKETS[0].extra)} more delivered than picked up.`,
  path: '/delivery-near-me',
  image: '/images/delivery-hero.webp',
  imageAlt: `A ${BRAND.name} delivery driver handing a pizza box to a customer`,
  keywords: [
    'dominos delivery near me',
    'dominos delivery fee',
    'dominos delivery cost',
    'does dominos deliver to parks',
    'dominos delivery vs carryout',
    'dominos doordash uber eats',
    'pizza delivery near me',
  ],
});

const TH = 'px-4 py-3 font-bold';
const THR = 'px-3 py-3 text-right font-bold';

export default function DeliveryNearMePage() {
  const url = absoluteUrl('/delivery-near-me');
  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: `${BRAND.name} delivery: fees, zones and the real cost`,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    dateModified: PAGE_UPDATED,
    inLanguage: 'en-US',
    image: absoluteUrl('/images/delivery-hero.webp'),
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

      <HeroStat
        title={`${BRAND.name} delivery: the real cost`}
        updated={PAGE_UPDATED}
        intro={
          <>
            More than half of {BRAND.name} US sales are delivered. We worked out what delivery adds to an order at real
            menu prices, when the drive to pick up pays off, and how your store is chosen.
          </>
        }
        stat={
          <div className="max-w-xs text-center">
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-brand">One large pizza</p>
            <p className="mt-3 font-heading text-[4.5rem] font-extrabold leading-none text-[#111827]">+{usd(BASKETS[0].extra)}</p>
            <p className="mt-4 text-[15px] leading-relaxed text-[#374151]">
              more delivered than picked up, with a $5.99 fee and a $3 tip, because the $7.99 carryout deal does not
              apply to delivery.
            </p>
          </div>
        }
      />

      {/* ── Key numbers ────────────────────────────────────────────────── */}
      <section aria-labelledby="numbers" className={`${WHITE} ${BAND}`}>
        <SectionHead
          id="numbers"
          title="Delivery in four numbers"
          sub="From Domino’s full-year 2025 results, and what they say about the size of a delivered order."
        />
        <ul className="mx-auto mt-10 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { value: US_STORES.toLocaleString('en-US'), label: 'US stores at the end of 2025' },
            { value: `${DELIVERY_SALES}%`, label: 'of US sales were delivered' },
            { value: `${DELIVERY_ORDERS}%`, label: 'of US orders were delivered' },
            { value: `${TICKET_GAP}%`, label: 'bigger: the average delivery order against carryout' },
          ].map((s, i) => (
            <li key={s.label} className={`${EDGE} ${GRAY} ${i === 3 ? 'border-t-4 border-t-brand' : ''} px-5 py-6 text-center`}>
              <p className="font-heading text-[2.4rem] font-extrabold leading-none text-brand">{s.value}</p>
              <p className={`mt-2 text-[14px] leading-snug ${BODY}`}>{s.label}</p>
            </li>
          ))}
        </ul>
        <p className={`mx-auto mt-6 max-w-3xl text-center text-[15.5px] leading-[1.75] ${BODY}`}>
          Delivery is fewer than half the orders but more than half the money, so a delivered order is about{' '}
          {TICKET_GAP}% larger on average. That fits the cost tables below: the fee and tip hurt most on a small order,
          and people who pay them tend to order more.
        </p>
      </section>

      {/* ── What delivery adds ─────────────────────────────────────────── */}
      <section aria-labelledby="cost" className={`${GRAY} ${BAND}`}>
        <SectionHead
          id="cost"
          title="What delivery adds to the same order"
          sub={`Menu prices from ${PRICE_SOURCE.storeShort} on ${checkedDate}. Delivered totals use a $5.99 fee, the middle of the reported range, and a 15% tip of at least $3.`}
        />
        <div className={`relative mx-auto mt-10 max-w-5xl overflow-x-auto ${EDGE} ${WHITE}`}>
          <table className="w-full min-w-[44rem] text-left text-[14.5px]">
            <caption className="sr-only">The same {BRAND.name} order picked up and delivered</caption>
            <thead className="bg-navy text-[12px] uppercase tracking-[0.06em] text-white">
              <tr>
                <th scope="col" className={TH}>Order</th>
                <th scope="col" className={THR}>Picked up</th>
                <th scope="col" className={THR}>Food delivered</th>
                <th scope="col" className={THR}>Fee + tip</th>
                <th scope="col" className={THR}>Delivered total</th>
                <th scope="col" className={THR}>Extra</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {BASKETS.map((b) => (
                <tr key={b.name} className="align-top">
                  <th scope="row" className="px-4 py-4 font-normal">
                    <span className={`block font-bold ${INK}`}>{b.name}</span>
                    <span className={`block text-[13px] ${MUTED}`}>{b.food}</span>
                  </th>
                  <td className="px-3 py-4 text-right">
                    <span className="font-bold tabular-nums">{usd(b.carryout)}</span>
                    <span className={`block text-[12.5px] ${MUTED}`}>{b.carryoutHow}</span>
                  </td>
                  <td className="px-3 py-4 text-right">
                    <span className="tabular-nums">{usd(b.delivered)}</span>
                    <span className={`block text-[12.5px] ${MUTED}`}>{b.deliveredHow}</span>
                  </td>
                  <td className="px-3 py-4 text-right tabular-nums">{usd(b.fee + b.tip)}</td>
                  <td className={`px-3 py-4 text-right font-bold tabular-nums ${INK}`}>{usd(b.total)}</td>
                  <td className="px-3 py-4 text-right">
                    <span className="font-extrabold tabular-nums text-brand">{usd(b.extra)}</span>
                    <span className={`block text-[12.5px] ${MUTED}`}>+{Math.round((b.extra / b.carryout) * 100)}%</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={`mx-auto mt-6 max-w-3xl space-y-4 text-[15.5px] leading-[1.75] ${BODY}`}>
          <p>
            On a single large pizza, delivery more than doubles the price. Most of the gap is not the fee: the $7.99
            carryout deal does not exist for delivery, so the pizza goes back to its{' '}
            <PriceTag price={LARGE_P} verified={LARGE?.verified} /> menu price before the fee and tip are added.
          </p>
          <p>
            Mix & Match is the exception. It is reported to work for delivery, so on that order you pay only the fee and
            the tip. If you need delivery, build the order from Mix & Match items. Our{' '}
            <Link href="/coupons" className={LINK}>
              deals page
            </Link>{' '}
            shows what each slot saves.
          </p>
        </div>

        <h3 className={`mx-auto mt-12 max-w-3xl text-center text-[16px] font-extrabold uppercase tracking-[0.03em] ${INK}`}>
          One large pizza, at every fee in the range
        </h3>
        <div className={`relative mx-auto mt-5 max-w-3xl overflow-x-auto ${EDGE} ${WHITE}`}>
          <table className="w-full min-w-[30rem] text-left text-[14.5px]">
            <caption className="sr-only">Delivered price of one large pizza by delivery fee and tip</caption>
            <thead className="bg-navy text-[12px] uppercase tracking-[0.06em] text-white">
              <tr>
                <th scope="col" className={TH}>Delivery fee</th>
                {TIPS.map((t) => (
                  <th key={t} scope="col" className={THR}>${t} tip</th>
                ))}
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {FEES.map((f) => (
                <tr key={f}>
                  <th scope="row" className={`px-4 py-3 font-semibold ${INK}`}>{usd(f)}</th>
                  {TIPS.map((t) => {
                    const total = LARGE_P + f + t;
                    return (
                      <td key={t} className="px-3 py-3 text-right tabular-nums">
                        <span className={`font-bold ${INK}`}>{usd(total)}</span>
                        <span className={`block text-[12.5px] ${MUTED}`}>{usd(total - CARRYOUT_DEAL)} more than carryout</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mx-auto mt-4 max-w-3xl text-center text-[13.5px] leading-relaxed ${MUTED}`}>
          The real gap is a little larger: our {usd(LARGE_P)} is a cheese pizza with no topping, while the carryout deal
          includes one The family row assumes your store lets you use the carryout deal three times in one order;
          check by adding the items before you pay.
        </p>
      </section>

      {/* ── Share of the food ──────────────────────────────────────────── */}
      <section aria-labelledby="share" className={`${WHITE} ${BAND}`}>
        <SectionHead
          id="share"
          title="Why delivery hurts small orders most"
          sub="The fee is the same whatever you order, so it weighs most on a small basket."
        />
        <div className="mx-auto mt-10 grid max-w-4xl gap-5 md:grid-cols-3">
          {FOOD_TOTALS.map((food, i) => {
            const fee = FEES[1];
            const tip = Math.round(food * TIP_RATE * 100) / 100;
            const pct = Math.round(((fee + tip) / food) * 100);
            return (
              <div key={food} className={`${EDGE} ${GRAY} ${i === 0 ? 'border-t-4 border-t-brand' : ''} px-5 py-6 text-center`}>
                <p className={`text-[12px] font-bold uppercase tracking-[0.12em] ${MUTED}`}>${food} of food</p>
                <p className="mt-3 font-heading text-[2.4rem] font-extrabold leading-none text-brand">+{pct}%</p>
                <p className={`mt-3 text-[14px] leading-relaxed ${BODY}`}>
                  {usd(fee)} fee and {usd(tip)} tip make {usd(food + fee + tip)} in all
                </p>
              </div>
            );
          })}
        </div>
        <p className={`mx-auto mt-6 max-w-3xl text-center text-[15.5px] leading-[1.75] ${BODY}`}>
          A $15 order picks up more than half its price again in fee and tip. At $60 it is a quarter. If you are going
          to have food delivered, one bigger order costs less than two small ones, and a group order shares a single
          fee.
        </p>
      </section>

      {/* ── Is the drive worth it ──────────────────────────────────────── */}
      <section aria-labelledby="drive" className={`${GRAY} ${BAND}`}>
        <SectionHead
          id="drive"
          title="How far it is worth driving to pick up"
          sub="We priced the drive at the IRS 2026 rate of 72.5 cents a mile, which covers fuel and wear on the car."
        />
        <div className="mx-auto mt-10 grid max-w-4xl gap-5 md:grid-cols-3">
          {BASKETS.map((b) => {
            const miles = b.extra / MILE;
            return (
              <div key={b.name} className={`${EDGE} ${WHITE} px-5 py-6 text-center`}>
                <p className={`text-[12px] font-bold uppercase tracking-[0.12em] ${MUTED}`}>{b.name}</p>
                <p className="mt-3 font-heading text-[2.4rem] font-extrabold leading-none text-navy">{Math.floor(miles)}</p>
                <p className={`mt-1 text-[13px] font-bold uppercase tracking-[0.08em] ${INK}`}>miles round trip</p>
                <p className={`mt-3 text-[14px] leading-relaxed ${BODY}`}>
                  before driving costs more than the {usd(b.extra)} you save
                </p>
              </div>
            );
          })}
        </div>
        <div className={`mx-auto mt-6 max-w-3xl space-y-4 text-[15.5px] leading-[1.75] ${BODY}`}>
          <p>
            If your store is closer than that, picking up wins on cost alone. What the miles
            leave out is your time. A 20-minute round trip valued at $15 an hour costs $5, which still leaves the single
            pizza well ahead.
          </p>
          <p className={`${EDGE} ${WHITE} px-5 py-4`}>
            <strong className={INK}>The rule we use:</strong> if the store is within about ten minutes, pick up. If the
            order is two Mix & Match items and the store is farther, delivery costs only the fee and tip, so it is a fair
            trade for the time. Our{' '}
            <Link href="/posts/carryout-vs-delivery-which-is-cheaper" className={LINK}>
              carryout or delivery guide
            </Link>{' '}
            goes deeper.
          </p>
        </div>
      </section>

      {/* ── Zones ──────────────────────────────────────────────────────── */}
      <section aria-labelledby="zones" className={`${WHITE} ${BAND}`}>
        <SectionHead
          id="zones"
          title="Which store delivers to you, and why"
          sub="The store your address is matched to decides the menu prices and the deals you see."
        />
        <div className="mx-auto mt-10 grid max-w-5xl items-stretch gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div className={`relative min-h-[280px] overflow-hidden ${EDGE}`}>
            <Image
              src="/images/delivery-hero.webp"
              alt="A delivery driver handing a pizza box to a customer at their front door"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 460px"
              className="object-cover"
            />
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {ZONE_FACTS.map((z) => (
              <li key={z.title} className={`${EDGE} ${GRAY} p-5`}>
                <span className="flex h-10 w-10 items-center justify-center border border-navy/25 bg-navy-soft text-navy">
                  <z.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className={`mt-3 text-[15px] font-extrabold uppercase tracking-[0.03em] ${INK}`}>{z.title}</h3>
                <p className={`mt-1.5 text-[14.5px] leading-relaxed ${BODY}`}>{z.body}</p>
              </li>
            ))}
          </ul>
        </div>
        <p className={`mx-auto mt-6 max-w-3xl text-center text-[15.5px] leading-[1.75] ${BODY}`}>
          Enter your full street address, not a ZIP code. Zone lines often run through the middle of a ZIP code, so only
          the full address shows which store you get and whether your street is carryout only. More on{' '}
          <Link href="/store-locator" className={LINK}>
            how store matching works
          </Link>
          .
        </p>
      </section>

      {/* ── Apps ───────────────────────────────────────────────────────── */}
      <section aria-labelledby="apps" className={`${GRAY} ${BAND}`}>
        <SectionHead
          id="apps"
          title="Ordering through DoorDash or Uber Eats"
          sub={`${BRAND.name} is on both apps, but the order still comes from your local store.`}
        />
        <div className="mx-auto mt-10 grid max-w-5xl gap-5 md:grid-cols-3">
          {[
            {
              icon: Smartphone,
              title: 'Same drivers',
              body: `${BRAND.name} joined Uber Eats in 2023 and later DoorDash. Restaurant Dive reported in April 2026 that ${BRAND.name} own drivers still deliver app orders.`,
            },
            {
              icon: Store,
              title: 'Different prices',
              body: 'Menu prices and fees on a delivery app are set separately from dominos.com. Build the same order in both places and compare the totals.',
            },
            {
              icon: CheckCircle2,
              title: 'Deals and points',
              body: `The deals and Rewards points on this site are for orders placed with ${BRAND.name} directly. We could not confirm that app orders earn points.`,
            },
          ].map((a) => (
            <div key={a.title} className={`${EDGE} ${WHITE} p-5`}>
              <span className="flex h-10 w-10 items-center justify-center border border-navy/25 bg-navy-soft text-navy">
                <a.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className={`mt-3 text-[15px] font-extrabold uppercase tracking-[0.03em] ${INK}`}>{a.title}</h3>
              <p className={`mt-1.5 text-[14.5px] leading-relaxed ${BODY}`}>{a.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Wait ───────────────────────────────────────────────────────── */}
      <section aria-labelledby="wait" className={`${WHITE} ${BAND}`}>
        <SectionHead
          id="wait"
          title="What decides how long you wait"
          sub="The quote at checkout is your store’s own estimate. We have not timed deliveries, but these four things move it."
        />
        <ol className="mx-auto mt-10 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WAIT.map((w, i) => (
            <li key={w.title} className={`${EDGE} ${GRAY} p-5 text-center`}>
              <span className="mx-auto flex h-10 w-10 items-center justify-center bg-navy text-white">
                <w.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className={`mt-3 text-[15px] font-extrabold uppercase leading-snug ${INK}`}>
                {i + 1}. {w.title}
              </h3>
              <p className={`mt-1.5 text-[14.5px] leading-relaxed ${BODY}`}>{w.body}</p>
            </li>
          ))}
        </ol>
        <p className={`mx-auto mt-6 max-w-3xl text-center text-[15.5px] leading-[1.75] ${BODY}`}>
          Ordering before the dinner rush gets the same food sooner for the same money. Late at night, check{' '}
          <Link href="/hours" className={LINK}>
            when your store stops delivering
          </Link>
          , which can be earlier than closing time. The{' '}
          <Link href="/posts/pizza-tracker-and-order-status-explained" className={LINK}>
            tracker guide
          </Link>{' '}
          explains each stage.
        </p>
      </section>

      <AdSlot slotId="delivery-mid" className="bg-[#F9FAFB] py-4" />

      {/* ── Checklist ──────────────────────────────────────────────────── */}
      <section aria-labelledby="checklist" className={`${GRAY} ${BAND}`}>
        <SectionHead id="checklist" title="Five things to do before you order" />
        <ol className="mx-auto mt-10 max-w-3xl space-y-3.5">
          {CHECKLIST.map((c, i) => (
            <li key={c} className={`flex gap-4 ${EDGE} ${WHITE} p-5`}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-brand font-heading text-[15px] font-extrabold text-white">
                {i + 1}
              </span>
              <p className={`text-[15.5px] leading-relaxed ${BODY}`}>{c}</p>
            </li>
          ))}
        </ol>
        <p className={`mx-auto mt-6 max-w-3xl text-center text-[15px] leading-relaxed ${BODY}`}>
          Not sure what to tip? Our{' '}
          <Link href="/posts/how-much-to-tip-pizza-delivery-driver" className={LINK}>
            tipping guide
          </Link>{' '}
          and{' '}
          <Link href="/posts/delivery-fee-vs-tip-what-goes-to-driver" className={LINK}>
            fee or tip explainer
          </Link>{' '}
          cover what reaches the driver.
        </p>
      </section>

      {/* ── Sources ────────────────────────────────────────────────────── */}
      <section aria-labelledby="sources" className={`${WHITE} ${BAND}`}>
        <SectionHead
          id="sources"
          title="Where these figures come from"
          sub="Company figures are published by Domino’s. Prices are from our own store check. Fees are reported ranges."
        />
        <SourceTable
          rows={[
            { figure: 'US stores, end of 2025', value: US_STORES.toLocaleString('en-US'), source: 'Published' },
            { figure: 'Delivered share of US sales', value: `${DELIVERY_SALES}%`, source: 'Published' },
            { figure: 'Delivered share of US orders', value: `${DELIVERY_ORDERS}%`, source: 'Published' },
            { figure: 'Pinpoint Delivery announced', value: 'June 2023', source: 'Published' },
            { figure: 'Delivery fee', value: '$3.99 to $7.99', source: 'Reported' },
            { figure: 'App orders delivered by Domino’s drivers', value: 'April 2026', source: 'Reported' },
            ...(LARGE ? [{ figure: 'Large cheese pizza', value: usd(LARGE.price), source: 'Checked' as const }] : []),
            ...(WINGS ? [{ figure: '8-piece wings', value: usd(WINGS.price), source: 'Checked' as const }] : []),
            ...(SODA ? [{ figure: '2-liter soda', value: usd(SODA.price), source: 'Checked' as const }] : []),
            { figure: 'Driving cost per mile', value: '72.5¢ (IRS, 2026)', source: 'Published' },
          ]}
        />
        <p className={`mx-auto mt-5 max-w-3xl text-[14px] leading-relaxed ${MUTED}`}>
          Published: Domino’s{' '}
          <a
            href="https://www.fool.com/earnings/call-transcripts/2026/02/23/dominos-dpz-q4-2025-earnings-call-transcript/"
            className={LINK}
            rel="noopener"
            target="_blank"
          >
            Q4 2025 earnings call
          </a>{' '}
          (February 23, 2026), where the CFO gave the store count and the channel split, and its{' '}
          <a href="https://media.dominos.com/stories/dominos-pinpoint-delivery-story/" className={LINK} rel="noopener" target="_blank">
            Pinpoint Delivery announcement
          </a>
          ; the{' '}
          <a
            href="https://www.irs.gov/newsroom/irs-sets-2026-business-standard-mileage-rate-at-725-cents-per-mile-up-25-cents"
            className={LINK}
            rel="noopener"
            target="_blank"
          >
            IRS 2026 mileage rate
          </a>
          . Reported: fee ranges from 2026 third-party cost guides, and{' '}
          <a
            href="https://www.restaurantdive.com/news/first-party-pizza-delivery-competition-third-party-aggregator-costs/816877/"
            className={LINK}
            rel="noopener"
            target="_blank"
          >
            Restaurant Dive, April 22, 2026
          </a>
          . Checked: {PRICE_SOURCE.store}, {checkedDate}, before tax.
        </p>
        <div className="mx-auto mt-10 max-w-3xl">
          <h3 className={`text-[16px] font-extrabold uppercase tracking-[0.03em] ${INK}`}>What we could not confirm</h3>
          <NotChecked
            items={[
              'The delivery fee at any particular store. Domino’s publishes no national figure.',
              'Whether there is a minimum order for delivery, and how much it is.',
              'The current terms of Delivery Insurance, last described in 2019.',
              'Whether orders placed through DoorDash or Uber Eats earn Rewards points.',
            ]}
          />
        </div>
        <p className={`mx-auto mt-8 max-w-3xl ${EDGE} ${GRAY} px-5 py-4 text-[13.5px] leading-relaxed ${MUTED}`}>
          {NOT_AFFILIATED_SHORT} We do not take orders and cannot check delivery for your address. Use{' '}
          {BRAND.officialAppNote} for that.
        </p>
      </section>

      <FaqList id="faq" title="Delivery questions" faqs={FAQS} tone="gray" />

      <section aria-labelledby="related" className={`${WHITE} ${BAND}`}>
        <SectionHead id="related" title="Keep reading" />
        <ul className="mx-auto mt-9 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: '/posts/carryout-vs-delivery-which-is-cheaper', title: 'Carryout or delivery', text: 'Where the price gap comes from.' },
            { href: '/posts/how-much-to-tip-pizza-delivery-driver', title: 'How much to tip', text: 'A fair tip for each kind of order.' },
            { href: '/coupons', title: 'Deals, worked out', text: 'Which deals work for delivery.' },
            { href: '/hours', title: 'Hours', text: 'When stores stop delivering at night.' },
          ].map((r) => (
            <li key={r.href}>
              <Link href={r.href} className={`group flex h-full flex-col ${EDGE} ${GRAY} p-5 transition-colors hover:border-navy`}>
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

