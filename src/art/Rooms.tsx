import React from 'react';
import { Circle, ClipPath, Defs, Ellipse, G, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { CatLook } from '../cats';
import { bumps, City, cloud, ears, Garland, Glow, heartAt, pawAt, scallop, Smile, star, Stars, TimeOfDay, Tree } from './bits';
import { CatFigure } from './Cat';
import { mix } from './geom';
import { POSES, Scene as Drawn } from './poses';

// The five rooms of the cat's home, 412 wide and 640 tall, the floor starts at 442. They follow the time of day, and
// she can change the walls, the rug, the corner and the string lights. Normal's furniture has ears and a smile.

export type RoomId = 'living' | 'kitchen' | 'bedroom' | 'bath' | 'garden';
export type Decor = { wall: string; rug: string; corner: string; lights: string };
export const PLAIN: Decor = { wall: 'plum', rug: 'paw', corner: 'plant', lights: 'stars' };

type Tone = { sky: string[]; wall: [string, string]; trim: string; floor: [string, string]; seam: string; sun: string; sunAt: [number, number, number]; far: string; near: string; lit: number; beam: string; beamK: number; lamp: number; bulbs: number; cloud: string; grass: [string, string] };
export const TONES: Record<Drawn, Record<TimeOfDay, Tone>> = {
  normal: {
    morning: { sky: ['#A99BF0', '#FFC2DA', '#FFEBCB'], wall: ['#8573C2', '#A48FD6'], trim: '#E6D5FA', floor: ['#C094A6', '#97708E'], seam: '#7A5474', sun: '#FFF0BE', sunAt: [104, 250, 24], far: '#C6A6E6', near: '#9A80CC', lit: 0, beam: '#FFF0D2', beamK: 0.3, lamp: 0, bulbs: 0.35, cloud: '#FFFFFF', grass: ['#8FD6A6', '#5FB08C'] },
    day: { sky: ['#6CC0F8', '#B4E3FF', '#F0FAFF'], wall: ['#8E7CCB', '#B09CE2'], trim: '#F0E3FF', floor: ['#CFA2A2', '#A67C8C'], seam: '#855F74', sun: '#FFF2B8', sunAt: [170, 180, 23], far: '#A8CDF2', near: '#88A8E0', lit: 0, beam: '#FFFBE4', beamK: 0.36, lamp: 0, bulbs: 0.2, cloud: '#FFFFFF', grass: ['#9FE0A0', '#62B98C'] },
    sunset: { sky: ['#6A4BB0', '#F4789C', '#FFCB8A'], wall: ['#6E4F98', '#9464A6'], trim: '#DDB0DE', floor: ['#A66C80', '#7A4D6C'], seam: '#5E3856', sun: '#FFEDB6', sunAt: [120, 266, 32], far: '#B65CA0', near: '#6E4296', lit: 0.6, beam: '#FFBE8A', beamK: 0.3, lamp: 0.7, bulbs: 0.9, cloud: '#FFC3D2', grass: ['#9AA874', '#5E7E74'] },
    night: { sky: ['#22236A', '#4A40A0', '#9A6CC8'], wall: ['#4A3D8C', '#6C58B0'], trim: '#B7A2E6', floor: ['#82609A', '#5C4278'], seam: '#46305E', sun: '#FFF1C6', sunAt: [166, 190, 23], far: '#6354B0', near: '#352C7A', lit: 1, beam: '#C8D8FF', beamK: 0.13, lamp: 1, bulbs: 1, cloud: '#A79BE6', grass: ['#4F7E90', '#345A78'] },
  },
  realistic: {
    morning: { sky: ['#9C8BEA', '#F6B3D2', '#FFE4C0'], wall: ['#6F5CA6', '#8872BC'], trim: '#B7A2E0', floor: ['#A07684', '#7C5670'], seam: '#5E3F58', sun: '#FFF3CF', sunAt: [96, 232, 24], far: '#B493D6', near: '#8468B8', lit: 0.25, beam: '#FFE9C8', beamK: 0.26, lamp: 0, bulbs: 0.35, cloud: '#FFFFFF', grass: ['#76B78C', '#477F6C'] },
    day: { sky: ['#5FB4F5', '#A9DCFF', '#EAF7FF'], wall: ['#7B69B8', '#9A86CE'], trim: '#CBB9F0', floor: ['#B98C88', '#916874'], seam: '#6E4C5E', sun: '#FFF8DC', sunAt: [166, 164, 21], far: '#9DC3EA', near: '#7D9BD6', lit: 0, beam: '#FFF7DA', beamK: 0.32, lamp: 0, bulbs: 0.2, cloud: '#FFFFFF', grass: ['#86C98A', '#4B8E6C'] },
    sunset: { sky: ['#5A3C9A', '#E8688F', '#FFC27C'], wall: ['#5C3F80', '#7C5088'], trim: '#B88AC0', floor: ['#8E5C6C', '#663F58'], seam: '#4C2C44', sun: '#FFE9B0', sunAt: [112, 264, 30], far: '#A34C8C', near: '#5E3580', lit: 0.6, beam: '#FFB27A', beamK: 0.3, lamp: 0.7, bulbs: 0.9, cloud: '#FFB9A8', grass: ['#7E8A5E', '#48605A'] },
    night: { sky: ['#17184A', '#37307F', '#7C53A8'], wall: ['#35295F', '#483878'], trim: '#7A66B2', floor: ['#694A72', '#452E54'], seam: '#33203F', sun: '#FFF4D2', sunAt: [168, 172, 19], far: '#4B3E90', near: '#28215C', lit: 1, beam: '#BFD0FF', beamK: 0.13, lamp: 1, bulbs: 1, cloud: '#6E5FB4', grass: ['#3B6270', '#25435C'] },
  },
};
/** wall colors she can pick, and the little pattern that comes with each */
export const WALLS: Record<string, { tint: string | null; k?: number; pattern: 'hearts' | 'dots' | 'clouds' | 'stripes' | 'stars' | 'leaves' }> = {
  plum: { tint: null, pattern: 'hearts' },
  rose: { tint: '#F48FB4', pattern: 'dots' },
  mint: { tint: '#5FD0A8', k: 0.6, pattern: 'leaves' },
  sky: { tint: '#62B4F0', pattern: 'clouds' },
  peach: { tint: '#FFB088', k: 0.72, pattern: 'stripes' },
  butter: { tint: '#F7D67A', k: 0.72, pattern: 'stars' },
};
const wallOf = (T: Tone, key: string, extra?: [string, number]): [string, string] => {
  const { tint, k = 0.5 } = WALLS[key] ?? WALLS.plum;
  let [a, b] = T.wall;
  // at night every color stays deep, so nothing glares
  const m = k * (T.lit === 1 ? 0.62 : 1);
  if (tint) [a, b] = [mix(a, tint, m), mix(b, tint, m)];
  else if (extra) [a, b] = [mix(a, extra[0], extra[1]), mix(b, extra[0], extra[1])];
  return [a, b];
};

function Pattern({ g, what }: { g: Drawn; what: string }) {
  const cute = g === 'normal';
  const spots: [number, number][] = [[300, 178], [388, 196], [120, 380], [250, 390], [40, 20], [250, 40], [360, 60], [352, 150], [90, 350], [176, 394], [150, 46], [330, 24], [24, 392], [300, 356], [204, 356], [388, 300]];
  if (what === 'stripes')
    return (
      <G fill="#FFFFFF" opacity={0.08}>
        {Array.from({ length: 9 }, (_, i) => (
          <Rect key={i} x={i * 48 + 6} y={0} width={20} height={442} />
        ))}
      </G>
    );
  return (
    <G fill="#FFFFFF" opacity={cute ? 0.13 : 0.09}>
      {spots.map(([x, y], i) =>
        what === 'hearts' ? (
          cute ? i % 2 ? pawAt(x, y, 1.05) : <Path key={i} d={heartAt(x, y, 0.95)} /> : <Path key={i} d={star('realistic', x, y, 8)} />
        ) : what === 'clouds' ? (
          <Path key={i} d={cloud(g, x - 20, y, 0.46)} />
        ) : what === 'stars' ? (
          <Path key={i} d={star(g, x, y, 8)} />
        ) : what === 'leaves' ? (
          <Path key={i} d={`M${x} ${y} q8 -14 16 -2 q-8 12 -16 2z M${x} ${y} q-12 -10 -14 4 q8 8 14 -4z`} />
        ) : (
          <Circle key={i} cx={x} cy={y} r={i % 2 ? 6 : 4} />
        ),
      )}
    </G>
  );
}

/** Wall, trim and wooden floor. */
function Shell({ id, g, T, wall, pattern, floor, children }: { id: string; g: Drawn; T: Tone; wall: [string, string]; pattern: string; floor?: [string, string]; children?: React.ReactNode }) {
  const cute = g === 'normal';
  const [f0, f1] = floor ?? T.floor;
  return (
    <G>
      <Defs>
        <LinearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={wall[0]} />
          <Stop offset="1" stopColor={wall[1]} />
        </LinearGradient>
        <LinearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={f0} />
          <Stop offset="1" stopColor={f1} />
        </LinearGradient>
        <ClipPath id={`${id}fl`}>
          <Rect x={-100} y={442} width={612} height={260} />
        </ClipPath>
      </Defs>
      <Rect x={-100} y={-300} width={612} height={302} fill={wall[0]} />
      <Rect x={-100} y={0} width={612} height={446} fill={`url(#${id}w)`} />
      <Pattern g={g} what={pattern} />
      {children}
      {cute ? (
        <>
          <Rect x={-100} y={424} width={612} height={20} fill={T.trim} />
          <Path d={bumps(-102, 426, 620)} fill={T.trim} />
        </>
      ) : (
        <>
          <Rect x={-100} y={428} width={612} height={16} fill={T.trim} opacity={0.75} />
          <Rect x={-100} y={426} width={612} height={4} fill={T.trim} />
        </>
      )}
      <Rect x={-100} y={442} width={612} height={260} fill={`url(#${id}f)`} />
    </G>
  );
}
const Boards = ({ id, g, T, beam }: { id: string; g: Drawn; T: Tone; beam?: boolean }) => (
  <G clipPath={`url(#${id}fl)`}>
    {[-430, -330, -230, -145, -72, 0, 72, 145, 230, 330, 430].map((a) => (
      <Line key={a} x1={206 + a * 0.62} y1={442} x2={206 + a * 1.5} y2={642} stroke={T.seam} strokeWidth={2.4} opacity={g === 'normal' ? 0.38 : 0.6} />
    ))}
    {g === 'realistic' ? <Path d="M20 470 H76 M118 492 H190 M232 466 H290 M330 506 H412 M0 540 H58 M348 566 H412 M250 604 H330 M20 612 H110" stroke={T.seam} strokeWidth={2.4} opacity={0.5} /> : null}
    {beam ? <Path d={g === 'normal' ? 'M72 442 H226 L176 560 H-22Z' : 'M70 442 H238 L186 560 H-24Z'} fill={T.beam} opacity={T.beamK} /> : null}
  </G>
);
/** kitchen and bathroom floor tiles, with a little perspective */
function FloorTiles({ id, c, k }: { id: string; c: string; k: number }) {
  const ys = [442, 466, 498, 542, 600, 676];
  const x = (col: number, y: number) => 206 + (col - 5) * (46 + ((y - 442) / 198) * 40);
  let d = '';
  for (let r = 0; r < 5; r++) for (let q = 0; q < 10; q++) if ((r + q) % 2) d += `M${x(q, ys[r]).toFixed(0)} ${ys[r]}L${x(q + 1, ys[r]).toFixed(0)} ${ys[r]}L${x(q + 1, ys[r + 1]).toFixed(0)} ${ys[r + 1]}L${x(q, ys[r + 1]).toFixed(0)} ${ys[r + 1]}Z`;
  return (
    <G clipPath={`url(#${id}fl)`}>
      <Path d={d} fill={c} opacity={k} />
    </G>
  );
}

// ---------- windows ----------
const SkyIn = ({ id, T }: { id: string; T: Tone }) => (
  <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    <Stop offset="0" stopColor={T.sky[0]} />
    <Stop offset="0.55" stopColor={T.sky[1]} />
    <Stop offset="1" stopColor={T.sky[2]} />
  </LinearGradient>
);
const WINDOW_CITY = {
  F: [[0, 40, 26], [24, 62, 20], [42, 48, 30], [70, 80, 18], [86, 58, 26], [110, 72, 22], [130, 50, 28], [156, 86, 16], [170, 62, 26], [194, 46, 30]] as [number, number, number][],
  N: [[-4, 26, 34], [30, 42, 22], [54, 30, 32], [88, 48, 24], [114, 34, 30], [146, 52, 20], [168, 28, 34], [200, 42, 26]] as [number, number, number][],
};
const roofs = (a: [number, number, number][], x: number, k: number) => a.map(([q, h, w]) => [x + q * k, h, w * k] as [number, number, number]);

/** Normal's window looks like a cat's head. */
function CatWindow({ id, T, curtains = true }: { id: string; T: Tone; curtains?: boolean }) {
  const [sx, sy, sr] = T.sunAt;
  const night = T.lit === 1;
  const pane = 'M66 182 Q66 146 102 146 H174 Q210 146 210 182 V294 Q210 316 188 316 H88 Q66 316 66 294Z';
  const flip = (s: number) => (s < 0 ? 'translate(276 0) scale(-1 1)' : undefined);
  return (
    <G>
      <Defs>
        <SkyIn id={`${id}sky`} T={T} />
        <ClipPath id={`${id}pane`}>
          <Path d={pane} />
        </ClipPath>
        <LinearGradient id={`${id}cur`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#F3AED6" />
          <Stop offset="0.5" stopColor="#FFCDE6" />
          <Stop offset="1" stopColor="#E59ACB" />
        </LinearGradient>
      </Defs>
      <Path d={pane} fill="none" stroke="#2A1C4A" strokeWidth={26} opacity={0.18} transform="translate(3 6)" />
      {[1, -1].map((s) => (
        <G key={s} transform={flip(s)}>
          <Path d="M64 176 L70 112 Q72 100 83 106 L122 144Z" fill="#FFF3FA" stroke="#FFF3FA" strokeWidth={12} strokeLinejoin="round" />
          <Path d="M74 152 L77 121 L97 141Z" fill="#FFB3CF" stroke="#FFB3CF" strokeWidth={8} strokeLinejoin="round" />
        </G>
      ))}
      <Path d={pane} fill="#FFF3FA" stroke="#FFF3FA" strokeWidth={20} strokeLinejoin="round" />
      <Path d={pane} fill={`url(#${id}sky)`} />
      <G clipPath={`url(#${id}pane)`}>
        <Glow id={`${id}moon`} x={sx} y={sy} r={sr * 3.2} c={T.sun} k={0.55} />
        <Circle cx={sx} cy={sy} r={sr} fill={T.sun} />
        {night ? <Stars g="normal" at={[[86, 172, 5], [122, 168, 4], [92, 206, 3.6], [196, 226, 3.6], [128, 212, 3.2]]} c="#FFF3C4" /> : null}
        <Path d={cloud('normal', night ? 74 : 142, night ? 252 : 226, 0.56)} fill={T.cloud} opacity={night ? 0.7 : 0.9} />
        <Path d={cloud('normal', night ? 168 : 72, night ? 262 : 206, 0.48)} fill={T.cloud} opacity={night ? 0.55 : 0.8} />
        <City g="normal" base={320} far={T.far} near={T.near} lit={T.lit} F={roofs(WINDOW_CITY.F, 60, 0.76)} N={roofs(WINDOW_CITY.N, 60, 0.76)} />
      </G>
      <Path d="M138 146 V316 M66 236 H210" stroke="#FFF3FA" strokeWidth={8} />
      <Smile x={sx} y={sy - 1} k={sr / 27} sleepy={T.lit > 0.5} c="#8A5A3A" />
      <Rect x={44} y={316} width={188} height={18} rx={9} fill="#FFFFFF" />
      <Rect x={52} y={333} width={172} height={6} rx={3} fill="#1E1238" opacity={0.22} />
      {curtains ? (
        <>
          {[1, -1].map((s) => (
            <G key={s} transform={flip(s)}>
              <Path d="M10 88 H62 Q60 186 40 236 Q34 250 34 262 Q42 304 40 346 Q34 354 28 346 Q22 354 15 346 Q9 354 2 346 Q2 210 10 88Z" fill={`url(#${id}cur)`} />
              <Path d="M24 92 Q26 172 20 236 M40 92 Q41 170 28 240 M54 92 Q54 156 36 228 M22 272 Q24 310 21 342" stroke="#D67FB6" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.6} />
              <Path d="M26 250 C16 240 6 242 7 251 C8 260 18 260 26 250 C34 240 45 241 44 250 C43 260 33 260 26 250Z" fill="#FFF3FA" stroke="#D67FB6" strokeWidth={2.6} strokeLinejoin="round" />
              <Circle cx={26} cy={250} r={4} fill="#FFE08A" stroke="#D67FB6" strokeWidth={2} />
            </G>
          ))}
          <Rect x={2} y={80} width={272} height={10} rx={5} fill="#FFF3FA" />
          <Path d={heartAt(4, 85, 1.25)} fill="#FF9EC4" />
          <Path d={heartAt(272, 85, 1.25)} fill="#FF9EC4" />
        </>
      ) : null}
    </G>
  );
}
/** Realistic's tall window with purple curtains. */
function BigWindow({ id, T, curtains = true }: { id: string; T: Tone; curtains?: boolean }) {
  const [sx, sy, sr] = T.sunAt;
  const pane = 'M52 154 Q52 128 78 128 H198 Q224 128 224 154 V318 H52Z';
  return (
    <G>
      <Defs>
        <SkyIn id={`${id}sky`} T={T} />
        <ClipPath id={`${id}pane`}>
          <Path d={pane} />
        </ClipPath>
        <LinearGradient id={`${id}cur`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#C68BE0" />
          <Stop offset="0.5" stopColor="#E0AEF2" />
          <Stop offset="1" stopColor="#B476D0" />
        </LinearGradient>
      </Defs>
      <Path d={pane} fill="#EADCF8" stroke="#EADCF8" strokeWidth={20} strokeLinejoin="round" />
      <Path d={pane} fill={`url(#${id}sky)`} />
      <G clipPath={`url(#${id}pane)`}>
        <Glow id={`${id}moon`} x={sx} y={sy} r={sr * 3.6} c={T.sun} k={0.55} />
        <Circle cx={sx} cy={sy} r={sr} fill={T.sun} />
        {T.lit === 1 ? (
          <>
            <Circle cx={sx - 6} cy={sy - 4} r={3.6} fill="#E8D9B4" />
            <Circle cx={sx + 6} cy={sy + 5} r={2.6} fill="#E8D9B4" />
            <Stars g="realistic" at={[[78, 152, 5.6], [112, 176, 4], [150, 146, 5], [92, 204, 3.6], [128, 206, 4], [192, 206, 3.2]]} c="#FFF7DE" />
          </>
        ) : (
          <>
            <Path d={cloud('realistic', 66, 200, 0.86)} fill="#FFFFFF" opacity={T.lit ? 0.35 : 0.75} />
            <Path d={cloud('realistic', 176, 236, 0.8)} fill="#FFFFFF" opacity={T.lit ? 0.28 : 0.6} />
          </>
        )}
        <City g="realistic" base={322} far={T.far} near={T.near} lit={T.lit} F={roofs(WINDOW_CITY.F, 50, 0.84)} N={roofs(WINDOW_CITY.N, 50, 0.84)} />
      </G>
      <Path d="M138 128 V318 M52 226 H224" stroke="#EADCF8" strokeWidth={7} />
      <Rect x={32} y={316} width={212} height={17} rx={8} fill="#F6ECFF" />
      <Rect x={40} y={331} width={196} height={7} rx={3} fill="#1E1238" opacity={0.28} />
      {curtains ? (
        <>
          {[1, -1].map((s) => (
            <G key={s} transform={s < 0 ? 'translate(276 0) scale(-1 1)' : undefined}>
              <Path d="M26 112 H92 Q92 190 58 232 Q48 246 46 262 Q56 300 52 352 Q36 358 20 352 Q18 230 26 112Z" fill={`url(#${id}cur)`} />
              <Path d="M44 114 Q48 180 38 236 M62 114 Q64 176 44 240 M78 114 Q78 160 54 226 M36 268 Q40 310 34 350" stroke="#9C5FBC" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.75} />
              <Path d="M20 246 Q38 258 56 242" stroke="#FFE08A" strokeWidth={7} strokeLinecap="round" fill="none" />
            </G>
          ))}
          <Rect x={12} y={104} width={252} height={9} rx={4.5} fill="#F6ECFF" />
          <Circle cx={12} cy={108.5} r={9} fill="#FFE08A" />
          <Circle cx={264} cy={108.5} r={9} fill="#FFE08A" />
        </>
      ) : null}
    </G>
  );
}
const TheWindow = (p: { g: Drawn; id: string; T: Tone; curtains?: boolean }) => (p.g === 'normal' ? <CatWindow {...p} /> : <BigWindow {...p} />);
/** a small round window, for the bedroom and the bathroom */
function Porthole({ id, g, T, x, y, r }: { id: string; g: Drawn; T: Tone; x: number; y: number; r: number }) {
  const cute = g === 'normal';
  const night = T.lit === 1;
  return (
    <G>
      <Defs>
        <SkyIn id={`${id}s`} T={T} />
        <ClipPath id={`${id}c`}>
          <Circle cx={x} cy={y} r={r} />
        </ClipPath>
      </Defs>
      {cute ? <Path d={ears(x - r * 0.98, y - r * 0.5, r * 1.96, r * 0.82)} fill="#FFF3FA" stroke="#FFF3FA" strokeWidth={8} strokeLinejoin="round" /> : null}
      <Circle cx={x} cy={y} r={r + 9} fill={cute ? '#FFF3FA' : '#EADCF8'} />
      <G clipPath={`url(#${id}c)`}>
        <Rect x={x - r} y={y - r} width={r * 2} height={r * 2} fill={`url(#${id}s)`} />
        <Circle cx={x + r * 0.34} cy={y - r * 0.26} r={r * 0.24} fill={T.sun} />
        {night ? <Stars g={g} at={[[x - r * 0.5, y - r * 0.4, 4], [x - r * 0.1, y - r * 0.66, 3], [x - r * 0.62, y + 4, 3], [x + r * 0.66, y + r * 0.2, 3]]} /> : null}
        <Path d={cloud(g, x - r * 0.8, y + r * 0.42, r / 62)} fill={T.cloud} opacity={0.8} />
        <Path d={`M${x - r} ${y + r} V${y + r * 0.52} Q${x - r * 0.3} ${y + r * 0.2} ${x + r * 0.2} ${y + r * 0.52} T${x + r} ${y + r * 0.44} V${y + r}Z`} fill={T.near} />
      </G>
      <Path d={`M${x} ${y - r} V${y + r} M${x - r} ${y} H${x + r}`} stroke={cute ? '#FFF3FA' : '#EADCF8'} strokeWidth={5} />
    </G>
  );
}

// ---------- things she can pick ----------
/** the rug in the middle of the floor */
export function Rug({ g, kind }: { g: Drawn; kind: string }) {
  const cute = g === 'normal';
  const [cx, cy] = [206, 572];
  const dots = (c: string, a: [number, number, number, number][]) => a.map(([x, y, rx, ry]) => <Ellipse key={`${x}${y}`} cx={x} cy={y} rx={rx} ry={ry} fill={c} />);
  const under = <Path d={cute ? scallop(cx, cy + 3, 186, 54, 30) : scallop(cx, cy + 2, 196, 57, 60)} fill="#160B22" opacity={cute ? 0.18 : 0.25} transform="translate(0 4)" />;
  switch (kind) {
    case 'donut':
      return (
        <G>
          {under}
          <Ellipse cx={cx} cy={cy} rx={184} ry={54} fill="#E8B583" />
          <Path d={scallop(cx, cy - 2, 152, 38, 16)} fill="#FF9EC4" />
          <Ellipse cx={cx} cy={cy - 1} rx={48} ry={13} fill="#C98F62" />
          <Ellipse cx={cx} cy={cy + 1} rx={44} ry={11} fill={cute ? '#7A5474' : '#4C3252'} opacity={0.55} />
          {[[110, 558, '#FFF3FA'], [150, 594, '#9FE0FF'], [206, 540, '#FFE08A'], [262, 592, '#FFF3FA'], [300, 560, '#B9EBC4'], [90, 584, '#FFE08A'], [328, 582, '#9FE0FF'], [250, 548, '#D7B4FF'], [180, 606, '#FFE08A']].map(([x, y, c], i) => (
            <Rect key={i} x={(x as number) - 7} y={(y as number) - 2.4} width={14} height={4.8} rx={2.4} fill={c as string} transform={`rotate(${(i * 47) % 70 - 30} ${x} ${y})`} />
          ))}
        </G>
      );
    case 'moon':
      return (
        <G>
          {under}
          <Ellipse cx={cx} cy={cy} rx={188} ry={54} fill="#3C3688" />
          <Ellipse cx={cx} cy={cy} rx={176} ry={48} fill="#544BB0" />
          <Path d="M232 536 Q150 540 148 574 Q150 606 232 608 Q184 598 184 572 Q184 546 232 536Z" fill="#FFE9A8" />
          <Stars g={g} at={[[100, 566, 9], [276, 560, 10], [318, 584, 8], [250, 592, 7], [122, 592, 6]]} c="#FFE9A8" />
        </G>
      );
    case 'flower':
      return (
        <G>
          {under}
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * 2 * Math.PI;
            return <Ellipse key={i} cx={cx + Math.cos(a) * 122} cy={cy + Math.sin(a) * 35} rx={62} ry={19} fill={i % 2 ? '#FFFFFF' : '#FFF0F7'} stroke="#F3C6DE" strokeWidth={2.4} />;
          })}
          <Ellipse cx={cx} cy={cy} rx={84} ry={25} fill="#FFDD74" />
          <Ellipse cx={cx} cy={cy - 1} rx={72} ry={20} fill="#FFE9A0" />
        </G>
      );
    case 'fish':
      return (
        <G>
          <Ellipse cx={cx} cy={cy + 8} rx={186} ry={48} fill="#160B22" opacity={0.18} />
          <Path d="M24 572 Q90 516 206 522 Q290 526 332 562 L390 532 Q400 572 390 612 L332 582 Q290 618 206 622 Q90 628 24 572Z" fill="#7CC7F2" stroke="#5AA6D8" strokeWidth={4} strokeLinejoin="round" />
          <Path d="M150 540 q24 32 0 64 M206 536 q26 36 0 72 M262 542 q22 30 0 60" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.7} />
          <Circle cx={82} cy={562} r={8} fill="#3B2B45" />
          <Circle cx={79} cy={559} r={2.6} fill="#FFFFFF" />
        </G>
      );
    default:
      return cute ? (
        <G>
          <Path d={scallop(cx, 575, 186, 54, 30)} fill="#160B22" opacity={0.18} transform="translate(0 6)" />
          <Path d={scallop(cx, cy, 186, 53, 30)} fill="#FFD3E8" />
          <Ellipse cx={cx} cy={cy} rx={170} ry={45} fill="#F3B4DA" />
          <Ellipse cx={cx} cy={cy} rx={158} ry={40} fill="#DDB0F5" />
          {dots('#C791EA', [[206, 582, 44, 15], [150, 568, 18, 8], [186, 557, 18, 8], [228, 557, 18, 8], [264, 568, 18, 8]])}
        </G>
      ) : (
        <G>
          <Ellipse cx={cx} cy={574} rx={196} ry={58} fill="#160B22" opacity={0.25} />
          <Ellipse cx={cx} cy={570} rx={194} ry={56} fill="#8E5BB4" />
          <Ellipse cx={cx} cy={569} rx={178} ry={49} fill="#D7A2EA" />
          <Ellipse cx={cx} cy={569} rx={158} ry={42} fill="#A871CB" />
          <Ellipse cx={cx} cy={569} rx={146} ry={37} fill="#B884D8" />
        </G>
      );
  }
}
/** what stands in the corner: a plant, a cactus, a fish tank or a pile of books. (0, 0) is on the floor. */
export function Corner({ g, id, kind, x, y, k = 1 }: { g: Drawn; id: string; kind: string; x: number; y: number; k?: number }) {
  const cute = g === 'normal';
  const shadow = <Ellipse cx={0} cy={4} rx={40} ry={8} fill="#160B22" opacity={cute ? 0.28 : 0.35} />;
  const inside = () => {
    if (kind === 'cactus')
      return (
        <>
          <Path d="M-15 -50 V-120 Q-15 -138 0 -138 Q15 -138 15 -120 V-50Z" fill="#6BCB9C" />
          <Path d="M-15 -92 H-26 Q-34 -92 -34 -102 V-112 M15 -78 H26 Q34 -78 34 -88 V-100" stroke="#6BCB9C" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Path d="M-5 -128 V-60 M6 -128 V-60 M-34 -110 V-104 M34 -98 V-90" stroke="#4CA880" strokeWidth={3} strokeLinecap="round" fill="none" />
          {[0, 72, 144, 216, 288].map((a) => (
            <Circle key={a} cx={7 * Math.sin((a * Math.PI) / 180)} cy={-141 - 7 * Math.cos((a * Math.PI) / 180)} r={5.4} fill="#FFB3CF" />
          ))}
          <Circle cx={0} cy={-141} r={5} fill="#FFE28F" />
          <Path d="M-28 -52 H28 L22 -4 Q21 2 14 2 H-14 Q-21 2 -22 -4Z" fill="#FFC98F" />
          <Rect x={-32} y={-60} width={64} height={14} rx={7} fill="#FFE0BC" />
          {cute ? <Smile x={0} y={-26} k={0.9} /> : null}
        </>
      );
    if (kind === 'tank')
      return (
        <>
          <Path d="M-34 -44 H34 L30 0 M-34 -44 L-30 0 M-32 -20 H32" stroke="#B98F66" strokeWidth={8} strokeLinecap="round" fill="none" />
          <Rect x={-40} y={-52} width={80} height={11} rx={5.5} fill="#DDB285" />
          <Path d="M-38 -112 Q-38 -126 -24 -126 H24 Q38 -126 38 -112 V-64 Q38 -52 26 -52 H-26 Q-38 -52 -38 -64Z" fill="#DDF3FF" opacity={0.95} />
          <Path d="M-38 -106 Q-20 -112 0 -106 T38 -106 V-64 Q38 -52 26 -52 H-26 Q-38 -52 -38 -64Z" fill="#7FCBEF" />
          <Path d="M-34 -58 q8 -8 16 0 q8 -8 16 0 q8 -8 16 0 q8 -8 16 0 V-54 H-34Z" fill="#FFE0A6" />
          <Path d="M22 -56 q-8 -14 0 -26 q8 -12 0 -22 M28 -56 q6 -10 2 -20" stroke="#5CC2A2" strokeWidth={4} strokeLinecap="round" fill="none" />
          <Path d="M-24 -84 q10 -12 24 -2 l9 -7 v18 l-9 -7 q-14 10 -24 -2z" fill="#FF9E6B" />
          <Circle cx={-14} cy={-86} r={2.6} fill="#3B2B45" />
          <Circle cx={-20} cy={-98} r={2.4} fill="#FFFFFF" />
          <Circle cx={-14} cy={-106} r={1.8} fill="#FFFFFF" />
          <Path d="M-32 -114 Q-32 -120 -26 -120" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" fill="none" />
        </>
      );
    if (kind === 'books')
      return (
        <>
          {[[0, 66, 16, '#FF9EC4', 0], [-3, 58, 14, '#9FD8FF', 16], [2, 62, 15, '#FFE08A', 30], [-2, 52, 13, '#B9A3F8', 45], [1, 56, 15, '#8EDBB4', 58]].map(([dx, w, h, c, up], i) => (
            <G key={i}>
              <Rect x={(dx as number) - (w as number) / 2} y={-(up as number) - (h as number) + 2} width={w as number} height={h as number} rx={4} fill={c as string} />
              <Rect x={(dx as number) + (w as number) / 2 - 9} y={-(up as number) - (h as number) + 5} width={9} height={(h as number) - 6} fill="#FFF8F0" />
              <Rect x={(dx as number) - (w as number) / 2 + 7} y={-(up as number) - (h as number) + 2} width={4} height={h as number} fill="#FFFFFF" opacity={0.6} />
            </G>
          ))}
          <Path d="M-12 -73 h20 v13 q0 9 -10 9 q-10 0 -10 -9z" transform="translate(2 -21)" fill="#FFF3FA" />
          <Path d="M10 -90 h4 q6 0 6 6 q0 6 -7 6 h-3" stroke="#FFF3FA" strokeWidth={4} fill="none" />
          <Path d="M-4 -100 q-4 -6 0 -11 M4 -100 q-4 -6 0 -11" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.6} />
          {cute ? <Smile x={0} y={-7} k={0.62} /> : null}
        </>
      );
    // a leafy plant
    const pot = cute ? ['#FFC4D8', '#F294B8', '#FFDCE9'] : ['#F29BB6', '#C9698F', '#FFB9CC'];
    const leaf = (r: number, l: number, c: string, v: string) => (
      <G key={`${r}${l}`} transform={`translate(0 -52) rotate(${r})`}>
        <Path d={`M0 0 C${-l * 0.39} ${-l * 0.21} ${-l * 0.34} ${-l * 0.82} 0 ${-l} C${l * 0.34} ${-l * 0.82} ${l * 0.39} ${-l * 0.21} 0 0Z`} fill={c} stroke={cute ? v : undefined} strokeWidth={cute ? 2.6 : 0} />
        <Path d={cute ? `M0 -6 V${-l * 0.78}` : `M0 -4 V${-l * 0.86} M0 ${-l * 0.3} L${-l * 0.2} ${-l * 0.46} M0 ${-l * 0.3} L${l * 0.2} ${-l * 0.46} M0 ${-l * 0.54} L${-l * 0.18} ${-l * 0.68} M0 ${-l * 0.54} L${l * 0.18} ${-l * 0.68}`} stroke={v} strokeWidth={cute ? 3 : 2.4} strokeLinecap="round" fill="none" />
      </G>
    );
    return (
      <>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={pot[0]} />
            <Stop offset="1" stopColor={pot[1]} />
          </LinearGradient>
        </Defs>
        {cute
          ? ([[-66, 70, '#5CC2A2', '#46A78A'], [66, 70, '#5CC2A2', '#46A78A'], [-46, 88, '#68CCAC', '#4CB092'], [46, 88, '#68CCAC', '#4CB092'], [-23, 98, '#80DEBE', '#58BC9C'], [23, 98, '#80DEBE', '#58BC9C'], [0, 92, '#A0EDD2', '#6CCBAA']] as [number, number, string, string][]).map((a) => leaf(...a))
          : ([[-46, 84, '#3C8F7C', '#2C6E62'], [48, 82, '#3C8F7C', '#2C6E62'], [-20, 104, '#4FB093', '#358573'], [22, 100, '#4FB093', '#358573'], [-72, 60, '#58BD9C', '#3D917C'], [74, 60, '#58BD9C', '#3D917C'], [2, 88, '#6BD0AC', '#46A08A']] as [number, number, string, string][]).map((a) => leaf(...a))}
        <Path d={cute ? 'M-32 -54 H32 Q31 -14 24 -4 Q20 2 12 2 H-12 Q-20 2 -24 -4 Q-31 -14 -32 -54Z' : 'M-30 -52 H30 L23 -4 Q22 2 14 2 H-14 Q-22 2 -23 -4Z'} fill={`url(#${id})`} />
        <Rect x={-36} y={-61} width={72} height={15} rx={7.5} fill={pot[2]} />
        {cute ? <Smile x={0} y={-28} k={0.95} /> : null}
      </>
    );
  };
  return (
    <G transform={`translate(${x} ${y}) scale(${k})`}>
      {shadow}
      {inside()}
    </G>
  );
}

// ---------- the living room ----------
function CatTree({ g }: { g: Drawn }) {
  const cute = g === 'normal';
  const [c1, c2] = cute ? ['#F6D9B4', '#DDB285'] : ['#E2BC93', '#B98F66'];
  const step = cute ? 12 : 11;
  const rope = (x: number, y: number, h: number) => (
    <G key={x}>
      <Rect x={x} y={y} width={20} height={h} fill={c1} />
      {Array.from({ length: Math.floor(h / step) }, (_, i) => (
        <Path key={i} d={`M${x} ${y + 9 + i * step} q10 5 20 -3`} stroke={c2} strokeWidth={3} fill="none" />
      ))}
      <Rect x={x + 13} y={y} width={7} height={h} fill="#6A3E70" opacity={cute ? 0.16 : 0.25} />
    </G>
  );
  // somebody is hiding in there
  const peek = (
    <>
      <Circle cx={372} cy={cute ? 424 : 428} r={30} fill={cute ? '#A888DA' : '#5C4392'} />
      <Circle cx={372} cy={cute ? 425 : 429} r={26} fill={cute ? '#2A1C46' : '#1F1333'} />
      <Path d="M352 428 L356 409 L366 417 Q372 415 378 417 L388 409 L392 428 Q394 442 386 448 Q372 455 358 448 Q350 442 352 428Z" fill={cute ? '#3D3160' : '#2C2240'} />
      {[363, 381].map((x) => (
        <G key={x}>
          <Ellipse cx={x} cy={429} rx={5.6} ry={6.2} fill="#FFE27A" />
          <Ellipse cx={x} cy={428} rx={cute ? 3.6 : 2.4} ry={4.6} fill="#21162A" />
          <Circle cx={x - 1.6} cy={426.2} r={1.7} fill="#FFFFFF" />
        </G>
      ))}
    </>
  );
  return (
    <G>
      <Ellipse cx={352} cy={484} rx={78} ry={10} fill="#160B22" opacity={0.3} />
      {rope(382, 250, 226)}
      {rope(312, 331, 146)}
      {cute ? (
        <>
          <Rect x={280} y={466} width={140} height={18} rx={9} fill="#E2CFFC" />
          <Rect x={280} y={476} width={140} height={8} rx={4} fill="#B79AE2" />
          {[[336, 384, 342, 350, 368, 378], [408, 384, 402, 350, 376, 378]].map(([a, b, c, d, e, f]) => {
            const s = c < 372 ? 1 : -1;
            return (
              <G key={a}>
                <Path d={`M${a} ${b} L${c} ${d} L${e} ${f}Z`} fill="#D9BFF8" stroke="#D9BFF8" strokeWidth={12} strokeLinejoin="round" />
                <Path d={`M${a + 6 * s} ${b - 5} L${c + 3 * s} ${d + 13} L${e - 8 * s} ${f}Z`} fill="#FFB3CF" stroke="#FFB3CF" strokeWidth={5} strokeLinejoin="round" />
              </G>
            );
          })}
          <Rect x={326} y={374} width={92} height={96} rx={30} fill="#D9BFF8" />
          <Path d="M326 440 Q372 458 418 440 V446 Q418 470 388 470 H356 Q326 470 326 446Z" fill="#B79AE2" opacity={0.7} />
          {peek}
          <Path d="M288 336 a10 10 0 0 1 6 -18 a15 12 0 0 1 26 -5 a16 13 0 0 1 28 5 a10 10 0 0 1 6 18Z" fill="#FFF3FA" />
          <Rect x={288} y={329} width={66} height={9} rx={4.5} fill="#F3C6DE" />
          <Path d="M322 258 a14 14 0 0 1 3 -27 a18 15 0 0 1 30 -8 a20 16 0 0 1 36 0 a18 15 0 0 1 33 3 a17 14 0 0 1 29 6 a14 14 0 0 1 3 26 Q454 262 448 262 H330 Q324 262 322 258Z" fill="#FFC2DA" />
          <Path d="M320 250 Q324 262 334 262 H446 Q456 262 460 250 Q454 252 446 252 H334 Q326 252 320 250Z" fill="#EE9CC2" />
          <Path d="M336 262 V292" stroke="#FFF3FA" strokeWidth={2.6} />
          <Circle cx={336} cy={300} r={10} fill="#FFE08A" />
          <Circle cx={333} cy={297} r={3} fill="#FFF6D6" />
        </>
      ) : (
        <>
          <Rect x={280} y={468} width={140} height={16} rx={8} fill="#A98BD8" />
          <Rect x={280} y={477} width={140} height={7} rx={3.5} fill="#7C60B0" />
          <Rect x={326} y={372} width={92} height={98} rx={18} fill="#8D6FC6" />
          <Rect x={326} y={372} width={92} height={20} rx={10} fill="#B093E4" />
          {peek}
          <Rect x={294} y={322} width={70} height={14} rx={7} fill="#B093E4" />
          <Rect x={294} y={329} width={70} height={7} rx={3.5} fill="#7C60B0" />
          <Path d="M326 246 Q322 222 338 222 H442 Q458 222 454 246 Q452 258 440 258 H340 Q328 258 326 246Z" fill="#F6B7D2" />
          <Path d="M326 246 Q328 258 340 258 H440 Q452 258 454 246 Q450 250 440 250 H340 Q330 250 326 246Z" fill="#C97BA2" />
        </>
      )}
    </G>
  );
}
/** the lamp: a mushroom in Normal, a tall floor lamp in Realistic */
function Lamp({ id, g, x, y, T }: { id: string; g: Drawn; x: number; y: number; T: Tone }) {
  if (g === 'realistic')
    return (
      <G>
        {T.lamp ? <Glow id={`${id}g`} x={x} y={y - 212} r={150} c="#FFCF86" k={0.6 * T.lamp} /> : null}
        <Ellipse cx={x} cy={y} rx={24} ry={7} fill="#160B22" opacity={0.35} />
        <Rect x={x - 3.5} y={y - 206} width={7} height={204} rx={3} fill="#D9C6EF" />
        <Ellipse cx={x} cy={y - 4} rx={21} ry={6} fill="#D9C6EF" />
        <Path d={`M${x - 20} ${y - 244} H${x + 20} L${x + 34} ${y - 200} Q${x} ${y - 192} ${x - 34} ${y - 200}Z`} fill={T.lamp ? '#FFE3A6' : '#E9D4F3'} />
        <Path d={`M${x + 8} ${y - 244} H${x + 20} L${x + 34} ${y - 200} Q${x + 26} ${y - 197} ${x + 17} ${y - 196}Z`} fill="#E09B62" opacity={0.35} />
      </G>
    );
  return (
    <G>
      {T.lamp ? <Glow id={`${id}g`} x={x} y={y - 178} r={150} c="#FFD592" k={0.62 * T.lamp} /> : null}
      <Ellipse cx={x} cy={y} rx={26} ry={7} fill="#160B22" opacity={0.28} />
      <Path d={`M${x - 11} ${y - 188} Q${x - 9} ${y - 60} ${x - 17} ${y - 6} Q${x} ${y + 4} ${x + 17} ${y - 6} Q${x + 9} ${y - 60} ${x + 11} ${y - 188}Z`} fill={T.lamp ? '#FFF2D8' : '#FBEBF4'} />
      <Smile x={x} y={y - 142} k={0.56} />
      <Ellipse cx={x} cy={y - 188} rx={36} ry={10} fill={T.lamp ? '#FFE9B4' : '#F3DDEA'} />
      <Path d={`M${x - 42} ${y - 190} C${x - 44} ${y - 236} ${x - 18} ${y - 252} ${x} ${y - 252} C${x + 18} ${y - 252} ${x + 44} ${y - 236} ${x + 42} ${y - 190} Q${x} ${y - 176} ${x - 42} ${y - 190}Z`} fill="#FF9EC4" />
      {[[-18, -214, 8, 7], [10, -232, 8, 6], [24, -205, 6, 6], [1, -198, 5, 4]].map(([a, b, rx, ry]) => (
        <Ellipse key={a} cx={x + a} cy={y + b} rx={rx} ry={ry} fill="#FFF3FA" />
      ))}
    </G>
  );
}

type RoomProps = { id: string; g: Drawn; T: Tone; time: TimeOfDay; decor: Decor; lounger?: CatLook; off?: boolean; flowers?: number };
function Living({ id, g, T, decor, lounger }: RoomProps) {
  const cute = g === 'normal';
  const P = POSES[g].loaf;
  return (
    <G>
      <Shell id={id} g={g} T={T} wall={wallOf(T, decor.wall)} pattern={WALLS[decor.wall]?.pattern ?? 'hearts'} />
      <Boards id={id} g={g} T={T} beam />
      <TheWindow g={g} id={`${id}win`} T={T} />
      <Garland g={g} id={`${id}l`} from={cute ? [274, 86] : [264, 108]} to={[430, cute ? 100 : 118]} sag={cute ? 62 : 74} n={5} kind={decor.lights === 'stars' && !cute ? 'bulbs' : decor.lights} on={T.bulbs} />
      <Lamp id={`${id}la`} g={g} x={cute ? 268 : 272} y={458} T={T} />
      <Corner id={`${id}p`} g={g} kind={decor.corner} x={36} y={460} k={0.95} />
      <CatTree g={g} />
      {/* one of her friends naps on the cat tree */}
      {lounger ? (
        <G transform={`translate(378 ${cute ? 238 : 236}) scale(0.44) translate(${-P.box[0] / 2} ${-P.ground})`}>
          <CatFigure L={lounger} g={g} pose="loaf" id={`${id}c`} eyes={T.lit === 1 ? 'half' : 'smile'} mouth="smile" gaze={[0, 0]} shadow={false} />
        </G>
      ) : null}
      <Rug g={g} kind={decor.rug} />
      {T.lamp ? <Glow id={`${id}pool`} x={250} y={560} r={150} c="#FFDFA6" k={0.25 * T.lamp} /> : null}
    </G>
  );
}

// ---------- the kitchen ----------
function Kitchen({ id, g, T, decor }: RoomProps) {
  const cute = g === 'normal';
  const wall = wallOf(T, decor.wall, ['#FF9F86', 0.34]);
  const lil = cute ? ['#E2CFFC', '#B79AE2', '#FFF3FA'] : ['#A98BD8', '#7C60B0', '#EADCF8'];
  const mint = cute ? ['#A8E8D0', '#7CCBB0'] : ['#7DC4AE', '#549A86'];
  return (
    <G>
      <Shell id={id} g={g} T={T} wall={wall} pattern={WALLS[decor.wall]?.pattern === 'hearts' ? 'dots' : WALLS[decor.wall]?.pattern ?? 'dots'} floor={[mix(T.floor[0], '#F6D9E6', 0.4), mix(T.floor[1], '#C79AB8', 0.4)]}>
        {/* tiles behind the counter */}
        <Rect x={104} y={236} width={410} height={190} fill="#FFFFFF" opacity={0.1} />
        <Path d={`${[270, 304, 338, 372, 406].map((y) => `M104 ${y} H512`).join('')}${Array.from({ length: 11 }, (_, i) => `M${120 + i * 36} 236 V426`).join('')}`} stroke="#FFFFFF" strokeWidth={2.4} opacity={0.14} />
      </Shell>
      <FloorTiles id={id} c="#FFFFFF" k={0.16} />
      <G transform="translate(76 26) scale(0.72)">
        <TheWindow g={g} id={`${id}win`} T={T} curtains={false} />
      </G>
      {/* hanging lamp */}
      <Path d="M316 -300 V84" stroke={lil[2]} strokeWidth={4} />
      {T.lamp ? <Glow id={`${id}g`} x={316} y={134} r={140} c="#FFD592" k={0.55 * T.lamp} /> : null}
      <Path d="M274 128 Q280 84 316 84 Q352 84 358 128 Q316 140 274 128Z" fill="#FF9EC4" />
      <Ellipse cx={316} cy={129} rx={42} ry={8} fill={T.lamp ? '#FFF0C0' : '#F6CFE0'} />
      {/* the shelf with three jars */}
      <Rect x={256} y={222} width={170} height={11} rx={5.5} fill={lil[2]} />
      <Rect x={262} y={232} width={160} height={6} rx={3} fill="#1E1238" opacity={0.2} />
      {[[284, '#FFC98F', '#E0905E'], [332, '#FF9EC4', '#E0709C'], [380, '#9FD8FF', '#5AA6D8']].map(([x, c, d], i) => (
        <G key={i}>
          <Rect x={(x as number) - 17} y={184} width={34} height={38} rx={11} fill={c as string} />
          <Rect x={(x as number) - 14} y={176} width={28} height={12} rx={5} fill={d as string} />
          {cute ? <Smile x={x as number} y={203} k={0.62} /> : <Path d={i === 0 ? pawPathAt(x as number, 205, 1) : i === 1 ? heartAt(x as number, 204, 0.8) : `M${(x as number) - 9} 204 q7 -8 13 -1 l5 -4 v10 l-5 -4 q-6 7 -13 -1z`} fill="#FFFFFF" />}
        </G>
      ))}
      {/* the counter, the stove and a pot */}
      <Rect x={118} y={352} width={394} height={100} rx={14} fill={lil[0]} />
      <Rect x={118} y={436} width={394} height={16} rx={8} fill={lil[1]} />
      <Rect x={110} y={338} width={402} height={18} rx={9} fill={lil[2]} />
      {[134, 306].map((x) => (
        <G key={x}>
          <Rect x={x} y={368} width={x === 134 ? 62 : 92} height={60} rx={12} fill={lil[1]} opacity={0.5} />
          <Path d={heartAt(x + (x === 134 ? 48 : 16), 398, 0.72)} fill={lil[2]} />
        </G>
      ))}
      <Rect x={208} y={366} width={86} height={64} rx={14} fill={cute ? '#5A4A80' : '#3A2C58'} />
      <Rect x={218} y={384} width={66} height={36} rx={9} fill={T.lamp ? '#FFB46B' : '#8E7CBE'} opacity={0.85} />
      <Path d="M226 374 H276" stroke={lil[2]} strokeWidth={5} strokeLinecap="round" />
      <Path d="M222 306 H282 Q284 338 268 338 H236 Q220 338 222 306Z" fill="#FF8FB4" />
      <Rect x={214} y={298} width={76} height={11} rx={5.5} fill="#FFC2DA" />
      <Circle cx={252} cy={293} r={6} fill="#FFE08A" />
      {cute ? <Smile x={252} y={320} k={0.8} /> : <Path d="M232 314 q0 14 6 18" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.7} />}
      <Path d="M238 282 q-8 -10 0 -20 q8 -10 0 -20 M264 280 q-8 -10 0 -20 q7 -9 1 -17" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.45} />
      <Path d="M330 338 q-2 -18 8 -24 q14 -6 24 0 q12 6 8 24z" fill="#FFE08A" />
      <Path d="M350 312 q2 -8 9 -9" stroke="#8A5E4E" strokeWidth={4} strokeLinecap="round" fill="none" />
      {/* the fridge */}
      <Ellipse cx={56} cy={462} rx={62} ry={8} fill="#160B22" opacity={0.28} />
      {cute ? <Path d={ears(8, 214, 96, 34)} fill={mint[0]} stroke={mint[0]} strokeWidth={8} strokeLinejoin="round" /> : null}
      <Rect x={2} y={206} width={108} height={254} rx={24} fill={mint[0]} />
      <Rect x={2} y={296} width={108} height={7} fill={mint[1]} />
      <Path d="M92 232 V278 M92 322 V382" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" />
      {cute ? <Smile x={46} y={252} k={1.15} /> : null}
      <Rect x={20} y={326} width={44} height={50} rx={4} fill="#FFF8F0" transform="rotate(-5 42 351)" />
      <Path d="M28 352 q10 -12 20 -2 l7 -5 v14 l-7 -5 q-10 10 -20 -2z" fill="#7CC7F2" />
      <Circle cx={42} cy={326} r={5} fill="#FF9EC4" />
      <Path d={heartAt(34, 400, 0.9)} fill="#FF9EC4" />
      <Path d={star(g, 62, 402, 9)} fill="#FFE08A" />
      {/* her place mat */}
      <Ellipse cx={206} cy={578} rx={168} ry={44} fill="#160B22" opacity={0.16} />
      <Path d={cute ? scallop(206, 574, 164, 42, 28) : scallop(206, 574, 170, 44, 70)} fill={cute ? '#FFE3C2' : '#C98F62'} />
      <Ellipse cx={206} cy={574} rx={150} ry={34} fill={cute ? '#FFC98F' : '#E2B07E'} />
      <G fill="#FFFFFF" opacity={0.35}>{[[92, 570], [320, 572], [206, 600]].map(([x, y]) => pawAt(x, y, 1.5))}</G>
      {/* water and food */}
      {[[352, 566, '#7CC7F2', '#E8F7FF'], [60, 566, '#FF9EC4', '#C98A5C']].map(([x, y, c, inn]) => (
        <G key={x as number}>
          <Ellipse cx={x as number} cy={(y as number) + 14} rx={36} ry={8} fill="#160B22" opacity={0.25} />
          <Path d={`M${(x as number) - 34} ${y} Q${(x as number) - 30} ${(y as number) + 20} ${(x as number) - 22} ${(y as number) + 20} H${(x as number) + 22} Q${(x as number) + 30} ${(y as number) + 20} ${(x as number) + 34} ${y}Z`} fill={c as string} />
          <Ellipse cx={x as number} cy={y as number} rx={34} ry={9} fill="#FFFFFF" />
          <Ellipse cx={x as number} cy={y as number} rx={28} ry={6.4} fill={inn as string} />
        </G>
      ))}
    </G>
  );
}
/** a paw as one path (the shelf jars) */
const pawPathAt = (x: number, y: number, k: number) =>
  [[0, 4, 6, 4.8], [-7, -3, 2.4, 3], [-2.4, -6, 2.4, 3], [2.8, -6, 2.4, 3], [7.4, -3, 2.4, 3]].map(([a, b, rx, ry]) => `M${x + (a - rx) * k} ${y + b * k}a${rx * k} ${ry * k} 0 1 0 ${2 * rx * k} 0a${rx * k} ${ry * k} 0 1 0 ${-2 * rx * k} 0z`).join('');

// ---------- the bedroom ----------
function Bedroom({ id, g, T, decor, off }: RoomProps) {
  const cute = g === 'normal';
  const wall = wallOf(T, decor.wall, ['#5B6FE0', 0.3]);
  const [head, headIn, sheet, blanket, blanketLo] = cute ? ['#FFC2DA', '#FFE0EC', '#FFF8FF', '#B9A3F8', '#8E7AD8'] : ['#C68BE0', '#E0AEF2', '#F6ECFF', '#6E55B0', '#4C3A86'];
  return (
    <G>
      <Shell id={id} g={g} T={T} wall={wall} pattern={WALLS[decor.wall]?.pattern === 'hearts' ? 'stars' : WALLS[decor.wall]?.pattern ?? 'stars'} />
      <Boards id={id} g={g} T={T} />
      <Garland g={g} id={`${id}l`} from={[-10, 84]} to={[300, 78]} sag={52} n={7} kind={decor.lights === 'stars' && !cute ? 'bulbs' : decor.lights} on={off ? 1 : T.bulbs} />
      <Porthole id={`${id}w1`} g={g} T={T} x={86} y={228} r={46} />
      {/* the moon lamp */}
      <Path d="M340 -300 V96" stroke="#FFF3FA" strokeWidth={3} opacity={0.8} />
      <Glow id={`${id}m`} x={340} y={150} r={120} c="#FFE9A8" k={off ? 0.8 : 0.25 + 0.4 * T.lamp} />
      <Path d="M362 96 C316 100 292 128 294 158 C296 190 324 212 362 206 C388 202 400 186 404 176 C372 188 344 172 342 146 C341 126 350 108 362 96Z" fill="#FFE9A8" />
      {cute ? <Path d="M312 158 q5 5 10 0 M330 168 q5 4 9 -1 M320 176 q4 4 8 0" stroke="#9A6A44" strokeWidth={3} strokeLinecap="round" fill="none" /> : <G fill="#EBD18A"><Circle cx={314} cy={150} r={6} /><Circle cx={330} cy={184} r={5} /></G>}
      <Path d={star(g, 380, 120, 10)} fill="#FFF6D6" />
      {/* the bed */}
      <Ellipse cx={206} cy={520} rx={170} ry={14} fill="#160B22" opacity={0.28} />
      {cute ? (
        <>
          <Path d={ears(100, 300, 212, 58)} fill={head} stroke={head} strokeWidth={14} strokeLinejoin="round" />
          <Path d="M120 286 L126 256 L148 278Z M292 286 L286 256 L264 278Z" fill={headIn} stroke={headIn} strokeWidth={7} strokeLinejoin="round" />
        </>
      ) : null}
      <Path d="M84 460 V340 Q84 274 150 274 H262 Q328 274 328 340 V460Z" fill={head} />
      <Path d="M104 460 V350 Q104 296 158 296 H254 Q308 296 308 350 V460Z" fill={headIn} opacity={0.75} />
      {[[156, 376], [256, 376]].map(([x, y]) => (
        <G key={x}>
          <Rect x={x - 44} y={y - 26} width={88} height={54} rx={22} fill={sheet} />
          <Path d={`M${x - 34} ${y + 14} q34 10 68 0`} stroke="#D9C2F6" strokeWidth={3} strokeLinecap="round" fill="none" />
        </G>
      ))}
      <Path d="M62 430 Q62 398 96 398 H316 Q350 398 350 430 V506 Q350 520 336 520 H76 Q62 520 62 506Z" fill={blanket} />
      <Path d="M62 428 Q62 398 96 398 H316 Q350 398 350 428 Q330 442 206 442 Q82 442 62 428Z" fill={sheet} />
      <Path d="M62 486 H350 V506 Q350 520 336 520 H76 Q62 520 62 506Z" fill={blanketLo} opacity={0.55} />
      <G opacity={0.75}>
        <Stars g={g} at={[[104, 466, 9], [176, 476, 8], [246, 464, 9], [310, 478, 8]]} c="#FFE9A8" />
      </G>
      {/* the night table */}
      <Rect x={344} y={404} width={78} height={62} rx={14} fill={cute ? '#E2CFFC' : '#8D6FC6'} />
      <Path d={heartAt(376, 436, 0.8)} fill="#FF9EC4" />
      <Circle cx={376} cy={378} r={24} fill={cute ? '#9FD8FF' : '#6E97D8'} />
      <Circle cx={376} cy={378} r={18} fill="#FFF8FF" />
      {cute ? <Smile x={376} y={376} k={0.72} sleepy={off || T.lit === 1} /> : <Path d="M376 366 V378 L384 384" stroke="#4C3A86" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
      <Path d="M358 358 l-6 -7 M394 358 l6 -7" stroke={cute ? '#9FD8FF' : '#6E97D8'} strokeWidth={7} strokeLinecap="round" />
      <Rug g={g} kind={decor.rug} />
    </G>
  );
}

// ---------- the bathroom ----------
function Bath({ id, g, T, decor }: RoomProps) {
  const cute = g === 'normal';
  const wall = wallOf(T, decor.wall, ['#62C8DE', 0.46]);
  return (
    <G>
      <Shell id={id} g={g} T={T} wall={wall} pattern={WALLS[decor.wall]?.pattern === 'hearts' ? 'dots' : WALLS[decor.wall]?.pattern ?? 'dots'} floor={[mix(T.floor[0], '#9FE0F0', 0.55), mix(T.floor[1], '#5FA8C4', 0.55)]}>
        <Rect x={-100} y={262} width={612} height={166} fill="#FFFFFF" opacity={0.14} />
        <Path d={`${[262, 303, 344, 385].map((y) => `M-100 ${y} H512`).join('')}${Array.from({ length: 16 }, (_, i) => `M${-84 + i * 41} 262 V426`).join('')}`} stroke="#FFFFFF" strokeWidth={2.6} opacity={0.2} />
        <Rect x={-100} y={256} width={612} height={9} rx={4} fill="#FFFFFF" opacity={0.55} />
      </Shell>
      <FloorTiles id={id} c="#FFFFFF" k={0.2} />
      <Porthole id={`${id}w1`} g={g} T={T} x={82} y={152} r={48} />
      {/* the shower */}
      <Path d="M404 -20 V60 Q404 92 372 92 H300 Q276 92 276 116" stroke="#DCE6F6" strokeWidth={9} fill="none" strokeLinecap="round" />
      <Path d="M240 146 Q242 116 276 116 Q310 116 312 146Z" fill="#EEF4FF" />
      <Rect x={236} y={143} width={80} height={9} rx={4.5} fill="#C2D0EA" />
      {cute ? <Smile x={276} y={131} k={0.62} /> : null}
      {/* the shelf */}
      <Rect x={322} y={222} width={110} height={10} rx={5} fill="#FFF3FA" />
      <Path d="M336 222 V190 Q336 182 344 182 H358 Q366 182 366 190 V222Z" fill="#FF9EC4" />
      <Rect x={345} y={172} width={12} height={12} rx={3} fill="#E0709C" />
      {cute ? <Smile x={351} y={204} k={0.56} /> : <Rect x={341} y={196} width={20} height={14} rx={3} fill="#FFFFFF" opacity={0.8} />}
      <Path d="M374 222 V198 H402 V222Z" fill="#B9A3F8" />
      <Rect x={378} y={188} width={20} height={12} rx={4} fill="#8E7AD8" />
      {/* a towel with a paw */}
      <Rect x={14} y={282} width={104} height={9} rx={4.5} fill="#FFF3FA" />
      <Path d="M28 286 H104 V384 Q84 392 66 384 Q48 376 28 384Z" fill={cute ? '#FFB3CF' : '#C68BE0'} />
      <Path d="M28 362 H104" stroke="#FFFFFF" strokeWidth={5} opacity={0.6} />
      <G fill="#FFFFFF" opacity={0.75}>{pawAt(66, 326, 2)}</G>
      {/* the back of the tub, and the mat in front */}
      <Path d={cute ? scallop(206, 606, 150, 28, 26) : scallop(206, 606, 156, 29, 60)} fill={cute ? '#FFF3FA' : '#8E5BB4'} />
      <Ellipse cx={206} cy={604} rx={136} ry={21} fill={cute ? '#FFC2DA' : '#D7A2EA'} />
      <Ellipse cx={206} cy={474} rx={162} ry={28} fill={cute ? '#F3C6DE' : '#B9B2D8'} />
      <Ellipse cx={206} cy={476} rx={150} ry={22} fill={cute ? '#C98FB4' : '#7E76A8'} />
    </G>
  );
}
/** The front of the bathtub, drawn over the cat. `foam` 0 to 1. Same 412 × 640 space as the room. */
export function TubFront({ g, water, foam }: { g: Drawn; water: boolean; foam: number }) {
  const cute = g === 'normal';
  const [c, lo, rim] = cute ? ['#FFF3FA', '#F0C9DF', '#FFFFFF'] : ['#EDE6FA', '#B9AAD8', '#FFFFFF'];
  const n = Math.round(foam * 13);
  const bubbles: [number, number, number][] = [[80, 470, 17], [334, 472, 18], [116, 480, 14], [300, 482, 14], [98, 456, 12], [318, 454, 13], [146, 486, 13], [268, 487, 13], [64, 482, 12], [350, 484, 12], [132, 466, 10], [284, 467, 11], [206, 490, 12]];
  return (
    <G>
      {water ? <Path d="M58 482 Q80 474 104 482 T152 482 T200 484 T250 482 T300 484 T354 482 V498 H58Z" fill="#8FDCF6" /> : null}
      <Path d="M84 596 l-8 22 M328 596 l8 22" stroke={cute ? '#FFD36E' : '#C9A24E'} strokeWidth={13} strokeLinecap="round" />
      <Path d="M44 484 H368 Q366 600 290 606 H122 Q46 600 44 484Z" fill={c} />
      <Path d="M56 552 Q206 588 356 552 Q344 600 290 606 H122 Q68 600 56 552Z" fill={lo} opacity={0.8} />
      <Rect x={32} y={474} width={348} height={20} rx={10} fill={rim} />
      <Rect x={36} y={490} width={340} height={5} rx={2.5} fill="#1E1238" opacity={0.12} />
      {cute ? <Smile x={206} y={534} k={1.5} /> : <G fill="#C9B2F0" opacity={0.8}>{pawAt(206, 538, 2.4)}</G>}
      {bubbles.slice(0, n).map(([x, y, r], i) => (
        <G key={i}>
          <Circle cx={x} cy={y} r={r} fill="#FFFFFF" opacity={0.96} />
          <Circle cx={x} cy={y} r={r - 1.5} fill="#E6F7FF" opacity={0.8} />
          <Path d={`M${x - r * 0.5} ${y - r * 0.2} Q${x - r * 0.4} ${y - r * 0.6} ${x} ${y - r * 0.62}`} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" fill="none" />
        </G>
      ))}
      {/* a rubber duck keeps her company */}
      {water ? (
        <G transform="translate(330 452)">
          <Path d="M-20 14 Q-24 0 -10 0 Q-8 -20 8 -20 Q24 -20 24 -5 Q24 4 16 8 Q22 14 18 20 H-12 Q-20 20 -20 14Z" fill="#FFE08A" />
          <Path d="M23 -8 L35 -5 L23 0Z" fill="#FF9E6B" />
          <Circle cx={13} cy={-9} r={3} fill="#3B2B45" />
          <Path d="M-8 8 q8 8 16 0" stroke="#E8B84E" strokeWidth={3} strokeLinecap="round" fill="none" />
        </G>
      ) : null}
    </G>
  );
}

// ---------- the garden ----------
const BLOOMS: [number, number, string][] = [[36, 486, '#FFB3CF'], [96, 462, '#FFE08A'], [330, 470, '#D7B4FF'], [384, 500, '#FFB3CF'], [22, 566, '#9FE0FF'], [392, 582, '#FFE08A'], [64, 618, '#FF9EC4']];
/** one flower for every day she learned this week */
function Flower({ g, x, y, c, k = 1 }: { g: Drawn; x: number; y: number; c: string; k?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${k})`}>
      <Path d="M0 0 Q-3 -18 0 -36" stroke="#3E8F6E" strokeWidth={5} strokeLinecap="round" fill="none" />
      <Path d="M-1 -10 q-16 -2 -18 -14 q16 0 18 14z M0 -16 q14 -4 15 -15 q-14 1 -15 15z" fill="#4FA982" />
      {[0, 72, 144, 216, 288].map((a) => (
        <Circle key={a} cx={11 * Math.sin((a * Math.PI) / 180)} cy={-48 - 11 * Math.cos((a * Math.PI) / 180)} r={9.4} fill={c} stroke={mix(c, '#7A2E6C', 0.22)} strokeWidth={2} />
      ))}
      <Circle cx={0} cy={-48} r={9} fill="#FFF0B4" stroke="#E8B84E" strokeWidth={2} />
      {g === 'normal' ? <Smile x={0} y={-50} k={0.4} /> : null}
    </G>
  );
}
function Garden({ id, g, T, time, decor, flowers = 0 }: RoomProps) {
  const cute = g === 'normal';
  const night = time === 'night';
  const fence = cute ? '#FFF3FA' : '#E3D2BE';
  const fenceLo = cute ? '#E7CBE0' : '#B79C82';
  const leaf = mix('#5DBE8E', night ? '#2A3C7C' : time === 'sunset' ? '#9A5A6E' : '#5DBE8E', night ? 0.46 : 0.3);
  return (
    <G>
      <Defs>
        <LinearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={T.sky[0]} />
          <Stop offset="0.6" stopColor={T.sky[1]} />
          <Stop offset="1" stopColor={T.sky[2]} />
        </LinearGradient>
        <LinearGradient id={`${id}gr`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={T.grass[0]} />
          <Stop offset="1" stopColor={T.grass[1]} />
        </LinearGradient>
      </Defs>
      <Rect x={-100} y={-300} width={612} height={302} fill={T.sky[0]} />
      <Rect x={-100} y={0} width={612} height={420} fill={`url(#${id}s)`} />
      <Glow id={`${id}g`} x={322} y={150} r={130} c={T.sun} k={0.55} />
      <Circle cx={322} cy={150} r={34} fill={T.sun} />
      {cute ? <Smile x={322} y={148} k={1.15} sleepy={time !== 'day'} c="#9A6A44" /> : night ? <G fill="#EBDDB6"><Circle cx={312} cy={142} r={6} /><Circle cx={332} cy={160} r={4.6} /></G> : null}
      {night ? <Stars g={g} at={[[60, 110, 6], [130, 92, 5], [196, 126, 6], [250, 96, 4.6], [388, 104, 5], [238, 190, 4.6], [40, 196, 4]]} /> : null}
      <G fill={T.cloud}>
        <Path d={cloud(g, 150, 198, 1)} opacity={night ? 0.5 : 0.9} />
        <Path d={cloud(g, 348, 246, 0.8)} opacity={night ? 0.4 : 0.8} />
        <Path d={cloud(g, -30, 256, 0.9)} opacity={night ? 0.4 : 0.75} />
      </G>
      <Path d="M-100 420 V330 Q-20 288 70 322 Q150 280 240 318 Q330 284 512 326 V420Z" fill={mix(T.grass[0], T.far, 0.55)} />
      {/* the neighbors' roofs */}
      {[[118, 352, '#FF9EC4'], [270, 356, '#9FD8FF']].map(([x, y, c]) => (
        <G key={x as number}>
          <Rect x={(x as number) - 26} y={(y as number) - 24} width={52} height={50} rx={5} fill={mix('#FFF3E6', T.near, night ? 0.5 : 0.18)} />
          <Path d={`M${(x as number) - 36} ${(y as number) - 20} L${x} ${(y as number) - 56} L${(x as number) + 36} ${(y as number) - 20}Z`} fill={mix(c as string, T.near, night ? 0.4 : 0.14)} stroke={mix(c as string, T.near, night ? 0.4 : 0.14)} strokeWidth={6} strokeLinejoin="round" />
          <Rect x={(x as number) - 8} y={(y as number) - 12} width={16} height={16} rx={4} fill={T.lit ? '#FFE3A0' : '#BFE3FF'} />
        </G>
      ))}
      <Rect x={-100} y={396} width={612} height={310} fill={`url(#${id}gr)`} />
      {/* the fence: every picket has ears */}
      <Rect x={-100} y={364} width={612} height={9} fill={fenceLo} />
      <Rect x={-100} y={394} width={612} height={9} fill={fenceLo} />
      {Array.from({ length: 21 }, (_, i) => {
        const x = -96 + i * 29;
        return cute ? (
          <Path key={i} d={`M${x} 416 V352 L${x + 1} 338 L${x + 8} 345 H${x + 13} L${x + 20} 338 L${x + 21} 352 V416Z`} fill={fence} stroke={fence} strokeWidth={3} strokeLinejoin="round" />
        ) : (
          <Path key={i} d={`M${x + 2} 416 V352 L${x + 11} 338 L${x + 20} 352 V416Z`} fill={fence} />
        );
      })}
      <Path d={bumps(-102, 418, 620, 14)} fill={T.grass[0]} />
      <Tree g={g} x={42} y={470} k={1.5} c={leaf} sleepy={night} />
      <Garland g={g} id={`${id}l`} from={[86, 300]} to={[430, 268]} sag={58} n={7} kind={decor.lights === 'stars' && !cute ? 'bulbs' : decor.lights} on={T.bulbs > 0.5 ? 1 : 0.1} />
      {/* stepping stones and the pond */}
      {[[206, 446, 26, 7], [212, 476, 34, 9], [200, 514, 44, 11]].map(([x, y, rx, ry]) => (
        <Ellipse key={y} cx={x} cy={y} rx={rx} ry={ry} fill={mix('#E9DCF4', T.near, night ? 0.42 : 0.12)} />
      ))}
      <Ellipse cx={346} cy={536} rx={76} ry={24} fill={mix('#CDBBE6', T.near, night ? 0.4 : 0.1)} />
      <Ellipse cx={346} cy={534} rx={65} ry={18} fill={night ? '#3E5AA8' : '#7FCBEF'} />
      <Path d="M306 530 q8 -4 16 0 M352 540 q9 -4 18 0" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.6} />
      <Path d="M330 536 q8 -8 16 -1 l6 -4 v11 l-6 -4 q-8 7 -16 -2z" fill="#FF9E6B" />
      <G stroke={mix(T.grass[1], '#FFFFFF', 0.2)} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.7}>
        <Path d="M120 540 l-4 -10 M126 540 v-12 M132 540 l4 -10 M260 606 l-4 -10 M266 606 v-12 M272 606 l4 -10 M150 616 l-3 -8 M156 616 v-10 M248 452 l-3 -8 M254 452 v-10" />
      </G>
      {BLOOMS.slice(0, flowers).map(([x, y, c]) => (
        <Flower key={x} g={g} x={x} y={y} c={c} k={y > 560 ? 0.98 : 0.86} />
      ))}
      {night ? [[150, 420], [286, 430], [110, 500], [300, 590]].map(([x, y], i) => <Glow key={i} id={`${id}f${i}`} x={x} y={y} r={11} c="#FFF6A8" k={1} />) : null}
      <Ellipse cx={206} cy={600} rx={150} ry={30} fill={mix(T.grass[1], '#1A2A44', 0.2)} opacity={0.35} />
    </G>
  );
}

const ROOM = { living: Living, kitchen: Kitchen, bedroom: Bedroom, bath: Bath, garden: Garden };
/** One room in the 412 × 640 space. `off`: lights off for a nap. */
export function RoomScene({ room, ...p }: Omit<RoomProps, 'T'> & { room: RoomId }) {
  const Scene = ROOM[room];
  return (
    <G>
      <Scene {...p} T={TONES[p.g][p.time]} />
      {p.off ? <Rect x={-100} y={-300} width={612} height={1002} fill="#0B0826" opacity={0.46} /> : null}
    </G>
  );
}
