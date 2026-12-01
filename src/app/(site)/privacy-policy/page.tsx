import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import { BAND, BODY, Byline, EDGE, GRAY, INK, MUTED, MontserratScope, SectionHead, WHITE } from '@/components/menu-pages/ui';
import JsonLd from '@/components/JsonLd';
import { generatePageSEO } from '@/lib/seo-config';
import { breadcrumbSchema } from '@/lib/seo/schema';
import { PAGE_DATES } from '@/lib/page-dates';
import { CLARITY_ID, CONTACT_EMAIL, GA4_ID, SITE_NAME, SITE_URL } from '@/lib/site-config';

/** Only describe analytics tools that this build actually loads. */
const HAS_ANALYTICS = Boolean(GA4_ID || CLARITY_ID);

/** Day this page's content last really changed. Update it with the content. */
const PAGE_UPDATED = PAGE_DATES['/privacy-policy'];

const CRUMBS = [
  { name: 'Home', path: '/' },
  { name: 'Privacy Policy', path: '/privacy-policy' },
];

export const metadata: Metadata = generatePageSEO({
  title: 'Privacy Policy: What We Collect and Who Gets It',
  description: `What ${SITE_NAME} collects, a table of who receives each kind of data and for how long, how Google’s ad cookies work, and how to ask for your data.`,
  path: '/privacy-policy',
});

const TOC = [["the-short-version", "The short version"], ["information-we-collect", "Information we collect"], ["cookies-and-similar-technologies", "Cookies and similar technologies"], ["advertising-and-what-google-does-with-cookies", "Advertising, and what Google does with cookies"], ["analytics", "Analytics"], ["who-we-share-information-with", "Who we share information with"], ["how-long-we-keep-information", "How long we keep information"], ["your-rights", "Your rights"], ["children", "Children"], ["international-visitors", "International visitors"], ["security", "Security"], ["links-to-other-sites", "Links to other sites"], ["changes-to-this-policy", "Changes to this policy"], ["contact", "Contact"]];

/** Every kind of data that touches the site, in one table. */
const DATA_MAP = [
  { what: 'A message you send us', when: 'Only if you use the contact form or email us', who: 'Us, and our email provider', kept: 'Until your question is handled, then deleted', avoid: 'Do not write to us' },
  { what: 'Server logs (IP address, browser, page)', when: 'Every visit', who: 'Our hosting and security providers', kept: 'Their standard log period', avoid: 'Cannot be avoided on any website' },
  { what: 'Advertising cookies', when: 'Pages that show ads', who: 'Google and other ad vendors', kept: 'Set by the vendor; see the cookie policy', avoid: 'Google Ads Settings, or block third-party cookies' },
  ...(HAS_ANALYTICS
    ? [{ what: 'Analytics cookies', when: 'Every visit', who: [GA4_ID ? 'Google Analytics' : '', CLARITY_ID ? 'Microsoft Clarity' : ''].filter(Boolean).join(' and '), kept: 'The provider’s standard retention', avoid: 'Block third-party cookies' }]
    : []),
];

export default function PrivacyPolicyPage() {
  return (
    <MontserratScope className="-mb-20">
      <JsonLd data={breadcrumbSchema(CRUMBS)} />
      <div className={GRAY}>
        <div className="mx-auto max-w-5xl px-4">
          <Breadcrumbs crumbs={CRUMBS} />
        </div>
      </div>

      <header className={`${GRAY} border-t-4 border-brand px-4 pb-14 pt-8`}>
        <div className="mx-auto max-w-5xl">
          <h1 className={`text-[2.3rem] font-extrabold uppercase leading-[1.05] tracking-[0.01em] ${INK} sm:text-[3rem]`}>
            Privacy policy
          </h1>
          <div className="mt-5">
            <Byline updated={PAGE_UPDATED} />
          </div>
          <ul className="mt-10 grid gap-px bg-[#E5E7EB] md:grid-cols-3">
            {[
              ['No selling', 'We do not sell or rent personal information, to anyone, for anything.'],
              ['No accounts', 'There is nothing to sign up for. We hold no passwords, orders or payment details.'],
              ['No mailing list', 'A message you send us is used to reply, and for nothing else.'],
            ].map(([t, d]) => (
              <li key={t} className={`${WHITE} p-6`}>
                <p className="text-[1.5rem] font-extrabold uppercase leading-none text-brand">{t}</p>
                <p className={`mt-3 text-[15px] leading-[1.65] ${BODY}`}>{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </header>

      <section aria-labelledby="data-map" className={`${WHITE} ${BAND}`}>
        <SectionHead id="data-map" title="Who gets what" sub="Every kind of data that passes through the site, in one table." />
        <div className="table-scroll mx-auto mt-10 max-w-5xl">
          <table className={`w-full min-w-[46rem] ${EDGE} text-left text-[14.5px]`}>
            <thead className="bg-navy text-[12px] font-bold uppercase tracking-[0.06em] text-white">
              <tr>
                <th scope="col" className="px-4 py-3">Data</th>
                <th scope="col" className="px-4 py-3">When</th>
                <th scope="col" className="px-4 py-3">Who receives it</th>
                <th scope="col" className="px-4 py-3">How long</th>
                <th scope="col" className="px-4 py-3">How to avoid it</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {DATA_MAP.map((r) => (
                <tr key={r.what}>
                  <th scope="row" className={`px-4 py-3 font-semibold ${INK}`}>{r.what}</th>
                  <td className="px-4 py-3">{r.when}</td>
                  <td className="px-4 py-3">{r.who}</td>
                  <td className="px-4 py-3">{r.kept}</td>
                  <td className="px-4 py-3">{r.avoid}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className={`${GRAY} ${BAND}`}>
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[14rem_1fr]">
          <nav aria-label="Sections of this policy" className="hidden lg:block">
            <div className="sticky top-28">
              <p className={`text-[12px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>On this page</p>
              <ol className="mt-3 space-y-2 border-l-2 border-navy pl-4 text-[14px]">
                {TOC.map(([id, t]) => (
                  <li key={id}>
                    <a href={`#${id}`} className={`${BODY} hover:text-brand`}>{t}</a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>
          <article className={`${WHITE} ${EDGE} p-6 sm:p-10`}>
        <div className="prose-guide">
          <p>
            This policy explains what personal information {SITE_NAME} collects when you
            visit {SITE_URL}, why we pick it up, who else receives it, and what choices you
            have. We have tried to write it in plain English rather than in the usual legal
            fog. If anything here is unclear, email us and we will explain it.
          </p>
          <p>
            {SITE_NAME} is an independent website run by its editors, Amna Sadam and Maha
            Iqbal. For questions
            about this policy or about your data, contact{' '}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>

          <h2 id="the-short-version" className="scroll-mt-28">The short version</h2>
          <ul>
            <li>We do not sell your personal information.</li>
            <li>We do not require an account, and we do not run a newsletter.</li>
            <li>
              {HAS_ANALYTICS
                ? 'We use Google to serve advertising and to measure traffic. Those services set cookies and receive certain device and usage data.'
                : 'We use Google to serve advertising. Google sets cookies and receives certain device and usage data.'}
            </li>
            <li>
              If you email us or use the contact form, we keep your message and your email
              address so we can reply.
            </li>
          </ul>

          <h2 id="information-we-collect" className="scroll-mt-28">Information we collect</h2>
          <h3>Information you give us</h3>
          <p>
            If you use our contact form we pick up the name, email address, subject and
            message you submit. We use it to reply to you and to correct our pages, and we
            keep it for as long as it is useful for that purpose. We do not add contact-form
            addresses to any mailing list, because we do not operate one.
          </p>
          <h3>Information collected automatically</h3>
          <p>
            Like almost every website, our hosting and security providers receive technical
            information when you visit, such as your IP address, browser type, the page you
            requested and the site that referred you, and may keep it in server logs.
            Google, as our advertising provider, collects device and usage data through its
            own cookies, described below.
          </p>
          <p>
            We use server information to keep the site secure, find broken pages and make
            sure the site works on the devices people actually use.
          </p>

          <h2 id="cookies-and-similar-technologies" className="scroll-mt-28">Cookies and similar technologies</h2>
          <p>
            A cookie is a small text file stored on your device by your browser. This site
            does not set cookies of its own. Cookies on this site come from the services we use:
          </p>
          <ul>
            <li>
              <strong>Security.</strong> Our hosting and security provider may set a
              short-lived cookie to protect the site against automated abuse.
            </li>
            {HAS_ANALYTICS ? (
              <li>
                <strong>Analytics.</strong> Used to count visits and understand how pages
                are used, in aggregate.
              </li>
            ) : null}
            <li>
              <strong>Advertising.</strong> Used by Google and its partners to select and
              measure the ads you see.
            </li>
          </ul>
          <p>
            Our <Link href="/cookies">Cookie Policy</Link> lists these in more detail and
            explains how to control them.
          </p>

          <h2 id="advertising-and-what-google-does-with-cookies" className="scroll-mt-28">Advertising, and what Google does with cookies</h2>
          <p>
            This site is supported by display advertising served through Google AdSense.
            This section explains what that means for your data, because it is the part of
            this policy that actually affects most visitors.
          </p>
          <ul>
            <li>
              Google, as a third-party vendor, uses cookies to serve ads on this site.
            </li>
            <li>
              Google’s use of advertising cookies enables it and its partners to serve
              ads to you based on your visits to this site and other sites on the
              internet.
            </li>
            <li>
              Third-party vendors and ad networks other than Google may also serve ads
              on this site and may use their own cookies to do so.
            </li>
            <li>
              These cookies may be used for ad personalization, frequency capping (so you
              are not shown the same ad repeatedly), and measuring whether an ad was
              seen or clicked.
            </li>
          </ul>
          <p>
            <strong>Your choices.</strong> You can opt out of personalized advertising by
            Google by visiting{' '}
            <a
              href="https://adssettings.google.com"
              rel="noopener noreferrer nofollow"
              target="_blank"
            >
              Google Ads Settings
            </a>
            . You can opt out of personalized advertising from many other vendors at{' '}
            <a
              href="https://optout.aboutads.info"
              rel="noopener noreferrer nofollow"
              target="_blank"
            >
              aboutads.info
            </a>{' '}
            or{' '}
            <a
              href="https://optout.networkadvertising.org"
              rel="noopener noreferrer nofollow"
              target="_blank"
            >
              the Network Advertising Initiative
            </a>
            . Opting out does not remove advertising; it makes the ads you see less
            targeted.
          </p>
          <p>
            Visitors in the European Economic Area, the United Kingdom and Switzerland are
            asked for consent through Google’s consent message before personalized ads are
            shown, and can change their choice at any time.
          </p>

          <h2 id="analytics" className="scroll-mt-28">Analytics</h2>
          {HAS_ANALYTICS ? (
            <p>
              {GA4_ID
                ? 'We use Google Analytics 4 to measure traffic in aggregate, with IP anonymization enabled. '
                : ''}
              {CLARITY_ID
                ? 'We use Microsoft Clarity to understand how pages are used, for example which parts of a long guide people actually read. '
                : ''}
              These services set their own cookies and process data under their own privacy
              policies.
            </p>
          ) : (
            <p>
              We do not currently run an analytics tool on this site. If we add one, we will
              name it here before it goes live.
            </p>
          )}
          {GA4_ID ? (
            <p>
              You can prevent Google Analytics from collecting data by installing{' '}
              <a
                href="https://tools.google.com/dlpage/gaoptout"
                rel="noopener noreferrer nofollow"
                target="_blank"
              >
                Google’s opt-out browser add-on
              </a>
              .
            </p>
          ) : null}

          <h2 id="who-we-share-information-with" className="scroll-mt-28">Who we share information with</h2>
          <p>
            We do not sell personal information and we do not share it for anyone else’s
            independent marketing. Information is shared only with:
          </p>
          <ul>
            <li>
              <strong>Service providers</strong> who host and protect the site, serve
              advertising{HAS_ANALYTICS ? ', measure traffic' : ''} and deliver our email. They may only process data to provide
              those services.
            </li>
            <li>
              <strong>Legal authorities</strong>, where we are required by law to disclose
              information or need to protect our legal rights.
            </li>
          </ul>

          <h2 id="how-long-we-keep-information" className="scroll-mt-28">How long we keep information</h2>
          <p>
            Contact-form messages are kept for as long as they are useful for handling your
            enquiry and any follow-up, and are then deleted.
            {HAS_ANALYTICS ? ' Analytics data is retained according to the provider’s standard retention settings.' : ''}{' '}
            Advertising cookie
            lifetimes are set by the vendor and are listed in our{' '}
            <Link href="/cookies">Cookie Policy</Link>.
          </p>

          <h2 id="your-rights" className="scroll-mt-28">Your rights</h2>
          <p>
            Depending on where you live, you may have the right to request access to the
            personal information we hold about you, to have it corrected or deleted, to
            object to or restrict how it is processed, to receive it in a portable format,
            and to withdraw consent where processing is based on consent.
          </p>
          <p>
            If you are a California resident, you have the right to know what personal
            information is collected and disclosed, the right to request deletion, and the
            right to opt out of the sale or sharing of personal information. We do not sell
            personal information as that term is commonly understood, and we will not
            discriminate against you for exercising any of these rights.
          </p>
          <p>
            To exercise any of these rights, email{' '}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We may need to verify
            your identity before acting on a request.
          </p>

          <h2 id="children" className="scroll-mt-28">Children</h2>
          <p>
            This site is intended for a general adult audience and is not directed at
            children under 13. We do not knowingly collect personal information from
            children under 13. If you believe a child has provided us with personal
            information, contact us and we will delete it.
          </p>

          <h2 id="international-visitors" className="scroll-mt-28">International visitors</h2>
          <p>
            This site is written for readers in the United States. Our hosting, security and
            advertising providers operate internationally, so information collected through
            the site may be processed in the United States and in other countries whose data
            protection laws differ from those where you live.
          </p>

          <h2 id="security" className="scroll-mt-28">Security</h2>
          <p>
            The site is served over HTTPS and we apply reasonable technical measures to
            protect the limited information we hold. No method of transmission or storage is
            completely secure, so we cannot guarantee absolute security. Please do not send
            us sensitive personal information, payment details or account credentials.
          </p>

          <h2 id="links-to-other-sites" className="scroll-mt-28">Links to other sites</h2>
          <p>
            We link to third-party sites, including official brand sites. We are not
            responsible for their content or their privacy practices, and this policy does
            not apply once you leave our site.
          </p>

          <h2 id="changes-to-this-policy" className="scroll-mt-28">Changes to this policy</h2>
          <p>
            We may update this policy as the site or the law changes. The date at the top of
            this page always reflects the current version. Material changes will be flagged
            on the site rather than made quietly.
          </p>

          <h2 id="contact" className="scroll-mt-28">Contact</h2>
          <p>
            Questions about this policy, or about your information, go to{' '}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. You can also read our{' '}
            <Link href="/terms">Terms of Use</Link>,{' '}
            <Link href="/cookies">Cookie Policy</Link> and{' '}
            <Link href="/disclaimer">Disclaimer</Link>.
          </p>
        </div>
          </article>
        </div>
      </div>
      <div className={`${GRAY} pb-16`} />
    </MontserratScope>
  );
}
