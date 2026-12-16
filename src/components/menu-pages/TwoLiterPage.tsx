import type React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import type { Faq, MenuItem } from '@/data/types';
import { PRICE_SOURCE } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';
import verified from '../../../data/verified-prices-2026-10-25.json';
import { TWO_LITER_UPDATED } from './dates';
import { BAND, BODY, BRAND, Byline, EDGE, GRAY, INK, LINK, MUTED, MoreLinks, PageShell, SOFT, WHITE, aUsd, usd } from './ui';
import { DAILY_VALUE } from './specialty-data';
import { REWARD_PER_ORDER } from './extras';

/*
 * 2-liter sodas. Prices and calories per 12 fl oz from the Columbus cart.
 * Sugar per 12 fl oz for Coke and Cherry Coke from Coca-Cola’s own published
 * figures. Domino’s Nutrition Guide does not cover drinks; it points to the
 * package label.
 */

/* Gold Peak Sweet Tea, from the 18.5 fl oz label whose 190 calories match the cart. */
const TEA = { oz: 18.5, sugar: 48, caffeine: 48 };
const COKE_12 = { cal: 140, sugar: 39, caffeine: 34 }; // Coca-Cola, per 12 fl oz

const PUBLISHED = '2026-09-17';
const UPDATED = TWO_LITER_UPDATED;
const ML_PER_FL_OZ = 29.5735;
const BOTTLE_OZ = 2000 / ML_PER_FL_OZ; // about 67.6
const SERVING_OZ = 12;
const MIN_ORDER = 5; // reported Rewards minimum

/* Coca-Cola’s published sugar per 12 fl oz. */
const SUGAR: Record<string, number> = { '2-Liter Coke': 39, '2-Liter Cherry Coke': 42 };

/* Coca-Cola’s published caffeine per 12 fl oz; Sprite and Fanta are on its caffeine-free list. */
const CAFFEINE: Record<string, number> = { Coke: 34, 'Diet Coke': 46, 'Cherry Coke': 34, Sprite: 0, 'Fanta Orange': 0 };
const FDA_CAFFEINE_LIMIT = 400; // mg a day, FDA guidance for healthy adults

const FLAVORS = ['2-Liter Coke', '2-Liter Diet Coke', '2-Liter Cherry Coke', '2-Liter Sprite', '2-Liter Fanta Orange'];

function Head({ id, title, sub }: { id: string; title: string; sub?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <h2 id={id} className={`text-[1.55rem] font-extrabold leading-tight tracking-tight ${INK} sm:text-[1.95rem]`}>
        {title}
      </h2>
      <span className="mx-auto mt-3 block h-1 w-12 rounded-full bg-navy" aria-hidden="true" />
      {sub ? <p className={`mx-auto mt-3 max-w-xl text-[16px] leading-relaxed ${MUTED}`}>{sub}</p> : null}
    </div>
  );
}

export default function TwoLiterPage({ item }: { item: MenuItem }) {
  const checkedOn = formatLongDate(PRICE_SOURCE.checkedOn);
  const drinks = FLAVORS.map((name) => {
    const r = verified.items.find((x) => x.name === name);
    if (!r) throw new Error(`Missing cart row: ${name}`);
    const per12 = parseInt(r.calories ?? '', 10);
    const sugar = SUGAR[name];
    return {
      name: name.replace('2-Liter ', ''),
      price: r.price,
      per12,
      bottle: Math.round((per12 * BOTTLE_OZ) / SERVING_OZ),
      sugarBottle: sugar ? Math.round((sugar * BOTTLE_OZ) / SERVING_OZ) : null,
      sugar12: sugar ?? null,
      caffeine12: CAFFEINE[name.replace('2-Liter ', '')],
      caffeineBottle: Math.round((CAFFEINE[name.replace('2-Liter ', '')] * BOTTLE_OZ) / SERVING_OZ),
    };
  });
  const price = drinks[0].price;
  const samePrice = drinks.every((d) => d.price === price);
  const water = verified.items.find((x) => x.name === '20oz Dasani Bottled Water')!;
  const tea = verified.items.find((x) => x.name === 'Gold Peak Sweet Tea')!;
  const teaCal = parseInt(tea.calories ?? '', 10);
  const per12 = (v: number) => Math.round((v / TEA.oz) * 12);
  const perOz = price / BOTTLE_OZ;
  const waterPerOz = water.price / 20;
  const servings = BOTTLE_OZ / SERVING_OZ;
  const coke = drinks[0];
  const heaviest = [...drinks].sort((a, b) => b.bottle - a.bottle)[0];
  const maxBottle = heaviest.bottle;
  const groups = [2, 4, 6, 8].map((n) => ({ n, oz: BOTTLE_OZ / n, each: price / n }));
  const short = MIN_ORDER - price;
  const party = [4, 6, 8, 10, 12, 16, 20].map((n) => {
    const bottles = Math.ceil((n * SERVING_OZ) / BOTTLE_OZ);
    return { n, bottles, cost: bottles * price, spare: bottles * BOTTLE_OZ - n * SERVING_OZ };
  });

  const faqs: Faq[] = [
    {
      question: `How much is a 2-liter at ${BRAND.name}?`,
      answer: `${usd(price)} before tax in the carryout cart of ${PRICE_SOURCE.store} on ${checkedOn}${samePrice ? ', for all five flavors' : ''}.`,
    },
    {
      question: `What 2-liter flavors does ${BRAND.name} have?`,
      answer: `The cart we checked had ${drinks.map((d) => d.name).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`,
    },
    {
      question: `How much is a bottle of water at ${BRAND.name}?`,
      answer: `${usd(water.price)} before tax for a 20 oz Dasani in the same cart. Gold Peak Sweet Tea was ${usd(tea.price)} too.`,
    },
    {
      question: 'How much sugar is in the Gold Peak Sweet Tea?',
      answer: `${TEA.sugar} g of added sugar in the 18.5 oz bottle by its label, with ${teaCal} calories and ${TEA.caffeine} mg of caffeine.`,
    },
    {
      question: 'How many cups are in a 2-liter?',
      answer: `Two liters is about ${BOTTLE_OZ.toFixed(1)} fl oz, so about ${servings.toFixed(1)} servings of 12 oz, the size the cart uses for calories, or about ${Math.floor(BOTTLE_OZ / 8)} cups of 8 oz.`,
    },
    {
      question: 'Is a 2-liter cheaper than bottled drinks?',
      answer: `By the ounce, much cheaper. A 2-liter works out to about ${(perOz * 100).toFixed(1)} cents an ounce; the ${usd(water.price)} 20 oz bottle of water in the same cart is about ${(waterPerOz * 100).toFixed(1)} cents, ${(waterPerOz / perOz).toFixed(1)} times as much.`,
    },
    {
      question: 'How many calories are in a 2-liter of Coke?',
      answer: `${coke.per12} per 12 fl oz in the cart, so about ${coke.bottle.toLocaleString('en-US')} for the whole bottle. ${heaviest.name} is the highest at about ${heaviest.bottle.toLocaleString('en-US')}; Diet Coke is 0.`,
    },
    {
      question: 'How much sugar is in a 2-liter of Coke?',
      answer: `Coca-Cola lists ${coke.sugar12} g of sugar per 12 fl oz, so about ${coke.sugarBottle} g in a 2-liter. A single 12 oz serving is ${Math.round((coke.sugar12! / DAILY_VALUE.addedSugars) * 100)}% of the 50 g daily value for added sugars.`,
    },
    {
      question: 'How many 2-liters do I need for 10 people?',
      answer: `Two, at one 12 oz serving each: 10 people drink about 120 oz and two bottles hold about ${Math.round(BOTTLE_OZ * 2)} oz. That is ${usd(price * 2)} before tax. Plan a third if people will want refills.`,
    },
    {
      question: 'Which Domino’s 2-liters are caffeine-free?',
      answer: 'Sprite and Fanta Orange. Coca-Cola lists both among its caffeine-free drinks. Coke and Cherry Coke have 34 mg per 12 fl oz, and Diet Coke 46 mg.',
    },
    {
      question: 'Does Diet Coke have more caffeine than Coke?',
      answer: `Yes, by Coca-Cola’s figures: 46 mg per 12 fl oz against 34 mg. Across a whole 2-liter that is about ${drinks[1].caffeineBottle} mg against ${coke.caffeineBottle} mg.`,
    },
    {
      question: `Does ${BRAND.name} sell Pepsi?`,
      answer: 'Not at the store we checked. Every 2-liter in the cart was a Coca-Cola brand: Coke, Diet Coke, Cherry Coke, Sprite and Fanta Orange.',
    },
    {
      question: 'Why do other sites list a lower 2-liter price?',
      answer: `Prices are set store by store and change over time. Several menu-price sites list a 2-liter at $2.99 to $3.99; the cart we checked in Columbus showed ${usd(price)}. That gap is why we only quote prices we saw in a cart, with the date.`,
    },
    {
      question: 'Does a 2-liter on its own earn Rewards points?',
      answer: `Not if the reported $${MIN_ORDER} minimum applies to the order total before tax: ${usd(price)} falls ${usd(short)} short. Add it to a food order instead.`,
    },
  ];

  return (
    <PageShell
      item={item}
      h1={`${BRAND.name} Drinks: 2-Liters, Water and Sweet Tea`}
      description={`A ${BRAND.name} 2-liter was ${usd(price)} in all five flavors, about ${(perOz * 100).toFixed(1)} cents an ounce. Calories and sugar per bottle, and cost per person.`}
      published={PUBLISHED}
      updated={UPDATED}
      faqs={faqs}
    >
      {/* Hero: a shelf of five bottles */}
      <header className={`${GRAY} border-b border-[#E5E7EB] px-4 pb-12 pt-10 sm:pt-14`}>
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-brand">Drinks and prices</p>
          <h1 className={`mt-3 text-[2.1rem] font-extrabold leading-[1.08] tracking-tight ${INK} sm:text-[2.8rem]`}>
            {BRAND.name} Drinks: 2-Liters, Water and Sweet Tea
          </h1>
          <p className={`mx-auto mt-5 max-w-2xl text-[17px] leading-[1.75] ${BODY}`}>
            Every 2-liter was <strong className={INK}>{usd(price)}</strong> before tax at the {BRAND.name} we checked in
            Columbus, Ohio. That is about {(perOz * 100).toFixed(1)} cents an ounce, far less than the bottled water in the same
            cart, but the five flavors are far apart once you count what is in the bottle.
          </p>
          <div className="mt-6 flex justify-center">
            <Byline updated={UPDATED} />
          </div>
        </div>
        <ul className="mx-auto mt-10 flex max-w-3xl items-end justify-center gap-3 border-b-4 border-navy pb-0 sm:gap-6" aria-label="Calories per 12 fl oz by flavor">
          {drinks.map((d) => (
            <li key={d.name} className="flex w-16 flex-col items-center sm:w-20">
              <span className={`text-[12px] font-bold leading-tight ${INK} sm:text-[13px]`}>{d.name}</span>
              <span className={`mt-1 text-[1.2rem] font-extrabold tabular-nums ${INK}`}>{d.per12}</span>
              <span className="mt-1 h-3 w-5 rounded-t-sm bg-navy-dark" aria-hidden="true" />
              <span
                className={`block w-12 rounded-t-2xl sm:w-14 ${d.per12 === 0 ? 'border-2 border-navy bg-white' : 'bg-navy'}`}
                style={{ height: `${4 + (d.per12 / 160) * 5}rem` }}
                aria-hidden="true"
              />
            </li>
          ))}
        </ul>
        <p className={`mt-3 text-center text-[13px] ${MUTED}`}>Calories per 12 fl oz, as printed in the cart</p>
      </header>

      {/* Per ounce */}
      <section aria-labelledby="ounce" className={`${WHITE} ${BAND}`}>
        <Head id="ounce" title="What an ounce costs" sub="Checked prices. Two liters is about 67.6 fl oz." />
        <div className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-2">
          {[
            { k: '2-liter soda', p: price, oz: BOTTLE_OZ, per: perOz, tone: 'border-navy bg-navy-soft' },
            { k: '20 oz bottled water', p: water.price, oz: 20, per: waterPerOz, tone: `border-[#E5E7EB] ${GRAY}` },
          ].map((c) => (
            <div key={c.k} className={`border-2 ${c.tone} p-6 text-center`}>
              <p className={`text-[13px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>{c.k}</p>
              <p className={`mt-2 text-[2.4rem] font-extrabold leading-none tabular-nums ${INK}`}>{(c.per * 100).toFixed(1)}¢</p>
              <p className={`mt-1 text-[13px] ${SOFT}`}>
                an ounce, {usd(c.p)} for {c.oz.toFixed(c.oz % 1 ? 1 : 0)} oz
              </p>
            </div>
          ))}
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          Ounce for ounce, the bottled water costs {(waterPerOz / perOz).toFixed(1)} times as much as a 2-liter. A 12 oz
          serving poured from the 2-liter comes to about {usd(perOz * SERVING_OZ)}. A single bottle is still the
          smaller bill for one person, by {usd(price - water.price)}.
        </p>
      </section>

      {/* Single bottles */}
      <section aria-labelledby="bottles" className={`${WHITE} ${BAND}`}>
        <Head id="bottles" title="Single bottles: water or Sweet Tea" sub={`Both were ${usd(water.price)} in the same cart. The tea is compared with Coke at 12 fl oz each.`} />
        <div className="mx-auto mt-8 grid max-w-4xl gap-8 md:grid-cols-[1fr_1.2fr] md:items-center">
          <div className="relative aspect-[16/9]">
            <Image src="/images/menu/bottled-water-and-juice.jpg" alt="Bottles of water and assorted fruit juices on a table" fill sizes="(min-width: 768px) 400px, 100vw" className="object-cover" />
          </div>
          <table className={`w-full text-left text-[14.5px] ${EDGE}`}>
            <thead className={`${GRAY} text-[11.5px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr>
                <th scope="col" className="px-4 py-3">Per 12 fl oz</th>
                <th scope="col" className="px-4 py-3 text-right">Sweet Tea</th>
                <th scope="col" className="px-4 py-3 text-right">Coke</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] tabular-nums ${BODY}`}>
              {[
                ['Calories', per12(teaCal), COKE_12.cal, ''],
                ['Sugar', per12(TEA.sugar), COKE_12.sugar, ' g'],
                ['Caffeine', per12(TEA.caffeine), COKE_12.caffeine, ' mg'],
              ].map(([k, a, b, u]) => (
                <tr key={String(k)}>
                  <th scope="row" className={`px-4 py-3 font-semibold ${INK}`}>{k}</th>
                  <td className={`px-4 py-3 text-right font-bold ${INK}`}>{`${a}${u}`}</td>
                  <td className="px-4 py-3 text-right">{`${b}${u}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            Ounce for ounce the tea is a little lighter than Coke. The catch is that you drink the whole bottle: {teaCal}{' '}
            calories and {TEA.sugar} g of added sugar, {Math.round((TEA.sugar / DAILY_VALUE.addedSugars) * 100)}% of the 50 g
            daily value. The cart did not print the bottle size, so we use the 18.5 oz label whose calories match.
          </p>
          <p>
            Dasani is purified water with small amounts of magnesium sulfate and potassium chloride added back, by Coca-Cola’s
            2024 U.S. water quality report. For zero calories without caffeine it is the only choice in the cart; Diet Coke
            has none of the calories but the most caffeine here.
          </p>
        </div>
      </section>

      {/* Per person */}
      <section aria-labelledby="people" className={`${GRAY} ${BAND}`}>
        <Head id="people" title="One bottle, shared" sub="How far one 2-liter goes, split evenly." />
        <div className="mx-auto mt-8 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
          {groups.map((g) => (
            <div key={g.n} className={`${EDGE} ${WHITE} p-5 text-center`}>
              <p className={`text-[13px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>{g.n} people</p>
              <p className={`mt-2 text-[1.7rem] font-extrabold tabular-nums leading-none ${INK}`}>{g.oz.toFixed(1)} oz</p>
              <p className={`mt-1 text-[13px] ${SOFT}`}>{usd(g.each)} each</p>
            </div>
          ))}
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          Split four ways, one bottle gives everyone about {groups[1].oz.toFixed(0)} oz, more than a 12 oz can, for{' '}
          {usd(groups[1].each)} each. At six people it is just under a can each, so a group that size, or one that
          wants refills, needs a second bottle.
        </p>
      </section>

      {/* Party planner */}
      <section aria-labelledby="party" className={`${WHITE} ${BAND}`}>
        <Head id="party" title="How many 2-liters for a party" sub="At one 12 oz serving a person, the size the cart uses. Checked price, before tax." />
        <div className={`mx-auto mt-8 max-w-3xl overflow-hidden ${EDGE}`}>
          <table className="w-full text-left text-[14.5px] sm:text-[15px]">
            <thead className={`${GRAY} text-[11.5px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-4 py-3 sm:px-5">People</th>
                <th scope="col" className="px-4 py-3 text-right sm:px-5">Bottles</th>
                <th scope="col" className="px-4 py-3 text-right sm:px-5">Cost</th>
                <th scope="col" className="px-4 py-3 text-right sm:px-5">Left over</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] tabular-nums ${BODY}`}>
              {party.map((r) => (
                <tr key={r.n}>
                  <th scope="row" className={`px-4 py-3 font-semibold sm:px-5 ${INK}`}>{r.n}</th>
                  <td className={`px-4 py-3 text-right font-bold sm:px-5 ${INK}`}>{r.bottles}</td>
                  <td className="px-4 py-3 text-right sm:px-5">{usd(r.cost)}</td>
                  <td className="px-4 py-3 text-right sm:px-5">{Math.round(r.spare)} oz</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          One bottle covers five people at a 12 oz serving each, with a few ounces to spare. Ten people need two, and
          twenty need four, at {usd(price * 4)}. If people will want a second glass, double the count; if half the group
          drinks water, halve it. Mixing flavors costs nothing extra, since every 2-liter was the same {usd(price)}.
        </p>
      </section>

      {/* Calories and sugar per bottle */}
      <section aria-labelledby="bottle" className={`${GRAY} ${BAND}`}>
        <Head id="bottle" title="What is in the whole bottle" sub="Calories scaled from the cart’s per-12 oz figures. Sugar from Coca-Cola’s published figures, where we have them." />
        <div className={`mx-auto mt-8 max-w-3xl space-y-4 ${EDGE} ${WHITE} p-5 sm:p-6`}>
          {[...drinks].sort((a, b) => b.bottle - a.bottle).map((d) => (
            <div key={d.name}>
              <div className="flex justify-between gap-3 text-[14.5px]">
                <span className={`font-semibold ${INK}`}>{d.name}</span>
                <span className={`shrink-0 font-bold tabular-nums ${INK}`}>
                  {d.bottle.toLocaleString('en-US')} cal
                  {d.sugarBottle ? <span className={`font-normal ${MUTED}`}> · {d.sugarBottle} g sugar</span> : null}
                </span>
              </div>
              <span className="mt-1.5 block h-3 bg-navy" style={{ width: `${maxBottle ? (d.bottle / maxBottle) * 100 : 0}%` }} aria-hidden="true" />
            </div>
          ))}
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            A whole bottle of {heaviest.name} comes to about {heaviest.bottle.toLocaleString('en-US')} calories, close to
            three slices of a large cheese pizza. Coke and Sprite are about {coke.bottle} each, and Diet Coke is 0. Coca-Cola
            puts the sugar in Coke at {coke.sugar12} g per 12 oz, so about {coke.sugarBottle} g in the bottle; Cherry Coke
            is {drinks[2].sugar12} g per 12 oz, about {drinks[2].sugarBottle} g a bottle.
          </p>
          <p>
            Per person the numbers are smaller: a 12 oz serving of Coke is {coke.sugar12} g of sugar,{' '}
            {Math.round((coke.sugar12! / DAILY_VALUE.addedSugars) * 100)}% of the 50 g daily value for added sugars, which
            is more than the whole order of{' '}
            <Link href="/menus-prices/cinnamon-bread-bites" className={LINK}>
              Cinnamon Bread Bites
            </Link>{' '}
            without the icing. We do not list sugar for Sprite or Fanta because we have not seen the maker’s figure.
          </p>
        </div>
      </section>

      {/* Caffeine */}
      <section aria-labelledby="caffeine" className={`${WHITE} ${BAND}`}>
        <Head id="caffeine" title="Caffeine, by the glass and the bottle" sub="Coca-Cola’s published figures per 12 fl oz, scaled to the bottle. FDA guidance puts 400 mg a day as an amount not generally linked to negative effects in healthy adults." />
        <div className={`mx-auto mt-8 max-w-3xl overflow-hidden ${EDGE}`}>
          <table className="w-full text-left text-[14.5px] sm:text-[15px]">
            <thead className={`${GRAY} text-[11.5px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-4 py-3 sm:px-5">Flavor</th>
                <th scope="col" className="px-4 py-3 text-right sm:px-5">12 oz</th>
                <th scope="col" className="px-4 py-3 text-right sm:px-5">Whole bottle</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] tabular-nums ${BODY}`}>
              {[...drinks].sort((a, b) => b.caffeine12 - a.caffeine12).map((d) => (
                <tr key={d.name}>
                  <th scope="row" className={`px-4 py-3 font-semibold sm:px-5 ${INK}`}>{d.name}</th>
                  <td className="px-4 py-3 text-right sm:px-5">{d.caffeine12 ? `${d.caffeine12} mg` : 'None'}</td>
                  <td className={`px-4 py-3 text-right font-bold sm:px-5 ${INK}`}>{d.caffeineBottle ? `${d.caffeineBottle} mg` : 'None'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          The zero-calorie choice is the most caffeinated one: Diet Coke has 46 mg per 12 oz to Coke’s 34, so a whole
          bottle carries about {drinks[1].caffeineBottle} mg, more than half of the {FDA_CAFFEINE_LIMIT} mg in the FDA’s
          guidance. Shared four ways that is about {Math.round(drinks[1].caffeineBottle / 4)} mg each. If anyone at the
          table is avoiding caffeine, Sprite and Fanta Orange have none.
        </p>
      </section>

      {/* Rewards: a note instead of the usual maths */}
      <section aria-labelledby="rewards" className={`${GRAY} ${BAND}`}>
        <Head id="rewards" title="The one item that does not earn points alone" />
        <div className={`mx-auto mt-8 flex max-w-3xl flex-col items-center gap-4 ${EDGE} ${WHITE} p-6 text-center sm:flex-row sm:text-left`}>
          <div className="shrink-0">
            <p className={`text-[2.2rem] font-extrabold tabular-nums leading-none ${INK}`}>{usd(price)}</p>
            <p className={`text-[13px] ${MUTED}`}>against a ${MIN_ORDER} minimum</p>
          </div>
          <p className={`text-[15.5px] leading-[1.7] ${BODY}`}>
            Rewards are reported as 10 points for a signed-in order of ${MIN_ORDER} or more. On its own, {aUsd(price)}{' '}
            2-liter falls {usd(short)} short, so a drinks-only order earns nothing. Added to a food order it changes
            nothing: that order earns its 10 points with or without the drink, worth about {usd(REWARD_PER_ORDER)} at our
            estimate. Our{' '}
            <Link href="/rewards" className={LINK}>
              rewards page
            </Link>{' '}
            has the rules.
          </p>
        </div>
      </section>

      {/* Allergen and label note */}
      <section aria-labelledby="label" className={`${WHITE} ${BAND}`}>
        <Head id="label" title="Ingredients and allergens" />
        <p className={`mx-auto mt-6 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          {BRAND.name} nutrition guide does not cover drinks; it says their nutrition information is on the package
          label, and they are not in its allergen table. The bottles are Coca-Cola products, so the label on the bottle
          is the place to check ingredients and sweeteners before you pour.
        </p>
      </section>

      {/* FAQ as open-close cards */}
      <section aria-labelledby="faq" className={`${GRAY} ${BAND}`}>
        <Head id="faq" title="2-liter questions" />
        <div className="mx-auto mt-8 max-w-3xl space-y-3">
          {faqs.map((f, i) => (
            <details key={f.question} className={`group ${EDGE} ${WHITE}`} open={i === 0}>
              <summary className={`flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[16px] font-bold ${INK} [&::-webkit-details-marker]:hidden`}>
                {f.question}
                <Plus className="h-5 w-5 shrink-0 text-navy transition group-open:rotate-45" aria-hidden="true" />
              </summary>
              <p className={`border-t border-[#E5E7EB] px-5 py-4 text-[15px] leading-[1.75] ${BODY}`}>{f.answer}</p>
            </details>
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
              <strong className={INK}>Checked:</strong> {usd(price)} and calories per 12 fl oz for each flavor, and the 20 oz
              water at {usd(water.price)}, from the carryout cart of {PRICE_SOURCE.store} on {checkedOn}.
            </li>
            <li>
              <strong className={INK}>Published:</strong> sugar per 12 fl oz for Coke and Cherry Coke, caffeine per 12 fl oz,
              and the caffeine-free list, from Coca-Cola; the tea’s sugar and caffeine from its 18.5 oz label as retailers list it. The added-sugar daily value and the 400 mg caffeine guidance are
              the FDA’s.
            </li>
            <li>
              <strong className={INK}>Our math:</strong> 2 liters is about {BOTTLE_OZ.toFixed(1)} fl oz; whole-bottle
              figures scale the per-12 oz numbers to that.
            </li>
          </ul>
        </div>
      </section>

      <MoreLinks
        links={[
          { href: '/drinks', label: 'Sides by value' },
          { href: '/menus-prices/classic-cheese-pizza', label: 'Cheese pizza' },
          { href: '/menus-prices/bread-bites', label: 'Bread Bites' },
          { href: '/menus-prices/cinnamon-bread-bites', label: 'Cinnamon Bread Bites' },
        ]}
      />
    </PageShell>
  );
}
