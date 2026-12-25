import React from 'react';
import { AbsoluteFill, continueRender, delayRender, Easing, Freeze, interpolate, OffthreadVideo, spring, staticFile, useCurrentFrame } from 'remotion';
import { heartAt, pawAt, star } from '../../src/art/bits';

// The pieces every scene uses: colors, words, signs, phones and the cat-shaped wipe.

/** the app's own colors (Normal look, dark) */
export const C = { night: '#120B2C', deep: '#1F1642', bg: '#241A4A', card: '#3A2D70', line: '#8C78CC', text: '#FFF8FF', soft: '#F1E8FC', pink: '#F8CCFF', hot: '#FF9EC4', peach: '#FFD3A0', mint: '#A6F2B8', sky: '#A6E0FF', lilac: '#C9B2F0', ink: '#2A1840' };
export const HEAD = 'Nunito, sans-serif';
export const BODY = 'Atkinson, sans-serif';

const FACES: [string, string, string][] = [['Nunito', 'Nunito_900Black.ttf', '900'], ['Nunito', 'Nunito_800ExtraBold.ttf', '800'], ['Atkinson', 'AtkinsonHyperlegible_700Bold.ttf', '700']];
/** waits for the app's fonts, so the first frame already has them */
export function Fonts({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = React.useState(false);
  const [hold] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    Promise.all(FACES.map(async ([name, file, weight]) => (document.fonts as unknown as Set<FontFace>).add(await new FontFace(name, `url(${staticFile(`fonts/${file}`)})`, { weight }).load()))).then(() => setReady(true));
  }, []);
  React.useEffect(() => {
    if (ready) continueRender(hold);
  }, [ready, hold]);
  return ready ? <>{children}</> : null;
}

/** a scene is on stage this many frames before its beat, so the wipe opens on the beat */
export const PRE = 10;
/** frames since the scene's beat */
export const useT = () => useCurrentFrame() - PRE;
export const pop = (t: number, at = 0, damping = 13, stiffness = 170, mass = 0.8) => spring({ frame: t - at, fps: 30, config: { damping, stiffness, mass } });
const soft = Easing.bezier(0.4, 0, 0.2, 1);
export const ramp = (t: number, a: number, b: number, from = 0, to = 1, easing: (x: number) => number = soft) => interpolate(t, [a, b], [from, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });
/** a value that travels through [frame, value] points, soft at every stop */
export const track = (t: number, keys: [number, number][]) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) return ramp(t, keys[i - 1][0], keys[i][0], keys[i - 1][1], keys[i][1]);
  return keys[keys.length - 1][1];
};

/** big words that pop in one after another */
export function Big({ children, at = 0, out = 9999, size = 130, color = C.text, edge, gap = 2.4, style }: { children: string; at?: number; out?: number; size?: number; color?: string; edge?: string; gap?: number; style?: React.CSSProperties }) {
  const t = useT();
  if (t < at || t > out + 7) return null;
  const gone = ramp(t, out, out + 7);
  return (
    <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: size, lineHeight: 1.04, letterSpacing: -size * 0.012, color, opacity: 1 - gone, transform: `translateY(${gone * -50}px)`, ...(edge ? { WebkitTextStroke: `${Math.round(size * 0.15)}px ${edge}`, paintOrder: 'stroke fill' } : null), ...style }}>
      {children.split(' ').map((w, i) => {
        const p = pop(t, at + i * gap);
        return (
          <React.Fragment key={i}>
            {i ? ' ' : null}
            <span style={{ display: 'inline-block', opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * size * 0.6}px) rotate(${(1 - p) * (i % 2 ? 5 : -5)}deg) scale(${0.6 + 0.4 * p})` }}>{w}</span>
          </React.Fragment>
        );
      })}
    </div>
  );
}

/** a dark sign with cat ears: words on top of a picture stay easy to read */
export function Sign({ children, sub, at = 0, out = 9999, size = 88, x, y, center, color = C.text, tilt = 0 }: { children: React.ReactNode; sub?: React.ReactNode; at?: number; out?: number; size?: number; x?: number; y: number; center?: boolean; color?: string; tilt?: number }) {
  const t = useT();
  if (t < at || t > out + 8) return null;
  const p = pop(t, at, 12, 150);
  const gone = ramp(t, out, out + 8);
  const ear = size * 0.62;
  const Ear = ({ side }: { side: 1 | -1 }) => (
    <svg width={ear * 1.5} height={ear * 1.3} viewBox="0 0 60 52" style={{ position: 'absolute', top: -ear * 0.92, [side === 1 ? 'right' : 'left']: size * 0.34, transform: side === 1 ? 'scaleX(-1)' : undefined, overflow: 'visible' }}>
      <path d="M4 60 L9 9 Q10 1 17 5 L58 44 V60Z" fill={C.bg} stroke={C.pink} strokeWidth={5} strokeLinejoin="round" />
      <path d="M15 46 L18 20 L42 46Z" fill={C.hot} stroke={C.hot} strokeWidth={5} strokeLinejoin="round" />
    </svg>
  );
  return (
    <div style={{ position: 'absolute', top: y, ...(center ? { left: 0, right: 0, display: 'flex', justifyContent: 'center' } : { left: x }) }}>
      <div style={{ position: 'relative', opacity: Math.min(1, p * 2) * (1 - gone), transform: `translateY(${(1 - p) * 130 - gone * 60}px) rotate(${tilt + (1 - p) * 4}deg) scale(${0.72 + 0.28 * p})`, transformOrigin: '50% 100%' }}>
        <Ear side={-1} />
        <Ear side={1} />
        <div style={{ position: 'relative', background: C.bg, border: `6px solid ${C.pink}`, borderRadius: size * 0.52, padding: `${size * 0.2}px ${size * 0.55}px ${size * 0.26}px`, boxShadow: '0 12px 0 #1A1238, 0 40px 90px rgba(10, 4, 30, .45)', textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ position: 'absolute', left: size * 0.42, right: size * 0.42, top: -7, height: 9, background: C.bg }} />
          <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: size, lineHeight: 1.12, letterSpacing: -size * 0.012, color }}>{children}</div>
          {sub ? <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: size * 0.52, lineHeight: 1.25, color: C.soft, marginTop: size * 0.04 }}>{sub}</div> : null}
        </div>
      </div>
    </div>
  );
}

/** a small rounded label */
export function Chip({ children, at = 0, size = 56, bg = C.pink, color = C.ink, style }: { children: React.ReactNode; at?: number; size?: number; bg?: string; color?: string; style?: React.CSSProperties }) {
  const p = pop(useT(), at);
  return <div style={{ display: 'inline-block', fontFamily: HEAD, fontWeight: 900, fontSize: size, lineHeight: 1.1, background: bg, color, borderRadius: size, padding: `${size * 0.2}px ${size * 0.52}px ${size * 0.26}px`, whiteSpace: 'nowrap', boxShadow: '0 8px 0 rgba(20, 8, 44, .55)', opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 60}px) scale(${0.6 + 0.4 * p})`, ...style }}>{children}</div>;
}

/** how tall each clip is for every point of width */
const RATIO: Record<string, number> = { battle: 1250 / 393, sheet: 800 / 393, chart: 800 / 393, cheat: 800 / 393 };
/** a phone with the real app in it. `time` gives the second of the clip to show. */
export function Phone({ clip, time, w = 540, pan = 0, style, screen = 852 / 393 }: { clip: string; time: number; w?: number; /** moves the clip up inside the phone */ pan?: number; style?: React.CSSProperties; screen?: number }) {
  const b = Math.round(w * 0.032);
  return (
    <div style={{ width: w + b * 2, height: w * screen + b * 2, borderRadius: w * 0.15, background: '#0B0720', padding: b, boxShadow: `0 0 0 ${Math.max(3, w * 0.008)}px ${C.line}, 0 ${w * 0.1}px ${w * 0.24}px rgba(6, 2, 24, .55)`, ...style }}>
      <div style={{ width: w, height: w * screen, borderRadius: w * 0.118, overflow: 'hidden', position: 'relative', background: C.bg }}>
        <Freeze frame={Math.max(0, Math.round(time * 30))}>
          <OffthreadVideo src={staticFile(`clips/${clip}.mp4`)} muted style={{ position: 'absolute', left: 0, top: -pan, width: w, height: w * (RATIO[clip] ?? 852 / 393) }} />
        </Freeze>
        <div style={{ position: 'absolute', left: '50%', top: w * 0.028, width: w * 0.05, height: w * 0.05, marginLeft: -w * 0.025, borderRadius: '50%', background: '#0B0720' }} />
      </div>
    </div>
  );
}

/** a soft page with little paws drifting over it */
export function Paws({ from = '#45368C', to = C.deep, paw = '#FFFFFF', k = 0.07 }: { from?: string; to?: string; paw?: string; k?: number }) {
  const t = useT();
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <AbsoluteFill style={{ background: `radial-gradient(110% 120% at 50% 18%, ${from}, ${to})` }}>
      <svg width={2240} height={1400} style={{ position: 'absolute', left: -160, top: -160, transform: `translate(${(t * 0.9) % 160}px, ${(t * 0.6) % 150}px)` }}>
        <defs>
          <pattern id={id} width={160} height={150} patternUnits="userSpaceOnUse">
            <g fill={paw} transform="rotate(-14 40 40)">{pawAt(40, 40, 2.3)}</g>
            <g fill={paw} transform="rotate(16 120 112)">{pawAt(120, 112, 2.3)}</g>
          </pattern>
        </defs>
        <rect width={2240} height={1400} fill={`url(#${id})`} opacity={k} />
      </svg>
    </AbsoluteFill>
  );
}

/** hearts or stars that fly out of one spot */
export function Burst({ at, x, y, n = 10, kind = 'heart', k = 1, colors = [C.hot, C.pink, C.peach] }: { at: number; x: number; y: number; n?: number; kind?: 'heart' | 'star'; k?: number; colors?: string[] }) {
  const t = useT() - at;
  if (t < 0 || t > 40) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + (i % 3) * 0.3;
        const v = (150 + ((i * 53) % 90)) * k * (1 - Math.exp(-t / 9));
        const s = (kind === 'heart' ? 3 : 1) * k * (0.7 + ((i * 37) % 50) / 80) * Math.min(1, t / 4) * ramp(t, 24, 40, 1, 0);
        const px = x + Math.cos(a) * v * 1.25;
        const py = y + Math.sin(a) * v - 30 * k + 0.16 * t * t * k;
        return <path key={i} d={kind === 'heart' ? heartAt(0, 0, 1) : star('normal', 0, 0, 24)} transform={`translate(${px} ${py}) rotate(${(i * 47) % 50 - 25}) scale(${s})`} fill={colors[i % colors.length]} stroke={C.ink} strokeWidth={kind === 'heart' ? 1 : 3} />;
      })}
    </svg>
  );
}

const catHead = (x: number, y: number, k: number) => {
  const p = (a: number, b: number) => `${(x + a * k).toFixed(1)} ${(y + b * k).toFixed(1)}`;
  return `M${p(-0.96, -0.28)} L${p(-0.87, -1.2)} Q${p(-0.85, -1.34)} ${p(-0.73, -1.27)} L${p(-0.3, -0.96)} Q${p(0, -1.02)} ${p(0.3, -0.96)} L${p(0.73, -1.27)} Q${p(0.85, -1.34)} ${p(0.87, -1.2)} L${p(0.96, -0.28)} A${k} ${k} 0 1 1 ${p(-0.96, -0.28)}Z`;
};
/** the next scene opens through a cat's head: a small bounce first, then all of it */
export function CatWipe({ children, at = [960, 560], color = C.pink }: { children: React.ReactNode; at?: [number, number]; color?: string }) {
  const f = useCurrentFrame();
  if (f >= PRE * 2) return <AbsoluteFill>{children}</AbsoluteFill>;
  const k = interpolate(f, [0, 4, 8, PRE * 2], [0, 210, 190, 1750], { extrapolateRight: 'clamp', easing: Easing.bezier(0.42, 0, 0.6, 1) });
  const d = catHead(at[0], at[1], Math.max(1, k));
  return (
    <>
      <AbsoluteFill style={{ clipPath: `path("${d}")` }}>{children}</AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={d} fill="none" stroke={color} strokeWidth={24} strokeLinejoin="round" />
      </svg>
    </>
  );
}
