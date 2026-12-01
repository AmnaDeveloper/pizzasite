import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import { BAND, BODY, Byline, EDGE, FaqNumbered, GRAY, INK, LINK, MUTED, MontserratScope, SectionHead, WHITE } from '@/components/menu-pages/ui';
import { generatePageSEO } from '@/lib/seo-config';
import { breadcrumbSchema, faqSchema } from '@/lib/seo/schema';
import { PAGE_DATES } from '@/lib/page-dates';
import { ADSENSE_PUB_ID, CLARITY_ID, CONTACT_EMAIL, GA4_ID, SITE_NAME } from '@/lib/site-config';

/** Day this page's content last really changed. Update it with the content. */
const PAGE_UPDATED = PAGE_DATES['/cookies'];

const CRUMBS = [
  { name: 'Home', path: '/' },
  { name: 'Cookie Policy', path: '/cookies' },
];

export const metadata: Metadata = generatePageSEO({
  title: 'Cookie Policy: What This Site Loads and Why',
  description: `Which services on ${SITE_NAME} can set cookies, what each does and how long it lasts, and how to block or delete them in Chrome, Safari, Firefox and Edge.`,
  path: '/cookies',
});

/**
 * Every third-party service the code can load. `on` reflects this build's
 * configuration, so the page never lists a service the site does not run.
 */
const SERVICES = [
  {
    name: 'Google AdSense',
    on: Boolean(ADSENSE_PUB_ID),
    kind: 'Advertising',
    does: 'Chooses which ads to show, stops the same ad repeating too often, and records whether an ad was seen or clicked.',
    lasts: '13 to 24 months, depending on region, by Google’s own figures',
    control: 'Google Ads Settings, or block third-party cookies',
  },
  {
    name: 'Google Analytics',
    on: Boolean(GA4_ID),
    kind: 'Analytics',
    does: 'Counts visits and which pages are read, in total, with IP addresses anonymized.',
    lasts: 'Up to 2 years',
    control: 'Google Analytics opt-out add-on',
  },
  {
    name: 'Microsoft Clarity',
    on: Boolean(CLARITY_ID),
    kind: 'Analytics',
    does: 'Measures, in total, how far down a page people scroll and where they click.',
    lasts: 'Up to 1 year',
    control: 'Block third-party cookies',
  },
];

const BROWSERS = [
  ['Chrome', 'Settings › Privacy and security › Third-party cookies'],
  ['Safari (Mac)', 'Settings › Privacy › Prevent cross-site tracking'],
  ['Safari (iPhone)', 'Settings app › Safari › Prevent Cross-Site Tracking'],
  ['Firefox', 'Settings › Privacy & Security › Enhanced Tracking Protection'],
  ['Edge', 'Settings › Cookies and site permissions › Manage and delete cookies'],
];


const FAQS = [
  {
    question: 'What is a cookie?',
    answer:
      'A small text file a website asks your browser to keep, so it can recognize the same browser on a later page or visit. Local storage and tracking pixels do similar jobs, and this policy covers them too.',
  },
  {
    question: `Does ${SITE_NAME} track me?`,
    answer:
      'Not with anything of our own. We have no accounts, no logins and no cookies we set ourselves. The advertising that pays for the site can set cookies, as the table above explains.',
  },
  {
    question: 'Will the site work if I block cookies?',
    answer:
      'Yes. Every page, price table and guide reads the same with all cookies blocked. You will still see ads, but they will not be tailored to you.',
  },
  {
    question: 'Do you sell my data?',
    answer:
      'No. We do not collect personal data through cookies and have nothing to sell. Messages you send through the contact form are used only to reply, as the privacy policy explains.',
  },
  {
    question: 'How will I know if this changes?',
    answer:
      'If we add a service, such as analytics, it appears in the "Loaded on this site today" list and the table, and the date at the top of this page changes.',
  },
];

export default function CookiePolicyPage() {
  const active = SERVICES.filter((s) => s.on);
  const inactive = SERVICES.filter((s) => !s.on);

  return (
    <MontserratScope className="-mb-20">
      <JsonLd data={[breadcrumbSchema(CRUMBS), faqSchema(FAQS)]} />
      <div className={GRAY}>
        <div className="mx-auto max-w-5xl px-4">
          <Breadcrumbs crumbs={CRUMBS} />
        </div>
      </div>

      <header className={`${GRAY} border-b border-[#E5E7EB] px-4 pb-14 pt-6`}>
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-start">
          <div>
            <h1 className={`text-[2.3rem] font-extrabold uppercase leading-[1.05] tracking-[0.01em] ${INK} sm:text-[3rem]`}>
              Cookie policy
            </h1>
            <p className={`mt-5 text-[17px] leading-[1.75] ${BODY}`}>
              {SITE_NAME} sets no cookies of its own: no login, no basket, no tracking of our own. The
              cookies you may get here come from the services listed on the right, mainly the advertising
              that pays for the site. This page says what each one does and how to switch it off.
            </p>
            <div className="mt-6">
              <Byline updated={PAGE_UPDATED} />
            </div>
          </div>
          <div className={`${EDGE} ${WHITE} p-5`}>
            <p className={`text-[13px] font-bold uppercase tracking-[0.08em] ${INK}`}>Loaded on this site today</p>
            <ul className="mt-4 divide-y divide-[#E5E7EB]">
              {SERVICES.map((s) => (
                <li key={s.name} className="flex items-center justify-between gap-3 py-3">
                  <span>
                    <span className={`block text-[15.5px] font-semibold ${INK}`}>{s.name}</span>
                    <span className={`text-[13px] ${MUTED}`}>{s.kind}</span>
                  </span>
                  <span className={`px-2.5 py-1 text-[12px] font-bold uppercase tracking-[0.06em] ${s.on ? 'bg-navy text-white' : 'bg-[#F3F4F6] text-[#4B5563]'}`}>
                    {s.on ? 'On' : 'Not used'}
                  </span>
                </li>
              ))}
              <li className="flex items-center justify-between gap-3 py-3">
                <span>
                  <span className={`block text-[15.5px] font-semibold ${INK}`}>{SITE_NAME} itself</span>
                  <span className={`text-[13px] ${MUTED}`}>Own cookies</span>
                </span>
                <span className="bg-[#F3F4F6] px-2.5 py-1 text-[12px] font-bold uppercase tracking-[0.06em] text-[#4B5563]">None</span>
              </li>
            </ul>
          </div>
        </div>
      </header>

      <section aria-labelledby="table" className={`${WHITE} ${BAND}`}>
        <SectionHead id="table" title="What each service does" sub="Durations are set by the providers, not by us, and can change." />
        <div className="table-scroll mx-auto mt-10 max-w-5xl">
          <table className={`w-full min-w-[44rem] ${EDGE} text-left text-[14.5px]`}>
            <thead className="bg-navy text-[12px] font-bold uppercase tracking-[0.06em] text-white">
              <tr>
                <th scope="col" className="px-4 py-3">Service</th>
                <th scope="col" className="px-4 py-3">What its cookies do</th>
                <th scope="col" className="px-4 py-3">How long</th>
                <th scope="col" className="px-4 py-3">Turn it off with</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {active.map((s) => (
                <tr key={s.name}>
                  <th scope="row" className={`px-4 py-3 font-semibold ${INK}`}>{s.name}</th>
                  <td className="px-4 py-3">{s.does}</td>
                  <td className="px-4 py-3">{s.lasts}</td>
                  <td className="px-4 py-3">{s.control}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {inactive.length ? (
          <p className={`mx-auto mt-5 max-w-5xl text-[14px] ${MUTED}`}>
            Not used at present: {inactive.map((s) => s.name).join(' and ')}. If we switch one on, it will be
            added to the table above and the date of this page will change.
          </p>
        ) : null}
      </section>

      <article className={`${GRAY} ${BAND}`}>
        <div className="prose-guide mx-auto max-w-3xl">
          <h2>Advertising cookies</h2>
          <p>
            Google, as a third-party vendor, uses cookies to serve ads on this site. Google’s advertising
            cookies let it and its partners serve ads based on your visits to this site and other sites on the
            internet. Other ad networks may also serve ads here and set their own cookies.
          </p>
          <h2>Turning off personalized ads</h2>
          <ul>
            <li>
              <a href="https://adssettings.google.com" rel="noopener noreferrer nofollow" target="_blank">Google Ads Settings</a>{' '}
              controls personalization for Google ads.
            </li>
            <li>
              <a href="https://optout.aboutads.info" rel="noopener noreferrer nofollow" target="_blank">aboutads.info</a> and{' '}
              <a href="https://optout.networkadvertising.org" rel="noopener noreferrer nofollow" target="_blank">the Network Advertising Initiative</a>{' '}
              opt you out of many ad companies at once.
            </li>
            {GA4_ID ? (
              <li>
                <a href="https://tools.google.com/dlpage/gaoptout" rel="noopener noreferrer nofollow" target="_blank">Google’s opt-out add-on</a>{' '}
                stops Google Analytics on every site.
              </li>
            ) : null}
          </ul>
          <p>
            Opting out does not remove ads. It makes them less tailored to you.
          </p>
          <h2>Consent in the EEA, UK and Switzerland</h2>
          <p>
            Visitors in these regions are asked for consent through Google’s consent message before
            personalized ads are shown, and can change or withdraw that choice at any time.
          </p>
        </div>
      </article>

      <section aria-labelledby="browsers" className={`${WHITE} ${BAND}`}>
        <SectionHead id="browsers" title="Block cookies in your browser" sub="Blocking third-party cookies stops most ad and analytics cookies on every site. This site still works." />
        <dl className="mx-auto mt-10 grid max-w-4xl gap-px bg-[#E5E7EB] sm:grid-cols-2">
          {BROWSERS.map(([b, path]) => (
            <div key={b} className={`${WHITE} p-5`}>
              <dt className={`text-[16px] font-bold ${INK}`}>{b}</dt>
              <dd className={`mt-1.5 text-[14.5px] leading-[1.6] ${BODY}`}>{path}</dd>
            </div>
          ))}
          <div className={`${WHITE} p-5`}>
            <dt className={`text-[16px] font-bold ${INK}`}>Check what is set</dt>
            <dd className={`mt-1.5 text-[14.5px] leading-[1.6] ${BODY}`}>
              In most desktop browsers, click the icon left of the address bar to see the cookies a page has set.
            </dd>
          </div>
        </dl>
        <p className={`mx-auto mt-10 max-w-3xl text-center text-[15px] leading-[1.7] ${BODY}`}>
          Questions? Email <a href={`mailto:${CONTACT_EMAIL}`} className={LINK}>{CONTACT_EMAIL}</a>. Personal
          information more broadly is covered in the <Link href="/privacy-policy" className={LINK}>privacy policy</Link>.
        </p>
      </section>
      <FaqNumbered id="faq" title="Cookie questions" faqs={FAQS} />
      <div className={`${WHITE} pb-16`} />
    </MontserratScope>
  );
}
