import { bikesRows, deliveryRows, groceryRows, libraryRows } from '../sql/bigData';

// The files she can open with pd.read_csv(...). The small ones can be checked by eye, the big ones are the same data
// as in the SQL playground.

export type PyFile = { name: string; about: string; columns: string[]; rows: number };

const COFFEE = `day,drink,size,cups,price
Mon,Latte,Medium,3,120
Mon,Espresso,Small,2,90
Mon,Iced Latte,Large,4,150
Tue,Latte,Large,2,140
Tue,Mocha,Medium,1,145
Tue,Iced Latte,Large,5,150
Wed,Espresso,Small,3,90
Wed,Latte,Medium,2,120
Wed,Tea,Small,1,70
Thu,Mocha,Large,2,160
Thu,Iced Latte,Medium,3,135
Fri,Latte,Medium,4,120
Fri,Tea,Medium,2,80
Fri,Iced Latte,Large,6,150
`;
const ORDERS = `order_id,customer,city,date,amount,status
1001,Ana,Taguig,2026-01-05,450,paid
1002,Ben,Makati,2026-01-09,1200,paid
1003,Cleo,Taguig,2026-01-17,300,refunded
1004,Ana,Taguig,2026-02-02,800,paid
1005,Dev,Manila,2026-02-08,150,paid
1006,Ben,Makati,2026-02-14,950,paid
1007,Ella,Manila,2026-02-20,620,paid
1008,Cleo,Taguig,2026-03-03,1500,paid
1009,Ana,Taguig,2026-03-11,270,refunded
1010,Finn,Pasay,2026-03-15,2100,paid
1011,Dev,Manila,2026-03-21,480,paid
1012,Ben,Makati,2026-03-28,700,paid
`;
const CUSTOMERS = `customer,plan,joined
Ana,plus,2025-11-02
Ben,basic,2025-12-15
Cleo,plus,2026-01-10
Dev,basic,2026-02-01
Finn,plus,2026-03-01
Gia,basic,2026-03-20
`;
const MESSY = `name,city,joined,spent
 ana cruz ,Taguig,2026-01-05,"1,200"
Ben Reyes,makati,2026-01-09,350
CLEO TAN,Taguig ,2026-01-17,
ana cruz,taguig,2026-01-05,"1,200"
Dev Lim,MANILA,2026-02-30,480
Ella Go,Manila,2026-02-20,free
Finn Sy,,2026-03-15,"2,100"
`;
const TEST = `user,variant,visits,ordered
1,A,3,0
2,B,2,1
3,A,1,0
4,B,4,1
5,A,2,1
6,B,1,0
7,A,5,0
8,B,3,1
9,A,2,0
10,B,2,0
11,A,1,1
12,B,6,1
13,A,4,0
14,B,1,0
15,A,3,0
16,B,2,1
`;
const csv = (head: string[], rows: (string | number | boolean | null)[][]) => [head.join(','), ...rows.map((r) => r.map((x) => (x === null ? '' : String(x))).join(','))].join('\n') + '\n';

const FILES: Record<string, { about: string; text: () => string }> = {
  'coffee.csv': { about: 'One week at Bean There Coffee. One row per drink and day.', text: () => COFFEE },
  'orders.csv': { about: 'Orders of an online shop, January to March 2026.', text: () => ORDERS },
  'customers.csv': { about: 'The customers of that shop. Not everybody has ordered.', text: () => CUSTOMERS },
  'signups.csv': { about: 'A sign-up list typed by hand. Very messy.', text: () => MESSY },
  'test.csv': { about: 'An A/B test with 16 users. ordered is 1 or 0.', text: () => TEST },
  'receipts.csv': { about: "Nena's Grocery: every receipt, January to March 2026.", text: () => csv(['id', 'sold_on', 'hour', 'branch', 'payment'], groceryRows().receipts) },
  'items.csv': { about: "Nena's Grocery: what was on each receipt.", text: () => csv(['receipt_id', 'product_id', 'qty'], groceryRows().items) },
  'products.csv': { about: "Nena's Grocery: products with cost and price.", text: () => csv(['id', 'name', 'category', 'cost', 'price'], groceryRows().products) },
  'trips.csv': { about: 'Bay Loop bike share: every trip in May and June 2026.', text: () => csv(['id', 'day', 'hour', 'start_id', 'end_id', 'rider', 'minutes', 'km'], bikesRows().trips) },
  'loans.csv': { about: 'Town Library: the March export of loans. Messy, with some rows twice.', text: () => csv(['id', 'loaned_on', 'branch', 'member_id', 'category', 'days_out', 'returned'], libraryRows().loans) },
  'desk.csv': { about: 'Town Library: loans the front desk counted by hand.', text: () => csv(['day', 'branch', 'loans'], libraryRows().desk) },
  'deliveries.csv': { about: 'Dash Bowl: every delivery order, June 1 to July 12, 2026.', text: () => csv(['id', 'day', 'week', 'hour', 'area', 'customer', 'status', 'wait_min', 'total', 'fee'], deliveryRows().orders) },
  'weather.csv': { about: 'The weather on each of those days.', text: () => csv(['day', 'temp_c', 'rain_mm'], bikesRows().days) },
};
const made: Record<string, string> = {};
export const csvFile = (name: string): string | undefined => (FILES[name] ? (made[name] ??= FILES[name].text()) : undefined);
export const FILE_NAMES = Object.keys(FILES);
export function fileInfo(name: string): PyFile {
  const lines = csvFile(name)!.trim().split('\n');
  return { name, about: FILES[name].about, columns: lines[0].split(','), rows: lines.length - 1 };
}
