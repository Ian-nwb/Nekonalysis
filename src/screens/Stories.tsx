import React, { useEffect } from 'react';
import { View } from 'react-native';
import { Icon } from '../components/Icon';
import { Mascot } from '../components/Mascot';
import { BigButton, Card, Kicker, ListenButton, ProgressBar, Screen, TopBar, Txt } from '../components/ui';
import { catById } from '../cats';
import { STORIES, storyById } from '../content/stories';
import { Go } from '../nav';
import { useApp } from '../state';
import { storyDone, storyLockLabel, storyOpen } from '../storyLogic';
import { space } from '../theme';

/** Stories: Meng's chapters first, then each cat's tale. Locked ones say how to open them. */
export function StoriesScreen({ go }: { go: Go }) {
  const { state, colors } = useApp();
  const row = (id: string) => {
    const st = storyById(id)!;
    const open = storyOpen(state, st);
    const done = storyDone(state, st);
    const at = state.storiesRead?.[st.id];
    return (
      <Card key={st.id} tone={open && !done && at === undefined ? 'hero' : 'plain'} style={{ alignItems: 'center', gap: space.sm }}>
        <View style={{ opacity: open ? 1 : 0.45 }}>
          {open || !catById(st.cat).secret ? <Mascot cat={st.cat} mood={open ? 'happy' : 'sleep'} size={110} tapToMeow={false} /> : <Icon name="help" size={80} color={colors.textMuted} />}
        </View>
        <Txt v="h2" center>{open ? st.title : st.kind === 'tale' && catById(st.cat).secret ? 'A secret tale' : st.title}</Txt>
        {open ? (
          <BigButton
            label={done ? 'Read again' : at !== undefined ? 'Keep reading' : 'Read'}
            sub={done ? 'Finished' : `${st.pages.length} pages`}
            icon="book"
            variant={done ? 'secondary' : 'primary'}
            onPress={() => go({ name: 'story', id: st.id })}
          />
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name="lock" size={24} color={colors.textMuted} />
            <Txt bold>{catById(st.cat).secret && st.kind === 'tale' ? 'Find the secret cat' : storyLockLabel(st)}</Txt>
          </View>
        )}
      </Card>
    );
  };
  const main = STORIES.filter((s) => s.kind === 'main');
  const tales = STORIES.filter((s) => s.kind === 'tale');
  const read = STORIES.filter((s) => storyDone(state, s)).length;
  return (
    <Screen>
      <TopBar onBack={() => go({ name: 'home' })} />
      <Txt v="h1">Story Draft</Txt>
      <Txt color={colors.textMuted}>How it all began, the first time: Meng and Trisha's story and a tale for every cat. New chapters open as you learn. The new story is in Story Mode.</Txt>
      <BigButton label="Play Story Mode" sub="The Great Cat Census" icon="map" onPress={() => go({ name: 'world' })} />
      <ProgressBar value={read / STORIES.length} label="Stories read" />
      <Txt v="small" center color={colors.textMuted}>{read} of {STORIES.length} read</Txt>
      <Kicker icon="book">The first story</Kicker>
      {main.map((s) => row(s.id))}
      <Kicker icon="paw">Cat tales</Kicker>
      {tales.map((s) => row(s.id))}
    </Screen>
  );
}

/** One story, one page at a time: big cats, short text, Back and Next. Nothing moves on its own. */
export function StoryScreen({ id, go }: { id: string; go: Go }) {
  const { state, setState, colors } = useApp();
  const st = storyById(id);
  const saved = state.storiesRead?.[id] ?? 0;
  const [page, setPage] = React.useState(() => (st && saved >= st.pages.length - 1 ? 0 : Math.max(0, saved)));
  useEffect(() => {
    setState((s) => {
      const prev = s.storiesRead?.[id] ?? -1;
      return page > prev ? { ...s, storiesRead: { ...(s.storiesRead ?? {}), [id]: page } } : s;
    });
  }, [page, id, setState]);
  if (!st) return null;
  const pg = st.pages[page];
  const last = page === st.pages.length - 1;
  const [first, second, third] = pg.cats;
  return (
    <Screen key={page}>
      <TopBar onBack={() => go({ name: 'stories' })} backLabel="Story Draft" />
      <Kicker icon="book">{st.kind === 'main' ? "Meng's story" : 'Cat tale'}</Kicker>
      <Txt v="h1">{st.title}</Txt>
      <ProgressBar value={(page + 1) / st.pages.length} label="Story progress" />
      <Txt v="small" center color={colors.textMuted}>Page {page + 1} of {st.pages.length}</Txt>
      <View style={{ alignItems: 'center' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Mascot cat={first} mood={pg.mood ?? 'happy'} size={190} tapToMeow={false} />
        {second ? (
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: space.sm, marginTop: -6 }}>
            <Mascot cat={second} mood="happy" size={110} tapToMeow={false} />
            {third ? <Mascot cat={third} mood="happy" size={110} tapToMeow={false} /> : null}
          </View>
        ) : null}
      </View>
      <Card>
        <Txt>{pg.text}</Txt>
      </Card>
      <ListenButton text={pg.text} />
      {last ? (
        <>
          <Txt v="h2" center>The end 💜</Txt>
          <BigButton label="Back to the Story Draft" icon="book" variant="primary" onPress={() => go({ name: 'stories' })} />
        </>
      ) : (
        <BigButton label="Next page" icon="next" variant="primary" onPress={() => setPage(page + 1)} />
      )}
      {page > 0 ? <BigButton label="Previous page" icon="back" onPress={() => setPage(page - 1)} /> : null}
    </Screen>
  );
}
