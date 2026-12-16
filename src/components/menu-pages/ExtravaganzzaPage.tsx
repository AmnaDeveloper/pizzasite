import type React from 'react';
import Link from 'next/link';
import Photo from './Photo';
import { ArrowRight } from 'lucide-react';
import type { Faq, MenuItem } from '@/data/types';
import { PRICE_SOURCE } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';
import { EXTRAVAGANZZA_UPDATED } from './dates';
import {
  BAND,
  BODY,
  BRAND,
  Byline,
  DIAMETER,
  EDGE,
  GRAY,
  INK,
  LINK,
  MUTED,
  MoreLinks,
  PageShell,
  SOFT,
  WHITE,
  area,
  checkedPrice,
  usd,
} from './ui';
import {
  CHEESE_SLICE_WEIGHT,
  DAILY_VALUE,
  GUIDE_DATE,
  SPECIALTIES,
  cartCalories,
  pctDv,
  specialty,
  wholeCaloriesBySize,
} from './specialty-data';
import { AllergenFacts, LighterSwaps, REWARD_PER_ORDER, RewardsMath, rewardPct } from './extras';

/*
 * ExtravaganZZa. Price and calories per slice are from the Columbus cart.
 * Weight, sodium, fat, fiber and protein are from Domino's Nutrition Guide
 * (September 2025). The build-your-own cost uses our topping estimate.
 */

const PUBLISHED = '2026-09-17';
const UPDATED = EXTRAVAGANZZA_UPDATED;
const TOPPING_EST = 1.5;

const TOPPINGS: { name: string; kind: 'Meat' | 'Vegetable' | 'Cheese' }[] = [
  { name: 'Pepperoni', kind: 'Meat' },
  { name: 'Ham', kind: 'Meat' },
  { name: 'Italian sausage', kind: 'Meat' },
  { name: 'Beef', kind: 'Meat' },
  { name: 'Onions', kind: 'Vegetable' },
  { name: 'Green peppers', kind: 'Vegetable' },
  { name: 'Mushrooms', kind: 'Vegetable' },
  { name: 'Black olives', kind: 'Vegetable' },
  { name: 'Extra cheese', kind: 'Cheese' },
];

/* Toppings a build-your-own order would charge for, from the hand tossed page. */
const TOPPING_COUNTS: { name: string; slug: string; count: number }[] = [
  { name: 'ExtravaganZZa', slug: 'extravaganzza', count: 9 },
  { name: 'Pacific Veggie', slug: 'pacific-veggie', count: 8 },
  { name: 'Philly Cheese Steak', slug: 'philly-cheese-steak-pizza', count: 6 },
  { name: 'MeatZZa', slug: 'meatzza', count: 5 },
  { name: 'Memphis BBQ Chicken', slug: 'memphis-bbq-chicken', count: 4 },
];

const KIND_TONE = {
  Meat: 'bg-navy-soft text-brand-dark',
  Vegetable: 'bg-navy-soft text-navy-dark',
  Cheese: 'bg-[#F3F4F6] text-[#374151]',
};

function Head({ tag, id, title, sub }: { tag: string; id: string; title: string; sub?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-4xl">
      <span className="inline-block rounded-full bg-navy-soft px-3 py-1 text-[12px] font-bold uppercase tracking-[0.12em] text-navy-dark">
        {tag}
      </span>
      <h2 id={id} className={`mt-3 text-[1.6rem] font-extrabold leading-tight tracking-tight ${INK} sm:text-[2.05rem]`}>
        {title}
      </h2>
      {sub ? <p className={`mt-2 max-w-2xl text-[16.5px] leading-relaxed ${MUTED}`}>{sub}</p> : null}
    </div>
  );
}

export default function ExtravaganzzaPage({ item }: { item: MenuItem }) {
  const checkedOn = formatLongDate(PRICE_SOURCE.checkedOn);
  const price = checkedPrice('ExtravaganZZa');
  const cheese = checkedPrice('Large (14") Hand Tossed Pizza (cheese)');
  const cal = cartCalories('ExtravaganZZa');
  const meatzzaCal = cartCalories('MeatZZa');
  const g = specialty('ExtravaganZZa');
  const meat = specialty('MeatZZa');

  const build = cheese + TOPPINGS.length * TOPPING_EST;
  const saves = build - price;
  const perTopping = (price - cheese) / TOPPINGS.length;

  const byWeight = [...SPECIALTIES].sort((a, b) => b.weight - a.weight);
  const maxWeight = byWeight[0].weight;
  const lightest = byWeight[byWeight.length - 1];
  const wholeGrams = g.weight * 8;
  const gramsPerDollar = wholeGrams / price;
  const cheeseGramsPerDollar = (CHEESE_SLICE_WEIGHT * 8) / cheese;
  const bySodium = [...SPECIALTIES].sort((a, b) => b.sodium - a.sodium);
  const sodiumRank = bySodium.findIndex((r) => r.cartName === 'ExtravaganZZa') + 1;
  const proteinTop = Math.max(...SPECIALTIES.map((r) => r.protein));
  const scbrCal = cartCalories('Spicy Chicken Bacon Ranch');

  const whole = wholeCaloriesBySize('ExtravaganZZa');
  const sizes = item.sizes.map((s) => ({
    ...s,
    inches: DIAMETER[s.name],
    cents: (s.price / area(DIAMETER[s.name])) * 100,
    whole: whole[s.name],
    // The guide's XL is hand tossed and our XL price is New York Style, so no per-dollar figure there.
    perDollar: s.name === 'Extra Large' ? null : Math.round(whole[s.name] / s.price),
  }));

  const faqs: Faq[] = [
    {
      question: `How much is a large ExtravaganZZa at ${BRAND.name}?`,
      answer: `${usd(price)} before tax for a large hand tossed ExtravaganZZa, copied from the carryout cart of ${PRICE_SOURCE.store} on ${checkedOn}. The other sizes on this page are our estimates.`,
    },
    {
      question: 'What toppings are on the ExtravaganZZa?',
      answer: `Nine: ${TOPPINGS.map((t) => (t.name.startsWith('Italian') ? t.name : t.name.toLowerCase())).join(', ')}. That is four meats, four vegetables and extra cheese on the standard sauce and mozzarella.`,
    },
    {
      question: 'Is the ExtravaganZZa cheaper than building it yourself?',
      answer: `By our estimate, yes. A large cheese pizza was ${usd(cheese)} in the cart, and nine toppings at about ${usd(TOPPING_EST)} each bring a build to about ${usd(build)}. The ExtravaganZZa is ${usd(price)}, about ${usd(saves)} less.`,
    },
    {
      question: 'How many calories are in a slice of ExtravaganZZa?',
      answer: `${cal} per eighth of a large hand tossed, as printed in the cart, or ${(cal * 8).toLocaleString('en-US')} for the whole pizza. ${BRAND.name} ${GUIDE_DATE} nutrition guide lists ${g.guideCalories}.`,
    },
    {
      question: 'How much sodium is in an ExtravaganZZa slice?',
      answer: `${g.sodium} mg per eighth of a large in the ${GUIDE_DATE} nutrition guide, which is ${pctDv(g.sodium, DAILY_VALUE.sodium)}% of the 2,300 mg daily value. Of the ${SPECIALTIES.length} specialty pizzas in both the cart and the guide, it is the highest.`,
    },
    {
      question: 'How can I make an ExtravaganZZa lighter?',
      answer: `Change the crust and the cheese. By our sums from the ${GUIDE_DATE} nutrition guide, Crunchy Thin takes a slice from ${cal} to about ${cal - 75} calories, and light cheese takes about 20 more, so about ${cal - 95} with both. We have not checked whether either change alters the price.`,
    },
    {
      question: 'Does the ExtravaganZZa contain gluten?',
      answer: `Yes. The guide's allergen table marks it for wheat, which contains gluten, as well as milk and soy. It is not marked for egg, fish, nuts or sesame.`,
    },
    {
      question: 'How many people does a large ExtravaganZZa feed?',
      answer: `A large is cut into eight slices, so four people at two slices each, or two to three at three. The whole pizza is ${(cal * 8).toLocaleString('en-US')} calories from the cart figure.`,
    },
    {
      question: 'What is the difference between the ExtravaganZZa and the MeatZZa?',
      answer: `The four vegetables. Both have pepperoni, ham, Italian sausage, beef and extra cheese, and both were ${usd(price)}. The vegetables add ${g.weight - meat.weight} g to each slice and ${cal - meatzzaCal} calories in the cart figures.`,
    },
  ];

  return (
    <PageShell
      item={item}
      h1={`${BRAND.name} ExtravaganZZa Price: ${usd(price)}`}
      description={`A large ${BRAND.name} ExtravaganZZa was ${usd(price)} for nine toppings, about ${usd(saves)} less than building it by our estimate.`}
      published={PUBLISHED}
      updated={UPDATED}
      faqs={faqs}
    >
      {/* Hero: blue, headline left, the nine toppings as an inventory on the right */}
      <header className="bg-navy px-4 py-12 text-white sm:py-16">
        <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-white/85">Specialty pizza · Large</p>
            <h1 className="mt-3 text-[2.2rem] font-extrabold uppercase leading-[1.06] sm:text-[3rem]">
              {BRAND.name} ExtravaganZZa Price:{' '}
              <span className="mt-2 inline-block bg-white px-3 pb-0.5 pt-1 text-brand">{usd(price)}</span>
            </h1>
            <p className="mt-5 max-w-xl text-[17px] leading-[1.75] text-white/90">
              A large ExtravaganZZa was {usd(price)} before tax at the {BRAND.name} we checked in Columbus, Ohio. It
              carries nine toppings, more than any of the specialties we have counted, which by our estimate would cost
              about{' '}
              {usd(build)} to build yourself.
            </p>
            <div className="mt-6">
              <Byline updated={UPDATED} light />
            </div>
          </div>
          <div>
            <p className="text-[12.5px] font-bold uppercase tracking-[0.12em] text-white/85">What is on it</p>
            <ul className="mt-3 grid grid-cols-3 gap-2">
              {TOPPINGS.map((t, i) => (
                <li key={t.name} className="bg-white p-3 text-[#111827]">
                  <span className="text-[11px] font-bold tabular-nums text-[#9CA3AF]">{String(i + 1).padStart(2, '0')}</span>
                  <p className="mt-1 text-[13.5px] font-bold leading-tight sm:text-[14.5px]">{t.name}</p>
                  <span className={`mt-2 inline-block px-1.5 py-0.5 text-[10.5px] font-bold ${KIND_TONE[t.kind]}`}>{t.kind}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </header>

      {/* Build cost */}
      <section aria-labelledby="build" className={`${WHITE} ${BAND}`}>
        <Head
          tag="Price"
          id="build"
          title="What the nine toppings would cost"
          sub="The same pizza built from a cheese base, against the specialty price."
        />
        <div className="mx-auto mt-9 grid max-w-4xl gap-4 md:grid-cols-[1.2fr_1fr]">
          <div className={`${EDGE} ${GRAY} p-6`}>
            <dl className={`space-y-3 text-[15.5px] ${BODY}`}>
              <div className="flex justify-between gap-4">
                <dt>Large cheese pizza <span className="text-[12.5px] font-semibold text-navy-dark">checked</span></dt>
                <dd className={`font-bold tabular-nums ${INK}`}>{usd(cheese)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>
                  9 toppings × about {usd(TOPPING_EST)} <span className={`text-[12.5px] ${MUTED}`}>estimate</span>
                </dt>
                <dd className={`font-bold tabular-nums ${INK}`}>{usd(TOPPINGS.length * TOPPING_EST)}</dd>
              </div>
              <div className="flex justify-between gap-4 border-t-2 border-navy pt-3">
                <dt className={`font-bold ${INK}`}>Built yourself</dt>
                <dd className={`font-extrabold tabular-nums ${INK}`}>about {usd(build)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className={`font-bold ${INK}`}>ExtravaganZZa</dt>
                <dd className="font-extrabold tabular-nums text-brand-dark">{usd(price)}</dd>
              </div>
            </dl>
            <p className={`mt-5 border-t border-[#E5E7EB] pt-4 text-[14.5px] leading-relaxed ${BODY}`}>
              The specialty costs {usd(price - cheese)} more than a cheese pizza. Spread over nine toppings, that is
              about <strong className={INK}>{usd(perTopping)} a topping</strong>, against about {usd(TOPPING_EST)} when you
              add them one by one.
            </p>
          </div>
          <div className={`${EDGE} p-6`}>
            <p className={`text-[13px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>Toppings for {usd(price)}</p>
            <ul className="mt-4 space-y-3">
              {TOPPING_COUNTS.map((r) => (
                <li key={r.slug}>
                  <div className="flex justify-between text-[14px]">
                    {r.slug === 'extravaganzza' ? (
                      <span className={`font-bold ${INK}`}>{r.name}</span>
                    ) : (
                      <Link href={`/menus-prices/${r.slug}`} className={`${BODY} hover:text-brand-dark hover:underline`}>
                        {r.name}
                      </Link>
                    )}
                    <span className={`font-bold tabular-nums ${INK}`}>{r.count}</span>
                  </div>
                  <span
                    className={`mt-1 block h-2 ${r.slug === 'extravaganzza' ? 'bg-brand' : 'bg-navy'}`}
                    style={{ width: `${(r.count / 9) * 100}%` }}
                    aria-hidden="true"
                  />
                </li>
              ))}
            </ul>
            <p className={`mt-4 text-[13px] leading-relaxed ${MUTED}`}>
              Toppings you would pay for on a build. All five were {usd(price)} in the cart.
            </p>
          </div>
        </div>
        <p className={`mx-auto mt-6 max-w-4xl text-[15.5px] leading-[1.75] ${BODY}`}>
          The saving only counts if you want all nine. If you would pick off the olives and mushrooms, compare the{' '}
          <Link href="/menus-prices/meatzza" className={LINK}>
            MeatZZa
          </Link>
          , which has the same meats and extra cheese for the same price, or the{' '}
          <Link href="/menus-prices/hand-tossed-build-your-own" className={LINK}>
            build-your-own ladder
          </Link>
          .
        </p>
      </section>

      {/* Weight */}
      <Photo
        src="/images/menu/loaded-supreme-pizza.webp"
        alt="Fully loaded pizza with pepperoni, sausage, peppers, onions and olives"
        title="Nine toppings, $2.50 a slice"
        layout="wide"
        tone="white"
      >
        A large cut in eight comes to about $2.50 a slice at the $19.99 we saw in the cart, and 370 calories. Only the Spicy Chicken Bacon Ranch, at 410, was listed higher among the specialties.
      </Photo>

      <section aria-labelledby="weight" className={`${GRAY} ${BAND}`}>
        <Head
          tag="Weight"
          id="weight"
          title="The heaviest slice of the specialties"
          sub={`Grams per eighth of a large, from ${BRAND.name} ${GUIDE_DATE} nutrition guide. All nine were ${usd(price)} in the cart.`}
        />
        <div className={`mx-auto mt-9 max-w-4xl ${EDGE} ${WHITE} p-5 sm:p-6`}>
          <ul className="space-y-2.5">
            {byWeight.map((r) => {
              const me = r.cartName === 'ExtravaganZZa';
              return (
                <li key={r.cartName} className="grid grid-cols-[8.5rem_1fr_3.25rem] items-center gap-3 sm:grid-cols-[11rem_1fr_3.5rem]">
                  <span className={`text-[13.5px] leading-tight sm:text-[14px] ${me ? `font-extrabold ${INK}` : BODY}`}>{r.short}</span>
                  <span
                    className={`h-3.5 ${me ? 'bg-brand' : 'bg-navy'}`}
                    style={{ width: `${(r.weight / maxWeight) * 100}%` }}
                    aria-hidden="true"
                  />
                  <span className={`text-right text-[14px] font-bold tabular-nums ${INK}`}>{r.weight} g</span>
                </li>
              );
            })}
          </ul>
        </div>
        <div className={`mx-auto mt-7 grid max-w-4xl gap-6 text-[16px] leading-[1.75] ${BODY} md:grid-cols-2`}>
          <p>
            An ExtravaganZZa slice is {g.weight} g, {g.weight - lightest.weight} g more than {lightest.short} at the bottom
            of the list. The whole large comes to about {wholeGrams.toLocaleString('en-US')} g, or{' '}
            {(wholeGrams / 453.6).toFixed(1)} lb, which is about {Math.round(gramsPerDollar)} g of pizza per dollar.
          </p>
          <p>
            A plain cheese pizza still gives more weight for the money: its parts in the same guide add up to about{' '}
            {Math.round(CHEESE_SLICE_WEIGHT)} g a slice, or {Math.round(cheeseGramsPerDollar)} g per dollar at{' '}
            {usd(cheese)}. Among the {usd(price)} specialties, though, nothing gives you more.
          </p>
        </div>
      </section>

      {/* Nutrition label */}
      <section aria-labelledby="nutrition" className={`${WHITE} ${BAND}`}>
        <Head tag="Nutrition" id="nutrition" title="One slice, by the numbers" />
        <div className="mx-auto mt-9 grid max-w-4xl items-start gap-8 md:grid-cols-[19rem_1fr]">
          <div className="border-[3px] border-navy p-4 text-[#111827]">
            <p className="text-[1.6rem] font-extrabold leading-none">Nutrition</p>
            <p className="mt-1 border-b border-navy pb-2 text-[13px]">
              Serving: 1/8 of a large ({g.weight} g)
            </p>
            <div className="flex items-end justify-between border-b-[6px] border-navy py-2">
              <span className="text-[15px] font-extrabold">Calories</span>
              <span className="text-[2rem] font-extrabold leading-none tabular-nums">{cal}</span>
            </div>
            <p className="border-b border-navy py-1 text-right text-[11.5px] font-bold">% Daily Value</p>
            {[
              { label: 'Total fat', v: `${g.fat} g`, dv: pctDv(g.fat, DAILY_VALUE.fat) },
              { label: 'Saturated fat', v: `${g.satFat} g`, dv: pctDv(g.satFat, DAILY_VALUE.satFat), indent: true },
              { label: 'Cholesterol', v: `${g.cholesterol} mg`, dv: pctDv(g.cholesterol, DAILY_VALUE.cholesterol) },
              { label: 'Sodium', v: `${g.sodium} mg`, dv: pctDv(g.sodium, DAILY_VALUE.sodium), hot: true },
              { label: 'Carbohydrates', v: `${g.carbs} g`, dv: pctDv(g.carbs, DAILY_VALUE.carbs) },
              { label: 'Fiber', v: `${g.fiber} g`, dv: pctDv(g.fiber, DAILY_VALUE.fiber), indent: true },
              { label: 'Sugars', v: `${g.sugars} g`, indent: true },
              { label: 'Protein', v: `${g.protein} g` },
            ].map((r) => (
              <div
                key={r.label}
                className={`flex justify-between border-b border-navy py-1.5 text-[14px] ${r.indent ? 'pl-4' : ''} ${r.hot ? 'bg-navy-soft' : ''}`}
              >
                <span>
                  <span className={r.indent ? '' : 'font-bold'}>{r.label}</span> {r.v}
                </span>
                <span className={`font-bold tabular-nums ${r.hot ? 'text-brand-dark' : ''}`}>{r.dv !== undefined ? `${r.dv}%` : ''}</span>
              </div>
            ))}
            <p className="pt-2 text-[11.5px] leading-snug">
              Calories as printed in the cart (the guide lists {g.guideCalories}). Everything else from the {GUIDE_DATE}{' '}
              nutrition guide.
            </p>
          </div>
          <div className={`space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
            <p>
              <strong className={INK}>Sodium is the number to watch.</strong> At {g.sodium} mg a slice, the ExtravaganZZa
              ranks {sodiumRank === 1 ? 'first' : `number ${sodiumRank}`} of the {SPECIALTIES.length} specialties in the
              guide that were also in the cart. Two slices come to {(g.sodium * 2).toLocaleString('en-US')} mg, which is{' '}
              {pctDv(g.sodium * 2, DAILY_VALUE.sodium)}% of the 2,300 mg daily value.
            </p>
            <p>
              {g.protein === proteinTop
                ? `It also has the most protein of those nine, ${g.protein} g a slice, `
                : `It has ${g.protein} g of protein a slice, `}
              and it is the only one with {g.fiber} g of fiber; the rest list 1 g.
            </p>
            <p>
              On calories it sits near the top but not first: {cal} a slice in the cart, against {scbrCal} for Spicy
              Chicken Bacon Ranch. The{' '}
              <Link href="/menus-prices/classic-cheese-pizza" className={LINK}>
                cheese pizza page
              </Link>{' '}
              ranks every large by calories per dollar.
            </p>
          </div>
        </div>
      </section>

      {/* Sizes */}
      <section aria-labelledby="sizes" className={`${GRAY} ${BAND}`}>
        <Head
          tag="Sizes"
          id="sizes"
          title="ExtravaganZZa price and calories by size"
          sub="Only the large price was checked; the rest are our estimates. Calories are for the whole pizza."
        />
        <div className={`mx-auto mt-9 max-w-4xl overflow-hidden ${EDGE} ${WHITE}`}>
          <table className="w-full text-left text-[14px] sm:text-[15px]">
            <thead className={`text-[12.5px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-3 py-3 sm:px-5">Size</th>
                <th scope="col" className="px-3 py-3 sm:px-5 text-right">Price</th>
                <th scope="col" className="hidden px-3 py-3 sm:px-5 text-right sm:table-cell">Per sq in</th>
                <th scope="col" className="px-3 py-3 sm:px-5 text-right">Calories</th>
                <th scope="col" className="px-3 py-3 sm:px-5 text-right">Per $</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {sizes.map((s) => (
                <tr key={s.name} className={s.verified ? 'bg-navy-soft' : ''}>
                  <th scope="row" className={`px-3 py-3.5 sm:px-5 font-semibold ${INK}`}>
                    {s.name} <span className={`font-normal ${MUTED}`}>{s.inches}&quot;</span>
                  </th>
                  <td className="px-3 py-3.5 sm:px-5 text-right">
                    <span className={`font-bold tabular-nums ${INK}`}>{usd(s.price)}</span>{' '}
                    <span className={`text-[12px] ${s.verified ? 'font-bold text-navy-dark' : MUTED}`}>
                      {s.verified ? 'checked' : 'est.'}
                    </span>
                  </td>
                  <td className="hidden px-3 py-3.5 sm:px-5 text-right tabular-nums sm:table-cell">{s.cents.toFixed(1)}¢</td>
                  <td className="px-3 py-3.5 sm:px-5 text-right tabular-nums">{s.whole.toLocaleString('en-US')}</td>
                  <td className={`px-3 py-3.5 sm:px-5 text-right font-bold tabular-nums ${INK}`}>{s.perDollar ?? 'n/a'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mx-auto mt-4 max-w-4xl text-[14px] leading-relaxed ${MUTED}`}>
          Calories: the large is the cart figure times eight; the other sizes multiply the {GUIDE_DATE}{' '}guide’s
          serving (a quarter of a small, a fifth of a medium, an eighth of an extra large) by the servings in a pizza.
          The guide’s figures are for hand tossed, while our extra large price is for New York Style, so that row
          has no per-dollar figure.
        </p>
        <div className={`mx-auto mt-6 grid max-w-4xl gap-4 text-[16px] leading-[1.75] ${BODY} md:grid-cols-2`}>
          <p>
            <strong className={INK}>How many it feeds.</strong> A large is eight slices: four people at two slices
            each, or two to three at three. At {cal} calories a slice, two slices come to {cal * 2}.
          </p>
          <p>
            <strong className={INK}>Other crusts.</strong> Every figure in this table is for hand tossed. Thin, pan
            or New York Style change the calories, and we have not checked whether they change the price, so look at
            the total in the builder after you pick a crust.
          </p>
        </div>
      </section>

      <LighterSwaps
        head={<Head tag="Lighter" id="lighter" title="Making a loaded pizza lighter" sub="Two switches in the builder, calories per eighth of a large." />}
        name="ExtravaganZZa"
        sliceCal={cal}
        variant="cards"
        tone="white"
      >
        <p>
          Nine toppings are where the calories come from, but the base can give some back. On Crunchy Thin the same
          pizza works out to about {cal - 75} calories a slice by our sums, almost level with a plain hand tossed cheese
          slice, and adding light cheese brings it to about {cal - 95}. Over the whole pizza that is{' '}
          {(95 * 8).toLocaleString('en-US')} calories fewer than the {(cal * 8).toLocaleString('en-US')} you start with.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          These numbers come from the guide’s crust and cheese rows, not from a figure the guide prints for a thin
          ExtravaganZZa, and we have not priced either change.
        </p>
      </LighterSwaps>

      <AllergenFacts
        head={<Head tag="Allergens" id="allergens" title="What the allergen table marks" />}
        variant="grid"
        tone="gray"
      >
        <p>
          The {GUIDE_DATE} guide marks the ExtravaganZZa for milk, soy and wheat, the same three it marks for the hand
          tossed crust underneath. Its meats and vegetables add no further columns, and egg, fish, nuts and sesame are not
          marked. Wheat means gluten.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          The guide adds that ingredients can vary by supplier and that kitchens are shared. With a serious allergy, check
          the current official list and ask the store.
        </p>
      </AllergenFacts>

      <RewardsMath
        head={<Head tag="Rewards" id="rewards" title="What the points are worth here" />}
        name="ExtravaganZZa"
        price={price}
        variant="bar"
        tone="white"
      >
        <p>
          A large ExtravaganZZa clears the reported $5 minimum on its own, so it earns the full 10 points. At about{' '}
          {usd(REWARD_PER_ORDER)} of future pizza per qualifying order, that is about {rewardPct(price)}% back. Because
          points are counted per order and only one order a day earns them, adding sides to the same order earns
          nothing extra. The rules are on our{' '}
          <Link href="/rewards" className={LINK}>
            rewards page
          </Link>
          .
        </p>
      </RewardsMath>

      {/* FAQ as a question and answer table */}
      <section aria-labelledby="faq" className={`${GRAY} ${BAND}`}>
        <Head tag="FAQ" id="faq" title="ExtravaganZZa questions" />
        <dl className="mx-auto mt-9 max-w-4xl border-t-2 border-navy">
          {faqs.map((f) => (
            <div key={f.question} className="grid gap-2 border-b border-[#E5E7EB] py-5 md:grid-cols-[17rem_1fr] md:gap-8">
              <dt className={`text-[16.5px] font-bold leading-snug ${INK}`}>{f.question}</dt>
              <dd className={`text-[15.5px] leading-[1.75] ${BODY}`}>{f.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Sources as footnotes */}
      <section aria-labelledby="sources" className={`${WHITE} px-4 py-12`}>
        <div className="mx-auto max-w-4xl">
          <h2 id="sources" className={`text-[15px] font-extrabold uppercase tracking-[0.08em] ${INK}`}>
            Sources
          </h2>
          <ol className={`mt-4 list-decimal space-y-2 pl-5 text-[14.5px] leading-relaxed ${SOFT}`}>
            <li>
              <strong className={INK}>Checked:</strong> {usd(price)} and {cal} calories for the ExtravaganZZa,{' '}
              {usd(cheese)} for a large cheese pizza, and the other specialty prices, copied from the carryout cart of{' '}
              {PRICE_SOURCE.store} on {checkedOn}, before tax.
            </li>
            <li>
              <strong className={INK}>Published:</strong> slice weight, fat, sodium, fiber and protein from {BRAND.name} Nutrition Guide, {GUIDE_DATE}, large hand tossed. Daily values are the FDA’s.
            </li>
            <li>
              <strong className={INK}>Estimate:</strong> about {usd(TOPPING_EST)} per topping, and the small, medium and
              extra large prices.
            </li>
            <li>
              <strong className={INK}>Not checked:</strong> whether removing a topping lowers the price.
            </li>
          </ol>
        </div>
      </section>

      {/* CTA: next comparison */}
      <section className={`${WHITE} px-4 pt-14`}>
        <Link
          href="/menus-prices/meatzza"
          className="group mx-auto flex max-w-4xl flex-col gap-4 bg-navy p-6 text-white transition hover:bg-navy-dark sm:flex-row sm:items-center sm:justify-between sm:p-8"
        >
          <div>
            <p className="text-[12.5px] font-bold uppercase tracking-[0.12em] text-white/70">Next comparison</p>
            <p className="mt-1 text-[1.35rem] font-extrabold">MeatZZa vs ExtravaganZZa, round by round</p>
            <p className="mt-1 text-[15px] text-white/80">Same price, four fewer toppings. See what you give up.</p>
          </div>
          <span className="inline-flex items-center gap-2 bg-brand px-5 py-3 text-[15px] font-bold">
            Compare
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </Link>
      </section>

      <MoreLinks
        links={[
          { href: '/menus-prices/meatzza', label: 'MeatZZa' },
          { href: '/menus-prices/pacific-veggie', label: 'Pacific Veggie' },
          { href: '/menus-prices/hand-tossed-build-your-own', label: 'Build your own' },
          { href: '/menus-prices/classic-cheese-pizza', label: 'Cheese pizza' },
          { href: '/coupons', label: 'Deals' },
        ]}
      />
    </PageShell>
  );
}
