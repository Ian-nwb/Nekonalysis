import React from 'react';
import { AbsoluteFill, Easing } from 'remotion';
import type { Outfit } from '../../src/art/Cat';
import { Yarn } from '../../src/art/bits';
import { PLAIN, RoomId, RoomScene, TubFront } from '../../src/art/Rooms';
import { Sticker } from '../../src/art/Sticker';
import { MovieCat, MovieCatProps } from './MovieCat';
import { Big, Burst, C, Chip, HEAD, Paws, Phone, pop, ramp, Sign, track, useT } from './kit';

// The third part: her home, the games and the wardrobe.

const K = 1.93; // pixels for every unit of a room
const TOP = 80;
const RW = 412 * K;
const WALL = 24;
const at = (room: number, x: number) => room * (RW + WALL) + x * K;
const fy = (y: number) => (y - TOP) * K;
/** a cat standing on a spot of a room, in the room's own units */
const RoomCat = ({ room, x, y, ...p }: MovieCatProps & { room: number; x: number; y: number }) => {
  const s = p.size ?? 300;
  return (
    <div style={{ position: 'absolute', left: at(room, x) - s / 2, top: fy(y) - s * 0.952 }}>
      <MovieCat {...p} size={s} />
    </div>
  );
};
const ROOMS: RoomId[] = ['living', 'kitchen', 'bedroom', 'bath', 'garden'];
const Butterfly = ({ x, y, f }: { x: number; y: number; f: number }) => {
  const w = 0.35 + Math.abs(Math.sin(f / 2.6)) * 0.65;
  return (
    <svg width={120} height={100} viewBox="-60 -50 120 100" style={{ position: 'absolute', left: x - 60, top: y - 50, transform: `rotate(${Math.sin(f / 9) * 14}deg)` }}>
      {[-1, 1].map((s) => (
        <g key={s} transform={`scale(${s * w} 1)`}>
          <path d="M2 -2 C14 -44 54 -42 50 -14 C48 2 22 6 2 2Z" fill="#FFB3CF" stroke="#8E3F78" strokeWidth={3.4} />
          <path d="M2 2 C22 4 42 14 34 30 C26 42 6 26 2 6Z" fill="#FFE08A" stroke="#8E3F78" strokeWidth={3.4} />
        </g>
      ))}
      <path d="M0 -12 V18" stroke="#5B2E66" strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};
/** the whole house in one long walk, with a friend busy in every room */
export function Home() {
  const t = useT();
  const pan = ramp(t, 4, 158, 0, ROOMS.length * RW + (ROOMS.length - 1) * WALL - 1920, Easing.bezier(0.3, 0.05, 0.7, 0.95));
  const chew = Math.floor(t / 5) % 2;
  const treat = ((t + 20) % 41) / 41;
  return (
    <AbsoluteFill style={{ background: '#1A1238' }}>
      <div style={{ position: 'absolute', left: -pan, top: 0, width: 4200, height: 1080 }}>
        {ROOMS.map((r, i) => (
          <svg key={r} width={RW} height={1080} viewBox={`0 ${TOP} 412 ${1080 / K}`} style={{ position: 'absolute', left: at(i, 0), top: 0 }}>
            <RoomScene room={r} id={`home${r}`} g="normal" time="sunset" decor={PLAIN} flowers={7} />
          </svg>
        ))}
        {ROOMS.slice(1).map((r, i) => (
          <div key={r} style={{ position: 'absolute', left: at(i + 1, 0) - WALL, top: 0, width: WALL, height: 1080, background: 'linear-gradient(90deg, #1A1238, #4A3A92 45%, #1A1238)' }} />
        ))}
        {/* living room: Orangina and the yarn */}
        <RoomCat id="orangina" room={0} x={250} y={548} size={330} pose="belly" mouth="laugh" eyes="smile" seed={1} />
        <svg width={260} height={200} style={{ position: 'absolute', left: at(0, 92) + Math.sin(t / 9) * 46, top: fy(488), overflow: 'visible' }}>
          <g transform={`rotate(${Math.sin(t / 9) * 120} 60 60)`}><Yarn g="normal" x={60} y={60} r={42} tail={false} /></g>
        </svg>
        {/* kitchen: Chubbs and the fish */}
        <RoomCat id="chubbs" room={1} x={206} y={558} size={400} eyes={treat > 0.55 ? 'smile' : 'open'} mouth={treat > 0.4 && treat < 0.56 ? 'wow' : chew && treat > 0.55 ? 'flat' : 'smile'} seed={2} />
        {treat < 0.54 ? (
          <div style={{ position: 'absolute', left: at(1, 206) - 62 - (1 - treat / 0.54) * 170, top: fy(486) - 62 - Math.sin((treat / 0.54) * Math.PI * 0.86) * 330, transform: `rotate(${treat * 420}deg)` }}><Sticker name="fish" size={124} /></div>
        ) : null}
        {/* bedroom: Motmot sleeps */}
        <RoomCat id="motmot" room={2} x={206} y={446} size={330} pose="curl" eyes="sleep" shadow={false} seed={3} />
        {[0, 1, 2].map((i) => {
          const q = ((t + i * 24) % 72) / 72;
          return <div key={i} style={{ position: 'absolute', left: at(2, 268) + q * 80 + Math.sin(q * 9) * 10, top: fy(372) - q * 210, fontFamily: HEAD, fontWeight: 900, fontSize: 56 + q * 54, color: '#FFFFFF', WebkitTextStroke: '10px #3A2C80', paintOrder: 'stroke fill', opacity: Math.min(1, q * 6) * (1 - q) * 1.6 }}>z</div>;
        })}
        {/* bathroom: Tuxedo did not ask for this */}
        <RoomCat id="tuxedo" room={3} x={196} y={552} size={360} eyes="grumpy" mouth="flat" shadow={false} seed={4} />
        <svg width={RW} height={1080} viewBox={`0 ${TOP} 412 ${1080 / K}`} style={{ position: 'absolute', left: at(3, 0), top: 0 }}>
          <TubFront g="normal" water foam={1} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const q = ((t * 0.8 + i * 23) % 100) / 100;
            return <circle key={i} cx={90 + i * 48 + Math.sin(q * 8 + i) * 12} cy={450 - q * 230} r={8 + (i % 3) * 5} fill="#FFFFFF" opacity={(1 - q) * 0.75} />;
          })}
        </svg>
        {/* garden: Expen and a butterfly */}
        <RoomCat id="expen" room={4} x={262} y={566} size={400} pose="reach" mouth="laugh" gaze={[-3, -7]} seed={5} />
        <Butterfly x={at(4, 176) + Math.sin(t / 10) * 60} y={fy(330) + Math.sin(t / 6) * 34} f={t} />
      </div>
      {/* Meng walks through all of it */}
      <div style={{ position: 'absolute', left: track(t, [[-10, -420], [30, 130], [150, 1010], [175, 1060]]), top: 1080 - 420 * 0.98 }}>
        <MovieCat id="meng" size={420} walk flip mouth="laugh" />
      </div>
      <Sign at={4} out={150} y={96} center size={96}>And a cat to come home to</Sign>
    </AbsoluteFill>
  );
}

// ---------- games ----------
const GAMES: [string, string, (t: number) => number, string][] = [
  ['Laser dot', 'laser', (t) => 0.3 + t * 0.035, C.hot],
  ['Treat catch', 'catch', (t) => 0.62 + t * 0.036, C.sky],
  ['Hide and seek', 'hide', (t) => 0.55 + t * 0.03, C.mint],
  ['Tricks', 'tricks', (t) => 0.95 + t * 0.034, C.peach],
];
export function Games() {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(110% 120% at 50% 10%, #FF9EC4, #A24FA6 62%, #5B2A86)' }}>
      {GAMES.map(([label, clip, time, color], i) => {
        const land = i * 5;
        const p = pop(t, land, 14, 150);
        return (
          <div key={clip} style={{ position: 'absolute', left: 52 + i * 462, top: 190 + (i % 2) * 34 + (1 - p) * 1000 - ramp(t, 0, 82) * 22, transform: `rotate(${[-1.6, 1.2, -1.2, 1.6][i]}deg)` }}>
            <Phone clip={clip} w={404} time={Math.max(0, time(Math.max(0, t)))} />
            <div style={{ position: 'absolute', left: -80, right: -80, top: -128, textAlign: 'center' }}><Chip at={land + 3} size={54} bg={color}>{label}</Chip></div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
}

// ---------- the wardrobe, on the beat ----------
export const WEAR: { wear: Outfit; name: string; cat: string; a: string; b: string }[] = [
  { wear: 'bow', name: 'Bow', cat: 'meng', a: '#FF9EC4', b: '#C2558F' },
  { wear: 'salakot', name: 'Salakot', cat: 'orangina', a: '#A6F2B8', b: '#4FA982' },
  { wear: 'chef', name: 'Chef hat', cat: 'chubbs', a: '#FFD3A0', b: '#D98A4E' },
  { wear: 'shades', name: 'Shades', cat: 'lily', a: '#A6E0FF', b: '#4E86C8' },
  { wear: 'witch', name: 'Wizard', cat: 'bella', a: '#C9B2F0', b: '#7A58C0' },
  { wear: 'bunny', name: 'Bunny', cat: 'whitey', a: '#FFB8D6', b: '#D2609E' },
  { wear: 'cowboy', name: 'Cowboy', cat: 'pastilan', a: '#B8F0E0', b: '#48A79A' },
  { wear: 'crown', name: 'Crown', cat: 'meng', a: '#FFE08A', b: '#D79A3C' },
];
export function Dress({ beat }: { beat: number }) {
  const t = useT();
  const n = Math.max(0, Math.min(WEAR.length - 1, Math.floor(t / (beat / 2))));
  const d = t - Math.round(n * (beat / 2));
  const { wear, name, cat, a, b } = WEAR[n];
  const hit = 1 - pop(d, 0, 9, 260);
  const last = n === WEAR.length - 1;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(80% 90% at 50% 60%, ${a}, ${b})` }}>
      <svg width={1920} height={1080} viewBox="-960 -640 1920 1080" style={{ position: 'absolute' }}>
        <g fill="#FFFFFF" opacity={0.2} transform={`rotate(${t * 0.9})`}>
          {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 0 L-150 -1500 L150 -1500Z" transform={`rotate(${i * 30})`} />)}
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 650, top: 196, transform: `scale(${1 + hit * 0.13}, ${1 - hit * 0.13})`, transformOrigin: '50% 95%' }}>
        <MovieCat id={cat} size={880} wear={wear} pose={last ? 'reach' : n % 2 ? 'wave' : 'sit'} eyes={n % 3 === 2 || last ? 'smile' : 'open'} mouth={n % 2 || last ? 'laugh' : 'smile'} seed={n} />
      </div>
      <div style={{ position: 'absolute', left: 90, top: 110 }}><Big at={0} size={172} edge={C.ink} style={{ lineHeight: 0.98 }}>Dress</Big><Big at={3} size={172} edge={C.ink} style={{ lineHeight: 0.98 }}>them up</Big><div style={{ marginTop: 30 }}><Chip at={6} size={60} bg="#FFFFFF">22 things to wear</Chip></div></div>
      <div style={{ position: 'absolute', right: 96, bottom: 110, transform: `rotate(-4deg) scale(${1 + hit * 0.2})` }}>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 104, background: C.bg, color: C.text, borderRadius: 60, padding: '14px 58px 24px', boxShadow: '0 12px 0 rgba(26, 18, 56, .55)' }}>{name}</div>
      </div>
      {last ? <Burst at={Math.round(n * (beat / 2)) + 1} x={960} y={420} n={14} kind="star" k={1.7} colors={['#FFFFFF', C.hot, C.pink]} /> : null}
    </AbsoluteFill>
  );
}

// ---------- the Open World: one cozy room for everybody ----------
const ROAMERS: { id: string; x0: number; x1: number; y: number; size: number; flip?: boolean; wear?: Outfit }[] = [
  { id: 'renji', x0: 360, x1: 520, y: 500, size: 260, flip: true },
  { id: 'bella', x0: 1120, x1: 980, y: 490, size: 260, wear: 'pearls' },
  { id: 'panda', x0: 1560, x1: 1700, y: 500, size: 260, flip: true },
  { id: 'meng', x0: 60, x1: 270, y: 690, size: 340, flip: true },
  { id: 'orangina', x0: 700, x1: 600, y: 740, size: 330, wear: 'salakot' },
  { id: 'siopao', x0: 800, x1: 920, y: 650, size: 340, flip: true },
  { id: 'tori', x0: 1320, x1: 1220, y: 740, size: 330, wear: 'glasses' },
  { id: 'motmot', x0: 1620, x1: 1500, y: 670, size: 330 },
  { id: 'tuxedo', x0: 1900, x1: 1770, y: 740, size: 330, wear: 'bowtie' },
];
export function OpenWorldScene({ beat }: { beat: number }) {
  const t = useT();
  const cut = Math.round(beat * 4);
  if (t >= cut) return <RoomPhones from={cut} />;
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 120 412 480" preserveAspectRatio="xMidYMax slice" style={{ position: 'absolute', inset: 0 }}>
        <RoomScene room="living" id="owliving" g="normal" time="sunset" decor={PLAIN} flowers={7} />
      </svg>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(24, 12, 60, .48) 0%, rgba(24, 12, 60, 0) 34%)' }} />
      {ROAMERS.map((r, i) => {
        const p = pop(t, i * 2, 12, 160);
        const x = ramp(t, 0, 82, r.x0, r.x1, Easing.inOut(Easing.quad));
        const petted = r.id === 'siopao' && t > 34;
        return (
          <div key={r.id} style={{ position: 'absolute', left: x - r.size / 2, top: r.y + (1 - p) * 260, zIndex: Math.round(r.y) }}>
            <MovieCat id={r.id} size={r.size} walk={!petted} pose={petted ? 'reach' : 'sit'} flip={r.flip} wear={r.wear} eyes={petted ? 'smile' : 'open'} mouth={petted ? 'laugh' : 'smile'} seed={i * 2} />
          </div>
        );
      })}
      <div style={{ position: 'absolute', inset: 0, zIndex: 2000 }}>
        <Sign at={2} y={78} center size={92} sub="Every cat you unlock, in one cozy room">The Open World</Sign>
        <Burst at={36} x={920} y={740} n={10} kind="heart" k={1.3} colors={[C.pink, C.peach, C.hot]} />
      </div>
    </AbsoluteFill>
  );
}
/** the room in the app, at the speed of the app */
const ROOM_CLIPS: [string, string, number, number, string][] = [['Ball game', 'v-toys', 0.2, 5.4, C.peach], ['Robot rides', 'v-world', 1.1, 6.8, C.sky], ['Cat closet', 'v-dress', 0, 2.4, C.mint]];
function RoomPhones({ from }: { from: number }) {
  const t = useT() - from;
  return (
    <AbsoluteFill>
      <Paws from="#7A4FB6" to="#2B1758" />
      {ROOM_CLIPS.map(([label, clip, start, end, color], i) => {
        const p = pop(t, i * 6, 14, 140);
        return (
          <div key={clip} style={{ position: 'absolute', left: 116 + i * 584, top: 196 + (1 - p) * 1000 - ramp(t, 0, 164) * 40, transform: `rotate(${[-2.2, 0, 2.2][i]}deg)` }}>
            <Phone clip={clip} w={488} time={Math.min(end, start + Math.max(0, t - (i === 2 ? 50 : 0)) / 30)} />
            <div style={{ position: 'absolute', left: -60, right: -60, top: -146, textAlign: 'center' }}><Chip at={from + i * 6 + 2} size={78} bg={color}>{label}</Chip></div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
}
