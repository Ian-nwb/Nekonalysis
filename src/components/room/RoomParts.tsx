import React, { useEffect, useId, useRef } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import { TimeOfDay } from '../../art/bits';
import { RoomId, RoomScene, TubFront } from '../../art/Rooms';
import { Sticker, StickerName } from '../../art/Sticker';
import { mix } from '../../art/geom';
import { decorOf, swatch } from '../../catroom';
import type { CatLook } from '../../cats';
import { useReducedMotion } from '../../motion';
import { useApp } from '../../state';
import { BRAND, fade, space } from '../../theme';
import { Icon, IconName } from '../Icon';
import { realScale, Txt } from '../ui';

// The rooms as pictures (all three looks) and the small pieces around them.

type Decor = ReturnType<typeof decorOf>;
type ArtProps = { room: RoomId; w: number; h: number; time: TimeOfDay; dark: boolean; lightsOff: boolean; decor: Decor; lounger?: CatLook; flowers: number; /** zoomed out: the whole room in a small picture */ wide?: boolean };

/** How the 412 × 640 drawing sits in a stage: it fills it and stands on the bottom. */
export const artFit = (w: number, h: number) => {
  const k = Math.max(w / 412, h / 640);
  return { k, x: (ax: number) => (w - 412 * k) / 2 + ax * k, y: (ay: number) => h - (640 - ay) * k };
};

/** The room behind the cat. */
export const RoomArt = React.memo(function RoomArt(p: ArtProps) {
  const { colors } = useApp();
  const id = 'r' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const skin = colors.skin;
  if (!skin) return <ClassicRoom {...p} />;
  return (
    <Svg width={p.w} height={p.h} viewBox={p.wide ? '-100 0 612 640' : '0 0 412 640'} preserveAspectRatio="xMidYMax slice" style={{ position: 'absolute', left: 0, top: 0 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <RoomScene id={id} g={skin.look} room={p.room} time={p.time} decor={p.decor} lounger={p.lounger} off={p.lightsOff} flowers={p.flowers} />
    </Svg>
  );
});

/** What stands in front of the cat in the bathroom. */
export const TubArt = React.memo(function TubArt({ w, h, water, foam }: { w: number; h: number; water: boolean; foam: number }) {
  const { colors } = useApp();
  const skin = colors.skin;
  if (skin)
    return (
      <Svg width={w} height={h} viewBox="0 0 412 640" preserveAspectRatio="xMidYMax slice" pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0 }}>
        <TubFront g={skin.look} water={water} foam={foam} />
      </Svg>
    );
  const y = h * 0.74;
  const line = '#1B1420';
  return (
    <Svg width={w} height={h} pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0 }}>
      {water ? <Rect x={w * 0.14} y={y + 6} width={w * 0.72} height={20} fill="#8FD3F8" /> : null}
      <Path d={`M${w * 0.1} ${y + 14} H${w * 0.9} Q${w * 0.88} ${h * 0.96} ${w * 0.72} ${h * 0.96} H${w * 0.28} Q${w * 0.12} ${h * 0.96} ${w * 0.1} ${y + 14}Z`} fill="#FBF6FF" stroke={line} strokeWidth={4} />
      <Rect x={w * 0.07} y={y + 4} width={w * 0.86} height={18} rx={9} fill="#FFFFFF" stroke={line} strokeWidth={4} />
      {Array.from({ length: Math.round(foam * 9) }, (_, i) => (
        <Circle key={i} cx={w * (0.14 + ((i * 0.37) % 0.74))} cy={y + (i % 2 ? 0 : 9)} r={11 + (i % 3) * 3} fill="#FFFFFF" stroke={line} strokeWidth={2} />
      ))}
    </Svg>
  );
});

function ClassicRoom({ room, w, h, dark, lightsOff, decor, flowers }: ArtProps) {
  const floorY = h * 0.6;
  const base = { living: dark ? '#3A2646' : '#F6E3FA', kitchen: dark ? '#3B2A35' : '#FFE9DC', bedroom: dark ? '#2B2447' : '#E6DDF8', bath: dark ? '#23384A' : '#DDF1FA', garden: dark ? '#23305A' : '#BFE3FF' }[room];
  // she can change the walls and the rug here too
  const tint = decor.wall === 'plum' || room === 'garden' ? null : swatch('wall', decor.wall);
  const wall = tint ? mix(base, tint, dark ? 0.32 : 0.4) : base;
  const floor = { living: dark ? '#5A3F33' : '#D9B48F', kitchen: dark ? '#4A3C4E' : '#EADBEA', bedroom: dark ? '#3E3060' : '#CFC0EE', bath: dark ? '#34526A' : '#BFDDEC', garden: dark ? '#2F5A4A' : '#8FCB8A' }[room];
  const rug = decor.rug === 'paw' ? null : swatch('rug', decor.rug) ?? null;
  const trim = dark ? '#1B1420' : '#7A2E8C';
  const winW = Math.min(w * 0.26, 120);
  const winX = w - winW - w * 0.06;
  const winY = Math.max(70, h * 0.17); // below Meng's speech bubble
  const night = lightsOff || dark;
  const tiled = room === 'kitchen' || room === 'bath';
  return (
    <Svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
      <Rect x={0} y={0} width={w} height={h} fill={wall} />
      {tiled
        ? [
            ...Array.from({ length: Math.ceil(w / 44) + 1 }, (_, i) => <Line key={`v${i}`} x1={i * 44} y1={0} x2={i * 44} y2={floorY} stroke={trim} strokeOpacity={0.1} strokeWidth={2} />),
            ...Array.from({ length: Math.ceil(floorY / 44) }, (_, i) => <Line key={`h${i}`} x1={0} y1={i * 44} x2={w} y2={i * 44} stroke={trim} strokeOpacity={0.1} strokeWidth={2} />),
          ]
        : null}
      {room === 'bedroom' || (room === 'garden' && dark)
        ? [0.12, 0.28, 0.45, 0.6].map((fx, i) => (
            <Path key={i} d={`M${w * fx} ${h * (0.08 + (i % 2) * 0.1)} l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z`} fill={room === 'garden' ? '#FFF3C4' : BRAND} opacity={room === 'garden' ? 0.9 : 0.4} />
          ))
        : null}
      {room === 'garden' ? (
        <G>
          <Circle cx={w * 0.8} cy={h * 0.24} r={26} fill={dark ? '#FFF3C4' : '#FFD66B'} />
          {Array.from({ length: Math.ceil(w / 30) + 1 }, (_, i) => <Path key={i} d={`M${i * 30} ${floorY + 4} V${floorY - 50} l9 -13 l9 13 V${floorY + 4}Z`} fill="#F3E9D2" stroke={trim} strokeWidth={2.5} />)}
          <Rect x={0} y={floorY - 34} width={w} height={8} fill="#E0CFAE" />
        </G>
      ) : room !== 'kitchen' && room !== 'bath' ? (
        <G>
          <Rect x={winX} y={winY} width={winW} height={winW * 0.95} rx={12} fill={night ? '#2B3A67' : '#BFE3FF'} stroke={trim} strokeWidth={4} />
          <Line x1={winX + winW / 2} y1={winY} x2={winX + winW / 2} y2={winY + winW * 0.95} stroke={trim} strokeWidth={3} />
          <Line x1={winX} y1={winY + winW * 0.47} x2={winX + winW} y2={winY + winW * 0.47} stroke={trim} strokeWidth={3} />
          <Circle cx={winX + winW * 0.73} cy={winY + winW * 0.24} r={winW * 0.1} fill={night ? '#FFF3C4' : '#FFD66B'} />
          {/* curtain rod + curtains */}
          <Line x1={winX - 16} y1={winY - 9} x2={winX + winW + 16} y2={winY - 9} stroke={trim} strokeWidth={4} strokeLinecap="round" />
          <Rect x={winX - 14} y={winY - 9} width={winW * 0.2} height={winW * 1.08} rx={8} fill={BRAND} opacity={0.85} />
          <Rect x={winX + winW + 14 - winW * 0.2} y={winY - 9} width={winW * 0.2} height={winW * 1.08} rx={8} fill={BRAND} opacity={0.85} />
        </G>
      ) : room === 'kitchen' ? (
        <G>
          <Rect x={w * 0.06} y={Math.max(100, h * 0.3)} width={w * 0.34} height={8} rx={4} fill={trim} />
          {[0, 1, 2].map((i) => (
            <Rect key={i} x={w * 0.08 + i * (w * 0.11)} y={Math.max(100, h * 0.3) - 32} width={w * 0.075} height={32} rx={8} fill={[BRAND, '#F2A65A', '#8FE3A6'][i]} stroke={trim} strokeWidth={3} />
          ))}
        </G>
      ) : (
        <G>
          <Path d={`M${w * 0.94} 0 V${h * 0.1} H${w * 0.68} V${h * 0.15}`} stroke={trim} strokeWidth={7} fill="none" />
          <Path d={`M${w * 0.58} ${h * 0.21} Q${w * 0.6} ${h * 0.15} ${w * 0.68} ${h * 0.15} Q${w * 0.76} ${h * 0.15} ${w * 0.78} ${h * 0.21}Z`} fill="#DCE6F6" stroke={trim} strokeWidth={3} />
          <Rect x={w * 0.08} y={h * 0.3} width={w * 0.2} height={h * 0.2} rx={6} fill={BRAND} stroke={trim} strokeWidth={3} />
        </G>
      )}
      {/* floor + baseboard */}
      <Rect x={0} y={floorY} width={w} height={h - floorY} fill={floor} />
      <Rect x={0} y={floorY - 4} width={w} height={8} fill={trim} opacity={0.3} />
      {room === 'living' ? (
        <G>
          <Ellipse cx={w / 2} cy={floorY + (h - floorY) * 0.62} rx={w * 0.38} ry={(h - floorY) * 0.2} fill={rug ?? BRAND} opacity={rug ? 0.85 : 0.5} />
          <Rect x={w * 0.05} y={floorY - h * 0.11} width={w * 0.08} height={h * 0.12} rx={6} fill="#C77B4A" stroke={trim} strokeWidth={3} />
          <Ellipse cx={w * 0.09} cy={floorY - h * 0.13} rx={w * 0.07} ry={h * 0.05} fill="#6FBF73" stroke={trim} strokeWidth={3} />
        </G>
      ) : null}
      {room === 'bedroom' ? <Ellipse cx={w / 2} cy={floorY + (h - floorY) * 0.6} rx={w * 0.34} ry={(h - floorY) * 0.24} fill={rug ?? '#7A2E8C'} stroke={trim} strokeWidth={4} /> : null}
      {room === 'kitchen' ? (
        <G>
          <Ellipse cx={w * 0.84} cy={floorY + (h - floorY) * 0.55} rx={w * 0.09} ry={(h - floorY) * 0.12} fill={BRAND} stroke={trim} strokeWidth={4} />
          <Ellipse cx={w * 0.84} cy={floorY + (h - floorY) * 0.5} rx={w * 0.06} ry={(h - floorY) * 0.05} fill={trim} opacity={0.4} />
        </G>
      ) : null}
      {room === 'garden' ? (
        <G>
          <Rect x={w * 0.07} y={floorY - h * 0.16} width={w * 0.05} height={h * 0.22} fill="#8A5A3C" stroke={trim} strokeWidth={3} />
          <Circle cx={w * 0.095} cy={floorY - h * 0.22} r={w * 0.13} fill="#6FBF73" stroke={trim} strokeWidth={3} />
          {/* one flower for every day she learned this week */}
          {[[0.24, 0.12], [0.78, 0.1], [0.9, 0.3], [0.1, 0.5], [0.86, 0.66], [0.2, 0.84], [0.7, 0.34]].slice(0, flowers).map(([fx, fy], i) => {
            const [x, y] = [w * fx, floorY + (h - floorY) * fy];
            return (
              <G key={i}>
                <Line x1={x} y1={y + 22} x2={x} y2={y} stroke="#2F7D4E" strokeWidth={4} />
                {[0, 72, 144, 216, 288].map((a) => <Circle key={a} cx={x + 8 * Math.sin((a * Math.PI) / 180)} cy={y - 8 * Math.cos((a * Math.PI) / 180)} r={6} fill={['#F5B3C8', '#F6E08F', BRAND][i % 3]} />)}
                <Circle cx={x} cy={y} r={5} fill="#F2A65A" />
              </G>
            );
          })}
        </G>
      ) : null}
      {lightsOff ? <Rect x={0} y={0} width={w} height={h} fill="#0B0614" opacity={0.55} /> : null}
    </Svg>
  );
}

/** The shower: a few seconds of rain over the tub. */
export function Shower({ w, h }: { w: number; h: number }) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) return;
    const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: 520, easing: Easing.linear, useNativeDriver: true }));
    a.start();
    return () => a.stop();
  }, [reduced, v]);
  const F = artFit(w, h);
  const W = 130 * F.k;
  const H = 330 * F.k;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: F.x(276) - W / 2, top: F.y(152), width: W, height: H, overflow: 'hidden' }}>
      <Animated.View style={{ transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-44 * F.k, 0] }) }] }}>
        <Svg width={W} height={H + 44 * F.k} viewBox="0 0 130 374">
          <Path
            d={[38, 50, 62, 74, 88].flatMap((x, i) => Array.from({ length: 9 }, (_, r) => `M${x + (x - 63) * r * 0.1} ${r * 44 + (i % 2) * 20} l${(x - 63) * 0.06} 24`)).join('')}
            stroke="#CFF1FF"
            strokeWidth={5}
            strokeLinecap="round"
            opacity={0.95}
          />
        </Svg>
      </Animated.View>
    </View>
  );
}

/** One of the big square buttons under the room. */
export function ActionTile({ art, icon, label, onPress, a11y, on }: { art: StickerName; icon: IconName; label: string; onPress: () => void; a11y?: string; on?: boolean }) {
  const { colors, state } = useApp();
  const skin = colors.skin;
  const big = realScale(state.settings.textScale) > 1.05; // two in a row when the words are bigger
  const box = { flexGrow: 1, flexBasis: big ? ('46%' as const) : 74, alignItems: 'center' as const, justifyContent: 'center' as const, minHeight: big ? 82 : 100, paddingVertical: 8, paddingHorizontal: 2, gap: 4, flexDirection: big ? ('row' as const) : ('column' as const) };
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11y ?? label}
      style={({ pressed }) =>
        skin
          ? { ...box, borderRadius: 30, borderWidth: on ? 4 : 2.5, borderColor: on ? skin.heroLine : colors.border, ...fade(skin.hero), boxShadow: `0px ${pressed ? 2 : 6}px 0px 0px ${skin.edge}`, transform: [{ translateY: pressed ? 4 : 0 }], marginBottom: 5 }
          : { ...box, borderRadius: 20, borderWidth: on ? 4 : 2, borderColor: colors.brand, backgroundColor: pressed ? colors.surfaceHi : colors.surface }
      }
    >
      {skin ? <Sticker name={art} size={big ? 44 : 50} face={skin.look === 'normal'} /> : <Icon name={icon} size={34} color={colors.accent} />}
      <Txt v="small" bold center style={{ flexShrink: 1 }}>{label}</Txt>
    </Pressable>
  );
}

/** Normal and Realistic: the treats and the two meters as pills on the picture. */
export function StatPill({ art, label, value, text, onPress, color }: { art: StickerName; label: string; value?: number; text?: string; onPress?: () => void; color?: string }) {
  const { colors } = useApp();
  const skin = colors.skin!;
  const body = (
    <View style={{ minHeight: 50, borderRadius: 25, borderWidth: 2.5, borderColor: colors.border, backgroundColor: skin.tab, paddingLeft: 7, paddingRight: 12, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Sticker name={art} size={32} face={skin.look === 'normal'} />
      {text !== undefined ? (
        <Txt bold>{text}</Txt>
      ) : (
        <View style={{ flex: 1, minWidth: 30, height: 15, borderRadius: 8, backgroundColor: skin.track, overflow: 'hidden' }}>
          <View style={{ width: `${Math.max(6, value ?? 0)}%`, height: '100%', borderRadius: 8, backgroundColor: color }} />
        </View>
      )}
    </View>
  );
  if (onPress)
    return (
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => ({ opacity: pressed ? 0.75 : 1 })}>
        {body}
      </Pressable>
    );
  return (
    <View accessible accessibilityLabel={label} style={{ flex: 1, minWidth: 0 }}>
      {body}
    </View>
  );
}

/** Little hearts for friendship, with the level in words next to them. */
export function FriendHearts({ level }: { level: number }) {
  const { colors } = useApp();
  return (
    <View style={{ flexDirection: 'row', gap: 3 }}>
      {[0, 1, 2, 3].map((i) => (
        <Icon key={i} name="heart" size={20} color={i < level ? (colors.skin ? '#FF8DB4' : colors.brand) : colors.textMuted} filled={i < level} />
      ))}
    </View>
  );
}

/** The panel under the room. */
export function RoomPanel({ children }: { children: React.ReactNode }) {
  const { colors } = useApp();
  const skin = colors.skin;
  return (
    <View
      style={
        skin
          ? { backgroundColor: colors.bg, borderTopWidth: 2.5, borderTopColor: colors.border, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 12, gap: 10 }
          : { backgroundColor: colors.surface, borderTopWidth: 2, borderTopColor: colors.border, paddingHorizontal: 12, paddingVertical: space.sm, gap: space.sm }
      }
    >
      {children}
    </View>
  );
}
