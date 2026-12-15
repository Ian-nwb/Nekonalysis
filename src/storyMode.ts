import { CatId, CatLook, catById } from './cats';
import { CITY_IDS, LOCATIONS, LocationId, STARTERS, locationById } from './content/storyWorld';
import { PoolId, STORY_QUESTIONS, StoryQ } from './content/storyQuestions';
import type { SceneId } from './content/storyScenes';
import type { AppState, StoryLocationState, StoryModeState } from './state';
import { FIXED_NPCS, Npc, randomNpc, rng } from './storyNpcs';

// Story Mode rules: which places are open, who's in the party, and what a visit looks like.
// Fully separate from lessons: no XP, streak, Bug Book or lesson stats.

export const EMPTY_STORY: StoryModeState = { started: false, locations: {}, scenesSeen: {}, powersUsed: 0, lilySaves: 0, v: 2 };
/** Story Mode on or off (Settings: off keeps the app just for learning). */
export const storiesOn = (s: AppState) => s.settings.stories ?? true;
export const story = (s: AppState): StoryModeState => ({ ...EMPTY_STORY, ...(s.storyMode ?? {}) });
export const EMPTY_LOC: StoryLocationState = { cleared: false, best: 0, wins: 0, plays: 0, losses: 0, introSeen: false, outroSeen: false, recent: [] };
export const loc = (s: AppState, id: LocationId): StoryLocationState => ({ ...EMPTY_LOC, ...(s.storyMode?.locations?.[id] ?? {}) });
export const isCleared = (s: AppState, id: LocationId) => !!s.storyMode?.locations?.[id]?.cleared;

export const citiesCleared = (s: AppState) => CITY_IDS.filter((id) => isCleared(s, id)).length;
/** Cats rescued: one per city place. */
export const rescuedCount = citiesCleared;
export const RESCUE_TOTAL = CITY_IDS.length;

export function locationOpen(s: AppState, id: LocationId) {
  if (s.unlockAll) return true;
  // one road: cleared places stay open, plus the first place not cleared yet
  // (a save that skipped a place in an older version just continues from the first gap)
  const i = LOCATIONS.findIndex((l) => l.id === id);
  const next = LOCATIONS.findIndex((l) => !isCleared(s, l.id));
  return isCleared(s, id) || i === next;
}
export function lockReason(id: LocationId) {
  const i = LOCATIONS.findIndex((l) => l.id === id);
  return i > 0 ? `Clear ${LOCATIONS[i - 1].name} first` : '';
}

/** Meng's travel party: her housemates, then everyone met at cleared places, in the order they joined. Never shrinks. */
export function partyOf(s: AppState): CatId[] {
  if (!story(s).started) return [];
  const order = LOCATIONS.filter((l) => isCleared(s, l.id)).sort((a, b) => (loc(s, a.id).clearedAt ?? '').localeCompare(loc(s, b.id).clearedAt ?? ''));
  const out: CatId[] = [...STARTERS];
  for (const l of order) for (const c of l.meets) if (!out.includes(c)) out.push(c);
  return out;
}

export const sceneSeen = (s: AppState, id: SceneId) => !!s.storyMode?.scenesSeen?.[id];

// ---------- a visit ----------
/** Who Meng duels: a crew NPC (look) or a story cat (cat). */
export type Opponent = { name: string; look?: CatLook; cat?: CatId; boss: boolean; phase?: 1 | 2 | 3; line?: string };
const fromNpc = (n: Npc, boss = false): Opponent => ({ name: n.name, look: n.look, boss });
export type Round = { q: StoryQ; opp: number };
export type Visit = { loc: LocationId; seed: number; opponents: Opponent[]; rounds: Round[] };

const CHUBBS_LINES: Record<1 | 2 | 3, string> = {
  1: 'My charts are PERFECT!',
  2: 'My numbers are HUGE!',
  3: "…My belly is huge. Okay. That one's true.",
};

/** Shuffle with a seeded generator. */
function shuffled<T>(a: T[], r: () => number) {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Pick n questions, preferring ones not seen recently. No repeats. */
function pick(pool: StoryQ[], n: number, recent: string[], r: () => number, avoid: Set<string>) {
  const fresh = shuffled(pool.filter((q) => !avoid.has(q.id) && !recent.includes(q.id)), r);
  const old = shuffled(pool.filter((q) => !avoid.has(q.id) && recent.includes(q.id)), r);
  const got = [...fresh, ...old].slice(0, n);
  got.forEach((q) => avoid.add(q.id));
  return got;
}

const cityPool = (): StoryQ[] => CITY_IDS.flatMap((id) => STORY_QUESTIONS[id as PoolId]);

/** Draw a fresh visit: 3 duels of 3 questions + 1 boss question (the finale: 3 + 3 + 1 + Chubbs in 3 phases). */
export function drawQuestions(s: AppState, id: LocationId, seed = Date.now()): Visit {
  const r = rng(seed);
  const place = locationById(id)!;
  const recent = loc(s, id).recent;
  const used = new Set<string>();
  const crew = (n: number, avoid: string[]) => randomNpc(Math.floor(r() * 2 ** 31) + n, avoid);
  const opponents: Opponent[] = [];
  const rounds: Round[] = [];

  if (id === 'ian') {
    const third = crew(3, []);
    opponents.push(fromNpc(FIXED_NPCS.Siopao), fromNpc(FIXED_NPCS.Bruno), fromNpc(third));
    const qs = pick(cityPool(), 7, recent, r, used);
    qs.forEach((q, i) => rounds.push({ q, opp: i < 3 ? 0 : i < 6 ? 1 : 2 }));
    for (const ph of [1, 2, 3] as const) {
      opponents.push({ name: 'Chubbs', cat: 'chubbs', boss: true, phase: ph, line: CHUBBS_LINES[ph] });
      const [q] = pick(STORY_QUESTIONS.chubbs.filter((x) => x.phase === ph), 1, recent, r, used);
      rounds.push({ q, opp: opponents.length - 1 });
    }
    return { loc: id, seed, opponents, rounds };
  }

  const pool = STORY_QUESTIONS[id as PoolId];
  const names: string[] = [];
  for (let i = 0; i < 3; i++) {
    const npc = crew(i, names);
    names.push(npc.name);
    opponents.push(fromNpc(npc));
  }
  const b = place.boss;
  opponents.push(b.kind === 'npc' ? fromNpc(FIXED_NPCS[b.name], true) : { name: catById(b.id).name, cat: b.id, boss: true });
  pick(pool, 10, recent, r, used).forEach((q, i) => rounds.push({ q, opp: Math.min(3, Math.floor(i / 3)) }));
  return { loc: id, seed, opponents, rounds };
}

/** Another question from the same pool, not used this visit (Yarn Tangle). */
export function swapQuestion(v: Visit, round: number): StoryQ | null {
  const used = new Set(v.rounds.map((x) => x.q.id));
  const cur = v.rounds[round].q;
  const pool = v.loc === 'ian' ? (cur.phase ? STORY_QUESTIONS.chubbs.filter((q) => q.phase === cur.phase) : cityPool()) : STORY_QUESTIONS[v.loc as PoolId];
  const left = pool.filter((q) => !used.has(q.id));
  return left.length ? left[Math.floor(Math.random() * left.length)] : null;
}

// ---------- party powers (each once per visit) ----------
export type BasePowerId = 'snack' | 'ask' | 'roll' | 'combo' | 'tangle' | 'night' | 'lap' | 'budge' | 'supply' | 'escape' | 'mystery' | 'catch' | 'roar' | 'lucky';
export type PowerId = BasePowerId | 'cushion' | 'sweet' | 'quiet' | 'scoutahead' | 'tabletalk' | 'stare' | 'rewind';
/** `like`: works exactly like that power (a second copy, so both can be used in one visit). */
export type Power = { id: PowerId; cats: CatId[]; name: string; effect: string; say: string; like?: BasePowerId };
export const POWERS: Power[] = [
  { id: 'snack', cats: ['orangina'], name: 'Snack Inspector', effect: 'Eats one wrong answer', say: 'Inspected. Not a snack. Gone.' },
  { id: 'ask', cats: ['tuxedo'], name: 'Polite Ask', effect: 'Shows a hint', say: 'Excuse me, may we have a hint?' },
  { id: 'roll', cats: ['whitey'], name: 'Belly Roll', effect: 'Your next wrong answer costs no heart', say: 'Belly up. Nothing can hurt us now.' },
  { id: 'combo', cats: ['renji', 'daro'], name: 'Brothers Combo', effect: 'Skip this question, it counts as right (not on bosses)', say: 'MEOW! (That means: we got this.)' },
  { id: 'tangle', cats: ['sushi', 'bella'], name: 'Yarn Tangle', effect: 'Swap this question for a new one', say: 'Oops, all yarn. New question!' },
  { id: 'night', cats: ['dost', 'intra'], name: 'Night Shift', effect: 'Eats two wrong answers', say: 'Night patrol. Two gone.' },
  { id: 'lap', cats: ['lori'], name: 'Warm Lap', effect: 'Heal 1 heart', say: 'Sit here a second. Better?' },
  { id: 'budge', cats: ['marble'], name: "Won't Budge", effect: 'Undo a wrong answer: heart back, try again', say: 'Not moving. Again.' },
  { id: 'supply', cats: ['dyno'], name: 'Supply Run', effect: 'Refills the last power you used', say: "Restocked. Don't waste it." },
  { id: 'escape', cats: ['lily'], name: 'Great Escape', effect: 'Always ready: the first time hearts would hit 0, you keep 1', say: 'Lily pulled you out!' },
  { id: 'mystery', cats: ['expen'], name: '???', effect: 'Something good happens', say: '…' },
  { id: 'lucky', cats: ['muning'], name: 'Lucky Paw', effect: 'Your next right answer heals 1 heart', say: 'I saw how this ends. You get it right.' },
  { id: 'catch', cats: ['tilapia'], name: 'Big Catch', effect: 'Heal to full hearts', say: 'Fresh fish for everyone!' },
  { id: 'cushion', cats: ['panda'], name: 'Big Cushion', effect: 'Your next wrong answer costs no heart', say: 'Land on me. I\'m soft.', like: 'roll' },
  { id: 'sweet', cats: ['pastilan'], name: 'Sweet Dreams', effect: 'Heal 1 heart', say: 'Curl up for a second. Better?', like: 'lap' },
  { id: 'quiet', cats: ['yellow'], name: 'Quiet Focus', effect: 'Your next right answer heals 1 heart', say: '…you know this one.', like: 'lucky' },
  { id: 'scoutahead', cats: ['scout'], name: 'Scout Ahead', effect: 'Shows a hint', say: 'I checked ahead. Look here.', like: 'ask' },
  { id: 'tabletalk', cats: ['mendiola'], name: 'Table Talk', effect: 'Eats one wrong answer', say: 'Overheard it: that one\'s wrong.', like: 'snack' },
  { id: 'stare', cats: ['bridge'], name: 'Tough Stare', effect: 'Beats this crew cat at once (not on bosses)', say: 'Nobody crosses. Move along.', like: 'roar' },
  { id: 'rewind', cats: ['tori'], name: 'Study Notes', effect: 'Undo a wrong answer: heart back, try again', say: 'Let me check my notes. Try again.', like: 'budge' },
  { id: 'roar', cats: ['chubbs'], name: 'Alpha Roar', effect: 'Beats this crew cat at once (not on bosses)', say: 'ROAR. …Sorry. Habit.' },
];
export const partyPowers = (party: CatId[]) => POWERS.filter((p) => p.cats.some((c) => party.includes(c)));

export const MAX_HEARTS = 3;

/** Treats for a visit: first clear +15, replay win +5 +1 per heart left, a try +1. */
export const visitTreats = (won: boolean, firstClear: boolean, hearts: number) => (!won ? 1 : firstClear ? 15 : 5 + hearts);
