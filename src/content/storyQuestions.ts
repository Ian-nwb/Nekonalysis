import { bl, build, chartpick, match, mc, odd, ord, sort, tf } from './build';
import type { LocationId } from './storyWorld';
import type { Step } from './types';

// Story Mode question pools: questions only, real data analysis, in each location's cat-world data.
// Helpers from build.ts put the right option FIRST; the question components shuffle.
type QuestionStep = Extract<Step, { kind: 'choice' | 'blank' | 'tf' | 'odd' | 'chartpick' | 'sort' | 'match' | 'order' | 'build' }>;
export type StoryQ = { id: string; step: QuestionStep; hint: string; phase?: 1 | 2 | 3 };
export type PoolId = Exclude<LocationId, 'ian'> | 'chubbs';

const pool = (loc: PoolId, qs: [Step, string, (1 | 2 | 3)?][]): StoryQ[] =>
  qs.map(([step, hint, phase], i) => ({ id: `${loc}-q${String(i + 1).padStart(2, '0')}`, step: step as QuestionStep, hint, ...(phase ? { phase } : {}) }));

export const STORY_QUESTIONS: Record<PoolId, StoryQ[]> = {
  // ---------- Trisha's House: data foundations ----------
  trisha: pool('trisha', [
    [mc("Orangina's snack log has columns Day, Snack and Grams. What is ONE row?", ['One snack on one day', 'Every snack she ever ate', 'The Grams column', 'The whole pantry'], 'A row is one record: here, one snack on one day.'), 'Think of one line in the log.'],
    [mc('In the snack log, what is "Grams"?', ['A column: one detail for every row', 'A row', 'A file type', 'A chart'], 'Columns hold the same kind of detail for every row.'), 'It runs down the whole table.'],
    [mc("Siopao's flyer crams \"Chubbs, 100, naps, snacks, sunbeams\" into ONE cell. What's wrong?", ['One cell should hold one value', 'Cells can\'t hold words', 'It needs more colors', 'Nothing, it\'s tidy'], 'Tidy data: one value per cell. Then you can count and sort it.'), 'How many things are in that one cell?'],
    [mc('The flyer says "Chubbs owns 100". 100 what?', ['There are no units, so we can\'t tell', '100 naps, obviously', '100 sunbeams, obviously', '100 percent of everything'], 'A number without units means nothing. Always ask "100 what?"'), 'What\'s missing after the number?'],
    [mc('Which column makes the best key for the pantry list?', ['snack_id', 'snack_name', 'color', 'shelf'], 'IDs are unique. Two snacks can share a name or a shelf.'), 'Which one never repeats?'],
    [bl('A file where commas separate the columns is a ___ file.', ['CSV', 'JPG', 'MP3'], 'CSV = comma-separated values.'), 'C stands for comma.'],
    [bl("Tuxedo's cat ID 007 turned into 7 in the spreadsheet. The ID should be stored as ___.", ['text', 'a number', 'a date'], 'Numbers drop leading zeros. IDs are text.'), 'You never do math on an ID.'],
    [chartpick('Which snack did Orangina eat the most of this week?', 'Grams eaten this week', [['Tuna', 120], ['Kibble', 80], ['Salmon', 60], ['Chicken', 45]], 'Tuna', 'The longest bar is the biggest number: tuna, 120 g.', 'g'), 'Find the longest bar.'],
    [chartpick('Which day did Tuxedo get lost the most?', 'Times Tuxedo got lost', [['Mon', 2], ['Tue', 5], ['Wed', 1], ['Thu', 3]], 'Tue', 'Tuesday: 5 times. Even for Tuxedo, that\'s a lot.'), 'Biggest bar wins.'],
    [sort('Number or text?', ['Number', 'Text'], [['Grams of tuna', 0], ['Snack name', 1], ['Naps per day', 0], ['Cat ID 007', 1]], 'IDs look like numbers but are text: no math on them.'), 'Would you ever add these up?'],
    [match('Match the file type.', [['.csv', 'Plain text, commas'], ['.xlsx', 'Excel workbook'], ['.json', 'Nested labels and values']], 'Different files, same data.'), 'x is for Excel.'],
    [tf("Trisha's house data: true or false?", [['One row should describe one thing', true], ['A cell can hold five values if they\'re short', false], ['Numbers need units to mean something', true]], 'Tidy rows, one value per cell, units always.'), 'Think tidy.'],
    [tf('Keys: true or false?', [['A primary key is unique for every row', true], ['"Name" makes a great key', false], ['A foreign key points to another table\'s key', true]], 'Names repeat. IDs don\'t.'), 'Can two cats share a name?'],
    [odd('Which is NOT a column in Orangina\'s snack log?', ['Tuesday', 'Day', 'Snack', 'Grams'], 'Tuesday is a value inside the Day column, not a column.'), 'Three of these are headers.'],
    [ord('Order: turning the flyer into tidy data.', ['Keep a copy of the flyer', 'Split each value into its own cell', 'Add units to the numbers', 'Check the totals'], 'Copy first, tidy next, check last.'), 'Protect the original first.'],
  ]),

  // ---------- SM Bicutan: thinking in data ----------
  bicutan: pool('bicutan', [
    [mc('"5,000 likes!" What\'s the first question to ask?', ['How many different cats pressed like?', 'Is 5,000 a big number?', 'What color is the button?', 'Who made the poster?'], 'Count the cats, not the clicks.'), 'Who is behind the likes?'],
    [mc('One cat pressed like 5,000 times. That makes "5,000 likes" a...', ['Vanity metric', 'Actionable metric', 'Primary key', 'Median'], 'It looks big but tells you nothing useful.'), 'Looks good, means little.'],
    [mc('Which metric would actually show if cats like Chubbs?', ['% of different cats who say they like him', 'Total button presses ever', 'Poster size', 'Number of flyers printed'], 'Unique cats, as a share of all cats. That\'s real.'), 'Count each cat once.'],
    [mc('"Is the food court busy?" is vague. Which is specific?', ['How many cats sit at food court tables at noon on weekdays?', 'Is it nice there?', 'Do cats like food?', 'Is it big?'], 'What, who and when: now you know what to count.'), 'Look for what, who and when.'],
    [mc('In "Table visits by hour", what is the metric?', ['Table visits', 'Hour', 'Food court', 'Tables'], 'The number you calculate is the metric; hour is how you slice it.'), 'Which one do you count?'],
    [bl('"Visits by hour": hour is the ___.', ['dimension', 'metric', 'outlier'], 'Dimensions slice the metric.'), 'How you split the numbers.'],
    [bl('Free trials started this week hint at future sales. That makes it a ___ indicator.', ['leading', 'lagging', 'vanity'], 'Leading indicators move first.'), 'It comes before the result.'],
    [chartpick('Which hour has the most food court table visits?', 'Table visits by hour', [['10am', 30], ['12pm', 85], ['2pm', 40], ['6pm', 65]], '12pm', 'Lunch hour wins: 85 visits.'), 'Look for the tallest bar.'],
    [chartpick('Tuxedo got lost in which part of the mall most?', 'Times Tuxedo got lost', [['Food court', 3], ['Parking', 7], ['Cinema', 2], ['Arcade', 4]], 'Parking', 'Parking lots all look the same. Poor Tuxedo.'), 'Biggest number.'],
    [sort('Vanity or actionable?', ['Vanity', 'Actionable'], [['Total likes ever', 0], ['% of cats who come back next week', 1], ['Poster views', 0], ['Visits per cat per week', 1]], 'Actionable metrics tell you what to do next.'), 'Would it change a decision?'],
    [match('Match each part of a good question.', [['What', 'The metric to count'], ['Who', 'Which cats'], ['When', 'The time frame']], 'What, who, when.'), 'Three W\'s.'],
    [tf('The likes counter: true or false?', [['5,000 clicks can come from one cat', true], ['More clicks always means more fans', false], ['Counting unique cats fixes the problem', true]], 'Clicks are not voters.'), 'Can one paw press twice?'],
    [tf('Metrics: true or false?', [['Revenue is a metric', true], ['City is a metric', false], ['A vanity metric never goes down', true]], 'Totals-ever only grow, even when things go badly.'), 'What can you slice by?'],
    [odd('Which is NOT a good analysis question?', ['Is Chubbs the best?', 'How many cats visit the food court on Mondays?', 'What % of visits are repeat cats?', 'Which hour is busiest?'], '"Best" has no measure. The others say what to count.'), 'Which one can\'t you measure?'],
    [ord('Order the analysis steps.', ['Ask', 'Prepare', 'Process', 'Analyze', 'Share', 'Act'], 'Ask, prepare, process, analyze, share, act.'), 'Start with the question.'],
  ]),

  // ---------- One Ayala: spreadsheets ----------
  oneayala: pool('oneayala', [
    [mc('The sunbeam sheet\'s SUM covers B2:B6, and B6 is the "Total" row. Why does it say 300%?', ['The total row got added on top of the parts', 'SUM is broken', 'Sunbeams are big', 'The sheet needs bold text'], 'Never include the total row in your SUM. Sum the parts only.'), 'What\'s in row 6?'],
    [mc('Which formula sums only the floor rows (B2:B5)?', ['=SUM(B2:B5)', '=SUM(B2:B6)', '=COUNT(B2:B5)', '=B6+B6'], 'Leave the total row out of the range.'), 'Stop before the total.'],
    [mc('Shares of sunbeam minutes should add up to...', ['100%', '300%', '0%', 'Any number'], 'Parts of a whole add to 100%. Anything more means double counting.'), 'Parts of one whole.'],
    [mc('Floors 1–4 have 40, 30, 20 and 10 sunbeam minutes. What is =AVERAGE(B2:B5)?', ['25', '100', '40', '4'], '100 ÷ 4 = 25.'), 'Sum, then divide by 4.'],
    [mc('Show "Sunny" if B2 is over 30, otherwise "Shady". Which formula?', ['=IF(B2>30, "Sunny", "Shady")', '=IF(B2<30, "Sunny", "Shady")', '=SUNNY(B2)', '=IF("Sunny")'], 'IF(test, if true, if false).'), 'IF takes a test first.'],
    [bl('To find Whitey\'s floor in another table, use ___LOOKUP.', ['X', 'Z', 'Q'], 'XLOOKUP finds a value and brings back its match.'), 'The modern lookup.'],
    [bl('Lock cell E1 so it doesn\'t move when copied: $E$___', ['1', 'A', '0'], 'Dollar signs lock the column and the row.'), 'Column E, row...'],
    [chartpick('Which floor gets the most sunbeam minutes?', 'Sunbeam minutes per floor', [['Ground', 55], ['2F', 30], ['3F', 70], ['4F', 25]], '3F', 'Third floor: 70 minutes. Whitey\'s favorite.'), 'The longest bar.'],
    [chartpick('Which hour has the best sunbeams in the atrium?', 'Sunbeam minutes by hour', [['9am', 20], ['11am', 45], ['1pm', 60], ['3pm', 35]], '1pm', 'Midday sun: 60 minutes.'), 'Find the peak.'],
    [match('Match the function.', [['SUM', 'Adds up'], ['AVERAGE', 'Mean value'], ['COUNT', 'How many numbers'], ['MAX', 'Biggest value']], 'The famous four.'), 'Read the names.'],
    [sort('Include in the SUM or not?', ['Include', 'Leave out'], [['Floor 1 minutes', 0], ['Total row', 1], ['Floor 3 minutes', 0], ['Header "Minutes"', 1]], 'Sum the parts, never the total or the header.'), 'Is it a part or the whole?'],
    [tf('Spreadsheets: true or false?', [['Formulas start with =', true], ['COUNTA counts text cells too', true], ['A pivot table changes your raw data', false]], 'Pivots only summarize.'), 'Pivots are a view.'],
    [tf('The 300% sheet: true or false?', [['A total row inside the SUM range double-counts', true], ['300% of sunbeams is possible', false], ['Checking that shares add to 100% catches it', true]], 'A quick sanity check finds it.'), 'Can you own more than all of it?'],
    [odd('Which is NOT a spreadsheet function?', ['=SUNBEAM()', '=SUMIF()', '=XLOOKUP()', '=AVERAGE()'], 'SUNBEAM isn\'t real. Whitey wishes.'), 'One is made up.'],
    [build('Build: total minutes for floor rows only.', ['=SUM(', 'B2:B5', ')'], ['B2:B6', 'COUNT('], 'Floors only: B2 to B5.'), 'Leave out B6.'],
  ]),

  // ---------- Gateway Mall Cubao: statistics ----------
  cubao: pool('cubao', [
    [mc('Nap hours this week: 2, 3, 2, 3, 14 (Daro). Which number best shows a typical nap?', ['Median (3)', 'Mean (4.8)', 'Max (14)', 'Sum (24)'], "Daro's 14-hour nap drags the mean up. The median ignores outliers."), 'One nap is much longer than the rest.'],
    [mc('"The average Cubao cat naps 14 hours." Four cats nap 2–3 hours and one naps 40. What happened?', ['One outlier pulled the mean way up', 'Cubao cats are very tired', 'The median is 14', 'Nothing, it\'s right'], 'Use the median when one value is extreme.'), 'Look at the 40.'],
    [mc('What is the median of 2, 3, 3, 4, 40?', ['3', '10.4', '40', '4'], 'Line them up: the middle one is 3.'), 'Middle value.'],
    [mc('Renji\'s claw-machine wins: 1, 2, 2, 2, 3. The mode is...', ['2', '1', '3', '10'], 'Mode = the most common value.'), 'Which appears most?'],
    [mc('The brothers test tuna vs chicken bowls. Why pick which cat gets which bowl at random?', ['So the bowl is the only difference', 'It\'s more fun', 'To save food', 'Random is faster'], 'Random groups make A/B tests fair.'), 'Fair test.'],
    [mc('Tuna group: 3 cats. Chicken group: 3 cats. Tuna wins slightly. Conclusion?', ['Too few cats to be sure: test more', 'Tuna is definitely better', 'Chicken is better', 'Cats hate both'], 'Tiny samples make luck look like a pattern.'), 'How many cats?'],
    [bl('Range = max minus ___.', ['min', 'mean', 'mode'], 'Biggest minus smallest.'), 'The smallest value.'],
    [chartpick('Which arcade game do the brothers win most?', 'Wins this week', [['Claw', 12], ['Racing', 5], ['Dance', 8], ['Pinball', 3]], 'Claw', 'Renji and his claw machine. Twelve wins.'), 'Tallest bar.'],
    [chartpick('Which cat is the outlier?', 'Nap hours today', [['Renji', 3], ['Daro', 40], ['Mingming', 2], ['Kape', 3]], 'Daro', 'Forty hours is far from everyone else.'), 'Which one is far away?'],
    [match('Match the measure.', [['Mean', 'Sum divided by count'], ['Median', 'The middle value'], ['Mode', 'The most common value'], ['Range', 'Max minus min']], 'Three middles and one spread.'), 'Read each one.'],
    [sort('Use mean or median?', ['Mean', 'Median'], [['Nap hours with one 40-hour napper', 1], ['Even test scores, no outliers', 0], ['House prices', 1], ['Daily steps, all similar', 0]], 'Outliers or skew: median. Even values: mean.'), 'Is there an extreme value?'],
    [tf('Statistics: true or false?', [['One huge value pulls the mean up', true], ['The median is pulled by outliers', false], ['Correlation proves causation', false]], 'Median stays calm; correlation isn\'t cause.'), 'Which one ignores outliers?'],
    [tf('The A/B test: true or false?', [['Groups should be random', true], ['Bigger samples give more confidence', true], ['Pick the hungriest cats for the tuna group', false]], 'Unfair groups ruin the test.'), 'Fair and big.'],
    [odd('Which is NOT a measure of the middle?', ['Range', 'Mean', 'Median', 'Mode'], 'Range measures spread, not the middle.'), 'Spread vs middle.'],
    [ord('Order a fair A/B test.', ['Pick what to measure', 'Split cats randomly', 'Run both bowls for a week', 'Compare the results'], 'Metric, random groups, run, compare.'), 'Decide the metric first.'],
  ]),

  // ---------- Robinsons Manila: SQL ----------
  robinsons: pool('robinsons', [
    [mc('The crew\'s query JOINs yarn to a table with 10 rows per ball. COUNT gives 2,000 instead of 200. What happened?', ['The JOIN repeated each ball 10 times', 'SQL can\'t count', 'There really are 2,000', 'COUNT is too fast'], 'A join can multiply rows. Count distinct ball ids.'), 'What did the JOIN do to each row?'],
    [mc('Which counts each yarn ball once, even after a join?', ['COUNT(DISTINCT ball_id)', 'COUNT(*)', 'SUM(ball_id)', 'MAX(ball_id)'], 'DISTINCT removes the repeats.'), 'One per ball.'],
    [mc('Show every column of the yarn table.', ['SELECT * FROM yarn', 'SHOW yarn', 'GET ALL yarn', 'SELECT yarn'], '* means all columns.'), 'The star.'],
    [mc('Only lilac yarn. Which WHERE?', ["WHERE color = 'lilac'", 'WHERE color = lilac', 'WHERE lilac', "IF color = 'lilac'"], 'Text values go in single quotes.'), 'Quotes around text.'],
    [mc('Most balls first. Which clause?', ['ORDER BY balls DESC', 'ORDER BY balls', 'SORT balls UP', 'GROUP BY balls'], 'DESC = biggest first.'), 'Descending.'],
    [mc('Balls per color. Which query?', ['SELECT color, SUM(balls) FROM yarn GROUP BY color', 'SELECT SUM(balls) FROM yarn', 'SELECT color FROM yarn', 'SELECT * FROM yarn ORDER BY color'], 'GROUP BY makes one row per color.'), 'One row per color.'],
    [bl('Keep only colors with more than 20 balls, after grouping: use ___.', ['HAVING', 'WHERE', 'LIMIT'], 'HAVING filters groups.'), 'Filter after GROUP BY.'],
    [build('Get the colors of yarn with more than 5 balls left.', ['SELECT', 'color', 'FROM', 'yarn', 'WHERE', 'balls', '>', '5'], ['ORDER BY', 'COUNT', '<'], 'WHERE keeps only rows with balls > 5.'), 'Filter first, then pick columns.'],
    [chartpick('Which color has the most balls?', 'Yarn balls by color', [['Lilac', 60], ['Cream', 45], ['Mint', 30], ['Peach', 65]], 'Peach', 'Peach: 65. Lilac is close behind.'), 'Biggest bar.'],
    [chartpick('Which day did the shop sell the most yarn?', 'Balls sold per day', [['Mon', 12], ['Wed', 20], ['Fri', 35], ['Sat', 28]], 'Fri', 'Friday: 35 balls. Crochet weekend prep.'), 'Tallest bar.'],
    [match('Match the clause.', [['WHERE', 'Filter rows'], ['GROUP BY', 'Make groups'], ['HAVING', 'Filter groups'], ['JOIN', 'Connect tables']], 'The core four.'), 'Rows vs groups.'],
    [sort('WHERE or HAVING?', ['WHERE', 'HAVING'], [["color = 'lilac'", 0], ['SUM(balls) > 20', 1], ['balls > 5', 0], ['COUNT(*) > 3', 1]], 'Plain columns: WHERE. Totals: HAVING.'), 'Is it a total?'],
    [tf('SQL: true or false?', [['* means all columns', true], ['= NULL finds empty values', false], ['LEFT JOIN keeps every row from the first table', true]], 'Use IS NULL, not = NULL.'), 'NULL is special.'],
    [tf('The 2,000 yarn balls: true or false?', [['JOINs can repeat rows', true], ['Checking row counts before and after a JOIN catches it', true], ['COUNT(*) always counts unique balls', false]], 'Check counts around every join.'), 'Before and after.'],
    [odd('Which is NOT a SQL keyword?', ['CROCHET', 'SELECT', 'WHERE', 'GROUP BY'], 'Sushi wishes CROCHET was a keyword.'), 'One is a hobby.'],
  ]),

  // ---------- Arroceros Forest Park: charts ----------
  arroceros: pool('arroceros', [
    [mc('The crew\'s bar chart shows 51 vs 49 with the y-axis starting at 48. What\'s wrong?', ['A cut axis makes a tiny gap look huge', 'Nothing, it\'s accurate', 'It needs 3D', 'The bars are purple'], 'Bar charts must start at zero.'), 'Where does the axis start?'],
    [mc('Redraw it honestly. The two bars will look...', ['Almost the same height', 'One twice as tall', 'Invisible', 'Upside down'], '51 vs 49 from zero: nearly equal.'), 'Start at zero.'],
    [mc('Bird sightings over 30 days. Best chart?', ['Line chart', 'Pie chart', 'Map', 'Table of 30 numbers'], 'Change over time: line.'), 'Time on the x-axis.'],
    [mc('Compare sightings of 5 bird types. Best chart?', ['Sorted bar chart', 'Pie with 5 slices', 'Scatter plot', 'Line chart'], 'Comparing categories: sorted bars.'), 'Categories.'],
    [mc('Does more rain mean fewer birds? Best chart?', ['Scatter plot', 'Pie chart', 'KPI card', 'Stacked bar'], 'Two numbers related: scatter.'), 'Two numbers.'],
    [mc('Which chart title is best?', ['Sightings doubled after the rain stopped', 'Chart 1', 'Bird data', 'Sightings by day'], 'Titles should say the takeaway.'), 'Say the insight.'],
    [bl('Bar charts should start at ___.', ['zero', 'the smallest value', '48'], 'Bar length is the value, so the baseline is zero.'), 'Where bars begin.'],
    [chartpick('Which night did Dost spot the most birds on patrol?', 'Birds spotted on night patrol', [['Mon', 4], ['Tue', 9], ['Wed', 6], ['Thu', 2]], 'Tue', 'Tuesday night: 9 birds.'), 'Tallest bar.'],
    [chartpick('Which tree has the most nests?', 'Nests per tree', [['Narra', 6], ['Acacia', 11], ['Mango', 8], ['Banaba', 3]], 'Acacia', 'The acacia: 11 nests.'), 'Biggest number.'],
    [match('Match the chart to the job.', [['Line', 'Change over time'], ['Bar', 'Compare categories'], ['Scatter', 'Two numbers related'], ['Histogram', 'How values spread out']], 'Question first, chart second.'), 'What does each show best?'],
    [sort('Honest or misleading?', ['Honest', 'Misleading'], [['Bars starting at zero', 0], ['Y-axis starting at 48', 1], ['Labels on the data', 0], ['3D pie with 9 slices', 1]], 'Honest charts don\'t exaggerate.'), 'Would it fool you?'],
    [tf('Charts: true or false?', [['Pies work best with 2–3 slices', true], ['3D makes charts more accurate', false], ['One highlight color guides the eye', true]], 'Simple and honest.'), 'Less is more.'],
    [tf('The Love-Chubbs chart: true or false?', [['51 vs 49 is a big win', false], ['The cut axis exaggerates the gap', true], ['Starting at zero shows the truth', true]], '51 vs 49 is nearly a tie.'), 'How big is the gap really?'],
    [odd('Which is chart junk?', ['A 3D shadow on every bar', 'Axis labels', 'Data labels', 'A clear title'], 'It adds ink without adding information.'), 'Which adds nothing?'],
    [ord('Order a good chart story.', ['What happened', 'Why it matters', 'What to do next'], 'What, so what, now what.'), 'Start with the fact.'],
  ]),

  // ---------- NU Manila: Python / pandas ----------
  nu: pool('nu', [
    [mc('Chubbs\' survey script ran df = df[df["answer"] == "yes"]. Why does it say 100% agree?', ['It kept only the "yes" rows', 'Everyone said yes', 'pandas rounds up', 'The CSV was empty'], 'Filter to "yes" and of course it\'s 100% yes.'), 'Which rows survived?'],
    [mc('Count yes and no answers, honestly.', ['df["answer"].value_counts()', 'df.head()', 'df.dropna()', 'len("yes")'], 'value_counts counts each answer.'), 'Count each value.'],
    [mc('In pandas, a table is a...', ['DataFrame', 'Workbook', 'Database', 'Pivot'], 'DataFrame, usually saved as df.'), 'Data + Frame.'],
    [mc('df.shape gives (40, 3). How many survey rows?', ['40', '3', '120', '43'], 'shape is (rows, columns).'), 'Rows first.'],
    [mc('Laps per building, total. Which line?', ['df.groupby("building")["laps"].sum()', 'df.sum("building")', 'df["laps"].head()', 'df.groupby("laps")'], 'Group by the category, sum the number.'), 'Group, pick, sum.'],
    [mc('Which removes rows with missing values?', ['df.dropna()', 'df.fillna(0)', 'df.head()', 'df.sort_values()'], 'dropna drops the gaps.'), 'Drop the NaN.'],
    [bl('To compare equality in Python, use ___.', ['==', '=', '=>'], 'One = stores, two == compares.'), 'Two of them.'],
    [chartpick('Which NU building has the most free laps?', 'Laps available per building', [['Library', 18], ['Gym', 6], ['Canteen', 12], ['Lab', 9]], 'Library', 'The library: 18 laps. Lori approves.'), 'Tallest bar.'],
    [chartpick('Honest survey: which answer won?', 'NU cats\' answers', [['Yes', 3], ['No', 33], ['Unsure', 4]], 'No', 'With every row back: 33 said no.'), 'Count them all.'],
    [match('Match the pandas method.', [['head()', 'First 5 rows'], ['shape', '(rows, columns)'], ['describe()', 'Summary stats'], ['value_counts()', 'Count each value']], 'Your first look at any DataFrame.'), 'Read the names.'],
    [sort('Keeps every survey row or drops some?', ['Keeps all', 'Drops some'], [['df.head(40)', 0], ['df[df["answer"] == "yes"]', 1], ['df["answer"].value_counts()', 0], ['df.dropna()', 1]], 'Filters and dropna remove rows.'), 'Does it filter?'],
    [tf('Python: true or false?', [['Lists start at position 0', true], ['"5" + 5 is 10', false], ['len([1, 2, 3]) is 3', true]], 'Text plus number is an error.'), 'Counting starts at 0.'],
    [tf('The 100% survey: true or false?', [['Filtering to "yes" first makes 100% yes', true], ['value_counts() shows all answers', true], ['Dropped rows don\'t change results', false]], 'Missing rows change everything.'), 'What got dropped?'],
    [odd('Which is NOT a pandas method?', ['df.lap()', 'df.groupby()', 'df.merge()', 'df.dropna()'], 'df.lap() doesn\'t exist. Lori checked.'), 'One is made up.'],
    [build('Build: total laps per building.', ['df.groupby("building")', '["laps"]', '.sum()'], ['.count()', '["building"]'], 'Group, pick the column, sum.'), 'Group by the building.'],
  ]),

  // ---------- PUP Manila: cleaning data ----------
  pup: pool('pup', [
    [mc('The vote list has "Chubbs", "chubbs", "CHUBBS" and "Chubbs " (a space). How many different voters is that?', ['One cat, written four ways', 'Four cats', 'Forty cats', 'None'], 'Same name, different typing. Clean it and it\'s one.'), 'Is it the same cat?'],
    [mc('Which fixes "  chubbs " into "Chubbs"?', ['=PROPER(TRIM(A2))', '=UPPER(A2)', '=SUM(A2)', '=LEFT(A2)'], 'TRIM removes spaces, PROPER fixes capitals.'), 'Spaces, then capitals.'],
    [mc('After cleaning, 40 rows all say "Chubbs". What do you do next?', ['Remove duplicate votes', 'Count 40 votes', 'Delete the list', 'Add more rows'], 'Same voter 40 times = 1 vote.'), 'Same vote, many times.'],
    [mc('Marble bit some cells off the list. Those cells are now...', ['Missing values', 'Duplicates', 'Outliers', 'Headers'], 'Blank cells are missing values. Decide how to handle them.'), 'Bite marks = blanks.'],
    [mc('Dates in the bag-nap log: "03/04", "2026-03-05", "March 6". Best fix?', ['Convert them all to one format, like 2026-03-04', 'Delete them', 'Leave them', 'Sort them as text'], 'One date format: YYYY-MM-DD sorts correctly.'), 'Pick one format.'],
    [mc('First step of any cleaning job?', ['Keep a copy of the raw list', 'Delete the blanks', 'Make a chart', 'Remove the header'], 'Raw data stays untouched.'), 'Protect the original.'],
    [bl('Remove extra spaces from text with ___.', ['TRIM', 'PROPER', 'SUM'], 'TRIM trims.'), 'Trim the edges.'],
    [chartpick('After cleaning, who actually got the most votes?', 'Clean votes', [['Meng', 14], ['Chubbs', 1], ['Marble', 9], ['Lori', 7]], 'Meng', 'Meng: 14. Chubbs: 1, his own.'), 'Clean data, real winner.'],
    [chartpick('Which day did Marble nap on the most bags?', 'Bags napped on', [['Mon', 5], ['Tue', 3], ['Wed', 8], ['Thu', 6]], 'Wed', 'Wednesday: 8 bags. She refused to leave every one.'), 'Tallest bar.'],
    [sort('Drop, fill or flag?', ['Drop the row', 'Fill a value', 'Flag as unknown'], [['A 100% duplicate row', 0], ['Naps blank on a holiday (should be 0)', 1], ['Vote with the name bitten off', 2]], 'The reason it\'s missing decides the fix.'), 'Why is it missing?'],
    [match('Match the cleaning tool.', [['TRIM', 'Extra spaces'], ['PROPER', 'Capitals'], ['Remove duplicates', 'Repeated rows'], ['Text to columns', 'Split one cell']], 'Each mess has a tool.'), 'Read the problem.'],
    [tf('Cleaning: true or false?', [['"Chubbs" and "chubbs " can be the same cat', true], ['Deleting blanks is always right', false], ['Write down every change you make', true]], 'Clean carefully and keep notes.'), 'Think before deleting.'],
    [tf('The 40 votes: true or false?', [['Inconsistent spelling hides duplicates', true], ['Cleaning shows it\'s one vote', true], ['40 different cats voted', false]], 'One cat, many spellings.'), 'How many cats really?'],
    [odd('Which is NOT a data-cleaning step?', ['Making the chart prettier', 'Removing duplicates', 'Fixing date formats', 'Trimming spaces'], 'Pretty charts come later.'), 'Three fix the data.'],
    [ord('Order the cleaning checklist.', ['Copy the raw data', 'Remove duplicates', 'Fix types and formats', 'Handle missing values', 'Write down what changed'], 'Copy, dedupe, fix, fill, log.'), 'Copy first.'],
  ]),

  // ---------- SM North EDSA: dashboards and KPIs ----------
  smnorth: pool('smnorth', [
    [mc('The Alpha Dashboard has 30 charts. What\'s the main problem?', ['Too many charts: nothing stands out', 'Not enough charts', 'The colors', 'It\'s too small'], 'Dashboards answer a few key questions fast.'), 'Can you find the important number?'],
    [mc('"Belly size +12%" on a mall dashboard is a...', ['Metric that doesn\'t help any decision', 'Key KPI', 'Leading indicator', 'Primary key'], 'If it doesn\'t help a decision, it doesn\'t belong.'), 'What would you do with it?'],
    [mc('What goes at the very top of a dashboard?', ['3–5 key KPIs', 'A giant logo', 'A detailed table', 'Every chart'], 'Most important first.'), 'Top-left gets read first.'],
    [mc('A KPI is most useful when...', ['Compared to a target or last period', 'Shown alone', 'Rounded', 'Hidden'], 'Context turns a number into an insight.'), 'Compared to what?'],
    [mc('Foot traffic by day for the mall. Best visual?', ['Line chart', 'Pie chart', 'Map', 'Word cloud'], 'Over time: line.'), 'Time.'],
    [mc('A manager should see only her own store. Use...', ['A filter or row-level security', 'A separate dashboard per store', 'A pie chart', 'Trust'], 'One dashboard, filtered per person.'), 'Same dashboard, filtered.'],
    [bl('KPI stands for key performance ___.', ['indicator', 'index', 'item'], 'Key Performance Indicator.'), 'I for…'],
    [chartpick('Which mall entrance gets the most foot traffic?', 'Cats per entrance (thousands)', [['North', 12], ['Main', 25], ['East', 9], ['Annex', 15]], 'Main', 'The main entrance: 25,000.'), 'Tallest bar.'],
    [chartpick('Which of these belongs on the dashboard? (most useful)', 'Votes from mall managers', [['Visitors', 30], ['Belly size', 1], ['Logo size', 2], ['Clock', 3]], 'Visitors', 'Visitors helps decisions. Belly size doesn\'t.'), 'What do managers use?'],
    [sort('Keep on the dashboard or cut?', ['Keep', 'Cut'], [['Visitors today vs last week', 0], ['Chubbs\' belly size', 1], ['Sales vs target', 0], ['A spinning 3D logo', 1]], 'Keep what answers the key questions.'), 'Does it help a decision?'],
    [match('Match the dashboard piece.', [['KPI card', 'One key number'], ['Line chart', 'A trend'], ['Slicer', 'A filter button'], ['Drill-down', 'Click for details']], 'Each piece has a job.'), 'What does each do?'],
    [tf('Dashboards: true or false?', [['Fewer, clearer charts work better', true], ['A dashboard should show a "last updated" time', true], ['30 charts on one page is ideal', false]], 'Less, clearer, fresher.'), 'Less is more.'],
    [tf('The Alpha Dashboard: true or false?', [['Every chart should answer a real question', true], ['Belly size is a business KPI', false], ['Cutting to 3 key numbers helps', true]], 'Meng cut it to three.'), 'Which numbers matter?'],
    [odd('Which is NOT a good mall KPI?', ['Chubbs\' belly size', 'Visitors per day', 'Sales per store', 'Repeat visitors'], 'Funny, but not a KPI.'), 'Which can a manager act on?'],
    [ord('Build a dashboard in order.', ['Write the key question', 'Pick 3–5 KPIs', 'Add one trend chart', 'Add breakdowns', 'Ask a user to test it'], 'Question first, decoration last.'), 'Start from the question.'],
  ]),

  // ---------- SM Mall of Asia: business analytics ----------
  moa: pool('moa', [
    [mc('Two good weeks, then a straight line drawn to "1,000% of the bay next year". What\'s wrong?', ['It ignores seasons and uses far too little data', 'Nothing, lines are accurate', 'The line should be curved more', 'It needs more colors'], 'Two weeks can\'t predict a year, especially with seasons.'), 'How much data?'],
    [mc('Fish sales go up in summer and down in rain. That pattern is...', ['Seasonality', 'An outlier', 'A vanity metric', 'Churn'], 'Repeating yearly patterns = seasonality.'), 'It repeats every year.'],
    [mc('Best simple forecast for next July\'s fish sales?', ['Last July (seasonal naive)', 'Last week × 52', 'A straight line from 2 weeks', 'Zero'], 'Seasons repeat, so last year\'s same month is a good baseline.'), 'Same month last year.'],
    [mc('Funnel: 1,000 cats look, 400 sniff, 100 buy. Look → buy conversion?', ['10%', '40%', '25%', '100%'], '100 ÷ 1,000 = 10%.'), 'Buyers over lookers.'],
    [mc('Which funnel step loses the most cats?', ['Look → sniff (600 leave)', 'Sniff → buy (300 leave)', 'Nobody leaves', 'Buy → leave'], '1,000 → 400 loses 600.'), 'Biggest drop.'],
    [mc('Start: 200 regular customers. 20 stop coming this month. Churn?', ['10%', '20%', '90%', '2%'], '20 ÷ 200 = 10%.'), 'Lost over start.'],
    [bl('Compare this July to last July to remove ___ effects.', ['seasonal', 'random', 'color'], 'Year-over-year removes seasonality.'), 'Summer vs summer.'],
    [chartpick('Which month sells the most fish?', 'Fish sold by month', [['Jan', 120], ['Apr', 210], ['Jul', 260], ['Oct', 150]], 'Jul', 'July: the summer peak.'), 'Peak season.'],
    [chartpick('Which week was rainy? (lowest sales)', 'Fish sold per week', [['W1', 90], ['W2', 95], ['W3', 40], ['W4', 88]], 'W3', 'Week 3 dropped: the rain.'), 'Look for the dip.'],
    [match('Match the business metric.', [['Churn', 'Customers who stopped coming'], ['Conversion', 'Buyers ÷ visitors'], ['CAC', 'Cost to win a customer'], ['LTV', 'Value of a customer over time']], 'The business toolkit.'), 'Read each one.'],
    [sort('Good forecast habit or not?', ['Good', 'Not good'], [['Use at least a year of data for seasons', 0], ['Straight line from 2 weeks', 1], ['Compare to the same month last year', 0], ['Ignore rainy weeks', 1]], 'Enough data and seasons matter.'), 'Would it fool you?'],
    [tf('Forecasts: true or false?', [['Seasons can make sales go up and down', true], ['Two weeks is enough for a yearly forecast', false], ['LTV should be bigger than CAC', true]], 'Healthy businesses earn back what they spend.'), 'Think long term.'],
    [tf('The 1,000% forecast: true or false?', [['You can own more than 100% of the bay', false], ['A straight line ignores seasons', true], ['More data would help', true]], 'Some numbers are impossible.'), 'Is 1,000% possible?'],
    [odd('Which is NOT a business metric?', ['Whisker length', 'Churn', 'Conversion rate', 'Average order value'], 'Tilapia measured anyway. 7 cm.'), 'Which doesn\'t help the stall?'],
    [ord('Order a simple forecast.', ['Gather at least a year of sales', 'Spot the seasonal pattern', 'Start from the same month last year', 'Adjust for recent growth'], 'Data, pattern, baseline, adjust.'), 'Data first.'],
  ]),

  // ---------- SM Megamall: modern data stack ----------
  megamall: pool('megamall', [
    [mc('The Alpha Pipeline: 500 cats in, 120 out, no tests. Where should you look first?', ['Compare row counts at every step', 'Make a nicer chart', 'Add more cats', 'Restart the mall'], 'Count in, count out at each step finds the leak.'), 'Where did rows disappear?'],
    [mc('The missing rows were in a step that kept only cats who agreed with Chubbs. That is...', ['A biased filter dropping data', 'A good test', 'Normal', 'A primary key'], 'Filters must have a reason, not an agenda.'), 'What did the filter keep?'],
    [mc('Which data test catches a step that suddenly outputs far fewer rows?', ['A row count (volume) check', 'A color check', 'A font test', 'None can'], 'Volume checks alert on sudden drops.'), 'Count the rows.'],
    [mc('ELT means...', ['Extract, load, then transform in the warehouse', 'Transform before loading', 'Edit, list, test', 'Export, link, total'], 'Modern stacks load raw data first.'), 'Load comes before transform.'],
    [mc('Where do analysts usually run big SQL queries?', ['The data warehouse', 'The live app database', 'Email', 'A printed page'], 'Warehouses are built for analysis.'), 'The giant cloud database.'],
    [mc('Every cat should have an id, and none should repeat. Which tests?', ['not_null and unique', 'accepted_values only', 'relationships only', 'No tests'], 'not_null: always filled. unique: never repeated.'), 'Filled and no repeats.'],
    [bl('A plan of pipeline steps with arrows and no loops is a ___.', ['DAG', 'KPI', 'CSV'], 'Directed acyclic graph.'), 'Three letters.'],
    [chartpick('At which step did the pipeline lose the most cats?', 'Cats left after each step', [['Load', 500], ['Clean', 480], ['Filter', 120], ['Report', 120]], 'Filter', 'From 480 to 120 at the Filter step.'), 'The biggest drop.'],
    [chartpick('Which escape route does Lily use most?', 'Lily\'s escapes by route', [['Window', 14], ['Fence', 8], ['Box', 5], ['Door', 3]], 'Window', 'The window: 14 times.'), 'Tallest bar.'],
    [match('Match the data tool.', [['Ingestion', 'Copies data into the warehouse'], ['Warehouse', 'Stores everything for analysis'], ['dbt', 'Cleans data with tested SQL'], ['BI tool', 'Dashboards and reports']], 'Source to dashboard.'), 'Follow the data.'],
    [sort('Good pipeline habit or not?', ['Good', 'Not good'], [['Count rows at every step', 0], ['Skip tests to go faster', 1], ['Write down what each filter does', 0], ['Filter by who agrees with you', 1]], 'Tests and honest filters.'), 'Would it lose data?'],
    [tf('Pipelines: true or false?', [['Tests should run before dashboards refresh', true], ['Losing rows silently is fine', false], ['A freshness check catches data that didn\'t load', true]], 'Catch problems before people see them.'), 'Test first.'],
    [tf('The Alpha Pipeline: true or false?', [['500 in and 120 out means rows were lost', true], ['No tests made it easy to miss', true], ['The data escaped by itself', false]], 'A filter dropped them, not Lily.'), 'Rows don\'t escape alone.'],
    [odd('Which is NOT part of a data pipeline?', ['The ice rink scoreboard', 'Ingestion', 'Warehouse', 'Data tests'], 'Lily sat on it anyway.'), 'Three move data.'],
    [ord('Order the pipeline.', ['Load raw data', 'Clean and transform', 'Run data tests', 'Refresh the dashboard'], 'Load, transform, test, show.'), 'Raw first.'],
  ]),

  // ---------- Robinsons Galleria: AI-assisted analytics ----------
  galleria: pool('galleria', [
    [mc('"97.3% of cats love Chubbs (Source: Cat Times, 2019)". Kiko\'s AI wrote it. What\'s the problem?', ['The AI invented the number and the source', 'Nothing, AI is always right', 'The decimal is wrong', 'It should say 2020'], 'AI can make up facts that sound sure. Check the source.'), 'Does Cat Times exist?'],
    [mc('What do you call AI confidently making things up?', ['Hallucination', 'Correlation', 'Seasonality', 'Normalization'], 'Hallucination: confident and wrong.'), 'Like dreaming awake.'],
    [mc('Before using an AI-written number in a report, you should...', ['Check it against the real data', 'Round it up', 'Trust it if it sounds sure', 'Add more decimals'], 'Your verified number wins.'), 'Verify.'],
    [mc('Best prompt for SQL help with Dyno\'s stock table?', ['Give the table and column names and exactly what you want', '"write sql"', '"help"', 'Paste every customer\'s phone number'], 'Context in, correct answer out.'), 'Be specific.'],
    [mc('Which is safe to paste into a public AI tool?', ['Column names and a made-up example row', 'Real customer emails', 'A database password', 'Staff salaries'], 'Structure, not secrets.'), 'Nothing private.'],
    [mc('The AI says yarn sales grew 40%. Your own SUM says 12%. You report...', ['12%, then figure out why they differ', '40%', 'The average, 26%', 'Nothing'], 'Your query on real data is the proof.'), 'Which one did you check?'],
    [bl('Showing an AI one example input and output is called ___-shot prompting.', ['few', 'long', 'zero-cost'], 'A few examples guide the format.'), 'A few.'],
    [chartpick('Which item sells most at Dyno\'s craft shop?', 'Items sold this month', [['Yarn', 80], ['Pipe cleaners', 55], ['Beads', 20], ['Hooks', 15]], 'Yarn', 'Yarn: 80. Mostly lilac, for Sushi and Bella.'), 'Tallest bar.'],
    [chartpick('Which yarn color does Dyno deliver to Robinsons Manila most?', 'Balls delivered by color', [['Lilac', 40], ['Cream', 15], ['Mint', 10], ['Peach', 12]], 'Lilac', 'Always too much lilac.'), 'Their favorite.'],
    [match('Match the AI habit.', [['Give context', 'Tables, columns, the goal'], ['Verify', 'Re-run the numbers yourself'], ['Protect privacy', 'No secrets in prompts'], ['Ask for the query', 'Not just the answer']], 'Draft with AI, decide yourself.'), 'Good habits.'],
    [sort('Safe to share with a public AI, or keep private?', ['Safe', 'Keep private'], [['Column names', 0], ['A fake sample row', 0], ['Customer phone numbers', 1], ['A password', 1]], 'If in doubt, leave it out.'), 'Would you post it publicly?'],
    [tf('AI: true or false?', [['AI can invent sources that don\'t exist', true], ['If AI sounds confident, it\'s correct', false], ['You own the final answer, not the AI', true]], 'Trust, then verify.'), 'Who checks?'],
    [tf('The 97.3% page: true or false?', [['There was no real survey', true], ['Checking against the census proves it wrong', true], ['A precise decimal means it\'s real', false]], 'Precise-looking isn\'t the same as true.'), 'Precise ≠ true.'],
    [odd('Which is NOT a good way to use AI as an analyst?', ['Pasting private customer data', 'Drafting SQL, then testing it', 'Explaining an error message', 'Brainstorming questions'], 'Private data stays private.'), 'One breaks a rule.'],
    [ord('Order: using an AI number safely.', ['Ask AI for the query, not just the number', 'Run the query on real data', 'Spot-check a few rows', 'Share the verified result'], 'Ask, run, check, share.'), 'Verify before sharing.'],
  ]),

  // ---------- Chubbs (finale, by phase) ----------
  chubbs: pool('chubbs', [
    [mc('Phase 1: Chubbs\' best chart starts its y-axis at 95 so his bar looks 5× taller. Your move?', ['Redraw it from zero', 'Agree it\'s perfect', 'Add 3D', 'Make it bigger'], 'Bars start at zero. The gap shrinks to the truth.'), 'Where should bars start?', 1],
    [tf('Phase 1: Chubbs\' charts. True or false?', [['A pie with 12 slices is easy to read', false], ['A cut axis can exaggerate', true], ['A good title says the takeaway', true]], 'Honest, simple, clear.'), 'Would it fool you?', 1],
    [mc('Phase 2: "I own 300% of the snacks!" The sheet summed the total row. Which fix?', ['Sum only the item rows, not the total', 'Add another total row', 'Multiply by 3', 'Delete the sheet'], 'Parts add to 100%. Never sum the total too.'), 'What\'s in the last row?', 2],
    [mc('Phase 2: "The average crew cat eats 9 fish a day!" One cat (Chubbs) eats 40. Which middle is fair?', ['The median', 'The mean', 'The max', 'Chubbs\' number'], 'One outlier, so use the median.'), 'Who\'s the outlier?', 2],
    [mc('Phase 3: The Alpha Report used one cat\'s 5,000 clicks, duplicate votes, a biased filter and AI-invented numbers. What fixes it?', ['Clean the data, check every number and count each cat once', 'A bigger font', 'More charts', 'Asking Chubbs nicely'], 'Every mistake had a data fix. That\'s the census.'), 'Think back over the whole census.', 3],
    [mc('Phase 3: "…My belly is huge." Is that claim true?', ['Yes: the one true number in the whole report', 'No, it\'s an outlier', 'It\'s a vanity metric', 'It\'s missing data'], 'Some data is just true. Measured, checked, very round.'), 'Look at Chubbs.', 3],
  ]),
};
