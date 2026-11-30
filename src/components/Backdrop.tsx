import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { LocationId } from '../content/storyWorld';
import { radii } from '../theme';

// A still picture of each Story Mode place, drawn behind the cats (battles, scenes, the place card).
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
};

/** The place's picture with the cats (children) standing on its floor. */
export function PlaceBackdrop({ id, height, children }: { id: LocationId; height: number; children?: React.ReactNode }) {
  const sc = SCENES[id];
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
      </Svg>
      {children}
    </View>
  );
}

// ---------- map area banners: a little skyline for each part of the trail ----------
export type AreaKind = 'home' | 'south' | 'north' | 'manila' | 'ortigas' | 'bay' | 'finale';

const tower = (x: number, w: number, h: number, c: string, win: string, k: string) => (
  <G key={k}>
    <Rect x={x} y={100 - h} width={w} height={h} rx={3} fill={c} />
    {Array.from({ length: Math.floor((h - 14) / 14) }, (_, r) =>
      Array.from({ length: Math.max(1, Math.floor((w - 8) / 12)) }, (_, cIdx) => (
        <Rect key={`${r}-${cIdx}`} x={x + 6 + cIdx * 12} y={100 - h + 8 + r * 14} width={6} height={7} rx={1} fill={win} />
      )),
    )}
  </G>
);
const house = (x: number, c: string, roof: string, k: string) => (
  <G key={k}>
    <Rect x={x} y={64} width={46} height={36} fill={c} />
    <Path d={`M${x - 6} 66 L${x + 23} 44 L${x + 52} 66Z`} fill={roof} />
    <Rect x={x + 18} y={78} width={11} height={22} rx={2} fill="#5A3A4A" />
    <Rect x={x + 5} y={72} width={9} height={9} rx={1} fill="#FFE9A8" />
  </G>
);
const tree = (x: number, s: number, k: string) => (
  <G key={k}>
    <Rect x={x - 2} y={100 - 14 * s} width={4} height={14 * s} fill="#6B4A32" />
    <Circle cx={x} cy={100 - 18 * s} r={10 * s} fill="#4E9465" />
  </G>
);

const BANNERS: Record<AreaKind, { sky: [string, string]; art: React.ReactNode }> = {
  // Taguig: Trisha's street, morning
  home: {
    sky: ['#F2C38B', '#F5D7B0'],
    art: (
      <>
        <Circle cx={340} cy={30} r={14} fill="#FFE07A" />
        {house(30, '#E5A2F2', '#7A2E8C', 'h1')}
        {house(120, '#F5B3C8', '#A0524A', 'h2')}
        {house(210, '#A9D3FF', '#4A5C84', 'h3')}
        {tree(290, 1.2, 't1')}
        {house(310, '#F7C08A', '#8A5A3A', 'h4')}
      </>
    ),
  },
  // Bicutan and Makati: a mall, then the glass towers of Ayala
  south: {
    sky: ['#9CC2E8', '#C7DDF2'],
    art: (
      <>
        <Rect x={20} y={56} width={150} height={44} rx={4} fill="#5E7FB0" />
        <Rect x={20} y={56} width={150} height={10} rx={4} fill="#3E5F90" />
        <Rect x={70} y={74} width={50} height={26} rx={2} fill="#CFE6F7" />
        {tower(200, 40, 80, '#7FA6D0', '#E8F2FF', 's1')}
        {tower(250, 34, 96, '#6A93C2', '#E8F2FF', 's2')}
        {tower(294, 46, 70, '#8BB2DA', '#E8F2FF', 's3')}
        {tower(350, 30, 88, '#7FA6D0', '#E8F2FF', 's4')}
      </>
    ),
  },
  // Quezon City: the big mall on EDSA and the arcade lights of Cubao
  north: {
    sky: ['#B9A6E0', '#D8CCF0'],
    art: (
      <>
        <Rect x={10} y={50} width={190} height={50} rx={6} fill="#4C6FA8" />
        <Rect x={10} y={50} width={190} height={12} rx={6} fill="#2E4C80" />
        {[30, 70, 110, 150].map((x) => (
          <Rect key={x} x={x} y={70} width={26} height={30} rx={2} fill="#A9D3FF" />
        ))}
        <Rect x={220} y={40} width={160} height={60} rx={6} fill="#5B4A8A" />
        {['#FF8AD8', '#7FE3FF', '#FFE07A', '#9BFF9B', '#FF8AD8', '#7FE3FF'].map((c, i) => (
          <Circle key={i} cx={236 + i * 26} cy={52} r={5} fill={c} />
        ))}
        <Rect x={240} y={66} width={40} height={34} rx={4} fill="#3E3260" />
        <Rect x={300} y={66} width={60} height={34} rx={4} fill="#3E3260" />
      </>
    ),
  },
  // Manila: the Pasig river, campuses, trees and old buildings
  manila: {
    sky: ['#F0B48A', '#F6D2B0'],
    art: (
      <>
        <Rect x={20} y={46} width={110} height={54} fill="#B5655A" />
        {[30, 56, 82, 108].map((x) => (
          <Rect key={x} x={x} y={58} width={14} height={20} rx={7} fill="#FBE3C0" />
        ))}
        <Path d="M168 14 L176 6 L184 14 L184 100 L168 100Z" fill="#F7F1E8" />
        {tree(210, 1.3, 'm1')}
        {tree(240, 1, 'm2')}
        {tree(262, 1.4, 'm3')}
        <Rect x={290} y={60} width={90} height={40} rx={3} fill="#8A6A9A" />
        <Path d="M0 96 q50 -8 100 0 t100 0 t100 0 t100 0 V100 H0Z" fill="#6FA0D8" />
      </>
    ),
  },
  // Ortigas: tall towers and the two malls
  ortigas: {
    sky: ['#8FA6D6', '#B8C8EA'],
    art: (
      <>
        {tower(16, 40, 92, '#4F5E8C', '#F6E08F', 'o1')}
        {tower(62, 34, 74, '#5E6E9C', '#F6E08F', 'o2')}
        <Rect x={110} y={58} width={130} height={42} rx={6} fill="#C98B55" />
        <Rect x={110} y={58} width={130} height={10} rx={6} fill="#8A5A3A" />
        {yarn(150, 84, 8, '#E5A2F2', 'oy1')}
        {yarn(172, 86, 8, '#A6E8BC', 'oy2')}
        <Rect x={256} y={50} width={128} height={50} rx={6} fill="#3E4E72" />
        <Rect x={290} y={58} width={60} height={20} rx={3} fill="#CFE6F7" />
      </>
    ),
  },
  // Pasay: the bay at sunset and the big wheel
  bay: {
    sky: ['#F09A6A', '#F6C08A'],
    art: (
      <>
        <Circle cx={90} cy={74} r={22} fill="#FFE07A" />
        <Rect x={0} y={78} width={VB_W} height={22} fill="#4E74A8" />
        <Circle cx={300} cy={50} r={36} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.85} />
        {[0, 60, 120].map((a) => (
          <Line key={a} x1={300 - 36 * Math.cos((a * Math.PI) / 180)} y1={50 - 36 * Math.sin((a * Math.PI) / 180)} x2={300 + 36 * Math.cos((a * Math.PI) / 180)} y2={50 + 36 * Math.sin((a * Math.PI) / 180)} stroke="#FFFFFF" strokeWidth={3} opacity={0.7} />
        ))}
        <Path d="M284 86 L300 50 L316 86" stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.85} />
      </>
    ),
  },
  // Malabon: Ian's house at night
  finale: {
    sky: ['#2C2648', '#4A3E70'],
    art: (
      <>
        <Circle cx={60} cy={28} r={12} fill="#F6E08F" />
        {[[120, 20], [200, 34], [260, 16], [370, 30]].map(([x, y]) => (
          <Circle key={x} cx={x} cy={y} r={2} fill="#F6E08F" />
        ))}
        {house(160, '#6E5A8A', '#3E2C48', 'f1')}
        {[0, 1, 2].map((i) => (
          <Rect key={i} x={236 - i * 2} y={88 - i * 12} width={30 + i * 4} height={11} rx={3} fill={i % 2 ? '#F6AE68' : '#F7C08A'} />
        ))}
      </>
    ),
  },
};

/** The skyline strip at the top of an area on the Story Mode map, with its name on a chip. */
export function AreaBanner({ kind, label }: { kind: AreaKind; label: React.ReactNode }) {
  const b = BANNERS[kind];
  return (
    <View style={{ minHeight: 96, borderRadius: radii.card, overflow: 'hidden', justifyContent: 'flex-end', padding: 8 }}>
      <Svg width="100%" height="100%" viewBox="0 0 400 100" preserveAspectRatio="xMidYMax slice" style={{ position: 'absolute' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Defs>
          <LinearGradient id={`band-${kind}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={b.sky[0]} />
            <Stop offset="1" stopColor={b.sky[1]} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={400} height={100} fill={`url(#band-${kind})`} />
        {b.art}
      </Svg>
      {label}
    </View>
  );
}
