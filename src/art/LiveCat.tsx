import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import type { CatLook } from '../cats';
import type { Mood } from '../components/Mascot';
import { useReducedMotion } from '../motion';
import { Box, catBox, CatArm, CatBody, CatFigure, CatHead, CatTail, Draw, Eyes, headBox, heart, headSpot, Mouth, Outfit, Rim } from './Cat';
import { poseOf } from './eight';
import { widthOf, buildOf, tailPts } from './parts';
import { Drawn, PoseName } from './poses';

// A cat in the two drawn looks, still or alive. Alive, she is a small stack of layers (tail, arm, body, head) that
// move on the phone's own animation thread: she breathes, her tail swings, she blinks and flicks an ear.

type Act = { pose: PoseName; eyes: Eyes; mouth: Mouth; gaze?: [number, number]; tilt?: number };
/** What each mood looks like. */
const ACTS: Record<Mood, Act> = {
  happy: { pose: 'sit', eyes: 'open', mouth: 'smile' },
  wave: { pose: 'wave', eyes: 'open', mouth: 'laugh' },
  think: { pose: 'sit', eyes: 'open', mouth: 'flat', gaze: [3.4, -4], tilt: 7 },
  cheer: { pose: 'reach', eyes: 'smile', mouth: 'laugh' },
  sleep: { pose: 'curl', eyes: 'sleep', mouth: 'smile' },
  encourage: { pose: 'sit', eyes: 'smile', mouth: 'smile', tilt: -6 },
  purr: { pose: 'loaf', eyes: 'smile', mouth: 'smile' },
  eat: { pose: 'sit', eyes: 'smile', mouth: 'smile' },
  love: { pose: 'sit', eyes: 'heart', mouth: 'meow' },
  hungry: { pose: 'sit', eyes: 'open', mouth: 'wow', gaze: [0, 4] },
  dizzy: { pose: 'sit', eyes: 'dizzy', mouth: 'wow', tilt: 5 },
  scratch: { pose: 'reach', eyes: 'open', mouth: 'smile', gaze: [4, 0] },
  angry: { pose: 'sit', eyes: 'grumpy', mouth: 'flat' },
  drowsy: { pose: 'loaf', eyes: 'half', mouth: 'smile' },
};

export type CatProps = {
  look: CatLook;
  g: Drawn;
  mood: Mood;
  size: number;
  /** a pose of its own, whatever the mood */
  pose?: PoseName;
  /** facing right instead of left */
  flip?: boolean;
  /** legs moving */
  walking?: boolean;
  blink?: boolean;
  chewOpen?: boolean;
  yawn?: boolean;
  gaze?: { x: number; y: number };
  wear?: Outfit | null;
  rim?: Rim;
  alive?: boolean;
  /** only the face (small pictures, round frames) */
  face?: boolean;
  /** sparkling clean after a bath */
  shiny?: boolean;
  shadow?: boolean;
  extras?: boolean;
  /** something her head does on its own */
  nod?: Nod;
};
export type Nod = 'nod' | 'tilt' | 'lick' | 'sniff';
/** four drawings make one walk: step, feet passing, other step, feet passing */
export const WALK: PoseName[] = ['walk', 'step', 'walk2', 'step'];
const NODS: Record<Nod, { ms: number; y: number; turn: number; x: number }> = {
  nod: { ms: 620, y: 7, turn: 0, x: 0 },
  tilt: { ms: 1500, y: 0, turn: 13, x: 0 },
  lick: { ms: 440, y: 6, turn: 5, x: -3 },
  sniff: { ms: 300, y: 4, turn: 2, x: -4 },
};

const step = (v: number, max: number) => Math.round(Math.max(-1, Math.min(1, v)) * 4) * (max / 4);
/** The mood, the blink, the yawn and the food together decide the face. */
export function faceOf(p: CatProps, blinking: boolean): { act: Act; eyes: Eyes; mouth: Mouth; gaze: [number, number] } {
  const act = ACTS[p.mood];
  const looking = !!p.gaze && (Math.abs(p.gaze.x) > 0.1 || Math.abs(p.gaze.y) > 0.1);
  let { eyes, mouth } = act;
  if (p.mood === 'eat') {
    mouth = p.chewOpen ? 'meow' : 'smile';
    if (looking) eyes = 'open'; // she can see it coming
  } else if (p.chewOpen) mouth = 'meow';
  if (p.yawn) [eyes, mouth] = ['sleep', 'yawn'];
  else if ((blinking || p.blink) && (eyes === 'open' || eyes === 'half' || eyes === 'grumpy')) eyes = 'sleep';
  const gaze: [number, number] = looking ? [step(p.gaze!.x, 5) * (p.flip ? -1 : 1), step(p.gaze!.y, 5)] : act.gaze ?? [0, 0];
  return { act, eyes, mouth, gaze };
}

const useId = () => 'k' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
const Ground = 10; // units left under her feet
/** Cat units per pixel: every pose is drawn at the same scale, so her head never changes size. */
const scaleOf = (size: number) => size / 250;

export function CatPicture(p: CatProps) {
  if (p.face) return <FaceOnly {...p} />;
  return p.alive ? <Alive {...p} /> : <Still {...p} />;
}

function FaceOnly(p: CatProps) {
  const id = useId();
  const { eyes, mouth, gaze } = faceOf(p, false);
  const b = headBox(p.look, p.g, p.wear);
  const h = Math.min(p.size, (p.size * b.h) / b.w);
  return (
    <View style={{ width: p.size, height: p.size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={p.size} height={h} viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <CatHead L={p.look} g={p.g} pose="sit" id={id} eyes={eyes} mouth={mouth} gaze={gaze} wear={p.wear} rim={p.rim} />
      </Svg>
    </View>
  );
}

/** Where a box in cat units lands inside the square she was given. */
const place = (b: Box, size: number, cx: number, ground: number) => {
  const k = scaleOf(size);
  return { position: 'absolute' as const, left: size / 2 + (b.x - cx) * k, top: size - (ground + Ground - b.y) * k, width: b.w * k, height: b.h * k };
};

const Still = React.memo(function Still(p: CatProps) {
  const id = useId();
  const { act, eyes, mouth, gaze } = faceOf({ ...p, flip: false }, false);
  const pose = p.pose ?? act.pose;
  const P = poseOf(p.g, pose, p.look);
  const b = catBox(p.look, p.g, pose, p.wear);
  const at = place(b, p.size, P.shadow[0], P.ground);
  return (
    <View style={{ width: p.size, height: p.size, transform: p.flip ? [{ scaleX: -1 }] : [] }}>
      <Svg style={at} width={at.width} height={at.height} viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <CatFigure L={p.look} g={p.g} pose={pose} id={id} eyes={eyes} mouth={mouth} gaze={gaze} wear={p.wear} rim={p.rim} shadow={p.shadow ?? true} mirror={p.flip} />
      </Svg>
      {p.extras === false ? null : <Extras look={p.look} mood={p.mood} pose={pose} g={p.g} size={p.size} flip={p.flip} shiny={p.shiny} />}
    </View>
  );
});

/** One moving part, drawn only as big as it needs to be. */
function Layer({ b, size, cx, ground, turn, style, children }: { b: Box; size: number; cx: number; ground: number; turn?: [number, number]; style?: object; children: React.ReactNode }) {
  const k = scaleOf(size);
  const at = place(b, size, cx, ground);
  const origin = turn ? { transformOrigin: `${((turn[0] - b.x) * k).toFixed(1)}px ${((turn[1] - b.y) * k).toFixed(1)}px` } : undefined;
  return (
    <Animated.View pointerEvents="none" style={[at, origin, style]}>
      <Svg width={at.width} height={at.height} viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`}>
        {children}
      </Svg>
    </Animated.View>
  );
}
const boxAround = (pts: (readonly [number, number, ...unknown[]])[], m: number): Box => {
  const xs = pts.map((q) => q[0]);
  const ys = pts.map((q) => q[1]);
  const [x, y] = [Math.min(...xs) - m, Math.min(...ys) - m];
  return { x, y, w: Math.max(...xs) + m - x, h: Math.max(...ys) + m - y };
};
export const swing = (v: Animated.Value, ms: number) =>
  Animated.loop(
    Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: ms / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(v, { toValue: -1, duration: ms / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]),
  );

const TailArt = React.memo(CatTail);
const ArmArt = React.memo(CatArm);
const BodyArt = React.memo(CatBody);
const HeadArt = React.memo(CatHead);
const STILL: [number, number] = [0, 0];

function Alive(p: CatProps) {
  const { look: L, g, size, mood } = p;
  const id = useId();
  const reduced = useReducedMotion();
  const [blinking, setBlinking] = useState(false);
  const [flick, setFlick] = useState(false);
  const [leg, setLeg] = useState(0);
  const { act, eyes, mouth, gaze } = faceOf({ ...p, flip: false }, blinking);
  const pose: PoseName = p.walking ? WALK[leg] : p.pose ?? act.pose;
  const P = poseOf(g, pose, L);
  const asleep = mood === 'sleep';
  const cx = P.shadow[0];
  const k = scaleOf(size);

  const tail = useRef(new Animated.Value(0)).current;
  const breath = useRef(new Animated.Value(0)).current;
  const arm = useRef(new Animated.Value(0)).current;
  const lookX = useRef(new Animated.Value(0)).current;
  const lookY = useRef(new Animated.Value(0)).current;

  const excited = mood === 'cheer' || mood === 'love' || mood === 'eat' || mood === 'scratch';
  useEffect(() => {
    if (reduced) return;
    const a = swing(tail, asleep ? 4600 : excited ? 700 : mood === 'purr' ? 2800 : 2100);
    a.start();
    return () => a.stop();
  }, [reduced, asleep, excited, mood, tail]);
  useEffect(() => {
    if (reduced) return;
    const a = swing(breath, asleep ? 4400 : 2900);
    a.start();
    return () => a.stop();
  }, [reduced, asleep, breath]);
  useEffect(() => {
    if (reduced || pose !== 'wave') return;
    const a = swing(arm, 620);
    a.start();
    return () => {
      a.stop();
      arm.setValue(0);
    };
  }, [reduced, pose, arm]);
  // blinks, and now and then an ear
  useEffect(() => {
    if (reduced || asleep) return;
    let t: ReturnType<typeof setTimeout>;
    const next = () => {
      t = setTimeout(() => {
        if (Math.random() < 0.3) {
          setFlick(true);
          setTimeout(() => setFlick(false), 150);
          setTimeout(() => setFlick(true), 260);
          setTimeout(() => setFlick(false), 380);
        } else {
          setBlinking(true);
          setTimeout(() => setBlinking(false), 140);
        }
        next();
      }, 2200 + Math.random() * 3200);
    };
    next();
    return () => clearTimeout(t);
  }, [reduced, asleep]);
  useEffect(() => {
    if (!p.walking || reduced) return;
    const t = setInterval(() => setLeg((v) => (v + 1) % 4), 110);
    return () => clearInterval(t);
  }, [p.walking, reduced]);
  // when she takes another pose her head glides there from where it was; only the body is a new drawing
  const glideX = useRef(new Animated.Value(0)).current;
  const glideY = useRef(new Animated.Value(0)).current;
  const spot = { x: (P.head[0] - cx) * k * (p.flip ? -1 : 1), y: (P.head[1] - P.ground) * k };
  const was = useRef(spot);
  useLayoutEffect(() => {
    const [dx, dy] = [was.current.x - spot.x, was.current.y - spot.y];
    was.current = spot;
    if (reduced || Math.hypot(dx, dy) < 9 * k) return;
    glideX.setValue(dx * (p.flip ? -1 : 1));
    glideY.setValue(dy);
    const to0 = (v: Animated.Value) => Animated.timing(v, { toValue: 0, duration: 190, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    const a = Animated.parallel([to0(glideX), to0(glideY)]);
    a.start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spot.x, spot.y]);
  // nodding, tilting, licking, sniffing: small moves of the head alone
  const nod = useRef(new Animated.Value(0)).current;
  const N = p.nod ? NODS[p.nod] : null;
  useEffect(() => {
    if (!p.nod || reduced) return;
    const a = swing(nod, NODS[p.nod].ms);
    a.start();
    return () => {
      a.stop();
      Animated.timing(nod, { toValue: 0, duration: 120, useNativeDriver: true }).start();
    };
  }, [p.nod, reduced, nod]);
  const nodBy = (n: number) => nod.interpolate({ inputRange: [-1, 1], outputRange: [-n * k, n * k] });
  // her head follows what she looks at
  const gx = p.gaze?.x ?? 0;
  const gy = p.gaze?.y ?? 0;
  useEffect(() => {
    const to = (v: Animated.Value, n: number) => (reduced ? v.setValue(0) : Animated.spring(v, { toValue: Math.max(-1, Math.min(1, n)), speed: 10, bounciness: 4, useNativeDriver: true }).start());
    to(lookX, gx * (p.flip ? -1 : 1));
    to(lookY, gy);
  }, [gx, gy, p.flip, reduced, lookX, lookY]);

  const base: Draw = { L, g, pose, id, eyes: 'open', mouth: 'smile', gaze: STILL, rim: p.rim };
  const hair = L.fringe ? 34 : L.fluff ? 44 : 20;
  const boxes = useMemo(() => {
    const whole = catBox(L, g, pose, p.wear);
    const H = headBox(L, g, p.wear);
    const [hx, hy, , hk] = P.head;
    const m = 14;
    return {
      whole,
      tail: boxAround(tailPts(L, P) as [number, number][], hair),
      arm: P.arm ? boxAround([...(P.arm.p as [number, number][]), [P.arm.paw[0], P.arm.paw[1]]], 26) : null,
      head: { x: hx + H.x * hk - m, y: hy + H.y * hk - m, w: H.w * hk + m * 2, h: H.h * hk + m * 2 } as Box,
      shadow: { x: P.shadow[0] - P.shadow[1] * widthOf(g, pose, buildOf(L)) - 2, y: P.ground - 9, w: P.shadow[1] * widthOf(g, pose, buildOf(L)) * 2 + 4, h: 22 } as Box,
    };
  }, [L, g, pose, p.wear, P, hair]);

  const at = { size, cx, ground: P.ground };
  const sway = asleep ? 1.4 : P.tailFront ? 2.2 : excited ? 9 : 6;
  const tailTurn = tail.interpolate({ inputRange: [-1, 1], outputRange: [`${-sway}deg`, `${sway}deg`] });
  const lift = breath.interpolate({ inputRange: [-1, 1], outputRange: [1.2 * k, -1.8 * k] });
  const Tail = (
    <Layer b={boxes.tail} {...at} turn={P.tail[0] as [number, number]} style={{ transform: [{ rotate: tailTurn }] }}>
      <TailArt {...base} />
    </Layer>
  );
  return (
    <View style={{ width: size, height: size, transform: p.flip ? [{ scaleX: -1 }] : [] }}>
      {p.shadow === false || !P.shadow[1] ? null : (
        <Layer b={boxes.shadow} {...at}>
          <Ellipse cx={P.shadow[0]} cy={P.ground + 2} rx={boxes.shadow.w / 2 - 2} ry={9} fill="#1A0E2A" opacity={0.3} />
        </Layer>
      )}
      {P.tailFront ? null : Tail}
      {P.arm && boxes.arm ? (
        <Layer b={boxes.arm} {...at} turn={P.arm.p[0] as [number, number]} style={{ transform: [{ rotate: arm.interpolate({ inputRange: [-1, 1], outputRange: ['-7deg', '9deg'] }) }] }}>
          <ArmArt {...base} />
        </Layer>
      ) : null}
      <Layer b={boxes.whole} {...at} turn={[cx, P.ground]} style={{ transform: [{ scaleY: breath.interpolate({ inputRange: [-1, 1], outputRange: [0.993, 1.012] }) }] }}>
        <BodyArt {...base} />
      </Layer>
      {P.tailFront ? Tail : null}
      <Layer
        b={boxes.head}
        {...at}
        turn={[P.head[0], P.head[1] + 48]}
        style={{
          transform: [
            { translateX: Animated.add(Animated.add(glideX, nodBy(N?.x ?? 0)), lookX.interpolate({ inputRange: [-1, 1], outputRange: [-5 * k, 5 * k] })) },
            { translateY: Animated.add(Animated.add(glideY, nodBy(N?.y ?? 0)), Animated.add(lift, lookY.interpolate({ inputRange: [-1, 1], outputRange: [-4 * k, 4 * k] }))) },
            { rotate: `${act.tilt ?? 0}deg` },
            { rotate: nod.interpolate({ inputRange: [-1, 1], outputRange: [`${-(N?.turn ?? 0)}deg`, `${N?.turn ?? 0}deg`] }) },
            { scaleX: p.flip ? -1 : 1 }, // turned back, so the marks on her face stay on their own side
          ],
        }}
      >
        <G transform={headSpot(g, pose)}>
          <HeadArt {...base} eyes={eyes} mouth={mouth} gaze={gaze} wear={p.wear} flick={flick} />
        </G>
      </Layer>
      {p.extras === false ? null : <Extras look={L} mood={mood} pose={pose} g={g} size={size} flip={p.flip} alive={!reduced} shiny={p.shiny} />}
    </View>
  );
}

// ---------- little things around her head ----------
const INK = '#4A2B5E';
const star = (x: number, y: number, r: number) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const q = i % 2 ? r * 0.54 : r;
    d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`;
  }
  return `${d}Z`;
};
const zed = (x: number, y: number, k: number) => `M${x} ${y} h${13 * k} l${-13 * k} ${15 * k} h${13 * k}`;
const shine = (x: number, y: number, r: number) => `M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z`;

export function Extras({ look, mood, pose, g, size, flip, alive, shiny, spot }: { /** the middle of the face, for a cat that stands at (0, 0) */ spot?: [number, number]; look: CatLook; mood: Mood; pose: PoseName; g: Drawn; size: number; flip?: boolean; alive?: boolean; shiny?: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  const has = ['cheer', 'angry', 'think', 'sleep', 'purr', 'love', 'encourage', 'hungry', 'scratch'].includes(mood);
  useEffect(() => {
    if (!alive || !(has || shiny)) return;
    const a = swing(v, mood === 'sleep' ? 3200 : 1500);
    a.start();
    return () => a.stop();
  }, [alive, has, shiny, mood, v]);
  if (!has && !shiny) return null;
  const P = poseOf(g, pose, look);
  const [hx, hy] = spot ?? P.head;
  const s = g !== 'realistic' ? 1 : 0.86;
  // drawn around the head: (0, 0) is its middle
  const b: Box = { x: hx - 118, y: hy - 122, w: 236, h: 190 };
  const line = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const two = (d: string, c: string, w = 6) => (
    <>
      <Path d={d} stroke={INK} strokeWidth={w + 6} {...line} />
      <Path d={d} stroke={c} strokeWidth={w} {...line} />
    </>
  );
  const art = () => {
    switch (mood) {
      case 'cheer':
        return (
          <G fill="#FFE08A" stroke={INK} strokeWidth={4} strokeLinejoin="round">
            <Path d={star(-94, -64, 15)} />
            <Path d={star(96, -84, 13)} />
          </G>
        );
      case 'love':
        return (
          <G fill="#FF7BA6" stroke={INK} strokeWidth={3.6} strokeLinejoin="round">
            <Path d={heart(-92, -58, 1.35)} />
            <Path d={heart(92, -76, 1.1)} />
          </G>
        );
      case 'encourage':
        return <Path d={heart(88, -66, 1.45)} fill="#FF9EC4" stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />;
      case 'purr':
        return (
          <G fill="#FFB3CF" stroke={INK} strokeWidth={3.2} strokeLinejoin="round">
            <Path d={heart(86, -62, 0.95)} />
            <Path d={heart(102, -88, 0.68)} />
          </G>
        );
      case 'angry':
        return two('M74 -84 q9 8 0 17 M100 -84 q-9 8 0 17 M78 -88 q9 9 18 0 M78 -63 q9 -9 18 0', '#FF6F8F', 4.6);
      case 'think':
        return (
          <>
            {two('M78 -88 q0 -13 13 -13 q13 0 13 12 q0 9 -12 14 v6', '#F8CCFF', 6.4)}
            <Circle cx={92} cy={-54} r={7} fill={INK} />
            <Circle cx={92} cy={-54} r={4} fill="#F8CCFF" />
          </>
        );
      case 'sleep':
        return (
          <>
            {two(zed(66, -62, 1), '#F8CCFF', 5)}
            {two(zed(88, -96, 1.3), '#F8CCFF', 5.6)}
          </>
        );
      case 'hungry':
        return two('M80 -84 q10 6 0 12 q-10 6 0 12 M96 -80 q8 5 0 10 q-8 5 0 10', '#FFD3A0', 4);
      case 'scratch':
        return two('M82 -78 l18 -8 M86 -62 l20 -2 M74 -92 l12 -14', '#FFE08A', 4.4);
      default:
        return null;
    }
  };
  const at = place(b, size, spot ? 0 : P.shadow[0], spot ? 0 : P.ground);
  return (
    <Animated.View
      pointerEvents="none"
      style={[at, { transform: [{ scaleX: flip ? -1 : 1 }, { translateY: v.interpolate({ inputRange: [-1, 1], outputRange: [2, -4] }) }], opacity: mood === 'sleep' ? v.interpolate({ inputRange: [-1, 1], outputRange: [0.65, 1] }) : 1 }]}
    >
      <Svg width={at.width} height={at.height} viewBox={`${-118} ${-122} ${b.w} ${b.h}`}>
        <G transform={`scale(${s})`}>
          {art()}
          {shiny ? (
            <G fill="#FFFFFF">
              <Path d={shine(-78, -40, 11)} />
              <Path d={shine(70, 26, 8)} />
              <Path d={shine(-54, 44, 7)} />
            </G>
          ) : null}
        </G>
      </Svg>
    </Animated.View>
  );
}
