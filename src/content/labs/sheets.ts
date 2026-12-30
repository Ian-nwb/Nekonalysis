import { ex, L, list, match, mc, ord, rc, reflect, sheet, shx, sort, tf } from '../build';

// Sheets Lab: a working day of an analyst, one formula habit at a time. Every lesson shows a worked example, asks one
// question about it, and then gives her the sheet to try it in.

type T = (string | number)[][];
const N = 19;

const STALL: T = [['Day', 'Orders', 'Sales'], ['Mon', 42, 5040], ['Tue', 38, 4370], ['Wed', 51, 6375], ['Thu', 47, 5405], ['Fri', 64, 8320], ['Sat', 88, 12320]];
const FORM: T = [['Name', 'Age', 'City'], ['Ana', 24, 'Taguig'], ['Ben', '', 'Makati'], ['Cleo', 31, ''], ['Dev', 28, 'Taguig'], ['Ella', '', ''], ['Finn', 35, 'Pasay']];
const LOG: T = [['Product', 'Branch', 'Units'], ['Yarn', 'Taguig', 12], ['Bell', 'Makati', 20], ['Yarn', 'Makati', 8], ['Bowl', 'Taguig', 5], ['Yarn', 'Taguig', 9], ['Bell', 'Taguig', 14]];
const ORDERS: T = [['Month', 'City', 'Amount'], [1, 'Taguig', 450], [1, 'Makati', 1200], [2, 'Taguig', 800], [2, 'Makati', 950], [2, 'Taguig', 300], [3, 'Taguig', 1500]];
const TEAM: T = [['Agent', 'Team', 'Minutes'], ['Ana', 'Chat', 6], ['Ben', 'Phone', 11], ['Cleo', 'Chat', 4], ['Dev', 'Phone', 15], ['Ella', 'Chat', 8]];
const PRICES: T = [['Code', 'Product', 'Price', 'Find'], ['Y-10', 'Yarn', 45, 'B-20'], ['B-20', 'Bell', 25, 'Z-99'], ['W-30', 'Bowl', 120, ''], ['R-40', 'Brush', 95, '']];
const ADS: T = [['Ad', 'Clicks', 'Orders'], ['Video', 1000, 20], ['Story', 200, 12], ['Banner', 50, 5]];
const MONTHS: T = [['Month', 'Sales'], ['Jan', 80000], ['Feb', 92000], ['Mar', 87400], ['Apr', 101200]];
const SHARE: T = [['Channel', 'Sales'], ['Website', 48000], ['Shop', 30000], ['Phone', 12000], ['Market', 10000]];
const NAMES: T = [['Name', 'City'], ['  ana cruz', 'TAGUIG'], ['BEN  REYES ', 'taguig '], ['Cleo Tan', ' Makati'], ['dev lim ', 'Taguig']];
const SKUS: T = [['SKU', 'Email'], ['TAG-2026-0042', 'ana@shop.ph'], ['MAK-2025-0107', 'ben@mail.com'], ['TAG-2026-0043', 'cleo@shop.ph']];
const PAY: T = [['Order', 'Amount'], [1, 210], [2, 190], [3, 220], [4, 205], [5, 200], [6, 4800]];
const EMAILS: T = [['Email', 'Ticket'], ['ana@mail.com', 'VIP'], ['ben@mail.com', 'Regular'], ['ana@mail.com', 'VIP'], ['cleo@mail.com', 'Regular'], ['ben@mail.com', 'Regular'], ['dev@mail.com', 'VIP']];
const REVIEWS: T = [['Product', 'Rating', 'Reviews'], ['Yarn', 4.8, 500], ['Bell', 3.2, 20], ['Bowl', 4.1, 80]];
const CAFE: T = [['Item', 'Branch', 'Price', 'Units'], ['Latte', 'Taguig', 120, 30], ['Mocha', 'Taguig', 145, 12], ['Latte', 'Makati', 130, 22], ['Tea', 'Makati', 80, 40], ['Tea', 'Taguig', 75, 18]];

export const sheetsLab = [
  L('sh1', N, 'Meet the sheet first', 5, [
    ex('Five quick numbers', 'Before you analyze anything, meet the data. How many rows are there? What is the total? What is the smallest and the biggest value? If one of them looks strange, you found a problem before it found you.', list(['=COUNT(C2:C7) counts the numbers', '=SUM(C2:C7) adds them', '=AVERAGE(C2:C7) is the usual day', '=MIN(C2:C7) and =MAX(C2:C7) are the edges'])),
    sheet('How many days are in this sheet? Count the numbers in the Sales column.', STALL, '=COUNT(C2:C7)', 'COUNT looks at a range and counts the cells that hold numbers.', 'COUNT is the first check: does the sheet have as many rows as you expected?', ['COUNT']),
    sheet('How big is the gap between the best and the worst day of sales?', STALL, '=MAX(C2:C7)-MIN(C2:C7)', 'Take the MAX of the column and subtract the MIN.', 'The gap between the biggest and the smallest value is called the range.', ['MAX', 'MIN']),
    sheet('What does an average order bring in over the whole week? Divide all sales by all orders.', STALL, '=SUM(C2:C7)/SUM(B2:B7)', 'One SUM divided by another SUM.', 'Sales divided by orders is the average order value, one of the first numbers any shop asks for.', ['SUM']),
  ], [rc('Which function tells you how many numbers a column holds?', ['COUNT', 'SUM', 'MAX']), rc('Average order value is...', ['Sales divided by orders', 'Orders divided by sales', 'The biggest order'])]),

  L('sh2', N, 'How much is missing?', 5, [
    ex('Empty cells hide', 'An average skips empty cells without telling you. So always count the gaps, and say how big they are: "Age is missing for 2 of 6 people."', shx('=COUNTBLANK(B2:B7)', FORM, 'Two people did not fill in their age.')),
    mc('Two of six people left Age empty. What does AVERAGE(B2:B7) do?', ['It averages the four ages it has', 'It counts the empty ones as 0', 'It gives an error'], 'Empty cells are skipped. That is usually right, but you must say so.'),
    sheet('How many cities are missing?', FORM, '=COUNTBLANK(C2:C7)', 'COUNTBLANK takes the City column.', 'COUNTBLANK counts the empty cells in a range.', ['COUNTBLANK']),
    sheet('What share of the ages is missing? Divide the empty cells by the number of names.', FORM, '=COUNTBLANK(B2:B7)/COUNTA(A2:A7)', 'COUNTBLANK for Age on top, COUNTA for Name below. COUNTA counts text too.', 'A share is easier to judge than a count: 2 missing of 6 is a lot, 2 of 6,000 is nothing.', ['COUNTBLANK', 'COUNTA']),
  ], [rc('Which function counts empty cells?', ['COUNTBLANK', 'COUNTA', 'COUNT']), rc('AVERAGE treats empty cells as...', ['Not there', 'Zero', 'An error'])]),

  L('sh3', N, 'Add up only some rows', 5, [
    ex('SUMIF asks one question', 'SUMIF needs three things: where to look, what to look for, and what to add up. Read it like a sentence: look in A, find "Yarn", add up C.', shx('=SUMIF(A2:A7,"Yarn",C2:C7)', LOG, 'Three yarn rows: 12, 8 and 9.')),
    ord('Put the parts of SUMIF in order.', ['Where to look', 'What to look for', 'What to add up'], 'Range, criterion, sum range.'),
    sheet('How many units did the Taguig branch sell in total?', LOG, '=SUMIF(B2:B7,"Taguig",C2:C7)', 'Look in the Branch column, find "Taguig", add up Units.', 'One rule, one total. This is the formula behind most small reports.', ['SUMIF']),
    sheet('How many rows are about bells?', LOG, '=COUNTIF(A2:A7,"Bell")', 'COUNTIF needs only two parts: where to look and what to look for.', 'COUNTIF counts the rows, SUMIF adds up a number from them.', ['COUNTIF']),
  ], [rc('SUMIF(B2:B9,"Paid",D2:D9) adds up...', ['Column D where B is Paid', 'Column B where D is Paid', 'Everything in B']), rc('To count matching rows you use...', ['COUNTIF', 'SUMIF', 'COUNTA'])]),

  L('sh4', N, 'Two rules at once', 6, [
    ex('SUMIFS: the total comes first', 'With two rules you need SUMIFS. The order changes: first what to add up, then each rule as a pair of range and criterion. You can compare too, with the sign inside the quotes.', shx('=SUMIFS(C2:C7,B2:B7,"Taguig",C2:C7,">=500")', ORDERS, 'Taguig orders of 500 or more.')),
    mc('What is the first thing SUMIFS wants?', ['The column to add up', 'The first rule', 'The word to look for'], 'SUMIFS puts the sum range first, because the number of rules can grow.'),
    sheet('Add up the Taguig orders of month 2.', ORDERS, '=SUMIFS(C2:C7,B2:B7,"Taguig",A2:A7,2)', 'Amount first. Then City with "Taguig", then Month with 2. Numbers need no quotes.', 'Both rules must be true for a row to count. With real dates you would write ">="&DATE(2026,2,1) and "<"&DATE(2026,3,1).', ['SUMIFS']),
    sheet('How many orders in Makati were above 1000?', ORDERS, '=COUNTIFS(B2:B7,"Makati",C2:C7,">1000")', 'COUNTIFS has only pairs: range, rule, range, rule.', 'COUNTIFS works like SUMIFS without the sum range.', ['COUNTIFS']),
  ], [rc('In SUMIFS, the column to add up goes...', ['First', 'Last', 'In the middle']), rc('A safe way to pick February from real dates:', ['>= Feb 1 and < Mar 1', '> Feb 1 and < Feb 28', '= February'])]),

  L('sh5', N, 'The average of one group', 5, [
    ex('One team at a time', 'The average of everybody hides the groups. AVERAGEIF takes the average of the rows that match one rule.', shx('=AVERAGEIF(B2:B6,"Chat",C2:C6)', TEAM, 'The chat team answers in 6 minutes on average.')),
    sheet('How many minutes does the Phone team need on average?', TEAM, '=AVERAGEIF(B2:B6,"Phone",C2:C6)', 'The same three parts as SUMIF: where, what, and which numbers.', 'Now you can compare the teams with each other instead of looking at one mixed number.', ['AVERAGEIF']),
    sheet('How many minutes longer is Phone than Chat, on average?', TEAM, '=AVERAGEIF(B2:B6,"Phone",C2:C6)-AVERAGEIF(B2:B6,"Chat",C2:C6)', 'Two AVERAGEIFs, one minus the other.', 'A difference is what people remember: phone calls take 7 minutes longer.', ['AVERAGEIF']),
    tf('True or false?', [['An average of everybody can hide two very different groups', true], ['AVERAGEIF can only look for numbers', false], ['A fair comparison uses the same measure for both groups', true]], 'Split first, then compare.'),
  ], [rc('Why look at groups instead of one average?', ['One average can hide big differences', 'Groups are faster to load', 'Averages are always wrong'])]),

  L('sh6', N, 'Find it in another list', 5, [
    ex('XLOOKUP, with a plan B', 'XLOOKUP needs: what to find, where to find it, and what to give back. The fourth part is what to show when nothing is found. Without it people see #N/A and stop trusting your sheet.', shx('=XLOOKUP("W-30",A2:A5,C2:C5,"Not in list")', PRICES, 'Code W-30 is the bowl.')),
    ord('Put the parts of XLOOKUP in order.', ['What to find', 'Where to find it', 'What to give back', 'What to show if it is missing'], 'Find, where, return, if missing.'),
    sheet('Cell D2 holds a code. Get the price for it.', PRICES, '=XLOOKUP(D2,A2:A5,C2:C5)', 'Find D2 in the codes and give back the price.', 'The formula follows D2: change the code and the price changes with it.', ['XLOOKUP']),
    sheet('The code in D3 is not in the list. Look up its product name and show "Not in list" if it is missing.', PRICES, '=XLOOKUP(D3,A2:A5,B2:B5,"Not in list")', 'Add the fourth part, in quotes.', 'A clear message is better than an error. Now you also know which codes to ask about.', ['XLOOKUP']),
  ], [rc('The fourth part of XLOOKUP is...', ['What to show when nothing is found', 'The column number', 'The sort order'])]),

  L('sh7', N, 'INDEX and MATCH, the classic', 6, [
    ex('Two small steps', 'Many companies still have old Excel versions without XLOOKUP, and interviews love this one. MATCH finds the position. INDEX takes what is at that position.', shx('=MATCH("W-30",A2:A5,0)', PRICES, 'The bowl is the third item of the list. The 0 means: exactly this one.')),
    sheet('At which position in the list is the code from D2?', PRICES, '=MATCH(D2,A2:A5,0)', 'MATCH needs the value, the list and a 0.', 'MATCH gives a position in the range, not a row number of the sheet.', ['MATCH']),
    sheet('Now put them together: get the product name for the code in D2.', PRICES, '=INDEX(B2:B5,MATCH(D2,A2:A5,0))', 'INDEX gets the product column first. The position comes from MATCH.', 'INDEX and MATCH can look to the left too, which the old VLOOKUP cannot.', ['INDEX', 'MATCH']),
    match('Match each function to its job.', [['MATCH', 'Finds the position'], ['INDEX', 'Takes the value at a position'], ['XLOOKUP', 'Does both in one step']], 'Know the new one, and be able to read the old one.'),
  ], [rc('What does the 0 in MATCH(x, list, 0) mean?', ['Only an exact match', 'Start at the top', 'Return zero']), rc('INDEX(B2:B9, 3) gives back...', ['The third value of the range', 'The number 3', 'Row 3 of the sheet'])]),

  L('sh8', N, 'Read an old VLOOKUP', 5, [
    ex('You will meet it at work', 'VLOOKUP looks in the first column of a block and gives back a column by its number. The last part must be FALSE for an exact match. Without it, it may quietly give you a wrong neighbor.', shx('=VLOOKUP("R-40",A2:C5,3,FALSE)', PRICES, 'Column 3 of the block is Price.')),
    mc('A colleague adds a new column inside the block. What can happen to a VLOOKUP?', ['It gives back the wrong column', 'Nothing, ever', 'It deletes the column'], 'The column number is typed in, so it does not move along. XLOOKUP does not have this problem.'),
    sheet('Use VLOOKUP to get the product name for the code in D2.', PRICES, '=VLOOKUP(D2,A2:C5,2,FALSE)', 'The block starts at the codes. Product is its second column.', 'Always end with FALSE when you look up codes or names.', ['VLOOKUP']),
    tf('VLOOKUP: true or false?', [['It can only look to the right', true], ['FALSE asks for an exact match', true], ['It needs the column letter, like C', false]], 'It wants a number: 1 is the first column of the block.'),
  ], [rc('VLOOKUP should end with...', ['FALSE', 'TRUE', '0%'])]),

  L('sh9', N, 'Rates, not the average of rates', 6, [
    ex('The trap', 'Three ads have rates of 2%, 6% and 10%. The average of these is 6%. But most clicks came from the weakest ad, so the real rate is much lower. Add up both sides first, then divide.', shx('=SUM(C2:C4)/SUM(B2:B4)', ADS, '37 orders from 1,250 clicks.')),
    mc('Which one is the true rate of all ads together?', ['All orders divided by all clicks', 'The average of the three rates', 'The highest rate'], 'The big ad must count more than the tiny one.'),
    sheet('What is the rate of the Story ad? Divide its orders by its clicks.', ADS, '=C3/B3', 'Orders on top, clicks below, both from row 3.', 'One row is easy: part divided by whole.'),
    sheet('Now the true rate of all three ads, rounded to 4 decimals.', ADS, '=ROUND(SUM(C2:C4)/SUM(B2:B4),4)', 'Put the whole division inside ROUND.', 'This is almost 3%. The average of the rates would have said 6%, twice as good as the truth.', ['ROUND', 'SUM']),
  ], [rc('To combine rates of different sizes, you...', ['Add up both sides, then divide', 'Average the rates', 'Take the biggest one'])]),

  L('sh10', N, 'How much did it grow?', 5, [
    ex('New minus old, over old', 'Growth is always measured against where you started: the difference divided by the old value.', shx('=(B3-B2)/B2', MONTHS, 'February was 15% above January.')),
    sheet('How much did sales change from February to March? A minus means it fell.', MONTHS, '=(B4-B3)/B3', 'March minus February, divided by February.', 'March was 5% lower. Say the direction in words when you write it down.'),
    sheet('And over the whole time, from January to April?', MONTHS, '=(B5-B2)/B2', 'April minus January, divided by January.', 'Growth over several months is not the sum of the monthly ones.'),
    mc('January has no month before it, so the formula fails. What helps?', ['IFERROR, to show an empty cell instead', 'Typing 0% by hand', 'Deleting January'], 'IFERROR(formula, "") keeps the column clean. Only use it when you know why it fails.'),
  ], [rc('Sales went from 200 to 250. Growth is...', ['25%', '50%', '20%'])]),

  L('sh11', N, 'Share of the total', 5, [
    ex('Lock the total with $', 'A share is one row divided by the total. The total must stay in place when you copy the formula down. The dollar signs lock it.', shx('=B2/SUM($B$2:$B$5)', SHARE, 'The website brings in almost half.')),
    mc('You copy =B2/SUM(B2:B5) one row down, without $. What goes wrong?', ['The total moves down too and misses the first row', 'Nothing', 'The sheet locks up'], 'It becomes SUM(B3:B6). Every row gets a different total.'),
    sheet('What share does Phone have? Lock the total.', SHARE, '=B4/SUM($B$2:$B$5)', 'Row 4 on top, the locked SUM below.', 'All shares together must give 100%. That is a good check.', ['SUM']),
    sheet('What share do Website and Shop have together?', SHARE, '=SUM(B2:B3)/SUM($B$2:$B$5)', 'Add the two first, then divide by the locked total.', 'Two channels bring in most of the money. That is a sentence for the boss.', ['SUM']),
  ], [rc('What does $ do in $B$2?', ['It stops the cell from moving when copied', 'It shows a currency', 'It hides the cell'])]),

  L('sh12', N, 'Give every row a label', 5, [
    ex('IFS reads from top to bottom', 'IFS takes pairs: a test and an answer. The first test that is true wins, so start with the strictest one. End with TRUE to catch the rest.', shx('=IFS(C3>=10000,"Great",C3>=5000,"Good",TRUE,"Quiet")', STALL, 'Tuesday made 4,370, so only the last pair fits.')),
    mc('Why does the order of the tests matter?', ['The first true test wins', 'IFS sorts them itself', 'It only matters for text'], 'If ">=5000" came first, a day with 12,320 would only be "Good".'),
    sheet('Label Saturday\'s sales (C7): "Great" from 10000, "Good" from 5000, otherwise "Quiet".', STALL, '=IFS(C7>=10000,"Great",C7>=5000,"Good",TRUE,"Quiet")', 'Three pairs. The last test is TRUE.', 'With labels you can count and filter: how many great days did we have?', ['IFS']),
    sheet('With only two labels IF is enough. Is Wednesday (C4) above the average day? Answer "Above" or "Below".', STALL, '=IF(C4>AVERAGE($C$2:$C$7),"Above","Below")', 'Compare C4 with the AVERAGE of the column.', 'Comparing with the average is the fastest way to find the days worth a closer look.', ['IF', 'AVERAGE']),
  ], [rc('In IFS, which test wins?', ['The first one that is true', 'The last one that is true', 'The longest one'])]),

  L('sh13', N, 'Text that looks the same but is not', 6, [
    ex('Spaces and capitals', 'To a person "Taguig " and "taguig" are the same city. To a sheet they may be different. TRIM removes extra spaces, PROPER fixes the capitals, LOWER makes everything small.', shx('=PROPER(TRIM(A3))', NAMES, 'Two problems gone: the spaces and the capitals.')),
    sheet('Clean the name in A2: no extra spaces, a capital at the start of each word.', NAMES, '=PROPER(TRIM(A2))', 'TRIM goes inside, PROPER around it.', 'Always clean in a new column. The original stays, so you can check your work.', ['TRIM', 'PROPER']),
    sheet('Clean the city in B2 the same way.', NAMES, '=PROPER(TRIM(B2))', 'The same two functions, on B2.', 'Now "TAGUIG", "taguig " and "Taguig" are one city, and the totals per city are right.', ['TRIM', 'PROPER']),
    sheet('How many extra spaces are hiding in A3? Compare the length before and after TRIM.', NAMES, '=LEN(A3)-LEN(TRIM(A3))', 'LEN counts the characters, spaces too.', 'You cannot see a space at the end of a cell. LEN can.', ['LEN', 'TRIM']),
  ], [rc('TRIM removes...', ['Extra spaces', 'Capital letters', 'Empty rows'])]),

  L('sh14', N, 'Cut a code into pieces', 6, [
    ex('LEFT, MID, RIGHT', 'Codes often carry information. TAG-2026-0042 says: branch Taguig, year 2026, order 42. LEFT takes the start, RIGHT the end, MID a piece from the middle: from which position, and how many characters.', shx('=MID(A2,5,4)', SKUS, 'Start at the fifth character and take four.')),
    sheet('Get the branch code (the first three letters) of A3.', SKUS, '=LEFT(A3,3)', 'LEFT needs the cell and how many characters.', 'Now you can group by branch, even though nobody gave you a Branch column.', ['LEFT']),
    sheet('Get the year of A3 as a real number.', SKUS, '=VALUE(MID(A3,5,4))', 'MID gives text. VALUE turns it into a number.', 'A piece of text looks like a number but does not add up like one. VALUE fixes that.', ['MID', 'VALUE']),
    sheet('Get the part after the @ of the email in B2. FIND tells you where the @ is.', SKUS, '=RIGHT(B2,LEN(B2)-FIND("@",B2))', 'The length minus the position of @ is how many characters are left.', 'It works for every email, however long the name is.', ['FIND', 'LEN']),
  ], [rc('MID(A1, 5, 4) takes...', ['4 characters, starting at the fifth', '5 characters, starting at the fourth', 'The last 4 characters'])]),

  L('sh15', N, 'What is a normal value?', 6, [
    ex('One big order', 'Five orders are around 200. One is 4,800. The average jumps to almost 1,000, a number no order is close to. The median is the middle one when you sort them, and it does not care.', shx('=MEDIAN(B2:B7)', PAY, 'Close to what a normal customer pays.')),
    mc('Which number describes a normal customer here?', ['The median', 'The average', 'The maximum'], 'With an extreme value in the data, the median tells the truth.'),
    sheet('How far is the average above the median?', PAY, '=AVERAGE(B2:B7)-MEDIAN(B2:B7)', 'One minus the other.', 'A big gap between the two is a warning: something extreme is in the data. Go and look for it.', ['AVERAGE', 'MEDIAN']),
    sheet('What is the average without the biggest order? Take the MAX out of the sum and out of the count.', PAY, '=(SUM(B2:B7)-MAX(B2:B7))/(COUNT(B2:B7)-1)', 'Sum minus MAX on top. One value less below.', 'Never delete an outlier quietly. Say what you left out and why.', ['MAX', 'COUNT']),
  ], [rc('The average is far above the median. That usually means...', ['A few very big values', 'A typing error in the formula', 'Too few columns'])]),

  L('sh16', N, 'Who is in there twice?', 5, [
    ex('Count yourself', 'Give every row the number of times its value appears in the list. Everything above 1 is a duplicate.', shx('=COUNTIF($A$2:$A$7,A2)', EMAILS, 'Ana is in the list twice. The $ keeps the list in place when you copy it down.')),
    sheet('How often does the email in A3 appear?', EMAILS, '=COUNTIF($A$2:$A$7,A3)', 'The whole list first, then the cell to look for.', 'Copied down, this column marks every duplicate at once.', ['COUNTIF']),
    sheet('How many different people signed up?', EMAILS, '=COUNTUNIQUE(A2:A7)', 'One function does it.', 'Six rows, but fewer people. In Excel you write =ROWS(UNIQUE(A2:A7)).', ['COUNTUNIQUE']),
    sheet('How many rows are too many? Subtract the different emails from all rows.', EMAILS, '=COUNTA(A2:A7)-COUNTUNIQUE(A2:A7)', 'COUNTA counts all rows, COUNTUNIQUE the different ones.', 'Report this number before you clean, so people know what changed.', ['COUNTA', 'COUNTUNIQUE']),
  ], [rc('=COUNTIF($A$2:$A$9,A2) gives 3. That means...', ['The value is in the list 3 times', 'It is in row 3', 'There are 3 duplicates in total'])]),

  L('sh17', N, 'Multiply first, then add', 6, [
    ex('SUMPRODUCT', 'Revenue is price times units, row by row, and then everything added up. SUMPRODUCT does it in one cell, without a helper column.', shx('=SUMPRODUCT(C2:C6,D2:D6)', CAFE, 'Five multiplications and one sum.')),
    sheet('What is the true average rating of all products, when a rating with more reviews counts more?', REVIEWS, '=SUMPRODUCT(B2:B4,C2:C4)/SUM(C2:C4)', 'Rating times reviews, added up, divided by all reviews.', 'This is a weighted average. The yarn with 500 reviews counts far more than the bell with 20.', ['SUMPRODUCT']),
    sheet('How much revenue did the Taguig branch make? Multiply by the test (B2:B6="Taguig").', CAFE, '=SUMPRODUCT((B2:B6="Taguig")*C2:C6*D2:D6)', 'The test counts as 1 when it is true and 0 when it is not.', 'Rows from other branches are multiplied by 0, so they disappear.', ['SUMPRODUCT']),
    sort('Which one needs a weighted average?', ['Weighted', 'Plain average is fine'], [['Ratings with very different numbers of reviews', 0], ['Conversion rates of ads of different sizes', 0], ['Daily steps over one week', 1], ['Height of ten students', 1]], 'When the rows stand for groups of different sizes, weight them.'),
  ], [rc('SUMPRODUCT(price, units) gives you...', ['Total revenue', 'The average price', 'The number of units'])]),

  L('sh18', N, 'Boss level: the café report', 8, [
    ex('The owner asks', 'Two branches, three drinks, one question: "Where should we put the new machine?" You have one sheet. Work it out step by step.', list(['How much revenue in total?', 'How much per branch?', 'What sells best?', 'One sentence for the owner'])),
    sheet('First the total revenue: price times units for every row, added up.', CAFE, '=SUMPRODUCT(C2:C6,D2:D6)', 'The function from the last lesson.', 'Always start with the total. Every other number has to fit into it.', ['SUMPRODUCT']),
    sheet('What share of the revenue comes from Taguig? Round it to 2 decimals.', CAFE, '=ROUND(SUMPRODUCT((B2:B6="Taguig")*C2:C6*D2:D6)/SUMPRODUCT(C2:C6,D2:D6),2)', 'The Taguig revenue divided by the total, inside ROUND.', 'About half. The branches are the same size, so the total alone does not answer the question.', ['SUMPRODUCT', 'ROUND']),
    sheet('How many lattes were sold in both branches together?', CAFE, '=SUMIFS(D2:D6,A2:A6,"Latte")', 'Units where the item is Latte.', 'Latte is the drink that sells well in both places.', []),
    sheet('Which item has the most units in one row? Use INDEX and MATCH with MAX.', CAFE, '=INDEX(A2:A6,MATCH(MAX(D2:D6),D2:D6,0))', 'MATCH finds where the MAX of Units is. INDEX gives the item.', 'It is Tea in Makati. Cheap, but very popular.', ['INDEX', 'MATCH', 'MAX']),
    reflect('The owner asks where to put the new machine. Write two or three sentences: what you found, what it means, and what you would do.', 'Both branches bring in about the same revenue, but Taguig earns it with lattes and mochas while Makati sells a lot of cheap tea. A new espresso machine will help Taguig more. I would put it there and check the latte sales again in four weeks.'),
  ], [rc('What should you calculate first in a report?', ['The total', 'The smallest group', 'The chart colors']), rc('Two branches have the same revenue. What next?', ['Look at what the revenue is made of', 'Stop, there is nothing to find', 'Pick one at random'])]),
];
