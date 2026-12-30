import * as Speech from 'expo-speech';
import { duckMusic } from './music';

// Listen mode voice. Settings: 'auto' (a male voice if the phone has one), 'auto-female',
// 'cat:<id>' (one of the cat voices below), or a specific voice id. Google TTS voice ids carry a short code that tells male from female
// (e.g. "en-us-x-iom-local" is male, "en-us-x-sfg-local" is female).
const MALE_HINTS = ['iom', 'iol', 'tpd', 'gbd', 'gbb', 'rjs', 'aub', 'aud', 'end', 'male'];
const FEMALE_HINTS = ['sfg', 'tpf', 'iob', 'tpc', 'gba', 'gbc', 'gbg', 'aua', 'auc', 'ahp', 'cxx', 'female'];

/**
 * Voices with a character, named after her cats. Each one starts from a male or female voice of the phone (a different
 * one where the phone has several) and gives it its own tone and pace, so there is a choice even on a phone with one voice.
 */
export type CatVoice = { id: string; cat: string; name: string; sub: string; kind: 'female' | 'male'; /** which of the phone's voices, counted from the best */ nth: number; accent?: string; pitch: number; rate: number };
export const CAT_VOICES: CatVoice[] = [
  { id: 'cat:meng', cat: 'meng', name: 'Meng', sub: 'Bright and friendly', kind: 'female', nth: 0, pitch: 1.18, rate: 1 },
  { id: 'cat:tori', cat: 'tori', name: 'Tori', sub: 'Soft and gentle', kind: 'female', nth: 1, pitch: 1.05, rate: 0.92 },
  { id: 'cat:lily', cat: 'lily', name: 'Lily', sub: 'Small and very quick', kind: 'female', nth: 2, pitch: 1.4, rate: 1.1 },
  { id: 'cat:bella', cat: 'bella', name: 'Bella', sub: 'Elegant, a British voice', kind: 'female', nth: 0, accent: 'gb', pitch: 0.98, rate: 0.95 },
  { id: 'cat:marble', cat: 'marble', name: 'Marble', sub: 'Low and sleepy', kind: 'female', nth: 3, pitch: 0.82, rate: 0.86 },
  { id: 'cat:motmot', cat: 'motmot', name: 'Motmot', sub: 'Easygoing, takes his time', kind: 'male', nth: 0, pitch: 1.02, rate: 0.93 },
  { id: 'cat:siopao', cat: 'siopao', name: 'Siopao', sub: 'Deep and slow', kind: 'male', nth: 1, pitch: 0.72, rate: 0.88 },
  { id: 'cat:dost', cat: 'dost', name: 'Dost', sub: 'A teacher, clear and steady', kind: 'male', nth: 2, pitch: 0.92, rate: 0.96 },
  { id: 'cat:renji', cat: 'renji', name: 'Renji', sub: 'Serious, a British voice', kind: 'male', nth: 0, accent: 'gb', pitch: 0.86, rate: 1 },
  { id: 'cat:daro', cat: 'daro', name: 'Daro', sub: 'Cheeky and quick', kind: 'male', nth: 3, pitch: 1.22, rate: 1.08 },
];
export const catVoice = (id: string) => CAT_VOICES.find((v) => v.id === id);
export const voiceName = (id: string) => catVoice(id)?.name ?? (id === 'auto' ? 'Automatic, male' : id === 'auto-female' ? 'Automatic, female' : 'Chosen voice');

let voicesCache: Speech.Voice[] | null = null;
let setting = 'auto';
let pitchSetting = 1;
let resolved: string | null = null;

export async function englishVoices(): Promise<Speech.Voice[]> {
  if (!voicesCache) {
    try {
      voicesCache = (await Speech.getAvailableVoicesAsync()).filter((v) => v.language?.toLowerCase().startsWith('en'));
    } catch {
      voicesCache = [];
    }
  }
  return voicesCache;
}

const idText = (v: Speech.Voice) => `${v.identifier} ${v.name}`.toLowerCase();
export function isFemale(v: Speech.Voice) {
  const id = idText(v);
  return FEMALE_HINTS.some((h) => id.includes(h));
}
export function isMale(v: Speech.Voice) {
  const id = idText(v);
  if (id.includes('female')) return false;
  return MALE_HINTS.some((h) => id.includes(h));
}
export type VoiceKind = 'male' | 'female' | 'other';
export const voiceKind = (v: Speech.Voice): VoiceKind => (isFemale(v) ? 'female' : isMale(v) ? 'male' : 'other');

const ACCENTS: Record<string, string> = { us: 'American', gb: 'British', au: 'Australian', in: 'Indian', ca: 'Canadian', ie: 'Irish', nz: 'New Zealand', za: 'South African', ng: 'Nigerian', ph: 'Filipino', sg: 'Singaporean' };
export function accentOf(v: Speech.Voice) {
  const region = v.language.toLowerCase().split(/[-_]/)[1] ?? '';
  return ACCENTS[region] ?? 'English';
}
export const needsInternet = (v: Speech.Voice) => v.identifier.includes('network');

/** Every English voice on the phone, grouped: offline voices first, American first. */
export async function voicesByKind() {
  const vs = await englishVoices();
  const score = (v: Speech.Voice) => (needsInternet(v) ? 1 : 0) + (v.language.toLowerCase().includes('us') ? 0 : 0.5);
  const sorted = [...vs].sort((a, b) => score(a) - score(b));
  return {
    female: sorted.filter((v) => voiceKind(v) === 'female'),
    male: sorted.filter((v) => voiceKind(v) === 'male'),
    other: sorted.filter((v) => voiceKind(v) === 'other'),
  };
}

export function setVoiceSetting(id: string) {
  setting = id;
  resolved = null;
}
export function setPitchSetting(p: number) {
  pitchSetting = p;
}

async function currentVoice(): Promise<string> {
  if (setting !== 'auto' && setting !== 'auto-female') return setting;
  if (resolved !== null) return resolved;
  const g = await voicesByKind();
  const cat = catVoice(setting);
  if (cat) {
    // offline voices only, so a cat never goes quiet without internet
    const own = g[cat.kind].filter((v) => !needsInternet(v));
    const from = cat.accent ? own.filter((v) => v.language.toLowerCase().includes(cat.accent!)) : own;
    const list = from.length ? from : own;
    resolved = list.length ? list[cat.nth % list.length].identifier : '';
    return resolved;
  }
  const best = setting === 'auto-female' ? g.female[0] : g.male[0];
  resolved = best ? best.identifier : '';
  return resolved;
}

// Shared "is something being read aloud?" state, so every Listen button shows Stop at the same time.
let speakingNow = false;
const listeners = new Set<(on: boolean) => void>();
function setSpeaking(on: boolean) {
  speakingNow = on;
  listeners.forEach((f) => f(on));
}
export const isSpeaking = () => speakingNow;
export function onSpeakingChange(f: (on: boolean) => void) {
  listeners.add(f);
  return () => {
    listeners.delete(f);
  };
}

let utterance = 0; // only the latest utterance may switch "speaking" off
export async function speak(text: string, opts: Speech.SpeechOptions = {}) {
  const my = ++utterance;
  const voice = await currentVoice();
  if (my !== utterance) return;
  const end = (cb?: () => void) => () => {
    if (my === utterance) {
      duckMusic(false);
      setSpeaking(false);
    }
    cb?.();
  };
  Speech.stop();
  duckMusic(true);
  setSpeaking(true);
  // No matching voice installed? Nudge the default voice's pitch toward the choice.
  const cat = catVoice(setting);
  const female = setting === 'auto-female' || cat?.kind === 'female';
  const fallback = !voice ? (female ? 1.12 : setting === 'auto' || cat ? 0.85 : 1) : 1;
  Speech.speak(text, {
    ...opts,
    rate: (opts.rate ?? 1) * (cat?.rate ?? 1),
    voice: voice || undefined,
    pitch: Math.max(0.5, Math.min(2, fallback * pitchSetting * (cat?.pitch ?? 1))),
    onDone: end(opts.onDone as (() => void) | undefined),
    onStopped: end(opts.onStopped as (() => void) | undefined),
    onError: end(opts.onError as (() => void) | undefined),
  });
}

export const stopSpeaking = () => {
  utterance++;
  Speech.stop();
  duckMusic(false);
  setSpeaking(false);
};
