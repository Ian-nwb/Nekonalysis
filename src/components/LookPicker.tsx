import React, { useContext } from 'react';
import { Pressable, View } from 'react-native';
import { currentCat } from '../cats';
import { playSfx } from '../sfx';
import { InLook, RoomContext, useApp } from '../state';
import { fade, fonts, Graphics, space } from '../theme';
import { Icon } from './Icon';
import { Mascot } from './Mascot';
import { useDark } from './room/Frame';
import { RoomArt } from './room/RoomParts';
import { realScale, Txt } from './ui';

// The looks of the app, each shown as a picture of itself. Tapping one changes the whole app right away.

export const LOOKS: { id: Graphics; name: string; sub: string }[] = [
  { id: 'normal', name: 'Normal', sub: 'Soft, cute and colorful' },
  { id: 'realistic', name: 'Realistic', sub: 'Slimmer cats, more light and detail' },
  { id: 'mochi', name: 'Mochi', sub: 'A new cat model: round, squishy and wobbly' },
  { id: 'pixel', name: 'Pixel', sub: 'Little game cats made of squares' },
  { id: 'origami', name: 'Origami', sub: 'Cats folded from paper' },
  { id: 'storybook', name: 'Storybook', sub: 'Inked cats with crayon fur, on warm paper' },
  { id: 'classic', name: 'Classic', sub: 'The look you know' },
];
export const lookName = (g: Graphics) => LOOKS.find((l) => l.id === g)?.name ?? 'Normal';
const DECOR = { wall: 'plum', rug: 'paw', corner: 'plant', lights: 'stars' };

export function LookPicker() {
  const { state, setState, colors } = useApp();
  const now = state.settings.graphics;
  const skin = colors.skin;
  const big = realScale(state.settings.textScale) > 1.2; // the picture goes above the words
  const room = useContext(RoomContext);
  return (
    <View style={{ gap: 12 }} accessibilityRole="radiogroup">
      {LOOKS.map((l) => {
        const on = now === l.id;
        return (
          <Pressable
            key={l.id}
            onPress={() => {
              playSfx('tap');
              setState((s) => ({ ...s, settings: { ...s.settings, graphics: l.id } }));
            }}
            accessibilityRole="radio"
            accessibilityState={{ checked: on, selected: on }}
            accessibilityLabel={`${l.name}. ${l.sub}`}
            style={({ pressed }) => ({
              flexDirection: big ? 'column' : 'row',
              alignItems: 'stretch',
              overflow: 'hidden',
              borderRadius: skin ? 30 : 22,
              borderWidth: on ? 5 : 2.5,
              borderColor: on ? colors.accent : colors.border,
              opacity: pressed ? 0.85 : 1,
              ...(skin ? fade(skin.card) : { backgroundColor: colors.surface }),
            })}
          >
            <InLook look={l.id}>
              <Preview wide={big} />
            </InLook>
            <View style={{ flex: big ? undefined : 1, minWidth: 0, justifyContent: 'center', gap: 4, padding: space.md }}>
              <Txt v="h2" fit={room - (big ? 48 : 204)} style={{ fontFamily: fonts.heading }}>{l.name}</Txt>
              <Txt v="small" color={colors.textMuted}>{l.sub}</Txt>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 26 }}>
                {on ? <Icon name="check" size={22} color={colors.good} /> : null}
                {on ? <Txt v="small" bold color={colors.good}>In use</Txt> : null}
              </View>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Her cat in the living room, in the look around it. */
function Preview({ wide }: { wide: boolean }) {
  const { state, colors } = useApp();
  const dark = useDark();
  const [w, h] = wide ? [320, 190] : [156, 146];
  const size = colors.skin ? 130 : 114;
  // the drawn rooms are tall, so show the part around the window and the rug
  return (
    <View style={{ width: wide ? '100%' : w, height: h, overflow: 'hidden', alignItems: 'center' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={{ position: 'absolute', bottom: 0, width: w * 1.3, height: h * 1.3 }}>
        <RoomArt room="living" w={w * 1.3} h={h * 1.3} time="day" dark={dark} lightsOff={false} decor={DECOR} flowers={0} />
      </View>
      <View style={{ position: 'absolute', bottom: colors.skin ? 2 : 6 }}>
        <Mascot cat={currentCat(state).id} mood="happy" size={size} tapToMeow={false} />
      </View>
    </View>
  );
}
