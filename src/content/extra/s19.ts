import { build, chartpick, code, ex, fx, L, list, match, mc, odd, ord, rc, rec, sheet, sort, spot, sql, tf } from '../build';

// Batch 19: more core data analysis practice.

// ---------- Stage 0: Data Foundations ----------
export const stage0s = [
  L('s0s1', 0, 'Data quality: six checks', 5, [
    ex('What makes data "good"?', 'Data quality has a few classic dimensions. Naming them helps you describe problems clearly.', list([
      'Accuracy: is it correct? (a price of $4.50, not $45.00)',
      'Completeness: is anything missing?',
      'Consistency: same thing written the same way everywhere',
      'Validity: follows the rules (dates are dates, ages 0–120)',
      'Uniqueness: no duplicate records',
      'Timeliness: is it up to date?',
    ])),
    match('Match each problem to its quality dimension.', [['Half the emails are blank', 'Completeness'], ['"NY", "New York" and "nyc"', 'Consistency'], ['The same order appears twice', 'Uniqueness'], ['Yesterday\'s sales haven\'t loaded', 'Timeliness']], 'Naming the problem makes it easier to fix and explain.'),
    mc('A birthday column has the value "banana". Which dimension fails?', ['Validity', 'Timeliness', 'Uniqueness'], 'It breaks the rule that a birthday must be a date.'),
  ], [rc('Duplicate records are a problem of...', ['Uniqueness', 'Timeliness', 'Accuracy'])]),
];

// ---------- Stage 1: Thinking in Data ----------
export const stage1s = [
  L('s1s1', 1, 'The 5 whys', 4, [
    ex('Keep asking why', 'To find a root cause, ask "why?" about five times. Each answer becomes the next question, and you dig from the symptom to the cause.', list([
      'Why did sales drop? Fewer orders on the app.',
      'Why? Checkout conversion fell.',
      'Why? Card payments failed more often.',
      'Why? A new payment update went live Tuesday.',
      'Why? It wasn\'t tested on older phones.',
    ])),
    ord('Put the chain in order, symptom to cause.', ['Sales dropped', 'Fewer app orders', 'Checkout conversion fell', 'Card payments failed', 'An untested update went live'], 'Each step answers "why?" for the one before.'),
    mc('Where should the fix go?', ['Test payment updates on older phones', 'Run a sale to boost orders', 'Hide the sales chart'], 'Fix the root cause, not just the symptom.'),
  ], [rc('The 5 whys helps you find...', ['The root cause', 'The prettiest chart', 'The biggest number'])]),

  L('s1s2', 1, 'Who needs the answer?', 4, [
    ex('Stakeholders', 'A stakeholder is anyone who uses or is affected by your analysis: the person asking, the people deciding, and the team who will act on it. Knowing them shapes what you build and how you explain it.', rec('A stakeholder map', [['Asks', 'Marketing manager'], ['Decides', 'Head of growth'], ['Acts', 'Email team'], ['Affected', 'Customers getting the emails']])),
    sort('Which detail does each stakeholder want?', ['Executive', 'Teammate analyst'], [['The headline and recommendation', 0], ['Your SQL and assumptions', 1], ['How much money it saves', 0], ['Which tables you joined', 1]], 'Same analysis, two different explanations.'),
    tf('Stakeholders: true or false?', [['The person asking is not always the person deciding', true], ['Everyone needs the same level of detail', false], ['Checking in halfway can save wasted work', true]], 'A quick check-in beats a perfect answer to the wrong question.'),
  ], [rc('Anyone who uses or is affected by your analysis is a...', ['Stakeholder', 'Dimension', 'Primary key'])]),
];

// ---------- Stage 2: Sheets & Excel ----------
const GYM = [
  ['Member', 'Plan', 'Visits', 'Fee'],
  ['Ana', 'Gold', 12, 50],
  ['Ben', 'Basic', 3, 20],
  ['Cleo', 'Gold', 8, 50],
  ['Dev', 'Basic', 10, 20],
  ['Eli', 'Plus', 6, 35],
];
export const stage2s = [
  L('s2s1', 2, 'Formula lab 5: the gym', 5, [
    ex('A new sheet: gym members', 'Five members, their plan, visits this month and monthly fee. The owner wants a quick health check.', rec('Row 2', [['Member', 'Ana'], ['Plan', 'Gold'], ['Visits', '12'], ['Fee', '50']])),
    sheet('How many Gold members visited 10 or more times?', GYM, '=COUNTIFS(B2:B6,"Gold",C2:C6,">=10")', 'COUNTIFS(plan range, "Gold", visits range, ">=10")', 'Just Ana. Cleo is Gold but only came 8 times.', ['COUNTIFS']),
    sheet('Total monthly fees from Basic members.', GYM, '=SUMIF(B2:B6,"Basic",D2:D6)', 'SUMIF(plan range, "Basic", fee range)', 'Ben and Dev pay 20 each: 40.', ['SUMIF']),
    sheet('Average visits per member, rounded to 1 decimal.', GYM, '=ROUND(AVERAGE(C2:C6),1)', 'Put AVERAGE inside ROUND(…, 1).', '39 visits ÷ 5 members = 7.8.', ['ROUND', 'AVERAGE']),
  ], [rc('Count rows that match two rules with...', ['COUNTIFS', 'COUNT', 'SUM'])]),

  L('s2s2', 2, 'Excel Tables and structured references', 4, [
    ex('Ctrl + T', 'Turn a range into a Table (Ctrl + T in Excel). Tables grow automatically when you add rows, keep headers visible, and let formulas use column names instead of cell addresses.', fx('=SUM(Sales[Amount])', 'Total of the Amount column', 'Add a row and the total updates by itself.')),
    tf('Excel Tables: true or false?', [['Tables expand when you add new rows', true], ['=SUM(Sales[Amount]) uses a column name', true], ['Tables delete your formatting', false]], 'Tables make sheets sturdier and formulas easier to read.'),
    mc('Why do pivot tables built on a Table stay up to date more easily?', ['New rows are included in the Table automatically', 'Tables are faster to type', 'Pivots only work on Tables'], 'No more fixing ranges like A2:D500 every month.'),
  ], [rc('Excel shortcut to create a Table:', ['Ctrl + T', 'Ctrl + E', 'Ctrl + L + T'])]),
];

// ---------- Stage 3: Statistics ----------
export const stage3s = [
  L('s3s1', 3, 'Hypothesis tests in plain words', 5, [
    ex('Innocent until proven guilty', 'A test starts with a "null hypothesis": nothing changed, any difference is luck. The p-value asks: if that were true, how surprising would our result be? A small p-value (often under 0.05) means "very surprising", so we reject the null.', list([
      'Null: the new button changes nothing',
      'Alternative: the new button changes conversion',
      'p = 0.01: a result this big would be rare by luck alone',
      'p = 0.40: easily explained by luck',
    ])),
    mc('An A/B test gives p = 0.30. What do you conclude?', ['No clear evidence of a difference yet', 'The new version is definitely worse', 'The new version is definitely better'], 'A big p-value means luck could easily explain it. It does not prove "no effect" either.'),
    tf('p-values: true or false?', [['A small p-value means the result would be surprising if nothing changed', true], ['p = 0.03 means a 3% chance the new version is worse', false], ['Significant does not always mean important', true]], 'p-values are about surprise under the null, not the chance your idea is right.'),
  ], [rc('The "nothing changed" starting assumption is the...', ['Null hypothesis', 'Base rate', 'Confounder'])]),

  L('s3s2', 3, 'Regression to the mean', 4, [
    ex('Extremes drift back', 'An unusually great (or terrible) result is often followed by a more normal one, just by chance. If you reward the best week and punish the worst, the "effect" may only be regression to the mean.', rec('Example', [['Week 1', 'Store had its worst week ever'], ['Action', 'Manager got a pep talk'], ['Week 2', 'Sales back to normal'], ['Trap', 'Crediting the pep talk']])),
    mc('The worst 10 stores get a new training. Next month all 10 improve. Proof the training works?', ['No, extremes often bounce back; compare with similar stores that didn\'t get it', 'Yes, all 10 improved', 'Yes, training always works'], 'You need a comparison group that started just as low.'),
    tf('Regression to the mean: true or false?', [['Very high results tend to come down a bit next time', true], ['It only happens with bad data', false], ['A control group helps you tell it apart from a real effect', true]], 'Always ask: would it have bounced back anyway?'),
  ], [rc('A record week followed by a normal week is often...', ['Regression to the mean', 'Seasonality', 'A data error'])]),
];

// ---------- Stage 4: SQL ----------
export const stage4s = [
  L('s4s1', 4, 'The order SQL really runs in', 4, [
    ex('Written order vs. run order', 'You write SELECT first, but the database runs FROM first. Knowing the real order explains classic errors, like why WHERE can\'t use a column alias.', list([
      '1. FROM and JOIN: get the rows',
      '2. WHERE: filter rows',
      '3. GROUP BY: make groups',
      '4. HAVING: filter groups',
      '5. SELECT: pick and name columns',
      '6. ORDER BY: sort',
      '7. LIMIT: keep the first few',
    ])),
    ord('Put the run order in order.', ['FROM', 'WHERE', 'GROUP BY', 'HAVING', 'SELECT', 'ORDER BY', 'LIMIT'], 'Rows, filter, group, filter groups, pick, sort, cut.'),
    mc('Why does WHERE revenue > 10 fail when revenue is an alias from SELECT?', ['WHERE runs before SELECT creates the alias', 'Aliases are not allowed in SQL', 'Revenue is a reserved word'], 'Use HAVING SUM(price) > 10, or wrap the query in a CTE.'),
  ], [rc('Which runs first in a SQL query?', ['FROM', 'SELECT', 'ORDER BY'])]),

  L('s4s2', 4, 'RANK vs. DENSE_RANK', 5, [
    ex('Ties change the numbers', 'Two sales cost 5.50. RANK gives both rank 2 and skips 3 (1, 2, 2, 4). DENSE_RANK gives both rank 2 and continues with 3 (1, 2, 2, 3). ROW_NUMBER never ties (1, 2, 3, 4).', rec('Prices 5.75, 5.50, 5.50, 5.25', [['ROW_NUMBER', '1, 2, 3, 4'], ['RANK', '1, 2, 2, 4'], ['DENSE_RANK', '1, 2, 2, 3']])),
    match('Match the function to its numbers for a tie.', [['ROW_NUMBER', '1, 2, 3, 4'], ['RANK', '1, 2, 2, 4'], ['DENSE_RANK', '1, 2, 2, 3']], 'Pick the one that matches the question.'),
    sql('Rank each different price from highest to lowest with DENSE_RANK. Show price and price_rank, highest price first.', 'coffee', 'SELECT DISTINCT price, DENSE_RANK() OVER (ORDER BY price DESC) AS price_rank FROM sales ORDER BY price DESC', 'SELECT DISTINCT price, DENSE_RANK() OVER (ORDER BY price DESC) AS price_rank, then ORDER BY price DESC.', '9 price levels, from 5.75 (rank 1) down to 2.50 (rank 9).'),
  ], [rc('With a tie for 2nd, DENSE_RANK gives the next row...', ['3', '4', '2'])]),

  L('s4s3', 4, 'Practice set: interview warm-up', 6, [
    ex('Three classic shapes', 'Interviews reuse a few patterns: filter then group, share of a group, and compare to an average. Here they are on our datasets.'),
    sql('On which days were Large drinks sold? Show day and large (the count), most first, then by day.', 'coffee', "SELECT day, COUNT(*) AS large FROM sales WHERE size = 'Large' GROUP BY day ORDER BY large DESC, day", "WHERE size = 'Large', GROUP BY day, ORDER BY large DESC, day", 'Monday and Tuesday sold 2 Large drinks each.'),
    sql("Each song's share of its genre's plays: title, genre and pct (1 decimal). Order by genre, then pct highest first.", 'music', 'SELECT title, genre, ROUND(100.0 * plays / SUM(plays) OVER (PARTITION BY genre), 1) AS pct FROM songs ORDER BY genre, pct DESC', 'SUM(plays) OVER (PARTITION BY genre) gives each genre\'s total on every row.', 'Study Session is 62.1% of all Lo-fi plays: one song carries the genre.'),
    sql('Which artists average fewer plays per song than the average song? Show artist and avg_plays (1 decimal), lowest first.', 'music', 'SELECT artist, ROUND(AVG(plays), 1) AS avg_plays FROM songs GROUP BY artist HAVING AVG(plays) < (SELECT AVG(plays) FROM songs) ORDER BY avg_plays', 'HAVING AVG(plays) < (SELECT AVG(plays) FROM songs)', 'The Lanterns (151.7) and Mint Club (180.0) are below the 223 average.'),
  ], [rc('A share of each group\'s total uses...', ['SUM() OVER (PARTITION BY ...)', 'COUNT(DISTINCT ...)', 'LIMIT'])]),
];

// ---------- Stage 5: Charts & Stories ----------
export const stage5s = [
  L('s5s1', 5, 'Three kinds of color scales', 4, [
    ex('Match the palette to the data', 'Categorical: different hues for different groups (no order). Sequential: light to dark for low to high. Diverging: two colors meeting at a middle point, for above vs. below a target or zero.'),
    match('Match the data to the palette.', [['Sales by region (5 regions)', 'Categorical'], ['Population by state, low to high', 'Sequential'], ['Profit vs. target, above and below', 'Diverging']], 'The data\'s shape picks the palette.'),
    odd('Which needs a diverging scale?', ['Change vs. last year, from −20% to +30%', 'Number of orders per city', 'Product categories', 'Visits per hour'], 'Negative and positive around zero: diverging.'),
  ], [rc('Low-to-high values (no middle point) use a...', ['Sequential scale', 'Diverging scale', 'Categorical scale'])]),
];

// ---------- Stage 6: Python ----------
export const stage6s = [
  L('s6s1', 6, 'pandas: loc and query', 5, [
    ex('Two tidy ways to filter', 'loc selects rows and columns by label and condition. query() writes the condition as readable text.', code('df.loc[df["price"] > 5, ["drink", "price"]]\ndf.query("price > 5 and size == \'Large\'")', 'only the rows over 5, with the columns you picked')),
    mc('What does df.loc[df["size"] == "Large", "price"] return?', ['The prices of Large drinks', 'Every column for every row', 'The count of Large drinks'], 'Rows that match, then just the price column.'),
    spot('Tap the mistake in this filter.', ['df.query("price', '>', '5', 'and', 'size', '=', '\'Large\'")'], 5, '==', 'Inside query(), comparisons still use ==.'),
  ], [rc('Filter rows with readable text in pandas using...', ['query()', 'melt()', 'head()'])]),

  L('s6s2', 6, 'pandas: map and apply', 5, [
    ex('Change every value', 'map() swaps values using a dictionary or function, great for relabeling. apply() runs your own function on each value (or row).', code('df["size_code"] = df["size"].map({"Small": "S", "Medium": "M", "Large": "L"})\ndf["band"] = df["price"].apply(lambda p: "high" if p > 5 else "low")', 'Large → L, 5.5 → "high"')),
    build('Build: relabel sizes with a dictionary.', ['df["size"]', '.map(', '{"Small": "S", "Large": "L"}', ')'], ['.sum(', '.dropna('], 'map looks each value up in the dictionary.'),
    tf('map and apply: true or false?', [['map() can relabel values with a dictionary', true], ['apply() runs a function on each value', true], ['Values missing from a map dictionary stay unchanged', false]], 'They become NaN, so check for missing labels after a map.'),
  ], [rc('Relabel values in a column using a dictionary with...', ['map()', 'merge()', 'resample()'])]),
];

// ---------- Stage 10: Business Analytics ----------
export const stage10s = [
  L('s10s1', 10, 'Primary and guardrail metrics', 4, [
    ex('Win without breaking things', 'An A/B test has one primary metric (what you want to improve) and a few guardrail metrics (what must not get worse). A pop-up can raise sign-ups while hurting page speed or refunds.', rec('Checkout test', [['Primary', 'Purchase conversion'], ['Guardrail', 'Refund rate'], ['Guardrail', 'Page load time'], ['Guardrail', 'Support tickets']])),
    sort('Primary or guardrail? (test: a bigger "Buy" button)', ['Primary', 'Guardrail'], [['Purchase conversion', 0], ['Refund rate', 1], ['Page load time', 1], ['Customer complaints', 1]], 'One goal, a few safety checks.'),
    mc('Conversion +4%, but refunds +30%. Ship it?', ['Not yet: the guardrail failed, so investigate', 'Yes, conversion went up', 'Yes, refunds don\'t matter'], 'Guardrails stop "wins" that cost more than they earn.'),
  ], [rc('A metric that must not get worse during a test is a...', ['Guardrail metric', 'Vanity metric', 'Lagging indicator'])]),
];

// ---------- Stage 13: Real-World Projects ----------
export const stage13s = [
  L('s13s1', 13, 'Mini case: sizes and upselling', 6, [
    ex('The brief', 'The café owner asks: "Should baristas suggest a bigger size?" Look at cups and revenue by size first.'),
    sql('Cups and revenue by size: size, cups, revenue, highest revenue first.', 'coffee', 'SELECT size, COUNT(*) AS cups, SUM(price) AS revenue FROM sales GROUP BY size ORDER BY revenue DESC', 'GROUP BY size with COUNT(*) AS cups and SUM(price) AS revenue.', 'Large: 6 cups, 31.25. Medium: 7 cups, 31.00. Small: 3 cups, 8.50.'),
    chartpick('Which size earns the most per cup?', 'Average price per cup', [['Small', 2.83], ['Medium', 4.43], ['Large', 5.21]], 'Large', 'About $0.78 more per cup than Medium.', '$'),
    ord('Order your recommendation.', ['Suggest Large when someone orders Medium', 'Each upsize adds about $0.78', 'Caveat: one week of data, small sample', 'Next: track upsell rate for a month'], 'Answer, evidence, caveat, next step.'),
  ], [rc('Revenue per cup by size is...', ['SUM(price) ÷ COUNT(*) for each size', 'COUNT(*) only', 'MAX(price)'])]),
];

// ---------- Stage 14: Career ----------
export const stage14s = [
  L('s14s1', 14, 'Explaining results to non-technical people', 4, [
    ex('Translate, don\'t simplify the truth', 'Skip the jargon, keep the meaning. Swap technical words for everyday ones, use one concrete example, and say what it means for them.'),
    match('Swap the jargon for plain words.', [['Statistically significant', 'Very unlikely to be luck'], ['Median', 'The typical value'], ['Churn', 'Customers who left'], ['Correlation', 'They tend to move together']], 'Plain words, same meaning.'),
    mc('Which explanation works best for a store manager?', ['"Most customers spend about $6; a few big orders make the average look like $9."', '"The distribution is right-skewed, so the mean exceeds the median."', '"See the attached histogram."'], 'Concrete numbers, no jargon, same truth.'),
  ], [rc('With non-technical people, replace jargon with...', ['Plain words and a concrete example', 'More charts', 'Longer reports'])]),
];
