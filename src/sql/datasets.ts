import { bikesSql, deliverySql, fairSql, grocerySql, librarySql, testsSql } from './bigData';

// Datasets for the SQL sandbox, all deterministic (no dates like "now"). The first four are small enough
// to check every answer by eye. The last four are bigger and have patterns to find (see bigData.ts).

export type DatasetId = 'coffee' | 'shop' | 'music' | 'app' | 'grocery' | 'bikes' | 'fair' | 'tests' | 'library' | 'delivery';

export type Dataset = {
  id: DatasetId;
  title: string;
  /** `rows`: how many rows it has. `note`: values worth knowing before writing a filter. */
  tables: { name: string; columns: string[]; rows: number; note?: string }[];
  /** SQL that (re)creates the tables. Bigger datasets build it when they are first opened. */
  sql: string;
};

export const DATASETS: Record<DatasetId, Dataset> = {
  coffee: {
    id: 'coffee',
    title: 'Bean There Coffee',
    tables: [{ name: 'sales', columns: ['id', 'day', 'hour', 'drink', 'size', 'price'], rows: 16 }],
    sql: `
DROP TABLE IF EXISTS sales;
CREATE TABLE sales (id INTEGER, day TEXT, hour INTEGER, drink TEXT, size TEXT, price REAL);
INSERT INTO sales VALUES
(1,'Mon',8,'Latte','Medium',4.5),
(2,'Mon',9,'Espresso','Small',3.0),
(3,'Mon',13,'Iced Latte','Large',5.5),
(4,'Mon',16,'Cold Brew','Large',4.75),
(5,'Tue',8,'Latte','Large',5.0),
(6,'Tue',10,'Mocha','Medium',5.25),
(7,'Tue',15,'Iced Latte','Large',5.5),
(8,'Wed',7,'Espresso','Small',3.0),
(9,'Wed',8,'Latte','Medium',4.5),
(10,'Wed',12,'Tea','Small',2.5),
(11,'Wed',17,'Cold Brew','Medium',4.25),
(12,'Thu',9,'Mocha','Large',5.75),
(13,'Thu',14,'Iced Latte','Medium',5.0),
(14,'Fri',8,'Latte','Medium',4.5),
(15,'Fri',11,'Tea','Medium',3.0),
(16,'Fri',16,'Cold Brew','Large',4.75);
`,
  },
  shop: {
    id: 'shop',
    title: 'Online plant shop',
    tables: [
      { name: 'customers', columns: ['id', 'name', 'city'], rows: 5 },
      { name: 'orders', columns: ['id', 'customer_id', 'item', 'total'], rows: 8 },
    ],
    sql: `
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS orders;
CREATE TABLE customers (id INTEGER, name TEXT, city TEXT);
CREATE TABLE orders (id INTEGER, customer_id INTEGER, item TEXT, total REAL);
INSERT INTO customers VALUES
(1,'Maria','Austin'),(2,'Sam','Denver'),(3,'Priya','Austin'),(4,'Leo','Chicago'),(5,'Ana','Denver');
INSERT INTO orders VALUES
(101,1,'Monstera',45.0),(102,1,'Pothos',18.0),(103,2,'Cactus',12.0),
(104,3,'Fiddle Leaf Fig',60.0),(105,3,'Pothos',18.0),(106,3,'Snake Plant',30.0),
(107,4,'Cactus',12.0),(108,1,'Snake Plant',30.0);
`,
  },
  music: {
    id: 'music',
    title: 'Your music library',
    tables: [{ name: 'songs', columns: ['id', 'title', 'artist', 'genre', 'plays', 'minutes'], rows: 10 }],
    sql: `
DROP TABLE IF EXISTS songs;
CREATE TABLE songs (id INTEGER, title TEXT, artist TEXT, genre TEXT, plays INTEGER, minutes REAL);
INSERT INTO songs VALUES
(1,'Golden Hour','Nova Ray','Pop',320,3.5),
(2,'Midnight Drive','The Lanterns','Rock',150,4.2),
(3,'Sunflower Fields','Nova Ray','Pop',410,3.1),
(4,'Rainy Café','Lo & Behold','Lo-fi',95,2.8),
(5,'Neon Hearts','The Lanterns','Rock',275,3.9),
(6,'Study Session','Lo & Behold','Lo-fi',500,3.0),
(7,'Paper Planes','Nova Ray','Pop',60,3.4),
(8,'Slow Sunday','Lo & Behold','Lo-fi',210,2.6),
(9,'Thunder Road Trip','The Lanterns','Rock',30,5.1),
(10,'Cherry Soda','Mint Club','Pop',180,2.9);
`,
  },
  app: {
    id: 'app',
    title: 'Study app (messy, real-world)',
    tables: [
      { name: 'users', columns: ['id', 'name', 'signup_date', 'plan', 'referrer'], rows: 8 },
      { name: 'logins', columns: ['user_id', 'login_date'], rows: 10 },
      { name: 'payments', columns: ['id', 'user_id', 'paid_on', 'amount'], rows: 8 },
      { name: 'daily_sales', columns: ['day', 'sales'], rows: 10 },
    ],
    sql: `
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS logins;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS daily_sales;
CREATE TABLE users (id INTEGER, name TEXT, signup_date TEXT, plan TEXT, referrer TEXT);
CREATE TABLE logins (user_id INTEGER, login_date TEXT);
CREATE TABLE payments (id INTEGER, user_id INTEGER, paid_on TEXT, amount REAL);
CREATE TABLE daily_sales (day INTEGER, sales INTEGER);
INSERT INTO users VALUES
(1,'Ava','2026-01-04','pro','instagram'),(2,'Ben','2026-01-15','free',NULL),(3,'Cleo','2026-01-28','pro','friend'),
(4,'Dev','2026-02-02','free','instagram'),(5,'Eli','2026-02-14','pro',NULL),(6,'Fay','2026-02-20','free','search'),
(7,'Gus','2026-03-03','pro','search'),(8,'Hana','2026-03-18','free',NULL);
INSERT INTO logins VALUES
(1,'2026-01-10'),(1,'2026-02-11'),(1,'2026-03-09'),(2,'2026-01-20'),(3,'2026-02-05'),
(4,'2026-02-03'),(5,'2026-03-01'),(6,'2026-03-12'),(7,'2026-03-04'),(8,'2026-03-20');
INSERT INTO payments VALUES
(1,1,'2026-01-04',12.0),(2,1,'2026-02-04',12.0),(3,3,'2026-01-28',12.0),(4,3,'2026-01-28',12.0),
(5,5,'2026-02-14',12.0),(6,7,'2026-03-03',12.0),(7,5,'2026-03-14',12.0),(8,7,'2026-03-03',12.0);
INSERT INTO daily_sales VALUES (1,100),(2,140),(3,90),(4,160),(5,120),(6,200),(7,180),(8,150),(9,210),(10,170);
`,
  },
  grocery: {
    id: 'grocery',
    title: "Nena's Grocery, January to March 2026",
    tables: [
      { name: 'receipts', columns: ['id', 'sold_on', 'hour', 'branch', 'payment'], rows: 450, note: 'branch is Cubao, Taguig or Malabon. payment is cash, card or e-wallet.' },
      { name: 'items', columns: ['receipt_id', 'product_id', 'qty'], rows: 922 },
      { name: 'products', columns: ['id', 'name', 'category', 'cost', 'price'], rows: 24, note: 'category is Drinks, Snacks, Canned, Household, Fresh or Staples.' },
    ],
    get sql() {
      return grocerySql();
    },
  },
  bikes: {
    id: 'bikes',
    title: 'Bay Loop bike share, May and June 2026',
    tables: [
      { name: 'trips', columns: ['id', 'day', 'hour', 'start_id', 'end_id', 'rider', 'minutes', 'km'], rows: 546, note: 'rider is member or casual. start_id and end_id point to stations.' },
      { name: 'weather', columns: ['day', 'temp_c', 'rain_mm'], rows: 61, note: 'One row per day. rain_mm is 0 on dry days.' },
      { name: 'stations', columns: ['id', 'name', 'area'], rows: 8 },
    ],
    get sql() {
      return bikesSql();
    },
  },
  fair: {
    id: 'fair',
    title: 'Cat Fair sign-ups (typed by hand, very messy)',
    tables: [
      { name: 'signups', columns: ['id', 'full_name', 'email', 'city', 'signed_up', 'age', 'ticket', 'paid'], rows: 125, note: 'Every column except id is text, exactly as people typed it.' },
    ],
    get sql() {
      return fairSql();
    },
  },
  tests: {
    id: 'tests',
    title: 'Café app experiments',
    tables: [
      { name: 'tests', columns: ['user_id', 'test', 'variant', 'device', 'day', 'ordered', 'spend'], rows: 1580, note: 'test is button or reminder. variant is A or B. device is phone or laptop. ordered is 1 or 0.' },
    ],
    get sql() {
      return testsSql();
    },
  },
  library: {
    id: 'library',
    title: 'Town Library export (March, messy)',
    tables: [
      { name: 'branches', columns: ['id', 'name', 'area'], rows: 3 },
      { name: 'loans', columns: ['id', 'loaned_on', 'branch', 'member_id', 'category', 'days_out', 'returned'], rows: 537, note: 'Straight out of the old system. Branch and category are typed by hand; some dates are MM/DD/YYYY.' },
      { name: 'desk', columns: ['day', 'branch', 'loans'], rows: 78, note: 'What the front desk counted by hand each day.' },
    ],
    get sql() {
      return librarySql();
    },
  },
  delivery: {
    id: 'delivery',
    title: 'Dash Bowl delivery (June to July)',
    tables: [
      { name: 'deliveries', columns: ['id', 'day', 'week', 'hour', 'area', 'customer', 'status', 'wait_min', 'total', 'fee'], rows: 1065, note: 'area is North, South or East. customer is new or returning. status is delivered or cancelled. week is 1 to 6.' },
      { name: 'riders', columns: ['day', 'area', 'riders'], rows: 126, note: 'Riders on shift each day.' },
    ],
    get sql() {
      return deliverySql();
    },
  },
};
