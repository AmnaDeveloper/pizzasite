import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import { BAND, BODY, Byline, EDGE, GRAY, INK, MUTED, MontserratScope, SectionHead, WHITE } from '@/components/menu-pages/ui';
import { generatePageSEO } from '@/lib/seo-config';
import { breadcrumbSchema } from '@/lib/seo/schema';
import { BRAND, CONTACT_EMAIL, SITE_NAME } from '@/lib/site-config';
import { PAGE_DATES } from '@/lib/page-dates';
import { formatLongDate } from '@/lib/utils/date';

/** Day this page's content last really changed. Update it with the content. */
const PAGE_UPDATED = PAGE_DATES['/accessibility'];

const CRUMBS = [
  { name: 'Home', path: '/' },
  { name: 'Accessibility', path: '/accessibility' },
];

/*
 * Results of an automated pass over every page in the sitemap, run on the
 * production build on CHECKED_ON. Re-run it and update these numbers whenever
 * the site changes substantially.
 */
const CHECKED_ON = '2026-12-17';
const CHECK = [
  { n: '55', of: 'pages', label: 'checked, every page in the sitemap' },
  { n: '178', of: 'of 178', label: 'images with alternative text' },
  { n: '100', of: 'of 100', label: 'data tables with header cells' },
  { n: '55', of: 'of 55', label: 'pages with exactly one main heading' },
  { n: '55', of: 'of 55', label: 'pages with a skip link and a set language' },
];

export const metadata: Metadata = generatePageSEO({
  title: 'Accessibility: What We Check and What Falls Short',
  description: `How ${SITE_NAME} works for keyboard, screen reader and zoom users, the result of our last check of all 55 pages, known gaps, and how to report a barrier.`,
  path: '/accessibility',
});

export default function AccessibilityPage() {
  return (
    <MontserratScope className="-mb-20">
      <JsonLd data={breadcrumbSchema(CRUMBS)} />
      <div className="bg-navy">
        <div className="mx-auto max-w-5xl px-4 [&_a]:text-white/85 [&_span]:text-white [&_li]:text-white/85">
          <Breadcrumbs crumbs={CRUMBS} />
        </div>
      </div>

      <header className="bg-navy px-4 pb-14 pt-6 text-white sm:pb-16">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-[2.3rem] font-extrabold uppercase leading-[1.05] tracking-[0.01em] sm:text-[3.1rem]">
            Accessibility
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] leading-[1.75] text-white/90">
            We build {SITE_NAME} to WCAG 2.1 level AA for keyboard, screen reader, magnifier and
            reduced-motion users. We have not paid for an outside audit, so here is what we check
            ourselves, the result of the last check, and what we know is still not good enough.
          </p>
          <div className="mt-6">
            <Byline updated={PAGE_UPDATED} light />
          </div>
          <dl className="mt-10 grid grid-cols-2 gap-px bg-white/25 sm:grid-cols-5">
            {CHECK.map((c) => (
              <div key={c.label} className="bg-navy-dark p-4">
                <dt className="sr-only">{c.label}</dt>
                <dd>
                  <span className="block text-[2rem] font-extrabold leading-none tabular-nums">{c.n}</span>
                  <span className="mt-1 block text-[12px] font-bold uppercase tracking-[0.08em] text-white/70">{c.of}</span>
                  <span className="mt-2 block text-[13.5px] leading-snug text-white/90">{c.label}</span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-[13px] text-white/70">
            Automated pass over the production build, {formatLongDate(CHECKED_ON)}.
          </p>
        </div>
      </header>

      <section aria-labelledby="built" className={`${WHITE} ${BAND}`}>
        <SectionHead id="built" title="What is built in" sub="And how you can confirm each one yourself." />
        <div className="table-scroll mx-auto mt-10 max-w-5xl">
          <table className={`w-full min-w-[40rem] ${EDGE} text-left text-[14.5px]`}>
            <thead className={`${GRAY} text-[12px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr>
                <th scope="col" className="px-4 py-3">Feature</th>
                <th scope="col" className="px-4 py-3">What it does</th>
                <th scope="col" className="px-4 py-3">Try it</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {[
                ['Skip link', 'Jumps past the menu straight to the page content.', 'Press Tab once on any page.'],
                ['Visible focus', 'A thick blue outline marks the link or button you are on.', 'Keep pressing Tab.'],
                ['Keyboard use', 'Menus, the FAQ sections and the contact form all work without a mouse.', 'Open a FAQ with Enter or Space.'],
                ['Headings and landmarks', 'One main heading per page, sections in order, so a screen reader can jump between them.', 'Use your reader’s headings list.'],
                ['Tables', 'Every data table has header cells, so each number is read with its row and column.', 'Move through a price table cell by cell.'],
                ['Images', 'Every image has a text description.', 'Turn images off in your browser.'],
                ['Reduced motion', 'If your device asks for less motion, smooth scrolling and transitions are turned off.', 'Turn on reduce motion in your system settings.'],
                ['Zoom', 'Text can be enlarged to 200% and the page reflows to one column; wide tables scroll inside their own box.', 'Press Ctrl or Cmd and + a few times.'],
                ['Forms', 'Every field has a visible label, required fields say so in text, and the result is announced.', 'Send the contact form empty.'],
              ].map(([f, d, t]) => (
                <tr key={f}>
                  <th scope="row" className={`px-4 py-3 font-semibold ${INK}`}>{f}</th>
                  <td className="px-4 py-3">{d}</td>
                  <td className="px-4 py-3">{t}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="gaps" className={`${GRAY} ${BAND}`}>
        <SectionHead id="gaps" align="left" title="What still falls short" />
        <ul className="mx-auto mt-8 grid max-w-5xl gap-px bg-[#E5E7EB] md:grid-cols-2">
          {[
            ['Advertising', 'Ads are placed automatically by Google and their content is outside our control. Some may not meet the standard we hold our own pages to, and they can move content as they load.'],
            ['Wide tables on phones', 'Some price, hours and wage tables need sideways scrolling inside their box on a small screen. The header cells keep them readable, but the scrolling is still a nuisance.'],
            ['Charts', 'Bar charts, such as the protein chart on the sides page, always show the number next to each bar, but a screen reader reads them as a list rather than a picture.'],
            ['Photos', `Food photos show the kind of item, not ${BRAND.name} products. The description says what is in the photo, not what you will get.`],
            ['No outside audit', 'Our checks are automated plus our own keyboard and zoom testing. They do not replace testing by people who rely on assistive technology every day.'],
            ['Color contrast', 'We pick text colors to meet the AA contrast ratio, but we have not yet measured every combination on every page.'],
          ].map(([t, d]) => (
            <li key={t} className={`${WHITE} p-6`}>
              <p className={`text-[16.5px] font-bold ${INK}`}>{t}</p>
              <p className={`mt-2 text-[15px] leading-[1.7] ${BODY}`}>{d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="report" className={`${WHITE} ${BAND}`}>
        <div className="mx-auto max-w-3xl">
          <SectionHead id="report" align="left" title="Report a barrier" />
          <div className={`mt-6 space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
            <p>
              If any part of the site is hard or impossible for you to use, email{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-brand-dark underline underline-offset-2">{CONTACT_EMAIL}</a>{' '}
              with the page address, what went wrong, and the device, browser and any assistive technology you use.
              We aim to reply within two working days and treat a real barrier as a bug to fix, not a feature request.
            </p>
            <p>
              If you need something from a page in another format, such as a price table as plain text, ask and we
              will send it. You can also use the <Link href="/contact" className="font-semibold text-brand-dark underline underline-offset-2">contact form</Link>,
              which is built to the same standard as the rest of the site.
            </p>
          </div>
          <p className={`mt-8 text-[14px] ${MUTED}`}>
            Related: <Link href="/privacy-policy" className="underline">Privacy Policy</Link> ·{' '}
            <Link href="/terms" className="underline">Terms of Use</Link> ·{' '}
            <Link href="/about" className="underline">About us</Link>
          </p>
        </div>
      </section>
      <div className={`${WHITE} pb-16`} />
    </MontserratScope>
  );
}
