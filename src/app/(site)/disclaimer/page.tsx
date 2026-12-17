import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import { BAND, BODY, Byline, EDGE, GRAY, INK, MUTED, MontserratScope, SectionHead, WHITE } from '@/components/menu-pages/ui';
import { generatePageSEO } from '@/lib/seo-config';
import { breadcrumbSchema } from '@/lib/seo/schema';
import { BRAND, CONTACT_EMAIL, NOT_AFFILIATED_DISCLAIMER, SITE_NAME } from '@/lib/site-config';
import { priceSourceSentence } from '@/lib/price-source';
import { PAGE_DATES } from '@/lib/page-dates';
import { formatLongDate } from '@/lib/utils/date';
import verified from '../../../../data/verified-prices-2026-10-25.json';

/** Day this page's content last really changed. Update it with the content. */
const PAGE_UPDATED = PAGE_DATES['/disclaimer'];

const CRUMBS = [
  { name: 'Home', path: '/' },
  { name: 'Disclaimer', path: '/disclaimer' },
];

export const metadata: Metadata = generatePageSEO({
  title: 'Disclaimer: How Far to Trust Our Figures',
  description: `${SITE_NAME} is an independent guide, not ${BRAND.name}. The four kinds of figure on the site, what each one means for you, and the limits of what we publish.`,
  path: '/disclaimer',
});

/** The four labels a figure on this site can carry, and what each one promises. */
const KINDS = [
  {
    label: 'Checked',
    tone: 'bg-navy text-white',
    what: `Copied by us from ${BRAND.name} carryout cart for one store in Columbus, Ohio, on ${formatLongDate(verified.checkedOn)}, before tax: ${verified.items.length} items.`,
    means: 'True for that store on that day. Your store may charge more or less, and prices move.',
  },
  {
    label: 'Published',
    tone: 'bg-navy-soft text-navy-dark',
    what: `Taken from a document someone else published and we link: ${BRAND.name} Nutrition Guide and allergen chart, company results, the IRS, the Department of Labor.`,
    means: 'As accurate as the source on the date we read it. We name the source beside the figure.',
  },
  {
    label: 'Reported',
    tone: 'bg-[#F3F4F6] text-[#1F2937]',
    what: 'Stated by a third party we could not confirm ourselves, such as a deal roundup or a news report on a promotion.',
    means: 'Likely but not tested. Treat it as a lead to check in the cart.',
  },
  {
    label: 'Estimate',
    tone: 'bg-white text-brand-dark border border-brand',
    what: 'Our own figure for a size or item the store check did not cover, worked from the prices we did check.',
    means: 'A guide to the likely price, not a fact. It is always marked est. or estimate.',
  },
];

export default function DisclaimerPage() {
  return (
    <MontserratScope className="-mb-20">
      <JsonLd data={breadcrumbSchema(CRUMBS)} />
      <div className={WHITE}>
        <div className="mx-auto max-w-4xl px-4">
          <Breadcrumbs crumbs={CRUMBS} />
        </div>
      </div>

      <header className={`${WHITE} px-4 pb-12 pt-6`}>
        <div className="mx-auto max-w-4xl">
          <h1 className={`text-[2.4rem] font-extrabold uppercase leading-[1.05] tracking-[0.01em] ${INK} sm:text-[3.2rem]`}>
            Disclaimer
          </h1>
          <div className="mt-6">
            <Byline updated={PAGE_UPDATED} />
          </div>
          <p className={`mt-8 border-l-[6px] border-brand pl-5 text-[19px] font-semibold leading-[1.6] ${INK} sm:text-[21px]`}>
            {NOT_AFFILIATED_DISCLAIMER}
          </p>
        </div>
      </header>

      <section aria-labelledby="kinds" className={`${GRAY} ${BAND}`}>
        <SectionHead
          id="kinds"
          title="Four kinds of figure"
          sub="We sort our figures into these kinds. The label tells you how far to trust each one."
        />
        <div className="mx-auto mt-10 grid max-w-5xl gap-px bg-[#E5E7EB] md:grid-cols-2">
          {KINDS.map((k) => (
            <div key={k.label} className={`${WHITE} p-6`}>
              <span className={`inline-block px-2.5 py-1 text-[12px] font-bold uppercase tracking-[0.08em] ${k.tone}`}>{k.label}</span>
              <p className={`mt-4 text-[15.5px] leading-[1.7] ${BODY}`}>{k.what}</p>
              <p className={`mt-3 text-[15px] font-semibold leading-[1.6] ${INK}`}>What it means for you: <span className="font-normal">{k.means}</span></p>
            </div>
          ))}
        </div>
      </section>

      <article className={`${WHITE} ${BAND}`}>
        <div className="prose-guide mx-auto max-w-3xl">
          <h2>We are not {BRAND.name}</h2>
          <p>
            {SITE_NAME} is an independent editorial website. We have no affiliation, association,
            authorization, endorsement or sponsorship relationship with {BRAND.name} or with any of its
            subsidiaries, franchisees or affiliates.
          </p>
          <p>
            That means we cannot place an order, change or cancel one, look up its status, open a customer
            account, honor a promotion, issue a refund or settle a complaint about a delivery. For any of
            those, contact the store you ordered from. Our <Link href="/contact">contact page</Link> has a
            table of who can help with what.
          </p>

          <h2>Trademarks</h2>
          <p>
            All trademarks, service marks, brand names and product names on this site belong to their
            owners. We use them only to identify the products we write about, as independent consumer
            reporting on menus and offers the public can see. That use does not imply any connection with
            or endorsement by the owner.
          </p>
          <p>
            We do not use {BRAND.name} logos. Our text, tables and layout are our own work. Food photos are
            illustrations of the kind of item, not photographs of {BRAND.name} products.
          </p>

          <h2>Prices are a reference, not a quote</h2>
          <p>
            Most {BRAND.name} stores in the US are run by franchise owners who set their own prices, hours,
            delivery areas and deals. There is no single national price for a large pepperoni pizza, and no
            site, this one included, can tell you what your store will charge.
          </p>
          <p>
            {priceSourceSentence()} Use our prices to compare: whether a large beats a medium, what a side
            adds, how much carryout saves. They are not an offer or a guarantee.
          </p>

          <h2>Coupon codes</h2>
          <p>
            Our <Link href="/coupons">coupons page</Link> explains the deals we could confirm and the prices
            reported for them, but it lists no codes. Offers are switched on store by store and shown on your
            store’s own deals page.
          </p>

          <h2>Nutrition and allergens</h2>
          <p>
            Calorie, protein and allergen figures come from {BRAND.name} Nutrition Guide and its allergen
            chart, or from the calories printed in the cart, and each page names which. We multiply serving
            figures up to a whole order and show the sum. Recipes and suppliers change, and toppings are
            portioned by hand, so real food will vary.
          </p>
          <p>
            <strong>
              None of this is medical or dietary advice, and it must not be relied on by anyone with a food
              allergy, celiac disease or another medical condition.
            </strong>{' '}
            {BRAND.name} prepares every pizza in a shared kitchen, and its own guidance is that it cannot rule
            out cross-contact. Get current allergen information from {BRAND.name} and talk to a qualified
            health professional about your own needs.
          </p>

          <h2>Hours, availability and delivery areas</h2>
          <p>
            Our hours figures describe a sample of store pages read on one date, not any particular store.
            Hours, menus and delivery areas change. Check your own store before you rely on them.
          </p>

          <h2>Advertising</h2>
          <p>
            The site is paid for by display advertising served by third parties. An ad is not an endorsement,
            and we are not responsible for what is advertised. We use no affiliate links and take no
            commission on orders. The <Link href="/privacy-policy">privacy policy</Link> and{' '}
            <Link href="/cookies">cookie policy</Link> explain the advertising cookies.
          </p>

          <h2>Links to other sites</h2>
          <p>
            We link to other sites so you can check our sources. We do not control them and a link is not an
            endorsement.
          </p>

          <h2>Mistakes</h2>
          <p>
            We check our figures and still get things wrong. Email{' '}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with the page and the figure. When we fix
            a page we add the change to the corrections list on our <Link href="/team">team page</Link>.
          </p>

          <h2>Limitation of liability</h2>
          <p>
            To the fullest extent the law allows, we accept no liability for loss arising from reliance on
            this site, including any difference between a price shown here and the price a store charges. The
            full terms are in our <Link href="/terms">Terms of Use</Link>.
          </p>
        </div>
        <p className={`mx-auto mt-10 max-w-3xl ${EDGE} ${GRAY} p-4 text-[13.5px] ${MUTED}`}>
          Last changed {formatLongDate(PAGE_UPDATED)}: added the four labels above, and updated the nutrition
          section now that guides quote {BRAND.name} allergen chart.
        </p>
      </article>
      <div className={`${WHITE} pb-16`} />
    </MontserratScope>
  );
}
