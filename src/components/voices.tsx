import type { Voice } from 'expo-speech';
import React, { useEffect, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import type { CatId } from '../cats';
import { useApp, withName } from '../state';
import { fade, space } from '../theme';
import { accentOf, CAT_VOICES, needsInternet, setVoiceSetting, speak, stopSpeaking, voicesByKind } from '../voice';
import { Icon } from './Icon';
import { Sheet } from './kit';
import { Mascot } from './Mascot';
import { BigButton, Kicker, Txt } from './ui';

// Picking a voice: the cats' voices first, then everything the phone has. The same list opens from Me and from the
// small button on top of the floating Listen button.

const HELLO: Record<string, string> = {
  'cat:meng': 'Hi! I am Meng. Shall we look at some data?',
  'cat:tori': 'Hello, I am Tori. We can take this slowly.',
  'cat:lily': 'I am Lily! Quick, open the next lesson!',
  'cat:bella': 'Good day. I am Bella. Do sit up straight.',
  'cat:marble': 'Marble here. Wake me when the query is done.',
  'cat:motmot': 'Hey, I am Motmot. No rush. We have time.',
  'cat:siopao': 'I am Siopao. First data. Then dinner.',
  'cat:dost': 'I am Dost. Let us check the question first.',
  'cat:renji': 'Renji here. Numbers do not lie.',
  'cat:daro': 'Daro! Bet you can solve this one before me.',
};

export function VoiceList() {
  const { state, setState, colors } = useApp();
  const [groups, setGroups] = useState<{ female: Voice[]; male: Voice[]; other: Voice[] } | null>(null);
  useEffect(() => {
    voicesByKind().then(setGroups);
  }, []);
  const cur = state.settings.voiceId;
  const pick = (id: string) => {
    setState((s) => ({ ...s, settings: { ...s.settings, voiceId: id } }));
    setVoiceSetting(id);
    speak(HELLO[id] ?? `${withName('Hi', state.settings.name)}! Ready to learn some data today?`, { rate: state.settings.speechRate });
  };
  const option = (id: string, label: string, sub: string) => (
    <BigButton key={id} label={label} sub={sub} icon={cur === id ? 'check' : 'speaker'} state={cur === id ? 'selected' : 'normal'} onPress={() => pick(id)} />
  );
  const list = (title: string, word: string, vs: Voice[]) =>
    vs.length ? (
      <>
        <Kicker icon="speaker">{title}</Kicker>
        {vs.slice(0, 12).map((v, i) => option(v.identifier, `${word} ${i + 1}`, `${accentOf(v)} accent${needsInternet(v) ? ', needs internet' : ''}`))}
      </>
    ) : null;
  return (
    <View style={{ gap: space.sm }}>
      <Txt v="small" color={colors.textMuted}>Tap a voice to hear it.</Txt>
      <Kicker icon="sparkle">Cat voices</Kicker>
      <View accessibilityRole="radiogroup" style={{ gap: space.sm }}>
        {CAT_VOICES.map((v) => {
          const on = cur === v.id;
          return (
            <Pressable
              key={v.id}
              onPress={() => pick(v.id)}
              accessibilityRole="radio"
              accessibilityState={{ checked: on, selected: on }}
              accessibilityLabel={`${v.name}. ${v.sub}. ${v.kind === 'female' ? 'Female' : 'Male'} voice`}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: space.sm,
                minHeight: 72,
                paddingVertical: 8,
                paddingHorizontal: 12,
                borderRadius: 22,
                borderWidth: on ? 4 : 2.5,
                borderColor: on ? colors.accent : colors.border,
                opacity: pressed ? 0.8 : 1,
                ...(colors.skin ? fade(colors.skin.card) : { backgroundColor: colors.surface }),
              })}
            >
              <Mascot cat={v.cat as CatId} size={56} face tapToMeow={false} wear={null} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Txt bold>{v.name}</Txt>
                <Txt v="small" color={colors.textMuted}>{v.sub}</Txt>
              </View>
              <Icon name={on ? 'check' : 'speaker'} size={26} color={on ? colors.good : colors.accent} />
            </Pressable>
          );
        })}
      </View>
      <Txt v="small" color={colors.textMuted}>The cats borrow your phone's own voices and change the tone and the pace. On a phone with only a few voices, some cats sound alike.</Txt>
      <Kicker icon="sparkle">Automatic</Kicker>
      {option('auto', 'Male voice', 'The best male voice on this phone')}
      {option('auto-female', 'Female voice', 'The best female voice on this phone')}
      {groups ? (
        <>
          {list('Female voices on this phone', 'Female voice', groups.female)}
          {list('Male voices on this phone', 'Male voice', groups.male)}
          {list('More voices on this phone', 'Voice', groups.other)}
        </>
      ) : (
        <Txt v="small" color={colors.textMuted}>Loading voices…</Txt>
      )}
      <Txt v="small" color={colors.textMuted}>Want more? Download extra English voices in your phone's text-to-speech settings, then come back here.</Txt>
      <BigButton label="Open text-to-speech settings" icon="gear" onPress={() => Linking.sendIntent('com.android.settings.TTS_SETTINGS').catch(() => Linking.openSettings())} />
    </View>
  );
}

export function VoiceSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <Sheet
      visible={visible}
      title="Pick a voice"
      onClose={() => {
        stopSpeaking();
        onClose();
      }}
    >
      {visible ? <VoiceList /> : null}
    </Sheet>
  );
}
