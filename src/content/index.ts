import { Lesson, ReviewCard, Stage, Step } from './types';
import { stage1 } from './stage1';
import { stage2 } from './stage2';
import { stage3 } from './stage3';
import { stage4 } from './stage4';
import { stage5 } from './stage5';
import { stage6 } from './stage6';
import { stage7 } from './stage7';
import { stage8 } from './stage8';
import { stage1x, stage2x, stage3x, stage4x, stage5x, stage6x, stage7x, stage8x } from './extra';
import { stage0 } from './extra/s0';
import { stage1y, stage2y } from './extra/s12b';
import { stage3y, stage4y, stage5y, stage6y, stage8y, stage11y } from './extra/s3to11b';
import { stage10, stage7m, stage9 } from './extra/s7910';
import { stage11 } from './extra/s11';
import { stage12 } from './extra/s12d';
import { stage2w } from './extra/s2w';
import { stage4z, stage8z } from './extra/s4z8z';
import { pythonLab } from './labs/python';
import { sheetsLab } from './labs/sheets';
import { sqlLab } from './labs/sql';
import { workLab } from './labs/work';
import { GAMES } from './extra/games';
import { stage0w, stage10w, stage11w, stage12w, stage13w, stage14w, stage7w, stage9w } from './extra/s16';
import { stage0q, stage10q, stage12q, stage14q, stage1q, stage2q, stage3q, stage4q, stage5q, stage6q, stage9q } from './extra/s17';
import { stage10r, stage13r, stage14r, stage1r, stage2r, stage3r, stage4r, stage5r, stage6r } from './extra/s18';
import { stage0s, stage10s, stage13s, stage14s, stage1s, stage2s, stage3s, stage4s, stage5s, stage6s } from './extra/s19';
import { stage10t, stage12t, stage14t, stage1t, stage2t, stage3t, stage4t, stage5t, stage6t, stage9t } from './extra/s20';
import { stage2a } from './extra/s22';
import { goDeeper } from './extra/goDeeper';
import { onTheJob } from './extra/onTheJob';
import { realData } from './extra/realData';
import { realQuestion } from './extra/realQuestion';
import { report } from './extra/report';
import { stage0n, stage10n, stage12n, stage14n, stage1n, stage2n, stage3n, stage4n, stage5n, stage6n, stage9n } from './extra/s21';
import { stage13, stage1z, stage2v, stage3z, stage4p, stage5z, stage6z } from './extra/s13';
import { stage3u } from './extra/stats2';
import { stage4u } from './extra/sql2';
import { stage2u } from './extra/sheets2';
import { stage5u } from './extra/charts2';
import { stage6u } from './extra/python2';
import { stage10u } from './extra/business2';
import { cleaning } from './cleaning';
import { explore } from './explore';
import { experiments } from './experiments';
import { cases } from './cases';
import { stage18 } from './stage18';
import { MORE } from './extra/more';
import { mastery0, mastery1, mastery2, mastery3, mastery4, mastery5 } from './extra/analystMasteryA';
import { mastery6, mastery9, mastery10, mastery11, mastery13, mastery14, mastery17, mastery18 } from './extra/analystMasteryB';

export const STAGES: Stage[] = [
  { n: 0, title: 'Data Foundations', blurb: 'Files, keys and how data is stored' },
  { n: 1, title: 'Thinking in Data', blurb: 'How analysts think' },
  { n: 2, title: 'Google Sheets & Excel', blurb: 'Formulas, pivots, Apps Script' },
  { n: 3, title: 'Statistics', blurb: 'Averages, spread, chance' },
  { n: 4, title: 'SQL', blurb: 'Talk to databases, small and big' },
  { n: 5, title: 'Charts & Stories', blurb: 'Show what the data says' },
  { n: 6, title: 'Python', blurb: 'pandas, Polars and beyond' },
  { n: 7, title: 'Cleaning Data', blurb: 'From a messy list to numbers you trust' },
  { n: 8, title: 'Exploring Data', blurb: 'Find what nobody asked about yet' },
  { n: 9, title: 'Modern Data Stack', blurb: 'Warehouses, dbt, pipelines' },
  { n: 10, title: 'Dashboards & BI', blurb: 'Power BI, DAX, Tableau, Star Schema' },
  { n: 11, title: 'AI-Assisted Analytics', blurb: 'Work faster, verify everything' },
  { n: 12, title: 'Business Analytics', blurb: 'Money, customers, growth, root causes' },
  { n: 13, title: 'Experiments & A/B Tests', blurb: 'Find out what really works' },
  { n: 14, title: 'Industry Workflows', blurb: 'Git, lineage, events, DuckDB' },
  { n: 15, title: 'Industry Packs', blurb: 'Marketing, finance, SaaS, ops & more' },
  { n: 16, title: 'Real-World Projects', blurb: 'Projects and 20 case files' },
  { n: 17, title: 'Career', blurb: 'Portfolio and technical interviews' },
  { n: 18, title: 'Advanced Analytics', blurb: 'Metric trees, causal thinking, governance' },
  { n: 19, title: 'Sheets Lab', blurb: 'Practice every formula an analyst needs' },
  { n: 20, title: 'SQL Lab', blurb: 'Write real queries, from first look to interview' },
  { n: 21, title: 'Python Lab', blurb: 'Write real Python and pandas, right here' },
  { n: 22, title: 'Analyst at Work', blurb: 'Twenty real tasks, with every tool you know' },
  { n: 23, title: 'Real Data, Real Mess', blurb: 'Clean a messy export until you can defend it' },
  { n: 24, title: 'Answer a Real Question', blurb: 'From "orders feel down" to a one-page memo' },
  { n: 25, title: 'Build the Report', blurb: 'Model, chart and refresh a dashboard' },
  { n: 26, title: 'On the Job', blurb: 'A work week of tickets, people and mistakes' },
  { n: 27, title: 'Go Deeper', blurb: 'Windows, steps, shares and traps, in longer lessons' },
];

/** Puts extra lessons right before the stage's boss level. */
function withExtras(base: Lesson[], extra: Lesson[]) {
  const boss = base.findIndex((l) => /boss/i.test(l.title));
  if (boss < 0) return [...base, ...extra];
  return [...base.slice(0, boss), ...extra, ...base.slice(boss)];
}

// "Explain it like I'm your boss" boxes for the original boss levels.
const BOSS_REFLECT: Record<string, [string, string]> = {
  s1l8: [
    'Explain your plan to the coffee shop owner.',
    "We'll compare sales before and after 3pm over the last three months, after removing duplicate sales. Afternoon orders are fewer but bigger, so we'll look at money earned, not just the number of orders, before deciding to close early.",
  ],
  s2l15: [
    'Tell the owner which drink made the most money in June, and how you know.',
    'After fixing spelling differences and removing duplicate sales, I totaled June sales by drink. Iced Latte earned the most, and the sorted bar chart shows it clearly ahead, so it\'s worth keeping it stocked and promoted.',
  ],
  s3l10: [
    'Tell the owner whether the new menu worked.',
    "Orders went up after the new menu, but tourist season started at the same time and a few huge catering orders inflate the average. So we can't be sure the menu caused it yet. Let's test it fairly for a few weeks.",
  ],
  s4l11: [
    "Share this listener's Year in Review highlights with the product team.",
    'Their top artist is Lo & Behold, with the most total plays. Their favorite Pop songs are Golden Hour and Sunflower Fields, and Rock songs tend to be the longest. That would make a fun, personal year-in-review screen.',
  ],
  s5l9: [
    'Give the owner your 30-second summary.',
    'Afternoon cold drink sales have more than tripled since March. Instead of closing early, we should stay open in the afternoons and run a cold-drink special, then check the numbers after a month.',
  ],
  s6l10: [
    "Explain to your manager what your teammate's code found.",
    'The code removes duplicate songs, keeps only Pop music, and adds up plays for each artist. It shows the three Pop artists people listen to most, which tells us who to feature in playlists.',
  ],
  s7l7: [
    'Pitch your dashboard plan to the plant shop owner.',
    "I'll build a free dashboard connected to your Google Sheet that updates by itself. The top shows revenue, orders and average order value, then a trend line, then your best-selling plants, so you can see how the shop is doing at a glance.",
  ],
  s8l7: [
    "Tell someone you love what you've learned on this journey.",
    "I learned how to turn messy data into clear answers: cleaning spreadsheets, writing SQL, testing ideas with statistics, and telling the story with charts and dashboards. I'm ready to build my portfolio and start applying for analyst jobs.",
  ],
};

function addReflections(lessons: Lesson[]): Lesson[] {
  return lessons.map((l) => {
    const r = BOSS_REFLECT[l.id];
    if (!r || l.steps.some((s) => s.kind === 'reflect')) return l;
    const step: Step = { kind: 'reflect', prompt: r[0], sample: r[1] };
    const steps = [...l.steps];
    const last = steps[steps.length - 1];
    // Keep a closing "congratulations" explain step last.
    if (last.kind === 'explain') steps.splice(steps.length - 1, 0, step);
    else steps.push(step);
    return { ...l, steps };
  });
}

const isSqlPlus = (l: Lesson) => l.title.startsWith('SQL+:');

/**
 * Mixes more steps (games, extra practice) into lessons, before the closing step. They always come after the
 * questions a lesson already had, so a mistake saved in the Bug Book still points at the right question.
 */
function addSteps(lessons: Lesson[], more: Record<string, Step[]>): Lesson[] {
  return lessons.map((l) => {
    const g = more[l.id];
    if (!g) return l;
    const steps = [...l.steps];
    const reflectAt = steps.findIndex((s) => s.kind === 'reflect');
    const at = reflectAt >= 0 ? reflectAt : steps[steps.length - 1].kind === 'explain' ? steps.length - 1 : steps.length;
    steps.splice(at, 0, ...g);
    return { ...l, steps };
  });
}

// Lesson ids must never change (progress is saved by id). Stage numbers may.
export const LESSONS: Lesson[] = addSteps(addSteps(addReflections([
  ...withExtras(stage0, [...stage0w, ...stage0q, ...stage0s, ...stage0n, ...mastery0]),
  ...withExtras(stage1, [...stage1x, ...stage1y, ...stage1z, ...stage1q, ...stage1r, ...stage1s, ...stage1t, ...stage1n, ...mastery1]),
  ...withExtras(stage2, [...stage2x, ...stage2w, ...stage2v, ...stage2y, ...stage2a, ...stage2q, ...stage2r, ...stage2s, ...stage2t, ...stage2n, ...stage2u, ...mastery2]),
  ...withExtras(stage3, [...stage3x, ...stage3y, ...stage3z, ...stage3q, ...stage3r, ...stage3s, ...stage3t, ...stage3n, ...stage3u, ...mastery3]),
  // CASE, subqueries, CTEs and windows come before the lessons that need them. The boss closes the stage.
  ...withExtras(stage4.filter((l) => !isSqlPlus(l)), [...stage4x, ...stage4.filter(isSqlPlus), ...stage4y, ...stage4z, ...stage4p, ...stage4q, ...stage4r, ...stage4s, ...stage4t, ...stage4n, ...stage4u, ...mastery4]),
  ...withExtras(stage5, [...stage5x, ...stage5y, ...stage5z, ...stage5q, ...stage5r, ...stage5s, ...stage5t, ...stage5n, ...stage5u, ...mastery5]),
  ...withExtras(stage6, [...stage6x, ...stage6y, ...stage6z, ...stage6q, ...stage6r, ...stage6s, ...stage6t, ...stage6n, ...stage6u, ...mastery6]),
  ...cleaning,
  ...explore,
  ...withExtras(stage7m, [...stage7w, ...mastery9]),
  ...withExtras(stage7, [...stage7x, ...stage8y, ...stage8z, ...mastery10]),
  ...withExtras(stage9, [...stage9w, ...stage9q, ...stage9t, ...stage9n, ...mastery11]),
  ...withExtras(stage10, [...stage10w, ...stage10q, ...stage10r, ...stage10s, ...stage10t, ...stage10n, ...stage10u]),
  ...withExtras(experiments, mastery13),
  ...withExtras(stage11, [...stage11w, ...mastery14]),
  ...withExtras(stage12, [...stage12w, ...stage12q, ...stage12t, ...stage12n]),
  ...withExtras(stage13, [...stage13w, ...stage13r, ...stage13s, ...cases]),
  ...withExtras(stage8, [...stage8x, ...stage11y, ...stage14w, ...stage14q, ...stage14r, ...stage14s, ...stage14t, ...stage14n, ...mastery17]),
  ...withExtras(stage18, mastery18),
  ...sheetsLab,
  ...sqlLab,
  ...pythonLab,
  ...workLab,
  ...realData,
  ...realQuestion,
  ...report,
  ...onTheJob,
  ...goDeeper,
]), GAMES), MORE);

const cardMap = new Map<string, ReviewCard>();
const cardLesson = new Map<string, string>();
LESSONS.forEach((l) =>
  l.review.forEach((c) => {
    cardMap.set(c.id, c);
    cardLesson.set(c.id, l.id);
  }),
);

export const lessonById = (id: string) => LESSONS.find((l) => l.id === id);
export const cardById = (id: string) => cardMap.get(id);
export const lessonOfCard = (id: string) => cardLesson.get(id);
export const lessonsInStage = (n: number) => LESSONS.filter((l) => l.stage === n);
/** Lessons added in updates. They never send anyone back to a stage they have already finished (see nextLesson). */
export const isAddedLesson = (l: Lesson) => /^(cl|ed|ab|da)\d+$|^s\d+u\d+$/.test(l.id);
