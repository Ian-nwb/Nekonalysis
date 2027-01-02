import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { heart } from './Cat';
import { blob, Pt } from './geom';

// Small colorful pictures for buttons and cards in the drawn looks. In Normal the things have a tiny face,
// in Realistic they are just the things.

const INK = '#5B3A5F';
const st = { stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
export const roundStar = (x: number, y: number, r: number, k = 0.56) => {
  const p: Pt[] = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const q = i % 2 ? r * k : r;
    return [x + Math.cos(a) * q, y + Math.sin(a) * q];
  });
  return blob(p, 0.8);
};
/** two dots, a tiny smile and blush */
function Face({ x1, x2, y, m = 2.6, r = 1.9 }: { x1: number; x2: number; y: number; m?: number; r?: number }) {
  const c = (x1 + x2) / 2;
  return (
    <>
      <Circle cx={x1} cy={y} r={r} fill={INK} />
      <Circle cx={x2} cy={y} r={r} fill={INK} />
      <Path d={`M${c - 2.2} ${y + m}q2.2 2.6 4.4 0`} stroke={INK} strokeWidth={1.8} strokeLinecap="round" fill="none" />
      <Ellipse cx={x1 - 3.2} cy={y + 3.4} rx={2.3} ry={1.5} fill="#FF7BA6" opacity={0.75} />
      <Ellipse cx={x2 + 3.2} cy={y + 3.4} rx={2.3} ry={1.5} fill="#FF7BA6" opacity={0.75} />
    </>
  );
}
const catHead = (x: number, y: number, k: number) => {
  const q = (a: number, b: number) => `${(x + a * k).toFixed(1)} ${(y + b * k).toFixed(1)}`;
  return `M${q(-9, -2)} L${q(-8.4, -11)} L${q(-3, -7)} H${(x + 3 * k).toFixed(1)} L${q(8.4, -11)} L${q(9, -2)} Q${q(10, 8)} ${q(0, 8)} Q${q(-10, 8)} ${q(-9, -2)}Z`;
};

const ART = {
  flame: (f: boolean) => (
    <>
      <Path d="M21 3q3 7 8 12t5 12q0 10-14 10T6 27q0-6 4.5-10q.6 5 4 6q-1-10 6.5-20z" fill="#FFB05E" {...st} />
      <Path d="M20.5 18q7 5 7 11t-7.5 5t-7.5-5q0-5 8-11z" fill="#FFE08A" />
      {f ? <Face x1={16.5} x2={23.5} y={27.5} /> : null}
    </>
  ),
  star: (f: boolean) => (
    <>
      <Path d={roundStar(20, 21.5, 18)} fill="#FFE08A" {...st} />
      {f ? <Face x1={16} x2={24} y={20.5} /> : <Path d="M14 15.5l3.6-.8L20 11" stroke="#FFFFFF" strokeWidth={2.6} strokeLinecap="round" fill="none" />}
    </>
  ),
  fish: (f: boolean) => (
    <>
      <Path d="M4 20C8 9 20 8 28 15L35 9.5Q37 20 35 30.5L28 25C20 32 8 31 4 20z" fill="#A6E0FF" {...st} />
      {f ? <Face x1={11} x2={19} y={18.5} /> : (
        <>
          <Circle cx={12} cy={18} r={2.3} fill={INK} />
          <Path d="M19.5 15q4 5 0 10" stroke="#4FA0D8" strokeWidth={2.6} strokeLinecap="round" fill="none" />
        </>
      )}
    </>
  ),
  heart: (f: boolean) => (
    <>
      <Path d={heart(20, 23, 1.42)} fill="#FF9EC4" {...st} />
      {f ? <Face x1={15.5} x2={24.5} y={17.5} /> : <Path d="M10 15q0-5 4-5.5" stroke="#FFFFFF" strokeWidth={2.8} strokeLinecap="round" fill="none" />}
    </>
  ),
  bowl: (f: boolean) => (
    <>
      <Path d="M9 18q2-8 6-5q3-6 7-2q5-4 8 1q3 1 2 6z" fill="#C98A5C" {...st} />
      <Path d="M4 18h32q-1 17-12 17h-8q-11 0-12-17z" fill="#FFC98F" {...st} />
      {f ? <Face x1={15.5} x2={24.5} y={24.5} /> : <Path d="M9 23q1 6 5 8" stroke="#FFFFFF" strokeWidth={2.6} strokeLinecap="round" fill="none" opacity={0.8} />}
    </>
  ),
  bath: (f: boolean) => (
    <>
      <Circle cx={13} cy={11} r={5.5} fill="#E8F7FF" {...st} />
      <Circle cx={23} cy={8} r={4.3} fill="#E8F7FF" {...st} />
      <Circle cx={29} cy={14} r={3.6} fill="#E8F7FF" {...st} />
      <Path d="M11 34l-1.5 4M29 34l1.5 4" fill="none" {...st} />
      <Path d="M3 18h34q0 17-11 17H14Q3 35 3 18z" fill="#A6E0FF" {...st} />
      {f ? <Face x1={15.5} x2={24.5} y={24} /> : null}
    </>
  ),
  feather: () => (
    <>
      <Path d="M20 2v7" stroke="#C9B2FF" strokeWidth={2.6} strokeLinecap="round" />
      <Path d="M20 12C8 12 4 24 8 35C17 32 23 24 20 12z" fill="#FFB0CE" {...st} />
      <Path d="M20 12C30 15 34 26 30 37C21 32 17 22 20 12z" fill="#A6E0FF" {...st} />
      <Path d={roundStar(20, 11, 6.4)} fill="#FFE08A" {...st} />
    </>
  ),
  bow: () => (
    <>
      <Path d="M17 23l-5 13 8-4 8 4-5-13z" fill="#F08CB4" {...st} />
      <Path d="M20 19Q7 6 4 13T6 28Q10 32 20 19z" fill="#FFB0CE" {...st} />
      <Path d="M20 19Q33 6 36 13T34 28Q30 32 20 19z" fill="#FFB0CE" {...st} />
      <Circle cx={20} cy={19} r={5} fill="#FFE08A" {...st} />
    </>
  ),
  paw: () => (
    <G fill="#FFB0CE" stroke={INK} strokeWidth={2.4}>
      <Ellipse cx={7.5} cy={18} rx={4} ry={5} />
      <Ellipse cx={15.5} cy={9.5} rx={4} ry={5} />
      <Ellipse cx={24.5} cy={9.5} rx={4} ry={5} />
      <Ellipse cx={32.5} cy={18} rx={4} ry={5} />
      <Path d="M20 18.5q-7 0-10 8q-2 8 4 8q3 0 6-1.5t6 1.5q6 0 4-8q-3-8-10-8z" fill="#FF9EC4" strokeLinejoin="round" />
    </G>
  ),
  bug: (f: boolean) => (
    <>
      <Path d="M15 10Q12 5 8 5M25 10q3-5 7-5M7 20H3M37 20h-4M8 29l-4 3M32 29l4 3" fill="none" {...st} />
      <Path d="M20 9c9 0 13 6 13 14s-5 13-13 13S7 31 7 23 11 9 20 9z" fill="#FF8F8F" {...st} />
      <Path d="M20 9c7 0 11 3.4 12.4 8.600H7.600C9 12.4 13 9 20 9z" fill="#5A3E66" {...st} />
      <Path d="M20 18v18" stroke={INK} strokeWidth={2.4} />
      <Circle cx={13} cy={24} r={2.4} fill={INK} />
      <Circle cx={27} cy={24} r={2.4} fill={INK} />
      <Circle cx={15} cy={31} r={2} fill={INK} />
      <Circle cx={25} cy={31} r={2} fill={INK} />
      {f ? (
        <>
          <Circle cx={16.5} cy={14} r={1.9} fill="#FFFFFF" />
          <Circle cx={23.5} cy={14} r={1.9} fill="#FFFFFF" />
        </>
      ) : null}
    </>
  ),
  trophy: (f: boolean) => (
    <>
      <Path d="M11 8H5q0 10 8 11M29 8h6q0 10-8 11" fill="none" {...st} />
      <Path d="M10 5h20v11q0 9-10 9t-10-9z" fill="#FFDD74" {...st} />
      <Path d="M17 25h6v5h-6z" fill="#F2BE4E" {...st} />
      <Path d="M11 30h18v6H11z" fill="#C9A2F2" {...st} />
      {f ? <Face x1={16} x2={24} y={13} /> : <Path d="M14.5 9v7" stroke="#FFFFFF" strokeWidth={2.8} strokeLinecap="round" />}
    </>
  ),
  bolt: (f: boolean) => (
    <>
      <Path d="M23 3L8 22h9l-3 15 18-21h-10z" fill="#FFE08A" {...st} />
      {f ? <Face x1={16.5} x2={23.5} y={18} m={2.4} /> : null}
    </>
  ),
  map: (f: boolean) => (
    <>
      <Path d="M4 10l11-4 10 4 11-4v24l-11 4-10-4-11 4z" fill="#A9E5B8" {...st} />
      <Path d="M15 6v24M25 10v24" stroke={INK} strokeWidth={2.2} />
      <Path d="M8 26q4-6 8-4t8-6" stroke="#FFFFFF" strokeWidth={2.8} strokeDasharray="3 4" strokeLinecap="round" fill="none" />
      <Path d="M29 8.500c4 0 6.5 2.6 6.5 6 0 4-6.5 9.5-6.5 9.500s-6.5-5.5-6.5-9.500c0-3.4 2.5-6 6.5-6z" fill="#FF8FB4" {...st} />
      {f ? (
        <>
          <Circle cx={26.8} cy={14.4} r={1.5} fill={INK} />
          <Circle cx={31.2} cy={14.4} r={1.5} fill={INK} />
        </>
      ) : <Circle cx={29} cy={14.4} r={2.4} fill="#FFFFFF" />}
    </>
  ),
  sheet: (f: boolean) => (
    <>
      <Path d="M9 4h16l7 7v25H9z" fill="#FFF7FF" {...st} />
      <Path d="M25 4v7h7" fill="#C9A2F2" {...st} />
      {f ? <Face x1={16} x2={25} y={18} /> : <Path d="M14 17h12" stroke="#C9A2F2" strokeWidth={3} strokeLinecap="round" />}
      <Path d="M14 26.500h13M14 31h8" stroke="#C9A2F2" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  flask: (f: boolean) => (
    <>
      <Path d="M16 4v11L7 31q-2.5 5 3 5h20q5.5 0 3-5l-9-16V4z" fill="#EAF6FF" {...st} />
      <Path d="M11.5 24h17l4 7q2 4-2.5 4H10q-4.5 0-2.5-4z" fill="#B9A3F8" />
      <Path d="M13.5 4h13" fill="none" {...st} />
      {f ? <Face x1={16} x2={24} y={28} /> : <Circle cx={17} cy={29} r={2.2} fill="#FFFFFF" />}
    </>
  ),
  book: (f: boolean) => (
    <>
      <Path d="M4 9q9-4 16 2q7-6 16-2v23q-9-4-16 2q-7-6-16-2z" fill="#C9A2F2" {...st} />
      <Path d="M20 11v23" stroke={INK} strokeWidth={2.4} />
      {f ? <Face x1={15} x2={25} y={19} /> : <Path d="M9 15q4-1 7 1M24 16q3-2 7-1" stroke="#FFFFFF" strokeWidth={2.6} strokeLinecap="round" fill="none" />}
    </>
  ),
  moon: (f: boolean) => (
    <>
      <Path d="M27 5C14 6 6 13 6 22s7 14 15 14c6 0 11-3 14-8-9 2-16-2-16-10 0-6 3-10 8-13z" fill="#FFE9A8" {...st} />
      {f ? <Path d="M9.5 21q2.2 2.4 4.4 0M16 24q2 2 4 .4" stroke={INK} strokeWidth={2} strokeLinecap="round" fill="none" /> : null}
      <Path d={roundStar(31, 11, 5)} fill="#FFF6D6" {...st} strokeWidth={2} />
    </>
  ),
  keys: () => (
    <>
      <Rect x={3} y={10} width={34} height={22} rx={6} fill="#DCD2FA" {...st} />
      {[9, 16, 23, 30].map((x) => <Rect key={x} x={x - 2} y={14.5} width={4.4} height={4.4} rx={1.4} fill="#8E6CC8" />)}
      {[9, 31].map((x) => <Rect key={x} x={x - 2.4} y={22.5} width={4.4} height={4.4} rx={1.4} fill="#8E6CC8" />)}
      <Rect x={13.5} y={22.5} width={13} height={4.4} rx={1.8} fill="#FF9EC4" />
    </>
  ),
  box: (f: boolean) => (
    <>
      <Path d="M6 15h28v20H6z" fill="#E2B07E" {...st} />
      <Path d="M6 15l-3-8 14 3 3 5zM34 15l3-8-14 3-3 5z" fill="#F0C79B" {...st} />
      {f ? <Face x1={15} x2={25} y={23} /> : <Path d="M20 15v20" stroke={INK} strokeWidth={2.2} />}
    </>
  ),
  shop: (f: boolean) => (
    <>
      <Path d="M14 14V10q0-6 6-6t6 6v4" fill="none" {...st} />
      <Path d="M7 13h26l2 20q0 3-3 3H8q-3 0-3-3z" fill="#FFB0CE" {...st} />
      {f ? <Face x1={15.5} x2={24.5} y={22} /> : <Path d={heart(20, 24, 0.62)} fill="#FFFFFF" />}
    </>
  ),
  laser: () => (
    <>
      <Path d="M22 24L6 38" stroke="#FF6F8F" strokeWidth={3} strokeDasharray="4 5" strokeLinecap="round" />
      <Path d="M22 12l7-7 7 7-14 15-7-7z" fill="#A6E0FF" {...st} />
      <Path d="M15 20l7 7-4 4-7-7z" fill="#C9A2F2" {...st} />
      <Circle cx={7} cy={34} r={4.6} fill="#FF6F8F" stroke="#FFD3DC" strokeWidth={2.4} />
    </>
  ),
  hide: () => (
    <>
      <Path d={catHead(20, 19, 1.3)} fill="#FDB36C" {...st} />
      <Circle cx={15.8} cy={17.5} r={2} fill={INK} />
      <Circle cx={24.2} cy={17.5} r={2} fill={INK} />
      <Path d="M3 22q4-5 8-1q4-6 9-1q5-5 9 1q4-4 8 1v14H3z" fill="#80DEBE" {...st} />
    </>
  ),
  copy: () => (
    <>
      {[[11, 11, '#FF9EC4'], [29, 11, '#A6E0FF'], [11, 29, '#FFE08A'], [29, 29, '#B9EBC4']].map(([x, y, c]) => (
        <G key={`${x}${y}`}>
          <Circle cx={x as number} cy={y as number} r={8} fill={c as string} {...st} />
          <Path d={`M${(x as number) - 2.6} ${(y as number) + 2.4}q2.6 -4.4 5.2 0q-2.6 1.6 -5.2 0z`} fill={INK} />
          {[-3.4, 0, 3.4].map((d) => <Circle key={d} cx={(x as number) + d} cy={(y as number) - (d ? 1.6 : 3)} r={1.1} fill={INK} />)}
        </G>
      ))}
    </>
  ),
  trick: () => (
    <>
      <Path d="M8 34L25 15" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <Path d="M8 34L25 15" stroke="#C9A2F2" strokeWidth={3} strokeLinecap="round" />
      <Path d={roundStar(27, 13, 10)} fill="#FFE08A" {...st} />
      <Circle cx={10} cy={10} r={2.2} fill="#FF9EC4" />
      <Circle cx={34} cy={30} r={2.6} fill="#A6E0FF" />
    </>
  ),
  friends: () => (
    <>
      <Path d={catHead(26, 17, 1.05)} fill="#5A4670" {...st} />
      <Circle cx={23} cy={16} r={1.6} fill="#FFE27A" />
      <Circle cx={29} cy={16} r={1.6} fill="#FFE27A" />
      <Path d={catHead(14, 25, 1.2)} fill="#FDB36C" {...st} />
      <Face x1={10.4} x2={17.6} y={24.4} m={2.2} r={1.7} />
    </>
  ),
  paint: () => (
    <>
      <Path d="M5 6h26v9H5z" fill="#FF9EC4" {...st} />
      <Path d="M31 9h5v9H20v6" fill="none" {...st} />
      <Path d="M16.5 23.500h7V36q0 1.6-1.6 1.600h-3.800q-1.6 0-1.6-1.600z" fill="#A6E0FF" {...st} />
      <Path d="M9 9.500h9" stroke="#FFFFFF" strokeWidth={2.6} strokeLinecap="round" />
    </>
  ),
  garden: (f: boolean) => (
    <>
      <Path d="M20 38V24" stroke="#46A78A" strokeWidth={3.4} strokeLinecap="round" />
      <Path d="M20 34q-9 0-10-7q9 0 10 7zM20 32q8-1 10-7q-9-1-10 7z" fill="#80DEBE" {...st} strokeWidth={2.2} />
      {[0, 72, 144, 216, 288].map((a) => <Circle key={a} cx={20 + 7.6 * Math.sin((a * Math.PI) / 180)} cy={14 - 7.6 * Math.cos((a * Math.PI) / 180)} r={6} fill="#FFB3CF" {...st} strokeWidth={2.2} />)}
      <Circle cx={20} cy={14} r={6.4} fill="#FFE28F" {...st} strokeWidth={2.2} />
      {f ? (
        <>
          <Circle cx={18} cy={13.4} r={1.3} fill={INK} />
          <Circle cx={22} cy={13.4} r={1.3} fill={INK} />
          <Path d="M18.6 16q1.4 1.4 2.8 0" stroke={INK} strokeWidth={1.4} strokeLinecap="round" fill="none" />
        </>
      ) : null}
    </>
  ),
  yarn: (f: boolean) => (
    <>
      <Path d="M30 30q5 5 7 2" fill="none" {...st} />
      <Circle cx={19} cy={20} r={15} fill="#C9A2F2" {...st} />
      <Path d="M8 12Q19 5 31 13M6 25q12 12 26 3" stroke="#8E6CC8" strokeWidth={2.4} strokeLinecap="round" fill="none" />
      {f ? <Face x1={14.5} x2={23.5} y={18.5} /> : <Path d="M6 18q13-8 27 2" stroke="#8E6CC8" strokeWidth={2.4} fill="none" />}
    </>
  ),
  bulb: (f: boolean) => (
    <>
      <Path d="M20 4a12.5 12.5 0 0 0-7 22.800V30h14v-3.200A12.5 12.5 0 0 0 20 4z" fill="#FFE08A" {...st} />
      <Path d="M14 30h12v4q0 3-3 3h-6q-3 0-3-3z" fill="#C9A2F2" {...st} />
      {f ? <Face x1={16} x2={24} y={16} /> : <Path d="M12.5 15q1-5 5.5-6" stroke="#FFFFFF" strokeWidth={2.6} strokeLinecap="round" fill="none" />}
    </>
  ),
  bubbles: (f: boolean) => (
    <>
      <Circle cx={16} cy={23} r={12} fill="#CDEBFF" {...st} />
      <Circle cx={31} cy={12} r={6.5} fill="#FFD3E6" {...st} />
      <Circle cx={32} cy={31} r={4.6} fill="#DCCBFF" {...st} />
      <Path d="M8.500 20q1.500-5 6-6" stroke="#FFFFFF" strokeWidth={2.8} strokeLinecap="round" fill="none" />
      {f ? <Face x1={12.5} x2={20.5} y={23} /> : null}
    </>
  ),
  ball: (f: boolean) => (
    <>
      <Circle cx={20} cy={20} r={15.5} fill="#FFFFFF" {...st} />
      <Path d="M20 4.500Q10 12 12 20T20 35.500A15.5 15.5 0 0 1 20 4.500z" fill="#FF9EC4" />
      <Path d="M20 4.500Q30 12 28 20T20 35.500A15.5 15.5 0 0 0 20 4.500z" fill="#8FD3F8" />
      <Circle cx={20} cy={20} r={15.5} fill="none" {...st} />
      {f ? <Face x1={16} x2={24} y={20} /> : null}
    </>
  ),
  mouse: () => (
    <>
      <Path d="M32 29q8-2 5-10q-2-5-6-3" fill="none" stroke="#FF9EC4" strokeWidth={3} strokeLinecap="round" />
      <Path d="M3 29Q6 14 20 14T34 29Q34 32 30 32H7Q3 32 3 29z" fill="#C9BEDD" {...st} />
      <Circle cx={16} cy={14} r={5.6} fill="#FFC2DA" {...st} />
      <Circle cx={10.5} cy={23} r={2} fill={INK} />
      <Circle cx={3.8} cy={28} r={2.4} fill="#FF7BA6" />
      <Path d="M23 20h7M26.500 16.500v7" stroke="#FFE08A" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  robot: (f: boolean) => (
    <>
      <Path d="M3 19v6q1 7 17 7t17-7v-6z" fill="#B9A3F8" {...st} />
      <Ellipse cx={20} cy={18} rx={17} ry={7} fill="#EDE4FF" {...st} />
      <Circle cx={20} cy={17} r={3.4} fill="#8EDB9A" {...st} strokeWidth={2} />
      {f ? <Face x1={16.5} x2={23.5} y={26} m={1.6} r={1.5} /> : null}
    </>
  ),
  catbox: () => (
    <>
      <Path d={catHead(20, 15, 1.15)} fill="#FDB36C" {...st} />
      <Circle cx={16.4} cy={14} r={1.9} fill={INK} />
      <Circle cx={23.6} cy={14} r={1.9} fill={INK} />
      <Path d="M5 21h30l-2.500 14q-.4 2-2.500 2h-20q-2 0-2.500-2z" fill="#E0AE74" {...st} />
      <Path d={heart(20, 29, 0.5)} fill="#FF8FB4" />
    </>
  ),
  flag: () => (
    <>
      <Path d="M9 37V5" stroke="#C9A2F2" strokeWidth={4} strokeLinecap="round" />
      <Path d="M10 6h23l-6 7.500 6 7.500H10z" fill="#FF9EC4" {...st} />
      <Path d={heart(18, 13.5, 0.42)} fill="#FFFFFF" />
    </>
  ),
  camera: (f: boolean) => (
    <>
      <Path d="M13 11l2-5h10l2 5" fill="#C9A2F2" {...st} />
      <Rect x={3} y={10} width={34} height={24} rx={6} fill="#C9A2F2" {...st} />
      <Circle cx={20} cy={22} r={9} fill="#FFF7FF" {...st} />
      {f ? <Face x1={17} x2={23} y={21} m={2.2} r={1.6} /> : <Circle cx={20} cy={22} r={4.6} fill="#A6E0FF" />}
    </>
  ),
} as const;
export type StickerName = keyof typeof ART;
export const isSticker = (s: string): s is StickerName => s in ART;

export const Sticker = React.memo(function Sticker({ name, size = 46, face = true }: { name: StickerName; size?: number; face?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {ART[name](face)}
    </Svg>
  );
});
