import type React from 'react';
import Link from 'next/link';
import Photo from './Photo';
import { ArrowRight, User } from 'lucide-react';
import type { Faq, MenuItem } from '@/data/types';
import { PRICE_SOURCE } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';
import verified from '../../../data/verified-prices-2026-10-25.json';
import { PHILLY_PIZZA_UPDATED } from './dates';
import { BAND, BODY, BRAND, Byline, DIAMETER, EDGE, GRAY, INK, LINK, MUTED, MoreLinks, PageShell, SOFT, WHITE, usd } from './ui';
import { DAILY_VALUE, GUIDE_DATE, SERVINGS, pctDv, specialty, wholeCaloriesBySize } from './specialty-data';
import { AllergenFacts, LighterSwaps, RewardsMath, rewardPct } from './extras';

/*
 * Philly Cheese Steak pizza against the Philly Cheese Steak sandwich. Both
 * prices and calories are from the Columbus cart (the cart lists one of each
 * under the same name, in different sections). Weight, sodium and protein are
 * from Domino's Nutrition Guide (September 2025).
 */

const PUBLISHED = '2026-09-17';
const UPDATED = PHILLY_PIZZA_UPDATED;
const TOPPING_EST = 1.5;
const TOPPINGS = ['Philly steak', 'Onions', 'Green peppers', 'Mushrooms', 'Provolone', 'American cheese'];

/* Half a Philly Cheese Steak sandwich, same guide. */
const SANDWICH_HALF = { weight: 164, calories: 380, sodium: 1280, protein: 20, fat: 15 };

function cartRow(section: string, name: string) {
  const row = verified.items.find((x) => x.section === section && x.name === name);
  if (!row) throw new Error(`Missing cart row: ${section} / ${name}`);
  return { price: row.price, calories: parseInt(row.calories ?? '', 10) };
}

/** Newspaper-style heading: kicker, rule above, title left. */
function Head({ kicker, id, title, sub }: { kicker: string; id: string; title: string; sub?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-4xl border-t-2 border-navy pt-4">
      <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-brand">{kicker}</p>
      <h2 id={id} className={`mt-2 text-[1.6rem] font-extrabold leading-tight tracking-tight ${INK} sm:text-[2.05rem]`}>
        {title}
      </h2>
      {sub ? <p className={`mt-2 max-w-2xl text-[16px] leading-relaxed ${MUTED}`}>{sub}</p> : null}
    </div>
  );
}

export default function PhillyPizzaPage({ item }: { item: MenuItem }) {
  const checkedOn = formatLongDate(PRICE_SOURCE.checkedOn);
  const pizza = cartRow('Specialty Pizza', 'Philly Cheese Steak');
  const sandwich = cartRow('Sandwiches', 'Philly Cheese Steak');
  const cheese = cartRow('Pizza', 'Large (14") Hand Tossed Pizza (cheese)').price;
  const g = specialty('Philly Cheese Steak');

  const pizzaCal = pizza.calories * 8;
  const sandwichCal = sandwich.calories * 2;
  const pizzaGrams = g.weight * 8;
  const sandwichGrams = SANDWICH_HALF.weight * 2;
  const pizzaProtein = g.protein * 8;
  const sandwichProtein = SANDWICH_HALF.protein * 2;
  const sandwichSodium = SANDWICH_HALF.sodium * 2;

  const people = [2, 3, 4].map((n) => {
    const sandwiches = sandwich.price * n;
    return { n, sandwiches, pizzaEach: pizza.price / n, slices: 8 / n, gap: sandwiches - pizza.price };
  });
  const breakEven = people.find((p) => p.gap > 0)!.n;

  const build = cheese + TOPPINGS.length * TOPPING_EST;
  const whole = wholeCaloriesBySize('Philly Cheese Steak');
  const sizes = item.sizes.map((s) => ({ ...s, inches: DIAMETER[s.name], whole: whole[s.name] }));

  const compare: { label: string; pizza: string; sandwich: string; note?: string }[] = [
    { label: 'Price', pizza: usd(pizza.price), sandwich: usd(sandwich.price) },
    { label: 'Calories, whole item', pizza: pizzaCal.toLocaleString('en-US'), sandwich: sandwichCal.toLocaleString('en-US') },
    { label: 'Calories per dollar', pizza: String(Math.round(pizzaCal / pizza.price)), sandwich: String(Math.round(sandwichCal / sandwich.price)) },
    { label: 'Weight, whole item', pizza: `${pizzaGrams} g`, sandwich: `${sandwichGrams} g` },
    { label: 'Grams per dollar', pizza: String(Math.round(pizzaGrams / pizza.price)), sandwich: String(Math.round(sandwichGrams / sandwich.price)) },
    { label: 'Protein per dollar', pizza: `${(pizzaProtein / pizza.price).toFixed(1)} g`, sandwich: `${(sandwichProtein / sandwich.price).toFixed(1)} g` },
  ];

  const faqs: Faq[] = [
    {
      question: `How much is a large Philly Cheese Steak pizza at ${BRAND.name}?`,
      answer: `${usd(pizza.price)} before tax for a large hand tossed, copied from the carryout cart of ${PRICE_SOURCE.store} on ${checkedOn}. The Philly Cheese Steak sandwich was ${usd(sandwich.price)} in the same cart.`,
    },
    {
      question: 'Is the pizza or the sandwich better value?',
      answer: `For one or two people, sandwiches cost less: two are ${usd(sandwich.price * 2)} against ${usd(pizza.price)} for the pizza. From ${breakEven} people the pizza wins, and it gives more food per dollar at any group size: ${Math.round(pizzaGrams / pizza.price)} g against ${Math.round(sandwichGrams / sandwich.price)} g.`,
    },
    {
      question: 'How many calories are in a slice of Philly Cheese Steak pizza?',
      answer: `Each eighth of a large hand tossed is ${pizza.calories} calories by the cart, so ${pizzaCal.toLocaleString('en-US')} for the whole pizza. That ties Pacific Veggie for the lowest of the specialty pizzas in the cart.`,
    },
    {
      question: 'How much sodium is in the Philly Cheese Steak sandwich?',
      answer: `${SANDWICH_HALF.sodium.toLocaleString('en-US')} mg per half in the ${GUIDE_DATE} nutrition guide, so ${sandwichSodium.toLocaleString('en-US')} mg for the whole sandwich, which is ${pctDv(sandwichSodium, DAILY_VALUE.sodium)}% of the 2,300 mg daily value. Two slices of the pizza come to ${(g.sodium * 2).toLocaleString('en-US')} mg.`,
    },
    {
      question: 'What is on the Philly Cheese Steak pizza?',
      answer: `${TOPPINGS.map((t, i) => (i === 0 || t.startsWith('American') ? t : t.toLowerCase())).join(', ').replace(/, ([^,]*)$/, ' and $1')}, on the standard sauce and mozzarella.`,
    },
    {
      question: 'Can I make the Philly pizza lighter?',
      answer: `By our sums from the ${GUIDE_DATE} nutrition guide, Crunchy Thin brings a slice from ${pizza.calories} to about ${pizza.calories - 75} calories and light cheese to about ${pizza.calories - 95}. Four slices with both changes come to about ${((pizza.calories - 95) * 4).toLocaleString('en-US')} calories.`,
    },
    {
      question: 'Do the Philly pizza and sandwich contain soy?',
      answer: 'Yes. The guide marks both for milk, soy and wheat, and its topping rows mark the Philly steak itself for soy. Egg, fish, nuts and sesame are not marked for either.',
    },
    {
      question: 'Is it cheaper than building the same pizza?',
      answer: `By our estimate, a little. A cheese pizza (${usd(cheese)}) plus six toppings at about ${usd(TOPPING_EST)} each comes to about ${usd(build)}, so the specialty saves about ${usd(build - pizza.price)}.`,
    },
  ];

  return (
    <PageShell
      item={item}
      h1={`${BRAND.name} Philly Cheese Steak Pizza: Price, and Pizza vs Sandwich`}
      description={`A large ${BRAND.name} Philly Cheese Steak pizza was ${usd(pizza.price)}; the sandwich was ${usd(sandwich.price)}. Which costs less for your group.`}
      published={PUBLISHED}
      updated={UPDATED}
      faqs={faqs}
    >
      {/* Dark hero */}
      <header className="bg-navy px-4 py-12 text-white sm:py-16">
        <div className="mx-auto max-w-4xl">
          <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-white/70">Specialty pizza · Same name, two items</p>
          <h1 className="mt-3 text-[2.1rem] font-extrabold leading-[1.08] tracking-tight sm:text-[2.9rem]">
            {BRAND.name} Philly Cheese Steak Pizza: Price, and Pizza vs Sandwich
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] leading-[1.75] text-white/85">
            A large Philly Cheese Steak pizza was {usd(pizza.price)} before tax at the {BRAND.name} we checked in
            Columbus, Ohio. The same cart sold a Philly Cheese Steak sandwich for {usd(sandwich.price)}. Which one to buy
            depends mostly on how many people you are feeding.
          </p>
          <div className="mt-6">
            <Byline updated={UPDATED} light />
          </div>
          <dl className="mt-10 grid grid-cols-2 border border-white/20 sm:grid-cols-4">
            {[
              { k: 'Large pizza', v: usd(pizza.price), n: '8 slices' },
              { k: 'Sandwich', v: usd(sandwich.price), n: '2 halves' },
              { k: 'Pizza calories', v: String(pizza.calories), n: 'a slice' },
              { k: 'Pizza wins from', v: `${breakEven} people`, n: 'on price' },
            ].map((s, i) => (
              <div key={s.k} className={`px-4 py-5 ${i % 2 === 1 ? 'border-l border-white/20' : ''} ${i >= 2 ? 'border-t border-white/20 sm:border-t-0' : ''} ${i === 2 ? 'sm:border-l' : ''}`}>
                <dt className="text-[12px] font-bold uppercase tracking-[0.1em] text-white/60">{s.k}</dt>
                <dd className="mt-1 text-[1.6rem] font-extrabold tabular-nums leading-tight">{s.v}</dd>
                <dd className="text-[12.5px] text-white/60">{s.n}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      {/* People grid */}
      <section aria-labelledby="people" className={`${WHITE} ${BAND}`}>
        <Head
          kicker="Groups"
          id="people"
          title="Pizza or sandwiches, by group size"
          sub="One sandwich each against one large pizza shared. Checked prices, before tax."
        />
        <ul className="mx-auto mt-9 max-w-4xl divide-y divide-[#E5E7EB] border-y border-[#E5E7EB]">
          {people.map((p) => {
            const pizzaWins = p.gap > 0;
            return (
              <li key={p.n} className="grid gap-3 py-5 sm:grid-cols-[9rem_1fr_1fr] sm:items-center sm:gap-6">
                <div className="flex items-center gap-1" aria-label={`${p.n} ${p.n === 1 ? 'person' : 'people'}`}>
                  {Array.from({ length: p.n }, (_, i) => (
                    <User key={i} className="h-6 w-6 text-navy-dark" aria-hidden="true" />
                  ))}
                  <span className={`ml-2 text-[14px] font-bold ${INK}`}>{p.n}</span>
                </div>
                <div className={`px-4 py-3 ${!pizzaWins ? 'bg-navy-soft' : GRAY}`}>
                  <p className={`text-[12px] font-bold uppercase tracking-[0.08em] ${MUTED}`}>
                    {p.n} sandwich{p.n > 1 ? 'es' : ''}
                  </p>
                  <p className={`text-[1.3rem] font-extrabold tabular-nums ${INK}`}>{usd(p.sandwiches)}</p>
                  <p className={`text-[13px] ${SOFT}`}>{sandwichCal} calories each</p>
                </div>
                <div className={`px-4 py-3 ${pizzaWins ? 'bg-navy-soft' : GRAY}`}>
                  <p className={`text-[12px] font-bold uppercase tracking-[0.08em] ${MUTED}`}>One large pizza</p>
                  <p className={`text-[1.3rem] font-extrabold tabular-nums ${INK}`}>
                    {usd(pizza.price)} <span className={`text-[13px] font-semibold ${SOFT}`}>({usd(p.pizzaEach)} each)</span>
                  </p>
                  <p className={`text-[13px] ${SOFT}`}>
                    {Number.isInteger(p.slices) ? p.slices : p.slices.toFixed(1)} slices, about{' '}
                    {Math.round(p.slices * pizza.calories).toLocaleString('en-US')} calories each
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
        <div className={`mx-auto mt-7 max-w-4xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            Two sandwiches come to {usd(sandwich.price * 2)}, {usd(pizza.price - sandwich.price * 2)} less than the pizza.
            At three people the order flips: three sandwiches are {usd(sandwich.price * 3)}, {usd(people.find((x) => x.n === 3)!.gap)} more than
            one large. By four, the pizza saves {usd(people.find((x) => x.n === 4)!.gap)}, though each person gets two slices ({pizza.calories * 2}{' '}
            calories) instead of a {sandwichCal}-calorie sandwich.
          </p>
          <p>
            For bigger groups, the{' '}
            <Link href="/menus-prices/classic-cheese-pizza" className={LINK}>
              cheese pizza page
            </Link>{' '}
            shows which large gives the most food per dollar.
          </p>
        </div>
      </section>

      {/* Head to head numbers */}
      <section aria-labelledby="value" className={`${GRAY} ${BAND}`}>
        <Head
          kicker="Value"
          id="value"
          title="What each dollar buys"
          sub={`Calories from the cart; weight and protein from the ${GUIDE_DATE} nutrition guide.`}
        />
        <div className={`mx-auto mt-9 max-w-4xl ${EDGE} ${WHITE}`}>
          <div className={`grid grid-cols-[1.3fr_1fr_1fr] border-b-2 border-navy text-[12px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
            <span className="px-4 py-3" />
            <span className="px-4 py-3 text-right text-brand-dark">Pizza, large</span>
            <span className="px-4 py-3 text-right">Sandwich</span>
          </div>
          {compare.map((r) => (
            <div key={r.label} className="grid grid-cols-[1.3fr_1fr_1fr] border-b border-[#E5E7EB] last:border-b-0">
              <span className={`px-4 py-3 text-[14.5px] font-semibold ${INK}`}>{r.label}</span>
              <span className={`px-4 py-3 text-right text-[15px] font-extrabold tabular-nums ${INK}`}>{r.pizza}</span>
              <span className={`px-4 py-3 text-right text-[15px] tabular-nums ${BODY}`}>{r.sandwich}</span>
            </div>
          ))}
        </div>
        <p className={`mx-auto mt-6 max-w-4xl text-[16px] leading-[1.75] ${BODY}`}>
          Dollar for dollar the pizza gives more of everything: about {Math.round(pizzaGrams / pizza.price)} g of food
          against {Math.round(sandwichGrams / sandwich.price)} g, and more protein. The sandwich only wins when you need
          exactly one or two meals.
        </p>
      </section>

      {/* Sodium */}
      <Photo
        src="/images/menu/philly-cheese-steak-pizza.webp"
        alt="Philly cheese steak pizza with sliced steak, green peppers, mushrooms and melted cheese on a wooden board"
        title="Steak by the slice or by the sandwich"
        layout="left"
        tone="gray"
      >
        The $19.99 pizza gives eight slices at 310 calories each, 2,480 in all. The $8.99 sandwich is 740 for the whole thing. Per dollar the pizza is 124 calories and the sandwich 82.
      </Photo>

      <section aria-labelledby="sodium" className={`${WHITE} ${BAND}`}>
        <Head kicker="Sodium" id="sodium" title="One sandwich is more than a day's sodium" />
        <div className="mx-auto mt-9 max-w-4xl space-y-4">
          {[
            { label: 'Whole sandwich', mg: sandwichSodium, tone: 'bg-brand' },
            { label: 'Half sandwich', mg: SANDWICH_HALF.sodium, tone: 'bg-brand/70' },
            { label: 'Two slices of pizza', mg: g.sodium * 2, tone: 'bg-navy' },
            { label: 'One slice of pizza', mg: g.sodium, tone: 'bg-navy/70' },
          ].map((r) => (
            <div key={r.label}>
              <div className="flex justify-between text-[14.5px]">
                <span className={`font-semibold ${INK}`}>{r.label}</span>
                <span className={`font-bold tabular-nums ${INK}`}>
                  {r.mg.toLocaleString('en-US')} mg{' '}
                  <span className={`font-normal ${MUTED}`}>({pctDv(r.mg, DAILY_VALUE.sodium)}%)</span>
                </span>
              </div>
              <div className="relative mt-1.5 h-4 bg-[#F3F4F6]">
                <span className={`absolute inset-y-0 left-0 ${r.tone}`} style={{ width: `${Math.min(100, (r.mg / sandwichSodium) * 100)}%` }} />
                <span
                  className="absolute inset-y-[-4px] w-0.5 bg-navy"
                  style={{ left: `${(DAILY_VALUE.sodium / sandwichSodium) * 100}%` }}
                  aria-hidden="true"
                />
              </div>
            </div>
          ))}
          <p className={`text-[12.5px] ${MUTED}`}>The black line marks the 2,300 mg daily value. Figures from the {GUIDE_DATE} nutrition guide.</p>
        </div>
        <p className={`mx-auto mt-6 max-w-4xl text-[16px] leading-[1.75] ${BODY}`}>
          The guide lists {SANDWICH_HALF.sodium.toLocaleString('en-US')} mg for half a sandwich, so the whole thing comes to{' '}
          {sandwichSodium.toLocaleString('en-US')} mg, {pctDv(sandwichSodium, DAILY_VALUE.sodium)}% of the daily value. Two
          slices of the pizza are {(g.sodium * 2).toLocaleString('en-US')} mg. Per 100 calories, the sandwich carries about{' '}
          {Math.round((SANDWICH_HALF.sodium / SANDWICH_HALF.calories) * 100)} mg of sodium and the pizza about{' '}
          {Math.round((g.sodium / g.guideCalories) * 100)} mg.
        </p>
      </section>

      {/* Toppings, build, sizes */}
      <section aria-labelledby="pizza" className={`${GRAY} ${BAND}`}>
        <Head kicker="The pizza" id="pizza" title="What is on it, and what it costs by size" />
        <div className="mx-auto mt-9 grid max-w-4xl gap-6 md:grid-cols-[1fr_1.2fr]">
          <div className={`${EDGE} ${WHITE} p-6`}>
            <p className={`text-[12.5px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>Six toppings</p>
            <ol className={`mt-3 space-y-2 text-[15px] ${BODY}`}>
              {TOPPINGS.map((t, i) => (
                <li key={t} className="flex gap-3">
                  <span className="w-5 text-right font-bold tabular-nums text-brand">{i + 1}</span>
                  {t}
                </li>
              ))}
            </ol>
            <p className={`mt-4 border-t border-[#E5E7EB] pt-4 text-[14.5px] leading-relaxed ${BODY}`}>
              Built from a {usd(cheese)} cheese pizza at about {usd(TOPPING_EST)} a topping, these come to about{' '}
              {usd(build)}, so the specialty saves about {usd(build - pizza.price)} by our estimate.
            </p>
          </div>
          <div className={`${EDGE} ${WHITE}`}>
            <table className="w-full text-left text-[14.5px]">
              <thead className={`text-[12px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
                <tr className="border-b border-[#E5E7EB]">
                  <th scope="col" className="px-4 py-3">Size</th>
                  <th scope="col" className="px-4 py-3 text-right">Price</th>
                  <th scope="col" className="px-4 py-3 text-right">Calories</th>
                </tr>
              </thead>
              <tbody className={`divide-y divide-[#E5E7EB] tabular-nums ${BODY}`}>
                {sizes.map((s) => (
                  <tr key={s.name} className={s.verified ? 'bg-navy-soft' : ''}>
                    <th scope="row" className={`px-4 py-3 font-semibold ${INK}`}>
                      {s.name} <span className={`font-normal ${MUTED}`}>{s.inches}&quot;</span>
                    </th>
                    <td className="px-4 py-3 text-right">
                      <span className={`font-bold ${INK}`}>{usd(s.price)}</span>{' '}
                      <span className={`text-[11.5px] ${s.verified ? 'font-bold text-navy-dark' : MUTED}`}>{s.verified ? 'checked' : 'est.'}</span>
                    </td>
                    <td className="px-4 py-3 text-right">{s.whole.toLocaleString('en-US')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={`border-t border-[#E5E7EB] px-4 py-3 text-[12.5px] leading-relaxed ${MUTED}`}>
              Whole-pizza calories: the large from the cart, the rest from the guide (small {SERVINGS.Small}, medium{' '}
              {SERVINGS.Medium} and extra large {SERVINGS['Extra Large']} servings, hand tossed). Our extra large price is
              New York Style.
            </p>
          </div>
        </div>
        <p className={`mx-auto mt-6 max-w-4xl text-[16px] leading-[1.75] ${BODY}`}>
          At {pizza.calories} calories a slice, this ties the{' '}
          <Link href="/menus-prices/pacific-veggie" className={LINK}>
            Pacific Veggie
          </Link>{' '}
          as the lightest specialty in the cart. Philly steak is one of the lighter meats in the nutrition guide, 20
          calories as a single topping on an eighth of a large, against 70 for Italian sausage.
        </p>
      </section>

      <LighterSwaps
        head={<Head kicker="Lighter" id="lighter" title="The lightest specialty, lighter" sub="Two builder switches, per eighth of a large." />}
        name="Philly Cheese Steak"
        sliceCal={pizza.calories}
        variant="table"
        tone="white"
      >
        <p>
          At {pizza.calories} a slice the Philly is already tied for the lightest specialty in the cart. Thin crust takes
          it to about {pizza.calories - 75} by our sums and light cheese to about {pizza.calories - 95}, so four slices with
          both changes come to about {((pizza.calories - 95) * 4).toLocaleString('en-US')} calories, a little more than one{' '}
          {sandwichCal}-calorie sandwich and with far less sodium.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          From the guide’s crust and cheese rows, our arithmetic; there is no printed thin crust Philly figure, and the
          price of the changes is not checked.
        </p>
      </LighterSwaps>

      <AllergenFacts head={<Head kicker="Allergens" id="allergens" title="Pizza and sandwich carry the same marks" />} variant="chips" tone="gray">
        <p>
          The guide’s allergen table marks the Philly Cheese Steak pizza and the Philly Cheese Steak sandwich for the
          same three: milk, soy and wheat. In the topping rows, the Philly steak itself is marked for soy. Neither item is
          marked for egg, fish, nuts or sesame.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          Suppliers and recipes vary and the kitchen is shared, the guide notes. With a serious allergy, check with the
          store.
        </p>
      </AllergenFacts>

      <RewardsMath head={<Head kicker="Rewards" id="rewards" title="Points do not pick a side" />} name="Philly pizza" price={pizza.price} variant="cards" tone="white">
        <p>
          Two sandwiches or one pizza: each is one order, and each earns the reported 10 points. On the{' '}
          {usd(sandwich.price * 2)} sandwich order that is about {rewardPct(sandwich.price * 2)}% back, and on the{' '}
          {usd(pizza.price)} pizza about {rewardPct(pizza.price)}%, so rewards barely change the group-size maths above.
        </p>
      </RewardsMath>

      {/* FAQ as numbered cards */}
      <section aria-labelledby="faq" className={`${GRAY} ${BAND}`}>
        <Head kicker="Questions" id="faq" title="Philly Cheese Steak pizza questions" />
        <ol className="mx-auto mt-9 grid max-w-4xl gap-4 md:grid-cols-2">
          {faqs.map((f, i) => (
            <li key={f.question} className={`relative ${EDGE} ${WHITE} p-6 pt-8`}>
              <span
                className="absolute -top-4 left-5 bg-[#F9FAFB] px-2 text-[1.9rem] font-extrabold leading-none tabular-nums text-transparent [-webkit-text-stroke:1.5px_#006BA8]"
                aria-hidden="true"
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className={`text-[16.5px] font-bold leading-snug ${INK}`}>{f.question}</h3>
              <p className={`mt-2 text-[15px] leading-[1.7] ${BODY}`}>{f.answer}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Sources */}
      <section aria-labelledby="sources" className={`${WHITE} px-4 py-12`}>
        <div className="mx-auto max-w-4xl">
          <h2 id="sources" className={`text-[15px] font-extrabold uppercase tracking-[0.08em] ${INK}`}>
            Sources
          </h2>
          <div className={`mt-4 grid gap-px ${EDGE} bg-[#E5E7EB] text-[14px] leading-relaxed sm:grid-cols-3`}>
            {[
              ['Checked', `Pizza ${usd(pizza.price)} and ${pizza.calories} cal a slice; sandwich ${usd(sandwich.price)} and ${sandwich.calories} cal a half; cheese pizza ${usd(cheese)}. Carryout cart, ${PRICE_SOURCE.store}, ${checkedOn}.`],
              ['Published', `Slice and sandwich weight, sodium and protein, other sizes' calories: ${BRAND.name} Nutrition Guide, ${GUIDE_DATE}. Daily value from the FDA.`],
              ['Estimate', `The ${usd(TOPPING_EST)} topping charge, plus every size price except the large.`],
            ].map(([k, v]) => (
              <div key={k} className={`${WHITE} p-4`}>
                <p className={`text-[12.5px] font-bold uppercase tracking-[0.08em] ${INK}`}>{k}</p>
                <p className={`mt-1 ${SOFT}`}>{v}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className={`${WHITE} px-4 pt-14`}>
        <div className="mx-auto flex max-w-4xl flex-col items-start justify-between gap-4 bg-navy p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="text-[1.25rem] font-extrabold">Feeding two? Price the sandwiches.</p>
            <p className="mt-1 text-[15px] text-white/75">All five oven-baked sandwiches were {usd(sandwich.price)} in the cart.</p>
          </div>
          <Link
            href="/menus-prices/oven-baked-sandwiches"
            className="inline-flex shrink-0 items-center gap-2 bg-brand px-5 py-3 text-[15px] font-bold transition hover:bg-brand-dark"
          >
            Sandwich prices
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <MoreLinks
        links={[
          { href: '/menus-prices/oven-baked-sandwiches', label: 'Sandwiches' },
          { href: '/menus-prices/pacific-veggie', label: 'Pacific Veggie' },
          { href: '/menus-prices/meatzza', label: 'MeatZZa' },
          { href: '/menus-prices/classic-cheese-pizza', label: 'Cheese pizza' },
        ]}
      />
    </PageShell>
  );
}
