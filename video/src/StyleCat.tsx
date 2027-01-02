import React from 'react';
import { Img, staticFile, useCurrentFrame } from 'remotion';
import type { Eyes, Mouth, Outfit } from '../../src/art/Cat';
import { MochiFigure } from '../../src/art/Mochi';
import { origami } from '../../src/art/Origami';
import { pixel } from '../../src/art/Pixel';
import type { PoseName } from '../../src/art/poses';
import { StillFigure } from '../../src/art/Puppet';
import { lookOf, MovieCat } from './MovieCat';

export type Style = 'normal' | 'realistic' | 'mochi' | 'pixel' | 'origami' | 'storybook' | 'classic';
/** A cat in any of the app's seven looks, moved by the frame number. */
export function StyleCat({ g, id, size, pose = 'sit', eyes = 'open', mouth = 'smile', seed = 0, wear }: { g: Style; id: string; size: number; pose?: PoseName; eyes?: Eyes; mouth?: Mouth; seed?: number; wear?: Outfit | null }) {
  const f = useCurrentFrame() + seed * 37;
  const raw = 'sc' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  if (g === 'normal' || g === 'realistic' || g === 'storybook') return <MovieCat id={id} g={g} size={size} pose={pose} eyes={eyes} mouth={mouth} seed={seed} wear={wear} />;
  const breath = Math.sin(f / (g === 'mochi' ? 7 : 16));
  const k = g === 'mochi' ? 0.022 : 0.008;
  const move: React.CSSProperties = { transform: `scale(${1 - breath * k * 0.8}, ${1 + breath * k})`, transformOrigin: '50% 92%' };
  if (g === 'classic') return <Img src={staticFile(`classic/${id}.svg`)} style={{ width: size, height: size, ...move }} />;
  const blink = eyes === 'open' && f % 83 < 4 ? 'smile' : eyes;
  const a = { L: lookOf(id), pose, id: raw, eyes: blink as Eyes, mouth, gaze: [0, 0] as [number, number], wear };
  return (
    <svg width={size} height={size} viewBox="-130 -240 260 260" style={{ overflow: 'visible', ...(g === 'pixel' ? null : move) }}>
      {g === 'mochi' ? <MochiFigure {...a} /> : <StillFigure {...a} f={g === 'pixel' ? pixel : origami} beat={g === 'pixel' && Math.floor(f / 12) % 2 === 1} />}
    </svg>
  );
}
/** the looks with their names and the colors around them */
export const STYLES: { g: Style; name: string; a: string; b: string; ink: string }[] = [
  { g: 'normal', name: 'Normal', a: '#F8CCFF', b: '#C77FDD', ink: '#2A1840' },
  { g: 'realistic', name: 'Realistic', a: '#C9B2F0', b: '#7A58C0', ink: '#1B1430' },
  { g: 'mochi', name: 'Mochi', a: '#FFC6DA', b: '#E57DA6', ink: '#4A1330' },
  { g: 'pixel', name: 'Pixel', a: '#A8EFD2', b: '#45A98C', ink: '#0E3226' },
  { g: 'origami', name: 'Origami', a: '#B9CCFA', b: '#5F7FD6', ink: '#131D4A' },
  { g: 'storybook', name: 'Storybook', a: '#F8E3BC', b: '#D9A863', ink: '#3A2212' },
  { g: 'classic', name: 'Classic', a: '#FFE3A8', b: '#F0A95C', ink: '#3E1E08' },
];
