import type React from 'react';
import Link from 'next/link';
import Photo from './Photo';
import { ArrowRight } from 'lucide-react';
import type { Faq, MenuItem } from '@/data/types';
import { PRICE_SOURCE } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';
import { PACIFIC_VEGGIE_UPDATED } from './dates';
import { BAND, BODY, BRAND, Byline, DIAMETER, EDGE, GRAY, INK, LINK, MUTED, MoreLinks, PageShell, SOFT, WHITE, checkedPrice, usd } from './ui';
import { DAILY_VALUE, GUIDE_DATE, SERVINGS, SPECIALTIES, cartCalories, pctDv, specialty, wholeCaloriesBySize } from './specialty-data';
import { AllergenFacts, LighterSwaps, RewardsMath } from './extras';

/*
 * Pacific Veggie. Price and calories per slice from the Columbus cart; weight,
 * fat, cholesterol, sodium and protein from Domino's Nutrition Guide
 * (September 2025). Other sizes and the topping charge are estimates.
 */

const PUBLISHED = '2026-09-17';
const UPDATED = PACIFIC_VEGGIE_UPDATED;
const TOPPING_EST = 1.5;

const TOPPINGS: { name: string; kind: 'Vegetable' | 'Cheese' }[] = [
  { name: 'Roasted red peppers', kind: 'Vegetable' },
  { name: 'Baby spinach', kind: 'Vegetable' },
  { name: 'Onions', kind: 'Vegetable' },
  { name: 'Mushrooms', kind: 'Vegetable' },
  { name: 'Tomatoes', kind: 'Vegetable' },
  { name: 'Black olives', kind: 'Vegetable' },
  { name: 'Feta', kind: 'Cheese' },
  { name: 'Provolone', kind: 'Cheese' },
];

/** Section heading with a marker-style highlight behind the title. */
function Head({ id, title, sub }: { id: string; title: string; sub?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl">
      <h2 id={id} className={`text-[1.6rem] font-extrabold leading-snug tracking-tight ${INK} sm:text-[2rem]`}>
        <span className="bg-[linear-gradient(transparent_58%,#E5F4FC_58%)] px-0.5 [box-decoration-break:clone]">{title}</span>
      </h2>
      {sub ? <p className={`mt-3 text-[16.5px] leading-relaxed ${MUTED}`}>{sub}</p> : null}
    </div>
  );
}

export default function PacificVeggiePage({ item }: { item: MenuItem }) {
  const checkedOn = formatLongDate(PRICE_SOURCE.checkedOn);
  const price = checkedPrice('Pacific Veggie');
  const cheese = checkedPrice('Large (14") Hand Tossed Pizza (cheese)');
  const cal = cartCalories('Pacific Veggie');
  const g = specialty('Pacific Veggie');
  const sf = specialty('Spinach & Feta');
  const sfCal = cartCalories('Spinach & Feta');
  const ex = specialty('ExtravaganZZa');

  // Calories per 100 g, guide calories over guide weight, for all nine specialties.
  const density = SPECIALTIES.map((r) => ({ name: r.short, slug: r.slug, per100: (r.guideCalories / r.weight) * 100 })).sort(
    (a, b) => a.per100 - b.per100,
  );
  const me = density.find((d) => d.name === 'Pacific Veggie')!;
  const densest = density[density.length - 1];
  const lowestCart = Math.min(...SPECIALTIES.map((r) => cartCalories(r.cartName)));
  const tiedLowest = SPECIALTIES.filter((r) => cartCalories(r.cartName) === lowestCart).map((r) => r.short);
  const lowestChol = Math.min(...SPECIALTIES.map((r) => r.cholesterol));
  const cholRank = [...SPECIALTIES].sort((a, b) => a.cholesterol - b.cholesterol).findIndex((r) => r.cartName === 'Pacific Veggie') + 1;

  const build = cheese + TOPPINGS.length * TOPPING_EST;
  const whole = wholeCaloriesBySize('Pacific Veggie');
  const perDollar = Math.round(whole.Large / price);
  const exPerDollar = Math.round((cartCalories('ExtravaganZZa') * 8) / price);
  const sizes = item.sizes.map((s) => ({ ...s, inches: DIAMETER[s.name], whole: whole[s.name] }));
  const maxInches = 16;

  const faqs: Faq[] = [
    {
      question: `How much is a large Pacific Veggie pizza at ${BRAND.name}?`,
      answer: `${usd(price)} before tax for a large hand tossed Pacific Veggie, copied from the carryout cart of ${PRICE_SOURCE.store} on ${checkedOn}. Every specialty pizza in that cart was the same price.`,
    },
    {
      question: 'What is on the Pacific Veggie pizza?',
      answer: `Roasted red peppers, ${TOPPINGS.slice(1).map((t) => t.name.toLowerCase()).join(', ')}, on tomato sauce and mozzarella with a garlic herb seasoning. Six vegetables and two cheeses, and no meat toppings.`,
    },
    {
      question: 'How many calories are in a slice of Pacific Veggie?',
      answer: `A slice, one eighth of a large hand tossed, is ${cal} in the cart, and the whole pizza comes to ${whole.Large.toLocaleString('en-US')}. That ties ${tiedLowest.filter((n) => n !== 'Pacific Veggie').join(' and ')} as the lowest of the specialty pizzas in the cart.`,
    },
    {
      question: 'Is the Pacific Veggie pizza vegetarian?',
      answer:
        'It has no meat toppings, but it does have three cheeses (mozzarella, feta and provolone), so it is not vegan. If you follow a strict vegetarian diet, check the ingredient details for the crust and sauce in the official allergen and ingredient information.',
    },
    {
      question: 'Pacific Veggie or Spinach & Feta?',
      answer: `Both were ${usd(price)}. Pacific Veggie is ${cal} calories a slice against ${sfCal} in the cart, and in the nutrition guide its slice weighs ${g.weight} g against ${sf.weight} g. Spinach & Feta has ${g.sodium - sf.sodium} mg less sodium.`,
    },
    {
      question: 'Is it cheaper than building the same pizza?',
      answer: `By our estimate, yes. A cheese pizza (${usd(cheese)}) plus eight toppings at about ${usd(TOPPING_EST)} each comes to about ${usd(build)}, so the Pacific Veggie saves about ${usd(build - price)}.`,
    },
    {
      question: 'Can I make the Pacific Veggie even lighter?',
      answer: `Yes, by our sums from the ${GUIDE_DATE} nutrition guide: Crunchy Thin takes a slice from ${cal} to about ${cal - 75} calories, and light cheese brings it to about ${cal - 95}. That is lower than any large slice printed in the cart as ordered.`,
    },
    {
      question: 'Is the Pacific Veggie dairy-free?',
      answer: 'No. The guide marks it for milk, soy and wheat. The milk comes from the mozzarella, feta and provolone, so it is not suitable if you avoid dairy.',
    },
    {
      question: 'How many people does a large Pacific Veggie feed?',
      answer: `A large has eight slices: four people at two slices each, or two to three at three. Two slices come to ${cal * 2} calories.`,
    },
  ];

  return (
    <PageShell
      item={item}
      h1={`${BRAND.name} Pacific Veggie Pizza: Price and Calories`}
      description={`A large ${BRAND.name} Pacific Veggie was ${usd(price)} and ${cal} calories a slice, tied for the lowest of the specialty pizzas.`}
      published={PUBLISHED}
      updated={UPDATED}
      faqs={faqs}
    >
      {/* Hero: the number first */}
      <header className={`${WHITE} border-b border-[#E5E7EB] px-4 py-12 sm:py-16`}>
        <div className="mx-auto grid max-w-5xl items-center gap-8 md:grid-cols-[auto_1fr] md:gap-14">
          <div className="text-center md:text-left">
            <p className="text-[6.5rem] font-extrabold leading-none tracking-tight text-navy-dark sm:text-[8.5rem]">{cal}</p>
            <p className={`mx-auto mt-2 max-w-[15rem] text-[14px] font-semibold leading-snug ${SOFT} md:mx-0`}>
              calories a slice, tied for the lowest specialty in the cart
            </p>
          </div>
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-brand">Specialty pizza · No meat</p>
            <h1 className={`mt-3 text-[2.1rem] font-extrabold leading-[1.08] tracking-tight ${INK} sm:text-[2.8rem]`}>
              {BRAND.name} Pacific Veggie Pizza: Price and Calories
            </h1>
            <p className={`mt-5 text-[17px] leading-[1.75] ${BODY}`}>
              A large Pacific Veggie was <strong className={INK}>{usd(price)}</strong> before tax at the {BRAND.name} we
              checked in Columbus, Ohio, the same as every other specialty. At {cal} calories a slice it is tied for the
              lightest of them, and in {BRAND.name} nutrition guide it gives more pizza per calorie than any of them.
            </p>
            <div className="mt-6">
              <Byline updated={UPDATED} />
            </div>
          </div>
        </div>
      </header>

      {/* Calorie density, as a lollipop chart */}
      <section aria-labelledby="density" className={`${GRAY} ${BAND}`}>
        <Head
          id="density"
          title="The most pizza per calorie"
          sub={`Calories per 100 g of slice, from the ${GUIDE_DATE} nutrition guide. Lower means more food for the same calories.`}
        />
        <div className={`mx-auto mt-9 max-w-3xl ${EDGE} ${WHITE} px-5 py-6`}>
          <ul className="space-y-3">
            {density.map((d) => {
              const mine = d.name === 'Pacific Veggie';
              const left = ((d.per100 - 220) / (300 - 220)) * 100;
              return (
                <li key={d.name} className="grid grid-cols-[8.5rem_1fr_2.5rem] items-center gap-3 sm:grid-cols-[11rem_1fr_3rem]">
                  <span className={`text-[13.5px] leading-tight sm:text-[14px] ${mine ? `font-extrabold ${INK}` : BODY}`}>{d.name}</span>
                  <span className="relative h-3" aria-hidden="true">
                    <span className="absolute inset-y-1/2 left-0 h-px w-full -translate-y-1/2 bg-[#E5E7EB]" />
                    <span
                      className={`absolute top-1/2 h-0.5 -translate-y-1/2 ${mine ? 'bg-navy' : 'bg-[#9CA3AF]'}`}
                      style={{ width: `${left}%` }}
                    />
                    <span
                      className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ${mine ? 'bg-navy ring-4 ring-navy-soft' : 'bg-[#9CA3AF]'}`}
                      style={{ left: `${left}%` }}
                    />
                  </span>
                  <span className={`text-right text-[14px] font-bold tabular-nums ${INK}`}>{Math.round(d.per100)}</span>
                </li>
              );
            })}
          </ul>
          <p className={`mt-4 border-t border-[#E5E7EB] pt-3 text-[12.5px] ${MUTED}`}>Scale runs from 220 to 300 calories per 100 g.</p>
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            A Pacific Veggie slice weighs {g.weight} g for {g.guideCalories} calories in the guide, about{' '}
            {Math.round(me.per100)} calories per 100 g. {densest.name} sits at the other end at about{' '}
            {Math.round(densest.per100)}. Vegetables add weight without adding much energy, which is why this pizza is
            among the lightest in calories without being a small slice.
          </p>
          <p>
            The guide also gives it {g.cholesterol} mg of cholesterol a slice,{' '}
            {g.cholesterol === lowestChol ? 'the lowest of the nine' : `number ${cholRank} of the nine`}, and{' '}
            {g.fat} g of fat, tied for the lowest.
          </p>
        </div>
      </section>

      {/* What is on it */}
      <section aria-labelledby="toppings" className={`${WHITE} ${BAND}`}>
        <Head id="toppings" title="Eight toppings, no meat" sub="On tomato sauce and mozzarella, with a garlic herb seasoning." />
        <div className="mx-auto mt-9 grid max-w-3xl gap-4 sm:grid-cols-[2fr_1fr]">
          <div className={`${EDGE} p-5`}>
            <p className={`text-[12.5px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>Six vegetables</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {TOPPINGS.filter((t) => t.kind === 'Vegetable').map((t) => (
                <li key={t.name} className="rounded-full bg-navy-soft px-3 py-1.5 text-[14px] font-semibold text-navy-dark">
                  {t.name}
                </li>
              ))}
            </ul>
          </div>
          <div className={`${EDGE} p-5`}>
            <p className={`text-[12.5px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>Two cheeses</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {TOPPINGS.filter((t) => t.kind === 'Cheese').map((t) => (
                <li key={t.name} className={`rounded-full bg-[#F3F4F6] px-3 py-1.5 text-[14px] font-semibold ${INK}`}>
                  {t.name}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            Built from a cheese pizza, those eight toppings would cost about {usd(build)} by our estimate ({usd(cheese)}{' '}
            checked, plus about {usd(TOPPING_EST)} a topping). At {usd(price)}, the Pacific Veggie saves about{' '}
            {usd(build - price)}, second only to the ExtravaganZZa’s nine toppings. See the{' '}
            <Link href="/menus-prices/hand-tossed-build-your-own" className={LINK}>
              build-your-own page
            </Link>{' '}
            for the full ladder.
          </p>
          <p>
            No meat does not mean vegan: there are three cheeses. If you avoid animal products entirely, this is not the
            pizza for you, and for a strict vegetarian diet the crust and sauce ingredients are worth checking in the
            official ingredient information.
          </p>
        </div>
      </section>

      {/* Versus Spinach & Feta */}
      <Photo
        src="/images/menu/veggie-garden-pizza.jpg"
        alt="Vegetable pizza topped with peppers, mushrooms and onions on a wooden board"
        title="Same price as the meat pizzas"
        layout="left"
        tone="white"
      >
        Every large specialty in the cart was $19.99, so leaving the meat out does not make this one cheaper. What you save is calories: 310 a slice, against 360 for the MeatZZa and 370 for the ExtravaganZZa.
      </Photo>

      <section aria-labelledby="versus" className={`${GRAY} ${BAND}`}>
        <Head id="versus" title="Pacific Veggie or Spinach & Feta?" sub="Two vegetable specialties at the same price, side by side." />
        <div className={`mx-auto mt-9 max-w-3xl overflow-hidden ${EDGE} ${WHITE}`}>
          <table className="w-full text-left text-[14.5px] sm:text-[15px]">
            <thead className={`text-[12.5px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-4 py-3 sm:px-5" />
                <th scope="col" className="px-4 py-3 text-right text-navy-dark sm:px-5">Pacific Veggie</th>
                <th scope="col" className="px-4 py-3 text-right sm:px-5">Spinach {'&'} Feta</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] tabular-nums ${BODY}`}>
              {[
                ['Large price (cart)', usd(price), usd(checkedPrice('Spinach & Feta'))],
                ['Calories a slice (cart)', String(cal), String(sfCal)],
                ['Slice weight', `${g.weight} g`, `${sf.weight} g`],
                ['Sodium', `${g.sodium} mg`, `${sf.sodium} mg`],
                ['Fat', `${g.fat} g`, `${sf.fat} g`],
                ['Protein', `${g.protein} g`, `${sf.protein} g`],
              ].map(([label, a, b]) => (
                <tr key={label}>
                  <th scope="row" className={`px-4 py-3 font-semibold sm:px-5 ${INK}`}>{label}</th>
                  <td className={`px-4 py-3 text-right font-bold sm:px-5 ${INK}`}>{a}</td>
                  <td className="px-4 py-3 text-right sm:px-5">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mx-auto mt-6 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          Pacific Veggie gives you a {g.weight - sf.weight} g heavier slice for {sfCal - cal}{' '}fewer calories in the cart
          figures. Spinach {'&'} Feta edges it on sodium, {sf.sodium} mg against {g.sodium} mg, though both come to
          about {pctDv(g.sodium, DAILY_VALUE.sodium)}% of the daily value.
        </p>
      </section>

      {/* Sizes, drawn to scale */}
      <section aria-labelledby="sizes" className={`${WHITE} ${BAND}`}>
        <Head
          id="sizes"
          title="Pacific Veggie price and calories by size"
          sub="Circles drawn to scale. Only the large price was checked; calories are for the whole pizza, hand tossed."
        />
        <ul className="mx-auto mt-10 grid max-w-3xl grid-cols-2 items-end gap-x-4 gap-y-8 sm:grid-cols-4">
          {sizes.map((s) => (
            <li key={s.name} className="text-center">
              <span
                className={`mx-auto block rounded-full ${s.verified ? 'bg-navy' : 'border-2 border-navy bg-navy-soft'}`}
                style={{ width: `${(s.inches / maxInches) * 7.5}rem`, height: `${(s.inches / maxInches) * 7.5}rem` }}
                aria-hidden="true"
              />
              <p className={`mt-3 text-[14px] font-bold ${INK}`}>
                {s.name} <span className={`font-normal ${MUTED}`}>{s.inches}&quot;</span>
              </p>
              <p className={`text-[1.35rem] font-extrabold tabular-nums ${INK}`}>{usd(s.price)}</p>
              <p className={`text-[12px] font-semibold ${s.verified ? 'text-navy-dark' : MUTED}`}>{s.verified ? 'Checked' : 'Estimate'}</p>
              <p className={`mt-1 text-[13px] tabular-nums ${SOFT}`}>{s.whole.toLocaleString('en-US')} cal</p>
            </li>
          ))}
        </ul>
        <p className={`mx-auto mt-8 max-w-3xl text-[14px] leading-relaxed ${MUTED}`}>
          Large calories are the cart figure times eight. The others are the {GUIDE_DATE}{' '}guide’s serving times the
          servings it counts in each pizza (small {SERVINGS.Small}, medium {SERVINGS.Medium}, extra large{' '}
          {SERVINGS['Extra Large']}). Our extra large price is for New York Style; the guide’s extra large is hand
          tossed. Thin crust would lower the calories further; see the{' '}
          <Link href="/menus-prices/thin-crust-build-your-own" className={LINK}>
            thin crust page
          </Link>
          .
        </p>
      </section>

      {/* Trade-off */}
      <section aria-labelledby="tradeoff" className={`${GRAY} ${BAND}`}>
        <Head id="tradeoff" title="What you give up" />
        <div className="mx-auto mt-9 grid max-w-3xl gap-4 sm:grid-cols-2">
          <div className={`${EDGE} ${WHITE} p-6`}>
            <p className={`text-[13px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>Calories per dollar</p>
            <p className={`mt-2 text-[2rem] font-extrabold tabular-nums ${INK}`}>{perDollar}</p>
            <p className={`text-[14.5px] leading-relaxed ${BODY}`}>
              Tied with Philly Cheese Steak for the lowest of the {usd(price)} specialties. The ExtravaganZZa gives{' '}
              {exPerDollar}.
            </p>
          </div>
          <div className={`${EDGE} ${WHITE} p-6`}>
            <p className={`text-[13px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>Protein a slice</p>
            <p className={`mt-2 text-[2rem] font-extrabold tabular-nums ${INK}`}>{g.protein} g</p>
            <p className={`text-[14.5px] leading-relaxed ${BODY}`}>
              The lowest of the nine in the guide. The ExtravaganZZa has {ex.protein} g.
            </p>
          </div>
        </div>
        <p className={`mx-auto mt-6 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          Lighter is the point of this pizza, so it fills you less for the money. If feeding a hungry group cheaply
          matters more, the{' '}
          <Link href="/menus-prices/classic-cheese-pizza" className={LINK}>
            cheese pizza
          </Link>{' '}
          gives the most calories per dollar of any large in the cart.
        </p>
      </section>

      <LighterSwaps
        head={<Head id="lighter" title="Lighter still" sub="Two switches in the builder. Calories per eighth of a large." />}
        name="Pacific Veggie"
        sliceCal={cal}
        variant="steps"
        tone="white"
      >
        <p>
          Already tied for the lightest specialty, the Pacific Veggie can go lower. On Crunchy Thin a slice works out to
          about {cal - 75} calories by our sums, and with light cheese about {cal - 95}. No large slice in the cart, cheese
          included, comes in that low as ordered.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          We added up the guide’s crust and cheese rows to get these; the guide does not print a thin crust Pacific
          Veggie, and we have not checked the price of either change.
        </p>
      </LighterSwaps>

      <AllergenFacts head={<Head id="allergens" title="Allergens: the same as the meat pizzas" />} variant="list" tone="gray">
        <p>
          No meat does not change the allergen list. The guide marks the Pacific Veggie for milk, soy and wheat, exactly
          like the MeatZZa, because the marks come from the crust and the cheeses. Feta and provolone add more milk on top
          of the mozzarella. Egg, fish, nuts and sesame are not marked.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          Kitchens are shared and suppliers vary, the guide says, so with a serious allergy confirm with the store.
        </p>
      </AllergenFacts>

      <RewardsMath head={<Head id="rewards" title="Points on a veggie order" />} name="Pacific Veggie" price={price} variant="line" tone="white">
        <p>
          Rewards treat a vegetable pizza like any other order: 10 points once it reaches the reported $5 minimum. When
          you redeem the free medium two-topping pizza, pick two of the vegetables you would normally pay for, since a
          plain cheese uses the same points and gives you less.
        </p>
      </RewardsMath>

      {/* FAQ as a conversation */}
      <section aria-labelledby="faq" className={`${GRAY} ${BAND}`}>
        <Head id="faq" title="Pacific Veggie questions" />
        <div className="mx-auto mt-9 max-w-3xl space-y-6">
          {faqs.map((f) => (
            <div key={f.question}>
              <h3 className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-navy-dark px-4 py-2.5 text-[15.5px] font-bold leading-snug text-white">
                {f.question}
              </h3>
              <p className={`mt-2 max-w-[90%] rounded-2xl rounded-bl-sm ${EDGE} ${WHITE} px-4 py-3 text-[15px] leading-[1.7] ${BODY}`}>
                {f.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Sources */}
      <section aria-labelledby="sources" className={`${WHITE} px-4 py-12`}>
        <div className="mx-auto max-w-3xl">
          <h2 id="sources" className={`text-[15px] font-extrabold uppercase tracking-[0.08em] ${INK}`}>
            Where the numbers come from
          </h2>
          <dl className="mt-4 space-y-2 text-[14.5px] leading-relaxed">
            {[
              ['Checked', 'border-navy', `${usd(price)} and ${cal} calories, the other specialty prices and calories, and ${usd(cheese)} for a cheese pizza: carryout cart of ${PRICE_SOURCE.store}, ${checkedOn}, before tax.`],
              ['Published', 'border-navy', `Slice weight, fat, cholesterol, sodium, protein and the other sizes' calories: ${BRAND.name} Nutrition Guide, ${GUIDE_DATE}, hand tossed. Daily values from the FDA.`],
              ['Estimate', 'border-[#9CA3AF]', `About ${usd(TOPPING_EST)} a topping, and the small, medium and extra large prices.`],
            ].map(([k, tone, v]) => (
              <div key={k} className={`border-l-4 ${tone} ${GRAY} px-4 py-3`}>
                <dt className={`text-[12.5px] font-bold uppercase tracking-[0.08em] ${INK}`}>{k}</dt>
                <dd className={SOFT}>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* CTA */}
      <section className={`${WHITE} px-4 pt-14`}>
        <div className="mx-auto grid max-w-3xl gap-3 sm:grid-cols-2">
          {[
            { href: '/menus-prices/thin-crust-build-your-own', k: 'Even lighter', t: 'Thin crust calories' },
            { href: '/menus-prices/memphis-bbq-chicken', k: 'Next specialty', t: 'Memphis BBQ Chicken' },
          ].map((c) => (
            <Link key={c.href} href={c.href} className={`group flex items-center justify-between ${EDGE} bg-navy-soft/50 p-5 transition hover:border-navy`}>
              <span>
                <span className="block text-[12px] font-bold uppercase tracking-[0.1em] text-navy-dark">{c.k}</span>
                <span className={`mt-0.5 block text-[17px] font-extrabold ${INK}`}>{c.t}</span>
              </span>
              <ArrowRight className="h-5 w-5 text-navy-dark transition group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      <MoreLinks
        links={[
          { href: '/menus-prices/extravaganzza', label: 'ExtravaganZZa' },
          { href: '/menus-prices/classic-cheese-pizza', label: 'Cheese pizza' },
          { href: '/menus-prices/hand-tossed-build-your-own', label: 'Build your own' },
          { href: '/menus-prices/thin-crust-build-your-own', label: 'Thin crust' },
        ]}
      />
    </PageShell>
  );
}
