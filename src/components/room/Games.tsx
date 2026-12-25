import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, PanResponder, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { timeOfDay } from '../../art/bits';
import { Sticker } from '../../art/Sticker';
import { catchRounds, decorOf, GameId, GAMES, HIDING, HIDING_CLASSIC, HidingPlace, NOBODY, PAWS, Spot, SPOTS } from '../../catroom';
import { currentCat } from '../../cats';
import { buzz } from '../../haptics';
import { ITEM_ART } from '../../itemArt';
import { useReducedMotion } from '../../motion';
import { playSfx } from '../../sfx';
import { useApp } from '../../state';
import { fade, fonts } from '../../theme';
import type { RoomId } from '../../art/Rooms';
import { Icon } from '../Icon';
import { Mascot, Mood } from '../Mascot';
import { BigButton, realScale, Txt } from '../ui';
import { Actor, Box, floorOf, GameFrame, useDark, useRunner } from './Frame';
import { artFit, RoomArt, TubArt } from './RoomParts';

// The four games in the cat's home. No clock, no way to lose: a mistake only means one more try.

/** What the room does with a finished game. `score` is kept as her best. */
export type Played = { game: GameId; score: number; happy: number; friend: number };
type P = { onClose: (r: Played) => void };

const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
const between = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const useBox = () => useState<Box>({ w: 0, h: 0 });
const nameOf = (g: GameId) => GAMES.find((x) => x.id === g)!.name;

function Scene({ room, box, flowers = 3 }: { room: RoomId; box: Box; flowers?: number }) {
  const { state } = useApp();
  const dark = useDark();
  const decor = useMemo(() => decorOf(state), [state.pet.decor]); // eslint-disable-line react-hooks/exhaustive-deps
  return <RoomArt room={room} w={box.w} h={box.h} time={timeOfDay()} dark={dark} lightsOff={false} decor={decor} flowers={flowers} />;
}
/** what she says, on top of the picture */
function Say({ children, box, top }: { children: string; box: Box; /** under the title, where it hides nothing on the floor */ top?: boolean }) {
  const { colors } = useApp();
  const insets = useSafeAreaInsets();
  const skin = colors.skin;
  if (!children) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 14, right: 14, ...(top ? { top: insets.top + 78 } : { bottom: (skin ? 30 : 0) + 10 }), alignItems: 'center' }}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 8, maxWidth: box.w - 28, ...(skin ? { backgroundColor: '#FFF8FD', borderRadius: 24 } : { backgroundColor: colors.surface, borderRadius: 18, borderWidth: 2, borderColor: colors.brand }) }}>
        <Txt bold center cap={1.3} color={skin ? '#2A1840' : colors.text}>{children}</Txt>
      </View>
    </View>
  );
}
/** The end of a game: how it went, once more or back to the room. */
function End({ title, sub, onAgain, onDone }: { title: string; sub: string; onAgain: () => void; onDone: () => void }) {
  return (
    <>
      <Txt v="h2" center>{title}</Txt>
      <Txt center>{sub}</Txt>
      <BigButton label="Play again" icon="refresh" onPress={onAgain} />
      <BigButton label="Back to the room" icon="check" variant="primary" onPress={onDone} />
    </>
  );
}
/** "2 of 5" as paws, with the numbers in words next to them. */
function Steps({ n, of, label }: { n: number; of: number; label: string }) {
  const { colors } = useApp();
  return (
    <View accessible accessibilityLabel={label} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 8 }}>
      {Array.from({ length: of }, (_, i) => (
        <Icon key={i} name="paw" size={24} color={i < n ? colors.accent : colors.textMuted} filled={i < n} />
      ))}
      <Txt v="small" bold center color={colors.textMuted} style={{ flexShrink: 1 }}>{label}</Txt>
    </View>
  );
}

// ---------- the laser dot ----------
const POUNCE = ['Pounce!', 'Got it! …where did it go?', "It's on my paw! No, the floor!", 'I will catch it. Any day now.', 'Red dot, you are mine!', 'Did you see that? Tell everyone.'];
export function LaserGame({ onClose }: P) {
  const { state, colors } = useApp();
  const [box, setBox] = useBox();
  const run = useRunner();
  const me = currentCat(state);
  const drawn = !!colors.skin && !me.look.retro && !me.look.octo;
  const [n, setN] = useState(0);
  const [line, setLine] = useState('Drag the red dot. I will get it this time.');
  const [mood, setMood] = useState<Mood>('happy');
  const [gaze, setGaze] = useState({ x: 0, y: 0 });
  const dot = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const at = useRef({ x: 0, y: 0 });
  const last = useRef({ x: 0, y: 0, t: 0 }); // where and when she pounced last
  const size = Math.min(box.w * 0.52, box.h * 0.5, 240);
  const floor = floorOf(!!colors.skin, box);

  const place = (x: number, y: number, glide?: boolean) => {
    const to = { x: between(x, 26, box.w - 26), y: between(y, 100, box.h - (colors.skin ? 50 : 24)) };
    at.current = to;
    if (glide && !run.reduced) Animated.timing(dot, { toValue: to, duration: 420, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start();
    else {
      dot.stopAnimation();
      dot.setValue(to);
    }
  };
  useEffect(() => {
    if (box.w) place(box.w * 0.78, floor - 6);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [box.w, box.h]);

  // Her head: look at the dot, walk under it, and jump when she is there and it has moved since the last time.
  const think = useRef(() => {});
  think.current = () => {
    if (!box.w || Date.now() - last.current.t < 1300) return;
    const { x, y } = at.current;
    const reach = box.w / 2 - size * 0.34;
    const goal = between(x - box.w / 2, -reach, reach);
    const d = goal - run.where();
    const next = { x: Math.abs(d) < 20 ? 0 : Math.sign(d), y: y < floor - size * 0.8 ? -1 : y < floor - size * 0.4 ? -0.4 : 0.8 };
    setGaze((g) => (g.x === next.x && g.y === next.y ? g : next));
    if (Math.abs(d) > 24) {
      if (Math.abs(goal - run.heading()) > 16) run.go(goal, undefined, 380);
      return;
    }
    if (Math.hypot(x - last.current.x, y - last.current.y) < 46) return;
    last.current = { x, y, t: Date.now() };
    const high = y < floor - size * 0.75;
    run.jump(high ? 1.25 : 0.7);
    setMood('cheer');
    playSfx('boing');
    buzz('light');
    setN((v) => {
      if ((v + 1) % 5 === 0) playSfx('meow');
      return v + 1;
    });
    setLine(pick(POUNCE));
    setTimeout(() => setMood('happy'), 900);
  };
  useEffect(() => {
    const t = setInterval(() => think.current(), 180);
    return () => clearInterval(t);
  }, []);

  const live = useRef(place);
  live.current = place;
  const drag = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => live.current(e.nativeEvent.locationX, e.nativeEvent.locationY),
      onPanResponderMove: (e) => live.current(e.nativeEvent.locationX, e.nativeEvent.locationY),
    }),
  ).current;
  const best = state.pet.best?.laser ?? 0;
  const done = () => onClose({ game: 'laser', score: n, happy: Math.min(20, n * 3), friend: n >= 3 ? 1 : 0 });

  return (
    <GameFrame
      title={nameOf('laser')}
      say={`Drag the red dot around the room and ${me.name} runs after it. Or tap Move the dot. ${me.name} pounced ${n} times.`}
      onClose={done}
      box={box}
      onBox={setBox}
      stage={
        <View {...drag.panHandlers} accessible accessibilityLabel={`The room. Drag to move the red dot. ${me.name} runs after it.`} style={{ flex: 1 }}>
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}>
            <Scene room="living" box={box} />
            <Actor run={run} box={box} floor={floor} size={size} mood={mood} pose={drawn && mood === 'cheer' ? 'reach' : undefined} gaze={gaze} />
            <Animated.View style={{ position: 'absolute', left: -13, top: -13, width: 26, height: 26, borderRadius: 13, backgroundColor: '#FF2E55', borderWidth: 6, borderColor: '#FFB3C2', boxShadow: '0px 0px 18px 9px rgba(255,46,85,0.6)', transform: dot.getTranslateTransform() }} />
            <Say box={box} top>{line}</Say>
          </View>
        </View>
      }
    >
      <Txt center bold>{n === 0 ? `Make ${me.name} run!` : `${n} ${n === 1 ? 'pounce' : 'pounces'}${n > best && best > 0 ? '. A new best!' : ''}`}</Txt>
      <BigButton
        label="Move the dot"
        icon="refresh"
        onPress={() => {
          playSfx('tap');
          const left = at.current.x > box.w / 2;
          place(box.w * (left ? 0.1 + Math.random() * 0.25 : 0.65 + Math.random() * 0.25), Math.random() < 0.6 ? floor - 6 : floor - size * (0.7 + Math.random() * 0.5), true);
        }}
      />
      <BigButton label="Back to the room" icon="check" variant="primary" onPress={done} />
    </GameFrame>
  );
}

// ---------- treat catch ----------
const FOOD = ['fish', 'shrimp', 'chicken', 'salmon', 'tuna'];
export function CatchGame({ onClose }: P) {
  const { state, colors } = useApp();
  const reduced = useReducedMotion();
  const [box, setBox] = useBox();
  const run = useRunner();
  const me = currentCat(state);
  const [rounds, setRounds] = useState(catchRounds);
  const [i, setI] = useState(0);
  const [got, setGot] = useState(0);
  const [picked, setPicked] = useState<Spot | null>(null);
  const [phase, setPhase] = useState<'ask' | 'fall' | 'told' | 'end'>('ask');
  const [mood, setMood] = useState<Mood>('happy');
  const [eaten, setEaten] = useState(false);
  const r = rounds[Math.min(i, rounds.length - 1)];
  const size = Math.min(box.w * 0.44, box.h * 0.46, 210);
  const floor = floorOf(!!colors.skin, box);
  const col = (s: number) => (s - 1) * box.w * 0.31;
  const top = 128;
  const tx = useRef(new Animated.Value(0)).current;
  const ty = useRef(new Animated.Value(0)).current;
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (f: () => void, ms: number) => timers.current.push(setTimeout(f, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // a new treat: over its starting place, or in the middle with a question mark when there is a table to read
  useEffect(() => {
    if (!box.w || phase !== 'ask') return;
    tx.setValue(r.data ? 0 : col(r.path[0]));
    ty.setValue(0);
    setEaten(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, box.w, phase, rounds]);

  const choose = (s: Spot) => {
    if (phase !== 'ask') return;
    setPicked(s);
    setPhase('fall');
    playSfx('tap');
    run.go(col(s), undefined, 420);
    const right = s === r.answer;
    const legs = r.data ? [r.answer] : r.path.slice(1);
    const leg = reduced ? 1 : 520;
    const walk = reduced ? 1 : (Math.abs(col(s) - run.where()) / 420) * 1000;
    const wait = Math.max(160, walk - legs.length * leg);
    const drop = right ? floor - size * 0.62 - top : floor - 22 - top;
    if (reduced) {
      tx.setValue(col(r.answer));
      ty.setValue(drop);
    } else
      Animated.sequence([
        Animated.delay(wait),
        ...legs.map((p) => Animated.timing(tx, { toValue: col(p), duration: leg, easing: Easing.inOut(Easing.quad), useNativeDriver: true })),
        Animated.timing(ty, { toValue: drop, duration: 460, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ]).start();
    later(
      () => {
        if (right) {
          setEaten(true);
          setGot((g) => g + 1);
          setMood('love');
          run.jump(0.6);
          playSfx('chomp');
          buzz('success');
        } else {
          // it lands next to her: she walks over and eats it anyway
          setMood('think');
          playSfx('boing');
          later(() => {
            run.go(col(r.answer), () => {
              setEaten(true);
              setMood('eat');
              playSfx('chomp');
            });
          }, 900);
        }
        setPhase('told');
      },
      reduced ? 60 : wait + legs.length * leg + 480,
    );
  };
  const next = () => {
    timers.current.forEach(clearTimeout);
    setPicked(null);
    setMood('happy');
    if (i + 1 >= rounds.length) {
      setPhase('end');
      setMood('cheer');
      playSfx('complete');
      return;
    }
    setI(i + 1);
    setPhase('ask');
  };
  const again = () => {
    setRounds(catchRounds());
    setI(0);
    setGot(0);
    setPicked(null);
    setMood('happy');
    setPhase('ask');
  };
  const done = () => onClose({ game: 'catch', score: got, happy: Math.min(20, got * 4 + (phase === 'end' ? 4 : 0)), friend: got >= 2 ? 1 : 0 });
  const right = picked === r.answer;
  const table = r.data ? ` Left ${r.data[0]}, middle ${r.data[1]}, right ${r.data[2]}.` : '';
  const say = phase === 'end' ? `You caught ${got} of ${rounds.length}.` : phase === 'told' ? `${right ? 'Caught it!' : `It landed on the ${SPOTS[r.answer].toLowerCase()}.`} ${r.why}` : `${r.say}${table} Where should ${me.name} stand? Left, middle, or right?`;

  return (
    <GameFrame
      title={nameOf('catch')}
      say={say}
      onClose={done}
      box={box}
      onBox={setBox}
      stage={
        <View pointerEvents="none" style={{ flex: 1 }}>
          <Scene room="garden" box={box} />
          {/* three places in the grass: left, middle, right */}
          {([0, 1, 2] as const).map((s) => (
            <View key={s} style={{ position: 'absolute', left: box.w / 2 + col(s) - 50, width: 100, top: floor - 12, alignItems: 'center' }}>
              <View style={{ width: 92, height: 22, borderRadius: 46, borderWidth: 3, borderColor: '#FFFFFF', backgroundColor: picked === s ? '#FF9EC4' : 'rgba(255,255,255,0.35)' }} />
            </View>
          ))}
          <Actor run={run} box={box} floor={floor} size={size} mood={mood} gaze={phase === 'ask' ? { x: 0, y: -1 } : undefined} />
          {eaten || phase === 'end' ? null : (
            <Animated.View style={{ position: 'absolute', left: box.w / 2 - 34, top, width: 68, height: 68, marginTop: -34, transform: [{ translateX: tx }, { translateY: ty }] }}>
              <Image source={ITEM_ART[FOOD[i % FOOD.length]]} style={{ width: 68, height: 68 }} resizeMode="contain" />
              {r.data && phase === 'ask' ? (
                <View style={{ position: 'absolute', right: -14, top: -10, width: 38, height: 38, borderRadius: 19, backgroundColor: '#FFF8FD', alignItems: 'center', justifyContent: 'center' }}>
                  <Txt bold color="#2A1840">?</Txt>
                </View>
              ) : null}
            </Animated.View>
          )}
        </View>
      }
    >
      {phase === 'end' ? (
        <End title={`${got} of ${rounds.length} caught!`} sub={got === rounds.length ? `${me.name} is full, and very proud of you.` : got >= 3 ? 'Nice reading! The rest was eaten off the floor.' : `${me.name} ate the rest off the floor. No treat was lost.`} onAgain={again} onDone={done} />
      ) : (
        <>
          <Steps n={i + (phase === 'told' ? 1 : 0)} of={rounds.length} label={`Treat ${i + 1} of ${rounds.length}`} />
          {phase === 'told' ? (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <Icon name={right ? 'check' : 'next'} size={28} color={right ? colors.good : colors.accent} />
                <Txt v="h2" color={right ? colors.good : colors.text} style={{ flexShrink: 1 }}>{right ? 'Caught it!' : `It landed ${r.answer === 1 ? 'in the middle' : `on the ${SPOTS[r.answer].toLowerCase()}`}`}</Txt>
              </View>
              <Txt center>{r.why}</Txt>
              <BigButton label={i + 1 >= rounds.length ? 'Finish' : 'Next treat'} icon="next" variant="primary" onPress={next} />
            </>
          ) : (
            <>
              <Txt center>{r.say}</Txt>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {([0, 1, 2] as const).map((s) => (
                  <BigButton
                    key={s}
                    label={SPOTS[s]}
                    sub={r.data ? `${r.data[s]} ${r.unit}` : undefined}
                    state={picked === s ? 'selected' : 'normal'}
                    disabled={phase !== 'ask'}
                    onPress={() => choose(s)}
                    tight
                    style={{ flexGrow: 1, flexBasis: 104 * realScale(state.settings.textScale) }}
                  />
                ))}
              </View>
            </>
          )}
        </>
      )}
    </GameFrame>
  );
}

// ---------- hide and seek ----------
type Round = { room: RoomId; places: HidingPlace[]; at: number };
const ROUNDS = 3;
const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
function newHunt(drawn: boolean, corner: string): Round[] {
  if (!drawn) return shuffle(Object.keys(HIDING_CLASSIC) as (keyof typeof HIDING_CLASSIC)[]).map((room) => ({ room, places: HIDING_CLASSIC[room], at: Math.floor(Math.random() * HIDING_CLASSIC[room].length) }));
  return shuffle(Object.keys(HIDING) as RoomId[])
    .slice(0, ROUNDS)
    .map((room) => {
      const places = HIDING[room](corner);
      return { room, places, at: Math.floor(Math.random() * places.length) };
    });
}
const ROOM_NAME: Record<RoomId, string> = { living: 'the living room', kitchen: 'the kitchen', bedroom: 'the bedroom', bath: 'the bathroom', garden: 'the garden' };
export function HideGame({ onClose }: P) {
  const { state, colors } = useApp();
  const reduced = useReducedMotion();
  const [box, setBox] = useBox();
  const me = currentCat(state);
  const skin = colors.skin;
  const corner = decorOf(state).corner;
  const [hunt, setHunt] = useState(() => newHunt(!!skin, corner));
  const [i, setI] = useState(0);
  const [looked, setLooked] = useState<number[]>([]);
  const [found, setFound] = useState(false);
  const [first, setFirst] = useState(0);
  const [over, setOver] = useState(false);
  const [nobody, setNobody] = useState('');
  const pop = useRef(new Animated.Value(0)).current;
  const R = hunt[i];
  const spot = R.places[R.at];
  const clue = spot.clues[Math.min(1, looked.length)];

  const lookAt = (k: number) => {
    if (found || looked.includes(k)) return;
    if (k !== R.at) {
      setLooked((l) => [...l, k]);
      setNobody(pick(NOBODY));
      playSfx('squeak');
      buzz('light');
      return;
    }
    setFound(true);
    if (!looked.length) setFirst((f) => f + 1);
    playSfx('meow');
    buzz('success');
    pop.setValue(reduced ? 1 : 0);
    if (!reduced) Animated.spring(pop, { toValue: 1, useNativeDriver: true, speed: 12, bounciness: 14 }).start();
  };
  const next = () => {
    if (i + 1 >= hunt.length) {
      setOver(true);
      playSfx('complete');
      return;
    }
    setI(i + 1);
    setLooked([]);
    setNobody('');
    setFound(false);
  };
  const again = () => {
    setHunt(newHunt(!!skin, corner));
    setI(0);
    setLooked([]);
    setNobody('');
    setFound(false);
    setFirst(0);
    setOver(false);
  };
  const rounds = i + (found || over ? 1 : 0);
  const done = () => onClose({ game: 'hide', score: first, happy: Math.min(20, rounds * 5), friend: rounds >= 1 ? 1 : 0 });
  // where she pops out
  const F = artFit(box.w, box.h);
  const size = (spot.size ?? 140) * (skin ? F.k : Math.min(1.1, box.w / 412));
  // (in Classic's tub she sits high enough to look over the edge)
  const [px, py] = skin ? [F.x(spot.x), F.y(spot.y)] : [box.w * spot.x, spot.inTub ? box.h * 0.74 + size * 0.32 : box.h * spot.y];
  const cat = found ? (
    <Animated.View style={{ position: 'absolute', left: between(px - size / 2, 2, box.w - size - 2), top: py - size, transformOrigin: '50% 100%', opacity: pop.interpolate({ inputRange: [0, 0.3], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }] }}>
      <Mascot mood="cheer" size={size} tapToMeow={false} alive wear={spot.inTub ? null : undefined} />
    </Animated.View>
  ) : null;
  const tub = R.room === 'bath' ? <TubArt w={box.w} h={box.h} water={false} foam={0} /> : null;
  const where = spot.name.charAt(0).toLowerCase() + spot.name.slice(1);
  const say = over
    ? `You found ${me.name} ${hunt.length} times, ${first} on the first look.`
    : found
      ? `Found! ${me.name} was ${where}.`
      : `${me.name} is hiding in ${ROOM_NAME[R.room]}. ${nobody ? `${nobody} New clue: ` : 'Clue: '}${clue} Where do you look? ${R.places.filter((_, k) => !looked.includes(k)).map((p) => p.name).join('. ')}.`;

  return (
    <GameFrame
      title={nameOf('hide')}
      say={say}
      onClose={done}
      box={box}
      onBox={setBox}
      stage={
        <View pointerEvents="none" style={{ flex: 1 }}>
          <Scene room={R.room} box={box} flowers={7} />
          {spot.inTub ? cat : null}
          {tub}
          {spot.inTub ? null : cat}
          {found ? <Say box={box} top={py > box.h * 0.62}>{pick2(i, FOUND)}</Say> : null}
        </View>
      }
    >
      {over ? (
        <End
          title={`Found all ${hunt.length} times!`}
          sub={first === hunt.length ? `Every time on the first look. ${me.name} thinks you can see through walls.` : first ? `${first} on the very first look. Nice clue reading!` : 'It took a few looks, and you never gave up.'}
          onAgain={again}
          onDone={done}
        />
      ) : found ? (
        <>
          <Txt v="h2" center>Found!</Txt>
          <Txt center>{me.name} was {where}.</Txt>
          <BigButton label={i + 1 >= hunt.length ? 'Finish' : 'Hide again'} icon="next" variant="primary" onPress={next} />
        </>
      ) : (
        <>
          <Steps n={i} of={hunt.length} label={`Round ${i + 1} of ${hunt.length}, in ${ROOM_NAME[R.room]}`} />
          {nobody ? <Txt center color={colors.textMuted}>{nobody}</Txt> : null}
          <Txt center>
            {looked.length ? 'New clue: ' : 'Clue: '}
            <Txt bold>“{clue}”</Txt>
          </Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {R.places.map((p, k) => {
              const no = looked.includes(k);
              return <BigButton key={p.name} label={p.name} sub={no ? 'Nobody here' : undefined} state={no ? 'dim' : 'normal'} disabled={no} onPress={() => lookAt(k)} style={{ flexGrow: 1, flexBasis: 156 * realScale(state.settings.textScale) }} />;
            })}
          </View>
        </>
      )}
    </GameFrame>
  );
}
const FOUND = ['You found me! Again!', 'How did you know?!', 'I was invisible. I am sure of it.'];
const pick2 = (i: number, a: string[]) => a[i % a.length];

// ---------- copy the paws ----------
const LONGEST = 8;
export function CopyGame({ onClose }: P) {
  const { state, colors } = useApp();
  const [box, setBox] = useBox();
  const run = useRunner();
  const me = currentCat(state);
  const skin = colors.skin;
  const more = (s: number[]) => {
    // never the same paw three times in a row
    let n = Math.floor(Math.random() * 4);
    while (s.length > 1 && s[s.length - 1] === n && s[s.length - 2] === n) n = Math.floor(Math.random() * 4);
    return [...s, n];
  };
  const [seq, setSeq] = useState(() => more(more([])));
  const [phase, setPhase] = useState<'ready' | 'show' | 'copy' | 'good' | 'oops' | 'end'>('ready');
  const [lit, setLit] = useState<number | null>(null);
  const [done, setDone] = useState(0); // how many she has copied this time
  const [best, setBest] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setLit(null);
  };
  useEffect(() => stop, []);
  const show = (s = seq) => {
    stop();
    setPhase('show');
    setDone(0);
    s.forEach((p, k) => {
      timers.current.push(
        setTimeout(() => {
          setLit(p);
          playSfx('tap');
          run.jump(0.28);
        }, 700 + k * 1150),
        setTimeout(() => setLit(null), 700 + k * 1150 + 850),
      );
    });
    timers.current.push(setTimeout(() => setPhase('copy'), 700 + s.length * 1150));
  };
  const tap = (p: number) => {
    if (phase !== 'copy') return;
    setLit(p);
    timers.current.push(setTimeout(() => setLit(null), 260));
    buzz('light');
    if (seq[done] !== p) {
      playSfx('squeak');
      setPhase('oops');
      return;
    }
    if (done + 1 < seq.length) {
      playSfx('tap');
      setDone(done + 1);
      return;
    }
    setDone(done + 1);
    setBest(Math.max(best, seq.length));
    playSfx('correct');
    buzz('success');
    run.jump(1);
    if (seq.length >= LONGEST) {
      setPhase('end');
      playSfx('complete');
    } else setPhase('good');
  };
  const longer = () => {
    const s = more(seq);
    setSeq(s);
    show(s);
  };
  const again = () => {
    const s = more(more([]));
    setSeq(s);
    show(s);
  };
  const close = () => onClose({ game: 'copy', score: best, happy: Math.min(20, best * 3), friend: best >= 2 ? 1 : 0 });
  const names = seq.map((p) => PAWS[p].name).join(', ');
  const big = realScale(state.settings.textScale) > 1.3;
  const text =
    phase === 'ready'
      ? `${me.name} taps some paws. Watch, then tap the same ones in the same order.`
      : phase === 'show'
        ? lit === null
          ? 'Watch…'
          : PAWS[lit].name
        : phase === 'copy'
          ? `Your turn: paw ${done + 1} of ${seq.length}`
          : phase === 'good'
            ? `Yes! ${seq.length} paws.`
            : phase === 'oops'
              ? 'Almost! Watch it one more time.'
              : '';
  const mood: Mood = phase === 'good' || phase === 'end' ? 'love' : phase === 'oops' ? 'encourage' : phase === 'copy' ? 'think' : 'happy';
  const size = Math.min(box.w * 0.5, box.h * 0.6, 200);

  return (
    <GameFrame
      title={nameOf('copy')}
      say={phase === 'copy' || phase === 'oops' ? `${text}. The pattern was ${names}.` : text}
      onClose={close}
      box={box}
      onBox={setBox}
      stage={
        <View pointerEvents="none" style={{ flex: 1 }}>
          <Scene room="bedroom" box={box} />
          <Actor run={run} box={box} floor={floorOf(!!skin, box)} size={size} mood={mood} gaze={phase === 'show' && lit !== null ? { x: lit % 2 ? 1 : -1, y: 0.8 } : undefined} />
        </View>
      }
    >
      {phase === 'end' ? (
        <End title={`${LONGEST} paws in a row!`} sub={`That is the longest pattern ${me.name} knows. What a memory!`} onAgain={again} onDone={close} />
      ) : (
        <>
          {/* always two lines tall, so nothing jumps while she watches */}
          <View accessibilityLiveRegion="polite" style={{ minHeight: 62 * realScale(state.settings.textScale), justifyContent: 'center' }}>
            <Txt v={phase === 'ready' ? 'body' : 'h2'} center>{text}</Txt>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {PAWS.map((p, k) => {
              const on = lit === k;
              return (
                <Pressable
                  key={p.name}
                  onPress={() => tap(k)}
                  disabled={phase !== 'copy'}
                  accessibilityRole="button"
                  accessibilityLabel={`${p.name} paw`}
                  style={{
                    flexGrow: 1,
                    flexBasis: '44%',
                    minHeight: big ? 104 : 88,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 10,
                    borderRadius: skin ? 30 : 22,
                    borderWidth: on ? 6 : 3,
                    borderColor: on ? colors.text : skin ? p.edge : colors.border,
                    ...(skin ? fade([p.color, p.color]) : { backgroundColor: p.color }),
                    boxShadow: skin ? `0px ${on ? 1 : 6}px 0px 0px ${p.edge}` : undefined,
                    transform: [{ translateY: on ? 4 : 0 }],
                    marginBottom: skin ? 5 : 0,
                  }}
                >
                  {skin ? <Sticker name={p.art} size={46} face={skin.look === 'normal'} /> : <Icon name={p.art} size={36} color="#1B1420" filled />}
                  <Txt bold cap={1.4} color="#24143A" style={{ fontFamily: fonts.heading }}>{p.name}</Txt>
                </Pressable>
              );
            })}
          </View>
          {phase === 'ready' ? (
            <BigButton label="Show me" icon="play" variant="primary" onPress={() => show()} />
          ) : phase === 'good' ? (
            <BigButton label="One more paw" icon="next" variant="primary" onPress={longer} />
          ) : (
            <BigButton label="Show me again" icon="refresh" variant={phase === 'oops' ? 'primary' : 'secondary'} disabled={phase === 'show'} onPress={() => show()} />
          )}
        </>
      )}
    </GameFrame>
  );
}

/** One game by its name. */
export function RoomGame({ game, onClose }: P & { game: GameId }) {
  const G = { laser: LaserGame, catch: CatchGame, hide: HideGame, copy: CopyGame }[game];
  return <G onClose={onClose} />;
}
