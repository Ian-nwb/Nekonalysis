import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { Garland, heartAt, timeOfDay } from '../../art/bits';
import type { Outfit } from '../../art/Cat';
import { MirrorScene } from '../../art/Dressing';
import { mix } from '../../art/geom';
import type { Scene as Drawn } from '../../art/poses';
import { Corner, Rug } from '../../art/Rooms';
import { buyThing, DECOR, DecorSlot, decorOf, OUTFITS, owns, WEAR_LINES } from '../../catroom';
import { currentCat } from '../../cats';
import { buzz } from '../../haptics';
import { playSfx } from '../../sfx';
import { useApp } from '../../state';
import { fade, type } from '../../theme';
import { Icon } from '../Icon';
import { Mascot } from '../Mascot';
import { BigButton, Kicker, longestWord, realScale, Txt } from '../ui';
import { Box, GameFrame, useDark } from './Frame';
import { RoomArt } from './RoomParts';

// The dressing corner: clothes for the cat and new things for the rooms. Tap to try something on, it costs nothing
// until she buys it. Everything she buys is hers for good, for every cat.

type Tab = 'clothes' | 'rooms';
type Item = { slot: DecorSlot; id: string; name: string; cost: number };
const thingName = (t: Item) => (t.slot === 'lights' ? 'these lights' : `the ${t.name.toLowerCase()}${{ wall: ' walls', rug: ' rug', corner: '' }[t.slot]}`);

export function DressUp({ start = 'clothes', onClose }: { start?: Tab; onClose: () => void }) {
  const { state, setState, colors } = useApp();
  const dark = useDark();
  const [box, setBox] = useState<Box>({ w: 0, h: 0 });
  const [tab, setTab] = useState<Tab>(start);
  const me = currentCat(state);
  const skin = colors.skin;
  const on = state.pet.wear?.[me.id] ?? null;
  const [sel, setSel] = useState<Outfit>(on ?? 'bow');
  const [line, setLine] = useState('');
  const decor = decorOf(state);
  const [thing, setThing] = useState<Item | null>(null);
  const treats = state.pet.treats;

  // Classic has flat rooms: there she can change the walls and the rug
  const groups = DECOR.filter((d) => skin || d.slot === 'wall' || d.slot === 'rug');
  const picked: Item = thing ?? { slot: 'wall', ...DECOR[0].items.find((x) => x.id === decor.wall)! };

  const outfit = OUTFITS.find((o) => o.id === sel)!;
  const mine = owns(state, sel, outfit.cost);
  const inUse = decor[picked.slot] === picked.id;
  const key = `${picked.slot}:${picked.id}`;
  const have = owns(state, key, picked.cost);

  const putOn = (o: Outfit | null) => setState((s) => ({ ...s, pet: { ...s.pet, wear: { ...(s.pet.wear ?? {}), [me.id]: o } } }));
  const dress = () => {
    if (on === sel) {
      putOn(null);
      setLine('Okay, just fur then. Fur is classic.');
      playSfx('tap');
      return;
    }
    if (!mine) {
      if (treats < outfit.cost) return;
      setState((s) => buyThing(s, sel, outfit.cost));
    }
    putOn(sel);
    setLine(WEAR_LINES[sel]);
    playSfx(mine ? 'meow' : 'correct');
    buzz('success');
  };
  const place = () => {
    if (inUse) return;
    if (!have) {
      if (treats < picked.cost) return;
      setState((s) => buyThing(s, key, picked.cost));
    }
    setState((s) => ({ ...s, pet: { ...s.pet, decor: { ...(s.pet.decor ?? {}), [picked.slot]: picked.id } } }));
    playSfx('correct');
    buzz('success');
  };
  const short = (cost: number) => cost - treats;
  const size = Math.min(box.w * 0.66, box.h * 0.62, 320);
  // three in a row, or two when the words need more space
  const third = Math.floor((Math.min(box.w, 620) - 56) / 3);
  const longest = Math.max(...[...OUTFITS, ...DECOR.flatMap((d) => d.items)].map((x) => longestWord(x.name))) * type.small * 0.97;
  const cols = longest * realScale(state.settings.textScale) > third - 17 ? 2 : 3; // less its edges
  const cell = cols === 3 ? third : Math.floor((Math.min(box.w, 620) - 46) / 2);

  return (
    <GameFrame
      title={tab === 'clothes' ? 'Dress up' : 'Decorate'}
      say={
        tab === 'clothes'
          ? `Try something on ${me.name}. You have ${treats} treats. ${outfit.name}: ${mine ? 'yours' : `${outfit.cost} treats`}.`
          : `Pick new walls, a rug and more. You have ${treats} treats. ${picked.name}: ${have ? 'yours' : `${picked.cost} treats`}.`
      }
      share={0.47}
      footer={
        tab === 'clothes' ? (
          <ActionButton
            label={on === sel ? 'Take it off' : mine ? 'Wear it' : `Buy the ${outfit.name.toLowerCase()} for ${outfit.cost}`}
            sub={!mine && short(outfit.cost) > 0 ? `${short(outfit.cost)} more ${short(outfit.cost) === 1 ? 'treat' : 'treats'} to go. Lessons bring treats.` : undefined}
            icon={on === sel ? 'x' : mine ? 'check' : 'fish'}
            disabled={!mine && treats < outfit.cost}
            quiet={on === sel}
            onPress={dress}
          />
        ) : (
          <ActionButton
            label={inUse ? 'In your home' : have ? 'Use it' : `Buy ${thingName(picked)} for ${picked.cost}`}
            sub={!have && short(picked.cost) > 0 ? `${short(picked.cost)} more ${short(picked.cost) === 1 ? 'treat' : 'treats'} to go. Lessons bring treats.` : undefined}
            icon={inUse || have ? 'check' : 'fish'}
            disabled={inUse || (!have && treats < picked.cost)}
            onPress={place}
          />
        )
      }
      onClose={onClose}
      box={box}
      onBox={setBox}
      stage={
        tab === 'clothes' ? (
          <View style={{ flex: 1 }}>
            {skin ? <MirrorScene g={skin.look} /> : <ClassicMirror w={box.w} h={box.h} dark={dark} />}
            {/* the stool's top is 51 of the drawing's 460 above the bottom */}
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: (skin ? 46 * Math.max(box.w / 412, box.h / 460) : box.h * 0.08) - (size / 250) * (skin ? 10 : 4), alignItems: 'center' }}>
              <Mascot mood={line ? 'cheer' : 'happy'} pose="sit" size={size} wear={sel} tapToMeow={false} alive />
            </View>
            {line ? (
              // over her paws, so the hat stays in sight
              <View pointerEvents="none" style={{ position: 'absolute', left: 14, right: 14, bottom: (skin ? 30 : 0) + 8, alignItems: 'center' }}>
                <View style={{ backgroundColor: skin ? '#FFF8FD' : colors.surface, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 8, borderWidth: skin ? 0 : 2, borderColor: colors.brand }}>
                  <Txt bold center cap={1.2} color={skin ? '#2A1840' : colors.text}>{line}</Txt>
                </View>
              </View>
            ) : null}
          </View>
        ) : (
          <View pointerEvents="none" style={{ flex: 1 }}>
            <RoomArt wide room="living" w={box.w} h={box.h} time={timeOfDay()} dark={dark} lightsOff={false} decor={{ ...decor, [picked.slot]: picked.id }} flowers={0} />
            <View style={{ position: 'absolute', left: 0, right: 0, bottom: skin ? 44 * Math.max(box.w / 612, box.h / 640) : box.h * 0.05, alignItems: 'center' }}>
              <Mascot size={Math.min(box.w * 0.34, box.h * 0.36)} tapToMeow={false} alive />
            </View>
          </View>
        )
      }
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {(['clothes', 'rooms'] as const).map((t) => (
          <Pressable
            key={t}
            onPress={() => {
              setTab(t);
              setLine('');
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === t }}
            style={{ flexGrow: 1, flexBasis: 130, minHeight: 54, borderRadius: 27, borderWidth: tab === t ? 4 : 2.5, borderColor: tab === t ? colors.accent : colors.border, backgroundColor: tab === t ? colors.brandSoft : 'transparent', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 }}
          >
            <Icon name={t === 'clothes' ? 'bow' : 'home'} size={24} color={colors.accent} />
            <Txt bold cap={1.35}>{t === 'clothes' ? 'Clothes' : 'Rooms'}</Txt>
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <Icon name="fish" size={24} color={colors.accent} />
        <Txt bold>{treats} {treats === 1 ? 'treat' : 'treats'}</Txt>
      </View>
      {tab === 'clothes' ? (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {OUTFITS.map((o) => (
              <Pick
                key={o.id}
                w={cell}
                name={o.name}
                status={on === o.id ? 'on' : owns(state, o.id, o.cost) ? 'mine' : o.cost}
                selected={sel === o.id}
                onPress={() => {
                  setSel(o.id);
                  setLine('');
                  playSfx('tap');
                }}
              >
                <Mascot mood="happy" size={skin ? 92 : 86} face wear={o.id} tapToMeow={false} paws={false} />
              </Pick>
            ))}
          </View>
        </>
      ) : (
        <>
          {groups.map((d) => (
            <View key={d.slot} style={{ gap: 10 }}>
              <Kicker>{d.title}</Kicker>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {d.items.map((it) => (
                  <Pick
                    key={it.id}
                    w={cell}
                    name={it.name}
                    status={decor[d.slot] === it.id ? 'on' : owns(state, `${d.slot}:${it.id}`, it.cost) ? 'mine' : it.cost}
                    selected={picked.slot === d.slot && picked.id === it.id}
                    onPress={() => {
                      setThing({ slot: d.slot, ...it });
                      playSfx('tap');
                    }}
                  >
                    <Sample slot={d.slot} id={it.id} color={it.color!} g={skin?.look} />
                  </Pick>
                ))}
              </View>
            </View>
          ))}
        </>
      )}
    </GameFrame>
  );
}

function ActionButton({ label, sub, icon, disabled, quiet, onPress }: { label: string; sub?: string; icon: string; disabled?: boolean; quiet?: boolean; onPress: () => void }) {
  return <BigButton label={label} sub={sub} icon={icon} variant={quiet ? 'secondary' : 'primary'} disabled={disabled} state={disabled ? 'dim' : 'normal'} onPress={onPress} />;
}

/** One thing to pick: its picture, its name, and in words whether it is hers. */
export function Pick({ w, name, status, selected, onPress, children }: { w: number; name: string; status: 'on' | 'mine' | number; selected: boolean; onPress: () => void; children: React.ReactNode }) {
  const { colors } = useApp();
  const skin = colors.skin;
  const words = status === 'on' ? 'In use' : status === 'mine' ? 'Yours' : `${status} treats`;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${name}. ${words}`}
      accessibilityState={{ selected }}
      style={({ pressed }) => ({
        width: w,
        minHeight: 150,
        alignItems: 'center',
        justifyContent: 'flex-end',
        paddingHorizontal: 6,
        paddingTop: 10,
        paddingBottom: 10,
        gap: 2,
        borderRadius: skin ? 30 : 20,
        borderWidth: selected ? 4 : 2.5,
        borderColor: selected ? colors.accent : colors.border,
        ...(skin ? { ...fade(selected ? skin.hero : skin.card), boxShadow: `0px ${pressed ? 2 : 6}px 0px 0px ${skin.edge}`, marginBottom: 5, transform: [{ translateY: pressed ? 4 : 0 }] } : { backgroundColor: selected ? colors.brandSoft : pressed ? colors.surfaceHi : colors.surface }),
      })}
    >
      {children}
      <Txt v="small" bold center cap={1.5}>{name}</Txt>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
        <Icon name={typeof status === 'number' ? 'fish' : 'check'} size={18} color={status === 'on' ? colors.good : typeof status === 'number' ? colors.warm : colors.accent} />
        <Txt v="small" cap={1.5} color={status === 'on' ? colors.good : colors.textMuted}>{words}</Txt>
      </View>
    </Pressable>
  );
}

/** a small picture of a wall, a rug, a corner or a string of lights */
function Sample({ slot, id, color, g }: { slot: DecorSlot; id: string; color: string; g?: Drawn }) {
  if (slot === 'wall')
    return (
      <Svg width={84} height={64} viewBox="0 0 84 64">
        <Rect x={2} y={2} width={80} height={60} rx={16} fill={color} />
        <Path d={[[22, 18], [58, 22], [38, 42], [70, 48], [14, 48]].map(([x, y]) => heartAt(x, y, 0.55)).join('')} fill="#FFFFFF" opacity={0.4} />
      </Svg>
    );
  if (!g || slot === 'rug')
    return g ? (
      <Svg width={96} height={44} viewBox="10 508 392 128">
        <Rug g={g} kind={id} />
      </Svg>
    ) : (
      <View style={{ width: 84, height: 34, borderRadius: 42, backgroundColor: color, borderWidth: 3, borderColor: mix(color, '#1B1420', 0.45), marginBottom: 8 }} />
    );
  if (slot === 'corner')
    return (
      <Svg width={62} height={76} viewBox="-74 -160 148 172">
        <Corner g={g} id={`smp${id}`} kind={id} x={0} y={0} />
      </Svg>
    );
  return (
    <Svg width={92} height={48} viewBox="0 -2 120 62">
      <Garland g={g} id={`gar${id}`} from={[2, 6]} to={[118, 6]} sag={26} n={4} kind={id === 'stars' && g === 'realistic' ? 'bulbs' : id} on={0.1} />
    </Svg>
  );
}

/** Classic's mirror: a frame, a floor and a round cushion. */
function ClassicMirror({ w, h, dark }: { w: number; h: number; dark: boolean }) {
  const line = dark ? '#1B1420' : '#7A2E8C';
  const m = Math.min(w * 0.6, h * 0.62);
  return (
    <Svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
      <Rect x={0} y={0} width={w} height={h} fill={dark ? '#3A2646' : '#F6E3FA'} />
      <Rect x={0} y={h * 0.78} width={w} height={h * 0.22} fill={dark ? '#5A3F33' : '#D9B48F'} />
      <Rect x={0} y={h * 0.78 - 4} width={w} height={8} fill={line} opacity={0.3} />
      <Rect x={w / 2 - m / 2} y={h * 0.86 - m * 1.16} width={m} height={m * 1.16} rx={m / 2} fill={dark ? '#4A5F8E' : '#CFE6FF'} stroke="#E5A2F2" strokeWidth={14} />
      <Path d={`M${w / 2 - m * 0.3} ${h * 0.86 - m * 0.72} q${m * 0.04} -${m * 0.2} ${m * 0.2} -${m * 0.28}`} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.7} />
      <Path d={`M${w / 2 - m * 0.52} ${h * 0.93} a${m * 0.52} ${h * 0.05} 0 1 0 ${m * 1.04} 0 a${m * 0.52} ${h * 0.05} 0 1 0 -${m * 1.04} 0`} fill="#7A2E8C" stroke={line} strokeWidth={4} />
    </Svg>
  );
}
