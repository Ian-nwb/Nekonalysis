import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { catBox, CatArm, CatBody, CatHead, CatShadow, CatTail, Eye, Eyes, headSpot, Iris, Mouth, Outfit, Rim } from '../../src/art/Cat';
import { Drawn, PoseName, POSES } from '../../src/art/poses';
import { CATS, CatLook } from '../../src/cats';

export const lookOf = (id: string): CatLook => CATS.find((c) => c.id === id)!.look;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export type MovieCatProps = {
  id: string;
  size?: number;
  pose?: PoseName;
  eyes?: Eyes;
  mouth?: Mouth;
  gaze?: [number, number];
  g?: Drawn;
  wear?: Outfit | null;
  rim?: Rim;
  flip?: boolean;
  /** legs moving */
  walk?: boolean;
  /** steps, blinks and breaths start somewhere else for every cat */
  seed?: number;
  shadow?: boolean;
  still?: boolean;
  /** only her eyes, for a dark room: 0 is shut, 1 is wide open */
  onlyEyes?: number;
};
/** One of the app's cats, moved by the frame number: she breathes, blinks, swings her tail and walks. */
export function MovieCat({ id, size = 260, pose = 'sit', eyes = 'open', mouth = 'smile', gaze = [0, 0], g = 'normal', wear, rim, flip, walk, seed = 0, shadow = true, still, onlyEyes }: MovieCatProps) {
  const f = useCurrentFrame() + seed * 37;
  const raw = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const L = lookOf(id);
  const step = Math.floor(f / 5) % 2;
  const p: PoseName = walk ? (step ? 'walk' : 'walk2') : pose;
  const P = POSES[g][p];
  const b = catBox(L, g, p, wear);
  const k = size / 250;
  const s = still ? 0 : 1;
  const sway = Math.sin(f / (walk ? 7 : 15)) * (P.tailFront ? 2 : walk ? 8 : 6) * s;
  const breath = Math.sin(f / 21) * s;
  const bob = walk ? Math.abs(Math.sin((f / 10) * Math.PI)) * 4 : 0;
  const blink = !still && eyes === 'open' && f % 97 < 4;
  const nod = walk ? Math.sin((f / 10) * Math.PI) * 1.6 : Math.sin(f / 33) * 1.4 * s;
  const wave = pose === 'wave' && !walk ? Math.sin(f / 4.5) * 9 * s : 0;
  const c = { L, g, pose: p, id: raw, eyes: blink ? ('smile' as Eyes) : eyes, mouth, gaze, wear, rim };
  const [tx, ty] = P.tail[0];
  const [hx, hy] = P.head;
  return (
    <div style={{ width: size, height: size, position: 'relative', transform: flip ? 'scaleX(-1)' : undefined }}>
      <svg
        width={b.w * k}
        height={(b.h + 30) * k}
        viewBox={`${b.x} ${b.y - 30} ${b.w} ${b.h + 30}`}
        style={{ position: 'absolute', overflow: 'visible', left: size / 2 + (b.x - P.shadow[0]) * k, top: size - (P.ground + 12 - b.y + 30) * k }}
      >
        {onlyEyes !== undefined ? (
          <g transform={`translate(0 ${breath * -1.4}) rotate(${nod} ${hx} ${hy + 40})`}>
            <g transform={headSpot(g, p)}>
              <defs>
                <Iris g={g} id={raw} iris={L.iris} />
              </defs>
              <g transform={`translate(0 14) scale(1 ${Math.max(0.001, onlyEyes)}) translate(0 -14)`}>
                <Eye g={g} x={-33} id={raw} gaze={gaze} />
                <Eye g={g} x={33} id={raw} gaze={gaze} />
              </g>
            </g>
          </g>
        ) : null}
        {onlyEyes !== undefined ? null : shadow ? <CatShadow g={g} pose={p} L={L} /> : null}
        <g transform={`translate(0 ${-bob})`} style={onlyEyes !== undefined ? { display: 'none' } : undefined}>
          {P.tailFront ? null : (
            <g transform={`rotate(${sway} ${tx} ${ty})`}>
              <CatTail {...c} />
            </g>
          )}
          <g transform={P.arm ? `rotate(${wave} ${P.arm.p[0][0]} ${P.arm.p[0][1]})` : undefined}>
            <CatArm {...c} />
          </g>
          <g transform={`translate(0 ${P.ground}) scale(1 ${1 + breath * 0.008}) translate(0 ${-P.ground})`}>
            <CatBody {...c} />
          </g>
          {P.tailFront ? (
            <g transform={`rotate(${sway} ${tx} ${ty})`}>
              <CatTail {...c} />
            </g>
          ) : null}
          <g transform={`translate(0 ${breath * -1.4}) rotate(${nod} ${hx} ${hy + 40})`}>
            <g transform={headSpot(g, p)}>
              <CatHead {...c} />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}

/** 0 to 1 between two frames, soft at both ends */
export const ease = (f: number, a: number, b: number, e = Easing.bezier(0.33, 0, 0.2, 1)) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });
