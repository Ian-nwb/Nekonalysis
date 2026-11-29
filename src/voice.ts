import * as Speech from 'expo-speech';
import { duckMusic } from './music';

// Listen mode voice. Settings: 'auto' (a male voice if the phone has one), 'auto-female',
// or a specific voice id. Google TTS voice ids carry a short code that tells male from female
// (e.g. "en-us-x-iom-local" is male, "en-us-x-sfg-local" is female).
const MALE_HINTS = ['iom', 'iol', 'tpd', 'gbd', 'gbb', 'rjs', 'aub', 'aud', 'end', 'male'];
const FEMALE_HINTS = ['sfg', 'tpf', 'iob', 'tpc', 'gba', 'gbc', 'gbg', 'aua', 'auc', 'ahp', 'cxx', 'female'];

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
  const fallback = !voice ? (setting === 'auto-female' ? 1.12 : setting === 'auto' ? 0.85 : 1) : 1;
  Speech.speak(text, {
    ...opts,
    voice: voice || undefined,
    pitch: fallback * pitchSetting,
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
