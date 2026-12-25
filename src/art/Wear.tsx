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

/** `front` is drawn over the head, the rest behind it. */
export function Wear({ what, front }: { what: Outfit; front?: boolean }) {
  if (!front) {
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
  switch (what) {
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
