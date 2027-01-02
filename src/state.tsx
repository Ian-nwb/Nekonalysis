import type { CatId } from './cats';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { LocationId } from './content/storyWorld';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Appearance, useColorScheme } from 'react-native';
import type { Outfit } from './art/Cat';
import { Graphics, Palette, paletteFor, ThemeName } from './theme';

export type Settings = {
  theme: ThemeName | 'system';
  /** how the cats, rooms and places are drawn */
  graphics: Graphics;
  name: string;
  dailyGoal: number; // new lessons per day
  mastery: 'gentle' | 'standard';
  notifications: boolean;
  secondReminder: boolean;
  secondHour: number;
  streakSaver: boolean;
  daysOff: number[]; // 0 = Sunday … 6 = Saturday
  meows: boolean;
  animations: boolean;
  haptics: boolean;
  boldOutlines: boolean;
  music: boolean;
  musicTrack: string;
  musicVolume: number;
  textScale: number;
  /** which cat is shown (see src/cats.ts) */
  cat: string;
  autoRead: boolean;
  speechRate: number;
  reminderHour: number;
  reminderMinute: number;
  voiceId: string; // 'auto' = male voice if available, 'auto-female', or a voice id
  speechPitch: number; // voice tone: 0.85 lower, 1 normal, 1.15 higher
  stories: boolean; // Story Mode on or off (off = just learning)
  storyMusic: boolean; // adventure and battle music in Story Mode
  storyView?: 'map' | 'list'; // Story Mode world: map or list (default: list at big text sizes)
  floatingListen: boolean; // a round Listen button that floats on every screen
  /** Vision assisted mode: the same app, easier to read (see PLAN.md). Off unless somebody turns it on. */
  visionAssist?: boolean;
  listenPos?: { side: 'left' | 'right'; y: number }; // where she dragged it (y = fraction of screen height)
  sounds: boolean;
  /** what happens after answering a question right: scroll to Continue or auto-advance */
  afterRightAnswer: 'scroll' | 'advance';
};

/** A question she got wrong, kept in the Bug Book and resurfaced ~a week later. */
export type Bug = { lessonId: string; step: number; day: string; due: string; misses: number };

/** Meng's corner: treats earned by learning, spent on food and toys. Never punishing. */
export type Pet = {
  treats: number;
  fullness: number;
  happiness: number;
  day: string;
  fedTotal: number;
  /** food in Meng's pantry: item id → count */
  inventory: Record<string, number>;
  /** times the Old notes / Paper bag toys were played (for achievements) */
  notesPlayed?: number;
  bagPlayed?: number;
  /** toys Meng owns (reusable) */
  toys: string[];
  /** clothes and room things she owns (see src/dressup.ts) */
  owned?: string[];
  /** what each cat is wearing: cat id → outfit */
  wear?: Record<string, Outfit | null>;
  /** how the rooms are decorated */
  decor?: Partial<Record<'wall' | 'rug' | 'corner' | 'lights', string>>;
  /** friendship points: cat id → points, they only ever go up */
  friends?: Record<string, number>;
  /** tricks: trick id → times practiced */
  tricks?: Record<string, number>;
  /** best results in the cat room games */
  best?: Record<string, number>;
  /** the last day someone had a bath: cat id → day (clean cats sparkle until midnight) */
  bath?: Record<string, string>;
  /** old: the Open World had other places once. Only read to give her treats back */
  openWorldBg?: string;
};

export type AppState = {
  onboarded: boolean;
  xp: number;
  streak: number;
  bestStreak: number;
  lastDoneDay: string | null;
  daysDone: string[];
  freezes: number;
  freezeWeek: string;
  completed: string[];
  newToday: { day: string; count: number };
  reviews: Record<string, { box: number; due: string }>;
  bugs: Record<string, Bug>;
  hintsSeen: string[];
  reflections: Record<string, string>;
  /** Accuracy per lesson (lesson questions + its review cards), for adaptive review. */
  stats: Record<string, { seen: number; right: number }>;
  pet: Pet;
  settings: Settings;
  /** opened the project page from Settings (unlocks a secret cat) */
  visitedRepo?: boolean;
  /** opened "What's new", where Gitcat hides between the versions */
  readNews?: boolean;
  /** secret code mode: every cat, lesson, cheat sheet, story and place is open (progress itself is untouched) */
  unlockAll?: boolean;
  /** cats she got under older rules: they never lock again */
  keptCats?: CatId[];
  /** "Clear all" in cheat mode was used: her real progress, to go back to */
  beforeClear?: { completed: string[]; storyMode: StoryModeState | null };
  /** she picked a look for the app (Normal, Realistic or Classic); asked once */
  pickedLook?: boolean;
  /** Story Mode ("The Great Cat Rescue"): separate from lessons, streaks and XP */
  storyMode?: StoryModeState;
};

export type StoryLocationState = {
  cleared: boolean;
  clearedAt?: string;
  /** best hearts left on a win (1–3) */
  best: 0 | 1 | 2 | 3;
  wins: number;
  plays: number;
  losses: number;
  introSeen: boolean;
  outroSeen: boolean;
  /** last question ids seen here, newest last (max 10) */
  recent: string[];
};
export type StoryModeState = {
  started: boolean;
  locations: Partial<Record<LocationId, StoryLocationState>>;
  /** every Story Mode scene seen (prologue, intros, outros, reveal, ending), for replays */
  scenesSeen: Record<string, boolean>;
  powersUsed: number;
  lilySaves: number;
  /** script version: 3 = the story from Monday to Sunday (older saves keep every cleared place) */
  v?: number;
  /** the story was rewritten while she was in the middle of it: the map offers to read it from the start */
  rewritten?: boolean;
};

export const defaultState: AppState = {
  onboarded: false,
  xp: 0,
  streak: 0,
  bestStreak: 0,
  lastDoneDay: null,
  daysDone: [],
  freezes: 1,
  freezeWeek: '',
  completed: [],
  newToday: { day: '', count: 0 },
  reviews: {},
  bugs: {},
  hintsSeen: [],
  reflections: {},
  stats: {},
  pet: { treats: 3, fullness: 60, happiness: 60, day: '', fedTotal: 0, inventory: { kibble: 2, fish: 1 }, toys: [] },
  settings: {
    theme: 'dark',
    graphics: 'normal',
    name: '', // she is asked for it at the start; until then nobody is called anything
    dailyGoal: 2,
    mastery: 'standard',
    notifications: true,
    secondReminder: false,
    secondHour: 12,
    streakSaver: true,
    daysOff: [],
    meows: true,
    animations: true,
    haptics: true,
    boldOutlines: false,
    music: true,
    musicTrack: 'cozy',
    musicVolume: 0.25,
    textScale: 1,
    cat: 'meng',
    autoRead: false,
    speechRate: 0.95,
    reminderHour: 19,
    reminderMinute: 0,
    voiceId: 'auto',
    speechPitch: 1,
    floatingListen: true,
    stories: true,
    storyMusic: true,
    sounds: true,
    afterRightAnswer: 'scroll',
  },
};

const KEY = 'tori.state.v1';

type Ctx = {
  state: AppState;
  ready: boolean;
  setState: (fn: (s: AppState) => AppState) => void;
  colors: Palette;
};

const AppCtx = createContext<Ctx | null>(null);

/** How wide the words may be here, in points: the page sets it, and a card inside makes it smaller. */
export const RoomContext = createContext(320);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, set] = useState<AppState>(defaultState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        try {
          const saved = JSON.parse(raw);
          set(refundPlaces(migrateStory({ ...defaultState, ...saved, pet: { ...defaultState.pet, ...saved.pet }, settings: { ...defaultState.settings, ...saved.settings } })));
        } catch {}
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state, ready]);

  const scheme = useColorScheme();
  const setState = useCallback((fn: (s: AppState) => AppState) => set(fn), []);

  return (
    <AppCtx.Provider value={{ state, ready, setState, colors: paletteFor(state.settings.graphics, resolveTheme(state.settings.theme, scheme), state.settings.visionAssist) }}>
      {children}
    </AppCtx.Provider>
  );
}

/**
 * The story was rewritten (v3). Cleared places, wins and the party stay. Old places don't play their new scenes
 * by themselves: she can read them in Meng's notebook. The place she is at now starts with its new intro.
 */
const OLD_PLACES: Record<string, number> = { 'owbg:lakeshore': 4, 'owbg:ayalatriangle': 4, 'owbg:moa': 5, 'owbg:arroceros': 5, 'owbg:museum': 6, 'owbg:trinoma_night': 6 };
/** The Open World is only the living room now. Whoever bought another place gets the treats back. */
function refundPlaces(s: AppState): AppState {
  const owned = s.pet.owned ?? [];
  const back = owned.reduce((n, k) => n + (OLD_PLACES[k] ?? 0), 0);
  if (!back && !s.pet.openWorldBg) return s;
  const { openWorldBg: _gone, ...pet } = s.pet;
  return { ...s, pet: { ...pet, treats: s.pet.treats + back, owned: owned.filter((k) => !(k in OLD_PLACES)) } };
}
function migrateStory(s: AppState): AppState {
  let sm = s.storyMode;
  if (!sm || (sm.v ?? 1) >= 4) return s;
  if ((sm.v ?? 1) < 3) {
    const locations = Object.fromEntries(Object.entries(sm.locations ?? {}).map(([id, l]) => [id, { ...l!, introSeen: !!l!.cleared, outroSeen: !!l!.cleared }]));
    sm = { ...sm, v: 3, scenesSeen: {}, locations, rewritten: Object.values(locations).some((l) => l.cleared) };
  }
  // v4: Lakeshore is the extra map after the ending now, with a new story, so it waits to be played again.
  // Whoever had Tori or Motmot keeps them.
  const { lakeshore, ...rest } = sm.locations ?? {};
  const kept = new Set(s.keptCats ?? []);
  if (lakeshore?.cleared) kept.add('tori');
  if (rest.museum?.cleared) kept.add('motmot');
  const { ['lakeshore-intro']: _a, ['lakeshore-outro']: _b, ...scenesSeen } = sm.scenesSeen ?? {};
  return { ...s, keptCats: [...kept], storyMode: { ...sm, v: 4, scenesSeen, locations: rest } };
}

/** "Good morning, Ana", or just "Good morning" when there is no name. */
export const withName = (hello: string, name?: string) => (name?.trim() ? `${hello}, ${name.trim()}` : hello);

export function resolveTheme(t: Settings['theme'], scheme?: string | null): ThemeName {
  if (t !== 'system') return t;
  return (scheme ?? Appearance.getColorScheme()) === 'light' ? 'light' : 'dark';
}

/** Shows its children in one of the looks, whatever the setting says (the pictures you choose from). */
export function InLook({ look, children }: { look: Graphics; children: React.ReactNode }) {
  const c = useApp();
  const scheme = useColorScheme();
  const theme = resolveTheme(c.state.settings.theme, scheme);
  const value = useMemo(() => ({ ...c, colors: paletteFor(look, theme) }), [c, look, theme]);
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

/** The drawn look's extras (Normal and Realistic), or undefined in Classic. */
export const useSkin = () => useContext(AppCtx)?.colors.skin;

export function useApp() {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp outside AppProvider');
  return c;
}
