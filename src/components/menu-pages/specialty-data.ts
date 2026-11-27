import verified from '../../../data/verified-prices-2026-10-25.json';

/*
 * Large (14-inch) hand tossed specialty pizzas, one eighth of the pizza, from
 * Domino's Nutrition Guide, September 2025 (page 15, "Specialty Pizzas").
 * The guide lists the pizzas alphabetically; each row below was matched by its
 * position on the page. Only pizzas that also appear in the Columbus cart are
 * included, so every row has a checked price and a checked calorie figure.
 */

export const GUIDE_DATE = 'September 2025';

/** FDA daily values used for the % figures. */
export const DAILY_VALUE = { fat: 78, satFat: 20, cholesterol: 300, sodium: 2300, carbs: 275, fiber: 28, addedSugars: 50 };

export interface SpecialtyRow {
  slug: string | null;
  /** Name as the cart printed it. */
  cartName: string;
  /** Short name for charts. */
  short: string;
  weight: number;
  guideCalories: number;
  fat: number;
  satFat: number;
  cholesterol: number;
  sodium: number;
  carbs: number;
  fiber: number;
  sugars: number;
  addedSugars: number;
  protein: number;
  /** Calories per serving for the other sizes: small 1/4, medium 1/5, XL 1/8 (hand tossed). */
  sizeCal: { Small: number; Medium: number; 'Extra Large': number };
}

/** Servings per pizza as the guide states them. */
export const SERVINGS: Record<string, number> = { Small: 4, Medium: 5, Large: 8, 'Extra Large': 8 };

const ROWS: Omit<SpecialtyRow, 'slug'>[] = [
  { cartName: "The People's Pizza - Deluxe", short: 'Deluxe', weight: 135, guideCalories: 340, fat: 16, satFat: 7, cholesterol: 35, sodium: 680, carbs: 35, fiber: 1, sugars: 3, addedSugars: 1, protein: 13, sizeCal: { Small: 360, Medium: 390, 'Extra Large': 450 } },
  { cartName: 'ExtravaganZZa', short: 'ExtravaganZZa', weight: 153, guideCalories: 380, fat: 19, satFat: 8, cholesterol: 45, sodium: 900, carbs: 36, fiber: 2, sugars: 3, addedSugars: 1, protein: 16, sizeCal: { Small: 400, Medium: 440, 'Extra Large': 500 } },
  { cartName: 'Honolulu Hawaiian', short: 'Honolulu Hawaiian', weight: 132, guideCalories: 330, fat: 14, satFat: 6, cholesterol: 35, sodium: 760, carbs: 36, fiber: 1, sugars: 4, addedSugars: 2, protein: 14, sizeCal: { Small: 350, Medium: 380, 'Extra Large': 430 } },
  { cartName: 'MeatZZa', short: 'MeatZZa', weight: 133, guideCalories: 370, fat: 18, satFat: 8, cholesterol: 45, sodium: 850, carbs: 34, fiber: 1, sugars: 3, addedSugars: 1, protein: 15, sizeCal: { Small: 390, Medium: 420, 'Extra Large': 480 } },
  { cartName: 'Memphis BBQ Chicken', short: 'Memphis BBQ Chicken', weight: 128, guideCalories: 350, fat: 14, satFat: 7, cholesterol: 40, sodium: 680, carbs: 39, fiber: 1, sugars: 7, addedSugars: 6, protein: 15, sizeCal: { Small: 360, Medium: 410, 'Extra Large': 460 } },
  { cartName: 'Pacific Veggie', short: 'Pacific Veggie', weight: 131, guideCalories: 310, fat: 13, satFat: 6, cholesterol: 30, sodium: 630, carbs: 35, fiber: 1, sugars: 3, addedSugars: 1, protein: 12, sizeCal: { Small: 330, Medium: 360, 'Extra Large': 400 } },
  { cartName: 'Philly Cheese Steak', short: 'Philly Cheese Steak', weight: 118, guideCalories: 310, fat: 13, satFat: 7, cholesterol: 35, sodium: 720, carbs: 33, fiber: 1, sugars: 3, addedSugars: 1, protein: 13, sizeCal: { Small: 340, Medium: 370, 'Extra Large': 400 } },
  { cartName: 'Spinach & Feta', short: 'Spinach & Feta', weight: 115, guideCalories: 320, fat: 15, satFat: 8, cholesterol: 40, sodium: 610, carbs: 33, fiber: 1, sugars: 2, addedSugars: 1, protein: 13, sizeCal: { Small: 340, Medium: 370, 'Extra Large': 420 } },
  { cartName: 'Wisconsin 6-Cheese Pizza', short: 'Wisconsin 6-Cheese', weight: 122, guideCalories: 330, fat: 15, satFat: 7, cholesterol: 35, sodium: 670, carbs: 35, fiber: 1, sugars: 3, addedSugars: 1, protein: 14, sizeCal: { Small: 340, Medium: 390, 'Extra Large': 440 } },
];

const SLUGS: Record<string, string> = {
  ExtravaganZZa: 'extravaganzza',
  MeatZZa: 'meatzza',
  'Pacific Veggie': 'pacific-veggie',
  'Memphis BBQ Chicken': 'memphis-bbq-chicken',
  'Philly Cheese Steak': 'philly-cheese-steak-pizza',
};

export const SPECIALTIES: SpecialtyRow[] = ROWS.map((r) => ({ ...r, slug: SLUGS[r.cartName] ?? null }));

/** Calories per eighth as printed in the Columbus cart. */
export function cartCalories(cartName: string): number {
  const row = verified.items.find((x) => x.name === cartName);
  const n = parseInt(row?.calories ?? '', 10);
  if (!row || Number.isNaN(n)) throw new Error(`Missing cart calories: ${cartName}`);
  return n;
}

export function specialty(cartName: string): SpecialtyRow {
  const row = SPECIALTIES.find((r) => r.cartName === cartName);
  if (!row) throw new Error(`Missing specialty row: ${cartName}`);
  return row;
}

/** A large cheese slice from the same guide: crust, garlic oil, sauce, cheese. */
export const CHEESE_SLICE_WEIGHT = 61 + 1.8 + 21 + 37;

/** Whole-pizza calories by size: the cart figure for the large, guide servings for the rest. */
export function wholeCaloriesBySize(cartName: string): Record<string, number> {
  const r = specialty(cartName);
  return {
    Small: r.sizeCal.Small * SERVINGS.Small,
    Medium: r.sizeCal.Medium * SERVINGS.Medium,
    Large: cartCalories(cartName) * SERVINGS.Large,
    'Extra Large': r.sizeCal['Extra Large'] * SERVINGS['Extra Large'],
  };
}

export const pctDv = (value: number, dv: number) => Math.round((value / dv) * 100);
