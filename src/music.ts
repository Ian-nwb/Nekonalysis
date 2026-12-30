import { AudioPlayer, createAudioPlayer } from 'expo-audio';
import { AppState as RNAppState } from 'react-native';

// Background study music: original loops (assets/music). Quiet by default,
// dips while Listen mode is reading, pauses when the app is in the background.
export const TRACKS = [
  { id: 'cozy', name: 'Cozy study', sub: 'Mellow lo-fi beats', src: require('../assets/music/cozy.mp3') },
  { id: 'rain', name: 'Rainy café', sub: 'Soft chords and gentle rain', src: require('../assets/music/rain.mp3') },
  { id: 'sunny', name: 'Sunny morning', sub: 'Bright, light and cheerful', src: require('../assets/music/sunny.mp3') },
  { id: 'piano', name: 'Quiet piano', sub: 'Slow and simple, just a piano', src: require('../assets/music/piano.mp3') },
  { id: 'lake', name: 'Lakeshore', sub: 'Soft guitar and small waves', src: require('../assets/music/lake.mp3') },
  { id: 'night', name: 'Starry night', sub: 'Dreamy and very calm', src: require('../assets/music/night.mp3') },
  { id: 'jazz', name: 'Jazz café', sub: 'Walking bass and brushes', src: require('../assets/music/jazz.mp3') },
  { id: 'bossa', name: 'Bossa cat', sub: 'Easy guitar with a light sway', src: require('../assets/music/bossa.mp3') },
  { id: 'box', name: 'Music box', sub: 'A tiny waltz that keeps turning', src: require('../assets/music/box.mp3') },
] as const;
export type TrackId = (typeof TRACKS)[number]['id'];

// Story Mode loops and stings (not in the study-music picker).
export const STORY_TRACKS = {
  adventure: require('../assets/music/adventure.mp3'),
  battle: require('../assets/music/battle.mp3'),
  boss: require('../assets/music/boss.mp3'),
  party: require('../assets/music/party.mp3'),
} as const;
export const STINGS = { win: require('../assets/music/win.mp3'), nap: require('../assets/music/nap.mp3') } as const;
export type StoryTrackId = keyof typeof STORY_TRACKS;

let player: AudioPlayer | null = null;
let current = '';
/** the study track she picked, restored when she leaves Story Mode */
let studyTrack = 'cozy';
let scene: StoryTrackId | null = null;
let storyOn = true;
let sting: AudioPlayer | null = null;
let stingOn = false;
let stingTimer: ReturnType<typeof setTimeout> | null = null;
let volume = 0.3;
let on = false;
let ducked = false;
let foreground = true;

function applyVolume() {
  if (player) player.volume = ducked ? volume * 0.25 : volume;
}

function sync() {
  try {
    if (!on || !foreground || stingOn) {
      player?.pause();
      if (!foreground) sting?.pause();
      return;
    }
    if (player) {
      applyVolume();
      player.play();
    }
  } catch {}
}

/** Stop and release a player so two tracks never play at once. */
function stop(p: AudioPlayer | null) {
  if (!p) return;
  try {
    p.pause();
  } catch {}
  try {
    p.remove();
  } catch {}
}

function load(id: string) {
  if (id === current) return;
  stop(player);
  player = null;
  try {
    const src = id in STORY_TRACKS ? STORY_TRACKS[id as StoryTrackId] : (TRACKS.find((x) => x.id === id) ?? TRACKS[0]).src;
    player = createAudioPlayer(src);
    player.loop = true;
    current = id;
  } catch {}
}

const wanted = () => (scene && storyOn ? scene : studyTrack);

export function setMusic(enabled: boolean, track: string, vol: number, story = true) {
  on = enabled;
  volume = vol;
  studyTrack = track;
  storyOn = story;
  if (enabled) load(wanted());
  sync();
}

/** Story Mode screens call this on focus; null goes back to the study track. */
export function playScene(id: StoryTrackId | null) {
  scene = id;
  if (on) load(wanted());
  sync();
}

/** A one-shot sting (win or nap): the loop dips while it plays. */
export function playSting(id: keyof typeof STINGS) {
  if (!on) return;
  stop(sting);
  if (stingTimer) clearTimeout(stingTimer);
  try {
    sting = createAudioPlayer(STINGS[id]);
    sting.volume = Math.min(1, volume * 1.6);
    // the loop waits silently while the sting plays, then carries on
    stingOn = true;
    sync();
    sting.play();
  } catch {}
  stingTimer = setTimeout(() => {
    stingOn = false;
    stop(sting);
    sting = null;
    sync();
  }, id === 'win' ? 4300 : 3500);
}

export function duckMusic(v: boolean) {
  ducked = v;
  applyVolume();
}

RNAppState.addEventListener('change', (s) => {
  foreground = s === 'active';
  sync();
});
