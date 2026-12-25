import { bl, build, code, ex, L, match, mc, ord, rc, spot, tf } from '../build';

// Stage 6, part 2: the Python and pandas moves you use every week. Every printed result was run with Python.

export const stage6u = [
  L('s6u1', 6, 'enumerate and zip', 5, [
    ex('Loops with a little extra', 'enumerate gives you a counter while you loop. zip walks through two lists side by side. Both save you from counting by hand.', code('drinks = ["Latte", "Mocha"]\nfor i, d in enumerate(drinks, start=1):\n    print(i, d)', '1 Latte\n2 Mocha')),
    mc('What does this print?', ['Latte 120', 'Latte Mocha', '120 110'], 'zip pairs the first name with the first price. The loop stops after one round because of break.', code('names = ["Latte", "Mocha"]\nprices = [120, 110]\nfor n, p in zip(names, prices):\n    print(n, p)\n    break')),
    mc('You want to print 1, 2, 3 in front of every row. What do you use?', ['enumerate(rows, start=1)', 'zip(rows, rows)', 'len(rows) + 1'], 'Without start=1 it would begin at 0.'),
    build('Build a loop over two lists at once.', ['for n, p', 'in', 'zip(names, prices)', ':'], ['enumerate', 'len'], 'n comes from the first list, p from the second.'),
  ], [rc('To loop over two lists side by side, use...', ['zip', 'enumerate', 'range'])]),

  L('s6u2', 6, 'Numbers that look right', 5, [
    ex('Format inside an f-string', 'After the name, put a colon and a format. ,.2f means commas and two decimals. .1% turns 0.374 into a percent.', code('total = 52543\nshare = 0.374\nprint(f"{total:,} pesos, {share:.1%}")', '52,543 pesos, 37.4%')),
    mc('What does this print?', ['1,234.50', '1234.5', '1,234'], 'A comma for the thousands and exactly two decimals.', code('x = 1234.5\nprint(f"{x:,.2f}")')),
    mc('What does this print?', ['12%', '0.12%', '12.4%'], '.0% means a percent without decimals.', code('rate = 0.124\nprint(f"{rate:.0%}")')),
    match('Match the format to the result for 0.5.', [[':.2f', '0.50'], [':.0%', '50%'], [':.1%', '50.0%']], 'f is for decimals, % is for percent.'),
  ], [rc('f"{0.25:.0%}" gives...', ['25%', '0.25%', '0%'])]),

  L('s6u3', 6, 'Sets: no repeats', 5, [
    ex('A bag of different things', 'A set keeps every value only once. That makes it perfect for questions like "which customers are in both lists?" The & keeps what is in both, the minus keeps what is only in the first.', code('may = {"Ana", "Ben", "Cleo"}\njune = {"Ben", "Cleo", "Dev"}\nprint(len(may & june))', '2')),
    mc('What does this print?', ['3', '5', '2'], 'Three different names: Ana, Ben and Cleo.', code('visits = ["Ana", "Ben", "Ana", "Cleo", "Ben"]\nprint(len(set(visits)))')),
    mc('may - june: who is in it?', ['People who came in May but not in June', 'People who came in both of the months', 'People who came in June but not in May'], 'Those are the ones you lost.'),
    tf('Sets: true or false?', [['A set has no duplicates', true], ['A set remembers the order of the items', false], ['set(list) is a quick way to count different values', true]], 'If you need the order, stay with a list.'),
  ], [rc('Customers in both months: may ___ june', ['&', '-', '+'])]),

  L('s6u4', 6, 'When something breaks', 5, [
    ex('try and except', 'One bad value should not stop your whole program. Put the risky line into try. If it fails, Python jumps to except and goes on from there.', code('def to_number(text):\n    try:\n        return float(text)\n    except ValueError:\n        return None\n\nprint(to_number("12.5"), to_number("free"))', '12.5 None')),
    mc('What does this print?', ['0', '15', 'ValueError'], '"ten" is not a number, so except gives 0.', code('try:\n    cups = int("ten")\nexcept ValueError:\n    cups = 0\nprint(cups)')),
    mc('Why name the error, like except ValueError?', ['Other problems should still show up', 'Python runs faster with a name in it', 'It fixes the value inside the text'], 'A bare except hides everything, even your own typos.'),
    ord('Put the lines in order.', ['try:', '    price = float(text)', 'except ValueError:', '    price = None'], 'Risky line first, plan B second.'),
  ], [rc('Code that may fail goes into...', ['try', 'except', 'import'])]),

  L('s6u5', 6, 'Read a file the right way', 6, [
    ex('Tell pandas what to expect', 'read_csv guesses. Sometimes it guesses wrong: 0917 becomes 917 and dates stay text. A few options fix that right when you load the file.', code('df = pd.read_csv(\n    "signups.csv",\n    usecols=["name", "phone", "day"],\n    dtype={"phone": str},\n    parse_dates=["day"],\n    na_values=["n/a", "-"],\n)')),
    match('Match the option to what it does.', [['usecols', 'Loads only some columns'], ['dtype', 'Sets the type of a column'], ['parse_dates', 'Turns text into dates'], ['na_values', 'Says which words mean "empty"']], 'Four options that save an hour of cleaning.'),
    mc('Phone numbers lost their first 0. What do you add?', ['dtype={"phone": str}', 'usecols=["phone"]', 'na_values=["0"]'], 'Read them as text. Nobody adds up phone numbers.'),
    mc('The file has 80 columns and you need 4. What helps?', ['usecols with the four names', 'df.head(4) after loading', 'parse_dates for four columns'], 'Less to load, less to look at.'),
    spot('Tap the option that is wrong.', ['pd.read_csv("sales.csv",', 'parse_dates=["day"],', 'dtype={"zip": int},', 'na_values=["n/a"])'], 2, 'dtype={"zip": str},', 'Zip codes are labels. As numbers they lose their zeros.'),
  ], [rc('To keep leading zeros when loading a file, use...', ['dtype with str', 'parse_dates', 'usecols'])]),

  L('s6u6', 6, 'One step per line', 5, [
    ex('Method chaining', 'Put the whole recipe into brackets, with one step per line. You read it from top to bottom, like a list of instructions, and you do not need five half-finished tables with names like df2_final.', code('top = (\n    df\n    .query("branch == \'Cubao\'")\n    .groupby("name")["qty"].sum()\n    .sort_values(ascending=False)\n    .head(3)\n)')),
    ord('Put the steps of this recipe in order.', ['Take the table', 'Keep only Cubao', 'Add up qty per product', 'Sort, biggest first', 'Keep the top 3'], 'Filter, group, sort, cut.'),
    mc('What does this print?', ["['Tea', 'Latte']", "['Latte', 'Tea']", '[5, 3]'], 'Tea has 5, Latte 3, so Tea comes first. Cocoa was filtered out.', code('df = pd.DataFrame({\n    "name": ["Latte", "Tea", "Cocoa"],\n    "qty": [3, 5, 1],\n})\nprint(df.query("qty > 2")\n    .sort_values("qty", ascending=False)\n    ["name"].tolist())')),
    mc('A long chain gives a strange result. How do you find the problem?', ['Run it with only the first steps, then add more', 'Delete the chain and write it again from memory', 'Add more steps until the result looks right again'], 'Put a # in front of the last lines and look at each stage.'),
  ], [rc('Method chaining means...', ['One step after another in one block', 'Joining two tables', 'Looping over rows'])]),

  L('s6u7', 6, 'A group total on every row', 6, [
    ex('transform keeps all rows', 'groupby().sum() squeezes the table. transform("sum") keeps every row and writes the total of its group next to it. It is the window function of pandas.', code('df["branch_total"] = (\n    df.groupby("branch")["sales"]\n    .transform("sum")\n)')),
    mc('What does this print?', ['[30, 30, 5]', '[30, 5]', '[10, 20, 5]'], 'Both Cubao rows get 10 + 20 = 30.', code('df = pd.DataFrame({\n    "branch": ["Cubao", "Cubao", "Taguig"],\n    "sales": [10, 20, 5],\n})\nprint(df.groupby("branch")["sales"]\n    .transform("sum").tolist())')),
    mc('How do you get the share of each row in its branch?', ['sales ÷ the transformed total', 'sales ÷ the number of rows', 'the transformed total ÷ sales'], 'The same idea as SUM() OVER (PARTITION BY branch).'),
    match('Match pandas to SQL.', [['groupby().sum()', 'GROUP BY'], ['groupby().transform("sum")', 'SUM() OVER (PARTITION BY ...)'], ['query("qty > 2")', 'WHERE']], 'New words, old friends.'),
  ], [rc('To keep all rows and add a group total, use...', ['transform', 'sum', 'merge'])]),

  L('s6u8', 6, 'From numbers to groups', 5, [
    ex('pd.cut makes the buckets', 'Ages, prices, minutes: people understand groups better than raw numbers. pd.cut puts each number into a bin. The right edge belongs to the bin, so 25 is still in (0, 25].', code('ages = pd.Series([19, 25, 26, 60])\ngroups = pd.cut(ages, [0, 25, 40, 100],\n    labels=["young", "middle", "older"])\nprint(groups.tolist())', "['young', 'young', 'middle', 'older']")),
    mc('With the bins [0, 25, 40, 100], where does 40 land?', ['In the middle group, (25, 40]', 'In the last group, (40, 100]', 'In no group, 40 is an edge'], 'The right edge is included.'),
    mc('What happens to a value of 130 with these bins?', ['It becomes NaN, empty', 'It goes into the last group', 'pandas stops with an error'], 'It fits nowhere. Count the empty ones after cutting!'),
    mc('pd.qcut(x, 4) is different from pd.cut. What does it make?', ['Four groups with about the same number of rows', 'Four groups that are all exactly equally wide', 'Four groups that you have to name yourself'], 'qcut cuts by rank, cut cuts by value.'),
  ], [rc('To put numbers into bins you choose, use...', ['pd.cut', 'pd.merge', 'pd.concat'])]),

  L('s6u9', 6, 'The top and the rank', 5, [
    ex('nlargest and rank', 'nlargest(3, "sales") is the short way to a top 3. rank gives every row its place. With ascending=False, the biggest value is number 1.', code('df = pd.DataFrame({\n    "name": ["Rice", "Eggs", "Tea"],\n    "sales": [60, 50, 14],\n})\nprint(df.nlargest(2, "sales")["name"].tolist())', "['Rice', 'Eggs']")),
    mc('What does this print?', ['[2.0, 1.0, 3.0]', '[1.0, 2.0, 3.0]', '[2.0, 3.0, 1.0]'], '30 is the biggest, so it gets rank 1.', code('s = pd.Series([20, 30, 10])\nprint(s.rank(ascending=False).tolist())')),
    mc('You want the best seller in EVERY category. What do you add?', ['groupby("category") before the rank', 'sort_values("category") at the end', 'nlargest(1, "category") at the start'], 'Rank inside each group, then keep rank 1.'),
    bl('To get the 3 lowest values, use ___(3, "sales").', ['nsmallest', 'nlargest', 'tail'], 'Its little sister.'),
  ], [rc('Top 5 rows by sales:', ['df.nlargest(5, "sales")', 'df.head(5)', 'df.rank(5)'])]),

  L('s6u10', 6, 'Compared with yesterday', 6, [
    ex('shift and pct_change', 'shift(1) moves every value one row down, so yesterday sits next to today. pct_change does the whole growth calculation in one word. The first row is empty, because nothing comes before it.', code('s = pd.Series([100, 120, 90])\nprint(s.shift(1).tolist())\nprint(s.pct_change().round(2).tolist())', '[nan, 100.0, 120.0]\n[nan, 0.2, -0.25]')),
    mc('What does this print?', ['[nan, 5.0, -3.0]', '[5.0, -3.0, nan]', '[10.0, 15.0, 12.0]'], 'diff is today minus yesterday: 15 − 10 and 12 − 15.', code('s = pd.Series([10, 15, 12])\nprint(s.diff().tolist())')),
    mc('What must you do before you use shift?', ['Sort the rows by date', 'Remove the date column', 'Turn the dates into text'], '"The row before" is only yesterday if the rows are in order.'),
    match('Match pandas to SQL.', [['shift(1)', 'LAG'], ['shift(-1)', 'LEAD'], ['rank()', 'RANK']], 'The same ideas in both languages.'),
  ], [rc('Growth compared with the row before:', ['pct_change()', 'cumsum()', 'describe()'])]),

  L('s6u11', 6, 'Rolling averages', 5, [
    ex('A window that slides', 'rolling(3).mean() takes the average of each row and the two before it. The first two rows are empty, because the window is not full yet.', code('s = pd.Series([3, 6, 9, 12])\nprint(s.rolling(3).mean().tolist())', '[nan, nan, 6.0, 9.0]')),
    mc('What does this print?', ['[nan, 15.0, 25.0]', '[10.0, 15.0, 20.0]', '[nan, nan, 20.0]'], '(10 + 20) ÷ 2 and (20 + 30) ÷ 2.', code('s = pd.Series([10, 20, 30])\nprint(s.rolling(2).mean().tolist())')),
    mc('You want a value from the very first row on. What do you add?', ['min_periods=1', 'first=True', 'fill=0'], 'Then the first windows are smaller, so read them with care.'),
    mc('Daily sales jump up on weekends. Which window makes the trend clear?', ['rolling(7)', 'rolling(2)', 'rolling(365)'], 'Seven days always hold one of each weekday.'),
  ], [rc('A 7-day moving average in pandas:', ['s.rolling(7).mean()', 's.mean(7)', 's.shift(7)'])]),

  L('s6u12', 6, 'Two columns against each other', 5, [
    ex('crosstab', 'pd.crosstab counts two categories against each other in one line. Add normalize="index" and every row turns into shares that add up to 1.', code('df = pd.DataFrame({\n    "rider": ["member", "member", "casual", "member"],\n    "part": ["weekday", "weekend", "weekend", "weekday"],\n})\nt = pd.crosstab(df["rider"], df["part"])\nprint(t.loc["member", "weekday"])', '2')),
    mc('With normalize="index", what adds up to 1?', ['Every row', 'Every column', 'The whole table'], 'Index is the pandas word for the row labels.'),
    mc('You want "of all weekday trips, how many are by members?" What do you use?', ['normalize="columns"', 'normalize="index"', 'normalize="none"'], 'The weekday column is your 100%.'),
    mc('How is crosstab different from pivot_table?', ['It counts by itself, without a value column', 'It can only be used with numbers and dates', 'It makes a chart in place of a table'], 'pivot_table can do more, crosstab is faster for counting.'),
  ], [rc('To count two categories against each other:', ['pd.crosstab', 'pd.concat', 'pd.cut'])]),

  L('s6u13', 6, 'Do they move together?', 5, [
    ex('corr', 'One line gives you the correlation of two columns. Near 1 they rise together, near −1 one rises while the other falls, near 0 there is no straight-line pattern.', code('rain = pd.Series([0, 0, 5, 12, 25, 40])\ntrips = pd.Series([14, 12, 8, 7, 4, 3])\nprint(round(rain.corr(trips), 2))', '-0.9')),
    mc('What does −0.9 say about rain and trips?', ['More rain, clearly fewer trips', 'More rain, slightly more trips', 'Rain and trips are not related'], 'Strong, and in opposite directions.'),
    mc('What does this print?', ['1.0', '0.0', '-1.0'], 'b is always 2 × a: a perfect line going up.', code('a = pd.Series([1, 2, 3])\nb = pd.Series([2, 4, 6])\nprint(round(a.corr(b), 1))')),
    mc('df.corr() shows 0.02 for two columns. What do you still do?', ['Draw them, the pattern could be a curve', 'Delete both columns, they are useless', 'Report that they have nothing in common'], 'Correlation only sees straight lines.'),
  ], [rc('Correlation of two columns:', ['df["a"].corr(df["b"])', 'df["a"] + df["b"]', 'df.join("a", "b")'])]),

  L('s6u14', 6, 'Your own cleaning function', 7, [
    ex('Write it once', 'If you clean the same file every week, turn the steps into a function. It takes a messy table and returns a clean one. Work on a copy, so the original stays safe.', code('def clean(df):\n    out = df.copy()\n    out["city"] = out["city"].str.strip().str.title()\n    out = out.drop_duplicates("email")\n    return out')),
    mc('What does this print?', ["['Manila', 'Makati']", "[' manila', 'MAKATI']", "['manila', 'makati']"], 'strip removes the space, title fixes the capitals.', code('s = pd.Series([" manila", "MAKATI"])\nprint(s.str.strip().str.title().tolist())')),
    mc('Why does the function start with df.copy()?', ['So the original table is not changed', 'So the function needs less memory', 'So the duplicates are kept as well'], 'You can always go back and compare.'),
    mc('What should happen after every run?', ['Print how many rows went in and came out', 'Delete the old file to save some space', 'Rename the function to clean_final_2'], '125 in, 120 out. If it says 125 in, 12 out, you want to know.'),
    ord('Put a safe weekly routine in order.', ['Load the file', 'Run clean()', 'Compare the row counts', 'Save under a new name'], 'Never save over the raw file.'),
  ], [rc('A cleaning function should return...', ['A new, clean table', 'Nothing', 'The old table'])]),
];
