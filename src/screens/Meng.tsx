import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Modal, PanResponder, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import { Icon, IconName } from '../components/Icon';
import { Mascot, Mood } from '../components/Mascot';
import { catById, CatId, currentCat, unlockedCats } from '../cats';
import { angryLine, foodLine, greetLine, petLine } from '../catLines';
import { CatPicker } from './Cats';
import { BigButton, Card, Kicker, ListenButton, ProgressBar, Txt } from '../components/ui';
import { buzz } from '../haptics';
import { useReducedMotion } from '../motion';
import { Go } from '../nav';
import { ITEM_ART } from '../itemArt';
import { fullnessWord, happinessWord, PET_ITEMS, PetItem, playOf } from '../pet';
import { playSfx } from '../sfx';
import { useApp } from '../state';
import { BRAND, palettes, space } from '../theme';

// Meng's home: one screen, three cozy rooms. A solid status band on top, the room in
// the middle, and the item you're holding right below Meng: drag it up onto her or tap it.

type Room = 'living' | 'kitchen' | 'bedroom';
const ROOMS: { id: Room; name: string }[] = [
  { id: 'living', name: 'Living room' },
  { id: 'kitchen', name: 'Kitchen' },
  { id: 'bedroom', name: 'Bedroom' },
];
type FxKind = 'float' | 'drop' | 'fly';
type Particle = { id: number; x: number; y: number; icon: IconName; color: string; kind: FxKind; size?: number; travel?: number; img?: string };
type Rect4 = { x: number; y: number; w: number; h: number };
const IDLE_ACTS = ['look', 'look', 'yawn', 'stretch', 'hop', 'peek', 'butterfly', 'wave', 'look', 'love'] as const;

// ---------- room art (drawn only inside the room area, never under the controls) ----------
function RoomArt({ room, w, h, dark, lightsOff }: { room: Room; w: number; h: number; dark: boolean; lightsOff: boolean }) {
  const floorY = h * 0.6;
  const wall = { living: dark ? '#3A2646' : '#F6E3FA', kitchen: dark ? '#3B2A35' : '#FFE9DC', bedroom: dark ? '#2B2447' : '#E6DDF8' }[room];
  const floor = { living: dark ? '#5A3F33' : '#D9B48F', kitchen: dark ? '#4A3C4E' : '#EADBEA', bedroom: dark ? '#3E3060' : '#CFC0EE' }[room];
  const trim = dark ? '#1B1420' : '#7A2E8C';
  const winW = Math.min(w * 0.26, 120);
  const winX = w - winW - w * 0.06;
  const winY = Math.max(70, h * 0.17); // below Meng's speech bubble
  const night = lightsOff || dark;
  return (
    <Svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
      <Rect x={0} y={0} width={w} height={h} fill={wall} />
      {room === 'kitchen'
        ? [
            ...Array.from({ length: Math.ceil(w / 44) + 1 }, (_, i) => (
              <Line key={`v${i}`} x1={i * 44} y1={0} x2={i * 44} y2={floorY} stroke={trim} strokeOpacity={0.1} strokeWidth={2} />
            )),
            ...Array.from({ length: Math.ceil(floorY / 44) }, (_, i) => (
              <Line key={`h${i}`} x1={0} y1={i * 44} x2={w} y2={i * 44} stroke={trim} strokeOpacity={0.1} strokeWidth={2} />
            )),
          ]
        : null}
      {room === 'bedroom'
        ? [0.12, 0.28, 0.45, 0.6].map((fx, i) => (
            <Path key={i} d={`M${w * fx} ${h * (0.08 + (i % 2) * 0.1)} l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z`} fill={BRAND} opacity={0.4} />
          ))
        : null}
      {room !== 'kitchen' ? (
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
      ) : (
        <G>
          <Rect x={w * 0.06} y={Math.max(100, h * 0.3)} width={w * 0.34} height={8} rx={4} fill={trim} />
          {[0, 1, 2].map((i) => (
            <Rect key={i} x={w * 0.08 + i * (w * 0.11)} y={Math.max(100, h * 0.3) - 32} width={w * 0.075} height={32} rx={8} fill={[BRAND, '#F2A65A', '#8FE3A6'][i]} stroke={trim} strokeWidth={3} />
          ))}
        </G>
      )}
      {/* floor + baseboard */}
      <Rect x={0} y={floorY} width={w} height={h - floorY} fill={floor} />
      <Rect x={0} y={floorY - 4} width={w} height={8} fill={trim} opacity={0.3} />
      {room === 'living' ? (
        <G>
          <Ellipse cx={w / 2} cy={floorY + (h - floorY) * 0.62} rx={w * 0.38} ry={(h - floorY) * 0.2} fill={BRAND} opacity={0.5} />
          <Rect x={w * 0.05} y={floorY - h * 0.11} width={w * 0.08} height={h * 0.12} rx={6} fill="#C77B4A" stroke={trim} strokeWidth={3} />
          <Ellipse cx={w * 0.09} cy={floorY - h * 0.13} rx={w * 0.07} ry={h * 0.05} fill="#6FBF73" stroke={trim} strokeWidth={3} />
        </G>
      ) : null}
      {room === 'bedroom' ? <Ellipse cx={w / 2} cy={floorY + (h - floorY) * 0.6} rx={w * 0.34} ry={(h - floorY) * 0.24} fill="#7A2E8C" stroke={trim} strokeWidth={4} /> : null}
      {room === 'kitchen' ? (
        <G>
          <Ellipse cx={w * 0.84} cy={floorY + (h - floorY) * 0.55} rx={w * 0.09} ry={(h - floorY) * 0.12} fill={BRAND} stroke={trim} strokeWidth={4} />
          <Ellipse cx={w * 0.84} cy={floorY + (h - floorY) * 0.5} rx={w * 0.06} ry={(h - floorY) * 0.05} fill={trim} opacity={0.4} />
        </G>
      ) : null}
      {lightsOff ? <Rect x={0} y={0} width={w} height={h} fill="#0B0614" opacity={0.55} /> : null}
    </Svg>
  );
}

/** Little effects: hearts float up, toys drop and bounce, butterflies flutter past. */
function Fx({ p, onDone }: { p: Particle; onDone: (id: number) => void }) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(0)).current;
  const dur = p.kind === 'fly' ? 2600 : p.kind === 'drop' ? 1300 : 1000;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: reduced ? Math.min(dur, 500) : dur, easing: p.kind === 'float' ? Easing.out(Easing.quad) : Easing.linear, useNativeDriver: true }).start(() => onDone(p.id));
  }, [v, p.id, p.kind, dur, onDone, reduced]);
  const s = p.size ?? 34;
  const style =
    p.kind === 'float'
      ? {
          opacity: v.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] }),
          transform: reduced ? [] : [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -80] }) }, { scale: v.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.6, 1.25, 1] }) }],
        }
      : p.kind === 'drop'
        ? {
            opacity: v.interpolate({ inputRange: [0, 0.85, 1], outputRange: [1, 1, 0] }),
            transform: reduced ? [] : [{ translateY: v.interpolate({ inputRange: [0, 0.35, 0.5, 0.62, 0.72, 1], outputRange: [-140, 0, -36, 0, -10, 0] }) }],
          }
        : {
            opacity: v.interpolate({ inputRange: [0, 0.1, 0.9, 1], outputRange: [0, 1, 1, 0] }),
            transform: [
              { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, p.travel ?? 260] }) },
              { translateY: v.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -22, 0, -22, 0] }) },
            ],
          };
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: p.x - s / 2, top: p.y - s / 2 }, style]}>
      {p.img && ITEM_ART[p.img] ? (
        <Image source={ITEM_ART[p.img]} style={{ width: s * 1.6, height: s * 1.6, marginLeft: -s * 0.3, marginTop: -s * 0.3 }} />
      ) : (
        <Icon name={p.icon} size={s} color={p.color} filled />
      )}
    </Animated.View>
  );
}

/** Round icon button. `soft` = filled chip for the top band; `ring` = outlined, for the bottom bar. */
function RoundBtn({ icon, label, onPress, size = 64, a11y, variant = 'ring' }: { icon: IconName; label?: string; onPress: () => void; size?: number; a11y: string; variant?: 'ring' | 'soft' }) {
  const { colors } = useApp();
  const soft = variant === 'soft';
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y} style={{ alignItems: 'center', gap: 2, minWidth: size, flexShrink: 0 }}>
      {({ pressed }) => (
        <>
          <View
            style={{
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: pressed ? colors.brand : soft ? colors.brandSoft : colors.surface,
              borderWidth: soft ? 0 : 3,
              borderColor: colors.brand,
              alignItems: 'center',
              justifyContent: 'center',
              elevation: soft ? 0 : 3,
              shadowColor: '#000',
              shadowOpacity: soft ? 0 : 0.22,
              shadowRadius: 5,
              shadowOffset: { width: 0, height: 3 },
            }}
          >
            <Icon name={icon} size={Math.round(size * 0.5)} color={pressed ? colors.onBrand : colors.accent} />
          </View>
          {label ? (
            <Txt v="small" bold center>
              {label}
            </Txt>
          ) : null}
        </>
      )}
    </Pressable>
  );
}

/** A small labelled meter that can shrink with the screen (never pushes into its neighbors). */
function Meter({ icon, value, label }: { icon: IconName; value: number; label: string }) {
  const { colors } = useApp();
  return (
    <View accessible accessibilityLabel={`${label}: ${value} out of 100`} style={{ flex: 1, minWidth: 0, flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Icon name={icon} size={24} color={colors.accent} />
      <View style={{ flex: 1, minWidth: 16, height: 12, borderRadius: 6, backgroundColor: colors.surfaceHi, overflow: 'hidden' }}>
        <View style={{ width: `${Math.max(4, value)}%`, height: '100%', borderRadius: 6, backgroundColor: value < 30 ? '#F2A65A' : colors.brand }} />
      </View>
    </View>
  );
}

/** A sheet that slides over the room (shop, pantry, help). */
function Sheet({ visible, title, onClose, children }: { visible: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  const { colors } = useApp();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(10,5,20,0.55)', justifyContent: 'flex-end' }}>
        <SafeAreaView edges={['bottom']} style={{ backgroundColor: colors.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '88%', borderTopWidth: 3, borderColor: colors.brand }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: space.md, gap: space.sm }}>
            <Txt v="h2" style={{ flexShrink: 1 }}>{title}</Txt>
            <RoundBtn icon="x" onPress={onClose} size={50} a11y={`Close ${title}`} variant="soft" />
          </View>
          <ScrollView contentContainerStyle={{ padding: space.md, paddingTop: 0, gap: space.sm }}>{children}</ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

export function MengScreen({ go }: { go: Go }) {
  const { state, setState, colors } = useApp();
  const MASCOT_NAME = currentCat(state).name;
  const reduced = useReducedMotion();
  const dark = colors.bg === palettes.dark.bg;
  const pet = state.pet;
  const inventory = pet.inventory ?? {};
  const toys = pet.toys ?? [];
  const name = state.settings.name || 'Tori';

  const [room, setRoom] = useState<Room>('living');
  const [lightsOff, setLightsOff] = useState(false);
  const [dozing, setDozing] = useState(false);
  const [tempMood, setTempMood] = useState<Mood | null>(null);
  const [line, setLine] = useState<string | null>(null);
  const [blink, setBlink] = useState(false);
  const [chew, setChew] = useState(false);
  const [idx, setIdx] = useState(0);
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [sheet, setSheet] = useState<'shop' | 'items' | 'help' | 'cats' | null>(null);
  const [stage, setStage] = useState({ w: 0, h: 0 });
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [yawn, setYawn] = useState(false);
  const [antic, setAntic] = useState(false); // mouth open, waiting for food
  const [play, setPlay] = useState<string | null>(null); // the toy being played with
  const playK = playOf(play);
  const [marks, setMarks] = useState(0);
  const [mouseLeft, setMouseLeft] = useState(false);

  const rootRef = useRef<React.ComponentRef<typeof View> | null>(null);
  const mengRef = useRef<React.ComponentRef<typeof View> | null>(null);
  const root = useRef({ x: 0, y: 0, w: 0 });
  const mengRect = useRef<Rect4>({ x: 0, y: 0, w: 0, h: 0 });
  const pid = useRef(0);
  const moodTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPurr = useRef(0);
  const lastAct = useRef(Date.now());
  const petRun = useRef({ n: 0, last: 0 });
  const recentPets = useRef<number[]>([]);
  const overPet = useRef({ n: 0, last: 0 });
  const grumpyUntil = useRef(0);
  const recentTaps = useRef<number[]>([]);
  const busy = useRef(false);

  const breathe = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current;
  const wiggle = useRef(new Animated.Value(0)).current;
  const squash = useRef(new Animated.Value(0)).current;
  const enter = useRef(new Animated.Value(0)).current;
  const lean = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const ghost = useRef(new Animated.Value(1)).current; // fading out and back in (Expen, Lily)
  // Toy play: Meng can walk left/right; toys live in room coordinates.
  const posX = useRef(new Animated.Value(0)).current;
  const posXv = useRef(0);
  const toyX = useRef(new Animated.Value(0)).current;
  const toyY = useRef(new Animated.Value(0)).current;
  const toyV = useRef({ x: 0, y: 0 });
  const boxShake = useRef(new Animated.Value(0)).current;
  const stageRef = useRef<React.ComponentRef<typeof View> | null>(null);
  const stageO = useRef({ x: 0, y: 0 });
  const lastSwat = useRef(0);
  const lastWalk = useRef(0);

  // What the bottom bar holds depends on the room.
  const items: PetItem[] =
    room === 'kitchen'
      ? PET_ITEMS.filter((x) => x.kind === 'food' && (inventory[x.id] ?? 0) > 0)
      : room === 'living'
        ? PET_ITEMS.filter((x) => x.kind === 'toy' && toys.includes(x.id))
        : [];
  const cur = items.length ? items[((idx % items.length) + items.length) % items.length] : null;

  const sleeping = room === 'bedroom' && lightsOff;
  const sleepy = sleeping || dozing;
  const baseMood: Mood = sleepy ? 'sleep' : pet.fullness < 30 ? 'hungry' : 'happy';
  const mood: Mood = antic ? 'eat' : tempMood ?? baseMood;
  const baseLine = sleeping
    ? 'Zzz… goodnight. Tap the lamp to turn the lights back on.'
    : dozing
      ? `${MASCOT_NAME} dozed off… rub her gently to wake her up.`
      : room === 'kitchen'
        ? pet.fullness < 30
          ? 'My tummy is rumbling! Something yummy? 🐟'
          : cur
            ? `Slide the ${cur.name.toLowerCase()} up to me, or just tap it.`
            : "The pantry is empty. Let's visit the shop!"
        : room === 'bedroom'
          ? 'Cozy time. Tap the lamp when I need a nap.'
          : cur
            ? 'Rub me for scritches, or toss me a toy!'
            : 'Rub me for scritches! Toys from the shop live here.';

  // Values the timers need without restarting.
  const playRef = useRef<string | null>(null);
  playRef.current = playK;
  const life = useRef({ sleeping, dozing, fullness: pet.fullness });
  life.current = { sleeping, dozing, fullness: pet.fullness };
  // Marble sleeps more (and only half-wakes); Dyno waddles and sits on yarn.
  const who = currentCat(state).id;
  const whoRef = useRef(who);
  whoRef.current = who;
  const napTaps = useRef(0);
  const [napping, setNapping] = useState(false); // napping on the box, notes or in the bag
  const [boxNap, setBoxNap] = useState(false); // this box play is a nap, not a scratch

  // ---------- animation helpers ----------
  const feel = (m: Mood, ms = 2200) => {
    setTempMood(m);
    busy.current = true;
    if (moodTimer.current) clearTimeout(moodTimer.current);
    moodTimer.current = setTimeout(() => {
      setTempMood(null);
      busy.current = false;
    }, ms);
  };
  const doHop = (h = 1) => {
    if (reduced) return;
    hop.setValue(0);
    Animated.sequence([
      Animated.timing(hop, { toValue: h, duration: 140, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.spring(hop, { toValue: 0, useNativeDriver: true, speed: 14, bounciness: 12 }),
    ]).start();
  };
  const doWiggle = (k = 1) => {
    if (reduced) return;
    wiggle.setValue(0);
    Animated.sequence([k, -k, k, -k, 0].map((to) => Animated.timing(wiggle, { toValue: to, duration: 110, useNativeDriver: true }))).start();
  };
  const doSquish = () => {
    if (reduced) return;
    squash.setValue(0);
    Animated.sequence([
      Animated.timing(squash, { toValue: 1, duration: 90, useNativeDriver: true }),
      Animated.spring(squash, { toValue: 0, useNativeDriver: true, speed: 18, bounciness: 16 }),
    ]).start();
  };
  const doStretch = () => {
    if (reduced) return;
    Animated.sequence([
      Animated.timing(squash, { toValue: -1, duration: 520, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.spring(squash, { toValue: 0, useNativeDriver: true, speed: 8, bounciness: 10 }),
    ]).start();
  };
  const doRumble = () => {
    if (reduced) return;
    Animated.sequence([1, -1, 0.8, -0.8, 0.5, -0.5, 0].map((to) => Animated.timing(shake, { toValue: to, duration: 55, useNativeDriver: true }))).start();
  };
  const doDance = () => {
    doHop();
    setTimeout(() => {
      doWiggle(0.7);
      doHop(0.8);
    }, 380);
    setTimeout(() => {
      doWiggle(0.5);
      doHop(1.1);
    }, 760);
  };
  const spawn = useCallback((x: number, y: number, icon: IconName, color: string, n = 1, kind: FxKind = 'float', size?: number) => {
    setParticles((ps) => [
      ...ps.slice(-16),
      ...Array.from({ length: n }, (_, i) => ({ id: ++pid.current, x: x + (i - (n - 1) / 2) * 28, y: y - (i % 2) * 10, icon, color, kind, size })),
    ]);
  }, []);
  const removeParticle = useCallback((id: number) => setParticles((ps) => ps.filter((p) => p.id !== id)), []);
  const measure = () => {
    rootRef.current?.measureInWindow((x, y, w) => (root.current = { x, y, w }));
    mengRef.current?.measureInWindow((x, y, w, h) => (mengRect.current = { x, y, w, h }));
  };
  const center = () => ({ x: mengRect.current.x - root.current.x + mengRect.current.w / 2 + posXv.current, y: mengRect.current.y - root.current.y + mengRect.current.h * 0.3 });
  const touched = () => {
    lastAct.current = Date.now();
  };
  const wake = () => {
    setDozing(false);
    setYawn(true);
    setTimeout(() => setYawn(false), 1100);
    doStretch();
    setLine("Oh! You're back! 😸");
  };

  const fns = useRef({ doHop, doWiggle, doStretch, doRumble, spawn, feel, measure });
  fns.current = { doHop, doWiggle, doStretch, doRumble, spawn, feel, measure };

  // Breathing (slower when sleepy) + blinking.
  useEffect(() => {
    if (reduced) return;
    const ms = sleepy ? 2600 : 1600;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, { toValue: 1, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(breathe, { toValue: 0, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    const b = setInterval(() => {
      if (life.current.sleeping || life.current.dozing) return;
      setBlink(true);
      setTimeout(() => setBlink(false), 140);
    }, 3600);
    return () => {
      loop.stop();
      clearInterval(b);
    };
  }, [reduced, breathe, sleepy]);

  useEffect(
    () => () => {
      if (moodTimer.current) clearTimeout(moodTimer.current);
    },
    [],
  );

  // Walk in when the room changes; say hi when you arrive.
  useEffect(() => {
    setLine(null);
    if (reduced) return;
    enter.setValue(1);
    Animated.spring(enter, { toValue: 0, useNativeDriver: true, speed: 6, bounciness: 6 }).start();
  }, [room, reduced, enter]);
  useEffect(() => {
    const t = setTimeout(() => {
      fns.current.doStretch();
      fns.current.feel('wave', 1900);
      setLine(`Hi ${name}! 👋`);
    }, 650);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pou-style idle life: every few seconds Meng does something on her own, and dozes off if left alone.
  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => {
      if (busy.current || playRef.current) return;
      const L = life.current;
      if (L.sleeping) {
        Animated.sequence([
          Animated.timing(squash, { toValue: 0.35, duration: 900, useNativeDriver: true }),
          Animated.timing(squash, { toValue: 0, duration: 900, useNativeDriver: true }),
        ]).start();
        return;
      }
      if (L.dozing) return;
      if (Date.now() - lastAct.current > (whoRef.current === 'marble' ? 15000 : 40000)) {
        setDozing(true);
        setLine(null);
        return;
      }
      if (L.fullness < 30 && Math.random() < 0.45) {
        fns.current.doRumble();
        setLook({ x: 0, y: 1 });
        setTimeout(() => setLook({ x: 0, y: 0 }), 1100);
        setLine('*grrrumble* …was that my tummy? 🙀');
        return;
      }
      // about one idle beat in three is the cat's own signature move
      if (Math.random() < 0.35) {
        sigRef.current();
        return;
      }
      const a = IDLE_ACTS[Math.floor(Math.random() * IDLE_ACTS.length)];
      if (a === 'look') {
        setLook({ x: -1, y: 0 });
        setTimeout(() => setLook({ x: 1, y: -0.3 }), 700);
        setTimeout(() => setLook({ x: 0, y: 0 }), 1500);
      } else if (a === 'peek') {
        setLook({ x: 0, y: 1 });
        setTimeout(() => setLook({ x: 0, y: 0 }), 1200);
      } else if (a === 'yawn') {
        setYawn(true);
        setTimeout(() => setYawn(false), 1300);
      } else if (a === 'stretch') fns.current.doStretch();
      else if (a === 'hop') fns.current.doHop(0.7);
      else if (a === 'wave') fns.current.feel('wave', 1600);
      else if (a === 'love') fns.current.feel('love', 1400);
      else if (a === 'butterfly') {
        // A butterfly flutters past; Meng's eyes follow it, then she pounces.
        const m = mengRect.current;
        if (!m.w) return;
        const startX = 24;
        const travel = Math.max(120, root.current.w - 48);
        const y = m.y - root.current.y + m.h * 0.15;
        fns.current.spawn(startX, y, 'butterfly', '#F2A65A', 1, 'fly', 30);
        busy.current = true;
        let k = 0;
        const follow = setInterval(() => {
          k += 1;
          const px = startX + (travel * k) / 26;
          const cx = m.x - root.current.x + m.w / 2;
          setLook({ x: Math.max(-1, Math.min(1, (px - cx) / (m.w * 0.5))), y: -0.8 });
          if (k >= 26) {
            clearInterval(follow);
            setLook({ x: 0, y: 0 });
            fns.current.doHop(1.2);
            fns.current.doWiggle(0.5);
            setLine('Almost got it! 🦋');
            busy.current = false;
          }
        }, 100);
        setTimeout(() => clearInterval(follow), 4000);
      }
    }, 5200);
    return () => clearInterval(t);
  }, [reduced, squash]);

  // ---------- interactions ----------
  const petTick = (x: number, y: number) => {
    touched();
    if (sleeping) {
      spawn(x, y, 'heart', '#E0457B');
      return;
    }
    if (dozing) {
      // Marble only half-wakes: one eye open, then back to sleep (the third tap wakes her)
      if (who === 'marble' && ++napTaps.current < 3) {
        feel('drowsy', 1500);
        setLine(napTaps.current === 1 ? 'Five more minutes.' : "…I'm not sleeping. I'm guarding the bag.");
        return;
      }
      napTaps.current = 0;
      wake();
      return;
    }
    if (napping) {
      // napping on a toy: Marble needs three taps, everyone else just one
      if (who === 'marble' && ++napTaps.current < 3) {
        feel('drowsy', 1400);
        setLine("Not moving. This spot is mine.");
        return;
      }
      napTaps.current = 0;
      setNapping(false);
      setTempMood(null);
      busy.current = false;
      setYawn(true);
      setTimeout(() => setYawn(false), 1100);
      setLine(who === 'marble' ? 'Fine. I\'m up. Mostly.' : 'Best nap spot in the house.');
      return;
    }
    const now = Date.now();
    // Too much petting: a playful grump. She cools down after a short break (no happiness lost).
    if (now < grumpyUntil.current) return;
    overPet.current = now - overPet.current.last < 4000 ? { n: overPet.current.n + 1, last: now } : { n: 1, last: now };
    if (overPet.current.n >= 30) {
      overPet.current = { n: 0, last: now };
      grumpyUntil.current = now + 3000;
      feel('angry', 3000);
      doRumble();
      playSfx('meow');
      buzz('warning');
      setLine(angryLine(currentCat(state).id, MASCOT_NAME));
      return;
    }
    setState((s) => ({ ...s, pet: { ...s.pet, happiness: Math.min(100, s.pet.happiness + 2) } }));
    recentPets.current = [...recentPets.current.filter((t) => now - t < 1500), now];
    if (recentPets.current.length >= 9) {
      recentPets.current = [];
      feel('dizzy', 2200);
      doWiggle(0.6);
      setLine("Wheee! I'm all dizzy! 😵‍💫");
      spawn(x, y, 'star', BRAND, 3);
      return;
    }
    // A long, gentle petting session ends in a burst of love.
    petRun.current = now - petRun.current.last < 2500 ? { n: petRun.current.n + 1, last: now } : { n: 1, last: now };
    if (petRun.current.n >= 12) {
      petRun.current = { n: 0, last: now };
      feel('love', 2600);
      doHop();
      playSfx('meow');
      const c = center();
      spawn(c.x, c.y, 'heart', '#E0457B', 5);
      setLine('I love you this much! 💕');
      return;
    }
    feel('purr');
    buzz('light');
    if (now - lastPurr.current > 1600) {
      playSfx('purr');
      lastPurr.current = now;
      setLine(petLine(currentCat(state).id));
    }
    spawn(x, y, 'heart', '#E0457B');
  };

  const give = (it: PetItem) => {
    touched();
    const c = center();
    if (sleeping) return;
    if (dozing) setDozing(false);
    if (it.kind === 'food') {
      if ((inventory[it.id] ?? 0) <= 0) return;
      if (pet.fullness >= 100) {
        feel('happy');
        setLine("I'm so full! Maybe later. 😺");
        return;
      }
      const after = pet.fullness + it.full;
      setState((s) => {
        const inv = { ...(s.pet.inventory ?? {}) };
        inv[it.id] = Math.max(0, (inv[it.id] ?? 0) - 1);
        return { ...s, pet: { ...s.pet, inventory: inv, fullness: Math.min(100, s.pet.fullness + it.full), happiness: Math.min(100, s.pet.happiness + it.happy), fedTotal: s.pet.fedTotal + 1 } };
      });
      playSfx('chomp');
      buzz('success');
      setTempMood('eat');
      busy.current = true;
      if (moodTimer.current) clearTimeout(moodTimer.current);
      setParticles((ps) => [...ps.slice(-16), { id: ++pid.current, x: c.x, y: c.y + 40, icon: it.icon, color: colors.accent, kind: 'float', size: 40, img: it.id }]);
      let n = 0;
      const t = setInterval(() => {
        setChew((v) => !v);
        if (n % 3 === 1) spawn(c.x + (n % 2 ? 26 : -26), c.y + 70, 'sparkle', '#F2A65A', 1, 'drop', 16);
        if (++n >= 8) {
          clearInterval(t);
          setChew(false);
          if ((after >= 90 || it.cost >= 5) && Math.random() < 0.5) {
            feel('love', 2400);
            doDance();
            spawn(c.x, c.y - 10, 'heart', '#E0457B', 3);
          } else {
            feel('cheer', 2000);
            doHop();
          }
          playSfx('meow');
        }
      }, 160);
    } else {
      const marble = who === 'marble' && it.id === 'notes';
      setState((s) => ({
        ...s,
        pet: {
          ...s.pet,
          happiness: Math.min(100, s.pet.happiness + it.happy + (marble ? 15 : 0)),
          notesPlayed: (s.pet.notesPlayed ?? 0) + (marble ? 1 : 0),
          bagPlayed: (s.pet.bagPlayed ?? 0) + (it.id === 'bag' ? 1 : 0),
        },
      }));
      startPlay(it.id);
      return;
    }
    setLine(foodLine(currentCat(state).id, it.line));
    // Dyno always wants another snack
    if (who === 'dyno') setTimeout(() => setLine('…Is that all?'), 6500);
  };

  // ---------- toy play ----------
  /** The notes' outline, with one round bite out of the top-right edge per nibble (up to 6). */
  const notesPath = (bites: number) => {
    let d = 'M6 6 ';
    const n = Math.min(6, bites);
    for (let i = 0; i < n; i++) {
      const x = 52 + i * 7;
      d += `L${x} 6 a4 4 0 0 0 7 0 `;
    }
    return `${d}L94 6 L94 78 L6 78 Z`;
  };
  const mengSz = Math.max(140, Math.min(stage.w * 0.66, stage.h * 0.66, 300));
  const floorTop = stage.h * 0.62;
  const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
  const measureStage = () => stageRef.current?.measureInWindow((x, y) => (stageO.current = { x, y }));
  const moveMeng = (x: number, speed = 6) => {
    const range = Math.max(0, stage.w / 2 - mengSz * 0.42);
    const t = clamp(x, -range, range);
    if (Math.abs(t - posXv.current) > 4) setLook({ x: t > posXv.current ? 1 : -1, y: 0.2 });
    const dist = Math.abs(t - posXv.current);
    posXv.current = t;
    if (whoRef.current === 'dyno') {
      // a slow waddle with a little side-to-side sway
      Animated.spring(posX, { toValue: t, useNativeDriver: true, speed: Math.min(speed, 2), bounciness: 0 }).start();
      if (!reduced && dist > 20)
        Animated.sequence([...[0.5, -0.5, 0.5, -0.5, 0.5, -0.5].map((to) => Animated.timing(lean, { toValue: to, duration: 220, useNativeDriver: true })), Animated.timing(lean, { toValue: 0, duration: 200, useNativeDriver: true })]).start();
      return;
    }
    Animated.spring(posX, { toValue: t, useNativeDriver: true, speed, bounciness: 4 }).start();
  };
  const head = () => ({ x: stage.w / 2 + posXv.current, y: stage.h * 0.96 - mengSz * 0.55 });
  const toyTo = (x: number, y: number, speed = 5) => {
    toyV.current = { x, y };
    Animated.parallel([
      Animated.spring(toyX, { toValue: x, useNativeDriver: true, speed, bounciness: 8 }),
      Animated.spring(toyY, { toValue: y, useNativeDriver: true, speed, bounciness: 8 }),
    ]).start();
  };
  const toySet = (x: number, y: number) => {
    toyV.current = { x, y };
    toyX.setValue(x);
    toyY.setValue(y);
  };
  const reward = (n = 2) => setState((s) => ({ ...s, pet: { ...s.pet, happiness: Math.min(100, s.pet.happiness + n) } }));
  const CATCH_LINES = ['Pounce! 🐾', 'Got it!', 'Again, again!', 'Did you see that jump?', 'Too fast for you? 😼'];
  const caught = (x: number, y: number) => {
    feel('cheer', 1200);
    doHop(1.3);
    doWiggle(0.5);
    playSfx('boing');
    buzz('success');
    reward(2);
    spawn(x, y, 'star', BRAND, 2);
    setLine(CATCH_LINES[Math.floor(Math.random() * CATCH_LINES.length)]);
  };
  const scratchBox = () => {
    touched();
    feel('scratch', 3000);
    setLook({ x: 1, y: 0.4 });
    reward(3);
    [0, 950, 1900].forEach((ms) => setTimeout(() => playSfx('scratch'), ms));
    [500, 1200, 1900, 2600].forEach((ms) => setTimeout(() => setMarks((m) => Math.min(9, m + 1)), ms));
    if (!reduced)
      Animated.sequence(
        Array.from({ length: 12 }, (_, i) => Animated.timing(boxShake, { toValue: i === 11 ? 0 : i % 2 ? -1 : 1, duration: 240, useNativeDriver: true })),
      ).start();
    setTimeout(() => {
      setLook({ x: 0, y: 0 });
      setLine(['Scritch scritch… perfect box.', 'Best. Box. Ever. 📦', 'My claws feel amazing now!'][Math.floor(Math.random() * 3)]);
    }, 3000);
  };
  const hugTeddy = () => {
    touched();
    feel('love', 2600);
    setLook({ x: 1, y: 0.3 });
    reward(3);
    playSfx('purr');
    buzz('light');
    const c = center();
    spawn(c.x + mengSz * 0.25, c.y - 10, 'heart', '#E0457B', 3);
    if (!reduced)
      Animated.sequence([1, -1, 0.6, 0].map((to) => Animated.timing(boxShake, { toValue: to, duration: 180, useNativeDriver: true }))).start();
    setTimeout(() => {
      setLook({ x: 0, y: 0 });
      setLine(['Best cuddle buddy ever. 💕', 'Squeeze! He smells like you.', 'Teddy and I are a team now.'][Math.floor(Math.random() * 3)]);
    }, 2600);
  };
  // Yarn: after a throw, Meng runs over and bats it somewhere else.
  const chaseYarn = () => {
    const target = toyV.current;
    setTimeout(() => moveMeng(target.x - stage.w / 2, 5), 250);
    setTimeout(() => {
      if (playRef.current !== 'fling') return;
      const near = Math.abs(stage.w / 2 + posXv.current - toyV.current.x) < mengSz * 0.55;
      if (near && whoRef.current === 'dyno') {
        // Dyno doesn't chase. She sits on it.
        feel('happy', 2500);
        if (!reduced) Animated.sequence([Animated.timing(squash, { toValue: 1, duration: 160, useNativeDriver: true }), Animated.spring(squash, { toValue: 0, useNativeDriver: true, speed: 8, bounciness: 10 })]).start();
        playSfx('boing');
        reward(2);
        setLine(['Mine now. I\'m sitting on it.', 'Hm. Comfy.', 'Chasing is for kittens.'][Math.floor(Math.random() * 3)]);
      } else if (near) {
        caught(toyV.current.x, toyV.current.y - 30);
        const away = toyV.current.x > stage.w / 2 ? stage.w * (0.1 + Math.random() * 0.25) : stage.w * (0.65 + Math.random() * 0.25);
        setTimeout(() => toyTo(away, clamp(floorTop + 40 + Math.random() * (stage.h - floorTop - 80), floorTop + 30, stage.h - 30), 4), 250);
      } else setLine('Too far! Throw it closer to me 🧶');
    }, 1150);
  };
  function startPlay(id: string) {
    touched();
    setPlay(id);
    setMarks(0);
    setTempMood(null);
    setNapping(false);
    setBoxNap(false);
    napTaps.current = 0;
    busy.current = false;
    const k = playOf(id);
    const nm = PET_ITEMS.find((x) => x.id === id)?.name.toLowerCase() ?? 'toy';
    if (k === 'fling') {
      toySet(stage.w / 2 + mengSz * 0.55, stage.h * 0.86);
      setLine(`Fling the ${nm} with your finger! I'll chase it`);
    } else if (k === 'wand') {
      toySet(stage.w * 0.78, stage.h * 0.3);
      setLine(`Wave the ${nm} around… I'm watching it 👀`);
    } else if (k === 'scurry') {
      toySet(stage.w * 0.18, stage.h * 0.9);
      setLine('A mouse!! Tap it to make it run 🐭');
    } else if (k === 'flutter') {
      toySet(stage.w * 0.2, stage.h * 0.4);
      setLine("A butterfly! I'll jump for it. Tap it to make it fly away 🦋");
    } else if (k === 'cuddle') {
      moveMeng(-mengSz * 0.2);
      setTimeout(hugTeddy, 450);
      setLine('A teddy bear! Tap it for a big hug 🧸');
    } else if (k === 'nibble') {
      moveMeng(0);
      setTimeout(nibble, 450);
      setLine(who === 'marble' ? "Paper. My favorite. Don't tell anyone." : 'Old notes! Tap them for more nibbling 📝');
    } else if (k === 'hide') {
      moveMeng(0);
      setTimeout(() => {
        playSfx('boing');
        if (who === 'marble') napOn();
      }, 500);
      setLine(who === 'marble' ? 'Zzz… from inside the bag. Not moving.' : "You can't see me. Tap the bag 🛍️");
    } else if (who === 'marble' || Math.random() < 0.5) {
      // the box: a nap (always for Marble) or a scratch, 50/50
      setBoxNap(true);
      moveMeng(0);
      setTimeout(napOn, 500);
      setLine(who === 'marble' ? 'This box is mine now. Not moving.' : 'A box… perfect for a nap. Zzz 📦');
    } else {
      moveMeng(-mengSz * 0.2);
      setTimeout(scratchBox, 450);
      setLine('A box!! Scritch scritch scritch 📦');
    }
  }
  /** Curl up on the toy. Tap the cat to wake her (Marble needs three taps). */
  function napOn() {
    setNapping(true);
    setTempMood('sleep');
    busy.current = true;
    if (moodTimer.current) clearTimeout(moodTimer.current);
    playSfx('purr');
  }
  /** Old notes: she holds the paper and bites the corner. Each nibble leaves a bite mark. */
  function nibble() {
    touched();
    feel('eat', 2600);
    let n = 0;
    const t = setInterval(() => {
      setChew((c) => !c);
      if (n % 2 === 0) setMarks((m) => Math.min(6, m + 1));
      if (++n >= 8) {
        clearInterval(t);
        setChew(false);
        playSfx('purr');
        if (whoRef.current === 'marble') setTimeout(() => (playRef.current === 'nibble' ? (napOn(), setLine('Zzz… on my notes. Not moving.')) : null), 900);
        else setLine(['Chomp. Delicious homework.', 'Tastes like a quiz.', 'Crunchy paper! More!'][Math.floor(Math.random() * 3)]);
      }
    }, 300);
    playSfx('chomp');
    reward(2);
  }
  const rustleBag = () => {
    touched();
    playSfx('scratch');
    buzz('light');
    reward(1);
    if (!reduced) Animated.sequence([1, -1, 0.7, -0.7, 0].map((to) => Animated.timing(boxShake, { toValue: to, duration: 140, useNativeDriver: true }))).start();
    setLine(whoRef.current === 'marble' ? 'Zzz… (the bag snores)' : ['*rustle rustle*', "Nobody's in here.", 'Hehe. You found my paws.'][Math.floor(Math.random() * 3)]);
  };
  const endPlay = () => {
    setPlay(null);
    setNapping(false);
    setTempMood(null);
    busy.current = false;
    moveMeng(0);
    setTimeout(() => setLook({ x: 0, y: 0 }), 600);
    setLine('That was fun! Thank you 💕');
  };

  // The mouse scurries around on its own; Meng chases it.
  useEffect(() => {
    if (playK !== 'scurry' || !stage.w) return;
    const t = setInterval(() => {
      const from = toyV.current.x;
      const to = clamp(from + (Math.random() < 0.5 ? -1 : 1) * stage.w * (0.25 + Math.random() * 0.35), 30, stage.w - 30);
      setMouseLeft(to < from);
      toyV.current = { x: to, y: toyV.current.y };
      Animated.timing(toyX, { toValue: to, duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start();
      playSfx('squeak');
      setTimeout(() => fns2.current.moveMeng(to - stage.w / 2, 4), 250);
      setTimeout(() => {
        if (playRef.current !== 'scurry') return;
        if (Math.abs(stage.w / 2 + posXv.current - toyV.current.x) < mengSz * 0.4) {
          fns2.current.caught(toyV.current.x, toyV.current.y - 30);
          setLine('Caught it! …and it slipped away again 🐭');
        }
      }, 1100);
    }, 1700);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playK, stage.w, stage.h]);

  // The butterfly flutters around in the air; Meng hops after it.
  const flutterTo = (x: number, y: number) => {
    toyV.current = { x, y };
    Animated.parallel([
      Animated.timing(toyX, { toValue: x, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(toyY, { toValue: y, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]).start();
  };
  const fns3 = useRef({ flutterTo });
  fns3.current = { flutterTo };
  useEffect(() => {
    if (playK !== 'flutter' || !stage.w) return;
    const t = setInterval(() => {
      const x = clamp(30 + Math.random() * (stage.w - 60), 30, stage.w - 30);
      const y = stage.h * (0.25 + Math.random() * 0.35);
      fns3.current.flutterTo(x, y);
      setTimeout(() => fns2.current.moveMeng(x - stage.w / 2, 4), 300);
      setTimeout(() => {
        if (playRef.current !== 'flutter') return;
        const h = fns2.current.head();
        if (Math.abs(h.x - toyV.current.x) < mengSz * 0.35) {
          fns2.current.caught(toyV.current.x, toyV.current.y);
          setLine('Almost had it! It fluttered away 🦋');
        }
      }, 1300);
    }, 2000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playK, stage.w, stage.h]);
  // ---------- signature moves: every cat has her own little idle habit ----------
  const say = (t: string, ms = 0) => (ms ? setTimeout(() => setLine(t), ms) : setLine(t));
  const glance = (x: number, y: number, ms: number) => {
    setLook({ x, y });
    setTimeout(() => setLook({ x: 0, y: 0 }), ms);
  };
  const tilt = (to: number, ms = 600) =>
    Animated.sequence([Animated.timing(lean, { toValue: to, duration: ms, useNativeDriver: true }), Animated.delay(900), Animated.timing(lean, { toValue: 0, duration: ms, useNativeDriver: true })]).start();
  const fade = (to: number, ms = 500) => Animated.timing(ghost, { toValue: to, duration: ms, useNativeDriver: true }).start();
  const signature = () => {
    const c = center();
    const id = whoRef.current;
    busy.current = true;
    setTimeout(() => (busy.current = false), 3200);
    switch (id) {
      case 'meng': // turns her nose up, then sneaks a look back
        glance(-1, -0.4, 1300);
        feel('think', 1300);
        say("Hmph. I wasn't watching you.");
        setTimeout(() => feel('love', 1200), 1400);
        break;
      case 'tuxedo': // politely lost in his own home
        moveMeng(-stage.w * 0.22, 3);
        feel('think', 2600);
        setTimeout(() => glance(1, -0.2, 700), 900);
        setTimeout(() => moveMeng(0, 3), 1900);
        say('Is this… the kitchen? Excuse me.');
        break;
      case 'orangina': // inspects the floor for snacks
        glance(0, 1, 2000);
        setChew(true);
        setTimeout(() => setChew(false), 400);
        setTimeout(() => setChew(true), 800);
        setTimeout(() => setChew(false), 1200);
        say('Testing the floor… for snacks.');
        break;
      case 'whitey': // finds a sunbeam and rolls into it
        spawn(c.x - 40, c.y - 50, 'sparkle', '#F6E08F', 3);
        feel('purr', 2600);
        tilt(0.8, 500);
        say('Found a sunbeam. Mine now.');
        break;
      case 'dost': // night patrol, left and right
        moveMeng(-stage.w * 0.2, 2);
        glance(-1, 0, 1000);
        setTimeout(() => {
          moveMeng(stage.w * 0.2, 2);
          glance(1, 0, 1000);
        }, 1200);
        setTimeout(() => moveMeng(0, 2), 2400);
        say('Night shift. All clear.');
        break;
      case 'expen': // vanishes and turns up somewhere else
        fade(0, 600);
        setTimeout(() => {
          const side = posXv.current > 0 ? -1 : 1;
          posXv.current = side * stage.w * 0.18;
          posX.setValue(posXv.current);
          fade(1, 600);
          say('…');
        }, 900);
        setTimeout(() => moveMeng(0, 3), 2600);
        break;
      case 'lori': // kneads an invisible lap
        feel('purr', 2800);
        spawn(c.x, c.y - 30, 'heart', '#F5B3C8', 2);
        say('Is that a lap? Is it free?');
        break;
      case 'chubbs': // shows off the famous belly
        doStretch();
        feel('cheer', 1600);
        playSfx('meow');
        spawn(c.x, c.y - 40, 'crown', '#F6AE68', 1);
        say('Behold. The belly.');
        break;
      case 'renji': // the loudest meow in the house
        playSfx('meow');
        setTimeout(() => playSfx('meow'), 450);
        doRumble();
        feel('cheer', 1500);
        spawn(c.x, c.y - 40, 'music', '#F6AE68', 3);
        say('MEOW!! (That was a normal meow.)');
        break;
      case 'sushi': // crochets one more row
        glance(0, 0.8, 2000);
        doWiggle(0.3);
        setTimeout(() => doWiggle(0.3), 700);
        spawn(c.x + 30, c.y + 20, 'yarn', '#E5A2F2', 1);
        say('One more row… and one more…');
        break;
      case 'tilapia': // smells fish from the kitchen
        glance(1, -0.2, 1800);
        feel('hungry', 1800);
        spawn(c.x + 60, c.y - 20, 'fish', '#A9D3FF', 2);
        say('I smell fish. Somewhere. Always.');
        break;
      case 'intra': // half midnight, half marmalade: leans both ways
        feel('think', 2200);
        tilt(-0.6, 400);
        setTimeout(() => tilt(0.6, 400), 1300);
        say('Half of me wants a nap. The other half too.');
        break;
      case 'bella': // fluffs up
        doStretch();
        setTimeout(doStretch, 650);
        spawn(c.x, c.y - 40, 'sparkle', '#EDE6F2', 3);
        say('Fluffed. Perfect.');
        break;
      case 'daro': // perks up his tall ears, then a slow, happy blink
        glance(1, -0.6, 900);
        setTimeout(() => glance(-1, -0.6, 900), 950);
        setTimeout(() => feel('purr', 1400), 1900);
        spawn(c.x, c.y - 40, 'star', '#F6E08F', 2);
        say('Ears up. All clear. Nap time?');
        break;
      case 'lily': // escapes off the edge, then comes back
        Animated.timing(posX, { toValue: stage.w * 0.7, duration: 700, easing: Easing.in(Easing.quad), useNativeDriver: true }).start();
        fade(0, 700);
        say('Escaping. Bye!');
        setTimeout(() => {
          posXv.current = -stage.w * 0.7;
          posX.setValue(posXv.current);
          fade(1, 400);
          moveMeng(0, 4);
          say('…and back. You missed me.');
        }, 1600);
        break;
      case 'muning': // watches everything, then remembers it
        glance(-1, 0.2, 700);
        setTimeout(() => glance(1, 0.2, 700), 750);
        setTimeout(() => feel('think', 1400), 1500);
        spawn(c.x, c.y - 40, 'eye', '#E8B23A', 1);
        say('Saw that. And that. Remembering everything.');
        break;
      case 'marble': // nods off mid-sit
        feel('drowsy', 2600);
        Animated.sequence([Animated.timing(squash, { toValue: 0.4, duration: 1100, useNativeDriver: true }), Animated.spring(squash, { toValue: 0, useNativeDriver: true, speed: 10, bounciness: 8 })]).start();
        say('Zzz… huh? I\'m awake. Totally.');
        break;
      case 'dyno': // a slow, heavy plop
        Animated.sequence([Animated.timing(squash, { toValue: 1, duration: 300, useNativeDriver: true }), Animated.delay(800), Animated.spring(squash, { toValue: 0, useNativeDriver: true, speed: 6, bounciness: 4 })]).start();
        feel('happy', 1800);
        say('Hm.');
        break;
      case 'octocat': // wiggles every tentacle
        doWiggle(1);
        setTimeout(() => doWiggle(0.8), 600);
        spawn(c.x, c.y - 40, 'code', '#A6E8BC', 2);
        say('Blub! Pushing a commit.');
        break;
      default: // MengV1 and anyone new: a happy little hop
        doHop(1);
        feel('wave', 1500);
        say('Still here, since version one!');
    }
  };
  const sigRef = useRef(signature);
  sigRef.current = signature;
  const fns2 = useRef({ moveMeng, caught, head });
  fns2.current = { moveMeng, caught, head };

  // Yarn ball: drag and fling it.
  const toyApi = useRef({ chaseYarn, toyTo, toySet, measureStage, head, caught, moveMeng, stage, floorTop, mengSz });
  toyApi.current = { chaseYarn, toyTo, toySet, measureStage, head, caught, moveMeng, stage, floorTop, mengSz };
  const yarnGrab = useRef({ moved: 0, sx: 0, sy: 0 });
  const yarnResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        toyApi.current.measureStage();
        toyX.stopAnimation();
        toyY.stopAnimation();
        yarnGrab.current = { moved: 0, sx: e.nativeEvent.pageX, sy: e.nativeEvent.pageY };
      },
      onPanResponderMove: (e) => {
        const { pageX, pageY } = e.nativeEvent;
        yarnGrab.current.moved = Math.max(yarnGrab.current.moved, Math.hypot(pageX - yarnGrab.current.sx, pageY - yarnGrab.current.sy));
        const A = toyApi.current;
        toySet(Math.max(30, Math.min(A.stage.w - 30, pageX - stageO.current.x)), Math.max(30, Math.min(A.stage.h - 30, pageY - stageO.current.y)));
      },
      onPanResponderRelease: (_e, g) => {
        const A = toyApi.current;
        let vx = g.vx;
        let vy = g.vy;
        if (yarnGrab.current.moved < 10) {
          vx = (Math.random() < 0.5 ? -1 : 1) * (0.8 + Math.random());
          vy = -0.3;
        }
        const tx = Math.max(30, Math.min(A.stage.w - 30, toyV.current.x + vx * 320));
        const ty = Math.max(A.floorTop + 30, Math.min(A.stage.h - 30, toyV.current.y + vy * 200));
        A.toyTo(tx, ty, 4);
        playSfx('tap');
        A.chaseYarn();
      },
    }),
  ).current;

  // Feather wand: drag it around; Meng swats when it's near her head.
  const featherResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => toyApi.current.measureStage(),
      onPanResponderMove: (e) => {
        const A = toyApi.current;
        const x = Math.max(28, Math.min(A.stage.w - 28, e.nativeEvent.pageX - stageO.current.x));
        const y = Math.max(28, Math.min(A.stage.h - 28, e.nativeEvent.pageY - stageO.current.y));
        toySet(x, y);
        const h = A.head();
        setLook({ x: Math.max(-1, Math.min(1, (x - h.x) / (A.mengSz * 0.5))), y: Math.max(-1, Math.min(1, (y - h.y) / (A.mengSz * 0.5))) });
        const now = Date.now();
        if (now - lastWalk.current > 500) {
          lastWalk.current = now;
          A.moveMeng((x - A.stage.w / 2) * 0.6, 4);
        }
        if (Math.hypot(x - h.x, y - h.y) < A.mengSz * 0.4 && now - lastSwat.current > 1000) {
          lastSwat.current = now;
          A.caught(x, y);
        }
      },
    }),
  ).current;

  const latest = useRef({ petTick, give, measure, cur, hopTap: () => {}, track: (_x: number, _y: number) => {}, endTrack: () => {} });
  latest.current = {
    petTick,
    give,
    measure,
    cur,
    hopTap: () => {
      if (sleeping || dozing) return;
      doSquish();
      const now = Date.now();
      recentTaps.current = [...recentTaps.current.filter((t) => now - t < 2000), now];
      if (recentTaps.current.length >= 4) {
        recentTaps.current = [];
        feel('cheer', 1800);
        doWiggle();
        playSfx('boing');
        setLine('Hehe, that tickles! 😹');
      } else playSfx('meow');
    },
    track: (px: number, py: number) => {
      touched();
      const m = mengRect.current;
      if (!m.w) return;
      const cx = m.x + m.w / 2;
      const cy = m.y + m.h * 0.4;
      const lx = Math.max(-1, Math.min(1, (px - cx) / (m.w * 0.6)));
      setLook({ x: lx, y: (py - cy) / (m.h * 0.6) });
      lean.setValue(lx);
      const near = Math.hypot(px - cx, py - cy) < m.w * 0.9;
      setAntic(!!cur && cur.kind === 'food' && near && !sleeping);
      if (dozing) setDozing(false);
    },
    endTrack: () => {
      setLook({ x: 0, y: 0 });
      setAntic(false);
      Animated.spring(lean, { toValue: 0, useNativeDriver: true, speed: 10, bounciness: 8 }).start();
    },
  };

  // Rub anywhere on Meng to pet her; a tap pets too.
  const rub = useRef({ dist: 0, moved: 0, lx: 0, ly: 0 });
  const rubResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        latest.current.measure();
        rub.current = { dist: 0, moved: 0, lx: e.nativeEvent.pageX, ly: e.nativeEvent.pageY };
      },
      onPanResponderMove: (e) => {
        const { pageX, pageY } = e.nativeEvent;
        const d = Math.hypot(pageX - rub.current.lx, pageY - rub.current.ly);
        rub.current = { ...rub.current, lx: pageX, ly: pageY, dist: rub.current.dist + d, moved: rub.current.moved + d };
        if (rub.current.dist > 60) {
          rub.current.dist = 0;
          latest.current.petTick(pageX - root.current.x, pageY - root.current.y);
        }
      },
      onPanResponderRelease: (e) => {
        if (rub.current.moved < 12) {
          latest.current.petTick(e.nativeEvent.pageX - root.current.x, e.nativeEvent.pageY - root.current.y);
          latest.current.hopTap();
        }
      },
    }),
  ).current;

  // The held item: drag it up onto Meng, or tap to give it.
  const hold = useRef({ x: 0, y: 0, moved: 0 });
  const itemResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !!latest.current.cur,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        latest.current.measure();
        hold.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY, moved: 0 };
      },
      onPanResponderMove: (e) => {
        const { pageX, pageY } = e.nativeEvent;
        hold.current.moved = Math.max(hold.current.moved, Math.hypot(pageX - hold.current.x, pageY - hold.current.y));
        if (hold.current.moved > 10) {
          setDrag({ x: pageX, y: pageY });
          latest.current.track(pageX, pageY);
        }
      },
      onPanResponderRelease: (e) => {
        setDrag(null);
        latest.current.endTrack();
        const it = latest.current.cur;
        if (!it) return;
        const { pageX, pageY } = e.nativeEvent;
        const m = mengRect.current;
        if (hold.current.moved <= 10) latest.current.give(it);
        else if (pageX >= m.x + posXv.current && pageX <= m.x + m.w + posXv.current && pageY >= m.y && pageY <= m.y + m.h) latest.current.give(it);
        else setLine('Bring it right up to me!');
      },
      onPanResponderTerminate: () => {
        setDrag(null);
        latest.current.endTrack();
      },
    }),
  ).current;

  const buy = (it: PetItem) => {
    if (pet.treats < it.cost) return;
    setState((s) => ({
      ...s,
      pet: {
        ...s.pet,
        treats: s.pet.treats - it.cost,
        inventory: it.kind === 'food' ? { ...(s.pet.inventory ?? {}), [it.id]: ((s.pet.inventory ?? {})[it.id] ?? 0) + 1 } : s.pet.inventory ?? {},
        toys: it.kind === 'toy' ? Array.from(new Set([...(s.pet.toys ?? []), it.id])) : s.pet.toys ?? [],
      },
    }));
    playSfx('correct');
  };

  const roomI = ROOMS.findIndex((r) => r.id === room);
  // ---------- visiting cats ----------
  // Now and then another unlocked cat drops by the living room. Renji and Daro are brothers:
  // when one is home, the other always visits, and they play together.
  const BROTHERS: Record<string, string> = { renji: 'daro', daro: 'renji' };
  const [visitor, setVisitor] = useState<string | null>(null);
  const visitorHop = useRef(new Animated.Value(0)).current;
  const homeCat = currentCat(state).id;
  const brothers = !!visitor && BROTHERS[homeCat] === visitor;
  useEffect(() => {
    if (room !== 'living') {
      setVisitor(null);
      return;
    }
    const others = unlockedCats(state).filter((id) => id !== homeCat);
    const bro = BROTHERS[homeCat];
    const pick: string | null = bro && (others as string[]).includes(bro) ? bro : others.length && Math.random() < 0.6 ? others[Math.floor(Math.random() * others.length)] : null;
    setVisitor(pick);
    if (!pick) return;
    // after the "Hi!" greeting, announce the visitor (the line stays until something else happens)
    const t = setTimeout(
      () =>
        setLine(
          BROTHERS[homeCat] === pick
            ? `${catById(pick).name} came over to see his brother! Tap ${catById(pick).name} so they can play 💕`
            : `${greetLine(pick)} Tap them to play together.`,
        ),
      2600,
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room, homeCat]);
  const hopVisitor = () => {
    if (reduced) return;
    visitorHop.setValue(0);
    Animated.sequence([
      Animated.timing(visitorHop, { toValue: 1, duration: 150, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.spring(visitorHop, { toValue: 0, useNativeDriver: true, speed: 14, bounciness: 12 }),
    ]).start();
  };
  const visitorSpot = () => ({ x: stageO.current.x - root.current.x + stage.w * 0.26, y: stageO.current.y - root.current.y + stage.h * 0.6 });
  // Tap the visitor: both cats play together for a few seconds, then the visitor waves and heads home.
  const visitorX = useRef(new Animated.Value(0)).current;
  const [visitorPlaying, setVisitorPlaying] = useState(false);
  const greetVisitor = () => {
    if (!visitor || visitorPlaying) return;
    touched();
    setVisitorPlaying(true);
    busy.current = true;
    playSfx('meow');
    buzz('light');
    const name = catById(visitor).name;
    const lines = brothers
      ? [`${name} and ${MASCOT_NAME} wrestle, then cuddle. Brothers!`, `${name} tags ${MASCOT_NAME}. You're it!`, `The brothers chase each other's tails 🐾`]
      : [`${name}: "${petLine(visitor)}"`, `${name} and ${MASCOT_NAME} play tag!`];
    setLine(lines[Math.floor(Math.random() * lines.length)]);
    const v = visitorSpot();
    const c = center();
    [0, 800, 1600].forEach((ms, i) =>
      setTimeout(() => {
        hopVisitor();
        setTimeout(() => doHop(0.9), 350);
        spawn(i % 2 ? c.x : v.x, (i % 2 ? c.y : v.y) - 10, 'heart', '#E0457B', 2);
      }, ms),
    );
    feel('cheer', 2400);
    setTimeout(() => {
      setLine(`${name} waves goodbye. See you soon! 👋`);
      const done = () => {
        setVisitor(null);
        setVisitorPlaying(false);
        busy.current = false;
        visitorX.setValue(0);
        moveMeng(0);
      };
      if (reduced) return done();
      Animated.timing(visitorX, { toValue: -stage.w, duration: 1100, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(done);
    }, 2700);
  };
  // While a cat visits, both sit side by side at the same size.
  const pairSize = Math.min(Math.max(140, Math.min(stage.w * 0.66, stage.h * 0.66, 300)), stage.w * 0.48);
  useEffect(() => {
    if (!stage.w) return;
    visitorX.setValue(0);
    if (visitor && !play) moveMeng(stage.w * 0.24);
    else if (!play) moveMeng(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visitor, play, stage.w]);

  const switchRoom = (d: number) => {
    touched();
    setRoom(ROOMS[(roomI + d + ROOMS.length) % ROOMS.length].id);
    setIdx(0);
    if (play) {
      setPlay(null);
      moveMeng(0);
    }
    setDozing(false);
    if (room === 'bedroom') setLightsOff(false);
  };
  const toggleLights = () => {
    touched();
    const off = !lightsOff;
    setLightsOff(off);
    setDozing(false);
    playSfx(off ? 'purr' : 'meow');
    if (off) setState((s) => ({ ...s, pet: { ...s.pet, happiness: Math.min(100, s.pet.happiness + 5) } }));
    else {
      setYawn(true);
      setTimeout(() => setYawn(false), 1100);
      doStretch();
    }
    setLine(null);
  };

  const mengSize = Math.max(140, Math.min(stage.w * 0.66, stage.h * 0.66, 300));
  const scale = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, sleepy ? 1.04 : 1.025] });
  const leftBtn = room === 'kitchen' ? { icon: 'bowl' as IconName, label: 'Pantry' } : room === 'living' ? { icon: 'box' as IconName, label: 'Toys' } : null;

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.surface }}>
      <View ref={rootRef} style={{ flex: 1 }} onLayout={() => measure()}>
        {/* status band: treats · meters · help, then the room switcher */}
        <View style={{ backgroundColor: colors.surface, borderBottomWidth: 2, borderBottomColor: colors.border, paddingHorizontal: space.md, paddingTop: space.xs, paddingBottom: space.sm, gap: space.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <View
              accessible
              accessibilityLabel={`${pet.treats} treats`}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.brandSoft, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 }}
            >
              <Icon name="fish" size={24} color={colors.accent} />
              <Txt bold>{pet.treats}</Txt>
            </View>
            <View style={{ flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
              <Meter icon="bowl" value={pet.fullness} label="Tummy" />
              <Meter icon="heart" value={pet.happiness} label="Happiness" />
            </View>
            <RoundBtn icon="paw" onPress={() => setSheet('cats')} size={44} a11y="Change cat" variant="soft" />
            <RoundBtn icon="help" onPress={() => setSheet('help')} size={44} a11y="How Meng's home works" variant="soft" />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <RoundBtn icon="back" onPress={() => switchRoom(-1)} size={44} a11y={`Go to ${ROOMS[(roomI + 2) % 3].name}`} variant="soft" />
            <View style={{ flex: 1, minWidth: 0, alignItems: 'center' }}>
              <Txt v="h2" center>{ROOMS[roomI].name}</Txt>
            </View>
            <RoundBtn icon="next" onPress={() => switchRoom(1)} size={44} a11y={`Go to ${ROOMS[(roomI + 1) % 3].name}`} variant="soft" />
          </View>
        </View>

        {/* the room */}
        <View
          ref={stageRef}
          style={{ flex: 1, overflow: 'hidden' }}
          onLayout={(e) => {
            setStage({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
            measureStage();
          }}
        >
          {stage.w > 0 ? <RoomArt room={room} w={stage.w} h={stage.h} dark={dark} lightsOff={lightsOff} /> : null}
          {playK === 'cuddle' ? (
            <Pressable
              onPress={hugTeddy}
              accessibilityRole="button"
              accessibilityLabel="Teddy bear. Tap for a hug"
              style={{ position: 'absolute', left: stage.w / 2 + mengSz * 0.12, bottom: stage.h * 0.04, width: mengSz * 0.5, height: mengSz * 0.5 }}
            >
              <Animated.View style={{ flex: 1, transformOrigin: '50% 100%', transform: [{ rotate: boxShake.interpolate({ inputRange: [-1, 1], outputRange: ['-6deg', '6deg'] }) }] }}>
                <Image source={ITEM_ART.teddy} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
              </Animated.View>
            </Pressable>
          ) : null}
          {playK === 'box' && !boxNap ? (
            <Pressable
              onPress={scratchBox}
              accessibilityRole="button"
              accessibilityLabel="Cardboard box. Tap for more scratching"
              style={{ position: 'absolute', left: stage.w / 2 + mengSz * 0.12, bottom: stage.h * 0.04, width: mengSz * 0.55, height: mengSz * 0.48 }}
            >
              <Animated.View style={{ flex: 1, transformOrigin: '50% 100%', transform: [{ rotate: boxShake.interpolate({ inputRange: [-1, 1], outputRange: ['-3deg', '3deg'] }) }] }}>
                <Svg width="100%" height="100%" viewBox="0 0 100 90">
                  <Path d="M6 30 L50 18 L94 30 L94 84 L50 90 L6 84 Z" fill="#C98B55" stroke="#1B1420" strokeWidth={4} strokeLinejoin="round" />
                  <Path d="M6 30 L50 42 L94 30 M50 42 L50 90" stroke="#1B1420" strokeWidth={3} fill="none" />
                  <Path d="M6 30 L-4 16 L40 6 L50 18 Z M94 30 L104 16 L60 6 L50 18 Z" fill="#DDA36D" stroke="#1B1420" strokeWidth={3} strokeLinejoin="round" />
                  {Array.from({ length: marks }, (_, i) => (
                    <Line key={i} x1={14 + (i % 3) * 9} y1={50 + Math.floor(i / 3) * 10} x2={22 + (i % 3) * 9} y2={62 + Math.floor(i / 3) * 10} stroke="#1B1420" strokeWidth={2.5} strokeLinecap="round" />
                  ))}
                </Svg>
              </Animated.View>
            </Pressable>
          ) : null}
          {visitor && !play && stage.w > 0 ? (
            <Pressable
              onPress={greetVisitor}
              accessibilityRole="button"
              accessibilityLabel={`${catById(visitor).name} is visiting. Tap to play together`}
              style={{ position: 'absolute', left: stage.w * 0.26 - pairSize / 2, bottom: stage.h * 0.04, width: pairSize, height: pairSize }}
            >
              <Animated.View style={{ transform: [{ translateX: visitorX }, { translateY: visitorHop.interpolate({ inputRange: [0, 1], outputRange: [0, -22] }) }] }}>
                <Mascot cat={visitor as CatId} mood={visitorPlaying ? 'cheer' : 'wave'} size={pairSize} tapToMeow={false} alive />
              </Animated.View>
            </Pressable>
          ) : null}
          <View pointerEvents="box-none" style={{ flex: 1, alignItems: 'center', justifyContent: 'space-between', paddingTop: space.sm, paddingBottom: stage.h * 0.04 }}>
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: 18,
                borderWidth: 2,
                borderColor: colors.brand,
                paddingHorizontal: 14,
                paddingVertical: 8,
                marginHorizontal: space.md,
                maxWidth: 440,
              }}
            >
              <Txt center>{line ?? baseLine}</Txt>
            </View>
            <View ref={mengRef} {...rubResponder.panHandlers} accessible accessibilityRole="button" accessibilityLabel={`${MASCOT_NAME}. Rub or tap to pet her.`}>
              <Animated.View
                style={{
                  opacity: ghost,
                  transform: [
                    { translateY: hop.interpolate({ inputRange: [0, 1], outputRange: [0, -24] }) },
                    { translateX: Animated.add(Animated.add(enter.interpolate({ inputRange: [0, 1], outputRange: [0, 90] }), shake.interpolate({ inputRange: [-1, 1], outputRange: [-5, 5] })), posX) },
                    { rotate: lean.interpolate({ inputRange: [-1, 1], outputRange: ['-9deg', '9deg'] }) },
                    { rotate: wiggle.interpolate({ inputRange: [-1, 1], outputRange: ['-7deg', '7deg'] }) },
                    { scaleY: Animated.multiply(scale, squash.interpolate({ inputRange: [-1, 0, 1], outputRange: [1.1, 1, 0.82] })) },
                    { scaleX: squash.interpolate({ inputRange: [-1, 0, 1], outputRange: [0.94, 1, 1.14] }) },
                  ],
                }}
              >
                <View style={{ opacity: playK === 'hide' ? 0 : 1 }}>
                  <Mascot mood={mood} size={visitor && !play ? pairSize : mengSize} blink={blink} chewOpen={chew || antic} tapToMeow={false} look={look} yawn={yawn} alive />
                </View>
              </Animated.View>
            </View>
          </View>
          {playK === 'box' && boxNap ? (
            // napping in the box: the box sits in front of her
            <Pressable
              onPress={() => petTick(stage.w / 2, stage.h * 0.75)}
              accessibilityRole="button"
              accessibilityLabel={`${MASCOT_NAME} is napping in the box. Tap to wake her`}
              style={{ position: 'absolute', left: stage.w / 2 - mengSize * 0.42, bottom: stage.h * 0.03, width: mengSize * 0.84, height: mengSize * 0.36 }}
            >
              <Svg width="100%" height="100%" viewBox="0 0 100 44" preserveAspectRatio="none">
                <Path d="M3 6 L97 6 L94 42 L6 42 Z" fill="#C98B55" stroke="#1B1420" strokeWidth={3} strokeLinejoin="round" />
                <Path d="M3 6 L-2 -4 M97 6 L102 -4 M50 6 V42" stroke="#1B1420" strokeWidth={2.5} />
              </Svg>
            </Pressable>
          ) : null}
          {playK === 'nibble' ? (
            <Pressable
              onPress={() => (napping ? petTick(stage.w / 2, stage.h * 0.7) : nibble())}
              accessibilityRole="button"
              accessibilityLabel={napping ? `${MASCOT_NAME} is napping on the notes. Tap to wake her` : 'Old notes. Tap for more nibbling'}
              style={{ position: 'absolute', left: stage.w / 2 - mengSize * 0.2, bottom: stage.h * 0.04 + (napping ? 0 : mengSize * 0.1), width: mengSize * 0.4, height: mengSize * 0.34 }}
            >
              <Svg width="100%" height="100%" viewBox="0 0 100 84">
                <Path d={notesPath(marks)} fill="#FFF8E6" stroke="#1B1420" strokeWidth={3} strokeLinejoin="round" />
                {[30, 44, 58].map((y) => (
                  <Path key={y} d={`M14 ${y} H70`} stroke="#8FB3E8" strokeWidth={2.5} />
                ))}
                <Path d="M14 18 H50" stroke="#E07A9B" strokeWidth={2.5} />
              </Svg>
            </Pressable>
          ) : null}
          {playK === 'hide' ? (
            // hiding in the paper bag: only her paws peek out underneath
            <Pressable
              onPress={rustleBag}
              accessibilityRole="button"
              accessibilityLabel={`${MASCOT_NAME} is hiding in the paper bag. Tap to rustle it`}
              style={{ position: 'absolute', left: stage.w / 2 - mengSize * 0.34, bottom: stage.h * 0.04, width: mengSize * 0.68, height: mengSize * 0.78 }}
            >
              <Animated.View style={{ flex: 1, transformOrigin: '50% 100%', transform: [{ rotate: boxShake.interpolate({ inputRange: [-1, 1], outputRange: ['-4deg', '4deg'] }) }] }}>
                <Svg width="100%" height="100%" viewBox="0 0 100 116">
                  {[30, 62].map((x) => (
                    <G key={x}>
                      <Ellipse cx={x + 4} cy={106} rx={13} ry={9} fill={catById(who).look.feet} stroke={catById(who).look.line} strokeWidth={2.5} />
                      <Path d={`M${x} 104 v5 M${x + 8} 104 v5`} stroke={catById(who).look.line} strokeWidth={1.8} strokeLinecap="round" />
                    </G>
                  ))}
                  <Path d="M10 8 L90 8 L96 102 L4 102 Z" fill="#C9A06E" stroke="#1B1420" strokeWidth={3} strokeLinejoin="round" />
                  <Path d="M10 8 L18 0 L26 8 L34 0 L42 8 L50 0 L58 8 L66 0 L74 8 L82 0 L90 8" fill="#B98D5C" stroke="#1B1420" strokeWidth={2.5} strokeLinejoin="round" />
                  <Path d="M30 40 q20 10 40 0" stroke="#8E6A42" strokeWidth={3} fill="none" strokeLinecap="round" />
                </Svg>
              </Animated.View>
            </Pressable>
          ) : null}
          {play && (playK === 'fling' || playK === 'wand' || playK === 'scurry' || playK === 'flutter') ? (
            <Animated.View
              {...(playK === 'fling' ? yarnResponder.panHandlers : playK === 'wand' ? featherResponder.panHandlers : {})}
              accessible
              accessibilityRole="button"
              accessibilityLabel={`${PET_ITEMS.find((x) => x.id === play)?.name}. ${playK === 'fling' ? 'Drag and fling it, or tap to toss it' : playK === 'wand' ? `Drag it around ${MASCOT_NAME}` : 'Tap to make it run'}`}
              onTouchEnd={
                playK === 'flutter'
                  ? () => {
                      playSfx('tap');
                      fns3.current.flutterTo(toyV.current.x < stage.w / 2 ? stage.w * 0.8 : stage.w * 0.2, stage.h * (0.2 + Math.random() * 0.3));
                    }
                  : playK === 'scurry'
                  ? () => {
                      playSfx('squeak');
                      const to = toyV.current.x < stage.w / 2 ? stage.w - 40 : 40;
                      setMouseLeft(to < toyV.current.x);
                      toyV.current = { x: to, y: toyV.current.y };
                      Animated.timing(toyX, { toValue: to, duration: 500, useNativeDriver: true }).start();
                      moveMeng(to - stage.w / 2, 5);
                    }
                  : undefined
              }
              style={{
                position: 'absolute',
                left: -40,
                top: -40,
                width: 80,
                height: 80,
                alignItems: 'center',
                justifyContent: 'center',
                transform: [{ translateX: toyX }, { translateY: toyY }, { scaleX: playK === 'scurry' && !mouseLeft ? -1 : 1 }],
              }}
            >
              <Image source={ITEM_ART[play]} style={{ width: 76, height: 76 }} resizeMode="contain" />
            </Animated.View>
          ) : null}
        </View>

        {/* bottom bar: pantry/toys · held item · shop */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: space.md,
            paddingVertical: space.sm,
            backgroundColor: colors.surface,
            borderTopWidth: 2,
            borderTopColor: colors.border,
            gap: space.xs,
          }}
        >
          {leftBtn ? (
            <RoundBtn icon={leftBtn.icon} label={leftBtn.label} onPress={() => setSheet('items')} a11y={`Open ${leftBtn.label}`} size={58} />
          ) : (
            <View style={{ minWidth: 58 }} />
          )}

          <View style={{ flex: 1, minWidth: 0, alignItems: 'center' }}>
            {play ? (
              <RoundBtn icon="box" label="Put away" onPress={endPlay} size={62} a11y="Put the toy away" />
            ) : room === 'bedroom' ? (
              <RoundBtn icon={lightsOff ? 'bulb' : 'moon'} label={lightsOff ? 'Lights on' : 'Lights off'} onPress={toggleLights} size={70} a11y={lightsOff ? 'Turn the lights on' : 'Turn the lights off for a nap'} />
            ) : cur ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'stretch' }}>
                <RoundBtn icon="back" onPress={() => setIdx((i) => i - 1)} size={42} a11y="Previous item" variant="soft" />
                <View
                  {...itemResponder.panHandlers}
                  accessible
                  accessibilityRole="button"
                  accessibilityLabel={`${cur.name}${cur.kind === 'food' ? `, ${inventory[cur.id]} left` : ''}. Tap to give it to ${MASCOT_NAME}, or drag it onto them`}
                  style={{ flex: 1, minWidth: 0, alignItems: 'center', opacity: drag ? 0.35 : 1 }}
                >
                  <Image source={ITEM_ART[cur.id]} style={{ width: 72, height: 72 }} resizeMode="contain" />
                  <Txt v="small" bold center>
                    {cur.name}
                    {cur.kind === 'food' ? ` ×${inventory[cur.id]}` : ''}
                  </Txt>
                </View>
                <RoundBtn icon="next" onPress={() => setIdx((i) => i + 1)} size={42} a11y="Next item" variant="soft" />
              </View>
            ) : (
              <Txt v="small" center color={colors.textMuted}>{room === 'kitchen' ? 'Pantry is empty' : 'No toys yet'}</Txt>
            )}
          </View>

          <RoundBtn icon="sparkle" label="Shop" onPress={() => setSheet('shop')} a11y="Open the shop" size={58} />
        </View>

        {particles.map((p) => (
          <Fx key={p.id} p={p} onDone={removeParticle} />
        ))}
        {drag && cur ? (
          <View pointerEvents="none" style={{ position: 'absolute', left: drag.x - root.current.x - 38, top: drag.y - root.current.y - 38 }}>
            <Image source={ITEM_ART[cur.id]} style={{ width: 76, height: 76 }} resizeMode="contain" />
          </View>
        ) : null}
      </View>

      <Sheet visible={sheet === 'shop'} title="Shop" onClose={() => setSheet(null)}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icon name="fish" size={28} color={colors.accent} />
          <Txt bold>{pet.treats} treats to spend</Txt>
        </View>
        <Txt v="small" color={colors.textMuted}>Earn treats by learning: +2 per new lesson, +1 per review, +5 per boss level.</Txt>
        <Kicker icon="bowl">Snacks (go to the kitchen pantry)</Kicker>
        {PET_ITEMS.filter((x) => x.kind === 'food').map((it) => (
          <BigButton
            key={it.id}
            label={it.name}
            sub={`${it.cost} ${it.cost === 1 ? 'treat' : 'treats'}, +${it.full} tummy. You have ${inventory[it.id] ?? 0}`}
            icon={it.icon}
            state={pet.treats < it.cost ? 'dim' : 'normal'}
            disabled={pet.treats < it.cost}
            onPress={() => buy(it)}
          />
        ))}
        <Kicker icon="box">Toys (live in the living room, yours forever)</Kicker>
        {PET_ITEMS.filter((x) => x.kind === 'toy').map((it) => {
          const owned = toys.includes(it.id);
          return (
            <BigButton
              key={it.id}
              label={owned ? `${it.name} ✓` : it.name}
              sub={owned ? 'Already in the toy box' : `${it.cost} treats, +${it.happy} happiness each play`}
              icon={it.icon}
              image={ITEM_ART[it.id]}
              state={owned || pet.treats < it.cost ? 'dim' : 'normal'}
              disabled={owned || pet.treats < it.cost}
              onPress={() => buy(it)}
            />
          );
        })}
      </Sheet>

      <Sheet visible={sheet === 'items'} title={room === 'kitchen' ? 'Pantry' : 'Toy box'} onClose={() => setSheet(null)}>
        {items.length ? (
          items.map((it, i) => (
            <BigButton
              key={it.id}
              label={it.name}
              sub={it.kind === 'food' ? `${inventory[it.id]} left, +${it.full} tummy` : `+${it.happy} happiness`}
              icon={it.icon}
              image={ITEM_ART[it.id]}
              state={cur?.id === it.id ? 'selected' : 'normal'}
              onPress={() => {
                setIdx(i);
                setSheet(null);
              }}
            />
          ))
        ) : (
          <>
            <Txt>{room === 'kitchen' ? 'The pantry is empty.' : 'No toys yet.'}</Txt>
            <BigButton label="Go to the shop" icon="sparkle" variant="primary" onPress={() => setSheet('shop')} />
          </>
        )}
      </Sheet>

      <Sheet visible={sheet === 'cats'} title="Change cat" onClose={() => setSheet(null)}>
        <CatPicker onChosen={() => setSheet(null)} />
      </Sheet>
      <Sheet visible={sheet === 'help'} title={`${MASCOT_NAME}'s home`} onClose={() => setSheet(null)}>
        <BigButton label="Change cat" sub="Unlock new cats as you learn" icon="paw" onPress={() => setSheet('cats')} />
        <Card>
          <Txt>• <Txt bold>Change cat:</Txt> tap the paw button at the top to pick another cat you've unlocked.</Txt>
          <Txt>• <Txt bold>Pet:</Txt> rub {MASCOT_NAME} with your finger (or tap her). She purrs and kneads!</Txt>
          <Txt>• <Txt bold>Feed:</Txt> in the Kitchen, slide the snack at the bottom up onto her, or just tap it. Use ‹ › to pick another snack.</Txt>
          <Txt>• <Txt bold>Play:</Txt> in the Living room, give her a toy, then play! Fling the yarn or ball, wave a wand near her, tap the mouse or butterfly to make it run, give her a teddy to hug, or watch her scratch the box.</Txt>
          <Txt>• <Txt bold>Nap:</Txt> in the Bedroom, tap the lamp.</Txt>
          <Txt>• <Txt bold>Shop:</Txt> spend the treats you earn from lessons.</Txt>
          <Txt>• <Txt bold>Her own life:</Txt> she stretches, yawns, chases butterflies, and dozes off if you leave her alone for a while.</Txt>
          <Txt>• <Txt bold>Secrets:</Txt> rub really fast, pet her for a long time, or tap her a few times quickly…</Txt>
        </Card>
        <Card>
          <Kicker icon="bowl">Tummy: {fullnessWord(pet.fullness)} ({pet.fullness}/100)</Kicker>
          <ProgressBar value={pet.fullness / 100} height={14} label="Tummy" />
          <Kicker icon="heart">Happiness: {happinessWord(pet.happiness)} ({pet.happiness}/100)</Kicker>
          <ProgressBar value={pet.happiness / 100} height={14} label="Happiness" />
        </Card>
        <ListenButton text={`Rub ${MASCOT_NAME} to pet her. In the kitchen, slide a snack up onto her or tap it. In the living room, toss her a toy. In the bedroom, tap the lamp for a nap. Spend treats from lessons in the shop.`} />
      </Sheet>
    </SafeAreaView>
  );
}
