import React, { createContext, useContext, useEffect, useId, useRef } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, Polygon, RadialGradient, Stop, Text as SvgText } from 'react-native-svg';
import { popStyle, useAppear, useReducedMotion } from '../motion';
import { Puff, quietTrick, useLoop, useTricks } from './anim';
import { anySkit, Skit, SKITS, skitMs, useSkit, useTurn } from './skits';
import { V1Body, V1EarLeft, V1EarRight, V1Foot, V1Head, V1Tail } from './MascotV1';
import { playSfx } from '../sfx';
import { CatId, catById, CatLook, CATS, currentCat } from '../cats';
import type { Outfit, Rim } from '../art/Cat';
import { CatPicture, CatProps } from '../art/LiveCat';
import { MochiPicture } from '../art/Mochi';
import { origami } from '../art/Origami';
import { pixel } from '../art/Pixel';
import { PuppetPicture } from '../art/Puppet';
import type { PoseName } from '../art/poses';
import { BranchBrow, BranchSide, CORAL, DotTag, MINT } from '../art/Secret';
import { Wear } from '../art/Wear';
import { RoomContext, useApp } from '../state';
import { BRAND, space } from '../theme';

// Classic look: the cats as they were drawn first. Normal and Realistic are drawn in src/art; `Mascot` picks the
// right one, so every screen just asks for a cat and a mood.
//
// Meng: Tori's calico cat guide, drawn after the real Meng (white blaze,
// black forehead spot, orange cheeks, golden eyes, dark ear and tail). Bold shapes + thick outline so she reads
// clearly at any zoom level. With `alive`, her tail, ears, paws and little extras move on their own.
const OrigamiPicture = (p: CatProps) => <PuppetPicture f={origami} {...p} />;
const PixelPicture = (p: CatProps) => <PuppetPicture f={pixel} {...p} />;
export const MASCOT_NAME = 'Meng';

export type Mood = 'happy' | 'wave' | 'think' | 'cheer' | 'sleep' | 'encourage' | 'purr' | 'eat' | 'love' | 'hungry' | 'dizzy' | 'scratch' | 'angry' | 'drowsy';

const PLUM = '#1B1420';
const WHITE = '#FFFDF9';
const ORANGE = '#F6AE68';
const BLACK = '#2E2733';
const PINK = '#F5A9C0';
const GOLD = '#D9B44A';

type Face = { mood: Mood; blink: boolean; chewOpen: boolean; look: { x: number; y: number }; yawn: boolean; clip: string };

const heart = (cx: number, cy: number, k = 1) =>
  `M${cx} ${cy + 7 * k} c-7 -5 -11 -9 -11 -14 c0 -5 6 -8 11 -3 c5 -5 11 -2 11 3 c0 5 -4 9 -11 14 z`;

// ---------- drawing pieces (shared by the still and the animated cat) ----------
// Colors and markings come from the chosen cat (see src/cats.ts).
const LookCtx = createContext<CatLook>(CATS[0].look);
const useLook = () => useContext(LookCtx);

// Chibi style: a big round mochi head, big shiny eyes, a little "w" smile, blush, toe-bean paws.
const HEAD = 'M34 108 C34 68 62 50 100 50 C138 50 166 68 166 108 C166 142 138 158 100 158 C62 158 34 142 34 108Z';
const TOM_LIFT = 'translate(0 -14)'; // tomcats stand taller: head and ears sit higher
// Round cats (chonk): fuller cheeks, but a normal face and ears.
const HEAD_CHONK = 'M26 112 C26 68 60 50 100 50 C140 50 174 68 174 112 C174 148 144 164 100 164 C56 164 26 148 26 112Z';
// Tomcats: a wider, heavier head with big jowls.
const HEAD_TOM = 'M24 114 C22 72 58 54 100 54 C142 54 178 72 176 114 C175 146 146 164 100 164 C54 164 25 146 24 114Z';
const EYE_DARK = '#2A1F2E';
const MOUTH_PINK = '#B4466A';

/** Shaggy lion-mane ruff around the face (Maine Coon), drawn behind the head.
 * Tufts are brushed downward; the left half mirrors the right. */
function ruff(inner: [number, number], tip: [number, number], n: number, to = 92) {
  type Pt = [number, number];
  const P = (deg: number, [rx, ry]: [number, number]): Pt => {
    const a = (deg * Math.PI) / 180;
    return [100 + rx * Math.cos(a), 112 + ry * Math.sin(a)];
  };
  const mid: [number, number] = [(inner[0] + tip[0]) / 2 + 3, (inner[1] + tip[1]) / 2 + 3];
  const f = (p: Pt) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const m = (p: Pt): Pt => [200 - p[0], p[1]];
  const tufts: Pt[][] = [];
  for (let i = 0; i < n; i++) {
    const a0 = -20 + ((to + 20) * i) / n;
    const a1 = -20 + ((to + 20) * (i + 1)) / n;
    tufts.push([P(a0, inner), P(a0 + (a1 - a0) * 0.2, mid), P(a0 + (a1 - a0) * 0.8, tip), P(a1, mid), P(a1, inner)]);
  }
  let d = `M${f(tufts[0][0])}`;
  for (const t of tufts) d += ` Q${f(t[1])} ${f(t[2])} Q${f(t[3])} ${f(t[4])}`;
  for (const t of [...tufts].reverse()) d += ` Q${f(m(t[3]))} ${f(m(t[2]))} Q${f(m(t[1]))} ${f(m(t[0]))}`;
  return `${d} L100 112Z`;
}
const RUFF = ruff([66, 48], [88, 70], 7);
const RUFF_IN = ruff([62, 44], [78, 60], 6, 90);
// Maine Coon head: a touch longer, with a squarer jaw.
const HEAD_COON = 'M32 110 C30 66 60 48 100 48 C140 48 170 66 168 110 C168 142 148 160 100 160 C52 160 32 142 32 110Z';
/** Not Octocat's other four legs: out to the sides, knees up. His front paws and feet are the usual ones. [leg, paw x] */
const MORE_LEGS: [string, number][] = [
  ['M64 164 Q28 152 21 184', 20],
  ['M136 164 Q172 152 179 184', 180],
  ['M68 176 Q50 170 48 186', 48],
  ['M132 176 Q150 170 152 186', 152],
];
const MANE = 'M64 150 Q62 170 74 176 Q78 166 82 178 Q90 172 92 184 Q100 176 108 184 Q110 172 118 178 Q122 166 126 176 Q138 170 136 150 Q100 162 64 150Z';
const MANE_STRANDS = 'M80 166 q2 6 0 10 M100 168 q2 6 0 12 M120 166 q-2 6 0 10';

/** Soft shading: fur color in the middle, a touch darker at the edges. */
function Shade({ id }: { id: string }) {
  const L = useLook();
  return (
    <Defs>
      <RadialGradient id={id} cx="45%" cy="38%" r="70%">
        <Stop offset="0.6" stopColor={L.fur} />
        <Stop offset="1" stopColor={L.shade} />
      </RadialGradient>
    </Defs>
  );
}
const useGid = (p: string) => p + useId().replace(/[^a-zA-Z0-9]/g, '');

const Tail = () => {
  const L = useLook();
  if (L.retro) return <V1Tail />;
  if (L.git) {
    // Gitcat: the tail splits in two, and each end has its own color
    const both = 'M140 186 Q182 184 176 152 Q172 136 160 141 M177 162 Q180 148 191 139';
    return (
      <>
        <Path d={both} fill="none" stroke={L.line} strokeWidth={16} strokeLinecap="round" />
        <Path d={both} fill="none" stroke={L.tail} strokeWidth={9} strokeLinecap="round" />
        <Path d="M170 139.5 Q165 138 160 141" fill="none" stroke={MINT} strokeWidth={9} strokeLinecap="round" />
        <Path d="M186.5 143 L191 139" fill="none" stroke={CORAL} strokeWidth={9} strokeLinecap="round" />
        <Circle cx={177} cy={160} r={3.4} fill="#FFFFFF" stroke={L.line} strokeWidth={2.2} />
      </>
    );
  }
  const d = 'M140 186 Q182 184 176 150 Q172 136 160 142';
  if (L.fluff)
    return (
      <>
        <Path d={d} fill="none" stroke={L.line} strokeWidth={36} strokeLinecap="round" />
        <Path d={d} fill="none" stroke={L.tail} strokeWidth={29} strokeLinecap="round" />
        <Path d="M148 184 Q176 181 173 152 M156 190 Q186 186 184 158" fill="none" stroke={L.fluff} strokeWidth={4} strokeLinecap="round" />
      </>
    );
  const w = L.tom ? 20 : 15;
  return (
    <>
      <Path d={d} fill="none" stroke={L.line} strokeWidth={w} strokeLinecap="round" />
      <Path d={d} fill="none" stroke={L.tail} strokeWidth={w - 7} strokeLinecap="round" />
      {L.patches === 'tabby' && L.stripe ? <Path d={d} fill="none" stroke={L.stripe} strokeWidth={w - 7} strokeDasharray="5 8" /> : null}
    </>
  );
};
const Body = () => {
  const L = useLook();
  const g = useGid('b');
  if (L.retro) return <V1Body />;
  return (
    <>
      <Shade id={g} />
      {L.eight
        ? MORE_LEGS.map(([d, x]) => (
            <React.Fragment key={d}>
              <Path d={d} stroke={L.line} strokeWidth={20} strokeLinecap="round" fill="none" />
              <Path d={d} stroke={L.feet} strokeWidth={12} strokeLinecap="round" fill="none" />
              <Path d={pawPath(x, 180, 27)} fill={L.feet} stroke={L.line} strokeWidth={3.5} strokeLinejoin="round" />
              <Path d={toeLines(x, 180, 27)} stroke={L.line} strokeWidth={2.2} strokeLinecap="round" />
            </React.Fragment>
          ))
        : null}
      <Ellipse cx={100} cy={L.tom ? 164 : L.fluff || L.chonk ? 169 : 172} rx={L.tom ? 58 : L.chonk ? 64 : L.fluff ? 56 : 50} ry={L.tom ? 32 : L.chonk ? 31 : L.fluff ? 27 : 24} fill={`url(#${g})`} stroke={L.line} strokeWidth={4} />
      {L.patches === 'calico' ? <Path d="M118 152 q28 2 30 20 q-14 10 -30 4 z" fill={ORANGE} /> : null}
      {L.patches === 'cap' ? <Path d="M120 152 q30 0 30 20 q-14 10 -30 4 z" fill={L.cap ?? L.earL} /> : null}
      {L.patches === 'tortie' ? (
        <>
          <Path d="M58 160 q-6 14 6 22 q16 2 22 -12 q-10 -14 -28 -10 z" fill={L.cap ?? L.earR} />
          <Ellipse cx={128} cy={176} rx={12} ry={6} fill={L.cap ?? L.earR} />
          <Ellipse cx={110} cy={186} rx={6} ry={4} fill={L.stripe ?? L.earR} />
        </>
      ) : null}
      {L.patches === 'tabby' && L.stripe ? (
        <Path d="M58 158 q8 6 8 14 M66 154 q8 6 8 12 M142 158 q-8 6 -8 14 M134 154 q-8 6 -8 12" stroke={L.stripe} strokeWidth={4} fill="none" strokeLinecap="round" />
      ) : null}
      {L.patches === 'tuxedo' || L.patches === 'orange' ? <Ellipse cx={100} cy={170} rx={24} ry={16} fill={WHITE} /> : null}
      {L.git ? (
        <>
          <Ellipse cx={100} cy={170} rx={24} ry={16} fill={WHITE} />
          <G transform="translate(136 172) scale(0.72)">
            <BranchSide />
          </G>
        </>
      ) : null}
      {L.patches === 'orange' ? <Path d="M58 160 q-8 10 2 20 q12 0 18 -10 q-6 -10 -20 -10 z" fill={WHITE} /> : null}
      {L.spots?.length ? (
        <>
          <Ellipse cx={70} cy={166} rx={14} ry={9} fill={L.spots[0]} transform="rotate(-15 70 166)" />
          <Ellipse cx={130} cy={170} rx={13} ry={8} fill={L.spots[1 % L.spots.length]} transform="rotate(12 130 170)" />
          {L.spots.length > 2 ? <Ellipse cx={104} cy={160} rx={8} ry={5} fill={L.spots[2]} /> : null}
        </>
      ) : null}
      {L.fluff ? (
        <>
          <Path d="M46 168 l-8 5 l8 2 l-5 7 l9 -1 M154 168 l8 5 l-8 2 l5 7 l-9 -1" stroke={L.line} strokeWidth={3} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <Path d={MANE} fill={L.fluff} stroke={L.line} strokeWidth={3} strokeLinejoin="round" />
          <Path d={MANE_STRANDS} stroke={L.line} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.7} />
        </>
      ) : null}
    </>
  );
};
const EarLeft = () => {
  const L = useLook();
  if (L.tallEars)
    // big, tall ears (Marble)
    return (
      <G transform={undefined}>
        <Path d="M42 84 Q30 14 54 6 Q78 18 98 56Z" fill={L.earL} stroke={L.line} strokeWidth={4} strokeLinejoin="round" />
        <Path d="M54 72 Q47 30 57 22 Q72 34 86 58Z" fill={L.innerEar} />
      </G>
    );
  if (L.retro) return <V1EarLeft />;
  if (L.fluff && !L.plainEars)
    // big, tall Maine Coon ears: lynx tufts on the tips and long fur growing out of them
    return (
      <G transform={undefined}>
        <Path d="M48 30 C45 20 49 11 55 7 C56 14 58 19 63 24Z" fill={L.earL} stroke={L.line} strokeWidth={2.5} strokeLinejoin="round" />
        <Path d="M42 84 Q32 34 54 20 Q74 28 98 56Z" fill={L.earL} stroke={L.line} strokeWidth={4} strokeLinejoin="round" />
        <Path d="M54 72 Q49 42 58 34 Q70 42 86 58Z" fill={L.innerEar} />
        <Path d="M58 72 q2 -14 10 -24 M66 74 q4 -12 13 -18 M52 68 q-1 -14 3 -26" stroke={L.whisker} strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.85} />
      </G>
    );
  if (L.tom)
    return (
      <>
        {/* smaller, set wider, with a little notch from his adventures */}
        <G transform={TOM_LIFT}>
        <Path d="M36 90 Q30 50 50 42 L55 50 L60 45 Q70 50 84 64Z" fill={L.earL} stroke={L.line} strokeWidth={4} strokeLinejoin="round" />
        <Path d="M46 80 Q44 60 52 55 Q62 58 72 66Z" fill={L.innerEar} />
        </G>
      </>
    );
  return (
    <>
      <Path d="M46 78 Q40 30 58 24 Q74 28 94 54Z" fill={L.earL} stroke={L.line} strokeWidth={4} strokeLinejoin="round" />
      <Path d="M56 66 Q54 42 62 38 Q72 44 82 56Z" fill={L.innerEar} />
    </>
  );
};
const EarRight = () => {
  const L = useLook();
  if (L.tallEars)
    // big, tall ears (Marble)
    return (
      <G transform={'translate(200 0) scale(-1 1)'}>
        <Path d="M42 84 Q30 14 54 6 Q78 18 98 56Z" fill={L.earR} stroke={L.line} strokeWidth={4} strokeLinejoin="round" />
        <Path d="M54 72 Q47 30 57 22 Q72 34 86 58Z" fill={L.innerEar} />
      </G>
    );
  if (L.retro) return <V1EarRight />;
  if (L.fluff && !L.plainEars)
    // big, tall Maine Coon ears: lynx tufts on the tips and long fur growing out of them
    return (
      <G transform={'translate(200 0) scale(-1 1)'}>
        <Path d="M48 30 C45 20 49 11 55 7 C56 14 58 19 63 24Z" fill={L.earR} stroke={L.line} strokeWidth={2.5} strokeLinejoin="round" />
        <Path d="M42 84 Q32 34 54 20 Q74 28 98 56Z" fill={L.earR} stroke={L.line} strokeWidth={4} strokeLinejoin="round" />
        <Path d="M54 72 Q49 42 58 34 Q70 42 86 58Z" fill={L.innerEar} />
        <Path d="M58 72 q2 -14 10 -24 M66 74 q4 -12 13 -18 M52 68 q-1 -14 3 -26" stroke={L.whisker} strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.85} />
      </G>
    );
  if (L.tom)
    return (
      <>
        <G transform={TOM_LIFT}>
        <Path d="M164 90 Q170 50 150 42 Q132 46 116 64Z" fill={L.earR} stroke={L.line} strokeWidth={4} strokeLinejoin="round" />
        <Path d="M154 80 Q156 60 148 55 Q138 58 128 66Z" fill={L.innerEar} />
        </G>
      </>
    );
  return (
    <>
      <Path d="M154 78 Q160 30 142 24 Q126 28 106 54Z" fill={L.earR} stroke={L.line} strokeWidth={4} strokeLinejoin="round" />
      <Path d="M144 66 Q146 42 138 38 Q128 44 118 56Z" fill={L.innerEar} />
    </>
  );
};

function Markings() {
  const L = useLook();
  if (L.patches === 'calico')
    return (
      <>
        <Path d="M30 60 Q70 46 92 62 Q88 100 80 160 L20 160Z" fill={ORANGE} />
        <Path d="M170 60 Q130 46 108 62 Q112 100 120 160 L180 160Z" fill={ORANGE} />
        <Path d="M86 50 Q100 44 114 50 Q108 64 100 72 Q92 64 86 50Z" fill={BLACK} />
      </>
    );
  if (L.patches === 'elegcalico')
    return (
      <>
        <Path d="M22 44 L96 44 Q86 78 64 94 Q44 106 20 112Z" fill={L.earL} />
        <Path d="M178 44 L116 44 Q124 76 140 100 Q154 120 180 134Z" fill={L.earR} />
        <Ellipse cx={48} cy={126} rx={18} ry={12} fill={L.earR} />
      </>
    );
  if (L.patches === 'cap')
    // orange cap over the ears and eyes, white blaze up the middle, faint stripes
    return (
      <>
        <Path d="M10 30 L190 30 L190 124 Q164 112 146 98 Q120 88 110 70 Q100 56 90 70 Q80 88 54 98 Q36 112 10 124Z" fill={L.cap ?? L.earL} />
        {L.stripe ? <Path d="M80 56 q3 8 1 15 M120 56 q-3 8 -1 15 M68 64 q4 6 3 12 M132 64 q-4 6 -3 12" stroke={L.stripe} strokeWidth={4} fill="none" strokeLinecap="round" /> : null}
      </>
    );
  if (L.patches === 'earpatch')
    // ginger patches around the ears, white face (Dyno)
    return (
      <>
        <Ellipse cx={62} cy={64} rx={26} ry={17} fill={L.cap ?? L.earR} transform="rotate(-18 62 64)" />
        <Ellipse cx={142} cy={62} rx={32} ry={20} fill={L.cap ?? L.earR} transform="rotate(16 142 62)" />
        <Ellipse cx={100} cy={56} rx={10} ry={6} fill={L.cap ?? L.earR} opacity={0.7} />
      </>
    );
  if (L.patches === 'points')
    // Siamese points: a soft dark mask over the muzzle and around the eyes
    return (
      <>
        <Ellipse cx={100} cy={126} rx={34} ry={27} fill={L.cap ?? L.earL} opacity={0.9} />
        <Ellipse cx={100} cy={118} rx={46} ry={22} fill={L.cap ?? L.earL} opacity={0.35} />
      </>
    );
  if (L.patches === 'blackcap')
    // a black cap: bigger on her left side (down to the eye), a smaller patch on the right, white parting
    return (
      <>
        <Path d="M10 20 L97 20 L97 50 Q94 62 86 70 Q74 76 62 82 Q44 88 10 96Z" fill={L.cap ?? L.earL} />
        <Path d="M103 20 L190 20 L190 128 Q170 120 156 108 Q146 96 132 90 Q118 84 112 72 Q104 60 103 50Z" fill={L.cap ?? L.earL} />
      </>
    );
  if (L.patches === 'band')
    // a tabby band across the forehead, out to the corners of the eyes, white everywhere else
    return (
      <>
        <Path d="M10 30 L190 30 L190 104 Q172 98 156 92 Q136 84 118 80 Q110 66 104 58 L100 64 L96 58 Q90 66 82 80 Q64 84 44 92 Q28 98 10 104Z" fill={L.cap ?? L.earL} />
        {L.stripe ? <Path d="M76 60 q3 8 2 14 M124 60 q-3 8 -2 14 M60 70 q4 6 4 12 M140 70 q-4 6 -4 12 M90 54 q2 6 0 10 M110 54 q-2 6 0 10" stroke={L.stripe} strokeWidth={4} fill="none" strokeLinecap="round" /> : null}
      </>
    );
  if (L.patches === 'tabby' && L.stripe)
    // classic tabby: the "M" on the forehead and stripes on the cheeks
    return (
      <>
        <Path d="M78 74 L84 56 L92 70 L100 54 L108 70 L116 56 L122 74" stroke={L.stripe} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M34 100 q12 2 20 8 M32 114 q12 0 20 6 M166 100 q-12 2 -20 8 M168 114 q-12 0 -20 6" stroke={L.stripe} strokeWidth={5} fill="none" strokeLinecap="round" />
        {L.muzzle ? <Ellipse cx={100} cy={134} rx={26} ry={16} fill={L.muzzle} /> : null}
      </>
    );
  if (L.patches === 'tortie')
    // tortoiseshell: a split face (marmalade on one side) with mottled patches on the other
    return (
      <>
        <Path d="M100 40 L190 40 L190 170 L106 170 Q98 140 104 112 Q110 84 100 40Z" fill={L.cap ?? L.earR} />
        <Ellipse cx={62} cy={84} rx={13} ry={8} fill={L.cap ?? L.earR} transform="rotate(-20 62 84)" />
        <Ellipse cx={46} cy={118} rx={8} ry={5} fill={L.cap ?? L.earR} />
        <Ellipse cx={80} cy={146} rx={9} ry={6} fill={L.stripe ?? L.earR} />
        <Ellipse cx={146} cy={136} rx={11} ry={6} fill={L.fur} />
        <Ellipse cx={156} cy={90} rx={7} ry={5} fill={L.fur} />
        <Ellipse cx={126} cy={70} rx={6} ry={4} fill={L.stripe ?? L.fur} />
      </>
    );
  if (L.git)
    return (
      <>
        <Ellipse cx={100} cy={137} rx={32} ry={21} fill={WHITE} />
        <G transform="translate(98 97) scale(1.08)">
          <BranchBrow />
        </G>
      </>
    );
  if (L.patches === 'tuxedo') return <Path d="M100 84 Q122 120 136 160 L64 160 Q78 120 100 84Z" fill={WHITE} />;
  if (L.patches === 'orange')
    return (
      <>
        <Ellipse cx={100} cy={138} rx={34} ry={22} fill={WHITE} />
        <Path d="M90 54 q2 9 0 16 M100 52 v19 M110 54 q-2 9 0 16" stroke="#DE8B45" strokeWidth={5} fill="none" strokeLinecap="round" />
      </>
    );
  return null;
}

/** Sleepy lids over both eyes: about half closed (lower with `low`). */
function HalfLids({ eyeY, low }: { eyeY: number; low?: boolean }) {
  const L = useLook();
  const y = eyeY + (low ? 4 : 0);
  return (
    <>
      {[72, 128].map((x) => (
        <React.Fragment key={x}>
          {/* the lid covers just the top of the eye, so markings around it stay */}
          <Path d={`M${x - 16} ${y} A16 18 0 0 1 ${x + 16} ${y} Q${x} ${y - 4} ${x - 16} ${y}Z`} fill={L.fur} stroke={L.line} strokeWidth={2} />
          <Path d={`M${x - 17} ${y} Q${x} ${y - 4} ${x + 17} ${y}`} stroke={L.line} strokeWidth={4} fill="none" strokeLinecap="round" />
        </React.Fragment>
      ))}
    </>
  );
}

/** Extra face markings: forehead stripes, a crown spot, a nose-bridge mask with whisker dots. */
function FaceMarks() {
  const L = useLook();
  return (
    <>
      {L.brow && L.browStyle === 'streaks' ? (
        <Path d="M88 54 q2 10 0 20 M96 52 q1 12 0 24 M104 52 q-1 12 0 24 M112 54 q-2 10 0 20 M64 88 q9 -7 18 -3 M118 85 q9 -4 18 3" stroke={L.brow} strokeWidth={4} fill="none" strokeLinecap="round" />
      ) : null}
      {L.brow && L.browStyle === 'arcs' ? (
        <Path d="M56 92 q15 -13 30 -4 M114 88 q15 -9 30 4 M100 62 v16" stroke={L.brow} strokeWidth={5} fill="none" strokeLinecap="round" />
      ) : null}
      {L.crownSpot ? <Ellipse cx={80} cy={58} rx={7} ry={5} fill={L.crownSpot} /> : null}
      {L.noseMask ? (
        <>
          <Path d="M95 82 Q100 78 105 82 L109 117 Q100 126 91 117Z" fill={L.noseMask} opacity={0.85} />
          {[[84, 131], [79, 137], [116, 131], [121, 137]].map(([x, y]) => (
            <Circle key={`${x}${y}`} cx={x} cy={y} r={1.8} fill={L.noseMask} />
          ))}
        </>
      ) : null}
    </>
  );
}

function Eye({ x, y, lx, ly }: { x: number; y: number; lx: number; ly: number }) {
  const L = useLook();
  return (
    <>
      <Ellipse cx={x} cy={y} rx={15} ry={17} fill={EYE_DARK} stroke={L.line} strokeWidth={2} />
      <Ellipse cx={x + lx * 0.5} cy={y + 6 + ly * 0.5} rx={12} ry={10} fill={L.iris} opacity={0.95} />
      <Ellipse cx={x + lx} cy={y + ly} rx={8} ry={11} fill={EYE_DARK} />
      <Circle cx={x - 5 + lx} cy={y - 7 + ly} r={5.5} fill="#FFFFFF" />
      <Circle cx={x + 5 + lx} cy={y + 8 + ly} r={2.5} fill="#FFFFFF" />
    </>
  );
}

function Head({ mood, blink, chewOpen, look, yawn, clip }: Face) {
  const L = useLook();
  const g = useGid('h');
  if (L.retro) return <V1Head mood={mood} blink={blink} chewOpen={chewOpen} look={look} yawn={yawn} clip={clip} />;
  const HD = L.tom ? HEAD_TOM : L.fluff ? HEAD_COON : L.chonk ? HEAD_CHONK : HEAD;
  const closed = mood === 'cheer' || mood === 'purr' || mood === 'eat' || blink || yawn;
  const lx = Math.max(-1, Math.min(1, look.x)) * 4;
  const ly = Math.max(-1, Math.min(1, look.y)) * 4;
  const sleeping = mood === 'sleep';
  const eyeY = mood === 'think' ? 104 : mood === 'hungry' ? 111 : 108;
  const lid = { stroke: L.lid, strokeWidth: 5, fill: 'none', strokeLinecap: 'round' as const };
  const ink = { stroke: L.ink, strokeWidth: 3, fill: 'none', strokeLinecap: 'round' as const };
  return (
    <G transform={L.tom ? TOM_LIFT : undefined}>
      <Shade id={g} />
      {L.fluff ? (
        <>
          <Path d={RUFF} fill={L.fur} stroke={L.line} strokeWidth={3.5} strokeLinejoin="round" />
          <Path d={RUFF_IN} fill={L.fluff} />
        </>
      ) : null}
      <Defs>
        <ClipPath id={clip}>
          <Path d={HD} />
        </ClipPath>
      </Defs>
      <Path d={HD} fill={`url(#${g})`} />
      <G clipPath={`url(#${clip})`}>
        <Markings />
        {L.eyePatch ? <Ellipse cx={130} cy={104} rx={25} ry={20} fill={L.eyePatch} transform="rotate(-12 130 104)" /> : null}
        <FaceMarks />
      </G>
      {/* cheek fluff */}
      <Path d={L.fluff || L.tom ? 'M0 0' : 'M36 118 l-8 4 l9 3 M164 118 l8 4 l-9 3'} stroke={L.line} strokeWidth={3} fill="none" strokeLinejoin="round" />
      <Path d={HD} fill="none" stroke={L.line} strokeWidth={4} />

      {/* eyes */}
      {mood === 'dizzy' ? (
        <>
          <Path d="M72 108 m-1 0 a1 1 0 1 1 2 0 a3 3 0 1 1 -6 0 a5 5 0 1 1 10 0 a7 7 0 1 1 -14 0 a9 9 0 1 1 18 0" {...lid} strokeWidth={3} />
          <Path d="M128 108 m-1 0 a1 1 0 1 1 2 0 a3 3 0 1 1 -6 0 a5 5 0 1 1 10 0 a7 7 0 1 1 -14 0 a9 9 0 1 1 18 0" {...lid} strokeWidth={3} />
        </>
      ) : mood === 'love' && !blink ? (
        <>
          <Path d={heart(72, 104, 1.25)} fill="#E0457B" stroke={L.line} strokeWidth={2.5} />
          <Path d={heart(128, 104, 1.25)} fill="#E0457B" stroke={L.line} strokeWidth={2.5} />
        </>
      ) : mood === 'drowsy' ? (
        // half awake: both eyes half open, lids drooping
        <>
          <Eye x={72} y={eyeY} lx={lx} ly={ly} />
          <Eye x={128} y={eyeY} lx={lx} ly={ly} />
          <HalfLids eyeY={eyeY} low />
        </>
      ) : closed ? (
        <>
          <Path d="M60 112 q12 -14 24 0" {...lid} />
          <Path d="M116 112 q12 -14 24 0" {...lid} />
        </>
      ) : sleeping ? (
        <>
          <Path d="M60 106 q12 10 24 0" {...lid} />
          <Path d="M116 106 q12 10 24 0" {...lid} />
        </>
      ) : (
        <>
          <Eye x={72} y={eyeY} lx={lx} ly={ly} />
          <Eye x={128} y={eyeY} lx={lx} ly={ly} />
          {mood === 'angry' ? (
            // grumpy brows slanting down to the middle
            <Path d={`M54 ${eyeY - 24} L88 ${eyeY - 14} M146 ${eyeY - 24} L112 ${eyeY - 14}`} stroke={L.lid} strokeWidth={6} strokeLinecap="round" />
          ) : null}
          {L.lids === 'half' ? (
            <HalfLids eyeY={eyeY} />
          ) : L.tom || L.lids ? (
            // heavy, laid-back lids: the cool tomcat look
            <>
              <Path d={`M52 ${eyeY - 22} H92 V${eyeY - 6} Q72 ${eyeY - 11} 52 ${eyeY - 6}Z M108 ${eyeY - 22} H148 V${eyeY - 6} Q128 ${eyeY - 11} 108 ${eyeY - 6}Z`} fill={L.fur} />
              <Path d={`M56 ${eyeY - 6} Q72 ${eyeY - 11} 88 ${eyeY - 6} M112 ${eyeY - 6} Q128 ${eyeY - 11} 144 ${eyeY - 6}`} stroke={L.line} strokeWidth={3.5} fill="none" strokeLinecap="round" />
            </>
          ) : null}
        </>
      )}

      {L.fringe ? (
        // a shaggy fringe from the top of the head down over both eyes (Motmot), clipped to the head
        <G clipPath={`url(#${clip})`}>
          <Path d="M20 0 H180 V120 L184 124 Q177 134 170 120 Q163 128 156 124 Q149 134 142 120 Q135 128 128 124 Q121 134 114 120 Q107 128 100 124 Q93 134 86 120 Q79 128 72 124 Q65 134 58 120 Q51 128 44 124 Q37 134 30 122 L20 120Z" fill={L.fur} />
          <Path d="M62 70 q4 26 0 52 M82 64 q3 30 -1 60 M100 62 q1 32 -2 64 M118 64 q-3 30 1 60 M138 70 q-4 26 0 52" stroke={L.fluff ?? L.shade} strokeWidth={5} fill="none" strokeLinecap="round" />
          <Path d="M30 122 Q37 134 44 124 Q51 128 58 120 Q65 134 72 124 Q79 128 86 120 Q93 134 100 124 Q107 128 114 120 Q121 134 128 124 Q135 128 142 120 Q149 134 156 124 Q163 128 170 120 Q177 134 184 124" stroke={L.shade} strokeWidth={3} fill="none" strokeLinecap="round" />
        </G>
      ) : null}
      {L.glasses && mood !== 'sleep' ? (
        <Path d="M54 108 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0 M110 108 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0 M90 106 q10 -6 20 0" stroke={L.patches === 'elegcalico' ? '#D6A44B' : '#C9B8F0'} strokeWidth={L.patches === 'elegcalico' ? 2.6 : 3} fill="none" />
      ) : null}
      {/* blush */}
      <Ellipse cx={52} cy={130} rx={12} ry={7} fill="#F58BB0" opacity={mood === 'purr' || mood === 'love' ? 0.75 : 0.45} />
      <Ellipse cx={148} cy={130} rx={12} ry={7} fill="#F58BB0" opacity={mood === 'purr' || mood === 'love' ? 0.75 : 0.45} />

      {L.fluff && L.muzzle ? (
        // the square Maine Coon muzzle: puffy whisker pads and a strong chin
        <>
          <Ellipse cx={100} cy={143} rx={10} ry={7} fill={L.muzzle ?? L.fluff} />
          <Ellipse cx={89} cy={133} rx={13} ry={9.5} fill={L.muzzle ?? L.fluff} />
          <Ellipse cx={111} cy={133} rx={13} ry={9.5} fill={L.muzzle ?? L.fluff} />
        </>
      ) : null}
      {/* nose + mouth */}
      <Path d={L.smudge || L.bigNose ? 'M93 123 Q100 119 107 123 Q100 131 93 123Z' : 'M95 124 Q100 121 105 124 Q100 130 95 124Z'} fill={L.nose} />
      {L.smudge ? <Ellipse cx={85} cy={130} rx={4.5} ry={3} fill={L.smudge} /> : null}
      {yawn ? (
        <Ellipse cx={100} cy={137} rx={9} ry={10} fill={MOUTH_PINK} stroke={L.ink} strokeWidth={3} />
      ) : mood === 'dizzy' ? (
        <Path d="M88 133 q6 -5 12 0 q6 5 12 0" {...ink} />
      ) : mood === 'eat' ? (
        chewOpen ? (
          <Ellipse cx={100} cy={134} rx={8} ry={6} fill={MOUTH_PINK} stroke={L.ink} strokeWidth={3} />
        ) : (
          <Path d="M90 131 q5 6 10 0 q5 6 10 0" {...ink} strokeWidth={3.5} />
        )
      ) : mood === 'hungry' ? (
        <>
          <Path d="M90 131 q5 6 10 0 q5 6 10 0" {...ink} />
          <Path d="M97 135 q3 8 6 0 z" fill="#F07A9A" stroke={L.ink} strokeWidth={2} />
        </>
      ) : mood === 'cheer' || mood === 'love' ? (
        <Path d="M89 130 q11 16 22 0 q-11 4 -22 0 z" fill={MOUTH_PINK} stroke={L.ink} strokeWidth={3} strokeLinejoin="round" />
      ) : mood === 'angry' ? (
        <Path d="M90 137 q10 -8 20 0" {...ink} strokeWidth={3.5} />
      ) : mood === 'think' ? (
        <Circle cx={100} cy={134} r={4} fill="none" stroke={L.ink} strokeWidth={3} />
      ) : sleeping ? (
        <Path d="M95 133 h10" {...ink} />
      ) : L.tooth === 'grin' ? (
        <Path d="M86 129 q14 20 28 0 q-14 4 -28 0 z" fill={MOUTH_PINK} stroke={L.ink} strokeWidth={3} strokeLinejoin="round" />
      ) : (
        <Path d="M90 131 q5 6 10 0 q5 6 10 0" {...ink} />
      )}
      {L.tooth && !yawn && !sleeping && !['eat', 'think', 'dizzy'].includes(mood) ? <Teeth style={L.tooth} open={mood === 'cheer' || mood === 'love' || L.tooth === 'grin'} /> : null}

      {/* whiskers */}
      <Path d="M26 124 l16 2 M28 134 l15 -3 M174 124 l-16 2 M172 134 l-15 -3" stroke={L.whisker} strokeWidth={2} strokeLinecap="round" opacity={0.8} />

      {/* collar with a little bell */}
      {L.collar ? (
        <>
          <Path d="M62 152 Q100 172 138 152" stroke={L.collar} strokeWidth={8} fill="none" strokeLinecap="round" />
          {L.git ? (
            <G transform="translate(100 165) scale(0.8)">
              <DotTag />
            </G>
          ) : (
            <>
              <Circle cx={100} cy={166} r={7} fill="#F6CF3E" stroke={L.line} strokeWidth={2.5} />
              <Path d="M95 166 h10" stroke={L.line} strokeWidth={2} />
            </>
          )}
        </>
      ) : null}
    </G>
  );
}

/** A cat paw seen from the front: a soft dome with three little toes along the bottom. */
export const pawPath = (cx: number, top: number, w = 30) => {
  const k = w / 30;
  const X = (dx: number) => (cx + dx * k).toFixed(1);
  const Y = (dy: number) => (top + dy * k).toFixed(1);
  return `M${X(-15)} ${Y(12)} C${X(-16)} ${Y(3)} ${X(-8)} ${Y(0)} ${X(0)} ${Y(0)} C${X(8)} ${Y(0)} ${X(16)} ${Y(3)} ${X(15)} ${Y(12)} Q${X(13)} ${Y(17.5)} ${X(5)} ${Y(15)} Q${X(0)} ${Y(18.5)} ${X(-5)} ${Y(15)} Q${X(-13)} ${Y(17.5)} ${X(-15)} ${Y(12)}Z`;
};
export const toeLines = (cx: number, top: number, w = 30) => {
  const k = w / 30;
  return `M${(cx - 5 * k).toFixed(1)} ${(top + 15 * k).toFixed(1)} l${(0.8 * k).toFixed(1)} ${(-5.5 * k).toFixed(1)} M${(cx + 5 * k).toFixed(1)} ${(top + 15 * k).toFixed(1)} l${(-0.8 * k).toFixed(1)} ${(-5.5 * k).toFixed(1)}`;
};
/** Daro's teeth: a chipped front tooth (the left one has a big corner missing). */
function Teeth({ style, open }: { style: 'buck' | 'fang' | 'grin'; open: boolean }) {
  const t = { fill: '#FFFDF9', stroke: '#3A2F3F', strokeWidth: 1.4, strokeLinejoin: 'round' as const };
  if (open && style === 'grin')
    // a wide grin: two big front teeth along the top, the left one chipped
    return (
      <>
        <Path d="M92.6 130.6 H99.4 V138.4 H96.6 L92.6 134.2 Z" {...t} />
        <Path d="M100.6 130.6 H107.4 V137.2 Q104 140 100.6 137.2 Z" {...t} />
      </>
    );
  if (open)
    return (
      <>
        <Path d="M94 131.2 H99.4 V136.6 H97.2 L94 133.8 Z" {...t} />
        <Path d="M100.6 131.2 H106 V135.6 Q103.3 137.6 100.6 135.6 Z" {...t} />
      </>
    );
  if (style === 'fang')
    // one fang peeking out, its tip chipped flat
    return <Path d="M91 132.4 L98.6 133.2 L97 140.6 L93.2 141.6 Z" {...t} />;
  // two buck teeth under the "w"; the left one chipped
  return (
    <>
      <Path d="M94.2 132 H99.6 V140.4 H97.4 L94.2 136.2 Z" {...t} />
      <Path d="M100.4 132 H105.8 V139.2 Q103.1 142 100.4 139.2 Z" {...t} />
    </>
  );
}

const Foot = ({ cx }: { cx: number }) => {
  const L = useLook();
  if (L.retro) return <V1Foot cx={cx} />;
  const w = L.fluff ? 34 : 30;
  return (
    <>
      <Path d={pawPath(cx, 181, w)} fill={L.feet} stroke={L.line} strokeWidth={3.5} strokeLinejoin="round" />
      <Path d={toeLines(cx, 181, w)} stroke={L.line} strokeWidth={2.2} strokeLinecap="round" />
      {L.pawSpot && cx > 100 ? <Ellipse cx={cx + 4} cy={189} rx={5.5} ry={4} fill={L.pawSpot} /> : null}
      {L.fluff ? <Path d={`M${cx - 6} 197 l-2 3 M${cx} 198 v3 M${cx + 6} 197 l2 3`} stroke={L.line} strokeWidth={2} strokeLinecap="round" /> : null}
    </>
  );
};
type ArmDef = { d: string; tip: [number, number]; rot: number };
const Arm = ({ a }: { a: ArmDef }) => {
  const L = useLook();
  const [x, y] = a.tip;
  return (
    <>
      <Path d={a.d} stroke={L.line} strokeWidth={20} strokeLinecap="round" fill="none" />
      <Path d={a.d} stroke={L.feet} strokeWidth={12} strokeLinecap="round" fill="none" />
      {/* the paw at the end of the arm, toes pointing out */}
      <G rotation={a.rot + 180} origin={`${x}, ${y}`}>
        <Path d={pawPath(x, y - 8, 24)} fill={L.feet} stroke={L.line} strokeWidth={3} strokeLinejoin="round" />
        <Path d={toeLines(x, y - 8, 24)} stroke={L.line} strokeWidth={2} strokeLinecap="round" />
      </G>
    </>
  );
};
const ARM: Record<'wave' | 'cheerL' | 'cheerR' | 'think' | 'scratch', ArmDef> = {
  wave: { d: 'M140 160 q20 -20 26 -46', tip: [166, 114], rot: 15 },
  cheerL: { d: 'M62 162 q-20 -18 -24 -44', tip: [38, 118], rot: -15 },
  cheerR: { d: 'M138 162 q20 -18 24 -44', tip: [162, 118], rot: 15 },
  think: { d: 'M118 168 q4 -14 -6 -28', tip: [112, 140], rot: -20 },
  scratch: { d: 'M140 160 q22 2 36 -10', tip: [176, 150], rot: 70 },
};

function Paws({ mood }: { mood: Mood }) {
  if (mood === 'wave')
    return (
      <>
        <Arm a={ARM.wave} />
        <Foot cx={80} />
      </>
    );
  if (mood === 'scratch')
    return (
      <>
        <Arm a={ARM.scratch} />
        <Foot cx={80} />
      </>
    );
  if (mood === 'cheer')
    return (
      <>
        <Arm a={ARM.cheerL} />
        <Arm a={ARM.cheerR} />
      </>
    );
  if (mood === 'think')
    return (
      <>
        <Arm a={ARM.think} />
        <Foot cx={80} />
      </>
    );
  return (
    <>
      <Foot cx={80} />
      <Foot cx={120} />
    </>
  );
}

function Extras({ mood }: { mood: Mood }) {
  return (
    <>
      {mood === 'cheer' ? (
        <>
          <Polygon points="24,40 29,52 42,54 32,62 35,75 24,68 13,75 16,62 6,54 19,52" fill={BRAND} stroke={PLUM} strokeWidth={2.5} />
          <Polygon points="176,30 180,40 190,41 182,48 185,58 176,52 167,58 170,48 162,41 172,40" fill={BRAND} stroke={PLUM} strokeWidth={2.5} />
        </>
      ) : null}
      {mood === 'angry' ? (
        // a little cartoon anger mark
        <Path d="M160 26 q8 8 0 16 M184 26 q-8 8 0 16 M164 22 q8 -8 16 0 M164 46 q8 8 16 0" stroke="#E0457B" strokeWidth={4.5} fill="none" strokeLinecap="round" />
      ) : null}
      {mood === 'scratch' ? (
        <SvgText x={136} y={34} fontSize={20} fontWeight="900" fill={BRAND} stroke={PLUM} strokeWidth={1.2}>scritch!</SvgText>
      ) : null}
      {mood === 'think' ? (
        <SvgText x={168} y={48} fontSize={40} fontWeight="900" fill={BRAND} stroke={PLUM} strokeWidth={2}>?</SvgText>
      ) : null}
      {mood === 'sleep' ? (
        <>
          <SvgText x={150} y={40} fontSize={26} fontWeight="900" fill={BRAND} stroke={PLUM} strokeWidth={1.5}>z</SvgText>
          <SvgText x={168} y={22} fontSize={34} fontWeight="900" fill={BRAND} stroke={PLUM} strokeWidth={1.5}>Z</SvgText>
        </>
      ) : null}
      {mood === 'purr' ? (
        <SvgText x={150} y={44} fontSize={22} fontWeight="900" fill={BRAND} stroke={PLUM} strokeWidth={1.2}>prr</SvgText>
      ) : null}
      {mood === 'love' ? (
        <>
          <Path d={heart(28, 40, 0.9)} fill="#E0457B" stroke={PLUM} strokeWidth={2} />
          <Path d={heart(172, 30, 0.8)} fill="#E0457B" stroke={PLUM} strokeWidth={2} />
        </>
      ) : null}
      {mood === 'encourage' ? (
        <Path d="M170 46 c-6 -10 -20 -4 -14 8 l14 12 l14 -12 c6 -12 -8 -18 -14 -8 z" fill={BRAND} stroke={PLUM} strokeWidth={3} />
      ) : null}
    </>
  );
}

// ---------- the animated cat: each moving part is its own layer, animated on the native thread ----------
function Layer({ size, style, children }: { size: number; style?: object; children: React.ReactNode }) {
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        {children}
      </Svg>
    </Animated.View>
  );
}

const loop = (v: Animated.Value, ms: number, from = -1, to = 1) =>
  Animated.loop(
    Animated.sequence([
      Animated.timing(v, { toValue: to, duration: ms / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(v, { toValue: from, duration: ms / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]),
  );

function AliveCat({ size, face, wear }: { size: number; face: Face; wear?: Outfit | null }) {
  const look = useLook();
  const reduced = useReducedMotion();
  const { mood } = face;
  const tail = useRef(new Animated.Value(0)).current;
  const ear = useRef(new Animated.Value(0)).current;
  const pawA = useRef(new Animated.Value(0)).current;
  const pawB = useRef(new Animated.Value(0)).current;
  const extra = useRef(new Animated.Value(0)).current;
  const k = size / 200;
  const sleeping = mood === 'sleep';
  const excited = mood === 'cheer' || mood === 'love' || mood === 'eat';
  const tempo = sleeping ? 'sleep' : excited ? 'fast' : mood === 'purr' ? 'slow' : 'calm';

  // Tail: always swishing; speed follows her mood.
  useEffect(() => {
    if (reduced) return;
    const a = loop(tail, tempo === 'sleep' ? 4200 : tempo === 'fast' ? 520 : tempo === 'slow' ? 2600 : 1800);
    a.start();
    return () => a.stop();
  }, [tempo, reduced, tail]);

  // Ears: a little twitch every few seconds (not while asleep).
  useEffect(() => {
    if (reduced || sleeping) return;
    let t: ReturnType<typeof setTimeout>;
    const twitch = () => {
      Animated.sequence([
        Animated.timing(ear, { toValue: 1, duration: 110, useNativeDriver: true }),
        Animated.timing(ear, { toValue: 0, duration: 180, useNativeDriver: true }),
        Animated.timing(ear, { toValue: 0.6, duration: 90, useNativeDriver: true }),
        Animated.timing(ear, { toValue: 0, duration: 140, useNativeDriver: true }),
      ]).start();
      t = setTimeout(twitch, 2600 + Math.random() * 4200);
    };
    t = setTimeout(twitch, 1500 + Math.random() * 2000);
    return () => clearTimeout(t);
  }, [reduced, sleeping, ear]);

  // Paws: kneading when purring, waving, cheering arms.
  useEffect(() => {
    pawA.setValue(0);
    pawB.setValue(0);
    if (reduced) return;
    let a: Animated.CompositeAnimation | null = null;
    if (mood === 'purr')
      a = Animated.loop(
        Animated.sequence([
          Animated.timing(pawA, { toValue: 1, duration: 260, useNativeDriver: true }),
          Animated.timing(pawA, { toValue: 0, duration: 260, useNativeDriver: true }),
          Animated.timing(pawB, { toValue: 1, duration: 260, useNativeDriver: true }),
          Animated.timing(pawB, { toValue: 0, duration: 260, useNativeDriver: true }),
        ]),
      );
    else if (mood === 'wave') a = loop(pawA, 620);
    else if (mood === 'scratch') a = loop(pawA, 230);
    else if (mood === 'cheer') a = Animated.parallel([loop(pawA, 420), loop(pawB, 420)]);
    a?.start();
    return () => a?.stop();
  }, [mood, reduced, pawA, pawB]);

  // Extras: floating Zzz, pulsing hearts and stars.
  useEffect(() => {
    extra.setValue(0);
    if (reduced) return;
    const a = Animated.loop(Animated.timing(extra, { toValue: 1, duration: sleeping ? 2200 : 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }));
    a.start();
    return () => a.stop();
  }, [sleeping, reduced, extra]);

  const rot = (v: Animated.Value, a: number, b: number) => ({ rotate: v.interpolate({ inputRange: [-1, 1], outputRange: [`${a}deg`, `${b}deg`] }) });
  const tailAmp = sleeping ? [-3, 4] : tempo === 'fast' ? [-14, 18] : [-9, 13];
  const footLift = (v: Animated.Value) => ({ transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -7 * k] }) }] });

  return (
    <View style={{ width: size, height: size }}>
      <Layer size={size} style={{ transformOrigin: '73% 88%', transform: [rot(tail, tailAmp[0], tailAmp[1])] }}>
        <Tail />
      </Layer>
      <Layer size={size}>
        <Body />
        {wear ? <ClassicWear look={look} what={wear} /> : null}
        <EarRight />
      </Layer>
      <Layer size={size} style={{ transformOrigin: '36% 28%', transform: [{ rotate: ear.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-16deg'] }) }] }}>
        <EarLeft />
      </Layer>
      <Layer size={size}>
        <Head {...face} />
        {wear ? <ClassicWear look={look} what={wear} front /> : null}
      </Layer>
      {mood === 'scratch' ? (
        <>
          <Layer size={size}>
            <Foot cx={80} />
          </Layer>
          <Layer size={size} style={{ transformOrigin: '70% 80%', transform: [rot(pawA, -24, 16)] }}>
            <Arm a={ARM.scratch} />
          </Layer>
        </>
      ) : mood === 'wave' ? (
        <>
          <Layer size={size}>
            <Foot cx={80} />
          </Layer>
          <Layer size={size} style={{ transformOrigin: '70% 80%', transform: [rot(pawA, -16, 10)] }}>
            <Arm a={ARM.wave} />
          </Layer>
        </>
      ) : mood === 'cheer' ? (
        <>
          <Layer size={size} style={{ transformOrigin: '31% 81%', transform: [rot(pawA, -10, 12)] }}>
            <Arm a={ARM.cheerL} />
          </Layer>
          <Layer size={size} style={{ transformOrigin: '69% 81%', transform: [rot(pawB, 10, -12)] }}>
            <Arm a={ARM.cheerR} />
          </Layer>
        </>
      ) : mood === 'think' ? (
        <Layer size={size}>
          <Paws mood={mood} />
        </Layer>
      ) : (
        <>
          <Layer size={size} style={footLift(pawA)}>
            <Foot cx={80} />
          </Layer>
          <Layer size={size} style={footLift(pawB)}>
            <Foot cx={120} />
          </Layer>
        </>
      )}
      <Layer
        size={size}
        style={
          sleeping
            ? { opacity: extra.interpolate({ inputRange: [0, 1], outputRange: [1, 0.35] }), transform: [{ translateY: extra.interpolate({ inputRange: [0, 1], outputRange: [0, -14 * k] }) }] }
            : { transformOrigin: '50% 30%', transform: [{ scale: extra.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.08, 1] }) }] }
        }
      >
        <Extras mood={mood} />
      </Layer>
    </View>
  );
}

/** Clothes on a Classic cat (made for the drawn looks, so they are moved onto this head). */
const ClassicWear = ({ look, what, front }: { look: CatLook; what: Outfit; front?: boolean }) => (
  <G transform={look.retro ? 'translate(100 84) scale(0.78)' : `translate(100 ${look.tom ? 86 : 94}) scale(${look.tom || look.chonk ? 0.98 : 0.9})`}>
    <Wear what={what} front={front} />
  </G>
);

const STRAIGHT = { x: 0, y: 0 };

export function Mascot({
  mood: asked = 'happy',
  size = 140,
  blink: blinkNow = false,
  chewOpen = false,
  tapToMeow = true,
  look: lookAt = STRAIGHT,
  yawn: yawnNow = false,
  alive = false,
  paws = true,
  cat,
  lookOverride,
  name,
  pose: posed,
  acts = true,
  skit,
  flip: turned,
  walking: moving,
  face: faceOnly,
  rim,
  wear,
  shiny,
}: {
  /** Normal and Realistic only: a pose of its own, facing right, legs moving, just the face, light from one side */
  pose?: PoseName;
  flip?: boolean;
  walking?: boolean;
  /** plays little scenes by itself when it has nothing else to do */
  acts?: boolean;
  /** play this scene now (a new `k` for a new one) */
  skit?: { name: Skit; k: number } | null;
  face?: boolean;
  rim?: Rim;
  /** clothes; by default what this cat is wearing at home (null = nothing) */
  wear?: Outfit | null;
  /** sparkling clean */
  shiny?: boolean;
  /** draw a one-off look (Story Mode NPCs) instead of a cat from CATS */
  lookOverride?: CatLook;
  /** name used in the accessibility label with lookOverride */
  name?: string;
  /** draw her paws and arms (off when something else draws them, e.g. the peek card) */
  paws?: boolean;
  mood?: Mood;
  size?: number;
  /** which cat to draw (defaults to the one chosen in Cats) */
  cat?: CatId;
  /** eyes briefly closed (idle blinking) */
  blink?: boolean;
  /** mouth open while chewing */
  chewOpen?: boolean;
  tapToMeow?: boolean;
  /** where she's looking, -1..1 on each axis (pupils follow) */
  look?: { x: number; y: number };
  /** big sleepy yawn */
  yawn?: boolean;
  /** tail, ears, paws and extras move on their own */
  alive?: boolean;
}) {
  const raw = useId().replace(/[^a-zA-Z0-9]/g, '');
  // every cat big enough to see breathes; a happy one bounces, a waving one sways, and a tap makes it hop
  const lively = size >= 56 && !moving;
  const trick = useTricks(size);
  const still = useReducedMotion();
  // scenes only for a cat with nothing else to do: the whole cat, standing there, looking at nobody
  const free = lively && !still && size >= 78 && !faceOnly && paws && !posed && !yawnNow && !chewOpen && (asked === 'happy' || asked === 'wave') && Math.abs(lookAt.x) + Math.abs(lookAt.y) < 0.1;
  const scene = useSkit(free, trick.play, skit);
  const now = scene.now;
  const mood = now?.mood ?? (now ? 'happy' : asked);
  // the drawn cats turn around for real; Classic has only one side
  const drawn = !!useApp().colors.skin && size >= 78 && !faceOnly && !still;
  const turn = useTurn(!!turned, !!moving, drawn && !posed && !['sleep', 'drowsy', 'purr'].includes(mood));
  const pose = now ? now.pose : turn.via ?? posed;
  const flip = now?.flip ? !turn.flip : turn.flip;
  const walking = moving && !turn.via;
  const look = now?.look ?? lookAt;
  const blink = now?.blink ?? blinkNow;
  const yawn = now?.yawn ?? yawnNow;
  // a small soft landing whenever it sits down another way, so one drawing does not just jump to the next
  const settle = useRef(new Animated.Value(1)).current;
  const shape = `${mood}${pose ?? ''}`;
  const before = useRef(shape);
  useEffect(() => {
    if (before.current === shape) return;
    before.current = shape;
    if (!lively || still) return;
    settle.setValue(0);
    const a = Animated.spring(settle, { toValue: 1, speed: 16, bounciness: 4, useNativeDriver: true });
    a.start();
    return () => {
      a.stop();
      settle.setValue(1);
    };
  }, [shape, lively, still, settle]);
  const breath = useLoop(mood === 'sleep' ? 3800 : mood === 'cheer' || mood === 'love' ? 700 : 1900, lively);
  // a tap makes it do the next trick or scene; left alone, it thinks of one by itself now and then
  const taps = useRef(0);
  const jump = () => {
    const n = taps.current++;
    if (free && n % 3 !== 0) scene.start(SKITS[(n - 1 - Math.floor(n / 3)) % SKITS.length]);
    else trick.play(n % 15 === 12 ? 'flip' : quietTrick());
  };
  const restless = acts && lively && !still && asked !== 'sleep';
  useEffect(() => {
    if (!restless) return;
    let t: ReturnType<typeof setTimeout>;
    const next = () => {
      t = setTimeout(() => {
        const s = anySkit();
        if (free && Math.random() < 0.88) {
          scene.start(s);
          wait = skitMs(s);
        } else {
          trick.play(quietTrick());
          wait = 1000;
        }
        next();
      }, wait + 4000 + Math.random() * 6000);
    };
    let wait = 0;
    next();
    return () => clearTimeout(t);
  }, [restless, free, trick.play, scene.start]);
  const bouncy = mood === 'cheer' || mood === 'love';
  const move = {
    transformOrigin: '50% 90%',
    transform: [
      { translateY: breath.interpolate({ inputRange: [0, 1], outputRange: [0, bouncy ? -size * 0.05 : 0] }) },
      { rotate: breath.interpolate({ inputRange: [0, 1], outputRange: mood === 'wave' ? ['-1.5deg', '1.5deg'] : ['0deg', '0deg'] }) },
      { scaleY: breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.045] }) },
      { scaleX: breath.interpolate({ inputRange: [0, 1], outputRange: [1, 0.98] }) },
      { scaleY: settle.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) },
      { scaleX: settle.interpolate({ inputRange: [0, 1], outputRange: [1.02, 1] }) },
    ],
  };
  const face: Face = { mood, blink, chewOpen, look, yawn, clip: `head${raw}` };
  const v = useAppear(380);
  const { state, colors } = useApp();
  const c = cat ? catById(cat) : currentCat(state);
  const lk = lookOverride ?? c.look;
  const skin = colors.skin;
  const Picture = skin?.cat === 'mochi' ? MochiPicture : skin?.cat === 'origami' ? OrigamiPicture : skin?.cat === 'pixel' ? PixelPicture : CatPicture;
  const outfit = wear !== undefined ? wear : lookOverride ? null : state.pet.wear?.[c.id] ?? null;

  return (
    <LookCtx.Provider value={lookOverride ?? c.look}>
    <Animated.View style={popStyle(v)}>
      <Animated.View style={move}>
      <Animated.View style={trick.style}>
      <Pressable
        disabled={!tapToMeow}
        onPress={() => {
          jump();
          playSfx('meow');
        }}
        accessibilityRole={tapToMeow ? 'imagebutton' : 'image'}
        accessibilityLabel={tapToMeow ? `${lookOverride ? name ?? 'A cat' : c.name} the cat. Tap to say hi.` : `${lookOverride ? name ?? 'A cat' : c.name} the cat`}
      >
        {skin ? (
          <Picture
            look={lk}
            g={skin.cat === 'storybook' ? 'storybook' : skin.look}
            mood={mood}
            size={size}
            pose={pose}
            flip={flip}
            walking={walking}
            blink={blink}
            chewOpen={chewOpen}
            yawn={yawn}
            gaze={look}
            wear={outfit}
            rim={rim}
            alive={alive}
            face={faceOnly ?? size < 78}
            shiny={shiny}
            nod={now?.nod}
          />
        ) : alive ? (
          <AliveCat size={size} face={face} wear={outfit} />
        ) : (
          <Svg width={size} height={size} viewBox="0 0 200 200">
            <Tail />
            <Body />
            {outfit ? <ClassicWear look={lk} what={outfit} /> : null}
            <EarLeft />
            <EarRight />
            <Head {...face} />
            {outfit ? <ClassicWear look={lk} what={outfit} front /> : null}
            {paws ? <Paws mood={mood} /> : null}
            <Extras mood={mood} />
          </Svg>
        )}
      </Pressable>
      </Animated.View>
      </Animated.View>
      {now?.puff ? <Puff k={scene.n} icon={now.puff} color="#E0508F" size={size} /> : null}
    </Animated.View>
    </LookCtx.Provider>
  );
}

/** Mascot with a speech bubble underneath (stacked, so nothing needs side-panning). */
export function MascotSays({
  mood = 'happy',
  size = 130,
  alive = false,
  children,
}: {
  mood?: Mood;
  size?: number;
  alive?: boolean;
  children: React.ReactNode;
}) {
  const { colors } = useApp();
  const room = useContext(RoomContext);
  return (
    <View style={{ alignItems: 'center', gap: 0 }}>
      <Mascot mood={mood} size={size} alive={alive} />
      <View
        style={{
          width: 0,
          height: 0,
          borderLeftWidth: 14,
          borderRightWidth: 14,
          borderBottomWidth: 14,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderBottomColor: colors.brand,
        }}
      />
      <View
        style={{
          alignSelf: 'stretch',
          backgroundColor: colors.surface,
          borderColor: colors.brand,
          borderWidth: 3,
          borderRadius: 22,
          padding: space.md,
          gap: space.sm,
        }}
      >
        <RoomContext.Provider value={room - 44}>{children}</RoomContext.Provider>
      </View>
    </View>
  );
}
