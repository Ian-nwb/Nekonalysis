// One-page cheat sheets, unlocked by beating each stage's boss level.
export type Sheet = { stage: number; title: string; sections: { heading: string; lines: string[] }[] };

export const SHEETS: Sheet[] = [
  {
    stage: 0,
    title: 'Data Foundations',
    sections: [
      { heading: 'File types', lines: ['.csv: plain text, commas between columns', '.tsv: tabs between columns', '.xlsx: Excel workbook (formulas, many tabs)', '.json: nested data from apps and APIs'] },
      { heading: 'Keys', lines: ['Primary key: unique ID for each row (customer_id)', 'Foreign key: points to another table\'s ID', 'Keys make XLOOKUP, JOIN and data models work'] },
      { heading: 'Golden rules', lines: ['Know what ONE row means (granularity)', 'Keep IDs, ZIP codes and phone numbers as text', 'Protect PII: names, emails, addresses, phone numbers'] },
    ],
  },
  {
    stage: 1,
    title: 'Thinking in Data',
    sections: [
      { heading: 'The analysis process', lines: ['Ask → Prepare → Process → Analyze → Share → Act'] },
      { heading: 'Good questions', lines: ['WHAT are we measuring?', 'For WHO?', 'Over WHEN?'] },
      { heading: 'Words to know', lines: ['Row = one thing · Column = one detail', 'Metric = number you calculate', 'Dimension = how you slice it', 'Qualitative = words · Quantitative = numbers'] },
    ],
  },
  {
    stage: 2,
    title: 'Google Sheets & Excel',
    sections: [
      { heading: 'Must-know formulas', lines: ['=SUM / AVERAGE / COUNT / COUNTA / MIN / MAX', '=IF(test, yes, no) · =IFS(...) · =IFERROR(x, backup)', '=COUNTIFS / SUMIFS (sum range first!)', '=XLOOKUP(find, look in, return)', '=UNIQUE · =FILTER · =SORT · =QUERY (Sheets)'] },
      { heading: 'Cleaning', lines: ['=TRIM (spaces) · =PROPER (Title Case)', 'Remove duplicates: Data menu', 'Split text to columns · Flash Fill (Ctrl+E)'] },
      { heading: 'Shortcuts', lines: ['Ctrl+Z undo · Ctrl+Arrow jump · Ctrl+Shift+Arrow select', 'F4 adds $ (lock a cell: $A$1)', 'Ctrl+Shift+L filters (Excel)'] },
    ],
  },
  {
    stage: 3,
    title: 'Statistics',
    sections: [
      { heading: 'Center', lines: ['Mean: pulled by outliers', 'Median: the middle; use with skewed data', 'Mode: most common value'] },
      { heading: 'Spread', lines: ['Range = max − min', 'IQR = Q3 − Q1', 'SD: small = consistent · 68-95-99.7 rule', 'z = (value − mean) ÷ SD; |z| > 3 = outlier'] },
      { heading: 'Traps', lines: ['Correlation ≠ causation (watch for confounders)', 'Sampling and survivorship bias', 'Simpson\'s paradox: check inside groups', 'Statistically significant ≠ useful'] },
      { heading: 'How sure am I?', lines: ['Standard error = SD ÷ √n', '95% range = average ± 1.96 × standard error', 'p90 = 9 out of 10 are at or below it', 'Power = chance to notice a real effect', 'Expected value = chance × value, added up'] },
      { heading: 'Percents', lines: ['+10% twice = +21%', 'Points subtract, percent divides', 'Yearly growth = (end ÷ start)^(1/years) − 1'] },
    ],
  },
  {
    stage: 4,
    title: 'SQL',
    sections: [
      { heading: 'Write it in this order', lines: ['SELECT → FROM → JOIN → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT'] },
      { heading: 'SQL runs it in this order', lines: ['FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT'] },
      { heading: 'Patterns', lines: ['Top N: GROUP BY + ORDER BY ... DESC + LIMIT', 'Who\'s missing: LEFT JOIN + WHERE id IS NULL', 'Buckets: CASE WHEN ... THEN ... END', 'Rank: RANK() OVER (PARTITION BY ... ORDER BY ...)', 'Dedupe: ROW_NUMBER() ... keep row 1', 'NULL: use IS NULL / COALESCE, never = NULL'] },
      { heading: 'Bigger questions', lines: ['Money: SUM(qty * price) after a JOIN', 'After a JOIN: COUNT(DISTINCT id), not COUNT(*)', 'Count some rows: SUM(CASE WHEN ... THEN 1 ELSE 0 END)', 'LEFT JOIN: filter the second table in ON', 'Growth: LAG(x) OVER (ORDER BY month)', 'Running total: SUM(x) OVER (ORDER BY day)', 'Top 2 per group: ROW_NUMBER() in a CTE, then n <= 2', 'Days with nothing: start from a full list of days'] },
    ],
  },
  {
    stage: 5,
    title: 'Which chart should I use?',
    sections: [
      { heading: 'Pick by question', lines: ['Compare categories → sorted bar chart', 'Change over time → line chart', 'Relationship → scatter plot', 'Distribution → histogram or box plot', 'Parts of a whole (2–3) → stacked bar or pie', 'Actual vs. target → bullet chart · Key number → KPI card'] },
      { heading: 'Make it honest and clear', lines: ['Bars start at zero', 'One highlight color, the rest gray', 'Title = the takeaway', 'Label directly; cut chart junk'] },
      { heading: 'Tell the story', lines: ['What → So what → Now what', 'SCQA: Situation, Complication, Question, Answer'] },
    ],
  },
  {
    stage: 6,
    title: 'Python & pandas',
    sections: [
      { heading: 'Look', lines: ['df.head() · df.shape · df.columns · df.describe()', 'df["col"].value_counts()', 'df.isna().sum()'] },
      { heading: 'Do', lines: ['df[df["price"] > 5] (filter)', 'df.groupby("drink")["price"].sum()', 'df.sort_values("price", ascending=False)', 'df.merge(other, on="id") (JOIN)', 'df.pivot_table(index=..., columns=..., values=..., aggfunc=...)', 'pd.to_datetime(df["date"])'] },
      { heading: 'Errors', lines: ['Read the LAST line first', 'KeyError = column name typo', 'TypeError = mixing text and numbers'] },
    ],
  },
  {
    stage: 7,
    title: 'Cleaning Data',
    sections: [
      { heading: 'Always in this order', lines: ['1. Keep the raw file, work on a copy', '2. Count the rows and write it down', '3. Text: spaces, capitals, spellings', '4. Types: numbers and dates that are text', '5. Gaps and impossible values', '6. Duplicates, last of all', '7. Count again and explain the difference'] },
      { heading: 'In a spreadsheet', lines: ['=PROPER(TRIM(A2)) · =LOWER(B2)', '=VALUE(SUBSTITUTE(B3,"P",""))', '=IF(ISBLANK(B3),"Missing",B3)', '=IF(OR(B3<0,B3>110),"Check","OK")', '=COUNTUNIQUE(A2:A100) (Excel: COUNTA(UNIQUE(...)))'] },
      { heading: 'In SQL', lines: ['LOWER(TRIM(email)) before you compare', "CAST(REPLACE(REPLACE(paid, 'P', ''), ',', '') AS INTEGER)", 'CASE WHEN ... to map many spellings to one', 'ROW_NUMBER() OVER (PARTITION BY key ORDER BY id) = 1', "WHERE x IS NULL OR TRIM(x) = ''"] },
      { heading: 'Decide, then write it down', lines: ['Drop: a few rows, missing by chance', 'Fill: a sensible value from a similar group', 'Flag: keep the row, mark it "Unknown"', 'Never fix a value you cannot check'] },
    ],
  },
  {
    stage: 8,
    title: 'Exploring Data',
    sections: [
      { heading: 'First ten minutes', lines: ['What is one row?', 'How many rows, from when to when?', 'Smallest, biggest, average, median', 'Counts and shares of every category', 'Gaps: how many, and where?'] },
      { heading: 'Then ask', lines: ['Shape: one hump, two humps, long tail?', 'Time: trend, week, day', 'Groups: per person, per open day, not totals', 'Two categories: cross table (% of what?)', 'Two numbers: scatter plot, then CORREL'] },
      { heading: 'Handy SQL', lines: ['Bins: (minutes / 10) * 10', "Weekday: strftime('%w', day), 0 = Sunday", 'Share: 100.0 * COUNT(*) / total', 'Lift = share with both ÷ share of all'] },
      { heading: 'Stay honest', lines: ['Look for a hidden third thing', 'Compare similar days with similar days', 'Look at 20 things and one looks special', 'A pattern is a question until you test it'] },
    ],
  },
  {
    stage: 9,
    title: 'Modern Data Stack',
    sections: [
      { heading: 'The pipeline', lines: ['Sources (apps, Stripe, Shopify) → ingestion (Fivetran, Airbyte) → warehouse (BigQuery, Snowflake) → dbt models → dashboards', 'Reverse ETL (Hightouch): warehouse → marketing tools'] },
      { heading: 'Warehouse manners', lines: ['Select only the columns you need (never SELECT * on huge tables)', 'Filter on partitions (dates) to save money'] },
      { heading: 'dbt', lines: ['Staging models clean raw data; marts are ready for BI', '{{ ref(\'orders\') }} links models', 'Tests: unique, not_null'] },
    ],
  },
  {
    stage: 10,
    title: 'Dashboards & BI',
    sections: [
      { heading: 'Layout', lines: ['Top: 3–5 KPI cards with comparisons', 'Middle: main trend', 'Bottom: breakdowns and details', 'Always show "last updated"'] },
      { heading: 'Model', lines: ['Star schema: facts in the middle, dimensions around', 'Measures recalculate with every filter'] },
      { heading: 'Tools', lines: ['Power BI (+ Excel, DAX, Power Query)', 'Looker Studio (+ Google Sheets)', 'Tableau (Tableau Public for portfolios)'] },
    ],
  },
  {
    stage: 11,
    title: 'AI-Assisted Analytics',
    sections: [
      { heading: 'Good prompts', lines: ['Give context: table names, columns, what you want', 'Ask for one step at a time', 'Ask it to explain its code'] },
      { heading: 'Always verify', lines: ['Run it on a tiny sample you can check by hand', 'Check row counts before and after', 'Watch for invented columns and functions'] },
      { heading: 'Privacy', lines: ['Never paste customer data or secrets into public AI tools', 'Use fake or sample data, or company-approved tools'] },
    ],
  },
  {
    stage: 12,
    title: 'Business Metrics',
    sections: [
      { heading: 'Formulas', lines: ['Revenue = Traffic × Conversion × AOV', 'CAC = marketing spend ÷ new customers', 'LTV ≈ avg order × orders per year × years', 'Churn = customers lost ÷ customers at start', 'Healthy: LTV at least 3× CAC'] },
      { heading: 'Analyses', lines: ['Funnel: where do people drop off?', 'Cohorts: do newer customers stay longer?', 'RFM: Recency, Frequency, Monetary'] },
      { heading: '"Why did it drop?"', lines: ['1. Tracking bug?', '2. External event (holiday, outage)?', '3. One segment or platform?', '4. Which part of the metric moved?'] },
      { heading: 'Money', lines: ['Left per sale = price − its own costs', 'Break-even = fixed costs ÷ left per sale', 'Elasticity = % change in units ÷ % change in price', 'LTV = left per month ÷ share that leaves per month', 'Reorder at: sales per day × days to wait + safety stock'] },
      { heading: 'Fair comparisons', lines: ['New shop: per open day', 'Big and small shop: per square meter', 'Growth: same shops in both periods', 'Season: divide by the seasonal index'] },
    ],
  },
  {
    stage: 13,
    title: 'Experiments & A/B Tests',
    sections: [
      { heading: 'Before', lines: ['One idea, one main number, one end date', 'Split people, not visits', 'Guardrails: what must not get worse', 'People per group: 16 × rate × (1 − rate) ÷ change²', 'Run whole weeks'] },
      { heading: 'After', lines: ['1. Is the split what you planned?', '2. Rates, then lift = (new − old) ÷ old', '3. Range = difference ± 1.96 × standard error', '4. Does the range include 0? Then: not proven', '5. Is it big enough to matter?'] },
      { heading: 'Do not', lines: ['Stop at the first good day', 'Choose the main number afterwards', 'Trust one lucky slice', 'Read "not significant" as "no effect"'] },
      { heading: 'No random groups?', lines: ['Compare the change here with the change in a similar place', '(after − before) here − (after − before) there'] },
    ],
  },
  {
    stage: 14,
    title: 'Industry Workflows',
    sections: [
      { heading: 'Files & speed', lines: ['Parquet: columnar, compressed, typed. Beats CSV', 'DuckDB: SQL on local files · Polars: fast DataFrames', 'Select fewer columns → scan less → pay less'] },
      { heading: 'Git flow', lines: ['Branch → edit → commit (clear message) → pull request → review → merge'] },
      { heading: 'Data health', lines: ['Freshness: did it load?', 'Volume: row count normal?', 'Schema drift: columns renamed?', 'Lineage: upstream = source, downstream = what breaks'] },
      { heading: 'Product analytics', lines: ['Events: object_action (checkout_completed) + properties', 'UTMs: source, medium, campaign', 'Attribution: first-touch vs. last-touch', 'Spot-check AI labels before reporting'] },
    ],
  },
  {
    stage: 15,
    title: 'Industry Metrics',
    sections: [
      { heading: 'Marketing', lines: ['CTR = clicks ÷ impressions', 'CPC = spend ÷ clicks', 'ROAS = revenue ÷ ad spend'] },
      { heading: 'Finance', lines: ['Gross profit = revenue − COGS', 'Margin = profit ÷ revenue', 'Variance = actual − budget'] },
      { heading: 'E-commerce & SaaS', lines: ['Cart abandonment = (carts − orders) ÷ carts', 'AOV = revenue ÷ orders', 'End MRR = start + new + expansion − contraction − churn', 'NRR > 100% = existing customers grow'] },
      { heading: 'People & operations', lines: ['Attrition = leavers ÷ average headcount', 'On-time % = on-time ÷ total deliveries', 'Inventory turnover = COGS ÷ average inventory', 'Keep people and health data aggregated and private'] },
    ],
  },
  {
    stage: 16,
    title: 'Project Playbook',
    sections: [
      { heading: 'Every project', lines: ['Brief: question + who will use it', 'Save raw data; clean a copy', 'Cleaning log: what changed and why', 'Analyze with the simplest tool', '1–3 charts with takeaway titles', 'One clear recommendation'] },
      { heading: 'Useful patterns', lines: ['Top N: GROUP BY + ORDER BY DESC + LIMIT', 'Second highest: LIMIT 1 OFFSET 1', 'Growth: (new − old) ÷ old', 'Baseline forecast: average of last 3 periods'] },
      { heading: 'Sharing', lines: ['README: question, finding, recommendation first', 'GitHub or Tableau Public link on your resume'] },
      { heading: 'Case files', lines: ['Who has the problem, and what will they decide?', 'Look at the total, then split it', 'Compare like with like', 'Give one recommendation with a number', 'Say when you will check it again'] },
    ],
  },
  {
    stage: 17,
    title: 'Career',
    sections: [
      { heading: 'Portfolio', lines: ['3 projects: spreadsheet, SQL, dashboard', 'Clear question → clean work → recommendation'] },
      { heading: 'Interviews', lines: ['STAR: Situation, Task, Action, Result', 'Think out loud in SQL tests', 'Case: clarify first, then break it down'] },
      { heading: 'Offers', lines: ['Apply at about 60–70% match', 'Research salaries; negotiating is normal'] },
    ],
  },
  {
    stage: 18,
    title: 'Advanced Analytics & Governance',
    sections: [
      { heading: 'Metric trees & diagnostics', lines: ['Break North Star KPIs into driver trees (e.g. Visits × Conversion × AOV)', 'Pair growth metrics with guardrail metrics', 'Healthy retention curves flatten above 0%'] },
      { heading: 'Causal thinking', lines: ['Watch for confounders driving both X and Y', 'Use Difference-in-Differences when A/B tests aren\'t possible', 'Always ask: compared to what counterfactual?'] },
      { heading: 'Modern governance & speed', lines: ['Semantic layer = one official KPI definition for all BI & AI tools', 'Data contracts protect schema, types, keys, and freshness SLAs', 'DuckDB + Polars + Parquet = fast local analytics on millions of rows'] },
      { heading: 'Executive communication', lines: ['BLUF: Bottom Line Up Front', 'SCQA: Situation → Complication → Question → Answer'] },
    ],
  },
  {
    stage: 19,
    title: 'Sheets Lab',
    sections: [
      { heading: 'Meet the data', lines: ['=COUNT(C2:C99) numbers, =COUNTA text too, =COUNTBLANK gaps', '=MIN and =MAX show strange values', '=MEDIAN when a few values are huge'] },
      { heading: 'Totals with rules', lines: ['=SUMIF(where, what, sum)', '=SUMIFS(sum, where1, what1, where2, what2)', '=COUNTIFS and =AVERAGEIFS work the same way', '=SUMPRODUCT((B2:B9="x")*C2:C9*D2:D9)'] },
      { heading: 'Look up', lines: ['=XLOOKUP(find, where, give back, "Not found")', '=INDEX(give back, MATCH(find, where, 0))', '=VLOOKUP(find, block, column number, FALSE)'] },
      { heading: 'Rates and growth', lines: ['Rate: SUM(part)/SUM(whole), never the average of rates', 'Growth: (new-old)/old', 'Share: B2/SUM($B$2:$B$9)'] },
      { heading: 'Clean text', lines: ['=PROPER(TRIM(A2))', '=LEFT, =MID, =RIGHT cut pieces', '=VALUE turns text into a number', 'Duplicate check: =COUNTIF($A$2:$A$99,A2)>1'] },
    ],
  },
  {
    stage: 20,
    title: 'SQL Lab',
    sections: [
      { heading: 'First minute', lines: ['SELECT * FROM t LIMIT 5', 'SELECT COUNT(*), MIN(day), MAX(day) FROM t', 'Duplicates: GROUP BY id HAVING COUNT(*) > 1', 'Gaps: SUM(x IS NULL)'] },
      { heading: 'Joins', lines: ['Keep everybody: LEFT JOIN + COALESCE(x, 0)', 'Who did not: LEFT JOIN ... WHERE b.id IS NULL', 'After a join: COUNT(DISTINCT r.id)'] },
      { heading: 'Patterns', lines: ['Rate: 100.0 * AVG(CASE WHEN ... THEN 1 ELSE 0 END)', 'Average per day: WITH daily AS (...) SELECT AVG(n)', 'Pivot: SUM(CASE WHEN month = 1 THEN x ELSE 0 END)'] },
      { heading: 'Windows', lines: ['Top 1 per group: ROW_NUMBER() OVER (PARTITION BY g ORDER BY x DESC)', 'Running total: SUM(x) OVER (ORDER BY day)', 'Compared with before: x - LAG(x) OVER (ORDER BY day)', 'Share: x / SUM(x) OVER ()'] },
    ],
  },
  {
    stage: 21,
    title: 'Python Lab',
    sections: [
      { heading: 'Python', lines: ['f"{x:,.0f}" 1,234   f"{r:.1%}" 25.6%', 'for x in items:   if a == b:   def f(x): return x', '[x * 2 for x in items if x > 0]', 'counts[k] = counts.get(k, 0) + 1'] },
      { heading: 'Open and filter', lines: ['df = pd.read_csv("file.csv")', 'df.head()   df.shape   df["x"].value_counts()', 'df[(df["a"] == "x") & (df["b"] > 5)]', 'df["new"] = df["a"] * df["b"]'] },
      { heading: 'Group', lines: ['df.groupby("g")["x"].sum().sort_values(ascending=False)', 'df.groupby("g").agg(n=("id", "count"), total=("x", "sum"))', 'df.pivot_table(index=, columns=, values=, aggfunc="sum", fill_value=0)'] },
      { heading: 'Clean', lines: ['df["x"].str.strip().str.title()', 'pd.to_numeric(x, errors="coerce")   pd.to_datetime(x)', 'df.isna().sum()   .fillna(0)   .dropna(subset=["x"])', 'df.drop_duplicates(subset=["id"], keep="last")'] },
      { heading: 'Join and compare', lines: ['a.merge(b, on="id", how="left", indicator=True)', 'Check len() before and after', 'df.groupby("g")["x"].diff()   .shift(1)   .cumsum()   .pct_change()'] },
    ],
  },
  {
    stage: 22,
    title: 'Analyst at Work',
    sections: [
      { heading: 'Before you start', lines: ['What will they decide with it?', 'Measure + group + period + compared with what', 'Write the definition next to the number'] },
      { heading: 'Every morning', lines: ['Is the newest day there?', 'Is the number of rows normal?', 'A sudden zero is usually broken data'] },
      { heading: 'Questions you will meet', lines: ['Funnel: which step loses the most people?', 'Cohort: who started together, who is still here?', 'RFM: how long ago, how often, how much', 'Stock: days left = stock / sold per day', 'Forecast: average of the same weekday'] },
      { heading: 'Be fair', lines: ['Averages per day, not totals', 'p90 shows the slow ones', 'A/B test: check the split first', 'Two totals differ: compare period and definition'] },
      { heading: 'The message', lines: ['1. The answer', '2. The number that proves it', '3. What you are not sure about'] },
    ],
  },
  {
    stage: 23,
    title: 'Real Data, Real Mess',
    sections: [
      { heading: 'First look', lines: ['Count rows and distinct ids', 'Check MIN and MAX', 'List distinct spellings'] },
      { heading: 'Clean', lines: ['TRIM, LOWER, REPLACE for names', 'YYYY-MM-DD for dates', 'IS NULL or = \'\' for missing'] },
      { heading: 'Defend', lines: ['Keep the raw file', 'Log every change with a row count', 'Reconcile totals step by step'] },
    ],
  },
  {
    stage: 24,
    title: 'Answer a Real Question',
    sections: [
      { heading: 'Frame', lines: ['Measure, period, comparison', 'What will be decided?'] },
      { heading: 'Dig', lines: ['Trend, then segments', 'List guesses, test each', 'Same timing is not cause'] },
      { heading: 'Memo', lines: ['Answer, numbers, action, limits'] },
    ],
  },
  {
    stage: 25,
    title: 'Build the Report',
    sections: [
      { heading: 'Model', lines: ['Facts are counted, dimensions slice', 'COUNT(DISTINCT) after a join'] },
      { heading: 'Page', lines: ['Cards, trend, breakdowns', 'Show the period and freshness date'] },
      { heading: 'Trust', lines: ['Rerun, never retype', 'Explain every odd value'] },
    ],
  },
  {
    stage: 26,
    title: 'On the Job',
    sections: [
      { heading: 'Tickets', lines: ['Read it all, ask one clear question', 'Push back with evidence and an option'] },
      { heading: 'People', lines: ['Lead with the answer', 'Own mistakes early, with the fix', 'Say when you will know'] },
      { heading: 'Handover', lines: ['Definitions, sources, open items'] },
    ],
  },
  {
    stage: 27,
    title: 'Go Deeper',
    sections: [
      { heading: 'Windows', lines: ['SUM(x) OVER (ORDER BY day): running total', 'OVER (PARTITION BY g): per group', 'ROWS BETWEEN 6 PRECEDING AND CURRENT ROW: 7-day average', 'LAG(x): the row before', 'NTILE(10): ten equal groups'] },
      { heading: 'Shapes', lines: ['WITH steps, one job each', 'SUM(condition) to pivot', 'Self join for pairs', 'Calendar LEFT JOIN for gaps'] },
      { heading: 'Traps', lines: ['100.0, not 100, when dividing', 'Check the split before an A/B result', 'Absent is not zero'] },
    ],
  },
];
