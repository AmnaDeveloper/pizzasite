import type { ComponentType } from 'react';
import type { MenuItem } from '@/data/types';
import CheesePizzaPage from './CheesePizzaPage';
import PepperoniPizzaPage from './PepperoniPizzaPage';
import HandTossedPage from './HandTossedPage';
import ThinCrustPage from './ThinCrustPage';
import PanPizzaPage from './PanPizzaPage';
import ExtravaganzzaPage from './ExtravaganzzaPage';
import MeatzzaPage from './MeatzzaPage';
import PacificVeggiePage from './PacificVeggiePage';
import MemphisBbqPage from './MemphisBbqPage';
import PhillyPizzaPage from './PhillyPizzaPage';
import BreadBitesPage from './BreadBitesPage';
import StuffedCheesyBreadPage from './StuffedCheesyBreadPage';
import ChickenWingsPage from './ChickenWingsPage';
import LoadedChickenPage from './LoadedChickenPage';
import ChickenAlfredoPage from './ChickenAlfredoPage';
import SandwichesPage from './SandwichesPage';
import LavaCakePage from './LavaCakePage';
import CinnamonBreadBitesPage from './CinnamonBreadBitesPage';
import TwoLiterPage from './TwoLiterPage';
import BottledDrinksPage from './BottledDrinksPage';
import {
  BOTTLED_DRINKS_UPDATED,
  BREAD_BITES_UPDATED,
  CHEESE_PIZZA_UPDATED,
  CHICKEN_ALFREDO_UPDATED,
  CHICKEN_WINGS_UPDATED,
  CINNAMON_BITES_UPDATED,
  EXTRAVAGANZZA_UPDATED,
  HAND_TOSSED_UPDATED,
  LAVA_CAKE_UPDATED,
  LOADED_CHICKEN_UPDATED,
  MEATZZA_UPDATED,
  MEMPHIS_BBQ_UPDATED,
  PACIFIC_VEGGIE_UPDATED,
  PAN_UPDATED,
  PEPPERONI_UPDATED,
  PHILLY_PIZZA_UPDATED,
  SANDWICHES_UPDATED,
  STUFFED_CHEESY_BREAD_UPDATED,
  THIN_CRUST_UPDATED,
  TWO_LITER_UPDATED,
} from './dates';

/**
 * Menu items that have their own hand-built page. Each entry replaces the
 * shared item template for that slug, with its own layout, copy and metadata.
 */
export interface CustomMenuPage {
  Component: ComponentType<{ item: MenuItem }>;
  title: string;
  description: string;
  /** When this page's content last changed (sitemap and metadata). */
  updated: string;
  keywords: string[];
}

export const CUSTOM_MENU_PAGES: Record<string, CustomMenuPage> = {
  'classic-cheese-pizza': {
    Component: CheesePizzaPage,
    title: "Domino's Cheese Pizza Price: $13.99 Large",
    updated: CHEESE_PIZZA_UPDATED,
    description:
      "A large Domino's cheese pizza was $13.99 at the Columbus store we checked. Sizes, calories, and why it gives the most food per dollar of any large.",
    keywords: [
      'dominos cheese pizza price',
      'how much is a large cheese pizza at dominos',
      'dominos cheese pizza calories',
      'dominos plain cheese pizza',
    ],
  },
  'pepperoni-pizza': {
    Component: PepperoniPizzaPage,
    title: "Domino's Pepperoni Pizza Price and Deals",
    updated: PEPPERONI_UPDATED,
    description:
      "What a large Domino's pepperoni pizza costs at menu price and on the $7.99 carryout deal, price per slice, calories, and when MeatZZa is the better buy.",
    keywords: [
      'dominos pepperoni pizza price',
      'how much is a large pepperoni pizza at dominos',
      'dominos pepperoni pizza calories',
      'dominos 7.99 carryout deal pepperoni',
    ],
  },
  'hand-tossed-build-your-own': {
    Component: HandTossedPage,
    title: "Domino's Hand Tossed Pizza Price and Toppings",
    updated: HAND_TOSSED_UPDATED,
    description:
      "A large Domino's hand tossed pizza was $13.99 at the store we checked. What each topping adds, and when a specialty pizza costs less than a build.",
    keywords: [
      'dominos hand tossed pizza price',
      'dominos build your own pizza price',
      'dominos topping prices',
      'dominos large hand tossed pizza',
    ],
  },
  'thin-crust-build-your-own': {
    Component: ThinCrustPage,
    title: "Domino's Thin Crust Pizza: Calories and Price",
    updated: THIN_CRUST_UPDATED,
    description:
      "Domino's thin crust is 210 calories a slice in its nutrition guide, against 290 for hand tossed. Where the gap comes from, and what thin crust costs.",
    keywords: [
      'dominos thin crust pizza',
      'dominos thin crust calories',
      'dominos thin crust price',
      'dominos crunchy thin crust',
    ],
  },
  'pan-pizza-build-your-own': {
    Component: PanPizzaPage,
    title: "Domino's Pan Pizza Price, Size and Calories",
    updated: PAN_UPDATED,
    description:
      "Domino's Handmade Pan comes only as a 12-inch medium, about $13.49 by our estimate. Price and calories per square inch against the $13.99 large.",
    keywords: [
      'dominos pan pizza price',
      'dominos handmade pan pizza',
      'dominos pan pizza size',
      'dominos pan pizza calories',
    ],
  },
  extravaganzza: {
    Component: ExtravaganzzaPage,
    title: "Domino's ExtravaganZZa Price: $19.99, 9 Toppings",
    updated: EXTRAVAGANZZA_UPDATED,
    description:
      "A large Domino's ExtravaganZZa was $19.99 for nine toppings. What it would cost to build, and why it is the heaviest specialty slice by weight.",
    keywords: [
      'dominos extravaganzza price',
      'dominos extravaganzza toppings',
      'dominos extravaganzza calories',
      'how much is an extravaganzza pizza',
    ],
  },
  meatzza: {
    Component: MeatzzaPage,
    title: "Domino's MeatZZa Price, Meats and Calories",
    updated: MEATZZA_UPDATED,
    description:
      "A large Domino's MeatZZa was $19.99, the same as the ExtravaganZZa. Round by round: toppings, calories, weight and sodium, and what each meat adds.",
    keywords: [
      'dominos meatzza price',
      'dominos meatzza vs extravaganzza',
      'dominos meatzza calories',
      'dominos meat pizza',
    ],
  },
  'pacific-veggie': {
    Component: PacificVeggiePage,
    title: "Domino's Pacific Veggie Pizza: Price and Calories",
    updated: PACIFIC_VEGGIE_UPDATED,
    description:
      "A large Domino's Pacific Veggie was $19.99 and 310 calories a slice, tied for the lightest specialty. Sizes, toppings, and Spinach & Feta compared.",
    keywords: [
      'dominos pacific veggie pizza',
      'dominos pacific veggie price',
      'dominos pacific veggie calories',
      'dominos veggie pizza',
    ],
  },
  'memphis-bbq-chicken': {
    Component: MemphisBbqPage,
    title: "Domino's Memphis BBQ Chicken Pizza Price",
    updated: MEMPHIS_BBQ_UPDATED,
    description:
      "A large Domino's Memphis BBQ Chicken was $19.99 and 350 calories a slice. Why it has the most sugar of any specialty, plus the chicken menu compared.",
    keywords: [
      'dominos memphis bbq chicken pizza',
      'dominos bbq chicken pizza price',
      'dominos memphis bbq chicken calories',
      'dominos bbq chicken pizza nutrition',
    ],
  },
  'philly-cheese-steak-pizza': {
    Component: PhillyPizzaPage,
    title: "Domino's Philly Cheese Steak Pizza Price",
    updated: PHILLY_PIZZA_UPDATED,
    description:
      "A large Domino's Philly Cheese Steak pizza was $19.99 and the sandwich $8.99. Which costs less for 1 to 4 people, and the sandwich's sodium.",
    keywords: [
      'dominos philly cheese steak pizza',
      'dominos philly cheese steak pizza price',
      'dominos philly pizza vs sandwich',
      'dominos philly cheese steak calories',
    ],
  },
  'bread-bites': {
    Component: BreadBitesPage,
    title: "Domino's Bread Bites Price: $5.99 for 16",
    updated: BREAD_BITES_UPDATED,
    description:
      "16 Domino's Bread Bites were $5.99, about 37 cents a piece. Calories, cost per person, and the dip cup with more calories than four bites.",
    keywords: [
      'dominos bread bites price',
      'dominos bread bites calories',
      'dominos garlic bread bites',
      'dominos parmesan bread bites',
    ],
  },
  'stuffed-cheesy-bread': {
    Component: StuffedCheesyBreadPage,
    title: "Domino's Stuffed Cheesy Bread: Price and Calories",
    updated: STUFFED_CHEESY_BREAD_UPDATED,
    description:
      "Domino's Stuffed Cheesy Bread was $8.49 in all four flavors. Calories and sodium by flavor, and how many pieces it takes to beat Bread Bites.",
    keywords: [
      'dominos stuffed cheesy bread',
      'dominos stuffed cheesy bread price',
      'dominos stuffed cheesy bread calories',
      'dominos cheesy bread flavors',
    ],
  },
  'chicken-wings': {
    Component: ChickenWingsPage,
    title: "Domino's Wings Price: $10.99 for 8, by Flavor",
    updated: CHICKEN_WINGS_UPDATED,
    description:
      "Domino's 8-piece wings were $10.99 in every flavor, about $1.37 a wing. Calories, sodium and sugar by sauce, and wings against a second pizza.",
    keywords: [
      'dominos wings price',
      'dominos chicken wings calories',
      'dominos hot buffalo wings',
      'dominos honey bbq wings',
    ],
  },
  'loaded-chicken': {
    Component: LoadedChickenPage,
    title: "Domino's Loaded Chicken: Price and Calories",
    updated: LOADED_CHICKEN_UPDATED,
    description:
      "Domino's Loaded Chicken was $8.99 for 8 pieces in all four styles. Calories, sodium and allergens by style, and how it compares with wings.",
    keywords: [
      'dominos loaded chicken',
      'dominos loaded chicken price',
      'dominos loaded chicken calories',
      'dominos boneless chicken',
    ],
  },
  'chicken-alfredo-pasta': {
    Component: ChickenAlfredoPage,
    title: "Domino's Chicken Alfredo Pasta: Price and Calories",
    updated: CHICKEN_ALFREDO_UPDATED,
    description:
      "Domino's Chicken Alfredo Pasta was $8.49 and 590 calories, against 830 for Mac & Cheese at the same price. Fat, sodium and the bread bowl option.",
    keywords: [
      'dominos chicken alfredo pasta',
      'dominos chicken alfredo price',
      'dominos chicken alfredo calories',
      'dominos pasta vs mac and cheese',
    ],
  },
  'oven-baked-sandwiches': {
    Component: SandwichesPage,
    title: "Domino's Sandwich Prices: All Five Ranked",
    updated: SANDWICHES_UPDATED,
    description:
      "All five Domino's oven-baked sandwiches were $8.99. Ranked by calories, sodium and protein, with allergens for each and the 2008 launch price.",
    keywords: [
      'dominos sandwich price',
      'dominos oven baked sandwiches',
      'dominos sandwich calories',
      'dominos chicken parm sandwich',
    ],
  },
  'lava-cake-flight': {
    Component: LavaCakePage,
    title: "Domino's Lava Cake Flight: Price and Flavors",
    updated: LAVA_CAKE_UPDATED,
    description:
      "The Domino's Lava Cake Flight was $9.99 for three cakes. Chocolate and S'mores flavors, sugar per cake, and the cheapest dessert per person.",
    keywords: [
      'dominos lava cake price',
      'dominos lava cake flight',
      'dominos smores lava cake',
      'dominos lava cake calories',
    ],
  },
  'cinnamon-bread-bites': {
    Component: CinnamonBreadBitesPage,
    title: "Domino's Cinnamon Bread Bites: Price and Calories",
    updated: CINNAMON_BITES_UPDATED,
    description:
      "16 Domino's Cinnamon Bread Bites were $5.99 with a Sweet Icing cup. Calories, the 52 g of sugar in the cup, and the 32-piece Mix & Match order.",
    keywords: [
      'dominos cinnamon bread bites',
      'dominos cinnamon bread bites price',
      'dominos cinnamon bread bites calories',
      'dominos sweet icing',
    ],
  },
  'two-liter-soda': {
    Component: TwoLiterPage,
    title: "Domino's 2-Liter Price: $4.49 in Five Flavors",
    updated: TWO_LITER_UPDATED,
    description:
      "A Domino's 2-liter was $4.49 in all five flavors, about 6.6 cents an ounce. Calories and sugar per bottle, cost per person, and the rewards catch.",
    keywords: [
      'dominos 2 liter price',
      'dominos 2 liter soda',
      'how much is a 2 liter at dominos',
      'dominos drinks prices',
    ],
  },
  'bottled-drinks': {
    Component: BottledDrinksPage,
    title: "Domino's Bottled Water and Sweet Tea Price",
    updated: BOTTLED_DRINKS_UPDATED,
    description:
      "Domino's 20 oz Dasani water and Gold Peak Sweet Tea were $3.49 each. Sugar and caffeine in the tea, price per ounce, and when a 2-liter costs less.",
    keywords: [
      'dominos bottled water price',
      'dominos sweet tea',
      'dominos drinks menu',
      'dominos dasani water',
    ],
  },
};
