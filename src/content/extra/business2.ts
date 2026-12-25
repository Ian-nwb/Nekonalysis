import { chartpick, ex, fx, L, line, list, match, mc, odd, ord, rc, rec, sheet, sort, sqlFrom, tf } from '../build';

// Stage 12, part 2: business questions with the arithmetic done step by step. (Ids start with s10 because
// this was stage 10 when the lessons were numbered.)

const PRICE_CHANGE = [['Month', 'Price', 'Cups'], ['May', 100, 100], ['June', 120, 90]];
const PER_CUP = [['Per cup', 'Pesos'], ['Price', 120], ['Coffee and milk', 45], ['Cup and lid', 10]];
const PLAN = [['What', 'Value'], ['Rent and wages', 39000], ['Left per cup', 65]];
const LTV = [['What', 'Value'], ['Average order', 250], ['Margin', 0.4], ['Orders per month', 3], ['Leave per month', 0.1]];
const CHANNELS = [['Channel', 'Spent', 'New customers', 'LTV'], ['Social ads', 30000, 100, 900], ['Flyers', 12000, 60, 400], ['Bring a friend', 5000, 50, 1200]];
const STOCK = [['What', 'Value'], ['Sold per day', 8], ['Days until delivery', 3], ['Safety stock', 10]];
const FORECAST = [['Day', 'Forecast', 'Actual'], ['Mon', 50, 46], ['Tue', 50, 55], ['Wed', 60, 57], ['Thu', 60, 72]];

export const stage10u = [
  L('s10u1', 12, 'Take a number apart', 5, [
    ex('A tree of numbers', '"Revenue is down" is not something you can fix. Take it apart until you reach things people can change. Revenue = customers × orders per customer × average order. Now ask which of the three moved.', rec('Revenue', [['Customers', 'How many people came'], ['Orders per customer', 'How often they bought'], ['Average order', 'How much each time']])),
    sheet('What is the revenue in B2 to B4 worth? Multiply the three parts.', [['Part', 'Value'], ['Customers', 400], ['Orders per customer', 3], ['Average order', 150]], '=B2*B3*B4', 'Customers × orders per customer × average order.', '180,000 pesos.'),
    mc('Revenue fell by 10%. The number of customers and the average order are unchanged. What moved?', ['How often people order', 'How many people came', 'How much one order costs'], 'Two branches of the tree are fine, so it is the third.'),
    match('Match the action to the part of the tree it moves.', [['A poster at the bus stop', 'Customers'], ['A stamp card', 'Orders per customer'], ['"Fries with that?"', 'Average order']], 'Each branch needs a different idea.'),
    mc('Why is a tree better than one big number?', ['It shows where to look when something changes', 'It has more numbers, so it looks more serious', 'It makes the big number go up by itself'], 'From "something is wrong" to "this is wrong" in one step.'),
  ], [rc('Revenue = customers × orders per customer × ...', ['Average order', 'Profit', 'Days open'])]),

  L('s10u2', 12, 'Was it the price or the people?', 6, [
    ex('Split the change', 'In June a café raised the price from 100 to 120 pesos and sold 90 cups instead of 100. Revenue went from 10,000 to 10,800. Two things happened at once: the price helped, fewer cups hurt. You can put a number on each.', rec('Two effects', [['Price effect', 'Price change × new cups'], ['Volume effect', 'Cup change × old price']])),
    sheet('Find the price effect: the change in price times the NEW number of cups.', PRICE_CHANGE, '=(B3-B2)*C3', '(new price − old price) × cups in June.', '+1,800 pesos.'),
    sheet('Find the volume effect: the change in cups times the OLD price.', PRICE_CHANGE, '=(C3-C2)*B2', '(new cups − old cups) × price in May.', '−1,000 pesos. Together that makes +800.'),
    mc('What do you tell the owner?', ['The new price brought 1,800, but 10 lost cups cost 1,000', 'Everything went well, because revenue went up by 800', 'The new price failed, because fewer cups were sold'], 'One change, two stories. She should hear both.'),
    mc('Average order went up, but no price changed. What could be behind it?', ['People buy more of the expensive items', 'People forgot what the old prices were', 'More people came in than last month'], 'That is the third effect: the mix of what people buy.'),
  ], [rc('Fewer cups sold at the old price is the...', ['Volume effect', 'Price effect', 'Mix effect'])]),

  L('s10u3', 12, 'What each sale leaves', 5, [
    ex('Contribution margin', 'Every cup has its own costs: beans, milk, a lid. What is left after those is the contribution margin. All the cups together must pay the rent and the wages, and only then does the café earn something.', fx('=B2-B3-B4', 'Price minus the costs of that one cup')),
    sheet('How much is left from one cup?', PER_CUP, '=B2-B3-B4', 'Price minus both costs.', '65 pesos per cup.'),
    sheet('Which share of the price is that? Round to 2 decimals.', PER_CUP, '=ROUND((B2-B3-B4)/B2,2)', 'What is left, divided by the price, inside ROUND( , 2).', '0.54, so 54 centavos of every peso.', ['ROUND']),
    sort('Cost of each cup, or cost of being open?', ['Each cup', 'Being open'], [['Milk', 0], ['Rent', 1], ['Paper cups', 0], ['The electricity sign outside', 1]], 'Costs of each cup grow with sales. Rent does not care.'),
    mc('A drink sells for 60 and costs 65 to make. What happens when you sell more of it?', ['You lose 5 pesos with every single cup', 'You earn more, because sales are higher', 'You break even after about 65 cups'], 'You cannot make up a loss per cup by selling more cups.'),
  ], [rc('Contribution margin = price minus...', ['The costs of that one sale', 'The rent', 'All taxes'])]),

  L('s10u4', 12, 'When do we stop losing money?', 5, [
    ex('Break-even', 'Rent and wages cost 39,000 pesos a month, whether anyone comes or not. Every cup leaves 65. Divide one by the other and you know how many cups it takes to reach zero. Everything after that is profit.', fx('=B2/B3', 'Fixed costs ÷ what each cup leaves')),
    sheet('How many cups per month does the café need to break even?', PLAN, '=B2/B3', 'Fixed costs divided by what is left per cup.', '600 cups a month.'),
    mc('The café is open 30 days. How many cups a day is that?', ['20', '65', '39'], '600 ÷ 30. A number the whole team can remember.'),
    sheet('The rent goes up by 6,500. How many EXTRA cups does that take?', [['What', 'Value'], ['Extra rent', 6500], ['Left per cup', 65]], '=B2/B3', 'Extra cost divided by what is left per cup.', '100 more cups a month, just to stay where you are.'),
    mc('What brings the break-even point down?', ['Cheaper cups and lids', 'A second cash register', 'A bigger, nicer shop'], 'Lower cost per cup leaves more from each one.'),
  ], [rc('Break-even units = fixed costs ÷ ...', ['Contribution per unit', 'Price', 'Customers'])]),

  L('s10u5', 12, 'How sensitive are customers?', 6, [
    ex('Price elasticity', 'Raise a price by 10% and see how much sales change. If they fall by more than 10%, customers are sensitive and revenue drops. If they fall by less, revenue grows. The number is: change in units ÷ change in price, both in percent.', fx('=((C3-C2)/C2)/((B3-B2)/B2)', 'Elasticity', 'Below −1 means: very sensitive')),
    sheet('The price went from 100 to 110 and units from 200 to 160. Find the elasticity.', [['When', 'Price', 'Units'], ['Before', 100, 200], ['After', 110, 160]], '=((C3-C2)/C2)/((B3-B2)/B2)', 'Percent change in units divided by percent change in price.', '−20% ÷ 10% = −2. Customers are sensitive.'),
    mc('What happened to the revenue?', ['It fell from 20,000 to 17,600', 'It rose from 20,000 to 22,000', 'It stayed at exactly 20,000'], '100 × 200 against 110 × 160.'),
    sort('Will customers react strongly to a higher price?', ['Strongly', 'Hardly'], [['One of ten soda brands', 0], ['Medicine you need', 1], ['A cinema ticket', 0], ['Salt', 1]], 'Easy to replace or do without? Then they react.'),
    mc('Elasticity is −0.4. What does that suggest?', ['A small price rise would increase revenue', 'A small price rise would destroy the sales', 'Customers buy more when the price goes up'], '10% more price, only 4% fewer units.'),
  ], [rc('Elasticity of −2 means: price +10%, units...', ['−20%', '−2%', '+20%'])]),

  L('s10u6', 12, 'What a discount really costs', 5, [
    ex('20% off is not 20%', 'A cup sells for 120 and leaves 65. With 20% off it sells for 96, but the costs stay the same, so only 41 is left. The discount took more than a third of what you keep.', rec('One cup', [['Normal price', '120, leaves 65'], ['20% off', '96, leaves 41']])),
    sheet('How many times as many cups must you sell with the discount to keep the same money? Round to 2 decimals.', [['What', 'Pesos'], ['Left at full price', 65], ['Left with 20% off', 41]], '=ROUND(B2/B3,2)', 'What was left before, divided by what is left now.', '1.59. You need 59% more cups, not 20% more.', ['ROUND']),
    mc('The discount brought 30% more cups. Was it worth it?', ['No, it needed about 59% more', 'Yes, 30% is more than 20%', 'Yes, more cups are always better'], 'A full shop can still earn less.'),
    mc('Who often uses a discount without changing anything?', ['Regulars who would have come anyway', 'Tourists who are here for one day', 'People who have never been there'], 'You give away money to people who were happy to pay.'),
    mc('Which offer protects the margin best?', ['A free cookie that costs you 8 pesos', '20% off everything in the whole shop', 'Buy one, get one free for a full month'], 'It feels like a gift and costs far less than 24 pesos.'),
  ], [rc('A 20% discount cuts what you keep by...', ['More than 20%', 'Exactly 20%', 'Less than 20%'])]),

  L('s10u7', 12, 'Lifetime value, step by step', 6, [
    ex('What is a customer worth?', 'Start with one month: average order × margin × orders per month. Then ask how many months people stay. If 10% leave every month, people stay about 1 ÷ 0.10 = 10 months.', fx('=B2*B3*B4/B5', 'Value per month ÷ share that leaves')),
    sheet('How much does one customer bring in a month, after costs? (order × margin × orders per month)', LTV, '=B2*B3*B4', 'Multiply B2, B3 and B4.', '300 pesos a month.'),
    sheet('Now the lifetime value: divide that by the share of customers who leave each month.', LTV, '=B2*B3*B4/B5', 'The same formula, divided by B5.', '3,000 pesos.'),
    mc('The share that leaves drops from 10% to 5%. What happens to the lifetime value?', ['It doubles', 'It grows by 5%', 'It stays the same'], 'People stay 20 months instead of 10.'),
    mc('Why multiply by the margin?', ['Only the margin is money you can keep', 'The margin turns pesos into percent', 'The margin tells you who will leave'], 'Revenue pays for beans and milk first.'),
  ], [rc('If 5% of customers leave each month, people stay about...', ['20 months', '5 months', '95 months'])]),

  L('s10u8', 12, 'Which channel is worth it?', 6, [
    ex('Compare what you pay with what you get', 'For every channel, find the cost of one new customer, then divide the lifetime value by it. A ratio above 3 is healthy. Below 1 you are paying people to shop with you.', fx('=D2/(B2/C2)', 'LTV ÷ cost per new customer')),
    sheet('What does one new customer from Social ads cost? (row 2)', CHANNELS, '=B2/C2', 'Money spent divided by new customers.', '300 pesos.'),
    sheet('Now the ratio LTV ÷ cost for Flyers (row 3).', CHANNELS, '=D3/(B3/C3)', 'LTV in D3 divided by (B3/C3).', '400 ÷ 200 = 2. Not terrible, not great.'),
    chartpick('Tap the channel with the best ratio.', 'LTV ÷ cost per customer', [['Social ads', 3], ['Flyers', 2], ['Bring a friend', 12]], 'Bring a friend', 'Friends of customers are cheap to win and they stay longer.'),
    mc('Should the shop put ALL its money into "Bring a friend"?', ['Try more, but it only grows as fast as your customers do', 'Yes, everything, because 12 is bigger than 3 and 2', 'No, because it only brought in 50 new customers so far'], 'A great ratio on a small channel does not always scale.'),
    mc('A channel has a ratio of 0.8. What does it mean?', ['Each new customer costs more than they bring in', '80% of the new customers come back a second time', 'The channel is nearly as good as the best ones'], 'Fix it or stop it.'),
  ], [rc('A healthy LTV to CAC ratio is often said to be above...', ['3', '0.3', '100'])]),

  L('s10u9', 12, 'Do they come back?', 6, [
    ex('Repeat rate', 'New customers are exciting, but returning ones pay the rent. The repeat rate is the share of buyers who bought at least twice. Always say in which period, for example "within 90 days".', fx('=B3/B2', 'Buyers with 2 or more orders ÷ all buyers')),
    sqlFrom('In the plant shop, how many customers ordered at least twice?', 'shop', 'SELECT COUNT(*) FROM (', 'SELECT COUNT(*) FROM (SELECT customer_id FROM orders GROUP BY customer_id HAVING COUNT(*) >= 2)', 'Inside the brackets: SELECT customer_id FROM orders GROUP BY customer_id HAVING COUNT(*) >= 2', 'Two: Maria and Priya.'),
    sheet('4 customers bought something and 2 of them bought again. What is the repeat rate?', [['Customers', 'Count'], ['Bought at least once', 4], ['Bought at least twice', 2]], '=B3/B2', 'Repeat buyers divided by all buyers.', '0.5, so half of the buyers came back.'),
    mc('Ana signed up but never ordered. Does she count in the repeat rate?', ['No, only people who bought at least once', 'Yes, everyone who has an account counts', 'Yes, but only as half of a customer'], 'You cannot come back if you never came.'),
    mc('December customers have a low repeat rate in January. Why might that be unfair?', ['They had only a few weeks to come back', 'They all bought presents for themselves', 'Repeat rates are always low in January'], 'Give every group the same amount of time.'),
  ], [rc('Repeat rate = buyers with 2+ orders ÷ ...', ['All buyers', 'All visitors', 'All orders'])]),

  L('s10u10', 12, 'Read a retention curve', 5, [
    ex('Where does it flatten?', 'Take everyone who joined in the same month and follow them: how many are still active after 1, 2, 3 months? Every curve falls at the start. The interesting part is where it stops falling.', line('Still active (%)', [['Start', 100], ['Month 1', 45], ['Month 2', 32], ['Month 3', 28], ['Month 4', 27], ['Month 5', 27]])),
    mc('The curve stays near 27% from month 3 on. What does that tell you?', ['About a quarter of the people really need the app', 'About a quarter of the people were counted wrong', 'Everybody who is left will leave in month six'], 'A flat tail means that some people found real value.'),
    mc('Where do you lose the most people?', ['In the first month', 'Between months 3 and 4', 'After five months'], '55 of 100 are gone before month 1 is over.'),
    mc('What would help most here?', ['A better first week for new people', 'A gift for people after five months', 'A new color for the start screen'], 'Work where the curve drops the fastest.'),
    tf('Retention curves: true or false?', [['A curve that goes down to zero means nobody stays', true], ['Compare groups that joined in different months', true], ['A steep start always means a bad product', false]], 'Many apps lose most people early. The tail decides.'),
  ], [rc('A retention curve that flattens means...', ['Some people stay for good', 'The data stopped', 'Nobody is left'])]),

  L('s10u11', 12, 'Losing customers, losing money', 6, [
    ex('Two kinds of churn', 'You can lose many small customers and hardly notice it in the bank. Or lose one big one and feel it for a year. So measure both: the share of customers who left, and the share of money that left with them.'),
    sheet('5 of 100 customers left. They paid 500 of 50,000 pesos a month. What share of the MONEY left?', [['What', 'Before', 'Lost'], ['Customers', 100, 5], ['Pesos per month', 50000, 500]], '=C3/B3', 'Lost pesos divided by pesos before.', '0.01, so 1%. But 5% of the customers.'),
    mc('Customer churn is 5% and revenue churn is 1%. Who left?', ['Mostly small customers', 'Mostly big customers', 'Every kind of customer'], 'Many people, little money.'),
    sheet('The customers who stayed also upgraded for 2,500 more. How much money is left compared with the start? (start − lost + extra) ÷ start', [['What', 'Pesos'], ['Start', 50000], ['Lost', 500], ['Extra from upgrades', 2500]], '=(B2-B3+B4)/B2', '(B2 − B3 + B4) divided by B2.', '1.04, or 104%. The old customers alone make the business grow.'),
    mc('That number is called net revenue retention. Why do investors love it above 100%?', ['The business grows even without new customers', 'The business has no customers who ever leave', 'The business does not have to pay any taxes'], 'Every new customer then comes on top.'),
  ], [rc('Losing one very big customer hurts most in...', ['Revenue churn', 'Customer churn', 'Website visits'])]),

  L('s10u12', 12, 'The moment it clicks', 5, [
    ex('Activation', 'Some new users do one thing early and then stay for years: save three recipes, invite a friend, finish a first lesson. Find that action, and you know what the first day should lead to.', rec('Still active after 2 months', [['Finished a lesson on day 1', '80 of 200'], ['Did not', '45 of 300']])),
    sheet('Which share of the people who finished a lesson on day 1 stayed? (row 2)', [['Group', 'People', 'Stayed'], ['Finished a lesson', 200, 80], ['Did not', 300, 45]], '=C2/B2', 'Stayed divided by people.', '0.4, against 0.15 for the others.'),
    mc('40% against 15%. Does finishing a lesson MAKE people stay?', ['Maybe, but keen people may do both by themselves', 'Yes, because 40 is much higher than 15 percent', 'No, because the two groups have different sizes'], 'The third thing could be motivation. A test would tell.'),
    mc('How would you test it?', ['Help a random half finish a lesson, then compare', 'Ask the people who stayed if they liked lessons', 'Wait a year and look at the same two groups'], 'Random halves are fair groups. The next stage, Experiments, is all about this.'),
    odd('Which one is NOT a good activation action?', ['Opening the settings by accident', 'Finishing the first lesson', 'Inviting a friend', 'Saving a first project'], 'Look for actions where people get something out of the product.'),
  ], [rc('Activation is the first moment when a new user...', ['Gets real value', 'Pays', 'Leaves'])]),

  L('s10u13', 12, 'How sticky is it?', 5, [
    ex('Daily and monthly users', 'DAU counts the people who were active today. MAU counts everyone who was active in the last 30 days. DAU ÷ MAU tells you how often a typical person comes back: 0.5 means every second day.', fx('=B2/B3', 'Stickiness')),
    sheet('An app has 3,000 daily and 12,000 monthly users. What is its stickiness?', [['Users', 'Count'], ['Daily', 3000], ['Monthly', 12000]], '=B2/B3', 'Daily divided by monthly.', '0.25.'),
    mc('0.25 means a typical user opens the app about...', ['7 or 8 days a month', '25 days a month', 'Once a month'], 'A quarter of 30 days.'),
    sort('High or low stickiness, and both are fine?', ['High', 'Low'], [['A chat app', 0], ['A tax app', 1], ['A game you play on the bus', 0], ['An app to book holidays', 1]], 'Compare with what people need, not with a chat app.'),
    mc('Monthly users doubled after an ad, but daily users stayed flat. What happened?', ['Many people looked once and did not return', 'Every old user now opens the app twice a day', 'The app stopped counting its daily users'], 'The ad brought visitors, not users.'),
  ], [rc('DAU ÷ MAU measures...', ['How often people come back', 'How much they pay', 'How many are new'])]),

  L('s10u14', 12, 'Which products deserve your time?', 6, [
    ex('A, B and C', 'Sort the products by revenue and add up their shares from the top. The ones that make the first 80% are A products: never run out of them. The next 15% are B. The last 5% are C: keep them simple, or let them go.', rec('Three groups', [['A', 'The first 80% of the revenue'], ['B', 'The next 15%'], ['C', 'The last 5%']])),
    sqlFrom("Do it for Nena's Grocery: show name and so_far (the running share of revenue in percent, 1 decimal), best first.", 'grocery', 'WITH s AS (SELECT p.name, SUM(i.qty * p.price) AS revenue FROM items i JOIN products p ON p.id = i.product_id GROUP BY p.name) SELECT name, ROUND(100.0 * SUM(revenue) OVER (ORDER BY revenue DESC) ', 'WITH s AS (SELECT p.name, SUM(i.qty * p.price) AS revenue FROM items i JOIN products p ON p.id = i.product_id GROUP BY p.name) SELECT name, ROUND(100.0 * SUM(revenue) OVER (ORDER BY revenue DESC) / SUM(revenue) OVER (), 1) AS so_far FROM s ORDER BY revenue DESC', '/ SUM(revenue) OVER (), 1) AS so_far FROM s ORDER BY revenue DESC', '13 products reach 79%. The last 4 together bring less than 6%.'),
    sort('Which group?', ['A', 'C'], [['Rice, 11.5% of revenue', 0], ['Tissue Roll, 1.3%', 1], ['Pandesal, 11.5% of revenue', 0], ['Peanut Bar, 1.5%', 1]], 'Rice must never run out. Tissue rolls can wait a day.'),
    mc('Pandesal runs out every Saturday. Tissue rolls ran out once. What do you fix first?', ['Pandesal, an A product with lost sales each week', 'Tissue rolls, because their shelf is empty now', 'Both at once, because every product is the same'], 'Spend your time where the money is.'),
    mc('When would you keep a C product anyway?', ['When people come in for it and then buy more', 'When it is the oldest product in the shop', 'When the box takes up a lot of the shelf'], 'Check what else is on those receipts first.'),
  ], [rc('In an ABC analysis, A products bring about the first...', ['80% of revenue', '5% of revenue', '50 sales'])]),

  L('s10u15', 12, 'When to order more', 5, [
    ex('The reorder point', 'New stock does not arrive the moment you call. If you sell 8 a day and delivery takes 3 days, 24 will be gone before the truck comes. Add a little extra for busy days. That is the level at which you order.', fx('=B2*B3+B4', 'Sold per day × days to wait + safety stock')),
    sheet('At how many units should you order?', STOCK, '=B2*B3+B4', 'Sales per day times delivery days, plus the safety stock.', '34 units.'),
    mc('There are 40 units on the shelf this morning. What do you do?', ['Wait, but check again tomorrow', 'Order right now, 40 is too low', 'Order twice, to be on the safe side'], 'Tomorrow it will be about 32, below 34.'),
    sheet('The supplier now needs 5 days. What is the new reorder point?', [['What', 'Value'], ['Sold per day', 8], ['Days until delivery', 5], ['Safety stock', 10]], '=B2*B3+B4', 'The same formula, with 5 days.', '50. A slower supplier means more stock on your shelf.'),
    mc('What is the safety stock for?', ['Busy days and late trucks', 'Products that are too old', 'Customers who bring things back'], 'It is a cushion for the days that are not average.'),
  ], [rc('Reorder point = daily sales × delivery days + ...', ['Safety stock', 'Price', 'Shelf space'])]),

  L('s10u16', 12, 'Too busy to be fast', 5, [
    ex('Why 95% busy feels terrible', 'A barista can make 30 drinks an hour. If 15 people come, all is calm. If 28 come, the line goes out of the door, even though 28 is less than 30. With no slack, every small delay stays in the line.', line('Average wait in minutes', [['50% busy', 2], ['70%', 4], ['80%', 6], ['90%', 14], ['95%', 30]])),
    sheet('24 customers come in an hour and the barista can serve 30. How busy is she, as a decimal?', [['Per hour', 'Count'], ['Customers', 24], ['Can serve', 30]], '=B2/B3', 'Customers divided by what she can serve.', '0.8, so 80%.'),
    mc('Going from 80% to 90% busy, the wait went from 6 to 14 minutes. What does that show?', ['Near the limit, a little more load hurts a lot', 'Each extra 10% always adds 8 more minutes', 'The barista gets slower late in the afternoon'], 'Look at the line: flat first, then steep.'),
    mc('What is the best plan for the lunch rush?', ['A second person for two hours', 'A faster clock on the wall', 'Asking people to come at noon'], 'Add capacity where the line forms, not all day.'),
    mc('A manager wants everyone to be 100% busy. What do you reply?', ['Then the lines never get shorter again', 'Good, then no time is wasted at all', 'That is only possible on a Monday'], 'A bit of slack is what keeps the line moving.'),
  ], [rc('Waiting times explode when utilization is near...', ['100%', '50%', '10%'])]),

  L('s10u17', 12, 'Is that good? Compared to what?', 6, [
    ex('Pick a fair yardstick', 'A big store sells more than a small one. That is not a compliment, it is size. To compare stores, divide by something: floor space, staff hours or days open. Choose the yardstick that matches your question.'),
    sheet('Sales per square meter for Cubao (row 2), with 0 decimals.', [['Branch', 'Sales', 'Square meters'], ['Cubao', 24991, 120], ['Taguig', 17838, 80], ['Malabon', 9714, 40]], '=ROUND(B2/C2,0)', 'Sales divided by square meters, inside ROUND( , 0).', '208 pesos per square meter.', ['ROUND']),
    sheet('And for Malabon (row 4), with 0 decimals.', [['Branch', 'Sales', 'Square meters'], ['Cubao', 24991, 120], ['Taguig', 17838, 80], ['Malabon', 9714, 40]], '=ROUND(B4/C4,0)', 'The same formula, two rows down.', '243. The smallest branch uses its space best, in one month less.', ['ROUND']),
    match('Match the question to the yardstick.', [['Do we use the space well?', 'Sales per square meter'], ['Is the team the right size?', 'Sales per staff hour'], ['Is the new branch on track?', 'Sales per open day']], 'A wrong yardstick gives a wrong winner.'),
    mc('When should you choose the yardstick?', ['Before you look at the results', 'After you see who wins with it', 'When the owner asks for a new one'], 'Otherwise you can make any branch the best one.'),
  ], [rc('To compare a big and a small store, use sales per...', ['Square meter', 'Store', 'Year'])]),

  L('s10u18', 12, 'Growth without the new shops', 6, [
    ex('Same-store sales', "Nena's Grocery grew from 14,032 pesos in January to 20,336 in March. That is +45%! But one branch opened in between. Compare only the shops that were open in both months, and you see how the old ones are doing.", rec('Revenue', [['January', '14,032'], ['March, all branches', '20,336'], ['March, without Malabon', '15,294']])),
    sheet('Total growth from January to March, as a decimal rounded to 2 places.', [['Month', 'All branches', 'Without Malabon'], ['January', 14032, 14032], ['March', 20336, 15294]], '=ROUND((B3-B2)/B2,2)', '(March − January) ÷ January in column B.', '0.45, so +45%.', ['ROUND']),
    sheet('Same-store growth: do the same with column C.', [['Month', 'All branches', 'Without Malabon'], ['January', 14032, 14032], ['March', 20336, 15294]], '=ROUND((C3-C2)/C2,2)', 'The same formula in column C.', '0.09, so +9%. Still good, but a very different story.', ['ROUND']),
    mc('Which headline is honest?', ['"Sales up 45%, and up 9% in the branches we already had"', '"Our branches are growing by an amazing 45%"', '"Growth is only 9%, the new branch did nothing"'], 'Both numbers are true. Say what each one means.'),
    mc('A chain opens 20 shops a year and total sales rise 5%. What do you suspect?', ['The older shops are shrinking', 'The older shops are booming', 'The new shops are all closed'], 'New shops should add more than that.'),
  ], [rc('Same-store sales leave out shops that...', ['Were not open in both periods', 'Are too small', 'Are far away'])]),

  L('s10u19', 12, 'Every December is high', 6, [
    ex('The seasonal index', 'December sales are always high, so "best month of the year" means nothing. Compare each month with the average month. An index of 1.5 means that December is normally 50% above average.', fx('=B4/AVERAGE(B2:B4)', 'This month ÷ average month')),
    sheet('Find the index for December (row 4).', [['Month', 'Usual sales'], ['October', 80], ['November', 100], ['December', 180]], '=B4/AVERAGE(B2:B4)', 'December divided by AVERAGE of all three months.', '1.5: one and a half times a normal month.', ['AVERAGE']),
    sheet('This December you sold 165. Take the season out: divide by the index.', [['What', 'Value'], ['Sales in December', 165], ['Index', 1.5]], '=B2/B3', 'Sales divided by the index.', '110, as if it were a normal month. A little above the usual 100.'),
    mc('Ice candy has an index of 0.4 in July. What does that mean?', ['In July it usually sells 40% of a normal month', 'In July it usually sells 40% more than normal', 'In July only 40% of the shops sell ice candy'], 'It rains. Plan for it instead of worrying.'),
    mc('January sales are 30% below December. When is that a real problem?', ['When January is lower than January normally is', 'Always, because sales should never go down', 'When December was better than November was'], 'Compare with the season, not with the month before.'),
  ], [rc('A seasonal index of 1.2 means the month is usually...', ['20% above average', '20% below average', '1.2 days longer'])]),

  L('s10u20', 12, 'How good was the forecast?', 6, [
    ex('Measure the miss', 'After every forecast, compare it with what happened. Take the size of each miss, ignore plus and minus, and average them. That is the mean absolute error. Now you can say "we are usually off by 6 cups".', fx('=ABS(C2-B2)', 'The size of the miss', 'ABS drops the minus sign')),
    sheet('How big was the miss on Monday? Use ABS.', FORECAST, '=ABS(C2-B2)', 'ABS(actual − forecast).', '4 cups.', ['ABS']),
    sheet('The four misses are in column B. What is the average miss?', [['Day', 'Miss'], ['Mon', 4], ['Tue', 5], ['Wed', 3], ['Thu', 12]], '=AVERAGE(B2:B5)', 'AVERAGE of the misses.', '6 cups on a normal day.', ['AVERAGE']),
    mc('Why not average the misses with their plus and minus signs?', ['They would cancel out and look too good', 'They would be too long for one cell', 'Negative numbers cannot be averaged'], '−10 and +10 would look like a perfect forecast.'),
    mc('"Same as last week" is off by 5 cups on average, your clever model by 6. What do you do?', ['Use the simple rule until the model beats it', 'Use the model, because it took longer to build', 'Average the two numbers and call it a success'], 'Every forecast should beat the lazy one.'),
  ], [rc('To ignore plus and minus when measuring misses, use...', ['ABS', 'SUM', 'MAX'])]),

  L('s10u21', 12, 'Three possible futures', 5, [
    ex('Not one number, but three', 'Nobody knows what will happen next year. So plan three versions: careful, likely and hopeful. Write down what must be true for each. The gap between them shows how unsure you are.', rec('Cups per day', [['Careful', '40'], ['Likely', '60'], ['Hopeful', '85']])),
    sheet('Each cup leaves 65 pesos and the fixed costs are 39,000 a month (30 days). What is the profit in the careful case?', [['What', 'Value'], ['Cups per day', 40], ['Left per cup', 65], ['Fixed costs', 39000]], '=B2*B3*30-B4', 'Cups × 65 × 30 days, minus the fixed costs.', '39,000 pesos a month. Even the careful case pays the bills.'),
    mc('Why is the careful case so useful?', ['If you can live with it, the plan is safe', 'It is always the one that comes true', 'It makes the other two look more exact'], 'Plan for it, hope for better.'),
    mc('You change one guess at a time and see how much the profit moves. What do you learn?', ['Which guess you should check most carefully', 'Which guess is certainly going to be right', 'Which guess can be left out of the plan'], 'If rent hardly matters and cups matter a lot, go and count people.'),
    ord('Put the steps in order.', ['List the guesses behind the plan', 'Choose a low, middle and high value for each', 'Work out all three results', 'Decide what you would do in each case'], 'The last step is the one people forget.'),
  ], [rc('Changing one guess at a time shows you which guess...', ['Matters most', 'Is true', 'Is cheapest'])]),

  L('s10u22', 12, 'Is it worth doing?', 5, [
    ex('Size it before you build it', 'Before a team spends a month on an idea, estimate what it could bring. How many people see it, how much could it change, and what is each change worth? Three guesses, one multiplication.', fx('=B2*(B4-B3)*B5', 'Visitors × change in rate × value of an order')),
    sheet('A better checkout could lift the order rate from 2% to 2.5%. What would it bring per month?', [['What', 'Value'], ['Visitors per month', 20000], ['Rate now', 0.02], ['Rate after', 0.025], ['Average order', 300]], '=B2*(B4-B3)*B5', 'Visitors × (new rate − old rate) × average order.', '30,000 pesos a month: 100 extra orders of 300.'),
    mc('The work would cost 60,000 once. What do you say?', ['It pays for itself in about two months', 'It never pays, because 60 is above 30', 'It pays for itself on the very first day'], '60,000 ÷ 30,000. If the guess is even half right, it still pays.'),
    mc('Which guess in this estimate is the shakiest?', ['That the rate will reach 2.5%', 'That 20,000 people visit a month', 'That an average order is 300 pesos'], 'The other two are measured. This one is hope, so test it.'),
    mc('Another idea could bring 900 pesos a month and takes three weeks. What do you do?', ['Leave it for now, its best case is tiny', 'Start today, because every peso counts', 'Ask for a bigger team to do it faster'], 'Small prize, long work.'),
  ], [rc('Opportunity size = people × change × ...', ['Value of each', 'Cost', 'Time'])]),

  L('s10u23', 12, 'What do we do first?', 5, [
    ex('Impact and effort', 'You will always have more ideas than time. Put each one into a small map: how much could it bring, and how hard is it? Start with big and easy. Plan for big and hard. Skip small and hard without guilt.', rec('The map', [['Big and easy', 'Do it now'], ['Big and hard', 'Plan it'], ['Small and easy', 'Fill a quiet hour'], ['Small and hard', 'Skip it']])),
    sort('What do you do with each idea?', ['Do it now', 'Plan it', 'Skip it'], [['Fix a broken order button: 1 hour, 50 orders a week', 0], ['A new app: 6 months, could double sales', 1], ['A new font on old reports: 3 weeks, nobody asked', 2], ['Put water next to the till: 10 minutes', 0]], 'The broken button is money lying on the floor.'),
    mc('Two ideas look equally good. How do you choose?', ['Take the one you can test more cheaply', 'Take the one that the boss mentioned first', 'Take the one that needs the biggest team'], 'The faster you learn, the better the next choice.'),
    mc('Everyone rates their own idea as "big and easy". What helps?', ['Put a rough number on each one', 'Let the loudest person decide it', 'Do all of the ideas at the same time'], 'You just learned how to size an idea.'),
  ], [rc('Small impact and high effort means...', ['Skip it', 'Do it now', 'Plan it'])]),

  L('s10u24', 12, 'Write the recommendation', 5, [
    ex('One page, answer first', 'A busy person reads the first two lines. So begin with what you want them to do, then why, then the numbers, the risk and the next step. The analysis itself goes into an appendix.', list(['1. What we should do', '2. Why, in one sentence', '3. Two or three numbers', '4. What could go wrong', '5. The next step, with a name and a date'], 'One page')),
    ord('Put the page in order.', ['What we should do', 'Why', 'The numbers', 'What could go wrong', 'The next step'], 'If they stop after line one, they still know what you want.'),
    mc('Which first line is best?', ['"Let us open Malabon one hour earlier from March"', '"This document explores patterns in branch opening times"', '"We looked at 450 receipts from the past three months"'], 'It says what to do, where and when.'),
    mc('Why should you write down what could go wrong?', ['People trust you more when you name the risks', 'It protects you when the idea does not work', 'It makes the page look longer and more complete'], 'They will think of it anyway. Better if you did first.'),
    odd('Which one belongs in the appendix?', ['The full table with 24 products', 'What we should do', 'The biggest risk', 'The next step'], 'Keep it close, but not in the way.'),
  ], [rc('A recommendation starts with...', ['What to do', 'How you did it', 'The history'])]),
];
