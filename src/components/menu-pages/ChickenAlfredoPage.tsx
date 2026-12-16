import type React from 'react';
import Link from 'next/link';
import Photo from './Photo';
import { ArrowRight } from 'lucide-react';
import type { Faq, MenuItem } from '@/data/types';
import { PRICE_SOURCE } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';
import verified from '../../../data/verified-prices-2026-10-25.json';
import { CHICKEN_ALFREDO_UPDATED } from './dates';
import { BAND, BODY, BRAND, Byline, EDGE, GRAY, INK, LINK, MUTED, MoreLinks, PageShell, SOFT, WHITE, checkedPrice, aUsd, usd } from './ui';
import { DAILY_VALUE, GUIDE_DATE, pctDv } from './specialty-data';
import { AllergenFacts, RewardsMath, rewardPct } from './extras';

/*
 * Chicken Alfredo Pasta against the two Mac & Cheese dishes at the same price.
 * Prices and calories per dish from the Columbus cart; weight, fats, sodium,
 * protein and the bread bowl rows from Domino’s Nutrition Guide (September 2025).
 */

const PUBLISHED = '2026-09-17';
const UPDATED = CHICKEN_ALFREDO_UPDATED;

const DISHES: { name: string; short: string; cart: string; weight: number; fat: number; satFat: number; trans: number; chol: number; sodium: number; carbs: number; protein: number }[] = [
  { name: 'Chicken Alfredo Pasta', short: 'Chicken Alfredo', cart: 'Chicken Alfredo Pasta', weight: 326, fat: 28, satFat: 17, trans: 0.5, chol: 100, sodium: 1020, carbs: 60, protein: 24 },
  { name: '5-Cheese Mac & Cheese', short: '5-Cheese Mac', cart: '5-Cheese Mac & Cheese', weight: 360, fat: 50, satFat: 31, trans: 1.5, chol: 145, sodium: 1680, carbs: 64, protein: 30 },
  { name: 'Spicy Buffalo 5-Cheese Mac & Cheese', short: 'Spicy Buffalo Mac', cart: 'Spicy Buffalo 5-Cheese Mac & Cheese', weight: 374, fat: 50, satFat: 31, trans: 1.5, chol: 145, sodium: 2090, carbs: 64, protein: 31 },
];

/* Half a bread bowl of Chicken Alfredo, same guide. */
const BREAD_BOWL_HALF = { weight: 264, calories: 660, sodium: 950, protein: 22 };

/* Guide allergen marks; filled from the product allergen table. */
const ALFREDO_MARKS = ['Milk', 'Soy', 'Wheat'];

function Head({ id, title, kicker, sub }: { id: string; title: string; kicker?: string; sub?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl">
      <h2 id={id} className={`flex items-center gap-3 text-[1.55rem] font-extrabold leading-tight tracking-tight ${INK} sm:text-[1.95rem]`}>
        <span className="h-3.5 w-3.5 shrink-0 bg-navy" aria-hidden="true" />
        {title}
      </h2>
      {kicker ? <p className="mt-1 pl-[1.625rem] text-[12px] font-bold uppercase tracking-[0.14em] text-navy-dark">{kicker}</p> : null}
      {sub ? <p className={`mt-3 text-[16px] leading-relaxed ${MUTED}`}>{sub}</p> : null}
    </div>
  );
}

export default function ChickenAlfredoPage({ item }: { item: MenuItem }) {
  const checkedOn = formatLongDate(PRICE_SOURCE.checkedOn);
  const cheesePizza = checkedPrice('Large (14") Hand Tossed Pizza (cheese)');
  const cheeseSlice = parseInt(verified.items.find((x) => x.name === 'Large (14") Hand Tossed Pizza (cheese)')!.calories ?? '', 10);

  const dishes = DISHES.map((d) => {
    const row = verified.items.find((x) => x.name === d.cart);
    if (!row) throw new Error(`Missing cart row: ${d.cart}`);
    return { ...d, price: row.price, cal: parseInt(row.calories ?? '', 10) };
  });
  const [alfredo, mac, spicy] = dishes;
  const price = alfredo.price;
  const samePrice = dishes.every((d) => d.price === price);
  const bowlWhole = BREAD_BOWL_HALF.calories * 2;
  const maxCal = Math.max(...dishes.map((d) => d.cal));

  const halfPizzaPrice = cheesePizza / 2;
  const halfPizzaCal = cheeseSlice * 4;

  const faqs: Faq[] = [
    {
      question: `How much is the Chicken Alfredo Pasta at ${BRAND.name}?`,
      answer: `${usd(price)} before tax for one dish, copied from the carryout cart of ${PRICE_SOURCE.store} on ${checkedOn}. ${samePrice ? 'Both Mac & Cheese dishes were the same price.' : ''}`.trim(),
    },
    {
      question: 'What is in Domino’s Chicken Alfredo Pasta?',
      answer: `${BRAND.name} describes it as grilled chicken breast and Alfredo sauce mixed with penne and baked. The ${GUIDE_DATE} nutrition guide puts one dish at ${alfredo.weight} g.`,
    },
    {
      question: 'How many calories are in Domino’s Chicken Alfredo?',
      answer: `${alfredo.cal} for the dish, as printed in the cart. The ${GUIDE_DATE} nutrition guide gives the same figure, with ${alfredo.protein} g of protein and ${alfredo.sodium.toLocaleString('en-US')} mg of sodium.`,
    },
    {
      question: 'Chicken Alfredo or Mac & Cheese?',
      answer: `Same ${usd(price)}, very different dishes. Alfredo is ${alfredo.cal} calories with ${alfredo.satFat} g of saturated fat; 5-Cheese Mac & Cheese is ${mac.cal} calories with ${mac.satFat} g, which is ${pctDv(mac.satFat, DAILY_VALUE.satFat)}% of the daily value. The Mac gives more food and a little more protein; the Alfredo is the lighter meal.`,
    },
    {
      question: 'Is there a bread bowl version?',
      answer: `${BRAND.name} ${GUIDE_DATE} nutrition guide lists Chicken Alfredo in a bread bowl at ${BREAD_BOWL_HALF.calories} calories per half bowl, so ${bowlWhole.toLocaleString('en-US')} for the whole bowl. It was not in the cart we checked, so we have no price for it.`,
    },
    {
      question: 'Is one dish enough for two people?',
      answer: `At ${alfredo.cal} calories it is sized as one meal. For two people on a similar budget, half a large cheese pizza each costs ${usd(halfPizzaPrice)} a person and comes to ${halfPizzaCal.toLocaleString('en-US')} calories each.`,
    },
    {
      question: 'What allergens are in the Chicken Alfredo Pasta?',
      answer: `The guide’s allergen table marks it for ${ALFREDO_MARKS.join(', ').replace(/, ([^,]*)$/, ' and $1').toLowerCase()}. Check the current official information with a serious allergy, since suppliers vary and kitchens are shared.`,
    },
    {
      question: 'Does pasta earn Rewards points?',
      answer: `A signed-in order of the reported $5 minimum or more earns 10 points, so ${aUsd(price)} pasta order does, about ${rewardPct(price)}% back at our estimate.`,
    },
  ];

  return (
    <PageShell
      item={item}
      h1={`${BRAND.name} Chicken Alfredo Pasta: Price and Calories`}
      description={`${BRAND.name} Chicken Alfredo Pasta was ${usd(price)} and ${alfredo.cal} calories, against ${mac.cal} for Mac & Cheese at the same price.`}
      published={PUBLISHED}
      updated={UPDATED}
      faqs={faqs}
    >
      {/* Hero: three bowls at one price */}
      <header className={`${GRAY} border-b border-[#E5E7EB] px-4 py-12 sm:py-16`}>
        <div className="mx-auto max-w-5xl">
          <div className="max-w-3xl">
            <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-brand">Pasta · One dish</p>
            <h1 className={`mt-3 text-[2.1rem] font-extrabold leading-[1.08] tracking-tight ${INK} sm:text-[2.8rem]`}>
              {BRAND.name} Chicken Alfredo Pasta: Price and Calories
            </h1>
            <p className={`mt-5 text-[17px] leading-[1.75] ${BODY}`}>
              Chicken Alfredo Pasta was <strong className={INK}>{usd(price)}</strong> before tax at the {BRAND.name} we
              checked in Columbus, Ohio, the same price as both Mac {'&'} Cheese dishes. At {alfredo.cal} calories it is
              the lightest of the three by a wide margin. {BRAND.name} describes it as grilled chicken breast and Alfredo
              sauce mixed with penne and baked.
            </p>
            <div className="mt-6">
              <Byline updated={UPDATED} />
            </div>
          </div>
          <ul className="mt-10 grid grid-cols-3 items-end gap-3 sm:gap-6">
            {dishes.map((d, i) => {
              const size = 4.5 + (d.cal / maxCal) * 4;
              return (
                <li key={d.cart} className="text-center">
                  <span
                    className={`mx-auto block rounded-b-full border-[3px] ${i === 0 ? 'border-navy bg-navy-soft' : 'border-[#9CA3AF] bg-white'}`}
                    style={{ width: `${size}rem`, height: `${size / 2}rem`, maxWidth: '100%' }}
                    aria-hidden="true"
                  />
                  <p className={`mt-3 text-[13px] font-bold leading-tight sm:text-[15px] ${INK}`}>{d.short}</p>
                  <p className={`mt-1 text-[1.4rem] font-extrabold tabular-nums leading-none sm:text-[1.8rem] ${i === 0 ? 'text-navy-dark' : INK}`}>{d.cal}</p>
                  <p className={`text-[12px] ${MUTED}`}>calories, {usd(d.price)}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </header>

      {/* Same price, three dishes */}
      <section aria-labelledby="compare" className={`${WHITE} ${BAND}`}>
        <Head id="compare" title="Three dishes at one price" kicker="Cart and guide" sub="One dish each. Calories from the cart; the rest from the nutrition guide." />
        <div className={`mx-auto mt-8 max-w-3xl overflow-hidden ${EDGE}`}>
          <table className="w-full text-left text-[14px] sm:text-[15px]">
            <thead className={`${GRAY} text-[11.5px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-3 py-3 sm:px-5" />
                {dishes.map((d, i) => (
                  <th key={d.cart} scope="col" className={`px-3 py-3 text-right sm:px-5 ${i === 0 ? 'text-navy-dark' : ''}`}>
                    {d.short}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] tabular-nums ${BODY}`}>
              {[
                { k: 'Calories', f: (d: (typeof dishes)[number]) => String(d.cal) },
                { k: 'Weight', f: (d: (typeof dishes)[number]) => `${d.weight} g` },
                { k: 'Protein', f: (d: (typeof dishes)[number]) => `${d.protein} g` },
                { k: 'Saturated fat', f: (d: (typeof dishes)[number]) => `${d.satFat} g` },
                { k: 'Trans fat', f: (d: (typeof dishes)[number]) => `${d.trans} g` },
                { k: 'Sodium', f: (d: (typeof dishes)[number]) => `${d.sodium.toLocaleString('en-US')} mg` },
                { k: 'Calories per dollar', f: (d: (typeof dishes)[number]) => String(Math.round(d.cal / d.price)) },
              ].map((r) => (
                <tr key={r.k}>
                  <th scope="row" className={`px-3 py-3 font-semibold sm:px-5 ${INK}`}>{r.k}</th>
                  {dishes.map((d, i) => (
                    <td key={d.cart} className={`px-3 py-3 text-right sm:px-5 ${i === 0 ? `font-bold ${INK}` : ''}`}>{r.f(d)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            The three cost the same, so the choice is about what you get. The Mac {'&'} Cheese dishes are heavier: about{' '}
            {mac.weight - alfredo.weight} to {spicy.weight - alfredo.weight} g more food and {mac.cal - alfredo.cal} to{' '}
            {spicy.cal - alfredo.cal} more calories, with {mac.protein - alfredo.protein} to {spicy.protein - alfredo.protein}{' '}
            g more protein. That makes them the better buy on calories per dollar, {Math.round(mac.cal / price)} against{' '}
            {Math.round(alfredo.cal / price)}.
          </p>
          <p>
            What the extra calories bring is mostly fat. The Alfredo has {alfredo.fat} g of fat to the Mac’s {mac.fat} g,
            and the Spicy Buffalo version adds the most sodium of the three, {spicy.sodium.toLocaleString('en-US')} mg, or{' '}
            {pctDv(spicy.sodium, DAILY_VALUE.sodium)}% of the daily value in one dish.
          </p>
        </div>
      </section>

      {/* Saturated fat */}
      <Photo
        src="/images/menu/chicken-alfredo-pasta.jpg"
        alt="Bowl of penne chicken alfredo pasta topped with grilled chicken and parsley"
        title="The lighter bowl at $8.49"
        layout="right"
        tone="white"
      >
        The Alfredo is 590 calories a dish, while the two mac and cheese bowls are 830 and 840. All three cost the same, so the Alfredo saves 240 calories or more and no money.
      </Photo>

      <section aria-labelledby="satfat" className={`${GRAY} ${BAND}`}>
        <Head id="satfat" title="Saturated fat against the daily value" kicker="Guide" sub="Grams in one dish. The line marks the 20 g daily value." />
        <div className={`mx-auto mt-8 max-w-3xl space-y-5 ${EDGE} ${WHITE} p-5 sm:p-6`}>
          {dishes.map((d, i) => (
            <div key={d.cart}>
              <div className="flex justify-between gap-3 text-[14.5px]">
                <span className={`font-semibold ${INK}`}>{d.short}</span>
                <span className={`shrink-0 font-bold tabular-nums ${INK}`}>
                  {d.satFat} g <span className={`font-normal ${MUTED}`}>({pctDv(d.satFat, DAILY_VALUE.satFat)}%)</span>
                </span>
              </div>
              <div className="relative mt-1.5 h-4 bg-[#F3F4F6]">
                <span className={`absolute inset-y-0 left-0 ${i === 0 ? 'bg-navy' : 'bg-brand'}`} style={{ width: `${(d.satFat / 31) * 100}%` }} />
                <span className="absolute inset-y-[-4px] w-0.5 bg-[#374151]" style={{ left: `${(DAILY_VALUE.satFat / 31) * 100}%` }} aria-hidden="true" />
              </div>
            </div>
          ))}
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            One dish of either Mac {'&'} Cheese carries {mac.satFat} g of saturated fat, {pctDv(mac.satFat, DAILY_VALUE.satFat)}%
            of the daily value on its own, plus {mac.trans} g of trans fat. The Alfredo is lower at {alfredo.satFat} g, still{' '}
            {pctDv(alfredo.satFat, DAILY_VALUE.satFat)}% of the day in a single dish.
          </p>
          <p className={`text-[14.5px] ${MUTED}`}>
            Daily values are the FDA’s. The guide lists trans fat but there is no daily value for it; general advice is to
            keep it as low as possible.
          </p>
        </div>
      </section>

      {/* Bread bowl */}
      <section aria-labelledby="bowl" className={`${WHITE} ${BAND}`}>
        <Head id="bowl" title="The bread bowl more than doubles it" kicker="Guide only" />
        <div className="mx-auto mt-8 grid max-w-3xl items-stretch gap-3 sm:grid-cols-[1fr_auto_1fr]">
          <div className={`${EDGE} ${GRAY} p-5 text-center`}>
            <p className={`text-[13px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>In the dish</p>
            <p className={`mt-1 text-[2.2rem] font-extrabold tabular-nums ${INK}`}>{alfredo.cal}</p>
            <p className={`text-[13px] ${SOFT}`}>calories, {alfredo.weight} g</p>
          </div>
          <span className={`hidden self-center text-[1.6rem] font-extrabold sm:block ${MUTED}`} aria-hidden="true">vs</span>
          <div className={`border-2 border-navy bg-navy-soft p-5 text-center`}>
            <p className={`text-[13px] font-bold uppercase tracking-[0.1em] text-navy-dark`}>In a bread bowl</p>
            <p className={`mt-1 text-[2.2rem] font-extrabold tabular-nums ${INK}`}>{bowlWhole.toLocaleString('en-US')}</p>
            <p className={`text-[13px] ${SOFT}`}>calories, {BREAD_BOWL_HALF.weight * 2} g</p>
          </div>
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          The {GUIDE_DATE} guide lists Chicken Alfredo in a bread bowl at {BREAD_BOWL_HALF.calories} calories per half, so{' '}
          {bowlWhole.toLocaleString('en-US')} for the whole bowl, {bowlWhole - alfredo.cal} more than the dish and more than
          either Mac {'&'} Cheese. It also lists an Italian Sausage Marinara pasta. Neither was in the cart we checked, so we
          cannot say what they cost; if your store offers them, the cart will show the price.
        </p>
      </section>

      {/* Pasta or pizza */}
      <section aria-labelledby="pizza" className={`${GRAY} ${BAND}`}>
        <Head id="pizza" title="A pasta each, or a pizza to share?" kicker="Two people" sub="Checked prices, before tax." />
        <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-2">
          {[
            { k: 'Two Chicken Alfredo', total: price * 2, each: price, cal: alfredo.cal, prot: alfredo.protein, tone: 'border-t-navy' },
            { k: 'One large cheese pizza', total: cheesePizza, each: halfPizzaPrice, cal: halfPizzaCal, prot: 11 * 4, tone: 'border-t-brand' },
          ].map((c) => (
            <div key={c.k} className={`${EDGE} border-t-4 ${c.tone} ${WHITE} p-6`}>
              <p className={`text-[13px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>{c.k}</p>
              <p className={`mt-1 text-[1.9rem] font-extrabold tabular-nums ${INK}`}>{usd(c.total)}</p>
              <dl className={`mt-3 space-y-1.5 text-[14.5px] ${BODY}`}>
                <div className="flex justify-between"><dt>Each person pays</dt><dd className={`font-bold tabular-nums ${INK}`}>{usd(c.each)}</dd></div>
                <div className="flex justify-between"><dt>Calories each</dt><dd className="font-bold tabular-nums">{c.cal.toLocaleString('en-US')}</dd></div>
                <div className="flex justify-between"><dt>Protein each</dt><dd className="font-bold tabular-nums">{c.prot} g</dd></div>
              </dl>
            </div>
          ))}
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          Two pastas cost {usd(price * 2)}; one large cheese pizza costs {usd(cheesePizza)}, {usd(price * 2 - cheesePizza)}{' '}
          less, and gives each person four slices with about twice the calories and more protein. The pasta is the
          better pick when you want a lighter plate or something that is not pizza; the{' '}
          <Link href="/menus-prices/classic-cheese-pizza" className={LINK}>
            cheese pizza page
          </Link>{' '}
          covers the value side. Pizza protein adds the guide’s crust and cheese rows for four large slices.
        </p>
      </section>

      <AllergenFacts head={<Head id="allergens" title="Allergens" kicker="Guide" />} contains={ALFREDO_MARKS} variant="chips" tone="white">
        <p>
          The guide’s allergen table marks the Chicken Alfredo Pasta for{' '}
          {ALFREDO_MARKS.join(', ').replace(/, ([^,]*)$/, ' and $1').toLowerCase()}, the same three it marks for both Mac{' '}
          {'&'} Cheese dishes and the bread bowl. It is not marked for egg, fish, nuts or sesame. Wheat contains gluten.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          Ingredients vary by supplier and kitchens are shared, the guide says, so confirm with the store if an allergy is
          serious.
        </p>
      </AllergenFacts>

      <RewardsMath head={<Head id="rewards" title="Rewards on a pasta order" kicker="Reported" />} name="Chicken Alfredo" price={price} variant="cards" tone="gray">
        <p>
          A pasta on its own clears the reported $5 minimum, so it earns the full 10 points: about {rewardPct(price)}% of
          the price back, a better share than a large pizza order gets, because the points are the same and the bill is
          smaller.
        </p>
      </RewardsMath>

      {/* FAQ with a jump list */}
      <section aria-labelledby="faq" className={`${WHITE} ${BAND}`}>
        <Head id="faq" title="Chicken Alfredo questions" />
        <nav aria-label="Questions on this page" className={`mx-auto mt-6 max-w-3xl ${EDGE} ${GRAY} p-5`}>
          <ol className="list-decimal space-y-1.5 pl-5 text-[15px]">
            {faqs.map((f, i) => (
              <li key={f.question}>
                <a href={`#q-${i + 1}`} className="font-semibold text-navy-dark hover:underline">
                  {f.question}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="mx-auto mt-8 max-w-3xl space-y-7">
          {faqs.map((f, i) => (
            <div key={f.question} id={`q-${i + 1}`} className="scroll-mt-24">
              <h3 className={`text-[17px] font-bold leading-snug ${INK}`}>
                {i + 1}. {f.question}
              </h3>
              <p className={`mt-2 text-[15.5px] leading-[1.75] ${BODY}`}>{f.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sources */}
      <section aria-labelledby="sources" className={`${GRAY} px-4 py-12`}>
        <div className="mx-auto max-w-3xl">
          <h2 id="sources" className={`text-[15px] font-extrabold uppercase tracking-[0.08em] ${INK}`}>
            Sources
          </h2>
          <dl className="mt-4 space-y-3 text-[14.5px] leading-relaxed">
            {[
              ['Checked', `${usd(price)} for each dish and the calories per dish, plus the cheese pizza at ${usd(cheesePizza)}, from the carryout cart of ${PRICE_SOURCE.store}, ${checkedOn}.`],
              ['Published', `Weight, fats, sodium, protein, the bread bowl rows and allergen marks: ${BRAND.name} Nutrition Guide, ${GUIDE_DATE}. Daily values from the FDA.`],
              ['Described', `The dish as grilled chicken breast and Alfredo sauce mixed with penne and baked: ${BRAND.name} menu description, as quoted by Eat This.`],
              ['Not priced', 'The bread bowl and Italian Sausage Marinara, which are in the guide but were not in our cart.'],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col gap-1 sm:flex-row sm:gap-4">
                <dt className="w-fit shrink-0 bg-navy px-2.5 py-0.5 text-[12px] font-bold uppercase tracking-[0.06em] text-white sm:w-28 sm:text-center">{k}</dt>
                <dd className={SOFT}>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className={`${WHITE} px-4 pt-14`}>
        <Link
          href="/menus-prices/oven-baked-sandwiches"
          className={`group mx-auto flex max-w-3xl items-center justify-between gap-4 ${EDGE} border-l-4 border-l-navy p-5 transition hover:border-navy`}
        >
          <span>
            <span className={`block text-[12px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>Another one-person meal</span>
            <span className={`block text-[17px] font-extrabold ${INK}`}>Oven-baked sandwiches, ranked</span>
          </span>
          <ArrowRight className="h-5 w-5 text-navy-dark transition group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      </section>

      <MoreLinks
        links={[
          { href: '/menus-prices/oven-baked-sandwiches', label: 'Sandwiches' },
          { href: '/menus-prices/loaded-chicken', label: 'Loaded Chicken' },
          { href: '/menus-prices/classic-cheese-pizza', label: 'Cheese pizza' },
          { href: '/menus-prices/bread-bites', label: 'Bread Bites' },
        ]}
      />
    </PageShell>
  );
}
