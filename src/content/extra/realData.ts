import { bl, build, ex, L, list, match, mc, ord, rc, reflect, sheet, sort, spot, sql, sqlFrom, sqx, tbl, tf, py, code } from '../build';
import { Lesson } from '../types';

// Stage 23: one messy library export, from first look to a table she can defend.

const NAMES = [
  ['Typed', 'Books'],
  ['Central', 4],
  ['central ', 2],
  ['CENTRAL', 1],
  ['Hillside', 3],
  [' hillside', 2],
];
const DAYS = [
  ['Branch', 'DaysOut'],
  ['Central', 5],
  ['Central', 999],
  ['Riverside', 12],
  ['Hillside', -1],
  ['Riverside', 9],
  ['Central', 14],
];

export const realData: Lesson[] = [
  L('rd01', 23, 'The brief: one library, two numbers', 5, [
    ex('Your project', 'The town library wants to know how many books it lent in March. The old system exported a file. The front desk also counted by hand. The two numbers do not match, and you will find out why.', list(['loans: the export, one row per loan', 'desk: the hand count per day and branch', 'branches: the three branches'], 'Tables')),
    sql('How many rows are in the export? Count the rows of loans.', 'library', 'SELECT COUNT(*) AS n FROM loans', 'COUNT(*) counts rows.', 'Write this number down. You will explain every row that disappears from it.'),
    sql('Now add up what the desk counted.', 'library', 'SELECT SUM(loans) AS desk_total FROM desk', 'SUM the loans column of desk.', 'The desk says 534, the export has 537 rows. Neither is the answer yet.'),
    mc('What do you tell the librarian right now?', ['The two sources differ and I am checking why', '537, the computer is always right', '534, people count better'], 'Until you know why they differ, neither number is safe.'),
  ], [rc('First move when two sources disagree?', ['Find out why before picking one', 'Take the bigger one', 'Average them'])]),

  L('rd02', 23, 'Read the data dictionary', 5, [
    ex('What each column means', 'A data dictionary says what a column holds and what is allowed in it. Without one, write your own and ask someone to confirm it.', tbl('loans', ['column', 'meaning', 'allowed'], [['id', 'loan number', 'once each'], ['loaned_on', 'day lent', 'March 2026'], ['days_out', 'days until back', '0 to 60'], ['returned', 'is it back', 'yes / no']])),
    match('Match each column to what can go wrong in it.', [['id', 'appears twice'], ['loaned_on', 'two date styles'], ['branch', 'many spellings'], ['days_out', 'impossible numbers']], 'Each column has its own way of breaking.'),
    sql('Look at five real rows of loans, lowest id first.', 'library', 'SELECT * FROM loans ORDER BY id, loaned_on LIMIT 5', 'SELECT * ... ORDER BY id, loaned_on LIMIT 5', 'Always look at real rows. Column names alone can mislead.'),
    mc('What does ONE row of loans stand for?', ['One book lent to one member', 'One day at one branch', 'One member'], 'That is the grain. Every count you make depends on it.'),
  ], [rc('A data dictionary tells you', ['What each column means and allows', 'How fast the database is', 'Who may log in'])]),

  L('rd03', 23, 'Find rows that appear twice', 6, [
    ex('Repeated ids', 'Every loan has its own id. If an id shows up twice, the same loan was written twice.', code('SELECT id, COUNT(*)\nFROM loans\nGROUP BY id\nHAVING COUNT(*) > 1')),
    sqlFrom('List the ids that appear more than once, smallest first.', 'library', 'SELECT id, COUNT(*) AS times FROM loans', 'SELECT id, COUNT(*) AS times FROM loans GROUP BY id HAVING COUNT(*) > 1 ORDER BY id', 'Group by id, then keep the groups with more than one row.', 'Eight loans were exported twice.'),
    sql('How many different loans are there? Count the distinct ids.', 'library', 'SELECT COUNT(DISTINCT id) AS loans FROM loans', 'COUNT(DISTINCT id)', '529 real loans out of 537 rows.'),
    mc('Two rows have the same member and category but different ids. Delete one?', ['No, a member can borrow two books', 'Yes, they look the same', 'Yes, to be safe'], 'Only a repeated id proves a repeated row here.'),
  ], [rc('How do you spot exported-twice rows?', ['The same id more than once', 'The same category twice', 'The same day twice'])]),

  L('rd04', 23, 'One branch, many spellings', 6, [
    ex('The computer is literal', "'Central', 'central ' and 'CENTRAL' are three different values to a computer. GROUP BY gives you a line for each.", sqx('SELECT branch, COUNT(*) AS n FROM loans GROUP BY branch ORDER BY branch', 'library')),
    sheet('Clean the spelling in A3: remove the spare space and give it a capital first letter.', NAMES, '=PROPER(TRIM(A3))', 'TRIM removes spaces, PROPER fixes capitals.', 'Clean first, then count.', ['TRIM', 'PROPER']),
    sql("Count rows per branch after removing outer spaces and capitals. Call them b and n, sorted by b.", 'library', 'SELECT LOWER(TRIM(branch)) AS b, COUNT(*) AS n FROM loans GROUP BY LOWER(TRIM(branch)) ORDER BY b', 'LOWER(TRIM(branch))', "Still four groups: 'river side' has a space in the middle."),
    sql('Also remove the space inside with REPLACE.', 'library', "SELECT REPLACE(LOWER(TRIM(branch)), ' ', '') AS b, COUNT(*) AS n FROM loans GROUP BY b ORDER BY b", "REPLACE(x, ' ', '') removes spaces.", 'Three branches, as it should be.'),
  ], [rc('Which removes spaces at both ends?', ['TRIM', 'LOWER', 'ROUND'])]),

  L('rd05', 23, 'Two date styles', 5, [
    ex('Dates as text', 'Some rows say 2026-03-09 and others 03/09/2026. Sorting or filtering text like that gives wrong answers.'),
    sql('How many rows use the slash style?', 'library', "SELECT COUNT(*) AS n FROM loans WHERE loaned_on LIKE '%/%'", "LIKE '%/%' finds a slash anywhere.", '51 rows would silently fall out of a date filter.'),
    build('Build the ISO date from 03/09/2026 stored in loaned_on.', ['SUBSTR(loaned_on,7,4)', "|| '-' ||", 'SUBSTR(loaned_on,1,2)', "|| '-' ||", 'SUBSTR(loaned_on,4,2)'], ['SUBSTR(loaned_on,1,4)', "|| '/' ||"], 'Year, month, day: the order that sorts correctly.'),
    mc('Why is year-month-day the safest way to store a date?', ['It sorts correctly even as text', 'It is shorter', 'It hides the year'], 'Alphabetical order and time order become the same.'),
    sql("Show each row's id and clean date for the three lowest ids with a slash.", 'library', "SELECT id, SUBSTR(loaned_on,7,4) || '-' || SUBSTR(loaned_on,1,2) || '-' || SUBSTR(loaned_on,4,2) AS day FROM loans WHERE loaned_on LIKE '%/%' ORDER BY id, day LIMIT 3", 'Join the pieces with ||', 'Check a few by eye before trusting the rule.'),
  ], [rc('Best date format for data?', ['2026-03-09', '03/09/26', '9 March'])]),

  L('rd06', 23, 'Empty is not zero', 5, [
    ex('Missing values', 'Category is sometimes NULL and sometimes an empty text. Both mean "not written down", and they need different tests.'),
    sql('Count rows where category is NULL.', 'library', 'SELECT COUNT(*) AS n FROM loans WHERE category IS NULL', 'Use IS NULL, never = NULL.', '= NULL finds nothing at all.'),
    sql('Count rows where category is NULL or an empty text.', 'library', "SELECT COUNT(*) AS n FROM loans WHERE category IS NULL OR category = ''", "Two conditions joined by OR.", '32 rows have no category.'),
    mc('What should happen to those loans in a total of March loans?', ['Keep them, the book was still lent', 'Delete them, they are incomplete', 'Count them as zero loans'], 'A missing category does not undo the loan.'),
    sql("List loans per category, with missing ones shown as 'Unknown'. Use c and n, biggest first.", 'library', "SELECT COALESCE(NULLIF(LOWER(TRIM(category)), ''), 'Unknown') AS c, COUNT(*) AS n FROM loans GROUP BY c ORDER BY n DESC", "NULLIF turns '' into NULL, COALESCE names it.", 'Nothing is hidden: the unknown ones are on the list.'),
  ], [rc('How do you test for a missing value?', ['IS NULL', '= NULL', "= 'NULL'"])]),

  L('rd07', 23, 'Impossible numbers', 5, [
    ex('Check the range', 'A book cannot be out for -1 days. 999 is a code someone typed to mean "unknown". Both wreck an average.'),
    sql('Find the smallest and largest days_out, as low and high.', 'library', 'SELECT MIN(days_out) AS low, MAX(days_out) AS high FROM loans', 'MIN and MAX.', 'Always check both ends of a number column.'),
    sheet('Average DaysOut for real values only (0 to 60).', DAYS, '=AVERAGEIFS(B2:B7,B2:B7,">=0",B2:B7,"<=60")', 'AVERAGEIFS with two conditions on column B.', 'With 999 left in, the average would be far too high.', ['AVERAGEIFS']),
    sql('Average days_out in loans, ignoring impossible values, rounded to 1 decimal.', 'library', 'SELECT ROUND(AVG(days_out), 1) AS days FROM loans WHERE days_out BETWEEN 0 AND 60', 'WHERE days_out BETWEEN 0 AND 60', 'The loan still counts. Only its number of days is ignored.'),
    mc('What does 999 most likely mean here?', ['A code for unknown', 'Almost three years', 'A very fast return'], 'Ask, then write the answer in your dictionary.'),
  ], [rc('A -1 in a days column is', ['An error to flag', 'A fast reader', 'Fine to average'])]),

  L('rd08', 23, 'Flag, do not delete', 5, [
    ex('Keep the evidence', 'Deleting bad rows hides what happened. Add a column that says what is wrong, and filter on it when needed.'),
    sql("Show id, days_out and a flag ('check' or 'ok') for ids 5001 to 5006.", 'library', "SELECT id, days_out, CASE WHEN days_out BETWEEN 0 AND 60 THEN 'ok' ELSE 'check' END AS flag FROM loans WHERE id BETWEEN 5001 AND 5006 ORDER BY id, days_out", 'CASE WHEN ... THEN ... ELSE ... END', 'The original value stays visible next to your judgement.'),
    sql('How many rows would be flagged in the whole table?', 'library', 'SELECT COUNT(*) AS n FROM loans WHERE days_out NOT BETWEEN 0 AND 60', 'NOT BETWEEN', '14 rows to ask about.'),
    tf('True or false?', [['The raw file should stay untouched', true], ['A flag column lets others check your choice', true], ['Deleted rows are easy to explain later', false]], 'Work on a copy, and make each choice visible.'),
  ], [rc('Better than deleting a strange row?', ['Flag it and explain', 'Rename it', 'Set it to zero'])]),

  L('rd09', 23, 'Write the cleaned table', 6, [
    ex('One clean version', 'Put your rules in one query: one row per id, one spelling per branch, one date style. Anyone can run it again.'),
    sql('Start simple: one row per id with DISTINCT. Count the rows of that result.', 'library', 'SELECT COUNT(*) AS n FROM (SELECT DISTINCT * FROM loans)', 'A query can read from another query in brackets.', '529. The eight copies are gone.'),
    ord('Put the cleaning steps in a sensible order.', ['Copy the raw file', 'Remove repeated rows', 'Fix spellings and dates', 'Flag impossible values', 'Compare totals with the desk'], 'Duplicates first, so you do not clean the same row twice.'),
    sqlFrom('Clean the branch names of the distinct rows and count per branch (b, n), sorted by b.', 'library', 'WITH clean AS (SELECT DISTINCT * FROM loans)', "WITH clean AS (SELECT DISTINCT * FROM loans) SELECT REPLACE(LOWER(TRIM(branch)), ' ', '') AS b, COUNT(*) AS n FROM clean GROUP BY b ORDER BY b", "REPLACE(LOWER(TRIM(branch)), ' ', '')", 'Central 245, Hillside 117, Riverside 167.'),
  ], [rc('Why put cleaning in a query?', ['It can be run and checked again', 'It is faster to type', 'It changes the raw file'])]),

  L('rd10', 23, 'Join the second source', 6, [
    ex('Line them up', 'Total against total only tells you they differ. Compare branch by branch, then day by day.'),
    sql('Add the desk count per branch (branch, n), sorted by branch.', 'library', 'SELECT branch, SUM(loans) AS n FROM desk GROUP BY branch ORDER BY branch', 'SUM per group.', 'Only Hillside differs: 122 at the desk, 117 in the export.'),
    mc('Central and Riverside match exactly. What does that tell you?', ['Your cleaning rules work there', 'Hillside is lying', 'Nothing at all'], 'Two matching branches are good evidence the method is right.'),
    sql("Find Hillside days in desk that have no row in loans. Dates in loans may use slashes, so compare the day number: SUBSTR(day, 9, 2).", 'library', "SELECT day, loans FROM desk WHERE branch = 'Hillside' AND day NOT IN (SELECT loaned_on FROM loans WHERE LOWER(TRIM(branch)) = 'hillside' AND loaned_on NOT LIKE '%/%') AND SUBSTR(day, 9, 2) NOT IN (SELECT SUBSTR(loaned_on, 4, 2) FROM loans WHERE LOWER(TRIM(branch)) = 'hillside' AND loaned_on LIKE '%/%') ORDER BY day", 'Two NOT IN tests: one for each date style.', 'March 18: five loans on paper, none in the system.'),
  ], [rc('Totals differ. What next?', ['Break both down the same way', 'Pick one', 'Add them'])]),

  L('rd11', 23, 'Same check in Python', 6, [
    ex('A second tool', 'The same files open in Python. Getting the same number with two tools is a strong check.', code("import pandas as pd\nloans = pd.read_csv('loans.csv')\nprint(len(loans))", '537')),
    py('Print the number of rows, then the number of different ids.', ["import pandas as pd", "loans = pd.read_csv('loans.csv')", 'print(len(loans))', "print(loans['id'].nunique())"], "nunique() counts different values.", '537 rows, 529 loans.', { from: 2, use: ['nunique'] }),
    py('Drop the repeated rows and print how many are left.', ["import pandas as pd", "loans = pd.read_csv('loans.csv')", 'clean = loans.drop_duplicates()', 'print(len(clean))'], 'drop_duplicates()', 'The same 529 as SQL.', { from: 2, use: ['drop_duplicates'] }),
    py('Clean branch and print the count of each branch.', ["import pandas as pd", "loans = pd.read_csv('loans.csv').drop_duplicates()", "loans['branch'] = loans['branch'].str.strip().str.lower().str.replace(' ', '')", "print(loans['branch'].value_counts())"], 'str.strip, str.lower, str.replace, then value_counts.', 'It matches your SQL, branch by branch.', { from: 2, use: ['value_counts'] }),
  ], [rc('drop_duplicates removes', ['Rows that repeat', 'Empty columns', 'Big numbers'])]),

  L('rd12', 23, 'Keep a cleaning log', 5, [
    ex('What you changed', 'A log has one line per change: what, how many rows, and why. It is how you defend the result.', tbl('cleaning log', ['change', 'rows', 'why'], [['removed copies', 8, 'same id'], ['fixed branch', 'many', 'typed by hand'], ['flagged days_out', 14, 'outside 0-60']])),
    mc('Which line belongs in the log?', ['Removed 8 repeated rows with the same id', 'Made the data nicer', 'Did some cleaning'], 'Say what, how many and why.'),
    sort('Log it or not?', ['Goes in the log', 'Does not'], [['Removed repeated ids', 0], ['Merged branch spellings', 0], ['Changed your screen colors', 1], ['Added Hillside paper loans', 0], ['Opened the file twice', 1]], 'Anything that changes a number goes in.'),
    build('Build a good log line.', ['Added', '5 Hillside loans', 'from the desk sheet', 'for March 18'], ['somehow', 'stuff'], 'A stranger can check this.'),
  ], [rc('A cleaning log lets others', ['Check and repeat your changes', 'See your screen', 'Skip the raw data'])]),

  L('rd13', 23, 'Reconcile to the desk', 5, [
    ex('Close the gap', 'Start from the export and walk to the desk number, one explained step at a time.', list(['537 rows exported', '-8 copies = 529', '+5 paper loans = 534'], 'The bridge')),
    sheet('Work out the final total from the bridge.', [['Step', 'Loans'], ['Export rows', 537], ['Copies', -8], ['Paper loans', 5]], '=SUM(B2:B4)', 'Add the three steps.', '534, exactly the desk count.', ['SUM']),
    mc('The bridge ends on the desk number. What have you shown?', ['Every difference is explained', 'The export was useless', 'The desk is never wrong'], 'No leftover gap means nothing is hiding.'),
    bl('A difference you cannot explain should be ___.', ['reported, not hidden', 'added to Central', 'rounded away'], 'An honest leftover is better than a forced match.'),
  ], [rc('Reconciling means', ['Explaining every difference between two totals', 'Making both the same by hand', 'Deleting one source'])]),

  L('rd14', 23, 'Checks that run again', 6, [
    ex('Next month', 'April will bring a new export. Turn today\'s problems into checks that print a number. Zero means fine.'),
    sql('Write the duplicate check: rows minus different ids.', 'library', 'SELECT COUNT(*) - COUNT(DISTINCT id) AS copies FROM loans', 'COUNT(*) - COUNT(DISTINCT id)', 'Expect 0 next month. Today it says 8.'),
    sql('Write one row with two checks: bad_days and no_category.', 'library', "SELECT SUM(days_out NOT BETWEEN 0 AND 60) AS bad_days, SUM(category IS NULL OR category = '') AS no_category FROM loans", 'SUM of a condition counts the rows where it is true.', 'One query, a small health report.'),
    match('Which check catches which problem?', [['rows minus distinct ids', 'exported twice'], ['days with no rows', 'system was down'], ['MIN and MAX', 'impossible values'], ['distinct branch names', 'new spelling']], 'Each past surprise becomes a test.'),
  ], [rc('A good data check returns', ['A number you can judge at a glance', 'The whole table', 'Nothing'])]),

  L('rd15', 23, 'Say what the table can bear', 5, [
    ex('Defend it', 'Before sharing, write what the table is good for and what it is not.'),
    tf('True or false about your clean table?', [['It can count March loans per branch', true], ['It knows the category of every loan', false], ['The 5 paper loans have member numbers', false]], 'The paper loans add to totals only.'),
    mc('Someone asks which categories Hillside lent on March 18. You say:', ['The export cannot tell; those were on paper', 'Mostly fiction, probably', 'None were lent'], 'Never fill a hole with a guess.'),
    build('Build the limit sentence.', ['The 5 loans of March 18', 'are in the total', 'but not', 'in category counts'], ['and always', 'exactly'], 'One sentence saves a wrong decision later.'),
  ], [rc('A limitation note says', ['What the data cannot answer', 'That you are unsure of yourself', 'Nothing useful'])]),

  L('rd16', 23, 'Boss: the clean March report', 8, [
    ex('Hand it over', 'The librarian needs the March total, the split per branch, and why it differs from the export.'),
    sql('Total loans per branch from the trusted source, the desk, with the branch names (branch, n), biggest first.', 'library', 'SELECT branch, SUM(loans) AS n FROM desk GROUP BY branch ORDER BY n DESC', 'SUM per branch from desk.', 'Central 245, Riverside 167, Hillside 122.'),
    sql('Per cleaned category, count distinct loans (c, n), biggest first. Missing becomes Unknown.', 'library', "SELECT COALESCE(NULLIF(LOWER(TRIM(category)), ''), 'Unknown') AS c, COUNT(DISTINCT id) AS n FROM loans GROUP BY c ORDER BY n DESC", "COALESCE, NULLIF and COUNT(DISTINCT id).", 'Copies no longer inflate any category.'),
    ord('Order the report.', ['March total: 534 loans', 'Split per branch', 'How it differs from the export', 'What the data cannot say'], 'Answer first, then the proof, then the limit.'),
    spot('Tap the wrong part.', ['The export had 537 rows,', '8 were copies,', 'and 5 paper loans were', 'subtracted.'], 3, 'added.', '537 - 8 + 5 = 534.'),
    reflect('Write three sentences to the librarian.', 'March had 534 loans: Central 245, Riverside 167, Hillside 122. The export showed 537 rows because 8 were copies, and it missed 5 Hillside loans on March 18. Categories for those 5 are unknown.'),
  ], [rc('March loans at the library', ['534', '537', '529'])]),
];
