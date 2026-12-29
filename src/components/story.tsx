import React, { useEffect, useId, useRef, useState } from 'react';
import { Pressable, ScrollViewInstance, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Rim } from '../art/Cat';
import { PlaceScene, rimOf } from '../art/Places';
import type { PoseName } from '../art/poses';
import { BENCH_SEAT, PropArt } from '../art/Props';
import { CatId, catById } from '../cats';
import type { ScenePage } from '../content/storyScenes';
import { useApp } from '../state';
import { POWERS, Power, PowerId } from '../storyMode';
import { npcByName } from '../storyNpcs';
import { fade, radii, space } from '../theme';
import { CHAPTERS, DISTRICTS, LocationId, chapterOf } from '../content/storyWorld';
import { PlaceBackdrop } from './Backdrop';
import { Icon } from './Icon';
import { Sheet } from './kit';
import { Mascot, Mood } from './Mascot';
import { BigButton, Card, Kicker, ListenButton, PictureBar, ProgressBar, realScale, Screen, TopBar, Txt, useAutoRead } from './ui';

// Shared Story Mode pieces: scene pages, hearts, crew paws and the party sheet.

/** A story cat or a crew cat, drawn the same way. */
export function StoryCat({ cat, npc, mood = 'happy', size, ...how }: { cat?: CatId; npc?: string; mood?: Mood; size: number; pose?: PoseName; flip?: boolean; rim?: Rim; face?: boolean; alive?: boolean }) {
  const n = npc ? npcByName(npc) : undefined;
  return n ? <Mascot lookOverride={n.look} name={n.name} mood={mood} size={size} tapToMeow={false} {...how} /> : <Mascot cat={cat} mood={mood} size={size} tapToMeow={false} {...how} />;
}

type ReaderProps = { title: string; kicker: string; pages: ScenePage[]; onDone: () => void; doneLabel: string; onBack: () => void; backLabel: string; place: LocationId; /** Classic only shows the place where it always did */ classicPlace?: boolean; night?: boolean };
/** A whole story screen: the scene, then the page to read. */
export function StoryReader(p: ReaderProps) {
  const { colors } = useApp();
  if (colors.skin) return <PicturePages {...p} />;
  return (
    <Screen>
      <TopBar onBack={p.onBack} backLabel={p.backLabel} />
      {p.kicker ? <Kicker icon="book">{p.kicker}</Kicker> : null}
      <ScenePlayer title={p.title} pages={p.pages} place={p.classicPlace === false ? undefined : p.place} night={p.night} doneLabel={p.doneLabel} onDone={p.onDone} />
    </Screen>
  );
}

/** Normal and Realistic: the place fills the top of the screen, the cats stand in it, and the page lies on top. */
function PicturePages({ title, kicker, pages, onDone, doneLabel, onBack, backLabel, place: home, night }: ReaderProps) {
  const { state, colors } = useApp();
  const skin = colors.skin!;
  const win = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const uid = 's' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const [page, setPage] = useState(0);
  const pg = pages[Math.min(page, pages.length - 1)];
  const place = pg?.place ?? home;
  const chapter = pg?.chapter ? chapterOf(pg.chapter) : null;
  const spoken = chapter ? `${chapter.label}. ${chapter.title}. ${pg.text}` : pg?.text ?? '';
  useAutoRead(spoken);
  // every page starts at the top
  const scroll = useRef<ScrollViewInstance | null>(null);
  useEffect(() => scroll.current?.scrollTo({ y: 0, animated: false }), [page]);
  const big = realScale(state.settings.textScale) > 1.3;
  const W = win.width;
  const H = Math.round(Math.max(300, Math.min(540, win.height * (big ? 0.42 : 0.55), W * 1.35)));
  const lap = 38; // the page covers the bottom of the picture
  if (!pg) return <Screen><BigButton label={doneLabel} variant="primary" onPress={onDone} /></Screen>;
  const last = page >= pages.length - 1;
  const who = pg.npc ?? (pg.cats[0] ? catById(pg.cats[0]).name : 'Meng');
  const S = Math.min(H * 0.46, W * 0.56);
  const rim = night ? undefined : rimOf(place);
  const [, second, third] = pg.cats;
  // friends stand a little behind, on both sides, looking at whoever is talking
  const side = (cat: CatId, left: boolean) => {
    const size = S * (third ? 0.74 : 0.82);
    const pose: PoseName = (page + (left ? 0 : 1)) % 3 === 0 ? 'walk' : (page + (left ? 0 : 1)) % 3 === 1 ? 'sit' : 'loaf';
    const x = W * (left ? (third ? 0.18 : 0.24) : 0.83);
    return (
      <View key={cat} style={{ position: 'absolute', left: x - size / 2, bottom: lap + (bench ? seat + 8 : 26) }}>
        <Mascot cat={cat} mood="happy" size={size} pose={pose} flip={left} rim={rim ? { ...rim, dx: left ? -rim.dx : rim.dx } : undefined} tapToMeow={false} />
      </View>
    );
  };
  const props = pg.props ?? [];
  const bench = props.includes('bench');
  const laptop = props.includes('laptop');
  const main = pg.cats.length > 2 ? 0.5 : pg.cats.length === 2 ? 0.64 : laptop ? 0.62 : 0.5;
  const mainSize = pg.cats.length > 1 ? S : S * 1.1;
  const benchW = Math.min(W * 0.92, S * 1.75);
  const seat = bench ? benchW * BENCH_SEAT : 0;
  return (
    <Screen
      scrollRef={scroll}
      backdrop={
        <View style={{ height: H + insets.top, overflow: 'hidden' }}>
          <PlaceScene id={place} g={skin.look} uid={uid} night={night} width={W} height={H + insets.top} />
          <View key={page} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
            {bench ? (
              <View style={{ position: 'absolute', left: (W - benchW) / 2, bottom: lap + 4 }}>
                <PropArt name="bench" width={benchW} />
              </View>
            ) : null}
            {second ? side(second, true) : null}
            {third ? side(third, false) : null}
            <View style={{ position: 'absolute', left: W * main - mainSize / 2, bottom: lap + 8 + seat }}>
              <StoryCat cat={pg.cats[0]} npc={pg.npc} mood={pg.mood} size={mainSize} rim={rim} />
            </View>
            {laptop ? (
              <View style={{ position: 'absolute', left: second ? W * 0.42 - S * 0.25 : W * 0.05, bottom: lap - (second ? 6 : -2) }}>
                <PropArt name="laptop" width={S * (second ? 0.5 : 0.68)} />
              </View>
            ) : null}
            {props.includes('notebook') ? (
              <View style={{ position: 'absolute', right: W * 0.03, bottom: lap - 2 }}>
                <PropArt name="notebook" width={S * 0.5} />
              </View>
            ) : null}
          </View>
        </View>
      }
    >
      <View style={{ minHeight: H - 20 - lap - space.md }}>
        <PictureBar onBack={onBack} backLabel={backLabel} title={title} />
      </View>
      <View
        key={page}
        style={{ marginHorizontal: -20, marginBottom: -56, paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 + insets.bottom, gap: space.md, minHeight: win.height - H + lap - insets.top, borderTopLeftRadius: 44, borderTopRightRadius: 44, borderTopWidth: 3.5, borderColor: skin.heroLine, ...fade([skin.hero[0], colors.bg]) }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 72, height: 72, borderRadius: 36, borderWidth: 3.5, borderColor: skin.heroLine, backgroundColor: skin.dark ? '#7E5FC0' : '#E9D3FB', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            <StoryCat cat={pg.cats[0]} npc={pg.npc} size={62} face />
          </View>
          <View style={{ flexShrink: 1 }}>
            <Txt v="h2">{who}</Txt>
            <Txt v="small" color={colors.textMuted}>
              {kicker ? `${kicker}. ` : ''}Page {page + 1} of {pages.length}
            </Txt>
          </View>
        </View>
        {chapter ? (
          <View style={{ gap: 2 }}>
            <Txt v="small" bold color={colors.accent}>Chapter {CHAPTERS.indexOf(chapter) + 1} of {CHAPTERS.length}. {DISTRICTS[chapter.district]}</Txt>
            <Txt v="h1">{chapter.label}</Txt>
            <Txt v="h2">{chapter.title}</Txt>
          </View>
        ) : null}
        <Txt>{pg.text}</Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          <ListenButton text={spoken} quiet style={{ flexGrow: 1, flexBasis: 148 }} />
          <BigButton label={last ? doneLabel : 'Next page'} icon="next" variant="primary" onPress={last ? onDone : () => setPage(page + 1)} style={{ flexGrow: 3, flexBasis: 190 }} />
        </View>
        {page > 0 ? <BigButton label="Previous page" icon="back" variant="ghost" onPress={() => setPage(page - 1)} /> : null}
      </View>
    </Screen>
  );
}

/** Scene pages, one at a time, Next and Previous. Nothing moves on its own. */
export function ScenePlayer({ title, pages, onDone, doneLabel, place, night }: { title: string; pages: ScenePage[]; onDone: () => void; doneLabel: string; place?: LocationId; night?: boolean }) {
  const { colors } = useApp();
  const [page, setPage] = useState(0);
  const pg = pages[Math.min(page, pages.length - 1)];
  const chapter = pg?.chapter ? chapterOf(pg.chapter) : null;
  const spoken = chapter ? `${chapter.label}. ${chapter.title}. ${pg.text}` : pg?.text ?? '';
  useAutoRead(spoken);
  if (!pg) return <BigButton label={doneLabel} variant="primary" onPress={onDone} />;
  const last = page >= pages.length - 1;
  const [first, second, third] = pg.cats;
  return (
    <View key={page} style={{ gap: space.md }}>
      <Txt v="h1">{title}</Txt>
      <ProgressBar value={(page + 1) / pages.length} label="Scene progress" />
      <Txt v="small" center color={colors.textMuted}>Page {page + 1} of {pages.length}</Txt>
      {chapter ? (
        <Card tone="hero" style={{ alignItems: 'center', gap: 2 }}>
          <Txt v="small" bold center color={colors.accent}>Chapter {CHAPTERS.indexOf(chapter) + 1} of {CHAPTERS.length}. {DISTRICTS[chapter.district]}</Txt>
          <Txt v="h1" center>{chapter.label}</Txt>
          <Txt v="h2" center>{chapter.title}</Txt>
        </Card>
      ) : null}
      {(() => {
        const cats = (
          <View style={{ alignItems: 'center', paddingBottom: place ? 6 : 0 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {pg.npc ? <StoryCat npc={pg.npc} mood={pg.mood} size={180} /> : <StoryCat cat={first} mood={pg.mood} size={180} />}
            {second ? (
              <View style={{ flexDirection: 'row', justifyContent: 'center', gap: space.sm, marginTop: -6 }}>
                <Mascot cat={second} mood="happy" size={104} tapToMeow={false} />
                {third ? <Mascot cat={third} mood="happy" size={104} tapToMeow={false} /> : null}
              </View>
            ) : null}
            {pg.props?.some((x) => x !== 'bench') ? (
              <View style={{ flexDirection: 'row', justifyContent: 'center', gap: space.md, marginTop: 4 }}>
                {pg.props.map((x) => (x === 'bench' ? null : <PropArt key={x} name={x} width={92} />))}
              </View>
            ) : null}
          </View>
        );
        return place ? <PlaceBackdrop id={pg.place ?? place} night={night} height={(second ? 310 : 220) + (pg.props?.some((x) => x !== 'bench') ? 78 : 0)}>{cats}</PlaceBackdrop> : cats;
      })()}
      {pg.npc ? <Txt v="small" bold center color={colors.textMuted}>{pg.npc}</Txt> : null}
      <Card>
        <Txt>{pg.text}</Txt>
      </Card>
      <ListenButton text={spoken} />
      {last ? <BigButton label={doneLabel} icon="next" variant="primary" onPress={onDone} /> : <BigButton label="Next page" icon="next" variant="primary" onPress={() => setPage(page + 1)} />}
      {page > 0 ? <BigButton label="Previous page" icon="back" onPress={() => setPage(page - 1)} /> : null}
    </View>
  );
}

/** Hearts left, with the number spelled out (never color alone). */
export function Hearts({ n, max = 3 }: { n: number; max?: number }) {
  const { colors } = useApp();
  return (
    <View accessible accessibilityLabel={`${n} ${n === 1 ? 'heart' : 'hearts'} left`} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
      {Array.from({ length: Math.max(max, n) }, (_, i) => (
        <Icon key={i} name="heart" size={34} color={i < n ? colors.brand : colors.textMuted} filled={i < n} />
      ))}
      <Txt bold>{n} of {max}</Txt>
    </View>
  );
}

/** A crew cat's paws left (one per question in the duel). */
export function HpPaws({ left, total }: { left: number; total: number }) {
  const { colors } = useApp();
  return (
    <View accessible accessibilityLabel={`${left} of ${total} paws left`} style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
      {Array.from({ length: total }, (_, i) => (
        <Icon key={i} name="paw" size={22} color={i < left ? colors.warm : colors.textMuted} filled={i < left} />
      ))}
    </View>
  );
}

/** Paw stars for the best result at a place (hearts left on a win). */
export function PawStars({ n }: { n: number }) {
  const { colors } = useApp();
  return (
    <View accessible accessibilityLabel={`Best: ${n} of 3 paw stars`} style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
      {[0, 1, 2].map((i) => (
        <Icon key={i} name="star" size={26} color={i < n ? colors.warm : colors.textMuted} filled={i < n} />
      ))}
    </View>
  );
}

export type PowerState = { ok: boolean; why?: string };

/** The party: one big card per power. Read-only on the map (no onUse). */
export function PartySheet({
  visible,
  onClose,
  party,
  used,
  status,
  onUse,
}: {
  visible: boolean;
  onClose: () => void;
  party: CatId[];
  used?: PowerId[];
  status?: (p: Power) => PowerState;
  onUse?: (p: Power) => void;
}) {
  const { colors } = useApp();
  const powers = POWERS.filter((p) => p.cats.some((c) => party.includes(c)));
  return (
    <Sheet visible={visible} title="Your party" onClose={onClose}>
      <Txt color={colors.textMuted}>{onUse ? 'Each power works once per visit.' : 'Every cat you meet brings a power to battles. Each works once per visit.'}</Txt>
      {powers.map((p) => {
        const isUsed = used?.includes(p.id);
        const st = status?.(p) ?? { ok: true };
        const can = !!onUse && !isUsed && st.ok;
        const cats = p.cats.filter((c) => party.includes(c));
        return (
          <Pressable
            key={p.id}
            disabled={!can}
            onPress={() => onUse?.(p)}
            accessibilityRole={onUse ? 'button' : 'text'}
            accessibilityState={{ disabled: !can }}
            accessibilityLabel={`${cats.map((c) => catById(c).name).join(' and ')}: ${p.name}. ${p.effect}.${isUsed ? ' Used this visit.' : !st.ok && st.why ? ` ${st.why}` : ''}`}
            style={({ pressed }) => ({
              borderRadius: radii.card,
              borderWidth: 2,
              borderColor: can ? colors.accent : colors.border,
              backgroundColor: pressed ? colors.surfaceHi : colors.surface,
              padding: space.md,
              alignItems: 'center',
              gap: space.xs,
              opacity: onUse && !can ? 0.55 : 1,
            })}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
              {cats.map((c) => (
                <Mascot key={c} cat={c} mood="happy" size={90} tapToMeow={false} paws={false} />
              ))}
            </View>
            <Txt v="h2" center>{p.name}</Txt>
            <Txt v="small" center color={colors.textMuted}>{cats.map((c) => catById(c).name).join(' and ')}</Txt>
            <Txt center>{p.effect}</Txt>
            {isUsed ? (
              <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                <Icon name="check" size={22} color={colors.textMuted} />
                <Txt bold color={colors.textMuted}>Used this visit</Txt>
              </View>
            ) : onUse && !st.ok && st.why ? (
              <Txt bold center color={colors.textMuted}>{st.why}</Txt>
            ) : null}
          </Pressable>
        );
      })}
    </Sheet>
  );
}
