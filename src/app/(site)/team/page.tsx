import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import {
  BAND,
  BODY,
  EDGE,
  FaqGrid,
  GRAY,
  INK,
  LINK,
  MUTED,
  MontserratScope,
  SectionHead,
  WHITE,
} from '@/components/menu-pages/ui';
import { generatePageSEO, absoluteUrl } from '@/lib/seo-config';
import { breadcrumbSchema, faqSchema } from '@/lib/seo/schema';
import { authors } from '@/data/authors';
import { getAllPosts, getPostsByAuthor } from '@/lib/content';
import { PAGE_DATES } from '@/lib/page-dates';
import { BRAND, CONTACT_EMAIL, SITE_NAME, SITE_URL } from '@/lib/site-config';
import { N as STORE_PAGES } from '@/lib/store-hours';
import { formatLongDate, toIsoDate } from '@/lib/utils/date';
import verified from '../../../../data/verified-prices-2026-10-25.json';

/** Day this page's content last really changed. Update it with the content. */
const PAGE_UPDATED = PAGE_DATES['/team'];

const CRUMBS = [
  { name: 'Home', path: '/' },
  { name: 'Our Team', path: '/team' },
];

/* Everything below is counted from the site's own data at build time. */
const POSTS = getAllPosts();
const SOURCES = new Set<string>();
const SOURCE_SITES = new Set<string>();
let WORDS = 0;
for (const p of POSTS) {
  for (const m of p.content.matchAll(/href="(https?:\/\/[^"]+)"/g)) {
    SOURCES.add(m[1]);
    SOURCE_SITES.add(new URL(m[1]).hostname.replace(/^www\./, ''));
  }
  WORDS += p.content.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
}
const CART_ITEMS = verified.items.length;

const initials = (name: string) =>
  name
    .split(' ')
    .map((w) => w[0])
    .join('');

/**
 * Changes made after a published page turned out to be wrong or out of date.
 * Add a row whenever a correction goes live; never remove one.
 */
const CORRECTIONS = [
  {
    date: '2026-12-17',
    page: 'Mix & Match guide',
    href: '/posts/mix-and-match-deal-explained',
    was: 'Said Bread Bites cost a dollar more inside Mix & Match than off the menu.',
    now: 'The deal order is the 32-piece, per Domino’s September 2025 release. It saves about $4.99 against two orders of 16.',
  },
  {
    date: '2026-12-17',
    page: 'Deals guide',
    href: '/posts/best-pizza-deals-this-month',
    was: 'Said no national sale had been announced after October 11, 2026.',
    now: 'Domino’s ran 50% off online from November 30 to December 9. Added, and the sale count updated.',
  },
  {
    date: '2026-12-01',
    page: 'Pizza Tracker guide',
    href: '/posts/pizza-tracker-and-order-status-explained',
    was: 'Described five Tracker stages, including a quality check.',
    now: 'Domino’s cut the Tracker to four stages in March 2026. Rewritten from the update.',
  },
  {
    date: '2026-12-01',
    page: 'Party ordering guide',
    href: '/posts/group-ordering-pizza-for-a-party',
    was: 'Said bread sides let a group order less pizza and save money.',
    now: 'Cart prices show the opposite: on the carryout deal pizza costs $3.44 per 1,000 calories, Bread Bites $7.13.',
  },
  {
    date: '2026-12-01',
    page: 'Sides and drinks page',
    href: '/drinks',
    was: 'Compared drink prices with supermarket prices we had not checked.',
    now: 'Removed. Drinks are now compared with each other per ounce, from the cart.',
  },
  {
    date: '2026-12-01',
    page: 'Delivery fee guide',
    href: '/posts/delivery-fee-vs-tip-what-goes-to-driver',
    was: 'Covered the same tipping question as a second guide.',
    now: 'Merged into one guide, rebuilt around driver pay: state cash wages from the Department of Labor and mileage court cases.',
  },
];

const FAQS = [
  {
    question: `Who writes ${SITE_NAME}?`,
    answer: `Two people: ${authors.map((a) => `${a.name} (${a.role})`).join(' and ')}. Every guide carries the name of the person responsible for it, and corrections go to both of us.`,
  },
  {
    question: `Does ${BRAND.name} pay for or review this site?`,
    answer: `No. We are not affiliated with ${BRAND.name}, no one there sees a page before it publishes, and nothing on the site is sponsored. The site is paid for by display advertising.`,
  },
  {
    question: 'Where do the prices come from?',
    answer: `${CART_ITEMS} items were copied from ${BRAND.name} carryout cart for one store in Columbus, Ohio, on ${formatLongDate(verified.checkedOn)}. Anything not in that check is labeled as an estimate or as reported by someone else.`,
  },
  {
    question: 'How do I report a mistake?',
    answer: `Use the contact page or email ${CONTACT_EMAIL} with the page and the figure. If we were wrong, we fix the page and add the change to the corrections list on this page.`,
  },
];

export const metadata: Metadata = generatePageSEO({
  title: 'Our Team: Who Is Behind Each Guide',
  description: `The two people behind ${SITE_NAME}, the guides each is responsible for, how the numbers are sourced, and the corrections we have made.`,
  path: '/team',
  keywords: ['slice and save team', 'dominos menu guide authors', 'editorial team', 'corrections policy'],
});

/** Person entries so search engines can connect articles to real authors. */
function peopleSchema() {
  return authors.map((a) => ({
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${SITE_URL}/team#${a.slug}`,
    name: a.name,
    jobTitle: a.role,
    description: a.credentials,
    image: absoluteUrl(a.avatar),
    url: absoluteUrl(`/team#${a.slug}`),
    worksFor: { '@id': `${SITE_URL}/#organization` },
  }));
}

export default function TeamPage() {
  const stats = [
    { n: String(POSTS.length), label: 'guides, each with a named author' },
    { n: String(CART_ITEMS), label: `prices copied from one ${BRAND.name} cart` },
    { n: String(STORE_PAGES), label: 'store pages read for opening hours' },
    { n: String(SOURCES.size), label: `outside sources linked, from ${SOURCE_SITES.size} sites` },
  ];

  return (
    <MontserratScope className="-mb-20">
      <JsonLd data={[breadcrumbSchema(CRUMBS), faqSchema(FAQS), ...peopleSchema()]} />
      <div className={GRAY}>
        <div className="mx-auto max-w-5xl px-4">
          <Breadcrumbs crumbs={CRUMBS} />
        </div>
      </div>

      {/* ── Hero: two people, two tiles ─────────────────────────────────── */}
      <header className="bg-navy-dark px-4 pb-16 pt-6 text-white sm:pb-20">
        <div className="mx-auto max-w-5xl">
          <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-white/70">Our team</p>
          <h1 className="mt-3 max-w-3xl text-[2.3rem] font-extrabold uppercase leading-[1.05] tracking-[0.01em] sm:text-[3.2rem]">
            Two people, {POSTS.length} guides, every figure shown
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] leading-[1.75] text-white/90">
            {SITE_NAME} is run by two people, and both names are on the site. This page lists the
            guides each of us is responsible for, how the numbers in them are sourced, and what we
            have had to correct.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {authors.map((a) => (
              <a key={a.slug} href={`#${a.slug}`} className="group flex items-center gap-5 bg-white p-5 text-left transition hover:bg-navy-soft">
                <span className="grid h-16 w-16 shrink-0 place-items-center bg-brand text-[1.4rem] font-extrabold text-white">
                  {initials(a.name)}
                </span>
                <span>
                  <span className={`block text-[19px] font-extrabold ${INK}`}>{a.name}</span>
                  <span className="mt-0.5 block text-[13px] font-bold uppercase tracking-[0.08em] text-navy-dark">{a.role}</span>
                  <span className={`mt-1 block text-[13.5px] ${MUTED}`}>
                    {getPostsByAuthor(a.slug).length} guides
                  </span>
                </span>
              </a>
            ))}
          </div>
          <p className="mt-8 text-[13.5px] text-white/70">
            Updated <time dateTime={toIsoDate(PAGE_UPDATED)}>{formatLongDate(PAGE_UPDATED)}</time>
          </p>
        </div>
      </header>

      {/* ── The work, counted ───────────────────────────────────────────── */}
      <section aria-label="The work behind the guides" className={`${WHITE} border-b border-[#E5E7EB] px-4 py-12`}>
        <dl className="mx-auto grid max-w-5xl grid-cols-2 gap-px bg-[#E5E7EB] lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className={`${WHITE} p-5`}>
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <span className="block text-[2.3rem] font-extrabold leading-none tabular-nums text-brand">{s.n}</span>
                <span className={`mt-2 block text-[14px] leading-snug ${BODY}`}>{s.label}</span>
              </dd>
            </div>
          ))}
        </dl>
        <p className={`mx-auto mt-5 max-w-5xl text-[13.5px] ${MUTED}`}>
          Counted from the site itself: about {Math.round(WORDS / 100) * 100} words across the guides,
          plus the menu, deals and hours pages. The store pages were read on{' '}
          {formatLongDate('2026-11-30')}; the cart on {formatLongDate(verified.checkedOn)}.
        </p>
      </section>

      {/* ── Each person, with everything they have written ─────────────── */}
      {authors.map((a, i) => {
        const written = getPostsByAuthor(a.slug).sort((x, y) => x.title.localeCompare(y.title));
        return (
          <section
            key={a.slug}
            id={a.slug}
            aria-labelledby={`${a.slug}-h`}
            className={`${i % 2 ? WHITE : GRAY} ${BAND} scroll-mt-28`}
          >
            <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1fr_1.15fr]">
              <div>
                <span className="block h-1 w-12 bg-brand" aria-hidden="true" />
                <h2 id={`${a.slug}-h`} className={`mt-4 text-[1.8rem] font-extrabold leading-tight ${INK} sm:text-[2.1rem]`}>
                  {a.name}
                </h2>
                <p className="mt-1 text-[13px] font-bold uppercase tracking-[0.1em] text-navy-dark">{a.role}</p>
                <p className={`mt-5 text-[16px] leading-[1.75] ${BODY}`}>{a.bio}</p>
                <p className={`mt-4 border-l-4 border-navy pl-4 text-[15.5px] leading-[1.75] ${BODY}`}>{a.credentials}</p>
              </div>
              <div>
                <p className={`text-[13px] font-bold uppercase tracking-[0.08em] ${INK}`}>
                  {a.name.split(' ')[0]}’s guides ({written.length})
                </p>
                <ol className={`mt-4 ${EDGE} ${WHITE} divide-y divide-[#E5E7EB]`}>
                  {written.map((p, n) => (
                    <li key={p.slug} className="grid grid-cols-[2rem_1fr] gap-3 px-4 py-3">
                      <span className="text-[14px] font-extrabold tabular-nums text-brand">{String(n + 1).padStart(2, '0')}</span>
                      <span>
                        <Link href={`/posts/${p.slug}`} className="text-[15px] font-semibold leading-snug text-navy-dark hover:text-brand hover:underline">
                          {p.title}
                        </Link>
                        <span className={`mt-0.5 block text-[12.5px] ${MUTED}`}>
                          {p.category} · updated <time dateTime={p.dateModified}>{formatLongDate(p.dateModified)}</time>
                        </span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>
        );
      })}

      {/* ── How a guide is checked ──────────────────────────────────────── */}
      <section aria-labelledby="process" className={`${GRAY} ${BAND}`}>
        <SectionHead id="process" title="How a guide gets checked" sub="The same five steps for every page, from a price list to a guide." />
        <ol className="mx-auto mt-10 grid max-w-5xl gap-px bg-[#E5E7EB] sm:grid-cols-2 lg:grid-cols-5">
          {[
            ['Start from one question', 'Something a person ordering would actually ask: is carryout really cheaper, what does a topping add, when does my store close.'],
            ['Find a number that answers it', `${BRAND.name} own cart, its Nutrition Guide, its store pages and company filings come first. News reports and deal sites come second, and are named as such.`],
            ['Show the working', 'The sum goes on the page, so a reader can redo it with their own store’s prices. A figure we could not check is labeled as an estimate.'],
            ['Go back to the source', 'Figures are compared with the cart, guide or filing they came from, and a claim we cannot source comes out.'],
            ['Date it, and come back', 'Each page shows when it last changed. When the facts move, as the Tracker did in March 2026, the page is rewritten, not patched.'],
          ].map(([t, d], n) => (
            <li key={t} className={`${WHITE} p-5`}>
              <span className="text-[1.7rem] font-extrabold leading-none tabular-nums text-navy">{n + 1}</span>
              <p className={`mt-3 text-[16px] font-bold leading-snug ${INK}`}>{t}</p>
              <p className={`mt-2 text-[14.5px] leading-[1.7] ${BODY}`}>{d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Corrections ─────────────────────────────────────────────────── */}
      <section aria-labelledby="corrections" className={`${WHITE} ${BAND}`}>
        <SectionHead
          id="corrections"
          align="left"
          title="What we got wrong, and fixed"
          sub="Pages we changed after finding a mistake or an out-of-date fact. We add to this list; we do not delete from it."
        />
        <div className="table-scroll mx-auto mt-8 max-w-5xl">
          <table className={`w-full min-w-[42rem] ${EDGE} text-left text-[14.5px]`}>
            <thead className={`${GRAY} text-[12px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr>
                <th scope="col" className="px-4 py-3">Date</th>
                <th scope="col" className="px-4 py-3">Page</th>
                <th scope="col" className="px-4 py-3">What it said</th>
                <th scope="col" className="px-4 py-3">What we changed</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {CORRECTIONS.map((c) => (
                <tr key={c.page}>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums">{formatLongDate(c.date)}</td>
                  <th scope="row" className="px-4 py-3 font-semibold">
                    <Link href={c.href} className="text-navy-dark hover:text-brand hover:underline">{c.page}</Link>
                  </th>
                  <td className="px-4 py-3">{c.was}</td>
                  <td className="px-4 py-3">{c.now}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mx-auto mt-6 max-w-5xl text-[16px] leading-[1.75] ${BODY}`}>
          Found something wrong? Tell us on the <Link href="/contact" className={LINK}>contact page</Link> or at{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className={LINK}>{CONTACT_EMAIL}</a>, with the page and the figure. How the
          site is run and paid for is on our <Link href="/about" className={LINK}>about page</Link>, and the limits of what
          we publish are in the <Link href="/disclaimer" className={LINK}>disclaimer</Link>.
        </p>
      </section>

      {/* ── What we will and will not do ─────────────────────────────────── */}
      <section aria-labelledby="rules" className={`bg-navy-soft ${BAND}`}>
        <SectionHead id="rules" title="Our rules" />
        <div className="mx-auto mt-10 grid max-w-4xl gap-px bg-[#C9E6F7] sm:grid-cols-2">
          <div className={`${WHITE} p-6`}>
            <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-navy-dark">We do</p>
            <ul className={`mt-4 space-y-3 text-[15px] leading-[1.7] ${BODY}`}>
              <li>Put a name and a date on every guide.</li>
              <li>Link the source next to the figure it supports.</li>
              <li>Say when a price is from one store, and which store.</li>
              <li>Keep a public list of corrections.</li>
            </ul>
          </div>
          <div className={`${WHITE} p-6`}>
            <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-brand">We do not</p>
            <ul className={`mt-4 space-y-3 text-[15px] leading-[1.7] ${BODY}`}>
              <li>Speak for {BRAND.name}, take orders or handle complaints about one.</li>
              <li>Accept payment for coverage or run sponsored pages.</li>
              <li>Publish coupon codes we could not confirm.</li>
              <li>Present an estimate as a checked price.</li>
            </ul>
          </div>
        </div>
      </section>

      <FaqGrid id="faq" title="About the team" faqs={FAQS} />

      <div className={`${GRAY} px-4 pb-24`} />
    </MontserratScope>
  );
}
