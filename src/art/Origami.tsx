import React from 'react';
import { G, Path } from 'react-native-svg';
import type { CatLook } from '../cats';
import { lum, mix } from './geom';
import { dark, MochiFace, soft } from './Mochi';
import type { PoseName } from './poses';
import { BranchBrow, CORAL, DotTag, MINT, Stone } from './Secret';
import type { Figure, FigureProps } from './Puppet';
import { FACE, NECK, Wear } from './Wear';

// Origami: a cat folded from paper. Everything is made of flat facets with straight edges, and each one catches the
// light a little differently. Stands on the ground at (0, 0).

type P = [number, number];
type Facet = { p: P[]; c: string; k: number }; // k: lighter (+) or darker (-) than the paper
const poly = (p: P[]) => `M${p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
const lit = (c: string, k: number) => {
  const f = soft(c);
  return k >= 0 ? mix(f, '#FFFFFF', (dark(c) ? 0.55 : 1) * k) : mix(f, dark(c) ? '#120A20' : '#7A4F86', -k);
};
const Fold = ({ f }: { f: Facet[] }) => (
  <>
    {f.map((x, i) => {
      const c = lit(x.c, x.k);
      return <Path key={i} d={poly(x.p)} fill={c} stroke={mix(c, dark(x.c) ? '#D9C8FF' : '#FFFFFF', dark(x.c) ? 0.24 : 0.5)} strokeWidth={1.6} strokeLinejoin="round" />;
    })}
  </>
);
const flip = (p: P[]): P[] => p.map(([x, y]) => [-x, y]);

/** which paper each facet of the head and the body is cut from */
function papers(L: CatLook) {
  const F = L.fur;
  const cap = L.cap ?? L.earL;
  const W = '#FFFAF6';
  const O = '#FDB36C';
  const B = '#43394F';
  const h = { foreL: F, foreR: F, sideL: F, sideR: F, cheekL: F, cheekR: F, mid: F, muzzle: F };
  const b = { chestL: F, chestR: F, sideL: F, sideR: F };
  switch (L.patches) {
    case 'calico':
      Object.assign(h, { foreL: L.earL === B || lum(L.earL) < 0.3 ? O : L.earL, foreR: O, sideL: O, sideR: O, mid: B });
      Object.assign(b, { sideR: O, sideL: B });
      break;
    case 'elegcalico':
      Object.assign(h, { foreL: L.earL, sideL: L.earL, foreR: L.earR, sideR: L.earR, cheekL: L.earR });
      Object.assign(b, { sideL: L.earL, sideR: L.earR });
      break;
    case 'tuxedo':
      Object.assign(h, { muzzle: W, mid: W });
      Object.assign(b, { chestL: W, chestR: W });
      break;
    case 'orange':
      Object.assign(h, { muzzle: W });
      Object.assign(b, { chestL: W, chestR: W });
      break;
    case 'cap':
    case 'band':
      Object.assign(h, { foreL: cap, foreR: cap, sideL: cap, sideR: cap });
      Object.assign(b, { sideR: cap });
      break;
    case 'blackcap':
      Object.assign(h, { foreL: cap, foreR: cap, sideR: cap });
      Object.assign(b, { sideR: cap });
      break;
    case 'earpatch':
      Object.assign(h, { foreL: cap, foreR: cap });
      Object.assign(b, { sideR: cap });
      break;
    case 'points':
      Object.assign(h, { muzzle: cap });
      break;
    case 'tabby':
      Object.assign(h, { muzzle: L.muzzle ?? W, mid: L.stripe ?? F });
      Object.assign(b, { sideL: mix(F, L.stripe ?? F, 0.45), sideR: mix(F, L.stripe ?? F, 0.45) });
      break;
    case 'tortie':
      Object.assign(h, { foreR: cap, sideR: cap, cheekR: cap });
      Object.assign(b, { sideL: cap, chestR: cap });
      break;
  }
  if (L.eyePatch) h.sideR = L.eyePatch;
  if (L.spots?.length) {
    b.sideR = L.spots[0];
    b.sideL = L.spots[L.spots.length - 1];
  }
  if (L.git) h.muzzle = W;
  if (L.noseMask) h.mid = L.noseMask;
  return { h, b };
}

type Kind = 'up' | 'flat' | 'stand';
const KIND: Record<PoseName, { k: Kind; head: P; tilt?: number; arms?: number[]; /** the arm is at the mouth */ lick?: boolean; legs?: 1 | 2 | 3; belly?: boolean }> = {
  sit: { k: 'up', head: [0, -112] },
  wave: { k: 'up', head: [0, -112], arms: [-1], tilt: 3 },
  reach: { k: 'up', head: [0, -118], arms: [-1, 1] },
  loaf: { k: 'flat', head: [-14, -78] },
  perch: { k: 'flat', head: [-14, -78] },
  belly: { k: 'flat', head: [-26, -62], belly: true, tilt: 5 },
  curl: { k: 'flat', head: [-30, -54] },
  walk: { k: 'stand', head: [-42, -104], legs: 1, tilt: -2 },
  walk2: { k: 'stand', head: [-42, -108], legs: 2, tilt: 2 },
  stretch: { k: 'stand', head: [-52, -76], legs: 1, tilt: -7 },
  back: { k: 'up', head: [0, -112] },
  wash: { k: 'up', head: [-4, -106], lick: true, tilt: -4 },
  step: { k: 'stand', head: [-42, -110], legs: 3 },
  sniff: { k: 'stand', head: [-70, -52], legs: 1, tilt: -3 },
};

function bodyOf(L: CatLook, kind: Kind, legs: 1 | 2 | 3 | undefined, wide: number): Facet[] {
  const { b } = papers(L);
  const w = (p: P[]): P[] => p.map(([x, y]) => [x * wide, y]);
  const foot = L.feet;
  if (kind === 'up')
    return [
      { p: w([[-32, -80], [-62, -14], [-46, 0], [-26, 0]]), c: b.sideL, k: 0.02 },
      { p: w([[32, -80], [62, -14], [46, 0], [26, 0]]), c: b.sideR, k: -0.26 },
      { p: w([[0, -84], [-32, -80], [-26, 0], [0, 0]]), c: b.chestL, k: 0.3 },
      { p: w([[0, -84], [32, -80], [26, 0], [0, 0]]), c: b.chestR, k: -0.1 },
      { p: w([[-36, 2], [-20, -20], [-3, 2]]), c: foot, k: 0.36 },
      { p: w([[36, 2], [20, -20], [3, 2]]), c: foot, k: 0.06 },
    ];
  if (kind === 'flat')
    return [
      { p: w([[-70, 0], [-58, -46], [-6, -74], [6, 0]]), c: b.chestL, k: 0.24 },
      { p: w([[-6, -74], [56, -66], [44, 0], [6, 0]]), c: b.chestR, k: 0.02 },
      { p: w([[56, -66], [92, -26], [86, 0], [44, 0]]), c: b.sideR, k: -0.24 },
      { p: w([[-70, 2], [-52, -16], [-34, 2]]), c: foot, k: 0.36 },
      { p: w([[-36, 2], [-18, -16], [0, 2]]), c: foot, k: 0.12 },
    ];
  const s = legs === 2 ? 1 : legs === 3 ? 0 : -1;
  const leg = (x: number, d: number, k: number): Facet => ({ p: w([[x - 13, -42], [x + 13, -42], [x + 7 + d * s, 2], [x - 9 + d * s, 2]]), c: foot, k });
  return [
    leg(-26, 9, -0.3),
    leg(52, -9, -0.3),
    { p: w([[-50, -78], [10, -88], [14, -34], [-46, -34]]), c: b.chestL, k: 0.26 },
    { p: w([[10, -88], [62, -84], [58, -32], [14, -34]]), c: b.chestR, k: 0.02 },
    { p: w([[62, -84], [80, -54], [58, -32]]), c: b.sideR, k: -0.22 },
    leg(-34, -8, 0.24),
    leg(44, 8, 0.02),
  ];
}
function tailOf(L: CatLook, kind: Kind, wide: number): Facet[] {
  const ring = L.patches === 'tabby' || L.patches === 'band' || L.patches === 'orange' ? L.stripe ?? '#E8924E' : L.tail;
  const t = L.tail;
  const tip = L.git ? MINT : t;
  const at = (p: P[]): P[] => p.map(([x, y]) => [x + (wide - 1) * 60, y]);
  const base: Facet[] =
    kind === 'flat'
      ? [
          { p: at([[84, 0], [92, -24], [40, -20], [36, 0]]), c: t, k: 0.18 },
          { p: at([[40, -20], [36, 0], [6, 0], [-2, -14]]), c: ring, k: -0.04 },
        ]
      : kind === 'stand'
        ? [
            { p: [[70, -72], [82, -52], [104, -84], [94, -94]], c: t, k: 0.1 },
            { p: [[94, -94], [104, -84], [112, -124], [98, -126]], c: ring, k: -0.14 },
            { p: [[98, -126], [112, -124], [124, -146]], c: tip, k: 0.24 },
          ]
        : [
            { p: at([[46, -4], [50, -24], [88, -30], [92, -10]]), c: t, k: 0.06 },
            { p: at([[88, -30], [92, -10], [108, -52], [92, -58]]), c: ring, k: -0.16 },
            { p: at([[92, -58], [108, -52], [116, -86]]), c: tip, k: 0.22 },
          ];
  if (L.git && kind === 'up') base.push({ p: at([[92, -10], [108, -30], [132, -52], [118, -14]]), c: CORAL, k: 0.05 });
  if (L.fluff) return base.map((f) => ({ ...f, p: f.p.map(([x, y], i) => (i % 2 ? [x + 5, y - 6] : [x - 4, y + 3]) as P) }));
  return base;
}

function HeadFold({ L, behind }: { L: CatLook; behind?: boolean }) {
  const front = papers(L).h;
  // from behind: the paper of the ears runs all the way down, and there is no muzzle
  const [l, r] = [L.cap ?? L.earR, L.cap ?? L.earL];
  const h = behind ? { foreL: l, foreR: r, sideL: l, sideR: r, cheekL: L.fur, cheekR: L.fur, mid: L.fur, muzzle: L.fur } : front;
  const tall = L.retro ? 1.42 : L.tallEars ? 1.36 : L.fluff && !L.plainEars ? 1.24 : L.tom ? 0.84 : 1;
  const ear = (m: number): Facet[] => {
    const c = m < 0 !== !!behind ? L.earL : L.earR;
    const E = (p: P[]): P[] => (m < 0 ? p : flip(p)).map(([x, y]) => [x, -34 + (y + 34) * tall]);
    return [
      { p: E([[-66, -20], [-58, -88], [-40, -46]]), c, k: m < 0 ? 0.26 : -0.2 },
      { p: E([[-58, -88], [-14, -48], [-40, -46]]), c, k: m < 0 ? 0 : 0.1 },
      { p: E([[-54, -72], [-27, -47], [-52, -34]]), c: behind ? c : mix(L.innerEar, '#FF9DB8', 0.4), k: 0.05 },
    ];
  };
  const spikes: P[] = [];
  for (let i = 0; i <= 22; i++) {
    const a = Math.PI * (-0.12 + (1.24 * i) / 22);
    const r = i % 2 ? 98 : 76;
    spikes.push([Math.cos(a) * r, Math.sin(a) * r * 0.86 + 2]);
  }
  const lock = (x: number, w: number, y: number, k: number): Facet => ({ p: [[x - w, -48], [x + w, -48], [x + w * 0.2, y]], c: L.fur, k });
  return (
    <G>
      {L.fluff || L.fringe ? <Fold f={[{ p: spikes, c: L.fringe ? L.fur : L.fluff!, k: -0.12 }, { p: spikes.map(([x, y]) => [x * 0.88 - 3, y * 0.88] as P), c: L.fringe ? L.fur : L.fluff!, k: 0.1 }]} /> : null}
      <Fold f={[...ear(-1), ...ear(1)]} />
      <Fold
        f={[
          { p: [[-32, -50], [-74, -8], [-26, 2]], c: h.sideL, k: 0.2 },
          { p: [[32, -50], [74, -8], [26, 2]], c: h.sideR, k: -0.16 },
          { p: [[-74, -8], [-48, 36], [-26, 2]], c: h.cheekL, k: 0.06 },
          { p: [[74, -8], [48, 36], [26, 2]], c: h.cheekR, k: -0.24 },
          { p: [[-32, -50], [0, -54], [-26, 2]], c: h.foreL, k: 0.34 },
          { p: [[32, -50], [0, -54], [26, 2]], c: h.foreR, k: 0.06 },
          { p: [[0, -54], [-26, 2], [26, 2]], c: h.mid, k: 0.18 },
          { p: [[-26, 2], [-48, 36], [0, 52]], c: h.muzzle, k: 0.24 },
          { p: [[26, 2], [48, 36], [0, 52]], c: h.muzzle, k: -0.08 },
          { p: [[-26, 2], [26, 2], [0, 52]], c: h.muzzle, k: 0.34 },
        ]}
      />
      {L.patches === 'tabby' && L.stripe && !behind ? <Path d="M-70 -14 l24 6 l-22 6Z M70 -14 l-24 6 l22 6Z" fill={L.stripe} /> : null}
      {L.brow && !behind ? <Path d="M-50 -20 l26 -6 l-2 6Z M50 -20 l-26 -6 l2 6Z" fill={L.brow} /> : null}
      {L.git && !behind ? (
        <G transform="translate(0 6) scale(0.8)">
          <BranchBrow />
        </G>
      ) : null}
      {L.fringe ? <Fold f={[lock(-44, 18, 4, 0.1), lock(44, 18, 2, -0.1), lock(-22, 17, 14, 0.3), lock(23, 17, 11, 0.06), lock(0, 16, 20, 0.42)]} /> : null}
    </G>
  );
}

const arm = (m: number, c: string): Facet[] => {
  const p = (q: P[]) => (m < 0 ? q : flip(q));
  return [
    { p: p([[-28, -70], [-44, -58], [-86, -112], [-72, -118]]), c, k: m < 0 ? 0.18 : -0.1 },
    { p: p([[-86, -112], [-72, -118], [-70, -140], [-90, -134]]), c, k: m < 0 ? 0.36 : 0.1 },
  ];
};

export const OrigamiFigure: React.FC<FigureProps> = ({ L, pose, id, eyes, mouth, gaze, wear, part, mirror }) => {
  const behind = pose === 'back';
  const K = KIND[pose];
  const wide = L.chonk ? 1.16 : L.tom ? 1.1 : 1;
  const [hx, hy] = K.head;
  if (part === 'tail') return <Fold f={tailOf(L, K.k, wide)} />;
  return (
    <G>
      {L.eight ? <Fold f={[-1, 1].flatMap((m) => [0, 1].map((i): Facet => ({ p: [[m * (44 + i * 26), -26], [m * (66 + i * 26), -20], [m * (72 + i * 28), 2], [m * (56 + i * 28), 2]], c: L.feet, k: 0.12 - i * 0.2 })))} /> : null}
      {(K.arms ?? []).map((m) => <Fold key={m} f={arm(m, L.feet === L.fur ? L.fur : L.feet)} />)}
      <Fold f={bodyOf(L, K.k, K.legs, wide)} />
      {K.belly ? <Fold f={[-1, 1].flatMap((m): Facet[] => [{ p: [[20 + m * 18, -40], [34 + m * 20, -44], [30 + m * 26, -84], [16 + m * 24, -80]], c: L.feet, k: 0.3 }])} /> : null}
      <G transform={`translate(${hx} ${hy}) scale(${(wide > 1 ? 1.08 : 1) * (mirror ? -1 : 1)} 1)`}>
        {L.collar && !(wear && NECK.includes(wear)) && K.k === 'up' ? (
          <>
            <Path d="M-40 34 L0 48 L40 34 L38 46 L0 62 L-38 46Z" fill={L.collar} />
            <Path d="M0 48 L40 34 L38 46 L0 62Z" fill="#3A2050" opacity={0.16} />
          </>
        ) : null}
        {wear && NECK.includes(wear) ? <Wear what={wear} behind={behind} /> : null}
        <HeadFold L={L} behind={behind} />
        {behind ? null : (
          <G transform="translate(0 -4) scale(0.82)">
            <MochiFace L={L} id={id} eyes={eyes} mouth={mouth} gaze={mirror ? [-gaze[0], gaze[1]] : gaze} />
          </G>
        )}
        {L.collar && !(wear && NECK.includes(wear)) && K.k === 'up' && !behind ? <G transform="translate(0 60)">{L.retro ? <Stone r={8} /> : L.git ? <DotTag /> : <><Path d="M0 -10 L9 0 L0 10 L-9 0Z" fill="#FFD65C" /><Path d="M0 -10 L9 0 L0 10Z" fill="#D99A2E" opacity={0.55} /></>}</G> : null}
        {wear && !NECK.includes(wear) ? (
          <G transform={FACE.includes(wear) ? 'translate(0 -16) scale(0.9)' : 'translate(0 -2)'}>
            <Wear what={wear} front behind={behind} />
          </G>
        ) : null}
      </G>
      {K.lick ? (
        <G transform="translate(8 -12) scale(0.72 0.6)">
          <Fold f={arm(-1, L.feet === L.fur ? L.fur : L.feet)} />
        </G>
      ) : null}
    </G>
  );
};

export const origami: Figure = {
  Art: OrigamiFigure,
  tilt: (pose) => KIND[pose].tilt ?? 0,
  face: (pose) => [KIND[pose].head[0], KIND[pose].head[1] - 4],
  tailAt: (pose) => (KIND[pose].k === 'stand' ? [72, -62] : [50, -12]),
  tailFront: (pose) => KIND[pose].k === 'flat',
  box: { x: -136, y: -252, w: 272, h: 270 },
  faceBox: (L) => ({ x: -86, y: -112 - (L.retro || L.tallEars ? 116 : 92), w: 172, h: (L.retro || L.tallEars ? 116 : 92) + 62 }),
  shadow: 74,
};
