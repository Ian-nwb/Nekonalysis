import { bar, bl, build, chartpick, ex, fx, L, line, list, match, mc, ord, py, rc, reflect, sheet, sort, spot, sql, sqlFrom, tbl, tf } from '../build';
import { Lesson } from '../types';

// Stage 24: "orders are down, why?" on a delivery service, ending in a one-page memo.

const WEEKS = [
  ['Week', 'Orders'],
  ['Before', 550],
  ['After', 515],
];
const FUNNEL = [
  ['Area', 'Placed', 'Cancelled'],
  ['North', 186, 38],
  ['South', 187, 8],
  ['East', 142, 4],
];

export const realQuestion: Lesson[] = [
  L('rq01', 24, 'A vague request arrives', 5, [
    ex('The message', '"Orders feel down. Can you look?" Your manager at Dash Bowl, a delivery service. Your first job is to turn this into a question that has an answer.'),
    mc('What do you ask first?', ['Down compared with when, and what will you decide?', 'Do you want a chart?', 'Is Friday fine?'], 'Period and decision shape the whole analysis.'),
    build('Build a question you can answer.', ['Did completed orders fall', 'after June 22', 'compared with', 'the three weeks before?'], ['feel', 'somehow'], 'A measure, a date and a comparison.'),
    sql('Take a first look: how many orders are there?', 'delivery', 'SELECT COUNT(*) AS n FROM deliveries', 'COUNT(*)', 'Six weeks of orders, one row each.'),
  ], [rc('A vague request first needs', ['A measure, period and comparison', 'A dashboard', 'More data'])]),

  L('rq02', 24, 'Name the metric', 5, [
    ex('Count what?', 'Placed orders and delivered orders are not the same. A cancelled order earns nothing.', fx('completed = placed - cancelled', 'one line, written down')),
    sql('Count orders by status (status, n), sorted by status.', 'delivery', 'SELECT status, COUNT(*) AS n FROM deliveries GROUP BY status ORDER BY status', 'GROUP BY status', 'The cancelled ones matter: they are lost sales.'),
    mc('Which is the best main metric for "orders are down"?', ['Completed orders per week', 'App opens', 'Total rows ever'], 'It is what the business is paid for, per period.'),
    sort('Main metric or supporting metric?', ['Main', 'Supporting'], [['Completed orders per week', 0], ['Cancel rate', 1], ['Average wait in minutes', 1], ['New customers', 1]], 'One headline number; the others explain it.'),
  ], [rc('Why write the definition down?', ['So everyone counts the same thing', 'To make it longer', 'Databases require it'])]),

  L('rq03', 24, 'Weekly numbers', 5, [
    ex('Trend first', 'One total hides the moment something changed. Put it on a timeline.'),
    sql('Completed orders per week (week, done).', 'delivery', "SELECT week, COUNT(*) AS done FROM deliveries WHERE status = 'delivered' GROUP BY week ORDER BY week", 'Filter on status, group by week.', 'Weeks 4 to 6 are lower than 1 to 3.'),
    chartpick('Tap the first week of the drop.', 'Average wait (minutes)', [['W1', 32], ['W2', 32], ['W3', 33], ['W4', 42], ['W5', 42], ['W6', 43]], 'W4', 'The wait jumps in week 4 and stays there.'),
    mc('The drop starts in week 4. What do you look for?', ['What changed around June 22', 'Who to blame', 'A new logo'], 'A date to anchor the search.'),
  ], [rc('A time series helps you find', ['When a change started', 'Who did it', 'The database size'])]),

  L('rq04', 24, 'How big is the drop?', 5, [
    ex('Change in percent', 'Change divided by where you started.', fx('(after - before) / before', 'percent change')),
    sheet('What is the percent change in orders? Give the fraction.', WEEKS, '=ROUND((B3-B2)/B2,3)', '(after - before) / before, rounded to 3.', 'About 6 percent fewer orders placed.', ['ROUND']),
    sql('Completed orders before week 4 and from week 4 (before_, after_).', 'delivery', "SELECT SUM(week < 4) AS before_, SUM(week >= 4) AS after_ FROM deliveries WHERE status = 'delivered'", 'SUM of a condition counts matches.', 'The drop in completed orders is larger than in placed ones.'),
    mc('Why is "orders fell" weaker than "completed orders fell from X to Y"?', ['The reader cannot judge the size', 'It is too short', 'It needs color'], 'A size tells them whether to worry.'),
  ], [rc('Percent change is', ['(new - old) / old', 'new - old', 'old / new'])]),

  L('rq05', 24, 'Segment by area', 6, [
    ex('Cut it into parts', 'A total that moves a little can hide one part that moves a lot.'),
    sql('Per area: orders before week 4 and from week 4 (area, before_, after_).', 'delivery', 'SELECT area, SUM(week < 4) AS before_, SUM(week >= 4) AS after_ FROM deliveries GROUP BY area ORDER BY area', 'SUM(week < 4), SUM(week >= 4)', 'East and South hold. North falls from 225 to 186.'),
    chartpick('Which area explains the drop?', 'Change in orders placed', [['North', -39], ['South', 3], ['East', 1]], 'North', 'One area holds the whole story.'),
    mc('What is your next move?', ['Look inside North', 'Report a company-wide drop', 'Stop here'], 'Follow the segment that moved.'),
  ], [rc('Why segment a total?', ['To see which part moved', 'To make more rows', 'To hide outliers'])]),

  L('rq06', 24, 'Segment by customer', 5, [
    ex('New or returning', 'Losing newcomers is a different problem from losing regulars.'),
    sql('Orders by customer type, before and from week 4 (customer, before_, after_).', 'delivery', 'SELECT customer, SUM(week < 4) AS before_, SUM(week >= 4) AS after_ FROM deliveries GROUP BY customer ORDER BY customer', 'Group by customer.', 'Returning customers stayed. New ones fell from 168 to 123.'),
    mc('What does that suggest?', ['Fewer first orders, regulars stayed', 'Everyone left', 'Regulars left'], 'Say who changed, not just how much.'),
    sql('New-customer orders in North, per week (week, n).', 'delivery', "SELECT week, COUNT(*) AS n FROM deliveries WHERE area = 'North' AND customer = 'new' GROUP BY week ORDER BY week", 'Two filters, then group.', 'The fall is concentrated in North after week 3.'),
  ], [rc('Useful segments for orders', ['Area and new vs returning', 'Row number', 'Letter of the name'])]),

  L('rq07', 24, 'Segment by hour', 5, [
    ex('When does it hurt?', 'Waits build up at busy times.'),
    sql('Average wait per hour in North from week 4 (hour, wait), rounded to 1 decimal.', 'delivery', "SELECT hour, ROUND(AVG(wait_min), 1) AS wait FROM deliveries WHERE area = 'North' AND week >= 4 GROUP BY hour ORDER BY hour", 'Filter area and week, group by hour.', 'Long at every hour: this is not just the dinner rush.'),
    mc('Waits are high all day. What does that rule out?', ['A dinner-rush-only problem', 'Any problem', 'North'], 'Each cut removes a possible explanation.'),
    build('Build the finding.', ['In North', 'waits are long', 'at every hour', 'since week 4'], ['only at dinner', 'everywhere'], 'Where, what, when.'),
  ], [rc('A segment that shows no difference', ['Still rules something out', 'Is wasted work', 'Must be deleted'])]),

  L('rq08', 24, 'List your explanations', 5, [
    ex('Guess on purpose', 'Write every possible cause before testing. Then each one gets a test that could prove it wrong.', list(['The delivery fee went up', 'North has too few riders', 'Bad weather', 'A competitor'], 'Hypotheses')),
    match('Match each guess with a test.', [['Fee too high', 'compare all areas'], ['Too few riders', 'rider counts by area'], ['Weather', 'rainy vs dry days'], ['Competitor', 'ask new customers']], 'A guess without a test is a rumor.'),
    mc('Which guess can this database NOT test?', ['A competitor opened nearby', 'Too few riders', 'Wait times rose'], 'Know which answers need other data.'),
    sort('Testable here or not?', ['Testable here', 'Needs other data'], [['Fee change', 0], ['Rider numbers', 0], ['Competitor ads', 1], ['Food taste', 1]], 'Be clear about the edge of your evidence.'),
  ], [rc('A good hypothesis', ['Can be shown wrong by data', 'Sounds smart', 'Is already proven'])]),

  L('rq09', 24, 'Test 1: the fee', 6, [
    ex('The obvious suspect', 'The fee rose from 39 to 49 on June 22, the same week the drop began. Tempting. Test it.'),
    sql('Which fee applied in which weeks? (fee, first_week, last_week)', 'delivery', 'SELECT fee, MIN(week) AS first_week, MAX(week) AS last_week FROM deliveries GROUP BY fee ORDER BY fee', 'MIN and MAX of week per fee.', 'The new fee applies to every area from week 4.'),
    mc('If the fee caused the drop, what should South and East show?', ['A drop too', 'A rise', 'Nothing can be predicted'], 'Say what you expect before you look.'),
    sql('Check: orders per area from week 4 minus before (area, change).', 'delivery', 'SELECT area, SUM(week >= 4) - SUM(week < 4) AS change FROM deliveries GROUP BY area ORDER BY area', 'Subtract two conditional sums.', 'South +3 and East +1: the fee did not hurt them.'),
    bl('The fee explanation is ___.', ['not supported', 'proven', 'certain in North only'], 'Same timing is not the same as cause.'),
  ], [rc('Two things change together. That is', ['Not proof of cause', 'Proof of cause', 'Always chance'])]),

  L('rq10', 24, 'Test 2: riders', 6, [
    ex('Another table', 'riders holds the riders on shift per day and area.'),
    sql('Average riders per area before June 22 and from then (area, before_, after_).', 'delivery', "SELECT area, AVG(CASE WHEN day < '2026-06-22' THEN riders END) AS before_, AVG(CASE WHEN day >= '2026-06-22' THEN riders END) AS after_ FROM riders GROUP BY area ORDER BY area", 'AVG(CASE WHEN ... THEN riders END)', 'North went from 6 riders to 3. Others did not change.'),
    mc('Why is this stronger evidence than the fee?', ['It changed only where orders fell', 'It is a bigger number', 'It is newer'], 'Right place and right time.'),
    ord('Order the chain.', ['Fewer riders in North', 'Longer waits', 'More cancellations', 'Fewer completed orders'], 'A cause you can walk through step by step.'),
  ], [rc('Stronger evidence of cause', ['Changes only where the effect is', 'Happened the same year', 'Sounds reasonable'])]),

  L('rq11', 24, 'Do waits cause cancels?', 6, [
    ex('Check the link', 'If long waits drive cancellations, long-wait orders should be cancelled more, even outside the story.'),
    sqlFrom('Cancel rate for waits over 45 minutes and for the rest (long_wait, rate), rounded to 2.', 'delivery', 'SELECT wait_min > 45 AS long_wait,', "SELECT wait_min > 45 AS long_wait, ROUND(AVG(status = 'cancelled'), 2) AS rate FROM deliveries GROUP BY long_wait ORDER BY long_wait", "AVG(status = 'cancelled') is the share cancelled.", 'Long waits are cancelled several times as often.'),
    sheet('What share of North orders was cancelled from week 4?', FUNNEL, '=ROUND(C2/B2,2)', 'Cancelled divided by placed.', 'About one in five, against about one in twenty-five elsewhere.'),
    mc('The careful way to say this:', ['Long waits go with more cancellations', 'Waits always cause cancellations', 'Cancellations cause waits'], 'Strong link, careful words.'),
  ], [rc('Cancel rate is', ['cancelled / placed', 'placed / cancelled', 'cancelled - placed'])]),

  L('rq12', 24, 'Same test in Python', 6, [
    ex('Second opinion', 'deliveries.csv holds the same orders. Reproduce your key number before you report it.'),
    py('Print orders placed per area.', ['import pandas as pd', "df = pd.read_csv('deliveries.csv')", "print(df['area'].value_counts())"], 'value_counts on area.', 'All six weeks per area.', { from: 2, use: ['value_counts'] }),
    py('Print the average wait from week 4, per area, rounded to 1.', ['import pandas as pd', "df = pd.read_csv('deliveries.csv')", "late = df[df['week'] >= 4]", "print(late.groupby('area')['wait_min'].mean().round(1))"], 'Filter, then groupby and mean.', 'North waits almost twice as long.', { from: 2, use: ['groupby'] }),
    py('Print the share cancelled per area from week 4, rounded to 2.', ['import pandas as pd', "df = pd.read_csv('deliveries.csv')", "late = df[df['week'] >= 4].copy()", "late['lost'] = late['status'] == 'cancelled'", "print(late.groupby('area')['lost'].mean().round(2))"], 'Make a True/False column and take its mean.', 'The same picture as SQL.', { from: 2, use: ['groupby', 'mean'] }),
  ], [rc('Mean of a True/False column is', ['The share that is True', 'The count', 'Always 0.5'])]),

  L('rq13', 24, 'Put a value on it', 5, [
    ex('Money gets attention', 'Lost orders times their value says how much the problem costs.'),
    sql('Value of cancelled North orders from week 4 (lost).', 'delivery', "SELECT SUM(total) AS lost FROM deliveries WHERE area = 'North' AND week >= 4 AND status = 'cancelled'", 'SUM(total) with three filters.', 'Direct loss. New customers who never came back are extra.'),
    mc('Is that the whole cost?', ['No, it misses orders never placed', 'Yes, exactly', 'No, fees are the rest'], 'Say what your number leaves out.'),
    build('Build the value sentence.', ['Cancelled orders alone', 'are a floor,', 'not', 'the full cost'], ['a ceiling', 'exactly'], 'A floor is honest and still useful.'),
  ], [rc('A number that leaves things out should be called', ['A floor or estimate', 'Exact', 'The total cost'])]),

  L('rq14', 24, 'What the data cannot say', 5, [
    ex('The edges', 'Good analysts say what they do not know. It makes the rest believable.'),
    tf('Can this data show it?', [['Why riders left North', false], ['That North waits rose in week 4', true], ['How lost customers feel', false]], 'Report facts; ask about reasons.'),
    sort('Fact or guess?', ['Fact in the data', 'Guess'], [['North rider count halved', 0], ['Riders left for a rival', 1], ['North cancel rate rose', 0], ['Customers are angry', 1]], 'Keep them apart on the page.'),
    bl('To learn why riders left, I would ___.', ['ask the dispatch team', 'guess from the totals', 'run the same query again'], 'Some answers live in people, not tables.'),
  ], [rc('Stating limits makes your work', ['More trustworthy', 'Weaker', 'Longer only'])]),

  L('rq15', 24, 'Choose the one chart', 5, [
    ex('One picture', 'A memo gets one chart. It should show the finding without explanation.', bar('Cancel rate since June 22 (%)', [['North', 20], ['South', 4], ['East', 3]], 'North', '%')),
    mc('Best chart for weekly waits by area?', ['A line chart, one line per area', 'A pie chart', 'A table of 1,000 rows'], 'Lines show change over time.'),
    chartpick('Tap the bar your memo is about.', 'Riders per shift since June 22', [['North', 3], ['South', 6], ['East', 4]], 'North', 'The cause, in one bar.'),
    build('Build a title that says the finding.', ['North cancels', 'rose to 1 in 5', 'after riders', 'were halved'], ['Chart 1', 'Data overview'], 'A title that tells, not labels.'),
  ], [rc('A good chart title', ['States the finding', 'Says "Chart"', 'Lists the columns'])]),

  L('rq16', 24, 'Recommend an action', 5, [
    ex('So what?', 'End with something to do, who does it, and how you will know it worked.'),
    mc('The best recommendation:', ['Restore North to 6 riders and watch waits for 2 weeks', 'Do better', 'Analyze more forever'], 'Action, size and check.'),
    match('Match the part to its example.', [['Action', 'add 3 riders in North'], ['Owner', 'dispatch lead'], ['Check', 'cancel rate under 5%'], ['When', 'review in 2 weeks']], 'Four parts make it real.'),
    ord('Order the recommendation.', ['What to do', 'Why, with one number', 'How we will know', 'What is still unknown'], 'Action first.'),
  ], [rc('A recommendation needs', ['Action, owner and a way to check', 'Only a chart', 'Every query'])]),

  L('rq17', 24, 'Write the one-page memo', 6, [
    ex('Short and complete', 'Headline, three supporting facts, one chart, the recommendation, the limits.', tbl('memo', ['part', 'example'], [['Headline', 'North is losing orders'], ['Fact', 'Riders 6 to 3'], ['Action', 'Restore shifts'], ['Limit', 'Why riders left: unknown']])),
    ord('Order the memo.', ['Headline answer', 'Supporting numbers', 'Recommendation', 'Limits'], 'A busy reader can stop after line one.'),
    spot('Tap the weak word.', ['North', 'cancel rate', 'is', 'kinda', 'up'], 3, 'five times', 'Replace vague words with a measure.'),
    build('Build the headline.', ['North lost orders', 'because', 'half its riders', 'were missing'], ['maybe vibes', 'the fee'], 'The answer in one line.'),
  ], [rc('Where does the answer go in a memo?', ['At the top', 'At the end', 'In an appendix'])]),

  L('rq18', 24, 'Boss: why are orders down?', 8, [
    ex('The meeting', 'Your manager has two minutes. Bring the numbers.'),
    sql('Per area from week 4: orders, cancelled and average wait rounded (area, n, lost, wait).', 'delivery', "SELECT area, COUNT(*) AS n, SUM(status = 'cancelled') AS lost, ROUND(AVG(wait_min)) AS wait FROM deliveries WHERE week >= 4 GROUP BY area ORDER BY area", 'Filter week >= 4, group by area.', 'Your whole case in one small table.'),
    mc('"Was it the new fee?"', ['Unlikely: South and East kept their orders', 'Yes, obviously', 'Nobody can tell anything'], 'You tested it, so you can answer it.'),
    build('Answer in one line.', ['North lost riders,', 'waits grew,', 'and cancellations', 'rose'], ['the fee won', 'all areas fell'], 'Cause, effect, result.'),
    reflect('Write your one-page memo in a few sentences.', 'Completed orders fell after June 22, all of it in North. North riders went from 6 to 3, waits rose to about 60 minutes and 1 in 5 orders was cancelled. The fee rose everywhere and is not the cause. Restore North riders and review in two weeks. I do not know why riders left.'),
  ], [rc('The Dash Bowl drop came from', ['Too few riders in North', 'The new fee', 'All areas equally'])]),
];
