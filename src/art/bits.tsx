import React from 'react';
import { Circle, Defs, Ellipse, G, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { blob, mix, Pt, ribbon } from './geom';
import type { Scene as Drawn } from './poses';

// Small pieces the rooms, the places and the map share. `cute` (the Normal look) gives things a face and round stars.

export type TimeOfDay = 'morning' | 'day' | 'sunset' | 'night';
/** The rooms and the sky follow her clock. */
export const timeOfDay = (d = new Date()): TimeOfDay => {
  const h = d.getHours() + d.getMinutes() / 60;
  return h >= 5 && h < 10.5 ? 'morning' : h >= 10.5 && h < 16.5 ? 'day' : h >= 16.5 && h < 18.75 ? 'sunset' : 'night';
};

/** a soft round light */
export function Glow({ id, x, y, r, c, k = 0.6 }: { id: string; x: number; y: number; r: number; c: string; k?: number }) {
  return (
    <>
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={c} stopOpacity={k} />
          <Stop offset="0.45" stopColor={c} stopOpacity={k * 0.38} />
          <Stop offset="1" stopColor={c} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
    </>
  );
}

export const FACE_INK = '#5B3A5F';
/** a small friendly face for things */
export function Smile({ x, y, k = 1, sleepy, c = FACE_INK, blush = '#FF8DB0' }: { x: number; y: number; k?: number; sleepy?: boolean; c?: string; blush?: string }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${k})`}>
      <Ellipse cx={-15} cy={6} rx={5} ry={3.2} fill={blush} opacity={0.75} />
      <Ellipse cx={15} cy={6} rx={5} ry={3.2} fill={blush} opacity={0.75} />
      {sleepy ? (
        <Path d="M-13 -1 q4 4.5 8 0 M5 -1 q4 4.5 8 0" stroke={c} strokeWidth={2.6} strokeLinecap="round" fill="none" />
      ) : (
        <>
          <Circle cx={-9} cy={0} r={3.2} fill={c} />
          <Circle cx={9} cy={0} r={3.2} fill={c} />
          <Circle cx={-10} cy={-1.2} r={1.1} fill="#FFFFFF" />
          <Circle cx={8} cy={-1.2} r={1.1} fill="#FFFFFF" />
        </>
      )}
      <Path d="M-3.6 4.2 q3.6 4 7.2 0" stroke={c} strokeWidth={2.4} strokeLinecap="round" fill="none" />
    </G>
  );
}

const softStar = (x: number, y: number, r: number) => {
  const p: Pt[] = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const q = i % 2 ? r * 0.56 : r;
    return [x + Math.cos(a) * q, y + Math.sin(a) * q];
  });
  return blob(p, 0.8);
};
const spark = (x: number, y: number, r: number) =>
  `M${x} ${y - r} Q${x + r * 0.16} ${y - r * 0.16} ${x + r} ${y} Q${x + r * 0.16} ${y + r * 0.16} ${x} ${y + r} Q${x - r * 0.16} ${y + r * 0.16} ${x - r} ${y} Q${x - r * 0.16} ${y - r * 0.16} ${x} ${y - r}Z`;
/** round stars in Normal, thin sparkles in Realistic */
export const star = (g: Drawn, x: number, y: number, r: number) => (g === 'normal' ? softStar(x, y, r) : spark(x, y, r * 0.86));
export const Stars = ({ g, at, c = '#FFF1C4', o = 1 }: { g: Drawn; at: [number, number, number][]; c?: string; o?: number }) => <Path d={at.map(([x, y, r]) => star(g, x, y, r)).join('')} fill={c} opacity={o} />;

export const heartAt = (x: number, y: number, k: number) =>
  `M${x} ${y + 7 * k}C${x - 12 * k} ${y - 1 * k} ${x - 9 * k} ${y - 11 * k} ${x - 4 * k} ${y - 9 * k}Q${x - 1 * k} ${y - 8.5 * k} ${x} ${y - 5 * k}Q${x + 1 * k} ${y - 8.5 * k} ${x + 4 * k} ${y - 9 * k}C${x + 9 * k} ${y - 11 * k} ${x + 12 * k} ${y - 1 * k} ${x} ${y + 7 * k}Z`;
export const pawAt = (x: number, y: number, k: number) => (
  <G key={`p${x}${y}`} transform={`translate(${x} ${y}) scale(${k})`}>
    <Ellipse cx={0} cy={4} rx={6} ry={4.8} />
    <Ellipse cx={-7} cy={-3} rx={2.4} ry={3} />
    <Ellipse cx={-2.4} cy={-6} rx={2.4} ry={3} />
    <Ellipse cx={2.8} cy={-6} rx={2.4} ry={3} />
    <Ellipse cx={7.4} cy={-3} rx={2.4} ry={3} />
  </G>
);

/** a cloud, 84 wide: puffy in Normal, long and flat in Realistic */
export const cloud = (g: Drawn, x: number, y: number, k = 1) => {
  const q = (v: number) => (v * k).toFixed(1);
  return g === 'normal'
    ? `M${x} ${y}a${q(13)} ${q(13)} 0 0 1 ${q(4)} ${q(-25)}a${q(19)} ${q(19)} 0 0 1 ${q(34)} ${q(-9)}a${q(15)} ${q(15)} 0 0 1 ${q(26)} ${q(9)}a${q(12.5)} ${q(12.5)} 0 0 1 ${q(6)} ${q(25)}Z`
    : `M${x} ${y - 4 * k}q${q(12)} ${q(-14)} ${q(28)} ${q(-10)}q${q(14)} ${q(-12)} ${q(30)} ${q(-2)}q${q(16)} ${q(-4)} ${q(26)} ${q(10)}q${q(-20)} ${q(8)} ${q(-44)} ${q(6)}q${q(-26)} ${q(4)} ${q(-40)} ${q(-4)}Z`;
};
/** an edge made of round scallops, all the way round an ellipse */
export const scallop = (cx: number, cy: number, rx: number, ry: number, n: number) => {
  const at = (i: number) => {
    const a = (i / n) * 2 * Math.PI;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  };
  let d = `M${at(0).map((v) => v.toFixed(1)).join(' ')}`;
  for (let i = 1; i <= n; i++) {
    const [a, b] = [at(i - 1), at(i)];
    const r = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.56;
    d += `A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${b.map((v) => v.toFixed(1)).join(' ')}`;
  }
  return `${d}Z`;
};
/** a straight row of round bumps, like a doily */
export const bumps = (x: number, y: number, w: number, step = 20) => Array.from({ length: Math.ceil(w / step) + 1 }, (_, i) => `M${x + i * step - 1} ${y} a${step * 0.55} ${step * 0.5} 0 0 1 ${step * 1.1} 0Z`).join('');
/** two cat ears on top of something, `x` to `x + w` wide, standing on `y` */
export const ears = (x: number, y: number, w: number, h: number) => {
  const e = w * 0.3;
  return `M${x} ${y} L${x + e * 0.12} ${y - h} Q${x + e * 0.2} ${y - h * 1.12} ${x + e * 0.38} ${y - h * 0.96} L${x + e} ${y - h * 0.06} L${x + w - e} ${y - h * 0.06} L${x + w - e * 0.38} ${y - h * 0.96} Q${x + w - e * 0.2} ${y - h * 1.12} ${x + w - e * 0.12} ${y - h} L${x + w} ${y}Z`;
};

type Roof = [number, number, number]; // x, height, width
/** far and near rooftops with lit windows */
export function City({ g, base, far, near, lit, F, N, deep = 14, scale = 1 }: { g: Drawn; base: number; far: string; near: string; lit: number; F: Roof[]; N: Roof[]; deep?: number; scale?: number }) {
  const cute = g === 'normal';
  const rx = cute ? 7 * scale : 3.6 * scale;
  const dots: React.ReactNode[] = [];
  if (lit)
    N.forEach(([a, h, b], i) =>
      [0, 1, 2].forEach((r) =>
        [0, 1].forEach((c) => {
          const top = 11 * scale + r * 13 * scale;
          if ((i * 5 + r * 3 + c * 7) % 4 === 0 || top > h - 6 * scale) return;
          dots.push(
            cute ? (
              <Circle key={`${a}${r}${c}`} cx={a + b * (0.33 + c * 0.34)} cy={base - h + top} r={2.7 * scale} fill="#FFDF9A" opacity={lit} />
            ) : (
              <Rect key={`${a}${r}${c}`} x={a + b * (0.24 + c * 0.36)} y={base - h + top - 3 * scale} width={4.6 * scale} height={5.6 * scale} rx={1} fill="#FFD98C" opacity={lit} />
            ),
          );
        }),
      ),
    );
  return (
    <G>
      {F.map(([a, h, b]) => (
        <Rect key={`f${a}`} x={a} y={base - h} width={b} height={h + deep} rx={rx} fill={far} />
      ))}
      {N.map(([a, h, b]) => (
        <Rect key={`n${a}`} x={a} y={base - h} width={b} height={h + deep} rx={rx} fill={near} />
      ))}
      {dots}
    </G>
  );
}

export function Palm({ g, x, y, h, lean, c, k = 1 }: { g: Drawn; x: number; y: number; h: number; lean: number; c: string; k?: number }) {
  const [tx, ty] = [x + lean, y - h];
  const cute = g === 'normal';
  const leaf = (l: number) =>
    cute
      ? `M0 0 C${l * 0.3} ${-l * 0.36} ${l * 0.8} ${-l * 0.3} ${l} ${l * 0.14} C${l * 0.76} ${l * 0.02} ${l * 0.4} ${l * 0.06} 0 0Z`
      : `M0 0 Q${l * 0.5} ${-l * 0.34} ${l} ${l * 0.12} Q${l * 0.86} ${l * 0.05} ${l * 0.8} ${l * 0.16} Q${l * 0.7} 0 ${l * 0.6} ${l * 0.12} Q${l * 0.5} ${-l * 0.06} ${l * 0.4} ${l * 0.08} Q${l * 0.3} ${-l * 0.06} ${l * 0.2} ${l * 0.06} Q${l * 0.1} 0 0 0Z`;
  return (
    <G>
      <Path d={ribbon([[x, y], [x + lean * 0.25, y - h * 0.4], [x + lean * 0.7, y - h * 0.8], [tx, ty]], cute ? [10 * k, 7.5 * k, 6 * k, 5.5 * k] : [9 * k, 6.5 * k, 5 * k, 4.5 * k])} fill={c} />
      {[-170, -134, -96, -52, -14, 23, 157].map((r, i) => (
        <Path key={r} transform={`translate(${tx} ${ty}) rotate(${r})`} d={leaf((i % 2 ? 65 : 73) * k)} fill={c} />
      ))}
      <Circle cx={tx - 6} cy={ty + 6} r={5.5 * k} fill={c} />
      <Circle cx={tx + 7} cy={ty + 7} r={5.5 * k} fill={c} />
    </G>
  );
}

/** a round tree on the ground at (x, y); it smiles in Normal */
export function Tree({ g, x, y, k = 1, c = '#5DBE8E', trunk = '#8A5E4E', sleepy }: { g: Drawn; x: number; y: number; k?: number; c?: string; trunk?: string; sleepy?: boolean }) {
  const cute = g === 'normal';
  const lo = mix(c, '#2C1C4E', 0.22);
  const hi = mix(c, '#FFFFFF', 0.28);
  return (
    <G transform={`translate(${x} ${y}) scale(${k})`}>
      <Ellipse cx={0} cy={0} rx={30} ry={6} fill="#160B22" opacity={0.22} />
      <Path d="M-8 0 Q-5 -22 -6 -46 H6 Q5 -22 9 0Z" fill={trunk} />
      {cute ? (
        <>
          <Path d="M-40 -56 a24 24 0 0 1 8 -44 a32 32 0 0 1 62 -4 a25 25 0 0 1 10 47 Q26 -34 0 -36 Q-26 -34 -40 -56Z" fill={c} />
          <Path d="M-42 -62 Q-24 -44 0 -46 Q26 -44 42 -62 Q40 -38 0 -36 Q-38 -38 -42 -62Z" fill={lo} opacity={0.5} />
          <Path d="M-20 -106 Q-6 -120 12 -116" stroke={hi} strokeWidth={7} strokeLinecap="round" fill="none" />
          <Smile x={0} y={-76} k={0.9} sleepy={sleepy} />
        </>
      ) : (
        <>
          <Circle cx={-18} cy={-62} r={25} fill={lo} />
          <Circle cx={20} cy={-60} r={24} fill={lo} />
          <Circle cx={-14} cy={-84} r={25} fill={c} />
          <Circle cx={16} cy={-86} r={25} fill={c} />
          <Circle cx={0} cy={-66} r={26} fill={c} />
          <Path d="M-24 -100 Q-14 -112 0 -110 M10 -104 Q18 -110 26 -104 M-4 -76 Q6 -84 16 -80" stroke={hi} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.7} />
        </>
      )}
    </G>
  );
}
/** a low bush, 70 wide */
export function Bush({ x, y, k = 1, c = '#5DBE8E', flowers }: { x: number; y: number; k?: number; c?: string; flowers?: string }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${k})`}>
      <Path d="M-36 0 a14 14 0 0 1 4 -24 a18 18 0 0 1 32 -8 a18 18 0 0 1 32 8 a14 14 0 0 1 4 24Z" fill={c} />
      <Path d="M-36 0 Q-30 -12 0 -10 Q30 -12 36 0Z" fill="#2C1C4E" opacity={0.16} />
      {flowers ? [[-20, -16], [-2, -26], [18, -14], [6, -10]].map(([a, b]) => <Circle key={a} cx={a} cy={b} r={4.4} fill={flowers} />) : null}
    </G>
  );
}
/** a street lamp on the ground at (x, y) */
export function StreetLamp({ id, x, y, h = 120, c = '#4A3184', on = 1 }: { id: string; x: number; y: number; h?: number; c?: string; on?: number }) {
  return (
    <G>
      {on ? <Glow id={id} x={x} y={y - h} r={58} c="#FFE3A0" k={0.7 * on} /> : null}
      <Path d={`M${x - 9} ${y} Q${x - 3} ${y - 10} ${x - 3} ${y - 22} V${y - h + 8} H${x + 3} V${y - 22} Q${x + 3} ${y - 10} ${x + 9} ${y}Z`} fill={c} />
      <Circle cx={x} cy={y - h} r={11} fill={on ? '#FFF1C4' : '#EDE6FF'} stroke={c} strokeWidth={3.4} />
      <Path d={`M${x - 8} ${y - h - 10} L${x} ${y - h - 20} L${x + 8} ${y - h - 10}Z`} fill={c} stroke={c} strokeWidth={3} strokeLinejoin="round" />
    </G>
  );
}
/** string lights between two points: stars in Normal, bulbs in Realistic */
export function Garland({ g, id, from, to, sag = 34, n = 5, kind, on = 1 }: { g: Drawn; id: string; from: [number, number]; to: [number, number]; sag?: number; n?: number; kind?: string; on?: number }) {
  const mid: [number, number] = [(from[0] + to[0]) / 2, Math.max(from[1], to[1]) + sag];
  const at = (t: number): [number, number] => [(1 - t) ** 2 * from[0] + 2 * (1 - t) * t * mid[0] + t * t * to[0], (1 - t) ** 2 * from[1] + 2 * (1 - t) * t * mid[1] + t * t * to[1]];
  const C = ['#FFE08A', '#FF9EC4', '#9FE0FF', '#D7B4FF'];
  const what = kind ?? (g === 'normal' ? 'stars' : 'bulbs');
  return (
    <G>
      <Path d={`M${from[0]} ${from[1]} Q${mid[0]} ${mid[1]} ${to[0]} ${to[1]}`} stroke={g === 'normal' ? '#FFF3FA' : '#1E1238'} strokeWidth={2.6} fill="none" opacity={0.75} />
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = at((i + 0.6) / (n + 0.2));
        const c = C[i % 4];
        return (
          <G key={i}>
            {on > 0.4 ? <Glow id={`${id}${i}`} x={x} y={y + 9} r={24} c={c} k={0.65 * on} /> : null}
            {what === 'hearts' ? (
              <Path d={heartAt(x, y + 10, 1.05)} fill={c} />
            ) : what === 'fish' ? (
              <Path d={`M${x - 11} ${y + 10} q8 -10 15 -1 l6 -5 v12 l-6 -5 q-7 9 -15 -1z`} fill={c} />
            ) : what === 'bulbs' ? (
              <>
                <Rect x={x - 3} y={y - 2} width={6} height={6} rx={2} fill="#1E1238" />
                <Path d={`M${x} ${y + 3} C${x + 7} ${y + 5} ${x + 7} ${y + 13} ${x} ${y + 18} C${x - 7} ${y + 13} ${x - 7} ${y + 5} ${x} ${y + 3}Z`} fill={c} />
              </>
            ) : (
              <Path d={star('normal', x, y + 9, 9.5)} fill={c} />
            )}
          </G>
        );
      })}
    </G>
  );
}
/** a ball of yarn */
export function Yarn({ g, x, y, r = 20, c = '#FFB0CE', d = '#D66C9C', tail = true }: { g: Drawn; x: number; y: number; r?: number; c?: string; d?: string; tail?: boolean }) {
  return (
    <G>
      <Ellipse cx={x} cy={y + r - 1} rx={r * 1.1} ry={r * 0.26} fill="#160B22" opacity={0.28} />
      {tail ? <Path d={`M${x + r * 0.7} ${y + r * 0.6} Q${x + r * 1.7} ${y + r * 1.2} ${x + r * 2.3} ${y + r * 0.8} T${x + r * 3.4} ${y + r * 0.9}`} stroke={c} strokeWidth={r * 0.22} fill="none" strokeLinecap="round" /> : null}
      <Circle cx={x} cy={y} r={r} fill={c} stroke={d} strokeWidth={Math.max(1.6, r * 0.14)} />
      <Path d={`M${x - r * 0.8} ${y - r * 0.4} Q${x} ${y - r} ${x + r * 0.8} ${y - r * 0.3} M${x - r * 0.5} ${y + r * 0.8} Q${x} ${y + r * 0.4} ${x + r * 0.6} ${y + r * 0.7}${g === 'normal' ? '' : ` M${x - r * 0.9} ${y + r * 0.1} Q${x} ${y - r * 0.5} ${x + r * 0.9} ${y + r * 0.2}`}`} stroke={d} strokeWidth={Math.max(1.4, r * 0.12)} fill="none" strokeLinecap="round" opacity={0.75} />
      {g === 'normal' && r > 13 ? <Smile x={x} y={y + 1} k={r / 30} /> : null}
    </G>
  );
}
