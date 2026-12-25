import { Step } from '../../types';
import { build, chartpick, code, match, mc, sort, tf } from '../../build';

// Extra practice for stages 5 and 6. Every printed result was run with Python.

export const MORE_5_6: Record<string, Step[]> = {
  // Stage 5
  s5l3: [
    chartpick('Tap the month with the biggest jump from the month before.', 'Sales per month', [['Jan', 1200], ['Feb', 1350], ['Mar', 1100], ['Apr', 1600], ['May', 1900], ['Jun', 2300]], 'Apr', 'From 1,100 to 1,600: +500. June grew by 400.'),
    mc('What should never go on a line chart?', ['Sales of six different drinks', 'Sales for each month of a year', 'Temperature during one day'], 'A line says "one after the other". Drinks have no order.'),
  ],
  s5l4: [chartpick('Two slices of a pie look the same. As bars it is easy: tap the bigger one.', 'Share of orders (%)', [['Tea', 21], ['Juice', 23], ['Water', 18]], 'Juice', 'Only 2 points more, and you still see it.')],
  s5l6: [
    mc('Your message is about Cold Brew, but the Iced Latte bar is the biggest. Which one do you highlight?', ['Cold Brew, because the story is about it', 'Iced Latte, because it is the biggest', 'Both of them, to be on the safe side'], 'Highlight what you talk about, not what is tall.'),
    sort('Does it guide the eye or distract?', ['Guides', 'Distracts'], [['One strong color, the rest pale', 0], ['A different color for every bar', 1], ['A label on the most important bar', 0], ['A photo behind the bars', 1]], 'If everything shines, nothing does.'),
  ],
  s5l7: [mc('Turn "Late deliveries by month" into a title with a message.', ['Late deliveries fell by half since we changed routes', 'Monthly overview of all the late deliveries in 2026', 'Late deliveries: a chart about months and numbers'], 'What happened, and why it matters.')],
  s5l8: [match('Match the person to what they need.', [['The owner', 'What should we do?'], ['The shift manager', 'What changes for my team?'], ['Another analyst', 'How did you calculate it?']], 'One analysis, three different first sentences.')],
  s5x3: [mc('In a stacked bar, which part is easiest to compare from month to month?', ['The one at the bottom', 'The one in the middle', 'The one with a pattern'], 'Only the bottom part starts at the same line. Put the important one there.')],
  s5x4: [sort('Table or chart?', ['Table', 'Chart'], [['Prices of 30 products', 0], ['Has the number of visitors grown?', 1], ['The phone list of the team', 0], ['Which branch is far ahead?', 1]], 'Look something up: table. See a pattern: chart.')],
  s5x6: [mc('A chart has eleven notes on it. What do you do?', ['Keep the one or two that explain the message', 'Make all of the letters a little smaller', 'Move the notes to a second chart below'], 'Notes are like salt.')],
  s5x7: [mc('Six small charts each have their own scale. What can go wrong?', ['A tiny change can look as big as a huge one', 'The six charts will not fit on one page', 'The lines will all have the same color'], 'Same scale, or say it loudly.')],
  s5x8: [mc('You compare sales of 5 branches in one city. Map or bars?', ['Bars, because the location adds nothing', 'A map, because branches have addresses', 'A map, because there are only five dots'], 'Use a map when the answer is about where.')],
  s5x9: [mc('You have 3 minutes instead of 15. What do you drop?', ['The steps of how you got there', 'The main result', 'What you recommend'], 'Keep the result and the advice. Offer the details for later.')],
  s5y1: [match('Match the trick to what the eye notices.', [['One orange bar among gray ones', 'Color'], ['One dot much bigger than the rest', 'Size'], ['One point far away from the others', 'Position']], 'Use one at a time.')],
  s5y3: [tf('Junk or not: true or false?', [['Light grid lines can help to read values', true], ['A 3D effect makes values more exact', false], ['Removing the border loses no information', true]], 'If you delete it and nobody misses it, it was junk.')],
  s5y4: [mc('You have to be very short. Which part of SCQA must stay?', ['The Answer', 'The Situation', 'The Question'], 'People can ask about the rest.')],
  s5z2: [mc('Search 420, Friends 310, Instagram 120. Which headline is wrong?', ['Friends bring in half as many people as Search', 'Friends bring in more people than Instagram', 'Search brings in the most people of all three'], '310 is about three quarters of 420. Check every headline against the numbers.')],
  s5q1: [mc('A slope chart has 20 lines. What makes it readable?', ['Color the 2 that matter, gray out the others', 'Use 20 different colors and a long legend', 'Make all of the lines thicker and darker'], 'The gray lines still show what is normal.')],
  s5q2: [mc('A bar chart starts at 90. The bars are 92 and 96. What does it look like?', ['As if the second one were three times as big', 'As if both of them were almost the same', 'As if the first one were a little bigger'], '2 units against 6 units of height. In truth it is only 4% more.')],
  s5r1: [mc('"Do people who wait longer give lower ratings?" Which chart?', ['Scatter plot', 'Line chart', 'Pie chart'], 'Two numbers for each customer: one dot each.')],
  s5r2: [match('Match the sentence to its part.', [['Complaints doubled in May', 'What'], ['We lose about 30 customers a month', 'So what'], ['Add one person at the counter', 'Now what']], 'Most charts stop after the first one.')],
  s5s1: [mc('A map shows rainfall from 0 to 400 mm. Which colors?', ['Light blue to dark blue', 'Red to white to green', 'Eight unrelated colors'], 'Low to high, with no special middle: sequential.')],
  s5t1: [mc('Someone asks for "one more chart, just in case". What do you ask?', ['Which decision would it help you with?', 'Which color would you like it to have?', 'How many more charts do you need?'], 'If there is no decision, it is decoration.')],
  s5n1: [mc('Which note is the most useful?', ['"Storm: closed for 2 days"', '"Lowest value of the chart"', '"Interesting drop here!"'], 'It tells you something that the bars cannot.')],

  // Stage 6
  s6l1: [mc('And what does this show?', ['2 3', '23', '2, 3'], 'print puts a space between the things you give it.', code('print(2, 3)'))],
  s6l4: [mc('What prints?', ['2', '3', '1'], 'Only 6 and 9 are bigger than 5, so the counter goes up twice.', code('count = 0\nfor price in [4, 6, 9]:\n    if price > 5:\n        count = count + 1\nprint(count)'))],
  s6l7: [mc('What prints?', ['10', '4', '6'], 'The two Latte rows add up: 4 + 6.', code('df = pd.DataFrame({\n    "drink": ["Latte", "Tea", "Latte"],\n    "price": [4, 3, 6],\n})\nprint(df.groupby("drink")["price"].sum()["Latte"])'))],
  s6l8: [mc('A price is missing for one coffee. Is fillna(0) a good idea?', ['No, a price of 0 would pull the average down', 'Yes, because 0 is the same as an empty cell', 'Yes, because pandas cannot handle empty cells'], 'Fill with something that makes sense, or leave it empty and say so.')],
  s6l9: [mc('orders has 100 rows. After a merge with customers there are 130. What do you suspect?', ['Some customers are in their table twice', 'Thirty new orders were made just now', 'The merge added thirty empty orders'], 'Every double key doubles its rows. Check with customers["id"].is_unique.')],
  s6x1: [
    mc('What prints?', ['Tea costs 3', 'name costs price', 'Tea costs {price}'], 'Everything in curly braces is replaced by its value.', code('name = "Tea"\nprice = 3\nprint(f"{name} costs {price}")')),
    match('Match the method to what it does.', [['.strip()', 'Removes spaces at both ends'], ['.title()', 'Capital first letters'], ['.replace("a", "b")', 'Swaps one text for another']], 'They return a new text. The old one stays as it was.'),
  ],
  s6x2: [mc('What prints?', ['0', 'KeyError', 'None'], 'get looks up "size". It is not there, so you get the 0 you asked for.', code('sale = {"drink": "Mocha", "price": 5}\nprint(sale.get("size", 0))'))],
  s6x3: [mc('What prints?', ['90.0', '100', '10.0'], '100 × (1 − 0.1). The second value was not given, so the default is used.', code('def discount(price, rate=0.1):\n    return price * (1 - rate)\n\nprint(discount(100))'))],
  s6x5: [mc('Your notebook works for you but fails for a teammate. What is a common reason?', ['You ran the cells in a different order', 'Your teammate uses a smaller screen', 'Notebooks only work for one person'], 'Before you share it: restart, then run everything from top to bottom.')],
  s6x6: [mc('What prints?', ["['Tea', 'Latte']", "['Latte', 'Tea']", "['Latte', 'Tea', 'Tea']"], 'value_counts puts the most common value first.', code('s = pd.Series(["Latte", "Tea", "Tea"])\nprint(s.value_counts().index.tolist())'))],
  s6x7: [mc('What prints?', ['[8, 15]', '[4, 5]', '[2, 3]'], '4 × 2 and 5 × 3, row by row.', code('df = pd.DataFrame({"price": [4, 5], "qty": [2, 3]})\ndf["total"] = df["price"] * df["qty"]\nprint(df["total"].tolist())'))],
  s6x8: [mc('What prints?', ['8', '2026', '15'], '.dt.month takes the month out of each date.', code('d = pd.to_datetime(pd.Series(["2026-08-15"]))\nprint(d.dt.month[0])'))],
  s6x9: [build('Build a pivot: drinks as rows, sizes as columns, sum of price.', ['df.pivot_table(', 'index="drink",', 'columns="size",', 'values="price", aggfunc="sum")'], ['index="price",', 'groupby("size")'], 'Rows, columns, values: the same three boxes as in a spreadsheet.')],
  s6x10: [mc('to_csv adds an extra column with 0, 1, 2... How do you stop it?', ['df.to_csv("out.csv", index=False)', 'df.to_csv("out.csv").drop(0)', 'df.head().to_csv("out.csv")'], 'The index is only useful inside pandas most of the time.')],
  s6y1: [mc('A table has 3 stores and the columns Jan, Feb and Mar. How many rows does melt make?', ['9', '3', '6'], 'One row for each store and month.')],
  s6y2: [mc('What prints?', ['0147', 'CUB', 'CUB-0147'], '\\d+ finds the first group of digits in the text.', code('s = pd.Series(["CUB-0147"])\nprint(s.str.extract(r"(\\d+)")[0][0])'))],
  s6y3: [
    match('Match the letter to the period.', [['"D"', 'Day'], ['"W"', 'Week'], ['"ME"', 'Month'], ['"YE"', 'Year']], 'Older pandas versions wrote "M" and "Y" for the last two.'),
    mc('resample("W") says: "Only valid with DatetimeIndex". What is missing?', ['The dates must be the index of the table', 'The dates must be written as whole weeks', 'The table must have at least seven rows'], 'df.set_index("date") first, with real dates.'),
  ],
  s6y4: [mc('A request comes back with the status code 429. What does it usually mean?', ['You asked too often, so slow down', 'Everything worked, here is the data', 'The page has moved somewhere else'], '200 is fine, 404 is not found, 429 is "too many requests".')],
  s6z2: [mc('The script ran without an error. What do you check before you use the result?', ['How many rows it had before and after', 'How many seconds the script was running', 'How many lines of code the script has'], 'No error does not mean no mistake.')],
  s6q1: [mc('What prints?', ["['LATTE', 'TEA']", "['Latte', 'Tea']", 'LATTE TEA'], 'upper() runs for each word in the list.', code('drinks = ["Latte", "Tea"]\nprint([d.upper() for d in drinks])'))],
  s6q2: [mc('What prints?', ['2.0', '1.33', 'nan'], 'pandas skips the empty value: (1 + 3) ÷ 2.', code('s = pd.Series([1, None, 3])\nprint(s.mean())'))],
  s6r1: [mc('describe() shows count 98 for price, but the table has 100 rows. What does that tell you?', ['Two prices are missing', 'Two prices are zero', 'Two rows are doubled'], 'count only counts the values that are there.')],
  s6r2: [mc('What prints?', ['[3, 5]', '[3, 4, 5]', '[8, 4]'], 'For Latte: the smallest is 3 and the biggest is 5.', code('df = pd.DataFrame({\n    "drink": ["Latte", "Latte", "Tea"],\n    "price": [3, 5, 4],\n})\nr = df.groupby("drink")["price"].agg(["min", "max"])\nprint(r.loc["Latte"].tolist())'))],
  s6r3: [mc('You want to keep only orders that have a customer. Which how?', ['how="inner"', 'how="left"', 'how="outer"'], 'Inner keeps the matches. Left keeps every order.')],
  s6s1: [mc('What prints?', ["['Mocha']", "['Latte', 'Mocha']", "['Latte']"], 'Only the Mocha costs more than 4.', code('df = pd.DataFrame({\n    "drink": ["Latte", "Mocha"],\n    "price": [4, 5],\n})\nprint(df.query("price > 4")["drink"].tolist())'))],
  s6s2: [mc('What prints?', ["['S', nan]", "['S', 'Large']", "['Small', 'Large']"], 'Values that are missing in the dictionary become NaN. Count them after a map.', code('s = pd.Series(["Small", "Large"])\nprint(s.map({"Small": "S"}).tolist())'))],
  s6t1: [mc('Your bar plot has the drinks in a random order. What do you add before .plot?', ['.sort_values(ascending=False)', '.drop_duplicates()', '.to_datetime()'], 'Sorted bars are read in one second.')],
  s6t2: [mc('What prints?', ['[4.5, nan]', "['4.50', 'free']", '[4.5, 0.0]'], '"free" cannot be a number, so coerce makes it NaN.', code('s = pd.Series(["4.50", "free"])\nprint(pd.to_numeric(s, errors="coerce").tolist())'))],
};
