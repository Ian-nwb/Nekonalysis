import { runPython, tidy } from '../python/interp';
import { evalFormula, formatValue, gridFrom } from '../sheet/formula';
import type { DatasetId } from '../sql/datasets';
import { layoutSql } from '../sql/layout';
import { LAB_OUTPUTS } from './labs/outputs';
import { Example, Lesson, ReviewCard, Step } from './types';

// Compact helpers for writing lessons. In mc/bl/rc the CORRECT option is
// always written FIRST; the app shuffles options when showing them.

export const ex = (title: string, text: string, example?: Example): Step => ({ kind: 'explain', title, text, example });

export const mc = (prompt: string, options: string[], why: string, example?: Example): Step => ({
  kind: 'choice',
  prompt,
  options,
  answer: 0,
  why,
  example,
});

export const bl = (prompt: string, options: string[], why: string): Step => ({ kind: 'blank', prompt, options, answer: 0, why });

export const ord = (prompt: string, items: string[], why: string): Step => ({ kind: 'order', prompt, items, why });

export const sql = (
  prompt: string,
  dataset: DatasetId,
  answer: string,
  hint: string,
  why: string,
): Step => ({ kind: 'sql', prompt, dataset, answer, hint, why });

/** A SQL step that starts with part of the query already written, for the long ones. */
export const sqlFrom = (prompt: string, dataset: DatasetId, starter: string, answer: string, hint: string, why: string): Step => ({
  kind: 'sql',
  prompt,
  dataset,
  answer,
  hint,
  why,
  starter,
});

export const sheet = (
  prompt: string,
  table: (string | number)[][],
  formula: string,
  hint: string,
  why: string,
  mustUse?: string[],
): Step => ({ kind: 'sheet', prompt, table, formula, hint, why, mustUse });

/** Python practice: she writes a program that prints what `answer` prints. Lines go in an array, one string each. */
export const py = (prompt: string, answer: string[], hint: string, why: string, opts: { from?: number; use?: string[] } = {}): Step => ({
  kind: 'python',
  prompt,
  answer: answer.join('\n'),
  hint,
  why,
  starter: opts.from ? answer.slice(0, opts.from).join('\n') : undefined,
  mustUse: opts.use,
});
/** A Python example. Its output comes from a real run, the first time she opens the page. */
export const pyx = (lines: string[]): Example => {
  const c = lines.join('\n');
  let out: string | undefined;
  return {
    kind: 'code',
    code: c,
    get output() {
      return (out ??= tidy(runPython(c).out));
    },
  };
};
/** A SQL example with the rows it gives. The rows are made by scripts/make-lab-outputs.ts and checked by the checker. */
export const SQL_EXAMPLES: [string, DatasetId][] = [];
export const sqx = (query: string, dataset: DatasetId): Example => {
  SQL_EXAMPLES.push([query, dataset]);
  return { kind: 'code', code: layoutSql(query), output: LAB_OUTPUTS[query] ?? '' };
};
/** A formula example, worked out on its own little table. */
export const shx = (formula: string, table: (string | number)[][], note?: string): Example => ({
  kind: 'formula',
  formula,
  get result() {
    return formatValue(evalFormula(formula, gridFrom(table)));
  },
  note,
});

/** Match the pairs: [left, right] in correct pairing; the app shuffles the right side. */
export const match = (prompt: string, pairs: [string, string][], why: string): Step => ({ kind: 'match', prompt, pairs, why });
/** Build the answer from word tiles: `answer` in order, `extras` are decoy tiles. */
export const build = (prompt: string, answer: string[], extras: string[], why: string): Step => ({ kind: 'build', prompt, answer, extras, why });
/** Quick true/false round. */
export const tf = (prompt: string, statements: [string, boolean][], why: string): Step => ({ kind: 'tf', prompt, statements, why });

/** Sort each item into a bucket: items are [text, bucket index]. */
export const sort = (prompt: string, buckets: string[], items: [string, number][], why: string): Step => ({ kind: 'sort', prompt, buckets, items, why });
/** Find the bug: tap the wrong token. */
export const spot = (prompt: string, tokens: string[], bug: number, fix: string, why: string): Step => ({ kind: 'spot', prompt, tokens, bug, fix, why });
/** Odd one out: write the odd item FIRST; the app shuffles. */
export const odd = (prompt: string, items: string[], why: string): Step => ({ kind: 'odd', prompt, items, answer: 0, why });
/** Tap the bar in a chart that answers the question. */
export const chartpick = (prompt: string, title: string, data: [string, number][], answer: string, why: string, unit?: string): Step => ({
  kind: 'chartpick',
  prompt,
  title,
  data,
  answer,
  why,
  unit,
});

export const reflect = (prompt: string, sample: string): Step => ({ kind: 'reflect', prompt, sample });

export const rc = (front: string, options: string[]): Omit<ReviewCard, 'id'> => ({ front, options, answer: 0 });

export const L = (
  id: string,
  stage: number,
  title: string,
  minutes: number,
  steps: Step[],
  review: Omit<ReviewCard, 'id'>[],
): Lesson => ({ id, stage, title, minutes, steps, review: review.map((r, i) => ({ ...r, id: `${id}c${i + 1}` })) });

// Example shorthands
export const list = (items: string[], title?: string): Example => ({ kind: 'list', items, title });
export const fx = (formula: string, result: string, note?: string): Example => ({ kind: 'formula', formula, result, note });
export const code = (c: string, output?: string): Example => ({ kind: 'code', code: c, output });
export const both = (sheets: string, excel: string): Example => ({ kind: 'compare', sheets, excel });
export const rec = (title: string, fields: [string, string][]): Example => ({ kind: 'record', title, fields });
export const bar = (title: string, data: [string, number][], highlight?: string, unit?: string): Example => ({
  kind: 'chart',
  type: 'bar',
  title,
  data,
  highlight,
  unit,
});
export const line = (title: string, data: [string, number][], unit?: string): Example => ({
  kind: 'chart',
  type: 'line',
  title,
  data,
  unit,
});
export const tbl = (
  title: string,
  headers: string[],
  rows: (string | number)[][],
  opts?: { highlightRow?: number; highlightCol?: number; note?: string },
): Example => ({
  kind: 'table',
  title,
  headers,
  rows,
  ...opts,
});
