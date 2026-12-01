import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import ContactForm from '@/components/ContactForm';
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
import { BRAND, CONTACT_EMAIL, SITE_NAME } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';
import verified from '../../../../data/verified-prices-2026-10-25.json';

/** Day this page's content last really changed. Update it with the content. */
const PAGE_UPDATED = PAGE_DATES['/contact'];

const CRUMBS = [
  { name: 'Home', path: '/' },
  { name: 'Contact', path: '/contact' },
];

/** Where each kind of problem should go. Most of them are not us. */
const ROUTES = [
  {
    problem: 'An order is late, wrong or missing',
    who: 'The store that made it',
    how: 'The store’s details are on the Tracker page for your order. Only the store can remake or refund an order.',
    us: false,
  },
  {
    problem: 'Rewards points, an account or a refund',
    who: BRAND.name,
    how: `Through ${BRAND.name} own app or website. We cannot see or change any account.`,
    us: false,
  },
  {
    problem: 'A coupon code will not apply',
    who: 'Usually nobody: the store does not run it',
    how: 'Our coupon code guide lists the six reasons a code fails and what each looks like in the cart.',
    href: '/posts/pizza-coupon-codes-explained',
    us: false,
  },
  {
    problem: 'Is my store open right now?',
    who: 'Your store’s page',
    how: 'Enter your address on dominos.com. Our hours page shows the usual pattern across 297 stores.',
    href: '/hours',
    us: false,
  },
  {
    problem: 'A price or figure on this site looks wrong',
    who: SITE_NAME,
    how: 'Use the form below. This is the message we most want to get.',
    us: true,
  },
  {
    problem: 'A broken link, a typo, or a guide you disagree with',
    who: SITE_NAME,
    how: 'Use the form below, or email us.',
    us: true,
  },
];

const FAQS = [
  {
    question: 'Can you help with a problem with my pizza order?',
    answer: `No. We are not ${BRAND.name} and cannot see any order or account. The store that made the order is the only one that can fix it; its number is on the Tracker page.`,
  },
  {
    question: 'How quickly do you reply?',
    answer:
      'We aim to reply within two working days. A price correction with a store and a date is usually checked and answered first, because it can change a page.',
  },
  {
    question: 'I found a price that is different. Is the site wrong?',
    answer: `Not necessarily. Our prices are from one store in Columbus, Ohio, on ${formatLongDate(verified.checkedOn)}, and stores set their own prices. Send it anyway: a second store’s price helps us show readers how much prices vary.`,
  },
  {
    question: 'Do you accept guest posts or sponsored articles?',
    answer:
      'No. We do not publish sponsored content, guest posts or paid links, and we will not reply to those requests. The site is paid for by display advertising, which has no say in what we write.',
  },
  {
    question: 'What do you do with my email address?',
    answer:
      'We use it to reply to you and for nothing else. It is not added to a mailing list or shared. The privacy policy has the details.',
  },
];

export const metadata: Metadata = generatePageSEO({
  title: 'Contact Us: Corrections, Prices and Feedback',
  description: `Report a wrong price or a broken link to ${SITE_NAME}, see which prices we still need checked, and find out who can actually help with an order problem.`,
  path: '/contact',
  keywords: ['contact slice and save', 'report dominos price', 'dominos order problem who to contact', 'price correction'],
});

export default function ContactPage() {
  return (
    <MontserratScope className="-mb-20">
      <JsonLd data={[breadcrumbSchema(CRUMBS), faqSchema(FAQS)]} />
      <div className="bg-navy-soft">
        <div className="mx-auto max-w-5xl px-4">
          <Breadcrumbs crumbs={CRUMBS} />
        </div>
      </div>

      {/* ── Hero: who to contact, as a routing table ────────────────────── */}
      <header className="bg-navy-soft px-4 pb-14 pt-6 sm:pb-16">
        <div className="mx-auto max-w-5xl">
          <h1 className={`text-[2.3rem] font-extrabold uppercase leading-[1.05] tracking-[0.01em] ${INK} sm:text-[3.1rem]`}>
            Contact us, or the right people
          </h1>
          <p className={`mt-5 max-w-2xl text-[17px] leading-[1.75] ${BODY}`}>
            {SITE_NAME} is an independent guide, not {BRAND.name}. Most problems with a pizza
            order can only be solved by the store, so start here: find your problem, and it tells
            you who can help.
          </p>
          <div className="mt-5">
            <Byline updated={PAGE_UPDATED} />
          </div>

          <div className="table-scroll mt-10">
            <table className={`w-full min-w-[40rem] ${EDGE} ${WHITE} text-left text-[14.5px]`}>
              <thead className="bg-navy text-[12px] font-bold uppercase tracking-[0.06em] text-white">
                <tr>
                  <th scope="col" className="px-4 py-3">Your problem</th>
                  <th scope="col" className="px-4 py-3">Who can help</th>
                  <th scope="col" className="px-4 py-3">How</th>
                </tr>
              </thead>
              <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
                {ROUTES.map((r) => (
                  <tr key={r.problem} className={r.us ? 'bg-[#F9FAFB]' : ''}>
                    <th scope="row" className={`px-4 py-3 font-semibold ${INK}`}>{r.problem}</th>
                    <td className={`px-4 py-3 font-bold ${r.us ? 'text-brand-dark' : 'text-navy-dark'}`}>{r.who}</td>
                    <td className="px-4 py-3">
                      {r.how}{' '}
                      {r.href ? (
                        <Link href={r.href} className={LINK}>
                          Open it
                        </Link>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </header>

      {/* ── The form, with what to include beside it ────────────────────── */}
      <section aria-labelledby="write" className={`${WHITE} ${BAND}`}>
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <SectionHead id="write" align="left" title="Send us a message" />
            <p className={`mt-3 text-[15.5px] leading-relaxed ${BODY}`}>
              Fields marked * are required. We only use your email address to reply.
            </p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
          <aside className={`${GRAY} ${EDGE} self-start p-6`}>
            <p className={`text-[13px] font-bold uppercase tracking-[0.1em] ${INK}`}>A correction we can act on</p>
            <p className={`mt-3 text-[15px] leading-[1.7] ${BODY}`}>
              Four details turn “your price is wrong” into a fixed page:
            </p>
            <ol className={`mt-4 space-y-3 text-[15px] leading-[1.6] ${BODY}`}>
              {[
                ['The store', 'city and street, or the address you ordered to'],
                ['The item and size', 'for example, large Hand Tossed, 1 topping'],
                ['The price you saw', 'and whether it was carryout or delivery'],
                ['The date', 'prices and deals change week to week'],
              ].map(([t, d], i) => (
                <li key={t} className="grid grid-cols-[1.6rem_1fr] gap-2">
                  <span className="font-extrabold tabular-nums text-brand">{i + 1}</span>
                  <span>
                    <strong className={INK}>{t}:</strong> {d}
                  </span>
                </li>
              ))}
            </ol>
            <p className={`mt-6 border-t border-[#E5E7EB] pt-5 text-[14.5px] leading-[1.7] ${BODY}`}>
              Prefer email? <a href={`mailto:${CONTACT_EMAIL}`} className={LINK}>{CONTACT_EMAIL}</a>. Put
              “Correction” in the subject line if you are reporting a price.
            </p>
          </aside>
        </div>
      </section>

      {/* ── Prices we have not been able to check ───────────────────────── */}
      <section aria-labelledby="needed" className={`${GRAY} ${BAND}`}>
        <SectionHead
          id="needed"
          title="Prices we still need"
          sub={`Our cart check on ${formatLongDate(verified.checkedOn)} covered ${verified.items.length} items. These were not among them, so the pages show estimates. If you see one of these at your store, tell us.`}
        />
        <ul className="mx-auto mt-10 grid max-w-4xl gap-px bg-[#E5E7EB] sm:grid-cols-2">
          {verified.notChecked.filter((n) => !n.startsWith('The Medium Handmade')).map((n) => (
            <li key={n} className={`${WHITE} p-5 text-[15px] leading-[1.65] ${BODY}`}>
              {n.replace(/ — /g, ': ').replace(/—/g, ',')}
            </li>
          ))}
        </ul>
        <p className={`mx-auto mt-8 max-w-3xl text-center text-[15px] leading-[1.7] ${BODY}`}>
          Every price we did check is on the <Link href="/menus-prices" className={LINK}>menu page</Link>, marked as checked.
        </p>
      </section>

      {/* ── What happens next ───────────────────────────────────────────── */}
      <section aria-labelledby="next" className={`${WHITE} ${BAND}`}>
        <SectionHead id="next" title="What happens after you write" />
        <ol className="mx-auto mt-10 grid max-w-5xl gap-8 sm:grid-cols-3">
          {[
            ['We read it', 'One of the two of us reads every message. Price reports go to the front of the queue.'],
            ['We check it', 'We compare what you saw with the source behind the page: the cart, the Nutrition Guide or the report we linked.'],
            ['We fix it, in public', 'If the page was wrong, we change it, update its date and add the change to our corrections list.'],
          ].map(([t, d], i) => (
            <li key={t} className="border-t-4 border-navy pt-5">
              <span className={`text-[13px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>Step {i + 1}</span>
              <p className={`mt-2 text-[18px] font-extrabold ${INK}`}>{t}</p>
              <p className={`mt-2 text-[15px] leading-[1.7] ${BODY}`}>{d}</p>
            </li>
          ))}
        </ol>
        <p className={`mx-auto mt-10 max-w-3xl text-center text-[15px] leading-[1.7] ${BODY}`}>
          The corrections list, and who checks what, is on our <Link href="/team" className={LINK}>team page</Link>.
        </p>
      </section>

      <FaqAccordion id="faq" title="Before you write to us" faqs={FAQS} tone="gray" />
      <div className={`${GRAY} px-4 pb-24`} />
    </MontserratScope>
  );
}
