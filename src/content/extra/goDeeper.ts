import { bl, build, code, ex, fx, L, list, match, mc, ord, py, rc, reflect, sheet, sort, spot, sql, sqlFrom, tbl, tf } from '../build';
import { Lesson } from '../types';

// Stage 27: longer lessons that go further into the same cases: windows, steps, shares, traps.

const DAYS = [
  ['Day', 'Done'],
  ['Mon', 20],
  ['Tue', 26],
  ['Wed', 23],
  ['Thu', 35],
];
const GROUPS = [
  ['Device', 'Users', 'Orders'],
  ['Phone', 300, 48],
  ['Laptop', 200, 30],
];
const DONE = "FROM deliveries WHERE status = 'delivered'";

export const goDeeper: Lesson[] = [
  L('gd01', 27, 'Running totals', 9, [
    ex('A total that grows', 'A running total adds each row to everything before it. SQL does it with a window: SUM(...) OVER (ORDER BY ...). The rows stay, and each one gets a total so far.', code('SUM(loans) OVER (ORDER BY day)')),
    sql('Total desk loans per day (day, n), by day.', 'library', 'SELECT day, SUM(loans) AS n FROM desk GROUP BY day ORDER BY day', 'Group by day first.', 'One row per open day. This is what the window will walk over.'),
    ex('Window after grouping', 'Wrap the daily totals in a WITH step, then add the window on top. One step, one job.', code('WITH d AS (...)\nSELECT day, n,\n  SUM(n) OVER (ORDER BY day)\nFROM d')),
    sqlFrom('Add a running total called so_far.', 'library', 'WITH d AS (SELECT day, SUM(loans) AS n FROM desk GROUP BY day)', 'WITH d AS (SELECT day, SUM(loans) AS n FROM desk GROUP BY day) SELECT day, n, SUM(n) OVER (ORDER BY day) AS so_far FROM d ORDER BY day', 'SUM(n) OVER (ORDER BY day)', 'The last row equals the month total: a free check.'),
    sheet('What is the running total at Wed?', DAYS, '=SUM(B2:B4)', 'Add the days up to Wednesday.', 'A running total in a sheet is the same idea: a range that grows.', ['SUM']),
    mc('The last running total is not the month total. What is likely?', ['A filter or join dropped or doubled rows', 'Running totals are approximate', 'The month is too short'], 'Use the last row to test your own query.'),
    build('Build the window.', ['SUM(n)', 'OVER', '(ORDER BY day)', 'AS so_far'], ['GROUP BY day', 'WHERE day'], 'OVER makes it a window; no rows disappear.'),
  ], [rc('A window function', ['Adds a column and keeps every row', 'Collapses rows', 'Deletes rows'])]),

  L('gd02', 27, 'Rank inside a group', 9, [
    ex('PARTITION BY', 'PARTITION BY restarts the window for each group. ROW_NUMBER then numbers the rows inside it: the best day of each branch, in one query.'),
    sql('Number each branch day from busiest to quietest (branch, day, loans, pos). Break ties by day. Show only Hillside, first 3.', 'library', "SELECT branch, day, loans, ROW_NUMBER() OVER (PARTITION BY branch ORDER BY loans DESC, day) AS pos FROM desk WHERE branch = 'Hillside' ORDER BY pos LIMIT 3", 'ROW_NUMBER() OVER (PARTITION BY branch ORDER BY loans DESC, day)', 'A tie-breaker makes the answer the same every run.'),
    sqlFrom('Keep only the busiest day of every branch (branch, day, loans).', 'library', 'WITH r AS (SELECT branch, day, loans, ROW_NUMBER() OVER (PARTITION BY branch ORDER BY loans DESC, day) AS pos FROM desk)', 'WITH r AS (SELECT branch, day, loans, ROW_NUMBER() OVER (PARTITION BY branch ORDER BY loans DESC, day) AS pos FROM desk) SELECT branch, day, loans FROM r WHERE pos = 1 ORDER BY branch', 'Filter pos = 1 in the outer query.', 'This "top one per group" shape appears in almost every interview.'),
    mc('Why can\'t WHERE pos = 1 sit in the same SELECT?', ['Windows are worked out after WHERE', 'pos is a reserved word', 'It can, always'], 'So the window goes in a step, and the filter after it.'),
    match('Which function for which need?', [['ROW_NUMBER', 'exactly one winner'], ['RANK', 'ties share, then a gap'], ['DENSE_RANK', 'ties share, no gap'], ['LAG', 'the row before']], 'Pick by how ties should behave.'),
    tf('True or false?', [['PARTITION BY restarts the numbering', true], ['RANK always gives different numbers', false], ['A tie-breaker keeps results stable', true]], 'Decide about ties on purpose.'),
  ], [rc('Top one per group', ['ROW_NUMBER with PARTITION BY, then filter', 'MAX alone', 'LIMIT 1'])]),

  L('gd03', 27, 'Moving averages', 9, [
    ex('Smooth the noise', 'Daily numbers jump around, weekends most of all. A 7-day moving average takes today and the six days before, so every point holds one of each weekday.', code('AVG(n) OVER (ORDER BY day\n  ROWS BETWEEN 6 PRECEDING\n  AND CURRENT ROW)')),
    sql('Completed orders per day (day, n). Show the first 7.', 'delivery', `SELECT day, COUNT(*) AS n ${DONE} GROUP BY day ORDER BY day LIMIT 7`, 'Group by day.', 'See how much one day differs from the next.'),
    sqlFrom('Add the 7-day average (ma), rounded to 1. Show days from 2026-06-19 to 2026-06-26.', 'delivery', `WITH d AS (SELECT day, COUNT(*) AS n ${DONE} GROUP BY day), m AS (SELECT day, n, ROUND(AVG(n) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 1) AS ma FROM d)`, `WITH d AS (SELECT day, COUNT(*) AS n ${DONE} GROUP BY day), m AS (SELECT day, n, ROUND(AVG(n) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 1) AS ma FROM d) SELECT day, n, ma FROM m WHERE day BETWEEN '2026-06-19' AND '2026-06-26' ORDER BY day`, 'Filter in the last SELECT, after the average is made.', 'Filter last, or the first days lose their history.'),
    mc('Why are the first six averages less trustworthy?', ['They have fewer than seven days behind them', 'June is short', 'AVG rounds them'], 'Say so, or leave them off the chart.'),
    sheet('Average of the last 3 days, ending Thu, rounded to 1.', DAYS, '=ROUND(AVERAGE(B3:B5),1)', 'AVERAGE the last three cells.', 'The window slides down one row for the next day.', ['AVERAGE']),
    bl('A 7-day window is popular because it ___.', ['holds every weekday once', 'is lucky', 'needs no data'], 'Weekend effects cancel out.'),
  ], [rc('A moving average', ['Smooths short swings', 'Adds new data', 'Removes the trend'])]),

  L('gd04', 27, 'This week against last week', 9, [
    ex('LAG', 'LAG(x) reads the value one row back. With it, change over time is one column.', fx('(n - LAG(n)) / LAG(n)', 'percent change')),
    sql('Completed orders per week (week, n).', 'delivery', `SELECT week, COUNT(*) AS n ${DONE} GROUP BY week ORDER BY week`, 'Group by week.', 'The base for the change column.'),
    sqlFrom('Add the change from the week before (diff).', 'delivery', `WITH w AS (SELECT week, COUNT(*) AS n ${DONE} GROUP BY week)`, `WITH w AS (SELECT week, COUNT(*) AS n ${DONE} GROUP BY week) SELECT week, n, n - LAG(n) OVER (ORDER BY week) AS diff FROM w ORDER BY week`, 'n - LAG(n) OVER (ORDER BY week)', 'Week 1 is empty: there is nothing before it.'),
    sqlFrom('Now as a percent (pct), rounded to 1.', 'delivery', `WITH w AS (SELECT week, COUNT(*) AS n ${DONE} GROUP BY week)`, `WITH w AS (SELECT week, COUNT(*) AS n ${DONE} GROUP BY week) SELECT week, ROUND(100.0 * (n - LAG(n) OVER (ORDER BY week)) / LAG(n) OVER (ORDER BY week), 1) AS pct FROM w ORDER BY week`, 'Use 100.0 so the division keeps decimals.', 'Whole numbers divided by whole numbers lose the decimals.'),
    spot('Tap the bug.', ['100', '*', '(n - last)', '/', 'last'], 0, '100.0', 'With whole numbers, SQL cuts the decimals off.'),
    mc('One week drops 10%. Before you raise the alarm:', ['Compare it with the usual week-to-week swing', 'Email everyone', 'Delete that week'], 'A change only means something next to normal noise.'),
  ], [rc('LAG returns', ['The value from the row before', 'The next value', 'The largest value'])]),

  L('gd05', 27, 'Queries in steps', 9, [
    ex('WITH, then WITH', 'A long question becomes short steps with names. Each can be run and checked alone.', list(['base: the rows you trust', 'weekly: one row per area and week', 'final: the rates and the comparison'], 'A common shape')),
    sql('Step 1: orders and cancelled per area and week (area, week, n, lost). North only.', 'delivery', "SELECT area, week, COUNT(*) AS n, SUM(status = 'cancelled') AS lost FROM deliveries WHERE area = 'North' GROUP BY area, week ORDER BY week", 'Group by both.', 'Check this step before building on it.'),
    sqlFrom('Step 2: cancel rate per area and week, rounded to 2 (area, week, rate). North only.', 'delivery', "WITH w AS (SELECT area, week, COUNT(*) AS n, SUM(status = 'cancelled') AS lost FROM deliveries GROUP BY area, week)", "WITH w AS (SELECT area, week, COUNT(*) AS n, SUM(status = 'cancelled') AS lost FROM deliveries GROUP BY area, week) SELECT area, week, ROUND(1.0 * lost / n, 2) AS rate FROM w WHERE area = 'North' ORDER BY week", '1.0 * lost / n', 'The jump in week 4 is now one column.'),
    ord('Order the steps of a good long query.', ['Filter to trusted rows', 'Group to the grain you need', 'Calculate rates', 'Sort and present'], 'Each step hands a clean table to the next.'),
    mc('A step returns more rows than expected. You:', ['Fix it there before going on', 'Filter it away at the end', 'Add DISTINCT everywhere'], 'Errors are cheapest where they start.'),
    build('Name the steps well.', ['WITH', 'weekly_by_area', 'AS', '(SELECT ...)'], ['t1', 'zzz'], 'A good name is documentation.'),
  ], [rc('Why split a query into steps?', ['Each part can be checked', 'It is required', 'It hides errors'])]),

  L('gd06', 27, 'Share of the total', 9, [
    ex('A window without ORDER BY', 'SUM(n) OVER () is the total of all rows, written on every row. Divide by it to get each share. PARTITION BY gives the total of the group instead.'),
    sql('Share of all orders per area, in percent with 1 decimal (area, share).', 'delivery', 'SELECT area, ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS share FROM deliveries GROUP BY area ORDER BY area', '100.0 * COUNT(*) / SUM(COUNT(*)) OVER ()', 'The shares add up to 100: check it.'),
    sqlFrom('Share of new customers inside each week (week, share).', 'delivery', 'SELECT week,', "SELECT week, ROUND(100.0 * SUM(customer = 'new') / COUNT(*), 1) AS share FROM deliveries GROUP BY week ORDER BY week", "SUM(customer = 'new') counts the new ones.", 'Taken together, newcomers are a smaller share after week 3.'),
    mc('A share fell but the count rose. Possible?', ['Yes, if the total rose faster', 'No, never', 'Only in January'], 'Always know which you are reading.'),
    sort('Count or share?', ['Use a count', 'Use a share'], [['How many riders to hire', 0], ['Which area has the worst cancel problem', 1], ['How much stock to order', 0], ['How the customer mix changed', 1]], 'Size needs counts; comparison needs shares.'),
    sheet('Share of all users who are on phones, as a fraction.', GROUPS, '=B2/SUM(B2:B3)', 'Phone users divided by all users.', 'The part over the whole.', ['SUM']),
  ], [rc('SUM(n) OVER () gives', ['The grand total on every row', 'A running total', 'Nothing'])]),

  L('gd07', 27, 'Turn rows into columns', 9, [
    ex('Pivot with CASE', 'A reader compares side by side. SUM(CASE WHEN ... THEN 1 ELSE 0 END) makes one column per group.'),
    sql('Orders per week with one column per area (week, north, south, east).', 'delivery', "SELECT week, SUM(area = 'North') AS north, SUM(area = 'South') AS south, SUM(area = 'East') AS east FROM deliveries GROUP BY week ORDER BY week", 'Three conditional sums.', 'North falls while the others hold: visible at a glance.'),
    sql('Average wait per week for North and for the rest (week, north, rest), rounded.', 'delivery', "SELECT week, ROUND(AVG(CASE WHEN area = 'North' THEN wait_min END)) AS north, ROUND(AVG(CASE WHEN area <> 'North' THEN wait_min END)) AS rest FROM deliveries GROUP BY week ORDER BY week", 'AVG(CASE WHEN ... THEN wait_min END)', 'The rest is your control group.'),
    mc('Why leave out ELSE 0 inside AVG?', ['Zeros would drag the average down', 'It is a syntax error', 'ELSE is slow'], 'Empty values are skipped; zeros are counted.'),
    py('Print orders per week and area as a table.', ['import pandas as pd', "df = pd.read_csv('deliveries.csv')", "print(df.pivot_table(index='week', columns='area', values='id', aggfunc='count'))"], 'pivot_table with index, columns, values, aggfunc.', 'The same pivot, in one line of Python.', { from: 2, use: ['pivot_table'] }),
    bl('In a pivot table, rows come from index and columns from ___.', ['columns', 'values', 'aggfunc'], 'values is what you count or add.'),
  ], [rc('AVG ignores', ['Missing values', 'Zeros', 'Large values'])]),

  L('gd08', 27, 'Look at the spread', 9, [
    ex('Buckets', 'An average of 40 minutes can mean everyone waits 40, or half wait 20 and half wait 60. Put values in buckets and count.'),
    sql('Bucket waits: under 40, 40 to 59, 60 and over (bucket, n), by bucket.', 'delivery', "SELECT CASE WHEN wait_min < 40 THEN 'a under 40' WHEN wait_min < 60 THEN 'b 40 to 59' ELSE 'c 60 plus' END AS bucket, COUNT(*) AS n FROM deliveries GROUP BY bucket ORDER BY bucket", 'CASE with two WHENs and an ELSE.', 'A small histogram in one query.'),
    sql('Cancel rate per bucket (bucket, rate), rounded to 2.', 'delivery', "SELECT CASE WHEN wait_min < 40 THEN 'a under 40' WHEN wait_min < 60 THEN 'b 40 to 59' ELSE 'c 60 plus' END AS bucket, ROUND(AVG(status = 'cancelled'), 2) AS rate FROM deliveries GROUP BY bucket ORDER BY bucket", "AVG(status = 'cancelled')", 'The risk climbs with the wait. That shape is strong evidence.'),
    mc('A risk that rises step by step with the wait suggests:', ['A real link worth acting on', 'Pure chance', 'Nothing'], 'More of the cause, more of the effect.'),
    tf('True or false?', [['Two groups with the same average can differ a lot', true], ['A histogram shows the spread', true], ['The average tells you the worst case', false]], 'Always look at the shape.'),
    build('Write the finding.', ['Orders that wait', 'over an hour', 'are cancelled', 'far more often'], ['never', 'by magic'], 'Plain words for a bucket table.'),
  ], [rc('Why bucket values?', ['To see the spread', 'To hide data', 'To speed up'])]),

  L('gd09', 27, 'The slowest ten percent', 9, [
    ex('Percentiles', 'p90 is the value that 90 of every 100 are below. It describes the bad experiences an average hides. NTILE(10) cuts sorted rows into ten equal groups.'),
    sql('Put waits into ten groups and show the smallest wait of group 10 (p90).', 'delivery', 'WITH t AS (SELECT wait_min, NTILE(10) OVER (ORDER BY wait_min, id) AS g FROM deliveries) SELECT MIN(wait_min) AS p90 FROM t WHERE g = 10', 'NTILE(10) OVER (ORDER BY wait_min, id)', 'One in ten customers waits at least this long.'),
    sql('Do it per area (area, p90).', 'delivery', 'WITH t AS (SELECT area, wait_min, NTILE(10) OVER (PARTITION BY area ORDER BY wait_min, id) AS g FROM deliveries) SELECT area, MIN(wait_min) AS p90 FROM t WHERE g = 10 GROUP BY area ORDER BY area', 'Add PARTITION BY area.', 'North\'s bad days are far worse than anyone else\'s.'),
    py('Print the 90th percentile of wait_min.', ['import pandas as pd', "df = pd.read_csv('deliveries.csv')", "print(df['wait_min'].quantile(0.9))"], 'quantile(0.9)', 'Python does it directly.', { from: 2, use: ['quantile'] }),
    mc('A service promises speed. Which number should it watch?', ['p90 of wait', 'The fastest order', 'The number of tables'], 'Promises are broken at the slow end.'),
  ], [rc('p90 means', ['90% of values are at or below it', 'The average times 0.9', '90 rows'])]),

  L('gd10', 27, 'Who caused the change?', 9, [
    ex('Contribution', 'A total moved. How much of the move came from each part? Each part\'s change divided by the total change.'),
    sql('Completed orders per area: change from weeks 1-3 to weeks 4-6 (area, change).', 'delivery', "SELECT area, SUM(week >= 4) - SUM(week < 4) AS change FROM deliveries WHERE status = 'delivered' GROUP BY area ORDER BY area", 'Two conditional sums.', 'North carries almost all of it.'),
    sqlFrom('Add each area\'s share of the total change, rounded to 2 (area, part).', 'delivery', "WITH c AS (SELECT area, SUM(week >= 4) - SUM(week < 4) AS change FROM deliveries WHERE status = 'delivered' GROUP BY area)", "WITH c AS (SELECT area, SUM(week >= 4) - SUM(week < 4) AS change FROM deliveries WHERE status = 'delivered' GROUP BY area) SELECT area, ROUND(1.0 * change / SUM(change) OVER (), 2) AS part FROM c ORDER BY area", '1.0 * change / SUM(change) OVER ()', 'A share of 1 or more means one part explains the whole fall.'),
    mc('A part has a negative contribution. It means:', ['It moved the opposite way to the total', 'The query is broken', 'It is zero'], 'Parts can pull against each other.'),
    build('Build the sentence.', ['North accounts for', 'all', 'of the fall', 'in completed orders'], ['a little', 'the weather'], 'This is the line a manager remembers.'),
    tf('True or false?', [['Contributions add up to the whole change', true], ['The biggest area always explains the most', false]], 'Size and change are different things.'),
  ], [rc('Contribution of a part', ['Its change / total change', 'Its size / total', 'Its average'])]),

  L('gd11', 27, 'What sells together', 9, [
    ex('Join a table to itself', 'items holds one row per product on a receipt. Join it with itself on the receipt to get pairs.', code('FROM items a\nJOIN items b\n  ON a.receipt_id = b.receipt_id\n AND a.product_id < b.product_id')),
    mc('Why a.product_id < b.product_id?', ['So each pair is counted once, with no self-pairs', 'To sort the shop', 'It is faster typing'], 'Otherwise coffee pairs with coffee, and every pair appears twice.'),
    sqlFrom('Top 3 product pairs (a, b, n).', 'grocery', 'SELECT pa.name AS a, pb.name AS b, COUNT(*) AS n FROM items x JOIN items y ON x.receipt_id = y.receipt_id AND x.product_id < y.product_id JOIN products pa ON pa.id = x.product_id JOIN products pb ON pb.id = y.product_id', 'SELECT pa.name AS a, pb.name AS b, COUNT(*) AS n FROM items x JOIN items y ON x.receipt_id = y.receipt_id AND x.product_id < y.product_id JOIN products pa ON pa.id = x.product_id JOIN products pb ON pb.id = y.product_id GROUP BY pa.name, pb.name ORDER BY n DESC, a, b LIMIT 3', 'Group by both names, order by count.', 'Coffee and pandesal: a morning habit you can shelve together.'),
    sql('Receipts that contain Pandesal, product 18 (n).', 'grocery', 'SELECT COUNT(DISTINCT receipt_id) AS n FROM items WHERE product_id = 18', 'COUNT(DISTINCT receipt_id)', 'The base for "of those who buy bread, how many buy coffee".'),
    bl('Pairs divided by receipts with bread is the ___ of coffee given bread.', ['confidence', 'profit', 'median'], 'A share with a clear base.'),
    mc('Two items sell together. Does moving them apart stop sales?', ['The data cannot say; test it', 'Yes, certainly', 'No, certainly'], 'Seeing a habit is not testing a change.'),
  ], [rc('Pairs query uses', ['A self join on the receipt', 'A union', 'A single table scan only'])]),

  L('gd12', 27, 'Rank within a category', 9, [
    ex('Two windows', 'Each product has a share of its category and a position inside it. Both are windows over PARTITION BY category.'),
    sql('Units sold per product with its category (category, name, u). Drinks only, most first.', 'grocery', "SELECT p.category, p.name, SUM(i.qty) AS u FROM items i JOIN products p ON p.id = i.product_id WHERE p.category = 'Drinks' GROUP BY p.category, p.name ORDER BY u DESC, p.name", 'Join, filter, group.', 'The base table.'),
    sqlFrom('Add the share of the category, rounded to 2 (name, share), for Drinks.', 'grocery', "WITH s AS (SELECT p.category, p.name, SUM(i.qty) AS u FROM items i JOIN products p ON p.id = i.product_id GROUP BY p.category, p.name)", "WITH s AS (SELECT p.category, p.name, SUM(i.qty) AS u FROM items i JOIN products p ON p.id = i.product_id GROUP BY p.category, p.name) SELECT name, ROUND(1.0 * u / SUM(u) OVER (PARTITION BY category), 2) AS share FROM s WHERE category = 'Drinks' ORDER BY share DESC, name", 'SUM(u) OVER (PARTITION BY category)', 'Half of drinks is one product: a risk if it runs out.'),
    mc('Why filter to Drinks in the last step, not inside the WITH?', ['Both work here, but filtering last keeps the step reusable', 'WITH forbids WHERE', 'Windows ignore WHERE'], 'Reusable steps save work.'),
    match('Read the window.', [['OVER ()', 'whole table'], ['OVER (PARTITION BY category)', 'each category'], ['OVER (ORDER BY day)', 'running, by day']], 'The brackets say which rows it sees.'),
    build('Say the risk.', ['One product', 'is about half', 'of drink units,', 'so never run out'], ['ignore it', 'all equal'], 'Share turned into an action.'),
  ], [rc('PARTITION BY category means', ['Calculate separately per category', 'Sort by category', 'Delete other categories'])]),

  L('gd13', 27, 'When the total lies', 10, [
    ex('Mix matters', 'A café app tested two buttons. A total can hide that groups behave differently, or that one version got different people. Check the split, then check inside groups.'),
    sql('Order rate per variant in the button test, rounded to 3 (variant, rate).', 'tests', "SELECT variant, ROUND(AVG(ordered), 3) AS rate FROM tests WHERE test = 'button' GROUP BY variant ORDER BY variant", "AVG of a 1/0 column is a rate.", 'B looks better overall.'),
    sql('Now per variant and device (variant, device, rate).', 'tests', "SELECT variant, device, ROUND(AVG(ordered), 3) AS rate FROM tests WHERE test = 'button' GROUP BY variant, device ORDER BY variant, device", 'Group by both.', 'B wins on phones and does nothing on laptops.'),
    sql('Check the reminder test split: users per variant and device.', 'tests', "SELECT variant, device, COUNT(*) AS n FROM tests WHERE test = 'reminder' GROUP BY variant, device ORDER BY variant, device", 'COUNT(*) per group.', 'Laptop users are missing from B: the comparison is not fair.'),
    mc('What do you report for the reminder test?', ['It is broken; fix and rerun', 'B wins', 'A wins'], 'No analysis rescues an unfair split.'),
    sheet('Order rate of the phone group, as a fraction.', GROUPS, '=C2/B2', 'Orders divided by users.', 'A rate, per group, before any total.'),
    ord('Order your checks for a test.', ['Was the split fair?', 'Total result', 'Result inside groups', 'Recommendation'], 'Fairness first.'),
  ], [rc('First thing to check in an A/B test', ['That the groups are comparable', 'The winner', 'The chart color'])]),

  L('gd14', 27, 'Find the missing days', 9, [
    ex('Rows that are not there', 'A query cannot count what has no row. Make the list of days that should exist, then LEFT JOIN your data to it.', code("WITH RECURSIVE d(day) AS (\n  SELECT '2026-03-01'\n  UNION ALL\n  SELECT date(day, '+1 day')\n  FROM d WHERE day < '2026-03-31')")),
    sql('How many days does desk actually cover? (n)', 'library', 'SELECT COUNT(DISTINCT day) AS n FROM desk', 'COUNT(DISTINCT day)', 'Fewer than 31.'),
    sqlFrom('List the days of March with no desk row (day).', 'library', "WITH RECURSIVE d(day) AS (SELECT '2026-03-01' UNION ALL SELECT date(day, '+1 day') FROM d WHERE day < '2026-03-31')", "WITH RECURSIVE d(day) AS (SELECT '2026-03-01' UNION ALL SELECT date(day, '+1 day') FROM d WHERE day < '2026-03-31') SELECT d.day FROM d LEFT JOIN desk k ON k.day = d.day WHERE k.day IS NULL ORDER BY d.day", 'LEFT JOIN desk, keep where its day is NULL.', 'They are all Sundays: the library is closed.'),
    mc('The missing days are all Sundays. That is:', ['Expected: note that it is closed', 'A data failure', 'A reason to add zeros to averages'], 'Explain gaps before filling them.'),
    tf('True or false?', [['A closed day is the same as a day with zero loans', false], ['A calendar table reveals gaps', true]], 'Zero and absent mean different things.'),
    bl('To keep every day even with no data, use a ___ JOIN from the calendar.', ['LEFT', 'CROSS', 'INNER'], 'INNER would drop the gaps again.'),
  ], [rc('To find missing dates', ['Join a calendar to the data', 'Sort the data', 'Use MAX'])]),

  L('gd15', 27, 'Check yourself with Python', 9, [
    ex('Two roads, one number', 'Rebuild a finding in a second tool. If they agree, trust grows. If not, you found a bug before your manager did.'),
    py('Print completed orders per area.', ['import pandas as pd', "df = pd.read_csv('deliveries.csv')", "done = df[df['status'] == 'delivered']", "print(done.groupby('area')['id'].count())"], 'Filter, group, count.', 'Compare with your SQL.', { from: 2, use: ['groupby'] }),
    py('Print the change per area from weeks 1-3 to weeks 4-6, for completed orders.', ['import pandas as pd', "df = pd.read_csv('deliveries.csv')", "done = df[df['status'] == 'delivered']", "early = done[done['week'] < 4].groupby('area')['id'].count()", "late = done[done['week'] >= 4].groupby('area')['id'].count()", 'print(late - early)'], 'Two grouped counts, then subtract.', 'Series line up by area name.', { from: 3, use: ['groupby'] }),
    mc('SQL says 60 and Python says 61. You:', ['Find the row that differs', 'Average them', 'Report the larger'], 'A difference of one is still a bug or a definition.'),
    ord('Order the hunt.', ['Compare row counts', 'Compare filters', 'Compare one group', 'Find the exact rows'], 'Narrow it down.'),
    build('Report the check.', ['SQL and Python', 'agree', 'on every area'], ['probably', 'whatever'], 'A short line that earns trust.'),
  ], [rc('Why rebuild in a second tool?', ['To catch your own mistakes', 'To look busy', 'It is required'])]),

  L('gd16', 27, 'Boss: the full investigation', 12, [
    ex('Put it all together', 'The owner of Dash Bowl wants the whole story: what changed, where, why you think so, and what to do. Use the tools from this stage.'),
    sql('Completed orders per week in North (week, n).', 'delivery', "SELECT week, COUNT(*) AS n FROM deliveries WHERE status = 'delivered' AND area = 'North' GROUP BY week ORDER BY week", 'Two filters, group by week.', 'When it started.'),
    sql('Per area from week 4: cancel rate rounded to 2 (area, rate).', 'delivery', "SELECT area, ROUND(AVG(status = 'cancelled'), 2) AS rate FROM deliveries WHERE week >= 4 GROUP BY area ORDER BY area", 'AVG of a condition.', 'Where it hurts.'),
    sql('Average riders per week in North (w, riders). Week number is (julianday(day) - julianday(\'2026-06-01\')) / 7 + 1, as a whole number.', 'delivery', "SELECT CAST((julianday(day) - julianday('2026-06-01')) / 7 AS INTEGER) + 1 AS w, AVG(riders) AS riders FROM riders WHERE area = 'North' GROUP BY w ORDER BY w", 'CAST(... AS INTEGER) cuts the decimals.', 'The likely why, in the same weeks.'),
    mc('Your strongest claim:', ['The fall matches a rider shortage in North, in time and place', 'Riders caused it, proven beyond doubt', 'Nothing can be known'], 'Say how strong the evidence is.'),
    ord('Order the report.', ['Headline', 'What changed and where', 'Why we think so', 'What to do', 'What we do not know'], 'A full report, still short.'),
    reflect('Write your full answer in five short sentences.', 'Completed orders fell from week 4, almost all in North. North cancel rate rose to about one in five. Riders there halved in the same week, and long waits go with cancellations. Restore the shifts and review in two weeks. I do not yet know why riders left.'),
  ], [rc('A strong claim names', ['The evidence and its limit', 'Only the conclusion', 'The tool used'])]),
];
