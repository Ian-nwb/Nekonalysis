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
  L('s3n1', 3, 'Percent on top of percent', 5, [
    ex('20% off, then 10% off', 'That is not 30% off. The second discount is taken from the smaller price. 100 becomes 80, and 10% of 80 is only 8, so you pay 72: 28% off. Percents are multiplied, not added.', list(['After 20% off you pay 0.8 of the price', 'After 10% off you pay 0.9 of that', '0.8 × 0.9 = 0.72'])),
    mc('Sales grew 10% in May and 10% in June. How much is that together?', ['21%', '20%', '100%'], '1.1 × 1.1 = 1.21. The second 10% also grows the first one.'),
    mc('A price goes up by 25% and then down by 25%. Where does it end?', ['A little below the start', 'Exactly at the start', 'A little above the start'], '100 → 125 → 93.75. The second 25% is taken from a bigger number.'),
    sheet('A plant costs 500. It gets 20% off, then another 10% off. What do you pay?', [['What', 'Value'], ['Price', 500], ['First discount', 0.2], ['Second discount', 0.1]], '=B2*(1-B3)*(1-B4)', 'Price × (1 − first) × (1 − second).', '360 pesos, not 350.'),
  ], [rc('+10% twice in a row makes...', ['+21%', '+20%', '+100%'])]),

  L('s3n2', 3, 'Groups are not people', 5, [
    ex('What the average hides about one person', 'Rich cities may buy more coffee. That does not mean that rich PEOPLE drink more coffee: maybe it is the tourists there. What is true for a group on average may be wrong for the people inside it. To talk about people, you need data about people.'),
    mc('Branches near schools sell more bubble tea. Can you say that students buy it?', ['Not yet, it could be teachers, parents or people passing by', 'Yes, because schools are always full of hungry students', 'Yes, because the branches are closer to the students'], 'Likely, but the branch data does not say who bought it.'),
    tf('Groups and people: true or false?', [['An average customer may not exist at all', true], ['Data per city tells you about every single person', false], ['To learn about people, count people', true]], 'Look at the level you want to talk about.'),
    sort('Which data answers a question about single customers?', ['Yes', 'No'], [['One row per customer', 0], ['Average age per branch', 1], ['A survey with one answer per person', 0], ['Total sales per city', 1]], 'One row per person, one answer per person.'),
  ], [rc('A pattern between cities may be wrong for...', ['The people in them', 'The map', 'The averages'])]),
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
  L('s6n1', 6, 'pandas: check your merge', 5, [
    ex('Did it really work?', 'A merge never complains. It can lose rows or double them without a word. Two options watch over it: indicator=True adds a column that says where each row came from, and validate="many_to_one" stops if the right table has a key twice.', code('out = orders.merge(\n    customers, on="customer_id", how="left",\n    indicator=True, validate="many_to_one",\n)\nprint(out["_merge"].value_counts())')),
    match('Match the word in _merge to its meaning.', [['both', 'Found in both tables'], ['left_only', 'An order without a customer'], ['right_only', 'A customer without an order']], 'left_only rows are the ones to look into.'),
    build('Build a merge that keeps every order and checks the keys.', ['orders.merge(', 'customers, on="customer_id",', 'how="left",', 'validate="many_to_one")'], ['how="inner",', 'on="order_id",'], 'Many orders can belong to one customer, never the other way round.'),
    mc('You had 1,000 orders. After the merge there are 1,040 rows. What happened?', ['Some customers are in the table twice', 'Some orders had no customer at all', 'Forty new orders came in meanwhile'], 'Every double customer doubles all of their orders.'),
  ], [rc('Which merge option adds a column that shows where a row came from?', ['indicator=True', 'validate=True', 'how="left"'])]),
];

// ---------- Stage 11 ----------
export const stage9n = [
  L('s9n1', 11, 'Reviewing AI-written SQL', 4, [
    ex('Trust, then verify', 'AI can write a query in seconds. Your job is to check it: right table, right filters, right joins, and a result that makes sense. Run it on a small case you can count by hand.'),
    ord('Order: checking an AI query.', ['Read what each line does', 'Check the tables and filters match the question', 'Run it and look at a few rows', 'Compare one total to a number you trust'], 'Read, check, run, compare.'),
    odd('Which is NOT a good check?', ['It ran without errors, so it\'s right', 'Counting rows before and after a join', 'Testing on a tiny example', 'Comparing a total to a known report'], 'A query can run perfectly and still answer the wrong question.'),
  ], [rc('A query that runs without errors is...', ['Not proof it\'s correct', 'Always correct', 'Always slow'])]),
];

// ---------- Stage 12 ----------
export const stage10n = [
  L('s10n1', 12, 'Profit is not cash', 5, [
    ex('Rich on paper, empty till', 'A caterer earns a profit of 50,000 on a wedding. But the couple pays in 60 days, and the cook and the food must be paid today. Many good businesses fail because of this gap. Profit says if it was worth it. Cash says if you can pay the bills this week.', list(['Profit: sales minus costs', 'Cash: money that really came in or went out', 'The gap: when people pay you, and when you pay'])),
    mc('Sales doubled this month, and suddenly there is no money for the wages. How can that be?', ['You paid for the goods now, but customers pay later', 'You made a loss, because sales grew far too quickly', 'You counted all of the sales two times by accident'], 'Fast growth eats cash first.'),
    tf('Profit and cash: true or false?', [['A profitable shop can run out of cash', true], ['A bill that is not paid yet is already cash', false], ['A loan brings cash, but it is not profit', true]], 'Watch both numbers.'),
    sheet('You start with 30,000 pesos. This week 12,000 come in and 35,000 go out. How much is left?', [['What', 'Pesos'], ['Start', 30000], ['In', 12000], ['Out', 35000]], '=B2+B3-B4', 'Start plus in minus out.', '7,000. One more week like this and the till is empty.'),
  ], [rc('A business can make a profit and still run out of...', ['Cash', 'Customers', 'Ideas'])]),

  L('s10n2', 12, 'Mini case: the price increase', 5, [
    ex('Did raising the price work?', 'A café raised its latte price from 4.50 to 5.00. Cups sold went from 200 a week to 185. Revenue tells the real story.', rec('Before and after', [['Before', '200 × 4.50 = 900'], ['After', '185 × 5.00 = 925']])),
    mc('Weekly latte revenue after the change?', ['925, up 25', '900, no change', '850, down 50'], 'Fewer cups, but more money per cup.'),
    mc('What should the café watch next?', ['Whether regulars keep coming back over the next months', 'Only this week\'s revenue', 'Nothing, it worked'], 'One good week isn\'t a trend. Watch repeat customers.'),
  ], [rc('Revenue is...', ['Units × price', 'Price − cost', 'Units ÷ price'])]),
];

// ---------- Stage 15 ----------
export const stage12n = [
  L('s12n1', 15, 'Clinics: wait times', 4, [
    ex('The number patients feel', 'Clinics track the time from arrival to being seen. The median shows a typical wait; the 90th percentile shows the long waits that make people unhappy.', list(['Median wait: the typical patient', '90th percentile: the slow end', 'No-show rate: booked but didn\'t come'])),
    mc('Median wait is 15 minutes, but the 90th percentile is 75. What does that mean?', ['Most waits are short, but 1 in 10 is very long', 'Everyone waits 75 minutes', 'The data is broken'], 'The tail matters: those are the complaints.'),
    sort('Clinic metric or not?', ['Clinic metric', 'Not useful'], [['Median wait time', 0], ['No-show rate', 0], ['Number of chairs in the lobby', 1], ['Color of the walls', 1]], 'Track what patients feel and what the clinic can change.'),
  ], [rc('The long waits that upset patients show up in the...', ['90th percentile', 'Median', 'Mode'])]),
];

// ---------- Stage 17 ----------
export const stage14n = [
  L('s14n1', 17, 'Your first week as an analyst', 4, [
    ex('Listen before you build', 'Your first week is for learning: who uses data, where it lives, which numbers matter, and what a "good day" looks like for your team. Write it all down.', list(['Meet the people who will ask you questions', 'Find the main tables and dashboards', 'Learn the 3 to 5 numbers everyone watches', 'Ask what decisions those numbers drive'])),
    ord('A good first week, in order.', ['Meet your team and stakeholders', 'Get access to the data and tools', 'Learn the key metrics', 'Deliver one small, useful answer'], 'Small wins build trust fast.'),
    mc('Your manager asks for a quick number on day 3. Best approach?', ['Answer it, show how you got it, and note what you\'re unsure about', 'Say you need a month', 'Guess quickly'], 'Clear, honest and quick beats perfect and late.'),
  ], [rc('In your first week, aim to deliver...', ['One small, useful answer', 'A full dashboard rebuild', 'Nothing'])]),
];
