import { bar, build, code, ex, L, list, match, mc, odd, ord, rc, rec, sheet, sort, sql, tf } from '../build';

// Batch 21: more Path lessons for Nekonalysis v1.

// ---------- Stage 0 ----------
export const stage0n = [
  L('s0n1', 0, 'Wide vs. long tables', 4, [
    ex('Same data, two shapes', 'A wide table puts each month in its own column. A long table has one row per month, with a "month" column and a "value" column. People like reading wide tables; tools like charts, pivots and SQL prefer long ones.', list(['Wide: Cat | Jan | Feb | Mar', 'Long: Cat | Month | Naps', 'Long tables grow down, not sideways'])),
    sort('Wide or long?', ['Wide', 'Long'], [['One column per month', 0], ['A "month" column with a row per month', 1], ['Easy to read in a report', 0], ['Easy to filter, group and chart', 1]], 'Read wide, analyze long.'),
    mc('A new month arrives. In a long table you...', ['Add new rows', 'Add a new column', 'Make a new file'], 'Long tables grow by rows, so formulas and queries keep working.'),
  ], [rc('Tools like pivots and SQL usually prefer...', ['Long tables', 'Wide tables', 'Merged cells'])]),
];

// ---------- Stage 1 ----------
export const stage1n = [
  L('s1n1', 1, 'Baselines: compared to what?', 4, [
    ex('A number alone tells you little', '"We sold 120 coffees today." Is that good? You need a baseline: last Monday, the same day last year, the average day, or the goal. The comparison turns a number into a story.', list(['Versus last period: today vs. last Monday', 'Versus the same time last year: removes seasons', 'Versus a goal: are we on track?'])),
    mc('Sales went up 30% this December. What\'s the fairest comparison?', ['Last December', 'Last November', 'Last Tuesday'], 'December always spikes. Compare it to last December to remove the season.'),
    tf('Baselines: true or false?', [['Every key number should have a comparison', true], ['A big number is always good news', false], ['A goal can be a baseline', true]], 'Always ask "compared to what?"'),
  ], [rc('To remove seasonal effects, compare to...', ['The same period last year', 'Yesterday', 'Nothing'])]),
];

// ---------- Stage 2 ----------
const SHELTER = [
  ['Name', 'Type', 'Age', 'Days'],
  ['Mochi', 'Cat', 2, 12],
  ['Bruno', 'Dog', 5, 30],
  ['Ube', 'Cat', 1, 6],
  ['Kape', 'Dog', 3, 18],
  ['Biko', 'Cat', 7, 40],
];
export const stage2n = [
  L('s2n1', 2, 'Formula lab 7: the pet shelter', 5, [
    ex('A shelter sheet', 'Each row is one animal waiting for a home: its name, type, age in years, and how many days it has waited.', rec('Row 2', [['Name', 'Mochi'], ['Type', 'Cat'], ['Age', '2'], ['Days', '12']])),
    sheet('How many cats are in the shelter?', SHELTER, '=COUNTIF(B2:B6,"Cat")', 'COUNTIF(type range, "Cat")', 'Mochi, Ube and Biko: 3 cats.', ['COUNTIF']),
    sheet('On average, how many days have the cats waited?', SHELTER, '=AVERAGEIF(B2:B6,"Cat",D2:D6)', 'AVERAGEIF(type range, "Cat", days range)', '(12 + 6 + 40) ÷ 3 = about 19.3 days.', ['AVERAGEIF']),
    sheet('Show "Senior" if Biko (row 6) is 7 or older, otherwise "Young".', SHELTER, '=IF(C6>=7,"Senior","Young")', 'IF(C6>=7, "Senior", "Young")', 'Biko is 7, so "Senior". Seniors often wait longest.', ['IF']),
  ], [rc('Average only the rows that match a rule with...', ['AVERAGEIF', 'COUNT', 'MAX'])]),

  L('s2n2', 2, 'Conditional formatting that helps', 4, [
    ex('Let the sheet point at the problem', 'Conditional formatting colors cells by a rule: highlight values over a target, shade a column like a heatmap, or flag duplicates. Use one or two rules, not a rainbow.', { kind: 'compare', sheets: 'Format menu, then Conditional formatting.', excel: 'Home tab, then Conditional Formatting.' }),
    match('Match the rule to the job.', [['Greater than 30', 'Flag long waits'], ['Color scale', 'See high and low at a glance'], ['Duplicate values', 'Catch repeated IDs']], 'Each rule answers one question.'),
    mc('A sheet uses five different colors on every column. Best fix?', ['Keep one or two rules for what matters', 'Add more colors', 'Make the text bigger'], 'If everything is highlighted, nothing is.'),
  ], [rc('In Excel, conditional formatting is on the...', ['Home tab', 'Data tab', 'View tab'])]),
];

// ---------- Stage 3 ----------
export const stage3n = [
  L('s3n1', 3, 'Percent change vs. percentage points', 4, [
    ex('Two ways to say "up"', 'If a rate goes from 10% to 15%, it rose by 5 percentage points. In percent change, that\'s a 50% increase (5 ÷ 10). Both are true, but they sound very different, so say which one you mean.', list(['From 10% to 15%: +5 percentage points', 'From 10% to 15%: +50% percent change', 'Percent change = (new − old) ÷ old'])),
    mc('Conversion went from 2% to 3%. Which is correct?', ['+1 percentage point, or +50%', '+1%', '+3 percentage points'], '3 − 2 = 1 point. 1 ÷ 2 = 50% change.'),
    mc('Sales went from 200 to 250. Percent change?', ['+25%', '+50%', '+20%'], '(250 − 200) ÷ 200 = 0.25.'),
  ], [rc('A rate moving from 10% to 12% rose by 2...', ['Percentage points', 'Percent', 'Units'])]),

  L('s3n2', 3, "Simpson's paradox", 5, [
    ex('When the total lies', 'A trend can flip when you split the data into groups. A clinic can look worse overall but be better in every group, because it treats more hard cases. Always check the groups before trusting a total.'),
    mc('Shop A has a better conversion rate than Shop B for both mobile and desktop visitors. Overall, B looks better. What\'s likely happening?', ['A gets far more mobile visitors, who convert less', 'A\'s data is fake', 'B is better at everything'], 'The mix of groups is different. That\'s Simpson\'s paradox.'),
    tf("Simpson's paradox: true or false?", [['Group results can disagree with the total', true], ['Splitting by a key group can reveal it', true], ['Totals are always enough', false]], 'Look inside the total.'),
  ], [rc('A trend that flips when data is split into groups is...', ["Simpson's paradox", 'An outlier', 'Seasonality'])]),
];

// ---------- Stage 4 ----------
export const stage4n = [
  L('s4n1', 4, 'Practice set: the coffee menu', 5, [
    ex('Group, count, average', 'Bean There wants to know which cup sizes sell, and what each size earns on average.', code('SELECT size, COUNT(*) AS cups\nFROM sales\nGROUP BY size')),
    sql('How many cups of each size were sold? Show size and cups, most cups first.', 'coffee', 'SELECT size, COUNT(*) AS cups FROM sales GROUP BY size ORDER BY cups DESC', 'GROUP BY size, then ORDER BY cups DESC', 'Medium 7, Large 6, Small 3. Medium is the favorite.'),
    sql('Average price per size, rounded to 2 decimals. Show size and avg_price, highest first.', 'coffee', 'SELECT size, ROUND(AVG(price), 2) AS avg_price FROM sales GROUP BY size ORDER BY avg_price DESC', 'ROUND(AVG(price), 2) AS avg_price', 'Large 5.21, Medium 4.43, Small 2.83.'),
  ], [rc('Count rows in each group with...', ['GROUP BY and COUNT(*)', 'ORDER BY', 'LIMIT'])]),

  L('s4n2', 4, 'Practice set: the morning rush', 5, [
    ex('When do people buy?', 'Staffing depends on the busiest hours. Filter with WHERE, add with SUM, and find the top hour with ORDER BY and LIMIT.'),
    sql('Which hour sells the most cups? Show hour and cups for the top hour only.', 'coffee', 'SELECT hour, COUNT(*) AS cups FROM sales GROUP BY hour ORDER BY cups DESC, hour LIMIT 1', 'GROUP BY hour, ORDER BY cups DESC, LIMIT 1', '8 am, with 4 cups. Put an extra barista on early.'),
    sql('Total revenue before noon (hour under 12). Name it morning_revenue.', 'coffee', 'SELECT SUM(price) AS morning_revenue FROM sales WHERE hour < 12', 'WHERE hour < 12, then SUM(price)', '38.5 before noon, more than half of the week\'s sales.'),
  ], [rc('Keep only the top row with...', ['LIMIT 1', 'WHERE 1', 'GROUP BY 1'])]),
];

// ---------- Stage 5 ----------
export const stage5n = [
  L('s5n1', 5, 'Annotations that tell the story', 4, [
    ex('Point at the moment that matters', 'An annotation is a short note right on the chart: "Price change" next to the dip, "Holiday sale" next to the spike. Readers stop guessing and start understanding.', bar('Cups sold per week', [['W1', 120], ['W2', 118], ['W3', 70], ['W4', 125]], 'W3')),
    mc('Week 3 dropped because of a storm. Where should that note go?', ['Right next to the week 3 bar', 'In a footnote below the slide', 'Nowhere, people will guess'], 'Put the explanation where the eye already is.'),
    tf('Annotations: true or false?', [['Short notes beat long legends', true], ['Every point needs a note', false], ['A title can say the takeaway', true]], 'Annotate the one or two moments that matter.'),
  ], [rc('A short note placed right on a chart is an...', ['Annotation', 'Axis', 'Legend'])]),
];

// ---------- Stage 6 ----------
export const stage6n = [
  L('s6n1', 6, 'pandas: merge like a JOIN', 5, [
    ex('Two tables, one answer', 'pd.merge joins two DataFrames on a shared column, just like SQL. how="left" keeps every row from the left table.', code('orders.merge(customers, on="customer_id", how="left")')),
    match('Match the merge to the SQL join.', [['how="inner"', 'INNER JOIN'], ['how="left"', 'LEFT JOIN'], ['how="outer"', 'FULL OUTER JOIN']], 'Same ideas, different words.'),
    build('Build: add customer details to every order.', ['orders.merge(', 'customers,', 'on="customer_id",', 'how="left")'], ['how="inner")', 'on="order_id",'], 'Left keeps every order, even if a customer is missing.'),
  ], [rc('Keep every row from the left table with...', ['how="left"', 'how="inner"', 'how="cross"'])]),
];

// ---------- Stage 9 ----------
export const stage9n = [
  L('s9n1', 9, 'Reviewing AI-written SQL', 4, [
    ex('Trust, then verify', 'AI can write a query in seconds. Your job is to check it: right table, right filters, right joins, and a result that makes sense. Run it on a small case you can count by hand.'),
    ord('Order: checking an AI query.', ['Read what each line does', 'Check the tables and filters match the question', 'Run it and look at a few rows', 'Compare one total to a number you trust'], 'Read, check, run, compare.'),
    odd('Which is NOT a good check?', ['It ran without errors, so it\'s right', 'Counting rows before and after a join', 'Testing on a tiny example', 'Comparing a total to a known report'], 'A query can run perfectly and still answer the wrong question.'),
  ], [rc('A query that runs without errors is...', ['Not proof it\'s correct', 'Always correct', 'Always slow'])]),
];

// ---------- Stage 10 ----------
export const stage10n = [
  L('s10n1', 10, 'Cohort retention, read slowly', 5, [
    ex('Follow each group over time', 'A cohort is everyone who joined in the same month. A retention table shows what share of each cohort is still active 1, 2, 3 months later. Read across a row to follow one cohort; read down a column to compare cohorts.', list(['Row: the January joiners over time', 'Column: month 1 for every cohort', 'Improving columns mean the product is getting stickier'])),
    mc('Month-1 retention: January 40%, February 45%, March 52%. What\'s happening?', ['Newer users are sticking around better', 'Fewer people are joining', 'The data is wrong'], 'Read down the column: it\'s improving.'),
    tf('Cohorts: true or false?', [['A cohort shares a start month', true], ['Reading across a row follows one cohort', true], ['Retention can be above 100%', false]], 'Rows are cohorts, columns are months since joining.'),
  ], [rc('A group of users who joined in the same month is a...', ['Cohort', 'Funnel', 'Segment of one'])]),

  L('s10n2', 10, 'Mini case: the price increase', 5, [
    ex('Did raising the price work?', 'A café raised its latte price from 4.50 to 5.00. Cups sold went from 200 a week to 185. Revenue tells the real story.', rec('Before and after', [['Before', '200 × 4.50 = 900'], ['After', '185 × 5.00 = 925']])),
    mc('Weekly latte revenue after the change?', ['925, up 25', '900, no change', '850, down 50'], 'Fewer cups, but more money per cup.'),
    mc('What should the café watch next?', ['Whether regulars keep coming back over the next months', 'Only this week\'s revenue', 'Nothing, it worked'], 'One good week isn\'t a trend. Watch repeat customers.'),
  ], [rc('Revenue is...', ['Units × price', 'Price − cost', 'Units ÷ price'])]),
];

// ---------- Stage 12 ----------
export const stage12n = [
  L('s12n1', 12, 'Clinics: wait times', 4, [
    ex('The number patients feel', 'Clinics track the time from arrival to being seen. The median shows a typical wait; the 90th percentile shows the long waits that make people unhappy.', list(['Median wait: the typical patient', '90th percentile: the slow end', 'No-show rate: booked but didn\'t come'])),
    mc('Median wait is 15 minutes, but the 90th percentile is 75. What does that mean?', ['Most waits are short, but 1 in 10 is very long', 'Everyone waits 75 minutes', 'The data is broken'], 'The tail matters: those are the complaints.'),
    sort('Clinic metric or not?', ['Clinic metric', 'Not useful'], [['Median wait time', 0], ['No-show rate', 0], ['Number of chairs in the lobby', 1], ['Color of the walls', 1]], 'Track what patients feel and what the clinic can change.'),
  ], [rc('The long waits that upset patients show up in the...', ['90th percentile', 'Median', 'Mode'])]),
];

// ---------- Stage 14 ----------
export const stage14n = [
  L('s14n1', 14, 'Your first week as an analyst', 4, [
    ex('Listen before you build', 'Your first week is for learning: who uses data, where it lives, which numbers matter, and what a "good day" looks like for your team. Write it all down.', list(['Meet the people who will ask you questions', 'Find the main tables and dashboards', 'Learn the 3 to 5 numbers everyone watches', 'Ask what decisions those numbers drive'])),
    ord('A good first week, in order.', ['Meet your team and stakeholders', 'Get access to the data and tools', 'Learn the key metrics', 'Deliver one small, useful answer'], 'Small wins build trust fast.'),
    mc('Your manager asks for a quick number on day 3. Best approach?', ['Answer it, show how you got it, and note what you\'re unsure about', 'Say you need a month', 'Guess quickly'], 'Clear, honest and quick beats perfect and late.'),
  ], [rc('In your first week, aim to deliver...', ['One small, useful answer', 'A full dashboard rebuild', 'Nothing'])]),
];
