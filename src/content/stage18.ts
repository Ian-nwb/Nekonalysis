import { bl, ex, match, mc, odd, ord, rc, sort, tf } from './build';
import { Lesson } from './types';

const card = (id: string, front: string, options: string[]) => ({ id, ...rc(front, options) });

// Stage 18: Advanced Analytics & Governance — modern data analyst topics:
// Metric trees, causal inference, semantic layers, data contracts, Polars & DuckDB,
// cohort/funnel diagnostics, executive memos, and Lead Analyst Capstone Boss.
export const stage18: Lesson[] = [
  {
    id: 's18l1',
    stage: 18,
    title: 'Metric Trees & North Star',
    minutes: 4,
    steps: [
      ex('Metric trees', 'A North Star metric (like Weekly Active Buyers) is too big to move directly. A metric tree breaks it into smaller driver metrics—like Signups × Activation Rate × Repeat Orders—so every team knows what lever they can pull.'),
      mc('Why do analysts break a North Star metric into a metric tree?', [
        'To connect high-level outcomes to specific input levers teams can move',
        'To hide bad numbers in extra tabs',
        'To replace SQL with spreadsheets',
        'Because dashboards need at least 30 charts',
      ], 'Outcome metrics move slowly; input drivers show what action to take.'),
      mc('Revenue = Visits × Conversion Rate × Average Order Value. If Conversion Rate drops while Visits and AOV stay flat, what happens to Revenue?', [
        'Revenue drops proportionally',
        'Revenue stays the same',
        'Revenue doubles',
        'You cannot tell without a pie chart',
      ], 'In a multiplicative metric tree, every driver directly scales the outcome.'),
      sort('Input driver or Guardrail metric?', ['Input driver', 'Guardrail'], [
        ['Checkout completion rate', 0],
        ['Page load error rate', 1],
        ['New user activation rate', 0],
        ['Customer support refund rate', 1],
      ], 'Input drivers push growth; guardrails make sure growth does not break quality or trust.'),
      tf('Metric trees: true or false?', [
        ['A guardrail metric protects quality while you optimize growth', true],
        ['Every team should optimize the exact same raw revenue total directly', false],
        ['Driver trees help diagnose why a top-line KPI changed', true],
      ], 'Metric trees turn vague KPI drops into pinpoint diagnostics.'),
    ],
    review: [
      card('s18l1c1', 'A metric that protects quality while optimizing growth is a...', ['Guardrail metric', 'Vanity metric', 'Foreign key']),
      card('s18l1c2', 'Breaking Revenue into Visits × Conversion × AOV is called a...', ['Metric tree', 'Pie chart', 'Cross join']),
    ],
  },
  {
    id: 's18l2',
    stage: 18,
    title: 'Causal Inference Basics',
    minutes: 5,
    steps: [
      ex('Beyond correlation', 'Sometimes you cannot run an A/B test—for example, a city-wide price change or a new store opening. Causal inference helps estimate cause and effect from observational data by controlling for confounders.'),
      mc('What is a confounder in observational data?', [
        'A hidden third factor that affects both the treatment and the outcome',
        'A missing semicolon in SQL',
        'A chart with two y-axes',
        'A duplicate primary key',
      ], 'Example: summer heat drives both ice cream sales and swimming—heat is the confounder.'),
      mc('You launch a loyalty program in Manila but not Cebu, and compare how much Manila grew vs. Cebu before and after launch. Which causal method is this?', [
        'Difference-in-Differences (DiD)',
        'Pie-chart extrapolation',
        'Alphabetical sorting',
        'Survivorship bias',
      ], 'Difference-in-Differences compares the change over time between a treated group and a control group.'),
      match('Match the causal concept to its meaning.', [
        ['Confounder', 'Hidden factor driving both X and Y'],
        ['Counterfactual', 'What would have happened without treatment'],
        ['Diff-in-Diff', 'Compares before/after change vs. a control group'],
      ], 'Causal thinking always asks: compared to what?'),
      bl('The unobservable outcome of what would have happened without the change is called the ___.', ['counterfactual', 'histogram', 'outlier'], 'We use control groups to estimate the counterfactual.'),
    ],
    review: [
      card('s18l2c1', 'Comparing before-and-after changes between a treated group and a control group is...', ['Difference-in-Differences', 'A/B peeking', 'Cross joining']),
      card('s18l2c2', 'A third variable that influences both cause and effect is a...', ['Confounder', 'Primary key', 'Median']),
    ],
  },
  {
    id: 's18l3',
    stage: 18,
    title: 'Semantic Layers',
    minutes: 4,
    steps: [
      ex('One definition of revenue', 'When Finance defines "Active Customer" one way in Excel and Marketing defines it another way in Tableau, meetings turn into arguments over whose number is right. A semantic layer stores official metric definitions once in code so every BI tool and AI assistant queries the exact same logic.'),
      mc('What problem does a semantic layer solve?', [
        'Metric drift—different dashboards showing conflicting numbers for the same KPI',
        'Slow Wi-Fi in the office',
        'Choosing colors for a bar chart',
        'Installing Python packages',
      ], 'Define a metric once in the semantic layer, reuse it everywhere.'),
      mc('Where does a semantic layer sit in a modern data stack?', [
        'Between the data warehouse models and BI/AI tools',
        'Inside a user\'s web browser',
        'Before raw data is collected',
        'Only inside email attachments',
      ], 'Warehouse tables → Semantic layer (metrics & joins) → BI dashboards & AI tools.'),
      tf('Semantic layers: true or false?', [
        ['They help AI tools answer business questions using governed metric definitions', true],
        ['They encourage every analyst to copy-paste slightly different SQL formulas', false],
        ['Metric definitions can be version-controlled in Git', true],
      ], 'Governed metrics in Git mean fewer conflicting spreadsheets.'),
    ],
    review: [
      card('s18l3c1', 'A central place that defines official KPIs once for all BI tools is a...', ['Semantic layer', 'Pivot cache', 'CSV file']),
    ],
  },
  {
    id: 's18l4',
    stage: 18,
    title: 'Data Contracts & SLAs',
    minutes: 4,
    steps: [
      ex('Preventing silent breakage', 'Ever opened a Monday dashboard and found Revenue = 0 because an engineer renamed a column on Friday? A data contract is a formal agreement between data producers and consumers covering schema, types, freshness SLAs, and automated quality tests.'),
      mc('What does a data freshness SLA specify?', [
        'How up-to-date a table must be (e.g., refreshed by 7:00 AM daily)',
        'How many colors a chart can use',
        'How fast a laptop boots',
        'The font size on a slide deck',
      ], 'Freshness SLAs set clear expectations for when data is ready.'),
      sort('Covered by a data contract or Not?', ['In a data contract', 'Not in a contract'], [
        ['Required columns and data types', 0],
        ['Freshness SLA (update schedule)', 0],
        ['Slide deck background color', 1],
        ['Non-null & uniqueness checks on keys', 0],
      ], 'Contracts protect schema, types, keys, and freshness.'),
      ord('Order: catching a broken upstream column before executives see it.', [
        'Define schema & freshness rules in a data contract',
        'Run automated tests in the pipeline',
        'Alert the owner when a test fails',
        'Fix the schema before publishing to the dashboard',
      ], 'Test early so broken data never reaches decision-makers.'),
    ],
    review: [
      card('s18l4c1', 'A formal agreement on schema, types, and freshness between data producers and consumers is a...', ['Data contract', 'Pie chart', 'VLOOKUP']),
    ],
  },
  {
    id: 's18l5',
    stage: 18,
    title: 'Polars & DuckDB',
    minutes: 4,
    steps: [
      ex('Fast local analytics', 'You do not always need a huge cloud cluster to analyze 50 million rows. Modern columnar engines like DuckDB (in-process SQL) and Polars (multi-threaded DataFrames in Python) query Parquet files directly on your laptop in seconds.'),
      mc('Why are Parquet files much faster than CSV for analytics?', [
        'Parquet is columnar and compressed, so engines read only the columns you need',
        'Parquet stores everything in one giant cell',
        'CSV cannot store numbers',
        'Parquet only works on Tuesdays',
      ], 'Columnar storage skips unused columns and compresses data tightly.'),
      mc('What is "lazy evaluation" in Polars?', [
        'Building a query plan first and optimizing it before reading the data',
        'Skipping half the rows randomly',
        'Running code only on weekends',
        'Turning off error messages',
      ], 'Lazy plans push filters and column selections down so far less data is scanned.'),
      match('Match the modern local tool to its strength.', [
        ['DuckDB', 'Fast in-process SQL directly on CSV & Parquet'],
        ['Polars', 'Multi-threaded, lazy DataFrames in Python'],
        ['Parquet', 'Columnar, compressed file format for analytics'],
      ], 'DuckDB + Polars + Parquet let a laptop handle warehouse-sized files.'),
    ],
    review: [
      card('s18l5c1', 'Which file format stores data by column for fast analytics?', ['Parquet', 'TXT', 'BMP']),
      card('s18l5c2', 'Which fast, in-process SQL engine queries Parquet files directly on a laptop?', ['DuckDB', 'Notepad', 'Paint']),
    ],
  },
  {
    id: 's18l6',
    stage: 18,
    title: 'Cohort & Funnel Diagnostics',
    minutes: 5,
    steps: [
      ex('Diagnosing growth', 'A funnel shows where users drop off in a single flow (Visit → Sign Up → Purchase). A retention cohort curve shows whether users keep coming back weeks later. Healthy products have retention curves that flatten above zero instead of sinking to 0%.'),
      mc('In a 4-step signup funnel, Step 1→2 is 90%, Step 2→3 is 25%, and Step 3→4 is 88%. Where should the product team investigate first?', [
        'Step 2 → Step 3, where 75% of users drop off',
        'Step 1 → Step 2',
        'Step 3 → Step 4',
        'Change the logo color',
      ], 'Focus on the biggest bottleneck in the funnel first.'),
      mc('What does a retention curve that flattens at 35% after Week 6 tell you?', [
        'A core group of users has found lasting value and sticks around',
        'Everyone eventually churns to 0%',
        'Signups are broken',
        'The data must be sorted alphabetically',
      ], 'A flattening retention curve is a strong sign of product-market fit.'),
      tf('Funnels and cohorts: true or false?', [
        ['Comparing cohorts by signup month shows whether product changes improved retention', true],
        ['Overall active users can hide high churn if new signups are growing fast', true],
        ['A funnel only works if every step has 100% conversion', false],
      ], 'Cohort analysis exposes leaky buckets hidden by top-line growth.'),
    ],
    review: [
      card('s18l6c1', 'A retention curve that levels off above 0% suggests...', ['A loyal core of retained users', 'Everyone churned', 'Broken SQL']),
    ],
  },
  {
    id: 's18l7',
    stage: 18,
    title: 'Executive Memos & Alignment',
    minutes: 4,
    steps: [
      ex('BLUF & SCQA', 'Busy leaders rarely have time to read 30 slides of methodology before learning what you found. Lead with BLUF (Bottom Line Up Front) or SCQA (Situation, Complication, Question, Answer), put the recommendation first, and keep technical details in the appendix.'),
      mc('What does BLUF stand for in analyst writing?', [
        'Bottom Line Up Front',
        'Big List of Unfiltered Formulas',
        'Build Layouts Under Friday',
        'Basic Lookup User Function',
      ], 'State the main finding and recommendation in the very first paragraph.'),
      odd('Which does NOT belong in the first 30 seconds of an executive memo?', [
        'Every SQL JOIN and cleaning script you tried',
        'The decision to make',
        'The key metric and business impact',
        'The recommended next step',
      ], 'Save the SQL details for the appendix unless asked.'),
      ord('Order the SCQA storytelling framework.', [
        'Situation (shared context)',
        'Complication (what changed or broke)',
        'Question (what we need to decide)',
        'Answer (your data-backed recommendation)',
      ], 'SCQA guides stakeholders smoothly from context to action.'),
    ],
    review: [
      card('s18l7c1', 'Putting your main finding and recommendation in the first paragraph is called...', ['BLUF (Bottom Line Up Front)', 'Cross joining', 'Survivorship bias']),
    ],
  },
  {
    id: 's18l8',
    stage: 18,
    title: 'Boss: Lead Analyst Capstone',
    minutes: 6,
    steps: [
      ex('Lead Analyst Capstone', 'Time to put modern analytics together! A regional coffee chain sees Q2 revenue drop 12% after launching a new app. Finance and Marketing have two different revenue numbers, and the CEO wants an answer by tomorrow.'),
      mc('First step: Finance and Marketing disagree on Q2 revenue by 8%. What is the root fix to prevent this in the future?', [
        'Define official revenue once in a shared semantic layer with data contracts',
        'Average the two numbers and hope nobody notices',
        'Delete Marketing\'s dashboard',
        'Use a 3D pie chart',
      ], 'A semantic layer + data contract gives everyone one trusted definition.'),
      mc('Next, your metric tree shows Visits are flat, AOV is flat, and Mobile Checkout Conversion fell 14% after the app update. Where do you focus?', [
        'The mobile checkout funnel step where users drop off',
        'Hiring more baristas',
        'Changing the store wall paint',
        'Sorting months alphabetically',
      ], 'The metric tree isolates the exact driver behind the 12% drop.'),
      mc('You want to estimate the app update\'s true impact even though it rolled out to iOS first and Android two weeks later. Which approach helps?', [
        'Difference-in-Differences comparing iOS vs. Android before and after rollout',
        'Counting only users who completed checkout',
        'Extrapolating from 2 hours of sales',
        'Dropping all failed checkout rows',
      ], 'Using Android as a temporary control group isolates the update\'s effect.'),
      {
        kind: 'reflect',
        prompt: 'Write a 3-sentence BLUF executive memo to the CEO explaining the 12% revenue drop and your recommended next step.',
        sample: 'Q2 revenue dropped 12% primarily because mobile checkout conversion fell 14% after the iOS app update, while store visits and average order value stayed flat. Comparing iOS against Android before and after launch confirms the checkout bug caused the drop, and we also aligned Finance and Marketing on a single semantic revenue definition. Next, Engineering should roll back the iOS checkout change today while we monitor daily conversion and add a checkout data contract.',
      },
      ex('Stage 18 cleared!', 'You mastered modern analytics, governance, causal thinking, and executive communication. You are officially ready for your Nekonalysis Graduation Certificate!'),
    ],
    review: [
      card('s18l8c1', 'When two teams show different numbers for the same KPI, the long-term fix is...', ['A shared semantic layer & data contract', 'Averaging both numbers', 'Hiding one dashboard']),
    ],
  },
];
