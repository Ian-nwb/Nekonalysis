import { LESSONS } from './content';
import { LOCATIONS } from './content/storyWorld';
import type { AppState } from './state';
import { loc, story } from './storyMode';

/** Cheat mode: every lesson, boss and Story Mode place is cleared. What she really did is kept, so it can come back. */
export function clearAll(s: AppState): AppState {
  if (s.beforeClear) return s;
  const day = new Date().toISOString();
  return {
    ...s,
    beforeClear: { completed: s.completed, storyMode: s.storyMode ?? null },
    completed: [...s.completed, ...LESSONS.map((l) => l.id).filter((id) => !s.completed.includes(id))],
    storyMode: {
      ...story(s),
      started: true,
      locations: Object.fromEntries(LOCATIONS.map((l) => {
        const was = loc(s, l.id);
        return [l.id, was.cleared ? was : { ...was, cleared: true, clearedAt: day, best: 3 as const, wins: 1, plays: was.plays + 1, introSeen: true, outroSeen: true }];
      })),
    },
  };
}
export function undoClearAll(s: AppState): AppState {
  if (!s.beforeClear) return s;
  const { completed, storyMode } = s.beforeClear;
  return { ...s, completed, storyMode: storyMode ?? undefined, beforeClear: undefined };
}
