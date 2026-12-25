import { chartpick, code, ex, fx, L, list, match, mc, odd, ord, rc, rec, sheet, sort, spot, sql, tf, build } from '../build';

// Batch 17: new lessons across the path, mixing explanations with games.

// ---------- Stage 0: Data Foundations ----------
export const stage0q = [
  L('s0q1', 0, 'Structured vs. unstructured data', 4, [
    ex('Two kinds of data', 'Structured data fits neatly in rows and columns, like a sales table. Unstructured data has no fixed shape: emails, reviews, photos, voice notes. Semi-structured data sits in between, like JSON with labeled fields.'),
    sort('Structured or unstructured?', ['Structured', 'Unstructured'], [['A table of orders', 0], ['Customer review text', 1], ['A list of prices by product', 0], ['A photo of a receipt', 1], ['Recorded support calls', 1]], 'If it fits in a tidy table, it is structured.'),
    mc('A JSON file with "name" and "price" fields is usually called...', ['Semi-structured', 'Unstructured', 'Not data'], 'It has labels but not a fixed table shape, so it sits in the middle.'),
  ], [rc('Customer reviews written as free text are...', ['Unstructured data', 'Structured data', 'A primary key'])]),

  L('s0q2', 0, 'Dates, times and time zones', 5, [
    ex('The sneakiest column', 'Dates come in many formats: 03/04/2026 is March 4 in the US but April 3 in most of the world. The safe format is ISO: 2026-03-04. Times also need a time zone, or an 11pm order in New York can land on the wrong day in London.', list([
      'ISO dates sort correctly: 2026-03-04',
      'Store times in UTC, show them in local time',
      'Always ask: whose midnight?',
    ])),
    mc('Which date format sorts correctly as plain text?', ['2026-03-04', '03/04/2026', '4 March 2026'], 'Year, then month, then day: alphabetical order is time order.'),
    tf('Dates: true or false?', [['03/04/2026 means the same date everywhere', false], ['UTC is a common standard for storing times', true], ['A late-night order can fall on a different day in another time zone', true]], 'Agree on a format and a time zone before you count anything by day.'),
  ], [rc('The date format that sorts correctly as text is...', ['YYYY-MM-DD', 'MM/DD/YYYY', 'DD.MM.YY'])]),
];

// ---------- Stage 1: Thinking in Data ----------
export const stage1q = [
  L('s1q1', 1, 'Leading vs. lagging indicators', 4, [
    ex('Rear-view mirror vs. windshield', 'Lagging indicators tell you what already happened: last month\'s revenue, churn. Leading indicators hint at what is coming: free trials started, cart adds, website visits. Good dashboards show both.'),
    sort('Leading or lagging?', ['Leading', 'Lagging'], [['Free trials started this week', 0], ['Last quarter\'s revenue', 1], ['Items added to carts today', 0], ['Customers who cancelled last month', 1]], 'Leading metrics move first, so you can act before the results arrive.'),
    mc('Trials dropped 30% this week. Why is that useful to know now?', ['Sales will likely drop soon, so you can act early', 'It changes last month\'s revenue', 'It isn\'t useful'], 'That\'s the power of a leading indicator: an early warning.'),
  ], [rc('Website visits that predict future sales are a...', ['Leading indicator', 'Lagging indicator', 'Primary key'])]),

  L('s1q2', 1, 'Sanity checks', 4, [
    ex('Before you trust a number', 'Quick sanity checks catch most mistakes before anyone sees them: does the total match the source? Are there impossible values? Does the row count make sense? Is the trend believable?', list([
      'Row count: about what you expected?',
      'Totals: match the source system?',
      'Ranges: any negative ages or 500% discounts?',
      'Gut check: would a 10x jump really happen?',
    ])),
    ord('Order a quick check of a new sales report.', ['Count the rows', 'Compare the total to the source', 'Look for impossible values', 'Check the trend makes sense', 'Share the report'], 'Check first, share last.'),
    odd('Which is NOT a sanity check?', ['Picking a nicer chart color', 'Comparing totals to the source', 'Looking for negative prices', 'Checking the row count'], 'Colors are polish. Sanity checks are about whether the numbers are right.'),
  ], [rc('Revenue jumped 10x overnight. First you should...', ['Check the data for errors', 'Celebrate on Slack', 'Delete the outlier'])]),
];

// ---------- Stage 2: Sheets & Excel ----------
const SHOP = [
  ['Plant', 'Size', 'Price', 'Sold'],
  ['Monstera', 'Large', 45, 3],
  ['Pothos', 'Small', 18, 7],
  ['Cactus', 'Small', 12, 9],
  ['Fig', 'Large', 60, 2],
  ['Snake Plant', 'Medium', 30, 4],
];
export const stage2q = [
  L('s2q1', 2, 'Formula lab 3: the plant shop', 5, [
    ex('New shop, same tools', 'Here is a tiny plant shop: plant, size, price and how many sold. Let\'s answer the owner\'s questions with formulas.', rec('Row 2', [['Plant', 'Monstera'], ['Size', 'Large'], ['Price', '45'], ['Sold', '3']])),
    sheet('What is the median price (column C)?', SHOP, '=MEDIAN(C2:C6)', 'MEDIAN( then the price range.', 'The median is the middle price: 30. Half the plants cost less, half cost more.', ['MEDIAN']),
    sheet('Average price of Small plants only.', SHOP, '=AVERAGEIF(B2:B6,"Small",C2:C6)', 'AVERAGEIF(size range, "Small", price range)', 'Pothos and Cactus average 15.', ['AVERAGEIF']),
    sheet('Total revenue: price times sold, added up for every plant.', SHOP, '=SUMPRODUCT(C2:C6,D2:D6)', 'SUMPRODUCT multiplies two ranges row by row, then adds.', 'SUMPRODUCT saves you a helper column.', ['SUMPRODUCT']),
  ], [rc('Multiply two columns row by row and add the results with...', ['SUMPRODUCT', 'SUMIF', 'COUNTA'])]),

  L('s2q2', 2, 'Sparklines: tiny charts in a cell', 4, [
    ex('A chart the size of a word', 'A sparkline is a tiny line or bar chart inside one cell. Put one next to each product to show its trend without a big chart.', fx('=SPARKLINE(B2:M2)', 'a tiny trend line', 'Google Sheets. In Excel: Insert, then Sparklines.')),
    mc('When is a sparkline the best choice?', ['Showing a quick trend next to each row of a table', 'Showing exact values for one month', 'Comparing two numbers'], 'Sparklines answer "going up or down?" at a glance, row by row.'),
    tf('Sparklines: true or false?', [['A sparkline lives inside a single cell', true], ['Sparklines need a legend and axis titles', false], ['Excel adds them from the Insert menu', true]], 'Tiny and simple is the point.'),
  ], [rc('A tiny chart inside one cell is a...', ['Sparkline', 'Pivot table', 'Slicer'])]),
];

// ---------- Stage 3: Statistics ----------
export const stage3q = [
  L('s3q1', 3, 'Reading correlation (r)', 5, [
    ex('One number for "move together"', 'The correlation coefficient r runs from -1 to +1. Near +1: both go up together. Near -1: one goes up as the other goes down. Near 0: no straight-line link.', list([
      'r = 0.9: strong positive (temperature and iced drinks)',
      'r = -0.8: strong negative (price and cups sold)',
      'r = 0.05: basically no link',
    ])),
    match('Match each r to its meaning.', [['0.92', 'Strong, move together'], ['-0.85', 'Strong, move opposite'], ['0.03', 'No clear link'], ['0.40', 'Weak to moderate, together']], 'The sign gives the direction, the size gives the strength.'),
    mc('Ice cream sales and sunburns have r = 0.8. What should you conclude?', ['They move together, maybe both caused by sunny weather', 'Ice cream causes sunburn', 'Sunburn causes ice cream sales'], 'Strong correlation, but a third factor (sunshine) explains both.'),
  ], [rc('r = -0.9 means...', ['A strong opposite relationship', 'No relationship', 'A mistake in the data'])]),

  L('s3q2', 3, 'Base rates', 4, [
    ex('Start with how common it is', 'A base rate is how often something happens in general. "90% of our top customers use the app!" sounds great, until you learn 90% of ALL customers use the app. Always compare against the base rate.'),
    mc('95% of churned users had logged in on mobile. 95% of all users log in on mobile. What does that tell you?', ['Mobile isn\'t linked to churn at all', 'Mobile causes churn', 'Mobile prevents churn'], 'Same rate as everyone, so it\'s no signal.'),
    tf('Base rates: true or false?', [['A big percentage means nothing without a comparison', true], ['The base rate is how common something is overall', true], ['If 80% of winners did X, X must cause winning', false]], 'Compare groups to the overall rate before calling something special.'),
  ], [rc('Before saying "most of our best customers do X", check...', ['How many customers do X overall', 'The chart color', 'The file size'])]),
];

// ---------- Stage 4: SQL ----------
export const stage4q = [
  L('s4q1', 4, 'SQL++: top N per group', 6, [
    ex('The classic interview question', '"Show the top song in each genre." ROW_NUMBER() numbers rows 1, 2, 3 inside each group (PARTITION BY), in the order you choose. Then keep row 1.', code("WITH ranked AS (\n  SELECT genre, title, plays,\n    ROW_NUMBER() OVER (PARTITION BY genre ORDER BY plays DESC) AS rn\n  FROM songs\n)\nSELECT genre, title, plays FROM ranked WHERE rn = 1")),
    build('Build the numbering part.', ['ROW_NUMBER()', 'OVER', '(PARTITION BY genre', 'ORDER BY plays DESC)'], ['GROUP BY genre', 'LIMIT 1'], 'PARTITION BY restarts the count for each genre.'),
    sql('Show the most played song in each genre: genre, title, plays.', 'music', 'WITH ranked AS (SELECT genre, title, plays, ROW_NUMBER() OVER (PARTITION BY genre ORDER BY plays DESC) AS rn FROM songs) SELECT genre, title, plays FROM ranked WHERE rn = 1', 'Use the pattern above: a CTE with ROW_NUMBER, then WHERE rn = 1.', 'Study Session (Lo-fi), Sunflower Fields (Pop) and Neon Hearts (Rock).'),
    mc('Why not just GROUP BY genre with MAX(plays)?', ['MAX gives the number but not which song it was', 'GROUP BY is too slow', 'MAX doesn\'t work on numbers'], 'ROW_NUMBER keeps the whole row, title and all.'),
  ], [rc('To restart a ROW_NUMBER count for each group, use...', ['PARTITION BY', 'GROUP BY', 'HAVING'])]),

  L('s4q2', 4, 'SQL++: running totals', 5, [
    ex('A total that keeps growing', 'SUM() OVER (ORDER BY ...) adds each row to everything before it. Perfect for "revenue so far this week".', code('SELECT id, price,\n  SUM(price) OVER (ORDER BY id) AS running_total\nFROM sales', 'id 1: 4.5, id 2: 7.5, id 3: 13.0...')),
    sql('Show id, price and a running total of price (call it running_total), in id order.', 'coffee', 'SELECT id, price, SUM(price) OVER (ORDER BY id) AS running_total FROM sales ORDER BY id', 'SUM(price) OVER (ORDER BY id) AS running_total, then ORDER BY id.', 'The last row shows the week\'s total: 70.75.'),
    spot('Tap the part that stops this from being a running total.', ['SELECT', 'id,', 'SUM(price)', 'OVER', '(PARTITION BY id)', 'FROM', 'sales'], 4, '(ORDER BY id)', 'PARTITION BY id makes every row its own group, so nothing accumulates. ORDER BY id builds the running total.'),
  ], [rc('A running total in SQL uses...', ['SUM() OVER (ORDER BY ...)', 'COUNT(DISTINCT ...)', 'GROUP BY ... HAVING'])]),

  L('s4q3', 4, 'Practice set: the music library', 6, [
    ex('Warm-up time', 'Four quick questions about the music library. Use everything you know: WHERE, ORDER BY, GROUP BY and HAVING.'),
    sql('Which songs are longer than 3.5 minutes? Show title and minutes, longest first.', 'music', 'SELECT title, minutes FROM songs WHERE minutes > 3.5 ORDER BY minutes DESC', 'WHERE minutes > 3.5 ORDER BY minutes DESC', 'Thunder Road Trip, Midnight Drive and Neon Hearts: all Rock!'),
    sql('Average plays per genre (call it avg_plays), highest first.', 'music', 'SELECT genre, AVG(plays) AS avg_plays FROM songs GROUP BY genre ORDER BY avg_plays DESC', 'GROUP BY genre, AVG(plays) AS avg_plays, ORDER BY avg_plays DESC', 'Lo-fi leads at about 268 plays per song.'),
    sql('Which artists have more than 500 total plays? Show artist and total_plays.', 'music', 'SELECT artist, SUM(plays) AS total_plays FROM songs GROUP BY artist HAVING SUM(plays) > 500', 'GROUP BY artist HAVING SUM(plays) > 500', 'Lo & Behold (805) and Nova Ray (790).'),
  ], [rc('To filter groups after GROUP BY, use...', ['HAVING', 'WHERE', 'LIMIT'])]),
];

// ---------- Stage 5: Charts & Stories ----------
export const stage5q = [
  L('s5q1', 5, 'Slope and dumbbell charts', 4, [
    ex('Before and after, at a glance', 'A slope chart draws one line per item from "before" to "after", so you see who rose and who fell. A dumbbell chart puts two dots on one row with a bar between them, showing the gap.'),
    match('Match the chart to the job.', [['Slope chart', 'Who rose and who fell between two times'], ['Dumbbell chart', 'The gap between two values per row'], ['Line chart', 'A trend over many time points'], ['Bar chart', 'Comparing categories']], 'Pick the chart that matches the question.'),
    chartpick('Which drink grew the most from May to June? (change in cups)', 'Change in cups sold, May to June', [['Iced Latte', 40], ['Latte', 5], ['Tea', -3], ['Mocha', 12]], 'Iced Latte', 'A slope chart would show this as the steepest upward line.', 'cups'),
  ], [rc('Showing who rose and who fell between two dates calls for a...', ['Slope chart', 'Pie chart', 'Histogram'])]),

  L('s5q2', 5, 'Axis scales: when to start at zero', 4, [
    ex('The axis can change the story', 'Bar charts should start at zero, because bar length is the value. Line charts can zoom in to show small changes, as long as the axis is clearly labeled. A log scale helps when values range from 10 to 10,000.'),
    tf('Axes: true or false?', [['Bar charts should start at zero', true], ['A line chart can zoom in if the axis is labeled', true], ['Cutting a bar chart axis makes small gaps look fair', false]], 'Cut bars exaggerate differences. That\'s a classic misleading chart.'),
    mc('Your values range from 12 to 48,000 users. Which helps most?', ['A log scale, so small values are still visible', 'A pie chart', 'Removing the small values'], 'Log scales give every order of magnitude the same room.'),
  ], [rc('Bar charts should start their axis at...', ['Zero', 'The smallest value', 'Wherever looks dramatic'])]),
];

// ---------- Stage 6: Python ----------
export const stage6q = [
  L('s6q1', 6, 'List comprehensions', 5, [
    ex('A loop in one line', 'A list comprehension builds a new list from an old one: [what for item in list if condition].', code('prices = [4.5, 3.0, 5.5, 2.5]\nbig = [p for p in prices if p > 4]\nprint(big)', '[4.5, 5.5]')),
    build('Build a list of prices with tax (x 1.1).', ['[p * 1.1', 'for p', 'in prices]'], ['if p', 'print('], 'Read it as: p times 1.1, for each p in prices.'),
    mc('What does [len(w) for w in ["cat", "meow"]] give?', ['[3, 4]', '["cat", "meow"]', '7'], 'len of each word: 3 and 4.', code('[len(w) for w in ["cat", "meow"]]')),
  ], [rc('[x for x in nums if x > 0] keeps...', ['Only the positive numbers', 'All numbers', 'Only the first number'])]),

  L('s6q2', 6, 'Missing values in pandas', 5, [
    ex('NaN means "nothing here"', 'pandas shows missing values as NaN. Find them, then decide: drop the rows, fill a sensible value, or leave them and say so.', code('df.isna().sum()      # missing per column\ndf.dropna()          # drop rows with gaps\ndf["tip"].fillna(0)  # fill with 0', 'tip    3\nprice  0')),
    match('Match the method to what it does.', [['isna().sum()', 'Counts missing values per column'], ['dropna()', 'Removes rows with missing values'], ['fillna(0)', 'Replaces missing values with 0'], ['notna()', 'True where a value exists']], 'Count first, then choose a fix.'),
    mc('A "tip" column is empty when no tip was given. Best fix?', ['fillna(0): no tip means 0', 'dropna(): delete those orders', 'Fill with the average tip'], 'Here, blank really means zero. Always think about why it\'s missing.'),
  ], [rc('To count missing values per column in pandas, use...', ['df.isna().sum()', 'df.count_blank()', 'df.dropna()'])]),
];

// ---------- Stage 11: AI-Assisted Analytics ----------
export const stage9q = [
  L('s9q1', 11, 'Checking AI\'s math', 4, [
    ex('Trust, then verify', 'AI tools can write great summaries and still get a number wrong. Re-run any number that matters yourself: a quick SUM, a COUNT, or the query it wrote.', list([
      'Ask for the query or formula, not just the answer',
      'Re-run it on the real data',
      'Spot-check one or two rows by hand',
    ])),
    ord('Order the steps to use an AI answer safely.', ['Ask AI for the analysis and the query', 'Run the query yourself', 'Spot-check a few rows', 'Share the result'], 'You are the analyst; AI is the assistant.'),
    mc('AI says "June revenue was $12,400". Your SUM says $11,900. Which do you report?', ['Your SUM, then figure out the difference', 'The AI number', 'The average of both'], 'Your verified number wins. Then find out why they differ.'),
  ], [rc('Before sharing a number from an AI tool, you should...', ['Recalculate it yourself', 'Round it up', 'Add more decimals'])]),
];

// ---------- Stage 12: Business Analytics ----------
export const stage10q = [
  L('s10q1', 12, 'Cannibalization', 4, [
    ex('When a new product eats an old one', 'Cannibalization is when a new product steals sales from your own existing products. A new Iced Mocha selling 200 cups looks great, unless Mocha sales dropped by 150 cups at the same time.'),
    mc('Iced Mocha sold 200 cups. Mocha dropped from 500 to 350. What is the real gain?', ['50 cups', '200 cups', '350 cups'], '200 new cups minus the 150 lost from Mocha = 50.'),
    tf('Cannibalization: true or false?', [['Always check what happened to similar products', true], ['New product sales are always all new sales', false], ['Some cannibalization can still be fine if margins are better', true]], 'Look at the total, not just the new thing.'),
  ], [rc('A new product taking sales from your own older product is...', ['Cannibalization', 'Churn', 'Seasonality'])]),
];

// ---------- Stage 15: Industry Packs ----------
export const stage12q = [
  L('s12q1', 15, 'Retail: basket analysis', 5, [
    ex('What sells together?', 'Basket analysis finds items bought together. Support: how often the pair appears. Confidence: of baskets with A, how many also have B. Lift above 1 means they really go together, more than chance.', rec('Croissant and Latte', [['Support', '12% of all baskets'], ['Confidence', '60% of croissant baskets include a latte'], ['Lift', '1.8 (they really go together)']])),
    match('Match each term.', [['Support', 'How often the pair appears'], ['Confidence', 'Of baskets with A, share that also have B'], ['Lift', 'Above 1 means more than chance']], 'Lift is the one that says "this is a real pattern".'),
    mc('Lift for Tea + Cookie is 0.9. What should the shop do?', ['Not bother with a bundle; they don\'t go together more than chance', 'Launch a bundle right away', 'Stop selling tea'], 'A lift below 1 means no special link.'),
  ], [rc('In basket analysis, a lift above 1 means...', ['The items are bought together more than chance', 'Sales went down', 'The basket is empty'])]),

  L('s12q2', 15, 'Hospitality: occupancy and RevPAR', 4, [
    ex('Hotel metrics', 'Occupancy = rooms sold / rooms available. ADR (average daily rate) = room revenue / rooms sold. RevPAR = room revenue / rooms available, or occupancy x ADR. RevPAR is the one hotels watch most.', fx('=Revenue / RoomsAvailable', 'RevPAR', '100 rooms, 80 sold at $120: RevPAR = $96')),
    mc('100 rooms, 80 sold at $120 each. What is the occupancy?', ['80%', '120%', '96%'], '80 sold out of 100 available.'),
    mc('Same hotel: what is RevPAR?', ['$96', '$120', '$80'], '$9,600 revenue / 100 rooms = $96. Or 80% x $120.'),
  ], [rc('RevPAR equals...', ['Occupancy x ADR', 'Rooms sold x 2', 'ADR / occupancy'])]),
];

// ---------- Stage 17: Career ----------
export const stage14q = [
  L('s14q1', 17, 'Talking about your projects', 4, [
    ex('The 60-second project story', 'Interviewers love a short, clear story: the question, the data, what you did, what you found, and what someone should do about it. End with an impact.', list([
      'Question: "Why did café sales drop on Mondays?"',
      'Data: 3 months of sales in Google Sheets',
      'Work: cleaned it, pivoted by day and hour',
      'Finding: mornings fine, afternoons down 40%',
      'Action: a Monday afternoon special',
    ])),
    ord('Put the project story in order.', ['The question', 'The data', 'What you did', 'What you found', 'What to do next'], 'Question first, action last.'),
    odd('Which detail can you skip in a 60-second story?', ['Every keyboard shortcut you used', 'The business question', 'The main finding', 'The recommended action'], 'Keep it about the problem and the impact, not the clicks.'),
  ], [rc('A strong project story ends with...', ['The recommended action or impact', 'The file name', 'An apology'])]),
];
