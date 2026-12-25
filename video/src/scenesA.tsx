import React from 'react';
import { AbsoluteFill, Easing } from 'remotion';
import { City, cloud, Glow, Smile, Stars } from '../../src/art/bits';
import type { Mouth } from '../../src/art/Cat';
import { PlaceScene } from '../../src/art/Places';
import { rng } from '../../src/art/geom';
import { MovieCat } from './MovieCat';
import { Big, Burst, C, HEAD, Paws, Phone, pop, PRE, ramp, Sign, track, useT } from './kit';

// The first part: who is this cat, and what does she teach?

// ---------- 1. a dark room, two eyes ----------
export function Hook() {
  const t = useT();
  const lit = t >= 100 && !(t >= 102 && t < 104);
  const open = ramp(t, 26, 32) * ((t >= 58 && t < 62) || (t >= 84 && t < 87) ? 0.08 : 1);
  const look = track(t, [[32, 0], [40, -7], [47, -7], [54, 7], [64, 7], [72, 0]]);
  const zoom = t < 100 ? 1 + ramp(t, -10, 100, 0, 0.05, Easing.linear) : 1.1 - pop(t, 100, 11, 160) * 0.06;
  const spot: React.CSSProperties = { position: 'absolute', left: 560, top: 292 };
  return (
    <AbsoluteFill style={{ background: '#080418' }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: '50% 66%' }}>
        <PlaceScene id="trisha" g="normal" uid="hook" width={1920} height={1080} />
        <div style={spot}>
          <MovieCat id="meng" size={800} pose={t >= 106 ? 'wave' : 'sit'} mouth={t >= 100 ? 'laugh' : 'smile'} />
        </div>
        {lit ? null : (
          <>
            <div style={{ position: 'absolute', left: -120, top: -120, width: 2160, height: 1320, background: '#080418', opacity: 0.955 }} />
            <div style={spot}>
              <MovieCat id="meng" size={800} onlyEyes={open} gaze={[look, 0]} />
            </div>
          </>
        )}
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 92, textAlign: 'center' }}>
        <Big at={2} out={96} size={116}>What if your data teacher…</Big>
        <Big at={50} out={96} size={172} color={C.pink} style={{ marginTop: 6 }}>was a cat?</Big>
      </div>
      {t >= 102 ? (
        <div style={{ position: 'absolute', left: 1190, top: 262, transform: `scale(${pop(t, 104, 9, 200)}) rotate(4deg)`, transformOrigin: '0% 100%' }}>
          <div style={{ background: '#FFFFFF', borderRadius: 70, padding: '24px 58px 32px', fontFamily: HEAD, fontWeight: 900, fontSize: 122, color: C.ink, boxShadow: '0 14px 0 rgba(30, 14, 60, .35)' }}>Meow!</div>
          <svg width={90} height={80} viewBox="0 0 90 80" style={{ position: 'absolute', left: 48, bottom: -56 }}><path d="M8 0 H84 Q52 26 12 74 Q22 34 8 0Z" fill="#FFFFFF" /></svg>
        </div>
      ) : null}
    </AbsoluteFill>
  );
}

// ---------- 2. the name ----------
const SKIES = {
  sunset: { sky: ['#33277A', '#5A3A9E', '#C2609F', '#FF9E86', '#FFCF96'], far: '#A85C9E', near: '#5C3A86', sun: '#FFEDB6', cloud: '#FFC3D2', lit: 0.8 },
  night: { sky: ['#1B1A5C', '#33297F', '#5747AE', '#9A72CC', '#D89AD0'], far: '#6A55B4', near: '#352B78', sun: '#FFF3CC', cloud: '#B9A4EA', lit: 1 },
};
const roofs = (seed: number, lo: number, hi: number, w: number): [number, number, number][] => {
  const r = rng(seed);
  const out: [number, number, number][] = [];
  for (let x = -20; x < 980; ) {
    const b = w * (0.7 + r() * 0.7);
    out.push([Math.round(x), Math.round(lo + r() * (hi - lo)), Math.round(b)]);
    x += b + r() * 5;
  }
  return out;
};
const FAR = roofs(5, 70, 190, 34);
const NEAR = roofs(9, 34, 96, 42);
/** the evening sky over the city, 960 x 540 */
export function BigSky({ time = 'sunset' }: { time?: 'sunset' | 'night' }) {
  const t = useT();
  const S = SKIES[time];
  const x = (a: number, v: number) => ((a + t * v + 200) % 1260) - 150;
  return (
    <svg width={1920} height={1080} viewBox="0 0 960 540" style={{ position: 'absolute' }}>
      <defs>
        <linearGradient id="bigsky" x1="0" y1="0" x2="0" y2="1">
          {S.sky.map((c, i) => <stop key={i} offset={[0, 0.28, 0.6, 0.84, 1][i]} stopColor={c} />)}
        </linearGradient>
      </defs>
      <rect width={960} height={540} fill="url(#bigsky)" />
      <Stars g="normal" at={[[70, 60, 7], [196, 34, 5], [318, 70, 5.4], [452, 30, 6], [574, 62, 5], [690, 36, 6], [130, 128, 4.6], [912, 176, 5], [884, 40, 4.6], [40, 190, 5]]} />
      <Glow id="bigsun" x={812} y={104} r={150} c={S.sun} k={0.5} />
      <circle cx={812} cy={104} r={40} fill={S.sun} />
      <Smile x={812} y={101} k={1.34} sleepy c="#9A6A44" />
      <g fill={S.cloud}>
        <path d={cloud('normal', x(120, 0.35), 176, 1.25)} opacity={0.75} />
        <path d={cloud('normal', x(560, 0.5), 238, 1.6)} opacity={0.6} />
        <path d={cloud('normal', x(860, 0.4), 300, 1.1)} opacity={0.7} />
        <path d={cloud('normal', x(330, 0.28), 326, 1.4)} opacity={0.5} />
      </g>
      <City g="normal" base={540} far={S.far} near={S.near} lit={S.lit} F={FAR} N={NEAR} scale={1.25} />
    </svg>
  );
}

const NAME = 'Nekonalysis';
const SIZE = 268;
const BASE = 664;
const measure = (s: string) => {
  const c = document.createElement('canvas').getContext('2d')!;
  c.font = `900 ${SIZE}px Nunito`;
  return c.measureText(s).width;
};
/** the cats who sit on the name: [cat, letter, size, the frame she lands, is it a tall letter] */
type Seat = { id: string; on: number; size: number; at: number; tall?: boolean; mouth?: Mouth };
const SEATS: Seat[] = [
  { id: 'tuxedo', on: 1, size: 208, at: 34 },
  { id: 'orangina', on: 3, size: 208, at: 46 },
  { id: 'motmot', on: 7, size: 214, at: 59 },
  { id: 'meng', on: 5, size: 262, at: 75, mouth: 'laugh' },
  { id: 'chubbs', on: 10, size: 300, at: 100, mouth: 'flat' },
];
const thud = (d: number, k: number) => (d < 0 ? 0 : k * Math.exp(-d / 5) * Math.cos(d * 0.85));
/** the name in big letters that drop from the sky, with cats landing on them */
export function Name({ asleep }: { asleep?: boolean }) {
  const t = useT();
  const total = measure(NAME);
  const x0 = 960 - total / 2;
  const mid = (i: number) => x0 + measure(NAME.slice(0, i)) + measure(NAME[i]) / 2;
  const big = asleep ? 0 : thud(t - 100, 1);
  return (
    <>
      {NAME.split('').map((ch, i) => {
        const p = asleep ? 1 : pop(t, 1 + i * 2, 11, 190);
        const sat = asleep ? undefined : SEATS.find((s) => s.on === i);
        const squash = (sat ? thud(t - sat.at, sat.id === 'chubbs' ? 0.34 : 0.17) : 0) + big * 0.03;
        const hop = big * -26 * (1 - Math.abs(10 - i) * 0.05);
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + measure(NAME.slice(0, i)), top: BASE - SIZE, lineHeight: `${SIZE * 1.24}px`, height: SIZE * 1.24, fontFamily: HEAD, fontWeight: 900, fontSize: SIZE, color: '#FFF8FF', opacity: Math.min(1, p * 3), transform: `translateY(${(1 - p) * -420 + Math.min(0, hop)}px) scale(${1 + squash * 0.4}, ${1 - squash})`, transformOrigin: '50% 80%', WebkitTextStroke: '34px #2A1840', paintOrder: 'stroke fill', textShadow: 'none', filter: 'drop-shadow(0 14px 0 #E39BEF)' }}>
            {ch}
          </div>
        );
      })}
      {SEATS.map((s, i) => {
        const land = s.at;
        const fall = asleep ? 1 : ramp(t, land - 9, land, 0, 1, Easing.in(Easing.quad));
        if (!asleep && t < land - 10) return null;
        const y = BASE - SIZE * 0.47 - 6;
        const hop = s.id === 'chubbs' || asleep ? 0 : Math.abs(big) * 60 * (t < 128 ? 1 : 0);
        const sq = asleep ? 0 : thud(t - land, s.id === 'chubbs' ? 0.3 : 0.2);
        const wow = !asleep && t >= 100 && t < 126 && s.id !== 'chubbs';
        return (
          <div key={s.id} style={{ position: 'absolute', left: mid(s.on) - s.size / 2, top: y - s.size + s.size * 0.055 - (1 - fall) * 900 - hop, transform: `scale(${1 + sq * 0.5}, ${1 - sq})`, transformOrigin: '50% 95%' }}>
            <MovieCat id={s.id} size={s.size} seed={i + 1} shadow={false} pose={asleep ? (s.id === 'meng' ? 'sit' : 'curl') : s.id === 'meng' && t > 82 ? 'wave' : 'sit'} eyes={asleep ? (s.id === 'meng' ? 'open' : 'sleep') : wow ? 'open' : s.id === 'chubbs' ? 'half' : 'open'} mouth={wow ? 'wow' : s.mouth ?? 'smile'} />
          </div>
        );
      })}
    </>
  );
}
export function Title() {
  const t = useT();
  const shake = Math.max(0, thud(t - 100, 1)) * 10;
  return (
    <AbsoluteFill>
      <BigSky />
      <AbsoluteFill style={{ transform: `translateY(${shake}px)` }}>
        <Name />
        <Sign at={28} y={812} center size={92}>Learn data analysis with a cat</Sign>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

// ---------- 3. a lesson ----------
export function Lessons() {
  const t = useT();
  // the answer is right 4.33 s into the clip
  const right = 121;
  const d = t - right;
  const jump = d >= 0 && d < 34 ? Math.abs(Math.sin((d / 17) * Math.PI)) * 90 * Math.exp(-d / 30) : 0;
  return (
    <AbsoluteFill>
      <Paws />
      <div style={{ position: 'absolute', left: 120, top: 104, width: 1130 }}>
        <Big at={2} out={96} size={156}>5 calm minutes a day</Big>
        <Big at={104} size={156}>600 little lessons</Big>
        <Big at={126} size={78} color={C.pink} style={{ marginTop: 22, lineHeight: 1.14 }}>from your first cell to your first job interview</Big>
      </div>
      <div style={{ position: 'absolute', left: 716, top: 588 - jump }}>
        <MovieCat id="meng" size={480} pose={d >= 0 && d < 34 ? 'reach' : 'sit'} eyes={d >= 0 && d < 60 ? 'smile' : 'open'} mouth={d >= 0 && d < 60 ? 'laugh' : 'smile'} gaze={[6, 0]} />
      </div>
      <Burst at={right + 2} x={956} y={730} n={12} kind="star" colors={[C.peach, C.pink, C.mint]} />
      <div style={{ position: 'absolute', left: 1262, top: track(t, [[-10, 900], [8, 44], [14, 30], [74, -86], [200, -120]]), transform: `rotate(${ramp(t, 0, 200, 2.4, 0.6)}deg)` }}>
        <Phone clip="lesson" w={545} time={Math.max(0, (t + 6) / 30) * 1.03} />
      </div>
    </AbsoluteFill>
  );
}
