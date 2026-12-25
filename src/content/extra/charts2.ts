import { bar, chartpick, ex, L, list, match, mc, odd, ord, rc, rec, sort, tf } from '../build';

// Stage 5, part 2: honest, readable charts, and how to talk about them.

export const stage5u = [
  L('s5u1', 5, 'Show the points, not only the bar', 5, [
    ex('What a bar hides', 'Two branches have an average wait of 10 minutes, so their bars are the same height. But in one branch everyone waits about 10 minutes. In the other, half wait 2 and half wait 18. With few values, draw every point.', rec('Same average, different days', [['Branch A', '9, 10, 10, 11'], ['Branch B', '2, 2, 18, 18']])),
    mc('Which chart would show the difference between A and B?', ['A dot plot with one dot per customer', 'A bar chart with the two averages', 'A pie chart with two equal halves'], 'Dots show the spread. A bar only shows the middle.'),
    sort('Dots or bars?', ['Dots', 'Bars'], [['8 test results per group', 0], ['Sales of 6 branches', 1], ['12 waiting times', 0], ['Number of visitors per weekday', 1]], 'Few single values: show them. Totals: a bar is fine.'),
    mc('You have 5,000 points and they cover each other. What helps?', ['A histogram, or see-through dots', 'Bigger dots in a stronger color', 'A bar with only the average value'], 'When dots pile up, count them in bins.'),
  ], [rc('With only a few values per group, show...', ['Every point', 'Only the average', 'A pie'])]),

  L('s5u2', 5, 'Show how sure you are', 5, [
    ex('A line with a shadow', 'A single line for next month looks certain. It is not. Draw a light band around it, or a small bar that shows the range. People can then see the difference between "about 100" and "somewhere from 60 to 140".'),
    mc('A forecast says 100 cups, with a range from 60 to 140. What should the chart show?', ['The 100 and the range around it', 'Only the 100, to keep it simple', 'Only the 140, to stay positive'], 'The range is part of the answer.'),
    mc('Two bars look different, but their ranges overlap a lot. What do you say?', ['We cannot be sure that they are different', 'The higher bar is clearly the better one', 'The chart has to be drawn a second time'], 'Look at the ranges before you name a winner.'),
    tf('Uncertainty in charts: true or false?', [['A forecast line can be dashed to show it is not real yet', true], ['Ranges only belong in science', false], ['Say in the caption what the range means', true]], '"Bars show the average, lines show the 95% range." One sentence is enough.'),
  ], [rc('A shaded band around a forecast shows...', ['The range it could be in', 'The past', 'A mistake'])]),

  L('s5u3', 5, 'In what order?', 4, [
    ex('Order is a message', 'Sort bars from big to small and the reader sees the ranking at once. But some things have their own order: days, months, sizes, age groups. Never sort those by value.', bar('Sales by branch, sorted', [['Cubao', 25], ['Taguig', 18], ['Malabon', 10]])),
    sort('Sort by value, or keep the natural order?', ['Sort by value', 'Natural order'], [['Sales per product', 0], ['Visitors per weekday', 1], ['Complaints by reason', 0], ['T-shirts sold in S, M, L, XL', 1]], 'If people know the order by heart, keep it.'),
    mc('Your chart shows products from A to Z. What is the problem?', ['The reader has to search for the biggest one', 'The letters are too small on most screens', 'Products cannot be shown in a bar chart'], 'The alphabet is only good for looking something up.'),
    chartpick('This chart is not sorted. Tap the second-biggest bar.', 'Units sold', [['Tea', 40], ['Coffee', 90], ['Juice', 72], ['Water', 65], ['Milk', 31]], 'Juice', 'Took a moment, right? Sorted, you would see it instantly.'),
  ], [rc('Bars for products should usually be sorted by...', ['Value', 'Alphabet', 'Color'])]),

  L('s5u4', 5, 'Charts for a small screen', 4, [
    ex('Most people look on a phone', 'A chart that is beautiful on a big monitor can be unreadable on a phone. Use bars that lie down, so long names fit. Write big. Show five things, not fifteen. And put the takeaway in the title, because nobody zooms in.', list(['Horizontal bars', 'Big text', '5 to 7 items', 'Labels right on the bars', 'Takeaway in the title'], 'Phone-friendly')),
    mc('Your bar chart has long product names. What works best on a phone?', ['Bars that lie down, with names on the left', 'Standing bars, with names turned sideways', 'Standing bars, with names in tiny letters'], 'People should not have to turn their head, or the phone.'),
    mc('You have 24 products. What do you show on a phone?', ['The top 5 and "19 others" in one bar', 'All 24 in one very tall chart', 'All 24 in a pie with 24 colors'], 'Whoever needs all 24 can open the table.'),
    mc('How do you check a chart before you send it?', ['Open it on your own phone', 'Print it on a large sheet', 'Look at it with one eye'], 'Ten seconds, and you see what your boss will see.'),
  ], [rc('On a phone, long labels fit best next to...', ['Horizontal bars', 'Vertical bars', 'Pie slices'])]),

  L('s5u5', 5, 'Charts everyone can read', 5, [
    ex('Not everyone sees what you see', 'About 1 in 12 men and 1 in 200 women have trouble telling some colors apart, often red and green. Others need bigger text or listen to a screen reader. So never let color do all the work. Add labels, patterns or icons.', list(['Labels as well as colors', 'Dark text on a light background', 'Text you can read at arm\'s length', 'A sentence that says what the chart shows'], 'Check before you share')),
    mc('Good months are green and bad months are red. How do you make it safe for everyone?', ['Add a ▲ or ▼ and the number', 'Use a lighter red and green', 'Explain the colors in an email'], 'Shape and number work without any color.'),
    match('Match the problem to the fix.', [['Colors look the same to some people', 'Write labels on the lines'], ['Text is too small', 'Fewer items, bigger letters'], ['Someone cannot see the chart', 'A sentence that describes it']], 'Better for a few people, nicer for everybody.'),
    mc('Pale gray text on white looks elegant. What is the problem?', ['Many people cannot read it', 'It uses more ink in print', 'Gray is a color of sadness'], 'If it is worth writing, it is worth reading.'),
  ], [rc('Never show a difference with ___ alone.', ['Color', 'Labels', 'Numbers'])]),

  L('s5u6', 5, 'Rescue a bad chart', 5, [
    ex('Nine slices and a legend', 'You get a 3D pie with nine slices, nine colors and a legend far away. Do not decorate it. Ask what it should say, choose a chart for that, sort it, label it, and take away everything that does not help.'),
    ord('Put the rescue in order.', ['Ask what it should say', 'Pick the right kind of chart', 'Sort and shorten', 'Put labels on the data', 'Write the message as the title'], 'Message first, colors last.'),
    mc('The pie should show which of nine products sells best. What do you draw?', ['Sorted bars, with the best one highlighted', 'Nine small pies, one for each product', 'The same pie, but flat and with a border'], 'One glance and the winner is clear.'),
    mc('What is the first thing you take away?', ['The 3D effect', 'The numbers', 'The title'], 'It bends the sizes and tells you nothing.'),
    odd('Which one makes a chart harder to read?', ['A legend far away from the lines', 'Labels right next to the lines', 'A title with the takeaway', 'Fewer grid lines'], 'Every look at the legend and back costs a little attention.'),
  ], [rc('The first step to fix a bad chart is to ask...', ['What it should say', 'Which color to use', 'Who made it'])]),

  L('s5u7', 5, 'Say it in one sentence', 4, [
    ex('A chart in words', 'Can you say your chart in one sentence? What it shows, what stands out, and how much. That sentence helps people who listen instead of look. And it is a good test: if you cannot write it, the chart has no message yet.', list(['What: receipts per weekday', 'Stands out: weekends are the busiest', 'How much: about 7 a day against 4'], 'Three parts')),
    mc('Which sentence describes a chart best?', ['"Weekends bring 7 receipts a day, weekdays only 4"', '"A bar chart with seven bars in two shades of purple"', '"Interesting patterns can be seen across the whole week"'], 'It says what matters, with numbers.'),
    mc('Someone listens to your report with a screen reader. What do they need?', ['The message and the main numbers', 'The names of all the colors used', 'The size of the image in pixels'], 'They want to know what you found, not what you drew.'),
    mc('You cannot find a sentence for your chart. What does that mean?', ['The chart does not have a clear message yet', 'The chart is too clever to be put in words', 'The chart needs more colors and more data'], 'Go back one step and ask: so what?'),
  ], [rc('A good chart description names the message and...', ['The main numbers', 'The colors', 'The software'])]),

  L('s5u8', 5, 'One minute, one chart', 5, [
    ex('How to walk people through', 'Do not say "as you can see". Help them see. First explain the axes, then point to one thing, say what it means, and end with what you want to happen. One minute is enough.', rec('A one-minute script', [['1. What you look at', '"Each bar is one weekday"'], ['2. Where to look', '"Look at Saturday"'], ['3. What it means', '"Almost twice as busy"'], ['4. What to do', '"Let us add a helper"']])),
    ord('Put the talk in order.', ['Say what the axes show', 'Point to one thing', 'Say what it means', 'Say what you suggest'], 'If people do not know what a bar is, they cannot follow the rest.'),
    mc('Which start is best?', ['"Each bar is one weekday, and taller means busier"', '"I made this chart with a tool that I found last week"', '"As you can see, the situation is very clear here"'], 'Now everyone can read it with you.'),
    mc('Someone asks a question you cannot answer. What do you say?', ['"I do not know yet, I will send it to you today"', '"That is not important for this chart, let us go on"', '"It is probably around 20 percent, more or less"'], 'An honest "not yet" is worth more than a guess.'),
    tf('Presenting: true or false?', [['One message per chart is enough', true], ['You should read every number out loud', false], ['A pause after the main point helps', true]], 'Give people a second to look.'),
  ], [rc('Before you point at something in a chart, first explain...', ['The axes', 'The font', 'Your method'])]),
];
