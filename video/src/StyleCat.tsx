import React from 'react';
import { Img, staticFile, useCurrentFrame } from 'remotion';
import type { Eyes, Mouth } from '../../src/art/Cat';
import { MochiFigure } from '../../src/art/Mochi';
import { origami } from '../../src/art/Origami';
import { pixel } from '../../src/art/Pixel';
import type { PoseName } from '../../src/art/poses';
import { StillFigure } from '../../src/art/Puppet';
import { lookOf, MovieCat } from './MovieCat';

export type Style = 'normal' | 'realistic' | 'mochi' | 'pixel' | 'origami' | 'storybook' | 'classic';
/** A cat in any of the app's seven looks, moved by the frame number. */
export function StyleCat({ g, id, size, pose = 'sit', eyes = 'open', mouth = 'smile', seed = 0 }: { g: Style; id: string; size: number; pose?: PoseName; eyes?: Eyes; mouth?: Mouth; seed?: number }) {
  const f = useCurrentFrame() + seed * 37;
  const raw = 'sc' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  if (g === 'normal' || g === 'realistic' || g === 'storybook') return <MovieCat id={id} g={g} size={size} pose={pose} eyes={eyes} mouth={mouth} seed={seed} />;
  const breath = Math.sin(f / (g === 'mochi' ? 7 : 16));
  const k = g === 'mochi' ? 0.022 : 0.008;
  const move: React.CSSProperties = { transform: `scale(${1 - breath * k * 0.8}, ${1 + breath * k})`, transformOrigin: '50% 92%' };
  if (g === 'classic') return <Img src={staticFile(`classic/${id}.svg`)} style={{ width: size, height: size, ...move }} />;
  const blink = eyes === 'open' && f % 83 < 4 ? 'smile' : eyes;
  const a = { L: lookOf(id), pose, id: raw, eyes: blink as Eyes, mouth, gaze: [0, 0] as [number, number] };
  return (
    <svg width={size} height={size} viewBox="-130 -240 260 260" style={{ overflow: 'visible', ...(g === 'pixel' ? null : move) }}>
      {g === 'mochi' ? <MochiFigure {...a} /> : <StillFigure {...a} f={g === 'pixel' ? pixel : origami} beat={g === 'pixel' && Math.floor(f / 12) % 2 === 1} />}
    </svg>
  );
}
