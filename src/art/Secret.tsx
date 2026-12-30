import React from 'react';
import { Circle, ClipPath, Defs, Ellipse, G, Path } from 'react-native-svg';
import type { Rim } from './Cat';
import { line, Pt, ribbon } from './geom';
import { forkOf } from './parts';
import type { Drawn } from './poses';

// What makes two of the secret cats special. MengV1 is the very first drawing of Meng: pointy ears, narrow pupils
// and a big lilac collar with a stone. Gitcat remembers every version of everything: his tail forks like a branch,
// and the dots in his fur are the moments he saved.

/** MengV1's ears end in a sharp point, like on the first drawing: [the ear, the inside]. */
const POINTY_OF: Record<'normal' | 'realistic', [Pt[], Pt[]]> = {
  normal: [
    [[12, -40], [27, -70], [46, -104, 's'], [62, -62], [69, -12], [38, -8]],
    [[29, -42], [37, -62], [46, -84, 's'], [55, -52], [58, -24], [42, -24]],
  ],
  realistic: [
    [[6, -32], [22, -62], [40, -94, 's'], [54, -54], [59, -6], [30, -4]],
    [[22, -34], [31, -55], [40, -76, 's'], [48, -46], [49, -18], [33, -18]],
  ],
};
export const POINTY = { ...POINTY_OF, storybook: POINTY_OF.normal };
/** the round lilac stone on her collar */
export const Stone = ({ r }: { r: number }) => (
  <>
    <Circle cx={0} cy={0} r={r + 1.5} fill="#E9A8F6" stroke="#5B3A5F" strokeWidth={3} />
    <Circle cx={-3} cy={-3.6} r={2.8} fill="#FFFFFF" />
  </>
);

// ---------- Gitcat ----------
export const MINT = '#2FC39B';
export const CORAL = '#FF8566';
const INDIGO = '#4A3F8F';
const dot = (x: number, y: number, c: string, r = 4.6) => <Circle key={`${x} ${y}`} cx={x} cy={y} r={r} fill="#FFFFFF" stroke={c} strokeWidth={3.2} />;

/** On his forehead: one line, a second one that leaves it, and a dot for everything he saved. */
export const BranchBrow = () => (
  <>
    <Path d="M-6 -50 V-11" stroke={MINT} strokeWidth={4.6} fill="none" strokeLinecap="round" />
    <Path d="M-6 -31 C-6 -21 11 -29 11 -18 V-15" stroke={CORAL} strokeWidth={4.6} fill="none" strokeLinecap="round" />
    {dot(-6, -31, INDIGO)}
    {dot(-6, -11, MINT)}
    {dot(11, -14, CORAL)}
  </>
);
/** The same on his side, smaller. */
export const BranchSide = () => (
  <>
    <Path d="M-17 2 H15" stroke={MINT} strokeWidth={4} fill="none" strokeLinecap="round" />
    <Path d="M-8 2 C0 2 -2 -9 9 -9" stroke={CORAL} strokeWidth={4} fill="none" strokeLinecap="round" />
    {dot(-9, 2, INDIGO, 3.8)}
    {dot(15, 2, MINT, 3.8)}
    {dot(10, -9, CORAL, 3.8)}
  </>
);
/** A tail with two ends: both are one shape, and each end has its own color. */
export function ForkedTail({ g, id, main, tail, ground, fur, E, w, shade, rim }: { g: Drawn; id: string; main: string; tail: Pt[]; ground: number; fur: string; E: string; w: number; shade: string; rim?: Rim }) {
  const fork = forkOf(tail, ground);
  const wide = g !== 'realistic' ? [12, 11.6, 11] : [9, 8.6, 8];
  const second = ribbon(fork, wide, 10);
  const ends: [string, string, Pt, string][] = [
    [`${id}u`, second, fork[2], CORAL],
    [`${id}t`, main, tail[tail.length - 1], MINT],
  ];
  return (
    <G>
      <Defs>
        {ends.map(([k, d]) => (
          <ClipPath key={k} id={k}>
            <Path d={d} />
          </ClipPath>
        ))}
      </Defs>
      <Path d={second} fill={E} stroke={E} strokeWidth={w} strokeLinejoin="round" />
      <Path d={main} fill={E} stroke={E} strokeWidth={w} strokeLinejoin="round" />
      {ends.map(([k, d, [x, y], c]) => (
        <G key={k}>
          <Path d={d} fill={fur} />
          <G clipPath={`url(#${k})`}>
            <Circle cx={x} cy={y} r={g !== 'realistic' ? 17 : 14} fill={c} />
            {rim ? <Path d={d} transform={`translate(${rim.dx * 0.3} ${rim.dy * 0.3})`} stroke={rim.color} strokeWidth={5} fill="none" opacity={(rim.k ?? 0.75) * 0.8} /> : null}
          </G>
        </G>
      ))}
      <G clipPath={`url(#${id}t)`}>
        <Path d={line(tail.map(([x, y]) => [x + 7, y + 6] as Pt))} stroke={shade} strokeWidth={8} fill="none" opacity={0.13} strokeLinecap="round" />
      </G>
      {dot(fork[0][0], fork[0][1], INDIGO, g !== 'realistic' ? 5 : 4)}
    </G>
  );
}
/** the tag on his collar: a saved dot on its line */
export const DotTag = () => (
  <>
    <Path d="M-15 0 H15" stroke="#3B2F63" strokeWidth={8.4} strokeLinecap="round" />
    <Path d="M-15 0 H15" stroke="#FFDD74" strokeWidth={3.8} strokeLinecap="round" />
    <Circle cx={0} cy={0} r={9} fill="#FFDD74" stroke="#3B2F63" strokeWidth={2.6} />
    <Circle cx={0} cy={0} r={3.6} fill="#3B2F63" />
  </>
);
/** white around his mouth */
export const Muzzle = ({ c }: { c: string }) => <Ellipse cx={0} cy={31} rx={29} ry={21} fill={c} />;
