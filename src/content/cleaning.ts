import { build, chartpick, code, ex, fx, L, list, match, mc, odd, ord, rc, rec, reflect, sheet, sort, spot, sql, sqlFrom, tf } from './build';

// Stage 7: Cleaning Data. The SQL runs on the "fair" dataset: 125 cat fair sign-ups, typed by hand.
// Numbers quoted in the text (125 rows, 120 people, 52,000 paid…) are the real results on that table.

/** The city clean-up used in cl23 and the boss level. */
const CITY_CASE =
  "CASE WHEN LOWER(TRIM(city)) IN ('qc', 'quezon city') THEN 'Quezon City' WHEN LOWER(TRIM(city)) IN ('makati', 'makati city') THEN 'Makati' WHEN LOWER(TRIM(city)) = 'manila' THEN 'Manila' WHEN LOWER(TRIM(city)) = 'taguig' THEN 'Taguig' ELSE 'Unknown' END AS clean_city";

export const cleaning = [
  L('cl1', 7, 'Where messy data comes from', 5, [
    ex('Nobody makes a mess on purpose', 'Data gets messy because people and machines each have their own habits. One person types QC, another types Quezon City. One app writes 2026-05-06, another writes 05/06/2026. Cleaning is how you make them agree.', list(['People typing: spelling, spaces, capitals', 'Machines: different date and number formats', 'Copying: rows pasted twice, totals mixed in', 'Time: renamed columns, changed rules'], 'Where the mess starts')),
    match('Match the mess to its most likely cause.', [['"Makati" and "makati "', 'Two people typing'], ['The same sign-up twice', 'A form sent two times'], ['Every rating in May is 0', 'A survey question that was switched off']], 'Finding the cause helps you stop it next time.'),
    mc('Why does messy data matter so much?', ['Totals and groups come out wrong, even when the formula is right', 'The file becomes so big that the formulas cannot open it anymore', 'Charts refuse to draw when a column has spelling mistakes in it'], 'A perfect query on messy data still gives a wrong answer.'),
    mc('A list has 40 customers from "QC", 60 from "Quezon City" and 70 from "Makati". A chart puts Makati first. What went wrong?', ['One city was split into two spellings', 'Makati has the most loyal customers', 'The chart should have been a pie'], 'Together, Quezon City has 100 customers.'),
  ], [rc('"QC" and "Quezon City" in one column make the city total...', ['Split and too small', 'Exactly right', 'Twice as big'])]),

  L('cl2', 7, 'Raw stays raw', 4, [
    ex('Three places, three jobs', 'Before you fix anything, set up three places: raw, clean and log. You can always rebuild the clean copy from the raw file, but nobody can rebuild a raw file you edited.', list(['raw: the file exactly as it arrived, never edited', 'clean: the tidy copy you analyze', 'log: what you changed, and why'])),
    ord('Put a cleaning job in order.', ['Save the raw file', 'Make a copy to work on', 'Look before you fix', 'Clean one problem at a time', 'Compare the totals with the raw file'], 'Look first, fix second, check last.'),
    tf('Raw and clean: true or false?', [['It is fine to edit the raw file if the change is small', false], ['With a safe raw file you can always start again', true], ['Good cleaning steps can be repeated next month', true]], 'Small edits to raw files are the ones nobody remembers.'),
    mc('Halfway through, a wrong replace changed 300 names. What saves you?', ['The raw file you never touched', 'Pressing Save again', 'Sorting the names from A to Z'], 'That is exactly what the raw copy is for.'),
  ], [rc('The file you never edit is the...', ['Raw file', 'Clean file', 'Log'])]),

  L('cl3', 7, 'Keep a cleaning log', 4, [
    ex('Write it down as you go', 'A cleaning log is a short list of every change: the problem, the fix, how many rows it touched and why. When someone asks "why is this number different?", the log answers for you.', rec('One line of a log', [['Problem', 'Payments typed as P350'], ['Fix', 'Removed the P and made them numbers'], ['Rows', '22'], ['Why', 'So they can be added up']])),
    sort('Does it belong in the cleaning log?', ['Log it', 'No need'], [['Removed 5 repeated sign-ups', 0], ['Counted QC as Quezon City', 0], ['Changed the header font', 1], ['Left 10 payments blank', 0], ['Scrolled down to row 125', 1]], 'Log anything that could change an answer.'),
    mc('Which log entry will still make sense in six months?', ['Removed 5 repeated sign-ups (same email after tidying)', 'Fixed the rows that looked a bit strange, all good now', 'Cleaned the data carefully and checked it two times'], 'It says what, how many and how you decided.'),
    match('Match each part of a log line to what it says.', [['Problem', 'What was wrong'], ['Fix', 'What you did'], ['Rows', 'How many it touched'], ['Why', 'The reason for your choice']], 'Four short answers, one line.'),
  ], [rc('A good cleaning log says what changed, how many rows, and...', ['Why', 'Which font', 'Who typed it first'])]),

  L('cl4', 7, 'Look before you fix', 6, [
    ex('A two-minute check-up', 'Profile the table before you change it. Count the rows, count what is filled in, and count the different spellings. This table is a real cat fair sign-up sheet: 125 rows, typed by hand.', code('SELECT COUNT(*) AS total,\n  COUNT(city) AS with_city,\n  COUNT(DISTINCT city) AS spellings\nFROM signups', 'total: 125, with_city: 117, spellings: 14')),
    mc('The fair only visited 4 cities, but there are 14 spellings. What should you expect?', ['Group totals will be split until you tidy the names', 'The fair must have visited 14 different cities', 'COUNT(DISTINCT) does not work on text columns'], 'Fourteen labels for four places means every count is too small.'),
    sql('How many sign-ups are in the table? Call it total.', 'fair', 'SELECT COUNT(*) AS total FROM signups', 'COUNT(*) counts rows.', '125 rows. Write this number down: you will compare with it later.'),
    sql('List every spelling of ticket and how often it appears. Call the count n.', 'fair', 'SELECT ticket, COUNT(*) AS n FROM signups GROUP BY ticket', 'GROUP BY ticket, then COUNT(*).', 'Six labels for three ticket types: capitals and a sneaky space.'),
  ], [rc('Counting DISTINCT values in a text column quickly shows...', ['Extra spellings', 'Missing rows', 'The average'])]),

  L('cl5', 7, 'Spaces you cannot see', 6, [
    ex('The invisible difference', '"Manila" and "Manila " look the same to you. To a computer they are two different texts, because one has a space at the end. TRIM removes spaces at the start and end, and squeezes double spaces in the middle.', fx('=TRIM("  Manila ")', 'Manila', 'LEN counts every character, even the invisible ones.')),
    sheet('B2 looks like it has 6 letters. How many characters does it really have?', [['Name', 'City'], ['Ana', 'Manila '], ['Ben', ' Makati'], ['Carla', 'Taguig'], ['Dino', 'Manila']], '=LEN(B2)', 'LEN counts the characters in a cell.', 'Seven: six letters and one hidden space.', ['LEN']),
    sheet('Clean up B3 by removing the extra space.', [['Name', 'City'], ['Ana', 'Manila '], ['Ben', ' Makati'], ['Carla', 'Taguig'], ['Dino', 'Manila']], '=TRIM(B3)', 'TRIM( ) goes around the cell.', 'Now it matches every other Makati.', ['TRIM']),
    sql('How many sign-ups have a city with spaces at the start or end? Compare city with TRIM(city).', 'fair', 'SELECT COUNT(*) FROM signups WHERE city <> TRIM(city)', 'WHERE city <> TRIM(city) keeps the rows that change when trimmed.', 'Eight rows would have been left out of their own city.'),
    mc('=COUNTIF(B2:B5, "Manila") gives 1, but you can see two. Why?', ['One of them has a space at the end', 'COUNTIF only counts numbers', 'The cells are the wrong color'], 'Trim first, count second.'),
  ], [rc('Which function removes hidden spaces around a text?', ['TRIM', 'LEN', 'LEFT'])]),

  L('cl6', 7, 'Capitals: pick one style', 6, [
    ex('Lower, upper, proper', 'VIP, vip and Vip should be one group. Choose a style for each column and apply it to every row: lower case for emails and codes, Proper Case for names and cities.', list(['LOWER("ANA@MAIL.COM") gives ana@mail.com', 'PROPER("ana reyes") gives Ana Reyes', 'UPPER("mnl-04") gives MNL-04'])),
    sheet('Tidy the name in A2: no extra spaces, and Proper Case.', [['Name', 'Email'], ['  ana reyes', 'ANA.REYES@MAIL.COM'], ['BEN SANTOS', 'ben@mail.com'], ['Carla Lim', 'Carla@Mail.com']], '=PROPER(TRIM(A2))', 'Put TRIM inside PROPER.', 'Two fixes in one formula.', ['PROPER', 'TRIM']),
    sheet('Turn the email in B2 into lower case.', [['Name', 'Email'], ['  ana reyes', 'ANA.REYES@MAIL.COM'], ['BEN SANTOS', 'ben@mail.com'], ['Carla Lim', 'Carla@Mail.com']], '=LOWER(B2)', 'LOWER( ) goes around the cell.', 'Emails are safe to lower-case, so they can be compared.', ['LOWER']),
    sql('Count people per ticket type after tidying. Show LOWER(TRIM(ticket)) as type, and the count as people.', 'fair', 'SELECT LOWER(TRIM(ticket)) AS type, COUNT(*) AS people FROM signups GROUP BY type', 'Put LOWER and TRIM around ticket, then GROUP BY type.', 'Six labels became three: regular, student and vip.'),
    mc('PROPER turns "SM MOA" into "Sm Moa". What should you do about names like that?', ['Fix them with a short list of exceptions', 'Switch the whole column to lower case', 'Delete the rows with short names'], 'Every rule has a few exceptions. Keep them in a small list.'),
  ], [rc('Before comparing emails, make them all...', ['Lower case', 'Proper Case', 'Bold'])]),

  L('cl7', 7, 'One city, five spellings', 6, [
    ex('Use a mapping table', 'Trimming and capitals cannot turn QC into Quezon City. For that you need a mapping table: a small list with what people typed on the left and the name you want on the right. Look every value up in it.', rec('A tiny mapping table', [['QC', 'Quezon City'], ['quezon city', 'Quezon City'], ['Makati City', 'Makati']])),
    sheet('Use XLOOKUP to find the correct name for "Makati City".', [['Typed', 'Correct'], ['QC', 'Quezon City'], ['Makati City', 'Makati'], ['MNL', 'Manila'], ['Taguig', 'Taguig']], '=XLOOKUP("Makati City",A2:A5,B2:B5)', 'What to find, where to look, what to bring back.', 'One lookup fixes every row that was typed that way.', ['XLOOKUP']),
    sql("How many sign-ups are from Quezon City, counting 'quezon city' and 'qc' in any style?", 'fair', "SELECT COUNT(*) FROM signups WHERE LOWER(TRIM(city)) IN ('quezon city', 'qc')", 'Tidy the city with LOWER(TRIM(city)), then use IN with both spellings.', '38 people. Counting only "Quezon City" would have found about half of them.'),
    mc('Why is a mapping table better than fixing cells by hand?', ['It works again on next month\'s file', 'It uses more columns', 'It deletes the odd rows for you'], 'New spelling? Add one line to the list.'),
    odd('Which one is a different city, not another spelling?', ['Taguig', 'QC', 'quezon city', 'QUEZON CITY'], 'The other three are all Quezon City.'),
  ], [rc('A list of "what was typed" and "what it should be" is a...', ['Mapping table', 'Pivot table', 'Primary key'])]),

  L('cl8', 7, 'Find and replace, carefully', 6, [
    ex('It replaces every match', 'SUBSTITUTE in spreadsheets and REPLACE in SQL swap one piece of text for another, everywhere they find it. That is quick, and a little dangerous: check what else contains the same letters.', fx('=SUBSTITUTE("P350", "P", "")', '350', 'In SQL: REPLACE(paid, \'P\', \'\')')),
    sheet('Remove the "SKU-" part from A2.', [['Code', 'Price'], ['SKU-104', 'P350'], ['SKU-221', 'P1,200'], ['SKU-305', 'P85']], '=SUBSTITUTE(A2,"SKU-","")', 'SUBSTITUTE(where, what to find, what to put instead). Two quotes "" mean nothing.', 'Only the number part is left.', ['SUBSTITUTE']),
    mc('You replace "ana" with "Anna" in a whole sheet. What else could change?', ['Words like "Banana" that contain the same letters', 'Only the cells that say exactly "ana"', 'Cells in other files with the same name'], 'Use "match entire cell" when you mean the whole word.'),
    sql("For the rows where paid starts with P, show id and paid without the P. Call it amount.", 'fair', "SELECT id, REPLACE(paid, 'P', '') AS amount FROM signups WHERE paid LIKE 'P%'", "REPLACE(paid, 'P', '') removes the letter. LIKE 'P%' finds the rows.", '22 rows. They are still text for now: the next lesson turns them into numbers.'),
  ], [rc("In SQL, REPLACE(paid, 'P', '') does what?", ['Removes every P', 'Adds a P', 'Finds rows with P'])]),

  L('cl9', 7, 'Numbers trapped in text', 7, [
    ex('It looks like a number', '"P350" and "1,200" look like numbers, but they are stored as text. SUM quietly skips them, so your total is too small and nothing warns you. Remove the symbols, then convert.', list(['Currency signs: P350, $12', 'Commas: 1,200', 'Spaces and words: "350 pesos"', 'In Sheets: VALUE( ). In SQL: CAST( ... AS INTEGER)'], 'What traps a number')),
    sheet('What does the SUM of column B give right now?', [['Name', 'Paid'], ['Ana', 350], ['Ben', 'P350'], ['Carla', '1,200 pesos'], ['Dino', 200]], '=SUM(B2:B5)', 'Just add up the column and look closely at the result.', 'Only 550. Ben and Carla were skipped without any warning.'),
    sheet('Turn Ben\'s "P350" (B3) into a real number.', [['Name', 'Paid'], ['Ana', 350], ['Ben', 'P350'], ['Carla', '1,200 pesos'], ['Dino', 200]], '=VALUE(SUBSTITUTE(B3,"P",""))', 'Remove the P with SUBSTITUTE, then wrap it in VALUE.', 'Now it can be added, averaged and sorted.', ['VALUE']),
    sqlFrom('Add up everything that was paid. Finish the query and call the result total.', 'fair', "SELECT SUM(CAST(REPLACE(REPLACE(paid, 'P', ''), ',', '') ", "SELECT SUM(CAST(REPLACE(REPLACE(paid, 'P', ''), ',', '') AS INTEGER)) AS total FROM signups", 'CAST needs AS INTEGER) and SUM needs its closing bracket. Then AS total FROM signups.', '52,000. The two REPLACE calls remove the P and the comma first.'),
    mc('Without cleaning, CAST(paid AS INTEGER) adds up to only 32,009. Why?', ['"P350" becomes 0 and "1,200" becomes 1', 'Rows with a P are counted two times', 'SUM leaves out numbers above 1,000'], 'CAST reads until it meets something that is not a digit.'),
  ], [rc('SUM gives a total that is too small. A common reason?', ['Some numbers are stored as text', 'There are too many rows', 'The column is too wide'])]),

  L('cl10', 7, 'Two date styles in one column', 7, [
    ex('Which one is the month?', '05/06/2026 could be May 6 or June 5. Both are correct somewhere. Never guess: look for a day above 12, or ask the person who made the file. Then store dates as year-month-day, which can only be read one way.', rec('One date, two meanings', [['Month first', 'May 6, 2026'], ['Day first', 'June 5, 2026'], ['Year first', '2026-05-06, no doubt']])),
    mc('Which date proves that this file writes the month first?', ['05/19/2026', '05/06/2026', '03/04/2026'], 'There is no month 19, so 19 must be the day.'),
    sql('How many sign-ups have a date written with slashes?', 'fair', "SELECT COUNT(*) FROM signups WHERE signed_up LIKE '%/%'", "LIKE '%/%' finds any text with a slash in it.", '24 of 125. The rest are already year-month-day.'),
    sqlFrom('Rebuild the slash dates (month/day/year) as year-month-day. Show id and the new date as iso.', 'fair', "SELECT id, SUBSTR(signed_up, 7, 4) || '-' || SUBSTR(signed_up, 1, 2) || '-' || ", "SELECT id, SUBSTR(signed_up, 7, 4) || '-' || SUBSTR(signed_up, 1, 2) || '-' || SUBSTR(signed_up, 4, 2) AS iso FROM signups WHERE signed_up LIKE '%/%'", 'The day starts at character 4 and is 2 long. Then AS iso, FROM and WHERE.', '05/26/2026 became 2026-05-26, and now it sorts correctly.'),
    mc('How do you stop this from happening on next year\'s form?', ['Use a date picker that saves year-month-day', 'Print a reminder to type dates carefully', 'Make the date box bigger on the screen'], 'If nobody types the date, nobody types it wrong.'),
  ], [rc('The safest way to write May 6, 2026 in a file is...', ['2026-05-06', '05/06/2026', '6/5/26'])]),

  L('cl11', 7, 'Blank, zero, n/a and NULL', 6, [
    ex('Four kinds of "nothing"', 'NULL means nobody recorded anything. An empty text means someone recorded nothing. "n/a" is a word somebody typed. And 0 is a real number. Mixing them up changes your counts and averages.', list(['COUNT(city) skips NULL', 'COUNT(city) counts an empty text as filled in', 'AVG treats 0 as a real zero', '"n/a" in a number column breaks the math'])),
    sort('A real value, or missing?', ['A real value', 'Missing'], [['Pets: 0', 0], ['Age: n/a', 1], ['An empty cell', 1], ['Age: -999', 1], ['Free ticket, paid: 0', 0]], 'Some old systems write -999 when they mean "unknown".'),
    sql("Count the sign-ups with no usable city: NULL, or empty after TRIM.", 'fair', "SELECT COUNT(*) FROM signups WHERE city IS NULL OR TRIM(city) = ''", "Two checks joined by OR: city IS NULL, and TRIM(city) = ''.", 'Ten: eight NULL and two empty texts. Checking only one kind would miss some.'),
    sql("How many ages are missing? Count the rows where age is an empty text or 'n/a'.", 'fair', "SELECT COUNT(*) FROM signups WHERE age IN ('', 'n/a')", "IN ('', 'n/a') checks for both.", '13 people did not give an age.'),
    mc('A survey tool writes 0 when someone skips a question. What does that do to the average?', ['It drags the average down', 'Nothing at all', 'It pushes the average up'], 'Skipped answers are being counted as the worst possible score.'),
  ], [rc('Which one is a real value, not missing data?', ['0', 'NULL', 'n/a'])]),

  L('cl12', 7, 'Why is it missing?', 5, [
    ex('Three stories behind a blank', 'Sometimes a value is missing by chance: a few forms got wet. Sometimes another column explains it: cash buyers leave no email. And sometimes the value itself is the reason: unhappy guests skip the rating. The last kind can fool you completely.', list(['By chance: annoying, but fair', 'Explained by another column: compare inside those groups', 'Because of the value itself: your result is tilted'])),
    match('Match each blank to its story.', [['A few forms got wet in the rain', 'By chance'], ['Cash buyers never give an email', 'Explained by another column'], ['Unhappy guests skip the rating', 'Because of the value itself']], 'Always ask why before you decide what to do.'),
    mc('60% of happy guests left a rating, but only 12% of unhappy ones did. The average is 4.7. What do you say?', ['The real average is probably lower', 'The real average is exactly 4.7', 'Ratings are useless'], 'The people who would have pulled it down stayed quiet.'),
    mc('How can you check whether missing emails are random?', ['Compare the rows with and without an email', 'Delete the rows with gaps and count again', 'Count how many letters each email has'], 'If most of them come from one branch or one payment type, it is not random.'),
  ], [rc('Unhappy guests skip the rating question. The average rating is probably...', ['Too high', 'Too low', 'Exactly right'])]),

  L('cl13', 7, 'Drop it, fill it or flag it', 6, [
    ex('Three honest choices', 'Drop a row when only a few are missing and they are random. Fill a gap when there is a sensible value, like the median of the same group. Flag it when you are not sure: keep the row and mark it. Never fill anything in silence.', fx('=IF(ISBLANK(B3), 13, B3)', 'The value, or 13 if it is empty', 'Add a column called "filled" so everyone can see it.')),
    sheet('What is the median wait at Cubao? (B2 to B4, the blank is skipped)', [['Branch', 'Wait'], ['Cubao', 12], ['Cubao', ''], ['Cubao', 14], ['Taguig', 30], ['Taguig', 34]], '=MEDIAN(B2:B4)', 'MEDIAN ignores empty cells.', '13 minutes: a fair guess for the missing Cubao wait.', ['MEDIAN']),
    sheet('In row 3, show the wait if there is one, otherwise 13.', [['Branch', 'Wait'], ['Cubao', 12], ['Cubao', ''], ['Cubao', 14], ['Taguig', 30], ['Taguig', 34]], '=IF(ISBLANK(B3),13,B3)', 'IF( is it blank?, use 13, use B3 ).', 'Copy it down and only the gaps change.', ['IF']),
    mc('Why use the Cubao median and not the median of the whole table?', ['Cubao waits are much shorter than Taguig waits', 'A median only works on three rows or fewer', 'The whole table has too many blank cells'], 'Fill with something typical for that group.'),
    tf('Filling gaps: true or false?', [['Filled values should be marked as filled', true], ['Filling with an average makes data look less spread out than it is', true], ['Dropping rows never changes the story', false]], 'Every choice changes something. Say which one you made.'),
  ], [rc('The safest choice when you are unsure about a missing value?', ['Keep the row and flag it', 'Fill it and say nothing', 'Delete the column'])]),

  L('cl14', 7, 'Values that cannot be right', 6, [
    ex('Write the rules down', 'Some values are impossible, and a simple rule catches them. An age is between 0 and 110. A quantity is not negative. An end date comes after its start date. A share is between 0 and 100 percent.', rec('Ages in the sign-up sheet', [['Row 18', '230'], ['Row 65', '-4'], ['Row 89', '199']])),
    sql('Show id and age for the impossible ages: above 100 or below 0. Age is text, so CAST it.', 'fair', 'SELECT id, age FROM signups WHERE CAST(age AS INTEGER) > 100 OR CAST(age AS INTEGER) < 0', 'CAST(age AS INTEGER) turns the text into a number you can compare.', 'Three rows. Small, but they bend the average age.'),
    sheet('Row 3: show "Check" if the age is below 0 or above 110, otherwise "OK".', [['Guest', 'Age'], ['Ana', 24], ['Ben', 230], ['Carla', -4], ['Dino', 31]], '=IF(OR(B3<0,B3>110),"Check","OK")', 'Put both tests inside OR( ).', 'Copy it down and the problem rows find themselves.', ['IF', 'OR']),
    mc('230 is probably 23 with an extra 0. Should you change it to 23?', ['Only if you can confirm it. If not, treat it as missing', 'Yes, an extra 0 is the only thing that could happen', 'Yes, but do not mention it so nobody gets confused'], 'It could also be 20, 30 or 32. A guess is not data.'),
    odd('Which rule would NOT catch a bad row?', ['The name contains the letter a', 'The quantity is above 0', 'The end date is after the start date', 'The discount is between 0% and 100%'], 'Good rules come from what is possible in real life.'),
  ], [rc('An age of -4 breaks a...', ['Validity rule', 'Primary key', 'Pivot table'])]),

  L('cl15', 7, 'Strange, but true?', 5, [
    ex('Errors and surprises', 'An error is wrong, so you fix it. An outlier is unusual but real, so you keep it and explain it. The tricky part is telling them apart. Do not delete a value only because you do not like it.', list(['60 coffees at 9am: an office meeting', '43 candles in one evening: a brownout', 'A trip that ends before it starts: an error'], 'What was behind it?')),
    sort('Probably an error, or could it be real?', ['Probably an error', 'Could be real'], [['A 3-year-old with a driving license', 0], ['One order of 60 coffees', 1], ['A delivery that arrived before it was sent', 0], ['One post with 50 times the usual likes', 1]], 'Impossible is an error. Unlikely deserves a question.'),
    chartpick('Tap the day you would ask about first.', 'Orders per day', [['Mon', 41], ['Tue', 38], ['Wed', 40], ['Thu', 4], ['Fri', 44]], 'Thu', 'Was it a holiday, or did only part of the file load? Low values are outliers too.'),
    mc('You keep a real outlier. How do you stop it from bending the summary?', ['Report the median, or show results with and without it', 'Leave it out quietly so the average looks normal', 'Round every number down until the average fits'], 'Be open about it, and let people see both.'),
  ], [rc('An unusual value that turns out to be real should be...', ['Kept and explained', 'Deleted', 'Changed to the average'])]),

  L('cl16', 7, 'Exact duplicates', 6, [
    ex('The same row, twice', 'Exact duplicates come from sending a form twice or pasting a file twice. They make totals too big. To find them, count how often an ID appears: more than once means trouble.', fx('=COUNTIF(A2:A6, A4)', '2 means this order is repeated')),
    sheet('How many times does the order in A4 appear in the list?', [['Order', 'Total'], ['A-1', 120], ['A-2', 90], ['A-2', 90], ['A-3', 45], ['A-4', 60]], '=COUNTIF(A2:A6,A4)', 'COUNTIF(the whole list, this cell).', 'Twice, so its 90 is counted two times.', ['COUNTIF']),
    sheet('How many different order numbers are there?', [['Order', 'Total'], ['A-1', 120], ['A-2', 90], ['A-2', 90], ['A-3', 45], ['A-4', 60]], '=COUNTUNIQUE(A2:A6)', 'Google Sheets has COUNTUNIQUE( ).', 'Four orders in five rows. In Excel, use =COUNTA(UNIQUE(A2:A6)).', ['COUNTUNIQUE']),
    mc('Two rows match: same drink, same price, same minute. Delete one?', ['Not yet. Check the order ID, two people can order the same', 'Yes. Rows that match are always the same order', 'Yes, and delete the other one too, to be safe'], 'Same details do not always mean the same order.'),
    tf('Duplicates: true or false?', [['Remove duplicates keeps the first copy it finds', true], ['Two rows with the same city are duplicates', false], ['Duplicates make totals too big', true]], 'A duplicate is the same record, not just a similar one.'),
  ], [rc('Duplicate rows make a revenue total...', ['Too big', 'Too small', 'Exactly right'])]),

  L('cl17', 7, 'Near duplicates', 6, [
    ex('Clean first, then compare', 'BEN@MAIL.COM and "ben@mail.com " belong to one person, but a computer sees two. That is why you tidy spaces and capitals before you look for repeats. Watch what happens to the count.', rec('Emails in the sign-up sheet', [['As typed', '? different emails'], ['After tidying', '? different emails']])),
    sql('Count the different emails exactly as typed. Call it raw_people.', 'fair', 'SELECT COUNT(DISTINCT email) AS raw_people FROM signups', 'COUNT(DISTINCT email)', '125. It looks like nobody signed up twice.'),
    sql('Now count them after LOWER and TRIM. Call it people.', 'fair', 'SELECT COUNT(DISTINCT LOWER(TRIM(email))) AS people FROM signups', 'Put LOWER(TRIM(email)) inside COUNT(DISTINCT ...).', '120. The repeats were hiding behind capitals and spaces.'),
    mc('The count went from 125 to 120. What did you find?', ['Five people who signed up twice', 'Five people who left the fair', 'Five emails with a typing error'], 'Same email, so almost certainly the same person.'),
    ord('Put the hunt for near duplicates in order.', ['Tidy spaces and capitals', 'Decide what makes two rows the same person', 'Find the repeated values', 'Look at a few pairs yourself', 'Remove the extra copies'], 'Always look at a few pairs before you delete.'),
  ], [rc('Before searching for repeated emails you should...', ['Tidy spaces and capitals', 'Sort by age', 'Delete the blanks'])]),

  L('cl18', 7, 'Which copy do you keep?', 7, [
    ex('Number the copies', 'When a person appears twice, decide which row wins: the first, the newest or the most complete. Then number the copies inside each group with ROW_NUMBER and keep only number 1.', code('ROW_NUMBER() OVER (\n  PARTITION BY LOWER(TRIM(email))\n  ORDER BY id\n) AS copy', 'copy 1 = the first sign-up, copy 2 = a repeat')),
    sql('Show each repeated email, tidied, and its number of copies. Call them person and copies.', 'fair', 'SELECT LOWER(TRIM(email)) AS person, COUNT(*) AS copies FROM signups GROUP BY person HAVING COUNT(*) > 1', 'GROUP BY person, then HAVING COUNT(*) > 1.', 'Five people, two copies each.'),
    sqlFrom('Keep only the first sign-up of each person. How many rows are left?', 'fair', 'WITH n AS (SELECT id, ROW_NUMBER() OVER (PARTITION BY LOWER(TRIM(email)) ORDER BY id) AS copy FROM signups) SELECT ', 'WITH n AS (SELECT id, ROW_NUMBER() OVER (PARTITION BY LOWER(TRIM(email)) ORDER BY id) AS copy FROM signups) SELECT COUNT(*) FROM n WHERE copy = 1', 'Finish with COUNT(*) FROM n WHERE copy = 1.', '120 rows, one per person.'),
    mc('A customer moved house, so there are two rows with different addresses. Which one do you keep?', ['The most recent one', 'The shortest one', 'Both, to be polite'], 'Order by date, newest first, and keep number 1.'),
    spot('This should number the copies of each email. Tap the bug.', ['ROW_NUMBER()', 'OVER (', 'PARTITION BY id', 'ORDER BY id', ')'], 2, 'PARTITION BY email', 'Every id is different, so every row would be number 1.'),
  ], [rc('To keep one row per person, number the copies with...', ['ROW_NUMBER', 'SUM', 'LIKE'])]),

  L('cl19', 7, 'Units and currencies', 6, [
    ex('Half a number', 'A number without its unit is only half a number. In 1999 a Mars spacecraft was lost because one team worked in pounds and the other in newtons. In a spreadsheet, the same mistake looks like one row that is 1,000 times too big.', list(['Weight: kg or g?', 'Distance: km or miles?', 'Money: pesos or dollars?', 'Time: minutes or hours?'], 'Always ask')),
    sheet('Show parcel B (row 3) in kilograms: divide by 1000 only when the unit is "g".', [['Parcel', 'Weight', 'Unit'], ['A', 2.5, 'kg'], ['B', 800, 'g'], ['C', 1.2, 'kg'], ['D', 450, 'g']], '=IF(C3="g",B3/1000,B3)', 'IF(the unit is g, divide, keep it).', '0.8 kg. Copy it down and every parcel uses the same unit.', ['IF']),
    sheet('Total weight of the parcels that are already in kg.', [['Parcel', 'Weight', 'Unit'], ['A', 2.5, 'kg'], ['B', 800, 'g'], ['C', 1.2, 'kg'], ['D', 450, 'g']], '=SUMIF(C2:C5,"kg",B2:B5)', 'SUMIF(units, "kg", weights).', '3.7 kg. Adding the whole column would give 1,253.7 of nothing in particular.', ['SUMIF']),
    match('Match the mix-up to the clue it leaves.', [['km and miles', 'About 1.6 times off'], ['grams and kilograms', '1,000 times off'], ['centavos and pesos', '100 times off']], 'When numbers are off by a neat factor, suspect the unit.'),
    mc('An "amount" column mixes pesos and dollars, and nothing says which is which. What do you do first?', ['Ask where the file came from', 'Assume everything is in pesos', 'Average them all'], 'Some things cannot be cleaned, only asked.'),
  ], [rc('Some weights are 1,000 times bigger than the rest. Suspect...', ['Grams mixed with kilograms', 'A slow computer', 'A sorting mistake'])]),

  L('cl20', 7, 'Split one column, join two', 6, [
    ex('One fact per cell', 'A full name is two facts in one cell. FIND tells you where the space is, and LEFT takes everything before it. Going the other way, & glues pieces together.', fx('=LEFT(A2, FIND(" ", A2) - 1)', 'Everything before the first space', 'In SQL: SUBSTR(name, 1, INSTR(name, \' \') - 1)')),
    sheet('Get the first name from A2.', [['Full name', 'City'], ['Ana Reyes', 'Manila'], ['Ben Santos', 'Makati'], ['Carla Lim', 'Taguig']], '=LEFT(A2,FIND(" ",A2)-1)', 'FIND(" ",A2) is the position of the space. Take one character less.', 'Ana. The same formula works for every row.', ['LEFT', 'FIND']),
    sheet('Make "Ben Santos (Makati)" from row 3.', [['Full name', 'City'], ['Ana Reyes', 'Manila'], ['Ben Santos', 'Makati'], ['Carla Lim', 'Taguig']], '=A3&" ("&B3&")"', 'Join the pieces with &. Text like " (" goes in quotes.', 'Labels like this are handy for charts.'),
    sql("For ids 1 to 5, show id and the part of the email before the @. Call it handle.", 'fair', "SELECT id, SUBSTR(email, 1, INSTR(email, '@') - 1) AS handle FROM signups WHERE id <= 5", "INSTR(email, '@') is the position of the @. SUBSTR takes the characters before it.", 'The same idea as LEFT and FIND.'),
    mc('You split "Maria Clara Santos" at the first space. What is the risk?', ['The first name becomes only "Maria"', 'The whole row disappears', 'Nothing, names always have two parts'], 'Names do not follow rules, so check a sample.'),
  ], [rc('To take the text before a space, combine LEFT with...', ['FIND', 'SUM', 'ROUND'])]),

  L('cl21', 7, 'Sheets made for humans', 5, [
    ex('Pretty, but hard to use', 'Many spreadsheets are made to be read, not analyzed: a big title on top, merged cells, subtotal rows, colors that mean something. For analysis you want one header row, then one row per record, and nothing else.', list(['Remove titles, notes and blank rows', 'Take out TOTAL rows', 'Unmerge cells and fill the gaps', 'Turn colors into a real column'])),
    sort('Fine for analysis, or fix it first?', ['Fine', 'Fix it first'], [['One header row at the top', 0], ['A TOTAL row in the middle', 1], ['Merged month cells', 1], ['A date in its own column', 0], ['Green cells that mean "paid"', 1]], 'If a computer cannot read the meaning, write it in a column.'),
    sheet('Add up the branches without counting the TOTAL row.', [['Branch', 'Sales'], ['Cubao', 500], ['Taguig', 300], ['TOTAL', 800], ['Malabon', 200]], '=SUMIF(A2:A5,"<>TOTAL",B2:B5)', 'In SUMIF, "<>TOTAL" means "anything except TOTAL".', '1,000. A plain SUM would give 1,800.', ['SUMIF']),
    mc('Someone colored late orders red. How do you make that usable?', ['Add a status column that says "late"', 'Use a darker red so it stands out', 'Sort the sheet by the date column'], 'Formulas and queries cannot see colors.'),
  ], [rc('A TOTAL row left inside the data makes SUM...', ['Count everything twice', 'Skip the header', 'Run faster'])]),

  L('cl22', 7, 'Stop the mess at the door', 5, [
    ex('An hour now saves a week later', 'The best cleaning is the kind you never have to do. A dropdown cannot be misspelled. A date picker only writes dates one way. A limit on age blocks 230 before it is saved.', list(['Dropdowns for things with a short list', 'Date pickers for dates', 'Limits for numbers', 'One sign-up per email'])),
    match('Match the mess to the fix on the form.', [['Five spellings of a city', 'A dropdown list'], ['Two date styles', 'A date picker'], ['An age of 230', 'A limit from 0 to 110'], ['The same person twice', 'One sign-up per email']], 'Every mess points to a missing rule.'),
    mc('Which field should stay free text?', ['Special requests', 'Home city', 'Type of ticket'], 'Open questions need open answers. Lists need lists.'),
    sql('Write a check you could run every day: how many emails have no @ in them?', 'fair', "SELECT COUNT(*) FROM signups WHERE email NOT LIKE '%@%'", "NOT LIKE '%@%' finds texts without an @.", 'Three broken emails. If this number ever grows, you want to know the same day.'),
  ], [rc('The best way to avoid five spellings of a city?', ['A dropdown list', 'A longer text box', 'A reminder email'])]),

  L('cl23', 7, 'All the fixes in one query', 7, [
    ex('One recipe, run any time', 'Put every fix in a CTE called clean, then write your question below it. The raw table stays untouched, and tomorrow the same query cleans tomorrow\'s rows too.', code("WITH clean AS (\n  SELECT LOWER(TRIM(ticket)) AS type,\n    CAST(REPLACE(REPLACE(paid, 'P', ''),\n      ',', '') AS INTEGER) AS amount\n  FROM signups\n)\nSELECT * FROM clean", 'Tidy rows, ready for any question')),
    build('Build the expression that turns "P1,200" into 1200.', ['CAST(', "REPLACE(REPLACE(paid, 'P', ''), ',', '')", 'AS INTEGER)'], ['TRIM(', 'AS TEXT)'], 'Remove the letters and commas inside, convert outside.'),
    sqlFrom('Finish it: show each type and its total amount. Call the sum total.', 'fair', "WITH clean AS (SELECT LOWER(TRIM(ticket)) AS type, CAST(REPLACE(REPLACE(paid, 'P', ''), ',', '') AS INTEGER) AS amount FROM signups) SELECT ", "WITH clean AS (SELECT LOWER(TRIM(ticket)) AS type, CAST(REPLACE(REPLACE(paid, 'P', ''), ',', '') AS INTEGER) AS amount FROM signups) SELECT type, SUM(amount) AS total FROM clean GROUP BY type", 'type, SUM(amount) AS total FROM clean GROUP BY type', 'VIP earns the most (24,000) from the fewest people.'),
    mc('Why put the cleaning in a CTE instead of repeating it in every query?', ['There is one place to read, check and fix', 'The table takes up less space on disk', 'SQL only allows REPLACE inside a CTE'], 'When a rule changes, you change it once.'),
  ], [rc('A CTE called "clean" keeps your cleaning rules...', ['In one place', 'Secret', 'Out of order'])]),

  L('cl24', 7, 'The same job in pandas', 6, [
    ex('Old friends, new names', 'Every cleaning step has a twin in pandas. Read the file as text first, so pandas cannot guess wrong, then fix one column at a time.', code('df = pd.read_csv("signups.csv", dtype=str)\ndf["email"] = df["email"].str.strip().str.lower()\ndf = df.drop_duplicates(subset="email")\ndf["paid"] = pd.to_numeric(\n  df["paid"].str.replace("P", "")\n    .str.replace(",", ""),\n  errors="coerce")', '120 tidy rows')),
    match('Match the pandas step to its spreadsheet twin.', [['.str.strip()', 'TRIM'], ['.str.lower()', 'LOWER'], ['drop_duplicates()', 'Remove duplicates'], ['pd.to_numeric()', 'VALUE']], 'You already know the ideas. Only the names are new.'),
    mc('Why read everything as text first (dtype=str)?', ['So pandas cannot turn 0917 into 917', 'So pandas can skip the empty rows', 'So the file takes up less memory'], 'You decide which columns are numbers, not the computer.'),
    ord('Put the script in order.', ['Read the file as text', 'Tidy the emails', 'Drop the repeated emails', 'Turn paid into numbers', 'Save the clean copy'], 'Tidy before you drop, or near duplicates slip through.'),
    mc('errors="coerce" turned 10 payments into NaN. What next?', ['Look at those 10 raw values', 'Delete the paid column', 'Fill them with the biggest payment'], 'NaN means "I could not read this". Find out why.'),
  ], [rc('In pandas, .str.strip() does the job of...', ['TRIM', 'SUM', 'VLOOKUP'])]),

  L('cl25', 7, 'Did cleaning change the answer?', 5, [
    ex('Reconcile: before and after', 'When you finish, compare the clean table with the raw one: rows, totals and a few groups. Every difference should have a reason you can say out loud.', rec('Before and after', [['Rows', '125, then 120'], ['Paid', '52,000, then 49,750'], ['Reason', '5 people had signed up twice']])),
    sheet('How much money was counted twice? Raw total minus clean total.', [['Step', 'Rows', 'Paid'], ['Raw', 125, 52000], ['Without repeats', 120, 49750]], '=C2-C3', 'Subtract the clean total from the raw total.', '2,250. That matches the five repeated rows exactly.'),
    mc('Your clean total is 30% lower than the raw one. What now?', ['Explain the whole difference before going on', 'Use the raw total, because it has more rows', 'Report the average of the two totals'], 'A big change is not wrong by itself, but it needs a reason.'),
    tf('Checking your cleaning: true or false?', [['Count the rows before and after', true], ['If a total changed, the cleaning was wrong', false], ['A difference you can explain is fine', true]], 'Cleaning is allowed to change the answer. That is the point.'),
  ], [rc('Comparing totals before and after cleaning is called...', ['Reconciling', 'Pivoting', 'Sampling'])]),

  L('cl26', 7, 'Boss level: the cat fair list', 8, [
    ex('Three questions, one messy sheet', 'The cat fair team wants to know how many people are coming, which cities they come from and how much was paid. All they have is a sheet that forty volunteers typed by hand. You know what to do.'),
    sql('How many different people signed up? Tidy the emails first. Call it people.', 'fair', 'SELECT COUNT(DISTINCT LOWER(TRIM(email))) AS people FROM signups', 'Count DISTINCT emails after LOWER and TRIM.', '120 people, not 125.'),
    sqlFrom('The city clean-up is written for you. Finish the query: count the sign-ups per clean_city and call the count signups.', 'fair', `SELECT ${CITY_CASE}, `, `SELECT ${CITY_CASE}, COUNT(*) AS signups FROM signups GROUP BY clean_city`, 'Add COUNT(*) AS signups, then FROM signups GROUP BY clean_city.', 'Fourteen spellings became four cities and one honest "Unknown".'),
    sql('How many VIP sign-ups are there, in any spelling?', 'fair', "SELECT COUNT(*) FROM signups WHERE LOWER(TRIM(ticket)) = 'vip'", "Tidy ticket with LOWER(TRIM(ticket)), then compare it with 'vip'.", '20. Searching for exactly "VIP" would have missed six of them.'),
    mc('The total paid is 52,000 with the repeats and 49,750 without. Which goes in the report?', ['49,750, with a note about the 5 repeats', '52,000, because it uses every row', '50,875, right between the two'], 'The clean number, and how you got it.'),
    mc('Ten sign-ups have no payment recorded. How do you report them?', ['"10 sign-ups have no payment recorded"', '"10 people paid zero"', 'Leave them out and say nothing'], 'Missing is not the same as zero.'),
    reflect('Tell the fair team what you found and what you fixed.', 'After tidying the emails, 120 different people signed up; 5 had signed up twice. Most come from Manila and Quezon City. They paid 49,750 in total, and 10 sign-ups have no payment recorded, so please check those. Next year, a dropdown for the city would save us a lot of time.'),
  ], [rc('The first number to check before and after cleaning is...', ['The row count', 'The file name', 'The font size']), rc('Missing payments should be reported as...', ['Missing', 'Zero', 'The average'])]),
];
