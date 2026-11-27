import type React from 'react';
import { Check, Minus } from 'lucide-react';
import { BAND, BODY, EDGE, GRAY, INK, MUTED, SOFT, WHITE, aUsd, usd } from './ui';

/*
 * Data visuals shared by the hand-built menu pages. Each page passes its own
 * heading and its own prose as children, so no paragraph repeats across pages;
 * only the chart or table is shared, in one of three looks.
 *
 * Sources:
 * - Swaps: Domino's Nutrition Guide (September 2025), large hand tossed rows:
 *   crust 160 + garlic oil 15 against Crunchy Thin crust 100 (no garlic oil);
 *   regular cheese against light cheese is 70 vs 50 on a pizza with toppings
 *   and 100 vs 80 on a cheese-only pizza. Our arithmetic, per eighth.
 * - Allergens: the same guide's product allergen table (egg, fish, milk, soy,
 *   wheat, nuts, sesame columns).
 * - Rewards: reported program terms, as on our rewards page.
 */

export const THIN_SAVES = 160 + 15 - 100;
export const LIGHT_CHEESE_SAVES = 20;
export const REWARD_VALUE_EST = 14.99; // medium two-topping, our estimate
export const ORDERS_PER_REWARD = 6;
export const REWARD_PER_ORDER = REWARD_VALUE_EST / ORDERS_PER_REWARD;
export const rewardPct = (price: number) => Math.round((REWARD_PER_ORDER / price) * 100);

type Tone = 'white' | 'gray';
const band = (t: Tone) => (t === 'gray' ? GRAY : WHITE);
const card = (t: Tone) => (t === 'gray' ? WHITE : GRAY);

function Prose({ children }: { children: React.ReactNode }) {
  return <div className={`mx-auto mt-6 max-w-3xl space-y-3 text-[16px] leading-[1.75] ${BODY}`}>{children}</div>;
}

export function lighterRows(sliceCal: number) {
  return [
    { label: 'As ordered, hand tossed', cal: sliceCal },
    { label: 'Crunchy Thin crust', cal: sliceCal - THIN_SAVES },
    { label: 'Light cheese', cal: sliceCal - LIGHT_CHEESE_SAVES },
    { label: 'Thin crust and light cheese', cal: sliceCal - THIN_SAVES - LIGHT_CHEESE_SAVES },
  ];
}

/** Calories a large slice loses with thin crust and light cheese. */
export function LighterSwaps({
  head,
  name,
  sliceCal,
  baseNote = 'cart figure',
  variant,
  tone,
  children,
}: {
  head: React.ReactNode;
  name: string;
  sliceCal: number;
  baseNote?: string;
  variant: 'table' | 'cards' | 'steps';
  tone: Tone;
  children: React.ReactNode;
}) {
  const rows = lighterRows(sliceCal);
  return (
    <section className={`${band(tone)} ${BAND}`}>
      {head}
      {variant === 'table' ? (
        <div className={`mx-auto mt-9 max-w-3xl overflow-hidden ${EDGE} ${card(tone)}`}>
          <table className="w-full text-left text-[14.5px] sm:text-[15px]">
            <thead className={`text-[12px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-4 py-3 sm:px-5">Large {name}</th>
                <th scope="col" className="px-4 py-3 text-right sm:px-5">A slice</th>
                <th scope="col" className="px-4 py-3 text-right sm:px-5">Whole pizza</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] tabular-nums ${BODY}`}>
              {rows.map((r, i) => (
                <tr key={r.label} className={i === 3 ? 'bg-navy-soft/60' : ''}>
                  <th scope="row" className={`px-4 py-3 font-semibold sm:px-5 ${INK}`}>{r.label}</th>
                  <td className={`px-4 py-3 text-right font-bold sm:px-5 ${INK}`}>{i === 0 ? r.cal : `about ${r.cal}`}</td>
                  <td className="px-4 py-3 text-right sm:px-5">{(r.cal * 8).toLocaleString('en-US')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : variant === 'cards' ? (
        <div className="mx-auto mt-9 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
          {rows.map((r, i) => (
            <div key={r.label} className={`${EDGE} ${i === 3 ? 'border-navy bg-navy-soft/60' : card(tone)} p-4 text-center`}>
              <p className={`text-[12.5px] font-semibold leading-snug ${SOFT}`}>{r.label}</p>
              <p className={`mt-2 text-[1.7rem] font-extrabold tabular-nums leading-none ${i === 3 ? 'text-navy-dark' : INK}`}>{r.cal}</p>
              <p className={`mt-1 text-[12px] ${MUTED}`}>{i === 0 ? baseNote : 'our calculation'}</p>
            </div>
          ))}
        </div>
      ) : (
        <ol className="mx-auto mt-9 max-w-3xl space-y-3">
          {rows.map((r, i) => (
            <li key={r.label} className={`flex items-center justify-between gap-4 ${EDGE} ${card(tone)} px-5 py-4`}>
              <span className="flex items-center gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy text-[13px] font-bold text-white">{i + 1}</span>
                <span className={`text-[15px] font-semibold ${INK}`}>{r.label}</span>
              </span>
              <span className={`shrink-0 text-[1.15rem] font-extrabold tabular-nums ${INK}`}>
                {r.cal} <span className={`text-[12.5px] font-normal ${MUTED}`}>cal</span>
              </span>
            </li>
          ))}
        </ol>
      )}
      <Prose>{children}</Prose>
    </section>
  );
}

const ALL_ALLERGENS = ['Egg', 'Fish', 'Milk', 'Soy', 'Wheat', 'Nuts', 'Sesame'];

/** What the guide's allergen table marks for an item. */
export function AllergenFacts({
  head,
  contains = ['Milk', 'Soy', 'Wheat'],
  variant,
  tone,
  children,
}: {
  head: React.ReactNode;
  contains?: string[];
  variant: 'grid' | 'chips' | 'list';
  tone: Tone;
  children: React.ReactNode;
}) {
  const not = ALL_ALLERGENS.filter((a) => !contains.includes(a));
  return (
    <section className={`${band(tone)} ${BAND}`}>
      {head}
      {variant === 'grid' ? (
        <ul className="mx-auto mt-9 grid max-w-3xl grid-cols-4 gap-2 sm:grid-cols-7">
          {ALL_ALLERGENS.map((a) => {
            const yes = contains.includes(a);
            return (
              <li key={a} className={`${EDGE} ${yes ? 'border-navy bg-navy-soft' : card(tone)} px-2 py-3 text-center`}>
                {yes ? (
                  <Check className="mx-auto h-5 w-5 text-navy-dark" aria-hidden="true" />
                ) : (
                  <Minus className="mx-auto h-5 w-5 text-[#9CA3AF]" aria-hidden="true" />
                )}
                <p className={`mt-1 text-[13px] font-bold ${yes ? INK : MUTED}`}>{a}</p>
                <p className="sr-only">{yes ? 'marked' : 'not marked'}</p>
              </li>
            );
          })}
        </ul>
      ) : variant === 'chips' ? (
        <div className={`mx-auto mt-9 max-w-3xl ${EDGE} ${card(tone)} p-5`}>
          <p className={`text-[12.5px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>Marked in the guide</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {contains.map((a) => (
              <li key={a} className="rounded-full bg-brand px-3 py-1 text-[14px] font-bold text-white">{a}</li>
            ))}
          </ul>
          <p className={`mt-4 text-[12.5px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>Not marked</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {not.map((a) => (
              <li key={a} className={`rounded-full ${EDGE} px-3 py-1 text-[14px] font-semibold ${SOFT}`}>{a}</li>
            ))}
          </ul>
        </div>
      ) : (
        <dl className={`mx-auto mt-9 max-w-3xl divide-y divide-[#E5E7EB] ${EDGE} ${card(tone)}`}>
          {ALL_ALLERGENS.map((a) => (
            <div key={a} className="flex items-center justify-between px-5 py-2.5 text-[15px]">
              <dt className={`font-semibold ${INK}`}>{a}</dt>
              <dd className={contains.includes(a) ? 'font-bold text-brand-dark' : MUTED}>
                {contains.includes(a) ? 'Marked' : 'Not marked'}
              </dd>
            </div>
          ))}
        </dl>
      )}
      <Prose>{children}</Prose>
    </section>
  );
}

/** What Rewards points are worth against this item's price. */
export function RewardsMath({
  head,
  name,
  price,
  variant,
  tone,
  children,
}: {
  head: React.ReactNode;
  name: string;
  price: number;
  variant: 'bar' | 'cards' | 'line';
  tone: Tone;
  children: React.ReactNode;
}) {
  const pct = rewardPct(price);
  const big = 40;
  return (
    <section className={`${band(tone)} ${BAND}`}>
      {head}
      {variant === 'bar' ? (
        <div className={`mx-auto mt-9 max-w-3xl ${EDGE} ${card(tone)} p-5 sm:p-6`}>
          {[
            { label: `${name}, ${usd(price)}`, p: pct },
            { label: `A ${usd(big)} order`, p: rewardPct(big) },
          ].map((r) => (
            <div key={r.label} className="mb-4 last:mb-0">
              <div className="flex justify-between gap-3 text-[14.5px]">
                <span className={`font-semibold ${INK}`}>{r.label}</span>
                <span className={`shrink-0 font-bold tabular-nums ${INK}`}>about {r.p}% back</span>
              </div>
              <span className="mt-1.5 block h-3 bg-navy" style={{ width: `${Math.min(100, r.p * 2)}%` }} aria-hidden="true" />
            </div>
          ))}
        </div>
      ) : variant === 'cards' ? (
        <div className="mx-auto mt-9 grid max-w-3xl gap-3 sm:grid-cols-3">
          {[
            { k: 'Points per order', v: '10', n: 'signed in, $5 or more' },
            { k: 'Orders to a reward', v: String(ORDERS_PER_REWARD), n: 'free medium 2-topping' },
            { k: 'Value per order', v: `~${usd(REWARD_PER_ORDER)}`, n: `about ${pct}% of ${usd(price)}` },
          ].map((c) => (
            <div key={c.k} className={`${EDGE} ${card(tone)} p-5 text-center`}>
              <p className={`text-[12px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>{c.k}</p>
              <p className={`mt-1 text-[1.7rem] font-extrabold tabular-nums ${INK}`}>{c.v}</p>
              <p className={`text-[13px] ${SOFT}`}>{c.n}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className={`mx-auto mt-9 max-w-3xl border-l-4 border-navy ${card(tone)} px-5 py-4 text-[17px] font-bold ${INK}`}>
          10 points an order × {ORDERS_PER_REWARD} orders = a reward worth about {usd(REWARD_VALUE_EST)}, or about{' '}
          {usd(REWARD_PER_ORDER)} an order: {pct}% of {aUsd(price)} {name}.
        </p>
      )}
      <Prose>{children}</Prose>
    </section>
  );
}
