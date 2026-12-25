import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Yarn } from '../../src/art/bits';
import { PlaceScene, rimOf } from '../../src/art/Places';
import { PLAIN, RoomId, RoomScene, TubFront } from '../../src/art/Rooms';
import { Sticker } from '../../src/art/Sticker';
import type { LocationId } from '../../src/content/storyWorld';
import { LOCATIONS } from '../../src/content/storyWorld';
import { MovieCat, MovieCatProps } from './MovieCat';
import { Fonts, HEAD } from './kit';

// Still pictures for the download page (docs/): one frame is one picture.

/** the 23 places of Story Mode, each with the cat who waits there */
const STAND: Partial<Record<LocationId, Partial<MovieCatProps> & { x?: number }>> = {
  trisha: { id: 'meng', pose: 'wave', mouth: 'laugh' },
  moa: { x: 0.46 },
  cubao: { pose: 'wave', mouth: 'meow' },
  wildlife: { x: 0.24 },
  qccircle: { x: 0.3 },
  oneayala: { x: 0.5 },
  bridgetowne: { x: 0.5 },
  pup: { pose: 'curl', eyes: 'sleep' },
  smmanila: { x: 0.36 },
  ian: { eyes: 'half', mouth: 'flat', x: 0.4 },
};
export const PLACE_IDS = LOCATIONS.map((l) => l.id);
export function PlaceCard() {
  const i = Math.min(LOCATIONS.length - 1, useCurrentFrame());
  const l = LOCATIONS[i];
  const { x = 0.5, ...p } = STAND[l.id] ?? {};
  const id = p.id ?? l.meets[0] ?? 'meng';
  const s = id === 'chubbs' ? 400 : 330;
  return (
    <AbsoluteFill>
      <PlaceScene id={l.id} g="normal" uid={`p${i}`} width={880} height={550} />
      <div style={{ position: 'absolute', left: 880 * x - s / 2, top: 536 - s }}>
        <MovieCat {...p} id={id} size={s} rim={rimOf(l.id)} still />
      </div>
    </AbsoluteFill>
  );
}

const ROOMS: RoomId[] = ['living', 'kitchen', 'bedroom', 'bath', 'garden'];
const K = 2;
/** the five rooms of the house, each with somebody busy in it */
export function RoomCard() {
  const i = Math.min(ROOMS.length - 1, useCurrentFrame());
  const room = ROOMS[i];
  const cat = (x: number, y: number, s: number, p: MovieCatProps) => (
    <div style={{ position: 'absolute', left: x * K - s / 2, top: (y - 80) * K - s * 0.952 }}>
      <MovieCat {...p} size={s} still />
    </div>
  );
  const box = { width: 824, height: 1120, viewBox: '0 80 412 560', style: { position: 'absolute', left: 0, top: 0 } as React.CSSProperties };
  return (
    <AbsoluteFill>
      <Fonts>
      <svg {...box}><RoomScene room={room} id={`r${i}`} g="normal" time="sunset" decor={PLAIN} flowers={7} /></svg>
      {i === 0 ? (
        <>
          {cat(96, 548, 330, { id: 'meng', mouth: 'laugh', gaze: [7, 4] })}
          {cat(300, 606, 400, { id: 'orangina', pose: 'belly', mouth: 'laugh', eyes: 'smile' })}
          <svg {...box}><Yarn g="normal" x={182} y={596} r={25} /></svg>
        </>
      ) : i === 1 ? (
        <>
          {cat(206, 566, 430, { id: 'chubbs', mouth: 'wow', gaze: [-2, -7] })}
          <div style={{ position: 'absolute', left: 206 * K - 70, top: 236, transform: 'rotate(-24deg)' }}><Sticker name="fish" size={140} /></div>
        </>
      ) : i === 2 ? (
        <>
          {cat(206, 446, 340, { id: 'motmot', pose: 'curl', eyes: 'sleep', shadow: false })}
          {['z', 'z', 'z'].map((z, k) => <div key={k} style={{ position: 'absolute', left: 570 + k * 40, top: 520 - k * 84, fontFamily: HEAD, fontWeight: 900, fontSize: 60 + k * 26, color: '#FFFFFF', WebkitTextStroke: '10px #3A2C80', paintOrder: 'stroke fill' }}>{z}</div>)}
        </>
      ) : i === 3 ? (
        <>
          {cat(196, 552, 372, { id: 'tuxedo', eyes: 'grumpy', mouth: 'flat', shadow: false })}
          <svg {...box}>
            <TubFront g="normal" water foam={1} />
            {[[110, 400, 11], [160, 340, 7], [250, 372, 13], [300, 300, 8], [210, 260, 6]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#FFFFFF" opacity={0.6} />)}
          </svg>
        </>
      ) : (
        cat(246, 572, 420, { id: 'expen', pose: 'reach', mouth: 'laugh', gaze: [-3, -7] })
      )}
      </Fonts>
    </AbsoluteFill>
  );
}
/** Meng at home, for the light switch at the end of the page */
export const HomeCard = () => (
  <AbsoluteFill>
    <PlaceScene id="trisha" g="normal" uid="wide" width={1920} height={1080} />
    <div style={{ position: 'absolute', left: 560, top: 292 }}>
      <MovieCat id="meng" size={800} pose="wave" mouth="laugh" still />
    </div>
  </AbsoluteFill>
);
