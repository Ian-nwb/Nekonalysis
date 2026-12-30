import React from 'react';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { City, cloud, Glow, Smile, Stars, TimeOfDay } from './bits';
import { mix } from './geom';
import type { Scene as Drawn } from './poses';

// The sky behind Home. It follows her clock: morning, afternoon, sunset or night, and stays gentle in dark mode.

type Tone = { sky: [number, string][]; far: string; near: string; lit: number; sun: string; cloud: string; /** the words on top of it */ ink: string };
// the first two colors sit behind her name, so they are always dark enough (or light enough) to read on
const DARK: Record<TimeOfDay, Tone> = {
  morning: { sky: [[0, '#35347F'], [0.28, '#4A3F95'], [0.6, '#A97CC8'], [0.86, '#F6B3C4'], [1, '#FFD9B8']], far: '#A583CE', near: '#6A55A8', lit: 0, sun: '#FFF0BE', cloud: '#F4D3EE', ink: '#FFF8FF' },
  day: { sky: [[0, '#24458F'], [0.28, '#2F56A6'], [0.6, '#6C9BE0'], [0.86, '#B9CDF8'], [1, '#E3DBFB']], far: '#7FA3DC', near: '#4A66B4', lit: 0, sun: '#FFF2B8', cloud: '#E9F3FF', ink: '#FFF8FF' },
  sunset: { sky: [[0, '#33277A'], [0.28, '#55379A'], [0.6, '#C2609F'], [0.86, '#FF9E86'], [1, '#FFCF96']], far: '#A85C9E', near: '#5C3A86', lit: 0.7, sun: '#FFEDB6', cloud: '#FFC3D2', ink: '#FFF8FF' },
  night: { sky: [[0, '#262574'], [0.28, '#40368F'], [0.5, '#5747AE'], [0.86, '#B684D6'], [1, '#E3A2D0']], far: '#7D66C4', near: '#463A8E', lit: 1, sun: '#FFF3CC', cloud: '#C9B4F2', ink: '#FFF8FF' },
};
const LIGHT: Record<TimeOfDay, Tone> = {
  morning: { sky: [[0, '#FFD3E2'], [0.28, '#FFDDE0'], [0.6, '#FFEBD6'], [1, '#FFF3E6']], far: '#EFC7E0', near: '#D3A3D6', lit: 0, sun: '#FFE08A', cloud: '#FFFFFF', ink: '#2A1840' },
  day: { sky: [[0, '#A6DBFF'], [0.28, '#BCE4FF'], [0.6, '#DBF0FF'], [1, '#F3F0FF']], far: '#BBD6F6', near: '#94B4EA', lit: 0, sun: '#FFE58A', cloud: '#FFFFFF', ink: '#2A1840' },
  sunset: { sky: [[0, '#FFC4B4'], [0.28, '#FFCFBE'], [0.6, '#FFDDC4'], [1, '#FCE6F2']], far: '#EDB0C6', near: '#C98BBE', lit: 0.4, sun: '#FFE9A8', cloud: '#FFF0F4', ink: '#2A1840' },
  night: { sky: [[0, '#C6BBF5'], [0.28, '#D3C5F9'], [0.6, '#E8D2F7'], [1, '#FBE4F4']], far: '#C9B6EE', near: '#A08BD8', lit: 0.9, sun: '#FFF6DA', cloud: '#F1E6FF', ink: '#2A1840' },
};
export const skyTone = (g: Drawn, dark: boolean, time: TimeOfDay): Tone => {
  const T = dark ? DARK[time] : LIGHT[time];
  if (g === 'normal' || !dark) return T;
  // Realistic is a little deeper
  const deep = (c: string, k: number) => mix(c, '#0E0A24', k);
  return { ...T, sky: T.sky.map(([o, c]) => [o, deep(c, 0.32 - o * 0.16)]), far: deep(T.far, 0.24), near: deep(T.near, 0.34) };
};

const FAR: [number, number, number][] = [[0, 60, 30], [26, 94, 24], [52, 70, 34], [84, 116, 22], [104, 84, 34], [140, 102, 26], [168, 74, 36], [206, 128, 22], [226, 90, 34], [262, 68, 30], [290, 110, 26], [318, 80, 34], [354, 100, 24], [380, 72, 40]];
const NEAR: [number, number, number][] = [[-6, 42, 44], [40, 60, 30], [72, 40, 46], [120, 70, 28], [150, 46, 44], [196, 62, 30], [228, 38, 48], [278, 58, 32], [312, 42, 42], [356, 64, 30], [388, 46, 40]];

/**
 * `h` and `top` are in units of a 412 wide screen: the whole height, and where her words begin (below the clock).
 * The moon and the stars hang from the top, the rooftops stand on the bottom, which fades into the page.
 */
export const HomeSky = React.memo(function HomeSky({ g, time, dark, bg, h, top, height }: { g: Drawn; time: TimeOfDay; dark: boolean; bg: string; h: number; top: number; height: number }) {
  const T = skyTone(g, dark, time);
  const cute = g === 'normal';
  const night = time === 'night';
  const base = h - 90;
  const my = top + 50;
  return (
    <Svg width="100%" height={height} viewBox={`0 0 412 ${h}`} preserveAspectRatio="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          {T.sky.map(([o, c]) => (
            <Stop key={o} offset={o} stopColor={c} />
          ))}
        </LinearGradient>
        <LinearGradient id="skyEnd" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={bg} stopOpacity={0} />
          <Stop offset="0.94" stopColor={bg} />
          <Stop offset="1" stopColor={bg} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={412} height={h} fill="url(#sky)" />
      <Glow id="moon" x={356} y={my} r={112} c={T.sun} k={dark ? 0.42 : 0.7} />
      <Circle cx={356} cy={my} r={30} fill={T.sun} />
      {cute ? (
        <Smile x={356} y={my - 2} k={1} sleepy={time !== 'day'} c="#9A6A44" />
      ) : night ? (
        <G fill="#EBDDB6">
          <Circle cx={347} cy={my - 7} r={5.6} />
          <Circle cx={366} cy={my + 10} r={4.2} />
          <Circle cx={361} cy={my - 13} r={2.8} />
        </G>
      ) : null}
      {night || time === 'sunset' ? (
        <Stars
          g={g}
          // never behind her name
          at={[[150, top + 8, 5], [236, top + 4, 6], [300, top + 14, 4.5], [398, top + 6, 5], [396, my + 66, 5], [18, base - 190, 5], [312, base - 214, 4], [58, base - 160, 4], [390, base - 150, 4.4], [214, base - 176, 4.6]]}
          c={dark ? '#FFF1C4' : '#FFFFFF'}
          o={night ? 1 : 0.6}
        />
      ) : null}
      <G fill={T.cloud}>
        <Path d={cloud(g, 270, base - 116, 0.9)} opacity={0.8} />
        <Path d={cloud(g, -22, base - 122, 0.88)} opacity={0.6} />
        <Path d={cloud(g, 336, base - 90, 0.76)} opacity={0.72} />
        {night ? null : <Path d={cloud(g, 170, base - 162, 0.62)} opacity={0.6} />}
      </G>
      <City g={g} base={base} far={T.far} near={T.near} lit={T.lit} F={FAR} N={NEAR} deep={92} scale={1.3} />
      <Rect x={0} y={base + 4} width={412} height={88} fill="url(#skyEnd)" />
    </Svg>
  );
});
