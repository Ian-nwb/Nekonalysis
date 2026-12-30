import React, { MutableRefObject, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, GestureResponderEvent, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { timeOfDay } from '../../art/bits';
import { addFriend, buyThing, DECOR, decorOf, DecorSlot, friendPoints, friendship, owns } from '../../catroom';
import { catById, CatId, currentCat, unlockedCats } from '../../cats';
import { foodLine, greetLine, petLine } from '../../catLines';
import { Bubble, Meeting, meetingFor } from '../../catMeet';
import { buzz } from '../../haptics';
import { useReducedMotion } from '../../motion';
import { playSfx } from '../../sfx';
import { useApp } from '../../state';
import { radii, space } from '../../theme';
import { Sticker } from '../../art/Sticker';
import { Icon } from '../Icon';
import { Sheet } from '../kit';
import { Mascot, Mood } from '../Mascot';
import { Kicker, realScale, Txt } from '../ui';
import { RoundBtn, useDark } from './Frame';
import { ActionTile, RoomArt, RoomPanel, StatPill } from './RoomParts';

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
type Ask = { to?: Spot; fast?: boolean; mood?: Mood; bubble?: Bubble; /** look to the right */ right?: boolean; hop?: boolean; ms: number };
const PACE = 17; // milliseconds for one step to the side
const FAST = 7;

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
  onPick: (id: CatId) => void;
};

const IDLE: Mood[] = ['happy', 'happy', 'purr', 'sleep', 'think'];

const RoamingCat = React.memo(function RoamingCat({ id, start, floor, size, screen, walkers, view, selected, react, delay, onPick }: RoamCatProps) {
  const reduced = useReducedMotion();
  const { colors } = useApp();
  const x = useRef(new Animated.Value(start.x)).current;
  const y = useRef(new Animated.Value(start.y)).current;
  const hop = useRef(new Animated.Value(0)).current;
  const pos = useRef(start);
  const walk = useRef<{ from: Spot; to: Spot; at: number; ms: number } | null>(null);
  const isNear = (px: number) => px + size > view.current - screen * 0.6 && px < view.current + screen * 1.6;
  const [near, setNear] = useState(() => isNear(start.x)); // cats far off the screen are not drawn
  const [depth, setDepth] = useState(start.y);
  const [walking, setWalking] = useState(false);
  const [flip, setFlip] = useState(false); // cats look left; flipped they look right
  const [idleMood, setIdleMood] = useState<Mood>('happy');
  const [bubble, setBubble] = useState<Bubble | null>(null);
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
    const me: Walker = { at: now, to: pos.current, look: () => setNear(isNear(now().x)), ask: () => {}, busy: walkers.current.get(id)?.busy ?? 0 };
    walkers.current.set(id, me);
    me.look();
    const rest = (ms: number) => {
      timer = setTimeout(step, ms);
    };
    const goTo = (to: Spot, pace: number, then: () => void) => {
      const from = pos.current;
      const far = Math.hypot(to.x - from.x, to.y - from.y);
      me.to = to;
      setIdleMood('happy');
      setFlip(to.x > from.x);
      setDepth(Math.max(from.y, to.y));
      setWalking(true);
      const ms = Math.max(pace === FAST ? 260 : 900, Math.round(far * pace));
      walk.current = { from, to, at: Date.now(), ms };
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
        setIdleMood(c.mood ?? 'happy');
        setBubble(c.bubble ?? null);
        if (c.hop) jump();
        me.busy = Date.now() + c.ms + 300;
        timer = setTimeout(() => {
          if (!alive) return;
          setBubble(null);
          setIdleMood('happy');
          if (!reduced && !selected) rest(900 + Math.random() * 2200);
        }, c.ms);
      };
      setBubble(null);
      if (c.to && !reduced && !selected) goTo(clampTo(c.to, floor), c.fast ? FAST : PACE, show);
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
      if (!isNear(from.x)) return rest(2500 + Math.random() * 2500); // nobody is looking
      if (Math.random() < 0.3) {
        setIdleMood(IDLE[Math.floor(Math.random() * IDLE.length)]);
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
      if (best < 0.82 || far < size * 0.3) return rest(1500 + Math.random() * 1500);
      goTo(to, PACE, () => rest(1600 + Math.random() * 2800));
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
    if (react) jump();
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
          <Mascot cat={id} mood={react?.mood ?? idleMood} size={size} walking={walking && !react && !selected} flip={flip} tapToMeow={false} alive={!reduced} />
          <View style={{ marginTop: -4, paddingHorizontal: 9, paddingVertical: 2, borderRadius: 12, backgroundColor: selected ? colors.brand : 'rgba(27, 20, 32, 0.78)' }}>
            <Txt v="small" bold color={selected ? colors.onBrand : '#FFFDF9'} cap={1.15}>{cat.name}</Txt>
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
        </View>
      ))}
    </>
  );
});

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
  const [more, setMore] = useState(false); // big words: the second half of the buttons
  const [yarn, setYarn] = useState<{ x: number; y: number; k: number } | null>(null);
  const roll = useRef(new Animated.Value(0)).current;
  const reduced = useReducedMotion();
  const later = useRef(new Set<ReturnType<typeof setTimeout>>());
  const walkers = useRef(new Map<CatId, Walker>());
  const view = useRef(0);
  // friendship grows once per cat for each thing you do together in one visit
  const done = useRef(new Set<string>());
  const count = useRef(0);

  const treats = state.pet.treats;
  const big = realScale(state.settings.textScale) > 1.05;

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
        walkers.current.get(a)?.ask({ mood: x.a, bubble: x.bubbleA, right: left, hop: x.hop === 'a' || x.hop === 'both', ms: x.ms + 120 });
        walkers.current.get(b)?.ask({ mood: x.b, bubble: x.bubbleB, right: !left, hop: x.hop === 'b' || x.hop === 'both', ms: x.ms + 120 });
      });
      at += x.ms;
    });
    return m.say.replace('{a}', catById(a).name).replace('{b}', catById(b).name);
  };
  // every few seconds somebody has an idea
  const idea = useRef(() => {});
  idea.current = () => {
    const free = around().filter(([id]) => id !== picked);
    if (free.length < 2) return;
    const [a, A] = free[Math.floor(Math.random() * free.length)];
    const p = A.at();
    const near = free.filter(([id]) => id !== a).sort((x, y) => Math.hypot(x[1].at().x - p.x, x[1].at().y - p.y) - Math.hypot(y[1].at().x - p.x, y[1].at().y - p.y));
    const [b] = near[Math.floor(Math.random() * Math.min(3, near.length))];
    if (Date.now() < quiet.current) return;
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
        for (let n = 0; n < 6; n++) wait(n * 1000 + (i % 3) * 180, () => c.ask({ mood: 'cheer', bubble: (n + i) % 3 === 0 ? { icon: 'music' } : undefined, right: (n + i) % 2 === 0, hop: true, ms: 1150 }));
      }),
    );
  };

  const pickedCat = picked ? catById(picked) : null;
  const level = picked ? friendship(friendPoints(state, picked)).name : null;
  const treatsA11y = `${treats} treats. Change the room`;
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
            {cats.map((cid, i) => (
              <RoamingCat key={cid} id={cid} start={startSpot(i, cats.length, wide, floor, size)} floor={floor} size={size} screen={stage.w} walkers={walkers} view={view} selected={picked === cid} react={react?.id === cid ? react : undefined} delay={900 + ((i * 7) % 11) * 420} onPick={tapCat} />
            ))}
            {yarn ? (
              <Animated.View
                key={yarn.k}
                pointerEvents="none"
                style={{ position: 'absolute', left: yarn.x - 26, top: yarn.y - 26, zIndex: Math.round(yarn.y), transform: [{ translateX: roll.interpolate({ inputRange: [0, 1], outputRange: [-stage.w * 0.5, 0] }) }, { rotate: roll.interpolate({ inputRange: [0, 1], outputRange: ['-900deg', '0deg'] }) }] }}
              >
                <Sticker name="yarn" size={52} face={false} />
              </Animated.View>
            ) : null}
            <Pressable onPress={tapAt} accessible={false} importantForAccessibility="no" style={{ position: 'absolute', left: 0, top: 0, width: wide, height: stage.h, zIndex: 100000 }} />
          </ScrollView>
        ) : null}

        {/* treats, and what the chosen cat says */}
        <View pointerEvents="box-none" style={{ position: 'absolute', left: 14, right: 14, top: insets.top + 10, gap: 10 }}>
          <View style={{ flexDirection: 'row' }}>
            {skin ? (
              <StatPill art="fish" label={treatsA11y} text={`${treats}`} onPress={() => setShopOpen(true)} />
            ) : (
              <Pressable onPress={() => setShopOpen(true)} accessibilityRole="button" accessibilityLabel={treatsA11y} style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, borderRadius: 24, borderWidth: 2, borderColor: colors.brand, backgroundColor: colors.surface }}>
                <Icon name="fish" size={24} color={colors.accent} />
                <Txt bold>{treats}</Txt>
              </Pressable>
            )}
          </View>
          <View style={{ backgroundColor: '#FFF8FD', borderRadius: 24, paddingVertical: 10, paddingLeft: 18, paddingRight: pickedCat ? 8 : 18, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ flex: 1 }} accessibilityLiveRegion="polite">
              {pickedCat ? <Txt v="small" bold color="#5B3E86">{pickedCat.name} · {level}</Txt> : null}
              <Txt v="small" color="#2B2140">{say || (screens > 1 ? 'Tap a cat to say hi! Drag to see everybody.' : 'Tap a cat to say hi!')}</Txt>
            </View>
            {pickedCat ? <RoundBtn icon="x" size={44} variant="soft" onPress={() => { setPicked(null); setSay(''); }} a11y={`Say bye to ${pickedCat.name}`} /> : null}
          </View>
        </View>
      </View>

      <RoomPanel>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          <RoundBtn icon="back" onPress={() => onLeave(-1)} size={54} a11y={`Go to ${prev}`} variant="soft" />
          <View style={{ flex: 1, minWidth: 0, alignItems: 'center' }}>
            <Txt v="h2" center>Open World</Txt>
            <Txt v="small" center color={colors.textMuted}>Cozy living room, {cats.length} {cats.length === 1 ? 'cat' : 'cats'}</Txt>
          </View>
          <RoundBtn icon="next" onPress={() => onLeave(1)} size={54} a11y={`Go to ${next}`} variant="soft" />
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {!big || !more ? (
            <>
              <ActionTile art="heart" icon="heart" label="Pet" a11y={pickedCat ? `Pet ${pickedCat.name}` : 'Pet the cat in the middle'} onPress={() => together('pet')} />
              <ActionTile art="feather" icon="feather" label="Play" a11y={pickedCat ? `Play with ${pickedCat.name}` : 'Play with the cat in the middle'} onPress={() => together('play')} />
              <ActionTile art="fish" icon="fish" label="Snack" a11y={pickedCat ? `Give ${pickedCat.name} a snack for ${SNACK} treat` : `Give the cat in the middle a snack for ${SNACK} treat`} onPress={() => together('snack')} />
            </>
          ) : null}
          {!big || more ? (
            <>
              <ActionTile art="friends" icon="paw" label="Friend" a11y={pickedCat ? `Call a friend for ${pickedCat.name}` : 'Call a friend for the cat in the middle'} onPress={friend} />
              <ActionTile art="yarn" icon="yarn" label="Yarn" a11y="Throw a ball of yarn" onPress={throwYarn} />
              <ActionTile art="trick" icon="music" label="Dance" a11y="Start a dance party" onPress={() => everybody('dance')} />
              <ActionTile art="moon" icon="moon" label="Nap" a11y="Nap time for everybody" onPress={() => everybody('nap')} />
              <ActionTile art="paint" icon="palette" label="Room" a11y="Change the colors of the room" onPress={() => setShopOpen(true)} />
            </>
          ) : null}
          {big ? <ActionTile art="map" icon={more ? 'back' : 'plus'} label={more ? 'Back' : 'More'} a11y={more ? 'Back to pet, play and snack' : 'More things to do'} onPress={() => setMore(!more)} /> : null}
        </View>
      </RoomPanel>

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
