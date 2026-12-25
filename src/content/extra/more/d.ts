import { Step } from '../../types';
import { bl, match, mc, odd, ord, sheet, sort, spot, sql, sqlFrom } from '../../build';

// Extra practice for stages 9 to 17.

export const MORE_9_17: Record<string, Step[]> = {
  // Stage 9: Modern Data Stack
  s7m2: [mc('Why keep the raw data in the warehouse after cleaning it?', ['You can clean it again if a rule was wrong', 'The raw data is easier to show to a manager', 'The cleaned tables stop working without it'], 'Storage is cheap. Data you never kept is gone.')],
  s7m4: [spot('This model should build on stg_orders. Tap the line that is not good dbt.', ['select customer_id,', 'sum(amount) as revenue', 'from raw.shop.orders', 'group by customer_id'], 2, "from {{ ref('stg_orders') }}", 'With ref, dbt knows the order in which to build the tables.')],
  s7m5: [match('Match the problem to the test.', [['An order without a customer_id', 'not_null'], ['A status "payed" that nobody knows', 'accepted_values'], ['A customer_id that is in no other table', 'relationships']], 'Four small tests catch most of the damage.')],
  s7m6: [sort('Which way does the data go?', ['Into the warehouse', 'Out of the warehouse'], [['Payments from Stripe, every hour', 0], ['A list of VIP customers for the mail tool', 1], ['Orders from the web shop', 0], ['A risk score for the support app', 1]], 'In: ingestion. Out: reverse ETL.')],
  s7m7: [mc('Where does "revenue = paid orders minus refunds" belong?', ['In the semantic layer, once', 'In every dashboard, again', 'In the head of the analyst'], 'If the rule changes, you change it in one place.')],
  s7w1: [mc('The cleaning step fails at 6:10. What should the pipeline do with the dashboard step?', ['Not run it, and send an alert', 'Run it anyway with half the data', 'Run it twice, to be on the safe side'], 'Old numbers with a warning are better than wrong numbers without one.')],
  s7w2: [mc('Your table is partitioned by day, but you filter on city only. What happens?', ['Every day is read, so it stays expensive', 'Only the partition of that city is read', 'The query is refused by the warehouse'], 'Add a date filter, even a wide one.')],
  s7w3: [mc('A column that you use disappeared overnight, without a word. What was missing?', ['An agreement about who announces changes', 'A faster computer for the nightly loads', 'A second copy of the finished dashboard'], 'That agreement is the data contract.')],
  s7w4: [mc('Is a seed a good place for 2 million orders?', ['No, seeds are for small lists that rarely change', 'Yes, because seeds are loaded as normal tables', 'Yes, as long as the orders are in a CSV file'], 'Big or changing data is loaded by an ingestion tool.')],

  // Stage 10: Dashboards & BI
  s7l3: [sort('Fact or dimension?', ['Fact table', 'Dimension table'], [['One row per sale', 0], ['One row per product', 1], ['One row per login', 0], ['One row per store', 1]], 'Facts happen. Dimensions describe.')],
  s7l4: [
    bl('Average order = SUM(Sales[Amount]) / ___(Sales[OrderID])', ['DISTINCTCOUNT', 'SUM', 'MAX'], 'Count each order once, even if it has several lines.'),
    mc('Why use a measure and not a fixed number in a text box?', ['A measure changes when someone filters', 'A measure is always written in bold', 'A text box can only hold ten letters'], 'Click on June, and it shows June.'),
  ],
  s7l5: [
    mc('A dashboard opens with "last 10 years" selected. What is a better default?', ['The period most people ask about', 'The very first year with any data', 'No period, so that it stays empty'], 'Most people never touch the filters. Choose for them.'),
    match('Match the need to the feature.', [['Only my store', 'Slicer'], ['From the year into its months', 'Drill-down'], ['Click a bar and the other charts follow', 'Cross-filter']], 'Three ways to ask the next question.'),
  ],
  s7l6: [ord('Put these on the page from top to bottom.', ['Revenue against the target', 'Trend of the last 12 months', 'Sales by product', 'Table with all of the orders'], 'From the answer to the details.')],
  s7x1: [
    match('Match the job to the part of Power BI.', [['Remove a column and fix dates', 'Power Query'], ['Drag charts onto a page', 'Report view'], ['Share it with the team', 'Power BI Service']], 'Clean, build, share.'),
    mc('Which step comes before you make the first chart?', ['Connect the tables with each other', 'Choose the colors of the report', 'Publish the empty report online'], 'Without relationships, the charts cannot filter each other.'),
  ],
  s7x2: [mc('Where can you calculate profit = Amount − Cost in Looker Studio?', ['In a calculated field', 'In the title of the chart', 'Only in the Google Sheet'], 'Both ways work, but a field keeps it next to the charts.')],
  s7x3: [sort('Dimension or measure?', ['Dimension', 'Measure'], [['City', 0], ['Profit', 1], ['Product name', 0], ['Quantity', 1]], 'Something to group by, or something to add up.')],
  s7x4: [match('Match the question to the visual.', [['Are we on target?', 'KPI card'], ['Is it going up?', 'Line'], ['Which product leads?', 'Sorted bars'], ['What exactly is in order 1042?', 'Table']], 'One question, one visual.')],
  s7x6: [
    mc('How can people see at once whether the numbers are fresh?', ['A small "last updated" date on the page', 'A red background on every Monday morning', 'An email to everyone after each refresh'], 'One line of text answers ten questions a week.'),
    mc('The shop closes at 10 in the evening. The dashboard is read at 8 in the morning. When do you refresh?', ['At 5 in the morning', 'At 9 in the evening', 'At 8:30 in the morning'], 'After the last sale, before the first reader, with time to fix a problem.'),
  ],
  s7x7: [mc('Someone leaves the company. What do you do about the dashboards?', ['Remove their access the same day', 'Wait until their account is unused', 'Give them a printed copy to keep'], 'Go through the list of readers every few months, too.')],
  s7x8: [mc('Which question brings the most useful feedback?', ['"What did you decide with it last week?"', '"Do you like the new colors of the page?"', '"Is there anything wrong with it at all?"'], 'If the answer is "nothing", you know what to work on.')],
  s8y1: [mc('A card shows 500. You click on "Cubao" and it shows 200. What did the click do?', ['It changed which rows the measure sees', 'It changed the formula of the measure', 'It deleted the rows of other branches'], 'Same formula, fewer rows: that is filter context.')],
  s8y2: [mc('People never notice that the charts can be clicked. What helps?', ['A short line: "Click a bar to filter"', 'More charts, so that they try around', 'A long manual in a separate file'], 'A hidden feature does not exist.')],
  s8z1: [mc('Your total is far too high after adding a relationship. What do you check?', ['Whether the key repeats on the "one" side', 'Whether both tables have the same color', 'Whether the report has too many pages'], 'If a product is listed twice, all of its sales can count twice.')],
  s8z3: [match('Match the wish to the visual.', [['One big number', 'Card'], ['Buttons to choose a branch', 'Slicer'], ['Jump between two saved views', 'Bookmark']], 'Simple pieces, well placed.')],
  s8z4: [mc('Your report works on your laptop, but the online version shows old data. What is probably missing?', ['A scheduled refresh', 'A bigger screen', 'A second report'], 'Publishing copies the report. Someone still has to keep the data fresh.')],

  // Stage 11: AI
  s9l1: [sort('Let AI help, or do it yourself?', ['AI can help', 'You decide'], [['A first draft of a query', 0], ['Whether the number is right', 1], ['Explain an error message', 0], ['What to recommend to the owner', 1]], 'Drafts are cheap. Decisions are yours.')],
  s9l2: [match('Match the missing detail to what can go wrong.', [['No column names', 'It invents some'], ['No time frame', 'It counts all years'], ['No definition of "top"', 'It ranks by the wrong thing']], 'Whatever you leave out, it has to guess.')],
  s9l4: [mc('The AI gives you a fix and the error is gone. What do you do before you go on?', ['Check that the result is still right', 'Ask for a second fix, just in case', 'Delete the old code straight away'], 'An error that is gone can also mean that the rows are gone.')],
  s9l6: [
    mc('An AI script should tidy 5,000 city names. How do you check it?', ['Compare the list of names before and after', 'Read all of the 5,000 rows out loud', 'Trust it, because the script did not fail'], 'The list of different names is short enough to read.'),
    mc('Which instruction makes such a script safer?', ['"Do not change the file, write a new one"', '"Be as creative as you can with the names"', '"Do not tell me about rows you cannot fix"'], 'And ask it to print how many rows it changed.'),
  ],
  s9w1: [mc('Which line would you add to stop it from making things up?', ['"If you are not sure, say so and ask me"', '"Please never make any kind of mistake"', '"Answer as quickly as you possibly can"'], 'Give it permission not to know.')],
  s9w2: [mc('The AI suggests 20 questions about your data. What next?', ['Pick the 3 that could change a decision', 'Answer all 20 in the order they came in', 'Ask it for 20 more to have a full list'], 'It is good at ideas. You know what matters.')],
  s9w3: [mc('A model learned from ten years of hiring decisions. What do you check?', ['If it treats similar people the same way', 'If it was trained on a fast computer', 'If it uses the newest kind of model'], 'It learns the habits of the past, the unfair ones as well.')],
  s9q1: [mc('Your number and the AI\'s number differ by exactly the refunds. What have you found?', ['Two definitions of revenue', 'A broken spreadsheet formula', 'A mistake that nobody can fix'], 'Decide which one you mean, then write it down.')],
  s9t1: [mc('The AI writes "sales exploded". Your number is +4%. What do you do?', ['Change it to "sales grew by 4%"', 'Keep it, because it sounds better', 'Ask it to make it more exciting'], 'Check the words as well as the numbers.')],
  s9n1: [mc('An AI query joins orders to order_items and then sums orders.total. What is the danger?', ['The total is added once for every item', 'The total is only added for one item', 'The items are deleted from the order'], 'Fan-out again. Test it with one order that has three items.')],

  // Stage 12: Business
  s10l4: [match('Match the customer to the segment.', [['Buys every week, spent a lot', 'Champion'], ['First order yesterday', 'New customer'], ['Used to come weekly, gone for 5 months', 'At risk']], 'Each one needs a different message.')],
  s10l5: [sheet('Last December: 300. This year you are up 20%. What is the simple forecast for this December?', [['What', 'Value'], ['Last December', 300], ['Growth', 0.2]], '=B2*(1+B3)', 'Last year × (1 + growth).', '360. A simple forecast that every clever model has to beat.')],
  s10l6: [mc('Sales are down 15% in one branch only, since Tuesday. What do you ask first?', ['What changed in that branch on Tuesday?', 'Why are all of our customers unhappy?', 'Should we lower the prices everywhere?'], 'One place and one date: the search is almost over.')],
  s10w2: [mc('NPS is 30 and last month it was 45. What do you look at?', ['What the detractors wrote', 'What the promoters bought', 'How the survey looked'], 'The score tells you that something changed. The comments tell you what.')],
  s10w3: [sheet('A customer costs 600 to win and brings 150 a month. After how many months is it paid back?', [['What', 'Pesos'], ['Cost to win', 600], ['Per month', 150]], '=B2/B3', 'Cost divided by what comes in per month.', '4 months. If they leave after 3, you lost money.')],
  s10w4: [mc('B wins by a hair and would need 3 months to build. What do you do?', ['Leave it, the gain is not worth the work', 'Build it, because a win is always a win', 'Run the test again until B wins clearly'], 'A result can be real and still not worth it.')],
  s10q1: [sheet('A new drink sells 200 cups at 50 profit each. The old one sells 150 fewer, at 40 profit each. What is the real gain?', [['What', 'Cups', 'Profit each'], ['New drink', 200, 50], ['Lost old drink', 150, 40]], '=B2*C2-B3*C3', 'New cups × profit, minus lost cups × profit.', '4,000, not 10,000.')],
  s10r1: [mc('Month 1 is 40% for January, 44% for February and 51% for March. How do you read that?', ['Down the column: each new group stays better', 'Across the row: January is getting better', 'It means that 51 people joined in March'], 'Each row is a new group at the same age.')],
  s10r2: [mc('Sales are down 8%. Last year in the same month they were also down 8%. What is it?', ['Probably the season', 'Probably a new rival', 'Probably a data bug'], 'So the question becomes: is it worse than usual?')],
  s10s1: [match('Match the test to a good guardrail.', [['Shorter checkout', 'Wrong addresses'], ['More push messages', 'People who turn them off'], ['A big discount', 'Profit per order']], 'What could break while your main number goes up?')],
  s10t1: [mc('The top 3 of 40 complaint types cause 70% of the complaints. What do you fix first?', ['The top 3', 'All 40', 'The rarest'], 'A short list with a big effect.')],
  s10t2: [sql('How many sales were there per day? Show day and sales, fewest first, then by day.', 'coffee', 'SELECT day, COUNT(*) AS sales FROM sales GROUP BY day ORDER BY sales, day', 'COUNT(*) AS sales, GROUP BY day, ORDER BY sales, day.', 'Wednesday has as many sales as Monday. They are just smaller ones.')],
  s10n2: [sheet('Each latte costs 2 to make. Before: 200 cups at 4.50. What was the profit per week?', [['When', 'Cups', 'Price', 'Cost'], ['Before', 200, 4.5, 2], ['After', 185, 5, 2]], '=B2*(C2-D2)', 'Cups × (price − cost).', '500. After the change it is 185 × 3 = 555. In profit, the new price wins clearly.')],

  // Stage 14: Industry Workflows
  s11l1: [sort('CSV or Parquet?', ['CSV', 'Parquet'], [['A quick export for a colleague in Excel', 0], ['Three years of clicks', 1], ['A list you want to open in Notepad', 0], ['A table that queries read every hour', 1]], 'People like CSV. Machines like Parquet.')],
  s11l2: [mc('Your pandas script needs 40 GB of memory for a sum per month. What do you try?', ['DuckDB, it reads the file piece by piece', 'A bigger chart with fewer months in it', 'The same script again during the night'], 'The sum is small. Only the reading is big.')],
  s11l4: [sort('A good review comment?', ['Good', 'Not helpful'], [['"This join can double rows, see order 42"', 0], ['"I would never write it like this"', 1], ['"Could you add a test for empty names?"', 0], ['"Wrong."', 1]], 'Say what, where and why.')],
  s11l6: [mc('You delete a column nobody seems to use. The next morning three reports are broken. What did you skip?', ['Looking downstream in the lineage', 'Asking the computer for permission', 'Making a copy of your own report'], 'Lineage takes a minute. Three broken reports take a day.')],
  s11l7: [mc('Two events exist: "SignUp" and "user_signup". What is the problem?', ['Some sign-ups are counted under another name', 'The app sends too many events for its size', 'Event names are not allowed to have a line'], 'One action, one name, written down in the tracking plan.')],
  s11l8: [match('Match the link part to its question.', [['utm_source', 'Where did they come from?'], ['utm_medium', 'What kind of channel?'], ['utm_campaign', 'Which campaign?']], 'Write them in the same way every time, in small letters.')],
  s11l9: [mc('Your notebook is the source of a weekly number for the boss. What should it have?', ['A schedule and a check that it worked', 'A nicer name and a few more charts', 'A copy on the laptop of every reader'], 'From then on it is a product, not a sketch.')],
  s11l10: [
    mc('The AI labeled a message in Tagalog as "other". What do you test next?', ['More messages in other languages', 'The same message in capital letters', 'A shorter list with fewer labels'], 'It may be weak wherever its examples were thin.'),
    sheet('You checked 50 labels by hand and 44 were right. What share is that?', [['What', 'Count'], ['Right', 44], ['Checked', 50]], '=B2/B3', 'Right divided by checked.', '0.88. Say this number next to every result that uses the labels.'),
  ],
  s11w1: [match('Match the vague word to your question.', [['"recent"', 'Which dates exactly?'], ['"customers"', 'Everyone, or only buyers?'], ['"soon"', 'By which day?']], 'Two minutes of questions save two days of work.')],
  s11w2: [mc('What is the best test of your documentation?', ['A colleague can repeat the work without you', 'It is longer than all of the code together', 'You have read it once more after a month'], 'If they have to call you, something is missing.')],

  // Stage 15: Industry Packs
  s12l2: [mc('Subject B gets more opens, but fewer people buy. Which one do you send?', ['A, because sales are the goal', 'B, because opens came first', 'Both of them, one after the other'], 'A clever subject line can attract the wrong people.')],
  s12l4: [mc('Marketing spent 2,000 less than planned. Is that always good?', ['No, maybe planned work did not happen', 'Yes, spending less is always better', 'Yes, because the variance is negative'], 'Ask what was not done.')],
  s12l5: [sheet('Revenue is 45,000 from 150 orders. What is the average order value?', [['What', 'Value'], ['Revenue', 45000], ['Orders', 150]], '=B2/B3', 'Revenue divided by orders.', '300 pesos.')],
  s12l6: [match('Match the event to the MRR movement.', [['A customer moves to a bigger plan', 'Expansion'], ['A customer cancels', 'Churn'], ['A customer moves to a smaller plan', 'Contraction']], 'Four boxes explain every change.')],
  s12l7: [mc('One team of 3 lost 1 person: 33% attrition. What do you add?', ['That the team has only three people', 'That it is the worst team by far', 'The name of the person who left'], 'Tiny groups give wild percentages, and can point at a single person.')],
  s12l8: [mc('Average delivery takes 4 days, but it varies from 1 to 12. What does the shop feel most?', ['That it cannot plan', 'That 4 days is slow', 'That 1 day is fast'], 'A steady 5 days can be better than a wild 4.')],
  s12l9: [sheet('40 of 320 booked patients did not come. What is the no-show rate?', [['What', 'Count'], ['Did not come', 40], ['Booked', 320]], '=B2/B3', 'Missed divided by booked.', '0.125, so 1 in 8. A reminder the day before often helps.')],
  s12w1: [mc('On-time rate went up, but only because the promise changed from 2 to 4 days. What do you report?', ['The rate, and that the promise was changed', 'The rate, because it is finally going up', 'Nothing, until the rate goes down again'], 'If the yardstick moves, say so.')],
  s12w2: [mc('Pass rate rose after weak students dropped the course. Did teaching improve?', ['We cannot say, the group is a different one', 'Yes, because more people passed the exam', 'No, because fewer people started it again'], 'Always ask who is missing from the group.')],
  s12w3: [mc('A player scored in 3 of 3 games. What do you say about the season?', ['Too early, three games are a small sample', 'They will score in every game this season', 'They are the best player of the whole team'], 'You know this one: small groups swing.')],
  s12q1: [sheet('100 baskets, 20 with tea, 30 with a cookie, 12 with both. What is the lift? (share of tea baskets with a cookie ÷ share of all baskets with a cookie)', [['Baskets', 'Count'], ['All', 100], ['Tea', 20], ['Cookie', 30], ['Both', 12]], '=(B5/B3)/(B4/B2)', '(both ÷ tea) ÷ (cookie ÷ all).', '0.6 ÷ 0.3 = 2. Tea drinkers are twice as likely to take a cookie.')],
  s12q2: [mc('A hotel halves its price and fills every room. Before: 50% full at 200. Now: 100% full at 100. RevPAR?', ['The same: 100 before and after', 'Twice as high as it was before', 'Half as high as it was before'], 'Same money per room, but twice the cleaning.')],
  s12t1: [mc('Covers are up, revenue is flat. What happened?', ['Each guest spends less', 'Fewer guests came in', 'The tables are bigger'], 'Revenue = covers × average check.')],
  s12n1: [mc('What would shorten the longest waits first?', ['Look at the hours when they happen', 'Tell all patients to come earlier', 'Report the average, not the 75'], 'Long waits usually sit in two or three hours of the day.')],

  // Stage 16
  s13r2: [mc('How could the café test the offer better?', ['Offer it on random Saturdays, compare with the others', 'Offer it on every Saturday, for a whole year in a row', 'Offer it on Mondays, because those days are quiet'], 'Some Saturdays with, some without, picked by chance.')],

  // Stage 17: Career
  s8l1: [
    odd('Which project would impress least?', ['A course exercise, copied without changes', 'Delays of the buses in your own city', 'Prices in the shops on your street', 'Your own sleep, tracked for 3 months'], 'Real questions beat famous datasets.'),
    mc('Your project found nothing surprising. Can it go into the portfolio?', ['Yes, if it shows clear thinking and an honest end', 'No, only projects with a big discovery belong there', 'Yes, but better change a few numbers beforehand'], 'Most real analyses end like that.'),
  ],
  s8l4: [sqlFrom('Interview question: "Which city brings in the most money?" Show city and total, only the top one.', 'shop', 'SELECT c.city, SUM(o.total) AS total FROM orders o ', 'SELECT c.city, SUM(o.total) AS total FROM orders o JOIN customers c ON c.id = o.customer_id GROUP BY c.city ORDER BY total DESC LIMIT 1', 'JOIN customers c ON c.id = o.customer_id GROUP BY c.city ORDER BY total DESC LIMIT 1', 'Austin with 201. Say each step out loud: join, group, sum, sort, cut.')],
  s8l5: [ord('Put a good case answer in order.', ['Repeat the question in your own words', 'Ask what you need to know', 'Break the problem into parts', 'Check the most likely part first', 'Say what you would do next'], 'They watch how you walk, not only where you arrive.')],
  s8l6: [
    mc('The test says "about 3 hours". You need 10. What do you do?', ['Stop near the limit and write what you would do next', 'Work all 10 hours and proudly tell them about it', 'Hand in what you have without any word about it'], 'Knowing what matters most is part of the test.'),
    mc('You find 12 duplicate rows in their file. What do you do?', ['Remove them and say so in one line', 'Remove them and hope nobody asks', 'Keep them, because it is their file'], 'They may have put them there on purpose.'),
  ],
  s8x1: [match('Match the title to its main work.', [['BI Analyst', 'Dashboards and reports'], ['Product Analyst', 'How people use an app'], ['Financial Analyst', 'Budgets and forecasts']], 'Read the duties. The title only gives you a hint.')],
  s8x2: [mc('A junior post asks for "5 years of experience". The duties fit you well. What do you do?', ['Apply, and show projects that match the duties', 'Skip it, because rules like that are never bent', 'Apply, and write that you have 5 years of it'], 'Wishes are flexible. The truth is not.')],
  s8x3: [mc('What makes the "About" text strong?', ['One concrete result from your own project', 'A list of all the software you ever opened', 'The words "hard-working" and "motivated"'], '"I found out why Mondays were slow" stays in the memory.')],
  s8x4: [mc('Someone gives you 15 minutes. What do you prepare?', ['Three questions about their work', 'A long speech about yourself', 'A request for a job on the spot'], 'People like to talk about what they do.')],
  s8x5: [mc('You have time for one thing this month. What helps more?', ['One finished project with a short write-up', 'Three half-watched courses at the same time', 'A new photo for each of your profiles'], 'Certificates open the letter. Projects start the talk.')],
  s8x6: [mc('In a live test you forget the name of a function. What do you do?', ['Say what it should do and look it up', 'Say nothing and wait for the end', 'Type numbers by hand until it fits'], 'Everyone looks things up. They want to see that you know what you need.')],
  s8x7: [mc('"What is a p-value?" Which answer is best?', ['How often luck alone would give a result like this', 'The chance that your new idea is the right one', 'A number that has to be under 0.05 to be good'], 'Short, plain and right.')],
  s8x9: [mc('What is a good first win?', ['Fix one report that annoys everybody', 'Rebuild the whole data warehouse', 'Write a plan for the next five years'], 'Small, visible and useful within a week.')],
  s8x10: [
    mc('You learned a new trick today. How do you keep it?', ['Use it on your own data within a few days', 'Read about it two more times this evening', 'Save the link in a folder with the others'], 'Doing beats reading.'),
    sort('Will it still be useful in ten years?', ['Yes', 'Maybe not'], [['Asking a clear question', 0], ['Where a button is in one tool', 1], ['Checking whether a number makes sense', 0], ['The newest chart plugin', 1]], 'Tools change. Thinking stays.'),
  ],
  s11y1: [match('Match the business to its number.', [['A streaming service', 'Churn'], ['A delivery company', 'On-time rate'], ['An online shop', 'Conversion rate']], 'Ask yourself: what keeps the boss awake at night?')],
  s11y2: [mc('You are asked for a report by tonight, and it needs three days. What do you say?', ['"By tonight I can give you the main number"', '"That is impossible, so please ask someone else"', '"Of course", and then hand it in three days late'], 'A smaller yes is better than a plain no.')],
  s14w1: [mc('What makes a README easy to skim?', ['Short parts with a heading for each', 'One long text without any breaks', 'All of the code right at the top'], 'And the best chart close to the top.')],
  s14q1: [mc('They ask: "What would you do differently today?" What is a strong answer?', ['One real weakness, and how you would fix it', '"Nothing, I am very happy with how it went"', '"Everything, it was one of my first projects"'], 'It shows that you keep learning.')],
  s14r1: [mc('Your numbers do not match an example in the task. What do you write?', ['What you got, why it may differ, how you checked', 'The number from the example, so that it matches', 'Nothing, and hope that the reader will not see it'], 'Honest differences look professional.')],
  s14s1: [mc('Your listener asks: "So what does that mean for me?" What does it tell you?', ['You left out the most important part', 'They were not listening to you at all', 'The chart needed one more decimal'], 'Start with that part next time.')],
  s14t1: [mc('A client says: "Just make something nice with our data." What do you do first?', ['Agree in writing on what "done" means', 'Start at once, before they change their mind', 'Make five versions and let them pick one'], 'One page, one price, one date. Both sides sleep better.')],
  s14n1: [mc('Two people explain the same number in different ways. What do you do?', ['Write both down and ask who owns the number', 'Use the version of the person who is nicer', 'Decide for yourself which one sounds better'], 'You just found your first useful project.')],
  s8l7: [match('Match the tool to the moment.', [['A messy list with 200 rows', 'Spreadsheet'], ['Millions of orders in a database', 'SQL'], ['The same cleaning job every week', 'Python']], 'You know which one to reach for. That is what an analyst does.')],
};
