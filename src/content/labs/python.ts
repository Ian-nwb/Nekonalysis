import { bl, ex, L, list, match, mc, ord, py, pyx, rc, reflect, sort, spot, tf } from '../build';

// Python Lab: from the first print() to a finished analysis, always the same way. See a program and what it prints,
// answer one question about it, complete a program, then write one alone.

const N = 21;
const PD = 'import pandas as pd';
const COFFEE = 'df = pd.read_csv("coffee.csv")';
const ORDERS = 'df = pd.read_csv("orders.csv")';

export const pythonLab = [
  L('py1', N, 'Your first program', 5, [
    ex('A program is a list of lines', 'Python runs your lines from top to bottom. A name keeps a value, and print shows it. You can run it here, on your phone, as often as you like.', pyx(['cups = 12', 'price = 120', 'print(cups * price)'])),
    mc('What does the = do in cups = 12?', ['It gives the value 12 the name cups', 'It checks if cups is 12', 'It prints 12'], 'One = stores something. To compare you will use two: ==.'),
    py('A tea costs 80 and you sold 9. Print the revenue.', ['cups = 9', 'price = 80', 'print(cups * price)'], 'Multiply the two names inside print( ).', 'Use names, not bare numbers. In a month you will still know what 80 means.', { from: 2 }),
    py('Now alone: make a name visitors with the value 250 and a name buyers with 40. Print visitors minus buyers.', ['visitors = 250', 'buyers = 40', 'print(visitors - buyers)'], 'Two lines with =, then one print.', 'That is a whole program: two facts and one answer.'),
  ], [rc('What does print() do?', ['It shows a value', 'It saves a file', 'It deletes a name']), rc('x = 5 means...', ['Store 5 under the name x', 'Is x equal to 5?', 'Print 5'])]),

  L('py2', N, 'Do the math', 5, [
    ex('The signs you need', 'Plus, minus, * for times and / for divided by. round(number, 2) keeps two decimals. Brackets first, just like at school.', pyx(['print(10 / 4)', 'print(round(10 / 3, 2))', 'print((80 + 20) * 2)'])),
    mc('What does 100 * 3 / 12 give?', ['25.0', '4', '300'], 'A division always gives a number with a decimal point in Python.'),
    py('40 of 250 visitors bought something. Print the rate in percent.', ['visitors = 250', 'buyers = 40', 'print(buyers / visitors * 100)'], 'Part divided by whole, times 100.', 'The same rate you know from Sheets, in one line.', { from: 2 }),
    py('Sales went from 80000 to 92000. Print the growth in percent, rounded to 1 decimal.', ['old = 80000', 'new = 92000', 'print(round((new - old) / old * 100, 1))'], 'New minus old in brackets, divided by old, times 100, inside round.', 'Brackets matter here. Without them Python divides old by old first.', { use: ['round('] }),
  ], [rc('round(3.14159, 2) gives...', ['3.14', '3', '3.142'])]),

  L('py3', N, 'Say it in a sentence', 5, [
    ex('f-strings', 'Put an f before the quotes, and names inside curly brackets. After a colon you can say how a number should look: :, puts commas in, :.1f keeps one decimal, :.0% makes a percentage.', pyx(['name = "Taguig"', 'sales = 1234567.891', 'share = 0.256', 'print(f"{name} sold {sales:,.0f}")', 'print(f"That is {share:.1%} of all")'])),
    match('What does each one show for 1234.5?', [['{x:,.0f}', '1,234'], ['{x:.2f}', '1234.50'], ['{x:,.1f}', '1,234.5']], 'The comma is for thousands, the number before f is for decimals.'),
    py('Print: Meng sold 42 cups', ['name = "Meng"', 'cups = 42', 'print(f"{name} sold {cups} cups")'], 'Start with f" and put the names in curly brackets.', 'Your output can go straight into a message now.', { from: 2, use: ['{'] }),
    py('Print: Revenue: 48,250 (up 12.5%)', ['revenue = 48250', 'growth = 0.125', 'print(f"Revenue: {revenue:,} (up {growth:.1%})")'], '{revenue:,} adds the comma. {growth:.1%} turns 0.125 into 12.5%.', 'The % format multiplies by 100 for you.', { from: 2, use: ['{'] }),
  ], [rc('f"{0.256:.0%}" shows...', ['26%', '0.256%', '25.6'])]),

  L('py4', N, 'Many values: lists', 5, [
    ex('One name for a whole week', 'A list holds values in square brackets. len counts them, sum adds them, min and max find the edges. Positions start at 0, and -1 is the last one.', pyx(['sales = [120, 90, 150, 200, 170]', 'print(len(sales), sum(sales), max(sales))', 'print(sales[0], sales[-1])', 'print(sales[1:3])'])),
    mc('What is sales[1] in this list?', ['90', '120', '150'], 'Counting starts at 0, so 1 is the second value.'),
    py('Print the average of the list.', ['sales = [120, 90, 150, 200, 170]', 'print(sum(sales) / len(sales))'], 'The sum divided by the length.', 'This works for 5 values and for 5 million.', { from: 1 }),
    py('Add 210 to the list with append, then print the list sorted from high to low.', ['sales = [120, 90, 150, 200, 170]', 'sales.append(210)', 'print(sorted(sales, reverse=True))'], 'sales.append(210) on its own line. Then sorted(sales, reverse=True).', 'sorted gives you a new list. The old one stays as it was.', { from: 1, use: ['append', 'sorted'] }),
  ], [rc('The first value of a list x is...', ['x[0]', 'x[1]', 'x.first'])]),

  L('py5', N, 'Do it for each one: for', 6, [
    ex('A loop', 'for takes the values one after another. The lines that belong to the loop are moved in by four spaces. The box here does that for you when you press Enter.', pyx(['total = 0', 'for cups in [3, 5, 2]:', '    total = total + cups', '    print(cups, total)', 'print("Done:", total)'])),
    mc('Why is "Done" printed only once?', ['That line is not moved in, so it is outside the loop', 'print works only once', 'The list has one value'], 'The spaces at the start decide what belongs to the loop.'),
    py('Print each city in capitals, one per line.', ['cities = ["taguig", "makati", "pasay"]', 'for city in cities:', '    print(city.upper())'], 'for city in cities: and then, moved in, print(city.upper()).', 'You wrote one line, and Python did it three times.', { from: 1, use: ['for '] }),
    py('zip walks through two lists together. Print each drink with its revenue, like: Latte 360', ['drinks = ["Latte", "Tea"]', 'cups = [3, 4]', 'prices = [120, 80]', 'for d, c, p in zip(drinks, cups, prices):', '    print(d, c * p)'], 'for d, c, p in zip(drinks, cups, prices): then print the drink and c * p.', 'This is what a table does inside. Soon pandas will do it for you.', { from: 3, use: ['zip('] }),
  ], [rc('Which lines belong to a for loop?', ['The ones moved in below it', 'All lines of the program', 'Only the next print'])]),

  L('py6', N, 'Decide with if', 6, [
    ex('Two ways to go', 'if checks something. If it is true, the lines below run. elif is the next check, else catches the rest. Compare with ==, !=, >, <, >= and <=.', pyx(['for x in [320, 95, 180]:', '    if x >= 300:', '        print(x, "great")', '    elif x >= 150:', '        print(x, "good")', '    else:', '        print(x, "quiet")'])),
    spot('This should check if the city is Pasay. Tap what is wrong.', ['if', 'city', '=', '"Pasay":'], 2, '==', 'One = stores a value. Two == compare.'),
    py('Count the orders of 500 or more, and print the count.', ['orders = [450, 1200, 300, 800, 950]', 'big = 0', 'for o in orders:', '    if o >= 500:', '        big += 1', 'print(big)'], 'Inside the loop: if o >= 500: and then big += 1. Print big at the end, not moved in.', 'big += 1 is short for big = big + 1. You just wrote COUNTIF.', { from: 3, use: ['if '] }),
    py('Add up only the paid orders, and print the total.', ['orders = [("paid", 450), ("refunded", 300), ("paid", 800)]', 'total = 0', 'for status, amount in orders:', '    if status == "paid":', '        total += amount', 'print(total)'], 'Each item has two parts: for status, amount in orders:', 'And this one is SUMIF. A loop, a question and a total.', { from: 2, use: ['for ', '=='] }),
  ], [rc('How do you check if a equals b?', ['a == b', 'a = b', 'a equals b'])]),

  L('py7', N, 'Look it up: dictionaries', 6, [
    ex('A name and its value', 'A dictionary keeps pairs in curly brackets. You ask for a value by its key, like in a real dictionary. .get gives a plan B when the key is missing.', pyx(['prices = {"Latte": 120, "Tea": 80}', 'print(prices["Latte"])', 'print(prices.get("Mocha", "not on the menu"))', 'prices["Mocha"] = 145', 'print(prices)'])),
    mc('What happens with prices["Cake"] when there is no Cake?', ['A KeyError', 'It prints 0', 'It adds Cake'], 'Python stops and tells you the key is missing. Use .get when that can happen.'),
    py('Count how often each drink was sold, and print the dictionary.', ['sold = ["Latte", "Tea", "Latte", "Mocha", "Latte"]', 'counts = {}', 'for d in sold:', '    counts[d] = counts.get(d, 0) + 1', 'print(counts)'], 'Take the old count with .get(d, 0) and add 1.', 'This is GROUP BY and COUNT, by hand. Now you know what they do inside.', { from: 3, use: ['.get('] }),
    py('Print each drink and its price like: Latte: 120. Use .items() to get both.', ['prices = {"Latte": 120, "Tea": 80, "Mocha": 145}', 'for name, price in prices.items():', '    print(f"{name}: {price}")'], 'for name, price in prices.items():', 'Key and value together: a tiny table.', { from: 1, use: ['.items()'] }),
  ], [rc('How do you read a value from the dictionary d?', ['d["key"]', 'd(key)', 'd.key[0]'])]),

  L('py8', N, 'Your own functions', 6, [
    ex('Write it once', 'def gives a piece of code a name. It takes values in and gives one back with return. Then you can use it everywhere.', pyx(['def growth(old, new):', '    return round((new - old) / old * 100, 1)', '', 'print(growth(80, 92))', 'print(growth(50, 40))'])),
    ord('Put the function together.', ['def vat(price):', '    tax = price * 0.12', '    return price + tax', 'print(vat(100))'], 'Name first, work inside, return at the end. Then use it.'),
    py('Write a function rate(part, whole) that gives back the percentage, rounded to 1 decimal. Then print rate(37, 1250).', ['def rate(part, whole):', '    return round(part / whole * 100, 1)', '', 'print(rate(37, 1250))'], 'Start with def rate(part, whole): and return the rounded result.', 'Every report that uses rate() now rounds the same way.', { use: ['def rate', 'return'] }),
    py('A whole of 0 would stop the program. Make rate give back 0 in that case, then print rate(5, 0) and rate(5, 20).', ['def rate(part, whole):', '    if whole == 0:', '        return 0', '    return round(part / whole * 100, 1)', '', 'print(rate(5, 0))', 'print(rate(5, 20))'], 'First check: if whole == 0: return 0. After that the normal return.', 'Dividing by zero is the most common crash in a report. Now yours is safe.', { from: 1, use: ['if '] }),
  ], [rc('What does return do?', ['It gives the result back', 'It prints the result', 'It starts the program again'])]),

  L('py9', N, 'A loop in one line', 5, [
    ex('List comprehensions', 'Take a list, do something to each value, get a new list. Read it from the middle: for each x in the list, give me this. An if at the end filters.', pyx(['prices = [120, 80, 145]', 'print([p * 2 for p in prices])', 'print([p for p in prices if p > 100])'])),
    mc('What does [len(w) for w in ["cat", "mochi"]] give?', ['[3, 5]', '[2]', '["cat", "mochi"]'], 'For each word, its length.'),
    py('Make a new list with every price plus 12% tax, rounded to whole numbers, and print it.', ['prices = [120, 80, 145]', 'print([round(p * 1.12) for p in prices])'], '[round(p * 1.12) for p in prices]', 'Four lines of loop in one line, and still easy to read.', { from: 1, use: [' for '] }),
    py('Clean the names: remove the spaces around them and capitalize each word. Print the new list.', ['names = [" ana cruz", "BEN REYES ", "cleo tan"]', 'print([n.strip().title() for n in names])'], 'n.strip() removes the spaces, .title() fixes the capitals. You can chain them.', 'TRIM and PROPER, for a whole list at once.', { from: 1, use: ['strip', 'title'] }),
  ], [rc('[x for x in nums if x > 0] gives...', ['Only the positive numbers', 'The sum', 'True or False'])]),

  L('py10', N, 'When it breaks', 6, [
    ex('Read the last line first', 'An error is a message, not a grade. It tells you the kind of problem and the line. Fix that line and run again.', list(['NameError: you used a name that does not exist (a typo?)', 'SyntaxError: something is missing, like a bracket or a colon', 'TypeError: you mixed text and numbers', 'KeyError: this column or key is not there'])),
    match('Which error do you get?', [['print(totl) when it is called total', 'NameError'], ['"5" + 5', 'TypeError'], ['prices["Cake"] without a Cake', 'KeyError'], ['if x > 5 without the colon', 'SyntaxError']], 'The name of the error already tells you half of the fix.'),
    py('The amount came as text, so the program stops. Turn it into a number with int( ) and print the total 1050.', ['amount = "850"', 'shipping = 200', 'print(int(amount) + shipping)'], 'int("850") is the number 850.', 'Numbers from files are often text. int() and float() turn them around.', { from: 2, use: ['int('] }),
    py('One value cannot become a number. Use try and except to skip it, and print the sum of the rest.', ['values = ["120", "n/a", "80"]', 'total = 0', 'for v in values:', '    try:', '        total += int(v)', '    except ValueError:', '        print("skipped:", v)', 'print(total)'], 'try: total += int(v), then except ValueError: print("skipped:", v). Print the total at the end.', 'Say what you skipped. A quiet skip is a hidden mistake.', { from: 3, use: ['try', 'except'] }),
  ], [rc('NameError usually means...', ['A typo in a name', 'A missing file', 'Too many rows'])]),

  L('py11', N, 'Open your first table', 6, [
    ex('pandas', 'pandas is the tool for tables in Python. A table is called a DataFrame, and people name it df. read_csv opens a file, head shows the first rows, shape says how many rows and columns.', pyx([PD, '', COFFEE, 'print(df.head(3))', 'print(df.shape)'])),
    mc('shape gives (14, 5). What is the 14?', ['The number of rows', 'The number of columns', 'The number of files'], 'Rows first, then columns.'),
    py('Open orders.csv, print the first 4 rows, and then the shape.', [PD, '', ORDERS, 'print(df.head(4))', 'print(df.shape)'], 'df.head(4) and df.shape. Shape has no brackets.', 'These two lines are the start of every analysis.', { from: 3 }),
    py('How many different customers are in orders.csv, and what is the total amount? Print the first number, then the second.', [PD, '', ORDERS, 'print(df["customer"].nunique())', 'print(df["amount"].sum())'], 'A column is df["customer"]. Then .nunique() for the first, .sum() for the second.', 'One column, one question. That is how it always goes in pandas.', { from: 1, use: ['nunique', 'sum'] }),
  ], [rc('df.head() shows...', ['The first rows', 'The column names only', 'The biggest values']), rc('How do you take one column?', ['df["amount"]', 'df(amount)', 'df.column(amount)'])]),

  L('py12', N, 'Keep only the rows you need', 6, [
    ex('A filter is a question for every row', 'df["amount"] > 900 gives True or False for each row. Put it inside df[ ] and only the True rows stay.', pyx([PD, '', ORDERS, 'big = df[df["amount"] > 900]', 'print(big[["order_id", "customer", "amount"]])'])),
    mc('Why are there two pairs of brackets in big[["order_id", "amount"]]?', ['The inner one is a list of columns', 'To print twice', 'It is a typo'], 'One name gives a column. A list of names gives a smaller table.'),
    py('Show the orders from Taguig, only the columns customer and amount.', [PD, '', ORDERS, 'taguig = df[df["city"] == "Taguig"]', 'print(taguig[["customer", "amount"]])'], 'Filter with == first, then pick the two columns with double brackets.', 'WHERE and SELECT, in pandas.', { from: 3, use: ['=='] }),
    py('How many refunded orders are there? Print only the number.', [PD, '', ORDERS, 'print(len(df[df["status"] == "refunded"]))'], 'len( ) counts the rows of a table.', 'Also possible: (df["status"] == "refunded").sum(), because True counts as 1.', { from: 3 }),
  ], [rc('df[df["city"] == "Pasay"] gives...', ['The rows from Pasay', 'The word Pasay', 'True or False'])]),

  L('py13', N, 'Two conditions together', 6, [
    ex('& and |, with brackets', 'Use & for "both" and | for "one of them". Each condition needs its own round brackets, or pandas gets confused. ~ turns a condition around.', pyx([PD, '', ORDERS, 'x = df[(df["city"] == "Makati") & (df["amount"] >= 900)]', 'print(x[["order_id", "amount"]])'])),
    spot('This filter gives an error. Tap what is wrong.', ['df[(df["city"] == "Taguig")', 'and', '(df["amount"] > 500)]'], 1, '&', 'For columns you need & and |. The words "and" and "or" only work for single values.'),
    py('Print the total amount of paid orders from Taguig.', [PD, '', ORDERS, 'x = df[(df["city"] == "Taguig") & (df["status"] == "paid")]', 'print(x["amount"].sum())'], 'Two conditions, each in brackets, with & in between. Then .sum() of the amount.', 'SUMIFS with two rules, again. The idea travels from tool to tool.', { from: 3, use: ['&'] }),
    py('Use isin to keep the orders from Pasay or Makati. Print how many there are.', [PD, '', ORDERS, 'x = df[df["city"].isin(["Pasay", "Makati"])]', 'print(len(x))'], 'df["city"].isin(["Pasay", "Makati"])', 'isin is like IN in SQL. Much shorter than many |.', { from: 3, use: ['isin'] }),
  ], [rc('In a pandas filter, "both must be true" is written with...', ['&', 'and', '+'])]),

  L('py14', N, 'Make a new column', 6, [
    ex('Math on whole columns', 'You do not need a loop. Multiply two columns and pandas does it for every row.', pyx([PD, '', COFFEE, 'df["revenue"] = df["cups"] * df["price"]', 'print(df[["drink", "cups", "price", "revenue"]].head(3))'])),
    mc('Where does df["revenue"] = ... put the result?', ['In a new column of the table', 'In a new file', 'Nowhere, it only prints'], 'The file on disk stays as it is. Only your table in memory has the new column.'),
    py('Add a column revenue, and print the total revenue of the week.', [PD, '', COFFEE, 'df["revenue"] = df["cups"] * df["price"]', 'print(df["revenue"].sum())'], 'First make the column, then sum it.', 'This is SUMPRODUCT, in two easy steps.', { from: 3 }),
    py('Add a column size_label that says "big" when cups is 4 or more, and "small" otherwise. Use np.where. Print the counts of each label.', [PD, 'import numpy as np', '', COFFEE, 'df["size_label"] = np.where(df["cups"] >= 4, "big", "small")', 'print(df["size_label"].value_counts())'], 'np.where(condition, "big", "small") works like IF.', 'IF for a whole column. value_counts then counts each label.', { from: 4, use: ['np.where'] }),
  ], [rc('np.where(test, a, b) works like...', ['IF in a sheet', 'XLOOKUP', 'A chart'])]),

  L('py15', N, 'Sort, and take the top', 5, [
    ex('sort_values', 'sort_values needs the column. ascending=False puts the biggest first. head after it gives you a top list.', pyx([PD, '', ORDERS, 'top = df.sort_values("amount", ascending=False).head(3)', 'print(top[["customer", "amount"]])'])),
    mc('The numbers on the left are now 9, 7, 1. Why?', ['They are the old row numbers', 'They are ranks', 'The table is broken'], 'Rows keep their labels when you sort. reset_index(drop=True) gives fresh numbers.'),
    py('Print the 3 smallest orders: customer and amount.', [PD, '', ORDERS, 'low = df.sort_values("amount").head(3)', 'print(low[["customer", "amount"]])'], 'Without ascending=False the smallest comes first.', 'Look at both ends of your data. Strange things live there.', { from: 3 }),
    py('Sort by city from A to Z, and inside each city by amount from high to low. Print city, customer and amount without the row numbers.', [PD, '', ORDERS, 'x = df.sort_values(["city", "amount"], ascending=[True, False])', 'print(x[["city", "customer", "amount"]].to_string(index=False))'], 'Give two lists: the columns, and True or False for each.', 'to_string(index=False) hides the row numbers. Nice for a message.', { from: 3 }),
  ], [rc('Biggest first in pandas:', ['ascending=False', 'reverse', 'top=True'])]),

  L('py16', N, 'groupby, the workhorse', 6, [
    ex('Split, pick, add up', 'groupby makes a group for each value. Then say which column you want and what to do with it.', pyx([PD, '', ORDERS, 'print(df.groupby("city")["amount"].sum())'])),
    ord('Read this line from left to right: df.groupby("city")["amount"].sum()', ['Take the table', 'Make a group per city', 'Pick the amount', 'Add it up'], 'It reads like the sentence: total amount per city.'),
    py('Which drink brings in the most? Print the revenue per drink, biggest first.', [PD, '', COFFEE, 'df["revenue"] = df["cups"] * df["price"]', 'print(df.groupby("drink")["revenue"].sum().sort_values(ascending=False))'], 'groupby("drink")["revenue"].sum() and then sort_values(ascending=False).', 'GROUP BY with ORDER BY. The most used line in all of pandas.', { from: 4, use: ['groupby'] }),
    py('Print the average amount per status, rounded to 1 decimal.', [PD, '', ORDERS, 'print(df.groupby("status")["amount"].mean().round(1))'], 'mean() instead of sum(), then .round(1).', 'Refunded orders are smaller here. Interesting, but there are only two of them.', { from: 3, use: ['groupby', 'mean'] }),
  ], [rc('df.groupby("city")["amount"].mean() gives...', ['The average amount per city', 'One average for all', 'The number of cities'])]),

  L('py17', N, 'Several answers per group', 6, [
    ex('agg with names', 'agg gives you more than one number per group. Write new_name=("column", "what to do"). Your columns get good names right away.', pyx([PD, '', ORDERS, 'r = df.groupby("city").agg(', '    orders=("order_id", "count"),', '    total=("amount", "sum"),', '    biggest=("amount", "max"),', ')', 'print(r)'])),
    bl('To count different customers per city: people=("customer", "___")', ['nunique', 'count', 'sum'], 'nunique counts each customer once. count counts the rows.'),
    py('Per drink: cups as the sum of cups, and days as the number of rows. Print the table.', [PD, '', COFFEE, 'r = df.groupby("drink").agg(cups=("cups", "sum"), days=("day", "count"))', 'print(r)'], 'agg(cups=("cups", "sum"), days=("day", "count"))', 'A total without a count can fool you. Always show both.', { from: 3, use: ['agg('] }),
    py('Per customer: orders (count) and spent (sum of amount), biggest spender first. Use reset_index at the end, so customer is a normal column.', [PD, '', ORDERS, 'r = df.groupby("customer").agg(orders=("order_id", "count"), spent=("amount", "sum"))', 'r = r.sort_values("spent", ascending=False).reset_index()', 'print(r)'], 'First agg, then sort_values("spent", ascending=False), then reset_index().', 'reset_index brings the group name back as a column. You need that before a merge.', { from: 3, use: ['reset_index'] }),
  ], [rc('After groupby, the group name sits in the index. How do you get it back as a column?', ['reset_index()', 'sort_index()', 'drop()'])]),

  L('py18', N, 'Counts and shares', 5, [
    ex('value_counts', 'How often does each value appear? With normalize=True you get shares instead of counts.', pyx([PD, '', ORDERS, 'print(df["city"].value_counts())', 'print(df["status"].value_counts(normalize=True).round(2))'])),
    mc('Which question does normalize=True answer?', ['What part of the whole is it?', 'How many are there?', 'Which one is first in the alphabet?'], 'Shares are easier to compare when groups have different sizes.'),
    py('Print how often each size was sold in coffee.csv (count the rows).', [PD, '', COFFEE, 'print(df["size"].value_counts())'], 'One column and .value_counts().', 'The first thing to run on every text column. Typos show up here, too.', { from: 3, use: ['value_counts'] }),
    py('Print each city\'s share of the total amount in percent, 1 decimal, biggest first.', [PD, '', ORDERS, 'by_city = df.groupby("city")["amount"].sum()', 'share = by_city / by_city.sum() * 100', 'print(share.round(1).sort_values(ascending=False))'], 'Divide the totals per city by their own sum, times 100.', 'Counting rows and adding up money can give different winners.', { from: 4 }),
  ], [rc('value_counts() is best for...', ['How often each value appears', 'The average', 'Joining tables'])]),

  L('py19', N, 'Dates are more than text', 7, [
    ex('parse_dates', 'A date from a file is only text. Tell read_csv which column is a date, and you can ask for its month, its weekday, or the days between two dates.', pyx([PD, '', 'df = pd.read_csv("orders.csv", parse_dates=["date"])', 'df["month"] = df["date"].dt.month', 'print(df.groupby("month")["amount"].sum())', 'print(df["date"].dt.day_name().head(3))'])),
    mc('What does .dt.month need?', ['A real date column', 'A text column', 'A number'], 'On text you get an error. Use parse_dates or pd.to_datetime first.'),
    py('Make a column m like 2026-01 with strftime("%Y-%m"), and print the number of orders per m.', [PD, '', 'df = pd.read_csv("orders.csv", parse_dates=["date"])', 'df["m"] = df["date"].dt.strftime("%Y-%m")', 'print(df.groupby("m")["order_id"].count())'], 'df["date"].dt.strftime("%Y-%m")', 'Year and month together. Otherwise January 2026 and January 2027 would be one month.', { from: 3, use: ['strftime'] }),
    py('How many days are between the first and the last order? Print the number.', [PD, '', 'df = pd.read_csv("orders.csv", parse_dates=["date"])', 'print((df["date"].max() - df["date"].min()).days)'], 'max minus min, in brackets, then .days.', 'A date minus a date gives a length of time.', { from: 3, use: ['.days'] }),
  ], [rc('Which one turns text into dates?', ['pd.to_datetime()', 'df.sort_values()', 'str.upper()'])]),

  L('py20', N, 'Clean the text', 6, [
    ex('.str for whole columns', 'Everything you can do with one text, you can do with a column: write .str first.', pyx([PD, '', 'df = pd.read_csv("signups.csv")', 'print(df["city"].tolist())', 'df["city"] = df["city"].str.strip().str.title()', 'print(df["city"].tolist())'])),
    tf('True or false?', [['Each step needs its own .str', true], ['strip removes spaces inside the word', false], ['nan means the value is missing', true]], 'strip only cleans the two ends.'),
    py('Clean the names in signups.csv: no spaces around, a capital for each word. Print them as a list.', [PD, '', 'df = pd.read_csv("signups.csv")', 'df["name"] = df["name"].str.strip().str.title()', 'print(df["name"].tolist())'], '.str.strip().str.title(), and store it back in df["name"].', 'Now two rows show the same person. You could not see that before.', { from: 3, use: ['.str.'] }),
    py('How many names contain "cruz", in any spelling? Use str.lower and str.contains, and print the number.', [PD, '', 'df = pd.read_csv("signups.csv")', 'print(df["name"].str.lower().str.contains("cruz").sum())'], 'Make it lower case, check contains("cruz"), and sum the True values.', 'True counts as 1. So sum() of a question is always a count.', { from: 3, use: ['contains'] }),
  ], [rc('df["x"].str.strip() removes...', ['Spaces at the start and the end', 'All letters', 'Empty rows'])]),

  L('py21', N, 'Numbers dressed as text', 6, [
    ex('A comma is enough', 'The column spent has 1,200 with a comma and the word "free", so pandas keeps it all as text. Remove the comma, then use to_numeric. errors="coerce" turns what cannot be a number into NaN, which means missing.', pyx([PD, '', 'df = pd.read_csv("signups.csv")', 'df["spent"] = df["spent"].str.replace(",", "")', 'df["spent"] = pd.to_numeric(df["spent"], errors="coerce")', 'print(df["spent"])'])),
    mc('What does errors="coerce" do with "free"?', ['It becomes NaN', 'It becomes 0', 'The program stops'], 'Missing is more honest than 0. Look at those rows and decide.'),
    py('Clean spent the same way, and print the total and then the number of missing values.', [PD, '', 'df = pd.read_csv("signups.csv")', 'df["spent"] = pd.to_numeric(df["spent"].str.replace(",", ""), errors="coerce")', 'print(df["spent"].sum())', 'print(df["spent"].isna().sum())'], 'Two prints: .sum() and .isna().sum().', 'Always report both: the total, and how many values are not in it.', { from: 3, use: ['to_numeric', 'isna'] }),
    sort('What should you do with it?', ['Turn into a number', 'Leave as text'], [['"1,200"', 0], ['"P350"', 0], ['A phone number', 1], ['A postal code', 1]], 'If you will never add it up, it is not a number, even if it looks like one.'),
  ], [rc('pd.to_numeric(x, errors="coerce") turns bad values into...', ['NaN', '0', 'An error'])]),

  L('py22', N, 'What to do with empty cells', 6, [
    ex('Count, then decide', 'isna().sum() counts the gaps in every column. Then you have three choices: drop the rows, fill them, or leave them and say so.', pyx([PD, '', 'df = pd.read_csv("signups.csv")', 'print(df.isna().sum())', 'print(len(df), len(df.dropna(subset=["city"])))'])),
    mc('A customer has no city. You need the total revenue. What do you do?', ['Keep the row, the money is real', 'Drop the row', 'Write Taguig'], 'Only drop a row when the missing value is needed for your question.'),
    py('Fill the missing cities with "Unknown" and print value_counts of the clean city column.', [PD, '', 'df = pd.read_csv("signups.csv")', 'df["city"] = df["city"].str.strip().str.title().fillna("Unknown")', 'print(df["city"].value_counts())'], 'Clean first, then .fillna("Unknown").', 'Unknown is a group of its own now, and everybody can see its size.', { from: 3, use: ['fillna'] }),
    py('Three values, one missing. Fill the gap with the median of the others and print the list.', [PD, '', 's = pd.Series([10, None, 30])', 's = s.fillna(s.median())', 'print(s.tolist())'], 's.fillna(s.median())', 'The median is a safe guess, but it is still a guess. Write it down in your notes.', { from: 3, use: ['median'] }),
  ], [rc('df.isna().sum() shows...', ['The missing values per column', 'The total of each column', 'The empty columns only'])]),

  L('py23', N, 'The same row twice', 5, [
    ex('duplicated and drop_duplicates', 'duplicated marks every row that already appeared above. Clean the text first, or " ana cruz " and "ana cruz" count as two people.', pyx([PD, '', 'df = pd.read_csv("signups.csv")', 'print(df.duplicated().sum())', 'df["name"] = df["name"].str.strip().str.title()', 'df["city"] = df["city"].str.strip().str.title()', 'print(df.duplicated().sum())'])),
    mc('Before cleaning there were 0 duplicates, after it 1. Why?', ['Different spelling hid it', 'Cleaning added a row', 'pandas made a mistake'], 'Clean first, then look for duplicates. Always in this order.'),
    py('One row per customer: print customer and city from orders.csv, each customer once.', [PD, '', ORDERS, 'x = df.drop_duplicates(subset=["customer"])', 'print(x[["customer", "city"]])'], 'drop_duplicates(subset=["customer"]) keeps the first row of each.', 'subset says which columns decide what "the same" is.', { from: 3, use: ['drop_duplicates'] }),
    py('Keep the latest order of each customer: sort by date, then keep="last". Print customer and date.', [PD, '', ORDERS, 'x = df.sort_values("date").drop_duplicates(subset=["customer"], keep="last")', 'print(x[["customer", "date"]])'], 'sort_values("date") and drop_duplicates(subset=["customer"], keep="last")', 'This is ROW_NUMBER = 1 from the SQL Lab, the pandas way.', { from: 3, use: ['keep='] }),
  ], [rc('Before you look for duplicates, you should...', ['Clean the text', 'Sort by price', 'Delete empty columns'])]),

  L('py24', N, 'Put two tables together', 7, [
    ex('merge is JOIN', 'on says which column connects them. how="left" keeps every row of the first table, even when nothing fits.', pyx([PD, '', 'orders = pd.read_csv("orders.csv")', 'customers = pd.read_csv("customers.csv")', 'df = orders.merge(customers, on="customer", how="left")', 'print(df[["customer", "amount", "plan"]].head(7))'])),
    mc('Ella has NaN as her plan. What does it mean?', ['She is not in the customers file', 'She has no orders', 'Her plan is 0'], 'A left join keeps her order and leaves the rest empty.'),
    py('Merge the two files with how="left", and print the total amount per plan.', [PD, '', 'orders = pd.read_csv("orders.csv")', 'customers = pd.read_csv("customers.csv")', 'df = orders.merge(customers, on="customer", how="left")', 'print(df.groupby("plan")["amount"].sum())'], 'Merge first, then group by plan.', 'Careful: groupby leaves out Ella, because her plan is missing. The two totals do not add up to everything.', { from: 4, use: ['merge('] }),
    py('Check your merge: print the number of rows before and after, on one line.', [PD, '', 'orders = pd.read_csv("orders.csv")', 'customers = pd.read_csv("customers.csv")', 'df = orders.merge(customers, on="customer", how="left")', 'print(len(orders), len(df))'], 'len(orders) and len(df) in one print.', 'The same number twice is good news. More rows after a left merge mean a customer is in the second file twice.', { from: 4, use: ['len('] }),
  ], [rc('how="left" keeps...', ['All rows of the first table', 'Only rows that match', 'All rows of the second table'])]),

  L('py25', N, 'Who is missing?', 6, [
    ex('indicator tells you', 'With how="outer" you keep everybody from both sides. indicator=True adds a column that says where each row was found.', pyx([PD, '', 'a = pd.DataFrame({"name": ["Ana", "Ben"], "x": [1, 2]})', 'b = pd.DataFrame({"name": ["Ben", "Cleo"], "y": [3, 4]})', 'print(a.merge(b, on="name", how="outer", indicator=True))'])),
    match('What does each label mean?', [['both', 'In both tables'], ['left_only', 'Only in the first table'], ['right_only', 'Only in the second table']], 'Left is the table before .merge, right is the one inside.'),
    py('Which customers have never ordered? Start from customers, merge orders with how="left" and indicator=True, and print the names with left_only as a list.', [PD, '', 'orders = pd.read_csv("orders.csv")', 'customers = pd.read_csv("customers.csv")', 'm = customers.merge(orders, on="customer", how="left", indicator=True)', 'print(m[m["_merge"] == "left_only"]["customer"].tolist())'], 'The new column is called "_merge".', 'The LEFT JOIN with IS NULL, in pandas. One name today, a mailing list tomorrow.', { from: 4, use: ['indicator'] }),
    py('A faster way for one column: print the customers in orders.csv who are not in customers.csv, using ~ and isin. Print each name once.', [PD, '', 'orders = pd.read_csv("orders.csv")', 'customers = pd.read_csv("customers.csv")', 'x = orders[~orders["customer"].isin(customers["customer"])]', 'print(x["customer"].unique().tolist())'], '~ means "not". Filter orders, then .unique().tolist().', 'She bought something, but nobody wrote her into the customer list. A data problem worth reporting.', { from: 4, use: ['~', 'isin'] }),
  ], [rc('Which merge option shows where a row came from?', ['indicator=True', 'how="left"', 'suffixes'])]),

  L('py26', N, 'A pivot table in one line', 6, [
    ex('pivot_table', 'You know it from Sheets: rows, columns, values, and what to do with them. fill_value=0 puts 0 where nothing was sold.', pyx([PD, '', COFFEE, 'print(df.pivot_table(index="drink", columns="size", values="cups", aggfunc="sum", fill_value=0))'])),
    match('Match pandas to the pivot table you know.', [['index', 'Rows'], ['columns', 'Columns'], ['values', 'Values'], ['aggfunc', 'Summarize by']], 'The same four boxes, with other names.'),
    py('From orders.csv: total amount with city as rows and status as columns, and 0 where there is nothing.', [PD, '', ORDERS, 'print(df.pivot_table(index="city", columns="status", values="amount", aggfunc="sum", fill_value=0))'], 'index="city", columns="status", values="amount", aggfunc="sum", fill_value=0', 'One look shows where the refunds come from.', { from: 3, use: ['pivot_table'] }),
    py('A big one: receipts.csv has 450 rows. Count the receipts (id) per branch and payment.', [PD, '', 'df = pd.read_csv("receipts.csv")', 'print(df.pivot_table(index="branch", columns="payment", values="id", aggfunc="count"))'], 'The same line with aggfunc="count" and values="id".', 'It does not matter to pandas whether it is 12 rows or 450.', { from: 3, use: ['pivot_table'] }),
  ], [rc('In pivot_table, aggfunc says...', ['How to summarize the values', 'Which file to open', 'How to sort'])]),

  L('py27', N, 'Compared with the time before', 7, [
    ex('shift, diff and cumsum', 'shift(1) brings the value of the row above. diff() is this one minus the one above. cumsum() adds up as it goes.', pyx([PD, '', 's = pd.DataFrame({"month": ["Jan", "Feb", "Mar"], "sales": [80, 92, 87]})', 's["before"] = s["sales"].shift(1)', 's["change"] = s["sales"].diff()', 's["so_far"] = s["sales"].cumsum()', 'print(s)'])),
    mc('Why is the first change NaN?', ['There is nothing before January', 'January sold nothing', 'diff needs a list'], 'LAG in SQL does the same. The first row has no neighbor.'),
    py('Print the growth against the month before in percent, 1 decimal. pct_change() does it.', [PD, '', 's = pd.Series([80, 92, 87], index=["Jan", "Feb", "Mar"])', 'print((s.pct_change() * 100).round(1))'], 's.pct_change() * 100 in brackets, then .round(1).', 'One word for (new - old) / old.', { from: 3, use: ['pct_change'] }),
    py('For each customer: how much more or less than their own order before? Sort by customer and date, use groupby with diff, and print customer, amount and change.', [PD, '', ORDERS, 'df = df.sort_values(["customer", "date"])', 'df["change"] = df.groupby("customer")["amount"].diff()', 'print(df[["customer", "amount", "change"]])'], 'df.groupby("customer")["amount"].diff()', 'With groupby, nobody is compared with a stranger. This is PARTITION BY.', { from: 3, use: ['groupby', 'diff'] }),
  ], [rc('s.shift(1) gives each row...', ['The value of the row above', 'The next value', 'The sum so far'])]),

  L('py28', N, 'Too big to be true?', 7, [
    ex('Two ways to find outliers', 'The z-score says how many standard deviations a value is from the average. Above 2 or 3 is unusual. The IQR rule looks at the middle half of the data and marks what is far outside of it. It is not fooled by the outlier itself.', pyx([PD, '', 's = pd.Series([210, 190, 220, 205, 200, 4800])', 'z = (s - s.mean()) / s.std()', 'print(z.round(2).tolist())'])),
    mc('The 4,800 has a z-score of only 2.04. Why so low?', ['It pulls the average and the spread toward itself', '4,800 is normal', 'z-scores stop at 2'], 'One giant changes the average. That is why many analysts prefer the IQR rule.'),
    py('Use the IQR rule: print the values above q3 + 1.5 × (q3 − q1) as a list.', [PD, '', 's = pd.Series([210, 190, 220, 205, 200, 4800])', 'q1 = s.quantile(0.25)', 'q3 = s.quantile(0.75)', 'limit = q3 + 1.5 * (q3 - q1)', 'print(s[s > limit].tolist())'], 'Make limit = q3 + 1.5 * (q3 - q1), then filter s[s > limit].', 'You found it. Now ask: a typing mistake, or your best customer?', { from: 5 }),
    py('Compare the mean with and without it. Print both, rounded to 1 decimal, each on its own line.', [PD, '', 's = pd.Series([210, 190, 220, 205, 200, 4800])', 'print(round(s.mean(), 1))', 'print(round(s[s < 1000].mean(), 1))'], 's.mean() for all, and s[s < 1000].mean() without the big one.', 'Show both numbers in your report and let people see the difference.', { from: 3 }),
  ], [rc('Which rule is not fooled by one giant value?', ['The IQR rule', 'The average', 'The z-score'])]),

  L('py29', N, 'Did the test work?', 7, [
    ex('An A/B test in pandas', 'Two versions of a page, and a column that is 1 when someone ordered. Group by version, and the mean is the order rate.', pyx([PD, '', 'df = pd.read_csv("test.csv")', 'r = df.groupby("variant").agg(users=("user", "count"), rate=("ordered", "mean"))', 'print(r)'])),
    mc('B has 62.5%, A has 25%, with 8 users each. What do you say?', ['Promising, but far too few users to be sure', 'B wins, ship it', 'A wins'], 'With 8 people, one or two different clicks change everything.'),
    py('Print the number of users who ordered in each variant.', [PD, '', 'df = pd.read_csv("test.csv")', 'print(df.groupby("variant")["ordered"].sum())'], 'The sum of ones is a count.', 'Behind the big percentages are 2 and 5 people.', { from: 3, use: ['groupby'] }),
    py('Print one sentence with the difference in percentage points: B is 37.5 points above A', [PD, '', 'df = pd.read_csv("test.csv")', 'rate = df.groupby("variant")["ordered"].mean() * 100', 'print(f"B is {rate[\'B\'] - rate[\'A\']} points above A")'], 'rate["B"] - rate["A"] inside an f-string. Use single quotes inside the double ones.', 'Say points, not percent: from 25% to 62.5% is 37.5 points.', { from: 4, use: ['{'] }),
  ], [rc('The mean of a column with 0 and 1 is...', ['A rate', 'A count', 'Always 1'])]),

  L('py30', N, "Boss level: Nena's data, start to finish", 12, [
    ex('A whole analysis', 'Three files: receipts (450 rows), items (922) and products (24). Join them, calculate, group, and tell Nena what you found. This is the job.', list(['Open the files', 'Merge and check the rows', 'Make revenue and profit', 'Group and sort', 'Say it in words'])),
    py('Merge items with products (items has product_id, products has id) and print the number of rows before and after.', [PD, '', 'items = pd.read_csv("items.csv")', 'products = pd.read_csv("products.csv")', 'df = items.merge(products, left_on="product_id", right_on="id", how="left")', 'print(len(items), len(df))'], 'The columns have different names: left_on="product_id", right_on="id".', '922 and 922. No row was lost, none was doubled. Now you can trust the rest.', { from: 4, use: ['left_on', 'right_on'] }),
    py('Add revenue (qty × price) and print it per category, biggest first.', [PD, '', 'items = pd.read_csv("items.csv")', 'products = pd.read_csv("products.csv")', 'df = items.merge(products, left_on="product_id", right_on="id", how="left")', 'df["revenue"] = df["qty"] * df["price"]', 'print(df.groupby("category")["revenue"].sum().sort_values(ascending=False))'], 'A new column first, then groupby with sum and sort_values.', 'The same numbers as in the SQL Lab. Two tools, one truth: a perfect check.', { from: 5, use: ['groupby'] }),
    py('Now by profit: qty × (price − cost). Print the top 3 products by name.', [PD, '', 'items = pd.read_csv("items.csv")', 'products = pd.read_csv("products.csv")', 'df = items.merge(products, left_on="product_id", right_on="id", how="left")', 'df["profit"] = df["qty"] * (df["price"] - df["cost"])', 'print(df.groupby("name")["profit"].sum().sort_values(ascending=False).head(3))'], 'Like before, with price minus cost in brackets and .head(3) at the end.', 'What sells the most and what earns the most are two different lists.', { from: 5, use: ['groupby', 'head(3)'] }),
    py('Last one: revenue per branch and month as a pivot table. The month is the first 7 characters of sold_on.', [PD, '', 'receipts = pd.read_csv("receipts.csv")', 'items = pd.read_csv("items.csv")', 'products = pd.read_csv("products.csv")', 'df = items.merge(products, left_on="product_id", right_on="id")', 'df = df.merge(receipts, left_on="receipt_id", right_on="id", suffixes=("", "_r"))', 'df["revenue"] = df["qty"] * df["price"]', 'df["month"] = df["sold_on"].str[:7]', 'print(df.pivot_table(index="branch", columns="month", values="revenue", aggfunc="sum", fill_value=0))'], 'df["sold_on"].str[:7] gives the month. Then pivot_table with index, columns, values and aggfunc="sum".', 'Malabon has a 0 in January because it opened in February. A 0 always has a story.', { from: 8, use: ['pivot_table'] }),
    reflect('Write three sentences for Nena: what you did, what you found, and what she should do next.', 'I joined all receipts from January to March with their products, so every number comes from the same 922 sold items. Taguig is growing and had its best month in March, Malabon started well in February, and Cubao is slowly going down. I would keep the best-earning products well stocked in all three branches and find out what changed in Cubao.'),
  ], [rc('After a merge you first check...', ['The number of rows', 'The colors', 'The file name']), rc('Two tools give you the same total. That is...', ['A good check', 'A waste of time', 'A problem'])]),
];
