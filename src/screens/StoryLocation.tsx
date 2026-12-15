import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { PlaceBackdrop } from '../components/Backdrop';
import { Icon } from '../components/Icon';
import { Mascot } from '../components/Mascot';
import { PawStars, ScenePlayer, StoryCat } from '../components/story';
import { BigButton, Card, Kicker, Screen, TopBar, Txt } from '../components/ui';
import { catById } from '../cats';
import { SceneId, scenePages } from '../content/storyScenes';
import { CITY_IDS, LAST_CITY, LocationId, locationById, rescueOf } from '../content/storyWorld';
import { playScene } from '../music';
import { Go } from '../nav';
import { useApp } from '../state';
import { EMPTY_LOC, citiesCleared, loc, locationOpen, lockReason, sceneSeen, story } from '../storyMode';
import { space } from '../theme';

export const introScene = (id: LocationId): SceneId => (id === 'trisha' ? 'prologue' : `${id}-intro`);
export const outroScene = (id: LocationId): SceneId => (id === 'ian' ? 'ending' : `${id}-outro`);

/** A place on the map: its intro scene the first time, then the Battle button, replays and the outro. */
export function LocationScreen({ id, after, go }: { id: LocationId; after?: 'outro'; go: Go }) {
  const { state, setState, colors } = useApp();
  const place = locationById(id)!;
  const l = loc(state, id);
  // the scenes still to play, in order
  const [queue, setQueue] = useState<SceneId[]>(() => {
    if (!locationOpen(state, id)) return [];
    if (after === 'outro') {
      const q: SceneId[] = [];
      if (!sceneSeen(state, outroScene(id))) q.push(outroScene(id));
      if (id !== 'ian' && citiesCleared(state) === CITY_IDS.length && !sceneSeen(state, 'reveal')) q.push('reveal');
      return q;
    }
    return l.introSeen ? [] : [introScene(id)];
  });
  useEffect(() => playScene(id === 'ian' ? 'party' : 'adventure'), [id]);

  const seen = (sid: SceneId) =>
    setState((s) => {
      const sm = story(s);
      const cur = { ...EMPTY_LOC, ...(sm.locations[id] ?? {}) };
      const flag = sid === introScene(id) ? { introSeen: true } : sid === outroScene(id) ? { outroSeen: true } : {};
      return {
        ...s,
        storyMode: {
          ...sm,
          // Story Mode starts with the prologue: Orangina and Tuxedo join (and move in)
          started: true,
          scenesSeen: { ...sm.scenesSeen, [sid]: true },
          locations: Object.keys(flag).length ? { ...sm.locations, [id]: { ...cur, ...flag } } : sm.locations,
        },
      };
    });

  if (queue.length) {
    const sid = queue[0];
    return (
      <Screen key={sid}>
        <TopBar onBack={() => go({ name: 'world' })} backLabel="Map" />
        <Kicker icon="book">{sid === 'reveal' ? 'The Great Cat Rescue' : place.name}</Kicker>
        <ScenePlayer
          title={sid === 'prologue' ? 'Meng and Trisha' : sid === 'reveal' ? 'Where is Chubbs?' : sid === 'ending' ? 'Every cat is home' : place.name}
          pages={scenePages(sid, state)}
          place={sid === 'reveal' ? LAST_CITY : id}
          doneLabel={queue.length > 1 ? 'Continue' : sid === introScene(id) ? 'To battle' : 'Done'}
          onDone={() => {
            seen(sid);
            if (queue.length === 1 && sid === introScene(id)) return go({ name: 'battle', id });
            setQueue(queue.slice(1));
          }}
        />
      </Screen>
    );
  }

  const open = locationOpen(state, id);
  // the cat to rescue (Siopao at Trisha's House, Chubbs at the finale)
  const rescue = rescueOf(place);
  const face = rescue ? <Mascot cat={rescue} mood={l.cleared ? 'happy' : 'think'} size={170} tapToMeow={false} /> : place.boss.kind === 'npc' ? <StoryCat npc={place.boss.name} mood="happy" size={170} /> : null;
  const bossName = place.boss.kind === 'cat' ? catById(place.boss.id).name : place.boss.name;
  return (
    <Screen>
      <TopBar onBack={() => go({ name: 'world' })} backLabel="Map" />
      <Kicker icon="map">Story Mode</Kicker>
      <Txt v="h1">{place.name}</Txt>
      <PlaceBackdrop id={id} height={230}>
        <View style={{ alignItems: 'center', paddingBottom: 6 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {face}
        </View>
      </PlaceBackdrop>
      {!open ? (
        <Card style={{ flexDirection: 'row', gap: space.sm, alignItems: 'center' }}>
          <Icon name="lock" size={28} color={colors.textMuted} />
          <Txt bold style={{ flex: 1 }}>{lockReason(id)}</Txt>
        </Card>
      ) : (
        <>
          <Card style={{ gap: space.xs }}>
            {rescue && id !== 'ian' ? <Txt bold>{l.cleared ? `${catById(rescue).name} is free and in your party.` : `Rescue ${catById(rescue).name} from ${bossName}.`}</Txt> : null}
            <Txt bold>The crew's deal here:</Txt>
            <Txt>{place.page}</Txt>
            <Txt v="small" color={colors.textMuted}>Questions about: {place.theme}{place.pairsWith ? `. Pairs well with ${place.pairsWith}` : ''}</Txt>
          </Card>
          {l.cleared ? (
            <View style={{ alignItems: 'center', gap: 4 }}>
              <Txt bold>Best result</Txt>
              <PawStars n={l.best} />
            </View>
          ) : null}
          <BigButton
            label={l.cleared ? 'Battle again' : 'Battle'}
            sub={`3 crew cats, then ${bossName}. 3 hearts.`}
            icon="play"
            variant="primary"
            onPress={() => go({ name: 'battle', id })}
          />
          <Txt v="small" center color={colors.textMuted}>
            10 questions. A wrong answer costs a heart. Run out and Meng takes a nap: nothing is lost.
          </Txt>
          {l.introSeen || sceneSeen(state, introScene(id)) ? <BigButton label="Replay intro" icon="book" onPress={() => setQueue([introScene(id)])} /> : null}
          {sceneSeen(state, outroScene(id)) ? <BigButton label={id === 'ian' ? 'Replay the ending' : 'Replay outro'} icon="book" onPress={() => setQueue([outroScene(id)])} /> : null}
          {id === LAST_CITY && sceneSeen(state, 'reveal') ? <BigButton label="Replay: where is Chubbs?" icon="book" onPress={() => setQueue(['reveal'])} /> : null}
        </>
      )}
      <BigButton label="Back to map" icon="map" onPress={() => go({ name: 'world' })} />
    </Screen>
  );
}
