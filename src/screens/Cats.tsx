import React from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '../components/Icon';
import { Mascot } from '../components/Mascot';
import { ScenePlayer } from '../components/story';
import { TALES } from '../content/catTales';
import { BigButton, Card, ProgressBar, Screen, TopBar, Txt } from '../components/ui';
import { CATS, CatId, catById, currentCat, isUnlocked } from '../cats';
import { buzz } from '../haptics';
import { Go } from '../nav';
import { playSfx } from '../sfx';
import { useApp } from '../state';
import { LOCATIONS } from '../content/storyWorld';
import { POWERS, isCleared, partyOf, storiesOn } from '../storyMode';

const STORY_CATS = LOCATIONS.flatMap((l) => l.meets);
import { space } from '../theme';

/** Cats: pick which cat keeps you company. New cats unlock as you learn. */
export function CatsScreen({ go }: { go: Go }) {
  const { state } = useApp();
  return (
    <Screen>
      <TopBar onBack={() => go({ name: 'meng' })} backLabel={`${currentCat(state).name}'s home`} />
      <Txt v="h1">Cats</Txt>
      <CastGrid onPick={(id) => go({ name: 'bio', id })} />
      <CatPicker onRead={(id) => go({ name: 'bio', id })} />
    </Screen>
  );
}

/** Character select: every cat's face; tap one to read their story. Secret cats stay hidden until found. */
function CastGrid({ onPick }: { onPick: (id: CatId) => void }) {
  const { state, colors } = useApp();
  const cast = CATS.filter((c) => !c.secret || isUnlocked(state, c));
  return (
    <Card style={{ gap: space.sm }}>
      <Txt v="h2">Meet the cats</Txt>
      <Txt color={colors.textMuted}>Tap a cat to read their story.</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.sm }}>
        {cast.map((c) => (
          <Pressable
            key={c.id}
            onPress={() => onPick(c.id)}
            accessibilityRole="button"
            accessibilityLabel={`${c.name}. Read ${c.name}'s story`}
            style={({ pressed }) => ({ width: 104, minHeight: 120, alignItems: 'center', borderRadius: 16, padding: 4, backgroundColor: pressed ? colors.surfaceHi : 'transparent' })}
          >
            <View style={{ opacity: isUnlocked(state, c) ? 1 : 0.6 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Mascot cat={c.id} mood="happy" size={84} tapToMeow={false} paws={false} />
            </View>
            <Txt v="small" bold center>{c.name}</Txt>
          </Pressable>
        ))}
      </View>
    </Card>
  );
}

/** One cat's background: who they are, where Story Mode rescues them, their power, then their story pages. */
export function CatBioScreen({ id, go }: { id: string; go: Go }) {
  const { state, colors } = useApp();
  const c = catById(id);
  const tale = TALES[c.id];
  const place = LOCATIONS.find((l) => l.meets.includes(c.id));
  const power = POWERS.find((p) => p.cats.includes(c.id));
  const [reading, setReading] = React.useState(false);
  // once the story is over, every tale goes on for a page or two
  const after = isCleared(state, 'ian') ? tale?.after ?? [] : [];
  if (reading && tale) {
    return (
      <Screen key="read">
        <TopBar onBack={() => setReading(false)} backLabel={c.name} />
        <ScenePlayer title={tale.title} pages={[...tale.pages, ...after]} doneLabel={`Back to ${c.name}`} onDone={() => setReading(false)} />
      </Screen>
    );
  }
  return (
    <Screen>
      <TopBar onBack={() => go({ name: 'cats' })} backLabel="Cats" />
      <Card tone="hero" style={{ alignItems: 'center', gap: space.sm }}>
        <Mascot cat={c.id} mood="wave" size={170} tapToMeow={isUnlocked(state, c)} />
        <Txt v="h1" center>{c.name}</Txt>
        <Txt center>{c.blurb}</Txt>
      </Card>
      {storiesOn(state) && (place || power || c.id === 'meng') ? (
        <Card style={{ gap: space.xs }}>
          <Txt bold>In Story Mode</Txt>
          {c.id === 'meng' ? <Txt>The hero: she sets out to free every cat, and to be home before Trisha opens the gate on Sunday.</Txt> : null}
          {c.id === 'orangina' || c.id === 'tuxedo' ? <Txt>Travels with Meng from the very start.</Txt> : null}
          {place ? <Txt>{place.id === 'ian' ? `Waits at the end of the road: ${place.name}.` : `Rescued at ${place.name}.`}</Txt> : null}
          {power ? <Txt>Power: <Txt bold>{power.name}</Txt>. {power.effect}.</Txt> : null}
        </Card>
      ) : null}
      {tale ? (
        <BigButton label={`Read ${c.name}'s story`} sub={after.length ? `${tale.title}. With a new ending` : tale.title} icon="book" variant="primary" onPress={() => setReading(true)} />
      ) : null}
      <BigButton label="Back to cats" icon="paw" onPress={() => go({ name: 'cats' })} />
    </Screen>
  );
}

/** The list of cats with unlock progress and a Choose button (used in the cat's home and the Cats screen). */
export function CatPicker({ onChosen, onRead }: { onChosen?: () => void; onRead?: (id: CatId) => void }) {
  const { state, setState, colors } = useApp();
  const chosen = currentCat(state).id;
  const open = CATS.filter((c) => isUnlocked(state, c)).length;
  const choose = (id: string) => {
    buzz('success');
    playSfx('meow');
    setState((s) => ({ ...s, settings: { ...s.settings, cat: id } }));
    onChosen?.();
  };
  return (
    <>
      <Txt color={colors.textMuted}>
        Pick who keeps you company. New friends join as you learn. {open} of {CATS.length} unlocked.
      </Txt>
      {CATS.map((c) => {
        const unlocked = isUnlocked(state, c);
        const on = c.id === chosen;
        const [have, need] = c.unlock ? c.unlock.progress(state) : [1, 1];
        return (
          <Card key={c.id} tone={on ? 'hero' : 'plain'} style={{ alignItems: 'center', gap: space.sm }}>
            <View style={{ opacity: unlocked ? 1 : 0.45 }}>
              {c.secret && !unlocked ? (
                <View style={{ width: 150, height: 150, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="help" size={90} color={colors.textMuted} />
                </View>
              ) : (
                <Mascot cat={c.id} mood={on ? 'wave' : unlocked ? 'happy' : 'sleep'} size={150} tapToMeow={unlocked} />
              )}
            </View>
            <Txt v="h2" center>{c.secret && !unlocked ? 'A secret cat' : c.name}</Txt>
            <Txt center color={colors.textMuted}>{c.secret && !unlocked ? 'Someone special is hiding here. Keep exploring!' : c.blurb}</Txt>
            {on ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Icon name="check" size={26} color={colors.accent} />
                <Txt bold color={colors.accent}>Keeping you company</Txt>
              </View>
            ) : unlocked ? (
              <BigButton label={`Choose ${c.name}`} icon="paw" variant="primary" onPress={() => choose(c.id)} />
            ) : (
              <View style={{ alignSelf: 'stretch', gap: 6 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                  <Icon name="lock" size={24} color={colors.textMuted} />
                  <Txt bold>{c.secret ? 'Secret' : c.unlock!.label}</Txt>
                </View>
                <ProgressBar value={Math.min(1, have / need)} height={12} label={`${c.name} unlock progress`} />
                <Txt v="small" center color={colors.textMuted}>
                  {Math.min(have, need)} of {need}
                </Txt>
                {c.alt && storiesOn(state) && !c.secret ? (
                  <Txt center color={colors.textMuted}>
                    or {c.alt.label.charAt(0).toLowerCase() + c.alt.label.slice(1)}
                  </Txt>
                ) : null}
              </View>
            )}
            {onRead && TALES[c.id] && (!c.secret || unlocked) ? <BigButton label={`Read ${c.name}'s story`} icon="book" onPress={() => onRead(c.id)} /> : null}
            {unlocked && storiesOn(state) && STORY_CATS.includes(c.id) && !partyOf(state).includes(c.id) ? (
              <Txt v="small" center color={colors.textMuted}>
                Party: rescue {c.name} in Story Mode at {LOCATIONS.find((l) => l.meets.includes(c.id))!.name}
              </Txt>
            ) : null}
          </Card>
        );
      })}
    </>
  );
}
