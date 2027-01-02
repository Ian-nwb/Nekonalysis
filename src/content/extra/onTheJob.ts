import { bar, bl, build, chartpick, ex, fx, L, list, match, mc, ord, py, rc, reflect, sheet, sort, spot, sql, sqlFrom, tbl, tf } from '../build';
import { Lesson } from '../types';

// Stage 26: a mock work week at a bike-share company.

const STATIONS = [
  ['Station', 'Starts', 'Ends'],
  ['Bayside', 120, 70],
  ['Campus', 40, 75],
  ['Market', 55, 58],
];

export const onTheJob: Lesson[] = [
  L('oj01', 26, 'Monday: your first ticket', 5, [
    ex('Welcome to Bay Loop', 'You are the new analyst at a bike-share company. Work arrives as tickets. Read one fully before you open any data.', tbl('Ticket 101', ['field', 'value'], [['From', 'Operations'], ['Ask', 'How busy were we in June?'], ['Due', 'Wednesday']])),
    mc('The ticket says "busy". You first:', ['Ask what busy should measure', 'Guess and send a number', 'Close the ticket'], 'Trips, minutes and riders give different answers.'),
    sql('Have a look: trips per month (month, n).', 'bikes', 'SELECT SUBSTR(day, 1, 7) AS month, COUNT(*) AS n FROM trips GROUP BY month ORDER BY month', 'SUBSTR(day, 1, 7)', 'Knowing the numbers helps you ask a sharper question.'),
    build('Reply to the ticket.', ['By busy,', 'do you mean trips,', 'riding minutes,', 'or something else?'], ['idk', 'whatever'], 'Offer choices; it is easy to answer.'),
  ], [rc('Before working a ticket', ['Understand the ask', 'Make a chart', 'Wait a week'])]),

  L('oj02', 26, 'Ask one good question', 5, [
    ex('Make it easy to answer', 'One clear question with options beats five vague ones.'),
    mc('Which question is best?', ['Trips or riding minutes, June only?', 'What do you want?', 'Can you explain everything?'], 'They can answer in three words.'),
    sort('Good or weak question?', ['Good', 'Weak'], [['Compared with May?', 0], ['Any thoughts?', 1], ['Members only or everyone?', 0], ['Is data ok?', 1]], 'Good questions change what you will do.'),
    build('Ask about the period.', ['Should June', 'be compared', 'with May?'], ['be vibes', 'forever'], 'A comparison they can confirm.'),
  ], [rc('A good clarifying question', ['Offers concrete options', 'Is very open', 'Blames the asker'])]),

  L('oj03', 26, 'Deliver, with the caveat', 6, [
    ex('Answer ticket 101', 'They chose: trips, June against May.'),
    sql('Trips in May and June in one row (may_, june_).', 'bikes', "SELECT SUM(day < '2026-06-01') AS may_, SUM(day >= '2026-06-01') AS june_ FROM trips", 'SUM of a condition.', 'June is quieter.'),
    sql('Rainy days per month (month, rainy).', 'bikes', 'SELECT SUBSTR(day, 1, 7) AS month, SUM(rain_mm > 0) AS rainy FROM weather GROUP BY month ORDER BY month', 'rain_mm > 0 marks a rainy day.', 'June had far more rain: say so next to the number.'),
    mc('The best reply:', ['June had fewer trips than May; it also rained much more', 'Fewer', 'June was bad'], 'Number, comparison, likely context.'),
  ], [rc('A caveat is', ['Context that changes how to read a number', 'An excuse', 'A second chart'])]),

  L('oj04', 26, 'Tuesday: push back on a metric', 6, [
    ex('Ticket 102', '"Rank stations by total minutes ridden, that shows the best station." A few trips that lasted a whole day will decide the ranking.'),
    sql('How many trips lasted 1440 minutes?', 'bikes', 'SELECT COUNT(*) AS n FROM trips WHERE minutes = 1440', 'WHERE minutes = 1440', 'Three bikes that were never docked.'),
    mc('How do you push back?', ['Show the effect and offer trip count instead', 'Say the idea is bad', 'Do it silently anyway'], 'Bring evidence and an alternative.'),
    sql('Top 3 start stations by trips (start_id, n).', 'bikes', 'SELECT start_id, COUNT(*) AS n FROM trips WHERE minutes < 1440 GROUP BY start_id ORDER BY n DESC, start_id LIMIT 3', 'Exclude the day-long trips.', 'A ranking that broken docks cannot fake.'),
  ], [rc('Pushing back well means', ['Evidence plus a better option', 'Refusing', 'Agreeing quietly'])]),

  L('oj05', 26, 'Average or median?', 5, [
    ex('Outliers', 'One 1440-minute trip pulls an average up. The median barely notices.'),
    sql('Average minutes with and without the day-long trips (all_, normal), rounded to 1.', 'bikes', 'SELECT ROUND(AVG(minutes), 1) AS all_, ROUND(AVG(CASE WHEN minutes < 1440 THEN minutes END), 1) AS normal FROM trips', 'AVG(CASE WHEN ... END) skips the rest.', 'Three trips move the average by several minutes.'),
    py('Print the median trip length.', ['import pandas as pd', "trips = pd.read_csv('trips.csv')", "print(trips['minutes'].median())"], 'median()', 'A typical trip, unharmed by outliers.', { from: 2, use: ['median'] }),
    mc('For "a typical trip", report:', ['The median', 'The maximum', 'The sum'], 'Choose the number that matches the words.'),
  ], [rc('Resistant to outliers', ['Median', 'Mean', 'Maximum'])]),

  L('oj06', 26, 'Wednesday: two totals differ', 5, [
    ex('Ticket 103', 'Finance counts fewer kilometres than your report implies. Do not argue. Compare definitions.'),
    sql('How many trips have no km? (n)', 'bikes', 'SELECT COUNT(*) AS n FROM trips WHERE km IS NULL', 'IS NULL', 'Those trips add nothing to a km total.'),
    mc('Finance and you differ. First check:', ['Period, filters and how blanks are treated', 'Who is more senior', 'The chart type'], 'Almost always the definition.'),
    build('Explain it.', ['Trips with no distance', 'are counted as trips', 'but add', '0 km'], ['1440 km', 'nothing is wrong'], 'Both can be right.'),
  ], [rc('Blank km in a SUM', ['Adds nothing', 'Stops the query', 'Counts as 1'])]),

  L('oj07', 26, 'A script for the repeat job', 6, [
    ex('Automate', 'Operations now wants members against casual riders every week. Write it once.'),
    py('Print the trips per rider type.', ['import pandas as pd', "trips = pd.read_csv('trips.csv')", "print(trips['rider'].value_counts())"], 'value_counts on rider.', 'The weekly split, in three lines.', { from: 2, use: ['value_counts'] }),
    py('Print the average minutes per rider type, without day-long trips, rounded to 1.', ['import pandas as pd', "trips = pd.read_csv('trips.csv')", "ok = trips[trips['minutes'] < 1440]", "print(ok.groupby('rider')['minutes'].mean().round(1))"], 'Filter, groupby, mean, round.', 'Casual riders take longer trips.', { from: 2, use: ['groupby'] }),
    mc('When is a script worth it?', ['When you will repeat the task', 'Never', 'Only for charts'], 'Twice is a pattern.'),
  ], [rc('Automate when', ['A task repeats', 'It happens once', 'Nobody needs it'])]),

  L('oj08', 26, 'Thursday: own a mistake', 5, [
    ex('It happens', 'You sent Operations a total that included the three day-long trips. Say it early, plainly, with the fix.'),
    mc('You notice your mistake. You:', ['Tell them now, with the corrected number', 'Wait to be asked', 'Quietly change the file'], 'Early and open keeps trust.'),
    ord('Order the message.', ['What was wrong', 'The correct number', 'Who it affects', 'How I will prevent it'], 'Facts, fix, prevention.'),
    sql('Get the corrected total of minutes.', 'bikes', 'SELECT SUM(minutes) AS minutes FROM trips WHERE minutes < 1440', 'Exclude 1440.', 'Send this number, and say what you excluded.'),
    spot('Tap the part to remove.', ['My total was too high;', 'the right one is below.', 'It was the system, not me.', 'I added a check.'], 2, 'I missed three undocked bikes.', 'Own it. No blame.'),
  ], [rc('Found your own error?', ['Report it early with the fix', 'Hide it', 'Blame the data'])]),

  L('oj09', 26, 'Find the stuck bikes', 5, [
    ex('Ticket 104', 'Some stations fill up and others empty. Compare starts with ends.'),
    sheet('Net bikes gained at Campus (ends minus starts).', STATIONS, '=C3-B3', 'Ends minus starts for the Campus row.', 'Positive means bikes pile up there.'),
    sql('Starts per station id (start_id, n), most first.', 'bikes', 'SELECT start_id, COUNT(*) AS n FROM trips GROUP BY start_id ORDER BY n DESC, start_id', 'Group by start_id.', 'Half of the picture.'),
    sqlFrom('Net flow per station: ends minus starts (id, net), by id.', 'bikes', 'SELECT s.id,', 'SELECT s.id, (SELECT COUNT(*) FROM trips WHERE end_id = s.id) - (SELECT COUNT(*) FROM trips WHERE start_id = s.id) AS net FROM stations s ORDER BY s.id', 'Two small counting queries, subtracted.', 'Negative stations need bikes trucked in.'),
  ], [rc('A station losing bikes has', ['More starts than ends', 'More ends than starts', 'No trips'])]),

  L('oj10', 26, 'Present to a manager', 5, [
    ex('Two minutes', 'Start with the answer. Keep the method for questions.'),
    ord('Order your two minutes.', ['The recommendation', 'The one number behind it', 'The risk', 'Ask for a decision'], 'They may only hear the first line.'),
    mc('First sentence:', ['Move 10 bikes to the emptying stations each evening', 'I ran some SQL', 'So, about the schema'], 'Lead with what to do.'),
    sort('Slide or backup?', ['Main slide', 'Backup'], [['Recommendation', 0], ['The SQL', 1], ['One chart', 0], ['Data dictionary', 1]], 'Keep proof ready, not up front.'),
  ], [rc('A manager update starts with', ['The answer', 'The method', 'An apology'])]),

  L('oj11', 26, 'Handle hard questions', 5, [
    ex('Calm and exact', 'When you do not know, say so and say when you will.'),
    mc('"Would this work in December?" Your data is May and June.', ['I cannot tell from two months', 'Yes, certainly', 'December is the same'], 'Do not stretch your data.'),
    build('Buy time honestly.', ['I do not have that yet.', 'I can check', 'and reply', 'by Friday.'], ['trust me', 'never'], 'A promise with a date.'),
    tf('Good habits in a meeting?', [['Repeat the question if unsure', true], ['Invent a number to look ready', false], ['Write down follow-ups', true]], 'Accuracy beats speed.'),
  ], [rc('You do not know the answer. Say', ['I will check and reply by a date', 'Any likely number', 'Nothing'])]),

  L('oj12', 26, 'Say no kindly', 5, [
    ex('Friday, 4 pm', 'Three urgent tickets. You cannot finish all of them well.'),
    mc('You should:', ['Show the list and ask which comes first', 'Rush all three', 'Ignore two'], 'Let the owner choose the order.'),
    build('Write the reply.', ['I can finish one today:', 'which matters most?', 'The rest by Tuesday.'], ['no.', 'maybe never'], 'A clear offer, not just a no.'),
    sort('Urgent or can wait?', ['Urgent', 'Can wait'], [['Broken number on a live dashboard', 0], ['New color theme', 1], ['Data for a meeting in an hour', 0], ['Nice-to-have analysis', 1]], 'Impact and deadline decide.'),
  ], [rc('Overloaded? First', ['Agree on priorities', 'Work silently late', 'Skip checks'])]),

  L('oj13', 26, 'Write the handover', 5, [
    ex('So others can continue', 'Where the data is, how the numbers are defined, what is unfinished.'),
    match('Part to example.', [['Definition', 'trip = under 1440 minutes'], ['Source', 'trips and weather tables'], ['Open item', 'km blanks unexplained'], ['Rerun', 'weekly script on Monday']], 'Future you will thank you.'),
    mc('The best handover note:', ['Lets a stranger rerun the work', 'Says "ask me"', 'Lists your feelings'], 'Assume you are away.'),
    build('Define the measure.', ['A trip', 'counts if', 'it lasted', 'under 1440 minutes'], ['any time', 'if I like it'], 'Exact enough to code.'),
  ], [rc('A handover should let others', ['Repeat your work without you', 'Guess', 'Start again'])]),

  L('oj14', 26, 'Boss: the whole work week', 8, [
    ex('Friday review', 'Your lead asks for one summary of the week: demand, a warning and an action.'),
    sql('Per month and rider type, without day-long trips: (month, rider, n).', 'bikes', "SELECT SUBSTR(day, 1, 7) AS month, rider, COUNT(*) AS n FROM trips WHERE minutes < 1440 GROUP BY month, rider ORDER BY month, rider", 'Group by two columns.', 'The week in four lines.'),
    py('Print the share of trips that members take, rounded to 2.', ['import pandas as pd', "trips = pd.read_csv('trips.csv')", "print(round((trips['rider'] == 'member').mean(), 2))"], 'Mean of a True/False comparison.', 'A share everyone understands.', { from: 2, use: ['mean'] }),
    mc('Someone wants the June drop blamed on pricing. Your data has no prices.', ['Say the data cannot show that', 'Agree to be polite', 'Make up a price chart'], 'Only claim what you can show.'),
    ord('Order your summary.', ['What happened', 'Why it likely happened', 'What to do', 'What I still do not know'], 'The shape of every good report.'),
    reflect('Write your Friday summary.', 'June had fewer trips than May, during a much rainier month. Three bikes were never docked and are excluded. Move bikes toward the stations that empty. I cannot yet say how prices or the season matter.'),
  ], [rc('A weekly summary ends with', ['Open questions', 'Raw rows', 'Jokes'])]),
];
