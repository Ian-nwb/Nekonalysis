import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, PanResponder, Pressable, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Ellipse, G, Line, Path } from 'react-native-svg';
import { TimeOfDay, timeOfDay } from '../art/bits';
import type { PoseName } from '../art/poses';
import type { RoomId } from '../art/Rooms';
import { addFriend, BATH_LINES, decorOf, friendPoints, friendship, GameId, knows, PRACTICE, saveBest, Trick, TRICKS, tries } from '../catroom';
import { Icon, IconName } from '../components/Icon';
import { Sheet } from '../components/kit';
import { Mascot, Mood } from '../components/Mascot';
import { DressUp } from '../components/room/DressUp';
import { RoundBtn, useDark } from '../components/room/Frame';
import { Played, RoomGame } from '../components/room/Games';
import { OpenWorld } from '../components/room/OpenWorld';
import { ActionTile, artFit, RoomArt, RoomPanel, Shower, StatPill, TubArt } from '../components/room/RoomParts';
import { FriendSheet, Level, PlaySheet, PracticePaws, TrickSheet } from '../components/room/Sheets';
import { catById, CatId, currentCat, unlockedCats } from '../cats';
import { angryLine, foodLine, greetLine, petLine } from '../catLines';
import { dayStr, diffDays } from '../engine';
import { CatPicker } from './Cats';
import { BigButton, Card, Kicker, ListenButton, ProgressBar, realScale, Txt } from '../components/ui';
import { buzz } from '../haptics';
import { useReducedMotion } from '../motion';
import { Go } from '../nav';
import { ITEM_ART } from '../itemArt';
import { fullnessWord, happinessWord, PET_ITEMS, PetItem, playOf } from '../pet';
import { playSfx } from '../sfx';
import { useApp } from '../state';
import { BRAND, space } from '../theme';

// The cat's home: five cozy rooms. Feed, play, wash, dress up, teach tricks and invite friends. In Classic the status
// band sits on top; in the drawn looks the room fills the screen and everything floats on it.

const ROOMS: { id: RoomId; name: string }[] = [
  { id: 'living', name: 'Living room' },
  { id: 'kitchen', name: 'Kitchen' },
  { id: 'bath', name: 'Bathroom' },
  { id: 'bedroom', name: 'Bedroom' },
  { id: 'garden', name: 'Garden' },
];
type FxKind = 'float' | 'drop' | 'fly';
type Particle = { id: number; x: number; y: number; icon: IconName; color: string; kind: FxKind; size?: number; travel?: number; img?: string };
type Rect4 = { x: number; y: number; w: number; h: number };
/** dry tub, water in, all foamy, wet and waiting for the towel, clean */
type Bath = 'dry' | 'water' | 'foamy' | 'rinse' | 'wet' | 'clean';
const IDLE_ACTS = ['look', 'look', 'yawn', 'stretch', 'hop', 'peek', 'butterfly', 'wave', 'look', 'love'] as const;
// the drawn cats can also walk around and lie down
const IDLE_MORE = ['stroll', 'stroll', 'loaf', 'belly'] as const;
const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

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

export function MengScreen({ go }: { go: Go }) {
  const { state, setState, colors } = useApp();
  const me = currentCat(state);
  const MASCOT_NAME = me.name;
  const reduced = useReducedMotion();
  const insets = useSafeAreaInsets();
  const dark = useDark();
  const skin = colors.skin;
  // she is drawn with poses of her own
  const posed = !!skin;
  const pet = state.pet;
  const inventory = pet.inventory ?? {};
  const toys = pet.toys ?? [];
  const name = state.settings.name || 'Tori';

  const [room, setRoom] = useState<RoomId>('living');
  const [openWorld, setOpenWorld] = useState(false);
  const [time, setTime] = useState<TimeOfDay>(timeOfDay);
  const [lightsOff, setLightsOff] = useState(false);
  const [dozing, setDozing] = useState(false);
  const [tempMood, setTempMood] = useState<Mood | null>(null);
  const [line, setLine] = useState<string | null>(null);
  const [blink, setBlink] = useState(false);
  const [chew, setChew] = useState(false);
  const [idx, setIdx] = useState(0);
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [sheet, setSheet] = useState<'shop' | 'items' | 'help' | 'cats' | 'play' | 'tricks' | 'friends' | null>(null);
  const [game, setGame] = useState<GameId | null>(null);
  const [dress, setDress] = useState<'clothes' | 'rooms' | null>(null);
  const [training, setTraining] = useState<Trick | null>(null);
  const [bath, setBath] = useState<Bath>('dry');
  const [foam, setFoam] = useState(0);
  const [pose, setPose] = useState<PoseName | undefined>();
  const [walking, setWalking] = useState(false);
  const [flip, setFlip] = useState(false);
  const [frozen, setFrozen] = useState(false); // the statue trick
  const [stage, setStage] = useState({ w: 0, h: 0 });
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [yawn, setYawn] = useState(false);
  const [antic, setAntic] = useState(false); // mouth open, waiting for food
  const [play, setPlay] = useState<string | null>(null); // the toy being played with
  const playK = playOf(play);
  const [marks, setMarks] = useState(0);
  const [mouseLeft, setMouseLeft] = useState(false);

  const rootRef = useRef<React.ComponentRef<typeof View> | null>(null);
  const root = useRef({ x: 0, y: 0, w: 0 });
  const stand = useRef({ x: 0, y: 0, s: 0 }); // her box inside the room
  /** the same box on the screen, without the steps she took (posXv has those) */
  const mengRect = useMemo(
    () => ({
      get current(): Rect4 {
        const [o, b] = [stageO.current, stand.current];
        return { x: o.x + b.x, y: o.y + b.y, w: b.s, h: b.s };
      },
    }),
    [],
  );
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
  const spin = useRef(new Animated.Value(0)).current; // turning around: 1 is one whole turn
  const roll = useRef(new Animated.Value(0)).current;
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

  // The kitchen's bar holds the pantry.
  const items: PetItem[] = room === 'kitchen' ? PET_ITEMS.filter((x) => x.kind === 'food' && (inventory[x.id] ?? 0) > 0) : [];
  const cur = items.length ? items[((idx % items.length) + items.length) % items.length] : null;

  const sleeping = room === 'bedroom' && lightsOff;
  const sleepy = sleeping || dozing;
  const today = dayStr();
  const shiny = pet.bath?.[me.id] === today;
  const inTub = room === 'bath' && bath !== 'clean';
  // one flower for every day she learned in the last seven days
  const flowers = Math.min(7, state.daysDone.filter((d) => diffDays(d, today) >= 0 && diffDays(d, today) < 7).length);
  const baseMood: Mood = sleepy ? 'sleep' : room === 'bath' ? (bath === 'wet' ? 'drowsy' : bath === 'foamy' || bath === 'clean' ? 'purr' : 'happy') : pet.fullness < 30 ? 'hungry' : 'happy';
  const mood: Mood = antic ? 'eat' : tempMood ?? baseMood;
  const baseLine = sleeping
    ? 'Zzz… goodnight. Turn the lights on when it is time to play.'
    : dozing
      ? `${MASCOT_NAME} dozed off… rub gently to wake ${MASCOT_NAME} up.`
      : room === 'kitchen'
        ? pet.fullness < 30
          ? 'My tummy is rumbling! Something yummy? 🐟'
          : cur
            ? `Slide the ${cur.name.toLowerCase()} up to me, or just tap it.`
            : "The pantry is empty. Let's visit the shop!"
        : room === 'bath'
          ? { dry: BATH_LINES.start, water: BATH_LINES.water, foamy: BATH_LINES.rinse, rinse: 'Rain! Indoors!', wet: BATH_LINES.towel, clean: shiny ? BATH_LINES.done : 'Clean is my favorite color.' }[bath]
          : room === 'bedroom'
            ? 'Cozy time. Turn off the lights and I will nap.'
            : room === 'garden'
              ? flowers
                ? `${flowers} ${flowers === 1 ? 'flower' : 'flowers'} this week! One for every day you learned.`
                : 'Learn something today and a flower grows here.'
              : toys.length
                ? "Rub me for scritches, or let's play!"
                : "Rub me for scritches! Then let's play.";

  // Values the timers need without restarting.
  const playRef = useRef<string | null>(null);
  playRef.current = playK;
  const life = useRef({ sleeping, dozing, fullness: pet.fullness, room, still: false });
  life.current = { sleeping, dozing, fullness: pet.fullness, room, still: !!(game || dress || sheet || training) || room === 'bath' };
  // Marble sleeps more (and only half-wakes); Dyno waddles and sits on yarn.
  const who = me.id;
  const whoRef = useRef(who);
  whoRef.current = who;
  const napTaps = useRef(0);
  const posedRef = useRef(posed);
  posedRef.current = posed;
  const showOff = useRef<() => boolean>(() => false);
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
  /** hold a pose for a moment (only the drawn cats have poses) */
  const poseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const strike = (to: PoseName, ms: number) => {
    if (!posed) return;
    if (poseTimer.current) clearTimeout(poseTimer.current);
    setPose(to);
    poseTimer.current = setTimeout(() => setPose(undefined), ms);
  };
  /** turn around `turns` times; half a turn leaves her looking away for a moment */
  const whirl = (turns: number) => {
    if (reduced) return;
    spin.setValue(0);
    Animated.sequence([
      Animated.timing(spin, { toValue: turns, duration: 520 * turns, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ...(turns % 1 ? [Animated.delay(900), Animated.timing(spin, { toValue: 0, duration: 260, useNativeDriver: true })] : []),
    ]).start(() => spin.setValue(0));
  };
  const tumble = () => {
    if (reduced) return;
    roll.setValue(0);
    Animated.timing(roll, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start(() => roll.setValue(0));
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
    stageRef.current?.measureInWindow((x, y) => (stageO.current = { x, y }));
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

  const strollRef = useRef(() => {});
  const fns = useRef({ doHop, doWiggle, doStretch, doRumble, spawn, feel, measure, strike });
  fns.current = { doHop, doWiggle, doStretch, doRumble, spawn, feel, measure, strike };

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
      if (poseTimer.current) clearTimeout(poseTimer.current);
    },
    [],
  );

  // Walk in when the room changes; say hi when you arrive.
  useEffect(() => {
    setLine(null);
    setTime(timeOfDay());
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
      const L = life.current;
      if (L.still) lastAct.current = Date.now(); // she waits while you play a game or look at a list
      if (busy.current || playRef.current || L.still) return;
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
      const dice = Math.random();
      if (dice < 0.33) {
        sigRef.current();
        return;
      }
      // now and then she shows a trick she knows
      if (dice < 0.4 && showOff.current()) return;
      const a = pick<(typeof IDLE_ACTS)[number] | (typeof IDLE_MORE)[number]>(posedRef.current ? [...IDLE_ACTS, ...IDLE_MORE] : IDLE_ACTS);
      if (a === 'stroll') strollRef.current();
      else if (a === 'loaf') fns.current.strike('loaf', 4200);
      else if (a === 'belly') fns.current.strike('belly', 3000);
      else if (a === 'look') {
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
    if (room === 'bath' && (bath === 'water' || bath === 'foamy')) {
      scrub(0.09, x, y);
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
      setLine(angryLine(me.id, MASCOT_NAME));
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
      setLine(petLine(me.id));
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
    setLine(foodLine(me.id, it.line));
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
  const mengSz = skin ? clamp(Math.min(stage.w * 0.68, stage.h * 0.44), 140, 330) : Math.max(140, Math.min(stage.w * 0.66, stage.h * 0.66, 300));
  const F = artFit(stage.w, stage.h);
  const floorTop = skin ? F.y(474) : stage.h * 0.62;
  /** where her paws are: on the floor, in the tub, or on the bed when she sleeps */
  const ground = skin ? F.y(inTub ? 562 : sleeping ? 472 : 606) : stage.h * (inTub ? 0.82 : 0.96);
  const measureStage = () => stageRef.current?.measureInWindow((x, y) => (stageO.current = { x, y }));
  const shared = useRef(false);
  const moveMeng = (x: number, speed = 6) => {
    const range = Math.max(0, stage.w / 2 - mengSz * 0.42);
    // with a friend over she keeps to her side of the rug, and home is there
    const t = shared.current ? stage.w * 0.24 + clamp(x * 0.25, -stage.w * 0.06, stage.w * 0.05) : clamp(x, -range, range);
    if (Math.abs(t - posXv.current) > 4) setLook({ x: t > posXv.current ? 1 : -1, y: 0.2 });
    const dist = Math.abs(t - posXv.current);
    const goRight = t > posXv.current;
    posXv.current = t;
    if (posedRef.current && !reduced && dist > 12) {
      // the drawn cats really walk there, Dyno at her own speed
      setFlip(goRight);
      setWalking(true);
      const ms = clamp((dist / ((whoRef.current === 'dyno' ? 1.6 : speed) * 58)) * 1000, 220, 1700);
      Animated.timing(posX, { toValue: t, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: true }).start(({ finished }) => {
        if (!finished) return;
        setWalking(false);
        setFlip(false);
      });
      return;
    }
    if (whoRef.current === 'dyno') {
      // a slow waddle with a little side-to-side sway
      Animated.spring(posX, { toValue: t, useNativeDriver: true, speed: Math.min(speed, 2), bounciness: 0 }).start();
      if (!reduced && dist > 20)
        Animated.sequence([...[0.5, -0.5, 0.5, -0.5, 0.5, -0.5].map((to) => Animated.timing(lean, { toValue: to, duration: 220, useNativeDriver: true })), Animated.timing(lean, { toValue: 0, duration: 200, useNativeDriver: true })]).start();
      return;
    }
    Animated.spring(posX, { toValue: t, useNativeDriver: true, speed, bounciness: 4 }).start();
  };
  const head = () => ({ x: stage.w / 2 + posXv.current, y: ground - mengSz * 0.55 });
  strollRef.current = () => {
    const away = (posXv.current > 0 ? -1 : 1) * stage.w * (0.14 + Math.random() * 0.1);
    busy.current = true;
    moveMeng(away, 2.4);
    setTimeout(() => {
      busy.current = false;
      if (!playRef.current && !life.current.still) moveMeng(0, 2.4);
    }, 3600);
  };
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
      toySet(stage.w / 2 + mengSz * 0.55, ground - stage.h * 0.1);
      setLine(`Fling the ${nm} with your finger! I'll chase it`);
    } else if (k === 'wand') {
      toySet(stage.w * 0.78, stage.h * 0.3);
      setLine(`Wave the ${nm} around… I'm watching it 👀`);
    } else if (k === 'scurry') {
      toySet(stage.w * 0.18, ground - stage.h * 0.06);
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
      case 'panda': // one whole step, then a rest
        moveMeng(posXv.current + stage.w * 0.05, 1.2);
        setTimeout(() => {
          strike('loaf', 3200);
          feel('drowsy', 3000);
        }, 900);
        say('I moved one whole step today. Enough.');
        break;
      case 'pastilan': // rolls up like a little shell
        strike('curl', 3600);
        feel('purr', 3400);
        spawn(c.x, c.y - 20, 'heart', '#F5B3C8', 1);
        say('Tiny ball mode. Do not unroll.');
        break;
      case 'yellow': // goes and hides, then peeks out
        moveMeng(-stage.w * 0.5, 4);
        fade(0, 700);
        setTimeout(() => {
          fade(1, 500);
          glance(1, -0.1, 1500);
          say('…is it only you? Okay. Good.');
        }, 1500);
        setTimeout(() => moveMeng(0, 2.2), 2700);
        break;
      case 'scout': // checks every corner and reports back
        moveMeng(-stage.w * 0.24, 6);
        setTimeout(() => glance(-1, 0.6, 500), 500);
        setTimeout(() => moveMeng(stage.w * 0.24, 6), 1100);
        setTimeout(() => glance(1, -0.6, 500), 1900);
        setTimeout(() => {
          moveMeng(0, 6);
          say('Report: left corner, fine. Right corner, one sock.');
        }, 2500);
        say('Going on a mission!');
        break;
      case 'mendiola': // his ears catch every story in the building
        glance(-1, -0.7, 900);
        setTimeout(() => glance(1, -0.7, 1200), 1000);
        spawn(c.x + 40, c.y - 40, 'text', '#F6E08F', 2);
        setTimeout(() => feel('cheer', 1200), 2300);
        say('Shh. The neighbors are telling the good part.');
        break;
      case 'bridge': // tough for exactly one second
        feel('angry', 1300);
        setTimeout(() => {
          feel('love', 1600);
          say('…fine. You can sit here too.');
        }, 1500);
        say('This is my spot. Nobody sits here.');
        break;
      case 'motmot': // cannot see a thing through all that hair
        moveMeng(stage.w * 0.2, 3);
        setTimeout(() => {
          doRumble();
          playSfx('squeak');
          say('Oh! Sorry. …that was the wall.');
        }, 1100);
        setTimeout(() => moveMeng(0, 3), 2500);
        say('I know this room by heart. Watch.');
        break;
      case 'siopao': // checks a flyer, realizes it's blank, shrugs happily
        glance(0, 0.8, 1200);
        setTimeout(() => {
          doHop(0.8);
          feel('happy', 1600);
          spawn(c.x + 28, c.y - 20, 'text', '#F6AE68', 1);
          say('Flyer check: blank on both sides. Perfect.');
        }, 1250);
        break;
      case 'tori': // goes over her notes one more time
        glance(0, 0.9, 1700);
        spawn(c.x + 30, c.y + 10, 'book', '#E5A2F2', 1);
        setTimeout(() => feel('cheer', 1400), 1900);
        say('One more page… done! Now we can play.');
        break;
      case 'gitcat': // both ends of his tail go their own way
        whirl(2);
        setTimeout(() => spawn(c.x - 40, c.y - 10, 'code', '#2FC39B', 1), 500);
        setTimeout(() => spawn(c.x + 40, c.y - 10, 'code', '#FF8566', 1), 900);
        say('I chased both ends of my tail. Merge conflict.');
        break;
      case 'octocat':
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
  /** How a trick looks: when it works, and the two times it doesn't. */
  const perform = (t: Trick, ok: boolean, miss: number) => {
    const c = center();
    const cheer = () => {
      spawn(c.x, c.y - 30, 'star', '#F6E08F', 3);
      playSfx('boing');
      buzz('light');
    };
    if (t === 'highfive') {
      if (ok) {
        strike('wave', 1900);
        feel('wave', 1900);
        doHop(0.5);
        cheer();
      } else if (!miss) glance(0.6, 1, 1500);
      else {
        feel('think', 1500);
        doWiggle(0.4);
      }
    } else if (t === 'spin') {
      if (ok) {
        whirl(2);
        doHop(0.6);
        setTimeout(() => {
          feel('cheer', 1300);
          cheer();
        }, 1000);
      } else if (!miss) glance(-1, 0, 1500);
      else whirl(0.5);
    } else if (t === 'jump') {
      if (ok) {
        feel('cheer', 1500);
        doHop(4.2);
        cheer();
      } else if (!miss) doStretch();
      else doHop(0.35);
    } else if (t === 'stretch') {
      if (ok) {
        strike('stretch', 2400);
        feel('happy', 2400);
        if (!posed) doStretch();
        setTimeout(cheer, 500);
      } else if (!miss) {
        setYawn(true);
        setTimeout(() => setYawn(false), 1400);
      } else doStretch();
    } else if (t === 'roll') {
      if (ok) {
        strike('belly', 2300);
        tumble();
        setTimeout(() => {
          feel('love', 1500);
          cheer();
        }, 900);
      } else if (!miss) {
        strike('loaf', 2200);
        doSquish();
      } else {
        strike('belly', 2200);
        doWiggle(0.5);
      }
    } else if (ok) {
      // the statue: nothing moves at all
      setFrozen(true);
      setTimeout(() => {
        setFrozen(false);
        doHop(0.5);
        cheer();
      }, 2600);
    } else if (!miss) doWiggle(0.35);
    else {
      glance(1, -1, 700);
      setTimeout(() => doHop(1.4), 500);
    }
  };
  /** One try: two funny misses, then the trick is hers for good. */
  const command = (t: Trick) => {
    const T = TRICKS.find((x) => x.id === t)!;
    const before = tries(state, t);
    touched();
    setDozing(false);
    busy.current = true;
    const ok = before + 1 >= PRACTICE;
    playSfx('tap');
    if (before < PRACTICE)
      setState((s) => ({ ...s, pet: { ...s.pet, tricks: { ...(s.pet.tricks ?? {}), [t]: before + 1 }, happiness: Math.min(100, s.pet.happiness + 2) } }));
    setTimeout(() => {
      perform(t, ok, before);
      if (before + 1 === PRACTICE) {
        setTimeout(() => {
          setLine(T.done);
          playSfx('levelup');
          buzz('success');
          setState((s) => addFriend(s, me.id));
        }, t === 'statue' ? 2700 : 700);
        if (t === 'statue') setLine('…');
      } else setLine(ok ? pick(T.again) : T.tries[before]);
    }, 350);
    setTimeout(() => (busy.current = false), 3200);
  };
  showOff.current = () => {
    const known = TRICKS.filter((t) => knows(state, t.id));
    if (!known.length) return false;
    const t = pick(known);
    busy.current = true;
    perform(t.id, true, 0);
    setLine(pick(t.again));
    setTimeout(() => (busy.current = false), 3200);
    return true;
  };

  /** Bubbles: rub her, or tap Scrub. */
  const scrub = (n: number, x: number, y: number) => {
    const next = Math.min(1, foam + n);
    setFoam(next);
    feel('purr', 1400);
    buzz('light');
    spawn(x, y, 'sparkle', '#CFF1FF', 2);
    const now = Date.now();
    if (now - lastPurr.current > 1500) {
      lastPurr.current = now;
      playSfx('purr');
      setLine(pick(BATH_LINES.scrub));
    }
    if (next >= 1) {
      setBath('foamy');
      setLine(BATH_LINES.rinse);
    }
  };
  const bathStep = () => {
    touched();
    const c = center();
    if (bath === 'dry' || bath === 'clean') {
      setFoam(0);
      setBath('water');
      setLine(BATH_LINES.water);
      playSfx('boing');
    } else if (bath === 'water') scrub(0.26, c.x + (Math.random() - 0.5) * 90, c.y + 20);
    else if (bath === 'foamy') {
      setBath('rinse');
      moveMeng(stage.w * 0.13, 3); // under the shower
      setLine(null);
      playSfx('scratch');
      feel('dizzy', 2300);
      [500, 1000, 1500, 2000].forEach((ms, i) => setTimeout(() => setFoam(0.75 - i * 0.25), ms));
      setTimeout(() => {
        setBath('wet');
        moveMeng(0, 3);
        doRumble();
        setLine(BATH_LINES.towel);
      }, 2400);
    } else if (bath === 'wet') {
      doWiggle(1);
      setTimeout(() => doWiggle(0.8), 600);
      playSfx('scratch');
      setTimeout(() => {
        setBath('clean');
        setPose(undefined);
        feel('love', 2600);
        doHop(1);
        playSfx('complete');
        buzz('success');
        spawn(c.x, c.y - 10, 'sparkle', '#FFFFFF', 5);
        setLine(BATH_LINES.done);
        setState((s) => ({ ...s, pet: { ...s.pet, bath: { ...(s.pet.bath ?? {}), [me.id]: dayStr() }, happiness: Math.min(100, s.pet.happiness + 12) } }));
      }, 1300);
    }
  };
  const waterFlowers = () => {
    touched();
    playSfx('purr');
    buzz('light');
    [0, 1, 2, 3].forEach((i) => setTimeout(() => spawn(stage.w * (0.14 + i * 0.24), stageO.current.y - root.current.y + F.y(470), 'sparkle', '#9FE0FF', 2, 'drop', 20), i * 220));
    setLine(flowers >= 7 ? 'Seven flowers! The whole week is in bloom.' : flowers ? `Drip drip. ${flowers} of 7 flowers this week. One for every day you learn.` : 'Drip drip. Learn something today and a flower comes up.');
  };
  /** A game is over: keep her best, and maybe they are better friends now. */
  const played = (r: Played) => {
    setGame(null);
    touched();
    if (!r.score && !r.happy) return;
    const was = friendship(friendPoints(state, me.id));
    const now = friendship(friendPoints(state, me.id) + r.friend);
    setState((s) => {
      const t = addFriend(saveBest(s, r.game, r.score), me.id, r.friend);
      return { ...t, pet: { ...t.pet, happiness: Math.min(100, t.pet.happiness + r.happy) } };
    });
    feel('love', 2400);
    doHop();
    setLine(now.level > was.level ? `You and ${MASCOT_NAME}: ${now.name}! 💕` : pick(['That was so much fun!', 'Again tomorrow? Or now?', 'Best game ever. Until the next one.']));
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

  const latest = useRef({ petTick, give, measure, cur, greet: () => {}, hopTap: () => {}, track: (_x: number, _y: number) => {}, endTrack: () => {} });
  latest.current = {
    petTick,
    give,
    measure,
    cur,
    greet: () => greetVisitor(),
    hopTap: () => {
      if (sleeping || dozing || inTub) return;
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
  // when one is home, the other always visits, and they play together. Cats she invites stay until she says goodbye.
  const BROTHERS: Record<string, string> = { renji: 'daro', daro: 'renji' };
  const [visitor, setVisitor] = useState<string | null>(null);
  const [invited, setInvited] = useState(false);
  const [visitorWalk, setVisitorWalk] = useState<'in' | 'out' | null>(null);
  const visitorHop = useRef(new Animated.Value(0)).current;
  const homeCat = me.id;
  const brothers = !!visitor && BROTHERS[homeCat] === visitor;
  const here = !!visitor && (room === 'living' || (invited && room === 'garden')) && !play && !training;
  shared.current = here;
  const visitorLook = visitor ? catById(visitor).look : null;
  const visitorWalks = !!skin && !!visitorLook && !reduced;
  useEffect(() => {
    if (invited && visitor && visitor !== homeCat) return;
    setInvited(false);
    if (room !== 'living') {
      setVisitor(null);
      return;
    }
    const others = unlockedCats(state).filter((id) => id !== homeCat);
    const bro = BROTHERS[homeCat];
    const next: string | null = bro && (others as string[]).includes(bro) ? bro : others.length && Math.random() < 0.6 ? pick(others) : null;
    setVisitor(next);
    if (!next) return;
    // after the "Hi!" greeting, announce the visitor (the line stays until something else happens)
    const t = setTimeout(
      () =>
        setLine(
          BROTHERS[homeCat] === next
            ? `${catById(next).name} came over to see his brother! Tap ${catById(next).name} so they can play 💕`
            : `${greetLine(next)} Tap them to play together.`,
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
  const visitorSpot = () => ({ x: stageO.current.x - root.current.x + stage.w * 0.26, y: stageO.current.y - root.current.y + ground - stage.h * 0.36 });
  const visitorX = useRef(new Animated.Value(0)).current;
  const [visitorPlaying, setVisitorPlaying] = useState(false);
  /** the visitor heads home */
  const leave = () => {
    const done = () => {
      setVisitor(null);
      setInvited(false);
      setVisitorPlaying(false);
      setVisitorWalk(null);
      busy.current = false;
    };
    if (reduced) return done();
    if (visitorWalks) setVisitorWalk('out');
    Animated.timing(visitorX, { toValue: -stage.w, duration: visitorWalks ? 1700 : 1100, easing: visitorWalks ? Easing.linear : Easing.in(Easing.quad), useNativeDriver: true }).start(done);
  };
  // Tap the visitor: both cats play together for a few seconds. A cat who just dropped by then waves and heads home.
  const greetVisitor = () => {
    if (!visitor || visitorPlaying || visitorWalk) return;
    touched();
    setVisitorPlaying(true);
    busy.current = true;
    playSfx('meow');
    buzz('light');
    const name = catById(visitor).name;
    const lines = brothers
      ? [`${name} and ${MASCOT_NAME} wrestle, then cuddle. Brothers!`, `${name} tags ${MASCOT_NAME}. You're it!`, `The brothers chase each other's tails 🐾`]
      : [`${name}: "${petLine(visitor)}"`, `${name} and ${MASCOT_NAME} play tag!`];
    setLine(pick(lines));
    const was = friendship(friendPoints(state, visitor));
    const now = friendship(friendPoints(state, visitor) + 1);
    setState((s) => {
      const t = addFriend(s, visitor);
      return { ...t, pet: { ...t.pet, happiness: Math.min(100, t.pet.happiness + 4) } };
    });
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
      const up = now.level > was.level ? `${name} and ${MASCOT_NAME}: ${now.name}! 💕` : null;
      if (invited) {
        setLine(up ?? `${name} is not tired yet. Again?`);
        setVisitorPlaying(false);
        busy.current = false;
        return;
      }
      setLine(up ?? `${name} waves goodbye. See you soon! 👋`);
      leave();
    }, 2700);
  };
  const invite = (id: string) => {
    setSheet(null);
    touched();
    if (room !== 'living' && room !== 'garden') goRoom('living');
    setInvited(true);
    setVisitor(id);
    playSfx('meow');
    setTimeout(() => setLine(`${greetLine(id)} Tap ${catById(id).name} to play together.`), 500);
  };
  const sayBye = () => {
    setSheet(null);
    if (!visitor) return;
    setLine(`${catById(visitor).name} waves goodbye. See you soon! 👋`);
    leave();
  };
  // While a cat visits, both sit side by side at the same size.
  const pairSize = Math.min(mengSz, stage.w * 0.48);
  useEffect(() => {
    if (stage.w) moveMeng(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [here, !!play, stage.w]);
  useEffect(() => {
    if (!stage.w || !visitor) return;
    if (!visitorWalks) {
      visitorX.setValue(0);
      return;
    }
    visitorX.setValue(-stage.w * 0.8);
    setVisitorWalk('in');
    Animated.timing(visitorX, { toValue: 0, duration: 1500, easing: Easing.out(Easing.sin), useNativeDriver: true }).start(({ finished }) => finished && setVisitorWalk(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visitor, stage.w]);
  // somebody else naps on the cat tree: a different cat every day
  const lounger = useMemo(() => {
    const free = unlockedCats(state).filter((id) => id !== homeCat && id !== visitor);
    return free.length ? catById(free[diffDays('2026-01-01', today) % free.length]).look : undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [homeCat, visitor, today, state.completed.length]);
  const decor = useMemo(() => decorOf(state), [pet.decor]); // eslint-disable-line react-hooks/exhaustive-deps

  function goRoom(id: RoomId) {
    if (id === room) return;
    touched();
    setRoom(id);
    setIdx(0);
    if (play) setPlay(null);
    setTraining(null);
    setDozing(false);
    setNapping(false);
    setPose(undefined);
    setTempMood(null);
    busy.current = false;
    setLightsOff(false);
    if (id === 'bath') {
      setBath(shiny ? 'clean' : 'dry');
      setFoam(0);
    }
  }
  const near = (d: number) => ROOMS[(roomI + d + ROOMS.length) % ROOMS.length];
  const switchRoom = (d: number) => goRoom(near(d).id);
  /** toys are played with where there is a floor to run on */
  const openToy = (id: string) => {
    setSheet(null);
    const far = room !== 'living' && room !== 'garden';
    if (far) goRoom('living');
    setTimeout(() => latest.current.give(PET_ITEMS.find((x) => x.id === id)!), far ? 420 : 60);
  };
  const teach = (t: Trick) => {
    setSheet(null);
    const far = room !== 'living' && room !== 'garden';
    if (far) goRoom('living');
    setTimeout(() => {
      setTraining(t);
      setLine(TRICKS.find((x) => x.id === t)!.ask);
    }, far ? 420 : 0);
    setTimeout(() => again.current(t), far ? 1500 : 900);
  };
  const again = useRef(command);
  again.current = command;
  const toggleLights = () => {
    touched();
    const off = !lightsOff;
    setLightsOff(off);
    setDozing(false);
    setTempMood(null);
    setPose(undefined);
    playSfx(off ? 'purr' : 'meow');
    if (off) setState((s) => ({ ...s, pet: { ...s.pet, happiness: Math.min(100, s.pet.happiness + 5) } }));
    else {
      setYawn(true);
      setTimeout(() => setYawn(false), 1100);
      doStretch();
    }
    setLine(null);
  };

  const mengSize = here ? pairSize : inTub && skin ? F.k * 246 : mengSz; // in the tub she fits the tub
  stand.current = { x: stage.w / 2 - mengSize / 2, y: ground - mengSize, s: mengSize };
  const scale = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, sleepy ? 1.04 : 1.025] });
  const trick = training ? TRICKS.find((t) => t.id === training)! : null;

  // ---------- what the panel under the room offers ----------
  const playTile = <ActionTile art="feather" icon="feather" label="Play" onPress={() => setSheet('play')} a11y={`Play with ${MASCOT_NAME}`} />;
  const dressTile = <ActionTile art="bow" icon="bow" label="Dress up" onPress={() => setDress('clothes')} />;
  const row = (children: React.ReactNode) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>;
  const STEP: Record<Bath, { n: number; label: string; icon: IconName; sub?: string }> = {
    dry: { n: 1, label: 'Fill the tub', icon: 'bath' },
    water: { n: 2, label: 'Scrub', icon: 'sparkle', sub: `Or rub ${MASCOT_NAME} with your finger` },
    foamy: { n: 3, label: 'Rinse', icon: 'refresh' },
    rinse: { n: 3, label: 'Rinsing…', icon: 'refresh' },
    wet: { n: 4, label: 'Dry with the towel', icon: 'heart' },
    clean: { n: 4, label: 'Another bath', icon: 'bath', sub: 'All clean until tomorrow' },
  };
  const step = STEP[bath];
  const bar = play ? (
    skin ? (
      <BigButton label="Put the toy away" icon="box" onPress={endPlay} />
    ) : (
      <View style={{ alignItems: 'center' }}>
        <RoundBtn icon="box" label="Put away" onPress={endPlay} size={62} a11y="Put the toy away" />
      </View>
    )
  ) : trick ? (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 10 }}>
        <Txt bold>{trick.name}</Txt>
        <PracticePaws n={tries(state, trick.id)} />
        <Txt v="small" color={colors.textMuted}>{knows(state, trick.id) ? 'Learned!' : `${tries(state, trick.id)} of ${PRACTICE}`}</Txt>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <BigButton label={trick.ask} icon="paw" variant="primary" onPress={() => command(trick.id)} style={{ flexGrow: 2, flexBasis: 170 * realScale(state.settings.textScale) }} />
        <BigButton label="Done" icon="check" onPress={() => setTraining(null)} style={{ flexGrow: 1, flexBasis: 116 * realScale(state.settings.textScale) }} />
      </View>
    </View>
  ) : room === 'living' ? (
    row(
      <>
        <ActionTile art="fish" icon="bowl" label="Feed" onPress={() => goRoom('kitchen')} a11y="Feed. Go to the kitchen" />
        {playTile}
        <ActionTile art="bath" icon="bath" label="Wash" onPress={() => goRoom('bath')} a11y="Wash. Go to the bathroom" />
        {dressTile}
      </>,
    )
  ) : room === 'bedroom' ? (
    row(
      <>
        <ActionTile art={lightsOff ? 'bulb' : 'moon'} icon={lightsOff ? 'bulb' : 'moon'} label={lightsOff ? 'Lights on' : 'Lights off'} on={lightsOff} onPress={toggleLights} a11y={lightsOff ? 'Turn the lights on' : 'Turn the lights off for a nap'} />
        {dressTile}
        <ActionTile art="paint" icon="home" label="Decorate" onPress={() => setDress('rooms')} a11y="Decorate the rooms" />
      </>,
    )
  ) : room === 'garden' ? (
    row(
      <>
        {playTile}
        <ActionTile art="friends" icon="heart" label={invited ? 'Friend' : 'Invite'} onPress={() => setSheet('friends')} a11y={invited && visitor ? `${catById(visitor).name} is here` : 'Invite a friend'} />
        <ActionTile art="garden" icon="butterfly" label="Water" onPress={waterFlowers} a11y="Water the flowers" />
      </>,
    )
  ) : room === 'bath' ? (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Txt v="small" bold color={colors.textMuted}>{bath === 'clean' ? 'Sparkling!' : `Step ${step.n} of 4`}</Txt>
        <View style={{ flex: 1 }}>
          <ProgressBar value={bath === 'clean' ? 1 : (step.n - 1 + (bath === 'water' ? foam : 0)) / 4} height={14} label="Bath time" />
        </View>
      </View>
      <BigButton label={step.label} sub={step.sub} icon={step.icon} variant={bath === 'clean' ? 'secondary' : 'primary'} disabled={bath === 'rinse'} onPress={bathStep} />
    </View>
  ) : (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.xs }}>
      <RoundBtn icon="bowl" label="Pantry" onPress={() => setSheet('items')} a11y="Open Pantry" size={58} />
      <View style={{ flex: 1, minWidth: 0, alignItems: 'center' }}>
        {cur ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'stretch' }}>
            <RoundBtn icon="back" onPress={() => setIdx((i) => i - 1)} size={42} a11y="Previous snack" variant="soft" />
            <View
              {...itemResponder.panHandlers}
              accessible
              accessibilityRole="button"
              accessibilityLabel={`${cur.name}, ${inventory[cur.id]} left. Tap to give it to ${MASCOT_NAME}, or drag it up`}
              style={{ flex: 1, minWidth: 0, alignItems: 'center', opacity: drag ? 0.35 : 1 }}
            >
              <Image source={ITEM_ART[cur.id]} style={{ width: 72, height: 72 }} resizeMode="contain" />
              <Txt v="small" bold center cap={1.2}>
                {cur.name} ×{inventory[cur.id]}
              </Txt>
            </View>
            <RoundBtn icon="next" onPress={() => setIdx((i) => i + 1)} size={42} a11y="Next snack" variant="soft" />
          </View>
        ) : (
          <Txt v="small" center color={colors.textMuted}>Pantry is empty</Txt>
        )}
      </View>
      <RoundBtn icon="sparkle" label="Shop" onPress={() => setSheet('shop')} a11y="Open the shop" size={58} />
    </View>
  );
  const switcher = (size: number) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
      <RoundBtn icon="back" onPress={() => switchRoom(-1)} size={size} a11y={`Go to ${near(-1).name}`} variant="soft" />
      <View style={{ flex: 1, minWidth: 0, alignItems: 'center' }}>
        <Txt v="h2" center>{ROOMS[roomI].name}</Txt>
      </View>
      <RoundBtn icon="next" onPress={() => switchRoom(1)} size={size} a11y={`Go to ${near(1).name}`} variant="soft" />
    </View>
  );
  // she sits in the tub, or stands in front of it when she is done
  const rim = inTub ? (skin ? F.x(24) : stage.w * 0.1) : 0;
  const tub = room === 'bath' && stage.w > 0 ? <TubArt w={stage.w} h={stage.h} water={inTub && bath !== 'dry'} foam={inTub ? foam : 0} /> : null;
  // her words are as big as the setting says, unless they would cover her face: then a little smaller
  const words = line ?? baseLine;
  const space4her = ground - mengSize * 0.9 - (insets.top + 76);
  const bubbleCap = [1.75, 1.6, 1.45, 1.3, 1.15].find((c) => {
    const fs = 21 * Math.min(c, realScale(state.settings.textScale));
    return Math.ceil((words.length * fs * 0.53) / Math.max(120, stage.w - 124)) * fs * 1.4 + 18 <= space4her;
  }) ?? 1;
  const treatsA11y = `${pet.treats} treats. Open the shop`;

  if (openWorld) return <OpenWorld onBackToRooms={() => setOpenWorld(false)} />;

  return (
    <SafeAreaView edges={skin ? [] : ['top']} style={{ flex: 1, backgroundColor: skin ? colors.bg : colors.surface }}>
      <View ref={rootRef} style={{ flex: 1 }} onLayout={() => measure()}>
        {/* Classic: a status band with treats · meters · help, then Rooms/Open World tabs and room switcher */}
        {skin ? null : (
          <View style={{ backgroundColor: colors.surface, borderBottomWidth: 2, borderBottomColor: colors.border, paddingHorizontal: space.md, paddingTop: space.xs, paddingBottom: space.sm, gap: space.sm }}>
            <View style={{ flexDirection: 'row', backgroundColor: colors.surfaceHi, borderRadius: 20, padding: 3, gap: 4 }}>
              <Pressable accessibilityRole="tab" accessibilityState={{ selected: true }} style={{ flex: 1, paddingVertical: 7, borderRadius: 16, alignItems: 'center', backgroundColor: colors.brand }}>
                <Txt v="small" bold color={colors.onBrand}>Rooms</Txt>
              </Pressable>
              <Pressable onPress={() => setOpenWorld(true)} accessibilityRole="tab" accessibilityState={{ selected: false }} style={{ flex: 1, paddingVertical: 7, borderRadius: 16, alignItems: 'center' }}>
                <Txt v="small" bold color={colors.textMuted}>Open World</Txt>
              </Pressable>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
              <Pressable
                onPress={() => setSheet('shop')}
                accessibilityRole="button"
                accessibilityLabel={treatsA11y}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.brandSoft, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 }}
              >
                <Icon name="fish" size={24} color={colors.accent} />
                <Txt bold>{pet.treats}</Txt>
              </Pressable>
              <View style={{ flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                <Meter icon="bowl" value={pet.fullness} label="Tummy" />
                <Meter icon="heart" value={pet.happiness} label="Happiness" />
              </View>
              <RoundBtn icon="paw" onPress={() => setSheet('cats')} size={44} a11y="Change cat" variant="soft" />
              <RoundBtn icon="help" onPress={() => setSheet('help')} size={44} a11y="How this home works" variant="soft" />
            </View>
            {switcher(44)}
          </View>
        )}

        {/* the room */}
        <View
          ref={stageRef}
          style={{ flex: 1, overflow: 'hidden' }}
          onLayout={(e) => {
            setStage({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
            measure();
          }}
        >
          {stage.w > 0 ? <RoomArt room={room} w={stage.w} h={stage.h} time={time} dark={dark} lightsOff={lightsOff} decor={decor} lounger={room === 'living' ? lounger : undefined} flowers={flowers} /> : null}
          {playK === 'cuddle' ? (
            <Pressable
              onPress={hugTeddy}
              accessibilityRole="button"
              accessibilityLabel="Teddy bear. Tap for a hug"
              style={{ position: 'absolute', left: stage.w / 2 + mengSz * 0.12, bottom: stage.h - ground, width: mengSz * 0.5, height: mengSz * 0.5 }}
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
              style={{ position: 'absolute', left: stage.w / 2 + mengSz * 0.12, bottom: stage.h - ground, width: mengSz * 0.55, height: mengSz * 0.48 }}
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
          {here && stage.w > 0 ? (
            <Pressable
              onPress={greetVisitor}
              accessibilityRole="button"
              accessibilityLabel={`${catById(visitor!).name} is visiting. Tap to play together`}
              style={{ position: 'absolute', left: stage.w * 0.26 - pairSize / 2, bottom: stage.h - ground, width: pairSize, height: pairSize }}
            >
              <Animated.View style={{ transform: [{ translateX: visitorX }, { translateY: visitorHop.interpolate({ inputRange: [0, 1], outputRange: [0, -22] }) }] }}>
                <Mascot cat={visitor as CatId} mood={visitorPlaying ? 'cheer' : visitorWalk ? 'happy' : 'wave'} size={pairSize} walking={!!visitorWalk} flip={visitorWalk === 'in'} tapToMeow={false} alive />
              </Animated.View>
            </Pressable>
          ) : null}
          {inTub ? null : tub}
          {/* in the tub, nothing of her sticks out at its sides */}
          {stage.w > 0 ? (
            <View pointerEvents="box-none" style={{ position: 'absolute', top: 0, bottom: rim ? stage.h - (skin ? F.y(498) : stage.h * 0.74 + 16) : 0, left: rim, right: rim, overflow: 'hidden' }}>
              <Animated.View
                {...rubResponder.panHandlers}
                accessible
                accessibilityRole="button"
                accessibilityLabel={`${MASCOT_NAME}. Rub or tap to pet.`}
                style={{ position: 'absolute', left: stage.w / 2 - mengSize / 2 - rim, top: ground - mengSize, width: mengSize, height: mengSize, transform: [{ translateX: posX }] }}
              >
                <Animated.View
                  style={{
                    opacity: ghost,
                    transform: [
                      { translateY: hop.interpolate({ inputRange: [0, 1], outputRange: [0, -24] }) },
                      { translateX: Animated.add(enter.interpolate({ inputRange: [0, 1], outputRange: [0, 90] }), shake.interpolate({ inputRange: [-1, 1], outputRange: [-5, 5] })) },
                      { rotate: lean.interpolate({ inputRange: [-1, 1], outputRange: ['-9deg', '9deg'] }) },
                      { rotate: wiggle.interpolate({ inputRange: [-1, 1], outputRange: ['-7deg', '7deg'] }) },
                      { rotate: roll.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) },
                      { scaleX: spin.interpolate({ inputRange: [0, 0.5, 1, 1.5, 2], outputRange: [1, -1, 1, -1, 1] }) },
                      { scaleY: Animated.multiply(scale, squash.interpolate({ inputRange: [-1, 0, 1], outputRange: [1.1, 1, 0.82] })) },
                      { scaleX: squash.interpolate({ inputRange: [-1, 0, 1], outputRange: [0.94, 1, 1.14] }) },
                    ],
                  }}
                >
                  <View style={{ opacity: playK === 'hide' ? 0 : 1 }}>
                    <Mascot
                      mood={mood}
                      size={mengSize}
                      pose={inTub ? 'sit' : pose}
                      flip={flip && !inTub}
                      walking={walking && !inTub}
                      wear={inTub ? null : undefined}
                      shiny={shiny && !inTub}
                      blink={blink}
                      chewOpen={chew || antic}
                      tapToMeow={false}
                      look={look}
                      yawn={yawn}
                      alive={!frozen}
                    />
                  </View>
                </Animated.View>
              </Animated.View>
            </View>
          ) : null}
          {inTub ? tub : null}
          {bath === 'rinse' && room === 'bath' ? <Shower w={stage.w} h={stage.h} /> : null}
          {playK === 'box' && boxNap ? (
            // napping in the box: the box sits in front of her
            <Pressable
              onPress={() => petTick(stage.w / 2, stage.h * 0.75)}
              accessibilityRole="button"
              accessibilityLabel={`${MASCOT_NAME} is napping in the box. Tap to wake her`}
              style={{ position: 'absolute', left: stage.w / 2 - mengSize * 0.42, bottom: stage.h * 0.99 - ground, width: mengSize * 0.84, height: mengSize * 0.36 }}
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
              style={{ position: 'absolute', left: stage.w / 2 - mengSize * 0.2, bottom: stage.h - ground + (napping ? 0 : mengSize * 0.1), width: mengSize * 0.4, height: mengSize * 0.34 }}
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
              style={{ position: 'absolute', left: stage.w / 2 - mengSize * 0.34, bottom: stage.h - ground, width: mengSize * 0.68, height: mengSize * 0.78 }}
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
          {skin ? (
            <View pointerEvents="box-none" style={{ position: 'absolute', left: 14, right: 14, top: insets.top + 8, gap: 10 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <StatPill art="fish" label={treatsA11y} text={String(pet.treats)} onPress={() => setSheet('shop')} />
                <StatPill art="bowl" label={`Tummy: ${pet.fullness} out of 100`} value={pet.fullness} color={pet.fullness < 30 ? '#FF9E6B' : '#FFC98F'} />
                <StatPill art="heart" label={`Happiness: ${pet.happiness} out of 100`} value={pet.happiness} color="#FF9EC4" />
              </View>
              <View pointerEvents="box-none" style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
                <View pointerEvents="none" style={{ flex: 1, minWidth: 0, alignItems: 'center' }}>
                  <View style={{ backgroundColor: '#FFF8FD', borderRadius: 24, paddingHorizontal: 16, paddingVertical: 9, maxWidth: 440 }}>
                    <Txt center color="#2A1840" cap={bubbleCap}>{line ?? baseLine}</Txt>
                  </View>
                  <View style={{ width: 18, height: 18, marginTop: -10, backgroundColor: '#FFF8FD', borderBottomRightRadius: 5, transform: [{ rotate: '45deg' }] }} />
                </View>
                <View style={{ gap: 10 }}>
                  <RoundBtn icon="map" onPress={() => setOpenWorld(true)} size={54} a11y="Open World: all unlocked cats roaming" />
                  <RoundBtn icon="paw" onPress={() => setSheet('cats')} size={54} a11y="Change cat" />
                  <RoundBtn icon="help" onPress={() => setSheet('help')} size={54} a11y="How this home works" />
                </View>
              </View>
            </View>
          ) : (
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: space.sm, alignItems: 'center' }}>
              <View style={{ backgroundColor: colors.surface, borderRadius: 18, borderWidth: 2, borderColor: colors.brand, paddingHorizontal: 14, paddingVertical: 8, marginHorizontal: space.md, maxWidth: 440 }}>
                <Txt center>{line ?? baseLine}</Txt>
              </View>
            </View>
          )}
        </View>

        <RoomPanel>
          {skin && !play && !trick ? (
            <View style={{ flexDirection: 'row', backgroundColor: colors.surfaceHi, borderRadius: 20, padding: 3, gap: 4 }}>
              <Pressable accessibilityRole="tab" accessibilityState={{ selected: true }} style={{ flex: 1, paddingVertical: 6, borderRadius: 16, alignItems: 'center', backgroundColor: colors.brand }}>
                <Txt v="small" bold color={colors.onBrand}>Rooms</Txt>
              </Pressable>
              <Pressable onPress={() => setOpenWorld(true)} accessibilityRole="tab" accessibilityState={{ selected: false }} style={{ flex: 1, paddingVertical: 6, borderRadius: 16, alignItems: 'center' }}>
                <Txt v="small" bold color={colors.textMuted}>Open World</Txt>
              </Pressable>
            </View>
          ) : null}
          {skin && !play && !trick ? switcher(54) : null}
          {bar}
        </RoomPanel>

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
            image={skin ? ITEM_ART[it.id] : undefined}
            state={pet.treats < it.cost ? 'dim' : 'normal'}
            disabled={pet.treats < it.cost}
            onPress={() => buy(it)}
          />
        ))}
        <Kicker icon="box">Toys (yours forever)</Kicker>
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
        <Kicker icon="bow">Clothes and new things for the rooms</Kicker>
        <BigButton
          label="Dress up"
          sub={`Hats, bows and more for ${MASCOT_NAME}`}
          icon="bow"
          onPress={() => {
            setSheet(null);
            setDress('clothes');
          }}
        />
        <BigButton
          label="Decorate"
          sub="New walls and rugs"
          icon="home"
          onPress={() => {
            setSheet(null);
            setDress('rooms');
          }}
        />
      </Sheet>

      <Sheet visible={sheet === 'items'} title="Pantry" onClose={() => setSheet(null)}>
        {items.length ? (
          items.map((it, i) => (
            <BigButton
              key={it.id}
              label={it.name}
              sub={`${inventory[it.id]} left, +${it.full} tummy`}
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
            <Txt>The pantry is empty.</Txt>
            <BigButton label="Go to the shop" icon="sparkle" variant="primary" onPress={() => setSheet('shop')} />
          </>
        )}
      </Sheet>

      <PlaySheet
        visible={sheet === 'play'}
        onClose={() => setSheet(null)}
        guest={invited ? visitor : null}
        onGame={(g) => {
          setSheet(null);
          touched();
          setGame(g);
        }}
        onToy={openToy}
        onTricks={() => setSheet('tricks')}
        onFriends={() => setSheet('friends')}
        onShop={() => setSheet('shop')}
      />
      <TrickSheet visible={sheet === 'tricks'} onClose={() => setSheet(null)} onTrick={teach} />
      <FriendSheet
        visible={sheet === 'friends'}
        onClose={() => setSheet(null)}
        guest={invited ? visitor : null}
        onInvite={invite}
        onBye={sayBye}
        onPlay={() => {
          setSheet(null);
          if (room !== 'living' && room !== 'garden') goRoom('living');
          setTraining(null);
          if (play) endPlay();
          setTimeout(() => latest.current.greet(), 500);
        }}
      />
      {game ? <RoomGame game={game} onClose={played} /> : null}
      {dress ? <DressUp start={dress} onClose={() => setDress(null)} /> : null}

      <Sheet visible={sheet === 'cats'} title="Change cat" onClose={() => setSheet(null)}>
        <CatPicker onChosen={() => setSheet(null)} />
      </Sheet>
      <Sheet visible={sheet === 'help'} title={`${MASCOT_NAME}'s home`} onClose={() => setSheet(null)}>
        <BigButton label="Change cat" sub="Unlock new cats as you learn" icon="paw" onPress={() => setSheet('cats')} />
        <Card>
          <Kicker icon="bowl">Tummy: {fullnessWord(pet.fullness)} ({pet.fullness}/100)</Kicker>
          <ProgressBar value={pet.fullness / 100} height={14} label="Tummy" />
          <Kicker icon="heart">Happiness: {happinessWord(pet.happiness)} ({pet.happiness}/100)</Kicker>
          <ProgressBar value={pet.happiness / 100} height={14} label="Happiness" />
          <Kicker icon="paw">You and {MASCOT_NAME}</Kicker>
          <Level cat={me.id} />
        </Card>
        <Card>
          {HOW.map(([k, t]) => (
            <Txt key={k}>
              • <Txt bold>{k}:</Txt> {t(MASCOT_NAME)}
            </Txt>
          ))}
        </Card>
        <ListenButton text={HOW.map(([k, t]) => `${k}: ${t(MASCOT_NAME)}`).join(' ')} />
      </Sheet>
    </SafeAreaView>
  );
}

/** How everything in the home works, in one place. */
const HOW: [string, (name: string) => string][] = [
  ['Rooms', () => 'use the arrows next to the room\'s name. There are five: living room, kitchen, bathroom, bedroom and garden.'],
  ['Pet', (n) => `rub ${n} with your finger, or tap.`],
  ['Feed', (n) => `in the kitchen, slide the snack up to ${n}, or just tap it.`],
  ['Play', () => 'four games, six tricks, your toys, and friends to invite. No clock and no way to lose.'],
  ['Wash', () => 'fill the tub, scrub, rinse and dry. A clean cat sparkles until midnight.'],
  ['Dress up', () => 'try on hats, bows and more, and pick new walls and rugs. Trying things on is free.'],
  ['Friends', () => 'every game and every visit brings you closer. The hearts only ever go up.'],
  ['Garden', () => 'one flower grows for every day you learned this week.'],
  ['Nap', () => 'turn off the lights in the bedroom.'],
  ['Treats', () => 'you earn them by learning. They buy snacks, toys, clothes and things for the rooms.'],
  ['Secrets', () => 'rub really fast, pet for a long time, or tap a few times quickly…'],
];
