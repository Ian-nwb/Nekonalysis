import type { CatId } from './cats';
import type { IconName } from './components/Icon';
import type { Mood } from './components/Mascot';

// What cats do with each other in the Open World. One cat walks over to another one, and then both act it out:
// a few beats, each with a mood and a little bubble over the head.

export type Bubble = { icon?: IconName; text?: string };
export type Beat = { a: Mood; b: Mood; bubbleA?: Bubble; bubbleB?: Bubble; ms: number; hop?: 'a' | 'b' | 'both' };
export type Meeting = { id: string; /** {a} and {b} are their names */ say: string; beats: Beat[]; /** b runs away first, and a runs after */ chase?: boolean };

const HEART: Bubble = { icon: 'heart' };
const NOTE: Bubble = { icon: 'music' };
const Z: Bubble = { icon: 'moon' };
const FISH: Bubble = { icon: 'fish' };
const t = (text: string): Bubble => ({ text });

export const MEETINGS: Meeting[] = [
  { id: 'boop', say: '{a} and {b} say hello, nose to nose.', beats: [{ a: 'happy', b: 'happy', ms: 900 }, { a: 'love', b: 'love', bubbleA: HEART, bubbleB: HEART, ms: 2400, hop: 'both' }] },
  { id: 'chat', say: '{a} tells {b} something very important.', beats: [{ a: 'wave', b: 'think', bubbleA: t('Mrrp?'), ms: 1700 }, { a: 'think', b: 'wave', bubbleB: t('Meow!'), ms: 1700, hop: 'b' }, { a: 'cheer', b: 'cheer', bubbleA: t('Mew!'), ms: 1500, hop: 'both' }] },
  { id: 'groom', say: '{a} washes {b} behind the ears.', beats: [{ a: 'purr', b: 'purr', bubbleB: t('Prrr'), ms: 2600 }, { a: 'happy', b: 'love', bubbleB: HEART, ms: 1700 }] },
  { id: 'nap', say: '{a} and {b} take a nap together.', beats: [{ a: 'drowsy', b: 'drowsy', bubbleA: t('*yawn*'), ms: 1500 }, { a: 'sleep', b: 'sleep', bubbleA: Z, bubbleB: Z, ms: 5200 }, { a: 'happy', b: 'happy', ms: 900 }] },
  { id: 'dance', say: '{a} dances, and {b} joins in.', beats: [{ a: 'cheer', b: 'happy', bubbleA: NOTE, ms: 1100, hop: 'a' }, { a: 'cheer', b: 'cheer', bubbleB: NOTE, ms: 1100, hop: 'b' }, { a: 'cheer', b: 'cheer', bubbleA: NOTE, bubbleB: NOTE, ms: 1500, hop: 'both' }] },
  { id: 'chase', say: '{a} chases {b} across the room!', chase: true, beats: [{ a: 'cheer', b: 'cheer', bubbleA: t('Got you!'), ms: 1700, hop: 'both' }, { a: 'purr', b: 'love', bubbleB: HEART, ms: 1300 }] },
  { id: 'snack', say: '{a} shares a snack with {b}.', beats: [{ a: 'eat', b: 'hungry', bubbleB: FISH, ms: 1500 }, { a: 'eat', b: 'eat', bubbleA: FISH, bubbleB: FISH, ms: 2000 }, { a: 'happy', b: 'love', bubbleB: HEART, ms: 1300 }] },
  { id: 'argue', say: '{a} and {b} both want the same spot. Then they share it.', beats: [{ a: 'angry', b: 'angry', bubbleA: t('Mine!'), ms: 1300 }, { a: 'angry', b: 'angry', bubbleB: t('No, mine!'), ms: 1300, hop: 'b' }, { a: 'think', b: 'think', bubbleA: t('…'), ms: 1200 }, { a: 'purr', b: 'purr', bubbleA: HEART, ms: 2000 }] },
  { id: 'trick', say: '{a} teaches {b} a trick.', beats: [{ a: 'cheer', b: 'think', bubbleA: t('Watch!'), ms: 1300, hop: 'a' }, { a: 'think', b: 'dizzy', bubbleB: t('Oops'), ms: 1500 }, { a: 'cheer', b: 'cheer', bubbleB: t('Ta-da!'), ms: 1700, hop: 'both' }] },
];

/** Cats who have something of their own together. */
const PAIRS: { who: [CatId, CatId]; m: Meeting }[] = [
  { who: ['motmot', 'tori'], m: { id: 'mt', say: 'Motmot kept a warm spot for Tori. She pretends to be surprised.', beats: [{ a: 'love', b: 'think', bubbleA: HEART, ms: 1500 }, { a: 'purr', b: 'love', bubbleB: HEART, ms: 1700 }, { a: 'purr', b: 'purr', bubbleA: HEART, bubbleB: HEART, ms: 2600 }] } },
  { who: ['meng', 'mengv1'], m: { id: 'mm', say: 'Meng meets the very first drawing of Meng. Both wave at the same time.', beats: [{ a: 'wave', b: 'wave', bubbleA: t('Me?'), bubbleB: t('Me!'), ms: 1900, hop: 'both' }, { a: 'cheer', b: 'cheer', bubbleA: HEART, ms: 1700 }] } },
  { who: ['gitcat', 'octocat'], m: { id: 'go', say: 'Gitcat saves the moment. Eight paws clap.', beats: [{ a: 'think', b: 'happy', bubbleA: { icon: 'save' }, ms: 1500 }, { a: 'happy', b: 'cheer', bubbleB: t('clap clap'), ms: 1900, hop: 'b' }] } },
  { who: ['meng', 'tori'], m: { id: 'mto', say: 'Meng shows Tori a chart. It is a chart of naps.', beats: [{ a: 'cheer', b: 'think', bubbleA: { icon: 'chart' }, ms: 1700 }, { a: 'happy', b: 'love', bubbleB: t('I love it'), ms: 1900 }] } },
];

/** What happens when these two meet. */
export function meetingFor(a: CatId, b: CatId, pick = Math.random()): Meeting {
  const own = PAIRS.find((p) => p.who.includes(a) && p.who.includes(b));
  if (own && pick < 0.6) return own.who[0] === a ? own.m : { ...own.m, beats: own.m.beats.map((x) => ({ ...x, a: x.b, b: x.a, bubbleA: x.bubbleB, bubbleB: x.bubbleA, hop: x.hop === 'a' ? 'b' : x.hop === 'b' ? 'a' : x.hop })) };
  return MEETINGS[Math.floor(((pick * 7919) % 1) * MEETINGS.length)];
}
