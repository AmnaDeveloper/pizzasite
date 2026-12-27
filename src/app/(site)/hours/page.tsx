import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CalendarDays, Clock, Phone, Search, Store } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import AdSlot from '@/components/AdSlot';
import HoursFinder from '@/components/HoursFinder';
import {
  BAND,
  BODY,
  CtaBand,
  EDGE,
  FaqList,
  GRAY,
  HeroLeft,
  INK,
  LINK,
  MUTED,
  MontserratScope,
  NotChecked,
  SectionHead,
  SourceTable,
  WHITE,
} from '@/components/menu-pages/ui';
import { absoluteUrl, generatePageSEO } from '@/lib/seo-config';
import { breadcrumbSchema, faqSchema } from '@/lib/seo/schema';
import { authors } from '@/data/authors';
import { BRAND, SITE_URL } from '@/lib/site-config';
import { PAGE_DATES } from '@/lib/page-dates';
import { formatLongDate } from '@/lib/utils/date';
import {
  BY_DAY,
  EARLIEST_MON,
  FRI_EXTRA,
  FRI_LATER,
  H24,
  LATEST_SAT,
  N,
  OPEN_AT_MEDIAN,
  OPEN_EARLIEST,
  OPEN_MEDIAN,
  OPEN_SECOND,
  SAMPLE,
  SAME_OPEN_ALL_WEEK,
  STATE_COUNT,
  STORES,
  SUN_EARLIER,
  THU_LATER,
  WEEKLY_HOURS,
  clock,
  closeShares,
  dayStats,
} from '@/lib/store-hours';

/** Day this page's content last really changed. Update it with the content. */
const PAGE_UPDATED = PAGE_DATES['/hours'];
const CHECKED = formatLongDate(SAMPLE.checkedOn);

const closing = (span: [number, number] | null) =>
  !span ? 'Closed' : span[1] - span[0] >= 1439 ? 'Open 24 hours' : clock(span[1]);
const FINDER_ROWS = STORES.map((s) => ({
  state: s.state,
  city: s.city,
  url: s.url,
  mon: closing(s.days.monday),
  fri: closing(s.days.friday),
  sat: closing(s.days.saturday),
  sun: closing(s.days.sunday),
}));

const CRUMBS = [
  { name: 'Home', path: '/' },
  { name: 'Opening Hours', path: '/hours' },
];

const MON = dayStats('monday');
const FRI = dayStats('friday');
const SAT = dayStats('saturday');
const SUN = dayStats('sunday');

/** States that appear on both the latest-Saturday and earliest-Monday lists. */
const BOTH_ENDS = [...new Set(LATEST_SAT.map((s) => s.state))].filter((st) => EARLIEST_MON.some((e) => e.state === st));

const SHARE_DAYS = [
  { day: 'monday' as const, label: 'Monday' },
  { day: 'friday' as const, label: 'Friday' },
  { day: 'saturday' as const, label: 'Saturday' },
  { day: 'sunday' as const, label: 'Sunday' },
];

/** A suggested latest order time for each common closing time (our rule, not a Domino's policy). */
const CUTOFFS = [
  { close: 1320, carry: 1290, deliver: 1275 },
  { close: 1380, carry: 1350, deliver: 1335 },
  { close: 1440, carry: 1410, deliver: 1395 },
  { close: 1500, carry: 1470, deliver: 1455 },
  { close: 1560, carry: 1530, deliver: 1515 },
];

/* ── Holidays and big nights, 2026 to 2027 ──────────────────────────────── */
const HOLIDAYS = [
  {
    date: 'Thu, Dec 24, 2026',
    name: 'Christmas Eve',
    status: 'Usually open, may close early',
    body: 'Also a Thursday. Expect normal opening and an early close at some stores. Order before dinner.',
  },
  {
    date: 'Fri, Dec 25, 2026',
    name: 'Christmas Day',
    status: 'Assume closed until your store confirms',
    body: `${BRAND.name} has told reporters stores are not required to open on Christmas Day. Each owner decides.`,
  },
  {
    date: 'Thu, Dec 31, 2026',
    name: 'New Year’s Eve',
    status: 'Usually open, very busy',
    body: 'A Thursday this year, and almost every store we checked keeps weeknight hours on Thursday, typically closing at midnight. Order well before the countdown.',
  },
  {
    date: 'Fri, Jan 1, 2027',
    name: 'New Year’s Day',
    status: 'Usually open',
    body: 'Some stores open late after New Year’s Eve. Check before you plan lunch around it.',
  },
  {
    date: 'Early February 2027',
    name: 'Super Bowl Sunday',
    status: 'Open, one of the five busiest delivery days',
    body: `${BRAND.name} says it sells about 2.4 million pizzas on game day, around 40% more than a normal Sunday.`,
  },
  {
    date: 'Thu, Nov 26, 2026 (past)',
    name: 'Thanksgiving',
    status: 'Some stores open',
    body: `A ${BRAND.name} spokesman has said the stores that open on Thanksgiving are the ones that want to. Check next year too.`,
  },
];

const CHECK_STEPS = [
  {
    icon: Search,
    title: 'Use your store page, not a search listing',
    body: `Find your store page through ${BRAND.officialAppNote}. Map listings are often not updated for holidays or bad weather.`,
  },
  {
    icon: Store,
    title: 'Enter your full address',
    body: 'For delivery, the store matched to your address is the one whose hours count, and it may not be the nearest.',
  },
  {
    icon: Clock,
    title: 'Check delivery and carryout',
    body: 'If delivery is greyed out while the store still shows as open, switch to carryout. The kitchen may still be taking pick-up orders.',
  },
  {
    icon: Phone,
    title: 'Call for anything that matters',
    body: 'For a party order, a holiday or a very late order, a two-minute call is the only answer that is sure to be current.',
  },
];

/* ── New Year's Eve: Thursday closing times from the sample ─────────────── */
const NYE_SHARES = closeShares('thursday');
const NYE_MAX = Math.max(...NYE_SHARES.map((b) => b.pct));
const NYD_FRI = dayStats('friday');

const FAQS = [
  {
    question: `What time should I order ${BRAND.name} on New Year’s Eve?`,
    answer: `December 31, 2026 is a Thursday, and on a normal Thursday ${NYE_SHARES.find((b) => b.label === 'Midnight')?.pct}% of the stores we sampled close at midnight. With our usual margin of 45 minutes for delivery, that means ordering by about 11:15pm, and earlier is safer on one of ${BRAND.name}’s busiest nights. Check your store’s hours for the 31st itself, since owners can change them.`,
  },
  {
    question: `What time does ${BRAND.name} open?`,
    answer: `Most stores open at ${clock(OPEN_MEDIAN)} or ${clock(OPEN_SECOND.time)}. In our sample of ${N} stores, ${OPEN_AT_MEDIAN}% opened at ${clock(OPEN_MEDIAN)}, ${OPEN_SECOND.pct}% at ${clock(OPEN_SECOND.time)}, and the earliest at ${clock(OPEN_EARLIEST)}. ${SAME_OPEN_ALL_WEEK}% of stores open at the same time every day of the week.`,
  },
  {
    question: `What time does ${BRAND.name} close?`,
    answer: `On a Monday the typical store closes at ${clock(MON.close)}. On Friday and Saturday it is ${clock(SAT.close)}, and ${SAT.pastMidnight}% of stores stay open past midnight on Saturday. These are posted hours from ${N} store pages we read on ${CHECKED}.`,
  },
  {
    question: `Is ${BRAND.name} open late on weekends?`,
    answer: `Yes, at most stores. ${FRI_LATER}% of the stores we checked close later on Friday than on Monday, typically by ${FRI_EXTRA} minutes. The latest Saturday close in our sample was ${clock(SAT.latest)}.`,
  },
  {
    question: `Is ${BRAND.name} open 24 hours?`,
    answer: H24
      ? `Rarely. ${H24} of the ${N} stores we checked listed 24-hour opening on at least one day.`
      : `We found none. Not one of the ${N} store pages we checked listed 24-hour opening, and the latest close was ${clock(SAT.latest)} on a Saturday.`,
  },
  {
    question: `Does ${BRAND.name} close earlier on Sunday?`,
    answer: `Often. ${SUN_EARLIER}% of the stores we checked close earlier on Sunday than on Saturday. The typical Sunday close was ${clock(SUN.close)}.`,
  },
  {
    question: 'When should I order before closing time?',
    answer: 'We suggest ordering delivery at least 45 minutes before the posted close and carryout at least 30 minutes before. The order still has to be made, baked and driven out. Store pages show one set of hours, so a store can stop delivery before it shuts.',
  },
  {
    question: `Is ${BRAND.name} open on Christmas Day?`,
    answer: `Some stores are, many are not. ${BRAND.name} has said stores are not required to open on Christmas Day, so each owner decides. Plan on your store being closed until its page or a phone call says otherwise.`,
  },
  {
    question: `Are ${BRAND.name} hours the same everywhere?`,
    answer: `No. Most stores are franchises that set their own hours. In our sample, Monday closing times ran from ${clock(MON.earliest)} to ${clock(MON.latest)}, so two stores in one city can be hours apart.`,
  },
  {
    question: 'Why does Google show different hours from the store page?',
    answer: 'Search listings are updated separately and often miss one-off changes such as holidays, staff shortages or weather. When the two disagree, trust the store page or call.',
  },
];

export const metadata: Metadata = generatePageSEO({
  title: `${BRAND.name} Hours: What Time It Opens and Closes`,
  description: `We read the posted hours of ${N} ${BRAND.name} stores. Most open at ${clock(OPEN_MEDIAN)} and close at ${clock(MON.close)}, or ${clock(SAT.close)} on weekends. Holiday hours too.`,
  path: '/hours',
  image: '/images/posts/late-night-pizza-hours-guide.jpg',
  imageAlt: 'A woman eating pizza from an open box at her kitchen table late at night',
  keywords: [
    'dominos hours',
    'what time does dominos close',
    'what time does dominos open',
    'dominos hours today',
    'is dominos open 24 hours',
    'dominos christmas hours',
    'dominos sunday hours',
  ],
});

const TH = 'px-4 py-3 font-bold';
const THR = 'px-3 py-3 text-right font-bold';

export default function HoursPage() {
  const url = absoluteUrl('/hours');
  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: `${BRAND.name} hours: when stores open and close`,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    dateModified: PAGE_UPDATED,
    inLanguage: 'en-US',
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

      <HeroLeft
        label={`${N} stores checked`}
        title={`${BRAND.name} hours, day by day`}
        updated={PAGE_UPDATED}
        intro={
          <>
            Every store sets its own hours, so we read the posted hours of {N} randomly chosen stores in {STATE_COUNT}{' '}
            states. Here is when they really open and close, and what changes on holidays.
          </>
        }
        strip={
          <ul className="grid grid-cols-7 border border-[#E5E7EB] text-center" aria-label="Typical closing time by day">
            {BY_DAY.map((d) => (
              <li key={d.day} className={`border-l border-[#E5E7EB] first:border-l-0 ${d.day === 'friday' || d.day === 'saturday' ? 'bg-navy text-white' : 'bg-[#F9FAFB] text-[#111827]'}`}>
                <span className="block border-b border-[#E5E7EB]/60 py-2 text-[11px] font-bold uppercase tracking-[0.08em]">{d.label.slice(0, 3)}</span>
                <span className="block py-3 font-heading text-[13px] font-extrabold sm:text-[16px]">{clock(d.close)}</span>
              </li>
            ))}
          </ul>
        }
      />

      {/* ── Short answer ───────────────────────────────────────────────── */}
      <section aria-labelledby="answer" className={`${WHITE} ${BAND}`}>
        <SectionHead align="left" id="answer" title="The short answer" sub={`Typical posted hours across our sample, read on ${CHECKED}.`} />
        <div className="mx-auto mt-10 grid max-w-5xl gap-8 lg:grid-cols-[1.2fr_1fr]">
          <p className={`text-[19px] leading-[1.7] ${INK}`}>
            Most {BRAND.name} stores open at <strong className="text-brand">{clock(OPEN_MEDIAN)}</strong> and close at{' '}
            <strong className="text-brand">{clock(MON.close)}</strong> from Sunday to Thursday, then stay open an hour later,
            to <strong className="text-brand">{clock(SAT.close)}</strong>, on Friday and Saturday. A typical store is open
            about {Math.round(WEEKLY_HOURS)} hours a week.{' '}
            {H24 ? `${H24} stores in our sample list 24-hour opening.` : 'None of the stores we checked is open 24 hours.'} Your
            own store can differ by an hour or more, so check its page before a late order.
          </p>
          <dl className={`divide-y divide-[#E5E7EB] ${EDGE} text-[14.5px]`}>
            {[
              { k: `Open at ${clock(OPEN_MEDIAN)}`, v: `${OPEN_AT_MEDIAN}% of stores` },
              { k: `Open at ${clock(OPEN_SECOND.time)}`, v: `${OPEN_SECOND.pct}% of stores` },
              { k: 'Open past midnight on Saturday', v: `${SAT.pastMidnight}%` },
              { k: 'Open past midnight on a Monday', v: `${MON.pastMidnight}%` },
              { k: 'Latest Saturday close', v: clock(SAT.latest) },
            ].map((r) => (
              <div key={r.k} className="flex items-baseline justify-between gap-4 px-5 py-3.5">
                <dt className={BODY}>{r.k}</dt>
                <dd className="font-heading font-extrabold text-brand">{r.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ── Day by day ─────────────────────────────────────────────────── */}
      <section aria-labelledby="days" className={`${GRAY} ${BAND}`}>
        <SectionHead
          align="left"
          id="days"
          title="Opening hours, day by day"
          sub="The middle store on each day: half open earlier or close later, half the other way."
        />
        <div className={`relative mx-auto mt-10 max-w-4xl overflow-x-auto ${EDGE} ${WHITE}`}>
          <table className="w-full min-w-[34rem] text-left text-[14.5px]">
            <caption className="sr-only">Typical {BRAND.name} opening and closing times by day of the week</caption>
            <thead className="bg-navy text-[12px] uppercase tracking-[0.06em] text-white">
              <tr>
                <th scope="col" className={TH}>Day</th>
                <th scope="col" className={THR}>Opens</th>
                <th scope="col" className={THR}>Closes</th>
                <th scope="col" className={THR}>Open past midnight</th>
                <th scope="col" className={THR}>Latest close</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {BY_DAY.map((d) => {
                const weekend = d.day === 'friday' || d.day === 'saturday';
                return (
                  <tr key={d.day} className={weekend ? 'bg-navy-soft' : ''}>
                    <th scope="row" className={`px-4 py-3 font-bold ${INK}`}>{d.label}</th>
                    <td className="px-3 py-3 text-right tabular-nums">{clock(d.open)}</td>
                    <td className={`px-3 py-3 text-right font-extrabold tabular-nums ${INK}`}>{clock(d.close)}</td>
                    <td className="px-3 py-3 text-right font-bold tabular-nums text-brand">{d.pastMidnight}%</td>
                    <td className="px-3 py-3 text-right tabular-nums">{clock(d.latest)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className={`mx-auto mt-6 max-w-3xl space-y-4 text-[15.5px] leading-[1.75] ${BODY}`}>
          <p>
            {FRI_LATER}% of stores close later on Friday than on Monday, typically by {FRI_EXTRA} minutes.{' '}
            {THU_LATER < 25
              ? `Thursday is still a weekday at most stores: only ${THU_LATER}% stay open later than on Wednesday.`
              : `Thursday is a half-step: ${THU_LATER}% of stores stay open later than on Wednesday.`}{' '}
            Sunday goes back to weeknight hours, with {SUN_EARLIER}% of stores closing earlier than on Saturday.
          </p>
          <p>
            Opening time barely moves. {SAME_OPEN_ALL_WEEK}% of stores open at the same time all seven days, so if your
            store opens at {clock(OPEN_MEDIAN)} on Monday, it almost certainly does on Saturday too.
          </p>
        </div>
      </section>

      {/* ── Closing time spread ────────────────────────────────────────── */}
      <section aria-labelledby="spread" className={`${WHITE} ${BAND}`}>
        <SectionHead
          align="left"
          id="spread"
          title="How late stores stay open"
          sub="The share of stores closing at each hour, on two weeknights and the two weekend nights."
        />
        <div className="mx-auto mt-10 grid max-w-5xl gap-5 md:grid-cols-2">
          {SHARE_DAYS.map((sd) => {
            const shares = closeShares(sd.day);
            return (
              <div key={sd.day} className={`${EDGE} ${GRAY} p-5`}>
                <h3 className={`text-[15px] font-extrabold uppercase tracking-[0.04em] ${INK}`}>{sd.label}</h3>
                <ul className="mt-4 space-y-2.5">
                  {shares.map((s) => (
                    <li key={s.label} className="grid grid-cols-[7.5rem_1fr_2.75rem] items-center gap-3 text-[13.5px]">
                      <span className={BODY}>{s.label}</span>
                      <span className="h-3 bg-[#E5E7EB]" aria-hidden="true">
                        <span className="block h-full bg-navy" style={{ width: `${s.pct}%` }} />
                      </span>
                      <span className={`text-right font-bold tabular-nums ${INK}`}>{s.pct}%</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
        <p className={`mx-auto mt-6 max-w-5xl text-[15.5px] leading-[1.75] ${BODY}`}>
          Midnight is the most common Monday close. By Saturday the 1am column has grown and a few stores run to{' '}
          {clock(SAT.latest)}. If you are ordering after 11pm on a weeknight, check first.
        </p>
      </section>

      {/* ── Look up a state ─────────────────────────────────────────────── */}
      <section aria-labelledby="states" className={`bg-navy-soft ${BAND}`}>
        <SectionHead
          align="left"
          id="states"
          title="Closing times in your state"
          sub={`Pick a state to see every store we read there. ${N} stores is a sample, not the full list, so follow the link to check your own.`}
        />
        <HoursFinder rows={FINDER_ROWS} />
      </section>

      {/* ── Latest and earliest ────────────────────────────────────────── */}
      <section aria-labelledby="extremes" className={`${GRAY} ${BAND}`}>
        <SectionHead
          align="left"
          id="extremes"
          title="The latest and earliest stores we found"
          sub={`Monday closing times in our sample ran from ${clock(MON.earliest)} to ${clock(MON.latest)}. These stores sit at the two ends.`}
        />
        <div className="mx-auto mt-10 grid max-w-4xl gap-5 md:grid-cols-2">
          {[
            { title: 'Latest on Saturday', list: LATEST_SAT, day: 'saturday' as const, accent: true },
            { title: 'Earliest on Monday', list: EARLIEST_MON, day: 'monday' as const, accent: false },
          ].map((block) => (
            <div key={block.title} className={`${EDGE} ${WHITE} ${block.accent ? 'border-t-4 border-t-brand' : ''}`}>
              <h3 className={`border-b border-[#E5E7EB] px-5 py-4 text-[15px] font-extrabold uppercase tracking-[0.04em] ${INK}`}>
                {block.title}
              </h3>
              <ul className="divide-y divide-[#E5E7EB]">
                {block.list.map((s) => (
                  <li key={s.url} className="flex items-baseline justify-between gap-3 px-5 py-3 text-[14.5px]">
                    <span className={BODY}>
                      {s.city}, {s.state}
                    </span>
                    <span className="shrink-0 font-extrabold tabular-nums text-brand">
                      {block.day === 'saturday' ? 'until ' : 'closes '}
                      {clock(s.days[block.day]![1])}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className={`mx-auto mt-6 max-w-5xl text-[15.5px] leading-[1.75] ${BODY}`}>
          {BOTH_ENDS.length
            ? `${BOTH_ENDS.join(' and ')} ${BOTH_ENDS.length === 1 ? 'appears' : 'appear'} on both lists, so the state you live in says little about your store’s hours. Check your own store.`
            : 'Late and early stores are spread across the country, so the state you live in says little about your store’s hours. Check your own store.'}
        </p>
      </section>

      {/* ── Last order ─────────────────────────────────────────────────── */}
      <section aria-labelledby="last-order" className={`${WHITE} ${BAND}`}>
        <SectionHead
          align="left"
          id="last-order"
          title="Closing time is not last-order time"
          sub="The pizza still has to be made, baked and, for delivery, driven out. These are the order times we suggest."
        />
        <div className={`relative mx-auto mt-10 max-w-3xl overflow-x-auto ${EDGE} ${WHITE}`}>
          <table className="w-full min-w-[28rem] text-left text-[14.5px]">
            <caption className="sr-only">Suggested latest order time for each posted closing time</caption>
            <thead className="bg-navy text-[12px] uppercase tracking-[0.06em] text-white">
              <tr>
                <th scope="col" className={TH}>Store closes</th>
                <th scope="col" className={THR}>Order carryout by</th>
                <th scope="col" className={THR}>Order delivery by</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {CUTOFFS.map((c) => (
                <tr key={c.close}>
                  <th scope="row" className={`px-4 py-3 font-bold ${INK}`}>{clock(c.close)}</th>
                  <td className="px-3 py-3 text-right tabular-nums">{clock(c.carry)}</td>
                  <td className="px-3 py-3 text-right font-extrabold tabular-nums text-brand">{clock(c.deliver)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mx-auto mt-6 max-w-5xl text-[15.5px] leading-[1.75] ${BODY}`}>
          These margins are our suggestion, not a {BRAND.name} rule: 30 minutes for carryout and 45 for delivery. Store
          pages list one set of hours, so a store can stop delivery before it shuts. If delivery is greyed out, switch to
          carryout. Our{' '}
          <Link href="/posts/late-night-pizza-hours-guide" className={LINK}>
            late-night guide
          </Link>{' '}
          covers what to do once every store nearby has stopped.
        </p>
      </section>

      {/* ── Holidays ───────────────────────────────────────────────────── */}
      <section aria-labelledby="holidays" className={`${GRAY} ${BAND}`}>
        <SectionHead
          align="left"
          id="holidays"
          title="Holiday hours for the coming months"
          sub="Each owner decides holiday hours, so this is what to expect, not a schedule."
        />
        <ul className="mx-auto mt-10 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {HOLIDAYS.map((h) => (
            <li key={h.name} className={`flex flex-col ${EDGE} ${WHITE} p-5`}>
              <p className={`flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>
                <CalendarDays className="h-4 w-4 text-navy" aria-hidden="true" />
                {h.date}
              </p>
              <h3 className={`mt-2 text-[17px] font-extrabold uppercase ${INK}`}>{h.name}</h3>
              <p className="mt-1 text-[13.5px] font-bold text-brand">{h.status}</p>
              <p className={`mt-2 text-[14.5px] leading-relaxed ${BODY}`}>{h.body}</p>
            </li>
          ))}
        </ul>
        <p className={`mx-auto mt-6 max-w-5xl text-[15px] leading-relaxed ${BODY}`}>
          Store pages do show holiday changes when an owner enters them, which search listings often miss. For Christmas,
          see{' '}
          <Link href="/posts/dominos-christmas-availability" className={LINK}>
            our Christmas availability guide
          </Link>
          .
        </p>
        {/* ── New Year's Eve closing times (added December 2026) ────────── */}
        <div className={`mx-auto mt-12 max-w-5xl ${EDGE} ${WHITE} p-6 sm:p-8`}>
          <h3 className={`text-[18px] font-extrabold uppercase ${INK}`}>When stores close on New Year’s Eve</h3>
          <p className={`mt-2 text-[15px] leading-relaxed ${BODY}`}>
            December 31, 2026 is a Thursday. These are the normal Thursday closing times of the {N} stores in our sample, the
            starting point for any holiday change an owner makes.
          </p>
          <ul className="mt-6 space-y-3">
            {NYE_SHARES.map((b) => (
              <li key={b.label} className="grid grid-cols-[7.5rem_1fr_3rem] items-center gap-3 text-[14.5px]">
                <span className={`font-semibold ${INK}`}>{b.label}</span>
                <span className="h-5 bg-[#E5E7EB]">
                  <span className="block h-5 bg-navy" style={{ width: `${(b.pct / NYE_MAX) * 100}%` }} />
                </span>
                <span className={`text-right font-bold tabular-nums ${INK}`}>{b.pct}%</span>
              </li>
            ))}
          </ul>
          <p className={`mt-6 text-[15px] leading-relaxed ${BODY}`}>
            Using the margin we suggest for any night, 45 minutes before close for delivery and 30 for carryout, a midnight
            store needs your delivery order by about 11:15pm. {BRAND.name}’s{' '}
            <a href="https://media.dominos.com/assets/files/dominos-101-fun-facts.pdf" rel="noopener" className={LINK}>
              fact sheet
            </a>{' '}
            names New Year’s Eve as typically one of its three busiest days, so ordering earlier, or picking a later time when you
            order, is safer. On Friday, January 1, the normal opening time is {clock(NYD_FRI.open)}, but some owners open later
            after a late night. More on finding an open store that night is in our{' '}
            <Link href="/store-locator" className={LINK}>
              store locator guide
            </Link>
            .
          </p>
        </div>
      </section>

      <AdSlot slotId="hours-mid" className="bg-[#F9FAFB] py-4" />

      {/* ── Check your store ───────────────────────────────────────────── */}
      <section aria-labelledby="check" className={`${WHITE} ${BAND}`}>
        <SectionHead align="left" id="check" title="How to check your own store" />
        <ol className="mx-auto mt-10 grid max-w-5xl gap-4 sm:grid-cols-2">
          {CHECK_STEPS.map((s, i) => (
            <li key={s.title} className={`flex gap-4 ${EDGE} ${GRAY} p-5`}>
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
        <p className={`mx-auto mt-6 max-w-5xl text-[15px] leading-relaxed ${BODY}`}>
          Why the store your address is matched to may not be the closest one:{' '}
          <Link href="/delivery-near-me" className={LINK}>
            how delivery zones work
          </Link>
          .
        </p>
      </section>

      {/* ── Method and sources ─────────────────────────────────────────── */}
      <section aria-labelledby="method" className={`${GRAY} ${BAND}`}>
        <SectionHead
          align="left"
          id="method"
          title="How we got these hours"
          sub={`A random sample of ${N} store pages, read on ${CHECKED}.`}
        />
        <div className={`mx-auto mt-8 max-w-3xl space-y-4 text-[15.5px] leading-[1.75] ${BODY}`}>
          <p>
            {BRAND.name} store locator lists about {SAMPLE.pagesInSitemap.toLocaleString('en-US')} US store pages, close
            to the 7,186 US stores the company reported for 2025. We drew {N} of them at random and recorded the
            hours each page posts for every day of the week. The sample covers {STATE_COUNT} states.
          </p>
          <p>
            A sample this size puts each percentage on this page within about {Math.round(98 / Math.sqrt(N))} points of the
            figure for all stores, but it cannot tell you any single store’s hours. Posted hours are the store’s regular hours; holiday changes and early
            delivery cut-offs may not be included.
          </p>
        </div>
        <SourceTable
          rows={[
            { figure: 'Store pages sampled', value: String(N), source: 'Checked' },
            { figure: 'States covered', value: String(STATE_COUNT), source: 'Checked' },
            { figure: 'Typical opening time', value: clock(OPEN_MEDIAN), source: 'Checked' },
            { figure: 'Typical Monday close', value: clock(MON.close), source: 'Checked' },
            { figure: 'Typical Friday close', value: clock(FRI.close), source: 'Checked' },
            { figure: 'US stores, 2025', value: '7,186', source: 'Published' },
            { figure: 'Pizzas on Super Bowl Sunday', value: 'About 2.4 million', source: 'Published' },
            { figure: 'Christmas Day opening is optional', value: 'Spokesperson', source: 'Reported' },
          ]}
        />
        <p className={`mx-auto mt-5 max-w-3xl text-[14px] leading-relaxed ${MUTED}`}>
          Checked: posted hours on pizza.dominos.com store pages. Published: {BRAND.name} Q4 2025 earnings call and its{' '}
          <a
            href="https://media.dominos.com/stories/dominos-prepares-to-tackle-footballs-biggest-sunday-of-the-year/"
            className={LINK}
            rel="noopener"
            target="_blank"
          >
            game-day story
          </a>
          . Reported: {BRAND.name} spokespeople quoted by CBS News, Newsweek and Good Housekeeping.
        </p>
        <div className="mx-auto mt-10 max-w-3xl">
          <h3 className={`text-[16px] font-extrabold uppercase tracking-[0.03em] ${INK}`}>What we could not confirm</h3>
          <NotChecked
            items={[
              'Separate delivery hours. Store pages list one set of hours, and some stores stop delivery earlier.',
              'Holiday hours for 2026, which owners set close to the day.',
              'Whether hours change with the seasons at stores in college towns or resort areas.',
              'Any store’s hours after the day we checked. Owners can change them at any time.',
            ]}
          />
        </div>
      </section>

      <FaqList id="faq" title="Opening hours questions" faqs={FAQS} tone="white" />

      <section aria-labelledby="related" className={`${GRAY} ${BAND}`}>
        <SectionHead align="left" id="related" title="Keep reading" />
        <ul className="mx-auto mt-9 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: '/posts/late-night-pizza-hours-guide', title: 'Late-night ordering', text: 'What to do near closing time.' },
            { href: '/posts/dominos-christmas-availability', title: 'Christmas hours', text: 'What to expect on each day.' },
            { href: '/delivery-near-me', title: 'Delivery, costed', text: 'Fees, zones and the real cost.' },
            { href: '/posts/dominos-happy-hour', title: 'Happy hour', text: 'Does the time of day change the price?' },
          ].map((r) => (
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
