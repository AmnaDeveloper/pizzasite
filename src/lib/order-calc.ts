/**
 * The arithmetic behind /calculator and /party-calculator. Pure functions, so
 * the worked examples on the page and the live tool can never disagree.
 *
 * `checked` prices were copied from the Columbus cart (PRICE_SOURCE). The rest
 * are our estimates and are labeled as such wherever they are shown.
 */
export type CalcItem = {
  id: string;
  name: string;
  group: 'Pizza' | 'Chicken' | 'Meals' | 'Sides and desserts' | 'Drinks and dips';
  price: number;
  checked: boolean;
  /** Price in Mix & Match, if the item is on its list. */
  mix?: number;
  /** Price on the carryout-only deal, if it qualifies. */
  carry?: number;
};

export const MIX = 6.99;
export const MIX_SPECIALTY = 9.99;
export const CARRY = 7.99;

export const CALC_ITEMS: CalcItem[] = [
  { id: 'lc', name: 'Large cheese pizza', group: 'Pizza', price: 13.99, checked: true, carry: CARRY },
  { id: 'l1', name: 'Large 1-topping pizza', group: 'Pizza', price: 15.49, checked: false, carry: CARRY },
  { id: 'ls', name: 'Large specialty pizza', group: 'Pizza', price: 19.99, checked: true },
  { id: 'm2', name: 'Medium 2-topping pizza', group: 'Pizza', price: 14.99, checked: false, mix: MIX },
  { id: 'ms', name: 'Medium specialty pizza', group: 'Pizza', price: 16.99, checked: false, mix: MIX_SPECIALTY },
  { id: 'wi', name: '8 wings', group: 'Chicken', price: 10.99, checked: true, carry: CARRY },
  { id: 'lo', name: 'Loaded Chicken', group: 'Chicken', price: 8.99, checked: true },
  { id: 'sa', name: 'Oven-baked sandwich', group: 'Meals', price: 8.99, checked: true, mix: MIX },
  { id: 'pa', name: 'Pasta or mac and cheese', group: 'Meals', price: 8.49, checked: true, mix: MIX },
  { id: 'sl', name: 'Classic Garden salad', group: 'Meals', price: 8.99, checked: true },
  { id: 'cb', name: 'Stuffed Cheesy Bread', group: 'Sides and desserts', price: 8.49, checked: true, mix: MIX },
  { id: 'bb', name: '16 Bread Bites', group: 'Sides and desserts', price: 5.99, checked: true },
  { id: 'ci', name: '16 Cinnamon Bread Bites', group: 'Sides and desserts', price: 5.99, checked: true },
  { id: 'la', name: 'Lava Cake Flight (3)', group: 'Sides and desserts', price: 9.99, checked: true },
  { id: 'so', name: '2-liter soda', group: 'Drinks and dips', price: 4.49, checked: true },
  { id: 'wa', name: 'Bottled water or Sweet Tea', group: 'Drinks and dips', price: 3.49, checked: true },
  { id: 'di', name: 'Dipping cup', group: 'Drinks and dips', price: 0.99, checked: true },
];

export type Basket = Record<string, number>;
export type Settings = {
  fee: number;
  /** Tip as a share of the food, with a floor in dollars. */
  tipRate: number;
  tipFloor: number;
  /** Sales tax on the food, as a share. */
  tax: number;
  /** Miles from home to the store, one way. */
  miles: number;
};
export const DEFAULTS: Settings = { fee: 5.99, tipRate: 0.15, tipFloor: 5, tax: 0.08, miles: 2 };
/** IRS business mileage rate for 2026, dollars a mile. */
export const MILE = 0.725;

const r2 = (n: number) => Math.round(n * 100) / 100;

export function menuTotal(b: Basket): number {
  return r2(CALC_ITEMS.reduce((s, i) => s + i.price * (b[i.id] ?? 0), 0));
}

/** Mix & Match needs two items on the list. */
function mixSaving(b: Basket): number {
  const on = CALC_ITEMS.filter((i) => i.mix !== undefined && (b[i.id] ?? 0) > 0);
  const count = on.reduce((s, i) => s + b[i.id], 0);
  return count >= 2 ? r2(on.reduce((s, i) => s + (i.price - i.mix!) * b[i.id], 0)) : 0;
}

function carrySaving(b: Basket): number {
  return r2(CALC_ITEMS.reduce((s, i) => s + (i.carry !== undefined ? (i.price - i.carry) * (b[i.id] ?? 0) : 0), 0));
}

export type Side = { deal: string; saving: number; food: number; tax: number; fee: number; tip: number; drive: number; total: number };

/** One deal per order: stores decide whether offers can be combined, so we never add two together. */
export function price(b: Basket, s: Settings): { menu: number; pickup: Side; delivery: Side; gap: number } {
  const menu = menuTotal(b);
  const mix = mixSaving(b);
  const carry = carrySaving(b);
  const best = carry >= mix ? { deal: 'Carryout deal', saving: carry } : { deal: 'Mix & Match', saving: mix };
  const make = (deal: string, saving: number, delivered: boolean): Side => {
    const food = r2(menu - saving);
    const tax = r2(food * s.tax);
    const fee = delivered && menu ? s.fee : 0;
    const tip = delivered && menu ? r2(Math.max(s.tipFloor, food * s.tipRate)) : 0;
    const drive = delivered || !menu ? 0 : r2(s.miles * 2 * MILE);
    return { deal: saving > 0 ? deal : 'No deal fits', saving, food, tax, fee, tip, drive, total: r2(food + tax + fee + tip + drive) };
  };
  const pickup = make(best.deal, best.saving, false);
  const delivery = make('Mix & Match', mix, true);
  return { menu, pickup, delivery, gap: r2(delivery.total - pickup.total) };
}

export const PRESETS: { name: string; basket: Basket }[] = [
  { name: 'One large 1-topping', basket: { l1: 1 } },
  { name: 'Two mediums', basket: { m2: 2 } },
  { name: 'Dinner for two', basket: { sa: 1, pa: 1, so: 1 } },
  { name: 'Family night', basket: { l1: 2, bb: 1, so: 1 } },
  { name: 'Game day', basket: { l1: 3, wi: 2, so: 2 } },
];

/* ── Party planning ─────────────────────────────────────────────────────── */
const LARGE_AREA = Math.PI * 49;
const MEDIUM_AREA = Math.PI * 36;
/** A slice of a medium, as a share of a slice of a large. */
export const MEDIUM_SLICE = MEDIUM_AREA / LARGE_AREA;
export const BOTTLE_OZ = 67.6;

export type Party = { adults: number; kids: number; slices: number; vegetarians: number; glasses: number };

export function party(p: Party) {
  const people = p.adults + p.kids;
  // Children at half an adult's slices, rounded up to a whole slice for the group.
  const need = Math.ceil(p.adults * p.slices + (p.kids * p.slices) / 2);
  const larges = Math.ceil(need / 8);
  const mediums = Math.ceil(need / (8 * MEDIUM_SLICE));
  const bottles = p.glasses ? Math.ceil((people * p.glasses * 12) / BOTTLE_OZ) : 0;
  const vegShare = people ? Math.min(1, p.vegetarians / people) : 0;
  const drinks = r2(bottles * 4.49);
  const plan = (food: number) => ({ food: r2(food), total: r2(food + drinks), each: people ? r2((food + drinks) / people) : 0 });
  return {
    people,
    need,
    larges,
    mediums,
    spare: larges * 8 - need,
    vegLarges: Math.min(larges, Math.ceil(larges * vegShare)),
    bottles,
    drinks,
    pickup: plan(larges * CARRY),
    // Mix & Match needs two items, so one medium alone is charged at the menu estimate.
    mixMatch: plan(mediums >= 2 ? mediums * MIX : mediums * 14.99),
    menu: plan(larges * 13.99),
  };
}
