import React, { useId, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { PlaceScene } from '../art/Places';
import type { LocationId } from '../content/storyWorld';
import { useApp } from '../state';
import { radii } from '../theme';

// Classic look: a still picture of each Story Mode place, drawn behind the cats (battles, scenes, the place card).
// Normal and Realistic are drawn in src/art/Places.tsx.
// Nothing moves. Colors are mid-tones so every cat's outline stays clear on top.

const VB_W = 400;
const VB_H = 240;

type Scene = { sky: [string, string]; floor: string; art: React.ReactNode };

const yarn = (x: number, y: number, r: number, c: string, k: string) => (
  <G key={k}>
    <Circle cx={x} cy={y} r={r} fill={c} />
    <Path d={`M${x - r * 0.7} ${y - r * 0.3} q${r * 0.7} ${r * 0.6} ${r * 1.4} 0 M${x - r * 0.6} ${y + r * 0.35} q${r * 0.6} -${r * 0.5} ${r * 1.2} 0`} stroke="#00000033" strokeWidth={2} fill="none" />
  </G>
);

const SCENES: Record<LocationId, Scene> = {
  // Trisha's House, Taguig: a sunny living room
  trisha: {
    sky: ['#6E4F7E', '#5A3F69'],
    floor: '#7A5038',
    art: (
      <>
        <Rect x={250} y={30} width={110} height={90} rx={8} fill="#BFE2FF" stroke="#3E2C48" strokeWidth={5} />
        <Line x1={305} y1={30} x2={305} y2={120} stroke="#3E2C48" strokeWidth={4} />
        <Circle cx={335} cy={58} r={12} fill="#FFE28A" />
        <Rect x={30} y={120} width={130} height={50} rx={18} fill="#C66B7A" />
        <Rect x={22} y={108} width={146} height={26} rx={12} fill="#D77E8C" />
        <Rect x={190} y={140} width={26} height={34} rx={4} fill="#B5643B" />
        <Circle cx={203} cy={128} r={20} fill="#6FBF73" />
      </>
    ),
  },
  // Lakeshore, Taguig: boardwalk, shimmering lake, and lighthouse
  lakeshore: {
    sky: ['#78BBE8', '#B8E0F6'],
    floor: '#C9A47B',
    art: (
      <>
        <Circle cx={72} cy={46} r={22} fill="#FFE28A" />
        <Rect x={0} y={122} width={VB_W} height={60} fill="#4F97BD" />
        {[138, 156].map((y) => (
          <Path key={y} d={`M0 ${y} q20 -5 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0`} stroke="#BFE8FF" strokeWidth={3} fill="none" opacity={0.75} />
        ))}
        <Path d="M306 160 L314 58 L338 58 L346 160Z" fill="#FFFDF9" stroke="#6F6A8A" strokeWidth={2} />
        <Rect x={312} y={84} width={28} height={14} fill="#E57A96" />
        <Rect x={310} y={118} width={32} height={14} fill="#E57A96" />
        <Path d="M310 58 L326 38 L342 58Z" fill="#E57A96" />
        <Rect x={0} y={162} width={VB_W} height={6} fill="#FFF4E6" />
        {[30, 90, 150, 210, 270, 330, 380].map((x) => (
          <Rect key={x} x={x} y={162} width={6} height={20} fill="#FFF4E6" />
        ))}
      </>
    ),
  },
  // SM Bicutan: the food court
  bicutan: {
    sky: ['#5E4A86', '#4C3B70'],
    floor: '#8B7BA0',
    art: (
      <>
        {['#F6AE68', '#7FD1AE', '#F5B3C8', '#A9D3FF'].map((c, i) => (
          <G key={c}>
            <Rect x={20 + i * 95} y={30} width={80} height={70} rx={6} fill="#3E3260" />
            <Rect x={20 + i * 95} y={30} width={80} height={18} rx={6} fill={c} />
          </G>
        ))}
        {[60, 200, 340].map((x) => (
          <G key={x}>
            <Ellipse cx={x} cy={178} rx={34} ry={9} fill="#F2E9F7" />
            <Rect x={x - 3} y={178} width={6} height={22} fill="#5A4A70" />
          </G>
        ))}
      </>
    ),
  },
  // One Ayala: a glass atrium full of sunbeams
  oneayala: {
    sky: ['#6F8FBF', '#8FB0D8'],
    floor: '#C9D8EA',
    art: (
      <>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Line key={`v${i}`} x1={i * 80} y1={0} x2={i * 80} y2={150} stroke="#E8F2FF" strokeWidth={3} opacity={0.7} />
        ))}
        {[40, 90].map((y) => (
          <Line key={`h${y}`} x1={0} y1={y} x2={VB_W} y2={y} stroke="#E8F2FF" strokeWidth={3} opacity={0.7} />
        ))}
        <Path d="M120 0 L200 0 L330 200 L210 200Z" fill="#FFF3B0" opacity={0.35} />
        <Path d="M250 0 L290 0 L390 160 L330 160Z" fill="#FFF3B0" opacity={0.25} />
      </>
    ),
  },
  // Gateway Mall Cubao: the arcade
  cubao: {
    sky: ['#2A1F45', '#33275A'],
    floor: '#4A3C6E',
    art: (
      <>
        {[['#FF8AD8', 40], ['#7FE3FF', 110], ['#FFE07A', 180], ['#9BFF9B', 250], ['#FF8AD8', 320]].map(([c, x]) => (
          <Circle key={`${x}`} cx={x as number} cy={26} r={7} fill={c as string} />
        ))}
        <Rect x={20} y={50} width={90} height={130} rx={10} fill="#5B4A8A" stroke="#FF8AD8" strokeWidth={4} />
        <Rect x={32} y={62} width={66} height={56} rx={6} fill="#A9D3FF" opacity={0.6} />
        <Line x1={65} y1={62} x2={65} y2={86} stroke="#3E2C48" strokeWidth={3} />
        <Path d="M57 86 l8 8 l8 -8" stroke="#3E2C48" strokeWidth={3} fill="none" />
        <Rect x={300} y={60} width={80} height={120} rx={10} fill="#5B4A8A" stroke="#7FE3FF" strokeWidth={4} />
        <Rect x={312} y={72} width={56} height={44} rx={4} fill="#1C1530" />
        <Circle cx={326} cy={140} r={7} fill="#FFE07A" />
        <Circle cx={354} cy={140} r={7} fill="#FF8AD8" />
      </>
    ),
  },
  // Robinsons Manila: the yarn shop
  robinsons: {
    sky: ['#7A4E6E', '#6A425F'],
    floor: '#9A6B5A',
    art: (
      <>
        {[50, 110].map((y) => (
          <Rect key={y} x={10} y={y} width={VB_W - 20} height={8} rx={3} fill="#C98B55" />
        ))}
        {['#E5A2F2', '#F7C08A', '#A6E8BC', '#A9D3FF', '#F5B3C8', '#E5A2F2', '#F6E08F', '#E5A2F2'].map((c, i) => yarn(40 + i * 46, 34, 15, c, `a${i}`))}
        {['#F5B3C8', '#E5A2F2', '#A9D3FF', '#F7C08A', '#E5A2F2', '#A6E8BC', '#E5A2F2', '#F6E08F'].map((c, i) => yarn(40 + i * 46, 94, 15, c, `b${i}`))}
      </>
    ),
  },
  // Arroceros Forest Park: trees, grass and birds
  arroceros: {
    sky: ['#7FB7A8', '#9CCBB8'],
    floor: '#5E9A6A',
    art: (
      <>
        {[[40, 70, 46], [130, 60, 38], [300, 66, 44], [370, 80, 34]].map(([x, y, r]) => (
          <G key={x}>
            <Rect x={x - 7} y={y} width={14} height={110} fill="#6B4A32" />
            <Circle cx={x} cy={y} r={r} fill="#3F7F55" />
            <Circle cx={x + r * 0.4} cy={y - r * 0.3} r={r * 0.6} fill="#4E9465" />
          </G>
        ))}
        {[[200, 30], [230, 46], [260, 26]].map(([x, y]) => (
          <Path key={x} d={`M${x - 8} ${y} q8 -7 8 0 q0 -7 8 0`} stroke="#2E3A40" strokeWidth={3} fill="none" />
        ))}
      </>
    ),
  },
  // National University Manila: the library
  nu: {
    sky: ['#43406A', '#3A375C'],
    floor: '#6B5A4A',
    art: (
      <>
        {[0, 1].map((row) => (
          <G key={row}>
            <Rect x={10} y={30 + row * 60} width={VB_W - 20} height={6} fill="#8A6A4A" />
            {Array.from({ length: 22 }, (_, i) => (
              <Rect key={i} x={16 + i * 17} y={row * 60 + (i % 3 === 0 ? -2 : 2)} width={13} height={i % 3 === 0 ? 32 : 28} rx={2} fill={['#E5A2F2', '#F7C08A', '#A9D3FF', '#A6E8BC', '#F5B3C8'][(i + row) % 5]} transform={`translate(0 ${row * 0})`} />
            ))}
          </G>
        ))}
      </>
    ),
  },
  // PUP Manila: the big steps and the obelisk at sunset
  pup: {
    sky: ['#E89A7A', '#F2C38B'],
    floor: '#B8A08A',
    art: (
      <>
        <Path d="M280 10 L296 0 L312 10 L312 150 L280 150Z" fill="#F7F1E8" stroke="#8A6A5A" strokeWidth={3} />
        <Path d="M280 10 L296 0 L312 10Z" fill="#E0D6C8" />
        {[0, 1, 2, 3].map((i) => (
          <Rect key={i} x={0} y={150 + i * 10} width={VB_W} height={10} fill={i % 2 ? '#C9B39C' : '#D8C4AE'} />
        ))}
        <Rect x={30} y={60} width={110} height={90} fill="#A0524A" />
        {[0, 1, 2].map((i) => (
          <Rect key={i} x={42 + i * 32} y={74} width={20} height={26} fill="#F2D9A8" />
        ))}
      </>
    ),
  },
  // SM North EDSA: the giant Alpha Dashboard
  smnorth: {
    sky: ['#2E3150', '#363A5E'],
    floor: '#5A5E80',
    art: (
      <>
        <Rect x={70} y={14} width={260} height={130} rx={10} fill="#1A1C30" stroke="#A9D3FF" strokeWidth={4} />
        {[30, 55, 20, 70, 45, 85, 35].map((h, i) => (
          <Rect key={i} x={90 + i * 32} y={124 - h} width={20} height={h} rx={3} fill={i === 5 ? '#F6AE68' : '#E5A2F2'} />
        ))}
        <Path d="M90 60 L150 40 L210 70 L310 30" stroke="#A6E8BC" strokeWidth={4} fill="none" />
      </>
    ),
  },
  // SM Mall of Asia: the bay at sunset, with the big wheel
  moa: {
    sky: ['#F09A6A', '#F2C38B'],
    floor: '#4E74A8',
    art: (
      <>
        <Circle cx={120} cy={120} r={34} fill="#FFE07A" opacity={0.9} />
        <Rect x={0} y={128} width={VB_W} height={60} fill="#4E74A8" />
        {[140, 156].map((y) => (
          <Path key={y} d={`M0 ${y} q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0`} stroke="#A9D3FF" strokeWidth={3} fill="none" opacity={0.7} />
        ))}
        <Circle cx={320} cy={70} r={52} fill="none" stroke="#FFFFFFCC" strokeWidth={5} />
        {[0, 45, 90, 135].map((a) => (
          <Line key={a} x1={320 - 52 * Math.cos((a * Math.PI) / 180)} y1={70 - 52 * Math.sin((a * Math.PI) / 180)} x2={320 + 52 * Math.cos((a * Math.PI) / 180)} y2={70 + 52 * Math.sin((a * Math.PI) / 180)} stroke="#FFFFFFAA" strokeWidth={3} />
        ))}
        <Path d="M300 128 L320 70 L340 128" stroke="#FFFFFFCC" strokeWidth={5} fill="none" />
      </>
    ),
  },
  // SM Megamall: the ice rink and its scoreboard
  megamall: {
    sky: ['#3E4E72', '#4A5C84'],
    floor: '#CFE6F7',
    art: (
      <>
        <Rect x={130} y={16} width={140} height={60} rx={8} fill="#1C2438" stroke="#F6E08F" strokeWidth={4} />
        <Rect x={150} y={32} width={40} height={28} rx={3} fill="#F6AE68" />
        <Rect x={210} y={32} width={40} height={28} rx={3} fill="#E5A2F2" />
        <Rect x={0} y={110} width={VB_W} height={14} fill="#8FB0D8" />
        {[30, 110, 190, 270, 350].map((x) => (
          <Rect key={x} x={x} y={96} width={6} height={28} fill="#8FB0D8" />
        ))}
      </>
    ),
  },
  // Robinsons Galleria: Dyno's craft shop
  galleria: {
    sky: ['#6A5444', '#5C4838'],
    floor: '#8A6A50',
    art: (
      <>
        {[50, 200, 340].map((x, i) => (
          <G key={x}>
            <Path d={`M${x - 40} 120 L${x + 40} 120 L${x + 32} 170 L${x - 32} 170Z`} fill="#C98B55" stroke="#6B4A32" strokeWidth={3} />
            {yarn(x - 16, 112, 14, ['#E5A2F2', '#A6E8BC', '#F7C08A'][i], `y${x}a`)}
            {yarn(x + 14, 110, 14, ['#A9D3FF', '#E5A2F2', '#F5B3C8'][i], `y${x}b`)}
          </G>
        ))}
        {['#FF8AD8', '#7FE3FF', '#FFE07A', '#9BFF9B', '#F6AE68'].map((c, i) => (
          <Path key={c} d={`M${120 + i * 36} 20 q10 20 0 40 q-10 20 0 40`} stroke={c} strokeWidth={5} fill="none" strokeLinecap="round" />
        ))}
      </>
    ),
  },
  // Ian's House, Malabon: night, and a tower of fish treats
  ian: {
    sky: ['#2C2648', '#352D55'],
    floor: '#4E3E44',
    art: (
      <>
        <Rect x={30} y={26} width={100} height={84} rx={8} fill="#1E2A4A" stroke="#F6E08F" strokeWidth={4} />
        <Circle cx={100} cy={52} r={12} fill="#F6E08F" />
        {[0, 1, 2, 3, 4].map((i) => (
          <G key={i}>
            <Rect x={290 - (4 - i) * 4} y={160 - i * 30} width={70 + (4 - i) * 8} height={28} rx={5} fill={i % 2 ? '#F6AE68' : '#F7C08A'} stroke="#6B3A1A" strokeWidth={2} />
            <Path d={`M${310} ${174 - i * 30} q8 -6 16 0 q-8 6 -16 0 l-5 -4 v8z`} fill="#6B3A1A" />
          </G>
        ))}
      </>
    ),
  },
  // Bridgetowne: a long bridge over the river at sunset, new towers on both sides
  bridgetowne: {
    sky: ['#E8A27A', '#F4C9A0'],
    floor: '#8B7BA0',
    art: (
      <>
        {[[14, 40, 110], [60, 30, 80], [326, 34, 96], [362, 30, 124]].map(([x, w, h]) => (
          <Rect key={x} x={x} y={150 - h} width={w} height={h} rx={3} fill="#6F6A8A" />
        ))}
        <Rect x={0} y={140} width={400} height={16} fill="#4F97BD" />
        <Path d="M20 140 Q200 70 380 140" stroke="#F3E9D2" strokeWidth={6} fill="none" />
        {[60, 100, 140, 180, 220, 260, 300, 340].map((x) => (
          <Line key={x} x1={x} y1={140} x2={x} y2={140 - (1 - Math.pow((x - 200) / 180, 2)) * 35 + 2} stroke="#F3E9D2" strokeWidth={2} />
        ))}
        <Rect x={0} y={136} width={400} height={8} fill="#C9C2B4" />
        <Circle cx={330} cy={46} r={18} fill="#FFE28A" />
      </>
    ),
  },
  // Ayala Triangle: trees and office towers at lunch time
  ayalatriangle: {
    sky: ['#7FA6D6', '#A9C6E8'],
    floor: '#6FAF7A',
    art: (
      <>
        {[[20, 60, 120], [90, 50, 150], [300, 56, 140], [362, 44, 110]].map(([x, w, h]) => (
          <Rect key={x} x={x} y={180 - h} width={w} height={h} rx={3} fill="#5D6F94" />
        ))}
        {[[60, 1.3], [170, 1.1], [250, 1.2], [345, 1.0]].map(([x, s]) => (
          <G key={x}>
            <Rect x={x - 4} y={180 - 50 * s} width={8} height={50 * s} fill="#6B4A32" />
            <Circle cx={x} cy={180 - 60 * s} r={30 * s} fill="#3F8A57" />
          </G>
        ))}
        <Rect x={110} y={186} width={70} height={8} rx={3} fill="#8A5A3C" />
        <Rect x={240} y={186} width={70} height={8} rx={3} fill="#8A5A3C" />
      </>
    ),
  },
  // Quezon Memorial Circle: the tall monument and an ice cream cart
  qccircle: {
    sky: ['#8FB8E8', '#C3DCF2'],
    floor: '#7DBA6E',
    art: (
      <>
        <Rect x={160} y={150} width={80} height={30} fill="#D9D2C6" />
        {[172, 192, 212].map((x) => (
          <Path key={x} d={`M${x} 150 L${x + 6} 20 L${x + 12} 150Z`} fill="#EDE7DC" stroke="#B9AF9E" strokeWidth={2} />
        ))}
        <Rect x={300} y={140} width={64} height={40} rx={6} fill="#F5B3C8" />
        <Rect x={296} y={124} width={72} height={18} rx={6} fill="#7FD1AE" />
        <Circle cx={312} cy={184} r={8} fill="#5A4A70" />
        <Circle cx={352} cy={184} r={8} fill="#5A4A70" />
        <Circle cx={60} cy={130} r={32} fill="#4E9465" />
        <Rect x={56} y={140} width={8} height={40} fill="#6B4A32" />
      </>
    ),
  },
  // Ninoy Aquino Parks and Wildlife: a pond, trees and a turtle on a rock
  wildlife: {
    sky: ['#9CC9A8', '#C8E3C9'],
    floor: '#6E9F5C',
    art: (
      <>
        {[[40, 1.4], [120, 1.1], [290, 1.3], [370, 1.2]].map(([x, s]) => (
          <G key={x}>
            <Rect x={x - 4} y={180 - 70 * s} width={8} height={70 * s} fill="#6B4A32" />
            <Circle cx={x} cy={180 - 78 * s} r={34 * s} fill="#3E7D4E" />
          </G>
        ))}
        <Ellipse cx={300} cy={200} rx={90} ry={22} fill="#5FA8C8" />
        <Ellipse cx={320} cy={196} rx={24} ry={9} fill="#8E8A80" />
        <Ellipse cx={320} cy={186} rx={14} ry={8} fill="#6E8F4E" />
        <Circle cx={336} cy={186} r={4} fill="#7FA05E" />
      </>
    ),
  },
  // SM Fairview: the mall front with a cinema sign
  fairview: {
    sky: ['#6F5A9E', '#9A86C4'],
    floor: '#9A8FA8',
    art: (
      <>
        <Rect x={20} y={40} width={360} height={140} rx={6} fill="#4C4170" />
        <Rect x={130} y={54} width={140} height={34} rx={6} fill="#F6E08F" />
        {[146, 176, 206, 236].map((x) => (
          <Circle key={x} cx={x + 8} cy={71} r={5} fill="#E5484D" />
        ))}
        <Rect x={150} y={110} width={100} height={70} rx={4} fill="#A9D3FF" opacity={0.7} />
        <Line x1={200} y1={110} x2={200} y2={180} stroke="#4C4170" strokeWidth={4} />
        <Rect x={40} y={100} width={70} height={50} rx={4} fill="#5D5288" />
        <Rect x={290} y={100} width={70} height={50} rx={4} fill="#5D5288" />
      </>
    ),
  },
  // TriNoma: the rooftop garden
  trinoma: {
    sky: ['#86C0E6', '#BFE0F2'],
    floor: '#A7B89A',
    art: (
      <>
        <Rect x={0} y={150} width={400} height={30} fill="#C9C2B4" />
        {[30, 120, 280, 360].map((x) => (
          <G key={x}>
            <Rect x={x - 22} y={130} width={44} height={22} rx={4} fill="#B5643B" />
            <Circle cx={x - 10} cy={122} r={16} fill="#4E9465" />
            <Circle cx={x + 10} cy={118} r={18} fill="#5FA873" />
          </G>
        ))}
        <Path d="M190 150 L190 90 M190 100 q-20 -10 -30 -30 M190 110 q20 -10 32 -28" stroke="#3E7D4E" strokeWidth={6} fill="none" strokeLinecap="round" />
        <Circle cx={340} cy={50} r={20} fill="#FFE28A" />
      </>
    ),
  },
  // Fusion Alley, España: food stalls under string lights at night
  fusion: {
    sky: ['#2E2350', '#4A3A70'],
    floor: '#6A5A54',
    art: (
      <>
        <Path d="M0 40 Q100 70 200 40 T400 40" stroke="#FFE9A8" strokeWidth={2} fill="none" />
        {[20, 60, 100, 140, 180, 220, 260, 300, 340, 380].map((x, i) => (
          <Circle key={x} cx={x} cy={46 + (i % 2) * 6} r={5} fill={i % 3 ? '#FFE28A' : '#F5B3C8'} />
        ))}
        {[['#E5484D', 20], ['#F6AE68', 150], ['#7FD1AE', 280]].map(([c, x]) => (
          <G key={x as number}>
            <Rect x={x as number} y={90} width={100} height={70} rx={4} fill="#5A3A4A" />
            <Path d={`M${(x as number) - 6} 92 L${(x as number) + 50} 70 L${(x as number) + 106} 92Z`} fill={c as string} />
            <Rect x={(x as number) + 8} y={130} width={84} height={30} rx={3} fill="#8A5A3C" />
          </G>
        ))}
      </>
    ),
  },
  // Luneta Park at dusk: the monument and lamp posts
  luneta: {
    sky: ['#E89A7A', '#F4C59A'],
    floor: '#6FA868',
    art: (
      <>
        <Rect x={170} y={140} width={60} height={40} fill="#C9C2B4" />
        <Path d="M188 140 L194 30 L206 30 L212 140Z" fill="#E6DFD2" stroke="#B9AF9E" strokeWidth={2} />
        <Circle cx={200} cy={118} r={9} fill="#5A4A3A" />
        {[50, 120, 280, 350].map((x) => (
          <G key={x}>
            <Rect x={x - 2} y={110} width={4} height={70} fill="#3E3260" />
            <Circle cx={x} cy={108} r={8} fill="#FFE28A" />
          </G>
        ))}
        <Rect x={0} y={176} width={400} height={6} fill="#C9C2B4" />
      </>
    ),
  },
  // National Museum: columns and old paintings
  museum: {
    sky: ['#EDE3D2', '#DCCFB8'],
    floor: '#B59A7A',
    art: (
      <>
        <Path d="M10 40 L200 10 L390 40Z" fill="#E8DFCF" stroke="#B9AF9E" strokeWidth={3} />
        <Rect x={10} y={40} width={380} height={12} fill="#D9CDB8" />
        {[30, 110, 270, 350].map((x) => (
          <Rect key={x} x={x} y={52} width={22} height={128} fill="#F2EBDD" stroke="#C9BDA6" strokeWidth={2} />
        ))}
        <Rect x={150} y={70} width={44} height={56} fill="#8A5A3C" />
        <Rect x={155} y={75} width={34} height={46} fill="#6F8FBF" />
        <Rect x={206} y={70} width={44} height={56} fill="#8A5A3C" />
        <Rect x={211} y={75} width={34} height={46} fill="#C98B4A" />
        <Rect x={60} y={176} width={280} height={4} fill="#E5484D" opacity={0.7} />
      </>
    ),
  },
  // SM Manila: the craft corner with yarn shelves
  smmanila: {
    sky: ['#7A6CA8', '#9A8CC4'],
    floor: '#B8A9C8',
    art: (
      <>
        {[30, 270].map((x) => (
          <G key={x}>
            <Rect x={x} y={40} width={100} height={130} rx={4} fill="#5A4A70" />
            {[70, 110, 150].map((y) => (
              <Rect key={y} x={x} y={y} width={100} height={5} fill="#3E3260" />
            ))}
            {yarn(x + 22, 58, 11, '#E5A2F2', `${x}a`)}
            {yarn(x + 50, 58, 11, '#7FD1AE', `${x}b`)}
            {yarn(x + 78, 58, 11, '#F6AE68', `${x}c`)}
            {yarn(x + 30, 98, 11, '#A9D3FF', `${x}d`)}
            {yarn(x + 66, 98, 11, '#F5B3C8', `${x}e`)}
            {yarn(x + 50, 138, 11, '#FFFDF9', `${x}f`)}
          </G>
        ))}
        <Rect x={150} y={30} width={100} height={26} rx={6} fill="#F6E08F" />
      </>
    ),
  },
};

/** The place's picture with the cats (children) standing on its floor. */
/** `night`: the same place after dark, with a moon and a few stars. */
export function PlaceBackdrop({ id, height, night, children }: { id: LocationId; height: number; night?: boolean; children?: React.ReactNode }) {
  const sc = SCENES[id];
  const { skin, border } = useApp().colors;
  const uid = 'b' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const [w, setW] = useState(0);
  if (skin)
    return (
      <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height, borderRadius: 30, borderWidth: 2.5, borderColor: border, overflow: 'hidden', justifyContent: 'flex-end' }}>
        {w ? (
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
            <PlaceScene id={id} g={skin.look} uid={uid} night={night} width={w} height={height} />
          </View>
        ) : null}
        {children}
      </View>
    );
  return (
    <View style={{ height, borderRadius: radii.card, overflow: 'hidden', justifyContent: 'flex-end' }}>
      <Svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMax slice"
        style={{ position: 'absolute' }}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Defs>
          <LinearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={sc.sky[0]} />
            <Stop offset="1" stopColor={sc.sky[1]} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={VB_W} height={VB_H} fill={`url(#sky-${id})`} />
        <Rect x={0} y={180} width={VB_W} height={VB_H - 180} fill={sc.floor} />
        {sc.art}
        {night ? (
          <>
            <Rect x={0} y={0} width={VB_W} height={VB_H} fill="#0D0B26" opacity={0.66} />
            {[[48, 34, 2.2], [96, 62, 1.6], [150, 28, 1.8], [212, 52, 1.4], [258, 24, 2.2], [372, 82, 1.6], [24, 88, 1.4]].map(([x, y, r]) => (
              <Circle key={`${x}`} cx={x} cy={y} r={r} fill="#FFF3C9" />
            ))}
            <Circle cx={326} cy={46} r={20} fill="#FFF3C9" />
            <Circle cx={334} cy={40} r={17} fill="#221C40" />
          </>
        ) : null}
      </Svg>
      {children}
    </View>
  );
}
