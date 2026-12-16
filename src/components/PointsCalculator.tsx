'use client';

import { useState } from 'react';

const PACE: { label: string; days: number; year: number }[] = [
  { label: 'Once a week', days: 7, year: 52 },
  { label: 'Every two weeks', days: 14, year: 26 },
  { label: 'Once a month', days: 30, year: 12 },
  { label: 'Every three months', days: 91, year: 4 },
  { label: 'Twice a year', days: 183, year: 2 },
];
const TIERS = [
  { points: 20, what: '16 Bread Bites' },
  { points: 40, what: 'Stuffed Cheesy Bread' },
  { points: 60, what: 'Medium 2-topping pizza' },
];

const wait = (days: number) => (days < 14 ? `${days} days` : days < 70 ? `${Math.round(days / 7)} weeks` : `${Math.round(days / 30.4)} months`);

/** Ten points an order, 180 days to expiry. `bites` is the checked price of the 20-point reward. */
export default function PointsCalculator({ bites }: { bites: number }) {
  const [points, setPoints] = useState(0);
  const [pace, setPace] = useState(2);
  const p = PACE[pace];
  const expires = p.days > 180;
  const rewards = Math.floor((p.year * 10) / 20);
  const field = 'mt-1.5 h-12 w-full border border-[#D1D5DB] bg-white px-3 text-[16px] text-[#111827]';

  return (
    <div className="mx-auto mt-10 grid max-w-4xl border border-[#E5E7EB] bg-[#F9FAFB] md:grid-cols-[1fr_1.4fr]">
      <div className="space-y-5 p-5 sm:p-7">
        <label className="block text-[14.5px] font-semibold text-[#111827]">
          Points you have now
          <select value={points} onChange={(e) => setPoints(Number(e.target.value))} className={field}>
            {[0, 10, 20, 30, 40, 50, 60].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </label>
        <label className="block text-[14.5px] font-semibold text-[#111827]">
          How often you order
          <select value={pace} onChange={(e) => setPace(Number(e.target.value))} className={field}>
            {PACE.map((x, i) => (
              <option key={x.label} value={i}>{x.label}</option>
            ))}
          </select>
        </label>
      </div>
      <div aria-live="polite" className="border-t border-[#E5E7EB] bg-white p-5 sm:p-7 md:border-l md:border-t-0">
        <ul className="divide-y divide-[#E5E7EB]">
          {TIERS.map((t) => {
            const orders = Math.max(0, Math.ceil((t.points - points) / 10));
            // With gaps longer than 180 days the balance is gone before the next order.
            const never = expires && t.points > Math.max(points, 10);
            return (
              <li key={t.points} className="flex items-center justify-between gap-4 py-3 first:pt-0">
                <span className="text-[15px] font-semibold text-[#111827]">
                  {t.what}
                  <span className="block text-[13px] font-normal text-[#4B5563]">{t.points} points</span>
                </span>
                <span className="text-right text-[15px] font-extrabold text-brand">
                  {orders === 0 ? 'Ready now' : never ? 'Points expire first' : `${orders} more order${orders === 1 ? '' : 's'}`}
                  {orders > 0 && !never ? <span className="block text-[13px] font-normal text-[#4B5563]">about {wait(orders * p.days)}</span> : null}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 border-t border-[#E5E7EB] pt-4 text-[14.5px] leading-relaxed text-[#374151]">
          {expires
            ? 'Two evenly spaced orders are more than 180 days apart, so the balance is wiped between them. A third order in the year, about every four months, keeps the points alive.'
            : `A year at this pace earns ${p.year * 10} points. Spent 20 at a time on Bread Bites, that is ${rewards} free side${rewards === 1 ? '' : 's'}, worth $${(rewards * bites).toFixed(2)} at the price we checked.`}
        </p>
      </div>
    </div>
  );
}
