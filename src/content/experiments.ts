import { ex, fx, L, line, list, match, mc, odd, ord, rc, rec, reflect, sheet, sort, sql, tf } from './build';

// Stage 13: Experiments & A/B Tests. The SQL runs on the "tests" dataset: two experiments in a café app.
// "button" is a fair split where B looks better but isn't proven (12% against 15.6%, 500 people each, p = 0.10).
// "reminder" has a broken split (350 against 230 people), so its result can't be trusted.

export const experiments = [
  L('ab1', 13, 'Why test at all?', 5, [
    ex('Opinions are cheap', 'The café app team loves its new orange button. But will people order more? An A/B test finds out: at the same time, half of the users see the old button (A) and half see the new one (B), picked at random. Everything else is the same, so a real difference must come from the button.'),
    mc('A new button went live for everyone, and orders rose 10% that week. Why is that not proof?', ['Something else may have changed that same week', 'One week is too long to measure a button', 'Orders never depend on how an app looks'], 'Maybe it was payday, or it rained. Without a group A you cannot tell.'),
    match('Match each word to its meaning.', [['A', 'The version people have now'], ['B', 'The version you want to try'], ['Random', 'Everyone has the same chance of either']], 'Old, new and fair.'),
    tf('A/B tests: true or false?', [['Both groups run at the same time', true], ['Group A sees nothing at all', false], ['Random groups make the comparison fair', true]], 'Group A keeps the old version, so you have something to compare with.'),
  ], [rc('In an A/B test, group A usually sees...', ['The current version', 'The new version', 'Nothing'])]),

  L('ab2', 13, 'The parts of a test', 5, [
    ex('Write the plan first', 'A test plan fits on one card. Write it before you start, so nobody can change the rules once the numbers come in.', rec('The button test', [['Idea', 'A bigger button makes ordering easier'], ['Groups', 'A old, B new, half and half'], ['Main number', 'Share of users who order'], ['Length', '14 days']])),
    ord('Put a test in order.', ['Write down the idea', 'Pick the main number', 'Work out how many people you need', 'Split people at random', 'Run it to the end', 'Decide'], 'Half of the work happens before the first user sees anything.'),
    mc('Which idea is ready to be tested?', ['"A bigger button will raise the share of users who order"', '"The new button is modern, so people will enjoy it more"', '"Something good will happen when we refresh the app"'], 'It names the change, the number and the direction.'),
    odd('Which one does NOT belong in the plan?', ['The result you hope to show your boss', 'The main number', 'How long it will run', 'Who takes part'], 'The plan describes the test, not the wish.'),
  ], [rc('A test plan should be written...', ['Before the test starts', 'When the result is clear', 'Only if it fails'])]),

  L('ab3', 13, 'Split the right thing', 5, [
    ex('People, visits or stores?', 'If someone sees the old button in the morning and the new one at night, the two groups are mixed together. So decide what you split: usually people. For changes inside a shop, you split whole shops.'),
    mc('People open the café app many times a week. What should you split?', ['People, so each one always sees the same version', 'Visits, so everybody gets to see both versions', 'Days, so Mondays get A and Tuesdays get B'], 'One person, one version, from start to finish.'),
    match('Match the change to what you would split.', [['A new button in the app', 'People'], ['A new shelf layout', 'Stores'], ['A new delivery route', 'Drivers or areas']], 'Split the smallest thing that can live with only one version.'),
    mc('You try a loyalty poster in 2 of your 3 branches. Why is the result hard to trust?', ['Three branches are too few to even out their differences', 'A poster only works when every branch has it', 'Visitors to a branch can never be counted'], 'One branch near a school can decide the whole result.'),
  ], [rc('In an app test you usually split by...', ['Person', 'Visit', 'Minute'])]),

  L('ab4', 13, 'Choose the main number', 5, [
    ex('One number decides', 'Pick one main number before the test. A good one is close to the goal, reacts within the test, and is hard to cheat. "Clicks on the button" is easy to raise. "Users who order" is what you really want.', list(['Close to the goal', 'Moves within a few weeks', 'Hard to raise without real value'], 'A good main number is')),
    mc('The goal is more orders. Which main number fits best?', ['Share of users who place an order', 'Number of times the button is tapped', 'Total number of app downloads so far'], 'Taps and downloads can rise while orders stay flat.'),
    mc('You track 12 numbers and choose the best-looking one at the end. What is wrong with that?', ['One of 12 will often look good by luck', 'Nobody can read 12 numbers in one report', 'A test can only store a single number'], 'Choose first, look later.'),
    sort('Goal: help people order more often. Good or weak main number?', ['Good', 'Weak'], [['Orders per user in 14 days', 0], ['Share of users who order again', 0], ['Taps on the menu', 1], ['Time spent in the app', 1]], 'More time in the app can also mean that people are lost.'),
  ], [rc('The main number of a test should be chosen...', ['Before the test', 'After looking at all of them', 'By the loudest person'])]),

  L('ab5', 13, 'How many people, how long?', 7, [
    ex('Small changes need big groups', 'With few people, luck is loud. The smaller the change you want to find, the more people you need. A handy rule for each group: 16 × rate × (1 − rate) ÷ change². And always run whole weeks, so weekends count in both groups.', fx('=16*B2*(1-B2)/B3^2', 'People per group', 'B2 = rate now, B3 = smallest change worth finding')),
    sheet('12% of users order now, and you want to notice a change of 3.6 points. How many people per group? Round to 0 decimals.', [['What', 'Value'], ['Rate now', 0.12], ['Smallest change', 0.036]], '=ROUND(16*B2*(1-B2)/B3^2,0)', '16 times the rate, times (1 − rate), divided by the change squared (^2).', 'About 1,300 people in each group.'),
    mc('Now you want to notice a change half that size. How many people do you need?', ['About 4 times as many', 'About twice as many', 'About half as many'], 'Half the change, squared, makes it four times the people.'),
    mc('Why should a test run for whole weeks?', ['Weekdays and weekends behave differently', 'Computers need seven days to count people', 'Shorter tests are not allowed by law'], 'Two full weeks beat ten random days.'),
    mc('The button test had 500 people per group, but the rule says about 1,300. What do you expect?', ['Only a big effect could show up clearly', 'The result will be twice as exact', 'Group B will lose for certain'], 'Too few people means "not sure" is the likely answer.'),
  ], [rc('To find a smaller effect you need...', ['More people', 'Fewer people', 'A bigger screen'])]),

  L('ab6', 13, 'Read the result', 7, [
    ex('Rates first, then lift', 'Never compare the number of orders alone, because the groups may differ in size. Compare rates. The lift says how much bigger the new rate is than the old one: (new − old) ÷ old.'),
    sql("For the button test, show variant, users (how many) and orders (the sum of ordered).", 'tests', "SELECT variant, COUNT(*) AS users, SUM(ordered) AS orders FROM tests WHERE test = 'button' GROUP BY variant", "WHERE test = 'button', then GROUP BY variant.", 'A: 60 orders from 500 users. B: 78 from 500.'),
    sql('Now the order rate in percent (1 decimal) per variant. Call it rate.', 'tests', "SELECT variant, ROUND(100.0 * SUM(ordered) / COUNT(*), 1) AS rate FROM tests WHERE test = 'button' GROUP BY variant", '100.0 * SUM(ordered) / COUNT(*), inside ROUND( , 1).', '12% against 15.6%.'),
    sheet('What is the lift of B over A, as a decimal?', [['Variant', 'Rate'], ['A', 12], ['B', 15.6]], '=(B3-B2)/B2', '(new − old) ÷ old.', '0.3, so B is 30% higher than A.'),
    mc('Which sentence about 12% and 15.6% is right?', ['B is up 3.6 points, which is 30% more', 'B is up 3.6%, which is 30 points more', 'B is up 30 points, which is 3.6% more'], 'Points subtract. Percent divides.'),
  ], [rc('Rates go from 10% to 12%. The lift is...', ['20%', '2%', '12%'])]),

  L('ab7', 13, 'Could it be luck?', 6, [
    ex('The p-value, without fear', 'Suppose the new button did nothing at all. How often would luck alone still give a gap this big? That is the p-value. For our button test it is about 0.10: one time in ten. Most teams want less than 0.05, one time in twenty.'),
    mc('What does p = 0.10 mean here?', ['Luck alone gives a gap this big about 1 time in 10', 'There is a 10% chance that the new button is better', 'The new button makes 10% more people place an order'], 'It is about how easily luck could explain the gap.'),
    mc('The team agreed on 0.05 before the test. What do they say now?', ['"Promising, but we cannot rule out luck yet"', '"It works, because 0.10 is a small number"', '"It failed, so the button has no effect"'], 'Not proven is not the same as proven wrong.'),
    tf('p-values: true or false?', [['A smaller p-value is harder to explain by luck', true], ['p = 0.10 proves there is no effect', false], ['You choose the limit before you look', true]], 'The p-value measures surprise, not importance.'),
  ], [rc('A small p-value means the result would be ___ if nothing had changed.', ['Surprising', 'Normal', 'Impossible'])]),

  L('ab8', 13, 'A range, not a number', 6, [
    ex('How big could it really be?', 'The gap was 3.6 points in this test. With other people it would be a little different. The 95% range shows where the true gap probably is: the difference, plus and minus 1.96 standard errors. If the range includes 0, "no change" is still possible.', fx('=B2-1.96*B3', 'The low end of the range', 'Use + for the high end')),
    sheet('Find the low end of the range. Round to 1 decimal.', [['What', 'Value'], ['Difference', 3.6], ['Standard error', 2.18]], '=ROUND(B2-1.96*B3,1)', 'Difference minus 1.96 times the standard error, inside ROUND( , 1).', '−0.7 points. So the button might even hurt a little.', ['ROUND']),
    sheet('Now the high end, also with 1 decimal.', [['What', 'Value'], ['Difference', 3.6], ['Standard error', 2.18]], '=ROUND(B2+1.96*B3,1)', 'The same formula with a plus.', '+7.9 points. Or it might help a lot.', ['ROUND']),
    match('Match each range (in points) to its message.', [['+2 to +6', 'Clearly better'], ['−6 to −2', 'Clearly worse'], ['−1 to +8', 'Promising, not sure'], ['−0.3 to +0.2', 'No change worth having']], 'Look at both ends, not only the middle.'),
  ], [rc('A range from −0.7 to +7.9 includes 0. So "no change" is...', ['Still possible', 'Ruled out', 'Proven'])]),

  L('ab9', 13, 'Check the split first', 7, [
    ex('Count heads before results', 'The plan said half and half. So before you read any result, count the people in each group. If the split is far from the plan, something is broken, and the result cannot be trusted. Look at the second test: a reminder message.'),
    sql('Count the users per variant in the reminder test. Show variant and users.', 'tests', "SELECT variant, COUNT(*) AS users FROM tests WHERE test = 'reminder' GROUP BY variant", "WHERE test = 'reminder', then GROUP BY variant.", '350 against 230. That is no fair coin.'),
    sql('Where are they missing? Show variant, device and users for the reminder test.', 'tests', "SELECT variant, device, COUNT(*) AS users FROM tests WHERE test = 'reminder' GROUP BY variant, device", 'GROUP BY variant, device', 'Phones are fine: 210 and 205. Laptops are not: 140 and 25.'),
    mc('Group B has only 25 laptop users where A has 140. What probably happened?', ['The reminder broke on laptops, so those people are missing', 'Laptop users moved to group A because they liked it more', 'Fewer people use laptops when they are in a test'], 'A broken page often removes people from only one group.'),
    mc('What do you do with this test?', ['Fix the bug and run it again', 'Publish it, B has a better rate', 'Copy laptop users from A into B'], 'No clever math can save a broken split.'),
  ], [rc('Before reading a test result, first check the...', ['Number of people per group', 'Color of the chart', 'Name of the test'])]),

  L('ab10', 13, 'Do not peek', 5, [
    ex('The early winner', 'If you check every day and stop the first time B is ahead, you will crown many false winners. With 14 daily checks, a useless change "wins" about one time in five, not one in twenty. Set the end date first, then wait for it.'),
    mc('It is day 3 of 14. B is ahead and p is 0.04. What do you do?', ['Keep going until day 14, as planned', 'Stop now, before the lead disappears', 'Stop now and call it a 3-day test'], 'Three days is a mood, not a result.'),
    mc('Why do early results jump around so much?', ['With few people, every order moves the rate a lot', 'People order less when a test has just started', 'The computer has not finished counting them yet'], 'The line calms down as the groups grow.'),
    tf('Stopping early: true or false?', [['You may stop if the test is clearly harming people', true], ['Stopping at the first win is a fair method', false], ['The end date should be set before the start', true]], 'Safety is the one good reason to stop early.'),
  ], [rc('Checking daily and stopping at the first win leads to...', ['More false winners', 'Better results', 'Fewer orders'])]),

  L('ab11', 13, 'Slicing the result', 7, [
    ex('Phones and laptops', 'After the main result, it is natural to look inside: by device, by city, by new and old users. Slices are great for ideas, but dangerous as proof. Cut the data often enough and one slice will look special by luck.'),
    sql('Show device, variant and the order rate in percent (1 decimal, called rate) for the button test.', 'tests', "SELECT device, variant, ROUND(100.0 * SUM(ordered) / COUNT(*), 1) AS rate FROM tests WHERE test = 'button' GROUP BY device, variant", 'GROUP BY device, variant, with the same rate formula as before.', 'Phones: 10% to 16%. Laptops: 15% to 15%.'),
    mc('The button helps on phones and does nothing on laptops. What is the best next step?', ['Test it again on phones only, with more people', 'Ship it on phones today, because 16 beats 10', 'Forget the idea, because laptops did not move'], 'The slice gave you a good idea. A new test can prove it.'),
    mc('Why not simply trust the phone result?', ['If you cut enough slices, one looks good by luck', 'People on phones are never counted correctly', 'A slice always has the opposite of the true effect'], 'You did not plan this slice before the test.'),
    tf('Slices: true or false?', [['A slice you planned before the test is stronger', true], ['Slices have fewer people, so more luck', true], ['The best slice is always the real result', false]], 'Plan one or two slices, and treat the rest as ideas.'),
  ], [rc('A surprising slice you did not plan should be...', ['Tested again', 'Shipped at once', 'Hidden'])]),

  L('ab12', 13, 'New is exciting', 5, [
    ex('The first-week glow', 'People click on new things because they are new. That is the novelty effect, and it fades. The opposite happens too: people may need a week to learn a better design. Look at the result over time before you decide.', line('Extra orders per day after the change', [['Day 1', 40], ['Day 3', 31], ['Day 5', 22], ['Day 7', 15], ['Day 10', 11], ['Day 14', 10]])),
    mc('What does the line show?', ['The excitement fades, and a small real effect stays', 'The change works better and better every single day', 'The change stopped working completely after a week'], 'It settles near 10 extra orders. That is the number to plan with.'),
    match('Match the effect to what happens.', [['Novelty effect', 'People click because it is new'], ['Learning effect', 'People are slow at first, then faster'], ['Holiday effect', 'Everyone behaves differently that week']], 'All three can fool a short test.'),
    mc('A test ran only in the week before Christmas. What is the risk?', ['The result may not hold in a normal week', 'Nobody uses an app in the holidays', 'December data cannot be stored safely'], 'Test in the kind of week you want to know about.'),
  ], [rc('Clicks that come only because something is new are called the...', ['Novelty effect', 'Median', 'Guardrail'])]),

  L('ab13', 13, 'When you cannot split people', 6, [
    ex('Compare the changes', 'New menu boards went up in Taguig only. You cannot show them to half of a branch. Instead, compare the change in Taguig with the change in a similar branch that got nothing. Whatever both branches share, like payday or weather, cancels out.', fx('=(C2-B2)-(C3-B3)', 'What the boards added', 'Change in Taguig minus change in Cubao')),
    sheet('How many extra orders did the boards bring? Change in row 2 minus change in row 3.', [['Branch', 'Before', 'After'], ['Taguig (new boards)', 200, 260], ['Cubao (no change)', 300, 330]], '=(C2-B2)-(C3-B3)', '(After − Before) for Taguig, minus (After − Before) for Cubao.', '60 − 30 = 30.'),
    mc('Taguig went up by 60 and Cubao by 30. What do you tell the owner?', ['The boards added about 30, the rest would have come anyway', 'The boards added 60, because that is the full increase', 'The boards added nothing, because Cubao sells more'], 'Cubao shows what a normal month looked like.'),
    mc('When is this comparison fair?', ['When both branches moved together before the change', 'When both branches have the same number of tables', 'When the branch without boards is the bigger one'], 'If they never moved together, Cubao cannot stand in for Taguig.'),
  ], [rc('If you cannot split people, compare the change with...', ['A similar group that did not change', 'The best month ever', 'A random number'])]),

  L('ab14', 13, 'When nothing is clear', 5, [
    ex('"Not sure" is an answer', 'Many tests end without a clear winner. That can mean two different things: there is no effect worth having, or the test was too small to see it. The range tells you which one: narrow around zero, or simply wide.'),
    sort('No effect worth having, or not sure yet?', ['No effect', 'Not sure yet'], [['Range from −0.3 to +0.2 points', 0], ['Range from −4 to +9 points', 1], ['50,000 people, almost the same rate', 0], ['80 people, B a little ahead', 1]], 'A narrow range around zero is knowledge. A wide one is a shrug.'),
    mc('The button test ended with p = 0.10 and 500 people per group. What do you write?', ['"Promising but unclear, we need about 1,300 per group"', '"The button does not work, so we will remove it now"', '"The button works, we were just a little bit unlucky"'], 'Say what you know and what it would take to know more.'),
    tf('Unclear results: true or false?', [['"Not significant" means "no effect"', false], ['A small test can miss a real effect', true], ['Writing down unclear tests saves others time', true]], 'A test without a winner still teaches you something.'),
  ], [rc('A wide range that includes zero means...', ['You need more data', 'There is no effect', 'B is the winner'])]),

  L('ab15', 13, 'Write the decision', 5, [
    ex('Five lines anyone can read', 'End every test with a short note: what you tried, what happened, whether you trust it, what you decided and what comes next. In a year, nobody will remember, but the note will.', rec('Button test, June', [['Tried', 'A bigger order button'], ['Result', '12% to 15.6%, range −0.7 to +7.9 points'], ['Checks', 'Split fine, no complaints'], ['Decision', 'Do not ship yet'], ['Next', 'Repeat on phones, 1,300 per group']])),
    ord('Put the note in order.', ['What we tried', 'What happened', 'Can we trust it?', 'What we decided', 'What comes next'], 'Facts first, decision second.'),
    mc('Which line belongs under "Checks"?', ['"300 phone and 200 laptop users in both groups"', '"We all felt that the new button looks better"', '"The next test starts on the first of July"'], 'Checks show that the test itself worked.'),
    odd('Which one makes a test note worse?', ['Leaving out that the result was unclear', 'Writing the range next to the result', 'Naming the next step', 'Adding the dates of the test'], 'The unclear parts are what the next person needs most.'),
  ], [rc('A test note should always end with...', ['The decision and next step', 'A list of queries', 'An apology'])]),

  L('ab16', 13, 'Boss level: ship the button?', 8, [
    ex('The meeting is in ten minutes', '"So, do we ship it?" The whole team is looking at you. You know the main result: 12% for A and 15.6% for B, with a range from −0.7 to +7.9 points. Make your last checks, then give them an answer.'),
    sql('Check the split of the button test: show variant, device and users.', 'tests', "SELECT variant, device, COUNT(*) AS users FROM tests WHERE test = 'button' GROUP BY variant, device", "WHERE test = 'button', then GROUP BY variant, device.", '300 phones and 200 laptops in both groups. A fair split.'),
    sql('Does it bring money? Show variant and the spend per user (total spend ÷ all users, 1 decimal), called per_user.', 'tests', "SELECT variant, ROUND(1.0 * SUM(spend) / COUNT(*), 1) AS per_user FROM tests WHERE test = 'button' GROUP BY variant", '1.0 * SUM(spend) / COUNT(*), inside ROUND( , 1).', '25.1 for A and 31.8 for B. It points the same way as the orders.'),
    mc('Orders and money both point to B, but the range includes 0. What is your honest summary?', ['B is probably better, but this test cannot prove it', 'B is better, both numbers agree so it is certain', 'B is worse, because the range goes below zero'], 'Two numbers from the same 1,000 people share the same luck.'),
    mc('What do you suggest?', ['A new test on phones with about 1,300 per group', 'Shipping it to everyone and checking next year', 'Running the same test every day until B wins'], 'You know where the effect seems to live. Go and look there.'),
    reflect('Give the team your answer: do we ship the button, and why?', 'Not yet. More people ordered with the new button, 15.6% against 12%, and they spent more, but with 500 people per group this could still be luck. The groups were split fairly, so the test itself is fine. The gain seems to come from phones, so I suggest a two-week test on phones only with about 1,300 people per group. If it holds, we ship it there.'),
  ], [rc('A good result with a range that includes zero is...', ['Promising, not proven', 'A clear win', 'A failure']), rc('The first thing to check in any test is the...', ['Split', 'Slogan', 'Font'])]),
];
