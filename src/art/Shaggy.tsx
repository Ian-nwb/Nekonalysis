import React from 'react';
import { ClipPath, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import type { Draw, Rim } from './Cat';
import { Beans, Eye, Iris, MouthArt, OtherEyes } from './Cat';
import { blob, mix } from './geom';
import { outline } from './outlines';
import { Coat, locks, MOTMOT, shaggyBody, shaggyParts, strands } from './parts';
import { Drawn, kind, PoseName, POSES, toesOf } from './poses';

// Motmot: long hair that nobody has ever brushed. Uneven locks hang from his cheeks, chest and belly, and a messy
// fringe falls over his eyes. He is the only scruffy cat in the house.

const EDGE = '#6B3A4C';
const FUR = '#FBB168';
const T = { dark: '#D9803F', light: '#FFD9A6' };
const LINE = '#B8623C';

type Parts = ReturnType<typeof shaggyParts>;
const cache = new Map<string, Parts & { strands: [string, string] }>();
/** his locks for one pose, worked out once */
const partsOf = (g: Drawn, pose: PoseName) => {
  const key = `${g}${pose}`;
  let p = cache.get(key);
  if (!p) {
    const body = shaggyBody(g, pose);
    const from: [number, number] = [POSES[g][pose].head[0], 0];
    p = { ...shaggyParts(g, pose), strands: [strands(body, 11, 6, from), strands(body, 7, 19, from)] };
    cache.set(key, p);
  }
  return p;
};

function Hair({ id, whole, base, coat, fur = FUR, tone = T, rim, children }: { id: string; whole: string; base: string; coat: Coat; fur?: string; tone?: typeof T; rim?: Rim; children?: React.ReactNode }) {
  return (
    <G>
      <Defs>
        <ClipPath id={id}>
          <Path d={whole} />
        </ClipPath>
      </Defs>
      <Path d={whole} fill={EDGE} stroke={EDGE} strokeWidth={6.4} strokeLinejoin="round" />
      <Path d={whole} fill={fur} />
      <G clipPath={`url(#${id})`}>
        {/* the locks keep a thin line where they lie on the coat */}
        {coat.hair.map((d, i) => (
          <Path key={i} d={d} fill={i % 3 === 0 ? mix(fur, tone.light, 0.45) : i % 3 === 1 ? fur : mix(fur, tone.dark, 0.24)} stroke={tone.dark} strokeWidth={1.8} strokeLinejoin="round" />
        ))}
        <Path d={base} fill={fur} />
        {children}
        {rim ? <Path d={whole} transform={`translate(${rim.dx} ${rim.dy})`} stroke={rim.color} strokeWidth={9} fill="none" opacity={(rim.k ?? 0.75) * 0.8} /> : null}
      </G>
    </G>
  );
}

export function ShaggyTail({ g, pose, id, rim }: Draw) {
  const { tail } = partsOf(g, pose);
  return <Hair id={`${id}t`} whole={outline(`${kind(g)}.${pose}.motmot.tail`)} base={tail.base[0]} coat={tail} rim={rim} />;
}
export function ShaggyArm({ g, pose, id, rim }: Draw) {
  const { arm } = partsOf(g, pose);
  const P = POSES[g][pose];
  if (!arm || !P.arm) return null;
  return (
    <G>
      <Hair id={`${id}a`} whole={outline(`${kind(g)}.${pose}.motmot.arm`)} base={outline(`${kind(g)}.${pose}.motmot.armBase`)} coat={arm} rim={rim} />
      <Beans limbs={[P.arm]} />
    </G>
  );
}
export function ShaggyBody({ g, pose, id, rim }: Draw) {
  const p = partsOf(g, pose);
  const P = POSES[g][pose];
  const s = `${kind(g)}.${pose}.motmot.`;
  const limbs = [...P.far, ...P.near];
  return (
    <G>
      <Defs>
        <LinearGradient id={`${id}s`} gradientUnits="userSpaceOnUse" x1={P.box[0] * 0.3} y1={P.box[1] * 0.4} x2={P.box[0] * 0.72} y2={P.ground}>
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.22} />
          <Stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0} />
          <Stop offset="0.501" stopColor="#A8482F" stopOpacity={0} />
          <Stop offset="1" stopColor="#A8482F" stopOpacity={0.26} />
        </LinearGradient>
      </Defs>
      {p.far ? <Hair id={`${id}r`} whole={outline(`${s}far`)} base={outline(`${s}farBase`)} coat={p.far} fur={mix(FUR, '#A8482F', 0.24)} tone={{ dark: '#B8643A', light: FUR }} rim={rim} /> : null}
      <Hair id={`${id}n`} whole={outline(`${s}near`)} base={outline(`${s}nearBase`)} coat={p.near} rim={rim}>
        <Path d={`M-20 -20 H${P.box[0] + 20} V${P.box[1] + 20} H-20Z`} fill={`url(#${id}s)`} />
        <Path d={p.strands[0]} stroke={T.dark} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.7} />
        <Path d={p.strands[1]} stroke={T.light} strokeWidth={3.6} strokeLinecap="round" fill="none" opacity={0.9} />
      </Hair>
      {limbs.filter((l) => !l.up).map((l, i) => (
        <Path key={i} d={toesOf(l)} stroke={EDGE} strokeWidth={2.8} strokeLinecap="round" fill="none" opacity={0.7} />
      ))}
      <Beans limbs={limbs} />
    </G>
  );
}

const HEAD = {
  base: blob(MOTMOT.head),
  coat: { base: [], hair: [...locks(MOTMOT.cowlick), ...locks(MOTMOT.cheeks)] } as Coat,
  earIn: blob(MOTMOT.earIn),
  earInHair: locks(MOTMOT.earInHair),
  shade: blob([[-100, 34], [-52, 50], [0, 55], [48, 48], [80, 20], [100, 10], [100, 110], [-100, 110]]),
  wisps: locks(MOTMOT.wisps),
  back: locks(MOTMOT.fringeBack),
  down: locks(MOTMOT.fringe),
  up: locks(MOTMOT.fringeUp),
};
/** His head, in Normal's own space. */
export function ShaggyHead({ L, g, id, eyes, mouth, gaze, up, rim, pose }: Draw) {
  const behind = pose === 'back';
  const lifted = up ?? (eyes === 'heart' || mouth === 'wow');
  const open = eyes === 'open' || eyes === 'half' || eyes === 'grumpy';
  const ear = outline('motmot.ear');
  return (
    <G>
      <Defs>
        <Iris g={g} id={id} iris={L.iris} />
        <RadialGradient id={`${id}b`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FF6F9A" stopOpacity={0.8} />
          <Stop offset="0.55" stopColor="#FF6F9A" stopOpacity={0.48} />
          <Stop offset="1" stopColor="#FF6F9A" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      {[-1, 1].map((s) => (
        <G key={s} transform={`scale(${s} 1)${s > 0 ? ' rotate(7)' : ''}`}>
          <Path d={ear} fill={FUR} stroke={EDGE} strokeWidth={6.4} strokeLinejoin="round" />
          <Path d={ear} fill={FUR} />
          {behind ? null : <Path d={HEAD.earIn} fill="#FF9DB8" />}
          {(behind ? [] : HEAD.earInHair).map((d, i) => (
            <Path key={i} d={d} fill={T.light} stroke={T.dark} strokeWidth={1.2} />
          ))}
        </G>
      ))}
      <Hair id={`${id}h`} whole={outline('motmot.head')} base={HEAD.base} coat={HEAD.coat} rim={rim}>
        <Path d={HEAD.shade} fill="#A8482F" opacity={0.1} />
        {HEAD.wisps.map((d, i) => (
          <Path key={i} d={d} fill={i % 2 ? FUR : mix(FUR, T.light, 0.5)} stroke={T.dark} strokeWidth={1.8} />
        ))}
      </Hair>
      {behind ? null : (
      <>
      <Ellipse cx={-53} cy={36} rx={16} ry={10} fill={`url(#${id}b)`} />
      <Ellipse cx={53} cy={36} rx={16} ry={10} fill={`url(#${id}b)`} />
      {open ? (
        <>
          <Eye g={g} x={-33} id={id} gaze={gaze} />
          <Eye g={g} x={33} id={id} gaze={gaze} />
        </>
      ) : (
        <OtherEyes g={g} eyes={eyes} ink="#4A2B50" />
      )}
      {/* a scruffy cream muzzle */}
      <Path d={outline('motmot.muzzle')} fill="#FFE9CB" />
      <Path d="M-5.4 27.6 Q0 24.4 5.4 27.6 Q3.6 32.4 0 33 Q-3.6 32.4 -5.4 27.6Z" fill="#FF7E9F" />
      <MouthArt g={g} mouth={lifted && mouth === 'smile' ? 'laugh' : mouth} ink={g === 'storybook' ? '#5B3A2A' : EDGE} />
      {/* the fringe */}
      {(lifted ? [] : HEAD.back).map((d, i) => (
        <Path key={`b${i}`} d={d} fill={i % 2 ? FUR : mix(FUR, T.dark, 0.3)} stroke={LINE} strokeWidth={2.4} strokeLinejoin="round" />
      ))}
      {(lifted ? HEAD.up : HEAD.down).map((d, i) => (
        <Path key={`f${i}`} d={d} fill={i % 2 ? mix(FUR, T.light, 0.62) : mix(FUR, T.light, 0.18)} stroke={LINE} strokeWidth={2.4} strokeLinejoin="round" />
      ))}
      <Path d="M-84 24 L-66 28 M-82 42 L-66 38 M84 24 L66 28 M82 42 L66 38" stroke={EDGE} strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
      </>
      )}
    </G>
  );
}
