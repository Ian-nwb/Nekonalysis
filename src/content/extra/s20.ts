import { build, chartpick, code, ex, fx, L, list, match, mc, odd, ord, rc, rec, sheet, sort, spot, sql, tf } from '../build';

// Batch 20: more data analysis practice for v4.

// ---------- Stage 1 ----------
export const stage1t = [
  L('s1t1', 1, 'Data ethics: purpose and consent', 4, [
    ex('Just because you can…', 'Good analysts ask three questions before using data: Did people agree to this use? Do we need this much detail? Could this hurt anyone if it leaked or was misread?', list(['Purpose: use data only for what people agreed to', 'Minimum: collect and keep only what you need', 'Fairness: check results don\'t treat groups unfairly'])),
    sort('Okay or not okay?', ['Okay', 'Not okay'], [['Using order history to improve delivery times', 0], ['Selling customer emails to another company', 1], ['Counting visits per page, without names', 0], ['Keeping old ID card scans "just in case"', 1]], 'Purpose, minimum, fairness.'),
    mc('Marketing asks for every customer\'s birthday "to be safe". Best reply?', ['Ask what it\'s for, and collect only what that needs', 'Send everything', 'Make up birthdays'], 'Less personal data means less risk.'),
  ], [rc('Collect only the data you actually need. This is called...', ['Data minimization', 'Data mining', 'Data modeling'])]),
];

// ---------- Stage 2 ----------
const BAKERY = [
  ['Day', 'Item', 'Sold', 'Price'],
  ['Mon', 'Croissant', 40, 3],
  ['Mon', 'Muffin', 25, 2],
  ['Tue', 'Croissant', 55, 3],
  ['Tue', 'Muffin', 30, 2],
  ['Wed', 'Croissant', 35, 3],
];
export const stage2t = [
  L('s2t1', 2, 'Charts in Sheets and Excel', 4, [
    ex('From table to chart in seconds', 'Select the data (headers included), then insert a chart. Both apps suggest a type; you can change it.', { kind: 'compare', sheets: 'Insert menu, then Chart. Change the type in the Chart editor.', excel: 'Insert tab, then Recommended Charts.' }),
    match('Match the job to the chart type.', [['Sales by month', 'Line'], ['Sales by product', 'Bar'], ['Price vs. cups sold', 'Scatter'], ['Spread of order sizes', 'Histogram']], 'The question picks the chart.'),
    tf('Charts in spreadsheets: true or false?', [['Charts update when the data changes', true], ['You must retype the data for a chart', false], ['Including the header row gives you labels for free', true]], 'Charts are live views of your table.'),
  ], [rc('In Excel, insert a chart from the...', ['Insert tab', 'Review tab', 'View tab'])]),

  L('s2t2', 2, 'Formula lab 6: the bakery', 5, [
    ex('A small bakery sheet', 'Day, item, how many sold and the price. The baker wants a few quick answers.', rec('Row 2', [['Day', 'Mon'], ['Item', 'Croissant'], ['Sold', '40'], ['Price', '3']])),
    sheet('How many croissants were sold in total?', BAKERY, '=SUMIF(B2:B6,"Croissant",C2:C6)', 'SUMIF(item range, "Croissant", sold range)', '40 + 55 + 35 = 130 croissants.', ['SUMIF']),
    sheet('What is the best single day for one item (most sold)?', BAKERY, '=MAX(C2:C6)', 'MAX of the Sold column.', '55 croissants on Tuesday.', ['MAX']),
    sheet('Total money from Tuesday: sold × price for Tuesday rows only.', BAKERY, '=SUMPRODUCT((A2:A6="Tue")*C2:C6*D2:D6)', 'SUMPRODUCT((A2:A6="Tue")*C2:C6*D2:D6). The test becomes 1 or 0.', '55×3 + 30×2 = 225.', ['SUMPRODUCT']),
  ], [rc('Add up only the rows that match one rule with...', ['SUMIF', 'MAX', 'COUNTA'])]),
];

// ---------- Stage 3 ----------
export const stage3t = [
  L('s3t1', 3, 'Regression basics: the line of best fit', 5, [
    ex('A line through the cloud', 'Linear regression draws the straight line that best fits a scatter of points. The slope says how much y changes when x goes up by 1. R² (0 to 1) says how much of the ups and downs the line explains.', list(['Slope 8: every extra °C, about 8 more iced drinks', 'R² 0.81: the line explains 81% of the variation', 'R² 0.05: the line barely explains anything'])),
    mc('R² is 0.9. What does that mean?', ['The line explains most of the variation', 'The slope is 0.9', 'There are 90 data points'], 'Close to 1 = a tight fit.'),
    mc('Slope is −2 for price (x) vs. cups sold (y). What does it say?', ['Each $1 higher price, about 2 fewer cups', 'Price causes everything', 'Each cup costs $2'], 'Negative slope: as x goes up, y goes down. Still not proof of cause!'),
  ], [rc('How much a regression line explains is measured by...', ['R²', 'The mode', 'COUNT'])]),

  L('s3t2', 3, 'Sampling methods', 4, [
    ex('Who you ask decides what you learn', 'Random sampling gives everyone an equal chance. Stratified sampling makes sure each group (city, age, plan) is included in the right share. Convenience sampling asks whoever is easiest, and usually misleads.'),
    match('Match the method.', [['Random', 'Everyone has an equal chance'], ['Stratified', 'Pick within each group, in proportion'], ['Convenience', 'Whoever is easiest to reach']], 'Random and stratified are the trustworthy ones.'),
    mc('20% of users are on the pro plan. You want a survey that reflects that. Use...', ['Stratified sampling: 20% pro, 80% free', 'Only ask pro users', 'Ask your coworkers'], 'Stratified keeps the group mix right.'),
  ], [rc('Asking whoever is easiest to reach is...', ['Convenience sampling', 'Stratified sampling', 'Random sampling'])]),

  L('s3t3', 3, 'The IQR rule in practice', 5, [
    ex('A rule for "too far out"', 'IQR = Q3 − Q1. A value is an outlier if it\'s below Q1 − 1.5 × IQR or above Q3 + 1.5 × IQR.', rec('Delivery times (minutes)', [['Q1', '20'], ['Q3', '30'], ['IQR', '10'], ['Upper fence', '30 + 15 = 45']])),
    mc('With Q1 = 20 and Q3 = 30, is a 52-minute delivery an outlier?', ['Yes, it\'s above 45', 'No, it\'s inside the IQR', 'Can\'t tell'], 'Upper fence is 45; 52 is beyond it.'),
    mc('What\'s the lower fence?', ['5', '10', '20'], '20 − 1.5 × 10 = 5.'),
  ], [rc('Upper outlier fence = Q3 + ...', ['1.5 × IQR', '2 × the mean', 'the median'])]),
];

// ---------- Stage 4 ----------
export const stage4t = [
  L('s4t1', 4, 'Practice set: dates in SQL', 5, [
    ex('Dates are the most common filter', 'Most business questions have a time frame. Filter with BETWEEN on ISO dates, and group by month with strftime (SQLite) or DATE_TRUNC (warehouses).'),
    sql('Which users signed up in February 2026? Show name and signup_date, earliest first.', 'app', "SELECT name, signup_date FROM users WHERE signup_date BETWEEN '2026-02-01' AND '2026-02-28' ORDER BY signup_date", "WHERE signup_date BETWEEN '2026-02-01' AND '2026-02-28'", 'Dev, Eli and Fay.'),
    sql("Payment revenue per month: month (as '01', '02'...) and revenue, in month order.", 'app', "SELECT strftime('%m', paid_on) AS month, SUM(amount) AS revenue FROM payments GROUP BY month ORDER BY month", "strftime('%m', paid_on) AS month, SUM(amount) AS revenue", '36, 24, 36. But wait: this table has duplicate payments, so January and March look bigger than they really are!'),
  ], [rc('ISO dates make BETWEEN work because they...', ['Sort in time order as text', 'Are shorter', 'Have no zeros'])]),

  L('s4t2', 4, 'Practice set: finding duplicates', 5, [
    ex('Find them before you fix them', 'Group by the columns that define "the same record", then keep groups with more than one row.', code('SELECT user_id, paid_on, COUNT(*) AS copies\nFROM payments\nGROUP BY user_id, paid_on, amount\nHAVING COUNT(*) > 1')),
    sql('Find duplicate payments: user_id, paid_on and copies, grouped by user, date and amount. Order by user_id.', 'app', 'SELECT user_id, paid_on, COUNT(*) AS copies FROM payments GROUP BY user_id, paid_on, amount HAVING COUNT(*) > 1 ORDER BY user_id', 'GROUP BY user_id, paid_on, amount HAVING COUNT(*) > 1', 'Users 3 and 7 were each charged twice on the same day. Report it!'),
    mc('Why not just use DISTINCT on the whole table?', ['You want to see which records repeat, to report and fix them', 'DISTINCT is slower', 'DISTINCT deletes data'], 'Finding them first tells the team what went wrong.'),
  ], [rc('Find repeated records with GROUP BY plus...', ['HAVING COUNT(*) > 1', 'LIMIT 1', 'ORDER BY'])]),

  L('s4t3', 4, 'Practice set: active users by plan', 5, [
    ex('Join, filter, count distinct', 'A classic product question: how many users of each plan were active this month? Join users to logins, filter the dates, and count each user once.'),
    sql('How many different users per plan logged in on or after 2026-03-01? Show plan and active_in_march, by plan.', 'app', "SELECT u.plan, COUNT(DISTINCT l.user_id) AS active_in_march FROM users u JOIN logins l ON l.user_id = u.id WHERE l.login_date >= '2026-03-01' GROUP BY u.plan ORDER BY u.plan", 'JOIN logins, WHERE login_date >= ..., COUNT(DISTINCT l.user_id), GROUP BY u.plan.', 'Free: 2, pro: 3. Pro users are a bit more active.'),
    spot('Tap the part that counts a user twice if they logged in twice.', ['SELECT', 'u.plan,', 'COUNT(l.user_id)', 'FROM', 'users u', 'JOIN', 'logins l'], 2, 'COUNT(DISTINCT l.user_id)', 'Without DISTINCT, every login counts, not every user.'),
  ], [rc('To count each user once, use...', ['COUNT(DISTINCT user_id)', 'COUNT(*)', 'SUM(user_id)'])]),
];

// ---------- Stage 5 ----------
export const stage5t = [
  L('s5t1', 5, 'One dashboard, one question', 4, [
    ex('Start from the question', 'Great dashboards are built backwards: first the question ("Are we on track this month?"), then the 3–5 numbers that answer it, then only the charts that explain them.'),
    ord('Build a dashboard in the right order.', ['Write the key question', 'Pick 3–5 KPIs that answer it', 'Add one trend chart', 'Add breakdowns', 'Ask a user to try it'], 'Question first, decoration last.'),
    odd('Which does NOT belong on a "Are we on track?" dashboard?', ['Every customer\'s favorite color', 'Revenue vs. target', 'Orders this month', 'Trend vs. last month'], 'Only show what answers the question.'),
  ], [rc('A dashboard should start from...', ['The key question', 'The prettiest chart', 'The biggest table'])]),
];

// ---------- Stage 6 ----------
export const stage6t = [
  L('s6t1', 6, 'pandas: quick plots', 5, [
    ex('A chart in one line', 'Any Series or DataFrame can plot itself. Pick the kind that fits the question.', code('df.groupby("month")["sales"].sum().plot(kind="line")\ndf["drink"].value_counts().plot(kind="bar")\ndf["price"].plot(kind="hist", bins=10)')),
    match('Match the question to the plot kind.', [['Sales over months', 'kind="line"'], ['Count of each drink', 'kind="bar"'], ['Spread of prices', 'kind="hist"'], ['Price vs. cups', 'kind="scatter"']], 'Same chart rules, in Python.'),
    mc('Which shows how prices are spread out?', ['df["price"].plot(kind="hist")', 'df["price"].plot(kind="pie")', 'df.head()'], 'Histograms show distributions.'),
  ], [rc('A histogram in pandas uses kind=...', ['"hist"', '"line"', '"pie"'])]),

  L('s6t2', 6, 'pandas: fixing numbers stored as text', 5, [
    ex('"$4.50" is not a number', 'Imported prices often arrive as text with $ signs or commas. Strip them, then convert. errors="coerce" turns anything unreadable into NaN so you can find it.', code('df["price"] = df["price"].str.replace("$", "", regex=False)\ndf["price"] = pd.to_numeric(df["price"], errors="coerce")\ndf["price"].isna().sum()', 'number of prices that still could not be read')),
    build('Build: convert the price column to numbers.', ['pd.to_numeric(', 'df["price"],', 'errors="coerce")'], ['.sum()', 'int('], 'to_numeric with errors="coerce" never crashes.'),
    mc('After converting, 3 prices are NaN. What next?', ['Look at those 3 rows to see why', 'Fill them with 0 without checking', 'Delete the column'], 'Unreadable values usually point to a data problem.'),
  ], [rc('Turn text into numbers in pandas with...', ['pd.to_numeric()', 'pd.read_csv()', 'df.melt()'])]),
];

// ---------- Stage 11 ----------
export const stage9t = [
  L('s9t1', 11, 'Writing summaries with AI, safely', 4, [
    ex('Let AI draft, you decide', 'AI is great at turning your verified numbers into a clear paragraph. Give it the numbers and the audience, then check every number it writes against yours.'),
    ord('Order: an AI-assisted summary.', ['Calculate the numbers yourself', 'Give AI the numbers and the audience', 'Read the draft', 'Check every number', 'Edit the tone and send'], 'Your numbers in, your numbers out.'),
    tf('AI summaries: true or false?', [['AI can write a clear first draft from your numbers', true], ['If AI adds a number you didn\'t give it, keep it', false], ['You still own the final message', true]], 'Never let a new number sneak in unchecked.'),
  ], [rc('Before sending an AI-written summary, check...', ['Every number against your own', 'The font', 'The word count'])]),
];

// ---------- Stage 12 ----------
export const stage10t = [
  L('s10t1', 12, 'Pareto: the 80/20 rule', 5, [
    ex('A few things matter most', 'Often a small share of products, customers or bugs drives most of the result. A running percentage shows where the big chunk ends.', code('SUM(plays) OVER (ORDER BY plays DESC) / total', 'top 3 songs: 55% of all plays')),
    sql('For each song (most played first), show title, plays and cum_pct: the running share of all plays, rounded to 1 decimal.', 'music', 'SELECT title, plays, ROUND(100.0 * SUM(plays) OVER (ORDER BY plays DESC) / (SELECT SUM(plays) FROM songs), 1) AS cum_pct FROM songs ORDER BY plays DESC', 'Running SUM(plays) OVER (ORDER BY plays DESC), divided by the total, times 100.0.', 'The top 3 songs are 55% of plays; the top 5 are 77%.'),
    mc('20% of customers bring 75% of revenue. What does that suggest?', ['Look after those customers carefully', 'Ignore them', 'Raise prices for everyone'], 'Know your vital few.'),
  ], [rc('The idea that a few causes drive most results is the...', ['Pareto principle', 'Base rate', 'Null hypothesis'])]),

  L('s10t2', 12, 'Mini case: the slow Wednesday', 5, [
    ex('The brief', 'The café owner says Wednesdays feel slow. Check the top-priced sale each day to see if big orders are missing.', rec('Question', [['Metric', 'Highest sale per day'], ['Data', 'One week of sales'], ['Decision', 'Whether to run a Wednesday special']])),
    sql('Highest price per day: day and top_price, highest first, then by day.', 'coffee', 'SELECT day, MAX(price) AS top_price FROM sales GROUP BY day ORDER BY top_price DESC, day', 'GROUP BY day with MAX(price) AS top_price.', 'Wednesday\'s biggest sale is only 4.50: no large drinks at all.'),
    mc('What would you suggest?', ['A Wednesday deal on large drinks, then compare next month', 'Close on Wednesdays', 'Do nothing'], 'A small test, measured properly.'),
  ], [rc('A good recommendation includes...', ['A way to measure if it worked', 'A long apology', 'Every query you ran'])]),
];

// ---------- Stage 15 ----------
export const stage12t = [
  L('s12t1', 15, 'Restaurants: covers and table turns', 4, [
    ex('How restaurants count', 'Covers = guests served. Table turns = how many times a table is used in a shift. Average check = revenue ÷ covers.', fx('=Revenue / Covers', 'Average check', '$3,000 from 120 guests = $25')),
    mc('$3,000 revenue, 120 covers. Average check?', ['$25', '$120', '$36'], '3000 ÷ 120 = 25.'),
    mc('20 tables, 60 tables used tonight. Table turns?', ['3', '20', '60'], 'Each table was used 3 times on average.'),
  ], [rc('In a restaurant, "covers" means...', ['Guests served', 'Tablecloths', 'Menus printed'])]),
];

// ---------- Stage 17 ----------
export const stage14t = [
  L('s14t1', 17, 'Freelance and remote analyst work', 4, [
    ex('Not every analyst job is an office job', 'Small businesses often need a dashboard or a monthly report but not a full-time analyst. Freelance and remote work can be a great way to build experience and a portfolio.', list(['Start with a portfolio project that matches their problem', 'Offer one clear deliverable: "a weekly sales dashboard"', 'Agree on data access, deadlines and price up front'])),
    sort('Good first freelance offer or not?', ['Good offer', 'Too vague'], [['A monthly sales dashboard in Looker Studio', 0], ['"I can do data stuff"', 1], ['Clean up your customer list and remove duplicates', 0], ['"Analytics, whatever you need"', 1]], 'Specific offers win clients.'),
    mc('A client sends their customer data by email. You should...', ['Ask for a safer way to share it, and only what you need', 'Post it in a public folder', 'Forward it to friends'], 'Data care matters even more when you work on your own.'),
  ], [rc('A strong freelance offer is...', ['One clear, specific deliverable', 'As vague as possible', 'Free forever'])]),
];
