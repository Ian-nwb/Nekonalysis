import { ex, fx, L, list, mc, rc, sheet } from '../build';

// Stage 2, part 2: more formula labs. Every formula runs in the app's own spreadsheet engine.

const SALES = [['Branch', 'Sales'], ['Cubao', 240], ['Taguig', 180], ['Malabon', 90], ['Pasay', 150]];
const WAITS = [['Customer', 'Minutes'], ['a', 4], ['b', 6], ['c', 7], ['d', 9], ['e', 24]];
const MENU = [['Drink', 'Small', 'Large'], ['Latte', 100, 130], ['Mocha', 120, 150], ['Tea', 60, 80]];
const CODES = [['Order'], ['CUB-2026-0147'], ['TAG-2026-0063'], ['MAL-2026-0009']];
const CLOSE = [['Day', 'Till', 'System'], ['Mon', 5200, 5200], ['Tue', 4810, 4950], ['Wed', 6105, 6100], ['Thu', '', 5300]];
const ORDERS = [['Customer', 'Branch', 'Total'], ['Ana', 'Cubao', 320], ['Ben', 'Taguig', 150], ['Ana', 'Cubao', 90], ['Cleo', 'Taguig', 410], ['Dev', 'Cubao', 205]];

export const stage2u = [
  L('s2u1', 2, 'Formula lab 8: shares and running totals', 7, [
    ex('One $ makes the difference', 'For a share, divide each row by the total of all rows. Lock the total with $ signs, and you can copy the formula down. For a running total, lock only the start of the range.', list(['=B2/SUM(B$2:B$5) → share of the total', '=SUM(B$2:B2) → running total'], 'Two patterns')),
    sheet('What share of all sales does Cubao have? Round to 2 decimals.', SALES, '=ROUND(B2/SUM(B2:B5),2)', 'B2 divided by SUM(B2:B5), inside ROUND( , 2).', '0.36, so 36% of all sales.', ['SUM']),
    sheet('What is the running total after Malabon (row 4)?', SALES, '=SUM(B2:B4)', 'SUM from the first row to row 4.', '510: Cubao, Taguig and Malabon together.', ['SUM']),
    mc('You copy =SUM(B$2:B2) down to row 5. What does row 5 say?', ['=SUM(B$2:B5)', '=SUM(B$5:B5)', '=SUM(B$2:B2)'], 'The locked start stays, the end moves along.'),
  ], [rc('To lock a row when copying a formula, use...', ['$', '#', '&'])]),

  L('s2u2', 2, 'Formula lab 9: how spread out?', 7, [
    ex('More than the average', 'Look at the smallest and biggest value, the median and the middle half. Four short formulas tell you more than one average.', fx('=QUARTILE(B2:B6, 3)', 'Q3: three quarters of the values are at or below it')),
    sheet('What is the average wait?', WAITS, '=AVERAGE(B2:B6)', 'AVERAGE of the column.', '10 minutes. But four of the five waited less than that!', ['AVERAGE']),
    sheet('What is the median wait?', WAITS, '=MEDIAN(B2:B6)', 'MEDIAN of the column.', '7 minutes, a much better picture of a normal customer.', ['MEDIAN']),
    sheet('What is Q3, the value that three quarters stay at or below?', WAITS, '=QUARTILE(B2:B6,3)', 'QUARTILE(the range, 3).', '9 minutes. The 24 is clearly out on its own.', ['QUARTILE']),
  ], [rc('One huge value changes the average a lot, but hardly the...', ['Median', 'Sum', 'Maximum'])]),

  L('s2u3', 2, 'Formula lab 10: ranks and top values', 6, [
    ex('Who is first?', 'RANK tells you the place of a value. LARGE gives you the biggest, second biggest and so on. SMALL does the same from the bottom.', list(['=RANK(B2, B$2:B$5) → the place of B2', '=LARGE(B2:B5, 2) → the second biggest', '=SMALL(B2:B5, 1) → the smallest'], 'Three helpers')),
    sheet('Which place does Pasay (row 5) have?', SALES, '=RANK(B5,B2:B5)', 'RANK(the value, the whole range).', 'Third place, behind Cubao and Taguig.', ['RANK']),
    sheet('What is the second-biggest value?', SALES, '=LARGE(B2:B5,2)', 'LARGE(range, 2).', '180.', ['LARGE']),
    sheet('How far is the best branch ahead of the second best?', SALES, '=LARGE(B2:B5,1)-LARGE(B2:B5,2)', 'LARGE with 1, minus LARGE with 2.', '60.', ['LARGE']),
  ], [rc('=LARGE(B2:B9, 3) gives...', ['The third-biggest value', 'The 3 biggest values', 'The value in row 3'])]),

  L('s2u4', 2, 'Formula lab 11: look up in two directions', 7, [
    ex('Row and column at once', 'What does a large mocha cost? You need the row of Mocha and the column of Large. MATCH finds both positions, INDEX picks the cell where they meet.', fx('=INDEX(B2:C4, MATCH("Mocha",A2:A4,0), MATCH("Large",B1:C1,0))', '150')),
    sheet('In which position of A2:A4 is Tea?', MENU, '=MATCH("Tea",A2:A4,0)', 'MATCH(what, where, 0). The 0 means "exactly".', 'Position 3 in that list.', ['MATCH']),
    sheet('Use INDEX and MATCH twice: what does a Large Latte cost?', MENU, '=INDEX(B2:C4,MATCH("Latte",A2:A4,0),MATCH("Large",B1:C1,0))', 'Copy the example and change Mocha to Latte.', '130 pesos.', ['INDEX', 'MATCH']),
    mc('Why look up "Large" and not simply write column 2?', ['It still works when someone moves the columns', 'It is the only way to read the third column', 'It makes the formula much shorter to type'], 'Names are safer than positions.'),
  ], [rc('INDEX needs a table, a row number and a...', ['Column number', 'Color', 'Sheet name'])]),

  L('s2u5', 2, 'Formula lab 12: text surgery', 7, [
    ex('Take a code apart', 'Order codes often hide information: CUB-2026-0147 is branch, year and number. LEFT and RIGHT cut from the ends. MID cuts out of the middle: where to start and how many letters.', fx('=MID(A2, 5, 4)', '2026', 'Start at letter 5, take 4')),
    sheet('Get the branch code (the first 3 letters) from A2.', CODES, '=LEFT(A2,3)', 'LEFT(cell, 3).', 'CUB.', ['LEFT']),
    sheet('Get the year from A3.', CODES, '=MID(A3,5,4)', 'MID(cell, 5, 4).', '2026, still as text.', ['MID']),
    sheet('Get the order number of A2 as a real number, without the zero in front.', CODES, '=VALUE(RIGHT(A2,4))', 'RIGHT(A2, 4) gives "0147". Put VALUE( ) around it.', '147. VALUE turns text into a number.', ['VALUE', 'RIGHT']),
    mc('Some codes are longer, like CUBAO-2026-0147. What breaks?', ['LEFT and MID, they count from the start', 'RIGHT, because it counts from the end', 'VALUE, because it only reads short text'], 'Then search for the first dash with FIND instead of counting letters.'),
  ], [rc('=MID("ABCDEF", 3, 2) gives...', ['CD', 'BC', 'CDE'])]),

  L('s2u6', 2, 'Formula lab 13: checks that shout', 7, [
    ex('Let the sheet watch itself', 'Every evening the till should match the system. Do not compare by eye. Write one check, copy it down and only look at the rows that say "Check".', fx('=IF(ABS(B2-C2)>10, "Check", "OK")', 'A small difference is fine, a big one is not')),
    sheet('Write that check for Tuesday (row 3).', CLOSE, '=IF(ABS(B3-C3)>10,"Check","OK")', 'The same formula with B3 and C3.', '140 pesos are missing. Check!', ['IF', 'ABS']),
    sheet('On Thursday nobody filled in the till. Show "Missing" if B5 is empty, otherwise "OK".', CLOSE, '=IF(ISBLANK(B5),"Missing","OK")', 'IF(ISBLANK(B5), "Missing", "OK").', 'An empty cell is not a 0. Say so.', ['ISBLANK']),
    sheet('How many days have no till number? Count the empty cells in B2 to B5.', CLOSE, '=COUNTBLANK(B2:B5)', 'COUNTBLANK(the range).', '1. Put this at the top of the sheet, where everyone sees it.', ['COUNTBLANK']),
    mc('Why does the check use ABS?', ['Too much money in the till is odd as well', 'Without it, IF cannot compare two cells', 'It rounds the pesos to whole numbers'], '−140 and +140 both deserve a look.'),
  ], [rc('ABS(-140) gives...', ['140', '-140', '0'])]),

  L('s2u7', 2, 'Formula lab 14: the biggest one that...', 6, [
    ex('MAX with a condition', 'You know SUMIFS and COUNTIFS. MAXIFS, MINIFS and AVERAGEIFS work in the same way: first the numbers, then a range and what it must be.', fx('=MAXIFS(C2:C6, B2:B6, "Cubao")', 'The biggest order in Cubao')),
    sheet('What is the biggest order in Taguig?', ORDERS, '=MAXIFS(C2:C6,B2:B6,"Taguig")', 'MAXIFS(numbers, branch range, "Taguig").', '410, from Cleo.', ['MAXIFS']),
    sheet('What is the average order in Cubao?', ORDERS, '=AVERAGEIFS(C2:C6,B2:B6,"Cubao")', 'AVERAGEIFS(numbers, branch range, "Cubao").', '205 pesos: (320 + 90 + 205) ÷ 3.', ['AVERAGEIFS']),
    sheet('How many DIFFERENT customers ordered? Use COUNTUNIQUE.', ORDERS, '=COUNTUNIQUE(A2:A6)', 'COUNTUNIQUE(the names).', '4. Ana ordered twice. In Excel: =COUNTA(UNIQUE(A2:A6)).', ['COUNTUNIQUE']),
  ], [rc('The smallest value that meets a condition:', ['MINIFS', 'MAXIFS', 'SMALLIF'])]),

  L('s2u8', 2, 'Formula lab 15: averages with weights', 6, [
    ex('Not every row counts the same', 'A branch with 200 reviews should count more than one with 5. A weighted average does that: multiply each rating by its number of reviews, add up, and divide by all reviews.', fx('=SUMPRODUCT(B2:B4, C2:C4)/SUM(C2:C4)', 'Rating × reviews, divided by all reviews')),
    sheet('What is the plain average of the three ratings?', [['Branch', 'Rating', 'Reviews'], ['Cubao', 4, 200], ['Taguig', 4.5, 95], ['Malabon', 2, 5]], '=AVERAGE(B2:B4)', 'AVERAGE of column B.', '3.5. Five unhappy people in Malabon pull it down a lot.', ['AVERAGE']),
    sheet('Now the weighted average, rounded to 1 decimal.', [['Branch', 'Rating', 'Reviews'], ['Cubao', 4, 200], ['Taguig', 4.5, 95], ['Malabon', 2, 5]], '=ROUND(SUMPRODUCT(B2:B4,C2:C4)/SUM(C2:C4),1)', 'SUMPRODUCT(ratings, reviews) divided by SUM(reviews), inside ROUND( , 1).', '4.1. This is what the average customer said.', ['SUMPRODUCT']),
    mc('When do you need a weighted average?', ['When the groups have different sizes', 'When there are more than ten rows', 'When all of the values are the same'], 'An average of averages is only fair if the groups are equally big.'),
  ], [rc('A weighted average uses SUMPRODUCT divided by...', ['SUM of the weights', 'COUNT', 'MAX'])]),

  L('s2u9', 2, 'Formula lab 16: boxes and leftovers', 5, [
    ex('INT and MOD', 'You have 100 cups and a box holds 12. INT drops the decimals: 8 full boxes. MOD gives the rest: 4 cups are left. Good for boxes, shifts and hours with minutes.', fx('=MOD(100, 12)', '4', 'What is left after full boxes')),
    sheet('An order has 250 cups, 24 fit in a box. How many FULL boxes is that?', [['What', 'Count'], ['Cups', 250], ['Per box', 24]], '=INT(B2/B3)', 'INT(cups divided by box size).', '10 full boxes.', ['INT']),
    sheet('And how many cups are left over?', [['What', 'Count'], ['Cups', 250], ['Per box', 24]], '=MOD(B2,B3)', 'MOD(cups, box size).', '10 cups, so you need an 11th box.', ['MOD']),
    sheet('A trip took 135 minutes. How many minutes are left after the full hours?', [['What', 'Value'], ['Minutes', 135]], '=MOD(B2,60)', 'MOD(minutes, 60).', '15, so 2 hours and 15 minutes.', ['MOD']),
  ], [rc('=MOD(10, 3) gives...', ['1', '3', '3.33'])]),
];
