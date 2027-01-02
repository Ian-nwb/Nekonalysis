import { bl, build, code, ex, L, match, mc, odd, ord, rc, sheet, sort, spot, sql, sqlFrom, tbl, tf } from '../build';
import { Lesson } from '../types';

// Hands-on Data Analyst Mastery lessons — Part B (Stages 6, 9, 10, 11, 13, 14, 17, 18):
// Python/pandas/Polars labs, dbt & Data Quality SQL, Power BI (Star Schema, Power Query, DAX),
// Tableau (LODs & Context Filters), AI Verification, A/B Test Readouts, Interviews & Causal Labs.

const DAX_RATIO_TRAP = [
  ['Order', 'Revenue', 'Profit', 'RowMargin'],
  ['Small Sticker', 100, 80, 0.8],
  ['Laptop Desk', 900, 180, 0.2],
];

const SRM_TABLE = [
  ['Variant', 'Users', 'Orders'],
  ['Control_A', 5000, 400],
  ['Treatment_B', 5000, 460],
];

const CASE_FUNNEL = [
  ['Step', 'LastWeek', 'ThisWeek'],
  ['Visits', 10000, 10000],
  ['AddToCart', 2500, 2500],
  ['PaymentPage', 1500, 1500],
  ['Completed', 1200, 1020],
];

const DID_CITIES = [
  ['City', 'Before', 'After'],
  ['Taguig_Promo', 200, 265],
  ['Cebu_Control', 180, 200],
];

const NRR_BRIDGE = [
  ['Component', 'MRR_Pesos'],
  ['Starting_MRR', 100000],
  ['Expansion', 18000],
  ['Contraction', 4000],
  ['Churn', 6000],
];

export const mastery6: Lesson[] = [
  L('da18', 6, 'pandas Lab: Boolean Masks, .loc & .isin()', 6, [
    ex(
      'Precision filtering in pandas',
      'In pandas, combining two conditions requires & (AND) or | (OR)—and each condition MUST be wrapped in parentheses because & binds tighter than > or ==! Use .loc[row_mask, cols] to filter rows and pick columns cleanly in one step.',
      code(
        'mask = (df["branch"] == "Taguig") & (df["sales"] >= 500)\nhigh = df.loc[mask, ["order_id", "sales"]]',
        '   order_id  sales\n0       101    640\n3       104    820',
      ),
    ),
    spot(
      'Tap the token that causes a TypeError / precedence bug in this pandas filter.',
      ['df[', 'df["price"] > 100', 'and', 'df["branch"] == "Cubao"', ']'],
      2,
      '&',
      'Python\'s "and" cannot combine whole Series! Use & (with parentheses around each comparison): (df["price"] > 100) & (df["branch"] == "Cubao").',
    ),
    build(
      'Build a pandas filter keeping rows where city is Austin or Denver using .isin().',
      ['df[', 'df["city"].isin(', '["Austin", "Denver"]', ')', ']'],
      ['where', 'IN', '=='],
      '.isin([...]) is cleaner and less error-prone than chaining three | conditions.',
    ),
    mc(
      'Why do experienced pandas analysts write df.loc[mask, "tier"] = "VIP" instead of df[mask]["tier"] = "VIP"?',
      ['df.loc modifies the DataFrame directly and avoids SettingWithCopy bugs on temporary slices', 'df[mask]["tier"] deletes all non-VIP rows', '.loc converts numeric columns into strings'],
      'Chained indexing df[mask]["col"] may modify a throwaway copy instead of df; .loc[rows, cols] targets df unambiguously.',
    ),
    mc(
      'What does ~df["email"].isna() select?',
      ['Every row where email is NOT missing (~ flips True and False)', 'Only rows where email is empty', 'Rows where email starts with ~'],
      '~ is the bitwise NOT operator in pandas—handy for ~mask or ~df["id"].isin(blocked_ids).',
    ),
  ], [
    rc('To combine two conditions in pandas, wrap each in parentheses and join them with...', ['& (for AND) or | (for OR)', 'and / or keywords', '&& / ||']),
    rc('To assign values to filtered rows safely in pandas, use...', ['df.loc[mask, "col"] = value', 'df[mask]["col"] = value', 'df.where_set("col", value)']),
  ]),

  L('da19', 6, 'pandas Lab: groupby, Named .agg() & Pivot Tables', 6, [
    ex(
      'Multi-metric summaries in one clean block',
      'Real analyst reports rarely need just one sum. Named aggregation inside .agg() lets you compute orders, total revenue, and average order value simultaneously—then .reset_index() turns the group keys back into regular columns.',
      code(
        'summary = (\n    df.groupby("branch", as_index=False)\n    .agg(\n        orders=("order_id", "nunique"),\n        revenue=("amount", "sum"),\n        avg_order=("amount", "mean"),\n    )\n)',
      ),
    ),
    mc(
      'Look at the output table below. Which aggregation function was used for customers vs rows?',
      ['customers used "nunique" (distinct customer_id), while rows used "count"', 'Both columns used "sum"', 'customers used "mean"'],
      '120 orders came from 84 distinct customers in Cubao—count counts rows, while nunique counts unique IDs.',
      tbl('summary DataFrame', ['branch', 'rows', 'customers', 'revenue'], [
        ['Cubao', 120, 84, 19200],
        ['Taguig', 150, 95, 27000],
      ], { highlightCol: 2 }),
    ),
    build(
      'Build a named aggregation computing unique users per plan.',
      ['df.groupby("plan")', '.agg(', 'users=("user_id", "nunique")', ')', '.reset_index()'],
      ['.sum_distinct()', 'GROUP BY', 'distinct=True'],
      '"nunique" is pandas\'s COUNT(DISTINCT col).',
    ),
    spot(
      'Tap the bug in this pandas pivot_table call (we want total revenue per branch and month, filling empty cells with 0).',
      ['df.pivot_table(', 'index="branch",', 'columns="month",', 'values="revenue",', 'aggfunc="mean",', 'fill_value=0)'],
      4,
      'aggfunc="sum",',
      'Watch out: pd.pivot_table defaults to aggfunc="mean"! Always specify aggfunc="sum" when totaling revenue.',
    ),
    tf(
      'pandas groupby & pivot_table traps: true or false?',
      [
        ['By default, groupby() drops groups whose key is NaN unless dropna=False is set', true],
        ['pd.pivot_table defaults to summing values if you omit aggfunc', false],
        ['as_index=False keeps the grouped columns as normal DataFrame columns', true],
      ],
      'Remembering dropna=False and aggfunc="sum" prevents silent missing revenue in Python pipelines!',
    ),
  ], [
    rc('What is pd.pivot_table\'s default aggfunc if you forget to specify one?', ['"mean" (average!)', '"sum"', '"count"']),
    rc('In pandas .agg(), how do you count distinct IDs?', ['"nunique"', '"distinct"', '"unique_count"']),
  ]),

  L('da20', 6, 'pandas Lab: Safe Merges & Fan-Out Protection', 6, [
    ex(
      'Catching silent row duplication in Python',
      'If you merge orders with a messy customers table where customer_id 7 appears twice, your order rows silently duplicate—inflating revenue! Passing validate="many_to_one" makes pandas raise an immediate error if the lookup key isn\'t unique.',
      code(
        'clean = orders.merge(\n    customers,\n    on="customer_id",\n    how="left",\n    validate="many_to_one",\n    indicator=True,\n)',
      ),
    ),
    mc(
      'Before merging, len(orders) is 1,000. After orders.merge(promos, on="order_id", how="left"), len(result) is 1,140. What happened?',
      ['promos has multiple rows for the same order_id (fan-out), duplicating 140 orders', 'how="left" invented 140 blank orders', 'pandas automatically appended a 14% tax row'],
      'A left join only increases row count when the right table has duplicate keys! Deduplicate or aggregate promos to one row per order_id first.',
    ),
    match(
      'Match each merge parameter to the protection it gives.',
      [
        ['how="left"', 'Keeps every row from the left table even when unmatched'],
        ['validate="many_to_one"', 'Fails loudly if the right lookup table has duplicate keys'],
        ['indicator=True', 'Adds a _merge column ("both", "left_only") to audit unmatched rows'],
      ],
      'Checking len(df) before/after and using validate= turns risky joins into bulletproof pipelines.',
    ),
    build(
      'Build a safe left merge of orders onto unique customers on customer_id.',
      ['orders.merge(', 'customers,', 'on="customer_id",', 'how="left",', 'validate="many_to_one")'],
      ['join_type="outer",', 'validate="one_to_many")'],
      'Many orders map to one customer row → validate="many_to_one".',
    ),
  ], [
    rc('Which pandas merge option throws an error if a lookup table unexpectedly has duplicate keys?', ['validate="many_to_one"', 'how="inner"', 'ignore_index=True']),
  ]),

  L('da21', 6, 'pandas Lab: Cleaning Strings, Nulls & Dates', 6, [
    ex(
      'Real CSVs are messy',
      'User-entered CSVs arrive with trailing spaces (" Cubao "), mixed case ("cubao"), currency symbols ("₱1,250"), and bad dates ("TBD"). Vectorized .str, pd.to_numeric, and pd.to_datetime clean thousands of rows at once without slow Python for-loops.',
      code(
        'df["city"] = df["city"].str.strip().str.title()\ndf["paid"] = pd.to_numeric(\n    df["paid"].str.replace("₱", "").str.replace(",", ""),\n    errors="coerce",\n)\ndf["day"] = pd.to_datetime(df["day"], errors="coerce")',
      ),
    ),
    spot(
      'Tap the token that crashes when one messy row contains "TBD" in the date column.',
      ['df["day"]', '=', 'pd.to_datetime(df["day"],', 'errors="raise")'],
      3,
      'errors="coerce")',
      'errors="coerce" safely turns unparseable strings like "TBD" into NaT so you can inspect and count them instead of crashing.',
    ),
    build(
      'Clean a city column by trimming spaces and converting to Title Case.',
      ['df["city"]', '=', 'df["city"]', '.str.strip()', '.str.title()'],
      ['.strip()', '.upper_first()'],
      'On a pandas Series, string methods live under the .str accessor.',
    ),
    mc(
      'You want to fill missing values in df["discount"] with 0, while dropping rows where primary key df["order_id"] is missing. Which sequence is right?',
      ['df = df.dropna(subset=["order_id"]) followed by df["discount"] = df["discount"].fillna(0)', 'df = df.fillna(0) on the entire table (turning missing order_ids into 0)', 'df = df.dropna() across every column, deleting valid orders that had no discount'],
      'Blank discount usually means 0 discount, whereas a missing order_id breaks integrity—handle missingness column by column!',
    ),
    mc(
      'Once df["sold_at"] is a real datetime column, how do you extract the year-month bucket (like 2026-06) for monthly cohorting?',
      ['df["sold_at"].dt.to_period("M")', 'df["sold_at"].str.slice(0, 2)', 'df["sold_at"].month_year()'],
      'The .dt accessor unlocks .dt.year, .dt.month, .dt.day_name(), and .dt.to_period("M").',
    ),
  ], [
    rc('In pd.to_datetime(col, errors="coerce"), invalid date strings become...', ['NaT (missing timestamp) without crashing', 'Today\'s date', 'The number 0']),
  ]),

  L('da22', 6, 'Modern Python: Polars Expressions & Lazy Mode', 5, [
    ex(
      'Fast multi-core DataFrames with Polars',
      'Alongside pandas, many modern data teams use Polars (import polars as pl) for multi-million-row CSV and Parquet files. Polars has no row index, runs in parallel, and lets you use scan_csv() (lazy mode) so it optimizes the whole query before reading disk!',
      code(
        'import polars as pl\n\nq = (\n    pl.scan_csv("orders.csv")\n    .filter(pl.col("status") == "paid")\n    .group_by("branch")\n    .agg(pl.col("amount").sum().alias("revenue"))\n)\nres = q.collect()',
      ),
    ),
    match(
      'Match each pandas pattern to its Polars equivalent.',
      [
        ['pd.read_csv (lazy optimized)', 'pl.scan_csv(...).collect()'],
        ['df[df["x"] > 10]', 'df.filter(pl.col("x") > 10)'],
        ['df["y"] = df["x"] * 2', 'df.with_columns((pl.col("x") * 2).alias("y"))'],
        ['df.groupby("b").agg(...)', 'df.group_by("b").agg(...)'],
      ],
      'Polars expressions (pl.col(...)) compose cleanly and run in parallel.',
    ),
    build(
      'Build a Polars step adding a revenue column (qty * price).',
      ['df.with_columns(', '(pl.col("qty") * pl.col("price"))', '.alias("revenue")', ')'],
      ['df["revenue"] =', '.rename_col("revenue")'],
      'In Polars, .with_columns() creates or updates columns using pl.col() expressions.',
    ),
    mc(
      'Why is pl.scan_csv("huge_5gb.csv").filter(...).select(["branch", "amount"]).collect() so much faster and lighter on RAM than reading the whole file first?',
      ['Lazy evaluation pushes filters and column selection down, reading only the 2 needed columns and matching rows', 'scan_csv deletes the other columns from your hard drive', 'scan_csv samples only 1% of the rows'],
      'Predicate and projection pushdown are the same tricks SQL warehouses and Parquet engines use!',
    ),
  ], [
    rc('In Polars, pl.scan_csv(...) followed by .collect() enables...', ['Lazy query optimization (only reading needed columns/rows)', 'Editing CSV files in Excel', 'Row-by-row Python loops']),
  ]),
];

export const mastery9: Lesson[] = [
  L('da23', 9, 'dbt & SQL Quality Lab: Catching Dirty Data', 6, [
    ex(
      'In dbt, a passing test returns ZERO bad rows',
      'Analytics engineers write automated SQL tests (unique, not_null, accepted_values, relationships) that run every morning. Any rows returned by a test query represent broken data that must be fixed before dashboards refresh!',
    ),
    sql(
      'Audit the study app\'s payments table for duplicate charges: find user_id, paid_on, and COUNT(*) AS n where the same user was charged more than once on the exact same date!',
      'app',
      'SELECT user_id, paid_on, COUNT(*) AS n FROM payments GROUP BY user_id, paid_on HAVING COUNT(*) > 1 ORDER BY user_id',
      'GROUP BY user_id, paid_on HAVING COUNT(*) > 1 ORDER BY user_id.',
      'Caught it! Users 3 and 7 each have 2 identical $12 payment rows on the exact same date—without deduplicating, MRR is overstated by $24!',
    ),
    sqlFrom(
      'Audit the messy Cat Fair signups table: count how many rows have a NULL or blank email address.',
      'fair',
      'SELECT COUNT(*) AS missing_emails FROM signups WHERE ',
      "SELECT COUNT(*) AS missing_emails FROM signups WHERE email IS NULL OR TRIM(email) = ''",
      "Check email IS NULL OR TRIM(email) = ''.",
      'Checking both IS NULL and TRIM(col) = "" catches empty strings disguised as non-null text!',
    ),
    match(
      'Match the four built-in dbt schema tests to what they verify.',
      [
        ['unique', 'No duplicate primary keys exist'],
        ['not_null', 'Required column has zero NULLs'],
        ['relationships', 'Every foreign key exists in its parent table'],
        ['accepted_values', 'Status column only contains approved values (e.g. free, pro)'],
      ],
      'Those four declarative tests catch 80% of production pipeline incidents before executives ever open a broken chart.',
    ),
  ], [
    rc('In dbt, how does a custom singular SQL test signal that data is healthy?', ['The query returns 0 failing rows', 'The query returns TRUE on every row', 'The query drops the table']),
  ]),

  L('da24', 9, 'Warehouse Layers: Staging, Intermediate & Marts', 5, [
    ex(
      'How modern warehouse projects stay sane',
      'In dbt and cloud warehouses (BigQuery, Snowflake, Databricks), teams organize SQL models in three layers: Staging (stg_: 1-to-1 with raw tables, rename & cast types), Intermediate (int_: reusable joins/deduping), and Marts (fct_ & dim_: business-ready tables for BI tools).',
      tbl('dbt model layers', ['Layer', 'Prefix', 'What happens here'], [
        ['Staging', 'stg_', 'Rename columns, cast dates/numbers, trim strings (1:1 grain)'],
        ['Intermediate', 'int_', 'Deduplicate events, stitch sessions, complex helper joins'],
        ['Marts', 'fct_ / dim_', 'Clean star-schema tables queried by Power BI & Tableau'],
      ]),
    ),
    sqlFrom(
      "Verify the item-to-product relationship in Nena's Grocery: count distinct product_id values used in items so we know how many of the 24 catalog products actually sold.",
      'grocery',
      'SELECT COUNT(DISTINCT ',
      'SELECT COUNT(DISTINCT product_id) AS active_products FROM items',
      'Complete SELECT COUNT(DISTINCT product_id) AS active_products FROM items.',
      'Checking distinct foreign keys against dim_products tells you catalog coverage right away.',
    ),
    sort(
      'Which dbt layer does each SQL transformation belong in?',
      ['Staging (stg_)', 'Mart (fct_ / dim_)'],
      [
        ['Casting paid_at from string to TIMESTAMP and renaming usr_id → user_id', 0],
        ['Joining orders, payments, and refunds into fct_monthly_customer_revenue', 1],
        ['Trimming whitespace on raw email strings without changing row grain', 0],
        ['Building dim_customers with first_order_date and lifetime_spend', 1],
      ],
      'Clean raw quirks once in stg_ so no downstream analyst ever cleans the same column twice!',
    ),
    mc(
      'Why shouldn\'t Power BI or Tableau connect directly to 15 raw webhook tables when stg_ and fct_ models exist?',
      ['Every dashboard author would reinvent cleaning/join logic differently, causing conflicting numbers across teams', 'BI tools cannot read tables that lack a fct_ prefix', 'Raw tables hold at most 1,000 rows'],
      'Centralizing business logic in tested fct_ and dim_ marts gives the whole company one single source of truth.',
    ),
  ], [
    rc('In a dbt project, renaming raw columns and casting data types 1-to-1 belongs in...', ['Staging (stg_ models)', 'Executive dashboards', 'Raw ingestion webhooks']),
  ]),
];

export const mastery10: Lesson[] = [
  L('da25', 10, 'Power BI & BI Modeling: Star Schema Mastery', 6, [
    ex(
      'Fact tables + Dimension tables = Star Schema',
      'Power BI and enterprise BI tools run fastest and cleanest on a Star Schema. At the center sits a tall, narrow Fact table (events/transactions like FactSales with keys and numbers). Around it sit Dimension tables (DimDate, DimProduct, DimBranch) describing WHO, WHAT, WHERE, and WHEN.',
      tbl('Star Schema layout', ['Table', 'Role', 'Example Columns', 'Row Count'], [
        ['FactSales', 'Fact (Many)', 'DateKey, ProductID, BranchID, Qty, NetSales', '2,400,000'],
        ['DimProduct', 'Dimension (One)', 'ProductID (PK), Name, Category, Brand', '240'],
        ['DimDate', 'Dimension (One)', 'DateKey (PK), Date, Month, Quarter, IsWeekend', '1,461'],
      ], { highlightRow: 0 }),
    ),
    sort(
      'Sort each column/table into Fact or Dimension.',
      ['Fact table', 'Dimension table'],
      [
        ['Daily order line quantities and net peso amounts', 0],
        ['Product catalog with SKU, Category, and Supplier Name', 1],
        ['Calendar table with FiscalQuarter, MonthName, and IsHoliday', 1],
        ['Individual payment transactions with timestamp and fee', 0],
      ],
      'Facts hold measurements you aggregate; Dimensions hold attributes you slice, filter, and group by.',
    ),
    mc(
      'In Power BI Model view, how should relationships flow between DimProduct (1) and FactSales (*)?',
      ['One-to-many (1 → *) with single-direction cross-filtering flowing from Dimension to Fact', 'Many-to-many (* ↔ *) with bi-directional filters turned on everywhere', 'FactSales (1) filtering DimProduct (*)'],
      'Single-direction filters flowing from Dimensions (1) down to Facts (*) keep DAX fast, predictable, and free of ambiguous filter loops.',
    ),
    mc(
      'Why do Power BI pros ALWAYS connect a dedicated DimDate calendar table instead of relying on auto date/time?',
      ['One shared DimDate slices multiple fact tables (Sales, Targets, Budgets) consistently and is required for DAX time-intelligence functions', 'Power BI cannot display dates without a SQL server', 'Auto date/time deletes weekend rows'],
      'Functions like TOTALYTD, SAMEPERIODLASTYEAR, and DATEADD require a contiguous, marked Date table!',
    ),
  ], [
    rc('In a Power BI Star Schema, filter arrows normally point...', ['From Dimension (1) to Fact (*)', 'From Fact (*) to Dimension (1)', 'Bi-directionally between every table']),
    rc('Why add a dedicated DimDate table in Power BI?', ['Time-intelligence DAX and slicing multiple fact tables (e.g. Sales & Budget) together', 'Fact tables cannot store DateKeys', 'To remove weekends']),
  ]),

  L('da26', 10, 'Power Query Lab: Unpivot, Merge vs. Append', 5, [
    ex(
      'Reshaping ugly spreadsheets into clean BI tables',
      'Finance and operations teams love wide spreadsheets with one column per month (Product | Jan | Feb | Mar). BI tools hate wide month columns! In Power Query, select Product and click "Unpivot Other Columns" to turn Jan/Feb/Mar into tidy Attribute (Month) and Value (Sales) rows.',
      tbl('Before vs After Unpivot Other Columns', ['Stage', 'Columns', 'Rows for 3 products × 12 months'], [
        ['Wide spreadsheet', 'Product, Jan, Feb, … Dec (13 cols)', '3 rows (breaks next January!)'],
        ['Tidy unpivoted table', 'Product, Month, Sales (3 cols)', '36 rows (new months flow in automatically!)'],
      ], { highlightRow: 1 }),
    ),
    mc(
      'Why is "Unpivot Other Columns" (selecting Product) much safer than selecting Jan..Dec and clicking "Unpivot Selected Columns"?',
      ['When next month ("Jan 2027") is added to the source file, Unpivot Other Columns includes it automatically!', 'Unpivot Selected Columns deletes the Product column', 'They behave identically when new columns arrive'],
      'Unpivot Other Columns future-proofs recurring monthly Excel refreshes!',
    ),
    match(
      'Match each Power Query operation to its SQL / pandas twin.',
      [
        ['Append Queries', 'SQL UNION ALL / pd.concat (stacks rows from Jan + Feb files)'],
        ['Merge Queries', 'SQL JOIN / df.merge (adds lookup columns side-by-side by key)'],
        ['Unpivot Other Columns', 'pd.melt (turns wide month columns into tidy rows)'],
        ['Query Folding', 'Pushing filters/joins back to the SQL database engine'],
      ],
      'Same core data concepts—just visual steps recorded in M code!',
    ),
    mc(
      'You have 12 identical CSV exports (sales_2026_01.csv through sales_2026_12.csv) with the exact same columns. Do you Merge or Append them?',
      ['Append (or Folder connector → Combine & Transform) to stack all 12 months vertically', 'Merge them side-by-side into 96 columns', 'Cross-join them'],
      'Same columns, more rows → Append! Different attributes keyed by ID → Merge!',
    ),
  ], [
    rc('In Power Query, stacking January, February, and March tables with identical columns uses...', ['Append Queries', 'Merge Queries', 'Transpose']),
    rc('Turning wide Jan / Feb / Mar columns into tidy Month and Sales rows uses...', ['Unpivot Other Columns', 'Group By', 'Split Column']),
  ]),

  L('da27', 10, 'Power BI DAX Lab: Measures vs. Calculated Columns', 6, [
    ex(
      'The #1 DAX interview question',
      'A Calculated Column evaluates row-by-row during data refresh and takes up RAM. A Measure evaluates on-the-fly inside whatever filter context the user clicks on the dashboard. Ratios and margins MUST be Measures!',
      code(
        '-- Calculated column (row-by-row, stored in table):\nLine Revenue = Sales[Qty] * Sales[UnitPrice]\n\n-- DAX Measures (dynamic, respond to slicers!):\nTotal Sales = SUM(Sales[Line Revenue])\nTotal Profit = SUM(Sales[Profit])\nProfit Margin % = DIVIDE([Total Profit], [Total Sales], 0)',
      ),
    ),
    sheet(
      'Prove why averaging a row-level margin column is wrong! Compute true overall Profit Margin: SUM of Profit (C2:C3) divided by SUM of Revenue (B2:B3).',
      DAX_RATIO_TRAP,
      '=SUM(C2:C3)/SUM(B2:B3)',
      'Divide =SUM(C2:C3) by =SUM(B2:B3).',
      '260 ÷ 1,000 = 0.26 (26% real margin). Averaging the RowMargin column D2:D3 would report 50%—nearly double the truth!',
      ['SUM'],
    ),
    build(
      'Build a safe DAX measure for Average Order Value that returns 0 instead of Infinity/NaN on zero orders.',
      ['AOV =', 'DIVIDE(', '[Total Sales],', 'DISTINCTCOUNT(Sales[OrderID]),', '0)'],
      ['AVERAGE(Sales[OrderID]),', 'SUMX(0)'],
      'DIVIDE(numerator, denominator, alternateResult) safely handles division by zero without cluttering charts.',
    ),
    mc(
      'You don\'t want to store a Line Revenue column on a 50-million-row Sales table, so you compute Qty × UnitPrice dynamically inside a measure. Which DAX function iterates row-by-row and sums the result?',
      ['SUMX(Sales, Sales[Qty] * Sales[UnitPrice])', 'SUM(Sales[Qty] * Sales[UnitPrice])', 'CALCULATE(Sales[Qty], Sales[UnitPrice])'],
      'SUM() only accepts a single column; iterator functions ending in X (SUMX, AVERAGEX) evaluate an expression row-by-row and aggregate.',
    ),
  ], [
    rc('Why must Profit Margin % in Power BI be a Measure (DIVIDE([Profit], [Sales])) rather than a Calculated Column?', ['Ratios must aggregate numerator and denominator dynamically for any slicer selection', 'Calculated columns cannot divide numbers', 'Measures are saved inside CSV files']),
    rc('Which DAX function multiplies Qty * Price row-by-row and totals the result without adding a column?', ['SUMX', 'SUM', 'RELATED']),
  ]),

  L('da28', 10, 'Power BI DAX Lab: CALCULATE, ALL & Time Intelligence', 6, [
    ex(
      'CALCULATE is the superpower of DAX',
      'CALCULATE(expression, filter1, ...) evaluates a measure inside a modified filter context. Combine it with ALL() to remove filters (for % of Total) or DATEADD / TOTALYTD for year-over-year and YTD comparisons.',
      code(
        'All Category Sales = CALCULATE([Total Sales], ALL(DimProduct[Category]))\nCategory Share % = DIVIDE([Total Sales], [All Category Sales])\nSales LY = CALCULATE([Total Sales], SAMEPERIODLASTYEAR(DimDate[Date]))\nYoY Growth % = DIVIDE([Total Sales] - [Sales LY], [Sales LY])',
      ),
    ),
    build(
      'Build a DAX measure that computes Total Sales for the "Drinks" category regardless of other category clicks.',
      ['Drinks Sales =', 'CALCULATE(', '[Total Sales],', 'DimProduct[Category] = "Drinks"', ')'],
      ['WHERE', 'GROUPBY(', 'SUMIFS('],
      'CALCULATE is DAX\'s way of overriding or adding filters to an existing measure.',
    ),
    spot(
      'Tap the wrong function in this "% of Grand Total Sales" denominator measure.',
      ['All Sales =', 'CALCULATE(', '[Total Sales],', 'FILTER(DimProduct)', ')'],
      3,
      'ALL(DimProduct)',
      'ALL(DimProduct) clears product filters so every row divides by the true grand total!',
    ),
    match(
      'Match each DAX function to its job on an executive dashboard.',
      [
        ['CALCULATE([Sales], ...)', 'Evaluates a measure under modified filters'],
        ['ALL(DimProduct)', 'Removes filters on Products to get a denominator total'],
        ['TOTALYTD([Sales], DimDate[Date])', 'Cumulative Year-to-Date total'],
        ['SAMEPERIODLASTYEAR(DimDate[Date])', 'Shifts the date window back 1 year for YoY %'],
      ],
      'With SUM, SUMX, DIVIDE, DISTINCTCOUNT, CALCULATE, ALL, and time intelligence, you can build 95% of real business dashboards.',
    ),
  ], [
    rc('In DAX, how do you calculate the grand-total denominator for "% of Total" across products?', ['CALCULATE([Total Sales], ALL(DimProduct))', 'SUM(ALL[Total Sales])', 'DIVIDE([Total Sales], 100)']),
  ]),

  L('da29', 10, 'Tableau Lab: Calculated Fields & LOD Expressions', 6, [
    ex(
      'Controlling granularity in Tableau with { FIXED }',
      'In Tableau, regular aggregations follow whatever dimensions are on your chart view. Level of Detail (LOD) expressions let you compute at a specific grain—like each customer\'s very first order date `{ FIXED [Customer ID] : MIN([Order Date]) }`—no matter what is on the chart!',
      code(
        '// Customer Acquisition Cohort in Tableau:\n{ FIXED [Customer ID] : MIN([Order Date]) }\n\n// Share of Region Sales:\nSUM([Sales]) / SUM({ FIXED [Region] : SUM([Sales]) })',
      ),
    ),
    build(
      'Build a Tableau FIXED LOD expression finding each customer\'s first order date.',
      ['{', 'FIXED', '[Customer ID]', ':', 'MIN([Order Date])', '}'],
      ['GROUP BY', 'OVER', 'CALCULATE'],
      'Curly braces { FIXED [Dim] : AGG([Measure]) } define a Tableau LOD expression.',
    ),
    match(
      'Match the three Tableau LOD keywords to what they do.',
      [
        ['FIXED', 'Computes at the exact listed dimensions, ignoring dimensions on the view'],
        ['INCLUDE', 'Computes at a finer grain (view dimensions PLUS the listed dimension)'],
        ['EXCLUDE', 'Computes at a coarser grain (view dimensions MINUS the listed dimension)'],
      ],
      'FIXED is by far the most common—especially for customer cohorts, lifetime orders, and benchmarks.',
    ),
    mc(
      'In Tableau\'s Order of Operations, you put a regular dimension filter on [Year] = 2026, yet `{ FIXED [Customer ID] : SUM([Sales]) }` still includes 2025 sales! How do you make [Year] filter BEFORE the FIXED LOD runs?',
      ['Right-click the [Year] filter and choose "Add to Context" (Context Filters run before FIXED LODs)', 'Convert [Sales] into a string', 'Replace FIXED with a pie chart'],
      'Crucial Tableau interview knowledge: Context Filters execute BEFORE FIXED LODs; normal Dimension Filters execute AFTER FIXED LODs!',
    ),
    mc(
      'What happens in Tableau if you write `[Profit] / [Sales]` instead of `SUM([Profit]) / SUM([Sales])` in a Calculated Field?',
      ['[Profit] / [Sales] calculates row-by-row and then sums or averages those ratios—giving the wrong aggregate margin!', 'Tableau refuses to save row-level division', 'They always give the exact same percentage'],
      'Just like DAX Measures, always aggregate first: `SUM([Profit]) / SUM([Sales])`!',
    ),
  ], [
    rc('In Tableau, how do you make a filter apply BEFORE a `{ FIXED ... }` LOD expression?', ['Add the filter to Context ("Add to Context")', 'Move the filter to Color', 'Rename the worksheet']),
    rc('To write an accurate Profit Margin calculated field in Tableau, use...', ['SUM([Profit]) / SUM([Sales])', '[Profit] / [Sales]', 'AVG([Profit]) / COUNT([Sales])']),
  ]),
];

export const mastery11: Lesson[] = [
  L('da30', 11, 'AI Verification Lab: Auditing LLM SQL Bugs', 6, [
    ex(
      'Trust, then verify against real rows',
      'AI coding assistants write syntactically valid SQL fast—but they frequently guess column semantics wrong (e.g., counting non-null columns instead of rows, ignoring duplicate payments, or breaking LEFT JOINs). Let\'s audit and fix real bugs in live SQL!',
    ),
    mc(
      'You asked an AI assistant: "What share of users in `users` have no referrer?" It wrote `SELECT COUNT(referrer) FROM users WHERE referrer IS NULL` and reported 0! Why did it return 0?',
      ['COUNT(column) skips NULLs, so counting a column WHERE that column IS NULL always returns 0! Use COUNT(*)', 'Every user in the table actually has a referrer', 'WHERE IS NULL is invalid SQLite syntax'],
      'Classic LLM hallucination: COUNT(col) ignores NULLs. Always use COUNT(*) when counting filtered NULL rows!',
    ),
    sql(
      'Write the corrected query on the study app (users): return missing_referrer as the count of users where referrer IS NULL.',
      'app',
      'SELECT COUNT(*) AS missing_referrer FROM users WHERE referrer IS NULL',
      'Use SELECT COUNT(*) AS missing_referrer FROM users WHERE referrer IS NULL.',
      '3 users (Ben, Eli, Hana) have NULL referrers—not 0!',
    ),
    sqlFrom(
      'An AI wrote `SELECT SUM(amount) FROM payments` on the study app and told the CEO total cash collected was 96. Write a deduplicated query summing DISTINCT (user_id, paid_on, amount) payments via a CTE!',
      'app',
      'WITH clean_pay AS (SELECT DISTINCT user_id, paid_on, amount FROM payments) ',
      'WITH clean_pay AS (SELECT DISTINCT user_id, paid_on, amount FROM payments) SELECT SUM(amount) AS true_revenue FROM clean_pay',
      'Finish with SELECT SUM(amount) AS true_revenue FROM clean_pay.',
      'True collected revenue is 72, not 96! Checking duplicate keys catches 33% over-reporting.',
    ),
  ], [
    rc('Why does `SELECT COUNT(referrer) FROM users WHERE referrer IS NULL` always return 0?', ['COUNT(column) ignores NULLs; use COUNT(*)', 'SQL deletes NULL rows during SELECT', 'IS NULL only works on numbers']),
  ]),
];

export const mastery13: Lesson[] = [
  L('da31', 13, 'A/B Test Lab: Live SQL Experiment Readout', 6, [
    ex(
      'Querying a real 1,580-user experiment',
      'In the Café App `tests` dataset, two randomized A/B tests ran (`button` and `reminder`), logging `variant` ("A" control vs "B" treatment), `ordered` (1 or 0), and `spend`. Let\'s run the real experiment readout in SQL!',
    ),
    sqlFrom(
      'For the `button` experiment (`WHERE test = \'button\'`), compute users (`COUNT(*)`), orders (`SUM(ordered)`), and conv_rate (`ROUND(100.0 * AVG(ordered), 2)`) by variant, ordered by variant.',
      'tests',
      "SELECT variant, COUNT(*) AS users, SUM(ordered) AS orders, ROUND(100.0 * AVG(ordered), 2) AS conv_rate FROM tests WHERE test = 'button' ",
      "SELECT variant, COUNT(*) AS users, SUM(ordered) AS orders, ROUND(100.0 * AVG(ordered), 2) AS conv_rate FROM tests WHERE test = 'button' GROUP BY variant ORDER BY variant",
      'Add GROUP BY variant ORDER BY variant.',
      'AVG(ordered) on a 0/1 indicator column is the cleanest SQL trick for conversion rate!',
    ),
    sqlFrom(
      'Now break the `button` experiment down by `device` AND `variant` (`ROUND(100.0 * AVG(ordered), 2) AS conv_rate`) to check if both phone and laptop users benefited!',
      'tests',
      "SELECT device, variant, COUNT(*) AS users, ROUND(100.0 * AVG(ordered), 2) AS conv_rate FROM tests WHERE test = 'button' ",
      "SELECT device, variant, COUNT(*) AS users, ROUND(100.0 * AVG(ordered), 2) AS conv_rate FROM tests WHERE test = 'button' GROUP BY device, variant ORDER BY device, variant",
      'Add GROUP BY device, variant ORDER BY device, variant.',
      'Checking key segments (phone vs laptop) ensures a win on one platform isn\'t hiding a broken layout on another!',
    ),
    sheet(
      'Control A converted 400 of 5,000 users (8.0%) and Treatment B converted 460 of 5,000 (9.2%). Compute the RELATIVE lift: ((C3/B3) - (C2/B2)) / (C2/B2).',
      SRM_TABLE,
      '=((C3/B3)-(C2/B2))/(C2/B2)',
      'Relative lift = (Rate_B − Rate_A) ÷ Rate_A.',
      '+0.15 (+15% relative lift, or +1.2 percentage points absolute lift!). Always state clearly whether lift is relative % or percentage points.',
    ),
  ], [
    rc('On a 0/1 column `ordered`, what does `AVG(ordered)` compute in SQL (when multiplied by 1.0)?', ['The conversion rate (orders ÷ users)', 'Average order value among buyers', 'Standard error']),
    rc('Conversion rises from 8.0% to 9.2%. What are the absolute and relative lifts?', ['+1.2 percentage points (+15% relative lift)', '+15 percentage points (+1.2% relative lift)', '+9.2% relative lift']),
  ]),

  L('da32', 13, 'A/B Test Lab: Confidence Intervals, SRM & Guardrails', 6, [
    ex(
      'Reading statistical significance like a pro',
      'A p-value < 0.05 means a difference that big would happen less than 5% of the time by pure random luck if B had zero real effect. Even better than a p-value alone is the 95% Confidence Interval (CI) for lift—because it shows both statistical significance AND practical business size!',
      tbl('Three A/B Test Readouts (95% CI on Lift)', ['Experiment', 'Point Lift', '95% CI', 'p-value', 'Guardrail (Refunds)'], [
        ['1. New Checkout', '+1.4 pts', '[+0.6, +2.2 pts]', '0.001', 'Flat (0.0 pts)'],
        ['2. Pop-up Coupon', '+0.9 pts', '[+0.1, +1.7 pts]', '0.032', 'Refunds +2.8 pts (BAD!)'],
        ['3. Green Icon', '+0.5 pts', '[-0.4, +1.4 pts]', '0.280', 'Flat (0.0 pts)'],
      ], { highlightRow: 0 }),
    ),
    mc(
      'Look at the readout table above. Which experiment should you ship to 100% of users, and why?',
      ['Experiment 1 (New Checkout): CI is entirely above 0, meaningful +0.6 to +2.2 pt gain, and refund guardrail stayed healthy', 'Experiment 2 (Pop-up Coupon): p < 0.05 so guardrails can be ignored', 'Experiment 3 (Green Icon): +0.5 pts is positive so ship immediately'],
      'A ship decision requires statistical significance (CI excludes 0), practical significance, AND healthy guardrails!',
    ),
    mc(
      'You configured a 50/50 split test, but after 1 week Control has 50,200 users and Treatment has 38,400 users. What must you do FIRST?',
      ['Halt the readout and debug Sample Ratio Mismatch (SRM)—e.g. crashes, redirects, or bot filtering dropping Treatment users!', 'Analyze conversion rates normally since 38,400 is still a big sample', 'Delete 11,800 random rows from Control so the sizes match'],
      'Sample Ratio Mismatch (SRM) invalidates randomization! Usually slow load times or client bugs drop users before Treatment logs fire.',
    ),
    tf(
      'Experiment discipline: true or false?',
      [
        ['Checking p-values every afternoon and stopping the first moment p < 0.05 inflates false positives ("peeking")', true],
        ['p = 0.03 means there is a 97% probability your hypothesis is morally right and will make millions', false],
        ['Pre-calculating Minimum Detectable Effect (MDE) and sample size prevents underpowered tests', true],
      ],
      'Commit to your sample size and full weekly cycle up front so weekday/weekend seasonality is balanced.',
    ),
  ], [
    rc('A 50/50 A/B test ends up with 50k users in A and 38k in B. This red flag is called...', ['Sample Ratio Mismatch (SRM)', 'Simpson\'s paradox', 'Homoscedasticity']),
    rc('When a 95% Confidence Interval for lift is [-0.4%, +1.4%], what does it mean?', ['Not statistically significant at 95% because 0% (no effect or slight loss) is inside the interval', 'Guaranteed +1.4% lift', 'Data corruption']),
  ]),
];

export const mastery14: Lesson[] = [
  L('da33', 14, 'Workflows Lab: Joining Operational & External Data', 6, [
    ex(
      'Testing real-world hypotheses with external context',
      'Operations managers often blame weather, holidays, or outages for KPI dips. Instead of guessing, join your event log (`trips`) with context tables (`weather`, `stations`) at matching grain!',
    ),
    sqlFrom(
      'In Bay Loop Bike Share (`trips`, `weather`), compare average trips per day on dry days (`rain_mm = 0`) vs rainy days (`rain_mm > 0`) by counting trips divided by distinct days!',
      'bikes',
      "SELECT CASE WHEN w.rain_mm > 0 THEN 'rainy' ELSE 'dry' END AS kind, ROUND(1.0 * COUNT(t.id) / COUNT(DISTINCT w.day), 1) AS trips_per_day FROM weather w LEFT JOIN trips t ON w.day = t.day ",
      "SELECT CASE WHEN w.rain_mm > 0 THEN 'rainy' ELSE 'dry' END AS kind, ROUND(1.0 * COUNT(t.id) / COUNT(DISTINCT w.day), 1) AS trips_per_day FROM weather w LEFT JOIN trips t ON w.day = t.day GROUP BY kind ORDER BY kind",
      'Finish with GROUP BY kind ORDER BY kind (notice we start FROM weather w LEFT JOIN trips so a zero-trip rainstorm day still counts in the denominator!).',
      'Starting FROM weather LEFT JOIN trips guarantees even a 0-trip storm day stays in COUNT(DISTINCT w.day)!',
    ),
    sqlFrom(
      'Which 3 bike stations start the most morning commuter trips (`hour BETWEEN 7 AND 9`)? Join `trips` and `stations`!',
      'bikes',
      'SELECT s.name, COUNT(*) AS morning_trips FROM trips t JOIN stations s ON s.id = t.start_id WHERE t.hour BETWEEN 7 AND 9 ',
      'SELECT s.name, COUNT(*) AS morning_trips FROM trips t JOIN stations s ON s.id = t.start_id WHERE t.hour BETWEEN 7 AND 9 GROUP BY s.id, s.name ORDER BY morning_trips DESC, s.id LIMIT 3',
      'Add GROUP BY s.id, s.name ORDER BY morning_trips DESC, s.id LIMIT 3.',
      'Now ops knows exactly which 3 stations need extra bikes restocked at 6:30 AM.',
    ),
    mc(
      'Why did we divide `COUNT(t.id)` by `COUNT(DISTINCT w.day)` instead of just comparing raw `COUNT(t.id)` on rainy vs dry days?',
      ['There are many more dry days than rainy days in a month, so raw trip totals don\'t measure daily ridership rate', 'COUNT(t.id) cannot count rainy rows', 'DISTINCT w.day removes weekends'],
      'Normalizing by days (`trips_per_day`) compares rate fairly across unequal bucket sizes.',
    ),
  ], [
    rc('Why start `FROM weather LEFT JOIN trips` when measuring average daily trips on rainy days?', ['So rainy days with 0 trips are still included in the day count denominator', 'LEFT JOIN runs without an ON clause', 'INNER JOIN doubles rainy rows']),
  ]),
];

export const mastery17: Lesson[] = [
  L('da34', 17, 'Interview Gauntlet: Live SQL Technical Screen', 7, [
    ex(
      'Three real SQL interview patterns',
      'Hiring managers test three things in live SQL screens: (1) HAVING & aggregations, (2) Top-N per group with window functions, and (3) safe division / NULL awareness. Talk out loud about grain and edge cases before you type!',
    ),
    sql(
      'Interview Q1 (Plant Shop): Return customer `name` and `order_count` for customers with at least 2 orders, ordered by `order_count` DESC then `c.id` ASC.',
      'shop',
      'SELECT c.name, COUNT(o.id) AS order_count FROM customers c JOIN orders o ON c.id = o.customer_id GROUP BY c.id, c.name HAVING COUNT(o.id) >= 2 ORDER BY order_count DESC, c.id',
      'JOIN customers and orders, GROUP BY c.id, c.name, filter groups with HAVING COUNT(o.id) >= 2, and ORDER BY order_count DESC, c.id.',
      'Grouping by c.id AND c.name avoids merging two different customers who happen to share the same name!',
    ),
    sqlFrom(
      'Interview Q2 (Music): Return the #1 most-played song (`genre`, `title`, `plays`) inside EACH genre using a CTE and `ROW_NUMBER()`, sorted by `genre`.',
      'music',
      'WITH ranked AS (SELECT genre, title, plays, ROW_NUMBER() OVER (PARTITION BY genre ORDER BY plays DESC, id) AS rn FROM songs) ',
      'WITH ranked AS (SELECT genre, title, plays, ROW_NUMBER() OVER (PARTITION BY genre ORDER BY plays DESC, id) AS rn FROM songs) SELECT genre, title, plays FROM ranked WHERE rn = 1 ORDER BY genre',
      'Select genre, title, plays FROM ranked WHERE rn = 1 ORDER BY genre.',
      'Top-1 per group via CTE + ROW_NUMBER() = 1 is one of the single most common SQL interview questions worldwide.',
    ),
    sqlFrom(
      "Interview Q3 (Nena's Grocery): Find the top 3 products by total gross profit (`ROUND(SUM(i.qty * (p.price - p.cost)), 2) AS profit`), ordered by profit DESC.",
      'grocery',
      'SELECT p.name, ROUND(SUM(i.qty * (p.price - p.cost)), 2) AS profit FROM items i JOIN products p ON p.id = i.product_id ',
      'SELECT p.name, ROUND(SUM(i.qty * (p.price - p.cost)), 2) AS profit FROM items i JOIN products p ON p.id = i.product_id GROUP BY p.id, p.name ORDER BY profit DESC, p.id LIMIT 3',
      'Add GROUP BY p.id, p.name ORDER BY profit DESC, p.id LIMIT 3.',
      'Revenue is vanity if margins differ—computing unit profit (price − cost) × qty shows commercial maturity!',
    ),
  ], [
    rc('In a SQL interview, why write `GROUP BY c.id, c.name` instead of `GROUP BY c.name`?', ['Two different customers can share the same name; grouping by primary key keeps them separate', 'SQL forbids grouping by text columns alone', 'It skips NULL orders']),
  ]),

  L('da35', 17, 'Interview Gauntlet: Metric-Drop Business Case', 6, [
    ex(
      '"Checkout conversion dropped 15% this week. Walk me through how you investigate."',
      'Never jump straight to wild guesses ("Maybe competitors ran an ad!"). Interviewers score structured diagnostic trees: (1) Verify data/logging & exact metric definition → (2) Isolate WHEN & WHERE in the funnel → (3) Segment by platform/version/channel → (4) Recommend fix & quantify impact.',
      tbl('Funnel breakdown: Last Week vs This Week', ['Step', 'LastWeek', 'ThisWeek'], [
        ['1. Visits', 10000, 10000],
        ['2. AddToCart', 2500, 2500],
        ['3. PaymentPage', 1500, 1500],
        ['4. Completed', 1200, 1020],
      ], { highlightRow: 3, note: 'Steps 1–3 are completely flat; the entire 180-order drop occurs between PaymentPage and Completed!' }),
    ),
    sheet(
      'Compute THIS week\'s PaymentPage-to-Completed step conversion rate (C5 ÷ C4).',
      CASE_FUNNEL,
      '=C5/C4',
      'Divide ThisWeek Completed (C5) by ThisWeek PaymentPage (C4).',
      '1,020 ÷ 1,500 = 0.68 (68%), down from 1,200 ÷ 1,500 = 80% last week! Top-of-funnel marketing is innocent; payment completion broke.',
    ),
    ord(
      'Put the 4 steps of a strong metric-drop case answer in order.',
      [
        'Confirm logging integrity, time window, and numerator/denominator definition',
        'Isolate the exact funnel step where the drop happens',
        'Slice that step by device, app version, payment method, and geography',
        'Partner with engineering/PM on the root fix and size the recovered revenue',
      ],
      'Verify → Isolate → Segment → Act works on every metric-drop interview question in tech, retail, and finance.',
    ),
    mc(
      'You slice PaymentPage → Completed by payment method and see Card stayed at 82%, Cash stayed at 85%, while E-Wallet plunged from 78% to 12% right after Tuesday\'s Android v4.8 release. What is your move?',
      ['Alert Android/payments engineering with the exact slice (Android v4.8 + E-Wallet since Tuesday) to roll back or hotfix', 'Ask Marketing to buy 15% more top-of-funnel ads to offset lost orders', 'Wait 30 more days to see if E-Wallet recovers on its own'],
      'Pinpointing platform + version + payment method turns a vague company panic into a 20-minute engineering fix!',
    ),
  ], [
    rc('First step when an interviewer says "Daily Active Users fell 12% yesterday"?', ['Verify tracking/pipeline health and clarify the exact metric definition & timeframe', 'Recommend launching a 20% discount coupon', 'Blame seasonality immediately']),
  ]),
];

export const mastery18: Lesson[] = [
  L('da36', 18, 'Causal Lab: Difference-in-Differences in Sheets', 6, [
    ex(
      'Estimating lift when randomization wasn\'t possible',
      'Suppose Taguig launched outdoor billboards in June (rising from 200 → 265 daily orders), while comparable control city Cebu had no billboards (rising from 180 → 200 due to payday weather). Taguig\'s raw +65 gain includes +20 of natural seasonal growth!',
      tbl('Daily orders before & after billboard launch', ['City', 'Before', 'After'], [
        ['Taguig_Promo', 200, 265],
        ['Cebu_Control', 180, 200],
      ]),
    ),
    sheet(
      'Calculate the Difference-in-Differences estimate: (Taguig After − Taguig Before) minus (Cebu After − Cebu Before).',
      DID_CITIES,
      '=(C2-B2)-(C3-B3)',
      'Compute (C2 - B2) - (C3 - B3).',
      '(265 − 200) − (200 − 180) = 65 − 20 = +45 incremental orders/day attributable to the promo (assuming parallel pre-trends!).',
    ),
    mc(
      'What critical assumption must you check on historical weeks BEFORE trusting Difference-in-Differences?',
      ['Parallel trends: Taguig and Cebu moved at similar trajectories before the promo started', 'Taguig and Cebu must have the exact same population size', 'Cebu must have zero orders before June'],
      'Levels don\'t need to be identical (200 vs 180 is fine!), but pre-intervention trends must move in parallel.',
    ),
    odd(
      'Which scenario violates the Difference-in-Differences assumptions? (Odd one out)',
      [
        'Taguig also opened a brand-new MRT station the exact same week as the billboard launch',
        'Taguig started at 200 orders/day while Cebu started at 180 orders/day',
        'Both cities experienced the same national holiday calendar prior to launch',
        'Pre-launch weekly growth rates tracked closely across both cities for 12 weeks',
      ],
      'A simultaneous shock affecting only the treated city (the new MRT station) confounds the billboard effect!',
    ),
  ], [
    rc('Difference-in-Differences estimates causal impact by computing...', ['(Treated_After − Treated_Before) − (Control_After − Control_Before)', 'Treated_After − Control_After', 'Treated_After ÷ Treated_Before']),
  ]),

  L('da37', 18, 'Executive Metrics Lab: Net Revenue Retention (NRR)', 6, [
    ex(
      'The ultimate customer health bridge',
      'Subscription and repeat-purchase businesses track existing cohort revenue via a bridge: Ending MRR = Starting MRR + Expansion (upgrades/cross-sell) − Contraction (downgrades) − Churn (cancellations). Net Revenue Retention = Ending MRR ÷ Starting MRR (from that existing cohort only—new customers excluded!).',
      tbl('Existing Cohort Monthly MRR Bridge', ['Component', 'MRR_Pesos'], [
        ['Starting_MRR', 100000],
        ['Expansion', 18000],
        ['Contraction', 4000],
        ['Churn', 6000],
      ]),
    ),
    sheet(
      'Calculate Ending MRR from this cohort: Starting_MRR (B2) + Expansion (B3) − Contraction (B4) − Churn (B5).',
      NRR_BRIDGE,
      '=B2+B3-B4-B5',
      'Write =B2+B3-B4-B5.',
      '100,000 + 18,000 − 4,000 − 6,000 = 108,000 pesos.',
    ),
    sheet(
      'Now compute Net Revenue Retention (NRR) as a decimal ratio: Ending MRR divided by Starting_MRR (B2).',
      NRR_BRIDGE,
      '=(B2+B3-B4-B5)/B2',
      'Divide (B2+B3-B4-B5) by B2.',
      '1.08 (108% NRR)! Even without signing a single new customer, existing customers grew revenue by 8%.',
    ),
    mc(
      'A teammate includes 25,000 of brand-new customer signups inside the numerator of Net Revenue Retention, reporting 133% NRR. Why is that wrong?',
      ['NRR measures only retained + expanded revenue from the STARTING customer cohort; mixing in new sales hides churn!', 'New customers belong in the denominator only', 'NRR can never exceed 100%'],
      'Gross Revenue Retention (GRR) caps at 100%; NRR can exceed 100% through upgrades, but NEVER by sneaking new logos into an existing cohort!',
    ),
  ], [
    rc('Net Revenue Retention (NRR) > 100% means...', ['Upgrades/expansion from existing customers outweighed downgrades and churn', 'Zero customers canceled this month', 'New customer acquisition doubled']),
  ]),
];
