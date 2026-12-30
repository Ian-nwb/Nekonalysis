import React from 'react';
import Svg, { Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { bumps, heartAt, pawAt, scallop, star } from './bits';
import type { Scene as Drawn } from './poses';

/** The dressing corner: a big mirror and a soft round stool. 412 wide; the stool's top is at y = 369 of 420. */
export const MirrorScene = React.memo(function MirrorScene({ g }: { g: Drawn }) {
  const cute = g === 'normal';
  const [w0, w1, frame, frameIn, floor, trim, stool, stoolTop] = cute
    ? ['#5A4AA0', '#8A6EC4', '#FFC2DA', '#FFE6F1', '#6A4C8E', '#D9C2F6', '#FFD3E8', '#F3B4DA']
    : ['#3A2C6A', '#5C4690', '#E3C07A', '#F6E2B4', '#4A3264', '#8A74BC', '#8E5BB4', '#D7A2EA'];
  return (
    <Svg width="100%" height="100%" viewBox="0 -40 412 460" preserveAspectRatio="xMidYMax slice" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Defs>
        <LinearGradient id="dressWall" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={w0} />
          <Stop offset="1" stopColor={w1} />
        </LinearGradient>
        <LinearGradient id="dressGlass" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={cute ? '#CFE6FF' : '#B4C8EE'} />
          <Stop offset="0.5" stopColor={cute ? '#B5B6F6' : '#9294D6'} />
          <Stop offset="1" stopColor={cute ? '#D9B6F2' : '#B48ED6'} />
        </LinearGradient>
      </Defs>
      <Rect x={-300} y={-300} width={1012} height={302} fill={w0} />
      <Rect x={-300} y={0} width={1012} height={340} fill="url(#dressWall)" />
      <G fill="#FFFFFF" opacity={cute ? 0.14 : 0.09}>
        {[[40, 90], [96, 190], [30, 250], [330, 96], [384, 176], [352, 262], [70, 30], [300, 30]].map(([x, y]) => (
          <Path key={`${x}${y}`} d={cute ? heartAt(x, y, 1.1) : star(g, x, y, 9)} />
        ))}
        {cute ? [[64, 144], [372, 118], [58, 304], [130, 60], [356, 214]].map(([x, y]) => pawAt(x, y, 1.25)) : null}
      </G>
      <Rect x={-300} y={330} width={1012} height={120} fill={floor} />
      <Rect x={-300} y={cute ? 318 : 322} width={1012} height={cute ? 16 : 11} fill={trim} />
      {cute ? <Path d={bumps(-302, 320, 1012)} fill={trim} /> : null}
      {/* the mirror; in Normal it has ears */}
      {cute
        ? [1, -1].map((s) => (
            <G key={s} transform={s < 0 ? 'translate(412 0) scale(-1 1)' : undefined}>
              <Path d="M112 112 L118 50 Q120 38 131 45 L176 82Z" fill={frame} stroke={frame} strokeWidth={14} strokeLinejoin="round" />
              <Path d="M124 96 L127 66 L150 86Z" fill={frameIn} stroke={frameIn} strokeWidth={8} strokeLinejoin="round" />
            </G>
          ))
        : null}
      <Rect x={100} y={cute ? 74 : 40} width={212} height={cute ? 262 : 296} rx={cute ? 92 : 100} fill={frame} />
      {cute ? null : <Rect x={106} y={46} width={200} height={284} rx={95} fill={frameIn} />}
      <Rect x={116} y={cute ? 90 : 56} width={180} height={cute ? 230 : 264} rx={cute ? 78 : 86} fill="url(#dressGlass)" />
      <Path d={cute ? 'M146 150 Q152 118 184 108 M150 176 L148 168' : 'M146 120 Q152 88 184 78 M150 146 L148 138'} stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.75} />
      {cute ? null : <Path d={star(g, 206, 34, 16)} fill={frameIn} />}
      <Path d={[[52, 210, 9], [350, 60, 8], [330, 180, 6], [84, 70, 7]].map(([x, y, r]) => star(g, x, y, r)).join('')} fill="#FFE9A8" />
      <Ellipse cx={206} cy={388} rx={126} ry={16} fill="#160B22" opacity={0.25} />
      <Path d={cute ? scallop(206, 372, 118, 26, 22) : scallop(206, 374, 118, 24, 60)} fill={stool} />
      <Ellipse cx={206} cy={369} rx={104} ry={19} fill={stoolTop} />
    </Svg>
  );
});
