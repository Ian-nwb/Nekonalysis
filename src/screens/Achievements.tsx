import React from 'react';
import { View } from 'react-native';
import { Icon } from '../components/Icon';
import { Card, ProgressBar, Screen, TopBar, Txt } from '../components/ui';
import { ACHIEVEMENTS, earned } from '../achievements';
import { Go } from '../nav';
import { useApp } from '../state';
import { radii, space } from '../theme';

/** Achievements: badges for milestones, earned from saved progress. Secret ones stay hidden until found. */
export function AchievementsScreen({ go }: { go: Go }) {
  const { state, colors } = useApp();
  const got = ACHIEVEMENTS.filter((a) => earned(state, a)).length;
  return (
    <Screen>
      <TopBar onBack={() => go({ name: 'home' })} />
      <Txt v="h1">Achievements</Txt>
      <Txt color={colors.textMuted}>{got} of {ACHIEVEMENTS.length} earned. Every badge comes from just showing up and learning.</Txt>
      <ProgressBar value={got / ACHIEVEMENTS.length} label="Achievements earned" />
      {ACHIEVEMENTS.map((a) => {
        const done = earned(state, a);
        const [have, need] = a.progress(state);
        const hidden = a.secret && !done;
        return (
          <Card key={a.id} tone={done ? 'hero' : 'plain'} style={{ alignItems: 'center', gap: space.sm }}>
            <View
              style={{
                width: 76,
                height: 76,
                borderRadius: radii.chip,
                backgroundColor: done ? colors.brand : colors.surfaceHi,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name={hidden ? 'help' : done ? a.icon : 'lock'} size={42} color={done ? colors.onBrand : colors.textMuted} />
            </View>
            <Txt v="h2" center>{hidden ? 'A secret achievement' : a.title}</Txt>
            <Txt center color={colors.textMuted}>{hidden ? 'Keep exploring to find it.' : a.desc}</Txt>
            {done ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Icon name="check" size={24} color={colors.accent} />
                <Txt bold color={colors.accent}>Earned</Txt>
              </View>
            ) : hidden ? null : (
              <View style={{ alignSelf: 'stretch', gap: 4 }}>
                <ProgressBar value={Math.min(1, have / need)} height={12} label={`${a.title} progress`} />
                <Txt v="small" center color={colors.textMuted}>{Math.min(have, need)} of {need}</Txt>
              </View>
            )}
          </Card>
        );
      })}
    </Screen>
  );
}
