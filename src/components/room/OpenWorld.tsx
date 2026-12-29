import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PlaceScene } from '../../art/Places';
import { timeOfDay } from '../../art/bits';
import { addFriend, buyThing, DECOR, decorOf, DecorSlot, friendPoints, friendship, owns } from '../../catroom';
import { catById, CatId, unlockedCats } from '../../cats';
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
import { BigButton, Card, Kicker, Txt } from '../ui';
import { RoundBtn, useDark } from './Frame';
import { RoomArt } from './RoomParts';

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

type RoamCatProps = {
  id: CatId;
  index: number;
  total: number;
  w: number;
  h: number;
  selected: boolean;
  reactMood?: Mood;
  onTap: (id: CatId) => void;
};

function RoamingCat({ id, index, total, w, h, selected, reactMood, onTap }: RoamCatProps) {
  const reduced = useReducedMotion();
  const size = Math.max(64, Math.min(88, Math.round(w / 4.8)));
  const cols = Math.max(2, Math.min(5, Math.ceil(Math.sqrt(total))));
  const minX = 12;
  const maxX = Math.max(minX + 20, w - size - 12);
  const minY = Math.round(h * 0.44);
  const maxY = Math.max(minY + 20, h - size - 18);

  const initX = minX + ((index % cols) + 0.5) / cols * (maxX - minX);
  const initY = minY + ((Math.floor(index / cols) + 0.5) / Math.max(1, Math.ceil(total / cols))) * (maxY - minY);

  const x = useRef(new Animated.Value(initX)).current;
  const y = useRef(new Animated.Value(initY)).current;
  const hop = useRef(new Animated.Value(0)).current;
  const pos = useRef({ x: initX, y: initY });
  const [walking, setWalking] = useState(false);
  const [flip, setFlip] = useState(index % 2 === 1);
  const [idleMood, setIdleMood] = useState<Mood>('happy');

  // Re-clamp if stage size changes
  useEffect(() => {
    const cx = Math.max(minX, Math.min(maxX, pos.current.x));
    const cy = Math.max(minY, Math.min(maxY, pos.current.y));
    pos.current = { x: cx, y: cy };
    x.setValue(cx);
    y.setValue(cy);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h]);

  // Hop when tapped/interacted
  useEffect(() => {
    if (!reactMood) return;
    Animated.sequence([
      Animated.timing(hop, { toValue: -18, duration: 150, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.spring(hop, { toValue: 0, speed: 14, bounciness: 10, useNativeDriver: true }),
    ]).start();
  }, [reactMood, hop]);

  // Autonomous roaming loop
  useEffect(() => {
    if (reduced || w < 80 || h < 80) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      if (!alive) return;
      const pause = 1600 + Math.random() * 2600;
      timer = setTimeout(() => {
        if (!alive) return;
        if (Math.random() < 0.3) {
          const moods: Mood[] = ['happy', 'purr', 'sleep', 'wave', 'think'];
          setIdleMood(moods[Math.floor(Math.random() * moods.length)]);
          step();
          return;
        }
        const tx = minX + Math.random() * (maxX - minX);
        const ty = minY + Math.random() * (maxY - minY);
        const dx = tx - pos.current.x;
        const dy = ty - pos.current.y;
        const dist = Math.hypot(dx, dy);
        const dur = Math.max(900, Math.min(3400, Math.round(dist * 14)));
        setFlip(dx < 0);
        setWalking(true);
        setIdleMood('happy');
        pos.current = { x: tx, y: ty };
        Animated.parallel([
          Animated.timing(x, { toValue: tx, duration: dur, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          Animated.timing(y, { toValue: ty, duration: dur, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        ]).start(({ finished }) => {
          if (!alive) return;
          if (finished) setWalking(false);
          step();
        });
      }, pause);
    };
    const initialDelay = setTimeout(step, 400 + (index % 7) * 350);
    return () => {
      alive = false;
      clearTimeout(initialDelay);
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, w, h, index]);

  const cat = catById(id);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: size,
        height: size + 20,
        alignItems: 'center',
        zIndex: selected ? 50 : Math.round(pos.current.y),
        transform: [{ translateX: x }, { translateY: Animated.add(y, hop) }],
      }}
    >
      <Pressable
        onPress={() => onTap(id)}
        accessibilityRole="button"
        accessibilityLabel={`${cat.name}. Tap to interact`}
        style={{ alignItems: 'center' }}
      >
        <Mascot
          cat={id}
          mood={reactMood ?? idleMood}
          size={size}
          walking={walking && !reactMood}
          flip={flip}
          tapToMeow={false}
          alive
        />
        <View
          style={{
            marginTop: -6,
            paddingHorizontal: 7,
            paddingVertical: 2,
            borderRadius: 10,
            backgroundColor: selected ? '#FF7BA6' : 'rgba(27, 20, 32, 0.72)',
          }}
        >
          <Txt v="small" bold color="#FFFDF9" cap={1}>
            {cat.name}
          </Txt>
        </View>
      </Pressable>
    </Animated.View>
  );
}

export function OpenWorld({ onBackToRooms }: { onBackToRooms: () => void }) {
  const { state, setState, colors } = useApp();
  const dark = useDark();
  const insets = useSafeAreaInsets();
  const skin = colors.skin;
  const decor = decorOf(state);
  const time = timeOfDay();
  const cats = useMemo(() => unlockedCats(state), [state]);
  const [stage, setStage] = useState({ w: 0, h: 0 });
  const [picked, setPicked] = useState<CatId | null>(null);
  const [say, setSay] = useState<string>('');
  const [react, setReact] = useState<{ id: CatId; mood: Mood; k: number } | null>(null);
  const [shopOpen, setShopOpen] = useState(false);
  const [shopTab, setShopTab] = useState<'bg' | 'room'>('bg');

  const bgId = state.pet.openWorldBg ?? 'living';
  const bg = OPEN_WORLD_BGS.find((b) => b.id === bgId) ?? OPEN_WORLD_BGS[0];
  const treats = state.pet.treats;

  const triggerReact = (id: CatId, mood: Mood) => {
    const k = Date.now();
    setReact({ id, mood, k });
    setTimeout(() => setReact((cur) => (cur?.k === k ? null : cur)), 1600);
  };

  const tapCat = (id: CatId) => {
    buzz('light');
    playSfx('meow');
    setPicked(id);
    setSay(greetLine(id));
    triggerReact(id, 'wave');
  };

  const interactPet = () => {
    if (!picked) return;
    buzz('success');
    playSfx('purr');
    setSay(petLine(picked));
    triggerReact(picked, 'love');
    setState((s) => ({
      ...addFriend(s, picked, 1),
      pet: { ...s.pet, happiness: Math.min(100, s.pet.happiness + 4) },
    }));
  };

  const interactPlay = () => {
    if (!picked) return;
    buzz('success');
    playSfx('boing');
    setSay(`${catById(picked).name} does a happy little hop!`);
    triggerReact(picked, 'cheer');
    setState((s) => ({
      ...addFriend(s, picked, 1),
      pet: { ...s.pet, happiness: Math.min(100, s.pet.happiness + 5) },
    }));
  };

  const interactSnack = () => {
    if (!picked) return;
    buzz('success');
    playSfx('chomp');
    setSay(foodLine(picked, '*munch munch* Delicious!'));
    triggerReact(picked, 'eat');
    setState((s) => ({
      ...addFriend(s, picked, 2),
      pet: { ...s.pet, fullness: Math.min(100, s.pet.fullness + 6), happiness: Math.min(100, s.pet.happiness + 5) },
    }));
  };

  const chooseBg = (b: BgDef) => {
    const key = `owbg:${b.id}`;
    const have = owns(state, key, b.cost);
    if (!have && treats < b.cost) return;
    buzz('success');
    playSfx('correct');
    setState((s) => {
      const next = have ? s : buyThing(s, key, b.cost);
      return { ...next, pet: { ...next.pet, openWorldBg: b.id } };
    });
  };

  const chooseDecor = (slot: DecorSlot, id: string, cost: number) => {
    const key = `${slot}:${id}`;
    const have = owns(state, key, cost);
    if (!have && treats < cost) return;
    buzz('success');
    playSfx('correct');
    setState((s) => {
      const next = have ? s : buyThing(s, key, cost);
      return { ...next, pet: { ...next.pet, decor: { ...(next.pet.decor ?? {}), [slot]: id } } };
    });
  };

  const pickedCat = picked ? catById(picked) : null;
  const pickedFriend = picked ? friendship(friendPoints(state, picked)) : null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Top bar with Rooms / Open World switcher + Customize */}
      <View
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: space.md,
          paddingBottom: space.sm,
          backgroundColor: colors.surface,
          borderBottomWidth: 2,
          borderBottomColor: colors.border,
          gap: space.xs,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          <View style={{ flex: 1, flexDirection: 'row', backgroundColor: colors.surfaceHi, borderRadius: 20, padding: 3, gap: 4 }}>
            <Pressable
              onPress={onBackToRooms}
              accessibilityRole="tab"
              accessibilityState={{ selected: false }}
              style={{ flex: 1, paddingVertical: 8, borderRadius: 16, alignItems: 'center' }}
            >
              <Txt v="small" bold color={colors.textMuted}>Rooms</Txt>
            </Pressable>
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: true }}
              style={{ flex: 1, paddingVertical: 8, borderRadius: 16, alignItems: 'center', backgroundColor: colors.brand }}
            >
              <Txt v="small" bold color={colors.onBrand}>Open World</Txt>
            </Pressable>
          </View>
          <Pressable
            onPress={() => setShopOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={`Customize background and room. You have ${treats} treats.`}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.brandSoft, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8 }}
          >
            <Icon name="sparkle" size={20} color={colors.accent} />
            <Txt v="small" bold color={colors.accent}>Customize</Txt>
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Txt v="small" color={colors.textMuted}>
            {cats.length} unlocked {cats.length === 1 ? 'cat' : 'cats'} roaming · {bg.name}
          </Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Icon name="fish" size={18} color={colors.accent} />
            <Txt v="small" bold>{treats}</Txt>
          </View>
        </View>
      </View>

      {/* Roaming canvas */}
      <View
        style={{ flex: 1, overflow: 'hidden' }}
        onLayout={(e) => setStage({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      >
        {stage.w > 0 ? (
          bg.kind === 'room' ? (
            <RoomArt
              room={bg.room ?? 'living'}
              w={stage.w}
              h={stage.h}
              time={time}
              dark={dark}
              lightsOff={false}
              decor={decor}
              flowers={3}
            />
          ) : skin ? (
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
              <PlaceScene id={bg.place!} g={skin.look} uid="owbg" night={bg.night} width={stage.w} height={stage.h} />
            </View>
          ) : (
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
              <PlaceBackdrop id={bg.place!} height={stage.h} night={bg.night} />
            </View>
          )
        ) : null}

        {stage.w > 0
          ? cats.map((cid, i) => (
              <RoamingCat
                key={cid}
                id={cid}
                index={i}
                total={cats.length}
                w={stage.w}
                h={stage.h}
                selected={picked === cid}
                reactMood={react?.id === cid ? react.mood : undefined}
                onTap={tapCat}
              />
            ))
          : null}
      </View>

      {/* Bottom interaction tray */}
      <View
        style={{
          backgroundColor: colors.surface,
          borderTopWidth: 2,
          borderTopColor: colors.border,
          paddingHorizontal: space.md,
          paddingVertical: space.sm,
          gap: space.xs,
        }}
      >
        {pickedCat && pickedFriend ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm }}>
              <View style={{ flex: 1 }}>
                <Txt bold>{pickedCat.name} · {pickedFriend.name}</Txt>
                <Txt v="small" color={colors.textMuted}>{say}</Txt>
              </View>
              <RoundBtn icon="x" size={38} variant="soft" onPress={() => setPicked(null)} a11y="Close cat interaction" />
            </View>
            <View style={{ flexDirection: 'row', gap: space.xs }}>
              <BigButton label="Pet" icon="heart" variant="primary" onPress={interactPet} style={{ flex: 1 }} />
              <BigButton label="Play" icon="sparkle" onPress={interactPlay} style={{ flex: 1 }} />
              <BigButton label="Snack" icon="fish" onPress={interactSnack} style={{ flex: 1 }} />
            </View>
          </>
        ) : (
          <Txt v="small" center color={colors.textMuted}>
            Tap any roaming cat to pet, play, or share a snack! Tap Customize to change the background or room.
          </Txt>
        )}
      </View>

      {/* Buy & Customize Background / Room Sheet */}
      <Sheet visible={shopOpen} onClose={() => setShopOpen(false)} title="Customize Open World">
        <ScrollView style={{ maxHeight: 460 }} contentContainerStyle={{ gap: space.sm, paddingBottom: space.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Icon name="fish" size={20} color={colors.accent} />
            <Txt bold>{treats} treats available</Txt>
          </View>
          <View style={{ flexDirection: 'row', gap: space.xs }}>
            <BigButton
              label="Backgrounds"
              icon="map"
              variant={shopTab === 'bg' ? 'primary' : 'secondary'}
              onPress={() => setShopTab('bg')}
              style={{ flex: 1 }}
            />
            <BigButton
              label="Room Decor"
              icon="home"
              variant={shopTab === 'room' ? 'primary' : 'secondary'}
              onPress={() => setShopTab('room')}
              style={{ flex: 1 }}
            />
          </View>

          {shopTab === 'bg' ? (
            <View style={{ gap: space.xs }}>
              {OPEN_WORLD_BGS.map((b) => {
                const key = `owbg:${b.id}`;
                const have = owns(state, key, b.cost);
                const active = bg.id === b.id;
                return (
                  <Card key={b.id} tone={active ? 'hero' : 'plain'} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm }}>
                    <View style={{ flex: 1 }}>
                      <Txt bold>{b.name}</Txt>
                      <Txt v="small" color={colors.textMuted}>
                        {active ? 'Equipped' : have ? 'Owned' : `${b.cost} treats`}
                      </Txt>
                    </View>
                    <BigButton
                      label={active ? 'Active' : have ? 'Use' : `Buy (${b.cost})`}
                      icon={active || have ? 'check' : 'fish'}
                      variant={active ? 'secondary' : 'primary'}
                      disabled={active || (!have && treats < b.cost)}
                      onPress={() => chooseBg(b)}
                    />
                  </Card>
                );
              })}
            </View>
          ) : (
            <View style={{ gap: space.md }}>
              <Txt v="small" color={colors.textMuted}>
                Customize your Cozy Living Room walls, rug, corner, and string lights (applies in Open World and Rooms!).
              </Txt>
              {DECOR.map((group) => (
                <View key={group.slot} style={{ gap: space.xs }}>
                  <Kicker icon="home">{group.title}</Kicker>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
                    {group.items.map((item) => {
                      const key = `${group.slot}:${item.id}`;
                      const have = owns(state, key, item.cost);
                      const active = decor[group.slot] === item.id;
                      return (
                        <Pressable
                          key={item.id}
                          onPress={() => chooseDecor(group.slot, item.id, item.cost)}
                          disabled={!have && treats < item.cost}
                          accessibilityRole="button"
                          accessibilityLabel={`${item.name}. ${active ? 'Equipped' : have ? 'Owned' : `${item.cost} treats`}`}
                          style={{
                            paddingHorizontal: 12,
                            paddingVertical: 8,
                            borderRadius: radii.chip,
                            borderWidth: active ? 3 : 2,
                            borderColor: active ? colors.brand : colors.border,
                            backgroundColor: active ? colors.brandSoft : colors.surface,
                            opacity: !have && treats < item.cost ? 0.45 : 1,
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 6,
                          }}
                        >
                          {item.color ? <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: item.color }} /> : null}
                          <Txt v="small" bold>{item.name}</Txt>
                          {!have ? <Txt v="small" color={colors.textMuted}>({item.cost})</Txt> : null}
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </Sheet>
    </View>
  );
}
