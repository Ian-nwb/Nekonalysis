import { Step } from '../../types';
import { bl, build, code, match, mc, odd, ord, sheet, sort, spot, tf } from '../../build';

// Extra practice for stages 0 to 2.

const PLANTS = [['Plant', 'Price', 'Stock'], ['Fern', 12, 8], ['Cactus', 9, 20], ['Fig', 45, 3], ['Ivy', 12, 0]];
const DRINKS = [['Drink', 'Size', 'Price', 'Qty'], ['Latte', 'Large', 5, 3], ['Mocha', 'Small', 4, 2], ['Latte', 'Small', 4, 5], ['Tea', 'Large', 3, 4]];

export const MORE_0_2: Record<string, Step[]> = {
  // Stage 0
  s0l4: [tf('Cloud files: true or false?', [['Two people can work in the same file at once', true], ['A file only on your laptop is safe if the laptop breaks', false], ['You can often go back to an older version', true]], 'Shared, backed up, and with a memory.')],
  s0l7: [match('Which table does each fact go into?', [['Ana ordered at 9:15', 'orders'], ['Two lattes and a muffin', 'order_items'], ['Paid with an e-wallet', 'payments']], 'One table per kind of thing.')],
  s0w1: [mc('Which column should be stored as TEXT, although it is made of digits?', ['Phone number', 'Quantity sold', 'Year of birth'], 'Nobody adds up phone numbers, and a number would lose the 0 in front.')],
  s0w2: [mc('A column called status has the values 1, 2 and 3. What do you do?', ['Look them up in the data dictionary', 'Assume that 3 is the best one', 'Take the average of the column'], 'Without the dictionary, 3 could just as well mean "cancelled".')],
  s0w3: [mc('An order app writes 500 rows a minute, and 40 people read them. What fits?', ['A database', 'A shared spreadsheet', 'A new file for every hour'], 'Many writers and many readers at the same time: that is what databases are for.')],
  s0q1: [match('Match each thing to its kind of data.', [['A table of sales', 'Structured'], ['A JSON file from an app', 'Semi-structured'], ['A folder of photos', 'Unstructured']], 'The less structure, the more work before you can count.')],
  s0q2: [mc('A list says 05/06/2026. The next row says 13/06/2026. What do you now know?', ['The day comes first, because there is no month 13', 'The month comes first, because 5 is before 6', 'Nothing, the two rows are about different days'], 'One impossible month tells you how the whole column was written. If you cannot find one, ask.')],
  s0s1: [mc('The list says "Manila", "manila" and "MNL" for one city. Which check fails?', ['Consistency', 'Completeness', 'Timeliness'], 'Everything is there and may be true, but it is written in three ways.')],
  s0n1: [mc('A wide table has 3 cats and 4 month columns. How many rows does the long version have?', ['12', '7', '4'], '3 cats × 4 months: one row for each cat in each month.')],

  // Stage 1
  s1l1: [sort('Is it part of an analyst\'s day?', ['Yes', 'Not really'], [['Asking what the numbers are needed for', 0], ['Checking whether the data makes sense', 0], ['Repairing the office printer', 1], ['Explaining a chart to the boss', 0]], 'Listening, checking and explaining take as much time as calculating.')],
  s1l4: [mc('"Are our customers happy?" Which version can you answer with data?', ['What share of July reviews gave 4 or 5 stars?', 'Do people really love us as much as they say?', 'Is our shop the happiest one in the whole city?'], 'A number, a group and a time.')],
  s1x1: [match('Match the task to the job.', [['Predict who will cancel next month', 'Data scientist'], ['Explain why sales fell in May', 'Data analyst'], ['Keep the nightly data load running', 'Data engineer']], 'Many people do a bit of all three in small teams.')],
  s1x4: [mc('A table has the columns Jan, Feb and Mar with sales. Which tidy rule does it break?', ['Each column is one detail: the month is hiding in the headers', 'Each cell holds one value: the sales are more than one number', 'Each row is one thing: there are more than three rows in it'], 'A tidy version has the columns month and sales.')],
  s1y2: [sort('Vanity or actionable?', ['Vanity', 'Actionable'], [['Total downloads since 2019', 0], ['Share of new users who finish lesson 1', 1], ['Followers', 0], ['Share of buyers who come back in 60 days', 1]], 'Ask: if it changed, would we do something different?')],
  s1y3: [mc('What does a good definition of "active user" contain?', ['What they did, and in which period', 'Why the company needs more of them', 'How many of them we would like to have'], '"Opened the app at least once in the last 28 days." Now two people get the same number.')],
  s1z1: [match('Match the problem to the checklist step.', [['The same order appears twice', 'Remove duplicates'], ['Dates are stored as text', 'Fix data types'], ['"cubao " and "Cubao"', 'Tidy text'], ['An age of 230', 'Check impossible values']], 'Every mess has its step.')],
  s1q1: [mc('You want to know early whether next month will be good. Which number do you watch?', ['New trial sign-ups this week', 'Revenue of the last quarter', 'Customers who left last year'], 'Trials today are paying customers in a few weeks.')],
  s1q2: [mc('The report says that you sold 4,200 coffees yesterday. A normal day has 420. What do you check first?', ['Whether the rows were loaded ten times', 'Whether everyone was very thirsty', 'Whether the chart has a nicer color'], 'Exactly ten times as much is a typical loading mistake.')],
  s1r1: [mc('You open a new file. What is the very first thing to find out?', ['What one row stands for', 'Which chart would look best', 'Who typed in the data'], 'If you do not know what you are counting, every count is wrong.')],
  s1r2: [mc('"Can you check the discounts?" What do you ask back first?', ['What do you want to decide with it?', 'Which color should the chart have?', 'Can I have a week to think about it?'], 'The decision tells you which numbers matter.')],
  s1r3: [ord('Put the steps in order.', ['Notice that something changed', 'Write down possible reasons', 'Decide what data would prove each one wrong', 'Check them one by one'], 'Trying to prove yourself wrong keeps you honest.')],
  s1s1: [mc('When do you stop asking "why"?', ['When you reach something you can change', 'When you have asked exactly five times', 'When you find the person to blame'], 'Five is a rule of thumb. The goal is a cause you can fix.')],
  s1s2: [mc('Your boss has two minutes, the team has an hour. What do you prepare?', ['One sentence for the boss, details for the team', 'The full report for both, to be fair to them', 'Two minutes for the team, an hour for the boss'], 'Same analysis, two ways to tell it.')],
  s1t1: [mc('You find names and home addresses in a file you do not need them for. What do you do?', ['Remove those columns from your copy and say so', 'Keep them, because they could be useful one day', 'Send the file to a friend to ask what they think'], 'Data you do not have cannot leak.')],
  s1n1: [match('Match the question to the best baseline.', [['Was today a good Monday?', 'Last Monday'], ['Was this December good?', 'Last December'], ['Will we reach the plan?', 'The goal for the month']], 'Compare with something that had the same chances.')],

  // Stage 2
  s2l2: [mc('What does C2:C20 point to?', ['19 cells in column C', '20 cells in column C', '2 cells, C2 and C20'], 'Rows 2 to 20: that is 20 − 2 + 1 = 19 cells.')],
  s2l10: [sheet('Join the plant and its price with a colon, like "Fern: 12". (Use &)', PLANTS, '=A2&": "&B2', 'A2, then ": " in quotes, then B2, with & between them.', 'Fern: 12. The text in quotes is copied exactly, with the space.')],
  s2l14: [sort('Whose superpower is it?', ['Google Sheets', 'Excel'], [['IMPORTRANGE from another file', 0], ['Power Query', 1], ['Many people typing at once, from the first day', 0], ['The Data Model', 1]], 'Both apps learn from each other, but these are their home games.')],
  s2x2: [mc('You also want to keep column A in view while you scroll to the right. What do you do?', ['Freeze the first column as well', 'Copy column A to the end', 'Make column A twice as wide'], 'You can freeze rows and columns at the same time.')],
  s2x4: [sheet('How many plants are on the list? Count the names in A2 to A5.', PLANTS, '=COUNTA(A2:A5)', 'Names are text, so use COUNTA.', '4. COUNT would say 0, because it only sees numbers.', ['COUNTA'])],
  s2x5: [sheet('Show "Order" if the Fig has fewer than 5 in stock AND costs more than 20. Otherwise show "OK". (row 4)', PLANTS, '=IF(AND(C4<5,B4>20),"Order","OK")', 'IF(AND(C4<5, B4>20), "Order", "OK").', 'Order. Both tests are true for the Fig.', ['IF', 'AND'])],
  s2x6: [mc('A column of IFERROR formulas shows 0 in 40 of 50 rows. Why should that worry you?', ['It may be hiding a real mistake in the data', 'It means that IFERROR was typed too often', 'It is fine, because 0 is a friendly number'], 'IFERROR makes errors quiet, not right. Check a few of the zeros.')],
  s2x7: [sheet('How many Large drinks were sold for less than 4? Count the rows.', DRINKS, '=COUNTIFS(B2:B5,"Large",C2:C5,"<4")', 'COUNTIFS(size range, "Large", price range, "<4").', '1: the Tea.', ['COUNTIFS'])],
  s2x8: [match('Match the wish to the function.', [['Every drink, but only once', 'UNIQUE'], ['Only the rows over 5 pesos', 'FILTER'], ['The most expensive one on top', 'SORT']], 'You can even put them inside each other: SORT(UNIQUE(...)).')],
  s2x9: [
    mc('You split "Ana Maria Reyes" at every space. What is the risk?', ['Some names get three pieces, others only two', 'The first name is always written in capitals', 'The original column can never be used again'], 'Count the pieces before you trust the result.'),
    sheet('Get the last 2 letters from "Austin, TX" in A2.', [['Place'], ['Austin, TX']], '=RIGHT(A2,2)', 'RIGHT(cell, 2).', 'TX. If every code has two letters, RIGHT is the quickest way.', ['RIGHT']),
  ],
  s2x10: [sheet('In which position of A2:A5 is the Fig?', PLANTS, '=MATCH("Fig",A2:A5,0)', 'MATCH("Fig", A2:A5, 0).', '3. INDEX(B2:B5, 3) would now give you its price.', ['MATCH'])],
  s2x11: [
    mc('A CSV opens with everything squeezed into column A. What is the most likely reason?', ['The file uses another separator, like ;', 'The file has too many rows for one sheet', 'The file was saved on a different day'], 'Tell the import which character separates the columns.'),
    tf('CSV files: true or false?', [['A CSV keeps your colors and formulas', false], ['You can open a CSV in a text editor', true], ['Every line is one row', true]], 'Plain text only: simple, and readable everywhere.'),
  ],
  s2w3: [sheet('In row 5: show "Sold out" if the stock is 0, otherwise "In stock".', PLANTS, '=IF(C5=0,"Sold out","In stock")', 'IF(C5=0, "Sold out", "In stock").', 'The Ivy is sold out.', ['IF'])],
  s2w8: [ord('Put a monthly Power Query routine in order.', ['Save the new file in the same folder', 'Press Refresh', 'Check the row count', 'Send the report'], 'You built the steps once. Now it takes a minute.')],
  s2w9: [mc('Why not simply copy the category into the sales table with a lookup?', ['With a relation, a change is made in only one place', 'Because lookups are not allowed in a pivot table', 'Because the Data Model deletes all of the lookups'], 'Both work. The model stays tidy when tables grow.')],
  s2w10: [mc('=LET(p, B2, q, C2, p*q) with B2 = 12 and C2 = 8 gives...', ['96', '20', 'p*q'], 'p is 12, q is 8, and the last part is the result.')],
  s2w11: [mc('Goal Seek says you need 412.6 coffees to break even. What do you tell the owner?', ['About 415 coffees a month', 'Exactly 412.6 coffees', 'It cannot be done at all'], 'Round up, and keep a little room. Your costs are estimates too.')],
  s2w12: [match('Match the wish to the pivot feature.', [['Each month next to the month before', 'Show Values As → Difference From'], ['A slider for the dates', 'Timeline'], ['Profit = sales − costs inside the pivot', 'Calculated field']], 'No extra formulas next to the pivot needed.')],
  s2v1: [sheet('What is the average price of the Large drinks?', DRINKS, '=AVERAGEIF(B2:B5,"Large",C2:C5)', 'AVERAGEIF(size range, "Large", price range).', '4: the Latte for 5 and the Tea for 3.', ['AVERAGEIF'])],
  s2y1: [build('Build a query that adds up D for each value in B.', ['select B,', 'sum(D)', 'group by B'], ['where B', 'order by D'], 'The same words as in SQL, only with column letters.')],
  s2y2: [sort('On which tab does it belong?', ['Raw', 'Calc', 'Dashboard'], [['The export from the till', 0], ['=SUMIFS(...) per month', 1], ['The big number for the owner', 2], ['A helper column with TRIM', 1]], 'Data in, work in the middle, answers at the front.')],
  s2z1: [ord('Put your first script in order.', ['Open Extensions, then Apps Script', 'Write a small function', 'Click Run', 'Allow the permissions', 'Look at the log'], 'The permission question only comes the first time.')],
  s2z3: [spot('This should read two columns from row 2 to 10. Tap the wrong part.', ['const data =', 'sheet.getRange("A2:A10")', '.getValues();'], 1, 'sheet.getRange("A2:B10")', 'A2:A10 is only one column.')],
  s2z4: [mc('What does =DOUBLE(21) show?', ['42', '21', 'DOUBLE'], 'The function gets 21 as x and returns 21 * 2.', code('function DOUBLE(x) {\n  return x * 2;\n}'))],
  s2z5: [match('Match the job to the trigger.', [['A report every morning', 'Time-driven'], ['A time stamp when a cell changes', 'On edit'], ['A thank-you mail after a form', 'On form submit']], 'Ask yourself: what starts it?')],
  s2z6: [mc('Before you let it send mail to your boss every day, what do you do?', ['Send it to yourself for a few days', 'Send it to the whole company first', 'Turn the trigger on and go on holiday'], 'The best place to find a mistake is your own inbox.')],
  s2z7: [mc('In .addItem("Clean data", "cleanData"), what is the second text?', ['The name of the function to run', 'The name shown in the menu', 'The name of the sheet'], 'First what people see, then what the script does.')],
  s2a8: [mc('Your script needs the email address of the boss. Where does it belong?', ['In a Settings tab that the script reads', 'In ten places in the code, just in case', 'In a comment at the end of the script'], 'When the boss changes, you change one cell.')],
  s2q2: [mc('All sparklines look equally steep, but sales differ a lot. Why?', ['Each one uses its own scale', 'The cells are too narrow', 'Sparklines round the numbers'], 'They show the shape, not the size. Put the number next to it.')],
  s2r2: [sheet('How many Cacti are in stock? Use XLOOKUP.', PLANTS, '=XLOOKUP("Cactus",A2:A5,C2:C5)', 'XLOOKUP("Cactus", names, stock column).', '20. Only the last range changes when you want another column.', ['XLOOKUP'])],
  s2r3: [mc('A pivot shows "Sum of price" for each drink. The Latte row says 9. What does that mean?', ['The prices of all Latte rows add up to 9', 'Exactly nine Lattes were sold in total', 'One Latte costs nine pesos on average'], 'Always read the small word first: sum, count or average.')],
  s2s2: [mc('What does =SUM(Sales[Amount]) add up?', ['The whole Amount column of the table Sales', 'All of the tables that have an Amount', 'Only the first row of the table Sales'], 'It grows by itself when you add rows.')],
  s2t1: [mc('Your new chart shows the header "Sales" as a strange extra point. What went wrong?', ['The header was not recognized as a label', 'The chart type cannot show numbers', 'The sheet has too many colors in it'], 'Look for the option "Use row 1 as headers".')],
  s2n2: [mc('You want to see orders that are late. Which rule helps?', ['Color the row if the due date is before today', 'Color every row with a date in blue', 'Color the row if the name is very long'], 'A rule should point at something you will act on.')],
};
