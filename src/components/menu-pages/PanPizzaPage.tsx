import type React from 'react';
import Link from 'next/link';
import Photo from './Photo';
import { ArrowRight } from 'lucide-react';
import type { Faq, MenuItem } from '@/data/types';
import { PRICE_SOURCE } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';
import { PAN_UPDATED } from './dates';
import { AllergenFacts, RewardsMath, rewardPct } from './extras';
import {
  BAND,
  BODY,
  BRAND,
  Byline,
  EDGE,
  GRAY,
  INK,
  LINK,
  MUTED,
  MoreLinks,
  PageShell,
  SOFT,
  SectionHead,
  WHITE,
  area,
  checkedPrice,
  usd,
} from './ui';

/*
 * Handmade Pan. The Columbus cart did not include a pan pizza, so the pan
 * price is our estimate. Pan calories are published: Domino's Nutrition
 * Guide (September 2025) gives the crust, sauce and cheese per eighth.
 * Every comparison is made against the large hand tossed cheese pizza,
 * which was checked in the cart.
 */

const PUBLISHED = '2026-09-17';
const UPDATED = PAN_UPDATED;

const PAN_INCHES = 12;
const LARGE_INCHES = 14;
const LARGE_SLICE_CAL = 290; // printed in the cart, 1/8 of a large hand tossed
const MEDIUM_HT_EST = 11.99; // our estimate, medium hand tossed cheese
const TOPPING_EST = 1.5; // our estimate, per topping
const MIX_MATCH = 6.99; // reported
const SLICES = 8;
/* Domino's Nutrition Guide, September 2025, per 1/8 of a 12-inch cheese pizza. */
const GUIDE_DATE = 'September 2025';
const GUIDE = {
  pan: { crust: 190, 'garlic oil': 0, sauce: 5, cheese: 100 },
  handTossed: { crust: 110, 'garlic oil': 10, sauce: 10, cheese: 70 },
};
type GuideRow = (typeof GUIDE)['pan'];
const guideTotal = (g: GuideRow) => g.crust + g['garlic oil'] + g.sauce + g.cheese;
const PAN_SLICE_CAL = guideTotal(GUIDE.pan);
const GUIDE_LARGE_TOTAL = 160 + 15 + 10 + 100; // the same guide's large hand tossed cheese slice

type Source = 'Checked' | 'Published' | 'Estimate' | 'Reported';

const cents = (n: number) => `${(n * 100).toFixed(1)}¢`;
const pct = (n: number) => `${Math.round(n * 100)}%`;

/** One section: heading in a narrow left column, content on the right. */
function Part({
  no,
  id,
  title,
  note,
  tone,
  children,
}: {
  no: string;
  id: string;
  title: string;
  note: React.ReactNode;
  tone: 'white' | 'gray';
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={`${tone === 'gray' ? GRAY : WHITE} ${BAND} scroll-mt-24`}>
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[17rem_1fr] lg:gap-14">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-brand">Part {no}</p>
          <h2 id={id} className={`mt-2 text-[1.55rem] font-extrabold uppercase leading-tight ${INK} sm:text-[1.8rem]`}>
            {title}
          </h2>
          <p className={`mt-3 text-[15px] leading-relaxed ${MUTED}`}>{note}</p>
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}

function Tag({ source }: { source: Source }) {
  const tone = {
    Checked: 'bg-navy-soft text-navy-dark',
    Published: 'bg-[#EEF2F7] text-[#1F2937]',
    Estimate: 'bg-[#F3F4F6] text-[#4B5563]',
    Reported: 'bg-navy-soft text-brand-dark',
  };
  return <span className={`inline-block px-2 py-0.5 text-[11.5px] font-bold ${tone[source]}`}>{source}</span>;
}

export default function PanPizzaPage({ item }: { item: MenuItem }) {
  const checkedOn = formatLongDate(PRICE_SOURCE.checkedOn);
  const pan = item.price;
  const panSliceCal = PAN_SLICE_CAL;
  const large = checkedPrice('Large (14") Hand Tossed Pizza (cheese)');

  const panArea = area(PAN_INCHES);
  const largeArea = area(LARGE_INCHES);
  const share = panArea / largeArea;
  const areaGap = Math.round(largeArea - panArea);

  const panPerSq = pan / panArea;
  const largePerSq = large / largeArea;
  const mediumPerSq = MEDIUM_HT_EST / panArea;
  const pricePremium = panPerSq / largePerSq - 1;

  const panCal = panSliceCal * SLICES;
  const largeCal = LARGE_SLICE_CAL * SLICES;
  const panCalSq = panCal / panArea;
  const largeCalSq = largeCal / largeArea;
  const calPremium = panCalSq / largeCalSq - 1;
  const panPerDollar = Math.round(panCal / pan);
  const largePerDollar = Math.round(largeCal / large);

  const panSliceSq = panArea / SLICES;
  const largeSliceSq = largeArea / SLICES;
  const upcharge = pan - MEDIUM_HT_EST;
  const specialty = checkedPrice('MeatZZa');
  const crustGap = GUIDE.pan.crust - GUIDE.handTossed.crust;

  const bars = [
    { name: 'Large hand tossed', size: `${LARGE_INCHES} in`, value: largePerSq, source: 'Checked' as Source },
    { name: 'Medium hand tossed', size: `${PAN_INCHES} in`, value: mediumPerSq, source: 'Estimate' as Source },
    { name: 'Medium pan', size: `${PAN_INCHES} in`, value: panPerSq, source: 'Estimate' as Source },
  ];
  const maxBar = Math.max(...bars.map((b) => b.value));

  const ladder = [0, 1, 2, 3, 4, 5].map((n) => ({ n, price: pan + n * TOPPING_EST }));

  const faqs: Faq[] = [
    {
      question: `How much is a ${BRAND.name} pan pizza?`,
      answer: `About ${usd(pan)} for a medium cheese pan pizza, by our estimate. We have not checked a pan price in a cart. For comparison, a large hand tossed cheese pizza was ${usd(large)} at the Columbus store we checked on ${checkedOn}.`,
    },
    {
      question: `What size is ${BRAND.name} pan pizza?`,
      answer: `Handmade Pan is listed in one size, a ${PAN_INCHES}-inch medium. That is about ${Math.round(panArea)} square inches, or ${pct(share)} of a ${LARGE_INCHES}-inch large. Domino's nutrition guide lists pan only at 12 inches.`,
    },
    {
      question: 'Does pan crust cost more than hand tossed?',
      answer: `By our estimates a medium pan is about ${usd(upcharge)} more than a medium hand tossed (${usd(pan)} against ${usd(MEDIUM_HT_EST)}). Per square inch it costs ${cents(panPerSq)}, against ${cents(largePerSq)} for the large hand tossed we checked.`,
    },
    {
      question: 'How many calories are in a slice of pan pizza?',
      answer: `About ${panSliceCal} per eighth of a medium cheese pan pizza, adding up the parts in ${BRAND.name} ${GUIDE_DATE} nutrition guide, or ${panCal.toLocaleString('en-US')} for the whole pizza. That is ${panCal - largeCal} more than a whole large hand tossed (${LARGE_SLICE_CAL} a slice in the cart), even though the large slice is ${pct(largeSliceSq / panSliceSq - 1)} bigger.`,
    },
    {
      question: 'Why does pan crust have more calories than hand tossed?',
      answer: `Mostly the crust itself. In ${BRAND.name} ${GUIDE_DATE} nutrition guide, the medium pan crust is ${GUIDE.pan.crust} calories an eighth against ${GUIDE.handTossed.crust} for medium hand tossed, ${crustGap} more a slice before any toppings. The cheese-only pan also lists more cheese, ${GUIDE.pan.cheese} against ${GUIDE.handTossed.cheese}. Hand tossed gets a ${GUIDE.handTossed['garlic oil']}-calorie garlic oil blend that pan does not.`,
    },
    {
      question: 'Is a medium pan or a large hand tossed better value?',
      answer: `It depends on what you count. On calories per dollar the pan is ahead, about ${panPerDollar} against ${largePerDollar}. On pizza per dollar the large wins: ${areaGap} more square inches for ${usd(large - pan)} more.`,
    },
    {
      question: 'Can I use pan crust in Mix & Match or with Rewards?',
      answer: `Both are medium pizza offers, and medium is the only pan size. The reports we have do not say whether pan is included or carries an extra charge, so check the price the cart shows before you pay.`,
    },
    {
      question: 'Is pan pizza crust dairy-free?',
      answer: "No. The guide's crust rows mark the Handmade Pan crust for milk, soy and wheat, the same as hand tossed. Crunchy Thin is the crust without a milk mark.",
    },
    {
      question: 'Can the free Rewards pizza be a pan pizza?',
      answer: 'The reward is reported as a medium two-topping pizza, and pan is a medium, but the reports do not say whether pan is allowed or adds a charge. The cart shows it when you redeem.',
    },
  ];

  const sources: { figure: string; value: string; source: Source }[] = [
    { figure: 'Large hand tossed cheese', value: usd(large), source: 'Checked' },
    { figure: 'Large hand tossed calories, per eighth', value: String(LARGE_SLICE_CAL), source: 'Checked' },
    { figure: `Large specialty pizza (e.g. MeatZZa)`, value: usd(specialty), source: 'Checked' },
    { figure: 'Medium pan cheese', value: usd(pan), source: 'Estimate' },
    { figure: 'Medium pan calories, per eighth', value: String(panSliceCal), source: 'Published' },
    { figure: 'Pan crust vs hand tossed crust, per eighth (12 in)', value: `${GUIDE.pan.crust} vs ${GUIDE.handTossed.crust}`, source: 'Published' },
    { figure: 'Medium hand tossed cheese', value: usd(MEDIUM_HT_EST), source: 'Estimate' },
    { figure: 'Each added topping', value: usd(TOPPING_EST), source: 'Estimate' },
    { figure: 'Mix & Match medium, 2 toppings', value: usd(MIX_MATCH), source: 'Reported' },
  ];

  return (
    <PageShell
      item={item}
      h1={`${BRAND.name} Pan Pizza Price, Size and Calories`}
      description={`${BRAND.name} Handmade Pan comes only as a ${PAN_INCHES}-inch medium, about ${usd(pan)} by our estimate.`}
      published={PUBLISHED}
      updated={UPDATED}
      faqs={faqs}
    >
      {/* Hero: centered on white, with a spec strip underneath */}
      <header className={`${WHITE} border-t-[6px] border-brand`}>
        <div className="mx-auto max-w-3xl px-4 pb-12 pt-12 text-center sm:pt-14">
          <p className={`text-[13px] font-bold uppercase tracking-[0.16em] ${SOFT}`}>Handmade Pan · Medium only</p>
          <h1 className={`mt-4 text-[2.2rem] font-extrabold uppercase leading-[1.06] ${INK} sm:text-[3.1rem]`}>
            {BRAND.name} Pan Pizza <span className="text-brand">Price</span>, Size and Calories
          </h1>
          <p className={`mx-auto mt-5 max-w-2xl text-[17px] leading-[1.75] ${BODY}`}>
            {BRAND.name} pan pizza comes in one size, a {PAN_INCHES}-inch medium. By our estimate a cheese pan costs about{' '}
            {usd(pan)}, which is {usd(large - pan)} less than the {usd(large)} large hand tossed we checked, for{' '}
            {pct(1 - share)} less pizza.
          </p>
          <div className="mt-6 flex justify-center">
            <Byline updated={UPDATED} />
          </div>
        </div>
        <dl className="grid grid-cols-2 bg-navy-dark text-white lg:grid-cols-4">
          {[
            { label: 'The only size', value: `${PAN_INCHES} in`, note: `${Math.round(panArea)} sq in` },
            { label: 'Cheese pan', value: `~${usd(pan)}`, note: 'Estimate' },
            { label: 'Calories a slice', value: String(panSliceCal), note: 'Published, per eighth' },
            { label: 'Calories per dollar', value: String(panPerDollar), note: `Large hand tossed: ${largePerDollar}` },
          ].map((s, i) => (
            <div
              key={s.label}
              className={`px-4 py-6 text-center ${i % 2 === 1 ? 'border-l border-white/20' : ''} ${i >= 2 ? 'border-t border-white/20 lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l' : ''}`}
            >
              <dt className="text-[12px] font-bold uppercase tracking-[0.1em] text-white/80">{s.label}</dt>
              <dd className="mt-1.5 text-[1.9rem] font-extrabold tabular-nums leading-none sm:text-[2.2rem]">{s.value}</dd>
              <dd className="mt-1.5 text-[12.5px] text-white/80">{s.note}</dd>
            </div>
          ))}
        </dl>
      </header>

      <Part
        no="1"
        id="size"
        tone="white"
        title="One size: 12 inches"
        note={`The pan sits inside a ${LARGE_INCHES}-inch large with a ring to spare.`}
      >
        <div className="grid items-center gap-8 sm:grid-cols-[minmax(0,15rem)_1fr]">
          <figure className="mx-auto w-full max-w-[15rem]">
            <svg viewBox="0 0 320 320" role="img" aria-labelledby="size-svg-title" className="h-auto w-full">
              <title id="size-svg-title">{`A ${PAN_INCHES}-inch pan pizza drawn inside the outline of a ${LARGE_INCHES}-inch large`}</title>
              <circle cx="160" cy="160" r="150" fill="#F9FAFB" stroke="#9CA3AF" strokeWidth="2" strokeDasharray="7 6" />
              <circle cx="160" cy="160" r={(150 * PAN_INCHES) / LARGE_INCHES} fill="#E5F4FC" stroke="#0090E2" strokeWidth="3" />
              {[0, 45, 90, 135].map((deg) => {
                const r = (150 * PAN_INCHES) / LARGE_INCHES;
                const rad = (deg * Math.PI) / 180;
                return (
                  <line
                    key={deg}
                    x1={(160 - r * Math.cos(rad)).toFixed(2)}
                    y1={(160 - r * Math.sin(rad)).toFixed(2)}
                    x2={(160 + r * Math.cos(rad)).toFixed(2)}
                    y2={(160 + r * Math.sin(rad)).toFixed(2)}
                    stroke="#0090E2"
                    strokeOpacity="0.35"
                    strokeWidth="1.5"
                  />
                );
              })}
            </svg>
            <figcaption className={`mt-4 space-y-1.5 text-[13.5px] ${BODY}`}>
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 shrink-0 border-2 border-navy bg-navy-soft" aria-hidden="true" />
                Pan, {PAN_INCHES} in: {Math.round(panArea)} sq in
              </span>
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 shrink-0 border-2 border-dashed border-[#9CA3AF]" aria-hidden="true" />
                Large, {LARGE_INCHES} in: {Math.round(largeArea)} sq in
              </span>
            </figcaption>
          </figure>
          <div className={`space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
            <p>
              Domino’s nutrition guide lists Handmade Pan in one size, a {PAN_INCHES}-inch medium, while hand
              tossed comes in several sizes. At launch in 2012, Domino’s described the pan as having two layers of
              cheese and toppings to the edge. A{' '}
              {PAN_INCHES}-inch circle is about {Math.round(panArea)} square inches. A {LARGE_INCHES}-inch large is about{' '}
              {Math.round(largeArea)}, so the pan covers {pct(share)} of a large and is {areaGap} square inches smaller.
            </p>
            <p>
              Both are given in eighths in the nutrition figures, so a slice of pan is about {panSliceSq.toFixed(1)}{' '}
              square inches and a slice of large is about {largeSliceSq.toFixed(1)}. Eight slices of each is not the
              same amount of pizza.
            </p>
            <p>
              For a group, that means more pans rather than a bigger one. Four pan pizzas come to about{' '}
              {Math.round(panArea * 4)} square inches, a little less than three larges at {Math.round(largeArea * 3)}.
            </p>
          </div>
        </div>
      </Part>

      <Part
        no="2"
        id="price"
        tone="gray"
        title="What each square inch costs"
        note="Price divided by area, for a cheese pizza with no toppings."
      >
        <figure className={`${WHITE} ${EDGE} p-5 sm:p-7`}>
          <figcaption className={`text-[13px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>Cents per square inch</figcaption>
          <div className="mt-6 grid h-56 grid-cols-3 items-end gap-3 sm:gap-6">
            {bars.map((b) => (
              <div key={b.name} className="flex h-full flex-col justify-end text-center">
                <p className={`text-[1.2rem] font-extrabold tabular-nums sm:text-[1.5rem] ${b.name === 'Medium pan' ? 'text-brand' : INK}`}>
                  {cents(b.value)}
                </p>
                <div
                  className={`mt-2 w-full ${b.name === 'Medium pan' ? 'bg-brand' : b.source === 'Checked' ? 'bg-navy' : 'bg-[#9CA3AF]'}`}
                  style={{ height: `${(b.value / maxBar) * 75}%` }}
                  aria-hidden="true"
                />
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-3 border-t border-[#E5E7EB] pt-3 text-center sm:gap-6">
            {bars.map((b) => (
              <div key={b.name}>
                <p className={`text-[13px] font-bold leading-snug sm:text-[14px] ${INK}`}>{b.name}</p>
                <p className={`mt-0.5 text-[12.5px] ${MUTED}`}>{b.size}</p>
                <div className="mt-1.5">
                  <Tag source={b.source} />
                </div>
              </div>
            ))}
          </div>
        </figure>
        <div className={`mt-7 space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            The large hand tossed is the cheapest pizza per square inch here at {cents(largePerSq)}. A medium pan works
            out to about {cents(panPerSq)}, which is {pct(pricePremium)} more for the same area.
          </p>
          <p>
            Some of that gap is just size, since bigger pizzas cost less per inch. The rest is the crust: by our
            estimates a medium pan is about {usd(upcharge)} more than a medium hand tossed of the same size. Read more on
            how size changes value in our{' '}
            <Link href="/posts/large-vs-medium-pizza-value" className={LINK}>
              large vs medium guide
            </Link>
            .
          </p>
        </div>
      </Part>

      <Part
        no="3"
        id="calories"
        tone="white"
        title="More calories than a large"
        note="Whole-pizza calories, from eight slices of each."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className={`${EDGE} border-t-4 border-t-navy p-6`}>
            <p className={`text-[13px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>Whole pizza</p>
            <p className={`mt-3 flex flex-wrap items-baseline gap-x-3 text-[2.2rem] font-extrabold tabular-nums leading-none ${INK}`}>
              {panCal.toLocaleString('en-US')}
              <span className={`text-[1.1rem] font-bold ${MUTED}`}>vs</span>
              {largeCal.toLocaleString('en-US')}
            </p>
            <p className={`mt-3 text-[14.5px] leading-relaxed ${BODY}`}>
              A medium pan comes to {panCal - largeCal} more calories than a large hand tossed, though the pan is{' '}
              {pct(1 - share)} smaller.
            </p>
          </div>
          <div className={`${EDGE} border-t-4 border-t-brand p-6`}>
            <p className={`text-[13px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>Per square inch</p>
            <p className={`mt-3 flex items-baseline gap-3 text-[2.2rem] font-extrabold tabular-nums leading-none ${INK}`}>
              {panCalSq.toFixed(1)}
              <span className={`text-[1.1rem] font-bold ${MUTED}`}>vs</span>
              {largeCalSq.toFixed(1)}
            </p>
            <p className={`mt-3 text-[14.5px] leading-relaxed ${BODY}`}>
              The pan packs about {pct(calPremium)} more calories into each square inch of pizza.
            </p>
          </div>
        </div>

        <figure className={`mt-8 ${EDGE}`}>
          <figcaption className={`border-b border-[#E5E7EB] ${GRAY} px-5 py-3 text-[13.5px] font-bold ${INK}`}>
            Where the extra calories come from
            <span className={`block text-[12.5px] font-normal ${MUTED}`}>
              Per eighth of a {PAN_INCHES}-inch cheese pizza, Domino’s Nutrition Guide, {GUIDE_DATE}
            </span>
          </figcaption>
          <table className="w-full text-left text-[15px]">
            <thead className={`text-[12.5px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-5 py-3">Part</th>
                <th scope="col" className="px-5 py-3 text-right">Pan</th>
                <th scope="col" className="px-5 py-3 text-right">Hand tossed</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] tabular-nums ${BODY}`}>
              {(['crust', 'garlic oil', 'sauce', 'cheese'] as const).map((k) => (
                <tr key={k} className={k === 'crust' ? 'bg-navy-soft' : ''}>
                  <th scope="row" className={`px-5 py-3 font-semibold capitalize ${INK}`}>{k}</th>
                  <td className={`px-5 py-3 text-right font-bold ${k === 'crust' ? 'text-brand-dark' : INK}`}>{GUIDE.pan[k]}</td>
                  <td className="px-5 py-3 text-right">{GUIDE.handTossed[k]}</td>
                </tr>
              ))}
              <tr className="border-t-2 border-navy">
                <th scope="row" className={`px-5 py-3 font-extrabold ${INK}`}>Total</th>
                <td className={`px-5 py-3 text-right font-extrabold ${INK}`}>{guideTotal(GUIDE.pan)}</td>
                <td className={`px-5 py-3 text-right font-extrabold ${INK}`}>{guideTotal(GUIDE.handTossed)}</td>
              </tr>
            </tbody>
          </table>
        </figure>

        <div className={`mt-7 space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            At the same {PAN_INCHES}-inch size, the pan crust alone is {GUIDE.pan.crust} calories an eighth against{' '}
            {GUIDE.handTossed.crust} for hand tossed. That is {crustGap} more a slice, or {crustGap * SLICES} over the whole
            pizza, before the cheese. The cheese-only pan also lists more cheese, {GUIDE.pan.cheese} against{' '}
            {GUIDE.handTossed.cheese}.
          </p>
          <p>
            The same guide adds up to {GUIDE_LARGE_TOTAL} for a large hand tossed cheese slice, and the cart we checked
            printed {LARGE_SLICE_CAL}, so the two sources agree within {LARGE_SLICE_CAL - GUIDE_LARGE_TOTAL}{" "}calories.
            That is why we use the guide’s {panSliceCal} for the pan, which was not in the cart.
          </p>
          <p>
            Per dollar, the pan gives about {panPerDollar} calories against {largePerDollar} for the large. If you want a
            lighter base instead, our{' '}
            <Link href="/menus-prices/thin-crust-build-your-own" className={LINK}>
              thin crust page
            </Link>{' '}
            has the numbers.
          </p>
        </div>
      </Part>

      <Part
        no="4"
        id="toppings"
        tone="gray"
        title="Adding toppings"
        note={`Each topping at about ${usd(TOPPING_EST)}, our estimate.`}
      >
        <div className={`${WHITE} ${EDGE}`}>
          <table className="w-full text-left text-[15px]">
            <caption className="sr-only">Estimated medium pan pizza price by number of toppings</caption>
            <thead className={`text-[12.5px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-5 py-3">Toppings</th>
                <th scope="col" className="px-5 py-3 text-right">Medium pan</th>
                <th scope="col" className="hidden px-5 py-3 text-right sm:table-cell">Per sq in</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {ladder.map((r) => {
                const near = r.n === 4;
                return (
                  <tr key={r.n} className={near ? 'bg-navy-soft' : ''}>
                    <th scope="row" className={`px-5 py-3.5 font-semibold ${INK}`}>
                      {r.n === 0 ? 'Cheese only' : `${r.n} topping${r.n > 1 ? 's' : ''}`}
                    </th>
                    <td className={`px-5 py-3.5 text-right font-bold tabular-nums ${near ? 'text-brand-dark' : INK}`}>
                      ~{usd(r.price)}
                    </td>
                    <td className="hidden px-5 py-3.5 text-right tabular-nums sm:table-cell">{cents(r.price / panArea)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className={`mt-7 space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            At four toppings a medium pan comes to about {usd(ladder[4].price)}. A large specialty pizza such as
            MeatZZa was {usd(specialty)} in the cart, only {usd(specialty - ladder[4].price)} more, and it is a{' '}
            {LARGE_INCHES}-inch pizza with {areaGap} more square inches.
          </p>
          <p>
            So if pan is not the point and you want four or more toppings, price the large specialty first. The{' '}
            <Link href="/menus-prices/hand-tossed-build-your-own" className={LINK}>
              hand tossed page
            </Link>{' '}
            shows which specialties cost less than the same build.
          </p>
        </div>
      </Part>

      <Part
        no="5"
        id="deals"
        tone="white"
        title="Medium deals and pan"
        note="Pan is a medium, so medium offers are the ones that could apply."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className={`${GRAY} ${EDGE} p-6`}>
            <Tag source="Reported" />
            <p className={`mt-3 text-[18px] font-extrabold ${INK}`}>Mix & Match, {usd(MIX_MATCH)}</p>
            <p className={`mt-2 text-[14.5px] leading-relaxed ${BODY}`}>
              Reported as a medium two-topping pizza for {usd(MIX_MATCH)}. On our estimate a two-topping pan is about{' '}
              {usd(ladder[2].price)} at menu price.
            </p>
          </div>
          <div className={`${GRAY} ${EDGE} p-6`}>
            <Tag source="Reported" />
            <p className={`mt-3 text-[18px] font-extrabold ${INK}`}>Rewards, 60 points</p>
            <p className={`mt-2 text-[14.5px] leading-relaxed ${BODY}`}>
              Reported as a free medium two-topping pizza. Signed-in orders of $5 or more earn 10 points each. More in
              our{' '}
              <Link href="/rewards" className={LINK}>
                rewards guide
              </Link>
              .
            </p>
          </div>
        </div>
        <p className={`mt-7 text-[16px] leading-[1.75] ${BODY}`}>
          Neither report says whether pan crust is included or adds a charge. The online builder shows a price change
          when you pick a crust, so choose Handmade Pan before you check out and look at the total. Current offers are
          on our{' '}
          <Link href="/coupons" className={LINK}>
            deals page
          </Link>
          .
        </p>
      </Part>

      <AllergenFacts
        head={
          <div className="mx-auto max-w-3xl">
            <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-brand">Part 6</p>
            <h2 id="allergens" className={`mt-2 text-[1.55rem] font-extrabold uppercase leading-tight ${INK} sm:text-[1.8rem]`}>
              Allergens in the pan crust
            </h2>
          </div>
        }
        variant="chips"
        tone="gray"
      >
        <p>
          The Handmade Pan crust row in the guide is marked for milk, soy and wheat, the same as hand tossed; Crunchy Thin
          is the crust without a milk mark. With cheese on top, a cheese pan pizza carries the same three marks. Egg, fish,
          nuts and sesame are not marked.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          The guide warns that suppliers vary and kitchens are shared. With a serious allergy, check with the store.
        </p>
      </AllergenFacts>

      <RewardsMath
        head={
          <div className="mx-auto max-w-3xl">
            <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-brand">Part 7</p>
            <h2 id="rewards" className={`mt-2 text-[1.55rem] font-extrabold uppercase leading-tight ${INK} sm:text-[1.8rem]`}>
              Rewards on a pan order
            </h2>
          </div>
        }
        name="medium pan"
        price={pan}
        variant="cards"
        tone="white"
      >
        <p>
          On the earning side, a pan order at about {usd(pan)} by our estimate clears the reported $5 minimum and earns
          10 points, about {rewardPct(pan)}% of the price back. The free reward is a medium too, but whether it can be a
          pan, and at what extra cost, is something the reports do not say.
        </p>
      </RewardsMath>

      {/* Sources as a spec sheet */}
      <Photo
        src="/images/menu/pan-pizza-build-your-own.jpg"
        alt="Thick pan pizza in a black pan showing its tall, airy crust"
        title="Twelve inches is the only size"
        layout="left"
        tone="white"
      >
        There is no small or large Handmade Pan to trade up to. A bigger group has to order two pans or
        switch crust, so compare two 12-inch pans, 226 square inches, with one 14-inch large at 154.
      </Photo>

      <section aria-labelledby="sources" className={`${GRAY} ${BAND}`}>
        <SectionHead
          id="sources"
          title="Where the numbers come from"
          sub={`Checked figures are from the Columbus, OH carryout cart on ${checkedOn}. No pan pizza was in that cart, so pan calories come from ${BRAND.name} ${GUIDE_DATE} nutrition guide.`}
        />
        <div className={`mx-auto mt-9 max-w-3xl ${WHITE} ${EDGE}`}>
          <div className={`flex flex-wrap gap-x-6 gap-y-2 border-b border-[#E5E7EB] px-5 py-3 text-[13px] ${SOFT}`}>
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-navy" aria-hidden="true" /> Checked in the cart
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-navy" aria-hidden="true" /> Published nutrition data
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-[#9CA3AF]" aria-hidden="true" /> Our estimate
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-brand" aria-hidden="true" /> Reported, not tested
            </span>
          </div>
          <dl className="divide-y divide-[#E5E7EB]">
            {sources.map((s) => (
              <div key={s.figure} className="flex items-center justify-between gap-4 px-5 py-3.5">
                <dt className={`flex items-center gap-3 text-[14.5px] ${BODY}`}>
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${s.source === 'Checked' ? 'bg-navy' : s.source === 'Published' ? 'bg-navy' : s.source === 'Reported' ? 'bg-brand' : 'border-2 border-[#9CA3AF]'}`}
                    aria-hidden="true"
                  />
                  {s.figure}
                  <span className="sr-only">({s.source})</span>
                </dt>
                <dd className={`shrink-0 text-[15px] font-bold tabular-nums ${INK}`}>{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className={`mx-auto mt-5 max-w-3xl text-[14px] leading-relaxed ${MUTED}`}>
          Published calories: Domino’s Nutrition Guide ({GUIDE_DATE}), adding crust, garlic oil, sauce and cheese
          per eighth. Areas use the stated diameters. Prices are set by each store, so yours may
          differ.
        </p>
      </section>

      {/* FAQ as a question panel */}
      <section aria-labelledby="faq" className={`${WHITE} ${BAND}`}>
        <SectionHead id="faq" title="Pan pizza questions" />
        <div className={`mx-auto mt-9 max-w-3xl divide-y divide-[#E5E7EB] ${EDGE}`}>
          {faqs.map((f) => (
            <div key={f.question} className="grid grid-cols-[2rem_1fr] gap-4 p-5 sm:p-6">
              <span className="grid h-8 w-8 place-items-center bg-navy text-[14px] font-extrabold text-white" aria-hidden="true">
                Q
              </span>
              <div>
                <h3 className={`text-[17px] font-bold leading-snug ${INK}`}>{f.question}</h3>
                <p className={`mt-2 text-[15px] leading-[1.75] ${BODY}`}>{f.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA: how to see the pan price at your own store */}
      <section aria-labelledby="check" className={`${GRAY} px-4 py-14`}>
        <div className="mx-auto max-w-3xl">
          <h2 id="check" className={`text-[1.35rem] font-extrabold uppercase ${INK}`}>
            Check the pan price at your store
          </h2>
          <ol className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              'Pick your store and carryout or delivery.',
              'Build a medium pizza and choose Handmade Pan.',
              'Add your toppings and read the total before checkout.',
            ].map((t, i) => (
              <li key={t} className={`${WHITE} ${EDGE} p-5`}>
                <span className="text-[1.5rem] font-extrabold leading-none text-brand">{i + 1}</span>
                <p className={`mt-2 text-[14.5px] leading-relaxed ${BODY}`}>{t}</p>
              </li>
            ))}
          </ol>
          <Link
            href="/store-locator"
            className="mt-6 inline-flex items-center gap-2 bg-navy-dark px-5 py-3 text-[15px] font-bold text-white transition hover:bg-navy"
          >
            Find a store
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <MoreLinks
        links={[
          { href: '/menus-prices/hand-tossed-build-your-own', label: 'Hand tossed' },
          { href: '/menus-prices/thin-crust-build-your-own', label: 'Thin crust' },
          { href: '/menus-prices/classic-cheese-pizza', label: 'Cheese pizza' },
          { href: '/posts/large-vs-medium-pizza-value', label: 'Large vs medium' },
          { href: '/posts/hand-tossed-vs-thin-crust-vs-pan', label: 'Crusts compared' },
          { href: '/coupons', label: 'Deals' },
        ]}
      />
    </PageShell>
  );
}
