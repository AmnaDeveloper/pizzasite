import type React from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowRight, Coins, CupSoda, Droplets, Scale, type LucideIcon } from 'lucide-react';
import type { Faq, MenuItem } from '@/data/types';
import { PRICE_SOURCE } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';
import verified from '../../../data/verified-prices-2026-10-25.json';
import { BOTTLED_DRINKS_UPDATED } from './dates';
import { BAND, BODY, BRAND, Byline, EDGE, GRAY, INK, LINK, MUTED, MoreLinks, PageShell, SOFT, WHITE, usd } from './ui';
import { DAILY_VALUE } from './specialty-data';
import { REWARD_PER_ORDER } from './extras';

/*
 * Bottled water and Sweet Tea. Prices and calories from the Columbus cart.
 * The tea’s sugar and caffeine are from the Gold Peak Sweet Tea 18.5 fl oz
 * label as retailers list it; its 190 calories match the cart. Coke figures
 * are Coca-Cola’s. Dasani’s added minerals are from Coca-Cola’s 2024 U.S.
 * water quality report.
 */

const PUBLISHED = '2026-09-17';
const UPDATED = BOTTLED_DRINKS_UPDATED;
const WATER_OZ = 20;
const TEA_OZ = 18.5; // the bottle size whose label gives 190 calories
const TEA = { sugar: 48, caffeine: 48 }; // per bottle, label
const COKE_12 = { cal: 140, sugar: 39, caffeine: 34 }; // Coca-Cola, per 12 fl oz
const BOTTLE_2L_OZ = 2000 / 29.5735;
const MIN_ORDER = 5;

function Head({ id, title, icon: Icon, sub }: { id: string; title: string; icon: LucideIcon; sub?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl">
      <h2 id={id} className={`flex items-center gap-3 text-[1.5rem] font-extrabold leading-tight tracking-tight ${INK} sm:text-[1.9rem]`}>
        <Icon className="h-7 w-7 shrink-0 text-navy" aria-hidden="true" />
        {title}
      </h2>
      {sub ? <p className={`mt-3 text-[16px] leading-relaxed ${MUTED}`}>{sub}</p> : null}
    </div>
  );
}

function row(name: string) {
  const r = verified.items.find((x) => x.name === name);
  if (!r) throw new Error(`Missing cart row: ${name}`);
  return r;
}

export default function BottledDrinksPage({ item }: { item: MenuItem }) {
  const checkedOn = formatLongDate(PRICE_SOURCE.checkedOn);
  const water = row('20oz Dasani Bottled Water');
  const tea = row('Gold Peak Sweet Tea');
  const twoLiter = row('2-Liter Coke');
  const price = water.price;
  const teaCal = parseInt(tea.calories ?? '', 10);
  const waterPerOz = water.price / WATER_OZ;
  const teaPerOz = tea.price / TEA_OZ;
  const tlPerOz = twoLiter.price / BOTTLE_2L_OZ;
  const per12 = (v: number) => (v / TEA_OZ) * 12;
  const twoBottles = price * 2;
  const dietCoke = row('2-Liter Diet Coke');
  const sandwich = row('Chicken Parm Sandwich');
  const alfredo = row('Chicken Alfredo Pasta');
  const pizza = row('Large (14") Hand Tossed Pizza (cheese)');
  const DIET_CAFFEINE_12 = 46; // Coca-Cola, per 12 fl oz
  const meals = [
    { k: 'Chicken Parm Sandwich + Dasani', food: sandwich.price, drink: price, people: 1 },
    { k: 'Chicken Alfredo Pasta + Sweet Tea', food: alfredo.price, drink: tea.price, people: 1 },
    { k: 'Large cheese pizza + 2-liter, for four', food: pizza.price, drink: twoLiter.price, people: 4 },
  ];

  const faqs: Faq[] = [
    {
      question: `How much is a bottle of water at ${BRAND.name}?`,
      answer: `${usd(water.price)} before tax for a 20 oz Dasani in the carryout cart of ${PRICE_SOURCE.store} on ${checkedOn}. Gold Peak Sweet Tea was the same ${usd(tea.price)}.`,
    },
    {
      question: 'How many calories are in the Gold Peak Sweet Tea?',
      answer: `${teaCal} for the bottle, as printed in the cart. That matches the label on the 18.5 oz bottle, which also lists ${TEA.sugar} g of added sugar, ${Math.round((TEA.sugar / DAILY_VALUE.addedSugars) * 100)}% of the daily value.`,
    },
    {
      question: 'Does the Sweet Tea have caffeine?',
      answer: `Yes. The 18.5 oz bottle’s label lists ${TEA.caffeine} mg, a little more than a 12 oz Coke at ${COKE_12.caffeine} mg but less per ounce. Dasani water has none.`,
    },
    {
      question: 'Is a bottle or a 2-liter the better buy?',
      answer: `For one person who only wants one drink, the bottle costs ${usd(twoLiter.price - price)} less. For two or more, the 2-liter wins: ${usd(twoLiter.price)} for about ${BOTTLE_2L_OZ.toFixed(0)} oz, against ${usd(twoBottles)} for two bottles. Per ounce the water is ${(waterPerOz / tlPerOz).toFixed(1)} times the price of the 2-liter.`,
    },
    {
      question: 'What is in Dasani water?',
      answer: 'Purified water with small amounts of magnesium sulfate and potassium chloride added back, according to Coca-Cola’s 2024 U.S. water quality report. It has no calories.',
    },
    {
      question: 'Does Domino’s sell other bottled drinks?',
      answer: 'The cart we checked had two: 20 oz Dasani water and Gold Peak Sweet Tea. The sodas came as 2-liters. Stores can carry different drinks, so check yours.',
    },
    {
      question: 'Is there a zero-calorie drink cheaper than water?',
      answer: `Per ounce, yes: a 2-liter of Diet Coke was ${usd(dietCoke.price)} for about ${BOTTLE_2L_OZ.toFixed(0)} oz, well under half the water’s price per ounce. It has caffeine, though, 46 mg per 12 oz, and the water has none.`,
    },
    {
      question: 'Does a single bottle earn Rewards points?',
      answer: `Not on its own, if the reported $${MIN_ORDER} minimum applies before tax: ${usd(price)} is ${usd(MIN_ORDER - price)} short. Two bottles, at ${usd(twoBottles)}, would clear it.`,
    },
  ];

  return (
    <PageShell
      item={item}
      h1={`${BRAND.name} Bottled Water and Sweet Tea: Price and When to Buy`}
      description={`${BRAND.name} sold 20 oz Dasani water and Gold Peak Sweet Tea at ${usd(price)} each. Sugar, caffeine, price per ounce, and when a 2-liter is cheaper.`}
      published={PUBLISHED}
      updated={UPDATED}
      faqs={faqs}
    >
      {/* Hero with a decision flow */}
      <header className={`${GRAY} border-b border-[#E5E7EB] px-4 py-12 sm:py-16`}>
        <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-brand">Drinks · Single bottles</p>
            <h1 className={`mt-3 text-[2.1rem] font-extrabold leading-[1.08] tracking-tight ${INK} sm:text-[2.8rem]`}>
              {BRAND.name} Bottled Water and Sweet Tea: Price and When to Buy
            </h1>
            <p className={`mt-5 text-[17px] leading-[1.75] ${BODY}`}>
              A 20 oz Dasani water and a Gold Peak Sweet Tea were <strong className={INK}>{usd(price)}</strong> each before
              tax at the {BRAND.name} we checked in Columbus, Ohio. A single bottle makes sense in one situation; for
              everything else a 2-liter costs less.
            </p>
            <div className="mt-6">
              <Byline updated={UPDATED} />
            </div>
          </div>
          <figure className={`${WHITE} ${EDGE} p-5 sm:p-6`} aria-label="Which drink to buy">
            <p className={`text-center text-[14px] font-bold ${INK}`}>How many people are drinking?</p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-center">
              <div>
                <span className="block rounded-full bg-navy-soft px-3 py-1.5 text-[13px] font-bold text-navy-dark">Just one</span>
                <ArrowDown className="mx-auto my-2 h-4 w-4 text-navy" aria-hidden="true" />
                <span className={`block ${EDGE} ${GRAY} px-2 py-3 text-[13.5px] leading-snug ${BODY}`}>
                  <strong className={INK}>A bottle</strong>, {usd(price)}. Water for nothing added, tea for sweet.
                </span>
              </div>
              <div>
                <span className="block rounded-full bg-navy px-3 py-1.5 text-[13px] font-bold text-white">Two or more</span>
                <ArrowDown className="mx-auto my-2 h-4 w-4 text-navy" aria-hidden="true" />
                <span className={`block ${EDGE} ${GRAY} px-2 py-3 text-[13.5px] leading-snug ${BODY}`}>
                  <strong className={INK}>A 2-liter</strong>, {usd(twoLiter.price)}, if soda is fine.
                </span>
              </div>
            </div>
          </figure>
        </div>
      </header>

      {/* The two bottles */}
      <section aria-labelledby="bottles" className={`${WHITE} ${BAND}`}>
        <Head id="bottles" title="Two bottles, same price" icon={Droplets} sub="Price and calories from the cart; the tea’s sugar and caffeine from its bottle label." />
        <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-2">
          {[
            { k: 'Dasani water', size: `${WATER_OZ} oz`, cal: 0, sugar: '0 g', caf: 'None', note: 'Purified water with minerals added back' },
            { k: 'Gold Peak Sweet Tea', size: `${TEA_OZ} oz label`, cal: teaCal, sugar: `${TEA.sugar} g`, caf: `${TEA.caffeine} mg`, note: 'Sweetened with cane sugar, per the label' },
          ].map((c, i) => (
            <div key={c.k} className={`${EDGE} border-t-4 ${i === 0 ? 'border-t-navy' : 'border-t-brand'} ${GRAY} p-6`}>
              <p className={`text-[17px] font-extrabold ${INK}`}>{c.k}</p>
              <p className={`text-[13px] ${MUTED}`}>{c.size}</p>
              <p className={`mt-3 text-[1.9rem] font-extrabold tabular-nums ${INK}`}>{usd(price)}</p>
              <dl className={`mt-3 space-y-1.5 text-[14.5px] ${BODY}`}>
                <div className="flex justify-between"><dt>Calories</dt><dd className={`font-bold tabular-nums ${INK}`}>{c.cal}</dd></div>
                <div className="flex justify-between"><dt>Added sugar</dt><dd className="font-bold tabular-nums">{c.sugar}</dd></div>
                <div className="flex justify-between"><dt>Caffeine</dt><dd className="font-bold tabular-nums">{c.caf}</dd></div>
              </dl>
              <p className={`mt-3 border-t border-[#E5E7EB] pt-3 text-[13px] ${SOFT}`}>{c.note}</p>
            </div>
          ))}
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            The same {usd(price)} buys two very different bottles. The water has nothing in it but minerals. The tea carries{' '}
            {TEA.sugar} g of added sugar, {Math.round((TEA.sugar / DAILY_VALUE.addedSugars) * 100)}% of the 50 g daily
            value in one bottle, and {TEA.caffeine} mg of caffeine.
          </p>
          <p className={`text-[14.5px] ${MUTED}`}>
            The cart did not print the tea’s bottle size. Its {teaCal} calories match the 18.5 oz Gold Peak Sweet Tea label,
            so we use that label’s sugar and caffeine; check the bottle you get.
          </p>
        </div>
      </section>

      {/* Tea against Coke */}
      <section aria-labelledby="tea" className={`${GRAY} ${BAND}`}>
        <Head id="tea" title="Sweet Tea or a glass of Coke?" icon={CupSoda} sub="Both scaled to 12 fl oz. Tea from its label, Coke from Coca-Cola." />
        <div className={`mx-auto mt-8 max-w-3xl overflow-hidden ${EDGE} ${WHITE}`}>
          <table className="w-full text-left text-[14.5px] sm:text-[15px]">
            <thead className={`text-[11.5px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-4 py-3 sm:px-5">Per 12 fl oz</th>
                <th scope="col" className="px-4 py-3 text-right text-navy-dark sm:px-5">Sweet Tea</th>
                <th scope="col" className="px-4 py-3 text-right sm:px-5">Coke</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] tabular-nums ${BODY}`}>
              {[
                ['Calories', Math.round(per12(teaCal)), COKE_12.cal, ''],
                ['Sugar', Math.round(per12(TEA.sugar)), COKE_12.sugar, ' g'],
                ['Caffeine', Math.round(per12(TEA.caffeine)), COKE_12.caffeine, ' mg'],
              ].map(([k, a, b, u]) => (
                <tr key={String(k)}>
                  <th scope="row" className={`px-4 py-3 font-semibold sm:px-5 ${INK}`}>{k}</th>
                  <td className={`px-4 py-3 text-right font-bold sm:px-5 ${INK}`}>{`${a}${u}`}</td>
                  <td className="px-4 py-3 text-right sm:px-5">{`${b}${u}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          Ounce for ounce the Sweet Tea is a little lighter than Coke on all three: about {Math.round(per12(teaCal))} calories,{' '}
          {Math.round(per12(TEA.sugar))} g of sugar and {Math.round(per12(TEA.caffeine))} mg of caffeine per 12 oz, against{' '}
          {COKE_12.cal}, {COKE_12.sugar} g and {COKE_12.caffeine} mg. The catch is the bottle: you drink all {TEA_OZ} oz, so
          the whole tea is {teaCal} calories and {TEA.sugar} g of sugar, more than a 12 oz glass poured from a 2-liter. The{' '}
          <Link href="/menus-prices/two-liter-soda" className={LINK}>
            2-liter page
          </Link>{' '}
          has every soda flavor.
        </p>
      </section>

      {/* Price per ounce */}
      <section aria-labelledby="ounce" className={`${WHITE} ${BAND}`}>
        <Head id="ounce" title="Price per ounce" icon={Scale} sub="Checked prices. The tea assumes the 18.5 oz bottle its calories match." />
        <div className={`mx-auto mt-8 max-w-3xl space-y-4 ${EDGE} ${GRAY} p-5 sm:p-6`}>
          {[
            { k: 'Gold Peak Sweet Tea', v: teaPerOz },
            { k: 'Dasani water, 20 oz', v: waterPerOz },
            { k: '2-liter soda', v: tlPerOz },
          ].map((r) => (
            <div key={r.k}>
              <div className="flex justify-between gap-3 text-[14.5px]">
                <span className={`font-semibold ${INK}`}>{r.k}</span>
                <span className={`shrink-0 font-bold tabular-nums ${INK}`}>{(r.v * 100).toFixed(1)}¢</span>
              </div>
              <span className={`mt-1.5 block h-3 ${r.k.startsWith('2-liter') ? 'bg-navy' : 'bg-[#9CA3AF]'}`} style={{ width: `${(r.v / teaPerOz) * 100}%` }} aria-hidden="true" />
            </div>
          ))}
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          A bottle costs close to three times as much per ounce as a 2-liter. For one person that hardly matters, since a
          bottle is {usd(twoLiter.price - price)} cheaper than a whole 2-liter. For two people it does: two bottles are{' '}
          {usd(twoBottles)} for about {WATER_OZ * 2} oz of water, while one 2-liter is {usd(twoLiter.price)} for about{' '}
          {BOTTLE_2L_OZ.toFixed(0)} oz.
        </p>
      </section>

      {/* Zero-calorie options */}
      <section aria-labelledby="zero" className={`${GRAY} ${BAND}`}>
        <Head id="zero" title="Zero calories: water or Diet Coke?" icon={Droplets} sub="The two zero-calorie drinks in the cart. Caffeine from Coca-Cola." />
        <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-2">
          {[
            { k: 'Dasani, 20 oz', p: water.price, oz: WATER_OZ, caf: 'None' },
            { k: 'Diet Coke, 2-liter', p: dietCoke.price, oz: BOTTLE_2L_OZ, caf: `${DIET_CAFFEINE_12} mg per 12 oz` },
          ].map((c) => (
            <div key={c.k} className={`${EDGE} ${WHITE} p-6`}>
              <p className={`text-[16px] font-extrabold ${INK}`}>{c.k}</p>
              <p className={`mt-2 text-[1.8rem] font-extrabold tabular-nums ${INK}`}>{((c.p / c.oz) * 100).toFixed(1)}¢</p>
              <p className={`text-[13px] ${SOFT}`}>
                an ounce, {usd(c.p)} for about {c.oz.toFixed(0)} oz
              </p>
              <p className={`mt-3 border-t border-[#E5E7EB] pt-3 text-[14px] ${BODY}`}>Caffeine: {c.caf}</p>
            </div>
          ))}
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          If the goal is zero calories for a group, a 2-liter of Diet Coke costs {usd(dietCoke.price - water.price)} more
          than one bottle of water and holds more than three times as much, at well under half the price per ounce. The trade is
          caffeine: {DIET_CAFFEINE_12} mg per 12 oz, about {Math.round((DIET_CAFFEINE_12 * BOTTLE_2L_OZ) / 12)} mg in the
          bottle. For one person, or anyone avoiding caffeine, the water is the only zero-calorie choice the cart offered.
        </p>
      </section>

      {/* What a drink adds to a meal */}
      <section aria-labelledby="meals" className={`${WHITE} ${BAND}`}>
        <Head id="meals" title="What a drink adds to the order" icon={Coins} sub="Checked prices, before tax." />
        <div className={`mx-auto mt-8 max-w-3xl overflow-hidden ${EDGE}`}>
          <table className="w-full text-left text-[14px] sm:text-[15px]">
            <thead className={`${GRAY} text-[11.5px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-3 py-3 sm:px-5">Order</th>
                <th scope="col" className="px-3 py-3 text-right sm:px-5">Total</th>
                <th scope="col" className="px-3 py-3 text-right sm:px-5">Drink share</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] tabular-nums ${BODY}`}>
              {meals.map((m) => (
                <tr key={m.k}>
                  <th scope="row" className={`px-3 py-3 font-semibold leading-snug sm:px-5 ${INK}`}>
                    {m.k}
                    {m.people > 1 ? <span className={`block text-[12px] font-normal ${MUTED}`}>{usd((m.food + m.drink) / m.people)} a person</span> : null}
                  </th>
                  <td className={`px-3 py-3 text-right font-bold sm:px-5 ${INK}`}>{usd(m.food + m.drink)}</td>
                  <td className="px-3 py-3 text-right sm:px-5">{Math.round((m.drink / (m.food + m.drink)) * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          On a meal for one, a {usd(price)} bottle is more than a quarter of the bill. On a pizza for four, a 2-liter is under
          a quarter, and about {usd(twoLiter.price / 4)} a head. If the drink feels expensive, it is because it is priced
          for one person; shared, the 2-liter is the cheap part of the order.
        </p>
      </section>

      {/* Rewards */}
      <section aria-labelledby="rewards" className={`${GRAY} ${BAND}`}>
        <Head id="rewards" title="Below the points minimum on its own" icon={Coins} />
        <div className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-3">
          {[
            { k: 'One bottle', v: usd(price), n: `${usd(MIN_ORDER - price)} under $${MIN_ORDER}` },
            { k: 'Two bottles', v: usd(twoBottles), n: 'Clears the minimum' },
            { k: 'Value of the points', v: `~${usd(REWARD_PER_ORDER)}`, n: 'per qualifying order, our estimate' },
          ].map((c) => (
            <div key={c.k} className={`${EDGE} ${WHITE} p-5 text-center`}>
              <p className={`text-[12.5px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>{c.k}</p>
              <p className={`mt-1 text-[1.7rem] font-extrabold tabular-nums ${INK}`}>{c.v}</p>
              <p className={`text-[13px] ${SOFT}`}>{c.n}</p>
            </div>
          ))}
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          Rewards are reported as 10 points for a signed-in order of ${MIN_ORDER} or more, so a single {usd(price)} bottle
          does not earn on its own. Two bottles do, and so does any bottle added to a food order, though the food order
          would earn the points anyway. The{' '}
          <Link href="/rewards" className={LINK}>
            rewards page
          </Link>{' '}
          has the rules.
        </p>
      </section>

      {/* What is in them */}
      <section aria-labelledby="label" className={`${WHITE} ${BAND}`}>
        <Head id="label" title="What is in the bottles" icon={Droplets} />
        <div className={`mx-auto mt-6 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            Coca-Cola’s 2024 U.S. water quality report says Dasani is purified and then has small amounts of magnesium
            sulfate and potassium chloride added back. It has no calories, sugar or caffeine.
          </p>
          <p>
            The Gold Peak Sweet Tea label lists cane sugar as the sweetener. {BRAND.name} nutrition guide does not cover
            drinks and points to the package label, so the bottle in your hand is the final word on ingredients and
            allergens.
          </p>
        </div>
      </section>

      {/* FAQ cards with a top rule */}
      <section aria-labelledby="faq" className={`${GRAY} ${BAND}`}>
        <Head id="faq" title="Bottled drink questions" icon={CupSoda} />
        <div className="mx-auto mt-8 grid max-w-4xl gap-4 md:grid-cols-2">
          {faqs.map((f) => (
            <div key={f.question} className={`border-t-4 border-navy ${WHITE} p-5 shadow-[0_1px_0_#E5E7EB]`}>
              <h3 className={`text-[16px] font-bold leading-snug ${INK}`}>{f.question}</h3>
              <p className={`mt-2 text-[15px] leading-[1.7] ${BODY}`}>{f.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sources */}
      <section aria-labelledby="sources" className={`${WHITE} px-4 py-12`}>
        <div className="mx-auto max-w-3xl">
          <h2 id="sources" className={`text-[15px] font-extrabold uppercase tracking-[0.08em] ${INK}`}>
            Sources
          </h2>
          <ul className={`mt-4 space-y-2 text-[14.5px] leading-relaxed ${SOFT}`}>
            <li>
              <strong className={INK}>Checked:</strong> {usd(water.price)} for each bottle, {teaCal} calories for the tea, 0
              for the water, and {usd(twoLiter.price)} for a 2-liter, from the carryout cart of {PRICE_SOURCE.store} on{' '}
              {checkedOn}.
            </li>
            <li>
              <strong className={INK}>Label:</strong> the Gold Peak Sweet Tea 18.5 oz label as listed by retailers, for
              sugar, caffeine and cane sugar.
            </li>
            <li>
              <strong className={INK}>Published:</strong> Coke per 12 fl oz (calories, sugar, caffeine) and Dasani’s added
              minerals, from Coca-Cola. Daily value from the FDA.
            </li>
          </ul>
        </div>
      </section>

      <section className={`${WHITE} px-4`}>
        <Link
          href="/menus-prices/two-liter-soda"
          className={`group mx-auto flex max-w-3xl items-center justify-between gap-4 ${EDGE} border-l-4 border-l-navy p-5 transition hover:border-navy`}
        >
          <span>
            <span className={`block text-[12px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>Feeding a group</span>
            <span className={`block text-[17px] font-extrabold ${INK}`}>2-liter sodas, flavor by flavor</span>
          </span>
          <ArrowRight className="h-5 w-5 text-navy-dark transition group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      </section>

      <MoreLinks
        links={[
          { href: '/menus-prices/two-liter-soda', label: '2-liter soda' },
          { href: '/menus-prices/classic-cheese-pizza', label: 'Cheese pizza' },
          { href: '/menus-prices/oven-baked-sandwiches', label: 'Sandwiches' },
          { href: '/menus-prices/cinnamon-bread-bites', label: 'Cinnamon Bread Bites' },
        ]}
      />
    </PageShell>
  );
}
