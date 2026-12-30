import React from 'react';
import { PixelRatio, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { cloud, ears, heartAt, pawAt, Smile, Tree } from './bits';
import { blob, mix, Pt } from './geom';
import type { Scene as Drawn } from './poses';

// The Story Mode map in the drawn looks: Metro Manila as a little island world, with the road from stop to stop.

/**
 * The whole map is one very tall picture, and a phone can't show pictures over 100 MB. On a very sharp screen
 * with big text it gets close to that: then it is drawn a little smaller and stretched back.
 */
export function Tall({ w, h, children }: { w: number; h: number; children: React.ReactNode }) {
  const k = Math.min(1, Math.sqrt(85e6 / (w * h * 4 * PixelRatio.get() ** 2)));
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: w * k, height: h * k, ...(k < 1 ? { transformOrigin: 'left top', transform: [{ scale: 1 / k }] } : null) }}>
      <Svg width={w * k} height={h * k} viewBox={`0 0 ${w} ${h}`} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {children}
      </Svg>
    </View>
  );
}

export type MapRange = { d: string; y0: number; y1: number; bay: number };
export type MapStop = { x: number; y: number; cleared: boolean };
export type MapDeco = { x: number; y: number; kind: 'houses' | 'towers' | 'trees' | 'boats'; i: number };

const C = {
  normal: { land: ['#A6E3AC', '#94D9AE', '#B4E6A2'], shade: '#6DBB8E', sea: ['#8FDDF6', '#6BBEEA'], foam: '#F2FCFF', road: '#FFF6E6', edge: '#C99A8A', done: ['#FF9EC4', '#F0B4FA'] },
  realistic: { land: ['#7FBF8C', '#74B592', '#8CC48A'], shade: '#4F947A', sea: ['#6FC2E0', '#4A97C9'], foam: '#DDF3FF', road: '#F3E9D2', edge: '#7A5E66', done: ['#C98BE8', '#F6BFFF'] },
};

function House({ g, x, y, c }: { g: Drawn; x: number; y: number; c: string }) {
  const cute = g === 'normal';
  return (
    <G transform={`translate(${x} ${y})`}>
      <Ellipse cx={0} cy={14} rx={24} ry={4} fill="#1A3A3A" opacity={0.18} />
      <Rect x={-17} y={-10} width={34} height={24} rx={5} fill="#FFF6E6" />
      {cute ? <Path d={ears(-22, -8, 44, 17)} fill={c} stroke={c} strokeWidth={4} strokeLinejoin="round" /> : null}
      <Path d={cute ? 'M-22 -8 h44 l-5 -7 h-34z' : 'M-23 -8 L0 -27 L23 -8Z'} fill={c} stroke={c} strokeWidth={5} strokeLinejoin="round" />
      <Rect x={-5} y={1} width={10} height={13} rx={4} fill={mix(c, '#3A2C58', 0.35)} />
      {cute ? <Smile x={0} y={-5} k={0.36} /> : <Rect x={7} y={-3} width={7} height={7} rx={1.5} fill="#9FD8FF" />}
    </G>
  );
}
function Towers({ g, x, y, c }: { g: Drawn; x: number; y: number; c: string }) {
  const cute = g === 'normal';
  return (
    <G transform={`translate(${x} ${y})`}>
      <Ellipse cx={0} cy={14} rx={28} ry={4.4} fill="#1A3A3A" opacity={0.18} />
      {[[-22, 46, 20, 0], [0, 32, 22, 1]].map(([a, h, w, k]) => (
        <G key={a}>
          {cute ? <Path d={ears(a + 1, 18 - h, w - 2, 9)} fill={mix(c, '#FFFFFF', k * 0.25)} stroke={mix(c, '#FFFFFF', k * 0.25)} strokeWidth={3} strokeLinejoin="round" /> : null}
          <Rect x={a} y={14 - h} width={w} height={h} rx={cute ? 5 : 2} fill={mix(c, '#FFFFFF', k * 0.25)} />
          {[0, 1, 2].map((r) => (r * 10 + 14 < h - 4 ? <Path key={r} d={cute ? `M${a + 6} ${24 - h + r * 10}h.1M${a + w - 6} ${24 - h + r * 10}h.1` : `M${a + 4} ${23 - h + r * 10}h${w - 8}`} stroke="#FFE9A8" strokeWidth={cute ? 5 : 4} strokeLinecap={cute ? 'round' : 'butt'} /> : null))}
        </G>
      ))}
    </G>
  );
}
function Boat({ g, x, y, c }: { g: Drawn; x: number; y: number; c: string }) {
  return (
    <G transform={`translate(${x} ${y})`}>
      <Path d="M-24 12 q6 -5 12 0 t12 0 t12 0 t12 0" stroke="#FFFFFF" strokeWidth={3.4} strokeLinecap="round" fill="none" opacity={0.85} />
      <Path d="M-1 0 V-28 L17 -4Z" fill="#FFFFFF" />
      <Path d="M-4 -2 V-22 L-16 -4Z" fill={mix(c, '#FFFFFF', 0.4)} />
      <Path d="M-20 0 H21 Q18 13 10 13 H-9 Q-17 13 -20 0Z" fill={c} />
      {g === 'normal' ? <Smile x={0} y={5} k={0.42} /> : null}
    </G>
  );
}

export const MapArt = React.memo(function MapArt({ g, W, H, ranges, stops, decos, river }: { g: Drawn; W: number; H: number; ranges: MapRange[]; stops: MapStop[]; decos: MapDeco[]; river?: number }) {
  const cute = g === 'normal';
  const T = C[g];
  // each part of the city is its own soft patch of land, with a wavy border
  const wavy = (y: number) => {
    const n = Math.max(6, Math.round(W / 34));
    const s = W / n;
    let d = `M0 ${y}`;
    for (let i = 0; i < n; i++) d += `a${s * 0.62} ${s * 0.5} 0 0 1 ${s} 0`;
    return d;
  };
  // the coast, wider where the road runs by the water
  const pts: Pt[] = [[-30, -30], [ranges[0].bay * W, -30]];
  ranges.forEach((r) => {
    const x = r.bay * W;
    const n = Math.max(1, Math.round((r.y1 - r.y0) / 110));
    for (let i = 0; i < n; i++) pts.push([x ? x + (i % 2 ? 9 : -7) : -14, r.y0 + 34 + ((r.y1 - r.y0 - 60) * (i + 0.5)) / n]);
  });
  pts.push([ranges[ranges.length - 1].bay * W, H + 30], [-30, H + 30]);
  const coast = blob(pts, 0.9);

  const seg = (a: MapStop, b: MapStop) => {
    const m = (a.y + b.y) / 2;
    return `M${a.x.toFixed(1)} ${a.y.toFixed(1)} C${a.x.toFixed(1)} ${m.toFixed(1)} ${b.x.toFixed(1)} ${m.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  };
  const road = stops.slice(1).map((b, k) => seg(stops[k], b)).join(' ');
  const doneSegs = stops.slice(1).map((b, k) => (stops[k].cleared ? [stops[k], b] : null)).filter(Boolean) as [MapStop, MapStop][];
  const done = doneSegs.map(([a, b]) => seg(a, b)).join(' ');
  // her paw prints along the part she has walked
  const prints = doneSegs.flatMap(([a, b]) =>
    [0.22, 0.42, 0.58, 0.78].map((t, i) => {
      const u = 1 - t;
      const m = (a.y + b.y) / 2;
      const x = u ** 3 * a.x + 3 * u * u * t * a.x + 3 * u * t * t * b.x + t ** 3 * b.x;
      const y = u ** 3 * a.y + 3 * u * u * t * m + 3 * u * t * t * m + t ** 3 * b.y;
      return pawAt(Math.round(x + (i % 2 ? 3 : -3)), Math.round(y), 0.56);
    }),
  );
  return (
    <Tall w={W} h={H}>
      <Defs>
        <LinearGradient id="mapSea" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={T.sea[1]} />
          <Stop offset="1" stopColor={T.sea[0]} />
        </LinearGradient>
        <LinearGradient id="mapDone" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={T.done[0]} />
          <Stop offset="1" stopColor={T.done[1]} />
        </LinearGradient>
      </Defs>
      {ranges.map((r, k) => (
        <G key={r.d}>
          <Rect x={0} y={r.y0} width={W} height={r.y1 - r.y0 + 2} fill={T.land[k % 3]} />
        </G>
      ))}
      {ranges.slice(1).map((r, k) => (
        <Path key={`w${r.d}`} d={`${wavy(r.y0 + 2)}V${r.y0 + 6}H0Z`} fill={T.land[(k + 1) % 3]} />
      ))}
      <G fill={T.shade} opacity={0.35}>
        {decos.map((q) => (cute ? <Path key={q.i} d={heartAt(q.x + (q.x > W / 2 ? -58 : 58), q.y + 24, 0.5)} /> : <Circle key={q.i} cx={q.x + (q.x > W / 2 ? -58 : 58)} cy={q.y + 24} r={2.6} />))}
      </G>
      <Path d={coast} fill="#FFEFC6" stroke="#FFEFC6" strokeWidth={22} strokeLinejoin="round" />
      <Path d={coast} fill="url(#mapSea)" stroke={T.foam} strokeWidth={5} />
      {ranges.filter((r) => r.bay > 0.1).map((r) =>
        [0.2, 0.42, 0.64, 0.86].map((t, i) => {
          const y = r.y0 + (r.y1 - r.y0) * t;
          return <Path key={`${r.d}${t}`} d={`M${r.bay * W * (i % 2 ? 0.16 : 0.42)} ${y} q7 -6 14 0 t14 0`} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.75} />;
        }),
      )}
      {river !== undefined ? (
        <>
          <Path d={`M${W + 20} ${river - 10} C${W * 0.7} ${river + 20} ${W * 0.4} ${river - 20} ${W * 0.02} ${river + 4}`} stroke={T.foam} strokeWidth={31} fill="none" strokeLinecap="round" />
          <Path d={`M${W + 20} ${river - 10} C${W * 0.7} ${river + 20} ${W * 0.4} ${river - 20} ${W * 0.02} ${river + 4}`} stroke={T.sea[0]} strokeWidth={24} fill="none" strokeLinecap="round" />
          <Path d={`M${W * 0.86} ${river + 1} q7 -5 14 0 M${W * 0.5} ${river} q7 -5 14 0 M${W * 0.24} ${river} q7 -5 14 0`} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" fill="none" />
        </>
      ) : null}
      <Path d={road} stroke={T.edge} strokeWidth={27} fill="none" strokeLinecap="round" opacity={0.55} transform="translate(0 3)" />
      <Path d={road} stroke={T.edge} strokeWidth={26} fill="none" strokeLinecap="round" />
      <Path d={road} stroke={T.road} strokeWidth={20} fill="none" strokeLinecap="round" />
      <Path d={road} stroke={T.edge} strokeWidth={2.6} strokeDasharray="2 12" strokeLinecap="round" fill="none" opacity={0.7} />
      {done ? <Path d={done} stroke="url(#mapDone)" strokeWidth={20} fill="none" strokeLinecap="round" /> : null}
      <G fill="#FFFFFF" opacity={0.95}>{prints}</G>
      {decos.map((q) => {
        const c = ['#FF9EC4', '#8E9CE8', '#FFB87A', '#7CC7F2', '#C9A2F2'][q.i % 5];
        return q.kind === 'trees' ? (
          <G key={q.i}>
            <Tree g={g} x={q.x + 14} y={q.y + 10} k={0.4} c="#6CC99A" />
            <Tree g={g} x={q.x - 8} y={q.y + 18} k={0.52} c="#55B98A" />
          </G>
        ) : q.kind === 'towers' ? (
          <Towers key={q.i} g={g} x={q.x} y={q.y} c={c} />
        ) : q.kind === 'houses' ? (
          <House key={q.i} g={g} x={q.x} y={q.y} c={c} />
        ) : (
          <Boat key={q.i} g={g} x={q.x} y={q.y} c={c} />
        );
      })}
      {/* clouds over the parts she hasn't seen */}
      <G fill="#FFFFFF" opacity={0.75}>
        {stops.slice(1).map((s, k) => (!stops[k].cleared && k % 3 === 1 ? <Path key={k} d={cloud(g, s.x > W / 2 ? W * 0.12 : W * 0.62, s.y + 46, 0.8)} /> : null))}
      </G>
    </Tall>
  );
});
