import React, { MutableRefObject, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { timeOfDay } from '../../art/bits';
import { PlaceScene } from '../../art/Places';
import { addFriend, buyThing, DECOR, decorOf, DecorSlot, friendPoints, friendship, owns } from '../../catroom';
import { catById, CatId, currentCat, unlockedCats } from '../../cats';
import { foodLine, greetLine, petLine } from '../../catLines';
import type { LocationId } from '../../content/storyWorld';
import { buzz } from '../../haptics';
import { useReducedMotion } from '../../motion';
import { playSfx } from '../../sfx';
import { useApp } from '../../state';
import { radii, space } from '../../theme';
import { PlaceBackdrop } from '../Backdrop';
import { Icon } from '../Icon';
import { Sheet } from '../kit';
import { Mascot, Mood } from '../Mascot';
import { BigButton, Card, Kicker, realScale, Txt } from '../ui';
import { RoundBtn, useDark } from './Frame';
import { ActionTile, RoomArt, RoomPanel, StatPill } from './RoomParts';

// Open World: the unlocked cats walk around freely, a small group at a time, so every cat is big enough to see and tap.

type BgDef = {
  id: string;
  name: string;
  cost: number;
  kind: 'room' | 'place';
  room?: 'living' | 'garden';
  place?: LocationId;
  night?: boolean;
};

export const OPEN_WORLD_BGS: BgDef[] = [
  { id: 'living', name: 'Cozy Living Room', cost: 0, kind: 'room', room: 'living' },
  { id: 'garden', name: 'Sunny Garden', cost: 0, kind: 'room', room: 'garden' },
  { id: 'lakeshore', name: 'Lakeshore Boardwalk', cost: 4, kind: 'place', place: 'lakeshore' },
  { id: 'ayalatriangle', name: 'Ayala Triangle', cost: 4, kind: 'place', place: 'ayalatriangle' },
  { id: 'moa', name: 'Manila Bay Sunset', cost: 5, kind: 'place', place: 'moa' },
  { id: 'arroceros', name: 'Arroceros Forest', cost: 5, kind: 'place', place: 'arroceros' },
  { id: 'museum', name: 'National Museum', cost: 6, kind: 'place', place: 'museum' },
  { id: 'trinoma_night', name: 'Starry Rooftop', cost: 6, kind: 'place', place: 'trinoma', night: true },
];

type Spot = { x: number; y: number };
/** the part of the picture cats may stand in (top left corner of a cat) */
type Floor = { x0: number; x1: number; y0: number; y1: number };
const LABEL = 30; // the name under a cat

const catSize = (w: number, h: number) => Math.round(Math.max(84, Math.min(150, w * 0.29, h * 0.27)));
/** the back row stands where the wall ends */
const backRow = (h: number, size: number) => Math.round(Math.max(h * 0.34, h * 0.655 - size));
const floorOf = (w: number, h: number, size: number): Floor => ({ x0: 8, x1: Math.max(8, w - size - 8), y0: backRow(h, size), y1: Math.max(backRow(h, size), h - size - LABEL - 6) });
/** Two rows, the back one between the front ones: nobody starts on top of somebody else. */
function startSpot(i: number, n: number, f: Floor): Spot {
  const back = Math.floor(n / 2);
  const front = n - back;
  const inBack = i < back;
  const k = inBack ? i : i - back;
  const count = inBack ? back : front;
  const at = count === 1 ? 0.5 : inBack ? (k + 0.5) / count : k / (count - 1);
  return { x: f.x0 + at * (f.x1 - f.x0), y: inBack ? f.y0 : f.y1 };
}
const clampTo = (p: Spot, f: Floor): Spot => ({ x: Math.max(f.x0, Math.min(f.x1, p.x)), y: Math.max(f.y0, Math.min(f.y1, p.y)) });

type RoamCatProps = {
  id: CatId;
  start: Spot;
  floor: Floor;
  size: number;
  /** where every cat in the group is, or is walking to */
  spots: MutableRefObject<Map<CatId, Spot>>;
  selected: boolean;
  react?: { mood: Mood; k: number };
  delay: number;
  onTap: (id: CatId) => void;
};

const IDLE: Mood[] = ['happy', 'happy', 'purr', 'sleep', 'think'];

const RoamingCat = React.memo(function RoamingCat({ id, start, floor, size, spots, selected, react, delay, onTap }: RoamCatProps) {
  const reduced = useReducedMotion();
  const { colors } = useApp();
  const x = useRef(new Animated.Value(start.x)).current;
  const y = useRef(new Animated.Value(start.y)).current;
  const hop = useRef(new Animated.Value(0)).current;
  const pos = useRef(start);
  const [depth, setDepth] = useState(start.y);
  const [walking, setWalking] = useState(false);
  const [flip, setFlip] = useState(false); // cats look left; flipped they look right
  const [idleMood, setIdleMood] = useState<Mood>('happy');

  // walk, rest, walk again. A chosen cat stops where it is until you are done with it.
  useEffect(() => {
    // the picture can change size: stay inside it
    pos.current = clampTo(pos.current, floor);
    x.setValue(pos.current.x);
    y.setValue(pos.current.y);
    spots.current.set(id, pos.current);
    setDepth(pos.current.y);
    if (reduced || selected) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    let walk: { from: Spot; to: Spot; at: number; ms: number } | null = null;
    const rest = (ms: number) => {
      timer = setTimeout(step, ms);
    };
    const step = () => {
      if (!alive) return;
      if (Math.random() < 0.35) {
        setIdleMood(IDLE[Math.floor(Math.random() * IDLE.length)]);
        return rest(3200 + Math.random() * 2600);
      }
      // of some places to go, the one with the most room (1 = nobody touches anybody, names included)
      let to = pos.current;
      let best = -1;
      for (let i = 0; i < 40; i++) {
        const c = { x: floor.x0 + Math.random() * (floor.x1 - floor.x0), y: floor.y0 + Math.random() * (floor.y1 - floor.y0) };
        let room = Infinity;
        spots.current.forEach((o, who) => {
          if (who !== id) room = Math.min(room, Math.max(Math.abs(c.x - o.x) / size, Math.abs(c.y - o.y) / (size + LABEL)));
        });
        if (room > best) {
          best = room;
          to = c;
        }
      }
      const from = pos.current;
      const far = Math.hypot(to.x - from.x, to.y - from.y);
      if (best < 0.86 || far < size * 0.3) return rest(1500 + Math.random() * 1500);
      spots.current.set(id, to);
      setIdleMood('happy');
      setFlip(to.x > from.x);
      setDepth(Math.max(from.y, to.y));
      setWalking(true);
      const ms = Math.max(900, Math.round(far * 17));
      walk = { from, to, at: Date.now(), ms };
      const how = { duration: ms, easing: Easing.linear, useNativeDriver: true };
      Animated.parallel([Animated.timing(x, { toValue: to.x, ...how }), Animated.timing(y, { toValue: to.y, ...how })]).start(({ finished }) => {
        if (!alive || !finished) return;
        walk = null;
        pos.current = to;
        setDepth(to.y);
        setWalking(false);
        rest(1800 + Math.random() * 3000);
      });
    };
    rest(delay);
    return () => {
      alive = false;
      clearTimeout(timer);
      setWalking(false);
      // stop where it is right now (worked out from the clock: asking the native side takes a moment, and the cat would jump)
      if (walk) {
        const k = Math.min(1, (Date.now() - walk.at) / walk.ms);
        pos.current = { x: walk.from.x + (walk.to.x - walk.from.x) * k, y: walk.from.y + (walk.to.y - walk.from.y) * k };
      }
      x.stopAnimation();
      y.stopAnimation();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, selected, floor.x0, floor.x1, floor.y0, floor.y1, size]);

  useEffect(() => {
    const all = spots.current;
    return () => void all.delete(id);
  }, [id, spots]);

  // a hop for every pet, game and snack
  useEffect(() => {
    if (!react || reduced) return;
    Animated.sequence([
      Animated.timing(hop, { toValue: -18, duration: 150, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.spring(hop, { toValue: 0, speed: 14, bounciness: 10, useNativeDriver: true }),
    ]).start();
  }, [react, hop, reduced]);

  const cat = catById(id);
  return (
    <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: size, zIndex: Math.round(depth) + 1, transform: [{ translateX: x }, { translateY: Animated.add(y, hop) }] }}>
      <Pressable onPress={() => onTap(id)} accessibilityRole="button" accessibilityLabel={`${cat.name}. Tap to say hi`} accessibilityState={{ selected }} style={{ alignItems: 'center' }}>
        <Mascot cat={id} mood={react?.mood ?? (selected ? 'happy' : idleMood)} size={size} walking={walking && !react && !selected} flip={flip} tapToMeow={false} alive={!reduced} />
        <View style={{ marginTop: -4, paddingHorizontal: 9, paddingVertical: 2, borderRadius: 12, backgroundColor: selected ? colors.brand : 'rgba(27, 20, 32, 0.78)' }}>
          <Txt v="small" bold color={selected ? colors.onBrand : '#FFFDF9'} cap={1.15}>{cat.name}</Txt>
        </View>
      </Pressable>
    </Animated.View>
  );
});

type Doing = 'pet' | 'play' | 'snack';
const SNACK = 1; // treats

export function OpenWorld({ onBackToRooms }: { onBackToRooms: () => void }) {
  const { state, setState, colors } = useApp();
  const dark = useDark();
  const insets = useSafeAreaInsets();
  const skin = colors.skin;
  const decor = decorOf(state);
  const [time] = useState(timeOfDay);
  const [stage, setStage] = useState({ w: 0, h: 0 });
  const [group, setGroup] = useState(0);
  const [picked, setPicked] = useState<CatId | null>(null);
  const [say, setSay] = useState('');
  const [react, setReact] = useState<{ id: CatId; mood: Mood; k: number } | null>(null);
  const [shopOpen, setShopOpen] = useState(false);
  const [shopTab, setShopTab] = useState<'bg' | 'room'>('bg');
  const spots = useRef(new Map<CatId, Spot>());
  // friendship grows once per cat for each thing you do together in one visit
  const done = useRef(new Set<string>());
  const count = useRef(0);

  const bg = OPEN_WORLD_BGS.find((b) => b.id === (state.pet.openWorldBg ?? 'living')) ?? OPEN_WORLD_BGS[0];
  const treats = state.pet.treats;
  const big = realScale(state.settings.textScale) > 1.05;

  // your own cat first, then everybody else
  const mine = currentCat(state).id;
  const unlocked = unlockedCats(state);
  const cats = [mine, ...unlocked.filter((c) => c !== mine)];
  const size = catSize(stage.w, stage.h);
  const floor = floorOf(stage.w, stage.h, size);
  const per = Math.max(3, Math.min(8, Math.floor((stage.w / size) * 1.5)));
  const groups = Math.max(1, Math.ceil(cats.length / per));
  const g = Math.min(group, groups - 1);
  const here = cats.slice(g * per, (g + 1) * per);

  useEffect(() => {
    if (!react) return;
    const t = setTimeout(() => setReact(null), 1700);
    return () => clearTimeout(t);
  }, [react]);

  // the phone's back button goes back to the rooms
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onBackToRooms();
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

  const go = (d: 1 | -1) => {
    buzz('light');
    setPicked(null);
    setReact(null);
    setGroup((g + d + groups) % groups);
  };

  const together = (what: Doing) => {
    if (!picked) return setSay('Tap a cat first, then we can do that.');
    if (what === 'snack' && treats < SNACK) return setSay('No treats left. Finish a lesson to earn more!');
    const id = picked;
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
  const chooseBg = (b: BgDef) => buy(`owbg:${b.id}`, b.cost, (p) => ({ ...p, openWorldBg: b.id }));
  const chooseDecor = (slot: DecorSlot, id: string, cost: number) => buy(`${slot}:${id}`, cost, (p) => ({ ...p, decor: { ...(p.decor ?? {}), [slot]: id } }));

  const pickedCat = picked ? catById(picked) : null;
  const level = picked ? friendship(friendPoints(state, picked)).name : null;
  const treatsA11y = `${treats} treats. Customize the Open World`;
  const range = here.length > 1 ? `Cats ${g * per + 1} to ${g * per + here.length} of ${cats.length}` : `Cat ${cats.length} of ${cats.length}`;
  const tab = (label: string, on: boolean, onPress?: () => void) => (
    <Pressable onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: on }} style={{ flex: 1, minHeight: 44, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? colors.brand : undefined }}>
      <Txt v="small" bold color={on ? colors.onBrand : colors.textMuted}>{label}</Txt>
    </Pressable>
  );
  const whole = { position: 'absolute' as const, left: 0, right: 0, top: 0, bottom: 0 };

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
          bg.kind === 'room' ? (
            <RoomArt room={bg.room ?? 'living'} w={stage.w} h={stage.h} time={time} dark={dark} lightsOff={false} decor={decor} flowers={3} />
          ) : (
            <View pointerEvents="none" style={whole}>
              {skin ? <PlaceScene id={bg.place!} g={skin.look} uid="owbg" night={bg.night} width={stage.w} height={stage.h} /> : <PlaceBackdrop id={bg.place!} height={stage.h} night={bg.night} />}
            </View>
          )
        ) : null}

        {stage.w > 0
          ? here.map((cid, i) => (
              <RoamingCat key={cid} id={cid} start={startSpot(i, here.length, floor)} floor={floor} size={size} spots={spots} selected={picked === cid} react={react?.id === cid ? react : undefined} delay={1200 + i * 900} onTap={tapCat} />
            ))
          : null}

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
              <Txt v="small" color="#2B2140">{say || 'Tap a cat to say hi!'}</Txt>
            </View>
            {pickedCat ? <RoundBtn icon="x" size={44} variant="soft" onPress={() => { setPicked(null); setSay(''); }} a11y={`Say bye to ${pickedCat.name}`} /> : null}
          </View>
        </View>
      </View>

      <RoomPanel>
        <View style={{ flexDirection: 'row', backgroundColor: colors.surfaceHi, borderRadius: 21, padding: 3, gap: 4 }}>
          {tab('Rooms', false, onBackToRooms)}
          {tab('Open World', true)}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm }}>
          {groups > 1 ? <RoundBtn icon="back" onPress={() => { setSay(''); go(-1); }} size={54} a11y="Previous cats" /> : null}
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Txt bold center>{bg.name}</Txt>
            <Txt v="small" center color={colors.textMuted}>{range}</Txt>
          </View>
          {groups > 1 ? <RoundBtn icon="next" onPress={() => { setSay(''); go(1); }} size={54} a11y="More cats" /> : null}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <ActionTile art="heart" icon="heart" label="Pet" a11y={pickedCat ? `Pet ${pickedCat.name}` : 'Pet. Tap a cat first'} onPress={() => together('pet')} />
          <ActionTile art="feather" icon="sparkle" label="Play" a11y={pickedCat ? `Play with ${pickedCat.name}` : 'Play. Tap a cat first'} onPress={() => together('play')} />
          <ActionTile art="fish" icon="fish" label="Snack" a11y={pickedCat ? `Give ${pickedCat.name} a snack for ${SNACK} treat` : 'Snack. Tap a cat first'} onPress={() => together('snack')} />
          <ActionTile art="paint" icon="sparkle" label="Change" a11y="Change the background or the room" onPress={() => setShopOpen(true)} />
        </View>
      </RoomPanel>

      <Sheet visible={shopOpen} onClose={() => setShopOpen(false)} title="Change the Open World">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icon name="fish" size={24} color={colors.accent} />
          <Txt bold>You have {treats} {treats === 1 ? 'treat' : 'treats'}</Txt>
        </View>
        <View style={{ flexDirection: big ? 'column' : 'row', gap: 4, backgroundColor: colors.surfaceHi, borderRadius: 21, padding: 3 }}>
          {(['bg', 'room'] as const).map((t) => (
            <Pressable key={t} onPress={() => setShopTab(t)} accessibilityRole="tab" accessibilityState={{ selected: shopTab === t }} style={{ flexGrow: 1, flexBasis: big ? undefined : 0, minHeight: 48, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: shopTab === t ? colors.brand : undefined }}>
              <Txt bold color={shopTab === t ? colors.onBrand : colors.textMuted}>{t === 'bg' ? 'Places' : 'Room colors'}</Txt>
            </Pressable>
          ))}
        </View>
        {shopTab === 'bg'
          ? OPEN_WORLD_BGS.map((b) => {
              const have = owns(state, `owbg:${b.id}`, b.cost);
              const active = bg.id === b.id;
              const short = !have && treats < b.cost;
              return (
                <Card key={b.id} tone={active ? 'hero' : 'plain'} style={{ gap: space.sm }}>
                  {b.kind === 'place' ? <PlaceBackdrop id={b.place!} night={b.night} height={176} /> : null}
                  <Txt bold>{b.name}</Txt>
                  {active ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Icon name="check" size={24} color={colors.accent} />
                      <Txt bold color={colors.accent}>You are here</Txt>
                    </View>
                  ) : (
                    <BigButton label={have ? 'Go here' : short ? `Needs ${b.cost} treats` : `Get it for ${b.cost} treats`} icon={have ? 'map' : 'fish'} variant={short ? 'secondary' : 'primary'} disabled={short} onPress={() => chooseBg(b)} />
                  )}
                </Card>
              );
            })
          : (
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
          )}
      </Sheet>
    </View>
  );
}
