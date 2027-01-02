import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { heartAt, TimeOfDay } from '../../art/bits';
import type { decorOf } from '../../catroom';
import { useReducedMotion } from '../../motion';
import { useApp } from '../../state';
import { useLoop } from '../anim';
import { artFit } from './RoomParts';

// What moves by itself in the living room: lights that twinkle, a lamp that breathes, clouds by day and shooting stars
// by night, a fish that swims, a butterfly, and a little train along the wall. Everything runs on the native side, and
// nothing is there when animations are off.

/** 0 to 1 once, then a pause, again and again. */
function usePass(ms: number, pause: number, late = 0) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) return;
    const a = Animated.sequence([Animated.delay(late), Animated.loop(Animated.sequence([Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.linear, useNativeDriver: true }), Animated.delay(pause)]))]);
    a.start();
    return () => a.stop();
  }, [reduced, ms, pause, late, v]);
  return v;
}

function Twinkle({ x, y, r, c, ms }: { x: number; y: number; r: number; c: string; ms: number }) {
  const v = useLoop(ms);
  return <Animated.View style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, backgroundColor: c, opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0, 0.5] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.15] }) }] }} />;
}

function Butterfly({ w, h, late }: { w: number; h: number; late: number }) {
  const fly = usePass(15000, 6000, late);
  const flap = useLoop(300);
  const bob = useLoop(1700);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: 0,
        top: h * 0.4,
        opacity: fly.interpolate({ inputRange: [0, 0.03, 0.97, 1], outputRange: [0, 1, 1, 0] }),
        transform: [
          { translateX: fly.interpolate({ inputRange: [0, 0.3, 0.42, 0.7, 1], outputRange: [w * 0.04, w * 0.42, w * 0.38, w * 0.72, w * 0.94] }) },
          { translateY: fly.interpolate({ inputRange: [0, 0.2, 0.42, 0.6, 0.8, 1], outputRange: [0, -h * 0.13, h * 0.03, -h * 0.1, h * 0.04, -h * 0.14] }) },
          { translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [-9, 9] }) },
          { rotate: '14deg' },
          { scaleX: flap.interpolate({ inputRange: [0, 1], outputRange: [1, 0.3] }) },
        ],
      }}
    >
      <Svg width={30} height={26} viewBox="-15 -13 30 26">
        <Path d="M0 0 C-4 -14 -15 -12 -13 -3 C-12 3 -5 2 0 0 C-7 1 -12 8 -7 11 C-3 12 -1 5 0 0Z M0 0 C4 -14 15 -12 13 -3 C12 3 5 2 0 0 C7 1 12 8 7 11 C3 12 1 5 0 0Z" fill="#FFB3CF" stroke="#8E5A9C" strokeWidth={1.6} />
        <Path d="M0 -6 V7" stroke="#5B3A5F" strokeWidth={2.6} strokeLinecap="round" />
      </Svg>
    </Animated.View>
  );
}

/** One screen of the living room comes to life. It lies on the picture, behind the cats. */
export const RoomLife = React.memo(function RoomLife({ w, h, time, decor, seed = 0 }: { w: number; h: number; time: TimeOfDay; decor: ReturnType<typeof decorOf>; /** so two screens don't do the same thing at the same time */ seed?: number }) {
  const { colors } = useApp();
  const reduced = useReducedMotion();
  const sky = usePass(time === 'night' ? 1100 : 26000, time === 'night' ? 7000 : 400, 1500 + seed * 2300);
  const swim = usePass(7600, 0, seed * 900);
  const bubble = usePass(2600, 900, seed * 400);
  const breath = useLoop(4200 + seed * 300);
  const F = artFit(w, h);
  const skin = colors.skin;
  if (reduced) return null;
  const cute = skin?.look === 'normal';
  const at = (x: number, y: number) => ({ left: F.x(x), top: F.y(y) });
  // the same string of lights as in the picture (see Living in Rooms.tsx)
  const [a, b] = cute ? [[274, 86], [430, 100]] : [[264, 108], [430, 118]];
  const mid = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + (cute ? 62 : 74)];
  const lights = Array.from({ length: 5 }, (_, i) => {
    const t = (i + 0.6) / 5.2;
    return [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * (1 - t) * t * mid[k] + t * t * b[k]);
  });
  const k = F.k;
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden' }}>
      {skin ? (
        <>
          {lights.map(([x, y], i) => (
            <Twinkle key={i} x={F.x(x)} y={F.y(y + 10)} r={15 * k} c={['#FFE08A', '#FF9EC4', '#9FE0FF', '#D7B4FF'][i % 4]} ms={1500 + ((i * 37 + seed * 11) % 5) * 340} />
          ))}
          {time === 'night' || time === 'sunset' ? <Animated.View style={{ position: 'absolute', ...at((cute ? 268 : 272) - 74, 200), width: 148 * k, height: 148 * k, borderRadius: 74 * k, backgroundColor: '#FFDFA6', opacity: breath.interpolate({ inputRange: [0, 1], outputRange: [0.03, 0.15] }) }} /> : null}
          {/* in the window */}
          <View style={{ position: 'absolute', ...at(cute ? 74 : 78, 156), width: 126 * k, height: 84 * k, overflow: 'hidden' }}>
            {time === 'night' ? (
              <Animated.View style={{ position: 'absolute', left: 100 * k, top: 0, width: 40 * k, height: 3, borderRadius: 2, backgroundColor: '#FFF6D8', opacity: sky.interpolate({ inputRange: [0, 0.1, 0.8, 1], outputRange: [0, 1, 0.9, 0] }), transform: [{ translateX: sky.interpolate({ inputRange: [0, 1], outputRange: [0, -110 * k] }) }, { translateY: sky.interpolate({ inputRange: [0, 1], outputRange: [0, 52 * k] }) }, { rotate: '-25deg' }] }} />
            ) : (
              <Animated.View style={{ position: 'absolute', left: 0, top: 20 * k, transform: [{ translateX: sky.interpolate({ inputRange: [0, 1], outputRange: [-60 * k, 130 * k] }) }] }}>
                <Svg width={54 * k} height={26 * k} viewBox="0 0 54 26">
                  <Path d="M10 24 Q0 24 2 15 Q5 9 12 11 Q16 1 27 4 Q36 6 37 12 Q50 9 52 18 Q52 24 44 24Z" fill="#FFFFFF" opacity={0.8} />
                </Svg>
              </Animated.View>
            )}
          </View>
          {decor.corner === 'tank' ? (
            <>
              <Animated.View
                style={{ position: 'absolute', ...at(36 - 27, 386), transform: [{ translateX: swim.interpolate({ inputRange: [0, 0.46, 0.5, 0.96, 1], outputRange: [0, 34 * k, 34 * k, 0, 0] }) }, { translateY: swim.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -6 * k, 3 * k, -4 * k, 0] }) }, { scaleX: swim.interpolate({ inputRange: [0, 0.46, 0.5, 0.96, 1], outputRange: [1, 1, -1, -1, 1] }) }] }}
              >
                <Svg width={20 * k} height={13 * k} viewBox="0 0 20 13">
                  <Path d="M19 6.500 Q12 -1 6 5 L1 1 V12 L6 8 Q12 14 19 6.500Z" fill="#FF7BA6" />
                  <Circle cx={15} cy={5.4} r={1.4} fill="#3B2B45" />
                </Svg>
              </Animated.View>
              {[0, 1].map((i) => (
                <Animated.View key={i} style={{ position: 'absolute', ...at(50 - i * 18, 400), width: 5 * k, height: 5 * k, borderRadius: 3 * k, backgroundColor: '#FFFFFF', opacity: bubble.interpolate({ inputRange: [0, 0.1, 0.9, 1], outputRange: [0, 0.9, 0.9, 0] }), transform: [{ translateY: bubble.interpolate({ inputRange: [0, 1], outputRange: [i * 8 * k, -38 * k] }) }] }} />
              ))}
            </>
          ) : null}
        </>
      ) : null}
      <Butterfly w={w} h={h} late={3000 + seed * 5200} />
    </View>
  );
});

/** A toy train that runs along the wall, from one end of the room to the other. `y`: where the wall meets the floor. */
export const ToyTrain = React.memo(function ToyTrain({ wide, y, k }: { wide: number; y: number; k: number }) {
  const reduced = useReducedMotion();
  const go = usePass(Math.max(9000, wide * 15), 7000, 2500);
  const chug = useLoop(420);
  if (reduced) return null;
  const W = 150 * k;
  const car = (x: number, c: string, d: string) => (
    <G>
      <Rect x={x} y={17} width={32} height={19} rx={6} fill={c} stroke="#5B3A5F" strokeWidth={2.4} />
      <Path d={d} fill="#FFFFFF" />
      {[x + 8, x + 24].map((cx) => <Circle key={cx} cx={cx} cy={39} r={5} fill="#FFE08A" stroke="#5B3A5F" strokeWidth={2.4} />)}
    </G>
  );
  return (
    <Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', left: 0, top: y - 40 * k, transform: [{ translateX: go.interpolate({ inputRange: [0, 1], outputRange: [-W, wide] }) }] }}>
      <Svg width={W} height={46 * k} viewBox="0 0 150 46">
        <Path d="M30 38 H112" stroke="#5B3A5F" strokeWidth={3} />
        {car(2, '#9FD8FF', heartAt(18, 26, 0.55))}
        {car(42, '#FFB3CF', 'M48 27 q7 -7 13 -1 l5 -4 v10 l-5 -4 q-6 6 -13 -1z')}
        <Path d="M84 14 H106 V6 H114 V18 H134 Q144 20 144 30 V36 H84Z" fill="#C9A2FF" stroke="#5B3A5F" strokeWidth={2.4} strokeLinejoin="round" />
        <Rect x={89} y={19} width={11} height={9} rx={2.5} fill="#FFF3C4" />
        <Circle cx={124} cy={26} r={1.8} fill="#5B3A5F" />
        <Circle cx={134} cy={26} r={1.8} fill="#5B3A5F" />
        <Path d="M126 30 q3 3 6 0" stroke="#5B3A5F" strokeWidth={1.8} fill="none" strokeLinecap="round" />
        {[94, 112, 132].map((cx) => <Circle key={cx} cx={cx} cy={39} r={5.4} fill="#FFE08A" stroke="#5B3A5F" strokeWidth={2.4} />)}
      </Svg>
      <Animated.View style={{ position: 'absolute', left: 103 * k, top: -8 * k, width: 12 * k, height: 12 * k, borderRadius: 6 * k, backgroundColor: '#FFFFFF', opacity: chug.interpolate({ inputRange: [0, 1], outputRange: [0.75, 0] }), transform: [{ translateY: chug.interpolate({ inputRange: [0, 1], outputRange: [0, -14 * k] }) }, { translateX: chug.interpolate({ inputRange: [0, 1], outputRange: [0, -10 * k] }) }] }} />
    </Animated.View>
  );
});

/** The toys she can put into the Open World, as big pictures. (The small ones on the buttons are in Sticker.tsx.) */
export function BoxToy({ size, front }: { size: number; front?: boolean }) {
  return (
    <Svg width={size} height={size * 0.62} viewBox="0 0 120 74">
      {front ? (
        <>
          <Path d="M10 30 H110 L104 68 Q103 72 98 72 H22 Q17 72 16 68Z" fill="#E0AE74" stroke="#5B3A5F" strokeWidth={3.2} strokeLinejoin="round" />
          <Path d="M10 30 L-2 44 M110 30 L122 44" stroke="#C98F55" strokeWidth={9} />
          <Path d={heartAt(60, 50, 1.3)} fill="#FF8FB4" />
          <Path d="M24 40 h14 M82 40 h14" stroke="#C98F55" strokeWidth={4} strokeLinecap="round" />
        </>
      ) : (
        <>
          <Ellipse cx={60} cy={70} rx={54} ry={4} fill="#160B22" opacity={0.3} />
          <Path d="M10 30 L20 14 H100 L110 30Z" fill="#9C6B3C" stroke="#5B3A5F" strokeWidth={3.2} strokeLinejoin="round" />
        </>
      )}
    </Svg>
  );
}
export const RobotToy = ({ size }: { size: number }) => (
  <Svg width={size} height={size * 0.36} viewBox="0 0 120 43">
    <Ellipse cx={60} cy={38} rx={56} ry={5} fill="#160B22" opacity={0.3} />
    <Path d="M6 16 V26 Q8 38 60 38 Q112 38 114 26 V16Z" fill="#B9A3F8" stroke="#5B3A5F" strokeWidth={3} />
    <Ellipse cx={60} cy={16} rx={54} ry={13} fill="#EDE4FF" stroke="#5B3A5F" strokeWidth={3} />
    <Circle cx={22} cy={28} r={2.6} fill="#5B3A5F" />
    <Circle cx={36} cy={30.5} r={2.6} fill="#5B3A5F" />
    <Path d="M26 32.5 q3.500 3 7 .6" stroke="#5B3A5F" strokeWidth={2.2} strokeLinecap="round" fill="none" />
    <Circle cx={96} cy={28} r={3.4} fill="#8EDB9A" />
  </Svg>
);
