import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import PartyCalculator from '@/components/PartyCalculator';
import { BAND, BODY, Byline, EDGE, FaqGrid, GRAY, INK, LINK, MUTED, MontserratScope, SectionHead, WHITE, usd } from '@/components/menu-pages/ui';
import { MEDIUM_SLICE, party } from '@/lib/order-calc';
import { generatePageSEO } from '@/lib/seo-config';
import { breadcrumbSchema, faqSchema } from '@/lib/seo/schema';
import { PAGE_DATES } from '@/lib/page-dates';
import { PRICE_SOURCE } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';

const PAGE_UPDATED = PAGE_DATES['/party-calculator'];
const CRUMBS = [
  { name: 'Home', path: '/' },
  { name: 'Party Calculator', path: '/party-calculator' },
];

const base = { kids: 0, slices: 3, vegetarians: 0, glasses: 0 };
/** Cost a head for every group size from 6 to 20, to show where rounding up bites. */
const HEADS = Array.from({ length: 15 }, (_, i) => ({ n: i + 6, ...party({ ...base, adults: i + 6 }) }));
const MAX_EACH = Math.max(...HEADS.map((h) => h.pickup.each));
const DEAR = [...HEADS].sort((a, b) => b.pickup.each - a.pickup.each)[0];
const EXACT = HEADS.filter((h) => h.spare === 0);
const CHEAP = [...HEADS].sort((a, b) => a.pickup.each - b.pickup.each)[0];

const CROWDS = [10, 15, 20, 30, 40, 50].map((n) => ({ n, ...party({ ...base, adults: n, glasses: 1 }) }));
const TWENTY = CROWDS.find((c) => c.n === 20)!;

const FAQS = [
  {
    question: 'How many Domino’s pizzas do I need for 20 people?',
    answer: `${TWENTY.larges} large pizzas if pizza is the whole meal, at three slices each. With plenty of sides, two slices each is enough and ${party({ ...base, adults: 20, slices: 2 }).larges} larges will do.`,
  },
  {
    question: 'How much does pizza for 20 people cost?',
    answer: `${usd(TWENTY.pickup.food)} for ${TWENTY.larges} large 1-topping pizzas on the $7.99 carryout deal, or at least ${usd(TWENTY.menu.food)} at menu price, before tax. Four 2-liters add ${usd(TWENTY.drinks)}.`,
  },
  {
    question: 'How many slices does a child eat?',
    answer: 'We count a child as half an adult, so one or two slices. Teenagers are better counted as adults.',
  },
  {
    question: 'How many mediums equal a large?',
    answer: `A medium is 12 inches across and a large 14, so a medium has ${Math.round(MEDIUM_SLICE * 100)}% of the area. Both are cut in eight, so count medium slices as about three-quarters of a large one.`,
  },
  {
    question: 'Can I use the $7.99 deal for ten pizzas?',
    answer: 'Some stores allow it and some limit it. Ask before you plan around it, and ask a day ahead for a big order so the kitchen can schedule it.',
  },
  {
    question: 'How do I plan for vegetarians?',
    answer: 'The calculator gives them their share of the pizzas, rounded up. Meat eaters take cheese slices too, so put the meat-free boxes out last or label them.',
  },
];

export const metadata: Metadata = generatePageSEO({
  title: 'Domino’s Party Calculator: How Much Pizza to Order',
  description:
    'Enter adults, children and vegetarians to see how many Domino’s pizzas and 2-liters to order, the cost on each deal, and the group sizes that waste most.',
  path: '/party-calculator',
  keywords: ['pizza party calculator', 'how many dominos pizzas for 20 people', 'dominos party order', 'how much pizza to order'],
});

export default function PartyCalculatorPage() {
  return (
    <MontserratScope className="-mb-20">
      <JsonLd data={[breadcrumbSchema(CRUMBS), faqSchema(FAQS)]} />
      <div className={WHITE}>
        <div className="mx-auto max-w-5xl px-4">
          <Breadcrumbs crumbs={CRUMBS} />
        </div>
      </div>

      <header className={`${WHITE} px-4 pb-12 pt-4`}>
        <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-[1fr_1fr] md:items-center">
          <div>
            <h1 className={`text-[2.1rem] font-extrabold leading-[1.08] tracking-tight ${INK} sm:text-[2.8rem]`}>
              How much Domino’s to order for a party
            </h1>
            <p className={`mt-4 text-[17px] leading-[1.75] ${BODY}`}>
              Move the sliders to your guest list. You get the number of pizzas and bottles, and the bill on each deal.
            </p>
            <div className="mt-5">
              <Byline updated={PAGE_UPDATED} />
            </div>
          </div>
          <div className="relative aspect-[16/10]">
            <Image src="/images/posts/group-ordering-pizza-for-a-party.jpg" alt="A group of friends reaching for slices from several pizzas on a crowded table" fill priority sizes="(min-width: 768px) 500px, 100vw" className="object-cover" />
          </div>
        </div>
      </header>

      <section aria-label="Party calculator" className={`${GRAY} px-4 py-12`}>
        <PartyCalculator />
      </section>

      <section aria-labelledby="heads" className={`${WHITE} ${BAND}`}>
        <SectionHead id="heads" title="The awkward group sizes" sub="Cost a head in pizza alone, three slices each, larges at $7.99. Pizzas come whole, so some guest lists pay for slices nobody eats." />
        <ul className="mx-auto mt-10 max-w-3xl space-y-1.5">
          {HEADS.map((h) => (
            <li key={h.n} className="grid grid-cols-[5.2rem_1fr_8.2rem] items-center gap-3 text-[14px]">
              <span className={`font-semibold ${INK}`}>{h.n} people</span>
              <span className="h-4 bg-[#F3F4F6]" aria-hidden="true">
                <span className={`block h-full ${h.spare === 0 ? 'bg-navy' : h.spare >= 5 ? 'bg-brand' : 'bg-[#9CA3AF]'}`} style={{ width: `${(h.pickup.each / MAX_EACH) * 100}%` }} />
              </span>
              <span className={`text-right tabular-nums ${BODY}`}>
                <strong className={INK}>{usd(h.pickup.each)}</strong>, {h.spare} spare
              </span>
            </li>
          ))}
        </ul>
        <p className={`mx-auto mt-8 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          {EXACT.map((e) => e.n).join(' and ')} people come out exactly even, at {usd(CHEAP.pickup.each)} a head. The dearest
          list here is {DEAR.n}, at {usd(DEAR.pickup.each)}, with {DEAR.spare} slices left over. When you land on a red bar, drop
          one pizza and add a side: 16 Bread Bites are $5.99 against $7.99 for the pizza, and nobody goes short.
        </p>
      </section>

      <section aria-labelledby="crowds" className={`${GRAY} ${BAND}`}>
        <SectionHead id="crowds" title="Ten to fifty guests" sub="Adults, three slices and one 12 oz glass of soda each. Before tax, fee and tip." />
        <div className="table-scroll mx-auto mt-8 max-w-5xl">
          <table className={`w-full min-w-[42rem] ${EDGE} ${WHITE} text-left text-[14.5px]`}>
            <thead className={`text-[12px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-4 py-3">Guests</th>
                <th scope="col" className="px-4 py-3 text-right">Larges</th>
                <th scope="col" className="px-4 py-3 text-right">2-liters</th>
                <th scope="col" className="px-4 py-3 text-right">Picked up, $7.99 deal</th>
                <th scope="col" className="px-4 py-3 text-right">Mix &amp; Match mediums</th>
                <th scope="col" className="px-4 py-3 text-right">Menu price</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] tabular-nums ${BODY}`}>
              {CROWDS.map((c) => (
                <tr key={c.n}>
                  <th scope="row" className={`px-4 py-3 font-bold ${INK}`}>{c.n}</th>
                  <td className="px-4 py-3 text-right">{c.larges}</td>
                  <td className="px-4 py-3 text-right">{c.bottles}</td>
                  <td className={`px-4 py-3 text-right font-bold ${INK}`}>{usd(c.pickup.total)}</td>
                  <td className="px-4 py-3 text-right">{usd(c.mixMatch.total)} <span className={MUTED}>({c.mediums})</span></td>
                  <td className="px-4 py-3 text-right">{usd(c.menu.total)}+</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mx-auto mt-6 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          If it has to be delivered, the Mix &amp; Match column is the one to read, because the $7.99 price is carryout only. For
          twenty people that costs {usd(TWENTY.mixMatch.total - TWENTY.pickup.total)} more than collecting, before the fee and tip.
        </p>
      </section>

      <section aria-labelledby="how" className={`${WHITE} ${BAND}`}>
        <SectionHead id="how" title="How it counts" />
        <div className={`mx-auto mt-8 grid max-w-5xl gap-8 text-[15.5px] leading-[1.75] sm:grid-cols-3 ${BODY}`}>
          <p><strong className={INK}>Slices.</strong> Two, three or four an adult, half that for a child, then rounded up to whole pizzas of eight slices. This is our planning rule, not a Domino’s guideline.</p>
          <p><strong className={INK}>Prices.</strong> The $13.99 large cheese and $4.49 2-liter are from the cart of {PRICE_SOURCE.store} on {formatLongDate(PRICE_SOURCE.checkedOn)}. Deal prices are as reported on December 10, 2026, and some stores charge more.</p>
          <p><strong className={INK}>Not included.</strong> Gluten-free guests, who need their own 10-inch small. Read our <Link href="/posts/gluten-free-pizza-options-guide" className={LINK}>gluten-free guide</Link> before ordering one.</p>
        </div>
        <p className={`mx-auto mt-8 max-w-5xl text-[15.5px] ${BODY}`}>
          Which sides are worth adding, and a priced order for twelve, are in the{' '}
          <Link href="/posts/group-ordering-pizza-for-a-party" className={LINK}>group ordering guide</Link>. For fees, tip and tax, use the{' '}
          <Link href="/calculator" className={LINK}>order calculator</Link>.
        </p>
      </section>

      <FaqGrid id="faq" title="Party order questions" faqs={FAQS} />
      <div className={`${GRAY} pb-16`} />
    </MontserratScope>
  );
}
