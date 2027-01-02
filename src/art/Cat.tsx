import React from 'react';
import { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import type { CatLook } from '../cats';
import { poseOf } from './eight';
import { blob, line, lum, mix, Pt, ribbon, symmetric } from './geom';
import { outline } from './outlines';
import { buildOf, isShaggy, tailPts, widthOf } from './parts';
import { Drawn, HEADS, Limb, pawShape, kind, Pose, PoseName, POSES, toesOf } from './poses';
import { BranchBrow, BranchSide, DotTag, ForkedTail, Muzzle, POINTY, Stone } from './Secret';
import { ShaggyArm, ShaggyBody, ShaggyHead, ShaggyTail } from './Shaggy';
import { HATS, NECK, Wear } from './Wear';

// Every cat in the drawn looks: Normal, Realistic and Storybook. A cat is four parts (tail, arm, body, head), so the same
// drawing works as one still picture and as layers that move on their own. Outline first, fur on top, markings
// clipped to the shape: one clear silhouette on any background.

export type Eyes = 'open' | 'smile' | 'sleep' | 'half' | 'grumpy' | 'heart' | 'dizzy';
export type Mouth = 'smile' | 'laugh' | 'meow' | 'wow' | 'yawn' | 'flat';
export type Outfit = 'bow' | 'flowers' | 'strawberry' | 'frog' | 'scarf' | 'party' | 'crown' | 'star' | 'beanie' | 'headphones' | 'witch' | 'chef' | 'salakot' | 'cowboy' | 'bunny' | 'grad' | 'glasses' | 'shades' | 'bowtie' | 'tie' | 'bandana' | 'pearls';
/** light that catches one side of the cat: where it comes from, and its color */
export type Rim = { color: string; dx: number; dy: number; k?: number };
export type Draw = {
  L: CatLook;
  g: Drawn;
  pose: PoseName;
  /** unique in the picture: names the clips and gradients */
  id: string;
  eyes: Eyes;
  mouth: Mouth;
  /** where the pupils point, in small steps */
  gaze: [number, number];
  wear?: Outfit | null;
  rim?: Rim;
  /** Motmot: the fringe bounces up and both eyes show */
  up?: boolean;
  /** one ear flicks */
  flick?: boolean;
};

// ---------- colors ----------
const TONE = {
  normal: { white: '#FFFAF6', orange: '#FDB36C', black: '#43394F', bars: '#E8924E', edge: '#5B3A5F', edgeDark: '#B8A7DE', edgeW: 6.4, shade: '#5B2F6E', deep: '#6B3A86', farDark: '#1E1430', far: '#8A5AA0', ink: '#5B3A5F', lid: '#4A2B50', lidDark: '#F6EEFF' },
  realistic: { white: '#FFFBF5', orange: '#F6A95C', black: '#2F2738', bars: '#DD8440', edge: '#3A2841', edgeDark: '#A08FC2', edgeW: 7, shade: '#3A1F52', deep: '#4A2468', farDark: '#0E0914', far: '#5B3A72', ink: '#3A2841', lid: '#2A1C31', lidDark: '#EFE7F7' },
  storybook: { white: '#FFF9EC', orange: '#F0A561', black: '#54443F', bars: '#C9743A', edge: '#5B3A2A', edgeDark: '#F0DCC0', edgeW: 5.2, shade: '#8A5234', deep: '#8A5234', farDark: '#2A1B14', far: '#A0704E', ink: '#5B3A2A', lid: '#4A2E20', lidDark: '#FFF3DF' },
};
/** Storybook: crayon strokes across the fur, and an ink line that never sits quite on the edge. */
const CRAYON = (() => {
  let d = '';
  for (let x = -140, i = 0; x < 420; x += 8.5, i++) d += `M${x + (i % 3) * 1.6} ${-130 + ((i * 37) % 23)} l${-128 - (i % 4) * 5} ${430 - ((i * 53) % 40)}`;
  return d;
})();
const Crayon = ({ dark, c }: { dark: boolean; c: string }) => <Path d={CRAYON} stroke={dark ? '#FFE9CF' : c} strokeWidth={2.4} strokeLinecap="round" fill="none" opacity={dark ? 0.13 : 0.12} />;
const Sketch = ({ d, E }: { d: string; E: string }) => <Path d={d} transform="translate(2.6 -2) rotate(0.7)" fill="none" stroke={E} strokeWidth={1.5} strokeLinejoin="round" opacity={0.6} />;
export const isDark = (L: CatLook) => lum(L.fur) < 0.32;
/** Normal draws black fur as a soft plum black, never pure black. */
const soften = (g: Drawn, c: string) => (g === 'realistic' ? c : g === 'storybook' ? (lum(c) < 0.2 ? mix(c, '#A07A5E', 0.3) : c.toUpperCase() === '#F6AE68' ? TONE.storybook.orange : mix(c, '#F6D9A8', 0.14)) : lum(c) < 0.2 ? mix(c, '#7B66A6', 0.24) : c.toUpperCase() === '#F6AE68' ? TONE.normal.orange : c);
/** The outline: plum on light fur, lilac on dark fur, so every cat stands out on any background. */
export const edgeOf = (g: Drawn, c: string) => (lum(c) < 0.33 ? TONE[g].edgeDark : TONE[g].edge);

const shapes = new WeakMap<Pt[], string>();
const shape = (p: Pt[], k = 0.8) => {
  let d = shapes.get(p);
  if (!d) shapes.set(p, (d = blob(p, k)));
  return d;
};
const MARK: Record<string, Pt[]> = {
  calicoL: [[-80, -60], [-8, -60], [-6, -24], [-10, 2], [-18, 22], [-32, 44], [-46, 62], [-80, 62]],
  calicoR: [[80, -60], [8, -60], [6, -24], [10, 2], [18, 22], [32, 44], [46, 62], [80, 62]],
  calicoTop: [[-22, -62], [22, -62], [15, -36], [0, -22], [-15, -36]],
  tuxedo: [[0, -18, 's'], [9, 2], [27, 17], [42, 62], [-42, 62], [-27, 17], [-9, 2]],
  cap: [[-80, -80], [80, -80], [80, 22], [50, 15], [30, 10], [13, -4], [6, -24], [0, -36], [-6, -24], [-13, -4], [-30, 10], [-50, 15], [-80, 22]],
  band: [[-80, -80], [80, -80], [80, 6], [52, -2], [30, -10], [12, -18], [0, -30], [-12, -18], [-30, -10], [-52, -2], [-80, 6]],
  capL: [[-80, -80], [-3, -80], [-3, -40], [-9, -24], [-26, -12], [-50, -4], [-80, 2]],
  capR: [[80, -80], [3, -80], [3, -40], [10, -20], [28, -4], [50, 12], [80, 26]],
  tortie: [[2, -60], [80, -60], [80, 60], [6, 60], [-3, 30], [3, 4], [8, -22]],
};

/** The coat's pattern on the face, drawn for Realistic and stretched a little for Normal's bigger head. */
export function HeadMarks({ L, g }: { L: CatLook; g: Drawn }) {
  const T = TONE[g];
  const S = (c: string) => soften(g, c);
  const cap = S(L.cap ?? L.earL);
  const ginger = (c: string) => (lum(c) > 0.4 ? S(c) : T.orange);
  const coat = () => {
    switch (L.patches) {
      case 'calico':
        return (
          <>
            <Path d={shape(MARK.calicoL)} fill={ginger(L.earL)} />
            <Path d={shape(MARK.calicoR)} fill={ginger(L.earR)} />
            <Path d={shape(MARK.calicoTop)} fill={T.black} />
          </>
        );
      case 'elegcalico':
        return (
          <>
            <Path d="M-80 -64 L-6 -64 Q-12 -28 -32 -10 Q-52 6 -80 12Z" fill={S(L.earL)} />
            <Path d="M80 -64 L16 -64 Q26 -30 40 -6 Q54 16 80 34Z" fill={S(L.earR)} />
            <Ellipse cx={-48} cy={22} rx={20} ry={14} fill={S(L.earR)} opacity={0.92} />
            <Path d="M-10 -64 Q8 -56 18 -38 Q4 -44 -10 -46Z" fill={S(L.earL)} opacity={0.85} />
          </>
        );
      case 'tuxedo':
        return <Path d={shape(MARK.tuxedo)} fill={T.white} />;
      case 'orange':
        return (
          <>
            <Ellipse cx={0} cy={31} rx={29} ry={21} fill={T.white} />
            <Path d="M-11 -40 q2 8 0 15 M0 -42 v18 M11 -40 q-2 8 0 15" stroke={T.bars} strokeWidth={5.2} fill="none" strokeLinecap="round" />
          </>
        );
      case 'cap':
        return (
          <>
            <Path d={shape(MARK.cap)} fill={cap} />
            {L.stripe ? <Path d="M-21 -37 q3 8 1 13 M21 -37 q-3 8 -1 13 M-34 -28 q5 6 4 11 M34 -28 q-5 6 -4 11" stroke={L.stripe} strokeWidth={4.6} fill="none" strokeLinecap="round" /> : null}
          </>
        );
      case 'band':
        return (
          <>
            <Path d={shape(MARK.band)} fill={cap} />
            {L.stripe ? <Path d="M-14 -38 q3 8 1 13 M14 -38 q-3 8 -1 13 M-30 -31 q4 7 4 12 M30 -31 q-4 7 -4 12 M0 -42 v8" stroke={g !== 'realistic' ? mix(L.stripe, '#7B66A6', 0.2) : L.stripe} strokeWidth={4.6} fill="none" strokeLinecap="round" /> : null}
          </>
        );
      case 'blackcap':
        return (
          <>
            <Path d={shape(MARK.capL)} fill={cap} />
            <Path d={shape(MARK.capR)} fill={cap} />
          </>
        );
      case 'earpatch':
        return (
          <>
            <Ellipse cx={-34} cy={-32} rx={25} ry={15} fill={cap} transform="rotate(-24 -34 -32)" />
            <Ellipse cx={36} cy={-32} rx={29} ry={18} fill={cap} transform="rotate(22 36 -32)" />
          </>
        );
      case 'points':
        return (
          <>
            <Ellipse cx={0} cy={15} rx={44} ry={31} fill={cap} opacity={0.26} />
            <Ellipse cx={0} cy={26} rx={27} ry={22} fill={mix(cap, '#8A6A60', g !== 'realistic' ? 0.25 : 0)} opacity={0.9} />
          </>
        );
      case 'tabby':
        return (
          <>
            <Path d="M-20 -24 L-15 -40 L-8 -27 L0 -42 L8 -27 L15 -40 L20 -24" stroke={L.stripe} strokeWidth={5.1} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <Path d="M-60 -4 q10 1 16 6 M-62 10 q9 0 15 4 M60 -4 q-10 1 -16 6 M62 10 q-9 0 -15 4" stroke={L.stripe} strokeWidth={5.1} fill="none" strokeLinecap="round" />
            <Ellipse cx={0} cy={31} rx={25} ry={17} fill={L.muzzle ?? T.white} />
          </>
        );
      case 'tortie':
        return (
          <>
            <Path d={shape(MARK.tortie)} fill={cap} />
            <Ellipse cx={-34} cy={-23} rx={12} ry={7} fill={cap} transform="rotate(-20 -34 -23)" />
            <Ellipse cx={-49} cy={24} rx={7} ry={5} fill={cap} />
            <Ellipse cx={42} cy={-25} rx={9} ry={6} fill={S(L.fur)} />
          </>
        );
      default:
        return null;
    }
  };
  return (
    <G transform={g !== 'realistic' ? 'scale(1.2 1.16)' : undefined}>
      {coat()}
      {L.git ? (
        <>
          <Muzzle c={T.white} />
          <BranchBrow />
        </>
      ) : null}
      {/* the little things that make a cat herself: Marble's M, Dyno's eyebrows and nose */}
      {L.brow && L.browStyle === 'streaks' ? <Path d="M-12 -45 q2 10 0 19 M-4 -46 q1 12 0 22 M4 -46 q-1 12 0 22 M12 -45 q-2 10 0 19 M-37 -13 q9 -7 18 -3 M19 -16 q9 -4 18 3" stroke={L.brow} strokeWidth={3.8} fill="none" strokeLinecap="round" /> : null}
      {L.brow && L.browStyle === 'arcs' ? <Path d="M-44 -10 q15 -12 30 -4 M14 -14 q15 -8 30 4 M0 -37 v14" stroke={L.brow} strokeWidth={4.6} fill="none" strokeLinecap="round" /> : null}
      {L.crownSpot ? <Ellipse cx={-21} cy={-35} rx={7} ry={4.6} fill={S(L.crownSpot)} /> : null}
      {L.noseMask ? (
        <>
          <Path d="M-5 -17 Q0 -21 5 -17 L9 17 Q0 25 -9 17Z" fill={L.noseMask} opacity={0.8} />
          {[[-17, 30], [-23, 36], [17, 30], [23, 36]].map(([x, y]) => (
            <Circle key={`${x}`} cx={x} cy={y} r={1.8} fill={L.noseMask} />
          ))}
        </>
      ) : null}
    </G>
  );
}

// ---------- the face ----------
const EYE = { normal: { x: 33, y: 14, rx: 16.6, ry: 18.8 }, realistic: { x: 27, y: 8.4, rx: 14.6, ry: 16.8 }, storybook: { x: 32, y: 14, rx: 12.6, ry: 14.6 } };
export const heart = (x: number, y: number, k = 1) =>
  `M${x} ${y + 9 * k} C${x - 14 * k} ${y - 1 * k} ${x - 11 * k} ${y - 12 * k} ${x - 5 * k} ${y - 11 * k} Q${x - 1 * k} ${y - 11 * k} ${x} ${y - 6.5 * k} Q${x + 1 * k} ${y - 11 * k} ${x + 5 * k} ${y - 11 * k} C${x + 11 * k} ${y - 12 * k} ${x + 14 * k} ${y - 1 * k} ${x} ${y + 9 * k}Z`;

/** One big glossy eye: dark on top, the cat's own color glowing at the bottom. */
export function Eye({ g, x, id, gaze, narrow }: { g: Drawn; x: number; id: string; gaze: [number, number]; /** a cat's narrow pupil (MengV1) */ narrow?: boolean }) {
  const [lx, ly] = gaze;
  if (g === 'realistic')
    return (
      <G transform={`translate(${x} 9)`}>
        <Ellipse cx={0} cy={-0.6} rx={14.6} ry={16.8} fill="#21172A" />
        <Ellipse cx={lx * 0.4} cy={1.2 + ly * 0.4} rx={12.2} ry={13.6} fill={`url(#${id}i)`} />
        <Ellipse cx={lx} cy={ly - 0.6} rx={narrow ? 4.8 : 8} ry={narrow ? 11.6 : 10.6} fill="#1A1220" />
        <Circle cx={-4 + lx * 0.7} cy={-5.6 + ly * 0.7} r={5.1} fill="#FFFFFF" />
        <Circle cx={4.6 + lx * 0.7} cy={6 + ly * 0.7} r={2.5} fill="#FFFFFF" />
      </G>
    );
  if (g === 'storybook')
    // a small inked eye with a flat color, like a picture in an old book
    return (
      <G transform={`translate(${x} 14)`}>
        <Ellipse cx={0} cy={0} rx={12.6} ry={14.6} fill={`url(#${id}i)`} stroke="#33211A" strokeWidth={3.4} />
        <Ellipse cx={lx * 0.7} cy={ly * 0.6} rx={narrow ? 6.4 : 9.4} ry={narrow ? 11 : 11.2} fill="#33211A" />
        <Circle cx={4 + lx * 0.6} cy={5 + ly * 0.6} r={1.8} fill="#FFFDF5" />
        <Circle cx={-3 + lx * 0.6} cy={-4.4 + ly * 0.6} r={4.2} fill="#FFFDF5" />
      </G>
    );
  return (
    <G transform={`translate(${x} 14)`}>
      <Ellipse cx={0} cy={0} rx={16.6} ry={18.8} fill="#2A1C33" />
      <Ellipse cx={lx * 0.3} cy={1.8 + ly * 0.3} rx={14} ry={15.6} fill={`url(#${id}i)`} />
      <Ellipse cx={lx * 0.8} cy={(narrow ? -0.6 : -2.6) + ly * 0.7} rx={narrow ? 6 : 10.6} ry={narrow ? 13.6 : 12} fill="#21162A" />
      <Path d={`M-9.5 ${10 + ly * 0.3} Q0 17.5 9.5 ${10 + ly * 0.3} Q0 13 -9.5 ${10 + ly * 0.3}Z`} fill="#FFFFFF" opacity={0.55} />
      <Circle cx={-5.2 + lx * 0.6} cy={-7 + ly * 0.6} r={6.3} fill="#FFFFFF" />
      <Circle cx={6.4 + lx * 0.6} cy={4.6 + ly * 0.6} r={3.1} fill="#FFFFFF" />
      <Circle cx={6.2 + lx * 0.6} cy={-9.6 + ly * 0.6} r={1.9} fill="#FFFFFF" />
    </G>
  );
}
const irisStops = (g: Drawn, iris: string) =>
  g === 'storybook'
    ? [[0, mix(iris, '#FFF4DC', 0.12)], [1, mix(iris, '#FFF4DC', 0.34)]]
    : g === 'normal'
    ? [[0.2, mix(iris, '#2A1C33', 0.55)], [0.62, mix(iris, '#FFD0A0', 0.08)], [1, mix(iris, '#FFFFFF', 0.5)]]
    : [[0.1, mix(iris, '#1F1626', 0.3)], [0.55, iris], [1, mix(iris, '#FFFFFF', 0.45)]];
export function Iris({ g, id, iris }: { g: Drawn; id: string; iris: string }) {
  return (
    <LinearGradient id={`${id}i`} x1="0" y1="0" x2="0" y2="1">
      {irisStops(g, iris).map(([o, c]) => (
        <Stop key={o} offset={o} stopColor={c as string} />
      ))}
    </LinearGradient>
  );
}
const SPIRAL = 'M0 0 q2 -4 5 -1 q3 5 -3 8 q-9 2 -10 -7 q1 -11 12 -10 q10 3 8 13';
/** Closed, heart-shaped or dizzy eyes: everything that isn't the big glossy one. */
export function OtherEyes({ g, eyes, ink }: { g: Drawn; eyes: Eyes; ink: string }) {
  const { x, y } = EYE[g];
  const w = g !== 'realistic' ? 14 : 12;
  const sw = g !== 'realistic' ? 5 : 4.5;
  if (eyes === 'heart')
    return (
      <>
        {[-x, x].map((cx) => (
          <Path key={cx} d={heart(cx, y + 1, g !== 'realistic' ? 1.45 : 1.25)} fill="#FF5F93" stroke="#7B2750" strokeWidth={3} strokeLinejoin="round" />
        ))}
      </>
    );
  if (eyes === 'dizzy')
    return (
      <>
        {[-x, x].map((cx, i) => (
          <G key={cx} transform={`translate(${cx} ${y})${i ? ' scale(-1 1)' : ''}`}>
            <Circle cx={0} cy={0} r={w + 1} fill="#FFFFFF" stroke="#2A1C33" strokeWidth={2.6} />
            <Path d={SPIRAL} stroke="#2A1C33" strokeWidth={3} fill="none" strokeLinecap="round" />
          </G>
        ))}
      </>
    );
  const d = eyes === 'sleep' ? [1, 11] : [5, -18];
  return <Path d={[-x, x].map((cx) => `M${cx - w} ${y + d[0]} q${w} ${d[1]} ${w * 2} 0`).join(' ')} stroke={ink} strokeWidth={sw} fill="none" strokeLinecap="round" />;
}
/** The mouth, in Normal's own space (Realistic moves it up 8). */
export function MouthArt({ g, mouth, ink }: { g: Drawn; mouth: Mouth; ink: string }) {
  const s = { stroke: ink, strokeWidth: 3, strokeLinejoin: 'round' as const };
  switch (mouth) {
    case 'meow':
      return (
        <>
          <Path d="M-9 36 Q0 33.5 9 36 Q9.5 49 0 50 Q-9.5 49 -9 36Z" fill="#B23F66" {...s} />
          <Path d="M-5.5 45.5 Q0 40.5 5.5 45.5 Q3 48.5 0 48.5 Q-3 48.5 -5.5 45.5Z" fill="#FFA9BF" />
        </>
      );
    case 'laugh':
      return <Path d="M-10 35.5 Q-5 40 0 35.5 Q5 40 10 35.5 Q8.5 45.5 0 46 Q-8.5 45.5 -10 35.5Z" fill="#B23F66" {...s} />;
    case 'wow':
      return <Ellipse cx={0} cy={40} rx={4.6} ry={5.6} fill="#B23F66" {...s} />;
    case 'yawn':
      return (
        <>
          <Path d="M-11 35 Q0 31.5 11 35 Q14 54 0 55.5 Q-14 54 -11 35Z" fill="#A33A60" {...s} />
          <Path d="M-8 48.5 Q0 41 8 48.5 Q5 53.6 0 53.8 Q-5 53.6 -8 48.5Z" fill="#FFA9BF" />
          <Path d="M-7.5 35 l2.4 5 l2.4 -5.4Z M7.5 35 l-2.4 5 l-2.4 -5.4Z" fill="#FFFFFF" />
        </>
      );
    case 'flat':
      return <Path d="M-8.5 40 Q-4 34.6 0 38 Q4 34.6 8.5 40" stroke={ink} strokeWidth={3.3} fill="none" strokeLinecap="round" />;
    default:
      return <Path d={g !== 'realistic' ? 'M-9 35.2 Q-4.5 41.5 0 35.6 Q4.5 41.5 9 35.2' : 'M0 33 v2.6 M-10 35 Q-5 41.5 0 35.6 Q5 41.5 10 35'} stroke={ink} strokeWidth={g !== 'realistic' ? 3.4 : 3.2} fill="none" strokeLinecap="round" />;
  }
}
const NOSE = 'M-5.4 27.6 Q0 24.4 5.4 27.6 Q3.6 32.4 0 33 Q-3.6 32.4 -5.4 27.6Z';
const BIG_NOSE = 'M-7.5 27 Q0 22.5 7.5 27 Q5 33 0 34 Q-5 33 -7.5 27Z';
const WHISKERS_OF = { normal: 'M-82 24 L-66 28 M-81 40 L-66 38 M82 24 L66 28 M81 40 L66 38', realistic: 'M-74 16 L-55 21 M-73 33 L-54 30 M74 16 L55 21 M73 33 L54 30' };
const WHISKERS = { ...WHISKERS_OF, storybook: WHISKERS_OF.normal };
const CHEEK_SHADE_OF = {
  normal: blob([[-100, 30], [-52, 50], [0, 56], [48, 47], [80, 12], [100, 4], [100, 90], [-100, 90]]),
  realistic: blob([[-80, 20], [-40, 42], [0, 47], [40, 38], [66, 4], [84, 0], [84, 80], [-80, 80]]),
};
const CHEEK_SHADE = { ...CHEEK_SHADE_OF, storybook: CHEEK_SHADE_OF.normal };
const EAR_HAIR_OF = { normal: 'M36 -36 q2 -12 8 -19 M45 -34 q3 -9 6 -14', realistic: 'M27 -30 q1 -13 7 -22 M35 -28 q2 -10 6 -16' };
const EAR_HAIR = { ...EAR_HAIR_OF, storybook: EAR_HAIR_OF.normal };

/** The head, facing us. (0, 0) is its middle; it is about 146 wide in Normal and 120 in Realistic. */
/** The coat on the back of the head: the colors run down from the ears, and there is no white face. */
export function BackMarks({ L, g }: { L: CatLook; g: Drawn }) {
  const S = (c: string) => soften(g, c);
  // seen from behind, left and right change places
  const [l, r] = L.patches === 'calico' ? [TONE[g].orange, TONE[g].black] : [S(L.cap ?? L.earR), S(L.cap ?? L.earL)];
  const plain = L.patches === 'points' || L.patches === 'tuxedo' || L.patches === 'orange' || L.patches === 'earpatch';
  return (
    <>
      {plain ? null : (
        <>
          <Path d="M-100 -90 H0 Q-4 -20 -22 8 Q-50 34 -100 30Z" fill={l} />
          <Path d="M100 -90 H0 Q4 -24 24 0 Q50 26 100 34Z" fill={r} />
        </>
      )}
      {L.stripe && L.patches !== 'tortie' ? <Path d="M-16 -46 q3 14 0 28 M0 -48 q2 18 0 36 M16 -46 q-3 14 0 28" stroke={S(L.stripe)} strokeWidth={6} strokeLinecap="round" fill="none" /> : null}
    </>
  );
}
export function Head({ L, g, id, eyes, mouth, gaze, rim, flick, pose }: Pick<Draw, 'L' | 'g' | 'id' | 'eyes' | 'mouth' | 'gaze' | 'rim' | 'flick'> & { pose?: PoseName }) {
  const behind = pose === 'back';
  const T = TONE[g];
  const N = g !== 'realistic';
  const B = g === 'storybook';
  const fur = soften(g, L.fur);
  const dark = isDark(L);
  const E = edgeOf(g, L.fur);
  const H = HEADS[g];
  const d = shape(L.tom ? H.tom : L.chonk ? H.chonk : H.head, 1);
  const [ear, earIn] = L.retro ? POINTY[g] : L.tallEars ? [H.earTall, H.earTallIn] : L.tom ? [H.earTom, H.earTomIn] : [H.ear, H.earIn];
  const tuft = !!L.fluff && !L.plainEars;
  const inner = N ? mix(L.innerEar, '#FF9DB8', dark ? 0.35 : 0.2) : L.innerEar;
  const ink = L.patches === 'points' || (dark && L.patches !== 'tuxedo') ? '#FBF3FF' : T.ink;
  const open = eyes === 'open' || eyes === 'half' || eyes === 'grumpy';
  const { x: ex, y: ey, rx, ry } = EYE[g];
  const lids = open && (eyes !== 'open' || L.lids || L.tom);
  const pink = L.retro ? '#E07BE8' : '#FF7BA6';
  const blush = N ? { x: 54, y: 36, rx: 17, ry: 11 } : { x: 43, y: 28, rx: 15, ry: 9 };
  return (
    <G>
      <Defs>
        <ClipPath id={`${id}h`}>
          <Path d={d} />
        </ClipPath>
        <Iris g={g} id={id} iris={L.iris} />
        <LinearGradient id={`${id}f`} x1="0" y1="0" x2={N ? '0.3' : '0.35'} y2="1">
          <Stop offset="0" stopColor={mix(fur, '#FFFFFF', B ? 0.08 : dark ? 0.12 : N ? 0.4 : 0.35)} />
          <Stop offset={N ? '0.5' : '0.55'} stopColor={fur} />
          <Stop offset="1" stopColor={B ? mix(fur, dark ? '#2A1B14' : '#C98F5E', 0.24) : N ? mix(fur, dark ? '#2A1C40' : L.shade, 0.75) : L.shade} />
        </LinearGradient>
        <RadialGradient id={`${id}b`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={pink} stopOpacity={N ? 0.8 : 0.72} />
          <Stop offset="0.55" stopColor={pink} stopOpacity={N ? 0.5 : 0.36} />
          <Stop offset="1" stopColor={pink} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id={`${id}g`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={dark ? 0.24 : 0.5} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      {[-1, 1].map((s) => {
        const c = s < 0 !== behind ? L.earL : L.earR;
        const e = tuft ? outline(`${kind(g)}.tuftEar`) : shape(ear, 1);
        return (
          <G key={s} transform={`scale(${s} 1)${flick && s < 0 ? ' rotate(13 40 -20)' : ''}`}>
            <Path d={e} fill={soften(g, c)} stroke={edgeOf(g, c)} strokeWidth={T.edgeW} strokeLinejoin="round" />
            <Path d={e} fill={soften(g, c)} />
            {behind ? null : (
              <>
                <Path d={shape(earIn, 1)} fill={inner} />
                <Path d={EAR_HAIR[g]} stroke={mix(inner, '#FFFFFF', 0.58)} strokeWidth={3.2} strokeLinecap="round" fill="none" />
              </>
            )}
          </G>
        );
      })}
      <Path d={d} fill={fur} stroke={E} strokeWidth={T.edgeW} strokeLinejoin="round" />
      <Path d={d} fill={`url(#${id}f)`} />
      <G clipPath={`url(#${id}h)`}>
        {behind ? <BackMarks L={L} g={g} /> : <HeadMarks L={L} g={g} />}
        {behind ? null : L.retro ? <Ellipse cx={N ? 27 : 22} cy={N ? 43 : 35} rx={N ? 13 : 11} ry={N ? 8 : 7} fill={T.orange} transform={N ? 'rotate(-14 27 43)' : 'rotate(-14 22 35)'} /> : null}
        {L.eyePatch && !behind ? <Ellipse cx={ex} cy={ey - 6} rx={rx * 1.72} ry={ry * 1.3} fill={soften(g, L.eyePatch)} transform={`rotate(-12 ${ex} ${ey - 6})`} /> : null}
        {/* soft shade under the cheeks, light from the upper left */}
        <Path d={CHEEK_SHADE[g]} fill={T.shade} opacity={dark ? 0.28 : 0.11} />
        {B ? <Crayon dark={dark} c={T.shade} /> : <Ellipse cx={N ? -26 : -22} cy={N ? -27 : -24} rx={N ? 48 : 40} ry={N ? 30 : 26} fill={`url(#${id}g)`} />}
        {rim ? <Path d={d} transform={`translate(${rim.dx} ${rim.dy})`} stroke={rim.color} strokeWidth={9} fill="none" opacity={rim.k ?? 0.75} /> : null}
        {behind ? null : B ? (
          <>
            <Path d="M-54 25 a11.5 10.5 0 1 0 0.1 0Z M54 25 a11.5 10.5 0 1 0 0.1 0Z" fill="#F0787E" opacity={dark ? 0.5 : 0.42} />
            <Path d="M-60 40 l4 -8 M-54 41 l4 -8 M48 41 l4 -8 M54 40 l4 -8" stroke="#B9434F" strokeWidth={2.2} strokeLinecap="round" opacity={0.6} />
          </>
        ) : (
          <>
            <Ellipse cx={-blush.x} cy={blush.y} rx={blush.rx} ry={blush.ry} fill={`url(#${id}b)`} />
            <Ellipse cx={blush.x} cy={blush.y} rx={blush.rx} ry={blush.ry} fill={`url(#${id}b)`} />
          </>
        )}
      </G>
      <Path d={d} fill="none" stroke={E} strokeWidth={2.4} strokeLinejoin="round" />
      {B ? <Sketch d={d} E={E} /> : null}
      {behind ? null : (
      <>
      {open ? (
        <>
          <Eye g={g} x={-ex} id={id} gaze={gaze} narrow={L.retro} />
          <Eye g={g} x={ex} id={id} gaze={gaze} narrow={L.retro} />
        </>
      ) : (
        <OtherEyes g={g} eyes={eyes} ink={dark ? T.lidDark : T.lid} />
      )}
      {lids
        ? [-1, 1].map((s) => {
            // heavy lids: they cover the top of the eye, so the markings around it stay
            const y = eyes === 'grumpy' ? (N ? -4 : -1) : N ? -6 : -3.5;
            const [a, b] = [rx + 0.4, ry + 0.4];
            const w = a * Math.sqrt(1 - (y / b) ** 2);
            const tone = L.patches === 'calico' ? T.orange : L.patches === 'cap' || L.patches === 'band' ? soften(g, L.cap ?? L.earL) : fur;
            return (
              <G key={s} transform={`translate(${ex * s} ${ey}) scale(${s} 1)`}>
                <Path d={`M${-w} ${y} A${a} ${b} 0 0 1 ${w} ${y} Q0 ${y - 3.4} ${-w} ${y}Z`} fill={mix(tone, dark ? '#FFFFFF' : N ? '#C4567E' : '#5A2E4E', dark ? 0.14 : 0.11)} />
                <Path d={`M${-w - 1} ${eyes === 'grumpy' ? y + 3 : y} Q0 ${y - 3.4} ${w + 1} ${y}`} stroke={dark ? T.edgeDark : T.lid} strokeWidth={4.2} strokeLinecap="round" fill="none" />
              </G>
            );
          })
        : null}
      {L.glasses ? (
        <Path
          d={N ? 'M-55 14 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0 M11 14 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0 M-11 11 q11 -7 22 0' : 'M-46 9 a19 19.5 0 1 0 38 0 a19 19.5 0 1 0 -38 0 M8 9 a19 19.5 0 1 0 38 0 a19 19.5 0 1 0 -38 0 M-8 6 q8 -5 16 0'}
          stroke={L.patches === 'elegcalico' ? '#D6A44B' : dark ? '#E4D4FF' : N ? '#8E6CC8' : '#6E55A6'}
          strokeWidth={L.patches === 'elegcalico' ? (N ? 3.4 : 2.8) : N ? 4.2 : 3.6}
          fill="none"
        />
      ) : null}
      <G transform={N ? undefined : 'translate(0 -8)'}>
        {L.fluff && L.muzzle ? (
          <>
            <Ellipse cx={-10.5} cy={36} rx={14} ry={10} fill={soften(g, L.muzzle)} />
            <Ellipse cx={10.5} cy={36} rx={14} ry={10} fill={soften(g, L.muzzle)} />
          </>
        ) : null}
        <Path d={L.bigNose ? BIG_NOSE : NOSE} fill={N ? mix(L.nose, '#FF8FB0', dark ? 0.35 : 0.2) : L.nose} />
        <MouthArt g={g} mouth={mouth} ink={ink} />
      </G>
      <Path d={WHISKERS[g]} stroke={dark ? '#F4EEFA' : T.ink} strokeWidth={2.5} strokeLinecap="round" opacity={0.82} />
      </>
      )}
    </G>
  );
}

// ---------- the body ----------
function BodyMarks({ L, g, P }: { L: CatLook; g: Drawn; P: Pose }) {
  const T = TONE[g];
  const S = (c: string) => soften(g, c);
  const cap = S(L.cap ?? L.earL);
  const patch = (p: Pt[], c: string) => <Path d={shape(p)} fill={S(c)} />;
  if (L.git)
    return (
      <>
        {patch(P.bib, T.white)}
        <G transform={`translate(${P.spot[0] - 5} ${P.spot[1] - 3}) rotate(${P.spot[4]})`}>
          <BranchSide />
        </G>
      </>
    );
  if (L.retro) return patch(P.haunch, T.orange);
  if (L.spots?.length && L.patches !== 'calico' && L.patches !== 'elegcalico')
    return (
      <>
        {patch(P.haunch, L.spots[0])}
        {patch(P.shoulder, L.spots[1 % L.spots.length])}
        {patch(P.saddle, L.spots[L.spots.length - 1])}
      </>
    );
  switch (L.patches) {
    case 'calico':
      return (
        <>
          {patch(P.saddle, T.orange)}
          {patch(P.haunch, T.orange)}
          <Ellipse cx={P.spot[0]} cy={P.spot[1]} rx={P.spot[2]} ry={P.spot[3]} fill={T.black} transform={`rotate(${P.spot[4]} ${P.spot[0]} ${P.spot[1]})`} />
        </>
      );
    case 'elegcalico':
      return (
        <>
          {patch(P.saddle, L.earR)}
          {patch(P.haunch, L.earL)}
          <Ellipse cx={P.spot[0]} cy={P.spot[1]} rx={P.spot[2] * 0.9} ry={P.spot[3] * 0.9} fill={S(L.earR)} transform={`rotate(${P.spot[4]} ${P.spot[0]} ${P.spot[1]})`} />
        </>
      );
    case 'tuxedo':
      return patch(P.bib, T.white);
    case 'orange':
      return (
        <>
          {patch(P.bib, T.white)}
          {patch(P.shoulder, T.white)}
          <Path d={P.stripes} stroke={T.bars} strokeWidth={6} strokeLinecap="round" fill="none" />
        </>
      );
    case 'cap':
      return (
        <>
          {patch(P.saddle, cap)}
          {patch(P.haunch, cap)}
        </>
      );
    case 'band':
      return (
        <>
          {patch(P.saddle, cap)}
          {patch(P.haunch, cap)}
          {L.stripe ? <Path d={P.stripes} stroke={L.stripe} strokeWidth={5} strokeLinecap="round" fill="none" /> : null}
        </>
      );
    case 'blackcap':
    case 'earpatch':
      return patch(P.haunch, cap);
    case 'points':
      return (
        <>
          {patch(P.haunch, mix(L.fur, cap, 0.26))}
          {patch(P.saddle, mix(L.fur, cap, 0.17))}
        </>
      );
    case 'tabby':
      return <Path d={P.stripes} stroke={L.stripe} strokeWidth={6} strokeLinecap="round" fill="none" />;
    case 'tortie':
      return (
        <>
          {patch(P.haunch, cap)}
          {patch(P.shoulder, cap)}
          {patch(P.saddle, L.stripe ?? cap)}
        </>
      );
    default:
      return null;
  }
}

/** One group of parts that touch: a single outline around all of them, then the fur, then what is inside. */
function Shape({ id, d, fill, E, w, rim, thin, book, children }: { book?: boolean; id: string; d: string; fill: string; E: string; w: number; rim?: Rim; thin?: boolean; children?: React.ReactNode }) {
  const k = thin ? 0.3 : 1;
  return (
    <G>
      <Defs>
        <ClipPath id={id}>
          <Path d={d} />
        </ClipPath>
      </Defs>
      <Path d={d} fill={E} stroke={E} strokeWidth={w} strokeLinejoin="round" />
      <Path d={d} fill={fill} />
      <G clipPath={`url(#${id})`}>
        {children}
        {book ? <Crayon dark={lum(fill) < 0.33} c={TONE.storybook.shade} /> : null}
        {rim ? <Path d={d} transform={`translate(${rim.dx * k} ${rim.dy * k})`} stroke={rim.color} strokeWidth={thin ? 5 : 9} fill="none" opacity={(rim.k ?? 0.75) * (thin ? 0.8 : 1)} /> : null}
      </G>
      <Path d={d} fill="none" stroke={E} strokeWidth={2.4} strokeLinejoin="round" />
      {book ? <Sketch d={d} E={E} /> : null}
    </G>
  );
}

/** the part of a leg that wears a sock (two shapes, drawn one after the other) */
const sock = (g: Drawn, pose: PoseName, l: Limb): string[] => {
  const n = l.p.length;
  if (n === 2 && !l.up) return [pawShape(g, l)];
  const [a, b] = [l.p[n - 2], l.p[n - 1]];
  const far = l.up ? 0.6 : pose.startsWith('walk') || pose === 'stretch' ? 0.35 : 0.88;
  const m: Pt = [a[0] + (b[0] - a[0]) * far, a[1] + (b[1] - a[1]) * far];
  return [ribbon([m, b, [l.paw[0], l.paw[1] + (l.up ? 2 : -9)]], [16, 16, 16.5], 4), pawShape(g, l)];
};
const socked = (L: CatLook) => L.feet !== L.fur || L.patches === 'tuxedo';
const ringed = (L: CatLook) => L.patches === 'tabby' || L.patches === 'band' || L.patches === 'orange';

/** pink toe beans on a raised paw */
export function Beans({ limbs, dark }: { limbs: Limb[]; dark?: boolean }) {
  return (
    <G fill={dark ? '#D98AA8' : '#FF9DB8'}>
      {limbs.filter((l) => l.up).map(({ paw: [x, y, k] }) => (
        <React.Fragment key={`${x}`}>
          <Ellipse cx={x} cy={y + 5 * k} rx={7 * k} ry={5.4 * k} />
          <Ellipse cx={x - 8.2 * k} cy={y - 3.4 * k} rx={2.9 * k} ry={3.5 * k} />
          <Ellipse cx={x} cy={y - 6.6 * k} rx={2.9 * k} ry={3.5 * k} />
          <Ellipse cx={x + 8.2 * k} cy={y - 3.4 * k} rx={2.9 * k} ry={3.5 * k} />
        </React.Fragment>
      ))}
    </G>
  );
}

const Toes = ({ limbs, E }: { limbs: Limb[]; E: string }) => (
  <>
    {limbs.filter((l) => !l.up).map((l, i) => (
      <Path key={i} d={toesOf(l)} stroke={E} strokeWidth={2.8} strokeLinecap="round" fill="none" opacity={0.72} />
    ))}
  </>
);

export function CatTail(c: Draw) {
  const { L, g, pose, id, rim } = c;
  if (isShaggy(L)) return <ShaggyTail {...c} />;
  const P = poseOf(g, pose, L);
  const T = TONE[g];
  if (L.git) return <ForkedTail g={g} id={id} main={outline(`${kind(g)}.${pose}.slim.tail`)} tail={P.tail} ground={P.ground} fur={soften(g, L.tail)} E={edgeOf(g, L.tail)} w={T.edgeW} shade={T.shade} rim={rim} />;
  return (
    <Shape book={g === 'storybook'} id={`${id}t`} d={outline(`${kind(g)}.${pose}.${buildOf(L)}.tail`)} fill={soften(g, L.tail)} E={edgeOf(g, L.tail)} w={T.edgeW} rim={rim} thin>
      {ringed(L) ? <Path d={line(P.tail)} stroke={L.stripe ?? T.bars} strokeWidth={34} strokeDasharray="7 14" strokeDashoffset={-9} fill="none" /> : null}
      {L.fluff ? <Path d={line(P.tail.slice(1).map(([x, y]) => [x - 5, y - 3] as Pt))} stroke={soften(g, L.fluff)} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.8} /> : null}
      <Path d={line(P.tail.map(([x, y]) => [x + 7, y + 6] as Pt))} stroke={T.shade} strokeWidth={8} fill="none" opacity={lum(L.tail) < 0.32 ? 0.25 : 0.13} strokeLinecap="round" />
    </Shape>
  );
}

export function CatArm(c: Draw) {
  const { L, g, pose, id, rim } = c;
  const P = poseOf(g, pose, L);
  if (!P.arm) return null;
  if (isShaggy(L)) return <ShaggyArm {...c} />;
  return (
    <G>
      <Shape book={g === 'storybook'} id={`${id}a`} d={outline(`${kind(g)}.${pose}.${buildOf(L)}.arm`)} fill={soften(g, L.fur)} E={edgeOf(g, L.fur)} w={TONE[g].edgeW} rim={rim} thin>
        {socked(L) ? sock(g, pose, P.arm).map((d) => <Path key={d} d={d} fill={soften(g, L.feet)} />) : null}
      </Shape>
      <Beans limbs={[P.arm]} dark={lum(L.feet) < 0.32} />
    </G>
  );
}

export function CatBody(c: Draw) {
  const { L, g, pose, id, rim } = c;
  if (isShaggy(L)) return <ShaggyBody {...c} />;
  const P = poseOf(g, pose, L);
  const T = TONE[g];
  const N = g !== 'realistic';
  const b = buildOf(L);
  const fur = soften(g, L.fur);
  const E = edgeOf(g, L.fur);
  const dark = isDark(L);
  const [bw, bh] = P.box;
  const feet = soften(g, L.feet);
  const wide = widthOf(g, pose, b);
  const limbs = L.eight ? P.near : [...P.far, ...P.near];
  const shadeId = `${id}s`;
  return (
    <G>
      <Defs>
        <LinearGradient id={shadeId} gradientUnits="userSpaceOnUse" x1={bw * 0.3} y1={bh * (N ? 0.4 : 0.25)} x2={bw * 0.72} y2={P.ground}>
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={g === 'storybook' ? 0 : dark ? 0.15 : 0.3} />
          <Stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0} />
          <Stop offset="0.501" stopColor={T.deep} stopOpacity={0} />
          <Stop offset="1" stopColor={T.deep} stopOpacity={dark ? 0.38 : g === 'storybook' ? 0.14 : N ? 0.22 : 0.26} />
        </LinearGradient>
      </Defs>
      {P.far.length ? (
        <Shape book={g === 'storybook'} id={`${id}r`} d={outline(`${kind(g)}.${pose}.${b}.far`)} fill={mix(fur, dark ? T.farDark : T.far, dark ? 0.34 : 0.22)} E={E} w={T.edgeW} rim={rim} thin>
          {socked(L) ? P.far.flatMap((l) => sock(g, pose, l)).map((d) => <Path key={d} d={d} fill={mix(feet, lum(feet) < 0.32 ? T.farDark : T.far, 0.2)} />) : null}
        </Shape>
      ) : null}
      {/* with eight legs the far paws are partly hidden, so their toes and beans go under the near ones */}
      {L.eight ? (
        <>
          <Toes limbs={P.far} E={E} />
          <Beans limbs={P.far} dark />
        </>
      ) : null}
      <Shape book={g === 'storybook'} id={`${id}n`} d={outline(`${kind(g)}.${pose}.${b}.near`)} fill={fur} E={E} w={T.edgeW} rim={rim}>
        <G transform={wide === 1 ? undefined : `translate(${P.shadow[0]} 0) scale(${wide} 1) translate(${-P.shadow[0]} 0)`}>
          <BodyMarks L={L} g={g} P={P} />
        </G>
        {socked(L) ? P.near.flatMap((l) => sock(g, pose, l)).map((d) => <Path key={d} d={d} fill={feet} />) : null}
        <Path d={`M-20 -20 H${bw + 20} V${bh + 20} H-20Z`} fill={`url(#${shadeId})`} />
        {/* the head's own soft shadow on the chest */}
        <Ellipse cx={P.head[0] + 2} cy={P.head[1] + (N ? 53 : 45)} rx={N ? 52 : 46} ry={17} fill={T.shade} opacity={dark ? 0.29 : 0.13} />
        {L.pawSpot && P.near.length ? <Ellipse cx={P.near[P.near.length - 1].paw[0] + 4} cy={P.near[P.near.length - 1].paw[1] - 11} rx={7} ry={5} fill={L.pawSpot} /> : null}
      </Shape>
      {P.lines.map((d) => (
        <Path key={d} d={d} stroke={E} strokeWidth={3} strokeLinecap="round" fill="none" opacity={dark ? 0.52 : 0.45} />
      ))}
      <Toes limbs={limbs} E={E} />
      <Beans limbs={limbs} dark={lum(L.feet) < 0.32} />
    </G>
  );
}

const COLLAR_OF = { normal: { d: 'M-44 48 Q0 80 44 48', w: 15, bell: 68, r: 9 }, realistic: { d: 'M-40 40 Q0 70 40 40', w: 14, bell: 59, r: 8 } };
const COLLAR = { ...COLLAR_OF, storybook: COLLAR_OF.normal };
/** The long-haired cats: a brushed ruff around the cheeks that runs down into a big chest, the same on both sides. */
const RUFF = blob(symmetric([[0, -20], [48, -26], [74, -12], [90, 4], [98, 23, 's'], [86, 25], [95, 40], [97, 57, 's'], [83, 55], [85, 70], [80, 87, 's'], [67, 81], [61, 95], [48, 108, 's'], [35, 97], [18, 109], [0, 119, 's']]));
const RUFF_LINES = 'M79 8 q7 6 9 13 M-79 8 q-7 6 -9 13 M76 40 q8 6 11 12 M-76 40 q-8 6 -11 12 M64 66 q6 7 7 14 M-64 66 q-6 7 -7 14 M34 78 q5 9 6 17 M-34 78 q-5 9 -6 17 M-10 88 q3 8 2 14 M10 88 q-3 8 -2 14';
/** The head with everything it wears, in its own space. */
export function CatHead(c: Draw) {
  const { L, g, pose, wear } = c;
  const dark = isDark(L);
  const N = g !== 'realistic';
  const C = COLLAR[g];
  const neck = pose !== 'curl';
  const collar = !!L.collar && neck && !(wear && NECK.includes(wear));
  const band = C.w + (L.retro ? 5 : 0); // MengV1's collar is a size too big
  const dress = N ? undefined : 'scale(0.84)';
  const shaggy = isShaggy(L);
  // the big chest gets shorter when the head is close to the floor
  const { head, ground } = poseOf(g, pose, L);
  const long = Math.min(1, Math.max(0.55, ((ground - head[1]) / head[3] / (N ? 1 : 0.84) - 24) / 99));
  return (
    <G>
      {L.fluff && !shaggy ? (
        <G transform={`${N ? '' : 'scale(0.84) '}translate(0 20) scale(1 ${long.toFixed(3)}) translate(0 -20)`}>
          <Path d={RUFF} fill={edgeOf(g, L.fur)} stroke={edgeOf(g, L.fur)} strokeWidth={5.8} strokeLinejoin="round" />
          <Path d={RUFF} fill={soften(g, L.fluff)} />
          <Path d={RUFF_LINES} stroke={edgeOf(g, L.fur)} strokeWidth={2.8} strokeLinecap="round" fill="none" opacity={dark ? 0.6 : 0.4} />
        </G>
      ) : null}
      {collar ? (
        <>
          <Path d={C.d} stroke={edgeOf(g, L.fur)} strokeWidth={band} fill="none" strokeLinecap="round" />
          <Path d={C.d} stroke={L.collar!} strokeWidth={band - 5} fill="none" strokeLinecap="round" />
        </>
      ) : null}
      {wear && !shaggy ? (
        <G transform={dress}>
          <Wear what={wear} behind={pose === 'back'} />
        </G>
      ) : null}
      {shaggy ? (
        <G transform={dress}>
          <ShaggyHead {...c} />
          {/* his scarf goes over the long hair, or nobody would see it */}
          {wear && NECK.includes(wear) ? (
            <G transform="translate(0 14)">
              <Wear what={wear} behind={pose === 'back'} />
            </G>
          ) : null}
        </G>
      ) : (
        <Head {...c} />
      )}
      {wear ? (
        <G transform={dress}>
          <Wear what={wear} front behind={pose === 'back'} />
        </G>
      ) : null}
      {collar && pose !== 'back' ? (
        <G transform={`translate(0 ${C.bell})`}>
          {L.retro ? (
            <Stone r={C.r} />
          ) : L.git ? (
            <DotTag />
          ) : (
            <>
              <Circle cx={0} cy={0} r={C.r} fill="#FFDD74" stroke={dark ? '#7A6225' : '#6B4420'} strokeWidth={2.6} />
              <Path d="M-6 -0.5 h12 M0 3 v3" stroke={dark ? '#7A6225' : '#6B4420'} strokeWidth={2.4} strokeLinecap="round" />
              <Circle cx={-3} cy={-4} r={2.1} fill="#FFF8DC" />
            </>
          )}
        </G>
      ) : null}
    </G>
  );
}

/** where the head sits in this pose */
export const headSpot = (g: Drawn, pose: PoseName) => {
  const [x, y, r, k] = POSES[g][pose].head;
  return `translate(${x} ${y}) rotate(${r}) scale(${k})`;
};
export function CatShadow({ g, pose, L }: Pick<Draw, 'g' | 'pose' | 'L'>) {
  const P = poseOf(g, pose, L);
  return P.shadow[1] ? <Ellipse cx={P.shadow[0]} cy={P.ground + 2} rx={P.shadow[1] * widthOf(g, pose, buildOf(L))} ry={9} fill="#1A0E2A" opacity={0.3} /> : null;
}
/** The whole cat as one still drawing. */
export function CatFigure({ shadow = true, mirror, ...c }: Draw & { shadow?: boolean; /** the picture is turned around: the head turns back, so her markings stay on their own side */ mirror?: boolean }) {
  const P = poseOf(c.g, c.pose, c.L);
  return (
    <G>
      {shadow ? <CatShadow {...c} /> : null}
      {P.tailFront ? null : <CatTail {...c} />}
      <CatArm {...c} />
      <CatBody {...c} />
      {P.tailFront ? <CatTail {...c} /> : null}
      <G transform={`${headSpot(c.g, c.pose)}${mirror ? ' scale(-1 1)' : ''}`}>
        <CatHead {...c} rim={mirror && c.rim ? { ...c.rim, dx: -c.rim.dx } : c.rim} />
      </G>
    </G>
  );
}

// ---------- how much room a drawing needs ----------
export type Box = { x: number; y: number; w: number; h: number };
/** the head alone: ears, whiskers and a hat */
export const headBox = (L: CatLook, g: Drawn, wear?: Outfit | null): Box => {
  const N = g !== 'realistic';
  const k = N ? 1 : 0.86;
  const wide = isShaggy(L) || L.fluff ? 108 : wear === 'headphones' ? 98 : L.tom || L.chonk ? 94 : 88;
  const top = wear && HATS.includes(wear) ? 124 : isShaggy(L) || (wear === 'headphones' && N) ? 104 : L.retro ? 111 : L.tallEars || (L.fluff && !L.plainEars) ? 98 : 82;
  const bottom = L.fluff && !isShaggy(L) ? 122 : isShaggy(L) ? 104 : wear && NECK.includes(wear) ? 120 : 84;
  return { x: -wide * k, y: -top * (N ? 1 : 0.91), w: wide * 2 * k, h: top * (N ? 1 : 0.91) + bottom * k };
};
/** the whole cat in one pose */
export const catBox = (L: CatLook, g: Drawn, pose: PoseName, wear?: Outfit | null): Box => {
  const P = poseOf(g, pose, L);
  const [hx, hy, , hk] = P.head;
  const H = headBox(L, g, wear);
  const hair = isShaggy(L) ? 30 : L.fluff ? 18 : 6;
  const wide = widthOf(g, pose, buildOf(L)) - 1;
  let [x0, y0, x1, y1] = [hx + H.x * hk - 4, hy + H.y * hk - 4, hx + (H.x + H.w) * hk + 4, P.ground + 12];
  const add = (x: number, y: number, m: number) => {
    x0 = Math.min(x0, x - m);
    x1 = Math.max(x1, x + m);
    y0 = Math.min(y0, y - m);
    y1 = Math.max(y1, isShaggy(L) || y > P.ground ? y + m : Math.min(y + m, P.ground + 12));
  };
  P.torso.forEach(([x, y]) => add(x + (x - P.shadow[0]) * wide, y, 6 + hair));
  tailPts(L, P).forEach(([x, y]) => add(x, y, 18 + (L.fluff ? 28 : 0) + (isShaggy(L) ? 2 : 0)));
  [...P.far, ...P.near, ...(P.arm ? [P.arm] : [])].forEach((l) => add(l.paw[0], l.paw[1], 24));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
};
