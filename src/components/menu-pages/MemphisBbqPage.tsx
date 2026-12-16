import type React from 'react';
import Link from 'next/link';
import Photo from './Photo';
import { ArrowRight } from 'lucide-react';
import type { Faq, MenuItem } from '@/data/types';
import { PRICE_SOURCE } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';
import verified from '../../../data/verified-prices-2026-10-25.json';
import { MEMPHIS_BBQ_UPDATED } from './dates';
import { BAND, BODY, BRAND, Byline, DIAMETER, EDGE, GRAY, INK, LINK, MUTED, MoreLinks, PageShell, SOFT, WHITE, checkedPrice, usd } from './ui';
import { DAILY_VALUE, GUIDE_DATE, SERVINGS, SPECIALTIES, cartCalories, pctDv, specialty, wholeCaloriesBySize } from './specialty-data';
import { AllergenFacts, LighterSwaps, RewardsMath, rewardPct } from './extras';

/*
 * Memphis BBQ Chicken. Price and calories from the Columbus cart; sugars,
 * carbohydrates and the sauce rows from Domino's Nutrition Guide
 * (September 2025). Other sizes and the topping charge are estimates.
 */

const PUBLISHED = '2026-09-17';
const UPDATED = MEMPHIS_BBQ_UPDATED;
const TOPPING_EST = 1.5;
const TOPPINGS = ['Grilled chicken', 'Onions', 'Provolone', 'Cheddar'];

/* Sauce rows for an eighth of a large hand tossed, same guide. */
const SAUCE = {
  pizza: { cal: 10, sugars: 2, added: 1 },
  honeyBbq: { cal: 25, sugars: 5, added: 5 },
};

/* Chicken items in the cart, with the serving the cart printed and how many make the whole item. */
const CHICKEN: { name: string; cart: string; servings: number; label: string }[] = [
  { name: 'Spicy Chicken Bacon Ranch pizza', cart: 'Spicy Chicken Bacon Ranch', servings: 8, label: 'Large, 8 slices' },
  { name: 'Memphis BBQ Chicken pizza', cart: 'Memphis BBQ Chicken', servings: 8, label: 'Large, 8 slices' },
  { name: 'Chicken Bacon Ranch Sandwich', cart: 'Chicken Bacon Ranch Sandwich', servings: 2, label: 'Whole sandwich' },
  { name: 'Buffalo Chicken Sandwich', cart: 'Buffalo Chicken Sandwich', servings: 2, label: 'Whole sandwich' },
  { name: 'Chicken Parm Sandwich', cart: 'Chicken Parm Sandwich', servings: 2, label: 'Whole sandwich' },
  { name: 'Chicken Alfredo Pasta', cart: 'Chicken Alfredo Pasta', servings: 1, label: 'One dish' },
  { name: 'Honey BBQ Wings', cart: '8-piece Honey BBQ Wings', servings: 2, label: '8 pieces' },
  { name: 'Plain Wings', cart: '8-piece Plain Wings', servings: 2, label: '8 pieces' },
];

function Head({ letter, id, title, sub }: { letter: string; id: string; title: string; sub?: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-3xl gap-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center bg-brand text-[18px] font-extrabold text-white" aria-hidden="true">
        {letter}
      </span>
      <div>
        <h2 id={id} className={`text-[1.55rem] font-extrabold leading-tight tracking-tight ${INK} sm:text-[1.95rem]`}>
          {title}
        </h2>
        {sub ? <p className={`mt-2 text-[16px] leading-relaxed ${MUTED}`}>{sub}</p> : null}
      </div>
    </div>
  );
}

export default function MemphisBbqPage({ item }: { item: MenuItem }) {
  const checkedOn = formatLongDate(PRICE_SOURCE.checkedOn);
  const price = checkedPrice('Memphis BBQ Chicken');
  const cheese = checkedPrice('Large (14") Hand Tossed Pizza (cheese)');
  const cal = cartCalories('Memphis BBQ Chicken');
  const scbrCal = cartCalories('Spicy Chicken Bacon Ranch');
  const g = specialty('Memphis BBQ Chicken');
  const others = SPECIALTIES.filter((r) => r.cartName !== 'Memphis BBQ Chicken');
  const otherSugarRange = [Math.min(...others.map((r) => r.sugars)), Math.max(...others.map((r) => r.sugars))];
  const otherAddedMax = Math.max(...others.map((r) => r.addedSugars));
  const maxCarbsOther = Math.max(...others.map((r) => r.carbs));
  const bySugar = [...SPECIALTIES].sort((a, b) => b.addedSugars - a.addedSugars || b.sugars - a.sugars);
  const wholeAdded = g.addedSugars * 8;

  const build = cheese + TOPPINGS.length * TOPPING_EST;
  const whole = wholeCaloriesBySize('Memphis BBQ Chicken');
  const sizes = item.sizes.map((s) => ({ ...s, inches: DIAMETER[s.name], whole: whole[s.name] }));
  const maxWhole = Math.max(...sizes.map((s) => s.whole));

  const chicken = CHICKEN.map((c) => {
    const row = verified.items.find((x) => x.name === c.cart);
    if (!row) throw new Error(`Missing cart row: ${c.cart}`);
    const total = parseInt(row.calories ?? '', 10) * c.servings;
    return { ...c, price: row.price, total, perDollar: Math.round(total / row.price) };
  }).sort((a, b) => b.perDollar - a.perDollar);

  const faqs: Faq[] = [
    {
      question: `How much is a large Memphis BBQ Chicken pizza at ${BRAND.name}?`,
      answer: `${usd(price)} before tax for a large hand tossed Memphis BBQ Chicken, copied from the carryout cart of ${PRICE_SOURCE.store} on ${checkedOn}. The other sizes on this page are our estimates.`,
    },
    {
      question: 'What is on the Memphis BBQ Chicken pizza?',
      answer: `A BBQ sauce base instead of tomato sauce, then mozzarella, ${TOPPINGS.map((t) => t.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`,
    },
    {
      question: 'How many calories are in a slice of Memphis BBQ Chicken?',
      answer: `${cal} a slice in the Columbus cart, counting a slice as one eighth of a large hand tossed; ${whole.Large.toLocaleString('en-US')} for the whole pizza. ${BRAND.name} ${GUIDE_DATE} nutrition guide gives the same ${g.guideCalories}.`,
    },
    {
      question: 'How much sugar is in Memphis BBQ Chicken pizza?',
      answer: `${g.sugars} g of sugar a slice in the ${GUIDE_DATE} nutrition guide, ${g.addedSugars} g of it added, which is ${pctDv(g.addedSugars, DAILY_VALUE.addedSugars)}% of the 50 g daily value for added sugars. The other eight specialties in the guide list ${otherSugarRange[0]} to ${otherSugarRange[1]} g.`,
    },
    {
      question: 'Memphis BBQ Chicken or Spicy Chicken Bacon Ranch?',
      answer: `Both were ${usd(price)} in the cart. Memphis is ${cal} calories a slice and Spicy Chicken Bacon Ranch ${scbrCal}, so over a whole large the Memphis is ${((scbrCal - cal) * 8).toLocaleString('en-US')} calories lighter.`,
    },
    {
      question: 'Is it cheaper than building the same pizza?',
      answer: `Not by our estimate. A cheese pizza (${usd(cheese)}) plus its four toppings at about ${usd(TOPPING_EST)} each comes to about ${usd(build)}, the same as the ${usd(price)} specialty, before any charge for the BBQ sauce.`,
    },
    {
      question: 'Can I cut the sugar on a Memphis BBQ Chicken?',
      answer: `Not with crust or cheese changes, which leave the sauce alone. The guide's build-your-own rows show standard pizza sauce at ${SAUCE.pizza.added} g of added sugar per eighth of a large against ${SAUCE.honeyBbq.added} g for Honey BBQ, so a chicken pizza built on tomato sauce is the change that lowers sugar.`,
    },
    {
      question: 'Is there a gluten-free Memphis BBQ Chicken?',
      answer: `The hand tossed version is marked for wheat, which contains gluten. The ${GUIDE_DATE} guide lists a Gluten Free crust only as a 10-inch small, and we have not checked whether this specialty is offered on it.`,
    },
    {
      question: 'How many people does a large Memphis BBQ Chicken feed?',
      answer: `Eight slices: four people at two slices each, or two to three at three. Two slices are ${cal * 2} calories and ${g.addedSugars * 2} g of added sugar.`,
    },
  ];

  return (
    <PageShell
      item={item}
      h1={`${BRAND.name} Memphis BBQ Chicken Pizza Price and Nutrition`}
      description={`A large ${BRAND.name} Memphis BBQ Chicken was ${usd(price)} and ${cal} calories a slice, with the most sugar of any specialty in the nutrition guide.`}
      published={PUBLISHED}
      updated={UPDATED}
      faqs={faqs}
    >
      {/* Hero with a sugar meter */}
      <header className={`${GRAY} border-b border-[#E5E7EB] px-4 py-12 sm:py-16`}>
        <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-brand">Specialty pizza · BBQ sauce base</p>
            <h1 className={`mt-3 text-[2.1rem] font-extrabold leading-[1.08] tracking-tight ${INK} sm:text-[2.8rem]`}>
              {BRAND.name} Memphis BBQ Chicken Pizza Price and Nutrition
            </h1>
            <p className={`mt-5 text-[17px] leading-[1.75] ${BODY}`}>
              A large Memphis BBQ Chicken was <strong className={INK}>{usd(price)}</strong> before tax at the{' '}
              {BRAND.name} we checked in Columbus, Ohio, and {cal} calories a slice. What sets it apart is the sugar: with its
              BBQ sauce base, it has more than any other specialty in {BRAND.name} nutrition guide.
            </p>
            <div className="mt-6">
              <Byline updated={UPDATED} />
            </div>
          </div>
          <figure className={`${WHITE} ${EDGE} p-6`}>
            <figcaption className={`text-[12.5px] font-bold uppercase tracking-[0.12em] ${MUTED}`}>Sugar in one slice</figcaption>
            <div className="mt-4 flex gap-1.5" aria-hidden="true">
              {Array.from({ length: g.sugars }, (_, i) => (
                <span key={i} className={`h-10 flex-1 ${i < g.addedSugars ? 'bg-brand' : 'bg-[#D1D5DB]'}`} />
              ))}
            </div>
            <p className={`mt-4 text-[2.4rem] font-extrabold leading-none tabular-nums ${INK}`}>
              {g.sugars} g <span className={`text-[1rem] font-bold ${MUTED}`}>({g.addedSugars} g added)</span>
            </p>
            <p className={`mt-3 text-[14.5px] leading-relaxed ${BODY}`}>
              Each block is a gram; red is added sugar. The other eight specialties list {otherSugarRange[0]} to{' '}
              {otherSugarRange[1]} g, with no more than {otherAddedMax} g added.
            </p>
          </figure>
        </div>
      </header>

      {/* A: sugar */}
      <section aria-labelledby="sugar" className={`${WHITE} ${BAND}`}>
        <Head
          letter="A"
          id="sugar"
          title="The sweetest specialty pizza"
          sub={`Added sugar per eighth of a large, from the ${GUIDE_DATE} nutrition guide.`}
        />
        <div className={`mx-auto mt-9 max-w-3xl ${EDGE} p-5 sm:p-6`}>
          <ul className="space-y-2.5">
            {bySugar.map((r) => {
              const me = r.cartName === 'Memphis BBQ Chicken';
              return (
                <li key={r.cartName} className="grid grid-cols-[8.5rem_1fr_2.5rem] items-center gap-3 sm:grid-cols-[11rem_1fr_3rem]">
                  <span className={`text-[13.5px] leading-tight sm:text-[14px] ${me ? `font-extrabold ${INK}` : BODY}`}>{r.short}</span>
                  <span className={`h-3.5 ${me ? 'bg-brand' : 'bg-navy'}`} style={{ width: `${(r.addedSugars / g.addedSugars) * 100}%` }} aria-hidden="true" />
                  <span className={`text-right text-[14px] font-bold tabular-nums ${INK}`}>{r.addedSugars} g</span>
                </li>
              );
            })}
          </ul>
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            {g.addedSugars} g of added sugar a slice is {pctDv(g.addedSugars, DAILY_VALUE.addedSugars)}% of the 50 g daily
            value. Two slices come to {g.addedSugars * 2} g, and the whole large to {wholeAdded} g, or{' '}
            {pctDv(wholeAdded, DAILY_VALUE.addedSugars)}% of a day’s added sugar. It also has the most carbohydrate of
            the nine, {g.carbs} g a slice against no more than {maxCarbsOther} g for the others.
          </p>
          <p>
            The sauce is the likely reason. In the guide’s build-your-own rows for a large, the Honey BBQ sauce lists{' '}
            {SAUCE.honeyBbq.added} g of added sugar an eighth, against {SAUCE.pizza.added} g for the standard pizza sauce. The
            guide does not say whether that is the same sauce used on this specialty, so read it as an indication, not a
            recipe.
          </p>
        </div>
      </section>

      {/* B: chicken matrix */}
      <section aria-labelledby="chicken" className={`${GRAY} ${BAND}`}>
        <Head
          letter="B"
          id="chicken"
          title="Every chicken item in the cart, compared"
          sub="Prices and calories as the cart printed them, scaled to the whole item."
        />
        <div className={`mx-auto mt-9 max-w-3xl overflow-hidden ${EDGE} ${WHITE}`}>
          <table className="w-full text-left text-[14px] sm:text-[15px]">
            <thead className={`text-[12px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-3 py-3 sm:px-5">Item</th>
                <th scope="col" className="px-3 py-3 text-right sm:px-5">Price</th>
                <th scope="col" className="hidden px-3 py-3 text-right sm:table-cell sm:px-5">Calories</th>
                <th scope="col" className="px-3 py-3 text-right sm:px-5">Cal per $</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {chicken.map((c) => {
                const me = c.cart === 'Memphis BBQ Chicken';
                return (
                  <tr key={c.cart} className={me ? 'bg-navy-soft' : ''}>
                    <th scope="row" className={`px-3 py-3 sm:px-5 ${me ? `font-extrabold ${INK}` : 'font-semibold'}`}>
                      {c.name}
                      <span className={`block text-[12px] font-normal ${MUTED}`}>
                        {c.label}
                        <span className="sm:hidden">, {c.total.toLocaleString('en-US')} cal</span>
                      </span>
                    </th>
                    <td className="px-3 py-3 text-right tabular-nums sm:px-5">{usd(c.price)}</td>
                    <td className="hidden px-3 py-3 text-right tabular-nums sm:table-cell sm:px-5">{c.total.toLocaleString('en-US')}</td>
                    <td className={`px-3 py-3 text-right font-bold tabular-nums sm:px-5 ${INK}`}>{c.perDollar}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            The two chicken pizzas give the most food for the money, because a large carries eight slices for{' '}
            {usd(price)}. Wings give the least: eight Honey BBQ wings are {usd(checkedPrice('8-piece Honey BBQ Wings'))} for{' '}
            {chicken.find((c) => c.cart === '8-piece Honey BBQ Wings')!.total} calories. If you want BBQ chicken for a
            group, the pizza is the cheaper way to do it; the{' '}
            <Link href="/menus-prices/chicken-wings" className={LINK}>
              wings page
            </Link>{' '}
            has the per-wing numbers.
          </p>
          <p>
            Against the other chicken pizza, Memphis is {scbrCal - cal} calories a slice lighter than Spicy Chicken Bacon
            Ranch at the same {usd(price)}.
          </p>
        </div>
      </section>

      {/* C: build or buy */}
      <Photo
        src="/images/menu/bbq-chicken-pizza.jpg"
        alt="BBQ chicken pizza with red onion and herbs, one slice lifted"
        title="350 calories, and where it sits"
        layout="right"
        tone="gray"
      >
        Of the ten large specialties we priced, four were lighter by at least 20 calories a slice and three were heavier. The barbecue sauce moves the sugar more than it moves the calories.
      </Photo>

      <section aria-labelledby="build" className={`${WHITE} ${BAND}`}>
        <Head letter="C" id="build" title="Build it or buy it" sub="Four toppings, which is where a build meets the specialty price." />
        <div className="mx-auto mt-9 flex max-w-3xl flex-wrap items-center justify-center gap-3 text-center">
          {[
            { v: usd(cheese), k: 'Cheese pizza, checked' },
            { v: '+', k: '' },
            { v: `4 × ${usd(TOPPING_EST)}`, k: 'Toppings, estimate' },
            { v: '=', k: '' },
            { v: usd(build), k: 'Built yourself' },
          ].map((b, i) =>
            b.k ? (
              <div key={i} className={`${EDGE} ${GRAY} min-w-[8.5rem] px-4 py-4`}>
                <p className={`text-[1.4rem] font-extrabold tabular-nums ${INK}`}>{b.v}</p>
                <p className={`text-[12px] ${MUTED}`}>{b.k}</p>
              </div>
            ) : (
              <span key={i} className={`text-[1.6rem] font-extrabold ${MUTED}`} aria-hidden="true">
                {b.v}
              </span>
            ),
          )}
        </div>
        <p className={`mx-auto mt-8 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          That matches the {usd(price)} specialty to the cent, so the Memphis BBQ Chicken saves nothing by our estimate.
          The guide lists Honey BBQ as a sauce you can pick on a build, but we have not checked whether swapping the
          sauce costs extra. Compare the{' '}
          <Link href="/menus-prices/extravaganzza" className={LINK}>
            ExtravaganZZa
          </Link>
          , which packs nine toppings into the same price.
        </p>
      </section>

      {/* D: sizes */}
      <section aria-labelledby="sizes" className={`${GRAY} ${BAND}`}>
        <Head
          letter="D"
          id="sizes"
          title="Memphis BBQ Chicken price and calories by size"
          sub="Only the large price was checked. Calories are for the whole pizza, hand tossed."
        />
        <ul className="mx-auto mt-9 max-w-3xl space-y-3">
          {sizes.map((s) => (
            <li key={s.name} className={`${EDGE} ${WHITE} px-5 py-4 ${s.verified ? 'border-l-4 border-l-brand' : ''}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <p className={`text-[16px] font-bold ${INK}`}>
                  {s.name} <span className={`font-normal ${MUTED}`}>{s.inches}&quot;</span>
                </p>
                <p className={`text-[1.25rem] font-extrabold tabular-nums ${INK}`}>
                  {usd(s.price)}{' '}
                  <span className={`text-[12px] font-semibold ${s.verified ? 'text-navy-dark' : MUTED}`}>
                    {s.verified ? 'checked' : 'est.'}
                  </span>
                </p>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <span className="h-2 bg-navy" style={{ width: `${(s.whole / maxWhole) * 70}%` }} aria-hidden="true" />
                <span className={`shrink-0 text-[13px] tabular-nums ${SOFT}`}>{s.whole.toLocaleString('en-US')} cal</span>
              </div>
            </li>
          ))}
        </ul>
        <p className={`mx-auto mt-6 max-w-3xl text-[14px] leading-relaxed ${MUTED}`}>
          Large calories are the cart figure times eight; the rest are the {GUIDE_DATE}{' '}guide’s serving times its
          servings per pizza (small {SERVINGS.Small}, medium {SERVINGS.Medium}, extra large {SERVINGS['Extra Large']}).
          The guide’s extra large figure is for hand tossed, while the price we list for that size is New York Style. A large is eight slices,
          enough for four people at two slices each.
        </p>
      </section>

      <LighterSwaps
        head={<Head letter="E" id="lighter" title="Fewer calories, same sugar" sub="Two builder switches, per eighth of a large." />}
        name="Memphis BBQ Chicken"
        sliceCal={cal}
        variant="cards"
        tone="white"
      >
        <p>
          Thin crust and light cheese cut calories, not sugar. With both, a slice drops from {cal} to about {cal - 95} by
          our sums, but the {g.addedSugars} g of added sugar comes with the BBQ sauce, which neither switch touches. If
          sugar is the point, the guide’s sauce rows matter more: standard pizza sauce lists {SAUCE.pizza.added} g of
          added sugar per eighth of a large against {SAUCE.honeyBbq.added} g for Honey BBQ.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          Calorie figures are our sums from the guide’s crust and cheese rows, not a printed figure for this pizza.
          Prices for the changes are not checked.
        </p>
      </LighterSwaps>

      <AllergenFacts head={<Head letter="F" id="allergens" title="Allergens" />} variant="grid" tone="gray">
        <p>
          The guide marks Memphis BBQ Chicken for milk, soy and wheat. Its Honey BBQ sauce row carries no allergen marks in
          the table, so the three marks come from the crust, the cheeses and the toppings. Egg, fish, nuts and sesame are
          not marked.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          The guide’s list assumes standard ingredients in a shared kitchen; with a serious allergy, ask the store.
        </p>
      </AllergenFacts>

      <RewardsMath head={<Head letter="G" id="rewards" title="Rewards" />} name="Memphis BBQ Chicken" price={price} variant="bar" tone="white">
        <p>
          A {usd(price)} Memphis on its own earns 10 points, about {rewardPct(price)}% back at our estimate of what the
          reward pizza is worth. Add a {usd(checkedPrice('8-piece Honey BBQ Wings'))} box of wings to the same order and
          you still earn one set of points, so the share drops to about {rewardPct(price + checkedPrice('8-piece Honey BBQ Wings'))}%.
        </p>
      </RewardsMath>

      {/* FAQ as cards with a header strip */}
      <section aria-labelledby="faq" className={`${GRAY} ${BAND}`}>
        <Head letter="?" id="faq" title="Memphis BBQ Chicken questions" />
        <div className="mx-auto mt-9 grid max-w-3xl gap-4">
          {faqs.map((f) => (
            <div key={f.question} className={`${EDGE} ${WHITE}`}>
              <h3 className="bg-navy-dark px-5 py-3 text-[16px] font-bold leading-snug text-white">{f.question}</h3>
              <p className={`px-5 py-4 text-[15px] leading-[1.75] ${BODY}`}>{f.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sources as a receipt */}
      <section aria-labelledby="sources" className={`${WHITE} px-4 py-12`}>
        <div className={`mx-auto max-w-md border-2 border-dashed border-[#9CA3AF] ${WHITE} px-6 py-5`}>
          <h2 id="sources" className={`text-center text-[14px] font-extrabold uppercase tracking-[0.16em] ${INK}`}>
            Sources
          </h2>
          <ul className={`mt-4 space-y-3 text-[13.5px] leading-relaxed ${SOFT}`}>
            <li>
              <span className={`font-bold ${INK}`}>Checked.</span>{' '}{usd(price)}, {cal} calories, and every price and calorie
              figure in the chicken table: carryout cart of {PRICE_SOURCE.store}, {checkedOn}, before tax.
            </li>
            <li className="border-t border-dashed border-[#D1D5DB] pt-3">
              <span className={`font-bold ${INK}`}>Published.</span>{' '}Sugars, added sugars, carbohydrates, the sauce rows and
              the other sizes’ calories: {BRAND.name} Nutrition Guide, {GUIDE_DATE}. Added-sugar daily value from the FDA.
            </li>
            <li className="border-t border-dashed border-[#D1D5DB] pt-3">
              <span className={`font-bold ${INK}`}>Estimate.</span>{' '}About {usd(TOPPING_EST)} a topping, and the small, medium
              and extra large prices.
            </li>
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className={`${WHITE} px-4 pt-14`}>
        <div className="mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row">
          <Link
            href="/menus-prices/philly-cheese-steak-pizza"
            className="group inline-flex flex-1 items-center justify-between bg-brand px-5 py-4 text-[16px] font-bold text-white transition hover:bg-brand-dark"
          >
            Next: Philly Cheese Steak pizza
            <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" aria-hidden="true" />
          </Link>
          <Link
            href="/coupons"
            className={`inline-flex flex-1 items-center justify-between ${EDGE} px-5 py-4 text-[16px] font-bold ${INK} transition hover:border-brand`}
          >
            Current deals
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <MoreLinks
        links={[
          { href: '/menus-prices/chicken-wings', label: 'Chicken wings' },
          { href: '/menus-prices/pacific-veggie', label: 'Pacific Veggie' },
          { href: '/menus-prices/hand-tossed-build-your-own', label: 'Build your own' },
          { href: '/menus-prices/chicken-alfredo-pasta', label: 'Chicken Alfredo' },
        ]}
      />
    </PageShell>
  );
}
