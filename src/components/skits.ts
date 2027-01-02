import { useCallback, useEffect, useRef, useState } from 'react';
import type { Nod } from '../art/LiveCat';
import type { PoseName } from '../art/poses';
import type { Trick } from './anim';
import type { IconName } from './Icon';
import type { Mood } from './Mascot';

// Little scenes a cat plays by itself: washing, yawning and stretching, chasing its own tail. Each one is a row of
// moments. Classic cats have no poses, so every moment also has a mood that says the same thing.

export type Moment = { ms: number; mood?: Mood; pose?: PoseName; flip?: boolean; walk?: boolean; nod?: Nod; trick?: Trick; yawn?: boolean; blink?: boolean; look?: { x: number; y: number }; /** these float up from the cat */ puff?: IconName };
/** Once around, drawn from every side: left, front, right, back. */
const around: Moment[] = [
  { ms: 170, mood: 'cheer', pose: 'walk' },
  { ms: 150, mood: 'cheer', pose: 'sit' },
  { ms: 170, mood: 'cheer', pose: 'step', flip: true },
  { ms: 170, mood: 'cheer', pose: 'back' },
];
const box: Moment[] = [
  { ms: 300, mood: 'happy', pose: 'reach', look: { x: -1, y: -0.4 } },
  { ms: 260, mood: 'happy', pose: 'sit', look: { x: -1, y: -0.4 } },
];
const SCENES = {
  wash: [{ ms: 1900, mood: 'purr', pose: 'wash', nod: 'lick' }, { ms: 420, blink: true }, { ms: 1500, mood: 'purr', pose: 'wash', nod: 'lick' }, { ms: 600 }],
  washRight: [{ ms: 2200, mood: 'purr', pose: 'wash', flip: true, nod: 'lick' }, { ms: 700, blink: true }],
  yawn: [{ ms: 1300, mood: 'drowsy', pose: 'loaf', yawn: true }, { ms: 1700, mood: 'happy', pose: 'stretch' }, { ms: 500 }],
  tail: [{ ms: 600, look: { x: 1, y: 0.8 } }, ...around, ...around, ...around, { ms: 1300, mood: 'dizzy' }],
  sneeze: [{ ms: 420, blink: true, look: { x: 0, y: -1 } }, { ms: 420, look: { x: 0, y: -1 }, mood: 'hungry' }, { ms: 700, mood: 'dizzy', trick: 'sneeze' }, { ms: 800, look: { x: -1, y: 0 } }],
  belly: [{ ms: 600, mood: 'purr', pose: 'loaf' }, { ms: 2600, mood: 'love', pose: 'belly', nod: 'tilt', puff: 'heart' }, { ms: 700, mood: 'purr', pose: 'loaf' }],
  hunt: [{ ms: 900, mood: 'happy', pose: 'sniff', nod: 'sniff' }, { ms: 1000, mood: 'happy', pose: 'stretch', look: { x: -1, y: 0.4 } }, { ms: 800, mood: 'cheer', pose: 'reach', trick: 'pounce', puff: 'star' }, { ms: 500 }],
  sniff: [{ ms: 1400, mood: 'happy', pose: 'sniff', nod: 'sniff' }, { ms: 260, mood: 'happy', pose: 'step' }, { ms: 1300, mood: 'happy', pose: 'sniff', flip: true, nod: 'sniff' }, { ms: 1200, mood: 'think' }],
  away: [{ ms: 160, pose: 'step' }, { ms: 2600, mood: 'happy', pose: 'back' }, { ms: 160, pose: 'step', flip: true }, { ms: 900, look: { x: 0, y: 0 }, nod: 'tilt' }],
  doze: [{ ms: 2200, mood: 'drowsy', nod: 'nod' }, { ms: 3000, mood: 'sleep' }, { ms: 800, mood: 'hungry', pose: 'sit' }, { ms: 700, look: { x: 1, y: 0 } }, { ms: 700, look: { x: -1, y: 0 } }],
  sing: [{ ms: 1500, mood: 'wave', nod: 'tilt', puff: 'music' }, { ms: 1500, mood: 'encourage', nod: 'tilt', puff: 'music' }, { ms: 800, mood: 'love' }],
  look: [{ ms: 800, look: { x: -1, y: 0 } }, { ms: 800, look: { x: 1, y: 0 } }, { ms: 700, look: { x: 0, y: -1 } }, { ms: 500, blink: true }],
  curious: [{ ms: 1800, mood: 'think', nod: 'tilt' }, { ms: 700, mood: 'happy', pose: 'sit', look: { x: 1, y: 0 } }, { ms: 900, mood: 'encourage' }],
  box: [...box, ...box, ...box, { ms: 800, mood: 'cheer', puff: 'star' }],
  agree: [{ ms: 1500, mood: 'encourage', nod: 'nod' }, { ms: 700 }],
  knead: [{ ms: 2600, mood: 'purr', nod: 'nod', puff: 'heart' }, { ms: 700, mood: 'happy' }],
} satisfies Record<string, Moment[]>;
export type Skit = keyof typeof SCENES;
export const SKITS = Object.keys(SCENES) as Skit[];
export const skitMs = (s: Skit) => (SCENES[s] as Moment[]).reduce((n, m) => n + m.ms, 0);
/** Washing, looking and sniffing come up often; running in circles now and then. */
const OFTEN: Skit[] = [...SKITS.filter((s) => s !== 'tail'), ...SKITS.filter((s) => s !== 'tail'), 'wash', 'look', 'sniff', 'tail'];
export const anySkit = () => OFTEN[Math.floor(Math.random() * OFTEN.length)];

/** The moment a cat is in right now, or null. `ok` false (it walks, eats, or has a mood of its own) ends the scene. */
export function useSkit(ok: boolean, trick: (t: Trick) => void, ask?: { name: Skit; k: number } | null) {
  const [now, setNow] = useState<Moment | null>(null);
  const [n, setN] = useState(0); // a new number for every moment
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const start = useCallback(
    (name: Skit) => {
      clearTimeout(timer.current);
      const row: Moment[] = SCENES[name];
      const go = (i: number) => {
        setNow(row[i] ?? null);
        if (!row[i]) return;
        setN((x) => x + 1);
        const t = row[i].trick;
        if (t) trick(t);
        timer.current = setTimeout(() => go(i + 1), row[i].ms);
      };
      go(0);
    },
    [trick],
  );
  useEffect(() => {
    if (ok) return;
    clearTimeout(timer.current);
    setNow(null);
  }, [ok]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (ask && ok) start(ask.name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ask]);
  return { now: ok ? now : null, n, start };
}

/** Turning to the other side: a walking cat shows her front on the way, a sitting one gets up and takes a step. */
export function useTurn(want: boolean, walking: boolean, on: boolean): { flip: boolean; via: PoseName | null } {
  const [flip, setFlip] = useState(want);
  const [via, setVia] = useState<PoseName | null>(null);
  useEffect(() => {
    if (want === flip) return;
    if (!on) return setFlip(want);
    setVia(walking ? 'sit' : 'step');
    const t = setTimeout(() => setFlip(want), 130);
    return () => clearTimeout(t);
  }, [want, flip, on, walking]);
  // one more short look at the new side before she is done
  useEffect(() => {
    if (!via || want !== flip) return;
    const t = setTimeout(() => setVia(null), walking ? 0 : 130);
    return () => clearTimeout(t);
  }, [via, want, flip, walking]);
  return { flip, via };
}
