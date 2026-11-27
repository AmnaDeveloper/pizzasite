# Plan: 20 menu pages, one at a time

## Rules for every page

- **Own design.** Each page gets its own component in `src/components/menu-pages/`. No shared template, so no two pages share a layout.
- **Unique angle from real data only.** The source is the Columbus, OH carryout cart of 25 Oct 2026 (`data/verified-prices-2026-10-25.json`, 47 items). Competitors only list prices. We do the maths they do not: calories per dollar, price per square inch, price per piece, break-even points, and same-price comparisons. Nothing is invented. Estimates and reported deals stay labeled.
- **Writing.**
  - Plain, specific sentences with a number in them.
  - No em dashes.
  - No stock AI phrases ("delve", "in today's world", "it's worth noting", "game-changer", "whether you're…").
  - No untested taste, texture, reheat or timing claims.
- **SEO.**
  - One primary keyword per page in the title, H1, first paragraph and URL (the URL stays the same).
  - FAQ schema, MenuItem and Article schema, and breadcrumbs.
  - Internal links to 3 or 4 related pages.
- **Owner input that makes a page stronger.** These are optional but valuable:
  - Your own photo of the item or box.
  - A receipt from your own order.
  - One line from your own experience, which you write.
- **Review loop.** After each page, it runs locally and you get the URL. The next page starts only after your OK.

## The 20 pages

| # | Page | Primary keyword | Unique angle (from our data) | Design idea |
|---|---|---|---|---|
| 1 | Cheese Pizza | dominos cheese pizza price | Most calories per dollar of all 11 large pizzas checked (166 cal/$). The specialty premium is $6 (43%), and that $6 buys 16 Bread Bites. | Receipt card hero, "$6 question" split, calories-per-dollar bar chart |
| 2 | Pepperoni Pizza | dominos pepperoni pizza price | The $7.99 carryout deal against the $13.99 checked cheese price. Break-even on one topping. | Deal-vs-menu "scale" layout, step calculator |
| 3 | Hand Tossed (BYO) | dominos hand tossed pizza price | Topping ladder: at about 4 toppings a build costs the same as a $19.99 specialty. | Vertical ladder with price rungs |
| 4 | Thin Crust (BYO) | dominos thin crust pizza | 210 vs 290 cal a slice: 640 calories saved per large at no cost. | Side-by-side slice diagram, calorie meter |
| 5 | Pan Pizza (BYO) | dominos pan pizza price | Medium only. Price and calories per square inch against hand tossed. | Cross-section illustration, size grid |
| 6 | ExtravaganZZa | dominos extravaganzza price | Topping count against an estimated build-your-own cost. Which specialty gives the most toppings for $19.99. | Topping inventory grid |
| 7 | MeatZZa | dominos meatzza price | The 4 meats against ExtravaganZZa: 360 vs 370 cal at the same $19.99. | Meat-by-meat cards, head-to-head |
| 8 | Pacific Veggie | dominos pacific veggie pizza | Joint-lowest calories of the specialties (310). Compared with Spinach & Feta (330). | Light, green "veg map" layout |
| 9 | Memphis BBQ Chicken | dominos bbq chicken pizza | Compared with Spicy Chicken Bacon Ranch (410) and the chicken sides at the same price. | Chicken comparison matrix |
| 10 | Philly Cheese Steak Pizza | dominos philly cheese steak pizza | Pizza ($19.99, 8 slices) against two sandwiches ($17.98). Cost per person for 2, 3 and 4 people. | Head-to-head "versus" page |
| 11 | Bread Bites | dominos bread bites price | 37¢ a piece, the cheapest side. Cost per person for sides across the whole Breads section. | Per-piece coin visual, person grid |
| 12 | Stuffed Cheesy Bread | dominos stuffed cheesy bread | 4 flavors at one price, calories 160 to 170 a piece. Dip included, worth $0.99. | 4-flavor card row |
| 13 | Chicken Wings | dominos wings price | Same $10.99 for 4 flavors, but 250 to 310 cal per 4. Cost per wing. Wings against Loaded Chicken. | Flavor heat scale |
| 14 | Loaded Chicken | dominos loaded chicken | 4 styles, 200 to 270 cal. Against wings on price per piece. | Style selector tabs |
| 15 | Chicken Alfredo Pasta | dominos chicken alfredo price | The same $8.49 as Mac & Cheese, but 590 against 830 to 840 cal. | Bowl-vs-bowl comparison |
| 16 | Sandwiches | dominos sandwich price | 5 sandwiches at $8.99 ranked by calories (370 to 470 per half). | Ranked list, half-sandwich visual |
| 17 | Lava Cake Flight | dominos lava cake price | $3.33 a cake against the Marbled Cookie Brownie ($8.99). Dessert cost per person. | Dessert per-person table |
| 18 | Cinnamon Bread Bites | dominos cinnamon bread bites | The icing cup is 220 cal, about the same as 4 bites (230). | "Hidden calories" callout layout |
| 19 | 2-Liter Soda | dominos 2 liter price | 6.6¢ an ounce against bottled at 17.5¢. 5 flavors with calories. | Per-ounce bars, flavor shelf |
| 20 | Bottled Drinks | dominos bottled water price | Water and Sweet Tea at $3.49, 0 against 190 cal. When a 2-liter is the better buy. | Drink decision flow |

## Order of work

Pages 1–10 (pizzas) first, because they carry the most search volume, then 11–20. Each page is finished, reviewed and approved before the next one starts.
