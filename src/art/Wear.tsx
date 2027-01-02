import React from 'react';
import { Circle, Ellipse, G, Path } from 'react-native-svg';
import type { Outfit } from './Cat';

// Things to wear, drawn in the head's own space (0, 0 is the middle of Normal's head, the top is at -47).

const ink = { stroke: '#5B3A5F', strokeWidth: 3.2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

const flower = (x: number, y: number, c: string, k: number) => (
  <G key={x} transform={`translate(${x} ${y}) scale(${k})`}>
    {[0, 72, 144, 216, 288].map((a) => (
      <Circle key={a} cx={8 * Math.sin((a * Math.PI) / 180)} cy={-8 * Math.cos((a * Math.PI) / 180)} r={6.8} fill={c} {...ink} strokeWidth={2.6} />
    ))}
    <Circle cx={0} cy={0} r={6.6} fill="#FFE28F" {...ink} strokeWidth={2.4} />
  </G>
);

/** tall things on top of the head: a picture needs more room for them */
export const HATS: Outfit[] = ['strawberry', 'frog', 'party', 'crown', 'beanie', 'star', 'witch', 'chef', 'salakot', 'cowboy', 'bunny', 'grad'];
/** around the neck: they take the place of the collar and are drawn behind the head */
export const NECK: Outfit[] = ['scarf', 'bowtie', 'tie', 'bandana', 'pearls'];
/** on the face: from behind there is nothing to see of them */
export const FACE: Outfit[] = ['glasses', 'shades'];
const band = (c: string) => <Path d="M-54 46 Q0 84 54 46 Q58 56 48 62 Q0 92 -48 62 Q-58 56 -54 46Z" fill={c} {...ink} />;

/** `front` is drawn over the head, the rest behind it. `behind`: she turns her back to you. */
export function Wear({ what, front, behind }: { what: Outfit; front?: boolean; behind?: boolean }) {
  if (!front) {
    if (what === 'bowtie')
      return (
        <G>
          {band('#F4ECFF')}
          {behind ? null : (
            <G transform="translate(0 76)">
              <Path d="M0 0 L-27 -15 Q-32 0 -27 15Z M0 0 L27 -15 Q32 0 27 15Z" fill="#FF6F8F" {...ink} />
              <Path d="M-21 -6 L-12 -2 M21 -6 L12 -2" stroke="#FFC2D0" strokeWidth={3.4} strokeLinecap="round" />
              <Circle cx={0} cy={0} r={7.4} fill="#FF9DB4" {...ink} />
            </G>
          )}
        </G>
      );
    if (what === 'tie')
      return (
        <G>
          {band('#FFFFFF')}
          {behind ? null : (
            <>
              <Path d="M-6 82 L6 82 L13 108 L0 119 L-13 108Z" fill="#6FA8F0" {...ink} />
              <Path d="M-9 96 L7 88 M-11 107 L10 97" stroke="#DCEBFF" strokeWidth={3.6} strokeLinecap="round" />
              <Path d="M-9 70 H9 L6 83 H-6Z" fill="#8FBDF6" {...ink} />
            </>
          )}
        </G>
      );
    if (what === 'bandana')
      return (
        <G>
          {behind ? null : <Path d="M-46 58 Q0 86 46 58 Q28 92 0 113 Q-28 92 -46 58Z" fill="#FF8A7A" {...ink} />}
          {band('#FF8A7A')}
          {(behind ? [[-30, 66], [0, 74], [30, 66]] : [[-30, 66], [0, 76], [30, 66], [-13, 90], [13, 90], [0, 102]]).map(([x, y]) => (
            <Circle key={`${x}${y}`} cx={x} cy={y} r={3.2} fill="#FFFFFF" />
          ))}
        </G>
      );
    if (what === 'pearls')
      return (
        <G>
          {[-48, -38, -26, -13, 0, 13, 26, 38, 48].map((x) => (
            <Circle key={x} cx={x} cy={77 - (x * x) / 78} r={x === 0 ? 9.5 : 7.6} fill={x === 0 ? '#FFD3E4' : '#FFF9F2'} {...ink} strokeWidth={2.6} />
          ))}
        </G>
      );
    if (what !== 'scarf') return null;
    return (
      <G>
        <Path d="M20 66 L44 62 L52 106 Q40 112 26 109Z" fill="#7CC7F2" {...ink} />
        <Path d="M29 90 L45 87 M30 100 L47 97" stroke="#FFFFFF" strokeWidth={4.4} strokeLinecap="round" />
        <Path d="M-58 44 Q0 84 58 44 Q64 62 48 72 Q0 96 -48 72 Q-64 62 -58 44Z" fill="#8FD3F8" {...ink} />
        <Path d="M-36 66 q4 8 2 14 M-12 74 q3 7 1 12 M14 74 q-3 7 -1 12 M38 66 q-4 8 -2 14" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" fill="none" />
      </G>
    );
  }
  if (behind && FACE.includes(what)) return null;
  switch (what) {
    case 'glasses':
      return (
        <G>
          <Path d="M-11 11 Q0 3 11 11 M-55 10 L-70 4 M55 10 L70 4" fill="none" {...ink} strokeWidth={5} />
          {[-33, 33].map((x) => (
            <G key={x}>
              <Circle cx={x} cy={14} r={23} fill="#CFEFFF" opacity={0.22} />
              <Circle cx={x} cy={14} r={23} fill="none" stroke="#5B3A5F" strokeWidth={7.4} />
              <Circle cx={x} cy={14} r={23} fill="none" stroke="#FF9EC4" strokeWidth={3.4} />
            </G>
          ))}
        </G>
      );
    case 'shades':
      return (
        <G>
          <Path d="M-60 2 L-72 -2 M60 2 L72 -2 M-12 6 Q0 1 12 6" fill="none" {...ink} strokeWidth={6} />
          {[-1, 1].map((m) => (
            <G key={m} transform={`scale(${m} 1)`}>
              <Path d="M8 2 Q34 -7 60 1 Q61 24 46 32 Q28 38 16 27 Q8 18 8 2Z" fill="#3B2B52" {...ink} />
            </G>
          ))}
          <Path d="M-46 7 L-36 22 M20 7 L30 22" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.55} />
        </G>
      );
    case 'witch':
      return (
        <G transform="translate(0 -42) scale(0.95)">
          <Path d="M-36 4 C-26 -26 -14 -52 6 -72 Q20 -84 34 -66 Q20 -66 20 -52 C22 -32 30 -14 36 4Z" fill="#8E6CD8" {...ink} />
          <Ellipse cx={0} cy={6} rx={66} ry={13} fill="#A585EA" {...ink} />
          <Path d="M-35 0 Q0 13 35 0 L32 -11 Q0 1 -31 -11Z" fill="#FFB3CF" {...ink} />
          <Path d="M0 -30 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1z" transform="translate(-1 -14) scale(0.9)" fill="#FFDF7E" />
        </G>
      );
    case 'chef':
      return (
        <G transform="translate(0 -46)">
          <Path d="M-36 -16 C-62 -24 -56 -58 -28 -52 C-20 -72 20 -72 28 -52 C56 -58 62 -24 36 -16Z" fill="#FFFFFF" {...ink} />
          <Path d="M-36 -20 H36 L34 8 Q0 20 -34 8Z" fill="#FFF6FB" {...ink} />
          <Path d="M-15 -22 v-13 M0 -22 v-18 M15 -22 v-13" stroke="#DCCBE8" strokeWidth={4} strokeLinecap="round" />
        </G>
      );
    case 'salakot':
      return (
        <G transform="translate(0 -44)">
          <Path d="M-78 14 Q-34 -24 0 -46 Q34 -24 78 14 Q0 34 -78 14Z" fill="#F2CF8A" {...ink} />
          <Path d="M0 -44 L-44 15 M0 -44 L0 23 M0 -44 L44 15 M-47 -4 Q0 12 47 -4 M-24 -24 Q0 -14 24 -24" stroke="#C99A52" strokeWidth={3.2} strokeLinecap="round" fill="none" />
          <Circle cx={0} cy={-46} r={6.5} fill="#FFE28F" {...ink} />
        </G>
      );
    case 'cowboy':
      return (
        <G transform="translate(0 -42)">
          <Path d="M-36 4 C-38 -28 -30 -48 -15 -44 Q0 -34 15 -44 C30 -48 38 -28 36 4Z" fill="#C98A5C" {...ink} />
          <Path d="M-37 2 Q0 13 37 2 L36 -10 Q0 1 -36 -10Z" fill="#7CC7F2" {...ink} />
          <Path d="M-80 -8 C-62 2 -44 2 -34 2 Q0 14 34 2 C44 2 62 2 80 -8 C74 18 36 20 0 20 C-36 20 -74 18 -80 -8Z" fill="#D9A070" {...ink} />
        </G>
      );
    case 'bunny':
      return (
        <G transform="translate(0 -44)">
          {[-1, 1].map((m) => (
            <G key={m} transform={`translate(${m * 19} 0) rotate(${m * 9})`}>
              <Path d="M-12 0 C-20 -44 -12 -72 0 -72 C12 -72 20 -44 12 0Z" fill="#FFFFFF" {...ink} />
              <Path d="M-5 -8 C-9 -40 -5 -58 0 -58 C5 -58 9 -40 5 -8Z" fill="#FFB3CF" />
            </G>
          ))}
          <Path d="M-46 9 Q0 -15 46 9" fill="none" stroke="#5B3A5F" strokeWidth={10} strokeLinecap="round" />
          <Path d="M-46 9 Q0 -15 46 9" fill="none" stroke="#FF9EC4" strokeWidth={5} strokeLinecap="round" />
        </G>
      );
    case 'grad':
      return (
        <G transform="translate(0 -46)">
          <Path d="M-40 -14 V8 Q0 24 40 8 V-14Z" fill="#4E4480" {...ink} />
          <Path d="M0 -46 L70 -22 L0 2 L-70 -22Z" fill="#665AA6" {...ink} />
          <Path d="M0 -22 Q32 -20 50 -10 V8" fill="none" stroke="#FFDA6E" strokeWidth={4.6} strokeLinecap="round" />
          <Path d="M44 6 H56 L59 24 H41Z" fill="#FFDA6E" {...ink} strokeWidth={2.6} />
          <Circle cx={0} cy={-22} r={5} fill="#FFDA6E" {...ink} strokeWidth={2.4} />
        </G>
      );
    case 'bow':
      return (
        <G transform="translate(48 -40) rotate(20)">
          <Path d="M0 0 C-10 -20 -34 -20 -32 0 C-34 20 -10 20 0 0Z" fill="#FF9EC4" {...ink} />
          <Path d="M0 0 C10 -20 34 -20 32 0 C34 20 10 20 0 0Z" fill="#FF9EC4" {...ink} />
          <Path d="M-22 -4 q8 2 14 4 M22 -4 q-8 2 -14 4" stroke="#E0709C" strokeWidth={3} strokeLinecap="round" fill="none" />
          <Circle cx={0} cy={0} r={8} fill="#FFC2DA" {...ink} />
        </G>
      );
    case 'flowers':
      return (
        <>
          {flower(-44, -36, '#FFB3CF', 1.05)}
          {flower(-20, -49, '#C9B2FF', 0.95)}
          {flower(4, -53, '#FFFFFF', 1.05)}
          {flower(28, -47, '#9FD8FF', 0.95)}
          {flower(50, -33, '#FFB3CF', 1.05)}
        </>
      );
    case 'strawberry':
      return (
        <G transform="translate(0 -50)">
          <Path d="M-48 14 C-46 -30 -18 -46 0 -46 C18 -46 46 -30 48 14 Q0 28 -48 14Z" fill="#FF7A93" {...ink} />
          {[[-26, -8], [-8, -22], [10, -6], [28, -14], [-14, 6], [22, 6]].map(([x, y]) => (
            <Ellipse key={x} cx={x} cy={y} rx={2.6} ry={4} fill="#FFE9A8" />
          ))}
          <Path d="M-26 -36 Q-14 -28 -10 -36 Q0 -24 10 -36 Q14 -28 26 -36 Q18 -54 0 -52 Q-18 -54 -26 -36Z" fill="#8EDB9A" {...ink} />
          <Path d="M0 -52 q2 -10 10 -12" fill="none" {...ink} strokeWidth={5} />
        </G>
      );
    case 'frog':
      return (
        <G transform="translate(0 -46)">
          <Circle cx={-32} cy={-20} r={17} fill="#A6E59B" {...ink} />
          <Circle cx={32} cy={-20} r={17} fill="#A6E59B" {...ink} />
          <Path d="M-62 26 C-62 -14 -34 -28 0 -28 C34 -28 62 -14 62 26 Q30 8 0 8 Q-30 8 -62 26Z" fill="#A6E59B" {...ink} />
          {[-32, 32].map((x) => (
            <G key={x}>
              <Circle cx={x} cy={-21} r={10.5} fill="#FFFFFF" />
              <Circle cx={x} cy={-20} r={6.5} fill="#3B2B45" />
              <Circle cx={x - 2} cy={-22.5} r={2.2} fill="#FFFFFF" />
            </G>
          ))}
          <Path d="M-14 -8 q14 10 28 0" fill="none" {...ink} />
          <Ellipse cx={-27} cy={-3} rx={6} ry={4} fill="#FF9EC4" />
          <Ellipse cx={27} cy={-3} rx={6} ry={4} fill="#FF9EC4" />
        </G>
      );
    case 'party':
      return (
        <G transform="translate(4 -46) rotate(6)">
          <Path d="M-30 6 L0 -58 L30 6 Q0 18 -30 6Z" fill="#9FD8FF" {...ink} />
          <Path d="M-20 -14 Q0 -6 19 -16 M-12 -32 Q0 -27 11 -34" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" fill="none" />
          <Circle cx={0} cy={-60} r={10} fill="#FFE08A" {...ink} />
        </G>
      );
    case 'crown':
      return (
        <G transform="translate(0 -44)">
          <Path d="M-34 8 L-40 -30 L-18 -12 L0 -40 L18 -12 L40 -30 L34 8 Q0 20 -34 8Z" fill="#FFDA6E" {...ink} />
          <Circle cx={-40} cy={-32} r={5.4} fill="#FFB3CF" {...ink} strokeWidth={2.6} />
          <Circle cx={0} cy={-42} r={6} fill="#9FD8FF" {...ink} strokeWidth={2.6} />
          <Circle cx={40} cy={-32} r={5.4} fill="#FFB3CF" {...ink} strokeWidth={2.6} />
          <Ellipse cx={0} cy={0} rx={6} ry={7} fill="#FF7A93" {...ink} strokeWidth={2.4} />
          <Circle cx={-20} cy={-2} r={3.4} fill="#FFFFFF" />
          <Circle cx={20} cy={-2} r={3.4} fill="#FFFFFF" />
        </G>
      );
    case 'star':
      return (
        <G transform="translate(0 -44)">
          <Path d="M-30 2 Q-32 -22 -26 -34 M30 2 Q32 -22 26 -34" fill="none" {...ink} strokeWidth={9} />
          <Path d="M-30 2 Q-32 -22 -26 -34 M30 2 Q32 -22 26 -34" fill="none" stroke="#C9B2FF" strokeWidth={4.4} strokeLinecap="round" />
          {[-26, 26].map((x) => (
            <G key={x} transform={`translate(${x} -46) rotate(${x < 0 ? -12 : 12})`}>
              <Path d="M0 -17 L5 -6 L17 -5 L8 3 L11 15 L0 8 L-11 15 L-8 3 L-17 -5 L-5 -6Z" fill="#FFDF7E" {...ink} />
              <Circle cx={-4} cy={0} r={1.8} fill="#5B3A5F" />
              <Circle cx={4} cy={0} r={1.8} fill="#5B3A5F" />
            </G>
          ))}
          <Path d="M-44 8 Q0 -16 44 8" fill="none" stroke="#5B3A5F" strokeWidth={9} strokeLinecap="round" />
          <Path d="M-44 8 Q0 -16 44 8" fill="none" stroke="#C9B2FF" strokeWidth={4.6} strokeLinecap="round" />
        </G>
      );
    case 'beanie':
      return (
        <G transform="translate(0 -44)">
          <Circle cx={0} cy={-46} r={13} fill="#FFF3FA" {...ink} />
          <Path d="M-52 12 C-52 -24 -28 -40 0 -40 C28 -40 52 -24 52 12Z" fill="#8FC9F0" {...ink} />
          <Path d="M-26 -30 Q-32 -10 -30 6 M0 -38 V6 M26 -30 Q32 -10 30 6" stroke="#6BA9D6" strokeWidth={4} strokeLinecap="round" fill="none" />
          <Path d="M-58 2 Q0 -14 58 2 Q62 18 54 22 Q0 6 -54 22 Q-62 18 -58 2Z" fill="#FFF3FA" {...ink} />
        </G>
      );
    case 'headphones':
      return (
        <G>
          <Path d="M-74 14 C-86 -62 -34 -66 0 -60 C34 -66 86 -62 74 14" fill="none" stroke="#5B3A5F" strokeWidth={13} strokeLinecap="round" />
          <Path d="M-74 14 C-86 -62 -34 -66 0 -60 C34 -66 86 -62 74 14" fill="none" stroke="#C9B2FF" strokeWidth={7} strokeLinecap="round" />
          {[-1, 1].map((s) => (
            <G key={s} transform={`scale(${s} 1)`}>
              <Path d="M66 -4 Q90 -10 92 14 Q92 38 68 34 Q60 32 60 15 Q60 -2 66 -4Z" fill="#FFB3CF" {...ink} />
              <Path d="M74 6 Q82 8 81 18" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" fill="none" />
            </G>
          ))}
        </G>
      );
    default:
      return null;
  }
}
