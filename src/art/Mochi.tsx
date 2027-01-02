import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, RadialGradient, Stop } from 'react-native-svg';
import type { CatLook } from '../cats';
import { useReducedMotion } from '../motion';
import type { Eyes, Mouth, Outfit, Rim } from './Cat';
import { BackMarks, HeadMarks, heart, MouthArt } from './Cat';
import { blob, lum, mix, Pt, ribbon, sample, symmetric } from './geom';
import { CatProps, Extras, faceOf, swing, WALK } from './LiveCat';
import type { PoseName } from './poses';
import { BranchSide, CORAL, DotTag, MINT, Stone } from './Secret';
import { FACE, HATS, NECK, Wear } from './Wear';

// Mochi: a model of its own, not a new coat of paint. Head and body are one soft, squishy shape that stands on the
// ground at (0, 0), with small paws, a low, wide face and no hard outline. It is lit like a little clay figure, and it
// moves like jelly: it squashes, stretches and wobbles, where the other cats swing their limbs.

type Spot = [number, number];
type Shape = {
  w: number; // half the width near the ground
  h: number; // the height
  top: number; // half the width near the ears
  face: Spot; // the middle between the eyes
  paws: Spot[];
  arms?: 'down' | 'one' | 'both' | 'belly' | 'lick';
  tail: 'side' | 'front' | 'hang' | 'up';
  tilt?: number;
};
const SIT: Shape = { w: 80, h: 158, top: 63, face: [0, -98], paws: [[-27, -6], [27, -6]], arms: 'down', tail: 'side' };
const SHAPES: Record<PoseName, Shape> = {
  sit: SIT,
  wave: { ...SIT, arms: 'one', tilt: 3 },
  reach: { ...SIT, w: 76, h: 170, top: 60, face: [0, -108], arms: 'both' },
  loaf: { w: 97, h: 118, top: 70, face: [0, -66], paws: [], tail: 'front' },
  curl: { w: 108, h: 90, top: 74, face: [-8, -42], paws: [], tail: 'front' },
  walk: { ...SIT, w: 84, h: 146, face: [-16, -90], paws: [[-40, -5], [20, -14]], tail: 'up', tilt: -4 },
  walk2: { ...SIT, w: 82, h: 152, face: [-16, -94], paws: [[-34, -15], [26, -5]], tail: 'up', tilt: 3 },
  stretch: { w: 112, h: 98, top: 74, face: [-24, -50], paws: [[-78, -6], [-40, -4], [66, -6]], tail: 'up', tilt: -3 },
  perch: { w: 94, h: 118, top: 68, face: [0, -66], paws: [[-34, 2], [34, 2]], tail: 'hang' },
  belly: { w: 104, h: 104, top: 74, face: [0, -66], paws: [], arms: 'belly', tail: 'side', tilt: 7 },
  back: { ...SIT, arms: undefined, paws: [[-52, -4], [52, -4]], tail: 'front' },
  wash: { ...SIT, face: [-6, -92], arms: 'lick', tilt: -5 },
  step: { ...SIT, w: 82, h: 154, face: [-16, -95], paws: [[-20, -12], [8, -5]], tail: 'up' },
  sniff: { w: 100, h: 112, top: 72, face: [-26, -50], paws: [[-54, -5], [40, -5]], tail: 'up', tilt: -6 },
};
const shapeOf = (L: CatLook, pose: PoseName): Shape => {
  const s = SHAPES[pose];
  const k = L.chonk ? 1.16 : L.tom ? 1.1 : L.fluff ? 1.02 : 1;
  return k === 1 ? s : { ...s, w: s.w * k, top: s.top * k, paws: s.paws.map(([x, y]) => [x * k, y]) };
};
const outlinePts = ({ w, h, top }: Shape): Pt[] =>
  symmetric([[0, -h], [top * 0.5, -h * 0.968], [top * 0.88, -h * 0.85], [top * 1.04, -h * 0.68], [w * 0.95, -h * 0.42], [w, -h * 0.2], [w * 0.86, -h * 0.035], [w * 0.5, 0], [0, 1]]);

// ---------- colors ----------
const PLUM = '#7A4F74';
export const soft = (c: string) => (lum(c) < 0.2 ? mix(c, '#8570AE', 0.3) : mix(c, '#FFE2C4', 0.06));
export const dark = (c: string) => lum(c) < 0.33;
/** no black lines: the edge is the fur's own color, only deeper (or lighter, on a black cat) */
export const rimOf = (c: string) => (dark(c) ? mix(soft(c), '#D9C8FF', 0.42) : mix(soft(c), PLUM, 0.52));

/** One piece of clay: lit from the upper left, darker where it turns away. */
function Clay({ id, d, c, w = 3, children }: { id: string; d: string; c: string; w?: number; children?: React.ReactNode }) {
  const f = soft(c);
  const k = dark(c);
  return (
    <G>
      <Defs>
        <RadialGradient id={`${id}c`} cx="38%" cy="26%" r="82%">
          <Stop offset="0" stopColor={mix(f, '#FFFFFF', k ? 0.24 : 0.55)} />
          <Stop offset="0.45" stopColor={f} />
          <Stop offset="1" stopColor={mix(f, k ? '#1C1230' : '#9A5E8C', k ? 0.45 : 0.34)} />
        </RadialGradient>
        <ClipPath id={`${id}p`}>
          <Path d={d} />
        </ClipPath>
      </Defs>
      <Path d={d} fill={`url(#${id}c)`} />
      {children ? <G clipPath={`url(#${id}p)`}>{children}</G> : null}
      <Path d={d} fill="none" stroke={rimOf(c)} strokeWidth={w} strokeLinejoin="round" />
    </G>
  );
}

const oval = (x: number, y: number, rx: number, ry: number) => `M${x - rx} ${y} a${rx} ${ry} 0 1 0 ${rx * 2} 0 a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
const EAR = 'M-25 20 C-23 -8 -16 -32 -3 -36 C10 -38 21 -10 26 20Z';
const EAR_IN = 'M-13 14 C-12 -4 -8 -19 -2 -21 C5 -22 11 -4 14 14Z';

function Ears({ L, id, s, flick, behind, mirror }: { L: CatLook; id: string; s: Shape; flick?: boolean; behind?: boolean; mirror?: boolean }) {
  const [kx, ky] = L.retro ? [0.86, 1.5] : L.tallEars ? [1.05, 1.42] : L.fluff && !L.plainEars ? [1.05, 1.25] : L.tom ? [0.95, 0.84] : [1, 1];
  return (
    <>
      {[-1, 1].map((m) => {
        const c = m < 0 === (!!behind === !!mirror) ? L.earL : L.earR;
        return (
          <G key={m} transform={`translate(${m * s.top * 0.64} ${-s.h * 0.89}) rotate(${m * (flick && m < 0 ? 34 : 20)}) scale(${m * kx} ${ky})`}>
            <Clay id={`${id}e${m}`} d={EAR} c={c} />
            <Path d={EAR_IN} fill={mix(L.innerEar, '#FF9DB8', dark(c) ? 0.3 : 0.45)} />
            {L.fluff && !L.plainEars ? <Path d="M-6 12 q0 -12 3 -20 M4 13 q0 -10 1 -15" stroke={mix(L.innerEar, '#FFFFFF', 0.6)} strokeWidth={3} strokeLinecap="round" fill="none" /> : null}
          </G>
        );
      })}
    </>
  );
}

const tailOf = (s: Shape): { p: Pt[]; w: number[] } => {
  const { w } = s;
  if (s.tail === 'front') return { p: [[w * 0.86, -24], [w * 0.7, -10], [w * 0.2, -9], [-w * 0.18, -13]], w: [14, 14, 13, 12] };
  if (s.tail === 'hang') return { p: [[w * 0.66, -14], [w * 0.92, 6], [w * 0.82, 36], [w * 0.94, 56]], w: [13, 13, 12, 11] };
  if (s.tail === 'up') return { p: [[w * 0.78, -34], [w + 14, -50], [w + 12, -84], [w + 26, -104]], w: [13, 13, 12, 11] };
  return { p: [[w * 0.76, -20], [w + 16, -20], [w + 30, -42], [w + 22, -66]], w: [14, 14, 13, 12] };
};
/** a cloud along an edge: how long hair looks on clay */
const puffs = (pts: Pt[], n: number, r: number, wild = 0): [number, number, number][] =>
  sample(pts, n).map(([x, y], i) => [x, y, r * (1 + wild * Math.sin(i * 2.4) + 0.1 * Math.sin(i * 1.7))]);
function Puffs({ at, c }: { at: [number, number, number][]; c: string }) {
  const f = soft(c);
  return (
    <G>
      {at.map(([x, y, r], i) => <Circle key={i} cx={x} cy={y} r={r + 1.6} fill={rimOf(c)} />)}
      {at.map(([x, y, r], i) => <Circle key={i} cx={x} cy={y} r={r} fill={mix(f, dark(c) ? '#FFFFFF' : '#9A5E8C', dark(c) ? 0.05 : y > -40 ? 0.14 : 0.05)} />)}
    </G>
  );
}

function MochiTail({ L, id, s }: { L: CatLook; id: string; s: Shape }) {
  const { p, w } = tailOf(s);
  const end = p[p.length - 1];
  const fur = L.fluff ? w.map((x) => x + 5) : w;
  const ring = L.patches === 'tabby' || L.patches === 'band' || L.patches === 'orange';
  const steps = ring ? sample(p, 9).filter((_, i) => i % 2 && i > 2) : [];
  return (
    <G>
      {L.git ? <Clay id={`${id}g`} d={ribbon([p[1], [p[2][0] + 16, p[2][1] + 14], [end[0] + 32, end[1] + 8]], [12, 11, 10], 8)} c={CORAL} /> : null}
      {L.fluff ? <Puffs at={puffs(p, 7, 19, 0.08)} c={L.tail} /> : null}
      <Clay id={`${id}t`} d={ribbon(p, fur, 10)} c={L.tail} w={L.fluff ? 0 : 3}>
        {steps.map(([x, y], i) => <Ellipse key={i} cx={x} cy={y} rx={s.tail === 'front' ? 4 : 20} ry={s.tail === 'front' ? 20 : 4} fill={L.stripe ?? '#E0904C'} opacity={0.85} />)}
        {L.git ? <Circle cx={end[0]} cy={end[1]} r={19} fill={MINT} /> : null}
      </Clay>
    </G>
  );
}

const TOES = (x: number, y: number) => `M${x - 5.5} ${y + 8} v-6 M${x + 5.5} ${y + 8} v-6`;
function Paw({ id, x, y, c, rx = 18, ry = 13 }: { id: string; x: number; y: number; c: string; rx?: number; ry?: number }) {
  return (
    <G>
      <Clay id={id} d={oval(x, y, rx, ry)} c={c} w={2.6} />
      <Path d={TOES(x, y)} stroke={rimOf(c)} strokeWidth={2.4} strokeLinecap="round" fill="none" />
    </G>
  );
}
/** an arm that points up, with its pink beans showing; (0, 0) is where it leaves the body */
function ArmUp({ id, c, foot }: { id: string; c: string; foot: string }) {
  return (
    <G>
      <Clay id={id} d="M-14 6 C-19 -18 -19 -44 0 -46 C19 -44 19 -18 14 6 Q0 18 -14 6Z" c={c} w={2.8}>
        {foot !== c ? <Ellipse cx={0} cy={-34} rx={22} ry={19} fill={soft(foot)} /> : null}
      </Clay>
      <G fill={dark(foot) ? '#E29AB6' : '#FF9DB8'}>
        <Ellipse cx={0} cy={-27} rx={6.6} ry={5.2} />
        <Circle cx={-7.6} cy={-35} r={2.9} />
        <Circle cx={0} cy={-38} r={2.9} />
        <Circle cx={7.6} cy={-35} r={2.9} />
      </G>
    </G>
  );
}
const armSpot = (s: Shape, m: number): Spot => [m * s.w * 0.84, -s.h * 0.45];

// ---------- the face ----------
const EX = 36;
function Bead({ x, L, gaze, mirror }: { x: number; L: CatLook; gaze: Spot; mirror?: boolean }) {
  const [gx, gy] = [gaze[0] * 0.55, gaze[1] * 0.55];
  // on dark fur the whole eye has the cat's color, or nobody would see it
  const light = dark(L.fur) || !!(L.eyePatch && x > 0 !== !!mirror) || L.patches === 'points';
  return (
    <G transform={`translate(${x + gx} ${gy})`}>
      {light ? <Ellipse cx={0} cy={0} rx={12} ry={13} fill={mix(L.iris, '#FFFFFF', 0.25)} /> : null}
      <Ellipse cx={0} cy={light ? 0.4 : 0} rx={light ? 9.6 : 10.8} ry={light ? 11 : 12.4} fill="#33203C" />
      <Path d="M-6.6 4.4 Q0 13 6.6 4.4 Q0 8.4 -6.6 4.4Z" fill={mix(L.iris, '#FFFFFF', 0.12)} />
      <Circle cx={-3.2} cy={-4.6} r={4} fill="#FFFFFF" />
      <Circle cx={4} cy={2} r={1.7} fill="#FFFFFF" />
    </G>
  );
}
export function MochiFace({ L, id, eyes, mouth, gaze, mirror }: { L: CatLook; id: string; eyes: Eyes; mouth: Mouth; gaze: Spot; mirror?: boolean }) {
  const k = dark(L.fur);
  const pale = L.patches === 'points' || (k && L.patches !== 'tuxedo');
  const ink = k ? '#F6EEFF' : '#4A2D4E';
  const line = { stroke: ink, strokeWidth: 4.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  const open = eyes === 'open' || eyes === 'half' || eyes === 'grumpy';
  const lids = open && (eyes !== 'open' || L.lids || L.tom);
  const each = (d: (x: number) => string) => <Path d={d(-EX) + d(EX)} {...line} />;
  return (
    <G>
      <Defs>
        <RadialGradient id={`${id}b`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FF7BA6" stopOpacity={0.75} />
          <Stop offset="0.6" stopColor="#FF7BA6" stopOpacity={0.4} />
          <Stop offset="1" stopColor="#FF7BA6" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={-55} cy={16} rx={17} ry={11} fill={`url(#${id}b)`} />
      <Ellipse cx={55} cy={16} rx={17} ry={11} fill={`url(#${id}b)`} />
      {open ? (
        <>
          <Bead x={-EX} L={L} gaze={gaze} mirror={mirror} />
          <Bead x={EX} L={L} gaze={gaze} mirror={mirror} />
        </>
      ) : null}
      {lids ? each((x) => (eyes === 'grumpy' ? `M${x - 13} ${x < 0 ? -15 : -7} L${x + 13} ${x < 0 ? -7 : -15}` : `M${x - 13} -6 Q${x} -13 ${x + 13} -6`)) : null}
      {eyes === 'smile' ? each((x) => `M${x - 11} 4 q11 -13 22 0`) : null}
      {eyes === 'sleep' ? each((x) => `M${x - 11} 0 q11 10 22 0`) : null}
      {eyes === 'dizzy' ? each((x) => `M${x - 8} -8 L${x + 8} 8 M${x + 8} -8 L${x - 8} 8`) : null}
      {eyes === 'heart' ? [-EX, EX].map((x) => <Path key={x} d={heart(x, 1, 1.15)} fill="#FF5F93" />) : null}
      {L.glasses ? <Path d={`${oval(-EX, 0, 20, 20)}${oval(EX, 0, 20, 20)}M-16 -3 Q0 -10 16 -3`} stroke={L.patches === 'elegcalico' ? '#D6A44B' : k ? '#E4D4FF' : '#8E6CC8'} strokeWidth={3.4} fill="none" /> : null}
      <G transform="translate(0 -13.5) scale(0.8)">
        {L.fluff && L.muzzle ? <Ellipse cx={0} cy={36} rx={24} ry={13} fill={soft(L.muzzle)} /> : null}
        <Path d={L.bigNose ? 'M-7.5 27 Q0 23 7.5 27 Q5 33 0 34 Q-5 33 -7.5 27Z' : 'M-5.6 27.6 Q0 24.6 5.6 27.6 Q3.6 32.2 0 32.8 Q-3.6 32.2 -5.6 27.6Z'} fill={mix(L.nose, '#FF8FB0', k ? 0.45 : 0.25)} />
        <MouthArt g="normal" mouth={mouth} ink={pale ? '#F6EEFF' : '#4A2D4E'} />
      </G>
    </G>
  );
}

// ---------- the body ----------
/** The coat, painted on the one big shape. */
function Coat({ L, s, behind, mirror }: { L: CatLook; s: Shape; behind?: boolean; mirror?: boolean }) {
  const [fx, fy] = s.face;
  const cap = soft(L.cap ?? L.earL);
  const O = '#FDB36C';
  const spot = (x: number, y: number, rx: number, ry: number, c: string, r = 0) => <Ellipse cx={x} cy={y} rx={rx} ry={ry} fill={soft(c)} transform={`rotate(${r} ${x} ${y})`} />;
  const low = -s.h * 0.2;
  const body = () => {
    if (L.spots?.length)
      return (
        <>
          {spot(s.w * 0.72, low, 30, 26, L.spots[0], 14)}
          {spot(-s.w * 0.8, low - 14, 22, 20, L.spots[1 % L.spots.length], -20)}
          {spot(-s.w * 0.2, 0, 24, 13, L.spots[L.spots.length - 1])}
        </>
      );
    switch (L.patches) {
      case 'calico':
        return (
          <>
            {spot(s.w * 0.74, low + 2, 31, 27, O, 14)}
            {spot(-s.w * 0.72, 0, 27, 21, '#43394F', 10)}
          </>
        );
      case 'elegcalico':
        return (
          <>
            {spot(s.w * 0.74, low, 32, 28, L.earR, 14)}
            {spot(-s.w * 0.7, -4, 28, 24, L.earL, -8)}
          </>
        );
      case 'tuxedo':
      case 'orange':
        return spot(0, -8, s.w * 0.56, s.h * 0.32, '#FFFFFF');
      case 'cap':
      case 'band':
      case 'blackcap':
      case 'earpatch':
        return (
          <>
            {spot(s.w * 0.76, low, 32, 28, L.cap ?? L.earL, 14)}
            {L.stripe ? <Path d={`M${s.w - 8} ${low - 22} q-18 4 -26 14 M${s.w} ${low - 6} q-20 2 -30 12`} stroke={L.stripe} strokeWidth={5} strokeLinecap="round" fill="none" /> : null}
          </>
        );
      case 'tabby':
        return <Path d={[-1, 1].map((m) => [0.46, 0.33, 0.2].map((y) => `M${m * (s.w + 4)} ${-s.h * y} q${-m * 16} 1 ${-m * 28} 9`).join('')).join('')} stroke={L.stripe} strokeWidth={6} strokeLinecap="round" fill="none" />;
      case 'tortie':
        return (
          <>
            <Path d={`M${fx} ${fy + 40} H${s.w + 10} V10 H${-s.w * 0.1} Q${fx - 16} ${fy + 70} ${fx} ${fy + 40}Z`} fill={cap} />
            {spot(-s.w * 0.62, low, 22, 15, L.cap ?? L.earR, -18)}
            {spot(s.w * 0.5, low - 6, 18, 13, L.fur, 12)}
          </>
        );
      default:
        return null;
    }
  };
  return (
    <>
      {body()}
      <G transform={`translate(${fx} ${fy - 13}) scale(${(s.top / 63) * 0.98 * (mirror ? -1 : 1)} 1)`}>
        {behind ? <BackMarks L={L} g="normal" /> : <HeadMarks L={L} g="normal" />}
      </G>
      {L.retro && !behind ? spot(fx + (mirror ? -30 : 30), fy + 30, 15, 9, O, mirror ? 14 : -14) : null}
      {L.eyePatch && !behind ? spot(fx + (mirror ? -EX : EX), fy - 3, 25, 22, L.eyePatch, mirror ? 12 : -12) : null}
      {L.git ? (
        <G transform={`translate(${s.w * 0.5} ${low}) scale(1.2)`}>
          <BranchSide />
        </G>
      ) : null}
    </>
  );
}

/** Motmot's fringe: five soft locks over his eyes */
const LOCKS = [[-34, 50, 0.92], [34, -46, 0.94], [-19, 25, 1.02], [20, -22, 1], [0, 3, 1.08]];
const Fringe = ({ L, s }: { L: CatLook; s: Shape }) => (
  <G transform={`translate(${s.face[0]} ${s.face[1] - 50})`}>
    {LOCKS.map(([x, r, k], i) => (
      <Path key={x} d="M-15 -46 C-18 -18 -9 -2 0 4 C9 -2 18 -18 15 -46 Q0 -58 -15 -46Z" transform={`translate(${x} ${Math.abs(x) * 0.12}) rotate(${r}) scale(${k * 1.05} ${k}) translate(0 48)`} fill={i % 2 ? '#FFC583' : '#FFD09A'} stroke={rimOf(L.fur)} strokeWidth={2.4} strokeLinejoin="round" />
    ))}
  </G>
);

type Art = { L: CatLook; pose: PoseName; id: string; eyes: Eyes; mouth: Mouth; gaze: Spot; wear?: Outfit | null; rim?: Rim; flick?: boolean; /** the whole picture is turned around: the marks on the face turn back, so they stay on their own side */ mirror?: boolean };
/** Everything but the tail behind and the arms that move. */
function MochiBody({ L, pose, id, eyes, mouth, gaze, wear, rim, flick, mirror }: Art) {
  const behind = pose === 'back';
  const s = shapeOf(L, pose);
  const pts = useMemo(() => outlinePts(s), [s]);
  const d = useMemo(() => blob(pts), [pts]);
  const k = dark(L.fur);
  const long = !!L.fluff || !!L.fringe;
  const hair = useMemo(() => (long ? puffs([...pts, pts[0]], 24, L.fringe ? 17 : 15, L.fringe ? 0.32 : 0.04).filter(([x, y]) => y < -10 && (y > -s.h * 0.8 || L.fringe || Math.abs(x) > s.top * 0.8)) : []), [long, pts, L.fringe, s]);
  const ny = s.face[1] + 36;
  const neck = `M${-s.w - 6} ${ny - 6} Q0 ${ny + 26} ${s.w + 6} ${ny - 6}`;
  const small = pose === 'curl' || pose === 'stretch' || pose === 'sniff';
  const kw = s.top / 66;
  return (
    <G>
      <Ears L={L} id={id} s={s} flick={flick} behind={behind} mirror={mirror} />
      {long ? <Puffs at={hair} c={L.fringe ? L.fur : L.fluff ?? L.fur} /> : null}
      {L.eight ? [-s.w - 2, -s.w * 0.7, s.w * 0.7, s.w + 2].map((x, i) => <Paw key={x} id={`${id}x${i}`} x={x} y={-7} c={L.feet} rx={17} ry={14} />) : null}
      <Clay id={`${id}n`} d={d} c={L.fur} w={long ? 0 : 3.2}>
        <Coat L={L} s={s} behind={behind} mirror={mirror} />
        {/* the turn of the big shape: shade on the right and near the ground, a soft light on the upper left */}
        <Path d={d} transform="translate(-9 -8)" fill="none" stroke={k ? '#140C24' : '#7A3F78'} strokeWidth={18} opacity={k ? 0.2 : 0.085} />
        <Ellipse cx={0} cy={4} rx={s.w * 1.05} ry={26} fill={k ? '#140C24' : '#7A3F78'} opacity={k ? 0.24 : 0.12} />
        <Ellipse cx={-s.top * 0.5} cy={-s.h * 0.87} rx={24} ry={8.5} fill="#FFFFFF" opacity={k ? 0.2 : 0.55} transform={`rotate(-24 ${-s.top * 0.5} ${-s.h * 0.87})`} />
        {rim ? <Path d={d} transform={`translate(${rim.dx} ${rim.dy})`} stroke={rim.color} strokeWidth={9} fill="none" opacity={rim.k ?? 0.75} /> : null}
        {L.collar && !(wear && NECK.includes(wear)) && !small ? <Path d={neck} stroke={L.collar} strokeWidth={L.retro ? 15 : 11} fill="none" /> : null}
      </Clay>
      {L.collar && !(wear && NECK.includes(wear)) && !small && !behind ? (
        <G transform={`translate(0 ${ny + 14}) scale(0.95)`}>
          {L.retro ? <Stone r={9} /> : L.git ? <DotTag /> : (
            <>
              <Circle cx={0} cy={0} r={8.6} fill="#FFDD74" stroke="#9A6A2A" strokeWidth={2.4} />
              <Path d="M-5.6 0 h11.2 M0 3 v2.6" stroke="#9A6A2A" strokeWidth={2.2} strokeLinecap="round" />
              <Circle cx={-2.8} cy={-3.8} r={2} fill="#FFF8DC" />
            </>
          )}
        </G>
      ) : null}
      {s.arms === 'down' || s.arms === 'one'
        ? [-1, 1].filter((m) => s.arms === 'down' || m > 0).map((m) => (
            <G key={m} transform={`translate(${m * s.w * 0.8} ${-s.h * 0.3}) rotate(${m * -20})`}>
              <Clay id={`${id}m${m}`} d={oval(0, 0, 13, 20)} c={L.feet === L.fur ? L.fur : L.feet} w={2.6} />
            </G>
          ))
        : null}
      {s.arms === 'belly'
        ? [[-58, -34, -16], [58, -34, 16], [-24, -14, -8], [24, -14, 8]].map(([x, y, r], i) => (
            <G key={x} transform={`translate(${x} ${y + 10}) rotate(${r}) scale(0.82)`}>
              <ArmUp id={`${id}y${i}`} c={L.fur} foot={L.feet} />
            </G>
          ))
        : null}
      {s.paws.map(([x, y], i) => <Paw key={i} id={`${id}w${i}`} x={x} y={y} c={L.pawSpot && i ? L.pawSpot : L.patches === 'tuxedo' ? '#FFFFFF' : L.feet} />)}
      {wear && NECK.includes(wear) ? (
        <G transform={`translate(${s.face[0]} ${s.face[1] - 22}) scale(${(s.w / 66).toFixed(3)} 1)`}>
          <Wear what={wear} behind={behind} />
        </G>
      ) : null}
      {behind ? null : (
        <G transform={`translate(${s.face[0]} ${s.face[1]})`}>
          <MochiFace L={L} id={id} eyes={eyes} mouth={mouth} gaze={gaze} mirror={mirror} />
        </G>
      )}
      {s.arms === 'lick' ? (
        <G transform={`translate(${-s.w * 0.62} ${-s.h * 0.26}) rotate(24) scale(0.92)`}>
          <ArmUp id={`${id}l`} c={L.fur} foot={L.feet} />
        </G>
      ) : null}
      {L.fringe && !behind && eyes !== 'heart' ? <Fringe L={L} s={s} /> : null}
      {wear && FACE.includes(wear) ? (
        <G transform={`translate(${s.face[0]} ${s.face[1] - 15}) scale(1.09)`}>
          <Wear what={wear} front behind={behind} />
        </G>
      ) : wear && !NECK.includes(wear) ? (
        <G transform={`translate(${s.face[0] * 0.4} ${-s.h + 47 * kw}) scale(${kw.toFixed(3)})`}>
          <Wear what={wear} />
          <Wear what={wear} front />
        </G>
      ) : null}
    </G>
  );
}
function MovingArm({ L, id, s, m }: { L: CatLook; id: string; s: Shape; m: number }) {
  const [x, y] = armSpot(s, m);
  return (
    <G transform={`translate(${x} ${y}) rotate(${m * 34})`}>
      <ArmUp id={`${id}u${m}`} c={L.fur} foot={L.feet} />
    </G>
  );
}
const upArms = (s: Shape) => (s.arms === 'one' ? [-1] : s.arms === 'both' ? [-1, 1] : []);

export function MochiFigure(c: Art & { shadow?: boolean }) {
  const s = shapeOf(c.L, c.pose);
  const tail = <MochiTail L={c.L} id={c.id} s={s} />;
  return (
    <G>
      {c.shadow === false ? null : <Ellipse cx={4} cy={3} rx={s.w * 1.06} ry={10} fill="#1A0E2A" opacity={0.26} />}
      <G transform={s.tilt ? `rotate(${s.tilt})` : undefined}>
        {s.tail === 'side' || s.tail === 'up' ? tail : null}
        {upArms(s).map((m) => <MovingArm key={m} L={c.L} id={c.id} s={s} m={m} />)}
        <MochiBody {...c} />
        {s.tail === 'front' || s.tail === 'hang' ? tail : null}
      </G>
    </G>
  );
}

// ---------- in the app ----------
type Box = { x: number; y: number; w: number; h: number };
const hat = (wear?: Outfit | null) => (wear && HATS.includes(wear) ? 74 : 0);
export const mochiBox = (L: CatLook, pose: PoseName, wear?: Outfit | null): Box => {
  const s = shapeOf(L, pose);
  const ears = L.retro || L.tallEars ? 50 : 34;
  const side = Math.max(s.w + 48, s.arms === 'one' || s.arms === 'both' ? s.w + 44 : 0) + (L.fluff ? 10 : 0) + (L.git ? 20 : 0);
  const up = s.h + Math.max(ears, hat(wear)) + 12;
  return { x: -side, y: -up, w: side * 2, h: up + (s.tail === 'hang' ? 76 : 18) };
};
export const mochiFaceBox = (L: CatLook, wear?: Outfit | null): Box => {
  const s = shapeOf(L, 'sit');
  const up = s.h + Math.max(L.retro || L.tallEars ? 48 : 32, hat(wear)) + 4;
  const half = Math.max(s.w + 6, up / 2 - 22);
  return { x: -half, y: -up, w: half * 2, h: up - 38 };
};
const Ground = 10;
const put = (b: Box, size: number) => {
  const k = size / 250;
  return { position: 'absolute' as const, left: size / 2 + b.x * k, top: size - (Ground - b.y) * k, width: b.w * k, height: b.h * k };
};
const STILL: Spot = [0, 0];
const BodyArt = React.memo(MochiBody);
const TailArt = React.memo(MochiTail);

export function MochiPicture(p: CatProps) {
  const id = 'm' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const { act, eyes, mouth, gaze } = faceOf(p, false);
  if (p.alive && !p.face) return <MochiAlive {...p} />;
  const pose = p.face ? 'sit' : p.pose ?? act.pose;
  const b = p.face ? mochiFaceBox(p.look, p.wear) : mochiBox(p.look, pose, p.wear);
  const art = { L: p.look, pose, id, eyes, mouth, gaze, wear: p.wear, rim: p.rim, mirror: p.flip && !p.face };
  if (p.face) {
    const [w, h] = b.w > b.h ? [p.size, (p.size * b.h) / b.w] : [(p.size * b.w) / b.h, p.size];
    return (
      <View style={{ width: p.size, height: p.size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={w} height={h} viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <MochiBody {...art} />
        </Svg>
      </View>
    );
  }
  const at = put(b, p.size);
  const s = shapeOf(p.look, pose);
  return (
    <View style={{ width: p.size, height: p.size, transform: p.flip ? [{ scaleX: -1 }] : [] }}>
      <Svg style={at} width={at.width} height={at.height} viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <MochiFigure {...art} shadow={p.shadow} />
      </Svg>
      {p.extras === false ? null : <Extras look={p.look} mood={p.mood} pose={pose} g="normal" size={p.size} flip={p.flip} shiny={p.shiny} spot={[s.face[0], s.face[1] - 6]} />}
    </View>
  );
}

function MochiAlive(p: CatProps) {
  const { look: L, size, mood } = p;
  const id = 'm' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const reduced = useReducedMotion();
  const [blinking, setBlinking] = useState(false);
  const [flick, setFlick] = useState(false);
  const [leg, setLeg] = useState(0);
  const { act, eyes, mouth, gaze } = faceOf(p, blinking);
  const pose: PoseName = p.walking ? WALK[leg] : p.pose ?? act.pose;
  const s = shapeOf(L, pose);
  const k = size / 250;
  const asleep = mood === 'sleep';
  const excited = mood === 'cheer' || mood === 'love' || mood === 'eat' || mood === 'scratch' || mood === 'wave';
  const jelly = useRef(new Animated.Value(0)).current;
  const tail = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (reduced) return;
    const a = swing(jelly, asleep ? 4200 : excited ? 760 : 2600);
    const b = swing(tail, asleep ? 4600 : excited ? 640 : 1900);
    a.start();
    b.start();
    return () => {
      a.stop();
      b.stop();
    };
  }, [reduced, asleep, excited, jelly, tail]);
  // a new mood makes the whole cat wobble once
  useEffect(() => {
    if (reduced) return;
    pop.setValue(0.93);
    Animated.spring(pop, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }).start();
  }, [mood, reduced, pop]);
  useEffect(() => {
    if (reduced || asleep) return;
    let t: ReturnType<typeof setTimeout>;
    const next = () => {
      t = setTimeout(() => {
        const [set, ms] = Math.random() < 0.3 ? [setFlick, 170] as const : [setBlinking, 140] as const;
        set(true);
        setTimeout(() => set(false), ms);
        next();
      }, 2300 + Math.random() * 3200);
    };
    next();
    return () => clearTimeout(t);
  }, [reduced, asleep]);
  useEffect(() => {
    if (!p.walking || reduced) return;
    const t = setInterval(() => setLeg((v) => (v + 1) % 4), 125);
    return () => clearInterval(t);
  }, [p.walking, reduced]);

  const b = mochiBox(L, pose, p.wear);
  const at = put(b, size);
  const box = `${b.x} ${b.y} ${b.w} ${b.h}`;
  const origin = (x: number, y: number) => ({ transformOrigin: `${((x - b.x) * k).toFixed(1)}px ${((y - b.y) * k).toFixed(1)}px` });
  const deep = excited ? 0.05 : asleep ? 0.028 : 0.02;
  const wag = asleep ? 1.5 : s.tail === 'front' ? 0 : excited ? 13 : 7;
  const base = tailOf(s).p[0];
  const Tail = (
    <Animated.View key="tail" pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0 }, origin(base[0], base[1]), { transform: [{ rotate: tail.interpolate({ inputRange: [-1, 1], outputRange: [`${-wag}deg`, `${wag}deg`] }) }] }]}>
      <Svg width={at.width} height={at.height} viewBox={box}>
        <TailArt L={L} id={id} s={s} />
      </Svg>
    </Animated.View>
  );
  return (
    <View style={{ width: size, height: size, transform: p.flip ? [{ scaleX: -1 }] : [] }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {p.shadow === false ? null : (
        <Svg style={at} width={at.width} height={at.height} viewBox={box}>
          <Ellipse cx={4} cy={3} rx={s.w * 1.06} ry={10} fill="#1A0E2A" opacity={0.26} />
        </Svg>
      )}
      <Animated.View
        pointerEvents="none"
        style={[
          at,
          origin(0, 0),
          {
            transform: [
              { rotate: `${(s.tilt ?? 0) + (act.tilt ?? 0) * 0.5}deg` },
              { scaleX: jelly.interpolate({ inputRange: [-1, 1], outputRange: [1 + deep * 0.8, 1 - deep * 0.8] }) },
              { scaleY: Animated.multiply(pop, jelly.interpolate({ inputRange: [-1, 1], outputRange: [1 - deep, 1 + deep] })) },
            ],
          },
        ]}
      >
        {s.tail === 'side' || s.tail === 'up' ? Tail : null}
        {upArms(s).map((m) => {
          const [x, y] = armSpot(s, m);
          return (
            <Animated.View key={m} style={[{ position: 'absolute', left: 0, top: 0 }, origin(x, y), { transform: [{ rotate: jelly.interpolate({ inputRange: [-1, 1], outputRange: [`${-10 * m}deg`, `${12 * m}deg`] }) }] }]}>
              <Svg width={at.width} height={at.height} viewBox={box}>
                <MovingArm L={L} id={id} s={s} m={m} />
              </Svg>
            </Animated.View>
          );
        })}
        <Svg width={at.width} height={at.height} viewBox={box}>
          <BodyArt L={L} pose={pose} id={id} eyes={eyes} mouth={mouth} gaze={gaze[0] || gaze[1] ? gaze : STILL} wear={p.wear} rim={p.rim} flick={flick} mirror={p.flip} />
        </Svg>
        {s.tail === 'front' || s.tail === 'hang' ? Tail : null}
      </Animated.View>
      {p.extras === false ? null : <Extras look={L} mood={mood} pose={pose} g="normal" size={size} flip={p.flip} alive={!reduced} shiny={p.shiny} spot={[s.face[0], s.face[1] - 6]} />}
    </View>
  );
}
