import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import { useReducedMotion } from '../motion';
import { Icon, IconName } from './Icon';

// The lively parts: things that cascade in, float, wiggle and rain down. Everything here stands still
// when "Remove animations" is on, and nothing under a sentence she is reading keeps moving.

type Order = { next: () => number };
const EnterContext = createContext<Order | null>(null);

/** Everything inside that asks for a turn comes in one after another. Things added later come at once. */
export function Cascade({ children }: { children: React.ReactNode }) {
  const order = useRef<Order | null>(null);
  if (!order.current) {
    const born = Date.now();
    let n = 0;
    order.current = { next: () => (Date.now() - born < 400 ? Math.min(n++, 9) * 65 : 0) };
  }
  return <EnterContext.Provider value={order.current}>{children}</EnterContext.Provider>;
}
/** Inside something that already cascades as one piece. */
export function NoCascade({ children }: { children: React.ReactNode }) {
  return <EnterContext.Provider value={null}>{children}</EnterContext.Provider>;
}

/** A bouncy way in: up from below, a little small, overshooting. */
export function useEnter(delay?: number) {
  const order = useContext(EnterContext);
  const reduced = useReducedMotion();
  const [wait] = useState(() => delay ?? order?.next() ?? null);
  const still = reduced || wait === null;
  const v = useRef(new Animated.Value(wait === null ? 1 : 0)).current;
  useEffect(() => {
    if (still) {
      v.setValue(1);
      return;
    }
    const a = Animated.spring(v, { toValue: 1, delay: wait ?? 0, speed: 11, bounciness: 11, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [still, v, wait]);
  return {
    opacity: v.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' as const }),
    transform: [
      { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [34, 0] }) },
      { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1] }) },
    ],
  };
}

/** 0 → 1 → 0 for ever. */
export function useLoop(ms: number, on = true) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced || !on) {
      v.setValue(0);
      return;
    }
    const to = (x: number) => Animated.timing(v, { toValue: x, duration: ms / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true });
    const a = Animated.loop(Animated.sequence([to(1), to(0)]));
    a.start();
    return () => a.stop();
  }, [reduced, on, ms, v]);
  return v;
}

/** Bobs up and down. */
export function Float({ children, by = 7, ms = 2200, on = true }: { children: React.ReactNode; by?: number; ms?: number; on?: boolean }) {
  const v = useLoop(ms, on);
  return <Animated.View style={{ alignItems: 'center', transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -by] }) }] }}>{children}</Animated.View>;
}

/** A quick shake of the head every few seconds, to say "tap me". */
export function Wiggle({ children, every = 2600, deg = 12, on = true }: { children: React.ReactNode; every?: number; deg?: number; on?: boolean }) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced || !on) return;
    const to = (x: number, ms = 90) => Animated.timing(v, { toValue: x, duration: ms, useNativeDriver: true });
    const a = Animated.loop(Animated.sequence([Animated.delay(every), to(1), to(-1), to(0.6), to(-0.4), to(0)]));
    a.start();
    return () => a.stop();
  }, [reduced, on, every, v]);
  return <Animated.View style={{ transform: [{ rotate: v.interpolate({ inputRange: [-1, 1], outputRange: [`-${deg}deg`, `${deg}deg`] }) }] }}>{children}</Animated.View>;
}

/** Little stars that blink around whatever it is laid over. */
export function Twinkles({ color, size }: { color: string; size: number }) {
  const reduced = useReducedMotion();
  const a = useLoop(1500);
  const b = useLoop(2100);
  if (reduced) return null;
  const spots: [number, number, number, Animated.Value, IconName][] = [
    [-0.18, 0.02, 0.26, a, 'sparkle'],
    [0.94, -0.06, 0.32, b, 'star'],
    [1.02, 0.72, 0.22, a, 'sparkle'],
    [-0.14, 0.76, 0.2, b, 'paw'],
  ];
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', left: 0, top: 0, width: size, height: size }}>
      {spots.map(([x, y, k, v, icon], i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: x * size,
            top: y * size,
            opacity: v.interpolate({ inputRange: [0, 1], outputRange: i % 2 ? [1, 0.15] : [0.15, 1] }),
            transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: i % 2 ? [1.15, 0.6] : [0.6, 1.15] }) }],
          }}
        >
          <Icon name={icon} size={Math.round(size * k)} color={color} />
        </Animated.View>
      ))}
    </View>
  );
}

const BITS: IconName[] = ['star', 'paw', 'sparkle', 'fish'];
/** One burst of stars and paws falling over the whole page. */
export function Confetti({ colors, count = 26 }: { colors: string[]; count?: number }) {
  const reduced = useReducedMotion();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [done, setDone] = useState(false);
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced || !box.w) return;
    const a = Animated.timing(v, { toValue: 1, duration: 2600, easing: Easing.linear, useNativeDriver: true });
    a.start(({ finished }) => finished && setDone(true));
    return () => a.stop();
  }, [reduced, box.w, v]);
  if (reduced || done) return null;
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, overflow: 'hidden' }}
    >
      {box.w
        ? Array.from({ length: count }, (_, i) => {
            const x = (((i * 137) % 101) / 101) * box.w;
            const late = ((i * 53) % 40) / 100;
            const drift = ((i % 5) - 2) * 26;
            return (
              <Animated.View
                key={i}
                style={{
                  position: 'absolute',
                  left: x,
                  top: -40,
                  opacity: v.interpolate({ inputRange: [0, 0.85, 1], outputRange: [1, 1, 0] }),
                  transform: [
                    { translateY: v.interpolate({ inputRange: [0, late, 1], outputRange: [0, 0, box.h * (0.7 + (i % 4) * 0.14)] }) },
                    { translateX: v.interpolate({ inputRange: [0, late, 1], outputRange: [0, 0, drift] }) },
                    { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${(i % 2 ? 1 : -1) * (240 + i * 9)}deg`] }) },
                  ],
                }}
              >
                <Icon name={BITS[i % BITS.length]} size={16 + (i % 3) * 7} color={colors[i % colors.length]} />
              </Animated.View>
            );
          })
        : null}
    </View>
  );
}

/** Paws and stars that drift slowly up behind a menu page. Lessons have none: nothing moves while she reads. */
export function Drift({ color }: { color: string }) {
  const reduced = useReducedMotion();
  const [h, setH] = useState(0);
  if (reduced) return null;
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={(e) => setH(e.nativeEvent.layout.height)}
      style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, overflow: 'hidden' }}
    >
      {h ? Array.from({ length: 9 }, (_, i) => <Mote key={i} i={i} h={h} color={color} />) : null}
    </View>
  );
}

function Mote({ i, h, color }: { i: number; h: number; color: string }) {
  const v = useRef(new Animated.Value(0)).current;
  const start = ((i * 37) % 100) / 100;
  useEffect(() => {
    v.setValue(start);
    const ms = 11000 + (i % 4) * 2600;
    const go = (from: number) => Animated.timing(v, { toValue: 1, duration: ms * (1 - from), easing: Easing.linear, useNativeDriver: true });
    let on = true;
    const again = () => {
      v.setValue(0);
      go(0).start(({ finished }) => finished && on && again());
    };
    go(start).start(({ finished }) => finished && on && again());
    return () => {
      on = false;
      v.stopAnimation();
    };
  }, [v, i, start]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: `${(i * 29 + 6) % 94}%`,
        bottom: -30,
        opacity: v.interpolate({ inputRange: [0, 0.15, 0.8, 1], outputRange: [0, 0.4, 0.3, 0] }),
        transform: [
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -(h + 40)] }) },
          { translateX: v.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, 18, 0, -18, 0] }) },
          { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', i % 2 ? '200deg' : '-200deg'] }) },
        ],
      }}
    >
      <Icon name={BITS[i % 3]} size={14 + (i % 3) * 7} color={color} />
    </Animated.View>
  );
}

export type Trick = 'hop' | 'spin' | 'flip' | 'stretch' | 'wiggle' | 'pounce' | 'squash' | 'twirl' | 'roll' | 'shake' | 'sneeze' | 'sway' | 'bow' | 'boing';
const TRICK_MS: Record<Trick, number> = { hop: 620, spin: 760, flip: 820, stretch: 1300, wiggle: 900, pounce: 780, squash: 700, twirl: 1400, roll: 1100, shake: 560, sneeze: 620, sway: 1250, bow: 850, boing: 950 };
export const TRICKS = Object.keys(TRICK_MS) as Trick[];

/** Things a cat's whole body can do. `play` starts one; put `style` on a view around the cat. */
export function useTricks(size: number) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(0)).current;
  const [kind, setKind] = useState<Trick>('hop');
  const [k, setK] = useState(0);
  useEffect(() => {
    if (!k || reduced) return;
    v.setValue(0);
    const a = Animated.timing(v, { toValue: 1, duration: TRICK_MS[kind], easing: Easing.inOut(Easing.quad), useNativeDriver: true });
    a.start(({ finished }) => finished && v.setValue(0));
    return () => a.stop();
  }, [k, kind, reduced, v]);
  const play = useRef((t: Trick) => {
    setKind(t);
    setK((n) => n + 1);
  }).current;
  const at = (inputRange: number[], outputRange: number[]) => v.interpolate({ inputRange, outputRange });
  const atDeg = (inputRange: number[], outputRange: string[]) => v.interpolate({ inputRange, outputRange });
  const up = (h: number) => ({ translateY: at([0, 0.5, 1], [0, -size * h, 0]) });
  const moves = {
    hop: [{ translateY: at([0, 0.3, 0.6, 0.8, 1], [0, -size * 0.22, 0, -size * 0.07, 0]) }],
    spin: [up(0.2), { scaleX: at([0, 0.25, 0.5, 0.75, 1], [1, 0.05, -1, 0.05, 1]) }],
    flip: [up(0.34), { rotate: atDeg([0, 1], ['0deg', '360deg']) }],
    stretch: [{ scaleX: at([0, 0.35, 0.7, 1], [1, 1.24, 1.2, 1]) }, { scaleY: at([0, 0.35, 0.7, 1], [1, 0.78, 0.8, 1]) }],
    wiggle: [{ rotate: atDeg([0, 0.15, 0.35, 0.55, 0.75, 0.9, 1], ['0deg', '-14deg', '13deg', '-10deg', '8deg', '-4deg', '0deg']) }],
    pounce: [{ translateY: at([0, 0.3, 0.65, 0.85, 1], [0, size * 0.07, -size * 0.32, 0, 0]) }, { scaleY: at([0, 0.3, 0.65, 0.85, 1], [1, 0.76, 1.12, 0.84, 1]) }, { scaleX: at([0, 0.3, 0.65, 0.85, 1], [1, 1.14, 0.9, 1.1, 1]) }],
    twirl: [{ scaleX: at([0, 0.17, 0.34, 0.5, 0.67, 0.84, 1], [1, -1, 1, -1, 1, -1, 1]) }, { translateY: at([0, 0.17, 0.34, 0.5, 0.67, 0.84, 1], [0, -size * 0.05, 0, -size * 0.05, 0, -size * 0.05, 0]) }],
    roll: [{ translateX: at([0, 0.5, 1], [0, size * 0.16, 0]) }, { rotate: atDeg([0, 0.5, 1], ['0deg', '180deg', '360deg']) }],
    shake: [{ translateX: at([0, 0.14, 0.28, 0.42, 0.56, 0.7, 0.85, 1], [0, -size * 0.045, size * 0.045, -size * 0.04, size * 0.04, -size * 0.025, size * 0.02, 0]) }],
    sneeze: [{ rotate: atDeg([0, 0.3, 0.45, 0.7, 1], ['0deg', '7deg', '-15deg', '4deg', '0deg']) }, { scaleY: at([0, 0.3, 0.45, 0.7, 1], [1, 1.1, 0.82, 1.05, 1]) }],
    sway: [{ rotate: atDeg([0, 0.125, 0.375, 0.625, 0.875, 1], ['0deg', '-8deg', '8deg', '-8deg', '8deg', '0deg']) }, { translateY: at([0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1], [0, -size * 0.06, 0, -size * 0.06, 0, -size * 0.06, 0, -size * 0.06, 0]) }],
    bow: [{ rotate: atDeg([0, 0.35, 0.75, 1], ['0deg', '-9deg', '-9deg', '0deg']) }, { scaleY: at([0, 0.35, 0.75, 1], [1, 0.86, 0.86, 1]) }],
    boing: [{ translateY: at([0, 0.1, 0.35, 0.55, 0.72, 0.85, 1], [0, size * 0.03, -size * 0.42, 0, -size * 0.14, 0, 0]) }, { scaleY: at([0, 0.1, 0.35, 0.55, 0.72, 0.85, 1], [1, 0.7, 1.16, 0.78, 1.05, 0.92, 1]) }, { scaleX: at([0, 0.1, 0.35, 0.55, 0.72, 0.85, 1], [1, 1.18, 0.9, 1.16, 0.97, 1.05, 1]) }],
    squash: [{ scaleY: at([0, 0.25, 0.5, 0.75, 1], [1, 0.72, 1.14, 0.94, 1]) }, { scaleX: at([0, 0.25, 0.5, 0.75, 1], [1, 1.2, 0.9, 1.04, 1]) }],
  }[kind];
  return { play, style: { transform: moves, transformOrigin: kind === 'flip' ? '50% 55%' : kind === 'roll' ? '50% 72%' : '50% 90%' } };
}

/** Hearts, notes or stars that float up from a cat and fade. Give it a new `k` for a new puff. */
export function Puff({ k, icon, color, size }: { k: number; icon: IconName; color: string; size: number }) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    v.setValue(0);
    const a = Animated.timing(v, { toValue: 1, duration: 1300, easing: Easing.out(Easing.quad), useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [k, v]);
  if (reduced) return null;
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', left: 0, right: 0, top: size * 0.15 }}>
      {[-0.28, 0.02, 0.3].map((dx, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: size * (0.42 + dx),
            opacity: v.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0, 1, 1, 0] }),
            transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -size * (0.45 + (i % 2) * 0.22)] }) }, { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, dx * size * 0.5] }) }],
          }}
        >
          <Icon name={icon} size={Math.round(size * (0.16 + (i % 2) * 0.05))} color={color} filled />
        </Animated.View>
      ))}
    </View>
  );
}
