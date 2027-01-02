import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { buzz } from '../haptics';
import { useReducedMotion } from '../motion';
import { currentCat } from '../cats';
import { useApp } from '../state';
import { fonts, Skin } from '../theme';
import { Icon, IconName } from './Icon';
import { phoneScale, realScale, wordWidth } from './ui';

export type Tab = 'home' | 'path' | 'library' | 'meng' | 'settings';
const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'path', label: 'Path', icon: 'map' },
  { id: 'library', label: 'Learn', icon: 'book' },
  { id: 'meng', label: 'Meng', icon: 'paw' },
  { id: 'settings', label: 'Me', icon: 'user' },
];

export function TabBar({ active, onTab }: { active: Tab; onTab: (t: Tab) => void }) {
  const { colors, state } = useApp();
  const catName = currentCat(state).name;
  const insets = useSafeAreaInsets();
  const assist = !!state.settings.visionAssist;
  const scale = Math.min(realScale(state.settings.textScale), assist ? 1.6 : 1.2);
  const room = useWindowDimensions().width / TABS.length - 18;
  // Vision assisted mode: as big as her text size asks for, or as big as the word fits into its tab
  const words = (label: string) => (assist ? Math.max(15, Math.min(16 * scale, room / wordWidth(label))) : Math.round(15 * scale)) / phoneScale();
  const skin = colors.skin;
  const tall = 74 + Math.round((scale - 1) * 45); // bigger words need a taller tab
  if (skin)
    return (
      <View
        accessibilityRole="tablist"
        style={{ flexDirection: 'row', backgroundColor: skin.tab, borderTopWidth: 2, borderTopColor: skin.tabLine, paddingBottom: Math.max(insets.bottom, 6), paddingHorizontal: 4 }}
      >
        {TABS.map((t) => {
          const on = t.id === active;
          const label = t.id === 'meng' ? catName : t.label;
          return (
            <Pressable
              key={t.id}
              onPress={() => {
                buzz('light');
                onTab(t.id);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={label}
              style={{ flex: 1, minHeight: tall, alignItems: 'center', justifyContent: 'center', gap: 1, paddingTop: on && skin.tabEar ? 12 : 4 }}
            >
              {on ? <TabShape skin={skin} h={tall - 3} /> : null}
              <TabIcon on={on}>
                <Icon name={t.id === 'path' ? 'route' : t.icon} size={Math.round(27 * Math.min(scale, 1.3))} color={on ? colors.onBrand : colors.textMuted} />
              </TabIcon>
              <Text numberOfLines={1} style={{ fontSize: words(label), fontFamily: fonts.bold, color: on ? colors.onBrand : colors.textMuted }}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    );
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        backgroundColor: colors.surface,
        borderTopWidth: 2,
        borderTopColor: colors.border,
        paddingBottom: Math.max(insets.bottom, 8),
        paddingTop: 8,
        paddingHorizontal: 4,
        gap: 4,
      }}
    >
      {TABS.map((t) => {
        const on = t.id === active;
        return (
          <Pressable
            key={t.id}
            onPress={() => {
              buzz('light');
              onTab(t.id);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={t.id === 'meng' ? catName : t.label}
            style={{
              flex: 1,
              minHeight: 64,
              borderRadius: 18,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: on ? colors.brandSoft : 'transparent',
              borderWidth: on ? 2 : 0,
              borderColor: colors.brand,
              gap: 2,
            }}
          >
            <TabIcon on={on}>
              <Icon name={t.icon} size={Math.round(28 * Math.min(scale, 1.3))} color={on ? colors.accent : colors.textMuted} />
            </TabIcon>
            <Text style={{ fontSize: words(t.id === 'meng' ? catName : t.label), fontFamily: on ? fonts.bold : fonts.body, color: on ? colors.accent : colors.textMuted }}>
              {t.id === 'meng' ? catName : t.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** The picture of the tab she picks jumps up. */
function TabIcon({ on, children }: { on: boolean; children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!on || reduced) return;
    v.setValue(0);
    Animated.spring(v, { toValue: 1, speed: 9, bounciness: 18, useNativeDriver: true }).start();
  }, [on, reduced, v]);
  return (
    <Animated.View style={{ transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] }}>
      {children}
    </Animated.View>
  );
}

/** The tab she is on: a cat's head in Normal, a soft pill in Realistic. */
function TabShape({ skin, h }: { skin: Skin; h: number }) {
  return (
    <Svg width={76} height={h} viewBox="0 0 80 74" preserveAspectRatio="none" style={{ position: 'absolute', top: skin.tabEar ? -1 : 2, alignSelf: 'center' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Defs>
        <LinearGradient id="tab" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={skin.tabOn[0]} />
          <Stop offset="1" stopColor={skin.tabOn[1]} />
        </LinearGradient>
      </Defs>
      {skin.tabEar ? (
        <>
          <Path d="M11 24 L12 7 Q12.5 1 18 4 L34 13 H46 L62 4 Q67.5 1 68 7 L69 24 Q75 30 75 40 V52 Q75 71 56 71 H24 Q5 71 5 52 V40 Q5 30 11 24Z" fill="url(#tab)" />
          <Path d="M18 18L19 10L27 15zM62 18L61 10L53 15z" fill={skin.tabEar} />
        </>
      ) : (
        <Path d="M27 5 H53 Q75 5 75 27 V47 Q75 69 53 69 H27 Q5 69 5 47 V27 Q5 5 27 5Z" fill="url(#tab)" />
      )}
    </Svg>
  );
}
