import React from 'react';
import { AbsoluteFill, Easing } from 'remotion';
import type { Eyes, Mouth, Outfit } from '../../src/art/Cat';
import type { PoseName } from '../../src/art/poses';
import { MovieCat } from './MovieCat';
import { BigSky, Name } from './scenesA';
import { STYLES, StyleCat } from './StyleCat';
import { Big, BODY, C, Chip, HEAD, Paws, Phone, pop, ramp, Sign, track, useT } from './kit';

// The last part: the whole family, the seven looks, the numbers and good night.

// ---------- the family photo ----------
type Guest = { id: string; pose?: PoseName; eyes?: Eyes; mouth?: Mouth; wear?: Outfit; size?: number };
const BACK: Guest[] = [{ id: 'renji' }, { id: 'dost', eyes: 'half' }, { id: 'whitey' }, { id: 'expen' }, { id: 'secret' }, { id: 'secret2' }, { id: 'secret3' }, { id: 'bella' }, { id: 'yellow' }, { id: 'intra' }, { id: 'pastilan' }];
const MIDDLE: Guest[] = [{ id: 'lori' }, { id: 'muning' }, { id: 'tilapia' }, { id: 'sushi' }, { id: 'dyno' }, { id: 'lily', eyes: 'half' }, { id: 'daro' }, { id: 'bridge' }, { id: 'scout' }, { id: 'mendiola' }, { id: 'siopao', mouth: 'laugh' }];
const FRONT: Guest[] = [{ id: 'panda' }, { id: 'tuxedo' }, { id: 'motmot' }, { id: 'meng', pose: 'wave', mouth: 'laugh', size: 330 }, { id: 'tori' }, { id: 'orangina', mouth: 'laugh' }, { id: 'chubbs', size: 330, eyes: 'half', mouth: 'flat' }, { id: 'marble' }];
const ROWS = [
  { cats: BACK, y: 508, size: 226, spread: 164, from: 6, step: 6.4 },
  { cats: MIDDLE, y: 762, size: 250, spread: 168, from: 24, step: 6.4 },
  { cats: FRONT, y: 1052, size: 282, spread: 232, from: 46, step: 7 },
];
/** a secret cat stays a shape with a question mark */
const Secret = ({ size, seed }: { size: number; seed: number }) => (
  <div style={{ position: 'relative', width: size, height: size }}>
    <div style={{ filter: 'brightness(0) opacity(.86)' }}><MovieCat id="dost" size={size} seed={seed} shadow={false} /></div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: size * 0.16, textAlign: 'center', fontFamily: HEAD, fontWeight: 900, fontSize: size * 0.4, color: C.peach }}>?</div>
  </div>
);
const Row = ({ cats, y, size, spread, from, step, snap }: { cats: Guest[]; y: number; size: number; spread: number; from: number; step: number; snap: number }) => {
  const t = useT();
  return (
    <>
      {cats.map((c, i) => {
        const at = from + i * step;
        const p = pop(t, at, 11, 190);
        if (t < at) return null;
        const s = c.size ?? size;
        const x = 960 + (i - (cats.length - 1) / 2) * spread;
        const ready = t >= snap - 14;
        return (
          <div key={c.id} style={{ position: 'absolute', left: x - s / 2, top: y - s + (1 - p) * 260, transform: `scale(${1 + (1 - p) * 0.12}, ${0.8 + 0.2 * p})`, transformOrigin: '50% 95%' }}>
            {c.id.startsWith('secret') ? (
              <Secret size={s} seed={i} />
            ) : (
              <MovieCat id={c.id} size={s} seed={i * 3 + y} pose={c.pose ?? 'sit'} eyes={ready && c.id === 'motmot' ? 'sleep' : ready && !c.eyes && i % 2 ? 'smile' : c.eyes ?? 'open'} mouth={ready && !c.mouth ? (i % 3 ? 'smile' : 'laugh') : c.mouth ?? 'smile'} still={t >= snap && t < snap + 60} />
            )}
          </div>
        );
      })}
    </>
  );
};
export function Family({ beat }: { beat: number }) {
  const t = useT();
  const snap = Math.round(beat * 8);
  const flash = t < snap ? 0 : ramp(t, snap, snap + 14, 1, 0);
  // after the flash the picture shrinks into a photo on the table
  const p = pop(t, snap + 9, 15, 90);
  const shot = t >= snap + 9;
  const k = shot ? 1 - 0.3 * p : 1;
  const count = ROWS.reduce((n, r) => n + r.cats.filter((_, i) => t >= r.from + i * r.step).length, 0);
  return (
    <AbsoluteFill>
      <Paws from="#7A4FB6" to="#2B1758" />
      <div style={{ position: 'absolute', left: 960 - 960 * k - 26 * p, top: 540 - 540 * k - 56 * p, width: 1920 * k + 52 * p, height: 1080 * k + 176 * p, background: '#FFFDF8', borderRadius: 26 * p, transform: `rotate(${-2.4 * p}deg)`, boxShadow: shot ? '0 40px 100px rgba(10, 4, 30, .6)' : undefined }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translateY(${-30 * p}px) rotate(${-2.4 * p}deg) scale(${k})` }}>
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 26 * p }}>
          <BigSky />
          <div style={{ position: 'absolute', left: -200, right: -200, top: 700, height: 500, background: 'linear-gradient(180deg, #8E5AB8, #5A3688)', borderRadius: '50% 50% 0 0 / 14% 14% 0 0' }} />
          {[[492, 1840], [742, 1880]].map(([y, w]) => (
            <div key={y} style={{ position: 'absolute', left: 960 - w / 2, top: y, width: w, height: 260, borderRadius: 24, background: 'linear-gradient(180deg, #F7D9FF 0, #F7D9FF 16px, #A06AC4 16px, #7C4AA6 100%)', transform: `translateY(${(1 - pop(t, 0, 16, 120)) * 700}px)` }} />
          ))}
          {ROWS.map((r) => <Row key={r.y} {...r} snap={snap} />)}
        </div>
      </div>
      {shot ? (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 892, textAlign: 'center', transform: `rotate(-2.4deg)`, fontFamily: HEAD, fontWeight: 900, fontSize: 104, color: C.ink, opacity: Math.min(1, ramp(t, snap + 16, snap + 24)) }}>30 cats. 3 are a secret.</div>
      ) : (
        <Sign at={4} y={56} center size={92}><span style={{ display: 'inline-block', minWidth: 118, textAlign: 'right', color: C.peach }}>{count}</span> cats to meet</Sign>
      )}
      {flash > 0 ? <AbsoluteFill style={{ background: '#FFFFFF', opacity: flash }} /> : null}
    </AbsoluteFill>
  );
}

// ---------- seven looks, dark or light ----------
/** one look on every beat, then all seven side by side, then the lights go on */
export function Looks({ beat }: { beat: number }) {
  const t = useT();
  const all = Math.round(beat * 7);
  const flip = Math.round(beat * 9.5);
  if (t >= all) {
    const day = t >= flip;
    const hit = day ? 1 - pop(t, flip, 9, 220) : 0;
    return (
      <AbsoluteFill>
        <Paws from={day ? '#FFFFFF' : '#5A3A9E'} to={day ? '#F3CDEB' : '#1F1642'} paw={day ? '#A45CB8' : '#FFFFFF'} k={day ? 0.16 : 0.07} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 62, textAlign: 'center' }}>
          <Big key={day ? 'd' : 'n'} at={day ? flip : all} size={150} color={day ? C.ink : undefined} edge={day ? '#FFFFFF' : undefined}>{day ? 'Dark or light' : 'Seven looks'}</Big>
        </div>
        {STYLES.map((X, i) => {
          const p = pop(t, all + i * 2, 14, 170);
          return (
            <div key={X.g} style={{ position: 'absolute', left: 24 + i * 269, top: 330 + (i % 2) * 34 + (1 - p) * 900, transform: `scale(${1 - hit * 0.06})` }}>
              <Phone clip={`v-${day ? 'day' : 'home'}-${X.g}`} w={242} time={0.9} />
              <div style={{ position: 'absolute', left: -30, right: -30, bottom: -44, textAlign: 'center' }}><Chip at={all + i * 2 + 2} size={42} bg={X.a}>{X.name}</Chip></div>
            </div>
          );
        })}
      </AbsoluteFill>
    );
  }
  const i = Math.max(0, Math.min(6, Math.floor(t / beat)));
  const at = Math.round(i * beat);
  const X = STYLES[i];
  const hit = 1 - pop(t - at, 0, 11, 220);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(90% 100% at 40% 45%, ${X.a}, ${X.b})` }}>
      <div style={{ position: 'absolute', left: 110, top: 76 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 64, color: X.ink, opacity: 0.85 }}>{i + 1} of 7 looks</div>
        <Big key={X.g} at={at} size={180} color={X.ink} edge="transparent">{X.name}</Big>
      </div>
      <div style={{ position: 'absolute', left: 1290, top: 36, transform: `translateX(${hit * 160}px) rotate(${2.4 + hit * 4}deg)` }}><Phone clip={`v-home-${X.g}`} w={470} time={Math.max(0, t - at) / 30} /></div>
      {[['siopao', 60, 560], ['meng', 400, 660], ['motmot', 815, 540]].map(([id, x, size], k) => (
        <div key={id} style={{ position: 'absolute', left: (x as number) - (k === 2 ? 60 : 0), top: 1050 - (size as number), zIndex: k === 1 ? 1 : 0, transform: `scale(${1 + hit * 0.12}, ${1 - hit * 0.12})`, transformOrigin: '50% 95%' }}><StyleCat g={X.g} id={id as string} size={size as number} pose={k === 1 ? 'wave' : 'sit'} mouth={k === 2 ? 'smile' : 'laugh'} seed={i + k} /></div>
      ))}
    </AbsoluteFill>
  );
}

// ---------- the numbers ----------
const FACTS: { n: string; words: string; a: string; b: string; ink: string; cat: string; pose: PoseName; mouth: Mouth; wear?: Outfit; size?: number }[] = [
  { n: '809', words: 'lessons', a: '#F8CCFF', b: '#D98BEA', ink: C.ink, cat: 'lori', pose: 'wave', mouth: 'laugh' },
  { n: '417', words: 'SQL challenges', a: '#A6F2B8', b: '#5FBE86', ink: '#0E3222', cat: 'tuxedo', pose: 'reach', mouth: 'laugh', size: 540 },
  { n: '45', words: 'badges', a: '#FFE08A', b: '#F2A94E', ink: '#3E1E08', cat: 'expen', pose: 'wave', mouth: 'laugh', wear: 'crown' },
  { n: '0', words: 'ads', a: '#4A3A92', b: '#1B1240', ink: C.text, cat: 'chubbs', pose: 'sit', mouth: 'flat' },
];
export function Numbers({ beat }: { beat: number }) {
  const t = useT();
  const i = Math.max(0, Math.min(3, Math.floor(t / beat)));
  const F = FACTS[i];
  const d = t - Math.round(i * beat);
  const p = pop(d, 0, 10, 240);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(90% 100% at 40% 40%, ${F.a}, ${F.b})` }}>
      <div style={{ position: 'absolute', left: 130, top: 90, transform: `scale(${1.5 - 0.5 * p})`, transformOrigin: '0% 50%' }}>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 560, lineHeight: 1.05, letterSpacing: -12, color: F.ink }}>{F.n}</div>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: F.words.length > 10 ? 148 : 176, lineHeight: 1, marginTop: -30, color: F.ink }}>{F.words}</div>
      </div>
      <div style={{ position: 'absolute', left: 1890 - (F.size ?? 720), top: 1050 - (F.size ?? 720) + (1 - p) * 300 }}>
        <MovieCat id={F.cat} size={F.size ?? 720} pose={F.pose} mouth={F.mouth} eyes={i === 3 ? 'half' : i === 1 ? 'smile' : 'open'} wear={F.wear} seed={i} />
      </div>
    </AbsoluteFill>
  );
}

// ---------- good night ----------
export function Outro() {
  const t = useT();
  const off = 168;
  const dark = t >= off && !(t >= off + 2 && t < off + 4);
  const d = t - off;
  const open = d < 0 ? 1 : (d >= 14 && d < 17) || (d >= 40 && d < 43) ? 0.08 : ramp(d, 52, 66, 1, 0);
  const look = track(d, [[20, 0], [25, -7], [30, -7], [36, 7], [41, 7], [47, 0]]);
  const p = pop(t, 14, 12, 150);
  return (
    <AbsoluteFill style={{ background: '#080418' }}>
      <BigSky time="night" />
      <div style={{ position: 'absolute', inset: 0, transform: 'translateY(-236px) scale(.88)', transformOrigin: '50% 60%' }}><Name asleep /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 528, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', background: 'linear-gradient(180deg, #FBD6FF, #EDB0F7 55%, #E39BEF)', borderRadius: 90, padding: '20px 84px 30px', fontFamily: HEAD, fontWeight: 900, fontSize: 112, color: C.ink, boxShadow: '0 16px 0 #9A5AB4, 0 40px 90px rgba(10, 4, 30, .5)', transform: `scale(${0.5 + 0.5 * p}) translateY(${(1 - p) * 90}px)`, opacity: Math.min(1, p * 2) }}>Free for Android</div>
        <Big at={26} size={82} edge={C.ink} style={{ marginTop: 48 }}>No account. No ads. Works offline.</Big>
        <div style={{ marginTop: 34, display: 'inline-block', opacity: ramp(t, 44, 54), background: C.night, borderRadius: 50, padding: '14px 46px 20px', fontFamily: BODY, fontWeight: 700, fontSize: 62, color: C.pink }}>ian-nwb.github.io/Nekonalysis</div>
      </div>
      {dark ? (
        <>
          <AbsoluteFill style={{ background: '#080418' }} />
          <div style={{ position: 'absolute', left: 560, top: 180 }}><MovieCat id="meng" size={800} onlyEyes={open} gaze={[look, 0]} /></div>
        </>
      ) : null}
    </AbsoluteFill>
  );
}
