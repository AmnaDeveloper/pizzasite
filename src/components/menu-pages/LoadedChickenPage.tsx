import type React from 'react';
import Link from 'next/link';
import Photo from './Photo';
import { ArrowRight } from 'lucide-react';
import type { Faq, MenuItem } from '@/data/types';
import { PRICE_SOURCE } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';
import verified from '../../../data/verified-prices-2026-10-25.json';
import { LOADED_CHICKEN_UPDATED } from './dates';
import { BAND, BODY, BRAND, Byline, EDGE, GRAY, INK, LINK, MUTED, MoreLinks, PageShell, SOFT, WHITE, aUsd, usd } from './ui';
import { DAILY_VALUE, GUIDE_DATE, pctDv } from './specialty-data';
import { AllergenFacts, RewardsMath, rewardPct } from './extras';

/*
 * Loaded Chicken. Prices from the Columbus cart. The cart’s calorie label was
 * unclear, so nutrition uses Domino’s Nutrition Guide (September 2025), which
 * gives each style per 4 pieces. The cart listed the order as 8 pieces; Domino’s
 * own 2014 release described the same four recipes, then called Specialty
 * Chicken, as 12 bites. Order totals here use the cart’s 8.
 * Allergen marks are read from the guide’s allergen table by column position.
 */

const PUBLISHED = '2026-09-17';
const UPDATED = LOADED_CHICKEN_UPDATED;
const PIECES = 8; // as the cart listed the order
const LAUNCH_BITES = 12; // Domino’s 2014 Specialty Chicken release

const STYLES: {
  name: string;
  cart: string;
  cal: number;
  weight: number;
  fat: number;
  satFat: number;
  sodium: number;
  added: number;
  protein: number;
  marks: string[];
  toppings: string;
}[] = [
  { name: 'Classic Hot Buffalo', cart: 'Loaded Chicken – Classic Hot Buffalo', cal: 190, weight: 85, fat: 11, satFat: 3.5, sodium: 1030, added: 1, protein: 9, marks: ['Egg', 'Milk', 'Wheat'], toppings: 'buffalo sauce, ranch, and a mozzarella, cheddar and feta blend' },
  { name: 'Crispy Bacon & Tomato', cart: 'Loaded Chicken – Crispy Bacon & Tomato', cal: 260, weight: 90, fat: 17, satFat: 5, sodium: 810, added: 1, protein: 11, marks: ['Egg', 'Milk', 'Wheat'], toppings: 'garlic Parmesan white sauce, a mozzarella and cheddar blend, bacon and tomato' },
  { name: 'Spicy Jalapeño & Pineapple', cart: 'Loaded Chicken – Spicy Jalapeno - Pineapple', cal: 190, weight: 90, fat: 8, satFat: 2.5, sodium: 670, added: 6, protein: 9, marks: ['Milk', 'Wheat'], toppings: 'mango-habanero sauce, jalapeños, pineapple, and a mozzarella and cheddar blend' },
  { name: 'Sweet BBQ Bacon', cart: 'Loaded Chicken – Sweet BBQ Bacon', cal: 210, weight: 85, fat: 10, satFat: 3.5, sodium: 790, added: 7, protein: 11, marks: ['Milk', 'Wheat'], toppings: 'BBQ sauce, bacon, and a mozzarella and cheddar blend' },
];

/* Plain 8-piece wings for comparison: cart price and calories, guide protein. */
const WINGS = { cart: '8-piece Plain Wings', pieces: 8, protein: 28 };

function Head({ id, title, label, sub }: { id: string; title: string; label: string; sub?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl border-l-4 border-navy pl-4">
      <p className={`text-[12px] font-bold uppercase tracking-[0.14em] ${MUTED}`}>{label}</p>
      <h2 id={id} className={`mt-1 text-[1.55rem] font-extrabold leading-tight tracking-tight ${INK} sm:text-[1.95rem]`}>
        {title}
      </h2>
      {sub ? <p className={`mt-2 text-[16px] leading-relaxed ${MUTED}`}>{sub}</p> : null}
    </div>
  );
}

export default function LoadedChickenPage({ item }: { item: MenuItem }) {
  const checkedOn = formatLongDate(PRICE_SOURCE.checkedOn);
  const styles = STYLES.map((s) => {
    const row = verified.items.find((x) => x.name === s.cart);
    if (!row) throw new Error(`Missing cart row: ${s.cart}`);
    const order = PIECES / 4;
    return {
      ...s,
      price: row.price,
      cartCal: parseInt(row.calories ?? '', 10),
      orderCal: s.cal * order,
      orderSodium: s.sodium * order,
      orderProtein: s.protein * order,
      orderAdded: s.added * order,
    };
  });
  const price = styles[0].price;
  const samePrice = styles.every((s) => s.price === price);
  const perBite = price / PIECES;
  const wingsRow = verified.items.find((x) => x.name === WINGS.cart)!;
  const wingsCal = parseInt(wingsRow.calories ?? '', 10) * 2;
  const lightest = [...styles].sort((a, b) => a.orderCal - b.orderCal)[0];
  const wingsPerDollar = Math.round(wingsCal / wingsRow.price);
  const lcPerDollar = [Math.round(lightest.orderCal / price), 0];
  const saltiest = [...styles].sort((a, b) => b.orderSodium - a.orderSodium)[0];
  const sweetest = [...styles].sort((a, b) => b.orderAdded - a.orderAdded)[0];
  const heaviest = [...styles].sort((a, b) => b.orderCal - a.orderCal)[0];

  const faqs: Faq[] = [
    {
      question: `How much is Loaded Chicken at ${BRAND.name}?`,
      answer: `${usd(price)} before tax in the carryout cart of ${PRICE_SOURCE.store} on ${checkedOn}${samePrice ? ', for all four styles' : ''}. At ${PIECES} pieces an order, that is about ${usd(perBite)} a piece.`,
    },
    {
      question: 'How many pieces come in an order?',
      answer: `Our cart listed an order as ${PIECES} pieces. When ${BRAND.name} launched the same four recipes in 2014 as Specialty Chicken, its release described ${LAUNCH_BITES} bites, so the count may have changed or may vary; count the pieces in your own order.`,
    },
    {
      question: 'What is on each Loaded Chicken style?',
      answer: `As ${BRAND.name} described them at launch: ${styles.map((s) => `${s.name} has ${s.toppings}`).join('; ')}. Each sits on breaded boneless chicken.`,
    },
    {
      question: 'Which Loaded Chicken has the fewest calories?',
      answer: `Classic Hot Buffalo and Spicy Jalapeño & Pineapple, at 190 calories per 4 pieces in the ${GUIDE_DATE} nutrition guide, so about ${190 * (PIECES / 4)} for an ${PIECES}-piece order. Crispy Bacon & Tomato is the heaviest at 260 per 4.`,
    },
    {
      question: `Is Loaded Chicken the same as ${BRAND.name} Boneless Chicken?`,
      answer: `No. The ${GUIDE_DATE} nutrition guide lists plain Boneless Chicken as its own item, at 170 calories per 3 pieces, and it was not in the cart we checked. Loaded Chicken is breaded chicken finished with sauce, cheese and toppings.`,
    },
    {
      question: 'Is Loaded Chicken better value than wings?',
      answer: `It is cheaper, not more filling. An order is ${usd(price)} against ${usd(wingsRow.price)} for 8 plain wings, the same number of pieces, and gives ${lightest.orderCal} to ${heaviest.orderCal} calories against ${wingsCal}. Plain wings give more protein, ${WINGS.protein} g against ${Math.max(...styles.map((s) => s.orderProtein))} g at most.`,
    },
    {
      question: 'How much sodium is in Classic Hot Buffalo Loaded Chicken?',
      answer: `${styles[0].sodium.toLocaleString('en-US')} mg per 4 pieces in the guide, so about ${styles[0].orderSodium.toLocaleString('en-US')} mg for an ${PIECES}-piece order, ${pctDv(styles[0].orderSodium, DAILY_VALUE.sodium)}% of the daily value.`,
    },
    {
      question: 'Does Loaded Chicken contain egg or gluten?',
      answer: 'All four styles are marked for milk and wheat, which contains gluten. Classic Hot Buffalo and Crispy Bacon & Tomato are also marked for egg. None is marked for soy, fish, nuts or sesame.',
    },
    {
      question: 'Does it earn Rewards points?',
      answer: `A signed-in Loaded Chicken order of ${usd(price)} clears the reported $5 minimum, so it earns 10 points, worth about ${rewardPct(price)}% of the price at our estimate of the reward pizza.`,
    },
  ];

  return (
    <PageShell
      item={item}
      h1={`${BRAND.name} Loaded Chicken: Price, Pieces and Calories by Style`}
      description={`${BRAND.name} Loaded Chicken was ${usd(price)} for ${PIECES} pieces in all four styles. Calories, sodium and allergens by style, and how it compares with wings on value.`}
      published={PUBLISHED}
      updated={UPDATED}
      faqs={faqs}
    >
      {/* Hero with a style selector (radio tabs, no script) */}
      <header className={`${WHITE} border-b-4 border-navy px-4 pb-12 pt-10 sm:pt-14`}>
        <div className="mx-auto max-w-4xl">
          <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-brand">Chicken · Boneless · {PIECES} pieces</p>
          <h1 className={`mt-3 max-w-3xl text-[2.1rem] font-extrabold leading-[1.08] tracking-tight ${INK} sm:text-[2.8rem]`}>
            {BRAND.name} Loaded Chicken: Price, Pieces and Calories by Style
          </h1>
          <p className={`mt-5 max-w-2xl text-[17px] leading-[1.75] ${BODY}`}>
            Loaded Chicken was <strong className={INK}>{usd(price)}</strong> before tax at the {BRAND.name} we checked in
            Columbus, Ohio, in every style. The cart listed an order as {PIECES} pieces of breaded chicken with sauce and toppings, about{' '}
            {usd(perBite)} a piece. Pick a style to see what it brings.
          </p>
          <div className="mt-6">
            <Byline updated={UPDATED} />
          </div>

          <div
            className="mt-9 [&:has(#lc-0:checked)_#lc-p-0]:block [&:has(#lc-0:checked)_label[for=lc-0]]:bg-navy [&:has(#lc-0:checked)_label[for=lc-0]]:text-white [&:has(#lc-1:checked)_#lc-p-1]:block [&:has(#lc-1:checked)_label[for=lc-1]]:bg-navy [&:has(#lc-1:checked)_label[for=lc-1]]:text-white [&:has(#lc-2:checked)_#lc-p-2]:block [&:has(#lc-2:checked)_label[for=lc-2]]:bg-navy [&:has(#lc-2:checked)_label[for=lc-2]]:text-white [&:has(#lc-3:checked)_#lc-p-3]:block [&:has(#lc-3:checked)_label[for=lc-3]]:bg-navy [&:has(#lc-3:checked)_label[for=lc-3]]:text-white"
          >
            <fieldset>
              <legend className="sr-only">Choose a Loaded Chicken style</legend>
              {styles.map((s, i) => (
                <input key={s.name} type="radio" name="lc-style" id={`lc-${i}`} defaultChecked={i === 0} className="peer sr-only" />
              ))}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {styles.map((s, i) => (
                  <label
                    key={s.name}
                    htmlFor={`lc-${i}`}
                    className={`cursor-pointer ${EDGE} ${GRAY} px-3 py-3 text-center text-[14px] font-bold leading-tight ${INK} transition hover:border-navy`}
                  >
                    {s.name}
                  </label>
                ))}
              </div>
            </fieldset>
            {styles.map((s, i) => (
              <div key={s.name} id={`lc-p-${i}`} className={`mt-3 hidden ${EDGE} ${GRAY} p-5 sm:p-6`}>
                <p className={`text-[13px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>{s.name}, an {PIECES}-piece order</p>
                <p className={`mt-2 text-[15px] leading-relaxed ${BODY}`}>
                  <strong className={INK}>On top:</strong> {s.toppings}.
                </p>
                <dl className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {[
                    { k: 'Calories', v: s.orderCal.toLocaleString('en-US') },
                    { k: 'Sodium', v: `${s.orderSodium.toLocaleString('en-US')} mg` },
                    { k: 'Protein', v: `${s.orderProtein} g` },
                    { k: 'Added sugar', v: `${s.orderAdded} g` },
                  ].map((c) => (
                    <div key={c.k}>
                      <dt className={`text-[12px] font-semibold ${SOFT}`}>{c.k}</dt>
                      <dd className={`text-[1.5rem] font-extrabold tabular-nums ${INK}`}>{c.v}</dd>
                    </div>
                  ))}
                </dl>
                <p className={`mt-3 text-[13.5px] ${SOFT}`}>
                  Marked in the guide for {s.marks.join(', ').replace(/, ([^,]*)$/, ' and $1').toLowerCase()}. Per 4 pieces:{' '}
                  {s.cal} calories, {s.sodium.toLocaleString('en-US')} mg sodium.
                </p>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Four styles in one table */}
      <section aria-labelledby="styles" className={`${GRAY} ${BAND}`}>
        <Head id="styles" label="All four" title="Every style, side by side" sub={`A full ${PIECES}-piece order, from the guide’s per-4-piece figures times two.`} />
        <div className={`mx-auto mt-8 max-w-3xl overflow-hidden ${EDGE} ${WHITE}`}>
          <table className="w-full text-left text-[14px] sm:text-[15px]">
            <thead className={`text-[11.5px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-3 py-3 sm:px-5">Style</th>
                <th scope="col" className="px-3 py-3 text-right sm:px-5">Cal</th>
                <th scope="col" className="px-3 py-3 text-right sm:px-5">Sodium</th>
                <th scope="col" className="hidden px-3 py-3 text-right sm:table-cell sm:px-5">Fat</th>
                <th scope="col" className="px-3 py-3 text-right sm:px-5">Protein</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] tabular-nums ${BODY}`}>
              {styles.map((s) => (
                <tr key={s.name}>
                  <th scope="row" className={`px-3 py-3 font-semibold leading-tight sm:px-5 ${INK}`}>{s.name}</th>
                  <td className={`px-3 py-3 text-right sm:px-5 ${s.name === heaviest.name ? `font-bold ${INK}` : ''}`}>{s.orderCal}</td>
                  <td className={`whitespace-nowrap px-3 py-3 text-right sm:px-5 ${s.name === saltiest.name ? 'font-bold text-brand-dark' : ''}`}>
                    {s.orderSodium.toLocaleString('en-US')} mg
                  </td>
                  <td className="hidden px-3 py-3 text-right sm:table-cell sm:px-5">{s.fat * (PIECES / 4)} g</td>
                  <td className="px-3 py-3 text-right sm:px-5">{s.orderProtein} g</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            {heaviest.name} is the heaviest style at {heaviest.orderCal} calories an order and {heaviest.fat * (PIECES / 4)} g of fat,
            about {heaviest.orderCal - lightest.orderCal} more than the two lightest. {saltiest.name} is the saltiest:{' '}
            {saltiest.orderSodium.toLocaleString('en-US')} mg for {PIECES} pieces, {pctDv(saltiest.orderSodium, DAILY_VALUE.sodium)}%
            of the daily value in a side dish.
          </p>
          <p>
            The sweet styles trade salt for sugar. {sweetest.name} has {sweetest.orderAdded} g of added sugar an order and
            Spicy Jalapeño {'&'} Pineapple {styles[2].orderAdded} g, against {styles[0].orderAdded} g each for the other
            two.
          </p>
          <p className={`text-[14.5px] ${MUTED}`}>
            The cart printed {styles.map((s) => s.cartCal).join(', ')} calories for the four styles but its serving label
            was unclear, so this page uses the guide’s per-4-piece figures, which are within{' '}
            {Math.max(...styles.map((s) => Math.abs(s.cartCal - s.cal)))} calories of the cart’s.
          </p>
        </div>
      </section>

      {/* Versus wings */}
      <section aria-labelledby="wings" className={`${WHITE} ${BAND}`}>
        <Head id="wings" label="Compared" title="Loaded Chicken or wings?" sub="Checked prices; calories and protein from the cart and the guide." />
        <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-2">
          {[
            { k: `Loaded Chicken, ${PIECES} pieces`, p: price, per: perBite, cal: `${Math.min(...styles.map((s) => s.orderCal))} to ${heaviest.orderCal}`, calPerDollar: `${Math.round(Math.min(...styles.map((s) => s.orderCal)) / price)} to ${Math.round(heaviest.orderCal / price)}`, prot: `${Math.min(...styles.map((s) => s.orderProtein))} to ${Math.max(...styles.map((s) => s.orderProtein))} g`, tone: 'border-t-navy' },
            { k: '8 plain wings', p: wingsRow.price, per: wingsRow.price / WINGS.pieces, cal: String(wingsCal), calPerDollar: String(Math.round(wingsCal / wingsRow.price)), prot: `${WINGS.protein} g`, tone: 'border-t-brand' },
          ].map((c) => (
            <div key={c.k} className={`${EDGE} border-t-4 ${c.tone} ${GRAY} p-6`}>
              <p className={`text-[13px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>{c.k}</p>
              <p className={`mt-1 text-[1.9rem] font-extrabold tabular-nums ${INK}`}>{usd(c.p)}</p>
              <dl className={`mt-3 space-y-1.5 text-[14.5px] ${BODY}`}>
                <div className="flex justify-between gap-3"><dt>Per piece</dt><dd className={`font-bold tabular-nums ${INK}`}>{usd(c.per)}</dd></div>
                <div className="flex justify-between gap-3"><dt>Calories</dt><dd className="font-bold tabular-nums">{c.cal}</dd></div>
                <div className="flex justify-between gap-3"><dt>Calories per dollar</dt><dd className="font-bold tabular-nums">{c.calPerDollar}</dd></div>
                <div className="flex justify-between gap-3"><dt>Protein</dt><dd className="font-bold tabular-nums">{c.prot}</dd></div>
              </dl>
            </div>
          ))}
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          Both are eight pieces. Loaded Chicken costs {usd(wingsRow.price - price)} less, so each piece is about{' '}
          {usd(perBite)} against {usd(wingsRow.price / WINGS.pieces)}, and on calories per dollar the two are close:{' '}
          {lcPerDollar[0]} to {Math.round(heaviest.orderCal / price)} for Loaded Chicken against {wingsPerDollar} for plain
          wings. Wings carry more protein, {WINGS.protein} g a box. They are also the bone-in choice and the only chicken
          item in our cart with no allergen marks in the guide; the{' '}
          <Link href="/menus-prices/chicken-wings" className={LINK}>
            wings page
          </Link>{' '}
          has them flavor by flavor.
        </p>
      </section>

      {/* Price history */}
      <Photo
        src="/images/menu/boneless-chicken-bites.webp"
        alt="Boneless chicken pieces with dipping sauce"
        title="One price, four styles"
        layout="left"
        tone="white"
      >
        All four were $8.99 for eight pieces, so the choice is about taste and calories: Classic Hot Buffalo and Spicy Jalapeño-Pineapple come to about 380 an order, Sweet BBQ Bacon to 420 and Crispy Bacon &amp; Tomato to 520.
      </Photo>

      <section aria-labelledby="history" className={`${GRAY} ${BAND}`}>
        <Head id="history" label="Background" title="The same four recipes since 2014" />
        <ol className="mx-auto mt-8 max-w-3xl space-y-4 border-l-2 border-navy pl-6">
          <li>
            <p className={`text-[13px] font-bold uppercase tracking-[0.1em] text-navy-dark`}>2014</p>
            <p className={`mt-1 text-[15.5px] leading-relaxed ${BODY}`}>
              {BRAND.name} launches Specialty Chicken: Crispy Bacon {'&'} Tomato, Spicy Jalapeño {'&'} Pineapple, Classic
              Hot Buffalo and Sweet BBQ Bacon, each described as {LAUNCH_BITES} bites of lightly breaded whole breast white
              meat.
            </p>
          </li>
          <li>
            <p className={`text-[13px] font-bold uppercase tracking-[0.1em] text-navy-dark`}>Later</p>
            <p className={`mt-1 text-[15.5px] leading-relaxed ${BODY}`}>
              The four styles appear under the Loaded Chicken name, reported at $7.99 each in coverage of that lineup.
            </p>
          </li>
          <li>
            <p className={`text-[13px] font-bold uppercase tracking-[0.1em] text-navy-dark`}>{checkedOn}</p>
            <p className={`mt-1 text-[15.5px] leading-relaxed ${BODY}`}>
              Our Columbus cart shows {usd(price)} for each style, before tax, with the order listed as {PIECES} pieces.
            </p>
          </li>
        </ol>
        <p className={`mx-auto mt-7 max-w-3xl text-[14.5px] leading-relaxed ${MUTED}`}>
          The 2014 details are from {BRAND.name} own release; the $7.99 figure is from news coverage and was not tested.
          Prices are set by each store, so the history shows a direction, not a national price.
        </p>
      </section>

      <AllergenFacts
        head={<Head id="allergens" label="Allergens" title="Two styles add egg" />}
        contains={['Egg', 'Milk', 'Wheat']}
        variant="grid"
        tone="white"
      >
        <p>
          The grid shows the most any style is marked for. In the guide’s allergen table, Classic Hot Buffalo and Crispy
          Bacon {'&'} Tomato are marked for egg, milk and wheat; Spicy Jalapeño {'&'} Pineapple and Sweet BBQ Bacon for milk
          and wheat only. None of the four is marked for soy, which sets them apart from the pizzas and breads, and the
          breaded chicken is where the wheat comes from.
        </p>
        <p>
          The egg marks line up with the recipes. The two styles marked for egg are the ones made with ranch or garlic
          Parmesan sauce, and in the same table the Ranch cup and the Garlic Parmesan sauce are both marked for egg. The
          two sweet styles use BBQ or mango-habanero sauce, which carry no egg mark.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          Kitchens are shared and suppliers vary, the guide notes; with a serious allergy, check with the store first.
        </p>
      </AllergenFacts>

      <RewardsMath head={<Head id="rewards" label="Rewards" title="Points on a chicken order" />} name="Loaded Chicken" price={price} variant="bar" tone="gray">
        <p>
          On its own, {aUsd(price)} Loaded Chicken order clears the reported $5 minimum and earns the full 10 points, about{' '}
          {rewardPct(price)}% back. Ordered next to a pizza it earns nothing extra, since points are counted per order and
          one order a day.
        </p>
      </RewardsMath>

      {/* FAQ: question as a small heading, answer as a quote */}
      <section aria-labelledby="faq" className={`${WHITE} ${BAND}`}>
        <Head id="faq" label="FAQ" title="Loaded Chicken questions" />
        <div className="mx-auto mt-8 max-w-3xl space-y-6">
          {faqs.map((f) => (
            <div key={f.question}>
              <h3 className={`text-[13.5px] font-bold uppercase tracking-[0.06em] text-navy-dark`}>{f.question}</h3>
              <p className={`mt-2 border-l-4 border-[#E5E7EB] pl-4 text-[16px] leading-[1.75] ${BODY}`}>{f.answer}</p>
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
          <ul className={`mt-4 space-y-2 text-[14.5px] leading-relaxed ${SOFT}`}>
            <li>
              <strong className={INK}>Checked:</strong> {usd(price)} for each style, the {PIECES}-piece listing, and{' '}
              {usd(wingsRow.price)} for 8 plain wings, from the carryout cart of {PRICE_SOURCE.store} on {checkedOn}.
            </li>
            <li>
              <strong className={INK}>Published:</strong> calories, sodium, fat, sugar, protein and allergen marks, per 4
              pieces, from the {BRAND.name} Nutrition Guide, {GUIDE_DATE}. Daily values from the FDA.
            </li>
            <li>
              <strong className={INK}>Announced:</strong> {LAUNCH_BITES} bites an order at launch and each style’s toppings, {BRAND.name} 2014
              Specialty Chicken release.
            </li>
            <li>
              <strong className={INK}>Reported:</strong> the $7.99 price under the Loaded Chicken name, from news coverage.
            </li>
          </ul>
        </div>
      </section>

      <section className={`${WHITE} px-4 pt-14`}>
        <Link href="/menus-prices/chicken-alfredo-pasta" className="group mx-auto flex max-w-3xl items-center justify-between gap-4 bg-navy p-6 text-white transition hover:bg-navy-dark">
          <span>
            <span className="block text-[12px] font-bold uppercase tracking-[0.1em] text-white/80">Next</span>
            <span className="block text-[1.2rem] font-extrabold">Chicken Alfredo Pasta against Mac {'&'} Cheese</span>
          </span>
          <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      </section>

      <MoreLinks
        links={[
          { href: '/menus-prices/chicken-wings', label: 'Chicken wings' },
          { href: '/menus-prices/chicken-alfredo-pasta', label: 'Chicken Alfredo' },
          { href: '/menus-prices/memphis-bbq-chicken', label: 'Memphis BBQ Chicken' },
          { href: '/menus-prices/stuffed-cheesy-bread', label: 'Stuffed Cheesy Bread' },
        ]}
      />
    </PageShell>
  );
}
