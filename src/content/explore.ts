import { chartpick, code, ex, fx, L, line, list, match, mc, odd, ord, rc, rec, reflect, sheet, sort, sql, sqlFrom, tf } from './build';

// Stage 8: Exploring Data (EDA). The SQL runs on two of the bigger datasets: "grocery" (Nena's Grocery,
// 450 receipts) and "bikes" (Bay Loop, 546 trips plus the weather). Numbers quoted in the text are the
// real results on those tables.

export const explore = [
  L('ed1', 8, 'What exploring is for', 4, [
    ex('First for you, then for them', 'Exploring is for you: quick, rough looks to learn what is in the data. Explaining is for other people: one clean chart with one message. This stage is about the first kind. It has its own name: EDA, exploratory data analysis.', list(['What is one row?', 'What is normal here?', 'What looks odd?', 'What should I ask next?'], 'Questions to explore with')),
    sort('Exploring or explaining?', ['Exploring', 'Explaining'], [['Ten rough charts in an hour', 0], ['One polished chart for the owner', 1], ['Looking at the smallest and biggest values', 0], ['A title that says the takeaway', 1]], 'Explore wide, explain narrow.'),
    mc('Five minutes in, you spot a surprising pattern. What is it?', ['A question to check', 'A conclusion to announce', 'A mistake to delete'], 'Surprises are where the interesting questions start.'),
    tf('Exploring data: true or false?', [['It comes before the final analysis', true], ['Every chart you make must be pretty', false], ['It can show that the data has problems', true]], 'Rough is fine. Nobody else will see these charts.'),
  ], [rc('EDA stands for...', ['Exploratory data analysis', 'Exact data answers', 'Easy dashboard app'])]),

  L('ed2', 8, 'What is one row?', 7, [
    ex('What is one row?', "Nena's Grocery has three small branches and three months of receipts. Before any question, learn what one row means in every table.", rec('Three tables', [['receipts', 'One visit to the till'], ['items', 'One product on one receipt'], ['products', 'One thing the shop sells']])),
    sql('How many receipts are there, and how many different days do they cover? Call them receipts and days.', 'grocery', 'SELECT COUNT(*) AS receipts, COUNT(DISTINCT sold_on) AS days FROM receipts', 'COUNT(*) for the rows, COUNT(DISTINCT sold_on) for the days.', '450 receipts on 90 days: about 5 a day in this small sample.'),
    sql('What are the first and the last day? Call them first_day and last_day.', 'grocery', 'SELECT MIN(sold_on) AS first_day, MAX(sold_on) AS last_day FROM receipts', 'MIN and MAX work on dates written year-month-day.', 'January 1 to March 31, with no missing month.'),
    mc('items has 922 rows for 450 receipts. What does that tell you?', ['A receipt has about 2 different products on it', 'Half of the receipts got lost in the file', 'Every product was sold exactly two times'], '922 ÷ 450 is about 2.'),
    mc('You want to know how many visits there were. Which table do you count?', ['receipts', 'items', 'products'], 'Counting items would count some visits several times.'),
  ], [rc('In the items table, one row is...', ['One product on one receipt', 'One customer', 'One branch'])]),

  L('ed3', 8, 'One column at a time: categories', 6, [
    ex('Count, then share', 'For a category column, count how often each value appears. Then turn the counts into shares of the whole, because "half of all receipts" says more than "233 receipts".', code('SELECT payment, COUNT(*) AS receipts\nFROM receipts\nGROUP BY payment', 'cash 233, e-wallet 167, card 50')),
    sql('How many receipts did each branch have? Show branch and receipts, most first.', 'grocery', 'SELECT branch, COUNT(*) AS receipts FROM receipts GROUP BY branch ORDER BY receipts DESC', 'GROUP BY branch, count the rows, then ORDER BY receipts DESC.', 'Cubao 227, Taguig 146, Malabon 77.'),
    sqlFrom('What share of receipts does each payment type have, in percent with 1 decimal? Show payment and pct.', 'grocery', 'SELECT payment, ROUND(100.0 * COUNT(*) / ', 'SELECT payment, ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM receipts), 1) AS pct FROM receipts GROUP BY payment', 'Divide by (SELECT COUNT(*) FROM receipts), then close ROUND with , 1).', 'Cash 51.8%, e-wallet 37.1%, card 11.1%.'),
    mc('Which sentence is easiest for the owner to use?', ['"About half of our receipts are paid in cash"', '"Cash: 233"', '"payment = cash has n = 233 of N = 450"'], 'A share plus plain words.'),
  ], [rc('After counting categories, turn the counts into...', ['Shares', 'Dates', 'Averages'])]),

  L('ed4', 8, 'One column at a time: numbers', 6, [
    ex('Smallest, biggest, typical', 'For a number column, start with the smallest, the biggest and the average. The extremes often show you a problem before anything else does. Meet Bay Loop, a bike share by the bay: 546 trips in May and June.'),
    sql('Show the smallest, biggest and average trip minutes (average with 1 decimal). Call them low, high and average.', 'bikes', 'SELECT MIN(minutes) AS low, MAX(minutes) AS high, ROUND(AVG(minutes), 1) AS average FROM trips', 'MIN, MAX and ROUND(AVG(minutes), 1).', '8, 1440 and 30.9. One of these should make you stop.'),
    mc('The longest trip took 1,440 minutes. What is special about that number?', ['It is exactly 24 hours', 'It is the distance around the bay', 'It is a round number'], 'Real rides do not last exactly one day. Something recorded it that way.'),
    sql('How many trips lasted more than 120 minutes?', 'bikes', 'SELECT COUNT(*) FROM trips WHERE minutes > 120', 'WHERE minutes > 120', 'Only three, and all three are 1,440.'),
    mc('Three trips of 24 hours, out of 546. What do they do to the average?', ['Pull it up by almost 8 minutes', 'Nothing, there are only three', 'Pull it down'], 'The average is 30.9 with them and 23.1 without them.'),
  ], [rc('To spot problems in a number column quickly, look at the...', ['Smallest and biggest values', 'Column color', 'Last row'])]),

  L('ed5', 8, 'The five-number summary', 7, [
    ex('Five numbers tell the shape', 'Smallest, Q1, median, Q3, biggest. Half of all values sit between Q1 and Q3, and that middle half is what "normal" looks like. The distance between them is the IQR.', fx('=QUARTILE(B2:B8, 1)', 'Q1: a quarter of the values are below it', 'Use 2 for the median and 3 for Q3.')),
    sheet('Find Q1 of the trip minutes in column B.', [['Trip', 'Minutes'], ['a', 8], ['b', 12], ['c', 14], ['d', 15], ['e', 18], ['f', 22], ['g', 41]], '=QUARTILE(B2:B8,1)', 'QUARTILE(the range, 1).', '13 minutes: a quarter of the trips are shorter.', ['QUARTILE']),
    sheet('Now find the IQR: Q3 minus Q1.', [['Trip', 'Minutes'], ['a', 8], ['b', 12], ['c', 14], ['d', 15], ['e', 18], ['f', 22], ['g', 41]], '=QUARTILE(B2:B8,3)-QUARTILE(B2:B8,1)', 'Two QUARTILE calls with a minus between them.', '20 − 13 = 7. The middle half of the trips is within 7 minutes.', ['QUARTILE']),
    mc('The upper fence is Q3 + 1.5 × IQR = 30.5. Is the 41-minute trip unusual?', ['Yes, it is above the fence', 'No, it is below the fence', 'You cannot tell from this'], 'Unusual means "worth a look", not "wrong".'),
  ], [rc('Half of all values lie between...', ['Q1 and Q3', 'The smallest and Q1', 'The median and the biggest'])]),

  L('ed6', 8, 'Make your own histogram', 7, [
    ex('Put the numbers into bins', 'A histogram counts how many values fall into each bin, like 0 to 9 minutes or 10 to 19. In SQL, divide by the bin size and multiply back. Whole numbers drop the leftovers for you.', code('SELECT (minutes / 10) * 10 AS bin,\n  COUNT(*) AS trips\nFROM trips\nGROUP BY bin', '27 minutes: 27 / 10 is 2, and 2 * 10 is 20')),
    mc('With (minutes / 10) * 10, which bin does a 38-minute trip land in?', ['30', '38', '40'], '38 / 10 gives 3 in whole numbers, and 3 × 10 is 30.'),
    sql('Count the trips per 10-minute bin, leaving out the 1440-minute ones. Show bin and trips, in bin order.', 'bikes', 'SELECT (minutes / 10) * 10 AS bin, COUNT(*) AS trips FROM trips WHERE minutes < 1440 GROUP BY bin ORDER BY bin', 'Use (minutes / 10) * 10 AS bin, then WHERE minutes < 1440, GROUP BY bin and ORDER BY bin.', 'A tall bar at 10 to 19 minutes, then a long tail to the right.'),
    chartpick('Tap the most common trip length.', 'Trips per length (minutes)', [['0 to 9', 37], ['10 to 19', 247], ['20 to 29', 146], ['30 to 39', 49], ['40 and up', 64]], '10 to 19', 'Almost half of all trips take 10 to 19 minutes.'),
    tf('Bins: true or false?', [['Very wide bins can hide detail', true], ['Very narrow bins make a noisy chart', true], ['The bin size never changes the story', false]], 'Try two or three bin sizes before you believe the shape.'),
  ], [rc('A histogram shows how many values fall into each...', ['Bin', 'Slice', 'Row'])]),

  L('ed7', 8, 'Read the shape', 6, [
    ex('Humps and tails', 'One hump usually means one kind of thing. Two humps often mean two groups mixed together. A long tail means a few very big values. When you see two humps, split the data and look at each group alone.'),
    match('Match the shape to what it often means.', [['One hump in the middle', 'One kind of thing, varying a bit'], ['Two humps', 'Two groups mixed together'], ['A long tail to the right', 'A few very big values']], 'The shape tells you what to try next.'),
    sql('Average minutes per rider type, without the 1440-minute trips. Show rider and average (1 decimal).', 'bikes', 'SELECT rider, ROUND(AVG(minutes), 1) AS average FROM trips WHERE minutes < 1440 GROUP BY rider', 'WHERE minutes < 1440, GROUP BY rider, ROUND(AVG(minutes), 1).', 'Members 15.3, casual riders 33.8. Two very different groups.'),
    mc('Members average 15 minutes and casual riders 34. Is "the average trip is 23 minutes" a good summary?', ['Not really, it describes neither group well', 'Yes, averages are always fair', 'Yes, because 23 is in the middle'], 'Say both numbers instead.'),
    odd('Which one would NOT have a long tail of big values?', ['Heights of adults', 'House prices', 'Order sizes in a shop', 'Likes per post'], 'Nobody is ten times taller than average, but a post can easily get ten times the likes.'),
  ], [rc('A chart with two humps often means...', ['Two groups are mixed', 'The data is broken', 'There is no pattern'])]),

  L('ed8', 8, 'Outliers: find, ask, decide', 6, [
    ex('The 24-hour rides', 'Three trips lasted exactly 1,440 minutes. Do not delete them yet. First look at the whole row: the day, the rider, the distance. Ask what could have happened, and only then decide.'),
    sql('Show the day, rider and km of the trips that lasted 1440 minutes.', 'bikes', 'SELECT day, rider, km FROM trips WHERE minutes = 1440', 'SELECT day, rider, km with WHERE minutes = 1440.', 'Three different days, and km is empty every time.'),
    mc('No distance was recorded for any of them. What is the best explanation?', ['The bikes were never returned to a dock', 'Three people rode for 24 hours', 'The bikes were very slow'], 'Without a dock at the end, the system closes the trip after a day.'),
    sql('What is the average trip without them? One decimal.', 'bikes', 'SELECT ROUND(AVG(minutes), 1) FROM trips WHERE minutes < 1440', 'WHERE minutes < 1440 leaves them out.', '23.1 minutes, against 30.9 with them.'),
    mc('What do you tell the team?', ['"Trips average 23 minutes. Three bikes were never docked, so please check them"', '"Trips average 31 minutes, and the longest rider was out for a whole day"', '"Trips average 23 minutes. I deleted some rows that looked strange"'], 'The typical number, plus the problem you found.'),
  ], [rc('Before you remove an outlier, you should...', ['Look at the whole row and ask why', 'Round it', 'Hide the chart'])]),

  L('ed9', 8, 'Compare groups fairly', 6, [
    ex('Same time, same rules, enough people', 'A fair comparison uses the same period and the same definition for both groups, and enough cases in each. A branch with 3 reviews can have a perfect score by luck. A branch with 240 reviews cannot.', list(['Same length of time?', 'Same definition?', 'Enough cases in each group?'], 'Three checks')),
    mc('Malabon has an average rating of 5.0 from 3 reviews. Cubao has 4.3 from 240. Which branch is better?', ['Too early to say, 3 reviews are not enough', 'Malabon, because 5.0 is the top score', 'Cubao, because it has been open longer'], 'Show the number of reviews next to every average.'),
    sql("How many weekend trips did casual riders take? strftime('%w', day) gives '0' for Sunday and '6' for Saturday.", 'bikes', "SELECT COUNT(*) FROM trips WHERE rider = 'casual' AND strftime('%w', day) IN ('0', '6')", "Two conditions with AND: rider = 'casual', and strftime('%w', day) IN ('0', '6').", '130 of their 230 trips are on just two days of the week.'),
    sheet('Which share of all reviews came from Malabon? (row 4, against the sum of column B)', [['Branch', 'Reviews', 'Average'], ['Cubao', 240, 4.3], ['Taguig', 157, 4.4], ['Malabon', 3, 5]], '=B4/SUM(B2:B4)', 'Malabon divided by SUM of the whole column.', '0.0075, less than 1% of the reviews. Far too few to rank a branch.'),
    tf('Fair comparisons: true or false?', [['A tiny group can have a perfect average by luck', true], ['An average tells you how big the group is', false], ['Both groups should cover the same period', true]], 'Average plus group size, always together.'),
  ], [rc('Next to every average, also show the...', ['Number of cases', 'Name of the file', 'Font size'])]),

  L('ed10', 8, 'Rates, not totals', 7, [
    ex('The youngest branch looks weakest', 'Malabon has the fewest receipts: 77 against 146 in Taguig. Before you call it the weakest branch, ask whether every branch had the same chance. Look at the first sale of each one.'),
    sql('When did each branch make its first sale? Show branch and first_day.', 'grocery', 'SELECT branch, MIN(sold_on) AS first_day FROM receipts GROUP BY branch', 'MIN(sold_on) per branch.', 'Malabon opened on February 1. The others had a whole extra month.'),
    sheet('Receipts per open day for Malabon (row 4), rounded to 1 decimal.', [['Branch', 'Receipts', 'Days open'], ['Cubao', 227, 90], ['Taguig', 146, 90], ['Malabon', 77, 59]], '=ROUND(B4/C4,1)', 'Divide receipts by days open, inside ROUND( , 1).', '1.3 a day, against 1.6 in Taguig.', ['ROUND']),
    mc('In total, Malabon has about half of Taguig\'s receipts. Per open day it has 1.3 against 1.6. What is the fair headline?', ['"Malabon opened in February and is about 20% behind Taguig per day"', '"Malabon only sells half as much as Taguig and should worry us"', '"Malabon is the best branch, because it is the newest one"'], 'Same chance first, then compare.'),
    sort('Do you need a rate, or is a total fine?', ['Use a rate', 'A total is fine'], [['Comparing a new branch with an old one', 0], ['How many eggs to order for tomorrow', 1], ['Accidents in a big and a small city', 0], ['How much money is in the till', 1]], 'Compare with rates. Plan with totals.'),
  ], [rc('To compare a new shop with an old one, use sales per...', ['Open day', 'Shop name', 'Product'])]),

  L('ed11', 8, 'Two categories at once', 7, [
    ex('A cross table', 'Put one category down the side and another across the top, then count. In a spreadsheet that is a pivot table. In SQL, count one column at a time with SUM(CASE WHEN ...).', code("SUM(CASE WHEN strftime('%w', day)\n  IN ('0', '6') THEN 1 ELSE 0 END)\n  AS weekend", 'adds 1 for every weekend trip')),
    sqlFrom('Finish the cross table: rider, weekend trips and weekday trips. The weekday column uses NOT IN.', 'bikes', "SELECT rider, SUM(CASE WHEN strftime('%w', day) IN ('0', '6') THEN 1 ELSE 0 END) AS weekend, ", "SELECT rider, SUM(CASE WHEN strftime('%w', day) IN ('0', '6') THEN 1 ELSE 0 END) AS weekend, SUM(CASE WHEN strftime('%w', day) NOT IN ('0', '6') THEN 1 ELSE 0 END) AS weekday FROM trips GROUP BY rider", 'Copy the pattern with NOT IN, call it weekday, then FROM trips GROUP BY rider.', 'Casual: 130 and 100. Members: 87 and 229.'),
    mc('Casual riders: 130 weekend trips, 100 weekday trips. Members: 87 and 229. What is the story?', ['Members ride mostly on weekdays, casual riders mostly on weekends', 'Members and casual riders use the bikes in exactly the same way', 'Casual riders mostly ride on weekdays, members on weekends'], 'The totals hide it. The cross table shows it.'),
    mc('There are 5 weekdays but only 2 weekend days. What makes the comparison fairer?', ['Trips per day instead of totals', 'Leaving out all the Sundays', 'Adding up both kinds of day'], '130 trips on 2 kinds of day is even stronger than it looks.'),
  ], [rc('A table that counts two categories at once is a...', ['Cross table', 'Time series', 'Log file'])]),

  L('ed12', 8, 'Which total is 100%?', 6, [
    ex('Same table, two different percents', 'From the same cross table you can say "72% of member trips are on weekdays" or "70% of weekday trips are by members". Both are true, but they answer different questions. Always ask: percent of what?', rec('Bay Loop trips', [['Members', '229 weekday, 87 weekend'], ['Casual', '100 weekday, 130 weekend']])),
    sheet('Of all member trips (row 2), what share is on weekdays?', [['Rider', 'Weekday', 'Weekend'], ['member', 229, 87], ['casual', 100, 130]], '=B2/(B2+C2)', 'Weekday member trips divided by all member trips.', '0.72. Here all member trips are the 100%.'),
    sheet('Of all weekday trips (column B), what share is by members?', [['Rider', 'Weekday', 'Weekend'], ['member', 229, 87], ['casual', 100, 130]], '=B2/(B2+B3)', 'Weekday member trips divided by all weekday trips.', '0.70. Here all weekday trips are the 100%.'),
    mc('"70% of weekday trips are by members." What is the 100%?', ['All weekday trips', 'All member trips', 'All trips'], 'The words after "of" tell you.'),
    mc('"Most car accidents happen close to home." What is missing?', ['Most driving also happens close to home', 'Most cars are parked at home at night', 'Homes are dangerous places to be near'], 'Compare with how much time people spend there.'),
  ], [rc('In "40% of buyers are new", the 100% is...', ['All buyers', 'All new people', 'All visitors'])]),

  L('ed13', 8, 'Two numbers at once', 7, [
    ex('One dot per day', 'To see if two numbers move together, draw a scatter plot: here, one dot per day, with rain on one axis and trips on the other. CORREL sums it up in a number from −1 to 1.', fx('=CORREL(A2:A7, B2:B7)', 'Near −1: one goes up while the other goes down')),
    sheet('Find the correlation between rain (A) and trips (B), rounded to 2 decimals.', [['Rain mm', 'Trips'], [0, 14], [0, 12], [5, 8], [12, 7], [25, 4], [40, 3]], '=ROUND(CORREL(A2:A7,B2:B7),2)', 'CORREL(first column, second column), inside ROUND( , 2).', '−0.9: more rain, fewer trips.', ['CORREL']),
    mc('What does a correlation of −0.9 say here?', ['Rainy days have fewer trips', 'Rain makes bikes slower', 'Rain has nothing to do with trips'], 'Strong, and in opposite directions.'),
    mc('From 25 to 40 mm of rain, trips hardly change. What did the single number hide?', ['The effect levels off: a little rain does most of the damage', 'The rain was probably measured wrong on the wettest days', 'Nothing: a strong correlation always means a straight line'], 'Always look at the dots, not only the number.'),
    mc('Which chart shows this best?', ['A scatter plot', 'A pie chart', 'A stacked bar chart'], 'Two numbers, one dot per day.'),
  ], [rc('A correlation near −1 means...', ['One goes up as the other goes down', 'No relationship', 'Both go up together'])]),

  L('ed14', 8, 'Time: is there a trend?', 7, [
    ex('Equal months, please', 'For a trend, group by month and read from left to right. Watch out: February has 28 days and January 31, so compare the number per day as well as the total.'),
    sql("Count the receipts per month, in order. Show month (like 2026-01, from strftime('%Y-%m', sold_on)) and receipts.", 'grocery', "SELECT strftime('%Y-%m', sold_on) AS month, COUNT(*) AS receipts FROM receipts GROUP BY month ORDER BY month", "strftime('%Y-%m', sold_on) AS month, then GROUP BY and ORDER BY month.", '128, 150, 172: growing every month.'),
    sheet('Receipts per day in February (row 3), 1 decimal.', [['Month', 'Receipts', 'Days'], ['January', 128, 31], ['February', 150, 28], ['March', 172, 31]], '=ROUND(B3/C3,1)', 'Receipts divided by days, inside ROUND( , 1).', '5.4 a day. January had 4.1 and March 5.5.', ['ROUND']),
    mc('Per day: 4.1, 5.4, 5.5. Where did almost all the growth happen?', ['From January to February', 'From February to March', 'It was spread evenly'], 'The totals made March look like a big jump. Per day it is almost flat.'),
    mc('What happened on February 1 that could explain it?', ['The Malabon branch opened', 'Everyone got hungrier', 'The month was shorter'], 'You found that clue a few lessons ago. Good analysis connects the dots.'),
  ], [rc('February totals look low partly because February...', ['Has fewer days', 'Is cold', 'Comes second'])]),

  L('ed15', 8, 'Time: the shape of a week', 6, [
    ex('Some days are always busier', "Many businesses have a weekly rhythm. Group by weekday to see it. In SQLite, strftime('%w', date) gives 0 for Sunday up to 6 for Saturday."),
    sql("Count the receipts per weekday number, in order. Show weekday (strftime('%w', sold_on)) and receipts.", 'grocery', "SELECT strftime('%w', sold_on) AS weekday, COUNT(*) AS receipts FROM receipts GROUP BY weekday ORDER BY weekday", "strftime('%w', sold_on) AS weekday, then GROUP BY weekday ORDER BY weekday.", 'Sunday 93 and Saturday 92, against about 53 on other days.'),
    chartpick('Tap the busiest day of the week.', 'Receipts by weekday', [['Sun', 93], ['Mon', 51], ['Tue', 60], ['Wed', 49], ['Thu', 54], ['Fri', 51], ['Sat', 92]], 'Sun', 'Sunday, with Saturday right behind it.'),
    mc('Tuesday is a little higher than the other weekdays. What do you check first?', ['Whether one unusual Tuesday is behind it', 'Whether people like Tuesdays', 'Whether the week starts on Tuesday'], 'With only 13 Tuesdays, a single strange day can lift the total.'),
    mc('The owner wants to add a second cashier for 2 days. Which days?', ['Saturday and Sunday', 'Monday and Tuesday', 'The first two days of the month'], 'About 7 receipts a day on weekends, about 4 on weekdays.'),
  ], [rc('A pattern that repeats every 7 days is...', ['Weekly seasonality', 'An outlier', 'A trend'])]),

  L('ed16', 8, 'Time: the shape of a day', 6, [
    ex('Two peaks', 'Group by hour to see a typical day. For Bay Loop members, the day has two peaks: one in the morning and one in the early evening.', line('Member trips by hour', [['7', 35], ['8', 53], ['9', 27], ['10', 9], ['14', 16], ['16', 28], ['17', 51], ['18', 46], ['19', 17]])),
    mc('What do the two peaks suggest?', ['Members ride to and from work or school', 'Members get tired at noon', 'The bikes are broken at lunch'], 'It is a good guess. The weekday pattern from before supports it.'),
    sql("Now the casual riders: count their trips per hour. Show hour and trips, in hour order.", 'bikes', "SELECT hour, COUNT(*) AS trips FROM trips WHERE rider = 'casual' GROUP BY hour ORDER BY hour", "WHERE rider = 'casual', GROUP BY hour, ORDER BY hour.", 'One wide hill from 9 to 17, with no rush-hour peaks.'),
    mc('When should the team refill the busy docks for members?', ['Before 8am and before 5pm', 'Around noon, every day', 'During the two peaks'], 'Be ready before the peaks, not during them.'),
    tf('Hours: true or false?', [['Different groups can have different daily shapes', true], ['A daily average hides the rush hours', true], ['Two peaks always mean an error', false]], 'Split by group whenever a shape surprises you.'),
  ], [rc('To see rush hours, group by...', ['Hour', 'Month', 'Station name'])]),

  L('ed17', 8, 'What happened on that day?', 7, [
    ex('Follow the spike', 'A spike is one day that stands far above the rest. Follow it step by step: which day, which place, which product, which hour. Then look for a reason outside the data.'),
    sql('Which day had the most receipts? Show sold_on and receipts for that day only.', 'grocery', 'SELECT sold_on, COUNT(*) AS receipts FROM receipts GROUP BY sold_on ORDER BY receipts DESC LIMIT 1', 'GROUP BY sold_on, ORDER BY receipts DESC, LIMIT 1.', 'March 10, a Tuesday. So that is what lifted Tuesdays!'),
    sqlFrom('What sold most on that day? Show the product name and its units, only the top one.', 'grocery', 'SELECT p.name, SUM(i.qty) AS units FROM items i JOIN receipts r ON r.id = i.receipt_id JOIN products p ON p.id = i.product_id ', "SELECT p.name, SUM(i.qty) AS units FROM items i JOIN receipts r ON r.id = i.receipt_id JOIN products p ON p.id = i.product_id WHERE r.sold_on = '2026-03-10' GROUP BY p.name ORDER BY units DESC LIMIT 1", "WHERE r.sold_on = '2026-03-10', then GROUP BY p.name, ORDER BY units DESC, LIMIT 1.", '43 candles. On most days the shop sells none at all.'),
    mc('All 43 candles were sold in Cubao, between 6 and 9 in the evening. Best explanation?', ['A brownout in Cubao', 'Candles were on every shopping list in the city', 'Someone typed 43 by mistake'], 'One place, one evening, one product: check the news for a power cut.'),
    ord('Put the investigation in order.', ['Find the day', 'Find the place', 'Find the product', 'Look for a reason outside the data', 'Write the reason on the chart'], 'Narrow it down, then explain it.'),
  ], [rc('After you find the reason for a spike, you should...', ['Write it on the chart', 'Delete the day', 'Change the scale'])]),

  L('ed18', 8, 'Missing data has a shape too', 6, [
    ex('Which rows have gaps?', 'Do not only count the gaps, look at who has them. If the gaps sit in one group, one day or one device, your results for that group are weaker.'),
    sql('How many trips have no km?', 'bikes', 'SELECT COUNT(*) FROM trips WHERE km IS NULL', 'Use IS NULL, never = NULL.', '25 of 546, a bit under 5%.'),
    sql('How are they split? Show rider and missing (the number of trips with no km).', 'bikes', 'SELECT rider, COUNT(*) AS missing FROM trips WHERE km IS NULL GROUP BY rider', 'Same filter, plus GROUP BY rider.', 'Casual 14, member 11: no group stands out much.'),
    mc('3 of the 25 are the bikes that were never docked. The other 22 are spread over all days and riders. What do you do with those 22?', ['Treat them as random gaps, and say how many there are', 'Fill in the average distance and leave out the note', 'Throw away both months, because the data has gaps'], 'Small, spread out and explained: that is safe to live with.'),
    mc('What would worry you more?', ['All 25 gaps at one station', '25 gaps spread over 8 stations', '25 gaps on 25 different days'], 'One broken dock would hide everything about that station.'),
  ], [rc('To find empty values in SQL, write...', ['IS NULL', '= NULL', "= 'NULL'"])]),

  L('ed19', 8, 'One average, several stories', 7, [
    ex('Split it and look again', 'A total can grow while one group stays exactly where it was. Whenever you find a trend, split it by branch, by product or by customer type, and see who is really moving.'),
    sqlFrom('What share of receipts was paid by e-wallet each month? Show month and pct (1 decimal), in month order.', 'grocery', "SELECT strftime('%m', sold_on) AS month, ROUND(100.0 * SUM(CASE WHEN payment = 'e-wallet' THEN 1 ELSE 0 END) / ", "SELECT strftime('%m', sold_on) AS month, ROUND(100.0 * SUM(CASE WHEN payment = 'e-wallet' THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct FROM receipts GROUP BY month ORDER BY month", 'Divide by COUNT(*), close ROUND with , 1), then FROM receipts GROUP BY month ORDER BY month.', '21.9%, 36.7%, 48.8%. E-wallets more than doubled in three months.'),
    chartpick('March, by branch. Tap the branch where e-wallets are least popular.', 'E-wallet share in March (%)', [['Cubao', 33], ['Taguig', 60], ['Malabon', 60]], 'Cubao', 'Two branches are at 60%. Cubao is far behind.'),
    mc('What should the owner NOT do yet?', ['Close the cash counter in Cubao', 'Add a second e-wallet code in Taguig', 'Keep some change ready in Malabon'], 'The overall trend is real, but it is not true everywhere.'),
    mc('"E-wallets are now almost half of all payments." What would you add?', ['"...but only a third in Cubao"', '"...so cash is finished"', '"...because the logo is nice"'], 'One short "but" can save a bad decision.'),
  ], [rc('When you find a trend, next you should...', ['Split it by group', 'Announce it', 'Round it up'])]),

  L('ed20', 8, 'The long tail of products', 7, [
    ex('A few carry the shop', 'In most shops a few products bring in a big part of the money, and many small ones share the rest. List the top sellers first, then look at the other end: what hardly sells, or never sells at all?'),
    sql('Show the 5 products with the highest revenue: name and revenue (qty × price), highest first.', 'grocery', 'SELECT p.name, SUM(i.qty * p.price) AS revenue FROM items i JOIN products p ON p.id = i.product_id GROUP BY p.name ORDER BY revenue DESC LIMIT 5', 'JOIN items to products, SUM(i.qty * p.price), GROUP BY name, ORDER BY, LIMIT 5.', 'Rice and pandesal are almost tied at the top.'),
    mc('Those 5 products bring in 23,956 of 52,543. About what share is that?', ['46%', '5%', '80%'], '5 of 24 products bring in almost half of the money.'),
    sql('Which product was never sold? Show its name.', 'grocery', 'SELECT name FROM products WHERE id NOT IN (SELECT product_id FROM items)', 'Look for products whose id is NOT IN the list of product_id from items.', 'Fruitcake. Three months, zero sold.'),
    mc('Fruitcake never sold. What do you check before you remove it?', ['Whether it was ever on the shelf', 'Whether you like fruitcake', 'Whether rice sells better'], 'No sales can mean nobody wanted it, or nobody could find it.'),
  ], [rc('A few products bring most of the money. The many small ones are called the...', ['Long tail', 'Median', 'Baseline'])]),

  L('ed21', 8, 'Things that go together', 8, [
    ex('Two products, one receipt', 'To find products that are bought together, join the items table to itself: same receipt, two different products. Then ask whether the pair appears more often than chance would explain. That is lift.', rec("At Nena's Grocery", [['All receipts', '450'], ['With coffee', '91'], ['With pandesal', '118']])),
    sqlFrom('How many receipts have both coffee (product 1) and pandesal (product 18)?', 'grocery', 'SELECT COUNT(DISTINCT a.receipt_id) FROM items a JOIN items b ON a.receipt_id = b.receipt_id ', 'SELECT COUNT(DISTINCT a.receipt_id) FROM items a JOIN items b ON a.receipt_id = b.receipt_id WHERE a.product_id = 1 AND b.product_id = 18', 'WHERE a.product_id = 1 AND b.product_id = 18', '72 of the 91 receipts with coffee.'),
    sheet('Of the receipts with coffee, what share also has pandesal? Round to 2 decimals.', [['Receipts', 'Count'], ['All', 450], ['Coffee', 91], ['Pandesal', 118], ['Both', 72]], '=ROUND(B5/B3,2)', 'Both divided by coffee.', '0.79: almost 8 in 10 coffee buyers take pandesal too.', ['ROUND']),
    sheet('Now the lift: that share, divided by the share of ALL receipts with pandesal. Round to 1 decimal.', [['Receipts', 'Count'], ['All', 450], ['Coffee', 91], ['Pandesal', 118], ['Both', 72]], '=ROUND((B5/B3)/(B4/B2),1)', '(B5/B3) divided by (B4/B2), inside ROUND( , 1).', 'Lift is 3. Far more than chance.', ['ROUND']),
    mc('A lift of 3 means that coffee buyers are...', ['3 times as likely as the average customer to buy pandesal', 'Buying three pandesal for every cup of coffee they buy', 'Only 3% of all the customers who come into the shop'], 'A lift of 1 would mean "no more than chance".'),
  ], [rc('A lift of 1 for two products means...', ['They go together no more than chance', 'They are always bought together', 'One of them is free'])]),

  L('ed22', 8, 'The hidden third thing', 7, [
    ex('June looked bad', 'Bay Loop had 316 trips in May and 230 in June, a drop of 27%. A new price started in June, so everyone blames the price. But something else changed as well. Can you find it in the weather table?'),
    sqlFrom('Count the rainy days per month. Show month and rainy_days.', 'bikes', "SELECT strftime('%m', day) AS month, ", "SELECT strftime('%m', day) AS month, SUM(CASE WHEN rain_mm > 0 THEN 1 ELSE 0 END) AS rainy_days FROM weather GROUP BY month", 'SUM(CASE WHEN rain_mm > 0 THEN 1 ELSE 0 END) AS rainy_days, then FROM weather GROUP BY month.', '9 rainy days in May, 19 in June.'),
    mc('On DRY days, trips per day went from 11.9 in May to 13 in June. So why did June fall?', ['June had more than twice as many rainy days', 'June riders had stopped enjoying the bikes', 'The new June price was simply too high'], 'On days that are really comparable, June was better than May.'),
    mc('The manager still says "it was the price". What is the best reply?', ['"Let us compare dry days with dry days first"', '"Prices never change how people behave"', '"Then we should lower the price again today"'], 'Hold the third thing still, then compare.'),
    tf('Hidden causes: true or false?', [['Two things that change together can share a hidden cause', true], ['Splitting by the hidden cause can reveal it', true], ['If a price changed in June, it caused everything in June', false]], 'The hidden third thing is called a confounder.'),
  ], [rc('A hidden factor that changes together with your suspect is a...', ['Confounder', 'Primary key', 'Median'])]),

  L('ed23', 8, 'From pattern to hypothesis', 7, [
    ex('I saw, I think, then', 'Turn every pattern into a sentence you can test: "I saw X. I think it is because of Y. If I am right, then Z should also be true." The last part tells you what to check next.', rec('An example', [['I saw', 'Casual riders peak on weekends'], ['I think', 'They come to ride along the bay'], ['If I am right', 'They start near the bay more than members do']])),
    sqlFrom('Check it. For casual riders, show the 2 busiest start stations: name and trips, most first.', 'bikes', 'SELECT s.name, COUNT(*) AS trips FROM trips t JOIN stations s ON s.id = t.start_id ', "SELECT s.name, COUNT(*) AS trips FROM trips t JOIN stations s ON s.id = t.start_id WHERE t.rider = 'casual' GROUP BY s.name ORDER BY trips DESC LIMIT 2", "WHERE t.rider = 'casual' GROUP BY s.name ORDER BY trips DESC LIMIT 2", 'Bayside Gate and Sunset Pier, both on the bay. It looks right, but you are not done.'),
    mc('46% of casual trips start on the bay. So do 46% of member trips. What does that do to your idea?', ['It does not hold up: the bay is popular with everyone', 'It proves the idea, because 46% is almost half', 'It means that members and casual riders are the same'], 'You needed the other group to see it. Always check the comparison.'),
    ord('Put the steps in order.', ['See a pattern', 'Guess a reason', 'Say what else should be true', 'Check that in the data', 'Keep the idea or drop it'], 'Dropping a wrong idea is progress.'),
    mc('Which one can be tested with this data?', ['Casual trips are longer than member trips', 'Casual riders are happier people', 'Bikes are better than buses'], 'A good hypothesis points at columns you have.'),
  ], [rc('A useful hypothesis tells you...', ['What else to check', 'That you are right', 'Which color to use'])]),

  L('ed24', 8, "Don't fool yourself", 5, [
    ex('Look at 20 things and one will look special', 'If you check enough groups, days and products, something will stand out by pure luck. That does not make exploring wrong. It means a pattern you found by looking everywhere must be tested again on new data.'),
    mc('You test 20 ideas, each with a 5% chance of a false alarm, and nothing real is going on. How many will look "significant" on average?', ['1', '0', '20'], '20 × 5% = 1. One lucky pattern is exactly what you should expect.'),
    sort('Honest or risky?', ['Honest', 'Risky'], [['Say how many things you looked at', 0], ['Report only the one that worked', 1], ['Check the pattern on next month\'s data', 0], ['Change the dates until it looks good', 1]], 'The more you search, the more you must double-check.'),
    tf('Lucky patterns: true or false?', [['A pattern found by searching needs a second check', true], ['Small groups give more lucky patterns than big ones', true], ['If it is in the data, it must be real', false]], 'Exploring gives you questions. Testing gives you answers.'),
  ], [rc('A pattern found while exploring should be...', ['Checked on new data', 'Published right away', 'Rounded'])]),

  L('ed25', 8, 'The one-page report', 5, [
    ex('What you learned, on one page', 'End every exploration with one page: which data you used, what is wrong with it, the three most useful findings, the questions still open and what to do next. Future you will be very grateful.', list(['1. The data and the dates', '2. Problems you found', '3. Three findings, each with one chart', '4. Open questions', '5. Next step'], 'One page, five parts')),
    ord('Put the page in order.', ['The data and the dates', 'Problems in the data', 'Three findings', 'Open questions', 'The next step'], 'The reader should trust the data before they read the findings.'),
    mc('Which finding is written best?', ['"Weekends bring about 7 receipts a day, weekdays about 4"', '"There are some very interesting weekly dynamics here"', '"Weekends are different, see chart 4 and the appendix"'], 'A number, a comparison and plain words.'),
    odd('What does NOT belong on the page?', ['Every query you ran', 'The dates the data covers', 'The three findings', 'What is still unclear'], 'Keep the queries in a separate file and link to it.'),
  ], [rc('A one-page data report should start with...', ['The data and the dates', 'The prettiest chart', 'Your name in big letters'])]),

  L('ed26', 8, 'Boss level: the quiet June', 9, [
    ex('Your first full exploration', 'The Bay Loop team is worried: "June was terrible. Should we cancel the new price?" You have trips, weather and stations. Show them what really happened.'),
    sql("How many trips were there per month? Show month (from strftime('%m', day)) and trips, in month order.", 'bikes', "SELECT strftime('%m', day) AS month, COUNT(*) AS trips FROM trips GROUP BY month ORDER BY month", "strftime('%m', day) AS month, COUNT(*), GROUP BY month, ORDER BY month.", '316 in May and 230 in June. The drop is real.'),
    sqlFrom('Now only the DRY days. Show month and trips per dry day (1 decimal), called per_day.', 'bikes', "SELECT strftime('%m', w.day) AS month, ROUND(1.0 * COUNT(t.id) / COUNT(DISTINCT w.day), 1) AS per_day FROM weather w LEFT JOIN trips t ON t.day = w.day ", "SELECT strftime('%m', w.day) AS month, ROUND(1.0 * COUNT(t.id) / COUNT(DISTINCT w.day), 1) AS per_day FROM weather w LEFT JOIN trips t ON t.day = w.day WHERE w.rain_mm = 0 GROUP BY month", 'Add WHERE w.rain_mm = 0, then GROUP BY month.', '11.9 in May, 13 in June. On dry days, June was better.'),
    sql('How many dry days did June have? Its days start with 2026-06.', 'bikes', "SELECT COUNT(*) FROM weather WHERE day LIKE '2026-06%' AND rain_mm = 0", "WHERE day LIKE '2026-06%' AND rain_mm = 0", 'Only 11 of 30. May had 22.'),
    mc('What caused most of the June drop?', ['The rain', 'The new price', 'The three lost bikes'], 'Half as many dry days, and dry days are when people ride.'),
    mc('Can you say that the new price did nothing at all?', ['No, but nothing here shows that it hurt', 'Yes, the dry days prove it had no effect', 'Yes, because people never look at prices'], 'Say what the data shows, and where it stops.'),
    reflect('Tell the Bay Loop team what happened in June, and what to do about the price.', 'Trips fell from 316 to 230, but the weather explains most of it: June had only 11 dry days, May had 22. On dry days, June was actually busier, with 13 trips a day against 11.9. I would keep the new price for now and compare dry days again in July. Also, three bikes were never returned to a dock, so please look for them.'),
  ], [rc('Before blaming a new price for a drop, compare...', ['Similar days with similar days', 'The best day with the worst day', 'Two random days']), rc('June had more rainy days than May. That makes rain a possible...', ['Confounder', 'Median', 'Outlier'])]),
];
