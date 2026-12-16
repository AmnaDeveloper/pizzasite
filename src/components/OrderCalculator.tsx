'use client';

import { useState } from 'react';
import { CALC_ITEMS, DEFAULTS, PRESETS, price, type Basket, type CalcItem, type Side } from '@/lib/order-calc';

const usd = (n: number) => `$${n.toFixed(2)}`;
const GROUPS = [...new Set(CALC_ITEMS.map((i) => i.group))] as CalcItem['group'][];
const field = 'mt-1 w-full border border-[#D1D5DB] bg-white px-3 py-2 text-[16px] tabular-nums text-[#111827]';

function Result({ title, side, best, people }: { title: string; side: Side; best: boolean; people: number }) {
  const rows: [string, number][] = [
    ['Food', side.food],
    ['Tax', side.tax],
    ['Delivery fee', side.fee],
    ['Tip', side.tip],
    ['Driving there and back', side.drive],
  ];
  return (
    <div className={`border-2 bg-white p-5 ${best ? 'border-navy' : 'border-[#E5E7EB]'}`}>
      <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-[#4B5563]">{title}</p>
      <p className="mt-2 text-[2.3rem] font-extrabold leading-none tabular-nums text-[#111827]">{usd(side.total)}</p>
      <p className="mt-1 text-[13.5px] text-[#4B5563]">{people > 1 ? `${usd(side.total / people)} each` : 'in all'}</p>
      <dl className="mt-4 space-y-1.5 border-t border-[#E5E7EB] pt-4 text-[14.5px] text-[#374151]">
        {rows.filter(([, v]) => v > 0).map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3">
            <dt>{k}</dt>
            <dd className="tabular-nums">{usd(v)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-[14px] font-semibold text-navy-dark">
        {side.saving > 0 ? `${side.deal} takes off ${usd(side.saving)}` : side.deal}
      </p>
    </div>
  );
}

export default function OrderCalculator() {
  const [basket, setBasket] = useState<Basket>(PRESETS[3].basket);
  const [s, setS] = useState(DEFAULTS);
  const [people, setPeople] = useState(4);
  const out = price(basket, s);
  const count = Object.values(basket).reduce((a, b) => a + b, 0);
  const add = (id: string, by: number) =>
    setBasket((b) => ({ ...b, [id]: Math.min(20, Math.max(0, (b[id] ?? 0) + by)) }));
  const num = (v: string, max: number) => Math.min(max, Math.max(0, Number(v) || 0));

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Start from an example order">
        {PRESETS.map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => setBasket(p.basket)}
            className="border border-navy bg-white px-3.5 py-2 text-[14px] font-semibold text-navy-dark transition hover:bg-navy-soft"
          >
            {p.name}
          </button>
        ))}
        <button type="button" onClick={() => setBasket({})} className="px-3.5 py-2 text-[14px] font-semibold text-brand-dark underline">
          Clear
        </button>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:items-start">
        <div className="border border-[#E5E7EB] bg-white">
          {GROUPS.map((g) => (
            <fieldset key={g} className="border-b border-[#E5E7EB] p-4 last:border-b-0 sm:p-5">
              <legend className="float-left mb-2 w-full text-[13px] font-bold uppercase tracking-[0.1em] text-brand">{g}</legend>
              <ul className="clear-both divide-y divide-[#F3F4F6]">
                {CALC_ITEMS.filter((i) => i.group === g).map((i) => (
                  <li key={i.id} className="flex items-center justify-between gap-3 py-2">
                    <span className="text-[15px] leading-snug text-[#111827]">
                      {i.name}
                      <span className="block text-[13px] text-[#4B5563]">
                        {usd(i.price)}
                        {i.checked ? '' : ' est.'}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center">
                      <button type="button" onClick={() => add(i.id, -1)} disabled={!basket[i.id]} aria-label={`Remove one ${i.name}`} className="h-10 w-10 border border-[#D1D5DB] text-[18px] font-bold text-[#111827] disabled:opacity-40">
                        −
                      </button>
                      <output className="w-9 text-center text-[16px] font-bold tabular-nums text-[#111827]" aria-label={`${i.name} in the order`}>{basket[i.id] ?? 0}</output>
                      <button type="button" onClick={() => add(i.id, 1)} aria-label={`Add one ${i.name}`} className="h-10 w-10 border border-navy bg-navy-soft text-[18px] font-bold text-navy-dark">
                        +
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </fieldset>
          ))}
        </div>

        <div className="lg:sticky lg:top-28">
          <div aria-live="polite">
            <p className="bg-navy-dark p-5 text-[18px] font-bold leading-snug text-white">
              {!count
                ? 'Add something to see both totals.'
                : out.gap > 0
                  ? `Picking it up costs ${usd(out.gap)} less.`
                  : `Delivery costs ${usd(Math.abs(out.gap))} less at this distance.`}
              {count ? <span className="mt-1 block text-[14px] font-normal text-white/85">Same food at menu price, before tax: {usd(out.menu)}</span> : null}
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Result title="Pick it up" side={out.pickup} best={out.gap > 0} people={people} />
              <Result title="Have it delivered" side={out.delivery} best={out.gap <= 0} people={people} />
            </div>
          </div>

          <fieldset className="mt-6 border border-[#E5E7EB] bg-[#F9FAFB] p-5">
            <legend className="float-left w-full text-[15px] font-bold text-[#111827]">Use your store’s numbers</legend>
            <div className="clear-both grid grid-cols-2 gap-4 pt-3 text-[14px] text-[#374151]">
              <label>
                Delivery fee, $
                <input type="number" inputMode="decimal" step="0.01" min="0" max="20" defaultValue={DEFAULTS.fee} onChange={(e) => setS({ ...s, fee: num(e.target.value, 20) })} className={field} />
              </label>
              <label>
                Tip, % of food
                <input type="number" inputMode="numeric" min="0" max="50" defaultValue={DEFAULTS.tipRate * 100} onChange={(e) => setS({ ...s, tipRate: num(e.target.value, 50) / 100, tipFloor: Number(e.target.value) > 0 ? DEFAULTS.tipFloor : 0 })} className={field} />
              </label>
              <label>
                Sales tax, %
                <input type="number" inputMode="decimal" step="0.1" min="0" max="15" defaultValue={DEFAULTS.tax * 100} onChange={(e) => setS({ ...s, tax: num(e.target.value, 15) / 100 })} className={field} />
              </label>
              <label>
                Miles to the store
                <input type="number" inputMode="decimal" step="0.5" min="0" max="50" defaultValue={DEFAULTS.miles} onChange={(e) => setS({ ...s, miles: num(e.target.value, 50) })} className={field} />
              </label>
              <label className="col-span-2">
                People sharing
                <input type="number" inputMode="numeric" min="1" max="60" defaultValue={4} onChange={(e) => setPeople(Math.max(1, Math.round(num(e.target.value, 60))))} className={field} />
              </label>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-[#4B5563]">A tip never goes below $5 unless you set it to 0. Nothing you enter leaves your browser.</p>
          </fieldset>
        </div>
      </div>
    </div>
  );
}
