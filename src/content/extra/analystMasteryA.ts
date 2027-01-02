import { bar, bl, build, chartpick, ex, fx, L, match, mc, odd, ord, rc, sheet, sort, spot, sql, sqlFrom, tbl, tf } from '../build';
import { Lesson } from '../types';

// Hands-on Data Analyst Mastery lessons — Part A (Stages 0 to 5):
// Visual data tables, Spreadsheet & Pivot Table labs, Applied Statistics, and SQL Interview Mastery.

const RAW_ORDERS = [
  ['OrderID', 'Customer', 'Drink', 'Qty', 'UnitPrice'],
  ['101', 'Maria', 'Latte', 2, 140],
  ['102', 'Sam', 'Cold Brew', 1, 160],
  ['103', 'Maria', 'Matcha', 1, 175],
  ['104', 'Priya', 'Latte', 3, 140],
];

const LOOKUP_CATALOG = [
  ['SKU', 'Drink', 'Cost', 'Price'],
  ['D01', 'Espresso', 35, 110],
  ['D02', 'Latte', 48, 145],
  ['D03', 'Matcha', 62, 175],
  ['D04', 'Mocha', 55, 165],
];

const STORE_RATES = [
  ['Branch', 'Visitors', 'Buyers', 'Revenue'],
  ['Taguig', 1200, 180, 32400],
  ['Cubao', 2500, 250, 40000],
  ['Malabon', 800, 160, 27200],
];

const PIVOT_SOURCE = [
  ['Branch', 'Channel', 'Orders', 'Sales'],
  ['Taguig', 'App', 40, 6400],
  ['Taguig', 'Walk-in', 60, 8400],
  ['Cubao', 'App', 50, 7500],
  ['Cubao', 'Walk-in', 50, 6500],
  ['Taguig', 'App', 20, 3200],
];

const WEIGHTED_BRANCH = [
  ['Branch', 'Orders', 'AvgOrder'],
  ['Kiosk', 10, 300],
  ['Flagship', 90, 150],
];

const TWO_WAY = [
  ['Product', 'Q1', 'Q2', 'Q3'],
  ['Latte', 420, 460, 510],
  ['Matcha', 280, 340, 410],
  ['Cold Brew', 310, 490, 530],
];

const SALARIES = [
  ['Role', 'MonthlyPay'],
  ['Junior Analyst', 38000],
  ['BI Analyst', 46000],
  ['Product Analyst', 52000],
  ['Senior Analyst', 68000],
  ['VP of Data', 296000],
];

const DAILY_SIGNUPS = [
  ['Day', 'Signups'],
  ['Mon', 48],
  ['Tue', 52],
  ['Wed', 50],
  ['Thu', 46],
  ['Fri', 54],
  ['Sat', 95],
];

const AD_VS_SALES = [
  ['Week', 'AdSpendK', 'Orders'],
  ['W1', 10, 120],
  ['W2', 15, 155],
  ['W3', 20, 195],
  ['W4', 25, 230],
  ['W5', 30, 260],
];

export const mastery0: Lesson[] = [
  L('da01', 0, 'Lab: Reading Raw Tables & Grain', 5, [
    ex(
      'Inspect before you calculate',
      'Whenever an analyst opens a new file, the first move is reading the columns, checking what one row stands for (the grain), and verifying totals before trusting any summary.',
      tbl('raw_orders.csv', ['OrderID', 'Customer', 'Drink', 'Qty', 'UnitPrice'], [
        ['101', 'Maria', 'Latte', 2, 140],
        ['102', 'Sam', 'Cold Brew', 1, 160],
        ['103', 'Maria', 'Matcha', 1, 175],
        ['104', 'Priya', 'Latte', 3, 140],
      ], { highlightRow: 0, note: 'One row = one single-drink order.' }),
    ),
    mc(
      'Look at raw_orders.csv. Why is Customer NOT a valid primary key for this table?',
      ['Maria appears on two different rows', 'Customer names contain letters instead of digits', 'Sam only ordered Cold Brew once'],
      'A primary key must be unique on every row. OrderID is unique; Customer repeats whenever someone orders again.',
      tbl('Duplicate check on Customer', ['OrderID', 'Customer', 'Drink'], [
        ['101', 'Maria', 'Latte'],
        ['102', 'Sam', 'Cold Brew'],
        ['103', 'Maria', 'Matcha'],
      ], { highlightCol: 1 }),
    ),
    sheet(
      'How many total cups (Qty in D2:D5) were sold across all four orders?',
      RAW_ORDERS,
      '=SUM(D2:D5)',
      'Use =SUM(D2:D5) to add the Qty column.',
      '2 + 1 + 1 + 3 = 7 cups sold across 4 orders.',
      ['SUM'],
    ),
    sheet(
      'Why is =SUM(E2:E5) NOT the total revenue? Compute the real total revenue using SUMPRODUCT on Qty (D2:D5) and UnitPrice (E2:E5).',
      RAW_ORDERS,
      '=SUMPRODUCT(D2:D5,E2:E5)',
      'Multiply each row\'s Qty by UnitPrice and add them with =SUMPRODUCT(D2:D5, E2:E5).',
      'Summing UnitPrice ignores Qty! Real revenue is (2×140) + (1×160) + (1×175) + (3×140) = 1,035.',
      ['SUMPRODUCT'],
    ),
    tf(
      'Raw table sanity checks: true or false?',
      [
        ['COUNT on OrderID counts rows, not unique customers', true],
        ['UnitPrice alone tells you row revenue even when Qty > 1', false],
        ['Checking the grain first prevents double-counting later', true],
      ],
      'Knowing what one row represents is the bedrock of accurate analysis.',
    ),
  ], [
    rc('Before summing any column, an analyst checks...', ['What one row represents (grain)', 'The font size of headers', 'Whether rows are sorted A-Z']),
    rc('When rows have Qty and UnitPrice, total revenue is...', ['SUMPRODUCT(Qty, UnitPrice)', 'SUM(UnitPrice)', 'COUNT(Qty) * MAX(UnitPrice)']),
  ]),

  L('da02', 0, 'Lab: Connecting Tables with Keys', 5, [
    ex(
      'How tables talk to each other',
      'Instead of typing product names and costs onto every receipt by hand, databases store a clean catalog table once and connect receipts to it by SKU.',
      tbl('drink_catalog', ['SKU', 'Drink', 'Cost', 'Price'], [
        ['D01', 'Espresso', 35, 110],
        ['D02', 'Latte', 48, 145],
        ['D03', 'Matcha', 62, 175],
        ['D04', 'Mocha', 55, 165],
      ], { highlightCol: 0 }),
    ),
    sheet(
      'Use XLOOKUP to fetch the selling Price (D2:D5) for SKU "D03" in A2:A5.',
      LOOKUP_CATALOG,
      '=XLOOKUP("D03",A2:A5,D2:D5)',
      'Write =XLOOKUP("D03", A2:A5, D2:D5).',
      'XLOOKUP matches the primary key D03 in column A and returns 175 from column D.',
      ['XLOOKUP'],
    ),
    mc(
      'A receipt row lists SKU = "D09", which does not exist in drink_catalog. What do analysts call this data issue?',
      ['An orphan foreign key (broken reference)', 'A composite primary key', 'A normalized dimension'],
      'A foreign key pointing to a missing primary key is an orphan record—joins and lookups will miss it unless audited.',
    ),
    match(
      'Match each concept to how analysts use it.',
      [
        ['Primary key', 'Unique ID in the lookup/dimension table'],
        ['Foreign key', 'ID stored on each transaction row'],
        ['Orphan key', 'Transaction ID missing from the master table'],
      ],
      'This exact key pattern powers Excel XLOOKUP, SQL JOIN, pandas merge, and Power BI relationships.',
    ),
  ], [
    rc('A transaction points to an ID missing from the product table. That is an...', ['Orphan foreign key', 'Inner aggregate', 'Pivot filter']),
  ]),
];

export const mastery1: Lesson[] = [
  L('da03', 1, 'Lab: Turning Vague Questions into KPIs', 5, [
    ex(
      'Define the numerator and denominator',
      'Stakeholders rarely ask precise metric questions. They ask "Which branch is doing best?" Your job is to separate volume (biggest crowd) from efficiency (highest conversion rate and average spend).',
      tbl('Branch weekly snapshot', ['Branch', 'Visitors', 'Buyers', 'Revenue'], [
        ['Taguig', 1200, 180, 32400],
        ['Cubao', 2500, 250, 40000],
        ['Malabon', 800, 160, 27200],
      ]),
    ),
    sheet(
      'Calculate Malabon\'s visitor-to-buyer conversion rate (row 4: Buyers ÷ Visitors).',
      STORE_RATES,
      '=C4/B4',
      'Divide Malabon Buyers (C4) by Malabon Visitors (B4).',
      '160 ÷ 800 = 0.20 (20%)—the highest conversion rate of all three branches, even though Cubao has more raw buyers!',
    ),
    sheet(
      'Now calculate Taguig\'s Average Order Value (row 2: Revenue ÷ Buyers).',
      STORE_RATES,
      '=D2/C2',
      'Divide Taguig Revenue (D2) by Taguig Buyers (C2).',
      '32,400 ÷ 180 = 180 pesos per buyer (compared with 160 in Cubao and 170 in Malabon).',
    ),
    mc(
      'Cubao has the highest total revenue (40,000), while Malabon has the highest conversion rate (20%). Which conclusion is most accurate?',
      ['Cubao wins on foot traffic, while Malabon converts visitors into buyers twice as efficiently (20% vs 10%)', 'Malabon is outperforming Cubao in total cash collected', 'Conversion rate does not matter when total revenue is 40,000'],
      'Good analysts report both scale (volume) and rate (efficiency)—that reveals Cubao\'s huge upside if it learns Malabon\'s conversion habits.',
    ),
  ], [
    rc('Average Order Value (AOV) equals...', ['Total Revenue ÷ Number of Orders/Buyers', 'Total Revenue ÷ Website Visitors', 'Buyers ÷ Visitors']),
  ]),

  L('da04', 1, 'Lab: Base-Size & Denominator Traps', 5, [
    ex(
      'Never report a percentage without its base',
      '"Sales doubled (+100%)!" sounds heroic if you went from 1,000 to 2,000 orders—and trivial if a brand-new item went from 1 order to 2. Always pair rates with their denominator.',
      tbl('Promo campaign results', ['Item', 'Week1_Units', 'Week2_Units', 'Growth'], [
        ['Oat Milk Add-on', 2, 5, '+150%'],
        ['Iced Latte', 400, 480, '+20%'],
        ['Matcha', 150, 165, '+10%'],
      ], { highlightRow: 0 }),
    ),
    mc(
      'A teammate slides into Slack saying: "Oat Milk Add-on was our #1 growth driver this week at +150%!" What should you point out?',
      ['Oat Milk added only 3 units (2 → 5), whereas Iced Latte (+20%) added 80 units of real volume', 'Percentages above 100% are mathematically impossible', 'Iced Latte actually shrank because 20% is smaller than 150%'],
      'Small denominators create wild percentages. Pairing % growth with absolute unit/peso change keeps decisions grounded.',
    ),
    sheet(
      'Compute the absolute unit gain across all three items: total Week 2 units minus total Week 1 units.',
      [['Item', 'W1', 'W2'], ['Oat Milk', 2, 5], ['Iced Latte', 400, 480], ['Matcha', 150, 165]],
      '=SUM(C2:C4)-SUM(B2:B4)',
      'Subtract =SUM(B2:B4) from =SUM(C2:C4).',
      '98 total extra units—and 80 of those 98 came from Iced Latte!',
      ['SUM'],
    ),
    sort(
      'Sort each metric claim: Needs context (risky alone) or Decision-ready (paired with base)?',
      ['Needs context', 'Decision-ready'],
      [
        ['"Refunds jumped 200% yesterday!"', 0],
        ['"Refunds rose from 1 to 3 out of 1,400 orders (0.2%)"', 1],
        ['"100% of surveyed VIPs loved the redesign!"', 0],
        ['"42 of 48 surveyed VIPs (87.5%) completed checkout faster"', 1],
      ],
      'Showing both the rate and the sample size builds instant executive trust.',
    ),
  ], [
    rc('Why can a "+200% growth" headline mislead stakeholders?', ['A tiny starting base (like 1 → 3) looks huge as a percent', 'Percentages cannot exceed 100%', 'Growth must always use medians']),
  ]),
];

export const mastery2: Lesson[] = [
  L('da05', 2, 'Excel & Sheets Lab: Pivot Tables in Action', 6, [
    ex(
      'How a Pivot Table thinks',
      'A Pivot Table groups hundreds of raw rows in seconds without writing formulas. You drag fields into four zones: Rows (categories down the left), Columns (categories across the top), Values (numbers to SUM/COUNT/AVERAGE), and Filters.',
      tbl('Pivot output: SUM of Sales by Branch × Channel', ['Branch', 'App', 'Walk-in', 'Grand Total'], [
        ['Cubao', 7500, 6500, 14000],
        ['Taguig', 9600, 8400, 18000],
        ['Grand Total', 17100, 14900, 32000],
      ], { highlightRow: 1, note: 'Taguig App combines two raw rows: 6,400 + 3,200 = 9,600.' }),
    ),
    match(
      'Match each Pivot Table drop zone to what it controls in the table above.',
      [
        ['Rows', 'Branch (Cubao, Taguig)'],
        ['Columns', 'Channel (App, Walk-in)'],
        ['Values', 'SUM of Sales'],
        ['Show Values As', '% of Grand Total or % of Row Total'],
      ],
      'Knowing the four zones lets you build any cross-tab summary in 10 seconds.',
    ),
    sheet(
      'Verify the Pivot Table\'s Taguig + App cell directly from the raw data using SUMIFS on Sales (D2:D6).',
      PIVOT_SOURCE,
      '=SUMIFS(D2:D6,A2:A6,"Taguig",B2:B6,"App")',
      'Use =SUMIFS(D2:D6, A2:A6, "Taguig", B2:B6, "App").',
      '6,400 + 3,200 = 9,600—confirming exactly what the Pivot Table displays.',
      ['SUMIFS'],
    ),
    mc(
      'You highlight the Sales column in a Pivot Table report and accidentally include the "Grand Total" row in =SUM(D2:D4). What happens?',
      ['Your total is doubled (64,000 instead of 32,000)', 'Excel automatically ignores Grand Total rows in SUM', 'It returns #DIV/0!'],
      'Classic analyst trap! Never include subtotal or Grand Total rows inside a regular SUM range.',
    ),
    mc(
      'In "Show Values As", what is the difference between "% of Row Total" and "% of Grand Total" in our Branch × Channel pivot?',
      ['% of Row Total shows App\'s share WITHIN Taguig (9,600 ÷ 18,000 = 53.3%); % of Grand Total divides by all 32,000', '% of Row Total divides every cell by Cubao\'s sales', 'They produce the exact same percentages'],
      'Use % of Row Total to compare channel mix inside each branch; use % of Grand Total to see each cell\'s share of the whole company.',
    ),
  ], [
    rc('In a Pivot Table, to see App vs Walk-in mix WITHIN each branch row, choose Show Values As...', ['% of Row Total', '% of Column Total', 'Count of Numbers']),
    rc('Dragging a text column into a Pivot Table\'s Values area defaults to...', ['COUNT (counting rows)', 'SUM (adding text)', 'STDEV']),
  ]),

  L('da06', 2, 'Excel & Sheets Lab: The Average-of-Averages Trap', 5, [
    ex(
      'Why unweighted averages lie',
      'Suppose a tiny airport kiosk had 10 orders averaging 300 pesos, and your flagship store had 90 orders averaging 150 pesos. Averaging 300 and 150 gives 225—which is completely wrong because 90% of customers paid 150!',
      tbl('Summary table without raw orders', ['Branch', 'Orders', 'AvgOrder'], [
        ['Kiosk', 10, 300],
        ['Flagship', 90, 150],
      ]),
    ),
    sheet(
      'Compute the TRUE company-wide Average Order Value using SUMPRODUCT(B2:B3, C2:C3) divided by SUM(B2:B3).',
      WEIGHTED_BRANCH,
      '=SUMPRODUCT(B2:B3,C2:C3)/SUM(B2:B3)',
      'Total revenue is SUMPRODUCT(B2:B3, C2:C3); divide by total orders SUM(B2:B3).',
      '(10×300 + 90×150) ÷ 100 = 16,500 ÷ 100 = 165 pesos—nowhere near the naive 225!',
      ['SUMPRODUCT', 'SUM'],
    ),
    mc(
      'In a Pivot Table or BI tool, you pull an already-averaged column ("Daily Conversion %") and set aggregation to AVERAGE. When is that dangerous?',
      ['Whenever traffic varies sharply by day (e.g., quiet Tuesdays vs huge Saturday sales)', 'Even when every single day has the exact same visitor count', 'Never—averages of percentages are always exact'],
      'Always sum the numerator and divide by the sum of the denominator (Total Orders ÷ Total Visits) rather than averaging pre-computed rates.',
    ),
    spot(
      'Tap the broken part of this weighted-average formula.',
      ['=SUMPRODUCT(B2:B3,', 'C2:C3)', '/', 'COUNT(B2:B3)'],
      3,
      'SUM(B2:B3)',
      'Divide by the total weights SUM(B2:B3) = 100 orders, not COUNT(B2:B3) = 2 branches!',
    ),
  ], [
    rc('True weighted average from Orders (B) and AvgOrder (C) is...', ['=SUMPRODUCT(B2:B9, C2:C9) / SUM(B2:B9)', '=AVERAGE(C2:C9)', '=SUM(C2:C9) / COUNT(B2:B9)']),
  ]),

  L('da07', 2, 'Excel & Sheets Lab: XLOOKUP & Two-Way INDEX/MATCH', 6, [
    ex(
      'Matrix lookups made simple',
      'XLOOKUP handles 90% of vertical/horizontal lookups cleanly (including a built-in fallback when an ID is missing). When you need to look up BOTH a row (Product) AND a column (Quarter) dynamically, INDEX + MATCH + MATCH is an analyst superpower.',
      tbl('Quarterly units matrix', ['Product', 'Q1', 'Q2', 'Q3'], [
        ['Latte', 420, 460, 510],
        ['Matcha', 280, 340, 410],
        ['Cold Brew', 310, 490, 530],
      ], { highlightRow: 1, highlightCol: 3 }),
    ),
    sheet(
      'Use XLOOKUP to look up "Matcha" in A2:A4 and return its Q3 units from D2:D4.',
      TWO_WAY,
      '=XLOOKUP("Matcha",A2:A4,D2:D4)',
      'Write =XLOOKUP("Matcha", A2:A4, D2:D4).',
      'Finds Matcha on row 2 of the data range and returns 410 from Q3.',
      ['XLOOKUP'],
    ),
    sheet(
      'Now do a full two-way INDEX + MATCH on B2:D4: find row "Cold Brew" in A2:A4 and column "Q2" in B1:D1.',
      TWO_WAY,
      '=INDEX(B2:D4,MATCH("Cold Brew",A2:A4,0),MATCH("Q2",B1:D1,0))',
      'Use =INDEX(B2:D4, MATCH("Cold Brew", A2:A4, 0), MATCH("Q2", B1:D1, 0)).',
      'Row 3 (Cold Brew), Column 2 (Q2) inside B2:D4 returns 490—changing either label updates the cell automatically!',
      ['INDEX', 'MATCH'],
    ),
    mc(
      'Why must the third argument of MATCH("Q2", B1:D1, 0) be 0?',
      ['0 forces an exact match instead of assuming the headers are sorted alphabetically', '0 tells Excel to return column 0', '0 converts text numbers into percentages'],
      'Omitting 0 defaults to 1 (approximate sorted match), which silently returns the wrong column on unsorted text!',
    ),
  ], [
    rc('In MATCH(value, range, 0), what does 0 mean?', ['Exact match', 'Return the first cell', 'Ignore errors']),
    rc('To look up both row and column dynamically in a matrix, combine...', ['INDEX with two MATCH functions', 'SUMIF and COUNTIF', 'LEFT and RIGHT']),
  ]),

  L('da08', 2, 'Excel & Sheets Lab: Cohort Retention Tables', 6, [
    ex(
      'Reading a triangle cohort table',
      'A cohort groups customers by when they first joined (e.g., Jan Cohort, Feb Cohort) and tracks what percentage return in Month 0, Month 1, Month 2, and so on. Notice why the bottom-right is blank: newer cohorts haven\'t lived that many months yet!',
      tbl('Customer retention by signup cohort', ['Cohort', 'Users', 'M0', 'M1', 'M2', 'M3'], [
        ['2026-01', 200, '100%', '45%', '38%', '35%'],
        ['2026-02', 250, '100%', '52%', '44%', '—'],
        ['2026-03', 300, '100%', '58%', '—', '—'],
      ], { highlightCol: 3, note: 'M1 retention improved from 45% → 52% → 58% after onboarding upgrades!' }),
    ),
    mc(
      'Look at the M1 column down the cohorts (45% → 52% → 58%). What story does this tell?',
      ['Newer cohorts are sticking around better in their first month after signup', 'Retention is falling because 2026-03 has dashes in M2 and M3', 'Churn increased from 45% to 58%'],
      'Comparing vertically down a single age column (M1) compares apples to apples at the exact same lifecycle stage!',
    ),
    sheet(
      'In the 2026-02 cohort (row 3), 250 users joined and 110 were active in Month 2. Compute M2 retention rate.',
      [['Cohort', 'Joined', 'Active_M2'], ['2026-01', 200, 76], ['2026-02', 250, 110]],
      '=C3/B3',
      'Divide Active_M2 (C3) by Joined (B3).',
      '110 ÷ 250 = 0.44 (44% M2 retention).',
    ),
    mc(
      'Why would blending all users together into one "Monthly Active ÷ All-Time Signups" metric hide the onboarding improvement?',
      ['Old churned cohorts dilute the denominator, masking gains in recent cohorts', 'All-time signups shrink every month', 'Cohort tables cannot track paying users'],
      'Blended metrics mix 1-week-old users with 2-year-old churned users. Cohort analysis isolates product improvements immediately.',
    ),
  ], [
    rc('Reading vertically DOWN Month 1 (M1) across signup cohorts tells you...', ['Whether newer cohorts retain better at the same age', 'How one single user behaved over a year', 'Why cells on the right are blank']),
  ]),
];

export const mastery3: Lesson[] = [
  L('da09', 3, 'Stats Lab: Skewed Data, Median & IQR', 5, [
    ex(
      'When the mean gets pulled off course',
      'Income, order totals, and session durations are almost always right-skewed: a few giant values pull the mean way above what a typical person experiences. Analysts report Median + IQR (Q3 − Q1) on skewed data.',
      tbl('Data team monthly pay (pesos)', ['Role', 'MonthlyPay'], [
        ['Junior Analyst', 38000],
        ['BI Analyst', 46000],
        ['Product Analyst', 52000],
        ['Senior Analyst', 68000],
        ['VP of Data', 296000],
      ], { highlightRow: 4 }),
    ),
    sheet(
      'Compute the MEAN monthly pay across B2:B6.',
      SALARIES,
      '=AVERAGE(B2:B6)',
      'Use =AVERAGE(B2:B6).',
      '100,000 pesos—yet 4 out of 5 people on the team earn less than 70,000!',
      ['AVERAGE'],
    ),
    sheet(
      'Now compute the MEDIAN monthly pay across B2:B6.',
      SALARIES,
      '=MEDIAN(B2:B6)',
      'Use =MEDIAN(B2:B6).',
      '52,000 pesos—right in the middle of the team and unbothered by the 296,000 outlier.',
      ['MEDIAN'],
    ),
    sheet(
      'Compute the Interquartile Range (IQR): QUARTILE(B2:B6, 3) minus QUARTILE(B2:B6, 1).',
      SALARIES,
      '=QUARTILE(B2:B6,3)-QUARTILE(B2:B6,1)',
      'Subtract QUARTILE(B2:B6, 1) from QUARTILE(B2:B6, 3).',
      '68,000 − 46,000 = 22,000 pesos—the spread of the middle half of the team.',
      ['QUARTILE'],
    ),
  ], [
    rc('For right-skewed data like salaries or SaaS spend, the most honest "typical" value is...', ['Median (paired with IQR or p90)', 'Mean alone', 'Maximum minus Minimum']),
  ]),

  L('da10', 3, 'Stats Lab: Standard Deviation & Z-Score Alerts', 5, [
    ex(
      'Is this spike real or normal noise?',
      'A Z-score measures how many standard deviations a day sits away from the usual baseline: Z = (Value − Mean) ÷ StDev. Around |Z| > 2 is unusual; |Z| > 3 is a strong anomaly worth investigating.',
      tbl('Daily signups (Mon–Fri steady, Sat promo)', ['Day', 'Signups'], [
        ['Mon', 48],
        ['Tue', 52],
        ['Wed', 50],
        ['Thu', 46],
        ['Fri', 54],
        ['Sat', 95],
      ], { highlightRow: 5 }),
    ),
    sheet(
      'Find the weekday baseline standard deviation across Monday–Friday (B2:B6). Round to 2 decimals.',
      DAILY_SIGNUPS,
      '=ROUND(STDEV(B2:B6),2)',
      'Use =ROUND(STDEV(B2:B6), 2).',
      '3.16 signups—weekday volume barely wiggles around its mean of 50.',
      ['STDEV', 'ROUND'],
    ),
    sheet(
      'Compute Saturday\'s Z-score relative to the Mon–Fri baseline: (B7 - AVERAGE(B2:B6)) / STDEV(B2:B6), rounded to 1 decimal.',
      DAILY_SIGNUPS,
      '=ROUND((B7-AVERAGE(B2:B6))/STDEV(B2:B6),1)',
      'Wrap (B7 - AVERAGE(B2:B6)) / STDEV(B2:B6) inside ROUND(..., 1).',
      'Z = 14.2! Saturday is more than 14 standard deviations above normal weekday noise—definitely a real surge.',
      ['AVERAGE', 'STDEV', 'ROUND'],
    ),
    mc(
      'Another metric averages 500 with a standard deviation of 80. Today it hits 540. What is its Z-score, and should you page the on-call engineer?',
      ['Z = +0.5 — completely normal day-to-day fluctuation, no alarm needed', 'Z = +40 — massive emergency', 'Z = +6.75 — wake up the whole engineering team'],
      '(540 − 500) ÷ 80 = +0.5 standard deviations—well inside normal variation.',
    ),
  ], [
    rc('A Z-score of +3.4 on checkout errors means...', ['Errors are 3.4 standard deviations above average—investigate immediately', 'Errors rose by 3.4%', 'Exactly 3.4 users hit an error']),
  ]),

  L('da11', 3, 'Stats Lab: Correlation, Slope & Simpson\'s Paradox', 6, [
    ex(
      'Measuring linear trend—and watching for hidden segments',
      'CORREL gives r from −1 to +1, and SLOPE estimates how much Y changes per 1-unit rise in X. Still, aggregated trends can reverse once you split by a confounding variable like Device—Simpson\'s Paradox!',
      tbl('Overall vs Device Checkout Conversion', ['Segment', 'May Visits', 'May Conv', 'Jun Visits', 'Jun Conv'], [
        ['Desktop', 800, '10.0%', 200, '11.0%'],
        ['Mobile', 200, '4.0%', 800, '4.5%'],
        ['Combined', 1000, '8.8%', 1000, '5.8%'],
      ], { highlightRow: 2, note: 'Both Desktop AND Mobile improved in June, yet Combined conversion dropped from 8.8% to 5.8%!' }),
    ),
    sheet(
      'On the weekly ad dataset, compute the correlation r between AdSpendK (B2:B6) and Orders (C2:C6), rounded to 2 decimals.',
      AD_VS_SALES,
      '=ROUND(CORREL(B2:B6,C2:C6),2)',
      'Note: CORREL takes (B2:B6, C2:C6) wrapped in ROUND(..., 2).',
      'r = 1.00 (0.9989 rounded to 2 decimals)—a very tight positive linear relationship.',
      ['CORREL', 'ROUND'],
    ),
    sheet(
      'Using SLOPE(known_y, known_x), how many extra Orders (C2:C6) come with each +1k in AdSpendK (B2:B6)?',
      AD_VS_SALES,
      '=SLOPE(C2:C6,B2:B6)',
      'Remember SLOPE puts Y first: =SLOPE(C2:C6, B2:B6).',
      '7.1 extra orders per +1k of ad spend (though an experiment is still needed to prove ad spend caused all of it!).',
      ['SLOPE'],
    ),
    mc(
      'Look at the Simpson\'s Paradox table above. Why did Combined conversion drop from 8.8% to 5.8% even though BOTH Desktop and Mobile conversion went UP?',
      ['Traffic shifted heavily toward Mobile (20% → 80% of visits), which converts at a lower base rate', 'The table has an arithmetic mistake in June', 'Desktop conversion actually fell when weighted by revenue'],
      'Mix shift! Whenever traffic mix changes across segments with different base rates, overall KPIs can move in the opposite direction of every segment.',
    ),
  ], [
    rc('Every device\'s conversion rose, yet overall conversion fell because mobile traffic surged. This is...', ['Simpson\'s paradox (mix shift)', 'Central limit theorem', 'p-hacking']),
  ]),
];

export const mastery4: Lesson[] = [
  L('da12', 4, 'SQL Lab: Anti-Joins & Missing Customers', 6, [
    ex(
      'Finding what DID NOT happen',
      'Business teams constantly ask: "Which signups never logged in?" or "Which customers haven\'t ordered yet?" An INNER JOIN drops them! Use LEFT JOIN and filter WHERE right_table.id IS NULL (an anti-join).',
      tbl('Anti-join pattern', ['customers.id', 'customers.name', 'orders.id'], [
        [1, 'Maria', 101],
        [2, 'Sam', 103],
        [5, 'Ana', 'NULL  ← keep this row!'],
      ], { highlightRow: 2 }),
    ),
    sql(
      'In the plant shop (customers, orders), find the name of every customer who has placed ZERO orders.',
      'shop',
      'SELECT c.name FROM customers c LEFT JOIN orders o ON c.id = o.customer_id WHERE o.id IS NULL ORDER BY c.id',
      'LEFT JOIN orders o ON c.id = o.customer_id, then WHERE o.id IS NULL.',
      'Ana (id 5) is in customers but has no matching rows in orders.',
    ),
    sql(
      'In the study app (users, payments), list the id and name of users on ANY plan who have zero rows in payments, sorted by id.',
      'app',
      'SELECT u.id, u.name FROM users u LEFT JOIN payments p ON u.id = p.user_id WHERE p.id IS NULL ORDER BY u.id',
      'LEFT JOIN payments p ON u.id = p.user_id WHERE p.id IS NULL ORDER BY u.id.',
      'Four users (Ben, Dev, Fay, Hana) have never made a payment.',
    ),
    mc(
      'What happens if you write LEFT JOIN orders o ON c.id = o.customer_id WHERE o.total > 20?',
      ['WHERE o.total > 20 drops NULL rows, silently turning your LEFT JOIN into an INNER JOIN', 'Unmatched customers stay with total = 0', 'SQLite throws a syntax error'],
      'Filtering a right-table column in WHERE (except IS NULL) eliminates NULL rows! Put right-table conditions inside ON if you want unmatched left rows preserved.',
    ),
  ], [
    rc('To find customers with zero orders in SQL, use...', ['LEFT JOIN orders ... WHERE orders.id IS NULL', 'INNER JOIN orders ... WHERE orders.id = 0', 'GROUP BY orders HAVING COUNT = NULL']),
  ]),

  L('da13', 4, 'SQL Lab: CASE WHEN Pivoting & Conditional Metrics', 6, [
    ex(
      'One pass, multiple segmented KPIs',
      'Wrapping CASE WHEN inside SUM or COUNT lets you pivot rows into clean KPI columns—like Morning vs Afternoon revenue, or Free vs Pro users—in a single query.',
    ),
    sqlFrom(
      'In Bean There Coffee (sales), calculate morning_rev (hour < 12) and afternoon_rev (hour >= 12) in one row.',
      'coffee',
      'SELECT SUM(CASE WHEN hour < 12 THEN price ELSE 0 END) AS morning_rev, ',
      'SELECT SUM(CASE WHEN hour < 12 THEN price ELSE 0 END) AS morning_rev, SUM(CASE WHEN hour >= 12 THEN price ELSE 0 END) AS afternoon_rev FROM sales',
      'Add SUM(CASE WHEN hour >= 12 THEN price ELSE 0 END) AS afternoon_rev FROM sales.',
      'Morning brings 38.5 and afternoon brings 37.75—almost a 50/50 revenue split!',
    ),
    sqlFrom(
      'In the study app (users), count total_users and pro_users in one summary row.',
      'app',
      'SELECT COUNT(*) AS total_users, ',
      "SELECT COUNT(*) AS total_users, SUM(CASE WHEN plan = 'pro' THEN 1 ELSE 0 END) AS pro_users FROM users",
      "Use SUM(CASE WHEN plan = 'pro' THEN 1 ELSE 0 END) AS pro_users FROM users.",
      '4 out of 8 users are on the pro plan.',
    ),
    spot(
      'Tap the bug in this conditional count query.',
      ['SELECT', "COUNT(CASE WHEN plan = 'pro'", 'THEN 1', 'ELSE 0 END)', 'FROM users'],
      3,
      'END)',
      'COUNT() counts ANY non-NULL value—including 0! Either omit ELSE 0 inside COUNT(), or use SUM(CASE ... THEN 1 ELSE 0 END).',
    ),
  ], [
    rc('Why does COUNT(CASE WHEN x > 5 THEN 1 ELSE 0 END) return ALL rows?', ['COUNT counts 0 because 0 is not NULL (use SUM or omit ELSE 0)', 'CASE WHEN is illegal inside COUNT', '0 is treated as TRUE in SQL']),
  ]),

  L('da14', 4, 'SQL Lab: Multi-Step CTE Pipelines (WITH)', 6, [
    ex(
      'Clean SQL reads top-to-bottom like a recipe',
      'Common Table Expressions (WITH step1 AS (...), step2 AS (...)) replace tangled nested subqueries with named building blocks you can test one at a time.',
    ),
    sqlFrom(
      'In the plant shop, use a CTE customer_spend to sum total per customer_id, then join customers to list name and spend for customers who spent over 40, highest spend first.',
      'shop',
      'WITH customer_spend AS (SELECT customer_id, SUM(total) AS spend FROM orders GROUP BY customer_id) ',
      'WITH customer_spend AS (SELECT customer_id, SUM(total) AS spend FROM orders GROUP BY customer_id) SELECT c.name, cs.spend FROM customer_spend cs JOIN customers c ON c.id = cs.customer_id WHERE cs.spend > 40 ORDER BY cs.spend DESC, c.id',
      'Join customer_spend cs to customers c ON c.id = cs.customer_id, filter WHERE cs.spend > 40, and ORDER BY cs.spend DESC, c.id.',
      'Priya (108) and Maria (93) are the two high-value plant buyers.',
    ),
    sqlFrom(
      "In Nena's Grocery (receipts, items, products), use a CTE branch_rev to compute revenue (SUM(i.qty * p.price)) per branch, ordered from highest revenue to lowest.",
      'grocery',
      'WITH branch_rev AS (SELECT r.branch, ROUND(SUM(i.qty * p.price), 2) AS revenue FROM receipts r JOIN items i ON r.id = i.receipt_id JOIN products p ON p.id = i.product_id GROUP BY r.branch) ',
      'WITH branch_rev AS (SELECT r.branch, ROUND(SUM(i.qty * p.price), 2) AS revenue FROM receipts r JOIN items i ON r.id = i.receipt_id JOIN products p ON p.id = i.product_id GROUP BY r.branch) SELECT branch, revenue FROM branch_rev ORDER BY revenue DESC',
      'Finish with SELECT branch, revenue FROM branch_rev ORDER BY revenue DESC.',
      'Aggregating inside a CTE makes complex multi-table revenue rollups clean and auditable.',
    ),
    ord(
      'Put the sections of a CTE query in valid SQL order.',
      ['WITH monthly AS (...)', 'SELECT month, revenue', 'FROM monthly', 'WHERE revenue > 1000', 'ORDER BY month'],
      'WITH always opens the statement before the final SELECT.',
    ),
  ], [
    rc('Why do analysts prefer CTEs (WITH ...) over deeply nested subqueries?', ['Each step gets a clear name and reads top-to-bottom for easy debugging', 'CTEs skip foreign key checks', 'Subqueries cannot use GROUP BY']),
  ]),

  L('da15', 4, 'SQL Lab: Window Functions — Rank, Dedupe & Running Totals', 7, [
    ex(
      'Summarize WITHOUT collapsing rows',
      'GROUP BY squeezes many rows into one. Window functions (OVER (PARTITION BY ... ORDER BY ...)) keep every row intact while adding rankings, running totals, or previous-day comparisons beside each row.',
      tbl('daily_sales with running total & LAG', ['day', 'sales', 'prev_day', 'running_total'], [
        [1, 100, 'NULL', 100],
        [2, 140, 100, 240],
        [3, 90, 140, 330],
      ]),
    ),
    sqlFrom(
      'In the music library (songs), rank every song within its genre by plays highest first using RANK(), ordered by genre and rnk.',
      'music',
      'SELECT genre, title, plays, RANK() OVER (',
      'SELECT genre, title, plays, RANK() OVER (PARTITION BY genre ORDER BY plays DESC) AS rnk FROM songs ORDER BY genre, rnk, id',
      'Complete OVER (PARTITION BY genre ORDER BY plays DESC) AS rnk FROM songs ORDER BY genre, rnk, id.',
      'PARTITION BY restarts rank #1 inside Lo-fi, Pop, and Rock separately!',
    ),
    sqlFrom(
      'In the study app (daily_sales), show day, sales, and the cumulative running_total across days 1 to 10.',
      'app',
      'SELECT day, sales, SUM(sales) OVER (',
      'SELECT day, sales, SUM(sales) OVER (ORDER BY day) AS running_total FROM daily_sales ORDER BY day',
      'Use SUM(sales) OVER (ORDER BY day) AS running_total FROM daily_sales ORDER BY day.',
      'SUM() OVER (ORDER BY day) accumulates sales day by day up to 1,520 on day 10.',
    ),
    sqlFrom(
      'Now compare each day in daily_sales with yesterday using LAG(sales) OVER (ORDER BY day) AS prev_sales.',
      'app',
      'SELECT day, sales, LAG(sales) OVER (',
      'SELECT day, sales, LAG(sales) OVER (ORDER BY day) AS prev_sales FROM daily_sales ORDER BY day',
      'Finish with ORDER BY day) AS prev_sales FROM daily_sales ORDER BY day.',
      'LAG brings the prior row onto the current row so day-over-day deltas take zero self-joins.',
    ),
    match(
      'Match each window function to when you need it in interviews.',
      [
        ['ROW_NUMBER()', 'Deduplicate rows—always 1, 2, 3 with no ties'],
        ['DENSE_RANK()', 'Top-3 salaries/scores with ties and no skipped ranks'],
        ['LAG(col)', 'Compare today with yesterday / last month'],
        ['SUM(col) OVER (ORDER BY d)', 'Running cumulative total'],
      ],
      'These four patterns appear in almost every mid-level Data Analyst SQL interview.',
    ),
  ], [
    rc('To keep exactly one row per duplicate key in SQL, filter a CTE where...', ['ROW_NUMBER() OVER (PARTITION BY key ORDER BY updated_at DESC) = 1', 'RANK() OVER (ORDER BY key) > 1', 'LAG(key) IS NULL']),
    rc('Which function gives 1, 1, 2 when two rows tie for first place?', ['DENSE_RANK()', 'RANK()', 'ROW_NUMBER()']),
  ]),
];

export const mastery5: Lesson[] = [
  L('da16', 5, 'Chart Clinic: Spotting Misleading Visuals', 5, [
    ex(
      'Charts should reveal truth, not manufacture drama',
      'A bar chart encodes value by bar LENGTH—so starting a bar chart\'s y-axis at 94% instead of 0% makes a 98% bar look five times as tall as a 95% bar! Line charts can zoom y-axes carefully when labeled, but bar charts must start at zero.',
      bar('Customer satisfaction (%) — honest 0% baseline', [['Q1', 95], ['Q2', 96], ['Q3', 98]], 'Q3', '%'),
    ),
    mc(
      'A marketing deck shows a bar chart of churn going from 4.1% to 4.3%, with the y-axis cropped to start at 4.0%. Why should you fix it?',
      ['Bar height exaggerates a 0.2-point move into looking like churn quadrupled; bars need a 0 baseline', 'Bar charts are never allowed to plot percentages', 'Churn should always be shown in a 3D pie chart'],
      'Bar length represents magnitude from zero. If small movements matter, use a clearly labeled line chart or dot plot with reference bands.',
    ),
    mc(
      'A stakeholder asks for a pie chart comparing sales across 11 product categories. What is the cleanest redesign?',
      ['A sorted horizontal bar chart (largest at top) with direct data labels', 'A 3D exploding donut chart with 11 rainbow colors', 'Eleven separate pie charts side by side'],
      'Human eyes judge aligned bar lengths far better than 11 slice angles, and horizontal bars leave room for full category labels.',
    ),
    chartpick(
      'Tap the category that brings in more than double Snacks in this sorted summary.',
      'Monthly gross profit ($k)',
      [['Staples', 42], ['Drinks', 35], ['Snacks', 18], ['Household', 14]],
      'Staples',
      '42k is more than 2 × 18k (36k). Sorting biggest-first makes top drivers effortless to spot.',
      '$k',
    ),
    odd(
      'Which chart choice breaks visual best practices? (Odd one out)',
      [
        'A dual-axis chart scaling revenue and temperature so the lines cross dramatically',
        'A line chart for 12 months of daily active users',
        'A horizontal bar chart for 9 regional branches sorted high to low',
        'A scatter plot comparing store square footage with monthly sales',
      ],
      'Dual-axis charts with unrelated scales let anyone manufacture fake visual "correlations" just by dragging either y-axis.',
    ),
  ], [
    rc('Why must bar charts always start their value axis at zero?', ['Viewers judge bar length proportionally, so cropping zero distorts ratios', 'Spreadsheets crash below zero', 'Line charts cannot show percentages']),
  ]),

  L('da17', 5, 'Executive Storytelling: Action Titles & Annotations', 5, [
    ex(
      'Lead with the answer, not the chart type',
      'Busy executives skim slide titles first. Replace descriptive titles ("Monthly Checkout Conversion, Jan–Jun") with a quantified takeaway title ("Mobile checkout bug on May 12 cut conversion by 3.2 pts") and annotate the exact event on the chart.',
      tbl('Weak vs Strong Analyst Headlines', ['Weak descriptive title', 'Strong executive action title'], [
        ['Revenue by Channel Q2', 'App orders drove 78% of Q2 revenue growth (+142k)'],
        ['Customer Churn Cohort Chart', 'New onboarding cut Month-1 churn from 55% to 42%'],
      ]),
    ),
    mc(
      'Which slide headline is strongest for a Monday leadership review?',
      ['Afternoon cold-brew promo lifted 2–5pm revenue by 28% (+45k/mo); recommend extending through August', 'Bar Chart of Afternoon Sales vs Morning Sales (Pesos)', 'Data Analysis of Coffee Shop Transactions Using SQL and Pivot Tables'],
      'State what happened, by how much, and what decision follows. Leaders care about the insight, not which tool you used.',
    ),
    ord(
      'Order an executive data readout using the "Answer-First" pyramid.',
      [
        'Headline recommendation & quantified headline finding',
        '2–3 key supporting metrics / driver breakdown',
        'Important caveat, scope, or data limitation',
        'Concrete next action, owner, and follow-up check date',
      ],
      'Give the punchline up top, back it with evidence, state caveats honestly, and close with a clear decision.',
    ),
    tf(
      'Stakeholder communication: true or false?',
      [
        ['Annotating a promo launch or outage directly on a time-series chart prevents guesswork', true],
        ['You should walk executives chronologically through every SQL bug you hit along the way', false],
        ['Highlighting one focus bar in brand color and muting the rest guides attention immediately', true],
      ],
      'Save technical SQL steps for your appendix or repo; keep the main deck focused on decisions.',
    ),
  ], [
    rc('Instead of titling a chart "Q3 Churn by Plan", an analyst writes...', ['A clear takeaway headline stating what changed and by how much', 'The SQL query used to build the chart', '"Chart 4: Line Graph"']),
  ]),
];
