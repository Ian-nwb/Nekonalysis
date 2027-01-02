import { bar, bl, build, chartpick, ex, fx, L, line, list, match, mc, ord, py, rc, reflect, sheet, sort, spot, sql, sqlFrom, tbl, tf } from '../build';
import { Lesson } from '../types';

// Stage 25: a dashboard for a grocery chain, built part by part.

const MONTHS = [
  ['Month', 'Sales', 'Receipts'],
  ['Jan', 14032, 128],
  ['Feb', 18175, 150],
  ['Mar', 20336, 172],
];
const BRANCH = [
  ['Branch', 'Sales', 'Profit'],
  ['Cubao', 24991, 6311],
  ['Taguig', 17838, 4358],
  ['Malabon', 9714, 2377],
];
const JOINED = 'FROM receipts r JOIN items i ON i.receipt_id = r.id JOIN products p ON p.id = i.product_id';

export const report: Lesson[] = [
  L('br01', 25, 'Who reads it, and why', 5, [
    ex('Your project', "Aling Nena owns three grocery branches. She wants one page she can check every Monday. Before any chart, learn what she decides with it."),
    mc('Your first question to her:', ['What do you decide on Mondays?', 'Which colors do you like?', 'Do you want 3D charts?'], 'The decisions pick the numbers.'),
    match('Match the decision to the measure.', [['Reorder stock', 'units sold per product'], ['Staff a branch', 'receipts per hour'], ['Judge a month', 'sales and profit'], ['Card machine', 'share by payment']], 'No decision, no chart.'),
    sort('On the page or not?', ['On the dashboard', 'Leave off'], [['Weekly sales', 0], ['Profit by branch', 0], ['Every receipt row', 1], ['Database table names', 1]], 'One page means choosing.'),
  ], [rc('A dashboard starts from', ['The decisions of its reader', 'Available charts', 'All columns'])]),

  L('br02', 25, 'Facts and dimensions', 6, [
    ex('The model', 'A fact table records events (items sold). Dimension tables describe them (products, receipts).', list(['items: what was sold, how many', 'products: name, category, cost, price', 'receipts: day, hour, branch, payment'], 'Nena\'s model')),
    sort('Fact or dimension?', ['Fact', 'Dimension'], [['items', 0], ['products', 1], ['receipts details', 1]], 'Facts are counted; dimensions slice them.'),
    sql('Check the key: how many items have no matching product? (n)', 'grocery', 'SELECT COUNT(*) AS n FROM items i LEFT JOIN products p ON p.id = i.product_id WHERE p.id IS NULL OR 1 = 0', 'LEFT JOIN, then look for NULL.', 'Zero: every sale can be priced.'),
    mc('Why check that before building?', ['Unmatched sales would vanish from totals', 'It makes queries pretty', 'Charts need NULLs'], 'A silent gap is the worst bug.'),
  ], [rc('A fact table holds', ['Events you count or add up', 'Descriptions', 'Colors'])]),

  L('br03', 25, 'The main measures', 6, [
    ex('Define once', 'Sales is quantity times price. Profit is quantity times (price minus cost).', fx('profit = qty * (price - cost)', 'defined once, used everywhere')),
    sql('Total sales, rounded (sales).', 'grocery', `SELECT ROUND(SUM(i.qty * p.price)) AS sales FROM items i JOIN products p ON p.id = i.product_id`, 'Join items to products, sum qty * price.', 'The headline number.'),
    sql('Total profit, rounded (profit).', 'grocery', 'SELECT ROUND(SUM(i.qty * (p.price - p.cost))) AS profit FROM items i JOIN products p ON p.id = i.product_id', 'qty * (price - cost)', 'Sales show size; profit shows health.'),
    sheet('Profit margin of all branches together, as a fraction with 3 decimals.', BRANCH, '=ROUND(SUM(C2:C4)/SUM(B2:B4),3)', 'Total profit / total sales.', 'Divide the totals. Do not average the branch margins.', ['SUM']),
  ], [rc('Total margin is', ['total profit / total sales', 'average of margins', 'profit - sales'])]),

  L('br04', 25, 'KPI cards', 5, [
    ex('Big numbers', 'A card shows one number, its period, and how it compares.', tbl('card', ['part', 'value'], [['label', 'Sales, March'], ['number', '20,336'], ['compare', '+12% vs Feb']])),
    sheet('Change in sales from February to March, as a fraction with 3 decimals.', MONTHS, '=ROUND((B4-B3)/B3,3)', '(Mar - Feb) / Feb', 'A number alone cannot say good or bad.', ['ROUND']),
    mc('Which card is best?', ['Sales March: 20,336 (+12% vs Feb)', '20336.0000', 'Sales: a lot'], 'Period and comparison included.'),
    build('Build a card label.', ['Profit,', 'March 2026,', 'all branches'], ['stuff', 'number 2'], 'No guessing what it counts.'),
  ], [rc('A KPI card needs', ['Period and comparison', 'A 3D icon', 'Ten decimals'])]),

  L('br05', 25, 'Trend over time', 5, [
    ex('Monthly line', 'A line answers: are we going up or down?', line('Sales by month', [['Jan', 14032], ['Feb', 18175], ['Mar', 20336]])),
    sql('Sales per month (month, sales), rounded.', 'grocery', `SELECT SUBSTR(r.sold_on, 1, 7) AS month, ROUND(SUM(i.qty * p.price)) AS sales ${JOINED} GROUP BY month ORDER BY month`, 'SUBSTR(sold_on, 1, 7) is the month.', 'This is the data behind the line.'),
    mc('February jumped. What must the dashboard mention?', ['Malabon opened on February 1', 'February is lucky', 'Nothing'], 'A new shop is not the old shops growing.'),
    sql('Sales per month without Malabon (month, sales), rounded.', 'grocery', `SELECT SUBSTR(r.sold_on, 1, 7) AS month, ROUND(SUM(i.qty * p.price)) AS sales ${JOINED} WHERE r.branch <> 'Malabon' GROUP BY month ORDER BY month`, "Add WHERE branch <> 'Malabon'.", 'Like-for-like: the same shops in every month.'),
  ], [rc('Like-for-like compares', ['The same shops across periods', 'Any two numbers', 'Different measures'])]),

  L('br06', 25, 'Compare branches', 5, [
    ex('Bars, sorted', 'Bars compare categories. Sort them so the order is the message.', bar('Sales by branch', [['Cubao', 24991], ['Taguig', 17838], ['Malabon', 9714]], 'Cubao')),
    sql('Sales and profit per branch (branch, sales, profit), rounded, best sales first.', 'grocery', `SELECT r.branch, ROUND(SUM(i.qty * p.price)) AS sales, ROUND(SUM(i.qty * (p.price - p.cost))) AS profit ${JOINED} GROUP BY r.branch ORDER BY sales DESC`, 'Group the joined rows by branch.', 'Malabon has had one month less.'),
    mc('Fairer way to compare Malabon:', ['Sales per open day', 'Total since January', 'Alphabetical order'], 'Same basis for everyone.'),
    chartpick('Tap the branch with the highest sales.', 'Sales by branch', [['Taguig', 17838], ['Cubao', 24991], ['Malabon', 9714]], 'Cubao', 'Sorted bars would have made this instant.'),
  ], [rc('Best chart to compare categories', ['Sorted bars', 'Pie with 12 slices', 'Line'])]),

  L('br07', 25, 'Top products', 5, [
    ex('A short list', 'Show the few that matter, not all twenty-four.'),
    sql('Top 5 products by profit (name, profit), rounded.', 'grocery', 'SELECT p.name, ROUND(SUM(i.qty * (p.price - p.cost))) AS profit FROM items i JOIN products p ON p.id = i.product_id GROUP BY p.name ORDER BY SUM(i.qty * (p.price - p.cost)) DESC LIMIT 5', 'Group by name, order by profit, LIMIT 5.', 'Profit ranking can differ from units ranking.'),
    mc('Why might the best seller not be top profit?', ['It has a thin margin', 'It is spelled oddly', 'Databases sort randomly'], 'Units and money tell different stories.'),
    build('Build the list title.', ['Top 5 products', 'by profit,', 'Jan to Mar'], ['by vibes', 'all of them'], 'What is ranked, by what, when.'),
  ], [rc('A top list should say', ['Ranked by what and when', 'Every product', 'Only names'])]),

  L('br08', 25, 'Filters that stay honest', 5, [
    ex('Let her slice', 'A branch filter changes every number on the page. Each chart must follow it, and the page must show which filter is on.'),
    sql('Payment share in Taguig: receipts per payment (payment, n), most first.', 'grocery', "SELECT payment, COUNT(*) AS n FROM receipts WHERE branch = 'Taguig' GROUP BY payment ORDER BY n DESC", "WHERE branch = 'Taguig'", 'The same query with a filter: that is all a dashboard filter does.'),
    tf('True or false?', [['The page should show the active filter', true], ['One chart may ignore the filter silently', false], ['A filtered total should say so', true]], 'Silent filters cause wrong decisions.'),
    mc('A total looks far too small on Monday. Check first:', ['Which filter is left on', 'The font', 'The weekday name'], 'The most common dashboard scare.'),
  ], [rc('A dashboard filter should', ['Apply everywhere and be visible', 'Hide itself', 'Change one chart only'])]),

  L('br09', 25, 'Build it in Python', 6, [
    ex('Same numbers, as code', 'receipts.csv, items.csv and products.csv hold the same data. A script rebuilds the dashboard numbers in seconds.'),
    py('Merge items with products and print total sales.', ['import pandas as pd', "items = pd.read_csv('items.csv')", "products = pd.read_csv('products.csv')", "df = items.merge(products, left_on='product_id', right_on='id')", "print((df['qty'] * df['price']).sum())"], 'merge on product_id and id, then multiply and sum.', 'It matches the SQL total.', { from: 3, use: ['merge'] }),
    py('Print units sold per category.', ['import pandas as pd', "items = pd.read_csv('items.csv')", "products = pd.read_csv('products.csv')", "df = items.merge(products, left_on='product_id', right_on='id')", "print(df.groupby('category')['qty'].sum())"], 'groupby category, sum qty.', 'One more card for the page.', { from: 3, use: ['groupby'] }),
    py('Print the number of receipts per branch.', ['import pandas as pd', "receipts = pd.read_csv('receipts.csv')", "print(receipts['branch'].value_counts())"], 'value_counts on branch.', 'Traffic, branch by branch.', { from: 2, use: ['value_counts'] }),
  ], [rc('Why script the numbers?', ['They rebuild the same way each time', 'To avoid checking', 'Charts need code'])]),

  L('br10', 25, 'Lay out the page', 5, [
    ex('Top to bottom', 'Headline cards first, then the trend, then the breakdowns. Eyes start top left.'),
    ord('Order the page from the top.', ['KPI cards', 'Monthly trend', 'Branch bars', 'Top products list'], 'From summary to detail.'),
    sort('Keep or cut?', ['Keep', 'Cut'], [['One title with the period', 0], ['3D pie of 24 products', 1], ['Comparison to last month', 0], ['Rainbow gridlines', 1]], 'Every mark should earn its place.'),
    mc('Nena reads it on her phone. You:', ['Stack cards in one column', 'Shrink everything', 'Add a second page of tables'], 'Design for where it is read.'),
  ], [rc('Most important numbers go', ['Top left, first', 'Bottom right', 'On page 3'])]),

  L('br11', 25, 'Refresh with new rows', 6, [
    ex('April arrives', 'A dashboard is only useful if new data flows in. Never type numbers into charts.'),
    mc('The right way to refresh:', ['Append rows and rerun the same queries', 'Edit the chart labels by hand', 'Build a new dashboard monthly'], 'Logic stays, data changes.'),
    sql('Freshness check: the newest sale day (latest).', 'grocery', 'SELECT MAX(sold_on) AS latest FROM receipts', 'MAX(sold_on)', 'Print this on the page: "Data up to 31 March".'),
    sql('Receipts per month (month, n): is any month strangely small?', 'grocery', 'SELECT SUBSTR(sold_on, 1, 7) AS month, COUNT(*) AS n FROM receipts GROUP BY month ORDER BY month', 'Group by month.', 'A half-loaded month shows up here first.'),
  ], [rc('A dashboard should show', ['How recent its data is', 'Your name large', 'No dates'])]),

  L('br12', 25, 'Catch a broken number', 6, [
    ex('Before Nena sees it', 'Compare each new number with a normal range. Odd is not always wrong, but it must be explained.'),
    sql('Candles sold per day, top 3 (sold_on, n). Candles are product_id 16.', 'grocery', 'SELECT r.sold_on, SUM(i.qty) AS n FROM receipts r JOIN items i ON i.receipt_id = r.id WHERE i.product_id = 16 GROUP BY r.sold_on ORDER BY n DESC, r.sold_on LIMIT 3', 'Join, filter the product, sum per day.', 'March 10 stands far above the rest.'),
    mc('March 10 is a spike: brownout, everyone bought candles. You:', ['Keep it and add a note', 'Delete the day', 'Divide it in half'], 'Real events stay, with an explanation.'),
    match('Symptom to likely cause.', [['Sales suddenly zero', 'feed did not load'], ['Sales exactly doubled', 'rows loaded twice'], ['One branch missing', 'new spelling or outage'], ['Huge spike', 'real event or typo']], 'You met all of these in stage 23.'),
  ], [rc('Sales exactly doubled overnight', ['Check for rows loaded twice', 'Celebrate', 'Ignore it'])]),

  L('br13', 25, 'Explain it in words', 5, [
    ex('Under the charts', 'Two or three sentences say what changed and what to do. Charts show; words decide.'),
    build('Build the summary line.', ['March sales', 'rose 12%', 'over February,', 'with a one-day candle spike'], ['go brrr', 'for no reason'], 'What, how much, and why.'),
    spot('Tap the mistake.', ['Sales', 'rose', 'from 18,175', 'to 20,336:', '+21%.'], 4, '+12%.', '(20336 - 18175) / 18175 is about 12%.'),
    mc('Best closing line:', ['Stock more candles before storm season', 'See charts above', 'Data is interesting'], 'An action she can take.'),
  ], [rc('Dashboard text should', ['Say what changed and what to do', 'Repeat every number', 'Be blank'])]),

  L('br14', 25, 'Boss: ship the Monday page', 8, [
    ex('Hand it to Nena', 'Cards, trend, branches, products, and a freshness date.'),
    sql('One row of cards: receipts, sales and profit, rounded.', 'grocery', `SELECT COUNT(DISTINCT r.id) AS receipts, ROUND(SUM(i.qty * p.price)) AS sales, ROUND(SUM(i.qty * (p.price - p.cost))) AS profit ${JOINED}`, 'COUNT(DISTINCT r.id) because the join repeats receipts.', 'Without DISTINCT you would count items, not receipts.'),
    sql('Average basket per branch: sales divided by receipts (branch, basket), rounded, highest first.', 'grocery', `SELECT r.branch, ROUND(SUM(i.qty * p.price) / COUNT(DISTINCT r.id)) AS basket ${JOINED} GROUP BY r.branch ORDER BY SUM(i.qty * p.price) / COUNT(DISTINCT r.id) DESC`, 'SUM(...) / COUNT(DISTINCT r.id)', 'One number that compares branches fairly.'),
    ord('Final checks before sending.', ['Data is up to date', 'Totals match across charts', 'Odd values explained', 'Send it'], 'Check, then ship.'),
    reflect('Describe your dashboard and one action in a few sentences.', 'Cards for sales, profit and receipts; a monthly line; branch bars; top five products. Sales rose 12% in March. The March 10 spike was candles in a brownout, so keep candle stock ready.'),
  ], [rc('Counting receipts after joining items needs', ['COUNT(DISTINCT r.id)', 'COUNT(*)', 'SUM(r.id)'])]),
];
