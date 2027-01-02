import React, { MutableRefObject, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, GestureResponderEvent, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { timeOfDay } from '../../art/bits';
import type { Outfit } from '../../art/Cat';
import { addFriend, buyThing, DECOR, decorOf, DecorSlot, friendPoints, friendship, OUTFITS, owns, WEAR_LINES } from '../../catroom';
import { catById, CatId, currentCat, unlockedCats } from '../../cats';
import { foodLine, greetLine, petLine } from '../../catLines';
import { Bubble, Meeting, meetingFor } from '../../catMeet';
import { buzz } from '../../haptics';
import { useReducedMotion } from '../../motion';
import { playSfx } from '../../sfx';
import { useApp } from '../../state';
import { radii, space } from '../../theme';
import { Sticker } from '../../art/Sticker';
import { Puff, quietTrick, Trick, useLoop, useTricks } from '../anim';
import { Icon } from '../Icon';
import { Sheet } from '../kit';
import { Mascot, Mood } from '../Mascot';
import { anySkit, Skit, skitMs } from '../skits';
import { Kicker, realScale, Txt, wordWidth } from '../ui';
import { Pick } from './DressUp';
import { RoundBtn, useDark } from './Frame';
import { BoxToy, RobotToy, RoomLife, ToyTrain } from './RoomLife';
import { ActionTile, artFit, RoomArt, RoomPanel, StatPill } from './RoomParts';

// Open World: the cozy living room, where every unlocked cat walks around at the same time. It is as wide as it has to
// be, so the cats stay big: drag to look around. They have a life of their own there: they visit each other, chat, nap,
// chase and dance (see catMeet.ts), and she can throw a ball of yarn, start a party or call for a nap.

type Spot = { x: number; y: number };
/** the part of the picture cats may stand in (top left corner of a cat) */
type Floor = { x0: number; x1: number; y0: number; y1: number };
const LABEL = 30; // the name under a cat
const PER_SCREEN = 6; // the world is as wide as it has to be for everybody

const catSize = (w: number, h: number) => Math.round(Math.max(84, Math.min(150, w * 0.27, h * 0.25)));
/** the back row stands where the wall ends */
const backRow = (h: number, size: number) => Math.round(Math.max(h * 0.34, h * 0.655 - size));
/** Two rows, the back one between the front ones, your own cat in the middle of the first screen. */
function startSpot(i: number, n: number, w: number, f: Floor, size: number): Spot {
  const at = i === 0 ? 1 : i === 1 ? 0 : i; // the second one stands to the left of yours
  const k = (at + 0.5) / n;
  return { x: Math.max(f.x0, Math.min(f.x1, k * w - size / 2)), y: at % 2 ? f.y1 : f.y0 };
}
const clampTo = (p: Spot, f: Floor): Spot => ({ x: Math.max(f.x0, Math.min(f.x1, p.x)), y: Math.max(f.y0, Math.min(f.y1, p.y)) });

/** What the world knows about a cat: where it is this very moment, and where it is going. */
type Walker = { at: () => Spot; to: Spot; look: () => void; /** what the world asks of it; it does that first */ ask: (c: Ask) => void; /** until when it is busy */ busy: number };
/** Go somewhere (if there is somewhere to go), then look like this for a while. */
type Ask = { to?: Spot; fast?: boolean; mood?: Mood; bubble?: Bubble; /** look to the right */ right?: boolean; /** it is carried there, so it sits still and looks like `mood` */ ride?: boolean; hop?: boolean; trick?: Trick; /** play a whole scene instead of a mood */ skit?: Skit; ms: number };
/** one soap bubble: where across the screen, when it starts and how long it takes to reach the top */
type Soap = { x: number; late: number; ms: number; r: number; gone: boolean };
const PACE = 17; // milliseconds for one step to the side
const FAST = 7;
const RIDE = 12;
/** things that move through the room by themselves */
type ToyKind = 'laser' | 'mouse' | 'ball' | 'box' | 'robot';

type RoamCatProps = {
  id: CatId;
  start: Spot;
  floor: Floor;
  size: number;
  /** width of the screen */
  screen: number;
  walkers: MutableRefObject<Map<CatId, Walker>>;
  /** left edge of what she sees */
  view: MutableRefObject<number>;
  selected: boolean;
  react?: { mood: Mood; k: number };
  delay: number;
  /** her name would lie on another cat right now */
  hush: boolean;
  onPick: (id: CatId) => void;
};

const IDLE: Mood[] = ['happy', 'happy', 'purr', 'sleep', 'think'];

const RoamingCat = React.memo(function RoamingCat({ id, start, floor, size, screen, walkers, view, selected, react, delay, hush, onPick }: RoamCatProps) {
  const reduced = useReducedMotion();
  const { colors, state } = useApp();
  const x = useRef(new Animated.Value(start.x)).current;
  const y = useRef(new Animated.Value(start.y)).current;
  const hop = useRef(new Animated.Value(0)).current;
  const pos = useRef(start);
  const walk = useRef<{ from: Spot; to: Spot; at: number; ms: number } | null>(null);
  const isNear = (px: number) => px + size > view.current - screen * 0.7 && px < view.current + screen * 1.7;
  const [near, setNear] = useState(() => isNear(start.x)); // cats far off the screen are not drawn
  const [depth, setDepth] = useState(start.y);
  const [walking, setWalking] = useState(false);
  const [flip, setFlip] = useState(false); // cats look left; flipped they look right
  const [idleMood, setIdleMood] = useState<Mood>('happy');
  const [skit, setSkit] = useState<{ name: Skit; k: number } | null>(null);
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const { play, style: trickStyle } = useTricks(size);
  const jump = () => {
    if (reduced) return;
    Animated.sequence([
      Animated.timing(hop, { toValue: -18, duration: 150, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.spring(hop, { toValue: 0, speed: 14, bounciness: 10, useNativeDriver: true }),
    ]).start();
  };

  // where it is right now, worked out from the clock (the native side moves it, and asking there takes a moment)
  const now = (): Spot => {
    const w = walk.current;
    if (!w) return pos.current;
    const k = Math.min(1, (Date.now() - w.at) / w.ms);
    return { x: w.from.x + (w.to.x - w.from.x) * k, y: w.from.y + (w.to.y - w.from.y) * k };
  };

  // walk, rest, walk again. A chosen cat stops where it is until you are done with it.
  useEffect(() => {
    // the picture can change size: stay inside it
    pos.current = clampTo(pos.current, floor);
    x.setValue(pos.current.x);
    y.setValue(pos.current.y);
    setDepth(pos.current.y);
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const me: Walker = { at: now, to: pos.current, look: () => setNear(isNear(now().x) || (!!walk.current && isNear(walk.current.to.x))), ask: () => {}, busy: walkers.current.get(id)?.busy ?? 0 };
    walkers.current.set(id, me);
    me.look();
    const rest = (ms: number) => {
      timer = setTimeout(step, ms);
    };
    const goTo = (to: Spot, pace: number, then: () => void, ride?: Mood) => {
      const from = pos.current;
      const far = Math.hypot(to.x - from.x, to.y - from.y);
      me.to = to;
      setSkit(null);
      setIdleMood(ride ?? 'happy');
      setFlip(to.x > from.x);
      setDepth(Math.max(from.y, to.y));
      setWalking(!ride);
      const ms = Math.max(pace === FAST ? 260 : 900, Math.round(far * pace));
      walk.current = { from, to, at: Date.now(), ms };
      me.look(); // it may walk into the picture
      const how = { duration: ms, easing: Easing.linear, useNativeDriver: true };
      Animated.parallel([Animated.timing(x, { toValue: to.x, ...how }), Animated.timing(y, { toValue: to.y, ...how })]).start(({ finished }) => {
        if (!alive || !finished) return;
        walk.current = null;
        pos.current = to;
        setDepth(to.y);
        setWalking(false);
        me.look();
        then();
      });
    };
    me.ask = (c) => {
      if (!alive) return;
      clearTimeout(timer);
      setSkit(null);
      if (walk.current) {
        pos.current = now();
        walk.current = null;
        x.stopAnimation();
        y.stopAnimation();
        x.setValue(pos.current.x);
        y.setValue(pos.current.y);
        setWalking(false);
      }
      me.to = pos.current;
      const show = () => {
        if (c.right !== undefined) setFlip(c.right);
        setIdleMood(c.skit ? 'happy' : c.mood ?? 'happy');
        if (c.skit) setSkit({ name: c.skit, k: Date.now() });
        setBubble(c.bubble ?? null);
        if (c.hop) jump();
        if (c.trick) play(c.trick);
        me.busy = Date.now() + c.ms + 300;
        timer = setTimeout(() => {
          if (!alive) return;
          setBubble(null);
          setSkit(null);
          setIdleMood('happy');
          if (!reduced && !selected) rest(900 + Math.random() * 2200);
        }, c.ms);
      };
      setBubble(null);
      if (c.to && !reduced && !selected) goTo(clampTo(c.to, floor), c.ride ? RIDE : c.fast ? FAST : PACE, show, c.ride ? c.mood ?? 'purr' : undefined);
      else show();
    };
    if (reduced || selected)
      return () => {
        alive = false;
        clearTimeout(timer);
        setBubble(null);
      };
    const step = () => {
      if (!alive) return;
      const from = pos.current;
      // somewhere off the screen: it lives on there, but only the walking matters, so somebody is always on the way
      const seen = isNear(from.x);
      if (seen && Math.random() < 0.4) {
        // a little scene of its own
        const name = anySkit();
        setIdleMood('happy');
        setSkit({ name, k: Date.now() });
        return rest(skitMs(name) + 700 + Math.random() * 900);
      }
      if (seen && Math.random() < 0.1) {
        setIdleMood(IDLE[Math.floor(Math.random() * IDLE.length)]);
        if (Math.random() < 0.3) play(quietTrick());
        return rest(3200 + Math.random() * 2600);
      }
      // of some places to go, the one with the most room (1 = nobody touches anybody, names included)
      let to = from;
      let best = -1;
      for (let i = 0; i < 40; i++) {
        const c = { x: Math.max(floor.x0, Math.min(floor.x1, from.x + (Math.random() * 2 - 1) * screen * 0.7)), y: floor.y0 + Math.random() * (floor.y1 - floor.y0) };
        let room = Infinity;
        walkers.current.forEach((o, who) => {
          if (who !== id) room = Math.min(room, Math.max(Math.abs(c.x - o.to.x) / size, Math.abs(c.y - o.to.y) / (size + LABEL)));
        });
        if (room > best) {
          best = room;
          to = c;
        }
      }
      const far = Math.hypot(to.x - from.x, to.y - from.y);
      if (best < 0.82 || far < size * 0.3) return rest(900 + Math.random() * 1200);
      goTo(to, PACE, () => rest(seen ? 1100 + Math.random() * 2200 : 400 + Math.random() * 1400));
    };
    rest(delay);
    return () => {
      alive = false;
      clearTimeout(timer);
      setWalking(false);
      setBubble(null);
      pos.current = now(); // stop right here
      walk.current = null;
      x.stopAnimation();
      y.stopAnimation();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, selected, floor.x0, floor.x1, floor.y0, floor.y1, size]);

  useEffect(() => {
    const all = walkers.current;
    return () => void all.delete(id);
  }, [id, walkers]);

  // a hop for every pet, game and snack
  useEffect(() => {
    if (!react) return;
    if (react.mood === 'cheer') play(Math.random() < 0.15 ? 'flip' : 'boing');
    else if (react.mood === 'love') play('squash');
    else if (react.mood === 'eat') play('wiggle');
    else jump();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [react]);

  const cat = catById(id);
  return (
    // taps are caught by the world itself (see tapAt); this one listens to screen readers
    <Animated.View
      pointerEvents="none"
      accessible
      accessibilityRole="button"
      accessibilityLabel={`${cat.name}. Tap to say hi`}
      accessibilityState={{ selected }}
      accessibilityActions={[{ name: 'activate' }]}
      onAccessibilityAction={() => onPick(id)}
      onAccessibilityTap={() => onPick(id)}
      style={{ position: 'absolute', left: 0, top: 0, width: size, height: size + LABEL, alignItems: 'center', zIndex: Math.round(depth) + 1, transform: [{ translateX: x }, { translateY: Animated.add(y, hop) }] }}
    >
      {near ? (
        <>
          <Animated.View style={trickStyle}>
            <Mascot cat={id} mood={react?.mood ?? idleMood} size={size} walking={walking && !react && !selected} flip={flip} tapToMeow={false} alive={!reduced} acts={selected} skit={skit} />
          </Animated.View>
          {react && react.mood !== 'wave' ? <Puff k={react.k} icon={react.mood === 'love' ? 'heart' : react.mood === 'eat' ? 'fish' : 'star'} color="#E0508F" size={size} /> : null}
          <View style={{ marginTop: -4, paddingHorizontal: 9, paddingVertical: 2, borderRadius: 12, opacity: hush && !selected ? 0 : 1, backgroundColor: selected ? colors.brand : 'rgba(27, 20, 32, 0.78)' }}>
            <Txt v="small" bold color={selected ? colors.onBrand : '#FFFDF9'} cap={state.settings.visionAssist ? 1.35 : 1.15} fit={size}>{cat.name}</Txt>
          </View>
          {bubble ? (
            <View style={{ position: 'absolute', top: -20, minHeight: 36, minWidth: 40, paddingHorizontal: 10, borderRadius: 18, borderWidth: 2.5, borderColor: '#C98BE8', backgroundColor: '#FFFDF9', alignItems: 'center', justifyContent: 'center' }}>
              {bubble.icon ? <Icon name={bubble.icon} size={22} color={bubble.icon === 'heart' ? '#D8346F' : '#5B3E86'} filled /> : <Txt v="small" bold color="#3B2860" cap={1.2}>{bubble.text}</Txt>}
            </View>
          ) : null}
        </>
      ) : null}
    </Animated.View>
  );
});

/** The picture, one screen after the other. Every second one is mirrored, so the edges always meet. */
const Panels = React.memo(function Panels({ n, w, h, time, dark, decor }: { n: number; w: number; h: number; time: ReturnType<typeof timeOfDay>; dark: boolean; decor: ReturnType<typeof decorOf> }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        // one pixel wider than it has to be: no thin line between two of them
        <View key={i} pointerEvents="none" style={{ position: 'absolute', left: i * w - 0.5, top: 0, width: w + 1, height: h, overflow: 'hidden', transform: [{ scaleX: i % 2 ? -1 : 1 }] }}>
          <RoomArt room="living" w={w + 1} h={h} time={time} dark={dark} lightsOff={false} decor={decor} flowers={3} />
          <RoomLife w={w + 1} h={h} time={time} decor={decor} seed={i} />
        </View>
      ))}
    </>
  );
});

/** A bubble that floats from the floor to the ceiling, wobbling. */
function SoapBubble({ b, h }: { b: Soap; h: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.timing(v, { toValue: 1, duration: b.ms, delay: b.late, easing: Easing.linear, useNativeDriver: true });
    a.start();
    return () => a.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Animated.View
      pointerEvents="none"
      style={{ position: 'absolute', left: b.x - b.r, top: h - b.r, width: b.r * 2, height: b.r * 2, borderRadius: b.r, borderWidth: 3, borderColor: '#FFFFFF', backgroundColor: 'rgba(190, 225, 255, 0.38)', zIndex: 99998, opacity: v.interpolate({ inputRange: [0, 0.02, 1], outputRange: [0, 1, 1] }), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -(h + b.r * 2)] }) }, { translateX: v.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, 10, 0, -10, 0] }) }] }}
    >
      <View style={{ position: 'absolute', left: b.r * 0.4, top: b.r * 0.3, width: b.r * 0.4, height: b.r * 0.4, borderRadius: b.r * 0.2, backgroundColor: '#FFFFFF' }} />
    </Animated.View>
  );
}

type Doing = 'pet' | 'play' | 'snack';
const SNACK = 1; // treats

export function OpenWorld({ prev, next, onLeave }: { /** names of the rooms next door */ prev: string; next: string; /** -1 and 1: the room next door, 0: home */ onLeave: (d: -1 | 0 | 1) => void }) {
  const { state, setState, colors } = useApp();
  const dark = useDark();
  const insets = useSafeAreaInsets();
  const skin = colors.skin;
  const decor = decorOf(state);
  const [time] = useState(timeOfDay);
  const [stage, setStage] = useState({ w: 0, h: 0 });
  const [picked, setPicked] = useState<CatId | null>(null);
  const [say, setSay] = useState('');
  const [react, setReact] = useState<{ id: CatId; mood: Mood; k: number } | null>(null);
  const [shopOpen, setShopOpen] = useState(false);
  const [mirror, setMirror] = useState(''); // what it says about its clothes
  const [closet, setCloset] = useState<CatId | null>(null); // who is getting dressed
  const [toy, setToy] = useState<{ kind: ToyKind; k: number; /** how near it is to you, like a cat's own */ z: number } | null>(null);
  const toyAt = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current; // where it touches the floor
  const toyHop = useRef(new Animated.Value(0)).current;
  const toyDir = useRef(new Animated.Value(1)).current;
  const toyRun = useRef(0); // a new toy ends the one before it
  const tall = useWindowDimensions().height;
  const [yarn, setYarn] = useState<{ x: number; y: number; k: number } | null>(null);
  const roll = useRef(new Animated.Value(0)).current;
  const [wand, setWand] = useState<{ x: number; y: number } | null>(null);
  const wandAt = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const sway = useLoop(700, !!wand);
  const [bubbles, setBubbles] = useState<{ k: number; list: Soap[] } | null>(null);
  const born = useRef(0);
  const popped = useRef(0);
  const reduced = useReducedMotion();
  const later = useRef(new Set<ReturnType<typeof setTimeout>>());
  const walkers = useRef(new Map<CatId, Walker>());
  const view = useRef(0);
  // friendship grows once per cat for each thing you do together in one visit
  const done = useRef(new Set<string>());
  const count = useRef(0);

  // Vision assisted mode: names that would lie on top of each other: the cat further back hides hers until there is room again
  const [hushed, setHushed] = useState<CatId[]>([]);
  const assist = !!state.settings.visionAssist;
  useEffect(() => {
    if (!stage.w || !assist) return setHushed([]);
    const t = setInterval(() => {
      const big = Math.min(1.35, realScale(state.settings.textScale));
      const all = [...walkers.current].map(([id, c]) => ({ id, ...c.at(), half: Math.min(size * 0.62, wordWidth(catById(id).name) * 9 * big + 10) })).sort((a, b) => b.y - a.y);
      const shown: typeof all = [];
      const quiet = all.filter((c) => {
        const mid = c.x + size / 2;
        const low = c.y + size + 12;
        // on another name, or behind the cat in front
        const hit = shown.some((o) => (Math.abs(mid - o.x - size / 2) < c.half + o.half && Math.abs(c.y - o.y) < 30) || (c.y < o.y - 4 && low > o.y + size * 0.16 && Math.abs(mid - o.x - size / 2) < c.half + size * 0.3));
        shown.push(hit ? { ...c, half: -size } : c);
        return hit;
      });
      const ids = quiet.map((c) => c.id).sort();
      setHushed((was) => (was.join() === ids.join() ? was : ids));
    }, 450);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage.w, stage.h, state.settings.textScale, assist]);

  const treats = state.pet.treats;
  // your own cat first, then everybody else
  const mine = currentCat(state).id;
  const unlocked = unlockedCats(state);
  const cats = [mine, ...unlocked.filter((c) => c !== mine)];
  const size = catSize(stage.w, stage.h);
  const screens = Math.max(1, Math.ceil(cats.length / PER_SCREEN));
  const wide = screens * stage.w;
  const y0 = backRow(stage.h, size);
  const floor: Floor = { x0: 6, x1: Math.max(6, wide - size - 6), y0, y1: Math.max(y0, stage.h - size - LABEL - 6) };

  useEffect(() => {
    if (!react) return;
    const t = setTimeout(() => setReact(null), 1700);
    return () => clearTimeout(t);
  }, [react]);

  // the phone's back button goes back to the rooms
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onLeave(0);
      return true;
    });
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const feel = (id: CatId, mood: Mood) => setReact({ id, mood, k: ++count.current });
  const tapRef = useRef<(id: CatId) => void>(() => {});
  tapRef.current = (id) => {
    buzz('light');
    playSfx('meow');
    setPicked(id);
    setSay(greetLine(id));
    feel(id, 'wave');
  };
  const tapCat = useRef((id: CatId) => tapRef.current(id)).current;
  // Walking cats are moved by the native side, and a button that moves like that loses taps. So the world is the button,
  // and it works out who was meant: the one in front, or else the closest one.
  const tapAt = (e: GestureResponderEvent) => {
    const at = e.nativeEvent as GestureResponderEvent['nativeEvent'] & { offsetX?: number; offsetY?: number };
    const tx = at.locationX ?? at.offsetX ?? 0; // a browser calls it offset
    const ty = at.locationY ?? at.offsetY ?? 0;
    if (pop(tx, ty)) return;
    if (wand) {
      // a tap on a cat still says hi; anywhere else the feather goes there
      const onCat = [...walkers.current.values()].some((c) => {
        const p = c.at();
        return Math.abs(tx - (p.x + size / 2)) < size * 0.3 && Math.abs(ty - (p.y + size / 2)) < size * 0.3;
      });
      if (!onCat) return flick(tx, ty);
    }
    let hit: { id: CatId; y: number } | null = null;
    let close: { id: CatId; d: number } | null = null;
    for (const [id, c] of walkers.current) {
      const p = c.at();
      if (tx >= p.x && tx <= p.x + size && ty >= p.y && ty <= p.y + size + LABEL) {
        if (!hit || p.y > hit.y) hit = { id, y: p.y };
      }
      const d = Math.hypot(tx - (p.x + size / 2), ty - (p.y + size / 2));
      if (!close || d < close.d) close = { id, d };
    }
    if (hit) tapCat(hit.id);
    else if (close && close.d < size * 0.85) tapCat(close.id);
  };
  const lastLook = useRef(0);
  const onScroll = (at: number) => {
    view.current = at;
    if (Math.abs(at - lastLook.current) < stage.w * 0.2) return;
    lastLook.current = at;
    walkers.current.forEach((c) => c.look());
  };
  /** Nobody chosen? Then it is for the cat in the middle of the screen. */
  const middleCat = () => {
    const mid = view.current + stage.w / 2;
    let best: { id: CatId; d: number } | null = null;
    for (const [id, c] of walkers.current) {
      const d = Math.abs(c.at().x + size / 2 - mid);
      if (!best || d < best.d) best = { id, d };
    }
    return best?.id ?? mine;
  };

  const together = (what: Doing) => {
    if (what === 'snack' && treats < SNACK) return setSay('No treats left. Finish a lesson to earn more!');
    const id = picked ?? middleCat();
    setPicked(id);
    const first = !done.current.has(`${id}:${what}`);
    done.current.add(`${id}:${what}`);
    buzz('success');
    playSfx(what === 'pet' ? 'purr' : what === 'play' ? 'boing' : 'chomp');
    setSay(what === 'pet' ? petLine(id) : what === 'play' ? `${catById(id).name} does a happy little hop!` : foodLine(id, '*munch munch* Delicious!'));
    feel(id, what === 'pet' ? 'love' : what === 'play' ? 'cheer' : 'eat');
    setState((s) => {
      const t = first ? addFriend(s, id, what === 'snack' ? 2 : 1) : s;
      const snack = what === 'snack';
      return {
        ...t,
        pet: {
          ...t.pet,
          treats: snack ? Math.max(0, t.pet.treats - SNACK) : t.pet.treats,
          fullness: snack && id === mine ? Math.min(100, t.pet.fullness + 6) : t.pet.fullness,
          happiness: Math.min(100, t.pet.happiness + 4),
        },
      };
    });
  };

  const buy = (key: string, cost: number, use: (p: typeof state.pet) => typeof state.pet) => {
    if (!owns(state, key, cost) && treats < cost) return;
    buzz('success');
    playSfx('correct');
    setState((s) => {
      const next = buyThing(s, key, cost); // does nothing if she has it already
      return owns(next, key, cost) ? { ...next, pet: use(next.pet) } : next;
    });
  };
  const chooseDecor = (slot: DecorSlot, id: string, cost: number) => buy(`${slot}:${id}`, cost, (p) => ({ ...p, decor: { ...(p.decor ?? {}), [slot]: id } }));

  // ---------- the cats and each other ----------
  const wait = (ms: number, f: () => void) => {
    const t = setTimeout(() => {
      later.current.delete(t);
      f();
    }, ms);
    later.current.add(t);
  };
  useEffect(() => {
    const all = later.current;
    return () => all.forEach(clearTimeout);
  }, []);
  /** the ones on the screen (or almost), without the ones who are in the middle of something */
  const around = (free = true) =>
    [...walkers.current].filter(([, c]) => {
      const p = c.at();
      return p.x + size > view.current - size * 0.3 && p.x < view.current + stage.w + size * 0.3 && (!free || Date.now() > c.busy);
    });
  /** One cat walks over to another, and they do something together. Returns what to say about it. */
  const quiet = useRef(0); // no new ideas until then (a party, a nap, a ball of yarn)
  const meet = (a: CatId, b: CatId, m: Meeting, polite = false) => {
    const A = walkers.current.get(a);
    const B = walkers.current.get(b);
    if (!A || !B) return '';
    const still = b === picked; // the chosen cat stays where it is
    const from = A.at();
    let spot = B.at();
    const gap = size * 0.8;
    const all = m.beats.reduce((n, x) => n + x.ms, 0);
    if (m.chase && !still && !reduced) {
      // b runs to the other side, a runs after
      const way = spot.x > from.x ? 1 : -1;
      const away = clampTo({ x: spot.x + way * stage.w * 0.45, y: floor.y0 + Math.random() * (floor.y1 - floor.y0) }, floor);
      if (Math.abs(away.x - spot.x) < size) away.x = clampTo({ x: spot.x - way * stage.w * 0.45, y: 0 }, floor).x;
      const run = Math.max(260, Math.hypot(away.x - spot.x, away.y - spot.y) * FAST);
      B.ask({ to: away, fast: true, mood: 'cheer', ms: run + 1400 + all });
      spot = away;
    }
    // the side of b with more room; if both are full, they leave it for later
    const roomAt = (x: number) => {
      let n = x < floor.x0 || x > floor.x1 ? -1 : 9;
      walkers.current.forEach((o, who) => {
        if (who !== a && who !== b) n = Math.min(n, Math.max(Math.abs(x - o.to.x) / size, Math.abs(spot.y - o.to.y) / (size * 0.9)));
      });
      return n;
    };
    const [rl, rr] = [roomAt(spot.x - gap), roomAt(spot.x + gap)];
    if (polite && !m.chase && Math.max(rl, rr) < 0.7) return '';
    const left = Math.abs(rl - rr) < 0.15 ? from.x < spot.x : rl > rr;
    const to = clampTo({ x: spot.x + (left ? -gap : gap), y: spot.y + (reduced ? 0 : 2) }, floor);
    const walkMs = reduced ? 0 : Math.max(m.chase ? 260 : 900, Math.hypot(to.x - from.x, to.y - from.y) * (m.chase ? FAST : PACE));
    A.ask({ to, fast: m.chase, mood: 'happy', right: left, ms: all + 600 });
    A.busy = B.busy = Date.now() + walkMs + all + 800;
    if (!m.chase || still) B.ask({ mood: 'happy', right: !left, ms: walkMs + 400 });
    A.busy = B.busy = Date.now() + walkMs + all + 800;
    let at = walkMs + 120;
    m.beats.forEach((x) => {
      wait(at, () => {
        // ask again who they are: a cat she taps in between starts over
        walkers.current.get(a)?.ask({ mood: x.a, bubble: x.bubbleA, right: left, hop: x.hop === 'a' || x.hop === 'both', trick: x.trickA, skit: x.skitA, ms: x.ms + 120 });
        walkers.current.get(b)?.ask({ mood: x.b, bubble: x.bubbleB, right: !left, hop: x.hop === 'b' || x.hop === 'both', trick: x.trickB, skit: x.skitB, ms: x.ms + 120 });
      });
      at += x.ms;
    });
    return m.say.replace('{a}', catById(a).name).replace('{b}', catById(b).name);
  };
  /** One cat leads, the others fall in behind, and they march across the room in step. */
  const parade = (who: CatId[]) => {
    const first = Math.floor(Math.random() * who.length);
    const way = view.current + stage.w / 2 < wide / 2 ? 1 : -1;
    const gap = size * 0.84;
    // as many as she can see at once
    const line = [who[first], ...who.filter((_, i) => i !== first)].slice(0, Math.max(3, Math.min(6, Math.floor((stage.w * 0.72 - size) / gap) + 1)));
    const y = floor.y1;
    const far = stage.w * 0.28;
    const long = gap * (line.length - 1);
    // the whole line fits into the room, before and after the march
    const lead = Math.max(floor.x0 + (way > 0 ? long : far), Math.min(floor.x1 - (way > 0 ? far : long), view.current + stage.w / 2 + (way * (long - far)) / 2 - size / 2));
    let ready = 900;
    line.forEach((id, i) => {
      const c = walkers.current.get(id);
      if (!c) return;
      const p = c.at();
      const to = { x: lead - way * i * gap, y };
      ready = Math.max(ready, Math.hypot(to.x - p.x, to.y - p.y) * PACE);
      c.ask({ to, mood: 'happy', right: way > 0, ms: 9000 });
    });
    // everybody else makes room and watches from the back
    around(false).forEach(([id, c]) => {
      if (!line.includes(id)) c.ask({ to: { x: c.at().x, y: floor.y0 }, mood: 'happy', ms: ready + far * PACE + 3200 });
    });
    quiet.current = Date.now() + ready + far * PACE + 5200;
    setSay(`Make way! ${catById(line[0]).name} leads the cat parade.`);
    wait(ready + 250, () =>
      line.forEach((id, i) => {
        walkers.current.get(id)?.ask({ to: { x: lead + way * (far - i * gap), y }, mood: 'cheer', bubble: i === 0 ? { icon: 'music' } : undefined, right: way > 0, trick: 'sway', ms: 1900 });
      }),
    );
    wait(ready + 250 + Math.max(900, far * PACE) + 1700, () => line.forEach((id, i) => wait(i * 170, () => walkers.current.get(id)?.ask({ mood: 'cheer', trick: 'boing', ms: 1300 }))));
  };
  /** One cat races up and down for no reason at all. */
  const zoomies = (id: CatId) => {
    const c = walkers.current.get(id);
    if (!c) return;
    let p = c.at();
    let at = 0;
    for (let i = 0; i < 4; i++) {
      const to = clampTo({ x: view.current + stage.w * (i % 2 ? 0.08 : 0.68), y: floor.y0 + Math.random() * (floor.y1 - floor.y0) }, floor);
      wait(at, () => walkers.current.get(id)?.ask({ to, fast: true, mood: 'cheer', bubble: i === 3 ? { text: 'Whee!' } : undefined, trick: i === 3 ? undefined : 'pounce', skit: i === 3 ? 'tail' : undefined, ms: i === 3 ? 3800 : 500 }));
      at += Math.max(260, Math.hypot(to.x - p.x, to.y - p.y) * FAST) + 380;
      p = to;
    }
    quiet.current = Date.now() + at + 3900;
    setSay(`${catById(id).name} has the zoomies!`);
  };
  /** They jump one after the other, from left to right and back. */
  const ripple = (who: CatId[]) => {
    const row = [...who].sort((a, b) => (walkers.current.get(a)?.at().x ?? 0) - (walkers.current.get(b)?.at().x ?? 0));
    quiet.current = Date.now() + 5000;
    setSay('The cats do a wave, one after the other.');
    row.forEach((id, i) => {
      wait(i * 190, () => walkers.current.get(id)?.ask({ mood: 'cheer', trick: 'boing', ms: 3600 }));
      wait(2000 + (row.length - i) * 190, () => walkers.current.get(id)?.ask({ mood: 'cheer', trick: 'boing', ms: 1200 }));
    });
  };
  // every few seconds somebody has an idea
  const idea = useRef(() => {});
  idea.current = () => {
    // off the screen they visit each other too, and nobody talks about it
    const now = Date.now();
    const away = [...walkers.current].filter(([id, c]) => id !== picked && now > c.busy && (c.at().x + size < view.current - size * 0.3 || c.at().x > view.current + stage.w + size * 0.3));
    if (away.length > 1 && !reduced) {
      const [who, W] = away[Math.floor(Math.random() * away.length)];
      const [pal] = away.filter(([id]) => id !== who).sort((x, y) => Math.abs(x[1].at().x - W.at().x) - Math.abs(y[1].at().x - W.at().x))[0];
      meet(who, pal, meetingFor(who, pal), true);
    }
    const free = around().filter(([id]) => id !== picked);
    if (free.length < 2 || Date.now() < quiet.current) return;
    const dice = Math.random();
    if (!picked && !reduced) {
      if (dice < 0.14 && free.length > 3) return parade(free.map(([id]) => id));
      if (dice < 0.26) return zoomies(free[Math.floor(Math.random() * free.length)][0]);
      if (dice < 0.38 && free.length > 3) return ripple(free.map(([id]) => id));
    }
    const [a, A] = free[Math.floor(Math.random() * free.length)];
    const p = A.at();
    const near = free.filter(([id]) => id !== a).sort((x, y) => Math.hypot(x[1].at().x - p.x, x[1].at().y - p.y) - Math.hypot(y[1].at().x - p.x, y[1].at().y - p.y));
    const [b] = near[Math.floor(Math.random() * Math.min(3, near.length))];
    const text = meet(a, b, meetingFor(a, b), true);
    if (text && !picked) setSay(text);
  };
  useEffect(() => {
    if (!stage.w || shopOpen) return;
    let t: ReturnType<typeof setTimeout>;
    const loop = (ms: number) => {
      t = setTimeout(() => {
        idea.current();
        loop(4200 + Math.random() * 3600);
      }, ms);
    };
    loop(2600);
    return () => clearTimeout(t);
  }, [stage.w, shopOpen]);

  /** The chosen cat gets a visit from a friend. */
  const friend = () => {
    const id = picked ?? middleCat();
    setPicked(id);
    const me = walkers.current.get(id);
    if (!me) return;
    if (cats.length < 2) return setSay('No other cat lives here yet. Keep learning, and one will come!');
    const p = me.at();
    const others = [...walkers.current].filter(([o]) => o !== id).sort((x, y) => Math.abs(x[1].at().x - p.x) - Math.abs(y[1].at().x - p.x)).slice(0, 5);
    const [o] = others[Math.floor(Math.random() * others.length)];
    buzz('light');
    playSfx('meow');
    // wait until the choice has reached the cat, so it stands still
    let m = meetingFor(o, id);
    while (m.chase) m = meetingFor(o, id); // the chosen cat stays where it is
    quiet.current = Date.now() + 5000;
    wait(60, () => setSay(meet(o, id, m)));
    if (!done.current.has(`${id}:${o}`)) {
      done.current.add(`${id}:${o}`);
      setState((s) => addFriend(addFriend(s, id, 1), o, 1));
    }
  };
  /** A ball of yarn rolls through the room, and whoever is close runs after it. */
  const throwYarn = () => {
    tidy();
    const spot = { x: view.current + stage.w * (0.25 + Math.random() * 0.5), y: floor.y0 + (floor.y1 - floor.y0) * (0.35 + Math.random() * 0.6) + size * 0.86 };
    setPicked(null);
    quiet.current = Date.now() + 6500;
    setYarn({ ...spot, k: ++count.current });
    roll.setValue(0);
    Animated.timing(roll, { toValue: 1, duration: reduced ? 1 : 900, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    playSfx('boing');
    const run = around(false)
      .sort((a, b) => Math.hypot(a[1].at().x - spot.x, a[1].at().y - spot.y) - Math.hypot(b[1].at().x - spot.x, b[1].at().y - spot.y))
      .slice(0, 4);
    if (!run.length) return setSay('The yarn rolls away. Nobody is here to see it.');
    wait(80, () =>
      run.forEach(([who], i) => {
        const c = walkers.current.get(who);
        if (!c) return;
        const side = i % 2 ? 1 : -1;
        c.ask({ to: { x: spot.x - size / 2 + side * size * (0.62 + Math.floor(i / 2) * 0.8), y: spot.y - size * 0.86 - Math.floor(i / 2) * 14 }, fast: true, mood: i ? 'cheer' : 'love', bubble: i ? { text: ['Mine!', 'Yarn!', 'Wait!'][i - 1] } : { icon: 'heart' }, right: side < 0, hop: true, ms: 3400 });
        c.busy = Date.now() + 5200;
      }),
    );
    setSay(`${catById(run[0][0]).name} gets the yarn first!`);
    wait(6200, () => setYarn(null));
  };
  /** The feather flies to where she tapped, and the closest cats pounce on it. */
  const flick = (x: number, y: number) => {
    setWand({ x, y });
    Animated.spring(wandAt, { toValue: { x, y }, speed: 16, bounciness: 14, useNativeDriver: true }).start();
    quiet.current = Date.now() + 6000;
    buzz('light');
    playSfx('boing');
    const run = around(false)
      .filter(([who]) => who !== picked)
      .sort((a, b) => Math.hypot(a[1].at().x + size / 2 - x, a[1].at().y + size / 2 - y) - Math.hypot(b[1].at().x + size / 2 - x, b[1].at().y + size / 2 - y))
      .slice(0, 3);
    run.forEach(([who], i) => {
      const c = walkers.current.get(who);
      if (!c) return;
      const side = i === 1 ? -1 : 1;
      c.ask({ to: { x: x - size / 2 + (i ? side * size * 0.75 : 0), y: y - size * 0.7 + (i ? 10 : 0) }, fast: true, mood: 'cheer', bubble: i ? undefined : { text: 'Got it!' }, right: i === 1, trick: i ? 'hop' : 'pounce', ms: 1700 });
    });
    if (run.length) setSay(`${catById(run[0][0]).name} pounces on the feather!`);
  };
  const toggleWand = () => {
    if (wand) {
      setWand(null);
      return setSay('The feather is put away.');
    }
    tidy();
    const x = view.current + stage.w / 2;
    const y = floor.y0 + size * 0.4;
    wandAt.setValue({ x, y });
    setWand({ x, y });
    setSay('Tap anywhere on the floor. They will chase the feather!');
  };
  const blow = () => {
    tidy();
    born.current = Date.now();
    popped.current = 0;
    quiet.current = Date.now() + 9000;
    playSfx('boing');
    const left = view.current;
    setBubbles({ k: ++count.current, list: Array.from({ length: 12 }, (_, i) => ({ x: left + stage.w * (0.08 + ((i * 37) % 84) / 100), late: i * 380, ms: 4200 + (i % 4) * 600, r: 24 + (i % 3) * 7, gone: false })) });
    setSay('Bubbles! Pop them before they float away.');
    // the cats look up and jump after them
    wait(700, () => around(false).forEach(([who], i) => wait(i * 260, () => walkers.current.get(who)?.ask({ mood: 'cheer', trick: i % 2 ? 'pounce' : 'hop', ms: 1600 }))));
    wait(4200, () => around(false).forEach(([who], i) => wait(i * 200, () => walkers.current.get(who)?.ask({ mood: 'happy', trick: i % 2 ? 'hop' : 'pounce', ms: 1400 }))));
  };
  useEffect(() => {
    if (!bubbles) return;
    const t = setTimeout(() => {
      setBubbles(null);
      setSay(popped.current ? `You popped ${popped.current} of 12 bubbles!` : 'All the bubbles floated away.');
    }, 12 * 380 + 6200);
    return () => clearTimeout(t);
  }, [bubbles?.k]);
  /** Bubbles move on their own, so the world works out from the clock which one was touched. */
  const pop = (tx: number, ty: number) => {
    if (!bubbles) return false;
    const t = Date.now() - born.current;
    const i = bubbles.list.findIndex((b) => {
      const k = (t - b.late) / b.ms;
      if (b.gone || k < 0 || k > 1) return false;
      const y = stage.h - k * (stage.h + b.r * 2);
      return Math.hypot(tx - b.x, ty - y) < b.r + 14;
    });
    if (i < 0) return false;
    popped.current++;
    buzz('light');
    playSfx('tap');
    setBubbles({ k: bubbles.k, list: bubbles.list.map((b, n) => (n === i ? { ...b, gone: true } : b)) });
    setSay(popped.current === 12 ? 'Every single bubble. The cats are amazed!' : `Pop! ${popped.current} so far.`);
    return true;
  };
  /** Puts every toy away. */
  const tidy = () => {
    toyRun.current++;
    setPicked(null);
    setWand(null);
    setBubbles(null);
    setYarn(null);
    setToy(null);
  };
  /** A toy that moves by itself. The cats follow it, sit in it or ride on it. */
  const bring = (kind: ToyKind) => {
    tidy();
    const run = toyRun.current;
    const on = (ms: number, f: () => void) => wait(ms, () => void (toyRun.current === run && f()));
    const ask = (id: CatId, c: Ask) => walkers.current.get(id)?.ask(c);
    const left = Math.max(0, Math.min(wide - stage.w, view.current));
    const mid = left + stage.w / 2;
    const foot = size * 0.93; // from the top of a cat to its feet
    const near = (n: number, x: number, y: number) =>
      around(false)
        .sort((a, b) => Math.hypot(a[1].at().x + size / 2 - x, a[1].at().y + foot - y) - Math.hypot(b[1].at().x + size / 2 - x, b[1].at().y + foot - y))
        .slice(0, n)
        .map(([id]) => id);
    const move = (to: Spot, ms: number) => {
      if (reduced) return toyAt.setValue(to);
      Animated.timing(toyAt, { toValue: to, duration: ms, easing: Easing.linear, useNativeDriver: true }).start();
    };
    const name = (id: CatId) => catById(id).name;
    const show = (at: Spot, z: number) => {
      toyAt.setValue(at);
      toyHop.setValue(0);
      toyDir.setValue(1);
      setToy({ kind, k: ++count.current, z });
    };
    buzz('light');
    playSfx('boing');
    const first = near(1, mid, floor.y1)[0];
    if (!first) return setSay('Nobody is here to play. Drag the room to find the cats.');

    if (kind === 'laser' || kind === 'mouse') {
      let p: Spot = { x: mid, y: floor.y1 + foot };
      show(p, kind === 'laser' ? 99998 : Math.round(floor.y1) + 2);
      setSay(kind === 'laser' ? 'A red dot! Nobody can sit still.' : 'The wind-up mouse is off. After it!');
      let at = 300;
      let last: CatId = first;
      for (let i = 0; i < 7; i++) {
        const to: Spot = { x: left + stage.w * (i % 2 ? 0.14 + Math.random() * 0.2 : 0.66 + Math.random() * 0.2), y: floor.y0 + Math.random() * (floor.y1 - floor.y0) + foot };
        const right = to.x > p.x;
        const ms = kind === 'laser' ? 380 : 1100;
        on(at, () => {
          toyDir.setValue(right ? -1 : 1);
          move(to, ms);
          const pack = near(4, to.x, to.y);
          last = pack[0] ?? last;
          pack.forEach((id, n) => {
            const side = (right ? -1 : 1) * (n % 2 ? -1 : 1);
            ask(id, { to: { x: to.x - size / 2 + side * size * (0.5 + Math.floor(n / 2) * 0.72), y: to.y - foot + (n % 2 ? 6 : 0) }, fast: true, mood: 'cheer', right: side < 0, trick: n ? undefined : 'pounce', ms: 900 });
          });
        });
        at += ms + (kind === 'laser' ? 1150 : 700);
        p = to;
      }
      quiet.current = Date.now() + at + 3200;
      on(at + 300, () => {
        if (kind === 'laser') {
          setToy(null);
          setSay('The dot is gone. Everybody is still looking for it.');
          return near(4, p.x, p.y).forEach((id, n) => ask(id, { mood: 'think', bubble: n ? undefined : { text: 'Huh?' }, right: n % 2 === 0, ms: 2400 }));
        }
        setSay(`${name(last)} caught the mouse!`);
        ask(last, { to: { x: p.x - size / 2, y: p.y - foot - 2 }, fast: true, mood: 'love', bubble: { icon: 'heart' }, ms: 2200 });
        on(1900, () => setToy(null));
      });
      return;
    }

    if (kind === 'ball') {
      const team = near(stage.w / size > 4.5 ? 5 : 3, mid, floor.y1);
      const spots = team.map((_, i) => clampTo({ x: left + stage.w * ((i + 0.5) / team.length) - size / 2, y: i % 2 ? floor.y0 : floor.y1 }, floor));
      const ready = Math.max(...team.map((id, i) => Math.hypot(walkers.current.get(id)!.at().x - spots[i].x, walkers.current.get(id)!.at().y - spots[i].y) * FAST), 300) + 300;
      const nose = (i: number): Spot => ({ x: spots[i].x + size / 2, y: spots[i].y + size * 0.2 });
      show(nose(0), 99998);
      setSay(team.length > 1 ? 'Ball game! Nobody wants to drop it.' : `${name(first)} plays ball alone. It still counts.`);
      on(60, () => team.forEach((id, i) => ask(id, { to: spots[i], fast: true, mood: 'happy', right: i < team.length / 2, ms: 16000 })));
      let who = 0;
      const PASS = 850;
      for (let n = 0; n < 9; n++) {
        const from = who;
        const to = team.length < 2 ? 0 : (from + 1 + Math.floor(Math.random() * (team.length - 1))) % team.length;
        on(ready + n * (PASS + 120), () => {
          ask(team[from], { mood: 'cheer', trick: 'boing', right: spots[to].x > spots[from].x, ms: 16000 });
          playSfx('tap');
          move(nose(to), PASS);
          if (!reduced) Animated.sequence([Animated.timing(toyHop, { toValue: -size * 0.75, duration: PASS / 2, easing: Easing.out(Easing.quad), useNativeDriver: true }), Animated.timing(toyHop, { toValue: 0, duration: PASS / 2, easing: Easing.in(Easing.quad), useNativeDriver: true })]).start();
        });
        who = to;
      }
      const end = ready + 9 * (PASS + 120) + 200;
      quiet.current = Date.now() + end + 2500;
      on(end, () => {
        setToy(null);
        setSay(team.length > 1 ? 'Nine passes, and nobody dropped it!' : 'What a catch!');
        team.forEach((id, i) => ask(id, { mood: i % 2 ? 'love' : 'cheer', trick: 'hop', ms: 1700 }));
      });
      return;
    }

    if (kind === 'box') {
      const seat = clampTo({ x: mid - size / 2, y: floor.y0 + (floor.y1 - floor.y0) * 0.6 }, floor);
      const at: Spot = { x: seat.x + size / 2, y: seat.y + size * 1.02 };
      show(at, Math.round(seat.y));
      if (!reduced) {
        toyHop.setValue(-stage.h * 0.6);
        on(60, () => Animated.timing(toyHop, { toValue: 0, duration: 750, easing: Easing.bounce, useNativeDriver: true }).start()); // once it is there
      }
      setSay('A box! An empty box! The best kind.');
      const [cat, ...rest] = near(3, at.x, at.y);
      on(950, () => {
        ask(cat, { to: seat, fast: true, mood: 'purr', bubble: { text: 'Mine.' }, ms: 2600 });
        rest.forEach((id, i) => ask(id, { to: { x: seat.x + (i ? 1 : -1) * size * 0.98, y: seat.y + 4 }, mood: 'think', right: !i, ms: 6500 }));
      });
      on(4200, () => setSay(`${name(cat)} fits in the box. It was made for this.`));
      on(5400, () => ask(cat, { mood: 'sleep', ms: 4600 }));
      on(10200, () => {
        setToy(null);
        setSay(`${name(cat)} is done with the box now.`);
        ask(cat, { mood: 'cheer', trick: 'boing', ms: 1200 });
      });
      quiet.current = Date.now() + 12000;
      return;
    }

    // the robot vacuum: one cat rides across the room and back
    const y = floor.y1 - size * 0.06;
    const from: Spot = clampTo({ x: left + 10, y }, floor);
    const far = stage.w - size - 24;
    const rider = near(1, from.x, y + foot)[0] ?? first;
    const under = (x: number): Spot => ({ x: x + size / 2, y: y + size * 1.12 });
    const c = walkers.current.get(rider)!.at();
    const ready = Math.max(900, Math.hypot(c.x - from.x, c.y - from.y) * FAST) + 500;
    const ms = Math.max(900, far * RIDE);
    show({ x: left - size, y: under(0).y }, Math.round(y));
    setSay(`Brrrr. The robot vacuum is here, and ${name(rider)} has a plan.`);
    on(60, () => {
      ask(rider, { to: from, fast: true, mood: 'happy', right: true, ms: 9000 });
      move(under(from.x), 900);
      around(false).forEach(([id], i) => id !== rider && i < 5 && ask(id, { to: { x: walkers.current.get(id)!.at().x, y: floor.y0 }, mood: 'think', bubble: i === 1 ? { text: '?!' } : undefined, ms: ready + ms }));
    });
    on(ready, () => {
      setSay(`${name(rider)} rides the robot vacuum!`);
      ask(rider, { to: { x: from.x + far, y }, ride: true, mood: 'purr', ms: 400 });
      move(under(from.x + far), ms);
    });
    on(ready + ms + 400, () => {
      ask(rider, { to: from, ride: true, mood: 'love', ms: 400 });
      move(under(from.x), ms);
    });
    on(ready + 2 * ms + 900, () => {
      ask(rider, { to: { x: from.x + size * 0.9, y }, mood: 'cheer', bubble: { text: 'Again!' }, trick: 'boing', ms: 1800 });
      move({ x: left - size, y: under(0).y }, 1100);
      setSay('The floor is clean, and somebody wants another ride.');
    });
    on(ready + 2 * ms + 2100, () => setToy(null));
    quiet.current = Date.now() + ready + 2 * ms + 4200;
  };
  /** Clothes for whoever she picked. */
  const dress = (id: CatId, what: Outfit, cost: number) => {
    const off = state.pet.wear?.[id] === what;
    if (!off && !owns(state, what, cost) && treats < cost) return setMirror('Not enough treats yet. Lessons bring treats!');
    buzz('success');
    playSfx(off ? 'tap' : 'meow');
    setState((s) => {
      const next = buyThing(s, what, cost);
      return owns(next, what, cost) ? { ...next, pet: { ...next.pet, wear: { ...(next.pet.wear ?? {}), [id]: off ? null : what } } } : next;
    });
    setMirror(off ? `${catById(id).name} is back to just fur.` : `${catById(id).name}: "${WEAR_LINES[what]}"`);
  };
  /** Everybody you can see does the same thing at once. */
  const everybody = (what: 'dance' | 'nap') => {
    setPicked(null);
    quiet.current = Date.now() + 8000;
    const all = around(false);
    playSfx(what === 'dance' ? 'complete' : 'purr');
    setSay(what === 'dance' ? 'Dance party! Everybody is up.' : 'Shh. Everybody is asleep now.');
    wait(80, () =>
      all.forEach(([who], i) => {
        const c = { ask: (x: Ask) => walkers.current.get(who)?.ask(x) };
        if (what === 'nap') return wait(i * 220, () => c.ask({ mood: 'sleep', bubble: { icon: 'moon' }, ms: 6800 }));
        for (let n = 0; n < 6; n++) wait(n * 1000 + (i % 3) * 180, () => c.ask({ mood: 'cheer', bubble: (n + i) % 3 === 0 ? { icon: 'music' } : undefined, right: (n + i) % 2 === 0, hop: n % 2 === 0, trick: n % 2 ? (['boing', 'squash', 'hop', 'bow'] as const)[(n + i) % 4] : undefined, ms: 1150 }));
      }),
    );
  };

  const fit = artFit(stage.w, stage.h);
  const words = realScale(state.settings.textScale);
  const lineH = Math.round(56 * Math.max(1, Math.min(1.75, words)) * (words > 1.2 ? 1.4 : 1)); // two lines, or three when the words are big
  const cell = Math.floor((Math.min(stage.w, 620) - 40 - (words > 1.2 ? 10 : 20)) / (words > 1.2 ? 2 : 3)) - 2;
  const pickedCat = picked ? catById(picked) : null;
  const level = picked ? friendship(friendPoints(state, picked)).name : null;
  const treatsA11y = `${treats} treats. Change the room`;
  const whom = pickedCat ? pickedCat.name : 'the cat in the middle';
  const groups = [
    {
      title: 'Together',
      tiles: (
        <>
          <ActionTile art="heart" icon="heart" label="Pet" a11y={`Pet ${whom}`} onPress={() => together('pet')} />
          <ActionTile art="trick" icon="sparkle" label="Play" a11y={`Play with ${whom}`} onPress={() => together('play')} />
          <ActionTile art="fish" icon="fish" label="Snack" a11y={`Give ${whom} a snack for ${SNACK} treat`} onPress={() => together('snack')} />
          <ActionTile art="friends" icon="paw" label="Friend" a11y={`Call a friend for ${whom}`} onPress={friend} />
        </>
      ),
    },
    {
      title: 'Toys',
      tiles: (
        <>
          <ActionTile art="feather" icon="feather" label="Wand" a11y={wand ? 'Put the feather away' : 'Take out the feather wand'} on={!!wand} onPress={toggleWand} />
          <ActionTile art="bubbles" icon="sparkle" label="Bubble" a11y="Blow soap bubbles" on={!!bubbles} onPress={blow} />
          <ActionTile art="yarn" icon="yarn" label="Yarn" a11y="Throw a ball of yarn" onPress={throwYarn} />
          <ActionTile art="laser" icon="eye" label="Laser" a11y="Laser dot" on={toy?.kind === 'laser'} onPress={() => bring('laser')} />
          <ActionTile art="ball" icon="star" label="Ball" a11y="Ball game" on={toy?.kind === 'ball'} onPress={() => bring('ball')} />
          <ActionTile art="mouse" icon="bolt" label="Mouse" a11y="Wind-up mouse" on={toy?.kind === 'mouse'} onPress={() => bring('mouse')} />
          <ActionTile art="catbox" icon="box" label="Box" a11y="Put down a cardboard box" on={toy?.kind === 'box'} onPress={() => bring('box')} />
          <ActionTile art="robot" icon="refresh" label="Robot" a11y="Robot vacuum" on={toy?.kind === 'robot'} onPress={() => bring('robot')} />
        </>
      ),
    },
    {
      title: 'Everybody',
      tiles: (
        <>
          <ActionTile art="star" icon="music" label="Dance" a11y="Start a dance party" onPress={() => everybody('dance')} />
          <ActionTile art="moon" icon="moon" label="Nap" a11y="Nap time for everybody" onPress={() => everybody('nap')} />
          <ActionTile
            art="flag"
            icon="crown"
            label="Parade"
            a11y="Start a cat parade"
            onPress={() => {
              tidy();
              const who = around(false).map(([id]) => id);
              if (who.length < 2 || reduced) return setSay('A parade needs more cats. Drag the room to find them.');
              wait(60, () => parade(who));
            }}
          />
          <ActionTile
            art="bolt"
            icon="bolt"
            label="Zoom"
            a11y="Somebody gets the zoomies"
            onPress={() => {
              const id = picked ?? middleCat();
              tidy();
              wait(60, () => zoomies(id));
            }}
          />
        </>
      ),
    },
    {
      title: 'Make it yours',
      tiles: (
        <>
          <ActionTile art="bow" icon="bow" label="Clothes" a11y={`Clothes for ${whom}`} onPress={() => { setMirror(''); setCloset(picked ?? middleCat()); }} />
          <ActionTile art="paint" icon="palette" label="Room" a11y="Change the colors of the room" onPress={() => setShopOpen(true)} />
        </>
      ),
    },
  ];
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View
        style={{ flex: 1, overflow: 'hidden' }}
        onLayout={(e) => {
          const { width: w, height: h } = e.nativeEvent.layout;
          setStage((s) => (Math.abs(s.w - w) < 1 && Math.abs(s.h - h) < 1 ? s : { w, h }));
        }}
      >
        {stage.w > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={64}
            onScroll={(e) => onScroll(e.nativeEvent.contentOffset.x)}
            style={{ flex: 1 }}
            contentContainerStyle={{ width: wide, height: stage.h }}
          >
            <Panels n={screens} w={stage.w} h={stage.h} time={time} dark={dark} decor={decor} />
            {skin ? <ToyTrain wide={wide} y={fit.y(464)} k={fit.k * 0.72} /> : null}
            {cats.map((cid, i) => (
              <RoamingCat key={cid} id={cid} start={startSpot(i, cats.length, wide, floor, size)} floor={floor} size={size} screen={stage.w} walkers={walkers} view={view} selected={picked === cid} react={react?.id === cid ? react : undefined} delay={900 + ((i * 7) % 11) * 420} hush={hushed.includes(cid)} onPick={tapCat} />
            ))}
            {toy
              ? (toy.kind === 'box' ? [false, true] : [false]).map((front) => (
                  <Animated.View key={`${toy.k}${front}`} pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, zIndex: toy.z + (front ? 2 : 0), transform: [...toyAt.getTranslateTransform(), { translateY: toyHop }] }}>
                    {toy.kind === 'laser' ? (
                      <View style={{ marginLeft: -15, marginTop: -20, width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(255, 70, 110, 0.35)', alignItems: 'center', justifyContent: 'center' }}>
                        <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: '#FF3D68', borderWidth: 2.5, borderColor: '#FFFFFF' }} />
                      </View>
                    ) : toy.kind === 'mouse' ? (
                      <Animated.View style={{ marginLeft: -24, marginTop: -44, transform: [{ scaleX: toyDir }] }}>
                        <Sticker name="mouse" size={48} />
                      </Animated.View>
                    ) : toy.kind === 'ball' ? (
                      <View style={{ marginLeft: -24, marginTop: -48 }}>
                        <Sticker name="ball" size={48} face={false} />
                      </View>
                    ) : toy.kind === 'box' ? (
                      <View style={{ marginLeft: -size * 0.56, marginTop: -size * 0.69 }}>
                        <BoxToy size={size * 1.12} front={front} />
                      </View>
                    ) : (
                      <View style={{ marginLeft: -size * 0.64, marginTop: -size * 0.42 }}>
                        <RobotToy size={size * 1.28} />
                      </View>
                    )}
                  </Animated.View>
                ))
              : null}
            {yarn ? (
              <Animated.View
                key={yarn.k}
                pointerEvents="none"
                style={{ position: 'absolute', left: yarn.x - 26, top: yarn.y - 26, zIndex: Math.round(yarn.y), transform: [{ translateX: roll.interpolate({ inputRange: [0, 1], outputRange: [-stage.w * 0.5, 0] }) }, { rotate: roll.interpolate({ inputRange: [0, 1], outputRange: ['-900deg', '0deg'] }) }] }}
              >
                <Sticker name="yarn" size={52} face={false} />
              </Animated.View>
            ) : null}
            {bubbles ? bubbles.list.map((b, i) => (b.gone ? null : <SoapBubble key={`${bubbles.k}-${i}`} b={b} h={stage.h} />)) : null}
            {wand ? (
              <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -28, top: -28, zIndex: 99999, transform: [...wandAt.getTranslateTransform(), { rotate: sway.interpolate({ inputRange: [0, 1], outputRange: ['-24deg', '24deg'] }) }] }}>
                <Sticker name="feather" size={56} face={false} />
              </Animated.View>
            ) : null}
            <Pressable onPress={tapAt} accessible={false} importantForAccessibility="no" style={{ position: 'absolute', left: 0, top: 0, width: wide, height: stage.h, zIndex: 100000 }} />
          </ScrollView>
        ) : null}

        {/* the top of the picture stays small, so nothing covers the cats: what they say is under it */}
        <View pointerEvents="box-none" style={{ position: 'absolute', left: 14, right: 14, top: insets.top + 10, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <RoundBtn icon="back" onPress={() => onLeave(-1)} size={50} a11y={`Go to ${prev}`} variant="soft" />
          {skin ? (
            <StatPill art="fish" label={treatsA11y} text={`${treats}`} onPress={() => setShopOpen(true)} />
          ) : (
            <Pressable onPress={() => setShopOpen(true)} accessibilityRole="button" accessibilityLabel={treatsA11y} style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, borderRadius: 24, borderWidth: 2, borderColor: colors.brand, backgroundColor: colors.surface }}>
              <Icon name="fish" size={24} color={colors.accent} />
              <Txt bold>{treats}</Txt>
            </Pressable>
          )}
          <View pointerEvents="none" style={{ flex: 1 }} />
          <RoundBtn icon="next" onPress={() => onLeave(1)} size={50} a11y={`Go to ${next}`} variant="soft" />
        </View>
      </View>

      <RoomPanel>
        {/* always the same height, so the room never jumps; a long line can be scrolled */}
        <View style={{ height: lineH, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }} persistentScrollbar>
            <View accessibilityLiveRegion="polite">
              <Txt v="small" center={!pickedCat}>{pickedCat ? <Txt v="small" bold color={colors.accent}>{`${pickedCat.name}, ${level}. `}</Txt> : null}{say || `${cats.length} ${cats.length === 1 ? 'cat lives' : 'cats live'} here. Tap one to say hi${screens > 1 ? ', or drag the room to see everybody' : ''}!`}</Txt>
            </View>
          </ScrollView>
          {pickedCat ? <RoundBtn icon="x" size={48} variant="soft" onPress={() => { setPicked(null); setSay(''); }} a11y={`Say bye to ${pickedCat.name}`} /> : null}
        </View>
        <ScrollView style={{ height: Math.round(Math.max(150, Math.min(270, tall * 0.245))) }} contentContainerStyle={{ gap: 8, paddingBottom: 8 }} persistentScrollbar>
          {groups.map((g) => (
            <View key={g.title} style={{ gap: 6 }}>
              <Txt v="small" bold color={colors.accent}>{g.title}</Txt>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{g.tiles}</View>
            </View>
          ))}
        </ScrollView>
      </RoomPanel>

      <Sheet visible={!!closet} onClose={() => setCloset(null)} title={closet ? `Dress up ${catById(closet).name}` : ''}>
        {closet ? (
          <>
            <View style={{ alignItems: 'center' }}>
              <Mascot cat={closet} size={130} tapToMeow={false} alive={!reduced} />
            </View>
            <View accessibilityLiveRegion="polite">
              <Txt center>{mirror || 'What should it be today?'}</Txt>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Icon name="fish" size={24} color={colors.accent} />
              <Txt bold>{treats} {treats === 1 ? 'treat' : 'treats'}</Txt>
            </View>
            <Txt v="small" center color={colors.textMuted}>Buy something once, and every cat can wear it.</Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
              {OUTFITS.map((o) => {
                const on = state.pet.wear?.[closet] === o.id;
                return (
                  <Pick key={o.id} w={cell} name={o.name} status={on ? 'on' : owns(state, o.id, o.cost) ? 'mine' : o.cost} selected={on} onPress={() => dress(closet, o.id, o.cost)}>
                    <Mascot cat={closet} size={76} face wear={o.id} tapToMeow={false} paws={false} acts={false} alive={false} />
                  </Pick>
                );
              })}
            </View>
          </>
        ) : null}
      </Sheet>

      <Sheet visible={shopOpen} onClose={() => setShopOpen(false)} title="Change the room">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icon name="fish" size={24} color={colors.accent} />
          <Txt bold>You have {treats} {treats === 1 ? 'treat' : 'treats'}</Txt>
        </View>
            <>
              <Txt v="small" color={colors.textMuted}>These change the living room, here and in Rooms.</Txt>
              {DECOR.map((part) => (
                <View key={part.slot} style={{ gap: space.xs }}>
                  <Kicker icon="home">{part.title}</Kicker>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
                    {part.items.map((item) => {
                      const have = owns(state, `${part.slot}:${item.id}`, item.cost);
                      const active = decor[part.slot] === item.id;
                      const short = !have && treats < item.cost;
                      return (
                        <Pressable
                          key={item.id}
                          onPress={() => chooseDecor(part.slot, item.id, item.cost)}
                          disabled={short || active}
                          accessibilityRole="button"
                          accessibilityState={{ selected: active, disabled: short }}
                          accessibilityLabel={`${item.name}. ${active ? 'In the room' : have ? 'Yours' : `${item.cost} treats`}`}
                          style={{ minHeight: 48, paddingHorizontal: 14, borderRadius: radii.chip, borderWidth: active ? 3 : 2, borderColor: active ? colors.brand : colors.border, backgroundColor: active ? colors.brandSoft : colors.surface, opacity: short ? 0.5 : 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}
                        >
                          {item.color ? <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: item.color }} /> : null}
                          <Txt v="small" bold>{item.name}</Txt>
                          {active ? <Icon name="check" size={20} color={colors.accent} /> : !have ? <Txt v="small" color={colors.textMuted}>{item.cost} treats</Txt> : null}
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ))}
            </>
      </Sheet>
    </View>
  );
}
