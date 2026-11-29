import React from 'react';
import { ClipPath, Defs, Ellipse, G, Path, Polygon } from 'react-native-svg';
import { BRAND } from '../theme';
import type { Mood } from './Mascot';

// MengV1: the very first Meng, kept exactly as she was drawn in v1 (flat shapes, pointy ears,
// thick dark outline). A secret cat, unlocked by finishing the tour.
const PLUM = '#1B1420';
const WHITE = '#FFFDF9';
const ORANGE = '#F2A65A';
const BLACK = '#2B2230';
const PINK = '#F5A9C0';
const GOLD = '#D9B44A';

type Face = { mood: Mood; blink: boolean; chewOpen: boolean; look: { x: number; y: number }; yawn: boolean; clip: string };

const heart = (cx: number, cy: number, k = 1) =>
  `M${cx} ${cy + 7 * k} c-7 -5 -11 -9 -11 -14 c0 -5 6 -8 11 -3 c5 -5 11 -2 11 3 c0 5 -4 9 -11 14 z`;

// ---------- drawing pieces (shared by the still and the animated cat) ----------
export const V1Tail = () => (
  <>
    <Path d="M146 176 q34 -6 30 -40 q-2 -10 -10 -8" fill="none" stroke={PLUM} strokeWidth={13} strokeLinecap="round" />
    <Path d="M146 176 q34 -6 30 -40 q-2 -10 -10 -8" fill="none" stroke={BLACK} strokeWidth={7} strokeLinecap="round" />
  </>
);
export const V1Body = () => (
  <>
    <Ellipse cx={100} cy={168} rx={50} ry={30} fill={WHITE} stroke={PLUM} strokeWidth={5} />
    <Path d="M122 146 q26 4 26 26 q-16 8 -30 -2 q2 -14 4 -24 z" fill={ORANGE} />
  </>
);
export const V1EarLeft = () => (
  <>
    <Polygon points="50,66 58,16 94,46" fill={BLACK} stroke={PLUM} strokeWidth={5} strokeLinejoin="round" />
    <Polygon points="62,52 64,32 79,46" fill={WHITE} opacity={0.9} />
  </>
);
export const V1EarRight = () => (
  <>
    <Polygon points="150,66 142,16 106,46" fill={ORANGE} stroke={PLUM} strokeWidth={5} strokeLinejoin="round" />
    <Polygon points="138,52 136,32 121,46" fill={WHITE} opacity={0.9} />
  </>
);

export function V1Head({ mood, blink, chewOpen, look, yawn, clip }: Face) {
  const closed = mood === 'cheer' || mood === 'purr' || mood === 'eat' || blink || yawn;
  const lx = Math.max(-1, Math.min(1, look.x)) * 4;
  const ly = Math.max(-1, Math.min(1, look.y)) * 4;
  const sleeping = mood === 'sleep';
  const eyeY = mood === 'think' ? 90 : mood === 'hungry' ? 97 : 94;
  return (
    <>
      <Defs>
        <ClipPath id={clip}>
          <Ellipse cx={100} cy={92} rx={56} ry={48} />
        </ClipPath>
      </Defs>
      {/* head: orange on both sides, white blaze down the middle, black forehead spot */}
      <Ellipse cx={100} cy={92} rx={56} ry={48} fill={WHITE} />
      <G clipPath={`url(#${clip})`}>
        <Ellipse cx={62} cy={80} rx={40} ry={42} fill={ORANGE} />
        <Ellipse cx={138} cy={80} rx={40} ry={42} fill={ORANGE} />
        <Path d="M90 44 L110 44 L122 104 L78 104 Z" fill={WHITE} />
        <Ellipse cx={100} cy={120} rx={34} ry={22} fill={WHITE} />
        <Ellipse cx={62} cy={136} rx={20} ry={14} fill={WHITE} />
        <Ellipse cx={138} cy={136} rx={20} ry={14} fill={WHITE} />
        <Path d="M84 44 Q100 36 116 44 Q108 56 100 66 Q92 56 84 44 Z" fill={BLACK} />
        <Ellipse cx={120} cy={123} rx={11} ry={7} fill={ORANGE} />
      </G>
      <Ellipse cx={100} cy={92} rx={56} ry={48} fill="none" stroke={PLUM} strokeWidth={5} />

      {/* cheeks */}
      <Ellipse cx={64} cy={112} rx={9} ry={5} fill={BRAND} opacity={0.7} />
      <Ellipse cx={136} cy={112} rx={9} ry={5} fill={BRAND} opacity={0.7} />
      {mood === 'purr' ? (
        <>
          <Ellipse cx={64} cy={112} rx={12} ry={7} fill="#F07A9A" opacity={0.55} />
          <Ellipse cx={136} cy={112} rx={12} ry={7} fill="#F07A9A" opacity={0.55} />
        </>
      ) : null}

      {/* eyes: golden, like hers */}
      {mood === 'dizzy' ? (
        <>
          <Path d="M78 94 m-1 0 a1 1 0 1 1 2 0 a3 3 0 1 1 -6 0 a5 5 0 1 1 10 0 a7 7 0 1 1 -14 0" stroke={PLUM} strokeWidth={3} fill="none" strokeLinecap="round" />
          <Path d="M122 94 m-1 0 a1 1 0 1 1 2 0 a3 3 0 1 1 -6 0 a5 5 0 1 1 10 0 a7 7 0 1 1 -14 0" stroke={PLUM} strokeWidth={3} fill="none" strokeLinecap="round" />
        </>
      ) : mood === 'love' && !blink ? (
        <>
          <Path d={heart(78, 92)} fill="#E0457B" stroke={PLUM} strokeWidth={2.5} />
          <Path d={heart(122, 92)} fill="#E0457B" stroke={PLUM} strokeWidth={2.5} />
        </>
      ) : closed ? (
        <>
          <Path d="M68 98 q10 -12 20 0" stroke={PLUM} strokeWidth={5} fill="none" strokeLinecap="round" />
          <Path d="M112 98 q10 -12 20 0" stroke={PLUM} strokeWidth={5} fill="none" strokeLinecap="round" />
        </>
      ) : sleeping ? (
        <>
          <Path d="M68 94 q10 9 20 0" stroke={PLUM} strokeWidth={5} fill="none" strokeLinecap="round" />
          <Path d="M112 94 q10 9 20 0" stroke={PLUM} strokeWidth={5} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <Ellipse cx={78} cy={eyeY} rx={11} ry={12} fill={GOLD} stroke={PLUM} strokeWidth={3} />
          <Ellipse cx={122} cy={eyeY} rx={11} ry={12} fill={GOLD} stroke={PLUM} strokeWidth={3} />
          <Ellipse cx={78 + lx} cy={eyeY + 1 + ly} rx={5} ry={9} fill={PLUM} />
          <Ellipse cx={122 + lx} cy={eyeY + 1 + ly} rx={5} ry={9} fill={PLUM} />
          <Ellipse cx={81 + lx} cy={eyeY - 4 + ly} rx={2.8} ry={3.2} fill={WHITE} />
          <Ellipse cx={125 + lx} cy={eyeY - 4 + ly} rx={2.8} ry={3.2} fill={WHITE} />
        </>
      )}

      {/* nose + mouth */}
      <Polygon points="94,108 106,108 100,115" fill={PINK} stroke={PLUM} strokeWidth={2.5} strokeLinejoin="round" />
      {yawn ? (
        <Ellipse cx={100} cy={125} rx={10} ry={11} fill="#B4466A" stroke={PLUM} strokeWidth={3} />
      ) : mood === 'dizzy' ? (
        <Path d="M90 121 q5 -5 10 0 q5 5 10 0" stroke={PLUM} strokeWidth={3} fill="none" strokeLinecap="round" />
      ) : mood === 'eat' ? (
        chewOpen ? (
          <Ellipse cx={100} cy={123} rx={9} ry={7} fill="#B4466A" stroke={PLUM} strokeWidth={3} />
        ) : (
          <Path d="M90 119 q5 5 10 0 q5 5 10 0" stroke={PLUM} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        )
      ) : mood === 'hungry' ? (
        <>
          <Path d="M90 117 q5 6 10 0 q5 6 10 0" stroke={PLUM} strokeWidth={3} fill="none" strokeLinecap="round" />
          <Path d="M97 121 q3 9 6 0 z" fill="#F07A9A" stroke={PLUM} strokeWidth={2} />
        </>
      ) : mood === 'cheer' || mood === 'love' ? (
        <Path d="M88 118 q12 18 24 0 z" fill="#B4466A" stroke={PLUM} strokeWidth={3} strokeLinejoin="round" />
      ) : mood === 'think' ? (
        <Ellipse cx={100} cy={122} rx={4} ry={4} fill="none" stroke={PLUM} strokeWidth={3} />
      ) : sleeping ? (
        <Path d="M95 121 h10" stroke={PLUM} strokeWidth={3} strokeLinecap="round" />
      ) : (
        <Path d="M90 117 q5 6 10 0 q5 6 10 0" stroke={PLUM} strokeWidth={3} fill="none" strokeLinecap="round" />
      )}

      {/* whiskers */}
      <Path d="M38 106 l22 3 M40 118 l21 -3 M162 106 l-22 3 M160 118 l-21 -3" stroke={PLUM} strokeWidth={2.5} strokeLinecap="round" />

      {/* collar with tag */}
      <Path d="M66 132 q34 20 68 0" stroke={BRAND} strokeWidth={9} fill="none" strokeLinecap="round" />
      <Ellipse cx={100} cy={146} rx={7} ry={7} fill={BRAND} stroke={PLUM} strokeWidth={3} />
    </>
  );
}

export const V1Foot = ({ cx }: { cx: number }) => <Ellipse cx={cx} cy={190} rx={14} ry={9} fill={WHITE} stroke={PLUM} strokeWidth={4} />;
