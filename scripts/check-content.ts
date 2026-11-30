// Content checker: `npm run check`. Fails (exit 1) on any problem.
// - lesson & review-card ids unique, stages in order, one boss per stage with a reflect step + cheat sheet
// - no duplicate answer options
// - every spreadsheet step's reference formula evaluates (and uses its mustUse functions)
// - every SQL step's answer runs against the sandbox datasets (Node's built-in sqlite)
import { DatabaseSync } from 'node:sqlite';
import { LESSONS, STAGES, lessonsInStage } from '../src/content';
import { SHEETS } from '../src/content/cheatsheets';
import { GLOSSARY } from '../src/content/glossary';
import { STUDY_GUIDES } from '../src/content/studyguides';
import { DATASETS } from '../src/sql/datasets';
import { evalFormula, formatValue, functionsIn, gridFrom } from '../src/sheet/formula';
import { existsSync, readFileSync } from 'node:fs';
import { CATS } from '../src/cats';
import { STORIES } from '../src/content/stories';
import { STORY_QUESTIONS } from '../src/content/storyQuestions';
import { SCENES } from '../src/content/storyScenes';
import { LOCATIONS } from '../src/content/storyWorld';
import { FIXED_NPCS } from '../src/storyNpcs';

const problems: string[] = [];
const dup = (a: string[]) => a.filter((x, i) => a.indexOf(x) !== i);

const ids = LESSONS.map((l) => l.id);
const cards = LESSONS.flatMap((l) => l.review.map((c) => c.id));
if (dup(ids).length) problems.push(`duplicate lesson ids: ${dup(ids)}`);
if (dup(cards).length) problems.push(`duplicate card ids: ${dup(cards)}`);
if (!LESSONS.every((l, i) => i === 0 || LESSONS[i - 1].stage <= l.stage)) problems.push('lessons are not in stage order');

for (const s of STAGES) {
  const ls = lessonsInStage(s.n);
  const bosses = ls.filter((l) => /boss/i.test(l.title));
  if (!ls.length) problems.push(`stage ${s.n} has no lessons`);
  if (bosses.length !== 1) problems.push(`stage ${s.n} has ${bosses.length} boss lessons`);
  if (bosses[0] && !bosses[0].steps.some((st) => st.kind === 'reflect')) problems.push(`boss ${bosses[0].id} has no reflect step`);
  if (!SHEETS.find((x) => x.stage === s.n)) problems.push(`stage ${s.n} has no cheat sheet`);
  if (!STUDY_GUIDES.find((x) => x.stage === s.n)) problems.push(`stage ${s.n} has no study guide`);
}

const db = new DatabaseSync(':memory:');
for (const d of Object.values(DATASETS)) db.exec(d.sql);

let sheetCount = 0;
let sqlCount = 0;
for (const l of LESSONS) {
  l.steps.forEach((st, i) => {
    const where = `${l.id} step ${i + 1}`;
    if ((st.kind === 'choice' || st.kind === 'blank') && new Set(st.options).size !== st.options.length) problems.push(`${where}: duplicate options`);
    if ((st.kind === 'choice' || st.kind === 'blank') && !(st.answer >= 0 && st.answer < st.options.length)) problems.push(`${where}: answer out of range`);
    if (st.kind === 'match') {
      if (st.pairs.length < 3) problems.push(`${where}: match needs at least 3 pairs`);
      if (new Set(st.pairs.map((p) => p[0])).size !== st.pairs.length || new Set(st.pairs.map((p) => p[1])).size !== st.pairs.length) problems.push(`${where}: match labels must be unique`);
    }
    if (st.kind === 'build' && st.extras.some((e) => st.answer.includes(e))) problems.push(`${where}: build decoy repeats an answer tile`);
    if (st.kind === 'tf' && st.statements.length < 2) problems.push(`${where}: true/false needs 2+ statements`);
    if (st.kind === 'sort') {
      if (st.items.some(([, b]) => b < 0 || b >= st.buckets.length)) problems.push(`${where}: sort item points to a missing bucket`);
      if (new Set(st.items.map(([t]) => t)).size !== st.items.length) problems.push(`${where}: sort items must be unique`);
      if (st.buckets.some((_, bi) => !st.items.some(([, b]) => b === bi))) problems.push(`${where}: every sort bucket needs at least one item`);
    }
    if (st.kind === 'spot' && (st.bug < 0 || st.bug >= st.tokens.length || st.tokens[st.bug] === st.fix)) problems.push(`${where}: spot bug index/fix is wrong`);
    if (st.kind === 'odd' && (st.items.length < 3 || new Set(st.items).size !== st.items.length)) problems.push(`${where}: odd needs 3+ unique items`);
    if (st.kind === 'chartpick' && !st.data.some(([l]) => l === st.answer)) problems.push(`${where}: chartpick answer is not a bar`);
    if (st.kind === 'sheet') {
      sheetCount++;
      try {
        const v = evalFormula(st.formula, gridFrom(st.table));
        const used = functionsIn(st.formula);
        const missing = (st.mustUse ?? []).filter((m) => !used.includes(m.toUpperCase()));
        if (missing.length) problems.push(`${where}: reference formula doesn't use ${missing}`);
        if (process.argv.includes('-v')) console.log(`  ${where}: ${st.formula} → ${formatValue(v)}`);
      } catch (e) {
        problems.push(`${where}: formula ${st.formula} fails: ${(e as Error).message}`);
      }
    }
    if (st.kind === 'sql') {
      sqlCount++;
      try {
        const rows = db.prepare(st.answer).all();
        if (process.argv.includes('-v')) console.log(`  ${where}: ${rows.length} rows`);
      } catch (e) {
        problems.push(`${where}: SQL fails: ${(e as Error).message}`);
      }
    }
  });
  l.review.forEach((c) => {
    if (new Set(c.options).size !== c.options.length) problems.push(`card ${c.id}: duplicate options`);
  });
}

const termNames = GLOSSARY.map((t) => t.term.toLowerCase());
if (dup(termNames).length) problems.push(`duplicate glossary terms: ${dup(termNames)}`);
GLOSSARY.forEach((t) => {
  if (!STAGES.find((s) => s.n === t.stage)) problems.push(`glossary term ${t.term} has unknown stage ${t.stage}`);
});

// ---------- Story Mode ----------
{
  const catIds = new Set(CATS.map((c) => c.id as string));
  const locIds = new Set(LOCATIONS.map((l) => l.id as string));
  const ALLOWED = new Set(['choice', 'blank', 'tf', 'odd', 'chartpick', 'sort', 'match', 'order', 'build']);
  const qids: string[] = [];
  for (const [pool, qs] of Object.entries(STORY_QUESTIONS)) {
    const min = pool === 'chubbs' ? 6 : 15;
    if (qs.length < min) problems.push(`story pool ${pool}: ${qs.length} questions (needs ${min})`);
    if (pool !== 'chubbs' && !locIds.has(pool)) problems.push(`story pool ${pool} is not a location`);
    for (const q of qs) {
      qids.push(q.id);
      const st = q.step as any;
      if (!ALLOWED.has(st.kind)) problems.push(`${q.id}: kind ${st.kind} not allowed in Story Mode`);
      if (!q.hint) problems.push(`${q.id}: missing hint`);
      if ((st.kind === 'choice' || st.kind === 'blank') && !(st.answer >= 0 && st.answer < st.options.length)) problems.push(`${q.id}: bad answer index`);
      if ((st.kind === 'choice' || st.kind === 'blank') && new Set(st.options).size !== st.options.length) problems.push(`${q.id}: duplicate options`);
      if (st.kind === 'odd' && !(st.answer >= 0 && st.answer < st.items.length)) problems.push(`${q.id}: bad odd answer`);
      if (st.kind === 'sort' && st.items.some(([, b]: [string, number]) => b < 0 || b >= st.buckets.length)) problems.push(`${q.id}: sort bucket out of range`);
      if (st.kind === 'chartpick' && !st.data.some(([l]: [string, number]) => l === st.answer)) problems.push(`${q.id}: chartpick answer not in data`);
      if (st.kind === 'chartpick' && st.data.length > 6) problems.push(`${q.id}: more than 6 bars`);
      if (st.kind === 'match' && new Set(st.pairs.flat()).size !== st.pairs.length * 2) problems.push(`${q.id}: duplicate match labels`);
      if (st.kind === 'build' && st.extras.some((x: string) => st.answer.includes(x))) problems.push(`${q.id}: a decoy tile is also in the answer`);
    }
  }
  for (const ph of [1, 2, 3]) if (STORY_QUESTIONS.chubbs.filter((q) => q.phase === ph).length < 2) problems.push(`chubbs pool: fewer than 2 questions in phase ${ph}`);
  if (dup(qids).length) problems.push(`duplicate story question ids: ${dup(qids)}`);
  for (const l of LOCATIONS) if (l.id !== 'ian' && !(STORY_QUESTIONS as any)[l.id]) problems.push(`location ${l.id} has no question pool`);

  // locations, bosses, meets
  const met: string[] = [];
  for (const l of LOCATIONS) {
    if (l.boss.kind === 'cat' && !catIds.has(l.boss.id)) problems.push(`${l.id}: boss ${l.boss.id} is not a cat`);
    if (l.boss.kind === 'npc' && !FIXED_NPCS[l.boss.name]) problems.push(`${l.id}: boss ${l.boss.name} is not a fixed NPC`);
    for (const c of l.meets) {
      if (!catIds.has(c)) problems.push(`${l.id}: meets unknown cat ${c}`);
      met.push(c);
    }
  }
  if (dup(met).length) problems.push(`cats met in more than one place: ${dup(met)}`);

  // scenes
  const need = ['prologue', 'tilapiaReveal', 'ending', 'trisha-outro', ...LOCATIONS.filter((l) => l.id !== 'trisha' && l.id !== 'ian').flatMap((l) => [`${l.id}-intro`, `${l.id}-outro`]), 'ian-intro'];
  for (const id of need) if (!(SCENES as any)[id]?.length) problems.push(`missing story scene ${id}`);
  for (const [id, pages] of Object.entries(SCENES))
    pages.forEach((pg, i) => {
      if (pg.npc && !FIXED_NPCS[pg.npc]) problems.push(`scene ${id} page ${i + 1}: unknown NPC ${pg.npc}`);
      for (const c of pg.cats) if (!catIds.has(c)) problems.push(`scene ${id} page ${i + 1}: unknown cat ${c}`);
      if (pg.cats.some((c) => c === 'mengv1' || c === 'octocat')) problems.push(`scene ${id}: secret cats stay out of Story Mode`);
      if (!pg.npc && !pg.cats.length) problems.push(`scene ${id} page ${i + 1}: no cat or NPC`);
    });

  // cats: alt unlocks, Marble and Dyno with tales
  for (const c of CATS) if (c.alt && !/Story Mode/.test(c.alt.label)) problems.push(`${c.id}: alt label should name Story Mode`);
  for (const id of ['marble', 'dyno']) {
    if (!catIds.has(id)) problems.push(`missing cat ${id}`);
    if (!STORIES.some((st) => st.kind === 'tale' && st.cat === id)) problems.push(`missing tale for ${id}`);
  }

  // music files
  const music = readFileSync(new URL('../src/music.ts', import.meta.url), 'utf8');
  for (const m of music.matchAll(/require\('\.\.\/(assets\/music\/[a-z]+\.mp3)'\)/g))
    if (!existsSync(new URL(`../${m[1]}`, import.meta.url))) problems.push(`missing music file ${m[1]}`);
  console.log(`Story Mode: ${Object.values(STORY_QUESTIONS).reduce((n, q) => n + q.length, 0)} questions, ${Object.keys(SCENES).length} scenes, ${LOCATIONS.length} places`);
}

console.log(`${GLOSSARY.length} glossary terms · ${LESSONS.length} lessons · ${STAGES.length} stages · ${sheetCount} formula steps · ${sqlCount} SQL steps`);
for (const s of STAGES) console.log(`  ${s.n} ${s.title}: ${lessonsInStage(s.n).length}`);
if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n- ` + problems.join('\n- '));
  process.exit(1);
}
console.log('All content checks passed.');
