import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { cloud, Glow, heartAt, Smile, Stars } from '../../src/art/bits';
import { CatHead, type Eyes, type Mouth, type Outfit } from '../../src/art/Cat';
import type { PoseName } from '../../src/art/poses';
import { rng } from '../../src/art/geom';
import { OUTFITS } from '../../src/catroom';
import { CATS } from '../../src/cats';
import { lookOf, MovieCat } from './MovieCat';
import { Style, StyleCat } from './StyleCat';

// Still pictures: the app icon, and the wallpapers with every cat. All of them use the app's own drawings.

// ---------- the icon: Meng as she looks today ----------
const Sky = ({ round }: { round?: boolean }) => (
  <svg width={1024} height={1024} viewBox="0 0 1024 1024" style={{ position: 'absolute', inset: 0 }}>
    <defs>
      <linearGradient id="isky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFD9A8" />
        <stop offset="0.48" stopColor="#F9B4CC" />
        <stop offset="1" stopColor="#B07CE2" />
      </linearGradient>
      <radialGradient id="iglow"><stop offset="0" stopColor="#FFF6E6" stopOpacity={0.9} /><stop offset="1" stopColor="#FFF6E6" stopOpacity={0} /></radialGradient>
    </defs>
    <rect width={1024} height={1024} fill="url(#isky)" />
    <circle cx={512} cy={480} r={500} fill="url(#iglow)" />
    {round ? null : <path d="M-20 820 Q512 660 1044 820 V1044 H-20Z" fill="#9A68D2" opacity={0.55} />}
    {[[150, 180, 46], [884, 160, 36], [112, 560, 22], [926, 520, 26]].map(([x, y, r]) => <path key={x} d={`M${x} ${y - r} Q${x + r * 0.16} ${y - r * 0.16} ${x + r} ${y} Q${x + r * 0.16} ${y + r * 0.16} ${x} ${y + r} Q${x - r * 0.16} ${y + r * 0.16} ${x - r} ${y} Q${x - r * 0.16} ${y - r * 0.16} ${x} ${y - r}Z`} fill="#FFFDF6" opacity={0.92} />)}
  </svg>
);
const Face = ({ k, y }: { k: number; y: number }) => (
  <svg width={1024} height={1024} viewBox="0 0 1024 1024" style={{ position: 'absolute', inset: 0 }}>
    <g transform={`translate(512 ${y}) scale(${k})`}><CatHead L={lookOf('meng')} g="normal" pose="sit" id="icon" eyes="open" mouth="laugh" gaze={[0, 0]} /></g>
  </svg>
);
/** one color for the phone's themed icons: her shape in white, her face cut out of it */
const Mono = () => (
  <svg width={1024} height={1024} viewBox="0 0 1024 1024" style={{ position: 'absolute', inset: 0 }}>
    <defs>
      <filter id="white"><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" /></filter>
      <mask id="cut">
        <rect width={1024} height={1024} fill="#FFFFFF" />
        {[407, 617].map((x) => <g key={x}><ellipse cx={x} cy={575} rx={42} ry={48} fill="#000000" /><circle cx={x - 13} cy={556} r={15} fill="#FFFFFF" /></g>)}
        <path d="M494 634 H530 Q532 650 512 656 Q492 650 494 634Z" fill="#000000" />
        <path d="M466 668 Q489 690 512 668 Q535 690 558 668" stroke="#000000" strokeWidth={13} strokeLinecap="round" fill="none" />
      </mask>
    </defs>
    <g mask="url(#cut)"><g filter="url(#white)" transform="translate(512 532) scale(3.1)"><CatHead L={lookOf('meng')} g="normal" pose="sit" id="icon" eyes="open" mouth="smile" gaze={[0, 0]} /></g></g>
  </svg>
);
export const IconArt = ({ part }: { part: 'full' | 'front' | 'back' | 'mono' | 'splash' }) => (
  <AbsoluteFill>
    {part === 'full' ? <><Sky /><Face k={5.3} y={560} /></> : null}
    {part === 'back' ? <Sky round /> : null}
    {part === 'front' ? <Face k={3.1} y={532} /> : null}
    {part === 'mono' ? <Mono /> : null}
    {part === 'splash' ? <Face k={4.9} y={540} /> : null}
  </AbsoluteFill>
);

/** Meng in everything she can wear, one thing on every frame: for the wardrobe on the download page */
export const Wardrobe = () => <AbsoluteFill><div style={{ position: 'absolute', left: 45, top: 90 }}><MovieCat id="meng" size={510} eyes="smile" mouth="laugh" wear={OUTFITS[useCurrentFrame()].id} still /></div></AbsoluteFill>;

// ---------- the wallpapers ----------
const THEME: Record<Style, { sky: string[]; sun: string; cloud: string; hills: string[]; star?: boolean }> = {
  normal: { sky: ['#33277A', '#7A4BAE', '#E07FA6', '#FFC79A'], sun: '#FFEDB6', cloud: '#FFC3D2', hills: ['#8E5AB8', '#7446A4', '#5A3690'], star: true },
  realistic: { sky: ['#0F1238', '#26245E', '#4A3C8C', '#8C66B0'], sun: '#FFF3CC', cloud: '#7E70BE', hills: ['#3A3478', '#2C2866', '#201D52'], star: true },
  mochi: { sky: ['#FFB7D3', '#FFCBDD', '#FFE0E4', '#FFF1E2'], sun: '#FFF7D8', cloud: '#FFFFFF', hills: ['#FFB0CC', '#F795B8', '#E97DA8'] },
  pixel: { sky: ['#1F4E63', '#2F7F86', '#62B79F', '#BDE8BE'], sun: '#FFF0B0', cloud: '#D6F5DC', hills: ['#3E9A7C', '#2F8069', '#226657'], star: true },
  origami: { sky: ['#5F7FD6', '#8FA9EA', '#BFD0F8', '#F2EEFF'], sun: '#FFE7A8', cloud: '#FFFFFF', hills: ['#8EA6E8', '#748FDA', '#5C78C8'] },
  storybook: { sky: ['#8CC4D6', '#BFDDD0', '#F0E6C0', '#FBD9A4'], sun: '#FFF3C8', cloud: '#FFF9EA', hills: ['#A9C07A', '#8FAA62', '#73904E'] },
  classic: { sky: ['#5A2E78', '#9A4E94', '#E8899A', '#FFCB98'], sun: '#FFE9B0', cloud: '#F6B6B8', hills: ['#7E4C86', '#683B74', '#523062'], star: true },
};
/** how everybody poses: no two neighbours do the same */
type Pose = { pose: PoseName; eyes?: Eyes; mouth?: Mouth; wear?: Outfit };
const POSED: Record<string, Pose> = {
  meng: { pose: 'wave', mouth: 'laugh' },
  tuxedo: { pose: 'sit', wear: 'bowtie' },
  orangina: { pose: 'belly', eyes: 'smile', mouth: 'laugh' },
  whitey: { pose: 'sit', wear: 'flowers' },
  muning: { pose: 'wash', eyes: 'smile' },
  dost: { pose: 'sit', eyes: 'half' },
  expen: { pose: 'sit', wear: 'crown' },
  lori: { pose: 'reach', mouth: 'laugh' },
  chubbs: { pose: 'sit', eyes: 'half', mouth: 'flat' },
  renji: { pose: 'wave', mouth: 'laugh' },
  sushi: { pose: 'loaf', eyes: 'smile' },
  tilapia: { pose: 'sit', wear: 'salakot' },
  intra: { pose: 'sit', eyes: 'smile' },
  mengv1: { pose: 'wave' },
  bella: { pose: 'sit', wear: 'pearls' },
  daro: { pose: 'reach', mouth: 'laugh' },
  lily: { pose: 'sit', wear: 'shades' },
  marble: { pose: 'loaf' },
  dyno: { pose: 'sit', wear: 'party', mouth: 'laugh' },
  panda: { pose: 'sit', eyes: 'smile' },
  pastilan: { pose: 'sit', wear: 'cowboy' },
  yellow: { pose: 'reach', eyes: 'smile', mouth: 'laugh' },
  scout: { pose: 'sit', wear: 'bandana' },
  mendiola: { pose: 'sit', wear: 'grad' },
  bridge: { pose: 'wave', mouth: 'laugh' },
  motmot: { pose: 'sit' },
  siopao: { pose: 'sit', mouth: 'laugh' },
  tori: { pose: 'sit', wear: 'glasses' },
  gitcat: { pose: 'sit', eyes: 'smile' },
  octocat: { pose: 'sit' },
};
const WIDE: string[][] = [
  ['renji', 'dost', 'expen', 'gitcat', 'bella', 'yellow', 'intra', 'mengv1', 'pastilan', 'daro', 'octocat'],
  ['tilapia', 'sushi', 'dyno', 'lily', 'bridge', 'panda', 'scout', 'mendiola', 'marble', 'whitey'],
  ['lori', 'muning', 'siopao', 'tuxedo', 'meng', 'motmot', 'orangina', 'tori', 'chubbs'],
];
const TALL: string[][] = [
  ['dost', 'renji', 'gitcat', 'expen', 'mengv1'],
  ['octocat', 'daro', 'bella', 'yellow', 'pastilan'],
  ['sushi', 'mendiola', 'lily', 'bridge', 'marble'],
  ['tilapia', 'panda', 'dyno', 'whitey', 'intra'],
  ['scout', 'lori', 'siopao', 'tuxedo', 'muning'],
  ['tori', 'orangina', 'meng', 'motmot', 'chubbs'],
];
export const WALL_STYLES = Object.keys(THEME) as Style[];
/** Every cat on a hill. The top stays quiet: that is where the clock and the icons are. */
export function Wallpaper({ g, tall }: { g: Style; tall?: boolean }) {
  const [W, H] = tall ? [1080, 2400] : [1920, 1080];
  const T = THEME[g];
  const rows = tall ? TALL : WIDE;
  const missing = CATS.filter((c) => !rows.flat().includes(c.id));
  if (missing.length || rows.flat().length !== CATS.length) throw new Error(`not everybody is in the picture: ${missing.map((c) => c.id)}`);
  const r = rng(tall ? 21 : 12);
  // where each row stands, and how big its cats are
  const at = tall ? [1130, 1352, 1584, 1826, 2078, 2340] : [600, 812, 1052];
  const size = tall ? [206, 218, 230, 242, 254, 268] : [208, 236, 272];
  const horizon = tall ? 1010 : 500;
  const hills = at.map((y, i) => ({ y: y - size[i] * (tall ? 0.5 : 0.46), c: T.hills[Math.min(2, Math.floor((i / at.length) * 3))], i }));
  const sun = tall ? [800, 420, 92] : [1560, 190, 78];
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${T.sky.map((c, i) => `${c} ${[0, 20, 40, tall ? 48 : 56][i]}%`).join(', ')})`, overflow: 'hidden' }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        {T.star ? <Stars g="normal" at={Array.from({ length: tall ? 20 : 24 }, () => [r() * W, r() * horizon * 0.62, 5 + r() * 9] as [number, number, number])} /> : null}
        <Glow id="wsun" x={sun[0]} y={sun[1]} r={sun[2] * 3.6} c={T.sun} k={0.55} />
        <circle cx={sun[0]} cy={sun[1]} r={sun[2]} fill={T.sun} />
        <Smile x={sun[0]} y={sun[1] - 6} k={sun[2] / 30} sleepy c="#9A6A44" />
        <g fill={T.cloud}>
          {(tall ? [[90, 330, 2.6, 0.7], [560, 640, 3, 0.6], [-60, 800, 2.6, 0.55]] : [[240, 190, 2.5, 0.7], [900, 130, 2.1, 0.55], [1200, 330, 2.7, 0.6], [60, 360, 2.2, 0.5]]).map(([x, y, k, o]) => <path key={x} d={cloud('normal', x, y, k)} opacity={o} />)}
        </g>
        {/* a hill for every row, one in front of the other */}
      </svg>
      {rows.map((row, n) => {
        const hill = hills[n];
        const gap = (W - (tall ? 250 : 260)) / (row.length - 1);
        const shade = n / Math.max(1, rows.length - 1);
        return (
          <React.Fragment key={n}>
            <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
              <path d={`M-20 ${hill.y + 46} Q${W * 0.25} ${hill.y - 34} ${W * 0.5} ${hill.y} T${W + 20} ${hill.y + 20} V${H + 20} H-20Z`} fill={hill.c} />
              <path d={`M-20 ${hill.y + 46} Q${W * 0.25} ${hill.y - 34} ${W * 0.5} ${hill.y} T${W + 20} ${hill.y + 20}`} stroke="#FFFFFF" strokeWidth={5} opacity={0.16} fill="none" />
              <rect x={0} y={hill.y + 60} width={W} height={H} fill="#1A0E32" opacity={tall ? 0.035 * shade : 0.05 * shade} />
              {/* small flowers and hearts in the grass */}
              {Array.from({ length: tall ? 5 : 10 }, (_, i) => {
                const [x, y] = [r() * W, hill.y + 66 + r() * 60];
                return i % 3 ? <g key={i} transform={`translate(${x} ${y}) scale(${1 + r() * 0.5})`}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={5.4 * Math.sin((a * Math.PI) / 180)} cy={-5.4 * Math.cos((a * Math.PI) / 180)} r={4.4} fill={['#FFD3E6', '#FFF3C4', '#D9CCFF'][i % 3]} />)}<circle r={3.6} fill="#FFC46B" /></g> : <path key={i} d={heartAt(x, y, 1.1)} fill="#FFFFFF" opacity={0.5} />;
              })}
            </svg>
            {row.map((id, i) => {
              const P = POSED[id];
              const s = size[n] * (id === 'chubbs' ? 1.12 : id === 'meng' && n === rows.length - 1 ? 1.1 : 1);
              const x = (tall ? 125 : 130) + i * gap + (r() - 0.5) * 14;
              const y = at[n] + ((i + n) % 2 ? -18 : 6) * (tall ? 1.3 : 1);
              return (
                <div key={id} style={{ position: 'absolute', left: x - s / 2, top: y - s, zIndex: 0 }}>
                  <StyleCat g={g} id={id} size={s} pose={P.pose} eyes={P.eyes ?? 'open'} mouth={P.mouth ?? 'smile'} wear={P.wear} seed={0.27} />
                </div>
              );
            })}
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
}
