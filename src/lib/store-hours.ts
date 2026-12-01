/**
 * Figures from our sample of posted Domino's store hours.
 *
 * src/data/store-hours.json holds the hours we read from randomly chosen store
 * pages on pizza.dominos.com, one entry per store, in minutes after midnight
 * (a close after midnight is stored as more than 1440). Everything on the hours
 * page is worked out here, so re-sampling the stores updates every figure.
 */
import data from '@/data/store-hours.json';

export const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
export type Day = (typeof DAYS)[number];
type Span = [number, number] | null;
type Store = { state: string; city: string; url: string; days: Record<Day, Span> };

export const SAMPLE = data as { checkedOn: string; source: string; pagesInSitemap: number; stores: Store[] };
export const STORES = SAMPLE.stores;
export const N = STORES.length;
export const STATE_COUNT = new Set(STORES.map((s) => s.state)).size;

const median = (xs: number[]) => {
  const v = [...xs].sort((a, b) => a - b);
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : Math.round((v[m - 1] + v[m]) / 2);
};
const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

/** 630 -> "10:30am", 1440 -> "midnight", 1500 -> "1am". */
export function clock(mins: number): string {
  const m = ((mins % 1440) + 1440) % 1440;
  if (m === 0) return 'midnight';
  if (m === 720) return 'noon';
  const h = Math.floor(m / 60);
  const mm = m % 60;
  const ap = h < 12 ? 'am' : 'pm';
  const h12 = h % 12 || 12;
  return mm ? `${h12}:${String(mm).padStart(2, '0')}${ap}` : `${h12}${ap}`;
}

const spans = (day: Day) => STORES.map((s) => s.days[day]).filter((x): x is [number, number] => Boolean(x));
const is24 = ([o, c]: [number, number]) => c - o >= 1439;

export const BY_DAY = DAYS.map((day) => {
  const v = spans(day).filter((x) => !is24(x));
  const closes = v.map(([, c]) => c);
  const opens = v.map(([o]) => o);
  return {
    day,
    label: day[0].toUpperCase() + day.slice(1),
    open: median(opens),
    close: median(closes),
    pastMidnight: pct(closes.filter((c) => c > 1440).length, closes.length),
    latest: Math.max(...closes),
    earliest: Math.min(...closes),
    closedAllDay: STORES.filter((s) => !s.days[day]).length,
  };
});
export const dayStats = (day: Day) => BY_DAY.find((d) => d.day === day)!;

/** Closing-time buckets for one day, as shares of stores open that day. */
export const BUCKETS = [
  { label: '10pm or earlier', test: (c: number) => c <= 1320 },
  { label: '11pm', test: (c: number) => c > 1320 && c <= 1380 },
  { label: 'Midnight', test: (c: number) => c > 1380 && c <= 1440 },
  { label: '1am', test: (c: number) => c > 1440 && c <= 1500 },
  { label: '2am or later', test: (c: number) => c > 1500 },
];
export function closeShares(day: Day) {
  const closes = spans(day).filter((x) => !is24(x)).map(([, c]) => c);
  return BUCKETS.map((b) => ({ label: b.label, pct: pct(closes.filter(b.test).length, closes.length) }));
}

const both = (a: Day, b: Day) =>
  STORES.filter((s) => s.days[a] && s.days[b]).map((s) => [s.days[a]![1], s.days[b]![1]] as const);

const monFri = both('monday', 'friday');
export const FRI_LATER = pct(monFri.filter(([m, f]) => f > m).length, monFri.length);
export const FRI_EXTRA = median(monFri.map(([m, f]) => f - m));
const wedThu = both('wednesday', 'thursday');
export const THU_LATER = pct(wedThu.filter(([w, t]) => t > w).length, wedThu.length);
const satSun = both('saturday', 'sunday');
export const SUN_EARLIER = pct(satSun.filter(([s, u]) => u < s).length, satSun.length);

const allOpens = DAYS.flatMap((d) => spans(d).filter((x) => !is24(x)).map(([o]) => o));
export const OPEN_MEDIAN = median(allOpens);
export const OPEN_AT_MEDIAN = pct(allOpens.filter((o) => o === OPEN_MEDIAN).length, allOpens.length);
export const OPEN_EARLIEST = Math.min(...allOpens);
/** The second most common opening time and its share. */
export const OPEN_SECOND = (() => {
  const counts = new Map<number, number>();
  for (const o of allOpens) counts.set(o, (counts.get(o) ?? 0) + 1);
  const [time, count] = [...counts].filter(([t]) => t !== OPEN_MEDIAN).sort((x, y) => y[1] - x[1])[0];
  return { time, pct: pct(count, allOpens.length) };
})();
export const SAME_OPEN_ALL_WEEK = pct(
  STORES.filter((s) => new Set(DAYS.map((d) => s.days[d]?.[0]).filter((x) => x !== undefined)).size === 1).length,
  N,
);
export const H24 = STORES.filter((s) => DAYS.some((d) => s.days[d] && is24(s.days[d]!))).length;

export const WEEKLY_HOURS = median(
  STORES.map((s) => DAYS.reduce((sum, d) => sum + (s.days[d] ? s.days[d]![1] - s.days[d]![0] : 0), 0) / 60),
);

/** Stores in the sample that close latest on Saturday and earliest on Monday. */
export const LATEST_SAT = [...STORES]
  .filter((s) => s.days.saturday)
  .sort((a, b) => b.days.saturday![1] - a.days.saturday![1])
  .slice(0, 6);
export const EARLIEST_MON = [...STORES]
  .filter((s) => s.days.monday)
  .sort((a, b) => a.days.monday![1] - b.days.monday![1])
  .slice(0, 6);
