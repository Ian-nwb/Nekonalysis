import React from 'react';
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile } from 'remotion';
import adventure from '../../assets/music/adventure.mp3';
import battle from '../../assets/music/battle.mp3';
import cozy from '../../assets/music/cozy.mp3';
import nap from '../../assets/music/nap.mp3';
import party from '../../assets/music/party.mp3';
import sunny from '../../assets/music/sunny.mp3';
import boing from '../../assets/sfx/boing.wav';
import chomp from '../../assets/sfx/chomp.wav';
import complete from '../../assets/sfx/complete.wav';
import correct from '../../assets/sfx/correct.wav';
import levelup from '../../assets/sfx/levelup.wav';
import meow from '../../assets/sfx/meow.wav';
import purr from '../../assets/sfx/purr.wav';
import scratch from '../../assets/sfx/scratch.wav';
import squeak from '../../assets/sfx/squeak.wav';
import tap from '../../assets/sfx/tap.wav';
import wrong from '../../assets/sfx/wrong.wav';
import { CatWipe, Fonts, PRE } from './kit';
import { Hook, Lessons, Title } from './scenesA';
import { Help, Python, Sql, Stages, Tools } from './scenesB';
import { Dress, Games, Home, OpenWorldScene } from './scenesC';
import { Battle, Map, Villain, Walk } from './scenesD';
import { Family, Looks, Numbers, Outro } from './scenesE';

// The Nekonalysis trailer. Every cut sits on a beat of the app's own music:
// cozy (72 beats a minute), sunny (88), adventure (100), battle (84) and party (88), all loops of 32 beats.
const beat = (bpm: number) => (60 / bpm) * 30;
const SUNNY = 1000;
const STORY = SUNNY + beat(88) * 28;
const FIGHT = STORY + beat(100) * 16;
const PARTY = FIGHT + beat(84) * 8;
const END = PARTY + beat(88) * 28;
export const LENGTH = Math.round(END) + 268;

type Scene = { name: string; from: number; wipe?: [number, number]; draw: () => React.ReactNode };
const LIST: Scene[] = [
  { name: 'hook', from: 0, draw: () => <Hook /> },
  { name: 'title', from: 150, wipe: [960, 640], draw: () => <Title /> },
  { name: 'lessons', from: 300, wipe: [960, 560], draw: () => <Lessons /> },
  { name: 'sql', from: 500, draw: () => <Sql /> },
  { name: 'python', from: 600, draw: () => <Python /> },
  { name: 'tools', from: 700, draw: () => <Tools /> },
  { name: 'stages', from: 800, draw: () => <Stages /> },
  { name: 'help', from: 900, draw: () => <Help /> },
  { name: 'home', from: SUNNY, wipe: [650, 760], draw: () => <Home /> },
  { name: 'games', from: SUNNY + beat(88) * 8, draw: () => <Games /> },
  { name: 'dress', from: SUNNY + beat(88) * 12, draw: () => <Dress beat={beat(88)} /> },
  { name: 'openworld', from: SUNNY + beat(88) * 16, draw: () => <OpenWorldScene beat={beat(88)} /> },
  { name: 'villain', from: STORY, wipe: [960, 560], draw: () => <Villain /> },
  { name: 'map', from: STORY + 72, draw: () => <Map /> },
  { name: 'walk', from: STORY + 144, draw: () => <Walk /> },
  { name: 'battle', from: FIGHT, draw: () => <Battle /> },
  { name: 'family', from: PARTY, wipe: [960, 560], draw: () => <Family beat={beat(88)} /> },
  { name: 'looks', from: PARTY + beat(88) * 12, draw: () => <Looks beat={beat(88)} /> },
  { name: 'numbers', from: PARTY + beat(88) * 24, draw: () => <Numbers beat={beat(88)} /> },
  { name: 'outro', from: END, wipe: [960, 560], draw: () => <Outro /> },
];
export const SCENES = LIST.map((s) => ({ ...s, from: Math.round(s.from) }));

/** the app's own music and sounds, and three small ones made for the trailer */
const FILES: Record<string, string> = { adventure, battle, cozy, nap, party, sunny, boing, chomp, complete, correct, levelup, meow, purr, scratch, squeak, tap, wrong };
const file = (name: string) => FILES[name] ?? staticFile(`sound/${name}.wav`);
const MUSIC: [string, number, number, number][] = [
  ['cozy', 0, SUNNY, 0.8],
  ['sunny', SUNNY, STORY - SUNNY, 0.86],
  ['adventure', STORY, FIGHT - STORY, 0.74],
  ['battle', FIGHT, PARTY - FIGHT, 0.92],
  ['party', PARTY, beat(88) * 36 - 8, 0.92],
  ['nap', END + 171, 88, 1],
];
/** [sound, frame, loudness] */
const at = (name: string) => SCENES.find((s) => s.name === name)!.from;
const FX: [string, number, number][] = [
  ['switch', at('hook') + 99, 1], ['meow', at('hook') + 104, 1],
  ...[34, 46, 59, 75].map((f): [string, number, number] => ['boing', at('title') + f - 1, 0.5]), ['boing', at('title') + 99, 1],
  ['tap', at('lessons') + 26, 0.8], ['tap', at('lessons') + 77, 0.8], ['correct', at('lessons') + 121, 0.9],
  ['tap', at('sql') + 52, 0.8], ['complete', at('sql') + 57, 0.6],
  ['tap', at('python') + 32, 0.7], ['complete', at('python') + 48, 0.5],
  ...[3, 10, 17, 24, 30, 37, 44].map((f): [string, number, number] => ['tap', at('stages') + f, 0.5]),
  ['correct', at('tools') + 44, 0.7], ['correct', at('tools') + 25 + 22, 0.5],
  ['tap', at('help'), 0.7], ['tap', at('help') + 25, 0.7], ['tap', at('help') + 50, 0.7], ['correct', at('help') + 82, 0.6],
  ['squeak', at('home') + 12, 0.5], ['chomp', at('home') + 43, 0.8], ['chomp', at('home') + 84, 0.5], ['purr', at('home') + 78, 0.7], ['meow', at('home') + 132, 0.6],
  ['squeak', at('games') + 20, 0.4], ['chomp', at('games') + 58, 0.7],
  ...[0, 1, 2, 3, 4, 5, 6].map((i): [string, number, number] => ['tap', Math.round(at('dress') + (i * beat(88)) / 2), 0.6]), ['levelup', Math.round(at('dress') + beat(88) * 3.5), 0.7],
  ['meow', at('openworld') + 36, 0.5], ...[0, 6, 12].map((f): [string, number, number] => ['boing', at('openworld') + Math.round(beat(88) * 4) + f, 0.4]), ['complete', at('openworld') + Math.round(beat(88) * 4) + 62, 0.4],
  ['meow', at('villain') + 36, 0.6],
  ...[36, 72, 90, 108, 126].map((f): [string, number, number] => ['meow', at('walk') + f, 0.32]),
  ['scratch', at('battle') + 8, 0.9], ['correct', at('battle') + 91, 0.9], ['levelup', at('battle') + 104, 0.5],
  ['shutter', at('family') + Math.round(beat(88) * 8), 0.9], ['meow', at('family') + Math.round(beat(88) * 8) + 26, 0.5],
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i): [string, number, number] => ['boing', Math.round(at('looks') + i * beat(88)), 0.4]), ['switch', at('looks') + Math.round(beat(88) * 9.5), 0.9],
  ...[0, 1, 2, 3].map((i): [string, number, number] => ['boing', Math.round(at('numbers') + i * beat(88)), 0.45]),
  ['complete', at('outro') + 15, 0.6], ['switch', at('outro') + 167, 1],
  ...SCENES.filter((s) => s.wipe).map((s): [string, number, number] => ['whoosh', s.from - 9, 0.5]),
];
export function Sound() {
  return (
    <>
      {MUSIC.map(([name, from, len, loud]) => (
        <Sequence key={name} from={Math.round(from)} durationInFrames={Math.round(len) + 10}>
          <Audio loop src={file(name)} volume={(f) => loud * interpolate(f, [0, 3, len - 4, len + 9], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} />
        </Sequence>
      ))}
      {FX.map(([name, from, loud], i) => (
        <Sequence key={i} from={from} durationInFrames={90}>
          <Audio src={file(name)} volume={loud} />
        </Sequence>
      ))}
    </>
  );
}

export function Trailer({ silent }: { silent?: boolean }) {
  return (
    <AbsoluteFill style={{ background: '#080418' }}>
      <Fonts>
        {SCENES.map((s, i) => {
          const next = SCENES[i + 1];
          const end = next ? next.from + (next.wipe ? PRE : 0) : LENGTH;
          return s.wipe ? (
            <Sequence key={s.name} name={s.name} from={s.from - PRE} durationInFrames={end - s.from + PRE}>
              <CatWipe at={s.wipe}>{s.draw()}</CatWipe>
            </Sequence>
          ) : (
            <Sequence key={s.name} name={s.name} from={s.from} durationInFrames={end - s.from}>
              <Sequence from={-PRE}>{s.draw()}</Sequence>
            </Sequence>
          );
        })}
      </Fonts>
      {silent ? null : <Sound />}
    </AbsoluteFill>
  );
}
