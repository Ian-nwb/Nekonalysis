import { chartpick, ex, fx, L, list, match, mc, ord, rc, rec, sheet, sort, tf } from '../build';

// Stage 3, part 2: the statistics behind good analysis, most of it with real formulas.

const WAITS = [['Day', 'Wait'], ['Mon', 4], ['Tue', 6], ['Wed', 8], ['Thu', 10], ['Fri', 12]];
const QUEUE = [['Customer', 'Minutes'], ['a', 3], ['b', 4], ['c', 5], ['d', 5], ['e', 6], ['f', 7], ['g', 8], ['h', 10], ['i', 18], ['j', 30]];
const BUSES = [['Day type', 'Late', 'On time'], ['Rain', 15, 15], ['Dry', 7, 63]];
const MODEL = [['What', 'Value'], ['Base', 12], ['Per mm of rain', -0.25], ['Weekend bonus', 4]];

export const stage3u = [
  L('s3u1', 3, 'Where standard deviation comes from', 6, [
    ex('The typical distance', 'Standard deviation is the typical distance from the average. Take each value, see how far it is from the average, square that, average the squares and take the square root. In a spreadsheet it is one word: STDEV.', fx('=STDEV(B2:B6)', 'The typical distance from the average')),
    sheet("How far is Friday's wait (B6) from the average wait?", WAITS, '=B6-AVERAGE(B2:B6)', "Friday's value minus AVERAGE of the column.", '4 minutes above the average of 8.', ['AVERAGE']),
    sheet('Find the standard deviation of the waits, rounded to 2 decimals.', WAITS, '=ROUND(STDEV(B2:B6),2)', 'STDEV(the range), inside ROUND( , 2).', '3.16: a typical day is about 3 minutes away from the average.', ['STDEV']),
    mc('Why are the distances squared first?', ['So distances above and below do not cancel out', 'So the final number gets bigger and easier to read', 'So that the average can be left out of the formula'], 'Without squaring, −4 and +4 would add up to nothing.'),
    mc('Two shops have an average wait of 8 minutes. One has a standard deviation of 3, the other of 12. What do you know?', ['Waits at the second shop are much harder to predict', 'Waits at the second shop are always much longer', 'Waits at the first shop are three minutes at most'], 'Same average, very different days.'),
  ], [rc('Standard deviation measures the typical distance from the...', ['Average', 'Biggest value', 'First value'])]),

  L('s3u2', 3, 'Spread compared to the average', 5, [
    ex('Big for coffee, tiny for rent', 'A standard deviation of 10 pesos is a lot for the price of a coffee and nothing for a monthly rent. To compare the two, divide the standard deviation by the average. The result is a share, so the units disappear.', fx('=C2/B2', 'Spread as a share of the average', 'Its long name is coefficient of variation.')),
    sheet('Find the spread as a share of the average for coffee sales (row 2).', [['What', 'Average', 'SD'], ['Coffee sales', 50, 10], ['Catering orders', 400, 60]], '=C2/B2', 'SD divided by average.', '0.2, so a typical day is 20% away from the average.'),
    sheet('Do the same for catering orders (row 3).', [['What', 'Average', 'SD'], ['Coffee sales', 50, 10], ['Catering orders', 400, 60]], '=C3/B3', 'The same formula, one row down.', '0.15. The SD is bigger, but compared to its size it is steadier.'),
    mc('Which one is steadier?', ['Catering orders, with a spread of 15%', 'Coffee sales, with an SD of only 10', 'Both, because each has one average'], 'Compare shares, not raw standard deviations.'),
    mc('When is comparing plain standard deviations misleading?', ['When the averages are very different', 'When both columns use the same unit', 'When there are more than 50 rows'], 'A big number naturally varies by bigger amounts.'),
  ], [rc('To compare the spread of two very different things, divide the SD by the...', ['Average', 'Row count', 'Biggest value'])]),

  L('s3u3', 3, 'p50, p90 and p99', 6, [
    ex('The slow end matters', 'An average wait hides the people who wait the longest. Percentiles show them. p50 is the median. p90 means 90% of people waited less than this, and 1 in 10 waited longer. Delivery apps and hospitals live by these numbers.', fx('=PERCENTILE(B2:B11, 0.9)', 'p90: 9 out of 10 are below this')),
    sheet('Find the median wait (p50).', QUEUE, '=MEDIAN(B2:B11)', 'MEDIAN(the range), or PERCENTILE with 0.5.', '6.5 minutes: the typical customer.'),
    sheet('Now find p90 with PERCENTILE.', QUEUE, '=PERCENTILE(B2:B11,0.9)', 'PERCENTILE(the range, 0.9).', '19.2 minutes: 1 in 10 waits longer than that.', ['PERCENTILE']),
    mc('What do you tell the manager?', ['Most people wait about 6 minutes, but 1 in 10 waits over 19', 'Everybody waits about 19 minutes, and some a bit less', 'The average is fine, so there is nothing to look into'], 'The typical case and the painful one, side by side.'),
    mc('An app promises: "90% of orders arrive within 40 minutes". What is 40?', ['The 90th percentile', 'The average plus 90%', 'The longest delivery time'], 'One order in ten may still take longer.'),
  ], [rc('p90 = 25 minutes means...', ['1 in 10 waits longer than 25 minutes', 'Everyone waits 90 minutes', 'The average is 25 minutes'])]),

  L('s3u4', 3, 'Given that it rains', 6, [
    ex('Start from the right group', 'Late buses: 15 of 30 rainy days, 7 of 70 dry days. "If it rains, how likely is a late bus?" starts from the rainy days. "If the bus was late, how likely was rain?" starts from the late days. The answers are different.', rec('100 days', [['Rain', '15 late, 15 on time'], ['Dry', '7 late, 63 on time']])),
    sheet('If it rains, what is the chance of a late bus?', BUSES, '=B2/(B2+C2)', 'Late rainy days divided by all rainy days.', '0.5: half of the rainy days.'),
    sheet('If the bus was late, what is the chance that it rained? Round to 2 decimals.', BUSES, '=ROUND(B2/(B2+B3),2)', 'Late rainy days divided by all late days (column B).', '0.68. A different question with a different answer.'),
    mc('Why are the two answers not the same?', ['Each question starts from a different group', 'One of the two formulas must be wrong', 'Rain and late buses are not connected'], 'The words after "if" tell you which group is the 100%.'),
    mc('"Most coffee lovers in our survey are students." Does that mean most students love coffee?', ['No, that is the other way around and needs its own check', 'Yes, the two sentences say the same thing in new words', 'Yes, as long as the survey has more than 100 people'], 'Turning a sentence around changes the group.'),
  ], [rc('"If it rains, how likely is a late bus?" The 100% is...', ['All rainy days', 'All late buses', 'All days'])]),

  L('s3u5', 3, 'Connected or not?', 5, [
    ex('Does knowing one help with the other?', 'Two things are independent when knowing one tells you nothing about the other. A coin does not remember its last flip. Rain and umbrella sales are not independent. If two things are independent, multiply their chances to get the chance of both.'),
    sort('Independent or connected?', ['Independent', 'Connected'], [['Two coin flips', 0], ['Rain and umbrella sales', 1], ["Your birthday and tomorrow's weather", 0], ['Hours studied and exam score', 1]], 'Ask: would knowing one change my guess about the other?'),
    mc('A fair coin showed heads five times in a row. What is the chance of heads now?', ['50%', 'Less than 50%', 'More than 50%'], 'The coin has no memory.'),
    sheet('60% of orders have a drink and 20% have a dessert. If they were independent, what share would have both?', [['Order has', 'Share'], ['A drink', 0.6], ['A dessert', 0.2]], '=B2*B3', 'Multiply the two shares.', '0.12, so 12% of orders.'),
    mc('In the real data, 25% of orders have both. What does that tell you?', ['Drinks and desserts go together more than chance', 'The two shares were added up in the wrong way', 'People who buy a dessert never want a drink'], '25% is about twice what chance would give.'),
  ], [rc('A coin landed on heads 5 times. The next flip is...', ['Still 50/50', 'Due for tails', 'More likely heads'])]),

  L('s3u6', 3, 'Expected value', 6, [
    ex('What is it worth on average?', 'Multiply every outcome by its chance and add them up. That is the expected value: what you would get per try if you tried many, many times. Businesses use it for prizes, insurance and risk.', fx('=SUMPRODUCT(B2:B4, C2:C4)', 'Chance × value, added up')),
    sheet('A café gives every customer a scratch card. What is one card worth on average?', [['Prize', 'Chance', 'Value'], ['Free meal', 0.01, 500], ['Free coffee', 0.1, 100], ['Nothing', 0.89, 0]], '=SUMPRODUCT(B2:B4,C2:C4)', 'SUMPRODUCT(chances, values).', '15 pesos: 5 from meals and 10 from coffees.', ['SUMPRODUCT']),
    mc('The café hands out 1,000 cards. About what will the prizes cost?', ['15,000 pesos', '1,500 pesos', '500,000 pesos'], '1,000 × 15. Now it can be planned.'),
    mc('Will any customer win exactly 15 pesos?', ['No, it is an average over many cards', 'Yes, every customer wins exactly that', 'Yes, but only one out of 15 customers'], 'Nobody has 2.4 children either.'),
    mc('You can take 100 pesos for sure, or a 50% chance of 250. What is the expected value of the second one?', ['125 pesos', '250 pesos', '100 pesos'], '0.5 × 250. Higher on average, but you may also get nothing.'),
  ], [rc('Expected value = each outcome times its...', ['Chance', 'Rank', 'Square root'])]),

  L('s3u7', 3, 'Small groups swing, big groups settle', 5, [
    ex('The law of large numbers', 'Flip a coin 10 times and 70% heads is nothing special. Flip it 1,000 times and 70% is practically impossible. The bigger the group, the closer its average stays to the truth. That is why extremes so often come from small groups.'),
    chartpick('Tap the branch whose average rating you trust most.', 'Number of reviews', [['Pasay', 5], ['Makati', 42], ['Cubao', 610], ['Taguig', 18]], 'Cubao', '610 reviews cannot be lucky all together.'),
    mc('Which school will report "every student passed" more often?', ['A small one with 8 students', 'A large one with 800 students', 'Both of them equally often'], 'Eight good results in a row can happen. Eight hundred cannot.'),
    tf('Large numbers: true or false?', [['After ten losses, a win is due', false], ['Averages of big groups move less', true], ['The best and the worst results often come from small groups', true]], 'Look at the group size before you admire a record.'),
  ], [rc('Extreme averages often come from groups that are...', ['Small', 'Large', 'Sorted'])]),

  L('s3u8', 3, 'Why bell curves are everywhere', 5, [
    ex('Averages behave nicely', 'Order sizes are lopsided: many small ones, a few huge ones. But take a sample of 50 orders, write down its average, and do that again and again. Those averages form a neat bell curve around the true one. This is the central limit theorem, and most tests are built on it.'),
    mc('Order sizes are lopsided. You average 1,000 samples of 50 orders each. What shape do the averages make?', ['Close to a bell curve', 'Just as lopsided as the orders', 'Flat, with no peak at all'], 'Averaging evens out the odd ones.'),
    match('Match each one to how much it varies.', [['One single order', 'Can be tiny or huge'], ['The average of 50 orders', 'Varies only a little'], ['The average of 5,000 orders', 'Hardly moves at all']], 'More orders in the average, calmer averages.'),
    mc('Why is this so useful?', ['It tells us how far a sample average may be from the truth', 'It turns every kind of messy data into clean data for free', 'It means that we never have to look at the raw data again'], 'If averages follow a known shape, we can say how sure we are.'),
  ], [rc('Averages of many big samples form a...', ['Bell curve', 'Straight line', 'Pie'])]),

  L('s3u9', 3, 'How wobbly is an average?', 6, [
    ex('The standard error', 'A sample average is a little wrong. The standard error says by how much, typically: standard deviation divided by the square root of the sample size. It shrinks as the sample grows, but slowly.', fx('=STDEV(B2:B6)/SQRT(COUNT(B2:B6))', 'The wobble of the average')),
    sheet('Find the standard error of these five waits. Round to 2 decimals.', WAITS, '=ROUND(STDEV(B2:B6)/SQRT(COUNT(B2:B6)),2)', 'STDEV divided by SQRT(COUNT( )), inside ROUND( , 2).', '1.41 minutes around the average of 8.', ['STDEV', 'SQRT']),
    mc('You ask 4 times as many customers. What happens to the standard error?', ['It is cut in half', 'It is cut to a quarter', 'It stays exactly the same'], 'The square root of 4 is 2.'),
    match('Match the word to what it describes.', [['Standard deviation', 'How much single values vary'], ['Standard error', 'How much the average would vary'], ['Sample size', 'How many values you have']], 'One is about people, the other about your estimate.'),
  ], [rc('To halve the standard error, you need...', ['4 times the sample', '2 times the sample', 'Half the sample'])]),

  L('s3u10', 3, 'Build a 95% range yourself', 6, [
    ex('Average, plus and minus', 'With a decent sample, the true average is within 1.96 standard errors of yours about 95% of the time. So report the average with a range around it. It is honest, and it takes two formulas.', fx('=B2-1.96*B3', 'The low end', 'Use + for the high end')),
    sheet('Find the low end of the range, rounded to 1 decimal.', [['What', 'Value'], ['Average spend', 210], ['Standard error', 8]], '=ROUND(B2-1.96*B3,1)', 'Average minus 1.96 times the standard error.', '194.3 pesos.', ['ROUND']),
    sheet('And the high end, with 1 decimal.', [['What', 'Value'], ['Average spend', 210], ['Standard error', 8]], '=ROUND(B2+1.96*B3,1)', 'The same formula with a plus.', '225.7 pesos.', ['ROUND']),
    mc('What does "194 to 226" tell you?', ['The true average is probably somewhere in there', 'Every customer spends between 194 and 226', 'The average will grow from 194 to 226'], 'The range is about the average, not about single customers.'),
    mc('How can you make the range narrower?', ['Ask more customers', 'Round the numbers', 'Leave out big spenders'], 'More data, smaller standard error, narrower range.'),
  ], [rc('A 95% range is the average plus and minus about ___ standard errors.', ['2', '5', '95'])]),

  L('s3u11', 3, 'False alarms and misses', 5, [
    ex('Two ways to be wrong', 'A smoke alarm can ring because of toast: a false alarm. Or it can stay silent during a fire: a miss. Tests make the same two mistakes. You can make one of them rarer, but the other one usually becomes more common.'),
    sort('False alarm or miss?', ['False alarm', 'Miss'], [['The test says B works, but it does not', 0], ['A real improvement goes unnoticed', 1], ['A healthy person gets a positive result', 0], ['A sick person is sent home as healthy', 1]], 'Something from nothing, or nothing from something.'),
    match('Match the everyday word to the textbook word.', [['False alarm', 'Type I error'], ['Miss', 'Type II error'], ['The 5% limit', 'How many false alarms we accept']], 'Interviewers like these names.'),
    mc('A bank blocks the cards of too many honest customers. What is happening?', ['Too many false alarms', 'Too many missed thieves', 'No mistake, only safety'], 'The alarm rings when nothing is wrong.'),
    mc('You make the alarm less sensitive. What do you get?', ['Fewer false alarms, more misses', 'Fewer of both kinds of mistake', 'More false alarms, fewer misses'], 'Decide which mistake costs more, then choose.'),
  ], [rc('Saying "it works" when it does not is a...', ['False alarm', 'Miss', 'Median'])]),

  L('s3u12', 3, 'Power: the chance to notice', 5, [
    ex('Would you have seen it?', 'Power is the chance that a test notices an effect that is really there. Teams often aim for 80%. A test with low power is like looking for your keys in the dark: not finding them says very little.'),
    mc('A test has 80% power, and the effect is real. How often will the test still miss it?', ['About 1 time in 5', 'About 1 time in 20', 'About 4 times in 5'], '100% − 80% = 20%.'),
    sort('Does it raise or lower the power?', ['Raises it', 'Lowers it'], [['More people', 0], ['A bigger effect', 0], ['Very noisy data', 1], ['Stopping the test early', 1]], 'More signal or less noise, more power.'),
    mc('A test with 30% power finds nothing. What can you conclude?', ['Very little, it would miss most real effects', 'The effect is not there, or it would show', 'The effect is 30% smaller than expected'], 'Seven out of ten real effects would slip through.'),
  ], [rc('Power is the chance to notice an effect that...', ['Is really there', 'Is only luck', 'Happened last year'])]),

  L('s3u13', 3, 'Which test when?', 5, [
    ex('Look at the kind of data', 'You do not need fifty tests. Ask what you compare: two averages, two shares, or two numbers that move together. The tool does the math. Your job is to pick the right one and read the answer.', list(['Two averages: t-test', 'Shares or categories: chi-square test', 'Two numbers together: correlation', 'Three or more averages: ANOVA'], 'A small map')),
    match('Match the question to the test.', [['Is average spend different in 2 branches?', 't-test'], ['Do branches differ in payment type?', 'Chi-square test'], ['Do hot days sell more iced tea?', 'Correlation'], ['Is average spend different in 4 branches?', 'ANOVA']], 'First name the kind of data, then the test.'),
    mc('"Did this user order: yes or no?" What kind of data is that?', ['A category with two values', 'A number with an average', 'A date with a time zone'], 'So you compare shares, not averages of amounts.'),
    mc('What should come before any test?', ['A chart of the data', 'A longer report', 'A second test'], 'A chart shows outliers and mistakes that a test would swallow.'),
  ], [rc('To compare two averages, use a...', ['t-test', 'Chi-square test', 'Pie chart'])]),

  L('s3u14', 3, 'Expected and observed', 6, [
    ex('What if it made no difference?', 'A chi-square test starts with a simple idea: if the branch did not matter, how many e-wallet users would each branch have? Compare that with what you really see. The bigger the gap, the harder it is to call it luck.', rec('E-wallet users', [['Cubao', '20 of 100'], ['Taguig', '40 of 100'], ['Together', '60 of 200, or 30%']])),
    sheet('If the branch did not matter, how many e-wallet users would you expect in Cubao (row 2)?', [['Branch', 'Customers', 'E-wallet'], ['Cubao', 100, 20], ['Taguig', 100, 40]], '=B2*SUM(C2:C3)/SUM(B2:B3)', 'Cubao customers times the overall share: SUM(C2:C3)/SUM(B2:B3).', '30, because 30% of all customers use an e-wallet.', ['SUM']),
    sheet('How far is the real number in Cubao from the expected 30? Observed minus expected.', [['Branch', 'Observed', 'Expected'], ['Cubao', 20, 30], ['Taguig', 40, 30]], '=B2-C2', 'Observed minus expected.', '−10 in Cubao and +10 in Taguig.'),
    mc('What does the chi-square test ask about this gap?', ['Is it too big to be luck?', 'Is it bigger than last year?', 'Is it the same in every city?'], 'A small p-value means: luck would rarely do this.'),
    mc('You expected 30 and saw 29. What do you think?', ['Perfectly normal, nothing to explain', 'A clear sign that something is broken', 'Proof that the branch makes a difference'], 'Small gaps happen all the time.'),
  ], [rc('A chi-square test compares observed counts with...', ['Expected counts', 'Last year', 'The median'])]),

  L('s3u15', 3, 'Two causes at once', 7, [
    ex('Hold one still, move the other', 'Bike trips depend on rain and on the weekend. A regression can handle both at once. Each number tells you what one thing does while the other stays the same. Here: start at 12, lose 0.25 trips per mm of rain, add 4 on weekends.', rec('A small model', [['Base', '12 trips'], ['Per mm of rain', '−0.25'], ['Weekend', '+4']])),
    sheet('Predict the trips for a weekend day with 8 mm of rain.', MODEL, '=B2+B3*8+B4', 'Base, plus the rain number times 8, plus the weekend bonus.', '12 − 2 + 4 = 14 trips.'),
    sheet('Now a weekday with 20 mm of rain.', MODEL, '=B2+B3*20', 'No weekend bonus this time.', '12 − 5 = 7 trips.'),
    mc('What does −0.25 per mm of rain mean?', ['Each extra mm costs a quarter of a trip, weekend or not', 'A quarter of all trips happen while it is raining outside', 'Trips stop completely after a quarter mm of rain falls'], 'The weekend is already taken care of by its own number.'),
    mc('Why put "weekend" into the model at all?', ['So the rain effect is not mixed up with busy weekends', 'So the model has enough numbers to look trustworthy', 'So that rainy weekends can be taken out of the data'], 'If your rainy days happened to be weekdays, rain would get blamed for both.'),
  ], [rc('In a regression with two causes, each number shows one effect while the other...', ['Stays the same', 'Doubles', 'Is deleted'])]),

  L('s3u16', 3, 'What the line missed', 5, [
    ex('Residuals', 'A model gives you a prediction. Reality gives you a number. The difference, actual minus predicted, is called a residual. Small residuals mean a good model. A big one is an invitation: what does the model not know?'),
    sheet("What is Wednesday's residual (row 4)? Actual minus predicted.", [['Day', 'Predicted', 'Actual'], ['Mon', 40, 42], ['Tue', 44, 43], ['Wed', 48, 20], ['Thu', 52, 55]], '=C4-B4', 'Actual (C4) minus predicted (B4).', '−28: far fewer than expected.'),
    chartpick('Tap the day the model got most wrong.', 'Size of the miss', [['Mon', 2], ['Tue', 1], ['Wed', 28], ['Thu', 3]], 'Wed', 'The other three are close. Something happened on Wednesday.'),
    mc('Wednesday was a holiday. What do you do?', ['Teach the model about holidays, or mark the day', 'Delete Wednesday quietly and go on with the rest', 'Trust the line and correct the real number to 48'], 'The model was not told, so it could not know.'),
    mc('The residuals get bigger every month. What does that suggest?', ['Something is changing that the model does not know', 'The model is learning and will soon be perfect', 'The real numbers are being typed in wrong'], 'Old models slowly go out of date.'),
  ], [rc('A residual is...', ['Actual minus predicted', 'The biggest value', 'The average error of a chart'])]),

  L('s3u17', 3, 'Smoothing a bumpy line', 5, [
    ex('See the road, not the bumps', 'Daily numbers jump up and down. A moving average replaces each day with the average of the last few days, so the trend becomes visible. Longer windows are calmer, but they notice changes later.', fx('=AVERAGE(B2:B4)', 'A 3-day average for Wednesday')),
    sheet('Find the 3-day average for Wednesday (Monday to Wednesday).', [['Day', 'Cups'], ['Mon', 20], ['Tue', 50], ['Wed', 26], ['Thu', 44], ['Fri', 34]], '=AVERAGE(B2:B4)', 'AVERAGE of the three rows that end on Wednesday.', '32 cups.', ['AVERAGE']),
    sheet('Now the 3-day average for Friday.', [['Day', 'Cups'], ['Mon', 20], ['Tue', 50], ['Wed', 26], ['Thu', 44], ['Fri', 34]], '=AVERAGE(B4:B6)', 'AVERAGE of Wednesday, Thursday and Friday.', '34.67 cups. Under all the jumping, sales are nearly steady.', ['AVERAGE']),
    mc('Why is 7 days a popular window for daily sales?', ['Every window then holds one of each weekday', 'Seven values are the most a formula can average', 'Weekly reports are always sent on the seventh'], 'Weekends no longer make waves.'),
    mc('What does a longer window do?', ['Smoother line, slower to react', 'Bumpier line, faster to react', 'Exactly the same line, but longer'], 'Calm or quick: choose for the question.'),
  ], [rc('A moving average is used to...', ['See the trend under daily noise', 'Find duplicates', 'Add up sales'])]),

  L('s3u18', 3, 'Start everything at 100', 6, [
    ex('Compare growth, not size', 'Cubao is a big branch and Malabon is a small one. To compare how they grow, set each one to 100 in the first month. Every later month is then easy to read: 108 means 8% more than at the start.', fx('=C3/C2*100', 'This month compared with the first')),
    sheet('Find the March index for Malabon (column C), with February as 100. Round to 1 decimal.', [['Month', 'Cubao', 'Malabon'], ['February', 78, 37], ['March', 70, 40]], '=ROUND(C3/C2*100,1)', 'March divided by February, times 100.', '108.1: up about 8%.', ['ROUND']),
    sheet('And the March index for Cubao (column B), with 1 decimal.', [['Month', 'Cubao', 'Malabon'], ['February', 78, 37], ['March', 70, 40]], '=ROUND(B3/B2*100,1)', 'The same formula for column B.', '89.7: down about 10%.', ['ROUND']),
    mc('Malabon is at 108 and Cubao at 90. What can you say?', ['Malabon grew 8% while Cubao fell 10%', 'Malabon now sells more than Cubao does', 'Malabon sells 18 more things than Cubao'], 'An index compares each branch with its own start.'),
    mc('Does an index of 108 mean that Malabon is the bigger branch?', ['No, an index shows change, not size', 'Yes, because 108 is more than 90', 'Yes, but only during the month of March'], 'Cubao still had 70 receipts, Malabon 40.'),
  ], [rc('An index of 95 means the value is...', ['5% below the start', '95% below the start', '95 units'])]),

  L('s3u19', 3, 'Average growth, the right way', 6, [
    ex('Up 50%, down 50%', 'Sales go from 100 to 150 and then to 75. That is +50% and −50%, and the simple average is 0%. But you lost a quarter of your sales! Growth builds on the year before, so percents cannot simply be averaged. Use the yearly growth rate that really connects start and end.', fx('=(B3/B2)^(1/3)-1', 'Growth per year over 3 years', 'Its name is CAGR.')),
    sheet('What was the total change from 2023 to 2025, as a decimal?', [['Year', 'Sales'], ['2023', 100], ['2024', 150], ['2025', 75]], '=(B4-B2)/B2', '(last − first) ÷ first.', '−0.25, so 25% lower. Not 0%.'),
    sheet('Sales went from 200 to 345.6 in 3 years. Find the growth per year as a decimal.', [['Year', 'Sales'], ['2022', 200], ['2025', 345.6]], '=(B3/B2)^(1/3)-1', '(end ÷ start) to the power of 1/3, minus 1.', '0.2, so 20% per year.'),
    mc('Why not just average the yearly percents?', ['Each year grows from a new starting point', 'Percents can only be averaged in pairs', 'Averages do not work with whole years'], '50% of 150 is more than 50% of 100.'),
  ], [rc('100 grows by 50% and then shrinks by 50%. You end with...', ['75', '100', '125'])]),

  L('s3u20', 3, 'Good guesses', 5, [
    ex('Break it into small parts', 'How many cups of coffee does a small café sell in a month? You do not know, but you can guess each piece: customers a day, share who buy coffee, days open. Multiply them and you have a sensible number to check a report against.', list(['120 customers a day', '70% buy a coffee', '26 days open'], 'Small guesses')),
    sheet('Multiply the three guesses to estimate the cups per month.', [['Guess', 'Value'], ['Customers a day', 120], ['Share who buy coffee', 0.7], ['Days open', 26]], '=B2*B3*B4', 'Multiply all three cells.', 'About 2,200 cups.'),
    mc('Your guess is 2,200 cups, but the report says 22,000. What do you think?', ['The report may have an extra zero, so check it', 'The guess must be wrong, because reports never are', 'Both are fine, because guesses can be 10 times off'], 'A quick estimate is a cheap alarm.'),
    ord('Put the steps of a good guess in order.', ['Break the question into small parts', 'Guess each part', 'Multiply the parts', 'Compare with something you know'], 'Small guesses are easier than one big one.'),
    mc('How exact should a quick estimate be?', ['Within about 2 times the real number', 'Exact to the last peso or cup', 'It does not matter, it is just for fun'], 'Good enough to catch a missing zero.'),
  ], [rc('A quick estimate is mostly useful to...', ['Catch numbers that are far off', 'Replace the report', 'Impress people'])]),
];
