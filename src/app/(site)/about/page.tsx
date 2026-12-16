import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import {
  BAND,
  BODY,
  Byline,
  EDGE,
  FaqList,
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
import { authors } from '@/data/authors';
import { getAllMenuItems, getAllPosts } from '@/lib/content';
import { BRAND, CONTACT_EMAIL, NOT_AFFILIATED_DISCLAIMER, SITE_NAME } from '@/lib/site-config';
import { priceSourceSentence } from '@/lib/price-source';
import { PAGE_DATES } from '@/lib/page-dates';
import { N as STORE_PAGES } from '@/lib/store-hours';
import { formatLongDate } from '@/lib/utils/date';
import verified from '../../../../data/verified-prices-2026-10-25.json';

/** Day this page's content last really changed. Update it with the content. */
const PAGE_UPDATED = PAGE_DATES['/about'];

const CRUMBS = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
];

const POST_COUNT = getAllPosts().length;
const MENU_COUNT = getAllMenuItems().length;

/** The site's sections, each with the question it answers and one thing it found. */
const PARTS = [
  { href: '/menus-prices', name: 'Menu & prices', count: `${MENU_COUNT} item pages`, answers: 'What does each item cost, and what is in it?', found: `${verified.items.length} prices copied from a real cart, the rest labeled as estimates.` },
  { href: '/posts', name: 'Guides', count: `${POST_COUNT} guides`, answers: 'Which way of ordering the same food costs less?', found: 'Carryout saves at least $14.99 on one large pizza, before the drive.' },
  { href: '/coupons', name: 'Deals', count: '4 confirmed offers', answers: 'Which deals are real this month, and what does each save?', found: 'No percentage-off code we could stand behind, so we list none.' },
  { href: '/delivery-near-me', name: 'Delivery cost', count: 'Every fee level', answers: 'What does delivery add to a real order?', found: 'The deal lost by switching to delivery is the biggest part of the gap.' },
  { href: '/hours', name: 'Opening hours', count: `${STORE_PAGES} stores read`, answers: 'When do stores open and close, night by night?', found: 'Weeknights end at midnight at most stores; weekends an hour later.' },
  { href: '/rewards', name: 'Rewards', count: 'Every reward priced', answers: 'What is a Rewards point actually worth?', found: 'About 30¢ spent on Bread Bites, 14¢ on pasta.' },
  { href: '/drinks', name: 'Sides & drinks', count: '10 sides weighed', answers: 'Which side gives the most food for the money?', found: 'Stuffed Cheesy Bread: more protein per dollar than the wings.' },
];

/** What the site has done, in order. Dates are when the work went into the site. */
const TIMELINE = [
  ['2026-09-17', 'The site launches with menu pages and its first guides.'],
  ['2026-10-02', 'Menu item pages rebuilt; star ratings with no real reviews behind them removed.'],
  ['2026-10-25', `${verified.items.length} prices copied from ${BRAND.name} carryout cart for one Columbus, Ohio store.`],
  ['2026-11-13', 'Claims we had not tested taken out across the site.'],
  ['2026-11-27', `Every menu item page rebuilt around ${BRAND.name} Nutrition Guide.`],
  ['2026-11-30', `${STORE_PAGES} store pages read to work out real opening hours.`],
  ['2026-12-01', 'Every guide rewritten around its own data, and a public corrections list started.'],
  ['2026-12-17', 'Order and party calculators added, store hours searchable by state, overlapping guides merged.'],
];

const SOURCES = [
  {
    group: `From ${BRAND.name} itself`,
    items: [
      `The carryout cart, for prices (${formatLongDate(verified.checkedOn)})`,
      'The Nutrition Guide and allergen chart (September 2025)',
      `Store pages on pizza.dominos.com, for hours (${STORE_PAGES} read)`,
      'Company results, earnings calls and its newsroom',
    ],
  },
  {
    group: 'Government and research',
    items: [
      'IRS standard mileage rate, for the cost of a drive',
      'US Department of Labor, for tipped wages by state',
      'Pew Research Center, for how Americans tip',
    ],
  },
  {
    group: 'Press and deal trackers',
    items: [
      'Restaurant Dive, QSR Magazine, Nasdaq and others, for company news',
      'Deal roundups, for offers; marked as reported, not confirmed',
    ],
  },
];

const FAQS = [
  {
    question: `Are you connected to ${BRAND.name}?`,
    answer: `No. ${SITE_NAME} is independently owned. We have no commercial relationship with ${BRAND.name}, receive nothing from it, and nobody there sees a page before it goes live.`,
  },
  {
    question: 'How do you make money?',
    answer:
      'Display advertising served by Google. We run no affiliate links and get no commission on orders, so we earn nothing more if you spend more.',
  },
  {
    question: 'Where do your prices come from?',
    answer: priceSourceSentence(),
  },
  {
    question: 'Why only one store?',
    answer:
      'Because a price we copied ourselves is worth more than fifty we did not. One store tells you the shape of the menu: which size is better value, what a deal saves. Your own store sets its own prices, so the cart is always the final word.',
  },
  {
    question: 'What happens when you get something wrong?',
    answer: `We fix the page, change its date and add the change to the corrections list on our team page. Report mistakes to ${CONTACT_EMAIL}.`,
  },
];

export const metadata: Metadata = generatePageSEO({
  title: `About ${SITE_NAME}: What We Cover and How`,
  description: `What ${SITE_NAME} covers, where every number comes from, how the site is paid for, and how it has changed since it launched in September 2026.`,
  path: '/about',
  keywords: ['about slice and save', 'independent dominos guide', 'dominos price research'],
});

export default function AboutPage() {
  return (
    <MontserratScope className="-mb-20">
      <JsonLd data={[breadcrumbSchema(CRUMBS), faqSchema(FAQS)]} />
      <div className={WHITE}>
        <div className="mx-auto max-w-5xl px-4">
          <Breadcrumbs crumbs={CRUMBS} />
        </div>
      </div>

      {/* ── Hero: text left, photo right ─────────────────────────────────── */}
      <header className={`${WHITE} px-4 pb-14 pt-6`}>
        <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-brand">About us</p>
            <h1 className={`mt-3 text-[2.3rem] font-extrabold uppercase leading-[1.05] tracking-[0.01em] ${INK} sm:text-[3.1rem]`}>
              What a {BRAND.name} order really costs, worked out
            </h1>
            <p className={`mt-5 text-[17px] leading-[1.75] ${BODY}`}>
              {SITE_NAME} is a small independent guide to {BRAND.name} in the United States. Ordering is
              full of choices that change the total: carryout or delivery, deal tile or menu, one large or
              two mediums. We work out what each choice costs, from prices and figures we can show you, and
              put the sum on the page.
            </p>
            <div className="mt-6">
              <Byline updated={PAGE_UPDATED} />
            </div>
          </div>
          <div className="relative aspect-[4/3] w-full">
            <Image
              src="/images/home-hero.jpg"
              alt="Several pizzas with different toppings on a wooden table"
              fill
              priority
              sizes="(min-width: 1024px) 460px, 100vw"
              className="object-cover"
            />
            <span className="absolute -bottom-3 -left-3 hidden h-24 w-24 bg-brand lg:block" aria-hidden="true" />
          </div>
        </div>
      </header>

      {/* ── The site in seven parts ─────────────────────────────────────── */}
      <section aria-labelledby="parts" className={`${GRAY} ${BAND}`}>
        <SectionHead id="parts" title="What is on the site" sub="Seven sections. Each answers one question, and each found something worth knowing." />
        <ul className="mx-auto mt-10 grid max-w-5xl gap-px bg-[#E5E7EB] sm:grid-cols-2 lg:grid-cols-3">
          {PARTS.map((p, i) => (
            <li key={p.href} className={i === PARTS.length - 1 ? 'sm:col-span-2 lg:col-span-3' : ''}>
              <Link href={p.href} className={`group flex h-full flex-col ${WHITE} p-6 transition hover:bg-navy-soft`}>
                <span className="text-[12px] font-bold uppercase tracking-[0.08em] text-brand">{p.count}</span>
                <span className={`mt-2 text-[19px] font-extrabold ${INK} group-hover:text-navy-dark`}>{p.name}</span>
                <span className={`mt-2 text-[15px] leading-[1.6] ${BODY}`}>{p.answers}</span>
                <span className={`mt-4 border-t border-[#E5E7EB] pt-3 text-[14px] leading-[1.6] ${MUTED}`}>
                  <strong className={INK}>Found:</strong> {p.found}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ── Sources ─────────────────────────────────────────────────────── */}
      <section aria-labelledby="sources" className={`${WHITE} ${BAND}`}>
        <SectionHead id="sources" align="left" title="Where the numbers come from" sub="In order of how much we trust them." />
        <div className="mx-auto mt-9 grid max-w-5xl gap-8 md:grid-cols-3">
          {SOURCES.map((s, i) => (
            <div key={s.group} className="border-t-4 border-navy pt-5">
              <p className={`text-[13px] font-bold uppercase tracking-[0.08em] ${MUTED}`}>Tier {i + 1}</p>
              <p className={`mt-1 text-[18px] font-extrabold ${INK}`}>{s.group}</p>
              <ul className={`mt-4 space-y-2.5 text-[15px] leading-[1.6] ${BODY}`}>
                {s.items.map((t) => (
                  <li key={t} className="flex gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-brand" aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className={`mx-auto mt-10 max-w-5xl text-[16px] leading-[1.75] ${BODY}`}>
          Every figure on the site carries one of four labels, checked, published, reported or estimate, and
          the <Link href="/disclaimer" className={LINK}>disclaimer</Link> explains how far to trust each. Prices
          come from one store on purpose. {priceSourceSentence()}
        </p>
      </section>

      {/* ── Money ───────────────────────────────────────────────────────── */}
      <section aria-labelledby="money" className="bg-navy px-4 py-16 text-white sm:py-20">
        <div className="mx-auto max-w-5xl">
          <h2 id="money" className="text-[1.65rem] font-extrabold uppercase leading-tight tracking-[0.01em] sm:text-[2.1rem]">
            How the site is paid for
          </h2>
          <div className="mt-8 grid gap-px bg-white/25 md:grid-cols-3">
            {[
              ['What pays', 'Display ads served by Google. That is the whole income.'],
              ['What does not', 'No affiliate links, no commission on orders, no sponsored pages, nothing from Domino’s.'],
              ['Why it matters', 'We earn nothing more if your order is bigger, so we can say plainly when an item is poor value, like Bread Bites inside Mix & Match.'],
            ].map(([t, d]) => (
              <div key={t} className="bg-navy-dark p-6">
                <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-white/70">{t}</p>
                <p className="mt-3 text-[16px] leading-[1.7] text-white/95">{d}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-[14.5px] text-white/80">
            How the ads use cookies is in the{' '}
            <Link href="/cookies" className="font-semibold text-white underline underline-offset-2">cookie policy</Link>.
          </p>
        </div>
      </section>

      {/* ── Timeline ────────────────────────────────────────────────────── */}
      <section aria-labelledby="timeline" className={`${WHITE} ${BAND}`}>
        <SectionHead id="timeline" title="How the site has changed" sub="Including the things we got wrong." />
        <ol className="mx-auto mt-10 max-w-3xl border-l-2 border-navy pl-6">
          {TIMELINE.map(([d, t]) => (
            <li key={d} className="relative pb-7 last:pb-0">
              <span className="absolute -left-[31px] top-1.5 h-3 w-3 bg-brand" aria-hidden="true" />
              <time dateTime={d} className={`text-[13px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
                {formatLongDate(d)}
              </time>
              <p className={`mt-1 text-[16px] leading-[1.65] ${BODY}`}>{t}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── People ──────────────────────────────────────────────────────── */}
      <section aria-labelledby="people" className={`${GRAY} ${BAND}`}>
        <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-[1fr_1.4fr] md:items-center">
          <div>
            <SectionHead id="people" align="left" title="Who runs it" />
            <p className={`mt-4 text-[16px] leading-[1.75] ${BODY}`}>
              Two people: one writes each guide, the other checks every figure in it. Everything each has
              written, how a guide is checked, and the list of corrections are on the{' '}
              <Link href="/team" className={LINK}>team page</Link>.
            </p>
          </div>
          <ul className="grid gap-px bg-[#E5E7EB] sm:grid-cols-2">
            {authors.map((a) => (
              <li key={a.slug} className={`${WHITE} p-5`}>
                <p className={`text-[18px] font-extrabold ${INK}`}>{a.name}</p>
                <p className="mt-0.5 text-[12.5px] font-bold uppercase tracking-[0.08em] text-navy-dark">{a.role}</p>
                <p className={`mt-3 text-[14.5px] leading-[1.65] ${BODY}`}>{a.credentials}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FaqList id="faq" title="Questions about the site" faqs={FAQS} tone="white" />

      <section className={`${WHITE} px-4 pb-20`}>
        <dl className={`mx-auto grid max-w-3xl gap-px bg-[#E5E7EB] ${EDGE} sm:grid-cols-3`}>
          {[
            ['Publisher', SITE_NAME],
            ['Contact', CONTACT_EMAIL],
            ['Corrections', 'Same address, subject “Correction”'],
          ].map(([k, v]) => (
            <div key={k} className={`${WHITE} p-4`}>
              <dt className={`text-[12px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>{k}</dt>
              <dd className={`mt-1 break-words text-[14.5px] font-semibold ${INK}`}>{v}</dd>
            </div>
          ))}
        </dl>
        <p className={`mx-auto mt-6 max-w-3xl text-[13px] leading-relaxed ${MUTED}`}>{NOT_AFFILIATED_DISCLAIMER}</p>
      </section>
    </MontserratScope>
  );
}
