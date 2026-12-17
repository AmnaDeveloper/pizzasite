import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import OrderCalculator from '@/components/OrderCalculator';
import { BAND, BODY, Byline, EDGE, FaqAccordion, GRAY, INK, LINK, MUTED, MontserratScope, NotChecked, SectionHead, WHITE, usd } from '@/components/menu-pages/ui';
import { CALC_ITEMS, DEFAULTS, MILE, PRESETS, price } from '@/lib/order-calc';
import { generatePageSEO } from '@/lib/seo-config';
import { breadcrumbSchema, faqSchema } from '@/lib/seo/schema';
import { PAGE_DATES } from '@/lib/page-dates';
import { BRAND, PRICE_SOURCE } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';

const PAGE_UPDATED = PAGE_DATES['/calculator'];
const CRUMBS = [
  { name: 'Home', path: '/' },
  { name: 'Order Calculator', path: '/calculator' },
];

const CHECKED = CALC_ITEMS.filter((i) => i.checked).length;

/** Each example order both ways, and how far away the store would have to be for delivery to win. */
const EXAMPLES = PRESETS.map((p) => {
  const o = price(p.basket, DEFAULTS);
  return {
    name: p.name,
    food: CALC_ITEMS.filter((i) => p.basket[i.id])
      .map((i) => `${p.basket[i.id]} × ${i.name}`)
      .join(', '),
    ...o,
    share: Math.round((1 - o.pickup.total / o.delivery.total) * 100),
    breakEven: (o.delivery.total - (o.pickup.total - o.pickup.drive)) / (2 * MILE),
  };
});
const MEDIUMS = EXAMPLES.find((e) => e.name === 'Two mediums')!;
const ONE = EXAMPLES.find((e) => e.name === 'One large 1-topping')!;
const FAMILY = EXAMPLES.find((e) => e.name === 'Family night')!;

/** What each part of the gap is worth on the family order. */
const PARTS = [
  { k: 'The deal that stays behind', v: FAMILY.pickup.saving - FAMILY.delivery.saving },
  { k: 'Delivery fee', v: FAMILY.delivery.fee },
  { k: 'Tip', v: FAMILY.delivery.tip },
  { k: 'Extra tax on the dearer food', v: FAMILY.delivery.tax - FAMILY.pickup.tax },
  { k: 'Less your own drive', v: -FAMILY.pickup.drive },
];

const FAQS = [
  {
    question: 'How does the calculator pick a deal?',
    answer: `It prices your basket at menu price, on Mix & Match and on the $7.99 carryout deal, and keeps whichever saves more. It applies one deal per order, because stores decide whether offers can be combined.`,
  },
  {
    question: `Is it cheaper to pick up ${BRAND.name} than to have it delivered?`,
    answer: `In every example here, yes. One large 1-topping pizza came to ${usd(ONE.pickup.total)} picked up and ${usd(ONE.delivery.total)} delivered, with a ${usd(DEFAULTS.fee)} fee, a $5 tip, 8% tax and a 2-mile drive counted.`,
  },
  {
    question: 'Why does it charge me for driving?',
    answer: `Because a free pickup is not free. It uses the IRS business rate for 2026, 72.5 cents a mile, there and back. That covers fuel and wear, so it is on the high side for a short trip. Set the miles to 0 if you walk.`,
  },
  {
    question: 'Are these my store’s prices?',
    answer: `Probably not exactly. ${CHECKED} of the ${CALC_ITEMS.length} prices were copied from one store’s cart in Columbus, Ohio, and the others are marked est. Use it to compare pickup with delivery, then check the total at your own store’s checkout.`,
  },
  {
    question: 'Is my order saved or sent anywhere?',
    answer: 'No. The sums run in your browser. Nothing is stored or sent, and you cannot place an order from this page.',
  },
];

export const metadata: Metadata = generatePageSEO({
  title: 'Domino’s Order Calculator: Pickup vs Delivery Cost',
  description:
    'Build a Domino’s order and see what it costs picked up and delivered, with the best deal, fee, tip, tax and your drive counted. Set your own store’s numbers.',
  path: '/calculator',
  keywords: ['dominos order calculator', 'dominos price calculator', 'dominos pickup vs delivery cost', 'dominos delivery total'],
});

export default function CalculatorPage() {
  return (
    <MontserratScope className="-mb-20">
      <JsonLd data={[breadcrumbSchema(CRUMBS), faqSchema(FAQS)]} />
      <div className={GRAY}>
        <div className="mx-auto max-w-6xl px-4">
          <Breadcrumbs crumbs={CRUMBS} />
        </div>
      </div>

      {/* The tool comes first; the heading stays short so it is on screen at once. */}
      <header className={`${GRAY} px-4 pb-8 pt-4`}>
        <div className="mx-auto max-w-6xl">
          <h1 className={`text-[2.1rem] font-extrabold uppercase leading-[1.05] tracking-[0.01em] ${INK} sm:text-[2.9rem]`}>
            Domino’s order calculator
          </h1>
          <p className={`mt-4 max-w-3xl text-[17px] leading-[1.7] ${BODY}`}>
            Put in what you would order. You get two totals, picked up and delivered, with the best deal for each
            already taken off.
          </p>
          <div className="mt-4">
            <Byline updated={PAGE_UPDATED} />
          </div>
        </div>
      </header>
      <section aria-label="Calculator" className={`${GRAY} px-4 pb-16`}>
        <OrderCalculator />
      </section>

      <section aria-labelledby="examples" className={`${WHITE} ${BAND}`}>
        <SectionHead
          id="examples"
          align="left"
          title="Five orders, both ways"
          sub={`With a ${usd(DEFAULTS.fee)} fee, 15% tip ($5 at least), 8% tax and a store 2 miles away.`}
        />
        <div className="table-scroll mx-auto mt-8 max-w-5xl">
          <table className={`w-full min-w-[44rem] ${EDGE} text-left text-[14.5px]`}>
            <thead className="bg-navy text-[12px] font-bold uppercase tracking-[0.06em] text-white">
              <tr>
                <th scope="col" className="px-4 py-3">Order</th>
                <th scope="col" className="px-4 py-3 text-right">Picked up</th>
                <th scope="col" className="px-4 py-3 text-right">Delivered</th>
                <th scope="col" className="px-4 py-3 text-right">Saved</th>
                <th scope="col" className="px-4 py-3 text-right">Pickup wins up to</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {EXAMPLES.map((e) => (
                <tr key={e.name}>
                  <th scope="row" className={`px-4 py-3 font-semibold ${INK}`}>
                    {e.name}
                    <span className={`block text-[13px] font-normal ${MUTED}`}>{e.food}</span>
                  </th>
                  <td className="px-4 py-3 text-right font-bold tabular-nums">{usd(e.pickup.total)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{usd(e.delivery.total)}</td>
                  <td className="px-4 py-3 text-right font-bold tabular-nums text-brand-dark">{e.share}%</td>
                  <td className="px-4 py-3 text-right tabular-nums">{Math.floor(e.breakEven)} miles away</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={`mx-auto mt-8 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            The last column is the distance at which your own driving cancels the saving. For two Mix &amp; Match mediums
            that is about {Math.floor(MEDIUMS.breakEven)} miles each way; for a single large it is about {Math.floor(ONE.breakEven)}.
            The difference is the deal. Mix &amp; Match comes with you when the order is delivered, and the $7.99 carryout
            price does not.
          </p>
          <p>
            So if you know it has to be delivered, start from two mediums and not from a large. Our{' '}
            <Link href="/posts/mix-and-match-deal-explained" className={LINK}>Mix &amp; Match guide</Link> ranks what to put in
            each slot.
          </p>
        </div>
      </section>

      <section aria-labelledby="gap" className={`bg-navy-soft ${BAND}`}>
        <SectionHead id="gap" align="left" title={`Where ${usd(FAMILY.gap)} goes on a family order`} sub={FAMILY.food} />
        <dl className="mx-auto mt-8 max-w-5xl divide-y divide-[#C9E6F7] border-y border-[#C9E6F7]">
          {PARTS.map((p) => (
            <div key={p.k} className="flex items-baseline justify-between gap-4 py-3.5">
              <dt className={`text-[16px] ${BODY}`}>{p.k}</dt>
              <dd className={`text-[1.25rem] font-extrabold tabular-nums ${p.v < 0 ? 'text-navy-dark' : INK}`}>
                {p.v < 0 ? `−${usd(-p.v)}` : `+${usd(p.v)}`}
              </dd>
            </div>
          ))}
        </dl>
        <p className={`mx-auto mt-6 max-w-5xl text-[16px] leading-[1.75] ${BODY}`}>
          The biggest line is not the fee. It is the carryout price you give up, {usd(PARTS[0].v)} on two pizzas, more than the
          fee and the tip together. A free-delivery offer would still leave this order dearer than picking it up.
        </p>
      </section>

      <section aria-labelledby="limits" className={`${WHITE} ${BAND}`}>
        <SectionHead id="limits" align="left" title="What it does not know" />
        <NotChecked
          items={[
            `Your store’s prices. ${CHECKED} of ${CALC_ITEMS.length} are from the cart of ${PRICE_SOURCE.store} on ${formatLongDate(PRICE_SOURCE.checkedOn)}; the large 1-topping, medium 2-topping and medium specialty prices are estimates.`,
            'Whether your store runs both deals, charges more for them, or limits how many you can use. Deal prices are as reported on December 10, 2026.',
            'How your state taxes food and delivery. It taxes the food only, at the rate you set.',
            'The 32-piece Bread Bites in Mix & Match, because we have no menu price for them. Limited-time sales. During a 50% off week, specialty pizzas cost about half the price shown.',
          ]}
        />
        <p className={`mx-auto mt-8 max-w-3xl text-center text-[15.5px] ${BODY}`}>
          Ordering for a crowd? The <Link href="/party-calculator" className={LINK}>party calculator</Link> works out how many
          pizzas first. Current offers are on the <Link href="/coupons" className={LINK}>coupons page</Link>.
        </p>
      </section>

      <FaqAccordion id="faq" title="About the calculator" faqs={FAQS} tone="gray" />
      <div className={`${GRAY} pb-16`} />
    </MontserratScope>
  );
}
