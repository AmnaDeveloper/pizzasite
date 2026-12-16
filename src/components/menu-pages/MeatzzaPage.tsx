import Link from 'next/link';
import Photo from './Photo';
import { ArrowRight } from 'lucide-react';
import type { Faq, MenuItem } from '@/data/types';
import { PRICE_SOURCE } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';
import { MEATZZA_UPDATED } from './dates';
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
  SectionHead,
  WHITE,
  area,
  checkedPrice,
  usd,
} from './ui';
import { DAILY_VALUE, GUIDE_DATE, SERVINGS, cartCalories, pctDv, specialty, wholeCaloriesBySize } from './specialty-data';
import { AllergenFacts, LighterSwaps, RewardsMath, rewardPct } from './extras';

/*
 * MeatZZa against ExtravaganZZa. Prices and calories per slice are from the
 * Columbus cart; weight, sodium, protein and fiber from Domino's Nutrition
 * Guide (September 2025). Topping and pepperoni menu prices are estimates,
 * and the carryout deal is reported.
 */

const PUBLISHED = '2026-09-17';
const UPDATED = MEATZZA_UPDATED;
const TOPPING_EST = 1.5;
const CARRYOUT_DEAL = 7.99; // reported, large one-topping
const PEPPERONI_SLICE = 295; // nutrition guide parts, see the pepperoni page

/* One topping on a large hand tossed, per eighth, from the same guide. */
const MEATS: { name: string; grams: number; cal: number; sodium: number; protein: number }[] = [
  { name: 'Italian sausage', grams: 18, cal: 70, sodium: 115, protein: 2 },
  { name: 'Beef', grams: 18, cal: 60, sodium: 130, protein: 3 },
  { name: 'Pepperoni', grams: 9, cal: 40, sodium: 170, protein: 2 },
  { name: 'Ham', grams: 12, cal: 15, sodium: 170, protein: 2 },
];
const EXTRA_CHEESE = { grams: 37 - 25, cal: 100 - 70 }; // extra over the regular portion on a topping pizza

export default function MeatzzaPage({ item }: { item: MenuItem }) {
  const checkedOn = formatLongDate(PRICE_SOURCE.checkedOn);
  const price = checkedPrice('MeatZZa');
  const exPrice = checkedPrice('ExtravaganZZa');
  const cheese = checkedPrice('Large (14") Hand Tossed Pizza (cheese)');
  const cal = cartCalories('MeatZZa');
  const exCal = cartCalories('ExtravaganZZa');
  const m = specialty('MeatZZa');
  const x = specialty('ExtravaganZZa');

  const build = cheese + 5 * TOPPING_EST;
  const pepperoniMenu = cheese + TOPPING_EST;
  const twoDeals = CARRYOUT_DEAL * 2;
  const whole = wholeCaloriesBySize('MeatZZa');
  const sizes = item.sizes.map((s) => ({
    ...s,
    inches: DIAMETER[s.name],
    sq: area(DIAMETER[s.name]),
    whole: whole[s.name],
    perServing: s.name === 'Large' ? cal : m.sizeCal[s.name as 'Small' | 'Medium' | 'Extra Large'],
  }));

  const rounds: { round: string; left: string; right: string; note: string }[] = [
    { round: 'Price, large', left: usd(price), right: usd(exPrice), note: price === exPrice ? 'Same price in the cart' : 'Different prices' },
    { round: 'Paid toppings', left: '5', right: '9', note: 'MeatZZa has no vegetables' },
    { round: 'Calories a slice', left: String(cal), right: String(exCal), note: `${exCal - cal} apart, as printed in the cart` },
    { round: 'Slice weight', left: `${m.weight} g`, right: `${x.weight} g`, note: `ExtravaganZZa is ${x.weight - m.weight} g heavier` },
    { round: 'Sodium a slice', left: `${m.sodium} mg`, right: `${x.sodium} mg`, note: `${pctDv(m.sodium, DAILY_VALUE.sodium)}% and ${pctDv(x.sodium, DAILY_VALUE.sodium)}% of the daily value` },
    { round: 'Protein a slice', left: `${m.protein} g`, right: `${x.protein} g`, note: 'Within a gram' },
    { round: 'Fiber a slice', left: `${m.fiber} g`, right: `${x.fiber} g`, note: 'The vegetables add 1 g' },
  ];

  const faqs: Faq[] = [
    {
      question: `How much is a large MeatZZa at ${BRAND.name}?`,
      answer: `${usd(price)} before tax for a large hand tossed MeatZZa, copied from the carryout cart of ${PRICE_SOURCE.store} on ${checkedOn}. The ExtravaganZZa was also ${usd(exPrice)}.`,
    },
    {
      question: 'What meats are on the MeatZZa?',
      answer: 'Pepperoni, ham, Italian sausage and beef, with extra cheese, on the standard tomato sauce and mozzarella. There are no vegetables.',
    },
    {
      question: 'Should I get the MeatZZa or the ExtravaganZZa?',
      answer: `If you want the onions, green peppers, mushrooms and black olives, the ExtravaganZZa gives you them at no extra cost. If you would pick them off, the MeatZZa is the same meats and cheese with ${exCal - cal} fewer calories and ${x.sodium - m.sodium} mg less sodium a slice.`,
    },
    {
      question: 'How many calories are in a slice of MeatZZa?',
      answer: `The cart printed ${cal} for one eighth of a large hand tossed MeatZZa, which makes ${(cal * 8).toLocaleString('en-US')} for the whole pizza. ${BRAND.name} ${GUIDE_DATE} nutrition guide lists ${m.guideCalories}.`,
    },
    {
      question: 'Is the MeatZZa cheaper than building it yourself?',
      answer: `Only a little, by our estimate. A cheese pizza (${usd(cheese)}) plus four meats and extra cheese at about ${usd(TOPPING_EST)} each comes to about ${usd(build)}, so the MeatZZa saves about ${usd(build - price)}. The ExtravaganZZa saves far more because it has nine toppings for the same price.`,
    },
    {
      question: 'How much is a medium MeatZZa?',
      answer: `About ${usd(item.sizes.find((z) => z.name === 'Medium')?.price ?? 0)} by our estimate; only the large was checked, at ${usd(price)}. In the ${GUIDE_DATE} nutrition guide a medium hand tossed MeatZZa comes to ${wholeCaloriesBySize('MeatZZa').Medium.toLocaleString('en-US')} calories for the whole pizza.`,
    },
    {
      question: 'How do I make a MeatZZa lighter?',
      answer: `The meats stay, so change the base. By our sums from the ${GUIDE_DATE} nutrition guide, Crunchy Thin brings a slice from ${cal} to about ${cal - 75} calories and light cheese to about ${cal - 95}, which is ${(95 * 8).toLocaleString('en-US')} fewer over the whole pizza.`,
    },
    {
      question: 'Does the MeatZZa contain milk or gluten?',
      answer: 'Both. The guide marks it for milk, soy and wheat, and wheat contains gluten. None of its four meats adds a mark of its own; egg, fish, nuts and sesame are not marked.',
    },
    {
      question: 'Which meat adds the most calories?',
      answer: `Italian sausage, in the ${GUIDE_DATE} nutrition guide: ${MEATS[0].cal} calories as a single topping on an eighth of a large. Beef adds ${MEATS[1].cal}, pepperoni ${MEATS[2].cal} and ham ${MEATS[3].cal}.`,
    },
  ];

  return (
    <PageShell
      item={item}
      h1={`${BRAND.name} MeatZZa Price and How It Compares`}
      description={`A large ${BRAND.name} MeatZZa was ${usd(price)}, the same as the ExtravaganZZa. A side-by-side comparison from cart and nutrition guide figures.`}
      published={PUBLISHED}
      updated={UPDATED}
      faqs={faqs}
    >
      {/* Hero: versus layout */}
      <header className={`${GRAY} border-b border-[#E5E7EB] px-4 pb-14 pt-10 sm:pt-12`}>
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-brand">Head to head</p>
          <h1 className={`mt-3 text-[2.1rem] font-extrabold uppercase leading-[1.08] ${INK} sm:text-[2.9rem]`}>
            {BRAND.name} MeatZZa Price and How It Compares
          </h1>
          <p className={`mx-auto mt-5 max-w-2xl text-[17px] leading-[1.75] ${BODY}`}>
            A large MeatZZa was {usd(price)} before tax at the {BRAND.name} we checked in Columbus, Ohio, the same as the
            ExtravaganZZa. Both carry the same four meats and extra cheese. Here is what the four missing vegetables
            change.
          </p>
          <div className="mt-6 flex justify-center">
            <Byline updated={UPDATED} />
          </div>
        </div>
        <div className="relative mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-3 sm:gap-6">
          {[
            { name: 'MeatZZa', price, cal, tops: '4 meats + extra cheese', me: true },
            { name: 'ExtravaganZZa', price: exPrice, cal: exCal, tops: '4 meats, 4 vegetables + extra cheese', me: false },
          ].map((c) => (
            <div key={c.name} className={`${WHITE} p-4 text-center sm:p-6 ${c.me ? 'border-2 border-navy' : EDGE}`}>
              <p className={`text-[15px] font-extrabold sm:text-[18px] ${INK}`}>{c.name}</p>
              <p className={`mt-2 text-[1.7rem] font-extrabold tabular-nums leading-none sm:text-[2.2rem] ${c.me ? 'text-navy-dark' : INK}`}>
                {usd(c.price)}
              </p>
              <p className={`mt-1 text-[12px] font-semibold ${MUTED}`}>Large, checked</p>
              <p className={`mt-3 border-t border-[#E5E7EB] pt-3 text-[13px] leading-snug ${SOFT}`}>{c.tops}</p>
              <p className={`mt-1 text-[13px] font-bold ${INK}`}>{c.cal} cal a slice</p>
            </div>
          ))}
          <span
            className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-brand text-[14px] font-extrabold text-white ring-4 ring-[#F9FAFB] sm:h-14 sm:w-14 sm:text-[16px]"
            aria-hidden="true"
          >
            VS
          </span>
        </div>
      </header>

      {/* Scoreboard */}
      <section aria-labelledby="rounds" className={`${WHITE} ${BAND}`}>
        <SectionHead
          id="rounds"
          title="Round by round"
          sub={`Prices and calories from the cart. Weight, sodium, protein and fiber from the ${GUIDE_DATE} nutrition guide, per eighth of a large.`}
        />
        <div className={`mx-auto mt-10 max-w-3xl ${EDGE}`}>
          <div className={`grid grid-cols-[1fr_1.3fr_1fr] ${GRAY} border-b border-[#E5E7EB] text-[12.5px] font-bold uppercase tracking-[0.08em] ${MUTED}`}>
            <span className="px-3 py-3 text-center text-navy-dark sm:px-4">MeatZZa</span>
            <span className="px-3 py-3 text-center sm:px-4">Round</span>
            <span className="px-3 py-3 text-center sm:px-4">ExtravaganZZa</span>
          </div>
          <ol className="divide-y divide-[#E5E7EB]">
            {rounds.map((r, i) => (
              <li key={r.round} className="grid grid-cols-[1fr_1.3fr_1fr] items-center">
                <span className={`px-3 py-4 text-center text-[1.15rem] font-extrabold tabular-nums sm:px-4 sm:text-[1.35rem] ${INK}`}>{r.left}</span>
                <span className="border-x border-[#E5E7EB] px-3 py-4 text-center sm:px-4">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.1em] text-brand">Round {i + 1}</span>
                  <span className={`mt-0.5 block text-[14px] font-bold leading-snug ${INK}`}>{r.round}</span>
                  <span className={`mt-1 block text-[12.5px] leading-snug ${MUTED}`}>{r.note}</span>
                </span>
                <span className={`px-3 py-4 text-center text-[1.15rem] font-extrabold tabular-nums sm:px-4 sm:text-[1.35rem] ${INK}`}>{r.right}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className={`mx-auto mt-8 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            The two pizzas are closer than their topping lists suggest. The four vegetables add {x.weight - m.weight} g to
            each slice but only {exCal - cal} calories in the cart figures, because onions, green peppers and mushrooms
            are light. The ExtravaganZZa also comes out {x.sodium - m.sodium} mg higher in sodium.
          </p>
          <p>
            So the choice is about taste, not money: the price is the same and the nutrition is close. If you like the
            vegetables, the{' '}
            <Link href="/menus-prices/extravaganzza" className={LINK}>
              ExtravaganZZa
            </Link>{' '}
            gives you four more toppings for nothing.
          </p>
        </div>
      </section>

      {/* Meat by meat */}
      <section aria-labelledby="meats" className={`${GRAY} ${BAND}`}>
        <SectionHead
          id="meats"
          title="Meat by meat"
          sub="What each meat adds as a single topping on an eighth of a large, from the same guide."
        />
        <div className="mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-3 lg:grid-cols-5">
          {MEATS.map((meat) => (
            <div key={meat.name} className={`${EDGE} ${WHITE} p-5`}>
              <p className={`text-[15px] font-extrabold ${INK}`}>{meat.name}</p>
              <p className="mt-3 text-[2rem] font-extrabold leading-none tabular-nums text-brand">{meat.cal}</p>
              <p className={`text-[12.5px] ${MUTED}`}>calories</p>
              <dl className={`mt-3 space-y-1 border-t border-[#E5E7EB] pt-3 text-[13px] ${SOFT}`}>
                <div className="flex justify-between"><dt>Weight</dt><dd className="font-bold tabular-nums">{meat.grams} g</dd></div>
                <div className="flex justify-between"><dt>Sodium</dt><dd className="font-bold tabular-nums">{meat.sodium} mg</dd></div>
                <div className="flex justify-between"><dt>Protein</dt><dd className="font-bold tabular-nums">{meat.protein} g</dd></div>
              </dl>
            </div>
          ))}
          <div className={`col-span-2 border-2 border-dashed border-[#D1D5DB] ${WHITE} p-5 lg:col-span-1`}>
            <p className={`text-[15px] font-extrabold ${INK}`}>Extra cheese</p>
            <p className="mt-3 text-[2rem] font-extrabold leading-none tabular-nums text-navy-dark">+{EXTRA_CHEESE.cal}</p>
            <p className={`text-[12.5px] ${MUTED}`}>calories over regular cheese</p>
            <p className={`mt-3 border-t border-[#E5E7EB] pt-3 text-[13px] leading-snug ${SOFT}`}>
              {EXTRA_CHEESE.grams} g more cheese than the regular portion on a pizza with toppings.
            </p>
          </div>
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          Sausage and beef carry most of the weight and calories; ham is the lightest meat at {MEATS[3].cal}{" "}calories but
          ties pepperoni for sodium. These are single-topping portions. Added to a base, all four would come to more than
          the MeatZZa slice itself, which fits the guide’s note that more toppings change the figures. Read them as a
          ranking, not a recipe.
        </p>
      </section>

      {/* Sizes as cards */}
      <section aria-labelledby="sizes" className={`${WHITE} ${BAND}`}>
        <SectionHead
          id="sizes"
          title="MeatZZa price by size"
          sub="Only the large price was checked. Calories are for the whole pizza, hand tossed."
        />
        <div className="mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-3 lg:grid-cols-4">
          {sizes.map((s) => (
            <div key={s.name} className={`p-5 ${s.verified ? 'border-2 border-navy bg-navy-soft/40' : `${EDGE} ${GRAY}`}`}>
              <p className={`text-[13px] font-bold uppercase tracking-[0.08em] ${MUTED}`}>{s.name}</p>
              <p className={`text-[14px] ${SOFT}`}>
                {s.inches} inch, {Math.round(s.sq)} sq in
              </p>
              <p className={`mt-3 text-[1.8rem] font-extrabold leading-none tabular-nums ${INK}`}>{usd(s.price)}</p>
              <p className={`mt-1 text-[12px] font-semibold ${s.verified ? 'text-navy-dark' : MUTED}`}>
                {s.verified ? `Checked, ${checkedOn}` : 'Our estimate'}
              </p>
              <dl className={`mt-4 space-y-1 border-t border-[#E5E7EB] pt-3 text-[13px] ${SOFT}`}>
                <div className="flex justify-between gap-2">
                  <dt>Whole</dt>
                  <dd className={`font-bold tabular-nums ${INK}`}>{s.whole.toLocaleString('en-US')} cal</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>Serving</dt>
                  <dd className="font-bold tabular-nums">
                    {s.perServing} <span className="font-normal">(1/{SERVINGS[s.name]})</span>
                  </dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
        <div className={`mx-auto mt-8 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            A large is eight slices, enough for four people at two slices each or two to three at three. A medium is
            about {Math.round((sizes[1].sq / sizes[2].sq) * 100)}% of a large by area and, at about{' '}
            {sizes[1].whole.toLocaleString('en-US')} calories, about {Math.round((sizes[1].whole / sizes[2].whole) * 100)}% of
            its calories, so the calories scale with the size.
          </p>
          <p className={`text-[14px] ${MUTED}`}>
            Large calories are the cart figure; the others are the {GUIDE_DATE}{' '}guide’s serving times the servings
            in a pizza (the guide counts a medium in fifths). Our extra large price is for New York Style, while the
            guide’s extra large is hand tossed, and we have not checked prices on other crusts.
          </p>
        </div>
      </section>

      {/* Groups and deals */}
      <Photo
        src="/images/menu/meat-lovers-pizza.jpg"
        alt="Meat pizza loaded with pepperoni and sausage on a dark serving tray"
        title="2,880 calories in the box"
        layout="right"
        tone="white"
      >
        Eight slices at 360 calories each. At three slices a person a large MeatZZa feeds two adults with two slices left over, and that meal is 1,080 calories before a dip or a drink.
      </Photo>

      <section aria-labelledby="groups" className={`${GRAY} ${BAND}`}>
        <SectionHead id="groups" title="MeatZZa or two pepperoni pizzas?" sub="For a group, the cheaper pizzas can beat one loaded one." />
        <div className="mx-auto mt-10 grid max-w-3xl gap-4 sm:grid-cols-2">
          <div className={`${EDGE} border-t-4 border-t-navy p-6`}>
            <p className={`text-[13px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>One MeatZZa</p>
            <p className={`mt-2 text-[2rem] font-extrabold tabular-nums ${INK}`}>{usd(price)}</p>
            <ul className={`mt-3 space-y-1.5 text-[14.5px] ${BODY}`}>
              <li>8 slices, {usd(price / 8)} a slice</li>
              <li>{(cal * 8).toLocaleString('en-US')} calories in all</li>
              <li>Four meats and extra cheese</li>
            </ul>
            <p className="mt-3 text-[12.5px] font-semibold text-navy-dark">Checked price</p>
          </div>
          <div className={`${EDGE} border-t-4 border-t-brand p-6`}>
            <p className={`text-[13px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>Two pepperoni, carryout deal</p>
            <p className={`mt-2 text-[2rem] font-extrabold tabular-nums ${INK}`}>{usd(twoDeals)}</p>
            <ul className={`mt-3 space-y-1.5 text-[14.5px] ${BODY}`}>
              <li>16 slices, {usd(twoDeals / 16)} a slice</li>
              <li>About {(PEPPERONI_SLICE * 16).toLocaleString('en-US')} calories in all</li>
              <li>One meat</li>
            </ul>
            <p className="mt-3 text-[12.5px] font-semibold text-brand-dark">Reported deal, {usd(CARRYOUT_DEAL)} each</p>
          </div>
        </div>
        <div className={`mx-auto mt-8 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            If the carryout deal runs at your store, two large pepperoni pizzas cost {usd(price - twoDeals)} less than one
            MeatZZa and give you twice the slices. At menu price the picture changes: a large pepperoni is about{' '}
            {usd(pepperoniMenu)} by our estimate, so the MeatZZa costs about {usd(price - pepperoniMenu)} more for ham,
            sausage, beef and extra cheese.
          </p>
          <p>
            The pepperoni calorie figure is from our{' '}
            <Link href="/menus-prices/pepperoni-pizza" className={LINK}>
              pepperoni pizza page
            </Link>
            , and the deal is reported, not tested. Check it on our{' '}
            <Link href="/coupons" className={LINK}>
              deals page
            </Link>{' '}
            before you plan around it.
          </p>
        </div>
      </section>

      <LighterSwaps
        head={<SectionHead id="lighter" title="A lighter MeatZZa" sub="The meats stay; the crust and cheese change. Calories per eighth of a large." />}
        name="MeatZZa"
        sliceCal={cal}
        variant="table"
        tone="white"
      >
        <p>
          The MeatZZa’s calories sit in the meat and the extra cheese, which these switches leave alone. What they
          change is the base: thin crust takes about 75 off each slice, leaving about {cal - 75}, and light cheese takes
          another 20, for about {cal - 95}. Across eight slices that is {(95 * 8).toLocaleString('en-US')} calories, a
          little more than two slices of the original.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          Our sums from the guide’s crust and cheese rows; the guide prints no thin crust MeatZZa figure, and we have
          not priced the changes.
        </p>
      </LighterSwaps>

      <AllergenFacts
        head={<SectionHead id="allergens" title="Allergens in the MeatZZa" />}
        variant="chips"
        tone="gray"
      >
        <p>
          Milk, soy and wheat are the three columns the guide marks for the MeatZZa, as it does for the ExtravaganZZa and
          the other specialty pizzas in its table. The four meats add none of their own. Gluten comes with the wheat.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          Recipes and suppliers vary and the kitchen is shared, so with a serious allergy check the current official
          information and talk to the store first.
        </p>
      </AllergenFacts>

      <RewardsMath
        head={<SectionHead id="rewards" title="Rewards on a MeatZZa order" />}
        name="MeatZZa"
        price={price}
        variant="cards"
        tone="white"
      >
        <p>
          A MeatZZa earns the same reported 10 points as any order of $5 or more, about {rewardPct(price)}% of its price
          in future pizza. If you are choosing between one MeatZZa and two carryout-deal pepperonis for a group, each is
          one order and earns the same points, so rewards do not change which is cheaper.
        </p>
      </RewardsMath>

      {/* FAQ as a timeline */}
      <section aria-labelledby="faq" className={`${GRAY} ${BAND}`}>
        <SectionHead id="faq" title="MeatZZa questions" />
        <ol className="relative mx-auto mt-10 max-w-2xl border-l-2 border-navy pl-7">
          {faqs.map((f) => (
            <li key={f.question} className="relative pb-8 last:pb-0">
              <span className="absolute -left-[2.15rem] top-1 h-4 w-4 rounded-full border-4 border-[#F9FAFB] bg-brand" aria-hidden="true" />
              <h3 className={`text-[17px] font-bold leading-snug ${INK}`}>{f.question}</h3>
              <p className={`mt-2 text-[15px] leading-[1.75] ${BODY}`}>{f.answer}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Sources in three columns */}
      <section aria-labelledby="sources" className={`${WHITE} ${BAND}`}>
        <SectionHead id="sources" title="Where the numbers come from" />
        <div className="mx-auto mt-9 grid max-w-4xl gap-3 md:grid-cols-3">
          {[
            {
              head: 'Checked',
              tone: 'border-t-navy',
              lines: [
                `MeatZZa and ExtravaganZZa, ${usd(price)} each`,
                `${cal} and ${exCal} calories a slice`,
                `Large cheese pizza, ${usd(cheese)}`,
                `Carryout cart, ${checkedOn}`,
              ],
            },
            {
              head: 'Published',
              tone: 'border-t-navy',
              lines: [
                `${BRAND.name} Nutrition Guide, ${GUIDE_DATE}`,
                'Slice weight, sodium, protein, fiber',
                'Single-topping meat figures',
                `Pepperoni slice, ${PEPPERONI_SLICE} calories`,
                'Daily values from the FDA',
              ],
            },
            {
              head: 'Estimate or reported',
              tone: 'border-t-brand',
              lines: [
                `Topping charge, about ${usd(TOPPING_EST)}`,
                `Pepperoni at menu price, about ${usd(pepperoniMenu)}`,
                `Carryout deal, ${usd(CARRYOUT_DEAL)} (reported)`,
              ],
            },
          ].map((c) => (
            <div key={c.head} className={`${EDGE} border-t-4 ${c.tone} ${GRAY} p-5`}>
              <p className={`text-[15px] font-extrabold ${INK}`}>{c.head}</p>
              <ul className={`mt-3 space-y-1.5 text-[14px] leading-snug ${SOFT}`}>
                {c.lines.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* CTA: verdict */}
      <section className={`${WHITE} px-4 pt-14`}>
        <div className={`mx-auto max-w-3xl ${WHITE} border-2 border-navy p-6 sm:p-8`}>
          <p className="text-[12.5px] font-bold uppercase tracking-[0.12em] text-brand">The short version</p>
          <p className={`mt-2 text-[1.3rem] font-extrabold leading-snug ${INK}`}>
            Same price, close nutrition. Pick the MeatZZa if you do not want vegetables, the ExtravaganZZa if you do.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/menus-prices/extravaganzza"
              className="inline-flex items-center gap-2 bg-navy-dark px-5 py-3 text-[15px] font-bold text-white transition hover:bg-navy"
            >
              ExtravaganZZa page
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/coupons"
              className={`inline-flex items-center gap-2 ${EDGE} bg-white px-5 py-3 text-[15px] font-bold ${INK} transition hover:border-brand`}
            >
              Current deals
            </Link>
          </div>
        </div>
      </section>

      <MoreLinks
        links={[
          { href: '/menus-prices/extravaganzza', label: 'ExtravaganZZa' },
          { href: '/menus-prices/pepperoni-pizza', label: 'Pepperoni pizza' },
          { href: '/menus-prices/philly-cheese-steak-pizza', label: 'Philly Cheese Steak' },
          { href: '/menus-prices/hand-tossed-build-your-own', label: 'Build your own' },
        ]}
      />
    </PageShell>
  );
}
