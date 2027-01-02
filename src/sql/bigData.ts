// Bigger practice tables for the SQL sandbox. The rows are generated from a fixed seed, so every phone
// (and the content checker) gets exactly the same data. Each dataset hides a few patterns on purpose:
// the lessons and case files that use it say what to look for.

/** Small deterministic random generator: the same seed always gives the same rows. */
function seeded(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const DAYS_IN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const two = (n: number) => String(n).padStart(2, '0');
/** The n-th day of 2026 (0 = January 1) as YYYY-MM-DD. */
function day2026(n: number) {
  let m = 0;
  let d = n;
  while (d >= DAYS_IN[m]) d -= DAYS_IN[m++];
  return `2026-${two(m + 1)}-${two(d + 1)}`;
}
/** Weekday of the n-th day of 2026: 0 = Sunday … 6 = Saturday (January 1, 2026 is a Thursday). */
const weekday = (n: number) => (n + 4) % 7;

type Cell = string | number | null;
const lit = (v: Cell) => (v === null ? 'NULL' : typeof v === 'number' ? String(v) : `'${v.replace(/'/g, "''")}'`);
/** Table + rows as SQL text. */
function table(name: string, columns: string, rows: Cell[][]) {
  return `DROP TABLE IF EXISTS ${name};\nCREATE TABLE ${name} (${columns});\nINSERT INTO ${name} VALUES\n${rows.map((r) => `(${r.map(lit).join(',')})`).join(',\n')};\n`;
}
/** Pick from [value, weight] pairs. */
function weighted<T>(r: () => number, options: [T, number][]): T {
  let x = r() * options.reduce((s, [, w]) => s + w, 0);
  for (const [v, w] of options) if ((x -= w) < 0) return v;
  return options[options.length - 1][0];
}

// ---------- grocery: 3 months of receipts from a small chain ----------
const PRODUCTS: [number, string, string, number, number][] = [
  [1, 'Instant Coffee', 'Drinks', 6, 9],
  [2, 'Bottled Water', 'Drinks', 8, 15],
  [3, 'Iced Tea', 'Drinks', 14, 22],
  [4, 'Orange Juice', 'Drinks', 28, 40],
  [5, 'Banana Chips', 'Snacks', 18, 30],
  [6, 'Peanut Bar', 'Snacks', 8, 14],
  [7, 'Cheese Crackers', 'Snacks', 12, 20],
  [8, 'Choco Wafer', 'Snacks', 7, 12],
  [9, 'Corned Beef', 'Canned', 36, 44],
  [10, 'Sardines', 'Canned', 19, 24],
  [11, 'Tuna Flakes', 'Canned', 31, 38],
  [12, 'Canned Peaches', 'Canned', 78, 98],
  [13, 'Dish Soap', 'Household', 22, 32],
  [14, 'Laundry Powder', 'Household', 56, 72],
  [15, 'Tissue Roll', 'Household', 11, 17],
  [16, 'Candles', 'Household', 14, 25],
  [17, 'Eggs', 'Fresh', 50, 58],
  [18, 'Pandesal', 'Fresh', 22, 30],
  [19, 'Bananas', 'Fresh', 48, 65],
  [20, 'Tomatoes', 'Fresh', 66, 85],
  [21, 'Rice', 'Staples', 46, 52],
  [22, 'Instant Noodles', 'Staples', 10, 15],
  [23, 'Cooking Oil', 'Staples', 84, 98],
  [24, 'Fruitcake', 'Snacks', 180, 250],
];
/** The Cubao brownout: everyone buys candles. */
const BROWNOUT = 68; // 2026-03-10
export function groceryRows() {
  const r = seeded(20260101);
  const receipts: Cell[][] = [];
  const items: Cell[][] = [];
  let id = 1000;
  for (let n = 0; n < 90; n++) {
    const wd = weekday(n);
    const weekend = wd === 0 || wd === 6;
    const month = n < 31 ? 0 : n < 59 ? 1 : 2;
    // Malabon opened on February 1
    const branches: [string, number][] = [['Cubao', 5], ['Taguig', 3], ...(month > 0 ? [['Malabon', 3] as [string, number]] : [])];
    const count = 3 + Math.floor(r() * 2) + (weekend ? 3 : 0) + (month > 0 ? 1 : 0) + (n === BROWNOUT ? 5 : 0);
    for (let k = 0; k < count; k++) {
      const branch = n === BROWNOUT && k < 7 ? 'Cubao' : weighted(r, branches);
      const hour = n === BROWNOUT && k < 7 ? 18 + Math.floor(r() * 3) : weighted(r, [[7, 5], [8, 5], [9, 3], [10, 2], [11, 2], [12, 3], [14, 1], [15, 2], [16, 3], [17, 5], [18, 5], [19, 3]]);
      const wallet = [18, 32, 46][month];
      const payment = weighted(r, [['e-wallet', wallet], ['card', 10], ['cash', 90 - wallet]]);
      receipts.push([++id, day2026(n), hour, branch, payment]);
      const basket = new Map<number, number>();
      const add = (p: number, q: number) => basket.set(p, (basket.get(p) ?? 0) + q);
      if (n === BROWNOUT && k < 7) add(16, 4 + Math.floor(r() * 5));
      // mornings: coffee and pandesal go together
      if (hour <= 9 && r() < 0.62) {
        add(18, 1 + Math.floor(r() * 2));
        if (r() < 0.72) add(1, 1 + Math.floor(r() * 4));
        if (r() < 0.3) add(17, 1);
      }
      const extra = weighted(r, [[1, 5], [2, 4], [3, 2]]);
      for (let e = 0; e < extra; e++)
        add(
          weighted(r, [[1, 4], [2, 9], [3, 6], [4, 2], [5, 4], [6, 4], [7, 4], [8, 5], [9, 5], [10, 7], [11, 3], [12, 1], [13, 3], [14, 3], [15, 5], [16, 1], [17, 5], [18, 3], [19, 4], [20, 2], [21, 12], [22, 10], [23, 3]] as [number, number][]),
          1 + Math.floor(r() * r() * 5),
        );
      for (const [p, q] of basket) items.push([id, p, q]);
    }
  }
  return { products: PRODUCTS as Cell[][], receipts, items };
}
export function grocerySql() {
  const { products, receipts, items } = groceryRows();
  return (
    table('products', 'id INTEGER, name TEXT, category TEXT, cost REAL, price REAL', products) +
    table('receipts', 'id INTEGER, sold_on TEXT, hour INTEGER, branch TEXT, payment TEXT', receipts) +
    table('items', 'receipt_id INTEGER, product_id INTEGER, qty INTEGER', items)
  );
}

// ---------- bikes: two months of bike-share trips, with the weather ----------
const STATIONS: [number, string, string][] = [
  [1, 'Bayside Gate', 'Pasay'],
  [2, 'Sunset Pier', 'Pasay'],
  [3, 'Triangle Park', 'Makati'],
  [4, 'Glass Atrium', 'Makati'],
  [5, 'River Bridge', 'Ortigas'],
  [6, 'Market Corner', 'Ortigas'],
  [7, 'Campus North', 'Manila'],
  [8, 'Old Walls', 'Manila'],
];
export function bikesRows() {
  const r = seeded(777001);
  const days: Cell[][] = [];
  const trips: Cell[][] = [];
  let id = 0;
  // May 1 (day 120) to June 30 (day 180), 2026
  for (let n = 120; n <= 180; n++) {
    const wd = weekday(n);
    const weekend = wd === 0 || wd === 6;
    const june = n >= 151;
    // June is the rainy month: more rainy days, a little cooler
    const rain = r() < (june ? 0.5 : 0.18) ? Math.round((3 + r() * 42) * 10) / 10 : 0;
    const temp = Math.round((june ? 31.2 : 33.4) * 10 + (r() - 0.5) * 34 - (rain > 0 ? 14 : 0)) / 10;
    days.push([day2026(n), temp, rain]);
    const base = (weekend ? 11 : 9) + r() * 4;
    const count = Math.max(2, Math.round(base * (rain > 20 ? 0.35 : rain > 0 ? 0.62 : 1)));
    for (let k = 0; k < count; k++) {
      const member = r() < (weekend ? 0.4 : 0.74);
      const hour = member && !weekend
        ? weighted(r, [[7, 6], [8, 8], [9, 3], [12, 2], [16, 2], [17, 7], [18, 8], [19, 3]])
        : weighted(r, [[8, 1], [9, 3], [10, 5], [11, 5], [14, 3], [15, 5], [16, 6], [17, 5], [18, 2]]);
      const start = weighted(r, STATIONS.map(([s]) => [s, s === 1 ? 6 : s === 2 ? 5 : s === 3 ? 4 : 2] as [number, number]));
      const end = r() < 0.2 ? start : 1 + Math.floor(r() * 8);
      const minutes = member ? 8 + Math.floor(r() * 16) : 18 + Math.floor(r() * r() * 70);
      const km = Math.round(minutes * (member ? 0.21 : 0.15) * (0.85 + r() * 0.3) * 10) / 10;
      trips.push([++id, day2026(n), hour, start, end, member ? 'member' : 'casual', minutes, r() < 0.05 ? null : km]);
    }
  }
  // Three bikes that were never docked: the trip "lasted" a whole day.
  for (const at of [97, 281, 402]) {
    trips[at][6] = 1440;
    trips[at][7] = null;
  }
  return { days, trips };
}
export function bikesSql() {
  const { days, trips } = bikesRows();
  return (
    table('stations', 'id INTEGER, name TEXT, area TEXT', STATIONS) +
    table('weather', 'day TEXT, temp_c REAL, rain_mm REAL', days) +
    table('trips', 'id INTEGER, day TEXT, hour INTEGER, start_id INTEGER, end_id INTEGER, rider TEXT, minutes INTEGER, km REAL', trips)
  );
}

// ---------- fair: a sign-up sheet typed by many different people ----------
const FIRST = ['Ana', 'Ben', 'Carla', 'Dino', 'Ella', 'Felix', 'Gina', 'Hugo', 'Iris', 'Jun', 'Kat', 'Leo', 'Mara', 'Nico', 'Olive', 'Paolo', 'Queenie', 'Rafa', 'Sam', 'Tess'];
const LAST = ['Reyes', 'Santos', 'Cruz', 'Garcia', 'Lim', 'Torres', 'Ramos', 'Aquino', 'Tan', 'Flores'];
const CITY_SPELLINGS: [string, number][] = [
  ['Manila', 14], ['manila', 5], ['MANILA ', 3], [' Manila', 2],
  ['Quezon City', 12], ['quezon city', 4], ['QC', 6], ['Quezon City ', 2],
  ['Makati', 8], ['makati', 3], ['Makati City', 3],
  ['Taguig', 7], ['TAGUIG', 3],
];
export function fairSql() {
  const r = seeded(50505);
  const rows: Cell[][] = [];
  for (let i = 0; i < 120; i++) {
    const f = FIRST[Math.floor(r() * FIRST.length)];
    const l = LAST[Math.floor(r() * LAST.length)];
    const clean = `${f}.${l}${i + 11}@mail.com`.toLowerCase();
    const email = r() < 0.12 ? clean.toUpperCase() : r() < 0.1 ? `${clean} ` : r() < 0.04 ? clean.replace('@', ' at ') : clean;
    const name = r() < 0.12 ? `${f} ${l}`.toLowerCase() : r() < 0.1 ? `  ${f} ${l}` : `${f} ${l}`;
    const city = r() < 0.05 ? null : r() < 0.03 ? '' : weighted(r, CITY_SPELLINGS);
    const iso = day2026(120 + Math.floor(r() * 31)); // May 2026
    const [, m, d] = iso.split('-');
    const date = r() < 0.16 ? `${m}/${d}/2026` : iso;
    const age = r() < 0.06 ? '' : r() < 0.03 ? 'n/a' : String(16 + Math.floor(r() * 40));
    const kind = weighted(r, [['Regular', 9], ['regular', 3], ['Student', 6], ['student ', 1], ['VIP', 3], ['vip', 1]]);
    const fee = /^r/i.test(kind) ? 350 : /^s/i.test(kind) ? 200 : 1200;
    const paid = r() < 0.07 ? null : r() < 0.18 ? `P${fee}` : fee === 1200 && r() < 0.6 ? '1,200' : String(fee);
    rows.push([i + 1, name, email, city, date, age, kind, paid]);
  }
  // Things a person typed that cannot be right.
  rows[17][5] = '230';
  rows[64][5] = '-4';
  rows[88][5] = '199';
  // An empty text is not the same as nothing at all (NULL).
  rows[30][3] = '';
  rows[71][3] = '';
  // Five people signed up twice. The two emails only match after cleaning (capitals, extra spaces).
  [4, 23, 41, 77, 95].forEach((from, k) => {
    const email = String(rows[from][2]).trim().toLowerCase().replace(' at ', '@');
    rows[from][2] = k % 2 ? `${email} ` : email.toUpperCase();
    const copy = [...rows[from]];
    copy[0] = rows.length + 1;
    copy[2] = email;
    rows.push(copy);
  });
  return table('signups', 'id INTEGER, full_name TEXT, email TEXT, city TEXT, signed_up TEXT, age TEXT, ticket TEXT, paid TEXT', rows);
}

// ---------- tests: two experiments in a café app ----------
export function testsSql() {
  const r = seeded(424242);
  const rows: Cell[][] = [];
  let id = 0;
  const spend = () => 110 + Math.floor(r() * r() * 420);
  const run = (test: string, plan: { variant: string; device: string; users: number; rate: number }[]) => {
    const batch: Cell[][] = [];
    for (const p of plan) {
      // exact number of orders per group, so the lesson's numbers are easy to check by hand
      const orders = Math.round(p.users * p.rate);
      for (let i = 0; i < p.users; i++) batch.push([0, test, p.variant, p.device, 1 + Math.floor(r() * 14), i < orders ? 1 : 0, i < orders ? spend() : 0]);
    }
    for (let i = batch.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [batch[i], batch[j]] = [batch[j], batch[i]];
    }
    for (const b of batch) {
      b[0] = ++id;
      rows.push(b);
    }
  };
  // "button": a fair 50/50 split. B wins on phones and does nothing on laptops.
  run('button', [
    { variant: 'A', device: 'phone', users: 300, rate: 0.1 },
    { variant: 'A', device: 'laptop', users: 200, rate: 0.15 },
    { variant: 'B', device: 'phone', users: 300, rate: 0.16 },
    { variant: 'B', device: 'laptop', users: 200, rate: 0.15 },
  ]);
  // "reminder": meant to be 50/50, but B's reminder broke on laptops, so those people are missing.
  run('reminder', [
    { variant: 'A', device: 'phone', users: 210, rate: 0.2 },
    { variant: 'A', device: 'laptop', users: 140, rate: 0.1 },
    { variant: 'B', device: 'phone', users: 205, rate: 0.2 },
    { variant: 'B', device: 'laptop', users: 25, rate: 0.12 },
  ]);
  return table('tests', 'user_id INTEGER, test TEXT, variant TEXT, device TEXT, day INTEGER, ordered INTEGER, spend INTEGER', rows);
}

// ---------- library: one month of loans, as the old system exported them, and the desk's own tally ----------
export function libraryRows() {
  const r = seeded(232323);
  const branches: Cell[][] = [[1, 'Central', 'Downtown'], [2, 'Riverside', 'East'], [3, 'Hillside', 'North']];
  const spell: Record<string, [string, number][]> = {
    Central: [['Central', 16], ['central', 3], ['CENTRAL', 1], ['Central ', 2]],
    Riverside: [['Riverside', 14], ['riverside', 3], ['River side', 2]],
    Hillside: [['Hillside', 12], [' Hillside', 2], ['HILLSIDE', 2]],
  };
  const loans: Cell[][] = [];
  const desk: Cell[][] = [];
  let id = 5000;
  // March 2026 (day 59 to 89), closed on Sundays
  for (let n = 59; n <= 89; n++) {
    const wd = weekday(n);
    if (wd === 0) continue;
    for (const [name, base] of [['Central', 8], ['Riverside', 5], ['Hillside', 3]] as [string, number][]) {
      const count = base + Math.floor(r() * 3) + (wd === 6 ? 3 : 0);
      desk.push([day2026(n), name, count]);
      // On March 18 the Hillside computer was down: the desk counted on paper, the system saved nothing.
      if (n === 76 && name === 'Hillside') continue;
      for (let k = 0; k < count; k++) {
        const iso = day2026(n);
        const [y, m, d] = iso.split('-');
        const category = r() < 0.04 ? null : r() < 0.03 ? '' : weighted(r, [['Fiction', 9], ['fiction', 2], ['Kids', 7], ['Science', 4], ['History', 3], ['history ', 1]]);
        const out = r() < 0.015 ? -1 : r() < 0.012 ? 999 : 2 + Math.floor(r() * 22);
        loans.push([++id, r() < 0.1 ? `${m}/${d}/${y}` : iso, weighted(r, spell[name]), 100 + Math.floor(r() * 180), category, out, r() < 0.9 ? 'yes' : 'no']);
      }
    }
  }
  // The export ran twice over a few rows: the same loan, the same id, written again.
  for (const at of [12, 88, 143, 207, 260, 311, 356, 402]) loans.push([...loans[at]]);
  return { branches, loans, desk };
}
export function librarySql() {
  const { branches, loans, desk } = libraryRows();
  return (
    table('branches', 'id INTEGER, name TEXT, area TEXT', branches) +
    table('loans', 'id INTEGER, loaned_on TEXT, branch TEXT, member_id INTEGER, category TEXT, days_out INTEGER, returned TEXT', loans) +
    table('desk', 'day TEXT, branch TEXT, loans INTEGER', desk)
  );
}

// ---------- delivery: six weeks of a food delivery service ----------
export function deliveryRows() {
  const r = seeded(616161);
  const orders: Cell[][] = [];
  const riders: Cell[][] = [];
  let id = 0;
  // June 1 (day 151, a Monday) to July 12 (day 192), 2026
  for (let n = 151; n <= 192; n++) {
    const week = Math.floor((n - 151) / 7) + 1;
    const weekend = weekday(n) === 0 || weekday(n) === 6;
    for (const [area, base] of [['North', 9], ['South', 7], ['East', 5]] as [string, number][]) {
      // From week 4 North loses half its riders.
      const short = area === 'North' && week >= 4;
      riders.push([day2026(n), area, short ? 3 : area === 'East' ? 4 : 6]);
      const count = base + Math.floor(r() * 3) + (weekend ? 3 : 0) - (short ? 2 : 0);
      for (let k = 0; k < count; k++) {
        const hour = weighted(r, [[11, 3], [12, 6], [13, 3], [17, 2], [18, 6], [19, 7], [20, 4]]);
        const customer = r() < (short ? 0.16 : 0.3) ? 'new' : 'returning';
        const wait = Math.round(24 + r() * 16 + (short ? 22 + r() * 14 : 0));
        const cancelled = r() < (short ? 0.24 : 0.04);
        // The delivery fee went up everywhere on the first day of week 4.
        orders.push([++id, day2026(n), week, hour, area, customer, cancelled ? 'cancelled' : 'delivered', wait, 180 + Math.floor(r() * 420), week >= 4 ? 49 : 39]);
      }
    }
  }
  return { orders, riders };
}
export function deliverySql() {
  const { orders, riders } = deliveryRows();
  return (
    table('deliveries', 'id INTEGER, day TEXT, week INTEGER, hour INTEGER, area TEXT, customer TEXT, status TEXT, wait_min INTEGER, total INTEGER, fee INTEGER', orders) +
    table('riders', 'day TEXT, area TEXT, riders INTEGER', riders)
  );
}
