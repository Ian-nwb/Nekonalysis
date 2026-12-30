import React from 'react';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { LocationId } from '../content/storyWorld';
import { bumps, Bush, City, cloud, ears, FACE_INK, Garland, Glow, heartAt, Palm, pawAt, Smile, star, Stars, StreetLamp, Tree, Yarn } from './bits';
import type { Rim } from './Cat';
import { mix } from './geom';
import type { Scene as Drawn } from './poses';

// The 23 places of Story Mode, drawn once for both looks. 412 wide; the floor starts around y = 296 and the picture
// ends at 380. There is more sky above (up to -160) and more street on both sides, for tall and for wide pictures.
// In Normal the sun, the trees and the shops have faces and ears; in Realistic they are just themselves.

type P = { g: Drawn; id: string };
type Place = { sky: string[]; floor: [string, string]; line?: number; art: (p: P) => React.ReactNode; rim?: Rim };

const L = 296; // where the floor usually starts
const X0 = -110;
const WIDE = 632;

// ---------- shared pieces ----------
const Fade = ({ id, c }: { id: string; c: string[] }) => (
  <Defs>
    <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      {c.map((q, i) => (
        <Stop key={i} offset={i / (c.length - 1)} stopColor={q} />
      ))}
    </LinearGradient>
  </Defs>
);
/** the sun or the moon, with its light */
function Sun({ g, id, x, y, r, c = '#FFF3C2', glow = '#FFE9AE', k = 0.7, sleepy, ink = '#A8643C' }: P & { x: number; y: number; r: number; c?: string; glow?: string; k?: number; sleepy?: boolean; ink?: string }) {
  return (
    <G>
      <Glow id={`${id}sun`} x={x} y={y} r={r * 3.6} c={glow} k={k} />
      <Circle cx={x} cy={y} r={r} fill={c} />
      {g === 'normal' ? <Smile x={x} y={y - r * 0.06} k={r / 38} sleepy={sleepy} c={ink} /> : null}
    </G>
  );
}
const Clouds = ({ g, at, c = '#FFFFFF' }: { g: Drawn; at: [number, number, number, number?][]; c?: string }) => (
  <G fill={c}>
    {at.map(([x, y, k, o]) => (
      <Path key={`${x}${y}`} d={cloud(g, x, y, k)} opacity={o ?? 0.9} />
    ))}
  </G>
);
/** a building with rows of windows */
function Tower({ g, x, w, h, c, win, base = L, lit, hat, face }: { g: Drawn; x: number; w: number; h: number; c: string; win?: string; base?: number; lit?: string; hat?: boolean; face?: boolean }) {
  const cute = g === 'normal';
  const cols = Math.max(1, Math.floor((w - 10) / 16));
  const rows = Math.max(1, Math.floor((h - 22) / 20));
  const pad = (w - cols * 16 + 5) / 2;
  const at: string[] = [];
  const on: string[] = [];
  for (let r = 0; r < rows; r++)
    for (let q = 0; q < cols; q++) {
      if (face && cute && r < 2) continue;
      const [a, b] = [x + pad + q * 16, base - h + 14 + r * 20];
      const d = cute ? `M${a + 5.5} ${b + 5.5}m-4.6 0a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0z` : `M${a} ${b}h10v11h-10z`;
      ((r * 7 + q * 5 + Math.round(x)) % 3 === 0 && lit ? on : at).push(d);
    }
  return (
    <G>
      {cute && hat ? <Path d={ears(x + 1, base - h + 8, w - 2, Math.min(26, w * 0.36))} fill={c} stroke={c} strokeWidth={4} strokeLinejoin="round" /> : null}
      <Rect x={x} y={base - h} width={w} height={h + 6} rx={cute ? 9 : 3} fill={c} />
      {at.length ? <Path d={at.join('')} fill={win ?? mix(c, '#FFFFFF', 0.28)} /> : null}
      {on.length ? <Path d={on.join('')} fill={lit} /> : null}
      {face && cute ? <Smile x={x + w / 2} y={base - h + 26} k={Math.min(1, w / 56)} /> : null}
    </G>
  );
}
/** floor tiles that run away from you */
const Tiles = ({ y = L, c = '#FFFFFF', o = 0.12, n = 11 }: { y?: number; c?: string; o?: number; n?: number }) => (
  <G stroke={c} strokeWidth={2.4} opacity={o} fill="none">
    {Array.from({ length: n * 2 + 1 }, (_, i) => {
      const a = (i - n) * 44;
      return <Line key={i} x1={206 + a} y1={y} x2={206 + a * 1.9} y2={400} />;
    })}
    <Path d={[0.16, 0.42, 0.78].map((t) => `M${X0} ${y + (400 - y) * t} H${X0 + WIDE}`).join('')} />
  </G>
);
const FloorPaws = ({ y = 344, o = 0.12 }: { y?: number; o?: number }) => (
  <G fill="#FFFFFF" opacity={o}>
    {[-70, 14, 100, 188, 276, 360, 446].map((x, i) => pawAt(x, y + (i % 2) * 14, 1.4))}
  </G>
);
/** an awning with stripes and a wavy edge */
function Awning({ x, y, w, h = 30, a, b }: { x: number; y: number; w: number; h?: number; a: string; b: string }) {
  const n = Math.round(w / 18);
  const s = w / n;
  return (
    <G>
      {Array.from({ length: n }, (_, i) => (
        <Path key={i} d={`M${x + i * s} ${y} h${s} v${h} a${s / 2} ${s * 0.42} 0 0 1 ${-s} 0z`} fill={i % 2 ? b : a} />
      ))}
      <Rect x={x - 3} y={y - 5} width={w + 6} height={9} rx={4.5} fill={mix(a, '#2C1C4E', 0.18)} />
    </G>
  );
}
/** a potted plant */
const Pot = ({ g, x, y, k = 1, c = '#F294B8' }: { g: Drawn; x: number; y: number; k?: number; c?: string }) => (
  <G transform={`translate(${x} ${y}) scale(${k})`}>
    <Ellipse cx={0} cy={1} rx={22} ry={4.6} fill="#160B22" opacity={0.22} />
    {[-52, -26, 0, 26, 52].map((r) => (
      <Path key={r} transform={`translate(0 -26) rotate(${r})`} d="M0 0 C-14 -10 -12 -36 0 -46 C12 -36 14 -10 0 0Z" fill={r % 52 ? '#6FD0AE' : '#55B796'} />
    ))}
    <Path d="M-17 -28 H17 L12 -2 Q11 1 7 1 H-7 Q-11 1 -12 -2Z" fill={c} />
    <Rect x={-20} y={-33} width={40} height={9} rx={4.5} fill={mix(c, '#FFFFFF', 0.4)} />
    {g === 'normal' ? <Smile x={0} y={-15} k={0.5} /> : null}
  </G>
);
/** a shelf board with a shadow under it */
const Board = ({ x, y, w, c }: { x: number; y: number; w: number; c: string }) => (
  <G>
    <Rect x={x} y={y} width={w} height={9} rx={4} fill={c} />
    <Rect x={x + 4} y={y + 9} width={w - 8} height={5} rx={2} fill="#1E1238" opacity={0.2} />
  </G>
);
const YARNS: [string, string][] = [['#E5A2F2', '#A864BC'], ['#FFC08A', '#D98548'], ['#A6E8BC', '#5FB583'], ['#A9D3FF', '#5F95D6'], ['#F5B3C8', '#C96F92'], ['#FFE08A', '#D9A93E'], ['#C9B2FF', '#8A6ACB']];
const Balls = ({ g, at, r = 15 }: { g: Drawn; at: [number, number][]; r?: number }) => (
  <G>
    {at.map(([x, y], i) => (
      <Yarn key={`${x}${y}`} g={g} x={x} y={y} r={r} c={YARNS[(i * 3 + Math.round(y)) % 7][0]} d={YARNS[(i * 3 + Math.round(y)) % 7][1]} tail={false} />
    ))}
  </G>
);
/** books in a row, always the same row */
function Books({ x, y, w, h = 40, seed = 1 }: { x: number; y: number; w: number; h?: number; seed?: number }) {
  const C = ['#FF9EC4', '#FFC98F', '#9FD8FF', '#A6E8BC', '#C9B2FF', '#FFE08A', '#F28FA8', '#7FBFE8'];
  const out: React.ReactNode[] = [];
  let q = x;
  let i = seed;
  while (q < x + w - 8) {
    const bw = 9 + ((i * 7) % 5);
    const bh = h - ((i * 11) % 12);
    out.push(<Rect key={i} x={q} y={y - bh} width={bw} height={bh} rx={2.4} fill={C[(i * 5) % 8]} />, <Rect key={`l${i}`} x={q + 2} y={y - bh + 7} width={bw - 4} height={3} fill="#FFFFFF" opacity={0.55} />);
    q += bw + 2;
    i++;
  }
  return <G>{out}</G>;
}
/** a hanging lamp */
const Hang = ({ id, x, y, c, lit = 1 }: { id: string; x: number; y: number; c: string; lit?: number }) => (
  <G>
    <Path d={`M${x} -300 V${y - 20}`} stroke="#FFFFFF" strokeWidth={2.6} opacity={0.5} />
    {lit ? <Glow id={id} x={x} y={y + 8} r={76} c="#FFE0A0" k={0.6 * lit} /> : null}
    <Path d={`M${x - 24} ${y} Q${x - 20} ${y - 24} ${x} ${y - 24} Q${x + 20} ${y - 24} ${x + 24} ${y}Z`} fill={c} />
    <Ellipse cx={x} cy={y + 0.5} rx={24} ry={4.6} fill="#FFF1C4" />
  </G>
);

// ---------- the bay, from the design ----------
function Bay({ g, id }: P) {
  const cute = g === 'normal';
  const D = cute ? '#4A3184' : '#2B1A4C';
  const [wx, wy, wr] = [300, 78, cute ? 74 : 76];
  const n = cute ? 10 : 12;
  const spokes = Array.from({ length: n }, (_, i) => (i * 2 * Math.PI) / n + 0.15);
  return (
    <G>
      <Stars g={g} at={[[40, -54, 6], [100, -20, 4.5], [184, -60, 6.5], [236, -18, 4.5], [372, -58, 6], [152, 6, 4]]} o={0.9} />
      <Clouds g={g} at={cute ? [[96, 68, 1.05], [52, 80, 0.82, 0.7], [188, 28, 0.7, 0.8]] : []} c={cute ? '#FFC6D6' : '#8C4796'} />
      {cute ? null : (
        <G transform="translate(0 -90)">
          <Path d="M-120 168 Q30 146 92 156 Q124 138 176 152 Q214 148 236 164 Q190 176 120 174 Q40 182 -120 172Z" fill="#8C4796" opacity={0.75} />
          <Path d="M-120 173 Q40 182 120 174 Q190 176 236 164 Q196 184 120 183 Q40 190 -120 173Z" fill="#FFAE8A" opacity={0.9} />
          <Path d="M206 108 Q250 90 300 98 Q340 84 530 104 Q380 118 310 114 Q250 120 206 108Z" fill="#7A3F94" opacity={0.6} />
          <Path d="M20 218 Q70 204 120 212 Q160 204 196 214 Q160 224 104 222 Q56 228 20 218Z" fill="#F0708A" opacity={0.75} />
        </G>
      )}
      <Sun g={g} id={id} x={150} y={158} r={54} k={0.8} sleepy />
      <Path d={`M${X0} 198 V184 Q30 166 62 176 Q86 162 112 174 Q150 180 190 174 Q220 164 252 176 Q300 168 ${X0 + WIDE} 178 V198Z`} fill={cute ? '#C868A2' : '#A64A86'} opacity={0.85} />
      <Fade id={`${id}sea`} c={cute ? ['#F389A8', '#A865BC', '#5A46A4'] : ['#D9658A', '#8E4596', '#3D2A7A']} />
      <Rect x={X0} y={194} width={WIDE} height={98} fill={`url(#${id}sea)`} />
      {[[198, 126, 7, 1], [211, 100, 6.4, 0.95], [224, 120, 6.4, 0.85], [237, 80, 6, 0.7], [250, 100, 6, 0.5], [263, 60, 5.6, 0.4]].map(([y, w, h, o], i) => (
        <Rect key={y} x={150 - w / 2 + (i % 2 ? 9 : -6)} y={y} width={w} height={h} rx={h / 2} fill="#FFEBB4" opacity={o} />
      ))}
      <Path d="M6 222 q8 -6 16 0 t16 0 M214 216 q8 -6 16 0 t16 0 M30 250 q8 -6 16 0 t16 0 M-70 236 q8 -6 16 0 t16 0" stroke="#FFD0D8" strokeWidth={3.4} strokeLinecap="round" fill="none" opacity={0.7} />
      {cute ? null : (
        <>
          <Path d="M206 202 H240 Q236 211 226 211 H216 Q208 210 206 202Z" fill={D} />
          <Path d="M222 200 V172 L240 196Z" fill="#FFE8C8" />
          <Path d="M219 200 V180 L208 196Z" fill="#F7B9B0" />
        </>
      )}
      {/* the big wheel; in Normal its cabins are little cats */}
      <Path d={`M262 204 Q276 190 296 194 H${X0 + WIDE} V294 H250 Q250 228 262 204Z`} fill={D} />
      {[[338, 172, 22, 26], [362, 156, 26, 40], [388, 168, 28, 28], [430, 162, 30, 34], [466, 174, 26, 24]].map(([x, y, w, h]) => <Rect key={x} x={x} y={y} width={w} height={h} rx={cute ? 6 : 3} fill={D} />)}
      {[[346, 182], [356, 182], [370, 167], [380, 167], [370, 179], [398, 179], [408, 179], [440, 176], [450, 176]].map(([x, y]) => <Circle key={`${x}${y}`} cx={x} cy={y} r={2.8} fill="#FFDF9A" />)}
      <Path d={`M${wx - 34} 204 L${wx} ${wy} L${wx + 34} 204`} stroke={D} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" fill="none" />
      <Circle cx={wx} cy={wy} r={wr} fill="none" stroke={D} strokeWidth={9} />
      <Circle cx={wx} cy={wy} r={wr - 15} fill="none" stroke={D} strokeWidth={3.4} />
      {spokes.map((a, i) => <Line key={i} x1={wx} y1={wy} x2={wx + wr * Math.cos(a)} y2={wy + wr * Math.sin(a)} stroke={D} strokeWidth={3.4} />)}
      {spokes.map((a, i) => {
        const c = ['#FFE08A', '#FFB0CE', '#A8E2FF', '#DDBEFF', '#FFFFFF'][i % 5];
        const [x, y] = [wx + wr * Math.cos(a), wy + wr * Math.sin(a) + 2];
        return (
          <G key={`c${i}`}>
            <Glow id={`${id}c${i}`} x={x} y={y} r={19} c={c} k={0.55} />
            {cute ? (
              <>
                <Path d={`M${x - 10} ${y - 1} L${x - 9.5} ${y - 11} L${x - 3.5} ${y - 7} H${x + 3.5} L${x + 9.5} ${y - 11} L${x + 10} ${y - 1} Q${x + 10} ${y + 9} ${x} ${y + 9} Q${x - 10} ${y + 9} ${x - 10} ${y - 1}Z`} fill={c} stroke={D} strokeWidth={2.8} strokeLinejoin="round" />
                <Circle cx={x - 4} cy={y + 0.5} r={1.5} fill={D} />
                <Circle cx={x + 4} cy={y + 0.5} r={1.5} fill={D} />
              </>
            ) : (
              <Rect x={x - 7} y={y - 6} width={14} height={13} rx={5} fill={c} stroke={D} strokeWidth={2.4} />
            )}
          </G>
        );
      })}
      <Circle cx={wx} cy={wy} r={12} fill="#FFE08A" stroke={D} strokeWidth={4} />
      {cute ? <Path d={heartAt(wx, wy + 1, 0.7)} fill="#FF7BA6" /> : null}
      <Rect x={X0} y={286} width={WIDE} height={28} fill={cute ? '#D98FB6' : '#B9708F'} />
      <Rect x={X0} y={283} width={WIDE} height={7} rx={3} fill={cute ? '#FFE0C2' : '#FFD0A2'} />
      <Rect x={X0} y={312} width={WIDE} height={90} fill={cute ? '#6A489A' : '#4A2E68'} />
      <FloorPaws y={346} />
      <Palm g={g} x={26} y={302} h={214} lean={14} c={cute ? '#3E2A70' : '#24153F'} k={1.08} />
    </G>
  );
}

// ---------- the places ----------
const PLACES: Record<LocationId, Place> = {
  // Trisha's House: a sunny living room, and the gate everybody wants to come home to
  trisha: {
    sky: ['#8E6CC0', '#B48ACB'],
    floor: ['#C9969A', '#9A6C84'],
    art: ({ g, id }) => {
      const cute = g === 'normal';
      return (
        <G>
          <G fill="#FFFFFF" opacity={0.12}>{[[20, 40], [120, 20], [196, 70], [380, 30], [-60, 90], [470, 60]].map(([x, y], i) => (cute ? <Path key={i} d={heartAt(x, y, 1)} /> : <Path key={i} d={star(g, x, y, 8)} />))}</G>
          <Fade id={`${id}win`} c={['#8FD0FF', '#D6EEFF', '#FFF6E0']} />
          {cute ? <Path d={ears(236, 84, 144, 42)} fill="#FFF3FA" stroke="#FFF3FA" strokeWidth={8} strokeLinejoin="round" /> : null}
          <Rect x={228} y={66} width={160} height={140} rx={cute ? 30 : 12} fill="#FFF3FA" />
          <Rect x={240} y={78} width={136} height={116} rx={cute ? 22 : 6} fill={`url(#${id}win)`} />
          <Circle cx={336} cy={112} r={19} fill="#FFE58A" />
          {cute ? <Smile x={336} y={111} k={0.6} c="#A8643C" /> : null}
          <Path d={cloud(g, 252, 138, 0.62)} fill="#FFFFFF" />
          <Path d="M240 172 Q276 152 308 170 T376 166 V188 Q376 194 366 194 H250 Q240 194 240 186Z" fill="#8FD6A6" />
          <Path d="M308 78 V194 M240 136 H376" stroke="#FFF3FA" strokeWidth={7} />
          <Rect x={218} y={204} width={180} height={12} rx={6} fill="#FFFFFF" />
          <Path d={`M196 230 L${206} 60 h16 v170z M390 60 h16 l10 170 h-26z`} fill={cute ? '#FFB3CF' : '#C68BE0'} />
          {/* pictures on the wall */}
          {[[64, 74, 62, 50], [140, 92, 46, 56]].map(([x, y, w, h], i) => (
            <G key={x}>
              <Rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={8} fill="#FFE0BC" />
              <Rect x={x - w / 2 + 6} y={y - h / 2 + 6} width={w - 12} height={h - 12} rx={4} fill={i ? '#C9B2FF' : '#BFE8FF'} />
              <G fill={i ? '#FFF3FA' : '#FF9EC4'}>{pawAt(x, y, 1.5)}</G>
            </G>
          ))}
          {/* the sofa */}
          <Ellipse cx={104} cy={L + 4} rx={112} ry={9} fill="#160B22" opacity={0.25} />
          {cute ? <Path d={ears(20, 210, 168, 34)} fill="#FF9EC4" stroke="#FF9EC4" strokeWidth={10} strokeLinejoin="round" /> : null}
          <Rect x={14} y={196} width={180} height={84} rx={28} fill={cute ? '#FF9EC4' : '#D77E9C'} />
          <Rect x={24} y={244} width={160} height={44} rx={16} fill={cute ? '#FFB9D2' : '#E295AE'} />
          <Rect x={-4} y={222} width={38} height={72} rx={18} fill={cute ? '#F48AB2' : '#C66B88'} />
          <Rect x={174} y={222} width={38} height={72} rx={18} fill={cute ? '#F48AB2' : '#C66B88'} />
          <Rect x={42} y={212} width={44} height={42} rx={14} fill="#FFE08A" transform="rotate(-8 64 233)" />
          <Rect x={122} y={212} width={44} height={42} rx={14} fill="#A8E2FF" transform="rotate(7 144 233)" />
          {cute ? <><Smile x={64} y={232} k={0.66} /><Smile x={144} y={232} k={0.66} /></> : null}
          <Pot g={g} x={232} y={L + 2} k={1.35} c="#FFC98F" />
          <Path d={`M330 ${L - 2} V178`} stroke="#FFF3FA" strokeWidth={0} />
          <Tiles o={0.1} />
          <Path d="M250 296 H388 L330 380 H150Z" fill="#FFF6D2" opacity={0.26} />
        </G>
      );
    },
  },
  // SM Bicutan: the food court
  bicutan: {
    sky: ['#5B4A9A', '#7E63B4'],
    floor: ['#C7A4CF', '#8E709E'],
    art: ({ g, id }) => {
      const cute = g === 'normal';
      const S: [number, string, string, string][] = [[-96, '#A6E8BC', '#FFFFFF', 'cup'], [14, '#FF9EC4', '#FFFFFF', 'noodles'], [150, '#FFD36E', '#FFFFFF', 'fries'], [286, '#8FD3F8', '#FFFFFF', 'ice'], [422, '#C9B2FF', '#FFFFFF', 'cup']];
      return (
        <G>
          {[60, 206, 352].map((x, i) => <Hang key={x} id={`${id}h${i}`} x={x} y={36 + (i % 2) * 12} c={['#FF9EC4', '#FFE08A', '#9FD8FF'][i]} />)}
          {S.map(([x, a, b, what]) => (
            <G key={x}>
              <Rect x={x} y={92} width={112} height={206} rx={cute ? 14 : 6} fill="#3E3276" />
              <Rect x={x + 9} y={130} width={94} height={76} rx={8} fill="#FFE9B8" opacity={0.92} />
              <Awning x={x} y={104} w={112} a={a} b={b} />
              {/* the sign on top */}
              {cute ? <Path d={ears(x + 28, 78, 56, 20)} fill={a} stroke={a} strokeWidth={5} strokeLinejoin="round" /> : null}
              <Rect x={x + 26} y={62} width={60} height={36} rx={14} fill={a} />
              {what === 'noodles' ? <Path d={`M${x + 40} 80 h32 q-2 13 -12 13 h-8 q-10 0 -12 -13z M${x + 45} 78 q3 -8 6 0 q3 -8 6 0 q3 -8 6 0`} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={2.4} strokeLinejoin="round" /> : null}
              {what === 'fries' ? <Path d={`M${x + 46} 80 v-9 h4 v8 v-11 h4 v11 v-9 h4 v9 v-7 h4 v8 l-2 13 h-13z`} fill="#FFFFFF" /> : null}
              {what === 'ice' ? <Path d={`M${x + 47} 80 h18 l-9 14z M${x + 46} 79 a10 10 0 0 1 20 0z`} fill="#FFFFFF" /> : null}
              {what === 'cup' ? <Path d={`M${x + 47} 72 h18 l-2.4 20 h-13.200z M${x + 57} 71 l4 -9`} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round" /> : null}
              {/* someone works here */}
              <Circle cx={x + 56} cy={196} r={15} fill={a} />
              <Path d={`M${x + 43} 190 l1 -13 l9 6z M${x + 69} 190 l-1 -13 l-9 6z`} fill={a} />
              {cute ? <Smile x={x + 56} y={195} k={0.6} /> : <><Circle cx={x + 51} cy={195} r={1.8} fill={FACE_INK} /><Circle cx={x + 61} cy={195} r={1.8} fill={FACE_INK} /></>}
              <Rect x={x - 3} y={204} width={118} height={14} rx={7} fill="#FFF3FA" />
              <Rect x={x + 5} y={218} width={102} height={80} rx={6} fill={mix(a, '#3E3276', 0.42)} />
              <G fill="#FFFFFF" opacity={0.3}>{pawAt(x + 56, 256, 1.8)}</G>
            </G>
          ))}
          <Tiles o={0.16} />
          {[[8, 304], [404, 304]].map(([x, y]) => (
            <G key={x}>
              <Ellipse cx={x} cy={y + 34} rx={36} ry={7} fill="#160B22" opacity={0.22} />
              <Rect x={x - 5} y={y} width={10} height={34} fill="#8E709E" />
              <Ellipse cx={x} cy={y} rx={48} ry={12} fill="#FFF3FA" />
              <Path d={`M${x - 12} ${y - 2} v-14 h14 v14z`} fill="#FF9EC4" />
              <Path d={`M${x + 8} ${y - 1} q0 -9 9 -9 q9 0 9 9z`} fill="#FFD36E" />
            </G>
          ))}
        </G>
      );
    },
  },
  moa: { sky: ['#4A3C9E', '#9558BE', '#F47FA6', '#FFB288', '#FFDC9E'], floor: ['#6A489A', '#4F3680'], line: 200, art: (p) => <Bay {...p} />, rim: { color: '#FFD9A0', dx: -5, dy: 3, k: 0.5 } },
  // One Ayala: a tall glass hall full of sunbeams
  oneayala: {
    sky: ['#7FB4EE', '#B9DCFF', '#EAF6FF'],
    floor: ['#E4DDF4', '#B4A6D6'],
    rim: { color: '#FFF3C0', dx: 5, dy: 4, k: 0.6 },
    art: ({ g, id }) => {
      const cute = g === 'normal';
      return (
        <G>
          <Sun g={g} id={id} x={92} y={64} r={32} c="#FFF2B8" />
          <Clouds g={g} at={[[180, 74, 0.8], [306, 40, 0.62], [-60, 120, 0.8]]} />
          <City g={g} base={250} far="#A8C8F0" near="#83A6E2" lit={0} F={[[-80, 90, 50], [-20, 130, 40], [30, 96, 46], [84, 150, 36], [130, 110, 50], [190, 140, 40], [240, 100, 52], [300, 156, 38], [346, 116, 50], [404, 140, 40], [452, 104, 60]]} N={[[-90, 60, 56], [-26, 80, 46], [28, 56, 54], [92, 92, 40], [140, 64, 52], [204, 84, 44], [258, 60, 50], [318, 96, 42], [368, 68, 52], [430, 84, 50]]} deep={60} scale={1.4} />
          {/* the glass wall */}
          <G stroke="#FFFFFF" strokeWidth={6} opacity={0.92}>
            {[-68, 0, 68, 136, 204, 272, 340, 408, 476].map((x) => <Line key={x} x1={x} y1={-300} x2={x} y2={L} />)}
            {[-60, 20, 100, 180, 260].map((y) => <Line key={y} x1={X0} y1={y} x2={X0 + WIDE} y2={y} />)}
          </G>
          <Path d="M76 -160 H176 L306 380 H146Z M236 -160 H290 L440 380 H350Z" fill="#FFF3B0" opacity={0.34} />
          <Rect x={X0} y={272} width={WIDE} height={26} fill="#FFFFFF" />
          <Path d={cute ? bumps(X0, 274, WIDE) : `M${X0} 270 h${WIDE} v5 h${-WIDE}z`} fill="#FFFFFF" />
          {/* the escalator */}
          <Path d="M330 296 L470 170 H540 V296Z" fill="#8E7CC8" />
          <Path d="M318 286 L462 156 H540" stroke="#4E3F86" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Path d="M348 282 h16 v-14 h16 v-14 h16 v-14 h16 v-14 h16 v-14 h16 v-14 h16" stroke="#C9B8F0" strokeWidth={4} fill="none" />
          <Pot g={g} x={-10} y={L + 6} k={1.7} c="#FF9EC4" />
          <Pot g={g} x={290} y={L + 6} k={1.4} c="#FFC98F" />
          <Tiles o={0.42} />
          <Path d="M200 296 H262 L300 380 H166Z M394 296 H420 L470 380 H420Z" fill="#FFF3B0" opacity={0.6} />
          <Stars g={g} at={[[190, 214, 7], [246, 270, 6], [150, 150, 5], [356, 236, 5]]} c="#FFFFFF" />
        </G>
      );
    },
  },
  // Ayala Triangle: trees and office towers at lunch time
  ayalatriangle: {
    sky: ['#6FB6F2', '#B6E0FF', '#F2FBFF'],
    floor: ['#8FD79A', '#5DAE82'],
    line: 270,
    art: ({ g, id }) => (
      <G>
        <Sun g={g} id={id} x={344} y={10} r={30} c="#FFF2B8" />
        <Clouds g={g} at={[[30, 30, 0.9], [222, 4, 0.7], [-70, 80, 0.8]]} />
        <Tower g={g} x={-70} w={62} h={196} c="#8AA8E0" base={276} hat />
        <Tower g={g} x={14} w={66} h={238} c="#7C98D8" base={276} hat face />
        <Tower g={g} x={90} w={54} h={176} c="#A0BCEB" base={276} />
        <Tower g={g} x={238} w={60} h={206} c="#8AA8E0" base={276} hat />
        <Tower g={g} x={306} w={70} h={248} c="#7C98D8" base={276} hat face />
        <Tower g={g} x={386} w={56} h={180} c="#A0BCEB" base={276} />
        <Rect x={150} y={186} width={82} height={92} rx={8} fill="#F4E9DA" />
        <Path d="M142 190 h98 l-12 -20 h-74z" fill="#FF9EC4" />
        <Rect x={178} y={234} width={26} height={44} rx={10} fill="#7C98D8" />
        <Rect x={160} y={202} width={18} height={18} rx={5} fill="#BFE3FF" />
        <Rect x={204} y={202} width={18} height={18} rx={5} fill="#BFE3FF" />
        <Path d={`M${X0} 270 h${WIDE} v24 h${-WIDE}z`} fill="#7ACB90" />
        <Path d={bumps(X0, 272, WIDE, 16)} fill="#7ACB90" />
        <Tree g={g} x={-46} y={304} k={1.25} />
        <Tree g={g} x={72} y={300} k={1.1} c="#70CE96" />
        <Tree g={g} x={352} y={302} k={1.22} />
        <Tree g={g} x={462} y={300} k={1.1} c="#70CE96" />
        {/* a bench with two lunch boxes */}
        <Path d="M160 296 h92 M160 308 h92" stroke="#B07A56" strokeWidth={8} strokeLinecap="round" />
        <Path d="M172 308 v16 M240 308 v16" stroke="#7E5542" strokeWidth={6} strokeLinecap="round" />
        <Rect x={176} y={278} width={26} height={14} rx={4} fill="#FF9EC4" />
        <Rect x={210} y={278} width={26} height={14} rx={4} fill="#FFE08A" />
        <Path d={`M120 380 Q190 330 300 326 T${X0 + WIDE} 316 V336 Q360 344 320 380Z`} fill="#F4E9DA" opacity={0.75} />
        <Bush x={12} y={312} k={0.8} c="#5DBE8E" flowers="#FFE08A" />
        <Bush x={408} y={314} k={0.85} c="#5DBE8E" flowers="#FFB3CF" />
      </G>
    ),
  },
  // SM Megamall: the ice rink and its big scoreboard
  megamall: {
    sky: ['#2F3F86', '#4C66B4', '#86A6E0'],
    floor: ['#E9F7FF', '#A9D3F2'],
    line: 276,
    art: ({ g, id }) => {
      const cute = g === 'normal';
      return (
        <G>
          <Path d="M20 -160 L-60 296 H120Z M206 -160 L120 296 H292Z M392 -160 L300 296 H470Z" fill="#CFE6FF" opacity={0.12} />
          <Rect x={X0} y={150} width={WIDE} height={100} fill="#3A4C98" />
          {/* the crowd: rows of little heads */}
          {[0, 1].map((r) =>
            Array.from({ length: 18 }, (_, i) => {
              const x = -96 + i * 35 + r * 17;
              const c = ['#FF9EC4', '#FFE08A', '#9FD8FF', '#C9B2FF', '#A6E8BC'][(i * 3 + r) % 5];
              return <Path key={`${r}${i}`} d={`M${x - 11} ${190 + r * 28} l1 -12 l7 5 h6 l7 -5 l1 12 q1 12 -11 12 q-12 0 -11 -12z`} fill={mix(c, '#3A4C98', 0.34 - r * 0.14)} />;
            }),
          )}
          {/* the scoreboard */}
          <Path d="M150 -300 V8 M262 -300 V8" stroke="#22306E" strokeWidth={6} />
          <Glow id={`${id}s`} x={206} y={56} r={150} c="#FFE9A8" k={0.4} />
          {cute ? <Path d={ears(122, 24, 168, 40)} fill="#22306E" stroke="#22306E" strokeWidth={8} strokeLinejoin="round" /> : null}
          <Rect x={110} y={6} width={192} height={98} rx={22} fill="#22306E" />
          <Rect x={120} y={16} width={172} height={78} rx={14} fill="#141C4A" />
          <Rect x={132} y={28} width={58} height={42} rx={9} fill="#FFB05E" />
          <Rect x={222} y={28} width={58} height={42} rx={9} fill="#E5A2F2" />
          <G fill="#FFFFFF">{pawAt(161, 50, 1.7)}</G>
          <Path d={heartAt(251, 50, 1.3)} fill="#FFFFFF" />
          <Path d="M206 40 v0.1 M206 58 v0.1" stroke="#FFE08A" strokeWidth={8} strokeLinecap="round" />
          <Path d="M134 82 h144" stroke="#A6E8BC" strokeWidth={5} strokeDasharray="10 8" strokeLinecap="round" />
          {[-60, 42, 344, 446].map((x, i) => <Path key={x} d={`M${x} 40 h44 v70 l-22 -16 l-22 16z`} fill={['#FF9EC4', '#9FD8FF', '#C9B2FF', '#FFE08A'][i]} />)}
          {/* the boards around the ice */}
          <Rect x={X0} y={240} width={WIDE} height={42} fill="#FFFFFF" />
          <Rect x={X0} y={270} width={WIDE} height={9} fill="#FFD36E" />
          <Rect x={X0} y={234} width={WIDE} height={9} rx={4} fill="#7CC7F2" />
          {[-40, 60, 160, 260, 360, 460].map((x, i) => (
            <G key={x} fill={['#FF9EC4', '#B9A3F8', '#7CC7F2'][i % 3]}>{i % 2 ? <Path d={heartAt(x, 256, 1)} /> : pawAt(x, 256, 1.2)}</G>
          ))}
          <G stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.9}>
            <Path d="M-40 306 q60 14 130 2 M150 320 q90 18 180 -4 M300 300 q50 8 100 0 M20 348 q80 16 150 0 M330 344 q60 12 130 -4" />
          </G>
          <Ellipse cx={206} cy={352} rx={64} ry={14} fill="none" stroke="#FF9EC4" strokeWidth={5} opacity={0.6} />
          <Stars g={g} at={[[26, 326, 6], [386, 322, 6], [262, 304, 5]]} c="#FFFFFF" />
        </G>
      );
    },
  },
  // Robinsons Galleria: Dyno's craft shop
  galleria: {
    sky: ['#B57F78', '#E2AE94'],
    floor: ['#B98468', '#875A54'],
    art: ({ g, id }) => {
      const cute = g === 'normal';
      const wood = cute ? '#D9A07A' : '#B47C5A';
      return (
        <G>
          <Rect x={X0} y={-300} width={WIDE} height={596} fill="#FFFFFF" opacity={0.05} />
          <Garland g={g} id={`${id}g`} from={[-110, 20]} to={[522, 20]} sag={46} n={13} on={0.6} />
          {/* ribbon spools and jars of buttons */}
          {[96, 166].map((y, r) => (
            <G key={y}>
              <Board x={-104} y={y + 32} w={220} c={wood} />
              <Board x={296} y={y + 32} w={230} c={wood} />
              {[-84, -46, -8, 30, 68, 104, 318, 356, 394, 432, 470, 508].map((x, i) => {
                const c = ['#FF9EC4', '#9FD8FF', '#FFE08A', '#A6E8BC', '#C9B2FF'][(i + r * 2) % 5];
                return (i + r) % 3 === 2 ? (
                  <G key={x}>
                    <Rect x={x - 13} y={y - 2} width={26} height={34} rx={9} fill="#EAF6FF" opacity={0.9} />
                    <Rect x={x - 11} y={y - 8} width={22} height={9} rx={4} fill={c} />
                    {[[-5, 12], [5, 14], [-2, 22], [7, 24], [-7, 24]].map(([a, b], k) => <Circle key={k} cx={x + a} cy={y + b} r={3.6} fill={['#FF9EC4', '#FFE08A', '#9FD8FF'][k % 3]} />)}
                  </G>
                ) : (
                  <G key={x}>
                    <Circle cx={x} cy={y + 15} r={17} fill={c} />
                    <Circle cx={x} cy={y + 15} r={11} fill={mix(c, '#7A3A5A', 0.2)} />
                    <Circle cx={x} cy={y + 15} r={5} fill="#FFF3E6" />
                  </G>
                );
              })}
            </G>
          ))}
          {/* the shop sign */}
          <Path d="M150 -300 V22 M262 -300 V22" stroke="#7A4A44" strokeWidth={5} />
          {cute ? <Path d={ears(136, 44, 140, 32)} fill="#FFF3FA" stroke="#FFF3FA" strokeWidth={7} strokeLinejoin="round" /> : null}
          <Rect x={126} y={26} width={160} height={68} rx={26} fill="#FFF3FA" />
          <Yarn g={g} x={164} y={60} r={19} c="#FF9EC4" d="#D66C9C" tail={false} />
          <Path d="M196 74 L230 46 M200 46 L234 74" stroke="#B07A56" strokeWidth={6} strokeLinecap="round" />
          <Path d={heartAt(256, 60, 1.1)} fill="#C9B2FF" />
          <Hang id={`${id}h`} x={206} y={136} c="#FF9EC4" />
          {/* the counter */}
          <Rect x={96} y={226} width={222} height={78} rx={12} fill={cute ? '#F6CDA8' : '#CF9A72'} />
          <Rect x={86} y={214} width={242} height={17} rx={8} fill="#FFF3E6" />
          <G fill="#FFFFFF" opacity={0.5}>{pawAt(206, 264, 2.4)}</G>
          <Rect x={236} y={176} width={54} height={40} rx={9} fill="#8E7CC8" />
          <Rect x={243} y={183} width={28} height={16} rx={4} fill="#A6E8BC" />
          <Path d="M276 186 h6 M276 194 h6 M276 202 h6" stroke="#FFF3FA" strokeWidth={4} strokeLinecap="round" />
          <Balls g={g} at={[[128, 200], [158, 198], [144, 180]]} r={14} />
          <Tiles o={0.1} />
          {[[24, 318], [394, 318]].map(([x, y], i) => (
            <G key={x}>
              <Ellipse cx={x} cy={y + 20} rx={46} ry={8} fill="#160B22" opacity={0.25} />
              <Balls g={g} at={[[x - 20, y - 26], [x + 6, y - 32], [x + 26, y - 22]]} r={16} />
              <Path d={`M${x - 44} ${y - 20} h88 l-9 38 h-70z`} fill={i ? '#E2B07E' : '#D9A07A'} />
              <Path d={`M${x - 40} ${y - 6} h80 M${x - 37} ${y + 6} h74`} stroke="#A8704E" strokeWidth={3.4} strokeDasharray="9 5" />
            </G>
          ))}
        </G>
      );
    },
  },
  // Bridgetowne: a long bridge over the river at sunset
  bridgetowne: {
    sky: ['#5A4AA8', '#B46AB8', '#FF9A96', '#FFD6A0'],
    floor: ['#A88AC8', '#6E569A'],
    line: 230,
    rim: { color: '#FFD9A0', dx: 5, dy: 3, k: 0.45 },
    art: ({ g, id }) => {
      const cute = g === 'normal';
      return (
        <G>
          <Sun g={g} id={id} x={206} y={148} r={44} sleepy />
          <Clouds g={g} at={[[60, 30, 0.9], [270, 6, 0.8], [-80, 84, 0.8]]} c="#FFC6D6" />
          <Stars g={g} at={[[24, -30, 5], [140, -50, 5], [330, -40, 6], [390, 20, 4]]} o={0.8} />
          <Tower g={g} x={-92} w={52} h={150} c="#6E4E9E" base={234} lit="#FFDF9A" win="#8E6CBE" />
          <Tower g={g} x={-34} w={58} h={196} c="#5C4190" base={234} lit="#FFDF9A" win="#7E60B0" hat />
          <Tower g={g} x={30} w={46} h={138} c="#7C5AAC" base={234} lit="#FFDF9A" win="#9A7CC8" />
          <Tower g={g} x={336} w={50} h={150} c="#7C5AAC" base={234} lit="#FFDF9A" win="#9A7CC8" />
          <Tower g={g} x={392} w={60} h={206} c="#5C4190" base={234} lit="#FFDF9A" win="#7E60B0" hat />
          <Tower g={g} x={458} w={52} h={160} c="#6E4E9E" base={234} lit="#FFDF9A" win="#8E6CBE" />
          <Fade id={`${id}riv`} c={['#FFB0A0', '#B46FBE', '#6A56B4']} />
          <Rect x={X0} y={226} width={WIDE} height={74} fill={`url(#${id}riv)`} />
          {[[238, 96], [250, 70], [262, 84], [274, 48]].map(([y, w], i) => <Rect key={y} x={206 - w / 2 + (i % 2 ? 8 : -6)} y={y} width={w} height={6} rx={3} fill="#FFEBB4" opacity={0.85 - i * 0.16} />)}
          {/* the bridge */}
          <Path d="M10 226 Q206 40 402 226" stroke={cute ? '#FFF3FA' : '#EDE0F6'} strokeWidth={13} fill="none" strokeLinecap="round" />
          <Path d="M10 226 Q206 40 402 226" stroke="#4A3184" strokeWidth={3} fill="none" opacity={0.25} transform="translate(0 6)" />
          {Array.from({ length: 13 }, (_, i) => {
            const t = (i + 1) / 14;
            const [x, y] = [10 + 392 * t, 226 - 4 * 93 * t * (1 - t)];
            return <Line key={i} x1={x} y1={y} x2={x} y2={222} stroke={cute ? '#FFF3FA' : '#EDE0F6'} strokeWidth={3} />;
          })}
          <Rect x={X0} y={218} width={WIDE} height={17} fill="#7E60B4" />
          <Rect x={X0} y={214} width={WIDE} height={7} rx={3} fill="#FFE0C2" />
          <Path d="M66 234 h18 l-4 44 h-10z M328 234 h18 l-4 44 h-10z" fill="#5C4190" />
          <Garland g={g} id={`${id}l`} from={[106, 146]} to={[306, 146]} sag={40} n={6} />
          <Rect x={X0} y={292} width={WIDE} height={16} fill="#FFD9C2" />
          <Rect x={X0} y={306} width={WIDE} height={90} fill="#8A6CB4" />
          <FloorPaws y={344} />
          <StreetLamp id={`${id}a`} x={24} y={310} h={104} />
          <StreetLamp id={`${id}b`} x={388} y={310} h={104} />
        </G>
      );
    },
  },
  // Gateway Mall Cubao: the arcade
  cubao: {
    sky: ['#2B1F66', '#4C3596', '#7A4CB4'],
    floor: ['#4A3A8E', '#2E2464'],
    art: ({ g, id }) => {
      const cute = g === 'normal';
      const box = (x: number, c: string, screen: string, i: number) => (
        <G key={x}>
          <Glow id={`${id}m${i}`} x={x + 38} y={180} r={86} c={c} k={0.4} />
          {cute ? <Path d={ears(x + 6, 112, 64, 24)} fill={c} stroke={c} strokeWidth={5} strokeLinejoin="round" /> : null}
          <Rect x={x} y={98} width={76} height={204} rx={16} fill={c} />
          <Rect x={x + 8} y={108} width={60} height={22} rx={8} fill="#FFF3FA" />
          <Path d={star(g, x + 38, 119, 8)} fill={mix(c, '#2B1F66', 0.2)} />
          <Rect x={x + 8} y={138} width={60} height={56} rx={9} fill="#1B1446" />
          {i % 2 ? <Path d={`M${x + 16} 184 h14 v-14 h14 v-12 h16`} stroke={screen} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : <G fill={screen}>{pawAt(x + 38, 166, 1.9)}</G>}
          <Path d={`M${x - 4} 206 h84 l-7 24 h-70z`} fill={mix(c, '#FFFFFF', 0.4)} />
          <Path d={`M${x + 20} 216 v-14`} stroke="#5B3A5F" strokeWidth={5} strokeLinecap="round" />
          <Circle cx={x + 20} cy={200} r={6} fill="#FF7BA6" />
          <Circle cx={x + 44} cy={216} r={5} fill="#FFE08A" />
          <Circle cx={x + 58} cy={214} r={5} fill="#A6E8BC" />
          <G fill="#FFFFFF" opacity={0.35}><Path d={heartAt(x + 38, 262, 1.4)} /></G>
        </G>
      );
      return (
        <G>
          {/* neon signs */}
          {[[56, 10, '#FF9EC4'], [206, -8, '#8FE3FF'], [356, 10, '#FFE08A']].map(([x, y, c], i) => (
            <G key={x as number}>
              <Glow id={`${id}n${i}`} x={x as number} y={y as number} r={76} c={c as string} k={0.5} />
              {i === 1 ? <Path d={`M${(x as number) - 40} ${(y as number) + 14} L${(x as number) - 38} ${(y as number) - 30} L${(x as number) - 16} ${(y as number) - 12} H${(x as number) + 16} L${(x as number) + 38} ${(y as number) - 30} L${(x as number) + 40} ${(y as number) + 14} Q${x} ${(y as number) + 44} ${(x as number) - 40} ${(y as number) + 14}Z`} stroke={c as string} strokeWidth={5} strokeLinejoin="round" fill="none" /> : <Path d={i ? star('normal', x as number, y as number, 28) : heartAt(x as number, y as number, 2.8)} stroke={c as string} strokeWidth={5} strokeLinejoin="round" fill="none" />}
            </G>
          ))}
          <Path d={`M${X0} 60 q30 -14 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0`} stroke="#8E6CE0" strokeWidth={4} fill="none" opacity={0.7} />
          {box(-90, '#FFB05E', '#FFE08A', 1)}
          {box(4, '#8FD3F8', '#8FE3FF', 2)}
          {/* the claw machine, full of soft toys */}
          <Glow id={`${id}c`} x={206} y={180} r={130} c="#FF9EC4" k={0.35} />
          {cute ? <Path d={ears(118, 96, 176, 40)} fill="#FF9EC4" stroke="#FF9EC4" strokeWidth={8} strokeLinejoin="round" /> : null}
          <Rect x={106} y={78} width={200} height={226} rx={24} fill="#FF9EC4" />
          <Rect x={120} y={98} width={172} height={124} rx={14} fill="#CDEBFF" />
          <Path d="M206 98 v28 M190 142 q0 -16 16 -16 q16 0 16 16 l-5 10 M190 142 l5 10" stroke="#7A66B4" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {[[140, 204, '#FDB36C'], [168, 210, '#FFFFFF'], [196, 206, '#C9B2FF'], [226, 210, '#A6E8BC'], [254, 205, '#FFE08A'], [276, 211, '#FFB3CF'], [182, 190, '#9FD8FF'], [240, 190, '#FDB36C']].map(([x, y, c], i) => (
            <G key={i}>
              <Path d={`M${(x as number) - 14} ${y} l1 -16 l8 6 h10 l8 -6 l1 16 q0 13 -14 13 q-14 0 -14 -13z`} fill={c as string} />
              <Circle cx={(x as number) - 4.6} cy={y as number} r={1.9} fill={FACE_INK} />
              <Circle cx={(x as number) + 4.6} cy={y as number} r={1.9} fill={FACE_INK} />
            </G>
          ))}
          <Path d="M132 108 L150 108 L134 150Z" fill="#FFFFFF" opacity={0.7} />
          <Rect x={120} y={232} width={172} height={20} rx={10} fill="#FFD3E4" />
          <Circle cx={150} cy={242} r={7} fill="#7CC7F2" />
          <Circle cx={262} cy={242} r={7} fill="#FFE08A" />
          <Rect x={176} y={262} width={60} height={30} rx={9} fill="#7A3E74" />
          {box(326, '#A6E8BC', '#A6E8BC', 3)}
          {box(420, '#C9B2FF', '#FFB3CF', 4)}
          <G opacity={0.28}><Stars g="normal" at={[[-40, 330, 9], [40, 350, 10], [120, 326, 8], [206, 356, 10], [300, 330, 9], [372, 352, 10], [450, 330, 9]]} c="#FFE08A" /></G>
        </G>
      );
    },
  },
  // Quezon Memorial Circle: the tall monument and an ice cream cart
  qccircle: {
    sky: ['#6FB2F4', '#B4DCFF', '#F0FAFF'],
    floor: ['#93DA9C', '#5FB083'],
    line: 268,
    art: ({ g, id }) => {
      const cute = g === 'normal';
      const stone = cute ? '#FFF6EA' : '#EFE4D4';
      return (
        <G>
          <Sun g={g} id={id} x={72} y={20} r={30} c="#FFF2B8" />
          <Clouds g={g} at={[[126, 60, 0.8], [286, 30, 0.95], [-80, 96, 0.8], [400, 90, 0.8]]} />
          <Path d={`M${X0} 270 Q0 214 110 246 Q206 220 300 246 Q410 214 ${X0 + WIDE} 262 V300 H${X0}Z`} fill="#7FCB94" />
          {/* three pylons side by side */}
          {[[166, 0.94], [206, 1], [246, 0.94]].map(([x, k]) => (
            <G key={x}>
              <Path d={`M${x - 12} 262 L${x - 7} ${262 - 236 * k} Q${x} ${262 - 250 * k} ${x + 7} ${262 - 236 * k} L${x + 12} 262Z`} fill={stone} stroke="#C9B8A4" strokeWidth={2.6} />
              <Path d={`M${x + 3} 262 L${x + 4} ${262 - 232 * k}`} stroke="#D8C9B4" strokeWidth={4} />
              <Circle cx={x} cy={262 - 206 * k} r={5} fill="#FFDD74" />
            </G>
          ))}
          <Rect x={146} y={244} width={120} height={18} rx={4} fill="#E6D8C4" />
          <Rect x={130} y={260} width={152} height={14} rx={4} fill="#D6C6B0" />
          <Path d={bumps(X0, 274, WIDE, 16)} fill="#84D094" />
          <Tree g={g} x={-54} y={300} k={1.3} />
          <Tree g={g} x={58} y={296} k={1.15} c="#70CE96" />
          <Tree g={g} x={470} y={300} k={1.3} />
          {/* the ice cream cart */}
          <Ellipse cx={344} cy={318} rx={56} ry={8} fill="#160B22" opacity={0.2} />
          <Path d="M344 240 V172" stroke="#8A5E4E" strokeWidth={6} />
          <Path d="M286 190 Q296 144 344 144 Q392 144 402 190 Q392 180 382 190 Q372 180 363 190 Q353 180 344 190 Q335 180 325 190 Q316 180 306 190 Q296 180 286 190Z" fill="#FF9EC4" />
          <Path d="M325 190 Q326 150 344 144 Q362 150 363 190 Q353 180 344 190 Q335 180 325 190Z" fill="#FFF3FA" />
          <Rect x={298} y={236} width={92} height={62} rx={14} fill="#FFF3FA" />
          <Rect x={298} y={236} width={92} height={18} rx={9} fill="#8FD3F8" />
          {cute ? <Smile x={344} y={272} k={1} /> : <G fill="#FF9EC4">{pawAt(344, 276, 1.7)}</G>}
          <Path d="M312 226 h16 l-8 16z" fill="#E2B07E" />
          <Circle cx={320} cy={220} r={10} fill="#FF9EC4" />
          <Path d="M360 226 h16 l-8 16z" fill="#E2B07E" />
          <Circle cx={368} cy={220} r={10} fill="#C9B2FF" />
          <Circle cx={320} cy={304} r={13} fill="#5B4A86" />
          <Circle cx={320} cy={304} r={5} fill="#FFE08A" />
          <Circle cx={368} cy={304} r={13} fill="#5B4A86" />
          <Circle cx={368} cy={304} r={5} fill="#FFE08A" />
          {/* balloons */}
          {[[402, 170, '#FFE08A'], [422, 150, '#9FD8FF'], [440, 176, '#FF9EC4']].map(([x, y, c]) => (
            <G key={x as number}>
              <Path d={`M${x} ${(y as number) + 20} Q${(x as number) - 14} 250 392 270`} stroke="#FFFFFF" strokeWidth={2} fill="none" />
              <Ellipse cx={x as number} cy={y as number} rx={15} ry={19} fill={c as string} />
              <Ellipse cx={(x as number) - 5} cy={(y as number) - 7} rx={3.4} ry={5} fill="#FFFFFF" opacity={0.7} />
            </G>
          ))}
          <Path d="M96 380 Q180 322 206 276 Q240 322 330 380Z" fill="#F4E9DA" opacity={0.8} />
          <Bush x={110} y={312} k={0.8} flowers="#FFB3CF" />
        </G>
      );
    },
  },
  // Ninoy Aquino Parks and Wildlife: a pond, trees and a turtle on a rock
  wildlife: {
    sky: ['#79C9C0', '#B6E8CC', '#F2FBE0'],
    floor: ['#86CF8C', '#52A07A'],
    line: 250,
    art: ({ g, id }) => {
      const cute = g === 'normal';
      return (
        <G>
          <Sun g={g} id={id} x={206} y={36} r={28} c="#FFF6C8" />
          <Clouds g={g} at={[[246, 60, 0.8], [66, 50, 0.7]]} />
          <Path d={`M${X0} 252 Q-20 170 70 204 Q150 160 230 202 Q320 162 412 206 Q470 180 ${X0 + WIDE} 220 V290 H${X0}Z`} fill="#6DBF92" />
          <Tree g={g} x={-50} y={274} k={1.6} c="#4FB083" />
          <Tree g={g} x={52} y={264} k={1.35} />
          <Tree g={g} x={360} y={264} k={1.4} />
          <Tree g={g} x={464} y={274} k={1.6} c="#4FB083" />
          <Path d={bumps(X0, 258, WIDE, 16)} fill="#86CF8C" />
          <Rect x={X0} y={256} width={WIDE} height={50} fill="#86CF8C" />
          {/* the pond */}
          <Ellipse cx={206} cy={292} rx={186} ry={42} fill="#5FA97E" />
          <Ellipse cx={206} cy={288} rx={176} ry={36} fill="#7FD3EA" />
          <Path d="M70 284 q10 -5 20 0 t20 0 M270 300 q10 -5 20 0 t20 0 M190 270 q9 -4 18 0" stroke="#FFFFFF" strokeWidth={3.4} strokeLinecap="round" fill="none" opacity={0.75} />
          {[[96, 304, 1], [140, 268, 0.8], [330, 276, 1], [300, 312, 0.8]].map(([x, y, k], i) => (
            <G key={x} transform={`translate(${x} ${y}) scale(${k})`}>
              <Path d="M0 0 L20 -5 A22 9 0 1 1 18 6Z" fill="#4FB083" />
              {i % 2 ? null : <><Path d="M-6 -3 q-8 -10 -1 -14 q3 -8 7 0 q8 3 1 14z" fill="#FFB3CF" /><Circle cx={0} cy={-6} r={3} fill="#FFE08A" /></>}
            </G>
          ))}
          {/* the turtle */}
          <Ellipse cx={222} cy={286} rx={48} ry={12} fill="#B9A8C8" />
          <Path d="M194 276 Q196 246 224 246 Q252 246 254 276Z" fill="#6E9F5C" />
          <Path d="M208 274 L214 254 M224 274 V248 M240 274 L234 254 M198 264 H250" stroke="#4E7F4E" strokeWidth={3} strokeLinecap="round" />
          <Circle cx={264} cy={262} r={12} fill="#A8D98A" />
          {cute ? <Smile x={265} y={261} k={0.46} /> : <Circle cx={268} cy={259} r={2.2} fill={FACE_INK} />}
          <Ellipse cx={204} cy={279} rx={9} ry={5} fill="#A8D98A" />
          <Ellipse cx={246} cy={279} rx={9} ry={5} fill="#A8D98A" />
          {/* reeds and a sign */}
          {[[-6, 300], [404, 304]].map(([x, y]) => (
            <G key={x}>
              <Path d={`M${x} ${y} q-4 -40 -14 -62 M${x + 8} ${y} q0 -46 4 -74 M${x + 16} ${y} q6 -34 18 -54`} stroke="#4FB083" strokeWidth={5} strokeLinecap="round" fill="none" />
              <Ellipse cx={x + 12} cy={y - 78} rx={5} ry={14} fill="#A8704E" />
            </G>
          ))}
          <Rect x={X0} y={328} width={WIDE} height={70} fill="#6BB884" />
          <Path d={bumps(X0, 330, WIDE, 18)} fill="#6BB884" />
          <Bush x={34} y={344} k={0.7} c="#5DBE8E" flowers="#FFE08A" />
          <Bush x={384} y={346} k={0.8} c="#5DBE8E" flowers="#FFB3CF" />
        </G>
      );
    },
  },
  // SM Fairview: the cinema at the end of the mall
  fairview: {
    sky: ['#463A92', '#7A58B8', '#C28AD4'],
    floor: ['#8E79B8', '#5E4C8C'],
    art: ({ g, id }) => {
      const cute = g === 'normal';
      return (
        <G>
          <Stars g={g} at={[[20, -40, 6], [110, -70, 5], [220, -50, 6], [330, -72, 5], [398, -34, 6]]} />
          <Clouds g={g} at={[[-60, 10, 0.9], [350, 0, 0.9]]} c="#B99AE0" />
          <Rect x={-60} y={76} width={532} height={226} rx={18} fill="#5A4494" />
          {cute ? <Path d={ears(96, 66, 220, 54)} fill="#6E55AC" stroke="#6E55AC" strokeWidth={8} strokeLinejoin="round" /> : null}
          <Rect x={80} y={44} width={252} height={258} rx={20} fill="#6E55AC" />
          {/* the lit sign */}
          <Glow id={`${id}s`} x={206} y={96} r={170} c="#FFE0A0" k={0.55} />
          <Rect x={104} y={66} width={204} height={66} rx={20} fill="#FF9EC4" />
          <Rect x={114} y={76} width={184} height={46} rx={13} fill="#FFF6E0" />
          {[126, 146, 166, 186, 206, 226, 246, 266, 286].map((x, i) => <React.Fragment key={x}><Circle cx={x} cy={71} r={3.6} fill={i % 2 ? '#FFFFFF' : '#FFE08A'} /><Circle cx={x} cy={127} r={3.6} fill={i % 2 ? '#FFE08A' : '#FFFFFF'} /></React.Fragment>)}
          {/* a clapper, a ticket and popcorn */}
          <Path d="M134 92 h30 v22 h-30z M133 90 l28 -8 l2 7 l-28 8z" fill="#5A4494" />
          <Path d={star('normal', 206, 100, 14)} fill="#FFC34E" />
          <Path d="M246 96 h28 l-4 20 h-20z" fill="#FF7BA6" />
          <Path d="M252 97 l2 18 M260 97 v18 M268 97 l-2 18" stroke="#FFFFFF" strokeWidth={3} />
          <Path d="M245 96 a6 6 0 0 1 6 -8 a7 7 0 0 1 12 -2 a6 6 0 0 1 11 6 a4 4 0 0 1 1 4z" fill="#FFF6D6" />
          <Path d="M84 146 h244 l14 18 h-272z" fill="#8E70CC" />
          <Garland g={g} id={`${id}l`} from={[76, 164]} to={[336, 164]} sag={26} n={8} kind="bulbs" />
          {/* the doors */}
          <Rect x={156} y={190} width={100} height={110} rx={14} fill="#3A2C70" />
          <Rect x={163} y={197} width={41} height={103} rx={8} fill="#BFE3FF" />
          <Rect x={208} y={197} width={41} height={103} rx={8} fill="#BFE3FF" />
          <Path d="M170 204 L186 204 L170 244Z M215 204 L231 204 L215 244Z" fill="#FFFFFF" opacity={0.6} />
          <Path d="M198 246 v18 M214 246 v18" stroke="#FFD36E" strokeWidth={5} strokeLinecap="round" />
          {/* posters */}
          {[[98, '#9FD8FF', 'fish'], [270, '#A6E8BC', 'heart'], [-30, '#FFE08A', 'star'], [362, '#FF9EC4', 'moon']].map(([x, c, w]) => (
            <G key={x as number}>
              <Rect x={x as number} y={190} width={44} height={72} rx={7} fill="#FFF3FA" />
              <Rect x={(x as number) + 5} y={195} width={34} height={62} rx={4} fill={c as string} />
              {w === 'fish' ? <Path d={`M${(x as number) + 10} 224 q8 -11 17 -1 l7 -6 v15 l-7 -6 q-9 10 -17 -2z`} fill="#FFFFFF" /> : <Path d={w === 'star' ? star('normal', (x as number) + 22, 222, 13) : w === 'moon' ? `M${(x as number) + 27} 208 q-16 2 -16 15 q0 13 16 15 q-9 -5 -9 -15 q0 -10 9 -15z` : heartAt((x as number) + 22, 224, 1.4)} fill="#FFFFFF" />}
            </G>
          ))}
          <Path d="M150 298 h112 l40 82 h-192z" fill="#FF7B9E" opacity={0.85} />
          <Path d="M162 298 h88 l32 82 h-152z" fill="#FF9EC4" />
          {[110, 302].map((x) => <G key={x}><Path d={`M${x} 336 V296`} stroke="#FFD36E" strokeWidth={6} strokeLinecap="round" /><Circle cx={x} cy={292} r={7} fill="#FFE9A8" /></G>)}
          <Path d="M110 306 Q100 330 74 334 M302 306 Q312 330 338 334" stroke="#C94F7C" strokeWidth={5} strokeLinecap="round" fill="none" />
          <StreetLamp id={`${id}a`} x={-8} y={318} h={124} c="#3A2C70" />
          <StreetLamp id={`${id}b`} x={420} y={318} h={124} c="#3A2C70" />
        </G>
      );
    },
  },
  // TriNoma: the rooftop garden, with the train going by
  trinoma: {
    sky: ['#74C2F4', '#BCE6FF', '#F6FCFF'],
    floor: ['#E3D6E8', '#B49CC4'],
    line: 262,
    art: ({ g, id }) => {
      const cute = g === 'normal';
      return (
        <G>
          <Sun g={g} id={id} x={330} y={22} r={30} c="#FFF2B8" />
          <Clouds g={g} at={[[36, 44, 1], [196, 18, 0.7], [-90, 90, 0.8]]} />
          <City g={g} base={214} far="#B4D2F4" near="#93B4EA" lit={0} F={[[-90, 80, 50], [-34, 110, 38], [14, 84, 44], [70, 120, 34], [112, 92, 50], [170, 116, 36], [214, 86, 46], [268, 124, 36], [312, 94, 46], [366, 118, 38], [412, 86, 50], [470, 110, 50]]} N={[[-100, 50, 60], [-30, 66, 46], [24, 48, 52], [86, 74, 40], [134, 52, 50], [194, 70, 42], [246, 50, 48], [302, 78, 40], [350, 54, 52], [410, 70, 44], [462, 52, 60]]} deep={60} scale={1.3} />
          {/* the train */}
          <Rect x={X0} y={214} width={WIDE} height={12} fill="#C9BEDF" />
          {[-60, 60, 180, 300, 420].map((x) => <Path key={x} d={`M${x} 224 h18 v44 h-18z`} fill="#B4A6D2" />)}
          <Path d="M40 178 h196 q26 0 32 20 l3 16 h-231 q-10 0 -10 -10 v-16 q0 -10 10 -10z" fill="#FFF3FA" />
          <Rect x={30} y={200} width={240} height={8} fill="#8E7CDC" />
          {[52, 86, 120, 154, 188].map((x) => <Rect key={x} x={x} y={184} width={24} height={13} rx={4} fill="#9FD8FF" />)}
          <Path d="M226 184 h16 q12 0 16 13 h-32z" fill="#9FD8FF" />
          {cute ? <Smile x={246} y={192} k={0.42} /> : null}
          {/* the terrace */}
          <Rect x={X0} y={262} width={WIDE} height={12} rx={4} fill="#FFFFFF" />
          <Path d={Array.from({ length: 22 }, (_, i) => `M${-100 + i * 29} 232 v32`).join('')} stroke="#FFFFFF" strokeWidth={5} opacity={0.9} />
          <Rect x={X0} y={228} width={WIDE} height={7} rx={3.5} fill="#FFFFFF" />
          <Rect x={X0} y={272} width={WIDE} height={120} fill="#D6C6E2" />
          <Tiles y={272} o={0.4} />
          {/* planters */}
          {[[-52, 0], [64, 1], [352, 2], [464, 0]].map(([x, i]) => (
            <G key={x}>
              <Ellipse cx={x} cy={318} rx={58} ry={7} fill="#160B22" opacity={0.18} />
              <Path d={`M${x - 50} 280 a16 16 0 0 1 6 -28 a22 22 0 0 1 38 -12 a24 24 0 0 1 42 8 a18 18 0 0 1 14 32z`} fill={i === 1 ? '#6FD0AE' : '#5DBE8E'} />
              {[[-26, 256], [-4, 246], [22, 258], [36, 268], [-38, 272], [6, 268]].map(([a, b], k) => <Circle key={k} cx={x + a} cy={b} r={6} fill={['#FFB3CF', '#FFE08A', '#FFFFFF'][(k + i) % 3]} />)}
              <Rect x={x - 54} y={278} width={108} height={38} rx={12} fill={['#FF9EC4', '#FFC98F', '#9FD8FF'][i]} />
              {cute ? <Smile x={x} y={294} k={0.9} /> : <Rect x={x - 44} y={288} width={88} height={5} rx={2.5} fill="#FFFFFF" opacity={0.6} />}
            </G>
          ))}
          {/* a shade with a swing */}
          <Path d="M150 300 V150 M262 300 V150" stroke="#B98F6E" strokeWidth={8} strokeLinecap="round" />
          <Path d="M132 152 Q206 104 280 152 Q262 144 243 152 Q225 142 206 152 Q188 142 169 152 Q150 144 132 152Z" fill="#FF9EC4" />
          <Path d="M178 152 V250 M234 152 V250" stroke="#FFFFFF" strokeWidth={3.4} />
          <Rect x={166} y={246} width={80} height={13} rx={6.5} fill="#E2B07E" />
        </G>
      );
    },
  },
  // SM North EDSA: the giant Alpha Dashboard
  smnorth: {
    sky: ['#1F2262', '#34378E', '#5450B0'],
    floor: ['#4C4A9A', '#2C2A6A'],
    art: ({ g, id }) => {
      const cute = g === 'normal';
      return (
        <G>
          <Glow id={`${id}s`} x={206} y={120} r={260} c="#8FA8FF" k={0.45} />
          {cute ? <Path d={ears(72, 22, 268, 48)} fill="#171A4C" stroke="#171A4C" strokeWidth={10} strokeLinejoin="round" /> : null}
          <Rect x={42} y={-4} width={328} height={208} rx={26} fill="#171A4C" />
          <Rect x={52} y={6} width={308} height={188} rx={18} fill="#242868" />
          {/* thirty charts, no takeaway */}
          <Rect x={64} y={18} width={134} height={84} rx={10} fill="#1B1F56" />
          {[30, 52, 22, 62, 44, 70].map((h, i) => <Rect key={i} x={74 + i * 20} y={94 - h} width={13} height={h} rx={4} fill={['#FF9EC4', '#8FD3F8', '#FFE08A', '#C9B2FF', '#A6E8BC', '#FFB05E'][i]} />)}
          <Rect x={208} y={18} width={140} height={84} rx={10} fill="#1B1F56" />
          <Path d="M218 84 L240 62 L262 72 L286 42 L308 52 L338 28" stroke="#A6E8BC" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {[[240, 62], [286, 42], [338, 28]].map(([x, y]) => <Circle key={x} cx={x} cy={y} r={5.4} fill="#FFFFFF" />)}
          <Rect x={64} y={112} width={84} height={70} rx={10} fill="#1B1F56" />
          <Circle cx={106} cy={147} r={25} fill="#C9B2FF" />
          <Path d="M106 147 V122 A25 25 0 0 1 129 157Z" fill="#FF9EC4" />
          <Path d="M106 147 L129 157 A25 25 0 0 1 106 172Z" fill="#FFE08A" />
          <Rect x={158} y={112} width={92} height={70} rx={10} fill="#1B1F56" />
          {/* belly size, +12% */}
          <Path d="M184 160 q-6 -34 20 -34 q26 0 20 34 q-4 14 -20 14 q-16 0 -20 -14z" fill="#FDB36C" />
          <Ellipse cx={204} cy={156} rx={11} ry={12} fill="#FFF3E0" />
          <Path d="M236 156 v-20 M229 143 l7 -8 l7 8" stroke="#A6E8BC" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Rect x={260} y={112} width={88} height={70} rx={10} fill="#1B1F56" />
          {[124, 138, 152, 166].map((y, i) => <Rect key={y} x={270} y={y - 2} width={[62, 40, 54, 28][i]} height={8} rx={4} fill={['#8FD3F8', '#FF9EC4', '#FFE08A', '#C9B2FF'][i]} />)}
          <Path d="M96 204 v34 M316 204 v34" stroke="#171A4C" strokeWidth={14} />
          {/* side screens and the desk */}
          {[[-78, '#FF9EC4'], [396, '#A6E8BC']].map(([x, c]) => (
            <G key={x as number}>
              <Rect x={x as number} y={60} width={94} height={126} rx={18} fill="#171A4C" />
              <Rect x={(x as number) + 9} y={69} width={76} height={108} rx={11} fill="#242868" />
              <G fill={c as string}>{pawAt((x as number) + 47, 112, 2.6)}</G>
              <Rect x={(x as number) + 22} y={146} width={50} height={8} rx={4} fill={c as string} opacity={0.7} />
            </G>
          ))}
          <Rect x={-30} y={236} width={472} height={18} rx={9} fill="#C9B8F0" />
          <Rect x={-16} y={252} width={444} height={50} rx={10} fill="#6E63C4" />
          {[20, 74, 128, 182, 236, 290, 344, 392].map((x, i) => <Circle key={x} cx={x} cy={276} r={6} fill={['#FF9EC4', '#FFE08A', '#A6E8BC', '#8FD3F8'][i % 4]} />)}
          <Tiles c="#8FA8FF" o={0.3} />
        </G>
      );
    },
  },
  // Fusion Alley, España: food stalls under string lights
  fusion: {
    sky: ['#241C5E', '#4A3490', '#8650A8'],
    floor: ['#7A5C90', '#4C3668'],
    art: ({ g, id }) => {
      const cute = g === 'normal';
      return (
        <G>
          <Stars g={g} at={[[60, -64, 5], [180, -80, 6], [300, -66, 5], [390, -50, 6]]} />
          <Tower g={g} x={-100} w={86} h={246} c="#3A2C78" lit="#FFDF9A" win="#4E3E94" />
          <Tower g={g} x={-8} w={70} h={214} c="#46368A" lit="#FFDF9A" win="#5A4AA2" />
          <Tower g={g} x={350} w={72} h={220} c="#46368A" lit="#FFDF9A" win="#5A4AA2" />
          <Tower g={g} x={428} w={90} h={250} c="#3A2C78" lit="#FFDF9A" win="#4E3E94" />
          <Garland g={g} id={`${id}a`} from={[-110, 8]} to={[206, 20]} sag={52} n={8} kind="bulbs" />
          <Garland g={g} id={`${id}b`} from={[206, 20]} to={[522, 8]} sag={52} n={8} kind="bulbs" />
          {/* paper lanterns */}
          {[[104, 62, '#FF7B9E'], [308, 62, '#FFB05E']].map(([x, y, c], i) => (
            <G key={x as number}>
              <Glow id={`${id}l${i}`} x={x as number} y={y as number} r={58} c={c as string} k={0.6} />
              <Path d={`M${x} ${(y as number) - 44} v22`} stroke="#FFE9A8" strokeWidth={2.6} />
              <Ellipse cx={x as number} cy={y as number} rx={23} ry={20} fill={c as string} />
              <Path d={`M${(x as number) - 10} ${(y as number) - 18} q-6 18 0 36 M${(x as number) + 10} ${(y as number) - 18} q6 18 0 36`} stroke="#FFFFFF" strokeWidth={2.6} fill="none" opacity={0.5} />
              {cute ? <Smile x={x as number} y={y as number} k={0.72} /> : null}
            </G>
          ))}
          {[[-20, '#FF9EC4', '#FFF3FA'], [134, '#FFB05E', '#FFF3FA'], [288, '#8EDBB4', '#FFF3FA']].map(([x, a, b], i) => {
            const X = x as number;
            return (
              <G key={X}>
                <Path d={`M${X + 8} 120 V300 M${X + 136} 120 V300`} stroke="#8A5E4E" strokeWidth={8} />
                <Rect x={X + 10} y={138} width={124} height={90} fill="#FFDF9A" opacity={0.9} />
                <Awning x={X} y={108} w={144} h={34} a={a as string} b={b as string} />
                {i === 0 ? (
                  <Path d={`M${X + 42} 226 q-4 -30 26 -30 q30 0 26 30z`} fill="#FFFFFF" />
                ) : i === 1 ? (
                  <G>
                    <Path d={`M${X + 42} 208 h60 q-2 20 -16 20 h-28 q-14 0 -16 -20z`} fill="#7A66B4" />
                    <Path d={`M${X + 58} 200 q-6 -8 0 -16 q6 -8 0 -16 M${X + 84} 200 q-6 -8 0 -16 q6 -8 0 -16`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.8} />
                  </G>
                ) : (
                  <G stroke="#A8704E" strokeWidth={4} strokeLinecap="round">
                    {[0, 1, 2].map((q) => <React.Fragment key={q}><Path d={`M${X + 46 + q * 26} 228 v-50`} />{[186, 200, 214].map((y) => <Circle key={y} cx={X + 46 + q * 26} cy={y} r={7} fill={['#E2875A', '#FFC98F', '#D96A5A'][q]} stroke="none" />)}</React.Fragment>)}
                  </G>
                )}
                <Rect x={X - 2} y={226} width={148} height={14} rx={7} fill="#FFF3E6" />
                <Rect x={X + 6} y={240} width={132} height={62} rx={8} fill={mix(a as string, '#3A2C78', 0.44)} />
                <G fill="#FFFFFF" opacity={0.35}>{pawAt(X + 72, 270, 1.9)}</G>
              </G>
            );
          })}
          <Tiles o={0.1} />
          {[[2, 322, '#FF9EC4'], [410, 322, '#9FD8FF']].map(([x, y, c]) => (
            <G key={x as number}>
              <Path d={`M${(x as number) - 24} ${(y as number) + 26} l6 -26 M${(x as number) + 24} ${(y as number) + 26} l-6 -26`} stroke={mix(c as string, '#3A2C78', 0.4)} strokeWidth={7} strokeLinecap="round" />
              <Rect x={(x as number) - 28} y={(y as number) - 8} width={56} height={13} rx={6.5} fill={c as string} />
            </G>
          ))}
        </G>
      );
    },
  },
  // National University Manila: the library
  nu: {
    sky: ['#38439A', '#5866BE'],
    floor: ['#C49A84', '#8E6660'],
    art: ({ g, id }) => {
      const cute = g === 'normal';
      const wood = cute ? '#C98F68' : '#9E6C4C';
      return (
        <G>
          {/* tall shelves */}
          {[-104, 268].map((x, k) => (
            <G key={x}>
              {cute ? <Path d={ears(x + 20, 12, 208, 40)} fill={wood} stroke={wood} strokeWidth={8} strokeLinejoin="round" /> : null}
              <Rect x={x} y={-6} width={248} height={306} rx={12} fill={wood} />
              <Rect x={x + 10} y={6} width={228} height={286} fill={mix(wood, '#2C1C4E', 0.42)} />
              {[66, 124, 182, 240, 290].map((y, i) => (
                <G key={y}>
                  <Books x={x + 14} y={y} w={222} h={44} seed={i * 5 + k * 3 + 1} />
                  <Rect x={x + 8} y={y} width={232} height={8} fill={wood} />
                </G>
              ))}
            </G>
          ))}
          {/* the reading corner, with the school's blue and gold */}
          <Rect x={148} y={-10} width={116} height={312} fill="#4654B0" />
          <Path d="M162 -10 h88 v104 l-44 -26 l-44 26z" fill="#FFD36E" />
          <Path d="M172 -10 h68 v84 l-34 -20 l-34 20z" fill="#38439A" />
          <Path d="M184 30 h44 M206 8 v40" stroke="#FFD36E" strokeWidth={0} />
          <Path d="M186 16 q10 -6 20 2 q10 -8 20 -2 v24 q-10 -6 -20 2 q-10 -8 -20 -2z" fill="#FFF3FA" />
          <Path d="M206 18 v24" stroke="#38439A" strokeWidth={3} />
          <Glow id={`${id}l`} x={206} y={178} r={120} c="#FFE0A0" k={0.6} />
          <Path d="M206 236 V190 Q206 172 224 172" stroke="#FFD36E" strokeWidth={6} fill="none" strokeLinecap="round" />
          <Path d="M204 184 Q208 158 230 160 Q244 162 246 178Z" fill="#8EDBB4" />
          <Ellipse cx={206} cy={238} rx={18} ry={5} fill="#FFD36E" />
          {/* the desk */}
          <Rect x={116} y={236} width={180} height={16} rx={8} fill="#F0C79B" />
          <Path d="M134 252 v48 M278 252 v48" stroke="#C98F68" strokeWidth={11} strokeLinecap="round" />
          <Path d="M134 234 h44 M138 226 h38 M136 218 h40" stroke="#FF9EC4" strokeWidth={8} strokeLinecap="round" />
          <Circle cx={270} cy={220} r={15} fill="#7CC7F2" />
          <Path d="M260 214 q8 -4 12 2 q-2 8 -10 6z M274 226 q6 -4 9 -2 q-2 6 -8 6z" fill="#8EDBB4" />
          <Tiles o={0.1} />
          <Path d="M146 310 h120 l30 70 h-180z" fill="#4654B0" />
          <Path d="M156 316 h100 l24 58 h-148z" fill="none" stroke="#FFD36E" strokeWidth={4} />
        </G>
      );
    },
  },
  // PUP Manila: the big steps and the obelisk at sunset
  pup: {
    sky: ['#6A3F92', '#D8648E', '#FFA082', '#FFDDA0'],
    floor: ['#D9AE9C', '#A87A7C'],
    line: 250,
    rim: { color: '#FFDDA8', dx: 5, dy: 3, k: 0.5 },
    art: ({ g, id }) => {
      const cute = g === 'normal';
      const wall = cute ? '#B8566E' : '#94404E';
      return (
        <G>
          <Sun g={g} id={id} x={108} y={92} r={42} sleepy />
          <Clouds g={g} at={[[180, 30, 0.9], [-70, 20, 0.9], [360, 70, 0.8]]} c="#FFC2C2" />
          <Rect x={-96} y={150} width={236} height={150} rx={6} fill={wall} />
          <Rect x={-102} y={140} width={248} height={16} rx={6} fill="#F4D9C2" />
          {[0, 1].map((r) => [-80, -36, 8, 52, 96].map((x) => <Rect key={`${r}${x}`} x={x} y={172 + r * 48} width={28} height={32} rx={cute ? 12 : 3} fill="#FFE3A8" />))}
          <Rect x={344} y={162} width={190} height={140} rx={6} fill={wall} />
          <Rect x={338} y={152} width={200} height={16} rx={6} fill="#F4D9C2" />
          {[362, 406, 450, 494].map((x) => <Rect key={x} x={x} y={186} width={28} height={34} rx={cute ? 12 : 3} fill="#FFE3A8" />)}
          {/* the obelisk */}
          <Path d="M226 250 L234 0 L246 -26 L258 0 L266 250Z" fill={cute ? '#FFF3E4' : '#EFE0CE'} stroke="#C99E8C" strokeWidth={3} strokeLinejoin="round" />
          <Path d="M250 250 L254 2 L246 -22 L258 0 L266 250Z" fill="#E6C7B0" />
          <Circle cx={246} cy={60} r={12} fill="#FFD36E" />
          <Path d={star('normal', 246, 60, 8)} fill={wall} />
          <Rect x={208} y={240} width={76} height={18} rx={5} fill="#E6C7B0" />
          {/* flags */}
          {[[172, 0], [320, 1]].map(([x, s]) => (
            <G key={x}>
              <Path d={`M${x} 262 V122`} stroke="#8A5E6E" strokeWidth={5} strokeLinecap="round" />
              <Path d={s ? `M${x} 126 q16 -8 30 0 t26 0 v30 q-14 6 -26 0 t-30 0z` : `M${x} 126 q-16 -8 -30 0 t-26 0 v30 q14 6 26 0 t30 0z`} fill={s ? '#FFD36E' : '#B8406A'} />
            </G>
          ))}
          {/* the steps */}
          {[0, 1, 2, 3, 4].map((i) => (
            <G key={i}>
              <Rect x={X0} y={256 + i * 15} width={WIDE} height={16} fill={i % 2 ? '#E2B8A6' : '#EDC8B4'} />
              <Rect x={X0} y={256 + i * 15} width={WIDE} height={4} fill="#FFE6D2" />
            </G>
          ))}
          <Rect x={X0} y={330} width={WIDE} height={70} fill="#C99A92" />
          <FloorPaws y={352} o={0.18} />
          <Bush x={-4} y={332} k={0.95} c="#6FAF86" />
          <Bush x={410} y={332} k={0.95} c="#6FAF86" />
        </G>
      );
    },
  },
  // Robinsons Manila: the yarn shop, wall to wall
  robinsons: {
    sky: ['#B85C94', '#E08CB4'],
    floor: ['#D79AA8', '#9E6484'],
    art: ({ g, id }) => {
      const cute = g === 'normal';
      return (
        <G>
          {[44, 110, 176].map((y, r) => (
            <G key={y}>
              <Board x={X0} y={y + 18} w={WIDE} c={cute ? '#FFE3D2' : '#D9AE90'} />
              <Balls g={g} at={Array.from({ length: 15 }, (_, i) => [-88 + i * 42 + (r % 2) * 16, y] as [number, number]).filter(([x]) => r !== 1 || x < 128 || x > 284)} r={17} />
            </G>
          ))}
          {/* the shop's giant ball */}
          <Glow id={`${id}b`} x={206} y={186} r={130} c="#FFE9F2" k={0.6} />
          <Path d="M140 252 L276 96 M272 252 L136 96" stroke="#F0C79B" strokeWidth={12} strokeLinecap="round" />
          <Circle cx={278} cy={94} r={10} fill="#FFE08A" />
          <Circle cx={134} cy={94} r={10} fill="#FFE08A" />
          <Circle cx={206} cy={198} r={72} fill={cute ? '#C9A2F2' : '#A678D0'} stroke="#8054A8" strokeWidth={5} />
          <Path d="M144 172 Q206 128 268 170 M136 202 Q206 158 276 200 M146 232 Q206 194 268 230 M176 134 Q148 196 172 262 M236 134 Q264 196 240 262" stroke="#8054A8" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.55} />
          {cute ? <Smile x={206} y={198} k={1.9} /> : null}
          <Path d="M262 246 Q320 286 352 262 T430 276" stroke={cute ? '#C9A2F2' : '#A678D0'} strokeWidth={9} strokeLinecap="round" fill="none" />
          <Garland g={g} id={`${id}g`} from={[-110, 0]} to={[522, 0]} sag={30} n={14} kind="hearts" on={0.3} />
          <Rect x={X0} y={262} width={WIDE} height={38} fill={cute ? '#F7B9CF' : '#C98AA4'} />
          <Path d={bumps(X0, 264, WIDE)} fill={cute ? '#F7B9CF' : '#C98AA4'} />
          <Tiles o={0.16} />
          {[[16, 326], [398, 326]].map(([x, y], i) => (
            <G key={x}>
              <Ellipse cx={x} cy={y + 12} rx={46} ry={8} fill="#160B22" opacity={0.22} />
              <Balls g={g} at={[[x - 20, y - 32], [x + 8, y - 38], [x + 26, y - 28]]} r={16} />
              <Path d={`M${x - 42} ${y - 24} h84 l-8 34 h-68z`} fill={i ? '#FFC98F' : '#E2B07E'} />
              <Path d={`M${x - 38} ${y - 12} h76 M${x - 36} ${y} h72`} stroke="#B07A56" strokeWidth={3.4} strokeDasharray="8 5" />
            </G>
          ))}
        </G>
      );
    },
  },
  // Luneta Park at dusk: the monument and the lamps
  luneta: {
    sky: ['#3E3A8E', '#8C5AB4', '#F08AA4', '#FFCFA0'],
    floor: ['#6FB08A', '#437C78'],
    line: 262,
    art: ({ g, id }) => {
      const cute = g === 'normal';
      const stone = cute ? '#FFF3E4' : '#E9DCCB';
      return (
        <G>
          <Stars g={g} at={[[36, -50, 6], [118, -24, 5], [300, -56, 6], [380, -10, 5], [250, -20, 4]]} />
          <Sun g={g} id={id} x={330} y={86} r={30} c="#FFF1C6" glow="#FFE9C0" sleepy ink="#9A6A44" />
          <Clouds g={g} at={[[30, 60, 0.9], [-80, 110, 0.8], [226, 110, 0.7]]} c="#F7B6CC" />
          <City g={g} base={258} far="#A878B8" near="#7C5AA0" lit={0.8} F={[[-90, 60, 50], [-30, 84, 40], [24, 58, 44], [320, 70, 44], [374, 92, 36], [420, 64, 50], [476, 80, 40]]} N={[[-100, 36, 60], [-28, 50, 46], [30, 34, 50], [304, 38, 50], [364, 54, 42], [416, 38, 54], [476, 50, 50]]} deep={20} scale={1.2} />
          <Path d={`M${X0} 262 h${WIDE} v40 h${-WIDE}z`} fill="#6FB08A" />
          <Path d={bumps(X0, 264, WIDE, 16)} fill="#6FB08A" />
          {/* the flag */}
          <Path d="M92 286 V-20" stroke="#F4E9F6" strokeWidth={5} strokeLinecap="round" />
          <Path d="M94 -14 q20 -10 40 0 t40 0 v44 q-20 10 -40 0 t-40 0z" fill="#F4F0FF" />
          <Path d="M94 -14 q20 -10 40 0 t40 0 v22 q-20 10 -40 0 t-40 0z" fill="#5B86E0" />
          <Path d="M94 8 q20 -10 40 0 t40 0 v22 q-20 10 -40 0 t-40 0z" fill="#E8607A" />
          <Path d="M94 -16 L122 10 L94 32Z" fill="#FFFFFF" />
          <Circle cx={104} cy={8} r={4.6} fill="#FFD36E" />
          {/* the monument */}
          <Rect x={150} y={270} width={132} height={18} rx={5} fill="#D9C8B8" />
          <Rect x={164} y={254} width={104} height={18} rx={5} fill="#E6D8C8" />
          <Path d="M194 256 L200 60 L216 34 L232 60 L238 256Z" fill={stone} stroke="#C9AFA0" strokeWidth={3} strokeLinejoin="round" />
          <Path d="M222 256 L224 60 L216 38 L232 60 L238 256Z" fill="#E2CDBC" />
          <Path d={star('normal', 208, 78, 7)} fill="#FFD36E" />
          <Path d={star('normal', 224, 78, 7)} fill="#FFD36E" />
          <Path d="M202 254 v-26 q0 -8 6 -10 a9 9 0 1 1 16 0 q6 2 6 10 v26z" fill={cute ? '#9A7088' : '#6E5060'} />
          <Path d="M182 256 q-2 -20 8 -24 q8 4 6 24z M236 256 q-2 -20 8 -24 q8 4 6 24z" fill={cute ? '#B08AA0' : '#86667A'} />
          <Rect x={X0} y={300} width={WIDE} height={16} fill="#F0D9CC" />
          <Rect x={X0} y={314} width={WIDE} height={84} fill="#548E80" />
          {[24, 334, 412].map((x, i) => <StreetLamp key={x} id={`${id}l${i}`} x={x} y={306} h={116} c="#4A3578" />)}
          <Bush x={132} y={304} k={0.7} c="#5FA886" flowers="#FFE08A" />
          <Bush x={298} y={304} k={0.7} c="#5FA886" flowers="#FFB3CF" />
          <FloorPaws y={348} />
        </G>
      );
    },
  },
  // National Museum: columns, paintings and a red rope
  museum: {
    sky: ['#E9D8C4', '#F8EDE0'],
    floor: ['#D3AE90', '#A07C6E'],
    art: ({ g, id }) => {
      const cute = g === 'normal';
      const frame = (x: number, y: number, w: number, h: number, inner: React.ReactNode) => (
        <G key={x}>
          <Rect x={x - 3} y={y + 6} width={w + 6} height={h} rx={6} fill="#5B3A5F" opacity={0.16} />
          <Rect x={x} y={y} width={w} height={h} rx={cute ? 9 : 4} fill="#E8B84E" />
          <Rect x={x + 4} y={y + 4} width={w - 8} height={h - 8} rx={cute ? 7 : 2} fill="#FFE08A" />
          <G transform={`translate(${x + 9} ${y + 9})`}>{inner}</G>
        </G>
      );
      return (
        <G>
          <Path d={`M${X0} -300 h${WIDE} v316 h${-WIDE}z`} fill="#E2CDB6" />
          <Rect x={X0} y={10} width={WIDE} height={16} fill="#FFF8F0" />
          <Rect x={X0} y={26} width={WIDE} height={6} fill="#C9AE96" />
          <Rect x={X0} y={204} width={WIDE} height={96} fill="#D6A8A0" opacity={0.42} />
          {/* paintings */}
          {frame(86, 66, 104, 84, (
            <>
              <Rect x={0} y={0} width={86} height={66} fill="#8FD3F8" />
              <Path d="M0 50 Q22 30 44 44 T86 38 V66 H0Z" fill="#6FC08E" />
              <Circle cx={64} cy={18} r={10} fill="#FFE58A" />
              <Path d="M14 54 h26 l-13 -20z" fill="#C98F68" />
            </>
          ))}
          {frame(218, 58, 82, 104, (
            <>
              <Rect x={0} y={0} width={64} height={86} fill="#7A4E92" />
              {/* an old portrait, of a cat of course */}
              <Path d="M14 86 q-2 -30 18 -30 q20 0 18 30z" fill="#4A3A6E" />
              <Path d="M12 40 l1 -24 l12 9 h14 l12 -9 l1 24 q1 20 -20 20 q-21 0 -20 -20z" fill="#FDB36C" />
              <Circle cx={24} cy={40} r={2.8} fill={FACE_INK} />
              <Circle cx={40} cy={40} r={2.8} fill={FACE_INK} />
              <Path d="M28 48 q4 4 8 0" stroke={FACE_INK} strokeWidth={2.4} strokeLinecap="round" fill="none" />
              <Path d="M22 62 l10 6 l10 -6 v10 l-10 -6 l-10 6z" fill="#FF7BA6" />
            </>
          ))}
          {frame(-72, 72, 84, 70, (
            <>
              <Rect x={0} y={0} width={66} height={52} fill="#FFD9C2" />
              <Path d="M10 36 q14 -20 30 -4 l12 -9 v24 l-12 -9 q-16 14 -30 -2z" fill="#E8607A" />
            </>
          ))}
          {frame(402, 72, 84, 70, (
            <>
              <Rect x={0} y={0} width={66} height={52} fill="#BFE8D2" />
              <Path d={star('normal', 33, 27, 18)} fill="#FFC34E" />
            </>
          ))}
          {/* columns */}
          {[36, 340].map((x) => (
            <G key={x}>
              <Rect x={x - 6} y={278} width={48} height={22} rx={5} fill="#F2E4D4" />
              <Rect x={x} y={44} width={36} height={236} fill="#FFFaf2" />
              <Path d={`M${x + 9} 48 V276 M${x + 18} 48 V276 M${x + 27} 48 V276`} stroke="#E4D2C0" strokeWidth={4} />
              <Path d={`M${x - 8} 30 h52 q-2 16 -12 16 h-28 q-10 0 -12 -16z`} fill="#F2E4D4" />
              {cute ? <Smile x={x + 18} y={96} k={0.72} sleepy /> : null}
            </G>
          ))}
          {/* the rope */}
          {[106, 206, 306].map((x) => (
            <G key={x}>
              <Ellipse cx={x} cy={300} rx={13} ry={4} fill="#C98F3E" />
              <Path d={`M${x} 298 V236`} stroke="#FFD36E" strokeWidth={7} strokeLinecap="round" />
              <Circle cx={x} cy={232} r={8} fill="#FFE08A" />
            </G>
          ))}
          <Path d="M106 244 Q156 282 206 244 Q256 282 306 244" stroke="#E8506E" strokeWidth={9} strokeLinecap="round" fill="none" />
          <Tiles c="#FFF3E6" o={0.32} />
          <Path d="M130 300 h152 l44 80 h-240z" fill="#D95470" opacity={0.75} />
          <Path d="M146 300 h120 l34 80 h-188z" fill="#F0708A" opacity={0.8} />
          <Glow id={`${id}a`} x={138} y={50} r={90} c="#FFF3C0" k={0.5} />
          <Glow id={`${id}b`} x={260} y={50} r={90} c="#FFF3C0" k={0.5} />
        </G>
      );
    },
  },
  // SM Manila: the craft corner, where Sushi and Bella crochet
  smmanila: {
    sky: ['#8A7AD0', '#B6A4E8'],
    floor: ['#D3BEE4', '#9880BC'],
    art: ({ g, id }) => {
      const cute = g === 'normal';
      const wood = cute ? '#F0D2B4' : '#C9A07E';
      return (
        <G>
          <G fill="#FFFFFF" opacity={0.14}>{[[30, -40], [150, -20], [270, -48], [380, -24], [206, 30]].map(([x, y]) => <Path key={x} d={heartAt(x, y, 1.1)} />)}</G>
          {/* open shelves with crocheted friends */}
          {[-100, 292].map((x, k) => (
            <G key={x}>
              {cute ? <Path d={ears(x + 20, 36, 180, 38)} fill="#FFF3FA" stroke="#FFF3FA" strokeWidth={8} strokeLinejoin="round" /> : null}
              <Rect x={x} y={20} width={220} height={282} rx={18} fill={cute ? '#FFF3FA' : '#D9C6EA'} />
              <Rect x={x + 11} y={32} width={198} height={258} rx={10} fill="#7A66B8" />
              {[104, 178, 252].map((y, r) => (
                <G key={y}>
                  <Rect x={x + 9} y={y} width={202} height={9} fill={cute ? '#FFF3FA' : '#D9C6EA'} />
                  {(r + k) % 2 ? (
                    <Balls g={g} at={[[x + 36, y - 17], [x + 74, y - 17], [x + 112, y - 17], [x + 150, y - 17], [x + 186, y - 17], [x + 93, y - 44], [x + 131, y - 44]]} r={16} />
                  ) : (
                    [[34, '#FDB36C'], [84, '#FFFFFF'], [134, '#FFB3CF'], [184, '#9FD8FF']].map(([dx, c]) => {
                      const q = x + (dx as number);
                      return (
                        <G key={dx as number}>
                          <Ellipse cx={q} cy={y - 10} rx={15} ry={11} fill={c as string} />
                          <Path d={`M${q - 17} ${y - 30} l1 -19 l10 7 h12 l10 -7 l1 19 q0 14 -17 14 q-17 0 -17 -14z`} fill={c as string} />
                          <Circle cx={q - 6} cy={y - 30} r={2.2} fill={FACE_INK} />
                          <Circle cx={q + 6} cy={y - 30} r={2.2} fill={FACE_INK} />
                          <Path d={`M${q - 2.6} ${y - 25} q2.6 3 5.2 0`} stroke={FACE_INK} strokeWidth={1.8} strokeLinecap="round" fill="none" />
                        </G>
                      );
                    })
                  )}
                </G>
              ))}
            </G>
          ))}
          {/* the blanket they are making */}
          <Path d="M134 20 h144" stroke={wood} strokeWidth={9} strokeLinecap="round" />
          <Path d="M144 22 h124 v112 q-10 12 -20 0 q-11 12 -21 0 q-11 12 -21 0 q-11 12 -21 0 q-10 12 -21 0 q-10 12 -20 0z" fill="#FFB3CF" />
          {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <Rect key={`${r}${c}`} x={150 + c * 29} y={30 + r * 32} width={25} height={27} rx={6} fill={['#FFE08A', '#9FD8FF', '#C9B2FF', '#A6E8BC', '#FFF3FA'][(r * 2 + c) % 5]} />))}
          <Hang id={`${id}h`} x={206} y={182} c="#C9B2FF" />
          {/* the table */}
          <Rect x={128} y={238} width={156} height={15} rx={7.5} fill={wood} />
          <Path d="M146 252 v48 M266 252 v48" stroke={mix(wood, '#5B3A5F', 0.25)} strokeWidth={10} strokeLinecap="round" />
          <Yarn g={g} x={164} y={222} r={16} c="#E5A2F2" d="#A864BC" tail={false} />
          <Path d="M180 230 q14 8 24 -2 h40 v10 h-44z" fill="#E5A2F2" />
          <Path d="M232 212 l24 20" stroke="#FFD36E" strokeWidth={5} strokeLinecap="round" />
          <Tiles o={0.24} />
        </G>
      );
    },
  },
  // Arroceros Forest Park: old trees, sunlight and birds
  arroceros: {
    sky: ['#5FBFB4', '#A8E2C0', '#F4FBD8'],
    floor: ['#7CC486', '#468C70'],
    line: 262,
    art: ({ g, id }) => {
      const cute = g === 'normal';
      const trunk = cute ? '#96685A' : '#74503F';
      return (
        <G>
          <Glow id={`${id}g`} x={206} y={40} r={240} c="#FFFBD0" k={0.8} />
          <Path d={`M${X0} 262 V90 Q-60 60 -10 96 Q40 50 90 96 Q150 60 206 104 Q262 60 322 96 Q372 50 422 96 Q470 60 ${X0 + WIDE} 90 V262Z`} fill="#8FD8A8" opacity={0.75} />
          <Path d="M130 -160 H176 L240 300 H80Z M250 -160 H280 L372 300 H290Z" fill="#FFFBD0" opacity={0.3} />
          {/* the river between the trees */}
          <Path d={`M${X0} 236 h${WIDE} v30 h${-WIDE}z`} fill="#8FDCEB" />
          <Path d="M20 248 q9 -5 18 0 t18 0 M236 250 q9 -5 18 0 t18 0 M400 246 q9 -5 18 0" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.8} />
          <Path d={`M${X0} 262 h${WIDE} v40 h${-WIDE}z`} fill="#7CC486" />
          <Path d={bumps(X0, 264, WIDE, 16)} fill="#7CC486" />
          {/* two very old trees */}
          {[[24, 1], [388, -1]].map(([x, s]) => (
            <G key={x} transform={`translate(${x} 0) scale(${s} 1)`}>
              <Path d="M-34 318 Q-14 296 -18 200 Q-20 120 -30 60 L-6 90 Q-2 60 10 30 Q8 80 18 104 Q30 82 52 66 Q26 112 22 180 Q18 296 40 318 Q0 306 -34 318Z" fill={trunk} />
              <Path d="M-6 286 q-4 -60 0 -110 M8 262 q2 -40 0 -80" stroke={mix(trunk, '#FFFFFF', 0.25)} strokeWidth={4} strokeLinecap="round" fill="none" />
              {cute ? <Smile x={0} y={200} k={1.15} /> : <Ellipse cx={2} cy={212} rx={7} ry={11} fill={mix(trunk, '#1A1220', 0.45)} />}
              <Path d="M-90 74 a40 40 0 0 1 14 -66 a50 50 0 0 1 90 -30 a48 48 0 0 1 78 38 a34 34 0 0 1 2 62 Q60 96 30 74 Q0 104 -30 78 Q-62 98 -90 74Z" fill="#4FB083" />
              <Path d="M-90 74 Q-62 98 -30 78 Q0 104 30 74 Q60 96 94 78 Q70 58 30 56 Q-40 50 -90 74Z" fill="#2F7E68" opacity={0.45} />
              <Path d="M-50 4 Q-34 -20 -10 -18 M34 0 Q48 -10 60 -2" stroke="#8FE0B0" strokeWidth={8} strokeLinecap="round" fill="none" />
            </G>
          ))}
          {/* birds */}
          {[[176, 116, '#7CC7F2'], [232, 92, '#FF9EC4'], [210, 150, '#FFE08A']].map(([x, y, c], i) => (
            <G key={i} transform={`translate(${x} ${y})${i % 2 ? ' scale(-1 1)' : ''}`}>
              <Path d="M-14 2 Q-10 -10 4 -8 Q14 -8 14 2 Q12 12 -2 12 Q-10 12 -14 2Z" fill={c as string} />
              <Path d="M-8 2 Q-20 -14 -26 -8 Q-20 4 -8 6Z" fill={mix(c as string, '#3A2C78', 0.2)} />
              <Path d="M13 0 l8 2 l-8 3z" fill="#FFB05E" />
              <Circle cx={8} cy={-2} r={1.9} fill={FACE_INK} />
            </G>
          ))}
          <Path d="M140 380 Q176 326 196 290 H220 Q244 326 300 380Z" fill="#E9D3AE" opacity={0.85} />
          <Bush x={112} y={306} k={0.75} c="#5DBE8E" flowers="#FFFFFF" />
          <Bush x={300} y={306} k={0.75} c="#5DBE8E" flowers="#FFE08A" />
          <Rect x={X0} y={330} width={0} height={0} fill="none" />
        </G>
      );
    },
  },
  // Ian's House, Malabon: night, a long table and four bowls
  ian: {
    sky: ['#3A2F7E', '#5A4598'],
    floor: ['#8A6284', '#583C62'],
    art: ({ g, id }) => {
      const cute = g === 'normal';
      return (
        <G>
          <G fill="#FFFFFF" opacity={0.08}>{[[30, -30], [150, -54], [300, -30], [390, 30], [206, 20], [-60, 40], [470, -20]].map(([x, y]) => <Path key={x} d={star(g, x, y, 9)} />)}</G>
          {/* the window he waits at */}
          <Fade id={`${id}w`} c={['#22236A', '#4A40A0', '#9A6CC8']} />
          {cute ? <Path d={ears(30, 66, 128, 40)} fill="#FFF3FA" stroke="#FFF3FA" strokeWidth={8} strokeLinejoin="round" /> : null}
          <Rect x={20} y={46} width={148} height={130} rx={cute ? 30 : 10} fill="#FFF3FA" />
          <Rect x={32} y={58} width={124} height={106} rx={cute ? 21 : 5} fill={`url(#${id}w)`} />
          <Circle cx={122} cy={90} r={17} fill="#FFF1C6" />
          {cute ? <Smile x={122} y={89} k={0.56} sleepy c="#9A6A44" /> : null}
          <Stars g={g} at={[[56, 80, 5], [84, 98, 4], [52, 116, 4], [96, 74, 3.4]]} />
          <Path d="M32 150 V138 h16 v-10 h14 v14 h18 v-20 h16 v22 h18 v-12 h18 v10 h24 v10 q0 12 -16 12 h-92 q-16 0 -16 -14z" fill="#352C7A" />
          <Path d="M94 58 V164 M32 112 H156" stroke="#FFF3FA" strokeWidth={7} />
          <Rect x={10} y={172} width={168} height={12} rx={6} fill="#FFFFFF" />
          {/* a tower of fish treats */}
          <Ellipse cx={352} cy={304} rx={66} ry={8} fill="#160B22" opacity={0.28} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const w = 104 - i * 10;
            const y = 272 - i * 32;
            return (
              <G key={i}>
                <Rect x={352 - w / 2 + (i % 2 ? 4 : -4)} y={y} width={w} height={31} rx={9} fill={['#FFB05E', '#FF9EC4', '#8FD3F8'][i % 3]} />
                <Path d={`M${336 + (i % 2 ? 4 : -4)} ${y + 16} q11 -12 23 -1 l8 -7 v17 l-8 -7 q-12 12 -23 -2z`} fill="#FFF8EE" />
              </G>
            );
          })}
          <Path d={cute ? star(g, 352, 58, 16) : heartAt(352, 60, 1.6)} fill="#FFE08A" />
          <Hang id={`${id}h`} x={228} y={96} c="#FF9EC4" />
          <Glow id={`${id}t`} x={206} y={228} r={190} c="#FFDFA6" k={0.4} />
          {/* the table, set for four */}
          <Path d="M44 244 V300 M290 244 V300" stroke="#8A5E4E" strokeWidth={13} strokeLinecap="round" />
          <Rect x={16} y={228} width={300} height={18} rx={9} fill="#E2B07E" />
          <Path d={bumps(24, 230, 280, 20).replace(/a11 10 0 0 1 22 0/g, 'a11 9 0 0 0 22 0')} fill="#FFF3FA" />
          <Rect x={20} y={224} width={292} height={9} rx={4.5} fill="#FFF3FA" />
          {[56, 124, 192, 260].map((x, i) => (
            <G key={x}>
              <Path d={`M${x - 22} 206 Q${x - 20} 226 ${x - 12} 226 H${x + 12} Q${x + 20} 226 ${x + 22} 206Z`} fill={['#FF9EC4', '#8FD3F8', '#A6E8BC', '#FFE08A'][i]} />
              <Ellipse cx={x} cy={206} rx={22} ry={6} fill="#FFFFFF" />
              <Ellipse cx={x} cy={206} rx={17} ry={4} fill="#C98A5C" />
              <G fill="#FFFFFF" opacity={0.8}>{pawAt(x, 217, 0.7)}</G>
            </G>
          ))}
          <Tiles o={0.1} />
          <Ellipse cx={206} cy={352} rx={186} ry={24} fill="#C78BD8" opacity={0.6} />
          <Ellipse cx={206} cy={352} rx={164} ry={18} fill="#DDB0F5" opacity={0.6} />
        </G>
      );
    },
  },
  // Lakeshore, Taguig: lakeside boardwalk, white lighthouse, shimmering Laguna de Bay water and palms
  lakeshore: {
    sky: ['#7ECBF5', '#BCE8FA', '#FFF0D6'],
    floor: ['#E5C6A0', '#CFA77E'],
    rim: { color: '#FFF2C8', dx: 2, dy: -2 },
    art: ({ g, id }) => {
      const cute = g === 'normal';
      return (
        <G>
          <Sun g={g} id={id} x={92} y={46} r={30} c="#FFF5C8" glow="#FFE7A0" />
          <Clouds g={g} at={[[200, 26, 0.9], [344, 48, 0.72], [-44, 62, 0.65]]} />
          {/* distant hills across the lake */}
          <Path d={`M${X0} 214 Q40 162 150 198 Q260 150 380 192 Q470 168 ${X0 + WIDE} 206 V296 H${X0}Z`} fill={cute ? '#9AD6BE' : '#85B8A8'} />
          {/* sparkling lake water */}
          <Rect x={X0} y={208} width={WIDE} height={90} fill={cute ? '#68CBE8' : '#52A8C9'} />
          {[226, 246, 268].map((y, i) => (
            <Path key={y} d={`M${X0 + i * 24} ${y} q20 -5 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0`} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.55 - i * 0.1} />
          ))}
          {/* iconic Lakeshore white lighthouse */}
          <G transform="translate(328 214)">
            <Path d="M-24 0 L-16 -108 H16 L24 0Z" fill="#FFFBF5" stroke="#D8C8D4" strokeWidth={2} />
            <Rect x={-18} y={-78} width={36} height={14} fill="#FF8DA8" />
            <Rect x={-20} y={-40} width={40} height={14} fill="#FF8DA8" />
            <Rect x={-21} y={-114} width={42} height={9} rx={4} fill="#5C4978" />
            <Rect x={-13} y={-132} width={26} height={18} rx={4} fill="#FFE99A" />
            <Path d="M-18 -132 L0 -152 L18 -132Z" fill="#FF7EA2" />
            {cute ? <Smile x={0} y={-56} k={0.52} /> : null}
          </G>
          {/* cozy lakeside cafe awning on the left */}
          <G transform="translate(-14 148)">
            <Rect x={0} y={20} width={116} height={128} rx={10} fill="#FFF5E8" />
            <Awning x={-6} y={16} w={128} h={24} a="#FF9EC4" b="#FFFDF9" />
            <Rect x={24} y={64} width={68} height={46} rx={8} fill="#BFE8FF" />
            {cute ? <Smile x={58} y={87} k={0.62} /> : null}
          </G>
          <Palm g={g} x={156} y={292} h={138} lean={18} c="#5DC994" k={0.78} />
          <Palm g={g} x={436} y={294} h={146} lean={-22} c="#5DC994" k={0.82} />
          {/* boardwalk railing */}
          <Rect x={X0} y={266} width={WIDE} height={7} rx={3} fill="#FFF4E6" />
          <Rect x={X0} y={282} width={WIDE} height={5} fill="#E4C8B0" />
          {Array.from({ length: 14 }, (_, i) => (
            <Rect key={i} x={X0 + 18 + i * 46} y={264} width={7} height={34} rx={3} fill="#FFF4E6" />
          ))}
          <Garland g={g} id={`${id}g`} from={[-20, 76]} to={[430, 76]} sag={34} n={9} />
          {/* boardwalk planks */}
          <Tiles y={L} c="#8A5E3B" o={0.14} />
          <FloorPaws y={346} o={0.14} />
        </G>
      );
    },
  },
};

/** The light a place throws on the cats standing in it. */
export const rimOf = (id: LocationId): Rim | undefined => PLACES[id].rim;

/**
 * A place as a picture. `tall` is how many units of height to show (380 = the whole scene, more adds sky, less crops
 * the top). `night`: the same place after dark.
 */
export const PlaceScene = React.memo(function PlaceScene({ id, g, uid, night, width, height }: { id: LocationId; g: Drawn; uid: string; night?: boolean; width: number; height: number }) {
  const S = PLACES[id];
  const y0 = S.line ?? L;
  // keep the scene at its natural size, but never cut off more than the top quarter of it
  const units = Math.max(284, (412 * height) / Math.max(1, width));
  const w = (units * width) / Math.max(1, height);
  return (
    <Svg width="100%" height="100%" viewBox={`${206 - w / 2} ${380 - units} ${w} ${units}`} preserveAspectRatio="xMidYMax slice" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Fade id={`${uid}sky`} c={S.sky} />
      <Fade id={`${uid}floor`} c={S.floor} />
      <Defs>
        <ClipPath id={`${uid}all`}>
          <Rect x={X0} y={-420} width={WIDE} height={900} />
        </ClipPath>
      </Defs>
      <G clipPath={`url(#${uid}all)`}>
        <Rect x={X0} y={-420} width={WIDE} height={332} fill={S.sky[0]} />
        <Rect x={X0} y={-90} width={WIDE} height={y0 + 96} fill={`url(#${uid}sky)`} />
        <Rect x={X0} y={y0} width={WIDE} height={400 - y0} fill={`url(#${uid}floor)`} />
        {S.art({ g, id: uid })}
        {night ? (
          <G>
            <Rect x={X0} y={-420} width={WIDE} height={900} fill="#0D0B36" opacity={0.58} />
            <Stars g={g} at={[[48, -20, 6], [96, 26, 4], [150, -46, 5], [212, 10, 4], [262, -36, 6], [372, 44, 4], [24, 60, 4], [310, -70, 5], [120, -84, 4]]} />
            <Glow id={`${uid}moon`} x={332} y={20} r={96} c="#FFF1C6" k={0.5} />
            <Circle cx={332} cy={20} r={26} fill="#FFF3CC" />
            {g === 'normal' ? <Smile x={332} y={18} k={0.86} sleepy c="#9A6A44" /> : <G fill="#EBDDB6"><Circle cx={324} cy={14} r={5} /><Circle cx={340} cy={28} r={3.8} /></G>}
          </G>
        ) : null}
      </G>
    </Svg>
  );
});
