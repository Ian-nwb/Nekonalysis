import { Step } from '../../types';
import { bl, build, chartpick, match, mc, ord, sheet, sort, spot, sql, sqlFrom, tf } from '../../build';

// Extra practice for stages 3 and 4.

const WAITS = [['Day', 'Minutes'], ['Mon', 10], ['Tue', 12], ['Wed', 14], ['Thu', 20], ['Fri', 44]];

export const MORE_3_4: Record<string, Step[]> = {
  // Stage 3
  s3l2: [chartpick('Tap the mode.', 'Cups sold by size', [['Small', 14], ['Medium', 31], ['Large', 22]], 'Medium', 'The value that appears most often is the mode, even if it is not more than half.')],
  s3l4: [match('Match each thing to its likely shape.', [['Heights of adults', 'Bell curve'], ['Money spent per order', 'Long tail to the right'], ['Rolls of one fair die', 'Flat']], 'Guess the shape before you draw it. If you are wrong, ask why.')],
  s3l5: [sheet('Sales went from 80 to 100. What is the change as a decimal?', [['When', 'Sales'], ['Before', 80], ['After', 100]], '=(B3-B2)/B2', '(new − old) ÷ old.', '0.25, so +25%. Going back from 100 to 80 would only be −20%.')],
  s3x2: [sheet('Find Q3 of the minutes.', WAITS, '=QUARTILE(B2:B6,3)', 'QUARTILE(range, 3).', '20. Three quarters of the days are at 20 or below, and the 44 is far out.', ['QUARTILE'])],
  s3x3: [sheet('Find the weighted average price.', [['Store', 'Price', 'Cups'], ['A', 4, 900], ['B', 6, 100]], '=SUMPRODUCT(B2:B3,C2:C3)/SUM(C2:C3)', 'SUMPRODUCT(prices, cups) divided by SUM(cups).', '4.2, close to the price of the big store.', ['SUMPRODUCT'])],
  s3x5: [mc('Heights have a mean of 165 cm and an SD of 7. About how many of 100 people are between 158 and 172?', ['68', '95', '50'], 'One SD on each side of the mean.')],
  s3x7: [mc('Your interval is ± 6. How do you get closer to ± 3?', ['Ask about four times as many people', 'Ask about twice as many people', 'Ask the same people a second time'], 'Half the width needs four times the sample.')],
  s3x8: [sheet('The line is: sales = 40 + 8 × degrees. What does it predict for 30 degrees?', [['What', 'Value'], ['Start', 40], ['Per degree', 8], ['Degrees', 30]], '=B2+B3*B4', 'Start plus slope times degrees.', '280. Only trust it for temperatures like the ones in your data.')],
  s3x9: [sort('Which split could reveal the paradox?', ['Worth trying', 'Will not help'], [['Easy cases and hard cases', 0], ['Weekdays and weekends', 0], ['Rows with an even or odd number', 1], ['New customers and regulars', 0]], 'Split by things that change the result, not by chance.')],
  s3y2: [mc('A poll says 60% ± 4%. Which sentence is safe to say?', ['A clear majority says yes', 'Exactly 60 of 100 people say yes', 'Up to 96% of the people say yes'], 'Even the low end, 56%, is above half.')],
  s3z1: [mc('You have only 300 users. What kind of change can you hope to see?', ['A big one', 'A tiny one', 'Any change at all'], 'So test bold ideas first, not a new shade of blue.')],
  s3q1: [mc('r is 0.02, but the scatter plot looks like a perfect U. What happened?', ['r only measures straight lines', 'The chart was drawn upside down', 'The two columns were swapped'], 'Always draw the points before you trust r.')],
  s3q2: [mc('70% of late orders come from Cubao. 70% of ALL orders come from Cubao. What do you conclude?', ['Cubao is not worse than the others', 'Cubao is the main problem to fix', 'Cubao should stop taking orders'], 'Compare the share of problems with the share of everything.')],
  s3r1: [sheet('How far is the mean above the median? Mean minus median.', WAITS, '=AVERAGE(B2:B6)-MEDIAN(B2:B6)', 'AVERAGE(range) minus MEDIAN(range).', '6 minutes. The 44 pulls the mean from 14 up to 20.', ['AVERAGE', 'MEDIAN'])],
  s3r2: [sheet('Store B had 20 complaints from 1,000 customers. How many is that per 100 customers?', [['Store', 'Complaints', 'Customers'], ['A', 50, 10000], ['B', 20, 1000]], '=B3/C3*100', 'Complaints ÷ customers × 100.', '2 per 100. Store A has only 0.5.')],
  s3r3: [mc('A headline says "Risk up 100%!" It went from 1 to 2 in 10,000. What would you write?', ['"The risk went from 1 to 2 in 10,000"', '"The risk has become twice as scary"', '"The risk is up by 100 points"'], 'Give both numbers and people can judge for themselves.')],
  s3s1: [mc('p = 0.03 and the limit was 0.05. The change is 0.1%. What do you say?', ['Probably real, but too small to matter', 'Probably luck, because 0.1% is small', 'A huge success, because p is so low'], '"Significant" says it is likely real. It does not say it is important.')],
  s3s2: [mc('After the best month ever, sales fall a little. What is the most likely reason?', ['The best month also had some luck', 'The team became lazy right after it', 'The customers noticed the success'], 'Records are hard to repeat. Compare with a normal month.')],
  s3t1: [bl('In y = 40 + 8x, the slope is ___.', ['8', '40', 'x'], 'When x goes up by 1, y goes up by 8.')],
  s3t2: [mc('You ask people at your café how they like cafés. What is wrong?', ['Everyone you ask already goes to one', 'You should ask them on a Sunday', 'The question is too short to answer'], 'People who dislike cafés are not there to say so.')],
  s3t3: [sheet('Q1 is 20 and Q3 is 30. Where is the upper fence?', [['What', 'Value'], ['Q1', 20], ['Q3', 30]], '=B3+1.5*(B3-B2)', 'Q3 + 1.5 × (Q3 − Q1).', '45. Anything above it deserves a look.')],

  // Stage 4
  s4l1: [
    match('Match the spreadsheet word to the database word.', [['Tab', 'Table'], ['Row', 'Record'], ['Column header', 'Field name']], 'Same ideas, bigger house.'),
    tf('Databases: true or false?', [['One database can hold many tables', true], ['Many people can use it at the same time', true], ['You have to open a file and scroll to find something', false]], 'You ask, and the database brings you only the rows you want.'),
  ],
  s4l4: [mc("WHERE drink = 'Tea' OR drink = 'Mocha' AND price > 5. Which rows of Tea do you get?", ['All of them, because AND is read first', 'Only the ones over 5, like the Mochas', 'None, because the query has an error'], 'AND goes before OR. Use brackets to say what you mean.')],
  s4l10: [sql('Which cities do the plant shop customers come from? Show each city once.', 'shop', 'SELECT DISTINCT city FROM customers', 'SELECT DISTINCT city FROM customers', 'Austin, Denver and Chicago.')],
  s4x1: [sql("Show the title and plays of songs with 100 to 300 plays.", 'music', 'SELECT title, plays FROM songs WHERE plays BETWEEN 100 AND 300', 'WHERE plays BETWEEN 100 AND 300', 'BETWEEN includes both ends.')],
  s4x3: [sqlFrom('Show title and hours: plays × minutes ÷ 60, rounded to 1 decimal.', 'music', 'SELECT title, ROUND(', 'SELECT title, ROUND(plays * minutes / 60, 1) AS hours FROM songs', 'ROUND(plays * minutes / 60, 1) AS hours FROM songs', 'Now you know how many hours of your life went into each song.')],
  s4x4: [sql('How many different customers have ordered something?', 'shop', 'SELECT COUNT(DISTINCT customer_id) FROM orders', 'COUNT(DISTINCT customer_id) from orders.', '4 customers made 8 orders.')],
  s4x5: [
    sql('Show all sales sorted by day (A to Z), then by price, highest first.', 'coffee', 'SELECT * FROM sales ORDER BY day, price DESC', 'ORDER BY day, price DESC', 'Alphabetical days start with Fri. For real calendars, sort by a date.'),
    mc('ORDER BY city, name DESC. What is sorted from Z to A?', ['Only the names inside each city', 'Both the cities and the names', 'Only the cities, not the names'], 'DESC belongs to the one column right before it.'),
  ],
  s4x6: [sql('For each rider type, count the trips per day of June 1 and June 2 (2026-06-01, 2026-06-02). Show day, rider and trips.', 'bikes', "SELECT day, rider, COUNT(*) AS trips FROM trips WHERE day IN ('2026-06-01', '2026-06-02') GROUP BY day, rider", "WHERE day IN ('2026-06-01', '2026-06-02') GROUP BY day, rider", 'One row for each day and rider type that really occurred.')],
  s4x9: [sql('Show every customer name in capital letters. Call the column big_name.', 'shop', 'SELECT UPPER(name) AS big_name FROM customers', 'UPPER(name) AS big_name', 'Handy when names were typed in different ways.')],
  s4l12: [
    sqlFrom("Label songs 'Hit' with 300 plays or more, 'Known' with 100 or more, else 'Quiet'. Show title and label.", 'music', 'SELECT title, CASE ', "SELECT title, CASE WHEN plays >= 300 THEN 'Hit' WHEN plays >= 100 THEN 'Known' ELSE 'Quiet' END AS label FROM songs", "WHEN plays >= 300 THEN 'Hit' WHEN plays >= 100 THEN 'Known' ELSE 'Quiet' END AS label FROM songs", 'SQL takes the first line that is true, so start with the highest.'),
    build('Build a CASE that marks big orders.', ['CASE', "WHEN total > 40 THEN 'big'", "ELSE 'small'", 'END'], ['GROUP BY', 'WHERE'], 'Every CASE needs an END.'),
  ],
  s4l13: [
    sql('Show the drink and price of the most expensive sale. Use a subquery with MAX.', 'coffee', 'SELECT drink, price FROM sales WHERE price = (SELECT MAX(price) FROM sales)', 'WHERE price = (SELECT MAX(price) FROM sales)', 'A large Mocha for 5.75.'),
    mc('What does the database do first here: WHERE price > (SELECT AVG(price) FROM sales)?', ['It works out the average', 'It sorts all of the prices', 'It deletes the cheap rows'], 'Inside out: first the brackets, then the rest.'),
  ],
  s4l14: [
    sqlFrom('Finish the query: show the artists with more than 600 plays in total (artist and plays).', 'music', 'WITH totals AS (SELECT artist, SUM(plays) AS plays FROM songs GROUP BY artist) ', 'WITH totals AS (SELECT artist, SUM(plays) AS plays FROM songs GROUP BY artist) SELECT artist, plays FROM totals WHERE plays > 600', 'SELECT artist, plays FROM totals WHERE plays > 600', 'Use the name totals like any other table.'),
    mc('What happens to a CTE when the query is finished?', ['It is gone, it only lives inside that query', 'It stays in the database as a new table', 'It is sent to everyone who uses the table'], 'For something that stays, make a view or a table.'),
  ],
  s4y1: [mc('A table has 8 users and 3 of them have no referrer. What does COUNT(referrer) say?', ['5', '8', '3'], 'COUNT(column) skips the empty ones.')],
  s4y2: [sqlFrom('How many days was each user signed up on 2026-03-31? Show name and days.', 'app', "SELECT name, julianday('2026-03-31') ", "SELECT name, julianday('2026-03-31') - julianday(signup_date) AS days FROM users", '- julianday(signup_date) AS days FROM users', 'Dates become numbers, and numbers can be subtracted.')],
  s4y3: [mc('You want to keep the NEWEST of each group instead of the first. What do you change?', ['ORDER BY id DESC inside OVER', 'WHERE rn = 2 at the very end', 'PARTITION BY id in the middle'], 'Turn the order around, then number 1 is the newest.')],
  s4y4: [mc('Why is avg3 on day 1 the same as the sales of day 1?', ['There are no days before it to average', 'The first day is always an average day', 'The window starts with the third day'], 'The window is as big as it can be. On day 1 that is one row.')],
  s4y5: [
    sqlFrom("Count the sales per size group: 'small cup' for Small, 'bigger cup' for the others. Show cup and sales.", 'coffee', "SELECT CASE WHEN size = 'Small' THEN 'small cup' ", "SELECT CASE WHEN size = 'Small' THEN 'small cup' ELSE 'bigger cup' END AS cup, COUNT(*) AS sales FROM sales GROUP BY cup", "ELSE 'bigger cup' END AS cup, COUNT(*) AS sales FROM sales GROUP BY cup", 'You can group by a label that you just made up.'),
    mc('Why put buckets in SQL and not in the chart tool?', ['Everyone who uses the query gets the same buckets', 'Charts are not able to show more than two buckets', 'The database is not allowed to send raw numbers'], 'One definition, used everywhere.'),
  ],
  s4y6: [mc('The March group has 0 people who came back. The data ends in March. What does that mean?', ['They had no later month to come back in', 'All of the March users left the app', 'The login table lost all of its rows'], 'A new group always looks bad at first. Give it time.')],
  s4z1: [mc('You want to see tomorrow\'s sales next to today\'s. What do you use?', ['LEAD(sales) OVER (ORDER BY day)', 'LAG(sales) OVER (ORDER BY day)', 'MAX(sales) OVER (ORDER BY day)'], 'LAG looks back, LEAD looks ahead.')],
  s4z2: [
    sqlFrom('What share of all plays does each artist have? Show artist and pct (1 decimal).', 'music', 'SELECT artist, ROUND(100.0 * SUM(plays) ', 'SELECT artist, ROUND(100.0 * SUM(plays) / SUM(SUM(plays)) OVER (), 1) AS pct FROM songs GROUP BY artist', '/ SUM(SUM(plays)) OVER (), 1) AS pct FROM songs GROUP BY artist', 'The inner SUM is per artist, the outer one adds up all artists.'),
    mc('Why does this use OVER () and not a second query?', ['One pass gives you the parts and the whole', 'A second query would give another total', 'OVER () makes the percentages add up to 1'], 'Less to write, and both numbers come from the same rows.'),
  ],
  s4z3: [
    mc('NTILE(4) on 100 customers, sorted by spending from high to low. Who is in bucket 1?', ['The 25 who spend the most', 'The 4 who spend the most', 'The 25 who spend the least'], '100 customers in 4 equal groups.'),
    mc('10 songs, NTILE(4). How big are the buckets?', ['3, 3, 2 and 2', '4, 4, 1 and 1', '2.5 in each one'], 'The first buckets take the extra rows.'),
  ],
  s4z4: [mc('One query gives you 3 columns, the other gives you 2. What does UNION do?', ['It fails, both need the same number', 'It leaves the third column empty', 'It takes only the first two columns'], 'Same number of columns, in the same order.')],
  s4z5: [
    sql('Show the names of customers who have never ordered. Use NOT EXISTS.', 'shop', 'SELECT name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)', 'The example query has everything you need.', 'Only Ana.'),
    mc('Why is it SELECT 1 inside EXISTS?', ['Only the existence of a row matters, not its content', 'Because EXISTS can only find the first customer', 'Because the result has to be a number, not a text'], 'You could write SELECT * there and get the same answer.'),
  ],
  s4z6: [mc('Someone was active on days 5, 6, 7, 11 and 12. How many streaks are there?', ['2', '5', '3'], '5 to 7, and 11 to 12.')],
  s4z7: [mc('What stops a recursive CTE from running forever?', ['A WHERE that becomes false at some point', 'The word RECURSIVE at the beginning', 'The number of tables in the database'], 'Always write the stop condition first.')],
  s4p2: [mc('Why a.id < b.id and not a.id <> b.id?', ['So each pair shows up only once', 'So the query sorts the songs by id', 'So a song can be paired with itself'], 'With <> you get A with B, and B with A.')],
  s4p3: [
    sqlFrom('For each customer_id, list the ordered items in one cell, separated by a comma and a space.', 'shop', 'SELECT customer_id, ', "SELECT customer_id, GROUP_CONCAT(item, ', ') FROM orders GROUP BY customer_id", "GROUP_CONCAT(item, ', ') FROM orders GROUP BY customer_id", 'Nice for people to read. For calculations, keep one row per item.'),
    mc('Why not store lists like "Pothos, Cactus" in a table?', ['You cannot count or join the single items', 'Commas are not allowed inside a database', 'The list would be sorted by the database'], 'Make lists at the end, for reading only.'),
  ],
  s4p4: [mc('Two songs share the most plays. What does LIMIT 1 OFFSET 1 give you?', ['The other song in first place', 'The song in second place', 'Both of the songs in first place'], 'With ties, use DENSE_RANK and keep rank 2. Interviewers love this follow-up.')],
  s4q2: [sqlFrom('Do it per customer: show customer_id, id and so_far, the running total of each customer.', 'shop', 'SELECT customer_id, id, SUM(total) OVER (', 'SELECT customer_id, id, SUM(total) OVER (PARTITION BY customer_id ORDER BY id) AS so_far FROM orders', 'PARTITION BY customer_id ORDER BY id) AS so_far FROM orders', 'PARTITION BY starts the sum again for each customer.')],
  s4r1: [sql('Profile the songs table: how many rows, and how many different artists? Call them songs and artists.', 'music', 'SELECT COUNT(*) AS songs, COUNT(DISTINCT artist) AS artists FROM songs', 'COUNT(*) and COUNT(DISTINCT artist).', '10 songs by 4 artists.')],
  s4s1: [mc('Which filter runs before the groups are made?', ['WHERE', 'HAVING', 'LIMIT'], 'WHERE filters rows, HAVING filters groups.')],
  s4s2: [mc('A race ends with a tie for first place. What place does the next runner get with RANK?', ['3', '2', '1'], 'RANK leaves a gap: 1, 1, 3. DENSE_RANK would say 2.')],
  s4t1: [sql('How many logins were there in January 2026? (login_date starts with 2026-01)', 'app', "SELECT COUNT(*) FROM logins WHERE login_date LIKE '2026-01%'", "WHERE login_date LIKE '2026-01%'", '2 logins. BETWEEN with two dates works as well.')],
  s4t2: [sqlFrom('How much money was counted twice? Show the sum of the extra copies.', 'app', 'WITH d AS (SELECT amount, COUNT(*) AS copies FROM payments GROUP BY user_id, paid_on, amount) ', 'WITH d AS (SELECT amount, COUNT(*) AS copies FROM payments GROUP BY user_id, paid_on, amount) SELECT SUM(amount * (copies - 1)) FROM d', 'SELECT SUM(amount * (copies - 1)) FROM d', '24: two payments of 12 were stored twice. Now it is a finding, not a feeling.')],
  s4t3: [sql('How many users does each plan have in total? Show plan and users.', 'app', 'SELECT plan, COUNT(*) AS users FROM users GROUP BY plan', 'GROUP BY plan on the users table.', '4 free and 4 pro. Now "active users" can become a share.')],
  s4n1: [sql('How much money does each size bring in? Show size and revenue, highest first.', 'coffee', 'SELECT size, SUM(price) AS revenue FROM sales GROUP BY size ORDER BY revenue DESC', 'SUM(price) AS revenue, GROUP BY size, ORDER BY revenue DESC.', 'Large cups bring in the most, although Medium sells more often.')],
  s4n2: [sql('How many cups were sold at 4pm or later (hour 16 and up)? Call it late_cups.', 'coffee', 'SELECT COUNT(*) AS late_cups FROM sales WHERE hour >= 16', 'WHERE hour >= 16', 'Three. Useful when the owner asks if she can close earlier.')],
};
