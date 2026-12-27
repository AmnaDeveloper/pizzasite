import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import AdSlot from '@/components/AdSlot';
import JsonLd from '@/components/JsonLd';
import {
  BAND,
  BODY,
  Byline,
  EDGE,
  FaqAccordion,
  GRAY,
  INK,
  LINK,
  MUTED,
  MontserratScope,
  SectionHead,
  WHITE,
} from '@/components/menu-pages/ui';
import { generatePageSEO } from '@/lib/seo-config';
import { breadcrumbSchema, faqSchema } from '@/lib/seo/schema';
import { PAGE_DATES } from '@/lib/page-dates';
import { BRAND } from '@/lib/site-config';
import { STORES, N, STATE_COUNT, SAMPLE, clock } from '@/lib/store-hours';
import { formatLongDate } from '@/lib/utils/date';

/** Day this page's content last really changed. Update it with the content. */
const PAGE_UPDATED = PAGE_DATES['/store-locator'];

const CRUMBS = [
  { name: 'Home', path: '/' },
  { name: 'Store Locator Guide', path: '/store-locator' },
];

/* Counted from our sample of store pages. */
const BY_STATE = Object.entries(
  STORES.reduce<Record<string, number>>((acc, s) => {
    acc[s.state] = (acc[s.state] ?? 0) + 1;
    return acc;
  }, {}),
).sort((a, b) => b[1] - a[1]);
const TOP_STATES = BY_STATE.slice(0, 12);

/** Cities where the sample holds two or more stores, and whether their weeknight close differs. */
const SAME_CITY = Object.values(
  STORES.reduce<Record<string, typeof STORES>>((acc, s) => {
    const k = `${s.city}, ${s.state}`;
    (acc[k] ??= []).push(s);
    return acc;
  }, {}),
).filter((g) => g.length > 1);
const SPLIT = SAME_CITY.filter((g) => new Set(g.map((s) => s.days.tuesday?.[1])).size > 1);
const EXAMPLE = SPLIT.find((g) => g[0].city === 'Staten Island') ?? SPLIT[0];
const street = (url: string) =>
  url
    .split('/')
    .pop()!
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

/** Ways to get an order to somewhere that is not a normal front door. */
const NO_ADDRESS = [
  {
    name: 'Hotspots',
    since: '2018',
    what: 'Fixed drop-off points chosen by stores, such as a park entrance or a beach parking lot. Marketing Dive put the number at about 150,000 locations.',
    use: 'Choose a Hotspot instead of an address when you order.',
  },
  {
    name: 'Pinpoint Delivery',
    since: 'June 19, 2023',
    what: 'Drop a pin on a map in the app, and the driver comes to that spot. It works anywhere inside the store’s delivery area, using Google Maps.',
    use: 'In the app, choose delivery, then place the pin.',
  },
  {
    name: 'Carside Delivery',
    since: 'June 29, 2020',
    what: 'A prepaid carryout order brought to your parked car at the store, at carryout prices.',
    use: 'Order carryout, choose Carside, tap “I’m here” on arrival.',
  },
];

/* ── New Year 2026 to 2027: figures from the same store sample ─────────── */
const share = (n: number, of: number) => Math.round((n / of) * 100);
const THU = STORES.map((s) => s.days.thursday).filter((x): x is [number, number] => Boolean(x));
const FRI = STORES.map((s) => s.days.friday).filter((x): x is [number, number] => Boolean(x));
const NYE = {
  midnight: share(THU.filter(([, c]) => c === 1440).length, THU.length),
  later: share(THU.filter(([, c]) => c > 1440).length, THU.length),
  earlier: share(THU.filter(([, c]) => c < 1440).length, THU.length),
};
const NYD = {
  at1030: share(FRI.filter(([o]) => o === 630).length, FRI.length),
  at10: share(FRI.filter(([o]) => o === 600).length, FRI.length),
  by1030: share(FRI.filter(([o]) => o <= 630).length, FRI.length),
};

const NEW_YEAR_STEPS = [
  ['Check the store that serves you, not the nearest one', 'Enter your full address on dominos.com or in the app. The store it picks is the one whose hours matter, and on a holiday its page is where an owner’s changed hours show up first.'],
  ['Order early, or pick a later time now', 'The app and website let you choose a later time for an order. Placing it in the afternoon means you are not competing with the rush at 10 or 11pm.'],
  ['Have a second store ready', 'If your store stops taking orders, another store in the same city may close later. The table further down shows how often that happens.'],
  ['Go carryout if delivery is slow', 'On a busy night, carryout skips the queue for drivers and keeps the carryout price. Carside brings it to your parked car.'],
  ['Call to be sure', 'For a party order on the 31st, a short call to the store a day or two before is the only answer that is sure to be current.'],
] as const;

const NEW_YEAR_FAQS = [
  {
    question: `Is ${BRAND.name} open on New Year’s Eve 2026?`,
    answer: `Most stores are expected to open, but each owner sets holiday hours, so check your own store. On a normal Thursday, which is what December 31, 2026 falls on, ${NYE.midnight}% of the ${N} stores we sampled closed at midnight and ${NYE.later}% stayed open later.`,
  },
  {
    question: `Is ${BRAND.name} open on New Year’s Day 2027?`,
    answer: `Many stores are, but some open late or close for the day, and ${BRAND.name} does not publish one schedule. January 1, 2027 is a Friday; on a normal Friday ${NYD.by1030}% of the stores in our sample opened by 10:30am.`,
  },
  {
    question: `What time does ${BRAND.name} close on New Year’s Eve?`,
    answer: `There is no national closing time. A store that closes at midnight on a normal Thursday will not be delivering when the ball drops, and a holiday change can make it earlier. Look at your store’s hours for December 31 on its page, then call if you are planning around it.`,
  },
  {
    question: `How do I find a ${BRAND.name} that is open now?`,
    answer: `Enter your address on dominos.com or in the app; it shows the store that serves you and whether it is taking orders. For carryout you can choose any store, so if yours has closed, try a second address in the same city.`,
  },
];

const FAQS = [
  {
    question: 'Why is my order coming from a store that is not the closest one?',
    answer:
      'Each store has its own delivery area, and your address falls inside that store’s area. The nearest store on a map is not always the one whose area covers you. For carryout you can pick any store.',
  },
  {
    question: 'Can I order from a different store?',
    answer:
      'For delivery, the store whose area covers your address handles it. For carryout you can choose any store you are willing to drive to, which matters because offers and hours differ store by store.',
  },
  {
    question: `How many ${BRAND.name} stores are there in the US?`,
    answer: `7,186 at the end of 2025, by the company’s own count, and 6,924 of them (96%) were owned by franchisees. The store directory on pizza.dominos.com listed 7,335 store pages when we read it.`,
  },
  {
    question: 'Can I get pizza delivered to a park or a beach?',
    answer:
      'Often, yes. Use a Hotspot, one of the fixed drop-off points stores have set up, or drop a pin with Pinpoint Delivery in the app, as long as the spot is inside a store’s delivery area.',
  },
  {
    question: 'Why do two stores in the same city close at different times?',
    answer: `Owners set their own hours. In ${SPLIT.length} of the ${SAME_CITY.length} cities where our sample had two stores, the two closed at different times on a Tuesday.`,
  },
  {
    question: 'My address is not recognized. What now?',
    answer:
      'Try the nearest established address with a note, drop a pin with Pinpoint Delivery, or call the nearest store; staff may be able to help even when the website cannot find the street.',
  },
];

export const metadata: Metadata = generatePageSEO({
  title: `${BRAND.name} Store Locator: Which Store Serves You`,
  description: `How ${BRAND.name} assigns your store, why two stores in one city keep different hours, and three ways to get delivery without a street address.`,
  path: '/store-locator',
  keywords: ['dominos store locator', 'dominos near me', 'dominos pinpoint delivery', 'dominos hotspots', 'which dominos delivers to me'],
});

export default function StoreLocatorPage() {
  const max = TOP_STATES[0][1];
  return (
    <MontserratScope className="-mb-20">
      <JsonLd data={[breadcrumbSchema(CRUMBS), faqSchema([...NEW_YEAR_FAQS, ...FAQS])]} />
      <div className={WHITE}>
        <div className="mx-auto max-w-5xl px-4">
          <Breadcrumbs crumbs={CRUMBS} />
        </div>
      </div>

      {/* ── Hero: title left, a tile grid of stores by state right ────────── */}
      <header className={`${WHITE} border-b border-[#E5E7EB] px-4 pb-14 pt-6`}>
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-brand">Store locator guide</p>
            <h1 className={`mt-3 text-[2.2rem] font-extrabold uppercase leading-[1.05] tracking-[0.01em] ${INK} sm:text-[2.9rem]`}>
              Your store decides more than you think
            </h1>
            <p className={`mt-5 text-[17px] leading-[1.75] ${BODY}`}>
              {BRAND.name} had 7,186 US stores at the end of 2025, and 96% belonged to franchise owners
              who set their own hours and choose their own deals. The store assigned to your address
              decides what you pay and how late you can order. We do not run a store finder; this page
              explains how to read the official one.
            </p>
            <div className="mt-6">
              <Byline updated={PAGE_UPDATED} />
            </div>
          </div>
          <figure>
            <figcaption className={`text-[13px] font-bold uppercase tracking-[0.08em] ${INK}`}>
              Our {N}-store sample, by state
            </figcaption>
            <ul className="mt-3 grid grid-cols-3 gap-px bg-[#E5E7EB] sm:grid-cols-4">
              {TOP_STATES.map(([state, n]) => (
                <li
                  key={state}
                  className="p-3"
                  style={{ backgroundColor: `color-mix(in srgb, var(--color-navy) ${Math.round(15 + (n / max) * 85)}%, white)` }}
                >
                  <span className={`block text-[1.4rem] font-extrabold leading-none tabular-nums ${n / max > 0.4 ? 'text-white' : INK}`}>{n}</span>
                  <span className={`mt-1 block text-[12px] font-semibold leading-tight ${n / max > 0.4 ? 'text-white/90' : BODY}`}>{state}</span>
                </li>
              ))}
            </ul>
            <p className={`mt-3 text-[12.5px] ${MUTED}`}>
              {N} store pages chosen at random from {SAMPLE.pagesInSitemap.toLocaleString('en-US')} on pizza.dominos.com,
              covering {STATE_COUNT} states. Top 12 shown.
            </p>
          </figure>
        </div>
      </header>

      {/* ── New Year 2026 to 2027 (added December 2026) ─────────────────── */}
      <section aria-labelledby="new-year" className={`${GRAY} ${BAND}`}>
        <SectionHead
          id="new-year"
          title={`Finding an open ${BRAND.name} on New Year’s Eve and New Year’s Day`}
          sub={`${BRAND.name} names New Year’s Eve, Halloween and Valentine’s Day as typically three of its busiest days, and every store owner sets their own holiday hours.`}
        />
        <div className="mx-auto mt-10 grid max-w-5xl gap-px bg-[#E5E7EB] md:grid-cols-2">
          <div className={`${WHITE} p-6`}>
            <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-brand">Thursday, December 31, 2026</p>
            <p className={`mt-2 text-[1.35rem] font-extrabold uppercase leading-tight ${INK}`}>New Year’s Eve</p>
            <p className={`mt-4 text-[2.4rem] font-extrabold leading-none tabular-nums text-navy-dark`}>{NYE.midnight}%</p>
            <p className={`mt-1 text-[14px] ${MUTED}`}>of sampled stores close at midnight on a normal Thursday</p>
            <p className={`mt-4 text-[15.5px] leading-[1.7] ${BODY}`}>
              Another {NYE.later}% stay open past midnight and {NYE.earlier}% close at 11pm or earlier. So at most stores
              the last orders go in before the countdown. A holiday change can move that either way, so look at the hours for the 31st itself.
            </p>
          </div>
          <div className={`${WHITE} p-6`}>
            <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-brand">Friday, January 1, 2027</p>
            <p className={`mt-2 text-[1.35rem] font-extrabold uppercase leading-tight ${INK}`}>New Year’s Day</p>
            <p className={`mt-4 text-[2.4rem] font-extrabold leading-none tabular-nums text-navy-dark`}>{NYD.by1030}%</p>
            <p className={`mt-1 text-[14px] ${MUTED}`}>of sampled stores open by 10:30am on a normal Friday</p>
            <p className={`mt-4 text-[15.5px] leading-[1.7] ${BODY}`}>
              {NYD.at1030}% open at 10:30am and {NYD.at10}% at 10am. After a late New Year’s Eve, some owners open later or
              stay closed, so do not plan a lunch order around the normal time without checking.
            </p>
          </div>
        </div>
        <ol className="mx-auto mt-10 max-w-4xl space-y-5">
          {NEW_YEAR_STEPS.map(([t, d], i) => (
            <li key={t} className="flex gap-4">
              <span className="flex h-9 w-9 flex-none items-center justify-center bg-navy text-[15px] font-extrabold text-white">{i + 1}</span>
              <div>
                <p className={`text-[16.5px] font-bold ${INK}`}>{t}</p>
                <p className={`mt-1 text-[15px] leading-[1.7] ${BODY}`}>{d}</p>
              </div>
            </li>
          ))}
        </ol>
        <dl className="mx-auto mt-12 max-w-4xl divide-y divide-[#E5E7EB] border-y border-[#E5E7EB]">
          {NEW_YEAR_FAQS.map((f) => (
            <div key={f.question} className="py-5">
              <dt className={`text-[16.5px] font-bold ${INK}`}>{f.question}</dt>
              <dd className={`mt-2 text-[15px] leading-[1.7] ${BODY}`}>{f.answer}</dd>
            </div>
          ))}
        </dl>
        <p className={`mx-auto mt-8 max-w-4xl text-[14px] leading-relaxed ${MUTED}`}>
          Figures are the regular Thursday and Friday hours posted on {N} store pages, read on {formatLongDate(SAMPLE.checkedOn)};
          holiday hours are set later by each owner. Busiest days from{' '}
          <a href="https://media.dominos.com/assets/files/dominos-101-fun-facts.pdf" rel="noopener" className="underline">{BRAND.name} 101 fun facts</a>;
          owners setting holiday hours from a {BRAND.name} spokesperson quoted by{' '}
          <a href="https://www.aol.com/lifestyle/heres-deal-dominos-christmas-hours-150000540.html" rel="noopener" className="underline">Good Housekeeping</a>.
          Weekly patterns are on our <Link href="/hours" className={LINK}>hours page</Link>.
        </p>
      </section>

      {/* ── Two ways in ─────────────────────────────────────────────────── */}
      <section aria-labelledby="ways" className={`${GRAY} ${BAND}`}>
        <SectionHead id="ways" title="Two ways to reach your store’s page" />
        <div className="mx-auto mt-10 grid max-w-5xl gap-px bg-[#E5E7EB] md:grid-cols-2">
          <div className={`${WHITE} p-6`}>
            <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-navy-dark">1. Enter your address</p>
            <p className={`mt-3 text-[15.5px] leading-[1.7] ${BODY}`}>
              On dominos.com or in the app, enter the full street address, not a ZIP code. The site picks the
              store whose delivery area covers it and shows that store’s menu, deals and hours. Choose
              carryout or delivery first: carryout-only prices do not appear in delivery mode.
            </p>
          </div>
          <div className={`${WHITE} p-6`}>
            <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-navy-dark">2. Use the store directory</p>
            <p className={`mt-3 text-[15.5px] leading-[1.7] ${BODY}`}>
              Every store also has a public page at pizza.dominos.com, arranged by state, then city, then
              street: for example{' '}
              <a href={EXAMPLE[0].url} rel="noopener" className={`${LINK} break-all`}>
                {EXAMPLE[0].url.replace('https://', '')}
              </a>
              . It shows the store’s posted hours for every day, which is where our hours figures come from.
            </p>
          </div>
        </div>
      </section>

      {/* ── Same city, different store ──────────────────────────────────── */}
      <section aria-labelledby="same-city" className={`${WHITE} ${BAND}`}>
        <SectionHead
          id="same-city"
          align="left"
          title="Same city, different store, different night"
          sub={`In ${SPLIT.length} of the ${SAME_CITY.length} cities where our sample had two or more stores, they closed at different times on a Tuesday.`}
        />
        <div className="table-scroll mx-auto mt-8 max-w-5xl">
          <table className={`w-full min-w-[38rem] ${EDGE} text-left text-[14.5px]`}>
            <thead className="bg-navy text-[12px] font-bold uppercase tracking-[0.06em] text-white">
              <tr>
                <th scope="col" className="px-4 py-3">City</th>
                <th scope="col" className="px-4 py-3">Store</th>
                <th scope="col" className="px-4 py-3 text-right">Tuesday close</th>
                <th scope="col" className="px-4 py-3 text-right">Saturday close</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {SPLIT.flatMap((g) =>
                g.map((s, i) => (
                  <tr key={s.url} className={i === 0 ? 'border-t-2 border-[#D1D5DB]' : ''}>
                    <th scope="row" className={`px-4 py-3 font-semibold ${INK}`}>{i === 0 ? `${s.city}, ${s.state}` : ''}</th>
                    <td className="px-4 py-3">
                      <a href={s.url} rel="noopener" className="text-navy-dark hover:text-brand hover:underline">{street(s.url)}</a>
                    </td>
                    <td className="px-4 py-3 text-right font-bold tabular-nums">{s.days.tuesday ? clock(s.days.tuesday[1]) : 'Closed'}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{s.days.saturday ? clock(s.days.saturday[1]) : 'Closed'}</td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
        <p className={`mx-auto mt-6 max-w-5xl text-[16px] leading-[1.75] ${BODY}`}>
          For carryout this is useful: if your usual store has stopped taking orders, another in the same city
          may still be open for an hour. Owners also pick deals separately, so before a big carryout order it
          is worth entering a second store’s address and comparing deals pages. Night-by-night patterns across
          all {N} stores are on our <Link href="/hours" className={LINK}>hours page</Link> and in the{' '}
          <Link href="/posts/late-night-pizza-hours-guide" className={LINK}>late-night guide</Link>. Read on{' '}
          {formatLongDate(SAMPLE.checkedOn)}.
        </p>
      </section>

      <AdSlot slotId="locator-mid" className="py-8" />

      {/* ── No street address ───────────────────────────────────────────── */}
      <section aria-labelledby="no-address" className="bg-navy-soft px-4 py-16 sm:py-20">
        <SectionHead id="no-address" title="No street address? Three options" sub={`${BRAND.name} has added three ways to get an order to places a normal address does not cover.`} />
        <div className="table-scroll mx-auto mt-10 max-w-5xl">
          <table className={`w-full min-w-[42rem] ${EDGE} ${WHITE} text-left text-[14.5px]`}>
            <thead className={`${GRAY} text-[12px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr>
                <th scope="col" className="px-4 py-3">Option</th>
                <th scope="col" className="px-4 py-3">Since</th>
                <th scope="col" className="px-4 py-3">What it is</th>
                <th scope="col" className="px-4 py-3">How to use it</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {NO_ADDRESS.map((o) => (
                <tr key={o.name}>
                  <th scope="row" className={`px-4 py-3 font-bold ${INK}`}>{o.name}</th>
                  <td className="whitespace-nowrap px-4 py-3">{o.since}</td>
                  <td className="px-4 py-3">{o.what}</td>
                  <td className="px-4 py-3">{o.use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mx-auto mt-6 max-w-3xl text-center text-[15px] leading-[1.7] ${BODY}`}>
          Carside keeps the carryout price, which on one large pizza is at least $14.99 less than delivery; the
          sum is in our <Link href="/posts/carryout-vs-delivery-which-is-cheaper" className={LINK}>carryout guide</Link>.
        </p>
      </section>

      {/* ── Tricky addresses ────────────────────────────────────────────── */}
      <section aria-labelledby="tricky" className={`${WHITE} ${BAND}`}>
        <SectionHead id="tricky" title="What to type for a tricky address" />
        <dl className="mx-auto mt-10 grid max-w-4xl gap-x-10 gap-y-7 sm:grid-cols-2">
          {[
            ['Apartment or gated community', 'Building, unit number and gate code in the delivery instructions box, plus which entrance if it is not the obvious one.'],
            ['Hotel', 'The hotel’s street address and your room number, and plan to meet the driver in the lobby.'],
            ['Office or business park', 'Company name and floor, and the name of one person to ask for. Check reception is open if it is after hours.'],
            ['New street', 'If the site cannot find it, use the nearest established address with a note, or drop a pin with Pinpoint Delivery.'],
          ].map(([t, d]) => (
            <div key={t} className="border-l-4 border-brand pl-5">
              <dt className={`text-[16.5px] font-bold ${INK}`}>{t}</dt>
              <dd className={`mt-1.5 text-[15px] leading-[1.7] ${BODY}`}>{d}</dd>
            </div>
          ))}
        </dl>
      </section>

      <FaqAccordion id="faq" title="Store locator questions" faqs={FAQS} tone="gray" />
      <section className={`${GRAY} px-4 pb-20`}>
        <p className={`mx-auto max-w-3xl text-[13.5px] leading-relaxed ${MUTED}`}>
          Sources: store counts from {BRAND.name} fiscal 2025 results; Hotspots and Pinpoint Delivery from{' '}
          <a href="https://www.marketingdive.com/news/dominos-pizza-pinpoint-delivery-QSR-marketing/653011/" rel="noopener" className="underline">Marketing Dive</a>{' '}
          and <a href="https://media.dominos.com/stories/dominos-pinpoint-delivery-story/" rel="noopener" className="underline">{BRAND.name} newsroom</a>;
          Carside from {BRAND.name} newsroom; store hours from our sample of store pages. We do not operate a store
          finder and are not affiliated with {BRAND.name}.
        </p>
      </section>
    </MontserratScope>
  );
}
