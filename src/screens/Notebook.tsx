import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Icon } from '../components/Icon';
import { Mascot } from '../components/Mascot';
import { ScenePlayer } from '../components/story';
import { BigButton, Card, Kicker, ListenButton, ProgressBar, Screen, TopBar, Txt } from '../components/ui';
import { scenePages } from '../content/storyScenes';
import { CHAPTERS, CLUES, Chapter, DISTRICTS, LOCATIONS, placesIn } from '../content/storyWorld';
import { playScene } from '../music';
import { Go } from '../nav';
import { useApp } from '../state';
import { chapterScenes, cluesFound, isCleared, sceneTitle } from '../storyMode';
import { space } from '../theme';

/** Meng's notebook: one page per day, with the clues found so far, and the story to read again. */
export function NotebookScreen({ go }: { go: Go }) {
  const { state, colors } = useApp();
  const [reading, setReading] = useState<{ chapter: Chapter; at: number } | null>(null);
  useEffect(() => playScene('adventure'), []);

  if (reading) {
    const scenes = chapterScenes(state, reading.chapter.district);
    const cur = scenes[reading.at];
    const last = reading.at >= scenes.length - 1;
    return (
      <Screen key={cur.scene}>
        <TopBar onBack={() => setReading(null)} backLabel="Notebook" />
        <Kicker icon="book">{reading.chapter.day}, part {reading.at + 1} of {scenes.length}</Kicker>
        <ScenePlayer
          title={sceneTitle(cur.scene, cur.place)}
          pages={scenePages(cur.scene, state)}
          place={cur.place}
          night={cur.scene.startsWith('night-')}
          doneLabel={last ? 'Back to the notebook' : 'Keep reading'}
          onDone={() => setReading(last ? null : { ...reading, at: reading.at + 1 })}
        />
      </Screen>
    );
  }

  const found = cluesFound(state);
  const chapters = CHAPTERS.filter((c) => chapterScenes(state, c.district).length);
  const later = CHAPTERS.length - chapters.length;
  return (
    <Screen>
      <TopBar onBack={() => go({ name: 'world' })} backLabel="Map" />
      <Kicker icon="book">Story Mode</Kicker>
      <Txt v="h1">Meng's notebook</Txt>
      <View style={{ alignItems: 'center' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Mascot cat="meng" mood="think" size={130} tapToMeow={false} />
      </View>
      <Txt center>Why does Chubbs want every cat in the city? Meng writes down one clue at each place.</Txt>
      <ProgressBar value={found / LOCATIONS.length} label="Clues found" />
      <Txt center bold>{found} of {LOCATIONS.length} clues</Txt>
      {chapters.length ? null : (
        <Card>
          <Txt>The pages are still empty. Start at Trisha's House, and the first clue will be here.</Txt>
          <BigButton label="Go to the map" icon="map" variant="primary" onPress={() => go({ name: 'world' })} />
        </Card>
      )}
      {chapters.map((c) => {
        const places = placesIn(c.district);
        const clues = places.filter((l) => isCleared(state, l.id));
        const n = CHAPTERS.indexOf(c) + 1;
        return (
          <Card key={c.district} style={{ gap: space.sm }}>
            <Kicker icon="clock">{c.day}</Kicker>
            <Txt v="h2">{n}. {c.title}</Txt>
            <Txt v="small" color={colors.textMuted}>{DISTRICTS[c.district]}. {clues.length} of {places.length} {places.length === 1 ? 'clue' : 'clues'}</Txt>
            {clues.map((l) => (
              <View key={l.id} accessible accessibilityLabel={`${l.name}: ${CLUES[l.id]}`} style={{ flexDirection: 'row', gap: space.sm }}>
                <Icon name="paw" size={24} color={colors.accent} />
                <View style={{ flex: 1 }}>
                  <Txt v="small" bold color={colors.accent}>{l.name}</Txt>
                  <Txt>{CLUES[l.id]}</Txt>
                </View>
              </View>
            ))}
            {clues.length ? <ListenButton text={clues.map((l) => `${l.name}. ${CLUES[l.id]}`).join(' ')} /> : null}
            <BigButton label={`Read ${c.day}`} sub="The story so far" icon="book" onPress={() => setReading({ chapter: c, at: 0 })} />
          </Card>
        );
      })}
      {chapters.length && later ? <Txt center color={colors.textMuted}>{later === 1 ? 'One more day' : `${later} more days`} to go.</Txt> : null}
      <BigButton label="Back to map" icon="map" onPress={() => go({ name: 'world' })} />
    </Screen>
  );
}
