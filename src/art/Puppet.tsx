import React, { useEffect, useRef, useState } from 'react';
import { Animated, View } from 'react-native';
import Svg, { Ellipse, G } from 'react-native-svg';
import type { CatLook } from '../cats';
import { useReducedMotion } from '../motion';
import type { Eyes, Mouth, Outfit } from './Cat';
import { CatProps, Extras, faceOf, swing, WALK } from './LiveCat';
import type { PoseName } from './poses';

// What the Origami and Pixel cats share: where a cat stands in its square, the faces of each mood, blinking, breathing
// and the tail. Each model brings its own drawing.

type Spot = [number, number];
type Box = { x: number; y: number; w: number; h: number };
export type FigureProps = { L: CatLook; pose: PoseName; id: string; eyes: Eyes; mouth: Mouth; gaze: Spot; wear?: Outfit | null; part: 'tail' | 'body'; /** a second drawing for small steps (Pixel) */ beat?: boolean; /** turned around: the marks on the face turn back, so they stay on their own side */ mirror?: boolean };
export type Figure = {
  Art: React.FC<FigureProps>;
  tilt: (pose: PoseName) => number;
  face: (pose: PoseName) => Spot;
  /** where the tail turns; no turning at all for a model that moves in steps */
  tailAt: ((pose: PoseName) => Spot) | null;
  tailFront: (pose: PoseName) => boolean;
  box: Box;
  faceBox: (L: CatLook, wear?: Outfit | null) => Box;
  shadow: number;
};

const Ground = 10;
export function PuppetPicture({ f, ...p }: CatProps & { f: Figure }) {
  const id = 'o' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const reduced = useReducedMotion();
  const live = !!p.alive && !p.face && !reduced;
  const [blinking, setBlinking] = useState(false);
  const [beat, setBeat] = useState(false);
  const [leg, setLeg] = useState(0);
  const { act, eyes, mouth, gaze } = faceOf(p, blinking);
  const v = useRef(new Animated.Value(0)).current;
  const asleep = p.mood === 'sleep';
  const excited = p.mood === 'cheer' || p.mood === 'love' || p.mood === 'eat' || p.mood === 'wave' || p.mood === 'scratch';
  useEffect(() => {
    if (!live || !f.tailAt) return;
    const a = swing(v, asleep ? 4200 : excited ? 700 : 2400);
    a.start();
    return () => a.stop();
  }, [live, asleep, excited, f, v]);
  useEffect(() => {
    if (!live || !p.walking) return;
    const t = setInterval(() => setLeg((x) => (x + 1) % 4), 120);
    return () => clearInterval(t);
  }, [live, p.walking]);
  useEffect(() => {
    if (!live || f.tailAt || p.walking) return;
    const t = setInterval(() => setBeat((x) => !x), asleep ? 1100 : excited ? 320 : 640);
    return () => clearInterval(t);
  }, [live, f, p.walking, asleep, excited]);
  useEffect(() => {
    if (!live || asleep) return;
    let t: ReturnType<typeof setTimeout>;
    const next = () => {
      t = setTimeout(() => {
        setBlinking(true);
        setTimeout(() => setBlinking(false), 150);
        next();
      }, 2400 + Math.random() * 3200);
    };
    next();
    return () => clearTimeout(t);
  }, [live, asleep]);

  const Art = f.Art;
  const pose: PoseName = p.face ? 'sit' : p.walking ? WALK[leg] : p.pose ?? act.pose;
  const art = { L: p.look, pose, id, eyes, mouth, gaze, wear: p.wear, beat: beat && !p.walking, mirror: p.flip && !p.face };
  if (p.face) {
    const b = f.faceBox(p.look, p.wear);
    const k = p.size / Math.max(b.w, b.h);
    return (
      <View style={{ width: p.size, height: p.size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={b.w * k} height={b.h * k} viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Art {...art} part="body" />
        </Svg>
      </View>
    );
  }
  const k = p.size / 250;
  const b = f.box;
  const at = { position: 'absolute' as const, left: p.size / 2 + b.x * k, top: p.size - (Ground - b.y) * k, width: b.w * k, height: b.h * k };
  const box = `${b.x} ${b.y} ${b.w} ${b.h}`;
  const origin = ([x, y]: Spot) => ({ transformOrigin: `${((x - b.x) * k).toFixed(1)}px ${((y - b.y) * k).toFixed(1)}px` });
  const front = f.tailFront(pose);
  const wag = !f.tailAt || front ? 0 : asleep ? 1.5 : excited ? 11 : 5;
  const tail = (
    <Animated.View key="tail" style={[{ position: 'absolute', left: 0, top: 0 }, f.tailAt ? origin(f.tailAt(pose)) : null, { transform: [{ rotate: v.interpolate({ inputRange: [-1, 1], outputRange: [`${-wag}deg`, `${wag}deg`] }) }] }]}>
      <Svg width={at.width} height={at.height} viewBox={box}>
        <Art {...art} part="tail" />
      </Svg>
    </Animated.View>
  );
  const tilt = f.tilt(pose) + (f.tailAt ? (act.tilt ?? 0) * 0.5 : 0);
  return (
    <View style={{ width: p.size, height: p.size, transform: p.flip ? [{ scaleX: -1 }] : [] }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {p.shadow === false ? null : (
        <Svg style={at} width={at.width} height={at.height} viewBox={box}>
          <Ellipse cx={4} cy={3} rx={f.shadow} ry={9} fill="#1A0E2A" opacity={0.26} />
        </Svg>
      )}
      <Animated.View pointerEvents="none" style={[at, origin([0, 0]), { transform: [{ rotate: `${tilt}deg` }, { scaleY: f.tailAt ? v.interpolate({ inputRange: [-1, 1], outputRange: [0.988, 1.012] }) : 1 }] }]}>
        {front ? null : tail}
        <Svg width={at.width} height={at.height} viewBox={box}>
          <Art {...art} part="body" />
        </Svg>
        {front ? tail : null}
      </Animated.View>
      {p.extras === false ? null : <Extras look={p.look} mood={p.mood} pose={pose} g="normal" size={p.size} flip={p.flip} alive={live} shiny={p.shiny} spot={f.face(pose)} />}
    </View>
  );
}
/** A whole cat as one still drawing (character sheets). */
export function StillFigure({ f, shadow = true, ...a }: Omit<FigureProps, 'part'> & { f: Figure; shadow?: boolean }) {
  const Art = f.Art;
  const front = f.tailFront(a.pose);
  return (
    <G>
      {shadow ? <Ellipse cx={4} cy={3} rx={f.shadow} ry={9} fill="#1A0E2A" opacity={0.26} /> : null}
      <G transform={`rotate(${f.tilt(a.pose)})`}>
        {front ? null : <Art {...a} part="tail" />}
        <Art {...a} part="body" />
        {front ? <Art {...a} part="tail" /> : null}
      </G>
    </G>
  );
}
