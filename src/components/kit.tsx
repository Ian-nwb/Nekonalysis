import React, { useContext } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { buzz } from '../haptics';
import { RoomContext, useApp } from '../state';
import { edge, fade, radius, space, type } from '../theme';
import { isSticker, Sticker, StickerName } from '../art/Sticker';
import { Icon, IconName } from './Icon';
import { Card, longestWord, realScale, Txt } from './ui';
import { Mascot, Mood, pawPath, toeLines } from './Mascot';
import Svg, { Path } from 'react-native-svg';
import { currentCat } from '../cats';

// Shared building blocks for list-style screens (Me & settings, Learn, Meng's home sheets).

/** A sheet that slides up over the screen. */
export function Sheet({ visible, title, onClose, children }: { visible: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  const { colors } = useApp();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(10,5,20,0.55)', justifyContent: 'flex-end' }}>
        <SafeAreaView
          edges={['bottom']}
          style={{ backgroundColor: colors.bg, borderTopLeftRadius: colors.skin ? 40 : 28, borderTopRightRadius: colors.skin ? 40 : 28, maxHeight: '90%', borderTopWidth: colors.skin ? 3.5 : 3, borderColor: colors.skin?.heroLine ?? colors.brand }}
        >
          <View style={{ alignItems: 'center', paddingTop: 8 }}>
            <View style={{ width: 48, height: 5, borderRadius: 3, backgroundColor: colors.border }} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.md, paddingVertical: space.sm, gap: space.sm }}>
            <Txt v="h2" style={{ flexShrink: 1 }}>{title}</Txt>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel={`Close ${title}`}
              style={({ pressed }) => ({
                width: 52,
                height: 52,
                borderRadius: 26,
                backgroundColor: pressed ? colors.brand : colors.brandSoft,
                alignItems: 'center',
                justifyContent: 'center',
              })}
            >
              <Icon name="x" size={26} color={colors.accent} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={{ padding: space.md, paddingTop: 0, gap: space.sm }}>{children}</ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

/** Heading above a group of rows. */
export function GroupTitle({ children }: { children: React.ReactNode }) {
  const { colors } = useApp();
  return (
    <Txt v="h2" style={{ marginTop: space.md, marginLeft: 4 }}>
      {children}
    </Txt>
  );
}

/** A rounded card holding rows, separated by thin dividers. */
export function RowGroup({ children }: { children: React.ReactNode }) {
  const { colors } = useApp();
  const kids = React.Children.toArray(children).filter(Boolean);
  return (
    <View style={colors.skin ? { ...fade(colors.skin.card), ...edge(colors.skin.edge, 6), borderRadius: 30, borderWidth: 2.5, borderColor: colors.border, overflow: 'hidden' } : { backgroundColor: colors.surface, borderRadius: radius, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' }}>
      {kids.map((c, i) => (
        <View key={i} style={i > 0 ? { borderTopWidth: 1, borderTopColor: colors.border } : undefined}>
          {c}
        </View>
      ))}
    </View>
  );
}

function IconDot({ icon, tint }: { icon: IconName; tint?: string }) {
  const { colors } = useApp();
  if (colors.skin)
    return (
      <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: tint ?? colors.skin.chip, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={25} color={tint ? '#2A1840' : colors.accent} />
      </View>
    );
  return (
    <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: tint ?? colors.brandSoft, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={24} color={tint ? '#1B1420' : colors.accent} />
    </View>
  );
}

/** A settings row: icon, title, current value, and an arrow. Opens a sheet or runs an action. */
export function NavRow({ icon, title, value, onPress, danger, tint }: { icon: IconName; title: string; value?: string; onPress: () => void; danger?: boolean; tint?: string }) {
  const { colors } = useApp();
  const fit = useContext(RoomContext) - 140;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={value ? `${title}: ${value}` : title}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.md, minHeight: 72, backgroundColor: pressed ? colors.surfaceHi : 'transparent' })}
    >
      <IconDot icon={icon} tint={tint} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt bold color={danger ? colors.bad : colors.text} fit={fit}>{title}</Txt>
        {value ? (
          <Txt v="small" color={colors.textMuted} fit={fit}>
            {value}
          </Txt>
        ) : null}
      </View>
      <Icon name="next" size={24} color={colors.textMuted} />
    </Pressable>
  );
}

/** An on/off switch, placed right next to its label (with "On"/"Off" written on it, not just a color). */
export function ToggleRow({ title, sub, value, onChange }: { title: string; sub?: string; value: boolean; onChange: (v: boolean) => void }) {
  const { colors } = useApp();
  const fit = useContext(RoomContext) - 132;
  return (
    <Pressable
      onPress={() => {
        buzz('light');
        onChange(!value);
      }}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={sub ? `${title}. ${sub}` : title}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.md, minHeight: 72, backgroundColor: pressed ? colors.surfaceHi : 'transparent' })}
    >
      <View
        style={{
          width: 76,
          height: 42,
          borderRadius: 21,
          backgroundColor: value ? colors.brand : colors.skin?.track ?? colors.surfaceHi,
          borderWidth: 2,
          borderColor: value ? colors.brand : colors.border,
          justifyContent: 'center',
          paddingHorizontal: 4,
        }}
      >
        <View style={{ flexDirection: value ? 'row' : 'row-reverse', alignItems: 'center', justifyContent: 'space-between' }}>
          <Txt v="small" bold color={value ? colors.onBrand : colors.textMuted} style={{ paddingHorizontal: 6 }}>
            {value ? 'On' : 'Off'}
          </Txt>
          <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: value ? colors.onBrand : colors.textMuted }} />
        </View>
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt bold fit={fit}>{title}</Txt>
        {sub ? (
          <Txt v="small" color={colors.textMuted} fit={fit}>
            {sub}
          </Txt>
        ) : null}
      </View>
    </Pressable>
  );
}

/** A colorful tile for hub screens (two per row, wraps at large text). */
/** `wide`: takes the whole row, for titles with a long word that would break in half a row. */
export function Tile({ icon, title, sub, tint, onPress, wide, art }: { icon: IconName; title: string; sub?: string; tint: string; onPress: () => void; wide?: boolean; /** the small picture in the drawn looks, when it isn't named like the icon */ art?: StickerName }) {
  const { colors, state } = useApp();
  const skin = colors.skin;
  // one tile per row when the words are too big for half a row, so they never break in the middle
  const room = useContext(RoomContext);
  const half = (room - space.sm) / 2 - 41;
  const big = realScale(state.settings.textScale);
  const full = wide || big > 1.4 || Math.max(longestWord(title) * type.body, longestWord(sub ?? '') * type.small) * big > half;
  const basis = full ? '100%' : 150;
  const fit = full ? room - 44 : half;
  if (skin) {
    const pic = art ?? (isSticker(icon) ? icon : null);
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={sub ? `${title}. ${sub}` : title}
        style={({ pressed }) => ({
          flexGrow: 1,
          flexBasis: basis,
          minHeight: 130,
          borderRadius: 30,
          padding: 16,
          gap: 6,
          borderWidth: 2.5,
          borderColor: colors.border,
          ...fade(skin.card),
          boxShadow: `0px ${pressed ? 2 : 6}px 0px 0px ${skin.edge}`,
          transform: [{ translateY: pressed ? 4 : 0 }],
          marginBottom: 5,
        })}
      >
        {pic ? <Sticker name={pic} size={50} face={skin.look === 'normal'} /> : <IconDot icon={icon} tint={tint} />}
        <Txt bold fit={fit}>{title}</Txt>
        {sub ? (
          <Txt v="small" color={colors.textMuted} fit={fit}>
            {sub}
          </Txt>
        ) : null}
      </Pressable>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={sub ? `${title}. ${sub}` : title}
      style={({ pressed }) => ({
        flexGrow: 1,
        flexBasis: basis,
        minHeight: 130,
        borderRadius: radius,
        padding: space.md,
        gap: space.sm,
        backgroundColor: pressed ? colors.surfaceHi : colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.16,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
      })}
    >
      <IconDot icon={icon} tint={tint} />
      <Txt bold fit={fit}>{title}</Txt>
      {sub ? (
        <Txt v="small" color={colors.textMuted} fit={fit}>
          {sub}
        </Txt>
      ) : null}
    </Pressable>
  );
}

/** Pastel tints for icons and tiles (dark icons on top keep strong contrast). */
export const TINTS = { lavender: '#E5A2F2', peach: '#F7C08A', mint: '#A6E8BC', sky: '#A9D3FF', pink: '#F5B3C8', butter: '#F6E08F' };

/**
 * The hero card with your cat peeking over its top edge, paws resting on it.
 * Used once (Today's dose) so it stays special.
 */
export function PeekCard({ mood = 'happy', size = 150, children, bubble }: { mood?: Mood; size?: number; children: React.ReactNode; /** what she says (drawn looks only) */ bubble?: React.ReactNode }) {
  const { state, colors } = useApp();
  const look = currentCat(state).look;
  if (colors.skin) return <PerchCard mood={mood} bubble={bubble}>{children}</PerchCard>;
  // Her two front paws rest on the card's top edge, toes hanging over it.
  const paw = size * (look.fluff ? 0.24 : 0.21);
  return (
    <View>
      <View pointerEvents="box-none" style={{ alignItems: 'center', height: size * 0.76, overflow: 'hidden' }}>
        <Mascot mood={mood} size={size} paws={false} />
      </View>
      <Card tone="hero" style={{ marginTop: -size * 0.06 }}>
        <View
          pointerEvents="none"
          importantForAccessibility="no-hide-descendants"
          style={{ position: 'absolute', top: -paw * 0.42, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: size * 0.18 }}
        >
          {[0, 1].map((i) => (
            <Svg key={i} width={paw} height={paw * 0.66} viewBox="-2 -2 34 22">
              <Path d={pawPath(15, 0)} fill={look.feet} stroke={look.line} strokeWidth={2.6} strokeLinejoin="round" />
              <Path d={toeLines(15, 0)} stroke={look.line} strokeWidth={1.8} strokeLinecap="round" />
            </Svg>
          ))}
        </View>
        {children}
      </Card>
    </View>
  );
}

/** Normal and Realistic: the whole cat lies on the card, her front paws and her tail hanging over the edge. */
function PerchCard({ mood, children, bubble }: { mood: Mood; children: React.ReactNode; bubble?: React.ReactNode }) {
  const size = 290; // about as wide as the card
  const k = size / 250;
  const above = 154 * k; // from the top of her ears to the card
  const { state } = useApp();
  // the end of a scarf hangs down over the card, so the words start a little lower
  const scarf = state.pet.wear?.[currentCat(state).id];
  const hangs = scarf === 'scarf' || scarf === 'tie' || scarf === 'bandana';
  return (
    <View style={{ paddingTop: above }}>
      <Card tone="hero" style={{ paddingTop: hangs ? 66 : 46 }}>
        {children}
      </Card>
      {/* the pose stands on y = 150, with 10 units of air under it */}
      <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, top: above - size + 14 * k, alignItems: 'center' }}>
        <Mascot mood={mood === 'wave' ? 'happy' : mood} pose="perch" size={size} />
      </View>
      {/* beside her head, above her back */}
      {bubble ? <View style={{ position: 'absolute', left: '57%', right: -6, top: above - 154 }}>{bubble}</View> : null}
    </View>
  );
}
