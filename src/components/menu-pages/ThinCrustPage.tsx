import Link from 'next/link';
import Photo from './Photo';
import { Scale } from 'lucide-react';
import type { Faq, MenuItem } from '@/data/types';
import { PRICE_SOURCE } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';
import { THIN_CRUST_UPDATED } from './dates';
import { AllergenFacts, RewardsMath, rewardPct } from './extras';
import {
  BAND,
  BODY,
  BRAND,
  DIAMETER,
  EDGE,
  FaqNumbered,
  GRAY,
  HeroStat,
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
 * Thin crust. Nothing thin-specific was in the Columbus cart. Calories come
 * from Domino's Nutrition Guide (September 2025), per 1/8 of a large; the
 * prices are our estimates. The hand-tossed side of every comparison is the
 * cart figure.
 */

const PUBLISHED = '2026-09-17';
const UPDATED = THIN_CRUST_UPDATED;

const HAND_TOSSED_CAL = 290; // printed in the cart, 1/8 of a large

/* Domino's Nutrition Guide, September 2025, per 1/8 of a 14-inch large. */
const GUIDE_DATE = 'September 2025';
const LARGE_PARTS = {
  handTossed: { crust: 160, 'garlic oil': 15, sauce: 10, cheese: 100 },
  thin: { crust: 100, 'garlic oil': 0, sauce: 10, cheese: 100 },
};
const PARTS_TOTAL = (p: (typeof LARGE_PARTS)['thin']) => p.crust + p['garlic oil'] + p.sauce + p.cheese;
const TOPPING_CHEESE = 70; // cheese portion on a pizza with toppings, same guide
const PEPPERONI = 40; // same guide

export default function ThinCrustPage({ item }: { item: MenuItem }) {
  const thinCal = PARTS_TOTAL(LARGE_PARTS.thin);
  const saved = HAND_TOSSED_CAL - thinCal;
  const handTossedLarge = checkedPrice('Large (14") Hand Tossed Pizza (cheese)');
  const large = item.sizes.find((s) => s.name === 'Large')!;
  const checkedOn = formatLongDate(PRICE_SOURCE.checkedOn);
  const thinPerDollar = Math.round((thinCal * 8) / large.price);
  const htPerDollar = Math.round((HAND_TOSSED_CAL * 8) / handTossedLarge);
  const thinPepperoni = LARGE_PARTS.thin.crust + LARGE_PARTS.thin.sauce + TOPPING_CHEESE + PEPPERONI;
  const guideHandTossed = PARTS_TOTAL(LARGE_PARTS.handTossed);
  const pctLighter = Math.round((saved / HAND_TOSSED_CAL) * 100);

  const faqs: Faq[] = [
    {
      question: `How many calories are in a slice of ${BRAND.name} thin crust pizza?`,
      answer: `${thinCal} for a cheese pizza, per eighth of a large. That is the crust (${LARGE_PARTS.thin.crust}), sauce (${LARGE_PARTS.thin.sauce}) and cheese (${LARGE_PARTS.thin.cheese}) added up from ${BRAND.name} ${GUIDE_DATE} nutrition guide. Hand tossed is ${HAND_TOSSED_CAL} for the same eighth, as printed in the cart on ${checkedOn}.`,
    },
    {
      question: 'How many calories does thin crust save?',
      answer: `About ${saved} per eighth of a large, or about ${(saved * 8).toLocaleString('en-US')} over the whole pizza. In the nutrition guide the sauce and cheese are identical on both crusts, so the whole gap is the base: a ${LARGE_PARTS.handTossed.crust}-calorie hand tossed crust plus a ${LARGE_PARTS.handTossed['garlic oil']}-calorie garlic oil blend, against a ${LARGE_PARTS.thin.crust}-calorie thin crust.`,
    },
    {
      question: `Does thin crust cost more than hand tossed at ${BRAND.name}?`,
      answer: `Our estimate puts a large thin crust at ${usd(large.price)}, the same as the ${usd(handTossedLarge)} we checked for a large hand tossed. We have not checked the thin crust price itself, so look at the total in your cart.`,
    },
    {
      question: 'Why does the calorie figure say per eighth of a pizza?',
      answer:
        'Nutrition for a large is given per eighth of the pizza. If your thin crust comes cut into squares, you get more, smaller pieces, so the figure is for one eighth of the whole pizza, not for one square.',
    },
    {
      question: 'Is thin crust a good choice for a group on a budget?',
      answer: `Not if the goal is the most food for the money. With our estimated price and the guide's calories, a large thin crust gives about ${thinPerDollar} calories per dollar, against ${htPerDollar} for hand tossed at the same price. Thin crust is the lighter pizza, not the more filling one.`,
    },
    {
      question: `What sizes does ${BRAND.name} thin crust come in?`,
      answer: `${BRAND.name} ${GUIDE_DATE} nutrition guide lists Crunchy Thin in small (10 inch), medium (12 inch) and large (14 inch). We list prices for medium and large. Check the sizes your store offers in the online builder.`,
    },
    {
      question: 'Does thin crust contain dairy?',
      answer: "The crust itself is not marked for milk in the guide's allergen table; it is marked for soy and wheat. Hand tossed and pan crusts are marked for all three. A thin crust pizza with cheese is still marked for milk, because the cheese is.",
    },
    {
      question: 'Is thin crust gluten-free?',
      answer: `No. The Crunchy Thin crust is marked for wheat, which contains gluten. The ${GUIDE_DATE} guide lists a separate Gluten Free crust, only as a 10-inch small.`,
    },
  ];

  return (
    <PageShell
      item={item}
      h1={`${BRAND.name} Thin Crust Pizza Calories and Price`}
      description={`A ${BRAND.name} thin crust slice is ${thinCal} calories in the nutrition guide, against ${HAND_TOSSED_CAL} for hand tossed.`}
      published={PUBLISHED}
      updated={UPDATED}
      faqs={faqs}
    >
      <HeroStat
        title={`${BRAND.name} Thin Crust Pizza Calories`}
        updated={UPDATED}
        intro={
          <>
            A thin crust cheese slice is {thinCal} calories in {BRAND.name} nutrition guide, against {HAND_TOSSED_CAL} for hand
            tossed as printed in the cart. The toppings stay the same; only the base gets thinner.
          </>
        }
        stat={
          <figure className="w-full max-w-sm text-center">
            <figcaption className={`text-[12.5px] font-bold uppercase tracking-[0.12em] ${MUTED}`}>
              One eighth of a large cheese pizza
            </figcaption>
            <div className="mt-5 grid grid-cols-2 items-end gap-4">
              <div>
                <p className={`text-[13px] font-semibold ${SOFT}`}>Hand tossed</p>
                <p className={`mt-1 text-[2.6rem] font-extrabold tabular-nums leading-none ${MUTED}`}>{HAND_TOSSED_CAL}</p>
                <p className="mt-2 text-[12px] font-semibold text-navy-dark">In the cart</p>
              </div>
              <div>
                <p className={`text-[13px] font-semibold ${INK}`}>Thin crust</p>
                <p className="mt-1 text-[3.4rem] font-extrabold tabular-nums leading-none text-brand">{thinCal}</p>
                <p className={`mt-2 text-[12px] font-semibold ${MUTED}`}>Nutrition guide</p>
              </div>
            </div>
            <p className={`mt-6 border-t border-[#E5E7EB] pt-4 text-[15px] ${BODY}`}>
              <strong className={INK}>{saved} fewer</strong> a slice, about {pctLighter}% lighter, and about{' '}
              <strong className={INK}>{(saved * 8).toLocaleString('en-US')}</strong> fewer over the whole large.
            </p>
          </figure>
        }
      />

      {/* ── Over a meal ──────────────────────────────────────────────────── */}
      <section aria-labelledby="meal" className={`${WHITE} ${BAND}`}>
        <div className="mx-auto mb-14 max-w-2xl space-y-4">
          <p className={`text-[17px] leading-[1.75] ${INK}`}>
            Switching to thin crust lowers the calories of a pizza without touching the toppings. By our estimate a
            large costs about {usd(large.price)} on either crust, against the {usd(handTossedLarge)} we checked for hand
            tossed on {checkedOn}, so by our estimate the switch costs nothing.
          </p>
          <p className={`text-[16px] leading-[1.75] ${MUTED}`}>
            Below is what the gap adds up to over a meal, what a thin crust pizza costs, and what you give up for it.
          </p>
        </div>
        <SectionHead
          id="meal"
          title="What the difference adds up to"
          sub="If you eat more than one slice, the gap grows with every one."
        />
        <div className={`mx-auto mt-9 max-w-2xl ${EDGE}`}>
          <table className="w-full text-center text-[14.5px]">
            <thead className="bg-navy text-[13.5px] font-bold text-white">
              <tr>
                <th scope="col" className="px-3 py-3.5 text-left">Slices</th>
                <th scope="col" className="px-3 py-3.5">Hand tossed</th>
                <th scope="col" className="px-3 py-3.5">Thin crust</th>
                <th scope="col" className="px-3 py-3.5">You save</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {[1, 2, 3, 4].map((n) => (
                <tr key={n}>
                  <th scope="row" className="px-3 py-3 text-left font-semibold">
                    {n} slice{n > 1 ? 's' : ''}
                  </th>
                  <td className="px-3 py-3 tabular-nums">{HAND_TOSSED_CAL * n}</td>
                  <td className="px-3 py-3 tabular-nums">{thinCal * n}</td>
                  <td className="px-3 py-3 font-bold tabular-nums text-brand-dark">{saved * n}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <figure className={`mx-auto mt-8 max-w-2xl ${EDGE}`}>
          <figcaption className={`border-b border-[#E5E7EB] ${GRAY} px-5 py-3 text-[15px] font-bold ${INK}`}>
            Where the {saved} calories go
            <span className={`block text-[12.5px] font-normal ${MUTED}`}>
              Per eighth of a large cheese pizza, {BRAND.name} Nutrition Guide, {GUIDE_DATE}
            </span>
          </figcaption>
          <table className="w-full text-left text-[14.5px]">
            <thead className={`text-[12px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-5 py-3">Part</th>
                <th scope="col" className="px-5 py-3 text-right">Hand tossed</th>
                <th scope="col" className="px-5 py-3 text-right">Thin</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] tabular-nums ${BODY}`}>
              {(['crust', 'garlic oil', 'sauce', 'cheese'] as const).map((k) => {
                const differs = LARGE_PARTS.handTossed[k] !== LARGE_PARTS.thin[k];
                return (
                  <tr key={k} className={differs ? 'bg-navy-soft' : ''}>
                    <th scope="row" className={`px-5 py-3 font-semibold capitalize ${INK}`}>{k}</th>
                    <td className="px-5 py-3 text-right">{LARGE_PARTS.handTossed[k]}</td>
                    <td className={`px-5 py-3 text-right font-bold ${differs ? 'text-brand-dark' : INK}`}>{LARGE_PARTS.thin[k]}</td>
                  </tr>
                );
              })}
              <tr className="border-t-2 border-navy">
                <th scope="row" className={`px-5 py-3 font-extrabold ${INK}`}>Total</th>
                <td className={`px-5 py-3 text-right font-extrabold ${INK}`}>{guideHandTossed}</td>
                <td className={`px-5 py-3 text-right font-extrabold ${INK}`}>{thinCal}</td>
              </tr>
            </tbody>
          </table>
          <p className={`border-t border-[#E5E7EB] px-5 py-3 text-[13.5px] leading-relaxed ${SOFT}`}>
            Sauce and cheese match, so the whole gap is the base. The guide’s hand tossed parts add up to{' '}
            {guideHandTossed}; the cart printed {HAND_TOSSED_CAL}, which is the figure we compare against.
          </p>
        </figure>

        <div className={`mx-auto mt-8 flex max-w-2xl gap-4 ${EDGE} ${GRAY} p-6`}>
          <Scale className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
          <div>
            <p className={`text-[16.5px] font-bold ${INK}`}>
              A thin crust pepperoni slice is still lighter than a plain hand-tossed one
            </p>
            <p className={`mt-2 text-[15px] leading-relaxed ${BODY}`}>
              On a pizza with toppings the guide uses less cheese, {TOPPING_CHEESE} calories an eighth instead of{' '}
              {LARGE_PARTS.thin.cheese}, and pepperoni adds {PEPPERONI}. A large thin crust pepperoni slice comes to{' '}
              {thinPepperoni}, against {HAND_TOSSED_CAL} for a hand-tossed slice with cheese only. So you can have a
              topping and still come in well under the plain pizza on the default crust.
            </p>
          </div>
        </div>
      </section>

      {/* ── Price ────────────────────────────────────────────────────────── */}
      <Photo
        src="/images/menu/thin-crust-build-your-own.jpg"
        alt="Thin-crust cheese pizza cut into squares on a wooden board"
        title="Cut in squares, so count differently"
        layout="right"
        tone="white"
      >
        Thin crust pizzas are often cut into squares, so a piece is not an eighth. The 210 calories here are for one eighth of a large; work from how much of the pizza you ate, not how many pieces.
      </Photo>

      <section aria-labelledby="price" className={`${GRAY} ${BAND}`}>
        <SectionHead
          id="price"
          title="What a thin crust pizza costs"
          sub="Both sizes are our estimates. We list it in medium and large."
        />
        <div className="mx-auto mt-9 grid max-w-2xl gap-3 sm:grid-cols-2">
          {item.sizes.map((s) => {
            const inches = DIAMETER[s.name];
            return (
              <div key={s.name} className={`${EDGE} ${WHITE} p-6 text-center`}>
                <p className={`text-[13px] font-bold uppercase tracking-[0.08em] ${MUTED}`}>{s.name}</p>
                <p className={`mt-1 text-[15px] ${SOFT}`}>{inches} inch</p>
                <p className={`mt-3 text-[1.9rem] font-extrabold tabular-nums leading-none ${INK}`}>{usd(s.price)}</p>
                <p className={`mt-2 text-[12.5px] ${MUTED}`}>Our estimate</p>
                <p className={`mt-3 border-t border-[#E5E7EB] pt-3 text-[13.5px] tabular-nums ${SOFT}`}>
                  {((s.price / area(inches)) * 100).toFixed(1)}¢ per square inch
                </p>
              </div>
            );
          })}
        </div>
        <p className={`mx-auto mt-5 max-w-2xl text-center text-[14px] ${MUTED}`}>
          Our estimate matches the hand tossed prices, where the large was {usd(handTossedLarge)} in the cart. Toppings
          cost extra on either crust; the{' '}
          <Link href="/menus-prices/hand-tossed-build-your-own" className={LINK}>
            build-your-own page
          </Link>{' '}
          has the topping math.
        </p>
      </section>

      {/* ── Trade-off ────────────────────────────────────────────────────── */}
      <section aria-labelledby="trade-off" className={`${WHITE} ${BAND}`}>
        <SectionHead id="trade-off" title="What you give up" sub="Fewer calories also means less food for the same money." />
        <div className="mx-auto mt-9 grid max-w-2xl gap-3 sm:grid-cols-2">
          {[
            { label: 'Hand tossed, large', value: htPerDollar, note: 'Cart price and calories' },
            { label: 'Thin crust, large', value: thinPerDollar, note: 'Estimated price, guide calories' },
          ].map((c, i) => (
            <div key={c.label} className={`${EDGE} ${i === 0 ? GRAY : WHITE} p-6 text-center`}>
              <p className={`text-[12px] font-bold uppercase tracking-[0.08em] ${MUTED}`}>{c.label}</p>
              <p className={`mt-2 text-[2rem] font-extrabold tabular-nums ${INK}`}>{c.value}</p>
              <p className={`text-[13px] ${SOFT}`}>calories per dollar</p>
              <p className={`mt-2 text-[12px] ${MUTED}`}>{c.note}</p>
            </div>
          ))}
        </div>
        <div className="mx-auto mt-7 max-w-2xl space-y-4 text-[16px] leading-[1.75]">
          <p className={BODY}>
            At the same price, a thin crust pizza simply has less in it. That is the point if you are watching
            calories, and the wrong choice if you are trying to fill up a group for as little as possible. For that,
            the{' '}
            <Link href="/menus-prices/classic-cheese-pizza" className={LINK}>
              hand-tossed cheese pizza
            </Link>{' '}
            gives the most food per dollar of any large we checked.
          </p>
          <p className={MUTED}>
            If you use a deal, check that thin crust is allowed. The reported deals do not say which crusts they
            include, so look at the offer in the cart to see whether thin crust is accepted or costs extra.
          </p>
        </div>
      </section>

      <AllergenFacts
        head={<SectionHead id="allergens" title="The one crust without a milk mark" sub="What the guide's allergen table marks for the Crunchy Thin crust itself." />}
        contains={['Soy', 'Wheat']}
        variant="grid"
        tone="gray"
      >
        <p>
          This is where thin crust differs from the others. The guide marks the Crunchy Thin crust for soy and wheat but
          not milk, while hand tossed and pan crusts are marked for all three. Put cheese on it and the pizza is marked for
          milk again, so this only helps if you also order it without cheese. Egg, fish, nuts and sesame are not marked
          for any of the three crusts.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          Thin crust is not gluten-free: it is marked for wheat. The guide notes shared kitchens and varying suppliers;
          with a serious allergy, ask the store.
        </p>
      </AllergenFacts>

      <RewardsMath head={<SectionHead id="rewards" title="Rewards on a thin crust order" />} name="large thin crust" price={large.price} variant="line" tone="white">
        <p>
          Choosing thin crust does not change the points. A large thin crust at about {usd(large.price)} by our estimate
          clears the reported $5 minimum and earns 10 points, about {rewardPct(large.price)}% of the price back in future
          pizza.
        </p>
      </RewardsMath>

      {/* ── Sources ──────────────────────────────────────────────────────── */}
      <section aria-labelledby="sources" className={`${GRAY} px-4 py-12`}>
        <div className="mx-auto max-w-2xl">
          <h2 id="sources" className={`text-[13px] font-bold uppercase tracking-[0.12em] ${MUTED}`}>
            About these numbers
          </h2>
          <ul className={`mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed ${BODY}`}>
            <li>
              Hand tossed: {HAND_TOSSED_CAL} calories and {usd(handTossedLarge)} for a large, copied from the carryout
              cart of {PRICE_SOURCE.store} on {checkedOn}.
            </li>
            <li>
              Thin crust calories: {BRAND.name} Nutrition Guide ({GUIDE_DATE}), adding crust, sauce and cheese for
              an eighth of a large. The pepperoni figure uses the same guide’s topping-pizza cheese and pepperoni rows.
            </li>
            <li>Thin crust prices: both sizes are our estimates.</li>
            <li>Not yet checked: whether the reported deals accept thin crust, and which sizes the Columbus store offers.</li>
          </ul>
        </div>
      </section>

      <FaqNumbered title={`${BRAND.name} thin crust pizza: common questions`} faqs={faqs} />

      <MoreLinks
        links={[
          { href: '/menus-prices/hand-tossed-build-your-own', label: 'Hand Tossed' },
          { href: '/menus-prices/pan-pizza-build-your-own', label: 'Pan Pizza' },
          { href: '/menus-prices/classic-cheese-pizza', label: 'Cheese Pizza' },
          { href: '/menus-prices/pacific-veggie', label: 'Pacific Veggie' },
          { href: '/posts/pizza-calories-and-nutrition-guide', label: 'Calories guide' },
        ]}
      />
    </PageShell>
  );
}
