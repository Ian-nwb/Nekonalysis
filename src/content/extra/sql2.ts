import { bl, build, code, ex, L, match, mc, ord, rc, rec, sheet, sort, spot, sql, sqlFrom, tf } from '../build';

// Stage 4, part 2: SQL on bigger tables with joins, windows and CTEs. Runs on "grocery" and "bikes".
// Longer queries come with a start, so nobody has to type a whole screen of SQL on a phone.

const REVENUE = 'SUM(i.qty * p.price)';
const ITEMS_PRODUCTS = 'FROM items i JOIN products p ON p.id = i.product_id';
const ALL_THREE = `${ITEMS_PRODUCTS} JOIN receipts r ON r.id = i.receipt_id`;
const MONTHLY = `WITH m AS (SELECT strftime('%Y-%m', r.sold_on) AS month, ${REVENUE} AS revenue ${ALL_THREE} GROUP BY month) `;
const BASKETS = `WITH baskets AS (SELECT r.id, r.branch, ${REVENUE} AS total ${ALL_THREE} GROUP BY r.id, r.branch) `;

export const stage4u = [
  L('s4u1', 4, 'A bigger database', 6, [
    ex("Nena's Grocery", 'Three branches, three months, three tables. Tables point at each other with ids: items.receipt_id points to receipts.id, and items.product_id points to products.id. Open the table card under a question to see the columns and peek at the rows.', rec('One row is...', [['receipts', 'One visit to the till'], ['items', 'One product on one receipt'], ['products', 'One thing the shop sells']])),
    sql('How many products are in each category? Show category and products.', 'grocery', 'SELECT category, COUNT(*) AS products FROM products GROUP BY category', 'GROUP BY category and COUNT(*).', 'Snacks has 5, Staples has 3 and the others have 4 each. 24 in total.'),
    match('Match the question to the table that can answer it.', [['How many visits were paid by card?', 'receipts'], ['How many units of rice were sold?', 'items'], ['What does a can of sardines cost?', 'products']], 'Find the table first, then write the query.'),
    mc('Which column connects items to products?', ['product_id', 'receipt_id', 'qty'], 'items.product_id holds the id of the product.'),
    mc('Why does items store product_id and not the name and price?', ['So each name and price is kept in only one place', 'So customers cannot see what other people bought', 'So the table can only be read by a computer'], 'Change a name once in products, and every query sees it.'),
  ], [rc('items.product_id points to...', ['products.id', 'receipts.id', 'items.id'])]),

  L('s4u2', 4, 'Join three tables', 7, [
    ex('Hop from table to table', 'Start with the table in the middle and join the others one by one. Every JOIN needs its own ON. Short names like i, p and r save a lot of typing.', code('FROM items i\nJOIN products p ON p.id = i.product_id\nJOIN receipts r ON r.id = i.receipt_id', 'Now each row knows the product AND the branch')),
    sqlFrom('What was on receipt 1003? Show the product name and qty.', 'grocery', 'SELECT p.name, i.qty FROM items i ', 'SELECT p.name, i.qty FROM items i JOIN products p ON p.id = i.product_id WHERE i.receipt_id = 1003', 'JOIN products p ON p.id = i.product_id, then WHERE i.receipt_id = 1003.', 'One pack of noodles and two kilos of rice.'),
    sqlFrom('How many units of Eggs did each branch sell? Show branch and units.', 'grocery', `SELECT r.branch, SUM(i.qty) AS units ${ITEMS_PRODUCTS} `, `SELECT r.branch, SUM(i.qty) AS units ${ALL_THREE} WHERE p.name = 'Eggs' GROUP BY r.branch`, "JOIN receipts r ON r.id = i.receipt_id, then WHERE p.name = 'Eggs' GROUP BY r.branch.", 'Cubao 43, Taguig 27, Malabon 17.'),
    ord('Put the parts of the query in order.', ['SELECT r.branch, SUM(i.qty)', 'FROM items i', 'JOIN products p ON p.id = i.product_id', 'JOIN receipts r ON r.id = i.receipt_id', "WHERE p.name = 'Eggs'", 'GROUP BY r.branch'], 'All the joins come before WHERE.'),
    mc('You want the branch and the product name side by side. Which table sits in the middle?', ['items', 'receipts', 'products'], 'It holds both ids, so it can reach both tables.'),
  ], [rc('Joining three tables takes how many JOINs?', ['2', '3', '1'])]),

  L('s4u3', 4, 'Money = quantity × price', 6, [
    ex('Revenue lives in two tables', 'items knows how many were sold. products knows the price. Revenue needs both: multiply on every row, then add it all up.', code('SUM(i.qty * p.price)', 'Multiply first, then sum')),
    sql('What is the total revenue of the shop? Call it revenue.', 'grocery', `SELECT ${REVENUE} AS revenue ${ITEMS_PRODUCTS}`, 'SELECT SUM(i.qty * p.price) FROM items i JOIN products p ON p.id = i.product_id', '52,543 pesos in three months.'),
    sqlFrom('Now the revenue per branch, highest first. Show branch and revenue.', 'grocery', `SELECT r.branch, ${REVENUE} AS revenue ${ITEMS_PRODUCTS} `, `SELECT r.branch, ${REVENUE} AS revenue ${ALL_THREE} GROUP BY r.branch ORDER BY revenue DESC`, 'JOIN receipts r ON r.id = i.receipt_id GROUP BY r.branch ORDER BY revenue DESC', 'Cubao brings in almost half of the money.'),
    mc('A teammate wrote SUM(p.price) after the join. What is wrong with it?', ['It ignores how many units were bought', 'It counts each product only one time', 'It adds up what the shop paid'], 'Three packs of noodles would count as one.'),
    bl('Profit per unit is price minus ___.', ['cost', 'qty', 'id'], 'SUM(i.qty * (p.price - p.cost)) gives the profit.'),
  ], [rc('Revenue in SQL is usually...', ['SUM(qty * price)', 'SUM(price)', 'COUNT(price)'])]),

  L('s4u4', 4, 'ON or WHERE?', 7, [
    ex('Where you put the filter matters', 'LEFT JOIN keeps every row of the first table, even without a match. But a filter on the second table in WHERE throws the unmatched rows away again. Put that filter in ON, and they stay.', code("LEFT JOIN receipts r\n  ON r.id = i.receipt_id\n  AND r.branch = 'Malabon'", 'Products without a sale in Malabon stay in the list')),
    sqlFrom('How often was each snack sold in Malabon? Keep the snacks that never sold there. Show name and times.', 'grocery', 'SELECT p.name, COUNT(r.id) AS times FROM products p LEFT JOIN items i ON i.product_id = p.id LEFT JOIN receipts r ON r.id = i.receipt_id ', "SELECT p.name, COUNT(r.id) AS times FROM products p LEFT JOIN items i ON i.product_id = p.id LEFT JOIN receipts r ON r.id = i.receipt_id AND r.branch = 'Malabon' WHERE p.category = 'Snacks' GROUP BY p.name", "Continue the ON with AND r.branch = 'Malabon', then WHERE p.category = 'Snacks' GROUP BY p.name.", 'Five snacks, and Fruitcake is there with a 0.'),
    mc("What happens if you write WHERE r.branch = 'Malabon' instead?", ['Fruitcake disappears from the list', 'Every snack is shown two times', 'The query stops with an error'], 'Fruitcake has no receipt, so its branch is empty and WHERE removes it.'),
    mc('Why COUNT(r.id) and not COUNT(*)?', ['COUNT(*) would count the empty match as 1', 'COUNT(*) is slower on three joined tables', 'COUNT(*) does not work with LEFT JOIN'], 'COUNT(column) skips NULLs, so no sale means 0.'),
    tf('LEFT JOIN: true or false?', [['It keeps all rows of the first table', true], ['A filter on the second table belongs in ON if you want to keep them', true], ['It always gives the same result as JOIN', false]], 'If a LEFT JOIN "loses" rows, look at your WHERE.'),
  ], [rc('To keep unmatched rows, filter the second table in...', ['ON', 'WHERE', 'ORDER BY'])]),

  L('s4u5', 4, 'When a join multiplies rows', 6, [
    ex('One receipt, many lines', 'Join receipts to items and every receipt appears once per product. COUNT(*) then counts product lines, not visits. This is called fan-out, and it is behind many reports that show too much money.', rec('Receipt 1003', [['In receipts', '1 row'], ['After joining items', '2 rows'], ['COUNT(*) says', '2']])),
    sqlFrom('Join receipts to items. Show all_rows (COUNT of everything) and visits (how many different receipts).', 'grocery', 'SELECT COUNT(*) AS all_rows, ', 'SELECT COUNT(*) AS all_rows, COUNT(DISTINCT r.id) AS visits FROM receipts r JOIN items i ON i.receipt_id = r.id', 'COUNT(DISTINCT r.id) AS visits FROM receipts r JOIN items i ON i.receipt_id = r.id', '922 rows, but only 450 visits.'),
    mc('A report says Cubao had 463 visits. The till says 227. What happened?', ['Visits were counted after joining the product lines', 'The till was switched off for half of the time', 'Visits from another branch were added by mistake'], '463 is the number of product lines in Cubao.'),
    mc('Your sales total doubled after you added a JOIN. What do you check first?', ['Whether the new table has several rows per key', 'Whether the new table has too many columns', 'Whether sales really did double this month'], 'Two matches per row means everything is counted twice.'),
    ord('Put the safe habit in order.', ['Count the rows', 'Add the JOIN', 'Count the rows again', 'Explain any difference', 'Only then add up money'], 'Two extra counts can save a whole report.'),
  ], [rc('After a join, count visits with...', ['COUNT(DISTINCT id)', 'COUNT(*)', 'SUM(id)'])]),

  L('s4u6', 4, 'What never happened', 6, [
    ex('Finding what is not there', 'Products nobody bought, customers without orders, days without sales: the useful answer is often the missing one. LEFT JOIN, then keep only the rows where the second table is empty.', code('FROM products p\nLEFT JOIN items i ON i.product_id = p.id\nWHERE i.product_id IS NULL', 'Products without a single sale')),
    sqlFrom('Which products were never sold? Show the name.', 'grocery', 'SELECT p.name FROM products p ', 'SELECT p.name FROM products p LEFT JOIN items i ON i.product_id = p.id WHERE i.product_id IS NULL', 'LEFT JOIN items i ON i.product_id = p.id WHERE i.product_id IS NULL', 'Only one: Fruitcake.'),
    sqlFrom('Which products were never sold in Malabon? Show the name.', 'grocery', 'SELECT name FROM products WHERE id NOT IN (', "SELECT name FROM products WHERE id NOT IN (SELECT i.product_id FROM items i JOIN receipts r ON r.id = i.receipt_id WHERE r.branch = 'Malabon')", "Inside the brackets: SELECT i.product_id FROM items i JOIN receipts r ON r.id = i.receipt_id WHERE r.branch = 'Malabon'", 'Candles and Fruitcake. NOT IN is a second way to ask what is missing.'),
    mc('The list inside NOT IN contains a NULL. What can happen?', ['The query returns no rows at all', 'The NULL is counted as a zero', 'The query returns every row twice'], 'SQL cannot be sure about NULL, so it says no to everything. NOT EXISTS is safer.'),
    match('Match the question to the two tables you need.', [['Products nobody bought', 'products, then items'], ['Customers without an order', 'customers, then orders'], ['Stations where no trip started', 'stations, then trips']], 'First the full list, then what happened.'),
  ], [rc('LEFT JOIN ... WHERE second.id IS NULL finds rows...', ['Without a match', 'With two matches', 'With errors'])]),

  L('s4u7', 4, 'Count only some rows', 6, [
    ex('Two counts, one query', 'WHERE removes rows for the whole query. To count only some rows next to a full count, use SUM with CASE: 1 for the rows you want, 0 for the rest.', code("SUM(CASE WHEN payment = 'cash'\n  THEN 1 ELSE 0 END) AS cash", 'Adds 1 for every cash receipt')),
    sqlFrom('For every branch, show receipts (all of them) and cash (only cash ones).', 'grocery', 'SELECT branch, COUNT(*) AS receipts, ', "SELECT branch, COUNT(*) AS receipts, SUM(CASE WHEN payment = 'cash' THEN 1 ELSE 0 END) AS cash FROM receipts GROUP BY branch", "SUM(CASE WHEN payment = 'cash' THEN 1 ELSE 0 END) AS cash FROM receipts GROUP BY branch", 'Both counts sit side by side, so the share is easy.'),
    sqlFrom('Now the share of cash in percent, with 1 decimal. Show branch and pct.', 'grocery', "SELECT branch, ROUND(100.0 * SUM(CASE WHEN payment = 'cash' THEN 1 ELSE 0 END) ", "SELECT branch, ROUND(100.0 * SUM(CASE WHEN payment = 'cash' THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct FROM receipts GROUP BY branch", '/ COUNT(*), 1) AS pct FROM receipts GROUP BY branch', 'Cubao 58.1%, Malabon 45.5%, Taguig 45.2%.'),
    mc('Why 100.0 and not 100?', ['Whole numbers would drop the decimals', 'SQL only understands numbers with a dot', 'It makes the percent a bit more exact'], '132 / 227 in whole numbers is 0.'),
    mc("Why not simply WHERE payment = 'cash'?", ['Then the full count would be gone too', 'Then the branches could not be grouped', 'Then cash would be counted two times'], 'WHERE filters before anything is counted.'),
  ], [rc('To count only some rows without losing the total, use...', ['SUM(CASE WHEN ...)', 'WHERE', 'DISTINCT'])]),

  L('s4u8', 4, 'Turn rows into columns', 7, [
    ex('A pivot table in SQL', 'People like to read months from left to right. SQL gives you months from top to bottom. To turn them, write one SUM(CASE ...) for each column you want.', rec('Wanted', [['Rows', 'One per branch'], ['Columns', 'jan, feb, mar'], ['Cells', 'Number of receipts']])),
    sqlFrom('Finish the table: add the columns feb and mar.', 'grocery', "SELECT branch, SUM(CASE WHEN strftime('%m', sold_on) = '01' THEN 1 ELSE 0 END) AS jan, ", "SELECT branch, SUM(CASE WHEN strftime('%m', sold_on) = '01' THEN 1 ELSE 0 END) AS jan, SUM(CASE WHEN strftime('%m', sold_on) = '02' THEN 1 ELSE 0 END) AS feb, SUM(CASE WHEN strftime('%m', sold_on) = '03' THEN 1 ELSE 0 END) AS mar FROM receipts GROUP BY branch", "Copy the pattern with '02' AS feb and '03' AS mar, then FROM receipts GROUP BY branch.", 'Malabon shows 0 in January, because it was not open yet.'),
    mc('Cubao reads 79, 78, 70. What do you notice?', ['It slows down a little every month', 'It grows a little every month', 'It lost half of its customers'], 'Much easier to see in columns than in nine rows.'),
    mc('When is this kind of pivot a bad idea?', ['When new values keep appearing', 'When there are only two values', 'When the counts are very small'], 'Every new value would need a new line of SQL.'),
    build('Build the column for card payments.', ['SUM(CASE', "WHEN payment = 'card'", 'THEN 1', 'ELSE 0 END)', 'AS card'], ['GROUP BY', 'HAVING'], 'One SUM(CASE ...) per column.'),
  ], [rc('In a SQL pivot, each new column is one...', ['SUM(CASE ...)', 'JOIN', 'ORDER BY'])]),

  L('s4u9', 4, 'Best sellers on every shelf', 8, [
    ex('Rank inside each group', 'Three steps: add up the units per product, number the products inside each category, then keep the first ones. The first two happen in a CTE, because the numbers must exist before you can filter on them.', code('ROW_NUMBER() OVER (\n  PARTITION BY p.category\n  ORDER BY SUM(i.qty) DESC\n) AS n', 'Starts again at 1 for every category')),
    sqlFrom('Show category, name and units of the 2 best sellers in every category.', 'grocery', `WITH ranked AS (SELECT p.category, p.name, SUM(i.qty) AS units, ROW_NUMBER() OVER (PARTITION BY p.category ORDER BY SUM(i.qty) DESC) AS n ${ITEMS_PRODUCTS} GROUP BY p.category, p.name) `, `WITH ranked AS (SELECT p.category, p.name, SUM(i.qty) AS units, ROW_NUMBER() OVER (PARTITION BY p.category ORDER BY SUM(i.qty) DESC) AS n ${ITEMS_PRODUCTS} GROUP BY p.category, p.name) SELECT category, name, units FROM ranked WHERE n <= 2`, 'SELECT category, name, units FROM ranked WHERE n <= 2', '12 rows: two for each of the six categories.'),
    mc('Why can you not write WHERE n <= 2 inside the first SELECT?', ['WHERE runs before the numbers are made', 'WHERE only works with text columns', 'WHERE cannot be used next to GROUP BY'], 'Number first, filter in the next step.'),
    mc('What changes if you remove PARTITION BY p.category?', ['The numbers run through the whole shop', 'Every product gets the number one', 'The query returns nothing at all'], 'Then n <= 2 gives you only two products in total.'),
    ord('Put the steps in order.', ['Add up the units per product', 'Number the products in each category', 'Keep numbers 1 and 2'], 'Sum, rank, filter.'),
  ], [rc('PARTITION BY category makes the numbering...', ['Restart for every category', 'Skip categories', 'Run faster'])]),

  L('s4u10', 4, 'Share of the group', 7, [
    ex('A total that stays on every row', 'GROUP BY squeezes rows together. A window sum keeps every row and writes the total of its group next to it. Then the share is one division.', code('100.0 * revenue\n  / SUM(revenue) OVER (PARTITION BY category)', 'The share inside its own category')),
    sqlFrom('For the Staples, show the name and its share of the category revenue in percent (1 decimal, called pct).', 'grocery', `WITH s AS (SELECT p.category, p.name, ${REVENUE} AS revenue ${ITEMS_PRODUCTS} GROUP BY p.category, p.name) SELECT name, `, `WITH s AS (SELECT p.category, p.name, ${REVENUE} AS revenue ${ITEMS_PRODUCTS} GROUP BY p.category, p.name) SELECT name, ROUND(100.0 * revenue / SUM(revenue) OVER (PARTITION BY category), 1) AS pct FROM s WHERE category = 'Staples'`, "ROUND(100.0 * revenue / SUM(revenue) OVER (PARTITION BY category), 1) AS pct FROM s WHERE category = 'Staples'", 'Rice 48.8%, Cooking Oil 30.2%, Instant Noodles 21%.'),
    mc('Rice has 48.8%. What is the 100% here?', ['All revenue from Staples', 'All revenue of the shop', 'All units of rice sold'], 'PARTITION BY category decides what the whole is.'),
    mc('What would OVER () with nothing inside give you?', ['The total of the whole result', 'The total of the first row', 'An error, it cannot be empty'], 'No partition means one big group.'),
    tf('Window functions: true or false?', [['They keep every row', true], ['They write a group result next to each row', true], ['They always need GROUP BY', false]], 'That is the big difference from GROUP BY.'),
  ], [rc('SUM(x) OVER (PARTITION BY g) gives...', ['The total of the group, on every row', 'One row per group', 'The biggest value'])]),

  L('s4u11', 4, 'Growth from month to month', 7, [
    ex('Look one row back', 'LAG gives you the value from the row before. This month minus last month, divided by last month: that is growth. The first month has nothing before it, so its growth is empty.', code('LAG(revenue) OVER (ORDER BY month)', "Last month's revenue on this month's row")),
    sqlFrom('Show month, revenue and last_month (the revenue one month earlier).', 'grocery', `${MONTHLY}SELECT month, revenue, `, `${MONTHLY}SELECT month, revenue, LAG(revenue) OVER (ORDER BY month) AS last_month FROM m`, 'LAG(revenue) OVER (ORDER BY month) AS last_month FROM m', 'Now both numbers sit on one row, ready to compare.'),
    sqlFrom('Show month and growth in percent (1 decimal).', 'grocery', `${MONTHLY}SELECT month, ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month)) `, `${MONTHLY}SELECT month, ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month)) / LAG(revenue) OVER (ORDER BY month), 1) AS growth FROM m`, '/ LAG(revenue) OVER (ORDER BY month), 1) AS growth FROM m', '+29.5% in February, +11.9% in March.'),
    mc('Why is the growth of January empty?', ['There is no month before it in the data', 'January had no sales, so it cannot grow', 'LAG only works from the third row on'], 'Leave it empty. A made-up 0% would be a lie.'),
    mc('You add branches to the query. What must change inside OVER?', ['Add PARTITION BY branch', 'Add ORDER BY branch DESC', 'Add WHERE branch IS NULL'], 'Otherwise Malabon in February would be compared with another branch.'),
  ], [rc('LAG(x) returns the value from...', ['The row before', 'The row after', 'The first row'])]),

  L('s4u12', 4, 'How close to the target?', 6, [
    ex('Add up as you go', "Nena's target for the first quarter is 60,000 pesos. A running total shows how far along she is after every month: SUM with ORDER BY inside OVER.", code('SUM(revenue) OVER (ORDER BY month)', 'This month plus everything before it')),
    sqlFrom('Show month and so_far (the running total of revenue).', 'grocery', `${MONTHLY}SELECT month, `, `${MONTHLY}SELECT month, SUM(revenue) OVER (ORDER BY month) AS so_far FROM m`, 'SUM(revenue) OVER (ORDER BY month) AS so_far FROM m', '14,032, then 32,207, then 52,543.'),
    sheet('Which share of the 60,000 target did she reach? Round to 2 decimals.', [['What', 'Pesos'], ['Total so far', 52543], ['Target', 60000]], '=ROUND(B2/B3,2)', 'Total divided by target, inside ROUND( , 2).', '0.88, so 12% short of the target.', ['ROUND']),
    mc('What makes SUM a running total and not a grand total?', ['The ORDER BY inside OVER', 'The GROUP BY at the end', 'The alias after AS'], 'With an order, the sum stops at the current row.'),
    mc('The running total went down in one month. What must have happened?', ['More refunds than sales that month', 'Fewer sales than the month before', 'The months are in the wrong order'], 'A smaller month only makes the line rise more slowly.'),
  ], [rc('A running total is SUM() OVER with...', ['ORDER BY', 'DISTINCT', 'LIMIT'])]),

  L('s4u13', 4, 'Weekdays and weekends', 7, [
    ex('Take a date apart', "strftime pulls one piece out of a date. '%w' is the weekday, from 0 for Sunday to 6 for Saturday. The answer is text, so compare it with '0' and '6' in quotes.", code("strftime('%w', sold_on) IN ('0', '6')", 'True on Sundays and Saturdays')),
    sqlFrom("Count the receipts on weekends and on weekdays. Show part ('weekend' or 'weekday') and receipts.", 'grocery', "SELECT CASE WHEN strftime('%w', sold_on) IN ('0', '6') THEN 'weekend' ", "SELECT CASE WHEN strftime('%w', sold_on) IN ('0', '6') THEN 'weekend' ELSE 'weekday' END AS part, COUNT(*) AS receipts FROM receipts GROUP BY part", "ELSE 'weekday' END AS part, COUNT(*) AS receipts FROM receipts GROUP BY part", '185 on weekends and 265 on weekdays.'),
    sqlFrom('There are more weekdays, so make it fair: receipts per day (1 decimal, called per_day) for each part.', 'grocery', "SELECT CASE WHEN strftime('%w', sold_on) IN ('0', '6') THEN 'weekend' ELSE 'weekday' END AS part, ROUND(1.0 * COUNT(*) ", "SELECT CASE WHEN strftime('%w', sold_on) IN ('0', '6') THEN 'weekend' ELSE 'weekday' END AS part, ROUND(1.0 * COUNT(*) / COUNT(DISTINCT sold_on), 1) AS per_day FROM receipts GROUP BY part", '/ COUNT(DISTINCT sold_on), 1) AS per_day FROM receipts GROUP BY part', '7.1 a day on weekends, 4.1 on weekdays.'),
    match('Match the code to what it gives you.', [["'%Y'", 'The year'], ["'%m'", 'The month'], ["'%d'", 'The day of the month'], ["'%w'", 'The day of the week']], 'In other databases it is EXTRACT or DATE_TRUNC, but the idea is the same.'),
  ], [rc("In SQLite, strftime('%w', d) = '0' means...", ['Sunday', 'Monday', 'January'])]),

  L('s4u14', 4, 'Morning, afternoon, evening', 6, [
    ex('Buckets that people understand', 'Nobody thinks in 24 separate hours. Group them into parts of the day with CASE. SQL reads the lines from top to bottom and stops at the first one that is true.', code("CASE\n  WHEN hour < 12 THEN 'morning'\n  WHEN hour < 17 THEN 'afternoon'\n  ELSE 'evening'\nEND AS part")),
    sqlFrom('Count the receipts per part of the day. Show part and receipts.', 'grocery', "SELECT CASE WHEN hour < 12 THEN 'morning' WHEN hour < 17 THEN 'afternoon' ", "SELECT CASE WHEN hour < 12 THEN 'morning' WHEN hour < 17 THEN 'afternoon' ELSE 'evening' END AS part, COUNT(*) AS receipts FROM receipts GROUP BY part", "ELSE 'evening' END AS part, COUNT(*) AS receipts FROM receipts GROUP BY part", 'Morning 204, evening 157, afternoon 89.'),
    mc('A sale at 10 in the morning is also "hour < 17". Why does it still count as morning?', ['The first line that is true wins', 'The last line that is true wins', 'SQL picks the smallest number'], 'So put the strictest line first.'),
    sql('How many member trips started at 7, 8 or 9 in the morning?', 'bikes', "SELECT COUNT(*) FROM trips WHERE rider = 'member' AND hour BETWEEN 7 AND 9", "WHERE rider = 'member' AND hour BETWEEN 7 AND 9", '115 of 316 member trips. That is the morning rush.'),
    mc('You leave out the ELSE. What do evening sales become?', ['NULL', 'evening', 'morning'], 'No line matched and nothing was said about the rest.'),
  ], [rc('In a CASE, SQL uses...', ['The first line that is true', 'The last line', 'All true lines'])]),

  L('s4u15', 4, 'A calmer line', 7, [
    ex('Average of the last seven days', 'First count the trips per day. Then, for every day, take the average of that day and the six before it. A week holds one of each weekday, so the weekend waves disappear.', code('AVG(trips) OVER (\n  ORDER BY day\n  ROWS BETWEEN 6 PRECEDING AND CURRENT ROW\n)')),
    sqlFrom('Show day, trips and avg7 (the 7-day average, 1 decimal).', 'bikes', 'WITH d AS (SELECT day, COUNT(*) AS trips FROM trips GROUP BY day) SELECT day, trips, ROUND(AVG(trips) OVER (ORDER BY day ', 'WITH d AS (SELECT day, COUNT(*) AS trips FROM trips GROUP BY day) SELECT day, trips, ROUND(AVG(trips) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 1) AS avg7 FROM d', 'ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 1) AS avg7 FROM d', 'trips jumps around. avg7 moves slowly.'),
    mc('6 PRECEDING AND CURRENT ROW: how many days is that?', ['7', '6', '5'], 'Six days before, plus today.'),
    mc('What is special about avg7 on the first three days?', ['It is based on fewer than seven days', 'It is always higher than the rest', 'It is empty until day seven'], 'Hide the first six days, or say that they are still warming up.'),
    bl('For a 30-day average, write ROWS BETWEEN ___ PRECEDING AND CURRENT ROW.', ['29', '30', '31'], '29 days before plus today makes 30.'),
  ], [rc('A 7-day window is ROWS BETWEEN ___ PRECEDING AND CURRENT ROW.', ['6', '7', '8'])]),

  L('s4u16', 4, 'The days with nothing', 7, [
    ex('GROUP BY cannot show a zero', 'If a branch sold nothing on a day, there is no row for that day. It does not show up as 0, it simply is not there. So start from a full list of days, then LEFT JOIN the sales to it.', code('FROM days d\nLEFT JOIN sales s ON s.day = d.day', 'Every day stays, even the empty ones')),
    sqlFrom('On how many days since February 1 did Malabon sell nothing? Start from all the days the shop was open.', 'grocery', "WITH days AS (SELECT DISTINCT sold_on FROM receipts WHERE sold_on >= '2026-02-01'), m AS (SELECT DISTINCT sold_on FROM receipts WHERE branch = 'Malabon') SELECT COUNT(*) FROM days ", "WITH days AS (SELECT DISTINCT sold_on FROM receipts WHERE sold_on >= '2026-02-01'), m AS (SELECT DISTINCT sold_on FROM receipts WHERE branch = 'Malabon') SELECT COUNT(*) FROM days LEFT JOIN m ON m.sold_on = days.sold_on WHERE m.sold_on IS NULL", 'LEFT JOIN m ON m.sold_on = days.sold_on WHERE m.sold_on IS NULL', '15 of 59 days. A plain GROUP BY would never have told you.'),
    mc('Why do the empty days matter for an average per day?', ['Without them the average looks too high', 'Without them the average looks too low', 'They do not matter, because they are zero'], 'You would divide by the good days only.'),
    mc('Which list do you start from to find empty days?', ['A calendar with every day', 'The table with the sales', 'The list of all products'], 'Start from everything that could have happened.'),
    tf('Zero days: true or false?', [['A line chart can hide missing days by joining the dots', true], ['COUNT(*) with GROUP BY day shows days with 0', false], ['COALESCE(x, 0) can turn an empty match into 0', true]], 'Empty is not the same as zero, until you say so.'),
  ], [rc('To see days with no sales, start from...', ['A full list of days', 'The sales table', 'The biggest day'])]),

  L('s4u17', 4, 'The median in SQL', 7, [
    ex('The value in the middle', 'SQLite has no MEDIAN. But you know how to find it: sort the values, number them, take the one in the middle. With an even count there are two in the middle, so average them.', code('ROW_NUMBER() OVER (ORDER BY minutes) AS pos,\nCOUNT(*) OVER () AS cnt', 'The position, and how many there are')),
    sqlFrom('Find the median trip length. Call it median.', 'bikes', 'WITH n AS (SELECT minutes, ROW_NUMBER() OVER (ORDER BY minutes) AS pos, COUNT(*) OVER () AS cnt FROM trips) SELECT AVG(minutes) AS median FROM n ', 'WITH n AS (SELECT minutes, ROW_NUMBER() OVER (ORDER BY minutes) AS pos, COUNT(*) OVER () AS cnt FROM trips) SELECT AVG(minutes) AS median FROM n WHERE pos IN ((cnt + 1) / 2, (cnt + 2) / 2)', 'WHERE pos IN ((cnt + 1) / 2, (cnt + 2) / 2)', '19 minutes.'),
    mc('The average is 30.9 minutes and the median is 19. Why are they so far apart?', ['A few very long trips pull the average up', 'The median leaves out half of the trips', 'Short trips are counted more than once'], 'Three trips of 1,440 minutes do most of the pulling.'),
    mc('With 546 trips, which positions are in the middle?', ['273 and 274', '272 and 274', 'Only 273'], '(546 + 1) / 2 is 273 in whole numbers, (546 + 2) / 2 is 274.'),
    mc('Other databases make it easier. What would you look for?', ['MEDIAN or PERCENTILE_CONT(0.5)', 'MIDDLE or CENTER_VALUE(1)', 'AVG with a filter on NULL'], 'DuckDB and Snowflake have MEDIAN. PostgreSQL has PERCENTILE_CONT.'),
  ], [rc('To find a median by hand, first...', ['Sort and number the values', 'Add them up', 'Remove the biggest'])]),

  L('s4u18', 4, 'How long do 9 in 10 take?', 7, [
    ex('p90 with row numbers', 'Bay Loop wants to give members a free ride time that covers 9 out of 10 trips. That is the 90th percentile: number the trips by length, then take the first one at or past 90% of the way.', code('WHERE pos >= 0.9 * cnt', 'From here on: the slowest 10%')),
    sqlFrom('Find p90 for each rider type. Show rider and p90.', 'bikes', 'WITH n AS (SELECT rider, minutes, ROW_NUMBER() OVER (PARTITION BY rider ORDER BY minutes) AS pos, COUNT(*) OVER (PARTITION BY rider) AS cnt FROM trips) SELECT rider, MIN(minutes) AS p90 FROM n ', 'WITH n AS (SELECT rider, minutes, ROW_NUMBER() OVER (PARTITION BY rider ORDER BY minutes) AS pos, COUNT(*) OVER (PARTITION BY rider) AS cnt FROM trips) SELECT rider, MIN(minutes) AS p90 FROM n WHERE pos >= 0.9 * cnt GROUP BY rider', 'WHERE pos >= 0.9 * cnt GROUP BY rider', 'Members: 22 minutes. Casual riders: 60.'),
    mc('What does "p90 = 22" mean for members?', ['9 in 10 trips take 22 minutes or less', 'Trips take 22 minutes on average', '22 out of 90 trips are too long'], 'Only the slowest tenth takes longer.'),
    mc('The team plans 30 free minutes for everyone. What do you point out?', ['It fits members, but many casual rides are longer', 'It fits everybody, because the average is lower', 'It fits nobody, because some trips take a day'], 'One rule, two very different groups.'),
    mc('Why is p90 better than the maximum here?', ['One lost bike would decide the maximum', 'The maximum is harder to work out', 'p90 is always a round number'], 'The maximum is 1,440 minutes, from a bike nobody returned.'),
  ], [rc('p90 is the value that ___ of the rows stay at or below.', ['90%', '10%', '50%'])]),

  L('s4u19', 4, 'The first and the last', 7, [
    ex('A date or the whole row?', 'MIN(sold_on) gives you the first date. But who, what, how did they pay? For the whole first row, number the rows inside each group and keep number 1.', code('ROW_NUMBER() OVER (\n  PARTITION BY branch\n  ORDER BY sold_on, id\n) AS pos', 'pos = 1 is the first sale')),
    sqlFrom('Show the first receipt of each branch: branch, sold_on and payment.', 'grocery', 'WITH n AS (SELECT branch, sold_on, payment, ROW_NUMBER() OVER (PARTITION BY branch ORDER BY sold_on, id) AS pos FROM receipts) ', 'WITH n AS (SELECT branch, sold_on, payment, ROW_NUMBER() OVER (PARTITION BY branch ORDER BY sold_on, id) AS pos FROM receipts) SELECT branch, sold_on, payment FROM n WHERE pos = 1', 'SELECT branch, sold_on, payment FROM n WHERE pos = 1', "Malabon's very first receipt is from February 1."),
    sqlFrom('When was each Household product last sold? Show name and last_sold.', 'grocery', 'SELECT p.name, MAX(r.sold_on) AS last_sold ', `SELECT p.name, MAX(r.sold_on) AS last_sold ${ALL_THREE} WHERE p.category = 'Household' GROUP BY p.name`, "FROM items i JOIN products p ON p.id = i.product_id JOIN receipts r ON r.id = i.receipt_id WHERE p.category = 'Household' GROUP BY p.name", 'Candles were last sold on March 10. Remember that date.'),
    mc('How do you get the LAST row of each group instead of the first?', ['Sort by the date with DESC', 'Use pos = 0 instead of 1', 'Take out PARTITION BY'], 'Turn the order around and keep number 1.'),
    mc('Why is id also in the ORDER BY?', ['It decides when two receipts share a day', 'It makes the query a lot faster to run', 'It hides receipts without a date'], 'Without a tie-breaker, the "first" row could change every time.'),
  ], [rc('For the whole first row of each group, use...', ['ROW_NUMBER() and pos = 1', 'MIN() alone', 'LIMIT 1'])]),

  L('s4u20', 4, 'Pairs from one table', 7, [
    ex('A table can meet itself', 'To see which products share a receipt, join items to itself: same receipt, two different products. The small trick a.product_id < b.product_id keeps every pair only once.', code('FROM items a\nJOIN items b\n  ON a.receipt_id = b.receipt_id\n  AND a.product_id < b.product_id')),
    sqlFrom('Show the 3 most common pairs: one, two and times.', 'grocery', 'SELECT p.name AS one, q.name AS two, COUNT(*) AS times FROM items a JOIN items b ON a.receipt_id = b.receipt_id AND a.product_id < b.product_id JOIN products p ON p.id = a.product_id JOIN products q ON q.id = b.product_id ', 'SELECT p.name AS one, q.name AS two, COUNT(*) AS times FROM items a JOIN items b ON a.receipt_id = b.receipt_id AND a.product_id < b.product_id JOIN products p ON p.id = a.product_id JOIN products q ON q.id = b.product_id GROUP BY p.name, q.name ORDER BY times DESC LIMIT 3', 'GROUP BY p.name, q.name ORDER BY times DESC LIMIT 3', 'Coffee and pandesal, together 72 times. Breakfast!'),
    mc('What would happen with <> instead of < ?', ['Every pair would appear twice, both ways', 'Every product would pair with itself', 'Only the biggest pair would be left'], 'Coffee with pandesal, and pandesal with coffee.'),
    mc('What does Nena do with this answer?', ['Put pandesal next to the coffee', 'Stop selling coffee on its own', 'Order the same amount of both'], 'A small walk for the customer, one more sale for the shop.'),
    odd3(),
  ], [rc('In a self join for pairs, a.id < b.id makes sure that...', ['Each pair appears once', 'The table is sorted', 'Nothing is empty'])]),

  L('s4u21', 4, 'Build it in steps', 7, [
    ex('One question, two steps', '"How much is an average basket?" First you need every basket, then their average. Do each step in its own CTE and give it a clear name. You can test the steps one at a time.', code('WITH baskets AS (\n  ...one row per receipt...\n)\nSELECT AVG(total) FROM baskets')),
    sqlFrom('Show the average basket per branch: branch and avg_basket (1 decimal).', 'grocery', BASKETS, `${BASKETS}SELECT branch, ROUND(AVG(total), 1) AS avg_basket FROM baskets GROUP BY branch`, 'SELECT branch, ROUND(AVG(total), 1) AS avg_basket FROM baskets GROUP BY branch', 'The youngest branch, Malabon, has the biggest baskets: 126.2.'),
    sqlFrom('How many baskets were worth more than 200 pesos?', 'grocery', BASKETS, `${BASKETS}SELECT COUNT(*) FROM baskets WHERE total > 200`, 'SELECT COUNT(*) FROM baskets WHERE total > 200', '65 of 450. The first step stays the same, only the last line changes.'),
    mc('Why not just take AVG(i.qty * p.price) after the joins?', ['That averages product lines, not baskets', 'That is not allowed with three tables', 'That leaves out the cheapest products'], 'A basket with four products would count four times.'),
    ord('Put a good way of working in order.', ['Write the first step', 'Look at a few of its rows', 'Write the next step on top of it', 'Check the total against a number you trust'], 'Small steps, small mistakes.'),
  ], [rc('WITH name AS (...) creates a...', ['Named step you can query', 'New database', 'Chart'])]),

  L('s4u22', 4, 'Find the bug', 7, [
    ex('Every analyst does this daily', 'A query that fails is easy: read the message. A query that runs but gives a wrong number is the dangerous one. Read it slowly, clause by clause, and test the parts.'),
    spot('This should show branches with more than 100 receipts. Tap the wrong part.', ['SELECT branch, COUNT(*)', 'FROM receipts', 'GROUP BY branch', 'WHERE COUNT(*) > 100'], 3, 'HAVING COUNT(*) > 100', 'Conditions on a count go into HAVING.'),
    spot('This should count trips without a distance, but it returns 0. Tap the wrong part.', ['SELECT COUNT(*)', 'FROM trips', 'WHERE km = NULL'], 2, 'WHERE km IS NULL', 'Nothing is ever equal to NULL, not even NULL.'),
    spot('The names in this result are wrong. Tap the wrong part.', ['SELECT p.name, i.qty', 'FROM items i', 'JOIN products p', 'ON p.id = i.receipt_id'], 3, 'ON p.id = i.product_id', 'It joined the product id with a receipt id.'),
    sql("A teammate wrote rider = 'Casual' and got 0 trips. Write it correctly: how many casual trips were there in May? (day starts with 2026-05)", 'bikes', "SELECT COUNT(*) FROM trips WHERE rider = 'casual' AND day LIKE '2026-05%'", "WHERE rider = 'casual' AND day LIKE '2026-05%'", "Text must match exactly, so 'Casual' finds nothing."),
    mc('Your query returns no rows and you expected many. What do you try first?', ['Remove the filters and add them back one by one', 'Write the whole query again from the beginning', 'Add DISTINCT and see if the rows come back'], 'The filter that empties the result is your suspect.'),
  ], [rc('To filter on COUNT(*), use...', ['HAVING', 'WHERE', 'ON'])]),

  L('s4u23', 4, 'Make it fast', 5, [
    ex('Read less', 'A slow query usually reads too much. Ask only for the columns you need, filter early, and let an index do the searching. An index works like the one at the back of a book: jump to the page instead of reading everything.'),
    sort('Faster or slower on a table with 50 million rows?', ['Faster', 'Slower'], [['Selecting 3 columns', 0], ['SELECT * with 80 columns', 1], ['Filtering to one week', 0], ['Joining first, filtering at the end', 1]], 'The less it reads, the faster it answers.'),
    mc('What does an index on sold_on help with?', ['Finding the rows of one date quickly', 'Making every column take less space', 'Keeping wrong dates out of the table'], 'It is a sorted list that points to the rows.'),
    mc('Your cloud database charges for the data it reads. What saves money?', ['Naming only the columns you need', 'Adding LIMIT 10 to every query', 'Writing the whole query in capitals'], 'In many warehouses LIMIT does not reduce what is read.'),
    mc('A query runs for 20 minutes. What is a good first test?', ['Run it on one day of data', 'Run it again and hope', 'Run it in two windows at once'], 'Get it right on a small piece, then run it on everything.'),
  ], [rc('An index makes it faster to...', ['Find rows', 'Add columns', 'Draw charts'])]),

  L('s4u24', 4, 'Save a query as a view', 5, [
    ex('A query with a name', 'If five people need the same clean table, do not send the query around. Save it as a view. It stores the question, not the answer, so it is always up to date.', code('CREATE VIEW daily_sales AS\nSELECT sold_on, COUNT(*) AS receipts\nFROM receipts\nGROUP BY sold_on')),
    build('Build the start of a view called weekend_sales.', ['CREATE', 'VIEW', 'weekend_sales', 'AS', 'SELECT ...'], ['TABLE', 'INSERT'], 'CREATE VIEW name AS, followed by the query.'),
    mc('New receipts arrive tomorrow. What does a view show then?', ['The new receipts too, it runs the query again', 'Only the receipts from the day it was made', 'Nothing, until somebody makes it once more'], 'A view keeps the question, not a copy of the rows.'),
    match('Match the need to the tool.', [['One extra step inside one query', 'CTE (WITH)'], ['The same clean table for a whole team', 'View'], ['A heavy result, stored for speed', 'Table or materialized view']], 'From one query, to a team, to a big system.'),
    mc('What is the best thing about a shared view?', ['Everyone uses the same definition', 'Everyone can write in the same table', 'Everyone gets a faster computer'], 'One definition of "active customer", not five.'),
  ], [rc('A view stores...', ['The query', 'A copy of the rows', 'A chart'])]),

  L('s4u25', 4, 'Practice: questions from Nena', 9, [
    ex('She calls every Monday', 'No new ideas here, just real questions. Read each one twice, choose your tables, and write.'),
    sqlFrom('"How much money did we make in March?" Show revenue.', 'grocery', `SELECT ${REVENUE} AS revenue ${ALL_THREE} `, `SELECT ${REVENUE} AS revenue ${ALL_THREE} WHERE r.sold_on >= '2026-03-01'`, "WHERE r.sold_on >= '2026-03-01' is enough, because the data ends in March.", '20,336 pesos.'),
    sqlFrom('"Which branch sells the most rice?" Show branch and units, highest first.', 'grocery', `SELECT r.branch, SUM(i.qty) AS units ${ALL_THREE} `, `SELECT r.branch, SUM(i.qty) AS units ${ALL_THREE} WHERE p.name = 'Rice' GROUP BY r.branch ORDER BY units DESC`, "WHERE p.name = 'Rice' GROUP BY r.branch ORDER BY units DESC", 'Order the next delivery with this in mind.'),
    sql('"How many receipts had 4 or more different products?"', 'grocery', 'SELECT COUNT(*) FROM (SELECT receipt_id FROM items GROUP BY receipt_id HAVING COUNT(*) >= 4)', 'First group items by receipt_id HAVING COUNT(*) >= 4, then count those rows in an outer query.', '47 of 450, about 1 in 10. Big baskets are rare here.'),
    sql('"What does the average Fresh product cost the customer?" Show the average price.', 'grocery', "SELECT AVG(price) FROM products WHERE category = 'Fresh'", "AVG(price) from products, WHERE category = 'Fresh'.", '59.5 pesos. This one needed only one table.'),
  ], [rc('Before writing a query, first choose...', ['The tables you need', 'The colors', 'The LIMIT'])]),

  L('s4u26', 4, 'Practice: the bike team', 9, [
    ex('Bay Loop needs answers', 'Three tables again: trips, weather and stations. Leave out the three trips of 1,440 minutes when you work with length.'),
    sql('How many trips started in each area? Show area and trips, most first.', 'bikes', 'SELECT s.area, COUNT(*) AS trips FROM trips t JOIN stations s ON s.id = t.start_id GROUP BY s.area ORDER BY trips DESC', 'JOIN stations s ON s.id = t.start_id, then GROUP BY s.area.', 'Pasay leads with 251. It is by the bay.'),
    sqlFrom('How many trips did each rider type take on rainy days? Show rider and trips.', 'bikes', 'SELECT t.rider, COUNT(*) AS trips FROM trips t ', 'SELECT t.rider, COUNT(*) AS trips FROM trips t JOIN weather w ON w.day = t.day WHERE w.rain_mm > 0 GROUP BY t.rider', 'JOIN weather w ON w.day = t.day WHERE w.rain_mm > 0 GROUP BY t.rider', '89 for members and 52 for casual riders. Both ride much less when it rains.'),
    sql('What share of trips ended at the station where they started? In percent, 1 decimal.', 'bikes', 'SELECT ROUND(100.0 * SUM(CASE WHEN start_id = end_id THEN 1 ELSE 0 END) / COUNT(*), 1) FROM trips', '100.0 * SUM(CASE WHEN start_id = end_id THEN 1 ELSE 0 END) / COUNT(*)', '30.6%. Those are round trips, probably for fun.'),
    sqlFrom('Which stations lose the most bikes? Show name and lost (starts minus ends) for the 2 biggest.', 'bikes', 'SELECT s.name, SUM(CASE WHEN t.start_id = s.id THEN 1 ELSE 0 END) - SUM(CASE WHEN t.end_id = s.id THEN 1 ELSE 0 END) AS lost FROM stations s JOIN trips t ON s.id IN (t.start_id, t.end_id) ', 'SELECT s.name, SUM(CASE WHEN t.start_id = s.id THEN 1 ELSE 0 END) - SUM(CASE WHEN t.end_id = s.id THEN 1 ELSE 0 END) AS lost FROM stations s JOIN trips t ON s.id IN (t.start_id, t.end_id) GROUP BY s.name ORDER BY lost DESC LIMIT 2', 'GROUP BY s.name ORDER BY lost DESC LIMIT 2', 'Both bay stations. A truck has to bring bikes back there.'),
  ], [rc('More trips start than end at a station. It will run...', ['Out of bikes', 'Out of space', 'Out of riders'])]),

  L('s4u27', 4, 'Practice: profit, not revenue', 8, [
    ex('What is left at the end', 'Revenue is what customers pay. Profit is what stays after the shop has paid for the goods. The product with the most revenue is often not the one that earns the most.', code('SUM(i.qty * (p.price - p.cost))', 'Profit')),
    sql('Show the 3 products with the most profit: name and profit, highest first.', 'grocery', `SELECT p.name, SUM(i.qty * (p.price - p.cost)) AS profit ${ITEMS_PRODUCTS} GROUP BY p.name ORDER BY profit DESC LIMIT 3`, 'SUM(i.qty * (p.price - p.cost)) AS profit, GROUP BY p.name, ORDER BY profit DESC, LIMIT 3.', 'Pandesal, water and noodles. Rice is not even in the top 3.'),
    sqlFrom('Show the margin per category in percent of revenue (1 decimal): category and margin, highest first.', 'grocery', `SELECT p.category, ROUND(100.0 * SUM(i.qty * (p.price - p.cost)) / ${REVENUE}, 1) AS margin `, `SELECT p.category, ROUND(100.0 * SUM(i.qty * (p.price - p.cost)) / ${REVENUE}, 1) AS margin ${ITEMS_PRODUCTS} GROUP BY p.category ORDER BY margin DESC`, 'FROM items i JOIN products p ON p.id = i.product_id GROUP BY p.category ORDER BY margin DESC', 'Snacks keep 40.8 of every 100 pesos, Staples only 16.9.'),
    sql('Which single product earns the most per unit sold (price minus cost)? Show name and per_unit, only the top one.', 'grocery', 'SELECT name, price - cost AS per_unit FROM products ORDER BY per_unit DESC LIMIT 1', 'price - cost AS per_unit, ORDER BY per_unit DESC, LIMIT 1.', 'Fruitcake: 70 pesos each. Too bad that nobody has ever bought one.'),
    mc('What do you learn from the fruitcake?', ['A high margin means nothing without sales', 'A high price always brings in more money', 'A product should never cost over 200 pesos'], 'Profit = margin per unit × units. Zero units, zero profit.'),
  ], [rc('Profit per unit is...', ['price − cost', 'price × qty', 'cost ÷ price'])]),

  L('s4u28', 4, 'Interview set: windows', 9, [
    ex('The questions they really ask', 'Window functions are a favorite in interviews. Say your plan out loud before you write: what is one row, what is the group, what is the order.'),
    sqlFrom('"Find the product with the second-highest number of units sold." Show its name.', 'grocery', `WITH s AS (SELECT p.name, ROW_NUMBER() OVER (ORDER BY SUM(i.qty) DESC) AS n ${ITEMS_PRODUCTS} GROUP BY p.name) `, `WITH s AS (SELECT p.name, ROW_NUMBER() OVER (ORDER BY SUM(i.qty) DESC) AS n ${ITEMS_PRODUCTS} GROUP BY p.name) SELECT name FROM s WHERE n = 2`, 'SELECT name FROM s WHERE n = 2', 'Pandesal, right behind coffee.'),
    sqlFrom('"On how many days did Bay Loop have more trips than the day before?"', 'bikes', 'WITH d AS (SELECT day, COUNT(*) AS trips FROM trips GROUP BY day), c AS (SELECT day, trips, LAG(trips) OVER (ORDER BY day) AS before FROM d) ', 'WITH d AS (SELECT day, COUNT(*) AS trips FROM trips GROUP BY day), c AS (SELECT day, trips, LAG(trips) OVER (ORDER BY day) AS before FROM d) SELECT COUNT(*) FROM c WHERE trips > before', 'SELECT COUNT(*) FROM c WHERE trips > before', '27 days. LAG in one step, compare in the next.'),
    sql('"What percent of all receipts does each branch have?" Use a window sum. Show branch and pct (1 decimal).', 'grocery', 'SELECT branch, ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS pct FROM receipts GROUP BY branch', '100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), with GROUP BY branch.', '50.4, 32.4 and 17.1. SUM(COUNT(*)) OVER () adds up the groups.'),
    match('Match the task to the function.', [['Number the rows, no ties', 'ROW_NUMBER'], ['Same rank for ties, then a gap', 'RANK'], ['Same rank for ties, no gap', 'DENSE_RANK'], ['The value one row earlier', 'LAG']], 'Learn these four and you can answer most window questions.'),
    mc('You have no idea how to start. What is the best thing to say?', ['"Let me say what one row of the result looks like"', '"I have never seen this, so I would rather skip it"', '"Give me a minute, please do not look at my screen"'], 'Interviewers listen to how you think, not only to the answer.'),
  ], [rc('Ties share a rank and leave a gap after them with...', ['RANK', 'DENSE_RANK', 'ROW_NUMBER'])]),
];

function odd3() {
  return tf('Pairs: true or false?', [['Popular products appear in many pairs, even by chance', true], ['A pair that is bought together often is always a good bundle', false], ['Two people on one receipt still count as one basket', true]], 'The Exploring stage shows how to measure if a pair is more than chance.');
}
