import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { CatId, catById } from '../cats';
import type { ScenePage } from '../content/storyScenes';
import { useApp } from '../state';
import { POWERS, Power, PowerId } from '../storyMode';
import { npcByName } from '../storyNpcs';
import { radii, space } from '../theme';
import { CHAPTERS, DISTRICTS, LocationId, chapterOf } from '../content/storyWorld';
import { PlaceBackdrop } from './Backdrop';
import { Icon } from './Icon';
import { Sheet } from './kit';
import { Mascot, Mood } from './Mascot';
import { BigButton, Card, ListenButton, ProgressBar, Txt, useAutoRead } from './ui';

// Shared Story Mode pieces: scene pages, hearts, crew paws and the party sheet.

/** A story cat or a crew cat, drawn the same way. */
export function StoryCat({ cat, npc, mood = 'happy', size }: { cat?: CatId; npc?: string; mood?: Mood; size: number }) {
  const n = npc ? npcByName(npc) : undefined;
  return n ? <Mascot lookOverride={n.look} name={n.name} mood={mood} size={size} tapToMeow={false} /> : <Mascot cat={cat} mood={mood} size={size} tapToMeow={false} />;
}

/** Scene pages, one at a time, Next and Previous. Nothing moves on its own. */
export function ScenePlayer({ title, pages, onDone, doneLabel, place, night }: { title: string; pages: ScenePage[]; onDone: () => void; doneLabel: string; place?: LocationId; night?: boolean }) {
  const { colors } = useApp();
  const [page, setPage] = useState(0);
  const pg = pages[Math.min(page, pages.length - 1)];
  const chapter = pg?.chapter ? chapterOf(pg.chapter) : null;
  const spoken = chapter ? `${chapter.day}. ${chapter.title}. ${pg.text}` : pg?.text ?? '';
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
          <Txt v="h1" center>{chapter.day}</Txt>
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
          </View>
        );
        return place ? <PlaceBackdrop id={place} night={night} height={second ? 310 : 220}>{cats}</PlaceBackdrop> : cats;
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
