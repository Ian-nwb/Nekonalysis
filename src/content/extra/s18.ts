import { build, chartpick, code, ex, fx, L, list, match, mc, odd, ord, rc, rec, sheet, sort, spot, sql, tf } from '../build';

// Batch 18: hands-on data analysis practice. Real questions, real datasets, the full workflow.

// ---------- Stage 1: Thinking in Data ----------
export const stage1r = [
  L('s1r1', 1, 'EDA: your first 10 minutes with a dataset', 5, [
    ex('Get to know the data first', 'Exploratory data analysis (EDA) means looking around before answering anything. In the first 10 minutes you learn what one row is, how big the data is, what each column holds, and where the weird stuff hides.', list([
      'What is one row? (one sale, one customer, one day)',
      'How many rows and columns?',
      'Min, max and average of the numbers',
      'Counts of each category',
      'Blanks, duplicates and odd values',
    ])),
    ord('Order your first look at a new sales file.', ['Figure out what one row is', 'Count rows and columns', 'Check min, max and averages', 'Count each category', 'Note blanks and odd values'], 'Shape first, then numbers, then problems.'),
    mc('Prices range from $2.50 to $450. What do you do?', ['Look at the $450 row before trusting any average', 'Delete it right away', 'Ignore it'], 'It could be a typo, a catering order or a real big sale. Check before deciding.'),
  ], [rc('The very first EDA question is...', ['What is one row?', 'Which chart color?', 'Who is the CEO?'])]),

  L('s1r2', 1, 'From vague request to clear question', 4, [
    ex('"Can you look at sales?"', 'Requests often arrive vague. Your job is to turn them into a clear question: which metric, for which group, over what time, compared to what, and what decision it supports.', rec('A clear question', [['Metric', 'Revenue'], ['Group', 'Cold drinks'], ['Time', 'Last 3 months'], ['Compared to', 'Same months last year'], ['Decision', 'Whether to add a cold-drink special']])),
    match('Match each part of a clear question.', [['Metric', 'What you measure'], ['Time frame', 'Which dates'], ['Comparison', 'What "good" looks like'], ['Decision', 'What will change because of it']], 'If you can\'t name the decision, ask about it.'),
    odd('Which is NOT a clarifying question?', ['What chart software do you like?', 'Which time period?', 'Compared to what?', 'What will you decide with this?'], 'Clarifying questions shape the analysis, not the tools.'),
  ], [rc('"Compared to what?" helps define...', ['What counts as good or bad', 'The file format', 'The chart font'])]),

  L('s1r3', 1, 'Hypotheses before analysis', 4, [
    ex('Guess, then test', 'Before digging in, write down a few possible explanations (hypotheses). Then check each one with data. It keeps you focused and stops you from only finding what you hoped for.', list([
      'Sales dropped because of the new price',
      'Sales dropped because of rainy weather',
      'Sales dropped because the app was down',
    ])),
    sort('Testable hypothesis or not?', ['Testable', 'Not testable'], [['Mondays sell fewer cold drinks than Fridays', 0], ['Customers just feel different lately', 1], ['The discount raised orders per customer', 0], ['The vibe is off', 1]], 'A good hypothesis names something you can measure.'),
    mc('Your first hypothesis turns out false. Is that a failure?', ['No, ruling things out is progress', 'Yes, start over', 'Yes, change the data'], 'Every hypothesis you rule out narrows the search.'),
  ], [rc('A good hypothesis is...', ['Something you can check with data', 'A feeling', 'A chart'])]),
];

// ---------- Stage 2: Sheets & Excel ----------
const PEOPLE = [
  ['Name', 'City'],
  ['  maria lopez ', 'austin'],
  ['SAM  LEE', 'denver'],
  ['priya shah', 'chicago'],
];
const PRICES = [
  ['Plant', 'Price'],
  ['Monstera', 45],
  ['Pothos', 18],
  ['Cactus', 12],
  ['Fig', 60],
  ['Snake Plant', 30],
];
export const stage2r = [
  L('s2r1', 2, 'Formula lab 4: cleaning a messy list', 5, [
    ex('Names typed by humans', 'Real lists have extra spaces, random capitals and inconsistent cities. Text formulas fix them in seconds, and you can copy them down the whole column.', fx('=PROPER(TRIM(A2))', 'Maria Lopez', 'TRIM removes extra spaces, PROPER capitalizes each word.')),
    sheet('Clean the name in A2: remove extra spaces and capitalize each word.', PEOPLE, '=PROPER(TRIM(A2))', 'Put TRIM inside PROPER.', 'Nesting: TRIM runs first, PROPER fixes the capitals.', ['TRIM', 'PROPER']),
    sheet('Make a short city code from B3: its first 3 letters in capitals.', PEOPLE, '=UPPER(LEFT(B3,3))', 'LEFT(B3,3) inside UPPER.', 'DEN: handy for compact labels.', ['UPPER', 'LEFT']),
    mc('Why use a formula instead of retyping the names?', ['It works the same way on 10 or 10,000 rows', 'Formulas look fancier', 'Retyping is not allowed'], 'Formulas are repeatable. Retyping is slow and adds new typos.'),
  ], [rc('TRIM removes...', ['Extra spaces', 'Capital letters', 'Duplicates'])]),

  L('s2r2', 2, 'Formula lab 4: lookups that don\'t break', 5, [
    ex('When the lookup can\'t find it', 'XLOOKUP finds a value in one column and returns the matching value from another. If it can\'t find it, it shows #N/A. Wrap it in IFERROR to show a friendly message instead.', fx('=IFERROR(XLOOKUP("Rose",A2:A6,B2:B6),"Not found")', 'Not found')),
    sheet('What is the price of the Fig? Use XLOOKUP.', PRICES, '=XLOOKUP("Fig",A2:A6,B2:B6)', 'XLOOKUP("Fig", plant column, price column)', '60: the Fig is the priciest plant.', ['XLOOKUP']),
    sheet('Look up "Rose", and show "Not found" if it isn\'t there.', PRICES, '=IFERROR(XLOOKUP("Rose",A2:A6,B2:B6),"Not found")', 'IFERROR( your XLOOKUP , "Not found")', 'Friendly messages beat #N/A in a report.', ['IFERROR', 'XLOOKUP']),
  ], [rc('To replace #N/A with a friendly message, wrap the formula in...', ['IFERROR', 'TRIM', 'SUM'])]),

  L('s2r3', 2, 'Reading a pivot table', 4, [
    ex('Pivots answer "by what?"', 'A pivot table groups rows and summarizes them: revenue by drink, orders by day. Read it like a sentence: VALUES by ROWS (and by COLUMNS).', rec('Pivot: revenue by drink', [['Latte', '18.50'], ['Iced Latte', '16.00'], ['Cold Brew', '13.75'], ['Mocha', '11.00']])),
    chartpick('Using the pivot above, which drink earned the most?', 'Revenue by drink', [['Latte', 18.5], ['Iced Latte', 16], ['Cold Brew', 13.75], ['Mocha', 11]], 'Latte', 'Latte leads, with Iced Latte close behind.', '$'),
    tf('Pivots: true or false?', [['A pivot table changes your original data', false], ['Rows set the groups, Values set the math', true], ['You can switch Sum to Average in the Values area', true]], 'Pivots only summarize; your raw data stays safe.'),
  ], [rc('In a pivot table, the Rows area sets...', ['The groups', 'The font', 'The file name'])]),
];

// ---------- Stage 3: Statistics ----------
export const stage3r = [
  L('s3r1', 3, 'Skew: when mean and median disagree', 5, [
    ex('A long tail pulls the mean', 'When a few values are huge (catering orders, top salaries), the mean gets pulled toward them. That\'s a right skew. The median stays in the middle, so report it for "typical" values.', list([
      'Orders: 5, 6, 6, 7, 80',
      'Mean: 20.8 (pulled up by the 80)',
      'Median: 6 (the typical order)',
    ])),
    mc('Mean salary is $95k, median is $62k. What does that tell you?', ['A few very high salaries pull the mean up', 'Most people earn $95k', 'The data is wrong'], 'Big gap between mean and median = skew.'),
    tf('Skew: true or false?', [['House prices are usually right-skewed', true], ['The median is less affected by outliers', true], ['Mean and median are always equal', false]], 'For skewed data, lead with the median.'),
  ], [rc('Mean much higher than median usually means...', ['A few very large values', 'No outliers', 'A left skew'])]),

  L('s3r2', 3, 'Compare rates, not counts', 4, [
    ex('Bigger groups have bigger counts', 'Store A had 50 complaints, Store B had 20. Is A worse? Not if A served 10,000 customers and B served 1,000. Divide by the group size to get a rate, then compare.', rec('Complaints per 1,000 customers', [['Store A', '50 / 10,000 = 5'], ['Store B', '20 / 1,000 = 20']])),
    mc('Which store has the bigger complaint problem?', ['Store B: 20 per 1,000', 'Store A: more complaints in total', 'They are the same'], 'Rates make different-sized groups comparable.'),
    chartpick('Which city has the highest sign-up rate?', 'Sign-ups per 100 visitors', [['Austin', 4], ['Denver', 7], ['Chicago', 3]], 'Denver', 'Denver converts 7 of every 100 visitors, even if Austin has more visitors.', '%'),
  ], [rc('To compare groups of different sizes, use...', ['Rates', 'Raw counts', 'The biggest group'])]),

  L('s3r3', 3, 'Percent vs. percentage points', 4, [
    ex('A classic mix-up', 'Conversion went from 10% to 12%. That\'s +2 percentage points, but +20 percent (2 is 20% of 10). Both are true; say which one you mean.', list([
      'Percentage points: 12 − 10 = 2 pts',
      'Percent change: (12 − 10) / 10 = 20%',
    ])),
    mc('Churn went from 5% to 4%. Which is correct?', ['Down 1 percentage point (a 20% drop)', 'Down 1 percent', 'Down 20 percentage points'], '5 − 4 = 1 point, and 1 / 5 = 20%.'),
    match('Match each change to its description.', [['20% to 30%', '+10 points, +50%'], ['50% to 55%', '+5 points, +10%'], ['8% to 4%', '−4 points, −50%']], 'Points subtract, percent change divides.'),
  ], [rc('10% to 12% is an increase of...', ['2 percentage points', '2 percent', '12 points'])]),
];

// ---------- Stage 4: SQL practice ----------
export const stage4r = [
  L('s4r1', 4, 'Profiling a table with SQL', 5, [
    ex('EDA, the SQL way', 'Before answering questions, profile the table: count rows, count distinct values, and check min, max and average. It takes one minute and catches lots of problems.', code('SELECT COUNT(*) AS rows,\n  COUNT(DISTINCT drink) AS drinks\nFROM sales', 'rows: 16, drinks: 6')),
    sql('Show the cheapest, priciest and average price (rounded to 2 decimals). Call them cheapest, priciest and average.', 'coffee', 'SELECT MIN(price) AS cheapest, MAX(price) AS priciest, ROUND(AVG(price), 2) AS average FROM sales', 'MIN(price), MAX(price), ROUND(AVG(price), 2) with AS names.', '2.50 to 5.75, averaging 4.42. No weird prices here.'),
    sql('How many rows are there, and how many different drinks? Call them rows and drinks.', 'coffee', 'SELECT COUNT(*) AS rows, COUNT(DISTINCT drink) AS drinks FROM sales', 'COUNT(*) and COUNT(DISTINCT drink).', '16 sales across 6 drinks.'),
  ], [rc('To count unique values in a column, use...', ['COUNT(DISTINCT column)', 'COUNT(*)', 'SUM(column)'])]),

  L('s4r2', 4, 'Practice set: the coffee owner\'s questions', 6, [
    ex('The owner has questions', 'Three real questions from the coffee shop owner. Use CASE, subqueries and GROUP BY.'),
    sql('Morning (before noon) or afternoon: which earns more? Show part and revenue, highest first.', 'coffee', "SELECT CASE WHEN hour < 12 THEN 'Morning' ELSE 'Afternoon' END AS part, SUM(price) AS revenue FROM sales GROUP BY part ORDER BY revenue DESC", "CASE WHEN hour < 12 THEN 'Morning' ELSE 'Afternoon' END AS part, then GROUP BY part.", 'Morning 38.50 vs afternoon 32.25. Closer than you\'d think!'),
    sql("What share of revenue does each drink bring? Show drink and pct (rounded to 1 decimal), highest first.", 'coffee', 'SELECT drink, ROUND(100.0 * SUM(price) / (SELECT SUM(price) FROM sales), 1) AS pct FROM sales GROUP BY drink ORDER BY pct DESC', 'Divide SUM(price) by a subquery of the total, times 100.0.', 'Latte brings 26.1% of revenue. Tea only 7.8%.'),
    sql('Average price by size (rounded to 2 decimals, call it avg_price), highest first.', 'coffee', 'SELECT size, ROUND(AVG(price), 2) AS avg_price FROM sales GROUP BY size ORDER BY avg_price DESC', 'GROUP BY size, ROUND(AVG(price), 2) AS avg_price.', 'Large 5.21, Medium 4.43, Small 2.83: upsizing pays.'),
  ], [rc('To label rows as Morning or Afternoon in SQL, use...', ['CASE WHEN', 'GROUP BY', 'LIMIT'])]),

  L('s4r3', 4, 'Practice set: plant shop customers', 5, [
    ex('Know your customers', 'Two classic customer questions: who never ordered, and which city spends the most per order.'),
    sql('Which customers have never ordered? Show their name.', 'shop', 'SELECT customers.name FROM customers LEFT JOIN orders ON customers.id = orders.customer_id WHERE orders.id IS NULL', 'LEFT JOIN orders, then WHERE orders.id IS NULL.', 'Ana signed up but never ordered. A welcome discount might help!'),
    sql('Average order value per city (rounded to 2 decimals, call it aov), highest first, then by city name.', 'shop', 'SELECT customers.city, ROUND(AVG(orders.total), 2) AS aov FROM orders JOIN customers ON orders.customer_id = customers.id GROUP BY customers.city ORDER BY aov DESC, customers.city', 'JOIN, GROUP BY customers.city, ORDER BY aov DESC, customers.city', 'Austin customers spend 33.50 per order, almost 3x the others.'),
    spot('Tap the part that loses the customers with no orders.', ['SELECT', 'customers.name', 'FROM', 'customers', 'JOIN', 'orders', 'ON', 'customers.id = orders.customer_id'], 4, 'LEFT JOIN', 'A plain JOIN keeps only matches. LEFT JOIN keeps every customer.'),
  ], [rc('To find rows with no match in another table, use...', ['LEFT JOIN ... WHERE ... IS NULL', 'INNER JOIN', 'ORDER BY'])]),

  L('s4r4', 4, 'Practice set: the study app', 6, [
    ex('Messy, real-world data', 'The study app has users with missing referrers and a mix of free and pro plans. Three questions the product team asks every week.'),
    sql("Users per source, showing missing referrers as 'unknown'. Show source and users, most first, then by source.", 'app', "SELECT COALESCE(referrer, 'unknown') AS source, COUNT(*) AS users FROM users GROUP BY source ORDER BY users DESC, source", "COALESCE(referrer, 'unknown') AS source, GROUP BY source.", 'Unknown is the biggest source: worth fixing the tracking!'),
    sql('What percent of users are on the pro plan? Call it pro_pct (1 decimal).', 'app', "SELECT ROUND(100.0 * SUM(CASE WHEN plan = 'pro' THEN 1 ELSE 0 END) / COUNT(*), 1) AS pro_pct FROM users", "SUM(CASE WHEN plan = 'pro' THEN 1 ELSE 0 END), divided by COUNT(*), times 100.0.", 'Half the users pay for pro: 50.0%.'),
    sql("Sign-ups per month: show month (as '01', '02'...) and signups, in month order.", 'app', "SELECT strftime('%m', signup_date) AS month, COUNT(*) AS signups FROM users GROUP BY month ORDER BY month", "strftime('%m', signup_date) AS month, then GROUP BY month.", '3, 3, then 2 in March. Worth watching.'),
  ], [rc('To replace NULL with a default value in SQL, use...', ['COALESCE', 'COUNT', 'DISTINCT'])]),
];

// ---------- Stage 5: Charts & Stories ----------
export const stage5r = [
  L('s5r1', 5, 'Chart picking practice', 4, [
    ex('Question first, chart second', 'The question decides the chart. Change over time: line. Compare categories: bar. Relationship: scatter. Distribution: histogram. Part of a whole (2–3 parts): maybe a pie.'),
    match('Match each question to its chart.', [['How did sales change by month?', 'Line chart'], ['Which drink sells most?', 'Bar chart'], ['Do hotter days sell more iced drinks?', 'Scatter plot'], ['How are order sizes spread out?', 'Histogram']], 'Name the question, then the chart picks itself.'),
    odd('Which question does NOT need a line chart?', ['Which of 5 stores sold the most?', 'Monthly revenue this year', 'Daily app sign-ups', 'Weekly website visits'], 'Comparing stores is a category comparison: a bar chart.'),
  ], [rc('"Do two numbers move together?" calls for a...', ['Scatter plot', 'Pie chart', 'Table'])]),

  L('s5r2', 5, 'Say the "so what"', 4, [
    ex('Every chart needs a takeaway', 'A chart shows WHAT happened. Your job is to add SO WHAT (why it matters) and NOW WHAT (what to do). Put the takeaway in the title and one note on the chart.', rec('Chart notes', [['What', 'Iced drinks tripled since March'], ['So what', 'Afternoons are now our busiest time'], ['Now what', 'Add a second barista from 2pm to 5pm']])),
    ord('Order a strong chart caption.', ['What happened', 'Why it matters', 'What to do next'], 'What, so what, now what.'),
    mc('Which title is strongest?', ['Iced drinks tripled: add afternoon staff', 'Iced drink sales chart', 'Data for March to June'], 'A title that says the takeaway gets read and remembered.'),
  ], [rc('"Now what" in a chart note means...', ['The recommended action', 'The data source', 'The chart type'])]),
];

// ---------- Stage 6: Python ----------
export const stage6r = [
  L('s6r1', 6, 'pandas: describe and value_counts', 5, [
    ex('EDA in two lines', 'describe() summarizes every number column: count, mean, min, max and quartiles. value_counts() counts each category. Together they are your first look at any DataFrame.', code('df["price"].describe()\ndf["drink"].value_counts()', 'count 16, mean 4.42, min 2.50, max 5.75\nLatte 4, Iced Latte 3, Cold Brew 3...')),
    match('Match the method to what it shows.', [['describe()', 'Count, mean, min, max, quartiles'], ['value_counts()', 'How many of each category'], ['shape', 'Number of rows and columns'], ['head()', 'The first few rows']], 'These four are the first cell of almost every notebook.'),
    mc('Which shows how many sales each drink had?', ['df["drink"].value_counts()', 'df["drink"].describe()', 'df.shape'], 'value_counts() counts each category, most common first.'),
  ], [rc('To count each category in a pandas column, use...', ['value_counts()', 'sum()', 'shape'])]),

  L('s6r2', 6, 'pandas: groupby with agg', 5, [
    ex('Several summaries at once', 'agg() lets one groupby calculate several things: total, average and count per group, like a pivot table with many values.', code('df.groupby("drink")["price"].agg(["sum", "mean", "count"])', 'drink       sum   mean  count\nLatte      18.5  4.62  4\nIced Latte 16.0  5.33  3')),
    build('Build: total price per size.', ['df.groupby("size")', '["price"]', '.sum()'], ['.count()', '["size"]'], 'Group by size, pick price, then sum.'),
    mc('What does .agg(["sum", "mean"]) give for each group?', ['The total and the average', 'Only the total', 'The first row'], 'One column per summary you ask for.'),
  ], [rc('To calculate several summaries per group in pandas, use...', ['agg()', 'head()', 'dropna()'])]),

  L('s6r3', 6, 'pandas: merge practice', 5, [
    ex('JOIN, the pandas way', 'pd.merge() connects two DataFrames on a shared column, just like a SQL JOIN. how="left" keeps every row from the left table.', code('pd.merge(orders, customers,\n  left_on="customer_id", right_on="id", how="left")', 'every order, now with the customer\'s name and city')),
    match('Match the merge to its SQL twin.', [['how="inner"', 'JOIN'], ['how="left"', 'LEFT JOIN'], ['on="id"', 'ON a.id = b.id']], 'Same ideas, different spelling.'),
    mc('After a left merge, some city values are NaN. Why?', ['Those orders have no matching customer', 'pandas made a mistake', 'The cities were deleted'], 'Missing matches show up as NaN. Check them; they are often data problems.'),
  ], [rc('pd.merge(..., how="left") is like SQL\'s...', ['LEFT JOIN', 'GROUP BY', 'UNION'])]),
];

// ---------- Stage 10: Business Analytics ----------
export const stage10r = [
  L('s10r1', 10, 'Reading a cohort table', 5, [
    ex('Group by start month', 'A cohort table groups customers by the month they joined, then shows what share is still active each month after. Read across a row to follow one group; read down a column to compare groups at the same age.', rec('January cohort', [['Month 0', '100%'], ['Month 1', '60%'], ['Month 2', '45%'], ['Month 3', '40%']])),
    mc('February\'s cohort keeps 70% at month 1; January kept 60%. What happened?', ['Newer customers are sticking around better', 'February had more customers', 'Nothing changed'], 'Comparing cohorts at the same age shows if retention is improving.'),
    tf('Cohorts: true or false?', [['Each row is a group of customers who started together', true], ['Retention usually drops fastest in the first month', true], ['Reading down a column compares cohorts at the same age', true], ['A cohort table shows revenue by product', false]], 'Cohorts answer "are we keeping people better than before?"'),
  ], [rc('A cohort groups customers by...', ['When they started', 'Their name', 'Their favorite product'])]),

  L('s10r2', 10, 'Why did sales drop? A checklist', 5, [
    ex('Calm, step by step', 'When a number drops, check the boring things first, then split the data to find where the drop lives.', list([
      '1. Is the data right? (late loads, tracking bugs)',
      '2. Is it seasonal? (same time last year)',
      '3. Split it: by product, region, channel, new vs returning',
      '4. Find the group that explains most of the drop',
      '5. Look for a cause: price, outage, competitor, campaign',
    ])),
    ord('Order the investigation.', ['Check the data is correct', 'Compare to the same time last year', 'Split by segment', 'Find the biggest change', 'Look for a cause'], 'Data first, segments next, causes last.'),
    chartpick('Sales dropped by $10k. Which channel explains most of it?', 'Change in sales by channel ($k)', [['Website', -1], ['App', -8], ['In store', -1]], 'App', 'Almost all of the drop is the app. Was there a bug or an update?', '$k'),
  ], [rc('The first step when a metric drops is...', ['Check the data is right', 'Blame marketing', 'Make a new dashboard'])]),
];

// ---------- Stage 13: Real-World Projects ----------
export const stage13r = [
  L('s13r1', 13, 'Mini case: which plants to stock?', 6, [
    ex('The brief', 'The plant shop owner asks: "Which plants should I stock more of?" You have orders by item, price and quantity. Think revenue, popularity and margins.', rec('Item summary', [['Pothos', '7 sold at $18 = $126'], ['Cactus', '9 sold at $12 = $108'], ['Monstera', '3 sold at $45 = $135'], ['Fig', '2 sold at $60 = $120']])),
    chartpick('Which plant earned the most revenue?', 'Revenue by plant', [['Pothos', 126], ['Cactus', 108], ['Monstera', 135], ['Fig', 120]], 'Monstera', 'Monstera earns the most, even with only 3 sold.', '$'),
    mc('Cactus sells the most units but earns less. What should you check next?', ['Profit margin per plant', 'The plant colors', 'Nothing, stock only cactus'], 'Revenue isn\'t profit. A cheap plant with a big margin can still win.'),
    ord('Order your recommendation.', ['Answer: stock more Monstera and Pothos', 'Evidence: top revenue and steady sales', 'Caveat: margins not included yet', 'Next step: get cost data'], 'Answer first, then evidence, caveats and next steps.'),
  ], [rc('A recommendation should start with...', ['The answer', 'The data cleaning steps', 'A long intro'])]),

  L('s13r2', 13, 'Mini case: the weekend experiment', 5, [
    ex('The brief', 'The café tried a "2nd drink half price" offer on Saturdays for 4 weeks. Saturday revenue rose 15%. The owner asks: "Did it work?"'),
    sort('Helps answer the question, or not?', ['Useful', 'Not useful'], [['Saturday revenue in the 4 weeks before', 0], ['Revenue on Saturdays last year', 0], ['Whether the weather was unusual', 0], ['The color of the flyer', 1], ['The barista\'s favorite drink', 1]], 'You need a fair comparison and possible other causes.'),
    mc('Revenue rose 15%, but every other day also rose 12%. What is the offer\'s real effect?', ['About 3 points: most of the rise happened anyway', '15%', '27%'], 'Compare against a baseline that didn\'t get the offer.'),
  ], [rc('To judge an experiment, compare against...', ['A fair baseline without the change', 'Your hopes', 'The biggest day ever'])]),
];

// ---------- Stage 14: Career ----------
export const stage14r = [
  L('s14r1', 14, 'Take-home tests: structure your answer', 4, [
    ex('What reviewers look for', 'Take-home tests aren\'t only about the right answer. Reviewers look for clear thinking: stated assumptions, clean steps, honest caveats and a short summary at the top.', list([
      'Summary first: 3 bullet points of findings',
      'Assumptions you made, written down',
      'Clean, commented SQL or notebook',
      'Charts with takeaway titles',
      'Limits and next steps',
    ])),
    ord('Order your take-home write-up.', ['Summary of findings', 'Assumptions', 'Method and code', 'Detailed results', 'Limitations and next steps'], 'Busy reviewers read the top first.'),
    odd('Which hurts a take-home most?', ['Hiding a data problem you found', 'Stating your assumptions', 'A short summary first', 'Commenting your code'], 'Finding and flagging problems is a skill. Hiding them is a red flag.'),
  ], [rc('A take-home write-up should start with...', ['A short summary of findings', 'Your code', 'Your resume'])]),
];
