import React from 'react';
import { View } from 'react-native';
import { Icon } from '../components/Icon';
import { Mascot } from '../components/Mascot';
import { BigButton, Card, ProgressBar, Screen, TopBar, Txt } from '../components/ui';
import { CATS, currentCat, isUnlocked } from '../cats';
import { STORIES } from '../content/stories';
import { storiesOn } from '../storyLogic';
import { buzz } from '../haptics';
import { Go } from '../nav';
import { playSfx } from '../sfx';
import { useApp } from '../state';
import { LOCATIONS } from '../content/storyWorld';
import { partyOf } from '../storyMode';

const STORY_CATS = LOCATIONS.flatMap((l) => l.meets);
import { space } from '../theme';

/** Cats: pick which cat keeps you company. New cats unlock as you learn. */
export function CatsScreen({ go }: { go: Go }) {
  const { state } = useApp();
  return (
    <Screen>
      <TopBar onBack={() => go({ name: 'meng' })} backLabel={`${currentCat(state).name}'s home`} />
      <Txt v="h1">Cats</Txt>
      <CatPicker onStory={(id) => go({ name: 'story', id })} />
    </Screen>
  );
}

/** The list of cats with unlock progress and a Choose button (used in the cat's home and the Cats screen). */
export function CatPicker({ onChosen, onStory }: { onChosen?: () => void; onStory?: (id: string) => void }) {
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
            {unlocked && storiesOn(state) && STORY_CATS.includes(c.id) && !partyOf(state).includes(c.id) ? (
              <Txt v="small" center color={colors.textMuted}>
                Party: meet {c.name} in Story Mode at {LOCATIONS.find((l) => l.meets.includes(c.id))!.name}
              </Txt>
            ) : null}
            {unlocked && onStory && storiesOn(state) && STORIES.some((x) => x.kind === 'tale' && x.cat === c.id) ? (
              <BigButton label={`Read ${c.name}'s story`} icon="book" onPress={() => onStory(STORIES.find((x) => x.kind === 'tale' && x.cat === c.id)!.id)} />
            ) : null}
          </Card>
        );
      })}
    </>
  );
}
