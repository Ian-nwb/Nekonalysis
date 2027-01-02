import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import adventure from '../../assets/music/adventure.mp3';
import cozy from '../../assets/music/cozy.mp3';
import party from '../../assets/music/party.mp3';
import sunny from '../../assets/music/sunny.mp3';
import boing from '../../assets/sfx/boing.wav';
import complete from '../../assets/sfx/complete.wav';
import correct from '../../assets/sfx/correct.wav';
import levelup from '../../assets/sfx/levelup.wav';
import meow from '../../assets/sfx/meow.wav';
import tap from '../../assets/sfx/tap.wav';
import type { Outfit } from '../../src/art/Cat';
import { pawAt } from '../../src/art/bits';
import { PlaceScene, rimOf } from '../../src/art/Places';
import { PLAIN, RoomScene } from '../../src/art/Rooms';
import { Sticker } from '../../src/art/Sticker';
import { CATS } from '../../src/cats';
import type { LocationId } from '../../src/content/storyWorld';
import { MovieCat } from './MovieCat';
import { Style, StyleCat } from './StyleCat';
import { Big, BODY, Burst, C, Chip, Fonts, HEAD, Phone, pop, PRE, ramp, Sign, track, useT } from './kit';
import { BigSky, Name } from './scenesA';

// The vertical trailer for an Instagram story: 1080 x 1920 and under 60 seconds. It is cut shorter than the long
// trailer, not played faster: every recording of the app runs at the speed of the app.
// Instagram puts its own buttons over the top 250 and the bottom 340 pixels, so the words stay in between.

const W = 1080;
const H = 1920;
const TOP = 262;
const beat = (bpm: number) => (60 / bpm) * 30;
const S = beat(88);
const A = beat(100);

// ---------- pieces for a tall picture ----------
function Page({ from, to, paw = '#FFFFFF', k = 0.08 }: { from: string; to: string; paw?: string; k?: number }) {
  const t = useT();
  const id = 'vp' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 14%, ${from}, ${to})` }}>
      <svg width={W + 340} height={H + 340} style={{ position: 'absolute', left: -170, top: -170, transform: `translate(${(t * 0.9) % 160}px, ${(t * 0.6) % 150}px)` }}>
        <defs>
          <pattern id={id} width={160} height={150} patternUnits="userSpaceOnUse">
            <g fill={paw} transform="rotate(-14 40 40)">{pawAt(40, 40, 2.3)}</g>
            <g fill={paw} transform="rotate(16 120 112)">{pawAt(120, 112, 2.3)}</g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} opacity={k} />
      </svg>
    </AbsoluteFill>
  );
}
const catHead = (x: number, y: number, k: number) => {
  const p = (a: number, b: number) => `${(x + a * k).toFixed(1)} ${(y + b * k).toFixed(1)}`;
  return `M${p(-0.96, -0.28)} L${p(-0.87, -1.2)} Q${p(-0.85, -1.34)} ${p(-0.73, -1.27)} L${p(-0.3, -0.96)} Q${p(0, -1.02)} ${p(0.3, -0.96)} L${p(0.73, -1.27)} Q${p(0.85, -1.34)} ${p(0.87, -1.2)} L${p(0.96, -0.28)} A${k} ${k} 0 1 1 ${p(-0.96, -0.28)}Z`;
};
function Wipe({ children }: { children: React.ReactNode }) {
  const f = useCurrentFrame();
  if (f >= PRE * 2) return <AbsoluteFill>{children}</AbsoluteFill>;
  const k = Math.max(1, interpolate(f, [0, 4, 8, PRE * 2], [0, 190, 172, 1900], { extrapolateRight: 'clamp', easing: Easing.bezier(0.42, 0, 0.6, 1) }));
  const d = catHead(W / 2, 1010, k);
  return (
    <>
      <AbsoluteFill style={{ clipPath: `path("${d}")` }}>{children}</AbsoluteFill>
      <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0 }}><path d={d} fill="none" stroke={C.pink} strokeWidth={24} strokeLinejoin="round" /></svg>
    </>
  );
}
/** the wide evening sky, as tall as the screen */
const TallSky = ({ time }: { time?: 'sunset' | 'night' }) => (
  <div style={{ position: 'absolute', left: -1500, top: 0, width: 1920, height: 1080, transform: `scale(${H / 1080})`, transformOrigin: '0 0' }}><BigSky time={time} /></div>
);
const Head = ({ children, size = 128, color, edge }: { children: string; size?: number; color?: string; edge?: string }) => (
  <div style={{ position: 'absolute', left: 50, right: 50, top: TOP, textAlign: 'center' }}><Big at={1} size={size} color={color} edge={edge}>{children}</Big></div>
);
const under: React.CSSProperties = { position: 'absolute', left: 60, right: 60, textAlign: 'center' };
/** the phone rises from below and keeps drifting a little */
const PhoneUp = ({ clip, start = 0, top = 590, w = 700, end, tilt = 0, len = 100, screen }: { clip: string; start?: number; top?: number; w?: number; end?: number; tilt?: number; len?: number; screen?: number }) => {
  const t = useT();
  return (
    <div style={{ position: 'absolute', left: (W - w * 1.064) / 2, top: track(t, [[-PRE, H], [8, top + 14], [len, end ?? top - 24]]), transform: `rotate(${ramp(t, 0, len, tilt, tilt * 0.4)}deg)` }}>
      <Phone clip={clip} w={w} time={start + Math.max(0, t) / 30} screen={screen} />
    </div>
  );
};

/** a place of the story as tall as the screen, wider than it, so that it can slide */
const Spot = ({ id, uid, x = 0, y = 0 }: { id: LocationId; uid: string; x?: number; y?: number }) => (
  <div style={{ position: 'absolute', left: -360 + x, top: y, width: 1800, height: H }}><PlaceScene id={id} g="normal" uid={uid} width={1800} height={H} /></div>
);

// ---------- 1. two eyes in the dark ----------
function Hook() {
  const t = useT();
  const on = 66;
  const lit = t >= on && !(t >= on + 2 && t < on + 4);
  const open = ramp(t, 8, 14) * (t >= 48 && t < 51 ? 0.08 : 1);
  const look = track(t, [[14, 0], [22, -7], [30, -7], [37, 7], [46, 0]]);
  const at: React.CSSProperties = { position: 'absolute', left: 40, top: 760 };
  return (
    <AbsoluteFill style={{ background: '#080418' }}>
      <Spot id="trisha" uid="shook" />
      <div style={at}><MovieCat id="meng" size={1000} pose={t >= on + 5 ? 'wave' : 'sit'} mouth={t >= on ? 'laugh' : 'smile'} /></div>
      {lit ? null : (
        <>
          <AbsoluteFill style={{ background: '#080418', opacity: 0.96 }} />
          <div style={at}><MovieCat id="meng" size={1000} onlyEyes={open} gaze={[look, 0]} /></div>
        </>
      )}
      <div style={{ position: 'absolute', left: 50, right: 50, top: TOP, textAlign: 'center' }}>
        <Big at={-6} out={on - 5} size={122} gap={1.6}>What if your data teacher…</Big>
        <Big at={26} out={on - 5} size={176} color={C.pink} style={{ marginTop: 14 }}>was a cat?</Big>
        <Big at={on + 3} size={230} edge={C.ink}>Meow!</Big>
      </div>
    </AbsoluteFill>
  );
}

// ---------- 2. the name ----------
function Title() {
  const t = useT();
  const k = 0.665;
  return (
    <AbsoluteFill>
      <TallSky />
      <div style={{ position: 'absolute', left: W / 2 - 960 * k, top: 210, width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: '0 0' }}>
        {/* the cats land a little earlier than in the long trailer */}
        <Sequence from={-30} layout="none"><Name /></Sequence>
      </div>
      <Sign at={18} y={850} center size={62}>Learn data analysis with a cat</Sign>
      <div style={{ position: 'absolute', left: 190, top: 1090 + (1 - pop(t, 6)) * 900 }}><MovieCat id="meng" size={700} pose={t > 26 ? 'wave' : 'sit'} mouth="laugh" /></div>
    </AbsoluteFill>
  );
}

// ---------- 3. lessons ----------
function Lessons() {
  const t = useT();
  const right = 68;
  return (
    <AbsoluteFill>
      <Page from="#54409E" to="#1F1642" />
      <Head size={164}>793 lessons</Head>
      <PhoneUp clip="v-lesson" top={560} end={470} w={690} len={102} tilt={-1.6} />
      <Burst at={right} x={540} y={1130} n={14} kind="star" k={1.7} colors={[C.peach, C.pink, C.mint]} />
      <div style={{ position: 'absolute', left: 640, top: 1400 + (1 - pop(t, 10)) * 700 - (t > right && t < right + 34 ? Math.abs(Math.sin((t - right) / 5.4)) * 90 : 0) }}>
        <MovieCat id="meng" size={450} pose={t > right ? 'reach' : 'sit'} eyes={t > right ? 'smile' : 'open'} mouth={t > right ? 'laugh' : 'smile'} gaze={[-5, -5]} />
      </div>
    </AbsoluteFill>
  );
}

// ---------- 4 to 7. the tools ----------
const Tool = ({ words, clip, from, to, cat, start = 0, len, chip, right }: { words: string; clip: string; from: string; to: string; cat: string; start?: number; len: number; chip: string; /** the cat sits on the side where it covers nothing */ right?: boolean }) => {
  const t = useT();
  const happy = t > len * 0.5;
  return (
    <AbsoluteFill>
      <Page from={from} to={to} />
      <Head size={142}>{words}</Head>
      <div style={{ ...under, top: 452 }}><Chip at={8} size={56} bg={C.peach}>{chip}</Chip></div>
      <PhoneUp clip={clip} start={start} w={760} top={594} len={len} tilt={right ? -1.2 : 1.2} />
      <div style={{ position: 'absolute', left: right ? 760 : -30, top: 1560 + (1 - pop(t, 8)) * 700 }}><MovieCat id={cat} size={350} mouth={happy ? 'laugh' : 'smile'} eyes={happy ? 'smile' : 'open'} pose={happy && !right ? 'wave' : 'sit'} gaze={[right ? -5 : 5, -5]} /></div>
    </AbsoluteFill>
  );
};

// ---------- 8. everything she learns ----------
const STAGES = ['Data Foundations', 'Thinking in Data', 'Google Sheets & Excel', 'Statistics', 'SQL', 'Charts & Stories', 'Python', 'Cleaning Data', 'Exploring Data', 'Modern Data Stack', 'Dashboards & BI', 'AI-Assisted Analytics', 'Business Analytics', 'A/B Tests', 'Industry Workflows', 'Industry Packs', 'Real-World Projects', 'Career', 'Advanced Analytics', 'Sheets Lab', 'SQL Lab', 'Python Lab', 'Analyst at Work'];
const TINTS = [C.peach, C.pink, C.mint, C.sky, '#FFFFFF'];
function Topics() {
  const t = useT();
  return (
    <AbsoluteFill>
      <Page from="#54409E" to="#1F1642" />
      <Head size={164}>23 stages</Head>
      <div style={{ position: 'absolute', left: 24, right: 24, top: 480, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '15px 14px' }}>
        {STAGES.map((n, i) => {
          const p = pop(t, 3 + i * 1.7, 13, 190);
          return <span key={n} style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 47, lineHeight: 1.2, background: TINTS[(i * 2) % 5], color: C.ink, borderRadius: 50, padding: '8px 26px 13px', whiteSpace: 'nowrap', transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>{n}</span>;
        })}
      </div>
      <div style={{ position: 'absolute', left: 390, top: 1615 + (1 - pop(t, 6)) * 600 }}><MovieCat id="meng" size={300} pose="reach" eyes="smile" mouth="laugh" /></div>
    </AbsoluteFill>
  );
}
/** what she can come back to later: two phones side by side */
function Study() {
  const t = useT();
  return (
    <AbsoluteFill>
      <Page from="#3A6EA8" to="#141A46" />
      <Head size={138}>Never lose it</Head>
      {([['cheat', 'Cheat sheets', 60, C.sky, -3], ['bugs', 'Bug Book', 560, C.mint, 3]] as const).map(([clip, label, x, color, turn], i) => (
        <div key={clip} style={{ position: 'absolute', left: x, top: track(t, [[-PRE + i * 4, H], [9 + i * 4, 560 + i * 60], [90, 530 + i * 60]]), transform: `rotate(${turn}deg)` }}>
          <Phone clip={clip} w={430} time={0.2 + Math.max(0, t) / 30} />
          <div style={{ position: 'absolute', left: -60, right: -60, bottom: -34, textAlign: 'center' }}><Chip at={10 + i * 5} size={58} bg={color}>{label}</Chip></div>
        </div>
      ))}
    </AbsoluteFill>
  );
}

// ---------- 9. the places ----------
const STOPS: { id: LocationId; name: string; joins: string[] }[] = [
  { id: 'bicutan', name: 'SM Bicutan', joins: ['meng', 'muning'] },
  { id: 'ayalatriangle', name: 'Ayala Triangle', joins: ['panda'] },
  { id: 'moa', name: 'SM Mall of Asia', joins: ['tilapia'] },
  { id: 'museum', name: 'National Museum', joins: ['siopao'] },
  { id: 'lakeshore', name: 'Lakeshore', joins: ['tori', 'motmot'] },
];
function Places() {
  const t = useT();
  const len = A;
  const i = Math.max(0, Math.min(STOPS.length - 1, Math.floor(t / len)));
  const stop = STOPS[i];
  const line = STOPS.slice(0, i + 1).flatMap((s, k) => s.joins.map((id) => ({ id, at: Math.round(k * len) })));
  return (
    <AbsoluteFill style={{ isolation: 'isolate' }}>
      <Spot key={stop.id} id={stop.id} uid={`sp${stop.id}`} x={60 - (t - i * len) * 5} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(24, 12, 60, .62) 0%, rgba(24, 12, 60, 0) 40%)' }} />
      <Sign at={0} y={TOP + 40} center size={72} sub="24 maps. Win the quiz, unlock the cat">Story Mode</Sign>
      <div style={{ ...under, top: 590 }}><Chip key={stop.id} at={Math.round(i * len)} size={66} bg="#FFFFFF">{stop.name}</Chip></div>
      {line.map((c, k) => {
        const p = c.at === 0 ? 1 : pop(t, c.at, 13, 170);
        const row = k >= 4 ? 1 : 0;
        const x = 800 - (k % 4) * 240 + row * 60;
        return <div key={c.id} style={{ position: 'absolute', left: x - 90 - (1 - p) * 700, top: (row ? 1120 : 1370) + (k % 2) * 14, zIndex: row ? 0 : 1 }}><MovieCat id={c.id} size={330} walk flip mouth={k % 3 ? 'smile' : 'laugh'} seed={k * 0.4} rim={rimOf(stop.id)} /></div>;
      })}
    </AbsoluteFill>
  );
}

// ---------- 11. her home ----------
function Home() {
  const t = useT();
  const pan = ramp(t, 10, 74, 0, W + 30, Easing.bezier(0.45, 0, 0.35, 1));
  const treat = ((t + 14) % 41) / 41;
  const k = W / 412;
  return (
    <AbsoluteFill style={{ background: '#1A1238' }}>
      <div style={{ position: 'absolute', left: -pan, top: 0 }}>
        {(['kitchen', 'garden'] as const).map((r, i) => (
          <svg key={r} width={W} height={H} viewBox={`0 -90 412 ${H / k}`} style={{ position: 'absolute', left: i * (W + 30), top: 0, background: r === 'garden' ? '#4A40A0' : '#5B4A9A' }} preserveAspectRatio="xMidYMax slice">
            <RoomScene room={r} id={`sh${r}`} g="normal" time="sunset" decor={PLAIN} flowers={7} />
          </svg>
        ))}
        <div style={{ position: 'absolute', left: 230, top: 1130 }}><MovieCat id="chubbs" size={620} eyes={treat > 0.55 ? 'smile' : 'open'} mouth={treat > 0.4 && treat < 0.56 ? 'wow' : 'smile'} seed={2} /></div>
        {treat < 0.54 ? <div style={{ position: 'absolute', left: 480 - (1 - treat / 0.54) * 300, top: 1330 - Math.sin((treat / 0.54) * Math.PI * 0.86) * 460, transform: `rotate(${treat * 420}deg)` }}><Sticker name="fish" size={150} /></div> : null}
        <div style={{ position: 'absolute', left: W + 30 + 330, top: 1130 }}><MovieCat id="expen" size={620} pose="reach" mouth="laugh" gaze={[-3, -7]} seed={5} /></div>
      </div>
      <Sign at={2} y={TOP + 50} center size={76} sub="Feed her, wash her, tuck her in">A cat to come home to</Sign>
    </AbsoluteFill>
  );
}

// ---------- 12. games ----------
const GAMES: [string, string, number, string][] = [['Laser dot', 'laser', 0.3, C.hot], ['Treat catch', 'catch', 0.6, C.sky], ['Hide and seek', 'hide', 0.4, C.mint], ['Tricks', 'tricks', 0.95, C.peach]];
function Games() {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(120% 80% at 50% 10%, #FF9EC4, #A24FA6 60%, #5B2A86)' }}>
      <Head size={150} edge={C.ink}>Play together</Head>
      {GAMES.map(([label, clip, from, color], i) => {
        const p = pop(t, i * 4, 14, 150);
        return (
          <div key={clip} style={{ position: 'absolute', left: 84 + (i % 2) * 482, top: 480 + Math.floor(i / 2) * 670 + (1 - p) * 1400 }}>
            <Phone clip={clip} w={402} time={from + Math.max(0, t) / 30} screen={1.42} pan={i === 3 ? 90 : 60} />
            <div style={{ position: 'absolute', left: -60, right: -60, bottom: -30, textAlign: 'center' }}><Chip at={i * 4 + 3} size={50} bg={color}>{label}</Chip></div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
}

// ---------- 13. the wardrobe ----------
const WEAR: [Outfit, string, string, string][] = [['bow', 'Bow', '#FF9EC4', '#C2558F'], ['strawberry', 'Strawberry', '#A6F2B8', '#4FA982'], ['frog', 'Frog', '#FFD3A0', '#D98A4E'], ['party', 'Party hat', '#A6E0FF', '#4E86C8'], ['scarf', 'Scarf', '#C9B2F0', '#7A58C0'], ['flowers', 'Flowers', '#FFB8D6', '#D2609E'], ['headphones', 'Headset', '#B8F0E0', '#48A79A'], ['crown', 'Crown', '#FFE08A', '#D79A3C']];
function Dress() {
  const t = useT();
  const n = Math.max(0, Math.min(7, Math.floor(t / (S / 2))));
  const hit = 1 - pop(t - Math.round(n * (S / 2)), 0, 9, 260);
  const [wear, name, a, b] = WEAR[n];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(90% 60% at 50% 60%, ${a}, ${b})` }}>
      <svg width={W} height={H} viewBox="-540 -1150 1080 1920" style={{ position: 'absolute' }}>
        <g fill="#FFFFFF" opacity={0.2} transform={`rotate(${t * 0.9})`}>{Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 0 L-190 -1900 L190 -1900Z" transform={`rotate(${i * 30})`} />)}</g>
      </svg>
      <Head size={148} edge={C.ink}>Dress her up</Head>
      <div style={{ position: 'absolute', left: 60, top: 600, transform: `scale(${1 + hit * 0.12}, ${1 - hit * 0.12})`, transformOrigin: '50% 95%' }}><MovieCat id="meng" size={960} wear={wear} pose={n === 7 ? 'reach' : n % 2 ? 'wave' : 'sit'} eyes={n % 3 === 2 || n === 7 ? 'smile' : 'open'} mouth={n % 2 || n === 7 ? 'laugh' : 'smile'} seed={n} /></div>
      <div style={{ ...under, top: 1580 - 80 }}><span style={{ display: 'inline-block', transform: `rotate(-3deg) scale(${1 + hit * 0.2})`, fontFamily: HEAD, fontWeight: 900, fontSize: 96, background: C.bg, color: C.text, borderRadius: 60, padding: '10px 54px 20px' }}>{name}</span></div>
    </AbsoluteFill>
  );
}

// ---------- 14. the Open World ----------
function World() {
  const t = useT();
  const half = 80;
  return (
    <AbsoluteFill>
      <Page from="#7A4FB6" to="#2B1758" />
      <div style={{ position: 'absolute', left: 40, right: 40, top: TOP, textAlign: 'center' }}>
        <Big at={1} out={half} size={114}>They all live here</Big>
        {t >= half + 7 ? <Big at={half + 7} size={150} color={C.peach}>Dance party!</Big> : null}
      </div>
      <PhoneUp clip="v-world" start={0.6} w={800} top={600} len={164} />
    </AbsoluteFill>
  );
}

// ---------- 15. seven looks ----------
const LOOKS: { g: Style; name: string; a: string; b: string; ink: string }[] = [
  { g: 'normal', name: 'Normal', a: '#F8CCFF', b: '#C77FDD', ink: '#2A1840' },
  { g: 'realistic', name: 'Realistic', a: '#C9B2F0', b: '#7A58C0', ink: '#1B1430' },
  { g: 'mochi', name: 'Mochi', a: '#FFC6DA', b: '#E57DA6', ink: '#4A1330' },
  { g: 'pixel', name: 'Pixel', a: '#A8EFD2', b: '#45A98C', ink: '#0E3226' },
  { g: 'origami', name: 'Origami', a: '#B9CCFA', b: '#5F7FD6', ink: '#131D4A' },
  { g: 'storybook', name: 'Storybook', a: '#F8E3BC', b: '#D9A863', ink: '#3A2212' },
  { g: 'classic', name: 'Classic', a: '#FFE3A8', b: '#F0A95C', ink: '#3E1E08' },
];
function Looks() {
  const t = useT();
  const step = S * 1.5;
  const all = Math.round(step * 7);
  if (t >= all) return <Everyone from={all} />;
  const i = Math.max(0, Math.min(6, Math.floor(t / step)));
  const at = Math.round(i * step);
  const X = LOOKS[i];
  const hit = 1 - pop(t - at, 0, 11, 220);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(110% 70% at 50% 45%, ${X.a}, ${X.b})` }}>
      <div style={{ ...under, top: TOP - 6 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 60, color: X.ink, opacity: 0.85 }}>{i + 1} of 7 looks</div>
        <Big key={X.g} at={at} size={176} color={X.ink}>{X.name}</Big>
      </div>
      <div style={{ position: 'absolute', left: 392, top: 640, transform: `translateX(${hit * 160}px) rotate(${3 + hit * 4}deg)` }}><Phone clip={`v-home-${X.g}`} w={560} time={Math.max(0, t - at) / 30} /></div>
      <div style={{ position: 'absolute', left: -20, top: 940, transform: `scale(${1 + hit * 0.14}, ${1 - hit * 0.14})`, transformOrigin: '50% 95%' }}><StyleCat g={X.g} id="meng" size={700} seed={i} /></div>
    </AbsoluteFill>
  );
}
function Everyone({ from }: { from: number }) {
  const t = useT() - from;
  const order: Style[] = ['normal', 'mochi', 'pixel', 'origami', 'storybook', 'realistic', 'classic'];
  return (
    <AbsoluteFill>
      <Page from="#7A4FB6" to="#2B1758" />
      <div style={{ ...under, top: TOP }}><Big at={from} size={112}>30 cats, all yours</Big></div>
      {CATS.map((c, i) => {
        const p = pop(t, (i % 5) + Math.floor(i / 5) * 1.6, 12, 190);
        return <div key={c.id} style={{ position: 'absolute', left: 32 + (i % 5) * 204, top: 610 + Math.floor(i / 5) * 200 + (1 - p) * 240, opacity: Math.min(1, p * 2) }}><StyleCat g={order[(i + Math.floor(i / 5)) % 7]} id={c.id} size={200} seed={i} /></div>;
      })}
    </AbsoluteFill>
  );
}

// ---------- 16. good bye ----------
function Outro() {
  const t = useT();
  const k = 0.665;
  const p = pop(t, 10, 12, 150);
  return (
    <AbsoluteFill>
      <TallSky time="night" />
      <div style={{ position: 'absolute', left: W / 2 - 960 * k, top: 190, width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: '0 0' }}><Name asleep /></div>
      <div style={{ ...under, top: 800 }}>
        <div style={{ display: 'inline-block', background: 'linear-gradient(180deg, #FBD6FF, #EDB0F7 55%, #E39BEF)', borderRadius: 90, padding: '18px 70px 28px', fontFamily: HEAD, fontWeight: 900, fontSize: 96, color: C.ink, boxShadow: '0 14px 0 #9A5AB4', transform: `scale(${p})` }}>Free for Android</div>
        <Big at={20} size={76} edge={C.ink} style={{ marginTop: 56, lineHeight: 1.24 }}>No account. No ads. Works offline.</Big>
        <div style={{ marginTop: 38, display: 'inline-block', opacity: ramp(t, 38, 48), background: C.night, borderRadius: 44, padding: '12px 38px 18px', fontFamily: BODY, fontWeight: 700, fontSize: 50, color: C.pink }}>ian-nwb.github.io/Nekonalysis</div>
      </div>
      {['chubbs', 'orangina', 'tori'].map((id, i) => <div key={id} style={{ position: 'absolute', left: [-30, 340, 690][i], top: 1500 + (1 - pop(t, 24 + i * 5)) * 600 }}><MovieCat id={id} size={i === 0 ? 430 : 390} pose={i === 2 ? 'wave' : 'sit'} mouth={i ? 'laugh' : 'smile'} eyes={i === 1 ? 'smile' : 'open'} seed={i} /></div>)}
    </AbsoluteFill>
  );
}

// ---------- the timeline ----------
const LIGHT = 76;
type Scene = { name: string; len: number; wipe?: boolean; draw: () => React.ReactNode };
const LIST: Scene[] = [
  { name: 'hook', len: LIGHT + S, draw: () => <Hook /> },
  { name: 'title', len: S * 4, wipe: true, draw: () => <Title /> },
  { name: 'lessons', len: S * 5, wipe: true, draw: () => <Lessons /> },
  { name: 'topics', len: S * 4, draw: () => <Topics /> },
  { name: 'sheet', len: S * 4, draw: () => <Tool words="Real formulas" clip="v-sheet" from="#2F7A6C" to="#123A3A" cat="lori" len={S * 4} chip="A real sheet to play in" /> },
  { name: 'sql', len: S * 5, draw: () => <Tool words="Real SQL" clip="v-sql" from="#3B4CA8" to="#1B1546" cat="tuxedo" right start={0.35} len={S * 5} chip="Practice with no setup" /> },
  { name: 'python', len: S * 5, draw: () => <Tool words="Real Python" clip="v-python" from="#8C4F9E" to="#341440" cat="muning" right len={S * 5} chip="With pandas, offline" /> },
  { name: 'chart', len: S * 4, draw: () => <Tool words="Read charts" clip="chart" start={0.2} from="#A8683A" to="#3E1A34" cat="orangina" len={S * 4} chip="Lessons mixed with games" right /> },
  { name: 'study', len: S * 4, draw: () => <Study /> },
  { name: 'voice', len: S * 4, draw: () => <Tool words="Ten cat voices" clip="v-voice" from="#B0567E" to="#3C1436" cat="motmot" right start={0.45} len={S * 4} chip="They read lessons to you" /> },
  { name: 'places', len: A * 5, wipe: true, draw: () => <Places /> },
  { name: 'home', len: S * 4, wipe: true, draw: () => <Home /> },
  { name: 'games', len: S * 4, draw: () => <Games /> },
  { name: 'dress', len: S * 4, draw: () => <Dress /> },
  { name: 'world', len: S * 6, draw: () => <World /> },
  { name: 'looks', len: S * 13, draw: () => <Looks /> },
  { name: 'outro', len: 155, wipe: true, draw: () => <Outro /> },
];
let sum = 0;
export const STORY_SCENES = LIST.map((s) => {
  const from = Math.round(sum);
  sum += s.len;
  return { ...s, from };
});
export const STORY_LENGTH = Math.round(sum);
const at = (name: string) => STORY_SCENES.find((s) => s.name === name)!.from;

const FILES: Record<string, string> = { adventure, cozy, party, sunny, boing, complete, correct, levelup, meow, tap };
const file = (n: string) => FILES[n] ?? staticFile(`sound/${n}.wav`);
const MUSIC: [string, number, number, number][] = [
  ['cozy', 0, LIGHT - 8, 0.8],
  ['sunny', LIGHT, at('places') - LIGHT, 0.86],
  ['adventure', at('places'), at('home') - at('places'), 0.76],
  ['party', at('home'), STORY_LENGTH - at('home'), 0.9],
];
const FX: [string, number, number][] = [
  ['switch', LIGHT - 1, 1], ['meow', LIGHT + 4, 1],
  ...[4, 16, 29, 45].map((f): [string, number, number] => ['boing', at('title') + f, 0.4]), ['boing', at('title') + 63, 0.7],
  ...[12, 26, 41, 55].map((f): [string, number, number] => ['tap', at('lessons') + f, 0.8]), ['correct', at('lessons') + 67, 0.9],
  ['tap', at('sheet') + 25, 0.8], ['correct', at('sheet') + 31, 0.6],
  ['tap', at('sql') + 31, 0.8], ['complete', at('sql') + 62, 0.5],
  ['tap', at('python') + 58, 0.8], ['complete', at('python') + 63, 0.5],
  ['tap', at('voice') + 9, 0.8], ['tap', at('voice') + 48, 0.8], ['tap', at('voice') + 75, 0.8],
  ...[18, 36, 54, 72].map((f): [string, number, number] => ['meow', at('places') + f, 0.3]),
  ...[3, 10, 17, 24, 30, 37].map((f): [string, number, number] => ['tap', at('topics') + f, 0.6]),
  ...[0, 1, 2, 3, 4, 5, 6].map((i): [string, number, number] => ['tap', Math.round(at('dress') + (i * S) / 2), 0.6]), ['levelup', Math.round(at('dress') + S * 3.5), 0.6],
  ['boing', at('world') + 18, 0.6], ['levelup', at('world') + 88, 0.5],
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i): [string, number, number] => ['boing', Math.round(at('looks') + i * S * 1.5), 0.35]),
  ['complete', at('outro') + 11, 0.6], ['meow', at('outro') + 34, 0.5],
  ...STORY_SCENES.filter((s) => s.wipe).map((s): [string, number, number] => ['whoosh', s.from - 9, 0.5]),
];

export function Story() {
  return (
    <AbsoluteFill style={{ background: '#080418' }}>
      <Fonts>
        {STORY_SCENES.map((s, i) => {
          const next = STORY_SCENES[i + 1];
          const end = next ? next.from + (next.wipe ? PRE : 0) : STORY_LENGTH;
          return s.wipe ? (
            <Sequence key={s.name} name={s.name} from={s.from - PRE} durationInFrames={end - s.from + PRE}><Wipe>{s.draw()}</Wipe></Sequence>
          ) : (
            <Sequence key={s.name} name={s.name} from={s.from} durationInFrames={end - s.from}><Sequence from={-PRE}>{s.draw()}</Sequence></Sequence>
          );
        })}
      </Fonts>
      {MUSIC.map(([name, from, len, loud]) => (
        <Sequence key={name} from={Math.round(from)} durationInFrames={Math.round(len) + (name === 'party' ? 0 : 10)}>
          <Audio loop src={file(name)} volume={(f) => loud * interpolate(f, name === 'party' ? [0, 3, len - 40, len - 1] : [0, 3, len - 4, len + 9], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} />
        </Sequence>
      ))}
      {FX.map(([name, from, loud], i) => (
        <Sequence key={i} from={from} durationInFrames={90}><Audio src={file(name)} volume={loud} /></Sequence>
      ))}
    </AbsoluteFill>
  );
}
