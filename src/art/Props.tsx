import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

/** Things a story talks about, so the picture shows them too. */
export type StoryProp = 'laptop' | 'notebook' | 'bench';

const LINE = '#4A3A66';
const code = [
  [[26, 30, '#FF9EC4'], [62, 44, '#A6E8BC']],
  [[36, 22, '#8FD3F8'], [64, 34, '#FFE08A']],
  [[36, 48, '#D7B4FF'], [90, 18, '#FF9EC4']],
  [[26, 18, '#A6E8BC'], [50, 40, '#8FD3F8']],
] as const;

/** Ian's laptop, with code on the screen. */
const Laptop = () => (
  <G>
    <Ellipse cx={80} cy={116} rx={76} ry={6} fill="#160B22" opacity={0.25} />
    <Rect x={14} y={6} width={132} height={88} rx={11} fill="#CFC6EA" stroke={LINE} strokeWidth={4} />
    <Rect x={23} y={15} width={114} height={69} rx={5} fill="#2A2150" />
    {code.map((row, i) => row.map(([x, w, c]) => <Rect key={`${i}${x}`} x={x + 4} y={24 + i * 14} width={w} height={6} rx={3} fill={c} />))}
    <Path d="M14 94 H146 L158 111 Q159 117 152 117 H8 Q1 117 2 111Z" fill="#E6DFF7" stroke={LINE} strokeWidth={4} strokeLinejoin="round" />
    <Path d="M24 101 H136 M20 107 H54 M106 107 H140" stroke="#A99CCB" strokeWidth={3.4} strokeLinecap="round" strokeDasharray="7 5" />
    <Rect x={63} y={105} width={34} height={7} rx={3} fill="#B9ADD9" />
  </G>
);

/** Tori's notebook, full of tiny, paw-written numbers. */
const Notebook = () => (
  <G>
    <Ellipse cx={80} cy={112} rx={74} ry={7} fill="#160B22" opacity={0.25} />
    <Path d="M8 46 Q44 32 80 48 Q116 32 152 46 V108 Q116 94 80 110 Q44 94 8 108Z" fill="#D96E90" stroke={LINE} strokeWidth={4} strokeLinejoin="round" />
    <Path d="M15 44 Q46 28 80 44 V103 Q46 88 15 101Z" fill="#FFFDF6" stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
    <Path d="M145 44 Q114 28 80 44 V103 Q114 88 145 101Z" fill="#FFF7E8" stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
    {[0, 1, 2, 3].map((i) => (
      <G key={i} stroke={i % 2 ? '#8E6CC8' : '#5EA88A'} strokeWidth={4} strokeLinecap="round" fill="none">
        <Path d={`M26 ${52 + i * 11} q20 -7 42 0`} strokeDasharray="5 7" />
        <Path d={`M92 ${52 + i * 11} q22 -7 ${i === 3 ? 20 : 42} 0`} strokeDasharray="9 6" />
      </G>
    ))}
    <G fill="#F2A0BC">
      <Ellipse cx={128} cy={88} rx={6} ry={5} />
      <Circle cx={120} cy={80} r={2.6} /><Circle cx={128} cy={78} r={2.6} /><Circle cx={136} cy={80} r={2.6} />
    </G>
  </G>
);

/** The bench she sits on. */
const Bench = () => (
  <G stroke={LINE} strokeWidth={4} strokeLinejoin="round">
    <Path d="M30 72 V112 M210 72 V112" stroke="#5B4A78" strokeWidth={11} strokeLinecap="round" />
    <Rect x={24} y={4} width={9} height={64} rx={4} fill="#5B4A78" />
    <Rect x={207} y={4} width={9} height={64} rx={4} fill="#5B4A78" />
    <Rect x={10} y={8} width={220} height={15} rx={7} fill="#D9A07A" />
    <Rect x={10} y={30} width={220} height={15} rx={7} fill="#D9A07A" />
    <Rect x={4} y={62} width={232} height={18} rx={8} fill="#E8B68C" />
  </G>
);

const ART = { laptop: { w: 160, h: 122, C: Laptop }, notebook: { w: 160, h: 122, C: Notebook }, bench: { w: 240, h: 118, C: Bench } };
/** How high the seat of the bench is, as a part of its width. */
export const BENCH_SEAT = 46 / 240;

export const PropArt = React.memo(function PropArt({ name, width }: { name: StoryProp; width: number }) {
  const { w, h, C } = ART[name];
  return (
    <Svg width={width} height={(width * h) / w} viewBox={`0 0 ${w} ${h}`} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <C />
    </Svg>
  );
});
