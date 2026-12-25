import React from 'react';
import { View } from 'react-native';
import { currentCat } from '../cats';
import { LookPicker, lookName } from '../components/LookPicker';
import { Mascot } from '../components/Mascot';
import { BigButton, ListenButton, Screen, Txt } from '../components/ui';
import { useApp } from '../state';

const TEXT = 'Nekonalysis has a new look. Pick the one you like: Normal, Realistic, or Classic. You can switch any time in Me, under Graphics. Your cats and your progress stay the same.';

/** Once after the update: which look would she like? */
export function LookScreen({ onDone }: { onDone: () => void }) {
  const { state, colors } = useApp();
  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: 2 }}>
        <Mascot cat={currentCat(state).id} mood="cheer" size={108} />
        <Txt v="h1" center>A new look!</Txt>
        <Txt center>Pick the one you like. You can switch any time in Me, under Graphics.</Txt>
        <Txt v="small" center color={colors.textMuted}>Your cats and your progress stay the same.</Txt>
      </View>
      <LookPicker />
      <BigButton label={`Go with ${lookName(state.settings.graphics)}`} icon="check" variant="primary" onPress={onDone} />
      <ListenButton text={TEXT} />
    </Screen>
  );
}
