import Link from 'next/link';
import Photo from './Photo';
import { ArrowRight, Flame } from 'lucide-react';
import type { Faq, MenuItem } from '@/data/types';
import { PRICE_SOURCE } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';
import { PEPPERONI_UPDATED } from './dates';
import { AllergenFacts, LighterSwaps, RewardsMath, rewardPct } from './extras';
import {
  BAND,
  BODY,
  BRAND,
  CtaInline,
  EDGE,
  FaqAccordion,
  GRAY,
  HeroSplit,
  INK,
  LINK,
  MUTED,
  MoreLinks,
  PageShell,
  SOFT,
  SectionHead,
  SourceTable,
  WHITE,
  area,
  checkedPrice,
  usd,
} from './ui';

/*
 * Pepperoni pizza. Nothing pepperoni-specific was priced in the Columbus cart,
 * so this page is built on the checked cheese price, our labeled topping
 * estimate, and the reported deal prices. Every figure says which it is.
 */

const PUBLISHED = '2026-09-17';
const UPDATED = PEPPERONI_UPDATED;

const TOPPING_EST = 1.5;
const CARRYOUT_DEAL = 7.99;
const MIX_MATCH = 6.99;
const CHEESE_SLICE_CAL = 290; // printed in the cart, 1/8 of a large hand tossed

/* Domino's Nutrition Guide, September 2025, per 1/8 of a 14-inch hand tossed. */
const GUIDE_DATE = 'September 2025';
const SLICE_PARTS = {
  cheese: { crust: 160, 'garlic oil': 15, sauce: 10, cheese: 100, pepperoni: 0 },
  pepperoni: { crust: 160, 'garlic oil': 15, sauce: 10, cheese: 70, pepperoni: 40 },
};
const partsTotal = (p: (typeof SLICE_PARTS)['cheese']) => Object.values(p).reduce((a, b) => a + b, 0);
const PEPPERONI_SLICE_CAL = partsTotal(SLICE_PARTS.pepperoni);
const GUIDE_CHEESE_CAL = partsTotal(SLICE_PARTS.cheese);

export default function PepperoniPizzaPage({ item }: { item: MenuItem }) {
  const cheeseLarge = checkedPrice('Large (14") Hand Tossed Pizza (cheese)');
  const meatzza = checkedPrice('MeatZZa');
  const large = item.sizes.find((s) => s.name === 'Large')!;
  const menuLarge = large.price;
  const saving = menuLarge - CARRYOUT_DEAL;
  const savingPct = Math.round((saving / menuLarge) * 100);
  const largeArea = area(14);
  const mediumArea = area(12);
  const wholeCal = PEPPERONI_SLICE_CAL * 8;
  const calPerDollarDeal = Math.round(wholeCal / CARRYOUT_DEAL);
  const calPerDollarCheese = Math.round((CHEESE_SLICE_CAL * 8) / cheeseLarge);
  const checkedOn = formatLongDate(PRICE_SOURCE.checkedOn);

  const ladder = [1, 2, 3, 4].map((n) => ({ n, price: cheeseLarge + n * TOPPING_EST }));

  const ways = [
    { way: 'Menu price', pizza: 'Large, 14"', price: menuLarge, slices: 8, sq: largeArea, label: 'Estimate' },
    { way: 'Carryout deal', pizza: 'Large, 14"', price: CARRYOUT_DEAL, slices: 8, sq: largeArea, label: 'Reported' },
    { way: 'Mix & Match', pizza: 'Medium, 12"', price: MIX_MATCH, slices: 8, sq: mediumArea, label: 'Reported' },
  ];

  const faqs: Faq[] = [
    {
      question: `How much is a large pepperoni pizza at ${BRAND.name}?`,
      answer: `About ${usd(menuLarge)} at menu price, by our estimate: a large cheese pizza was ${usd(cheeseLarge)} in the Columbus cart on ${checkedOn}, and we estimate about ${usd(TOPPING_EST)} for one topping. The reported carryout deal brings it down to ${usd(CARRYOUT_DEAL)}.`,
    },
    {
      question: 'Does pepperoni count in the $7.99 carryout deal?',
      answer:
        'The deal is reported for a large one-topping pizza, and pepperoni is a single topping, so it fits. We have not tested the deal at checkout, and it runs only at participating stores, so check that it appears in your cart.',
    },
    {
      question: `How many calories are in a slice of ${BRAND.name} pepperoni pizza?`,
      answer: `About ${PEPPERONI_SLICE_CAL} per eighth of a large hand tossed, adding up the parts in ${BRAND.name} ${GUIDE_DATE} nutrition guide, or about ${wholeCal.toLocaleString('en-US')} for the whole pizza. The same guide puts a cheese-only slice at ${GUIDE_CHEESE_CAL}, so pepperoni adds only ${PEPPERONI_SLICE_CAL - GUIDE_CHEESE_CAL}: the pizza gets ${SLICE_PARTS.pepperoni.pepperoni} calories of pepperoni but ${SLICE_PARTS.cheese.cheese - SLICE_PARTS.pepperoni.cheese} fewer of cheese.`,
    },
    {
      question: 'Should I add more meats or order a MeatZZa?',
      answer: `By our estimate, pepperoni plus three more toppings comes to about ${usd(ladder[3].price)}. A MeatZZa was ${usd(meatzza)} in the cart and already has pepperoni, ham, Italian sausage, beef and extra cheese. If ham, sausage and beef are the meats you would add, the MeatZZa gives you the same pizza plus extra cheese for the same money.`,
    },
    {
      question: 'Can I get a pepperoni pizza free with rewards?',
      answer:
        'Reportedly, yes. Signed-in orders of $5 or more earn 10 points, and 60 points can be redeemed for a free medium two-topping pizza, so about every sixth order. Guest orders do not earn points.',
    },
    {
      question: 'Is a medium pepperoni on Mix & Match cheaper than a large on the carryout deal?',
      answer: `Per pizza, yes: ${usd(MIX_MATCH)} against ${usd(CARRYOUT_DEAL)}. Per square inch, no. The medium works out to about ${((MIX_MATCH / mediumArea) * 100).toFixed(1)}¢ and the large to about ${((CARRYOUT_DEAL / largeArea) * 100).toFixed(1)}¢, so the large deal gives more pizza for the money if you can pick it up.`,
    },
    {
      question: 'How many calories are in a thin crust pepperoni slice?',
      answer: `About ${PEPPERONI_SLICE_CAL - 75}, per eighth of a large. Adding the ${GUIDE_DATE} guide's thin crust, sauce, topping-pizza cheese and pepperoni rows gives the same figure. With light cheese it is about ${PEPPERONI_SLICE_CAL - 95}.`,
    },
    {
      question: 'Does a pepperoni deal order earn rewards points?',
      answer: `Rewards are reported as 10 points for any signed-in order of $5 or more, and a ${usd(CARRYOUT_DEAL)} deal order clears that. At our estimate of what the reward pizza is worth, that is about ${rewardPct(CARRYOUT_DEAL)}% of what you paid.`,
    },
  ];

  return (
    <PageShell
      item={item}
      h1={`${BRAND.name} Pepperoni Pizza Price`}
      description={`A large ${BRAND.name} pepperoni pizza is about ${usd(menuLarge)} at menu price by our estimate, or ${usd(CARRYOUT_DEAL)} on the reported carryout deal.`}
      published={PUBLISHED}
      updated={UPDATED}
      faqs={faqs}
    >
      <HeroSplit
        eyebrow="Pepperoni pizza"
        title={`${BRAND.name} Pepperoni Pizza Price`}
        updated={UPDATED}
        intro={
          <>
            A large pepperoni pizza costs about <strong className={INK}>{usd(menuLarge)}</strong> at menu price by our
            estimate, or <strong className={INK}>{usd(CARRYOUT_DEAL)}</strong> on the reported carryout deal. That is
            about {usd(CARRYOUT_DEAL / 8)} a slice.
          </>
        }
        aside={
          <figure className={`mx-auto max-w-sm ${EDGE} ${WHITE}`}>
            <div className="bg-navy px-6 py-4 text-white">
              <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-white/85">Large pepperoni, 14 inch</p>
            </div>
            <div className="space-y-4 px-6 py-6">
              <div className="flex items-baseline justify-between gap-4">
                <span className={`text-[14px] ${SOFT}`}>Menu price (estimate)</span>
                <span className={`text-[1.3rem] font-bold tabular-nums line-through decoration-[#9CA3AF] ${MUTED}`}>
                  {usd(menuLarge)}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <span className={`text-[14px] font-semibold ${INK}`}>Carryout deal (reported)</span>
                <span className="text-[2.4rem] font-extrabold tabular-nums leading-none text-brand">{usd(CARRYOUT_DEAL)}</span>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-dashed border-[#D1D5DB] pt-4">
                <span className={`text-[14px] ${BODY}`}>You save</span>
                <span className={`text-[15px] font-extrabold tabular-nums ${INK}`}>
                  {usd(saving)} ({savingPct}%)
                </span>
              </div>
            </div>
            <figcaption className={`border-t border-[#E5E7EB] px-6 py-3 text-[12.5px] leading-relaxed ${MUTED}`}>
              The deal runs at participating stores and has not been tested at checkout. As a carryout order there is no
              delivery fee or tip.
            </figcaption>
          </figure>
        }
      />

      {/* ── Intro ────────────────────────────────────────────────────────── */}
      <section className={`${WHITE} px-4 pt-14`}>
        <div className="mx-auto max-w-3xl space-y-4">
          <p className={`text-[17px] leading-[1.75] ${INK}`}>
            Pepperoni is a single topping, so it fits the one-topping deals exactly. That makes it the pizza where the
            gap between menu price and deal price is easiest to see, and where picking the right way to buy matters
            most.
          </p>
          <p className={`text-[16px] leading-[1.75] ${MUTED}`}>
            We did not price a pepperoni pizza directly in the cart. The figures below start from the large cheese price
            we checked at a {BRAND.name} in Columbus, Ohio, on {checkedOn} ({usd(cheeseLarge)}), add our topping
            estimate, and set that against the deal prices that have been reported. The{' '}
            <Link href="/posts/carryout-vs-delivery-which-is-cheaper" className={LINK}>
              carryout vs delivery
            </Link>{' '}
            guide adds up the fees you skip by collecting it.
          </p>
        </div>
      </section>

      {/* ── How the price is built ───────────────────────────────────────── */}
      <section aria-labelledby="built" className={`${WHITE} ${BAND}`}>
        <SectionHead align="left" id="built" title="How the menu price is built" sub="One checked number, one estimate." />
        <div className={`mx-auto mt-9 max-w-3xl sm:mx-auto ${EDGE} ${GRAY} p-6 text-[15px]`}>
          <div className="flex items-baseline justify-between gap-4">
            <span className={BODY}>Large cheese pizza</span>
            <span className={`font-bold tabular-nums ${INK}`}>{usd(cheeseLarge)}</span>
          </div>
          <p className="mt-1 text-[12px] font-semibold text-navy-dark">Checked, {checkedOn}</p>
          <div className="mt-4 flex items-baseline justify-between gap-4">
            <span className={BODY}>+ Pepperoni, one topping</span>
            <span className={`font-bold tabular-nums ${INK}`}>{usd(TOPPING_EST)}</span>
          </div>
          <p className={`mt-1 text-[12px] ${MUTED}`}>Our estimate</p>
          <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-dashed border-[#D1D5DB] pt-4">
            <span className={`font-bold ${INK}`}>Large pepperoni, menu price</span>
            <span className="text-[1.3rem] font-extrabold tabular-nums text-brand-dark">{usd(menuLarge)}</span>
          </div>
        </div>

        <div className={`mx-auto mt-6 max-w-3xl overflow-hidden ${EDGE}`}>
          <table className="w-full text-left text-[14.5px]">
            <caption className={`bg-[#F9FAFB] px-4 py-3 text-left text-[13px] font-semibold ${SOFT}`}>
              Pepperoni pizza at menu price, all sizes (estimates)
            </caption>
            <thead className="bg-navy text-[13.5px] font-bold text-white">
              <tr>
                <th scope="col" className="px-4 py-3.5">Size</th>
                <th scope="col" className="px-4 py-3.5">Price</th>
                <th scope="col" className="px-4 py-3.5">Per slice</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {item.sizes.map((s) => (
                <tr key={s.name}>
                  <th scope="row" className="px-4 py-3.5 font-semibold">
                    {s.name}{' '}
                    <span className={`font-normal ${MUTED}`}>{s.detail.replace(/, .*/, '').replace(' inch', '"')}</span>
                  </th>
                  <td className="px-4 py-3.5 font-bold tabular-nums">{usd(s.price)}</td>
                  <td className="px-4 py-3.5 tabular-nums">{s.slices ? usd(s.price / s.slices) : 'n/a'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mx-auto mt-4 max-w-3xl text-[14px] ${MUTED}`}>
          Our extra large price is for New York Style crust. We have not checked how many slices it is cut into, so there is no slice price.
        </p>
      </section>

      {/* ── Ways to buy ──────────────────────────────────────────────────── */}
      <section aria-labelledby="ways" className={`${GRAY} ${BAND}`}>
        <SectionHead
          align="left"
          id="ways"
          title="What a slice costs, three ways"
          sub="Price per square inch is the fair test, because a medium slice is smaller than a large one."
        />
        <div className={`mx-auto mt-9 max-w-3xl ${EDGE} ${WHITE}`}>
          <table className="w-full text-left text-[14px] sm:text-[14.5px]">
            <thead className="bg-navy text-[12.5px] font-bold text-white sm:text-[13.5px]">
              <tr>
                <th scope="col" className="px-3 py-3.5 sm:px-4">Way to buy</th>
                <th scope="col" className="hidden px-4 py-3.5 sm:table-cell">Pizza</th>
                <th scope="col" className="px-3 py-3.5 sm:px-4">Price</th>
                <th scope="col" className="px-3 py-3.5 sm:px-4">Per slice</th>
                <th scope="col" className="px-3 py-3.5 sm:px-4">Per sq in</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {ways.map((w) => (
                <tr key={w.way}>
                  <th scope="row" className="px-3 py-3.5 font-semibold sm:px-4">
                    {w.way}
                    <span className={`block text-[12px] font-normal ${MUTED}`}>
                      {w.label}
                      <span className="sm:hidden">, {w.pizza.replace(', ', ' ')}</span>
                    </span>
                  </th>
                  <td className="hidden px-4 py-3.5 sm:table-cell">{w.pizza}</td>
                  <td className="px-3 py-3.5 font-bold tabular-nums sm:px-4">{usd(w.price)}</td>
                  <td className="px-3 py-3.5 tabular-nums sm:px-4">{usd(w.price / w.slices)}</td>
                  <td className="px-3 py-3.5 tabular-nums sm:px-4">{((w.price / w.sq) * 100).toFixed(1)}¢</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75]">
          <p className={BODY}>
            The Mix {'&'} Match medium has the lowest price on the receipt, but the carryout large gives the most
            pizza per dollar. Mix {'&'} Match does have one advantage: the medium is a two-topping pizza, so a
            second topping costs nothing extra.
          </p>
          <p className={MUTED}>
            Rewards can bring the price to zero. Signed-in orders of $5 or more earn 10 points, and 60 points are
            reported to buy a free medium two-topping pizza. See the{' '}
            <Link href="/rewards" className={LINK}>
              rewards guide
            </Link>
            .
          </p>
        </div>
      </section>

      {/* ── Topping ladder ───────────────────────────────────────────────── */}
      <section aria-labelledby="ladder" className={`${WHITE} ${BAND}`}>
        <SectionHead
          align="left"
          id="ladder"
          title="When to stop adding toppings"
          sub="Each extra topping adds about $1.50 by our estimate. At four, you reach a specialty pizza price."
        />
        <ol className="mx-auto mt-9 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
          {ladder.map((step) => (
            <li
              key={step.n}
              className={`${EDGE} ${step.n === 4 ? 'border-navy bg-navy-soft' : GRAY} p-5 text-center`}
            >
              <p className={`text-[12px] font-bold uppercase tracking-[0.08em] ${MUTED}`}>
                {step.n} topping{step.n > 1 ? 's' : ''}
              </p>
              <p className={`mt-2 text-[1.5rem] font-extrabold tabular-nums ${INK}`}>{usd(step.price)}</p>
              <p className={`mt-1 text-[12.5px] ${SOFT}`}>
                {step.n === 1 ? 'Pepperoni only' : `Pepperoni + ${step.n - 1} more`}
              </p>
            </li>
          ))}
        </ol>
        <div className={`mx-auto mt-4 flex max-w-3xl flex-col gap-3 ${EDGE} ${GRAY} p-5 sm:flex-row sm:items-center sm:justify-between`}>
          <p className={`text-[15px] leading-relaxed ${BODY}`}>
            <strong className={INK}>MeatZZa: {usd(meatzza)}, checked.</strong> Pepperoni, ham, Italian sausage,
            beef and extra cheese, for the same price as pepperoni plus three toppings.
          </p>
          <Link
            href="/menus-prices/meatzza"
            className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-bold text-brand-dark hover:text-brand"
          >
            MeatZZa price
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* ── Calories ─────────────────────────────────────────────────────── */}
      <Photo
        src="/images/menu/pepperoni-pizza.webp"
        alt="Photo of a baked pepperoni pizza with melted mozzarella"
        title="The pizza the $7.99 deal was made for"
        layout="wide"
        tone="white"
      >
        Pepperoni on a large is one topping, so it fits the carryout deal as it stands. A second topping takes it outside the one-topping price, and stores can charge extra for it.
      </Photo>

      <section aria-labelledby="calories" className={`${GRAY} ${BAND}`}>
        <SectionHead
          align="left"
          id="calories"
          title="What pepperoni adds in calories"
          sub={`Less than you would think. Figures from ${BRAND.name} ${GUIDE_DATE} nutrition guide, per eighth of a large.`}
        />
        <div className="mx-auto mt-9 grid max-w-3xl gap-3 sm:grid-cols-3">
          {[
            { label: 'Cheese slice', value: `${CHEESE_SLICE_CAL}`, note: 'Printed in the cart' },
            { label: 'Pepperoni slice', value: `${PEPPERONI_SLICE_CAL}`, note: 'Nutrition guide' },
            { label: 'Whole large', value: `${wholeCal.toLocaleString('en-US')}`, note: 'Eight pepperoni slices' },
          ].map((c) => (
            <div key={c.label} className={`${EDGE} ${WHITE} p-5 text-center`}>
              <p className={`text-[12px] font-bold uppercase tracking-[0.08em] ${MUTED}`}>{c.label}</p>
              <p className={`mt-2 text-[1.5rem] font-extrabold ${INK}`}>{c.value}</p>
              <p className={`mt-1 text-[12.5px] ${SOFT}`}>{c.note}</p>
            </div>
          ))}
        </div>
        <figure className={`mx-auto mt-6 max-w-3xl ${EDGE} ${WHITE}`}>
          <figcaption className={`border-b border-[#E5E7EB] px-5 py-3 text-[15px] font-bold ${INK}`}>
            Why pepperoni adds only {PEPPERONI_SLICE_CAL - GUIDE_CHEESE_CAL} calories
            <span className={`block text-[12.5px] font-normal ${MUTED}`}>
              A pizza with toppings gets a smaller cheese portion than a cheese-only pizza
            </span>
          </figcaption>
          <table className="w-full text-left text-[14.5px]">
            <thead className={`text-[12px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-5 py-3">Part</th>
                <th scope="col" className="px-5 py-3 text-right">Cheese only</th>
                <th scope="col" className="px-5 py-3 text-right">Pepperoni</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] tabular-nums ${BODY}`}>
              {(['crust', 'garlic oil', 'sauce', 'cheese', 'pepperoni'] as const).map((k) => {
                const differs = SLICE_PARTS.cheese[k] !== SLICE_PARTS.pepperoni[k];
                return (
                  <tr key={k} className={differs ? 'bg-navy-soft' : ''}>
                    <th scope="row" className={`px-5 py-3 font-semibold capitalize ${INK}`}>{k}</th>
                    <td className="px-5 py-3 text-right">{SLICE_PARTS.cheese[k]}</td>
                    <td className={`px-5 py-3 text-right font-bold ${differs ? 'text-brand-dark' : INK}`}>{SLICE_PARTS.pepperoni[k]}</td>
                  </tr>
                );
              })}
              <tr className="border-t-2 border-navy">
                <th scope="row" className={`px-5 py-3 font-extrabold ${INK}`}>Total</th>
                <td className={`px-5 py-3 text-right font-extrabold ${INK}`}>{GUIDE_CHEESE_CAL}</td>
                <td className={`px-5 py-3 text-right font-extrabold ${INK}`}>{PEPPERONI_SLICE_CAL}</td>
              </tr>
            </tbody>
          </table>
          <p className={`border-t border-[#E5E7EB] px-5 py-3 text-[13.5px] leading-relaxed ${SOFT}`}>
            The guide’s cheese-only total is {GUIDE_CHEESE_CAL}, {CHEESE_SLICE_CAL - GUIDE_CHEESE_CAL} under the{' '}
            {CHEESE_SLICE_CAL} the cart printed, so the two sources agree closely.
          </p>
        </figure>

        <div className={`mx-auto mt-6 max-w-3xl ${EDGE} ${WHITE} p-6`}>
          <div className="flex items-start gap-3">
            <Flame className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
            <p className={`text-[15px] leading-relaxed ${BODY}`}>
              On the $7.99 deal, a large pepperoni gives about <strong>{calPerDollarDeal} calories per dollar</strong>,
              close to double the {calPerDollarCheese} of a cheese pizza at menu price. The deal price is reported, not
              tested, and more calories per dollar only measures how much food the money buys.
            </p>
          </div>
        </div>
      </section>

      <LighterSwaps
        head={<SectionHead align="left" id="lighter" title="A lighter pepperoni pizza" sub="Thin crust and light cheese, per eighth of a large." />}
        name="pepperoni"
        sliceCal={PEPPERONI_SLICE_CAL}
        baseNote="nutrition guide"
        variant="cards"
        tone="white"
      >
        <p>
          On Crunchy Thin a pepperoni slice comes to about {PEPPERONI_SLICE_CAL - 75} calories. That matches what you get
          by adding the guide’s thin crust, sauce, topping-pizza cheese and pepperoni rows directly, which is a useful
          check on the method. With light cheese it is about {PEPPERONI_SLICE_CAL - 95}, so a whole large comes to about{' '}
          {((PEPPERONI_SLICE_CAL - 95) * 8).toLocaleString('en-US')} calories against{' '}
          {(PEPPERONI_SLICE_CAL * 8).toLocaleString('en-US')} as ordered.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          Our sums from the {GUIDE_DATE} guide. We have not checked whether the reported deals accept thin crust.
        </p>
      </LighterSwaps>

      <AllergenFacts head={<SectionHead align="left" id="allergens" title="Allergens" />} variant="chips" tone="gray">
        <p>
          Pepperoni adds no allergen mark of its own in the guide’s topping rows, so a pepperoni pizza carries the same
          three marks as the crust and cheese underneath: milk, soy and wheat. Egg, fish, nuts and sesame are not marked.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          Ingredients vary by supplier and the kitchen is shared, the guide says; with a serious allergy, ask the store.
        </p>
      </AllergenFacts>

      <RewardsMath
        head={<SectionHead align="left" id="rewards" title="Rewards on a deal order" />}
        name="pepperoni on the carryout deal"
        price={CARRYOUT_DEAL}
        variant="bar"
        tone="white"
      >
        <p>
          Deals and points work on different sides of the order. The reported {usd(CARRYOUT_DEAL)} carryout deal sets
          the price, and the order still clears the reported $5 minimum for 10 points, worth about{' '}
          {rewardPct(CARRYOUT_DEAL)}% of what you paid. That makes a single deal pepperoni the most rewarding pizza order
          on our numbers, though both the deal and the points are reported rather than tested.
        </p>
      </RewardsMath>

      {/* ── Sources ──────────────────────────────────────────────────────── */}
      <section aria-labelledby="sources" className={`${GRAY} ${BAND}`}>
        <SectionHead
          align="left"
          id="sources"
          title="Where every number comes from"
          sub="Nothing pepperoni-specific was priced in the cart, so most figures here are estimates or reports."
        />
        <SourceTable
          rows={[
            { figure: 'Large cheese pizza', value: usd(cheeseLarge), source: 'Checked' },
            { figure: 'MeatZZa, large', value: usd(meatzza), source: 'Checked' },
            { figure: 'One topping', value: usd(TOPPING_EST), source: 'Estimate' },
            { figure: 'Pepperoni pizza, all sizes', value: `from ${usd(item.sizes[0].price)}`, source: 'Estimate' },
            { figure: `Pepperoni slice calories (nutrition guide, ${GUIDE_DATE})`, value: `${PEPPERONI_SLICE_CAL}`, source: 'Published' },
            { figure: 'Carryout deal, large one-topping', value: usd(CARRYOUT_DEAL), source: 'Reported' },
            { figure: 'Mix & Match, medium two-topping', value: usd(MIX_MATCH), source: 'Reported' },
          ]}
        />
        <p className={`mx-auto mt-4 max-w-3xl text-[14px] ${MUTED}`}>
          Checked prices were copied from the carryout cart on {checkedOn}, before tax. Reported deals have not been
          tested at checkout or confirmed at the Columbus store. Published calories add up the crust, garlic oil, sauce,
          cheese and pepperoni rows in {BRAND.name} Nutrition Guide ({GUIDE_DATE}).
        </p>
      </section>

      <FaqAccordion title={`${BRAND.name} pepperoni pizza questions`} faqs={faqs} tone="white" />

      <CtaInline
        title="See which deals are running"
        text="Deals change and vary by store. Our deals page lists the ones we could confirm."
        href="/coupons"
        label="Current deals"
      />

      <MoreLinks
        links={[
          { href: '/menus-prices/classic-cheese-pizza', label: 'Cheese Pizza' },
          { href: '/menus-prices/meatzza', label: 'MeatZZa' },
          { href: '/menus-prices/hand-tossed-build-your-own', label: 'Hand Tossed' },
          { href: '/menus-prices/thin-crust-build-your-own', label: 'Thin Crust' },
          { href: '/coupons', label: 'Deals' },
        ]}
      />
    </PageShell>
  );
}
