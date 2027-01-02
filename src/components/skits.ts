import { useCallback, useEffect, useRef, useState } from 'react';
import type { PoseName } from '../art/poses';
import type { Trick } from './anim';
import type { IconName } from './Icon';
import type { Mood } from './Mascot';

// Little scenes a cat plays by itself: washing, yawning and stretching, chasing its own tail. Each one is a row of
// moments. Classic cats have no poses, so every moment also has a mood that says the same thing.

export type Moment = { ms: number; mood?: Mood; pose?: PoseName; trick?: Trick; yawn?: boolean; blink?: boolean; look?: { x: number; y: number }; /** these float up from the cat */ puff?: IconName };
const lick: Moment[] = [
  { ms: 420, mood: 'purr', pose: 'wave' },
  { ms: 260, mood: 'purr', pose: 'sit' },
];
const box: Moment[] = [
  { ms: 260, mood: 'scratch', pose: 'reach' },
  { ms: 200, mood: 'happy', pose: 'sit', look: { x: -1, y: -0.4 } },
];
const SCENES = {
  wash: [...lick, ...lick, ...lick, { ms: 700, blink: true }],
  yawn: [{ ms: 1200, mood: 'drowsy', pose: 'loaf', yawn: true }, { ms: 1400, mood: 'happy', pose: 'stretch', trick: 'stretch' }, { ms: 600, trick: 'shake' }],
  tail: [{ ms: 500, look: { x: 1, y: 0.8 } }, { ms: 1500, mood: 'cheer', pose: 'walk', trick: 'twirl' }, { ms: 1500, mood: 'dizzy', trick: 'sway' }],
  sneeze: [{ ms: 420, blink: true, look: { x: 0, y: -1 } }, { ms: 380, look: { x: 0, y: -1 }, mood: 'hungry' }, { ms: 700, mood: 'dizzy', trick: 'sneeze' }, { ms: 800, blink: false, look: { x: -1, y: 0 } }],
  roll: [{ ms: 400, mood: 'purr', pose: 'loaf' }, { ms: 1100, mood: 'happy', pose: 'belly', trick: 'roll' }, { ms: 1700, mood: 'love', pose: 'belly', trick: 'wiggle', puff: 'heart' }, { ms: 500, trick: 'hop' }],
  hunt: [{ ms: 900, mood: 'happy', pose: 'stretch', trick: 'bow', look: { x: -1, y: 0.4 } }, { ms: 700, mood: 'happy', pose: 'stretch', trick: 'wiggle', look: { x: -1, y: 0.4 } }, { ms: 800, mood: 'cheer', pose: 'reach', trick: 'pounce', puff: 'star' }],
  doze: [{ ms: 1300, mood: 'drowsy' }, { ms: 2600, mood: 'sleep' }, { ms: 700, mood: 'hungry', pose: 'sit', trick: 'boing' }, { ms: 700, look: { x: 1, y: 0 } }, { ms: 700, look: { x: -1, y: 0 } }],
  sing: [{ ms: 1300, mood: 'wave', trick: 'sway', puff: 'music' }, { ms: 1300, mood: 'cheer', trick: 'sway', puff: 'music' }, { ms: 800, mood: 'love', trick: 'squash' }],
  look: [{ ms: 650, look: { x: -1, y: 0 } }, { ms: 650, look: { x: 1, y: 0 } }, { ms: 650, look: { x: 0, y: -1 } }, { ms: 600, trick: 'hop' }],
  box: [...box, ...box, ...box, { ms: 800, mood: 'cheer', trick: 'boing', puff: 'star' }],
  knead: [{ ms: 2200, mood: 'purr', trick: 'sway', puff: 'heart' }, { ms: 800, mood: 'purr', trick: 'squash' }],
} satisfies Record<string, Moment[]>;
export type Skit = keyof typeof SCENES;
export const SKITS = Object.keys(SCENES) as Skit[];
export const skitMs = (s: Skit) => (SCENES[s] as Moment[]).reduce((n, m) => n + m.ms, 0);
export const anySkit = () => SKITS[Math.floor(Math.random() * SKITS.length)];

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
