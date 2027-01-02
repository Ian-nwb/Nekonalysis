import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, ImageSourcePropType, PanResponder, PixelRatio, Pressable, ScrollView, ScrollViewInstance, StyleProp, Text, TextStyle, useWindowDimensions, View, ViewStyle } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';
import { Example } from '../content/types';
import { appearStyle, popStyle, slideInStyle, useAnswerMotion, useAppear, useReducedMotion } from '../motion';
import type { CatId } from '../cats';
import { RoomContext, useApp } from '../state';
import { edge, fade, fonts, maxWidth, radius, space, type, radii } from '../theme';
import { buzz } from '../haptics';
import { playSfx } from '../sfx';
import { catVoice, isSpeaking, onSpeakingChange, speak, stopSpeaking, voiceName } from '../voice';
import { Icon, IconName, isIconName } from './Icon';
import { Cascade, Drift, NoCascade, useEnter, useLoop, Wiggle } from './anim';
import { Mascot } from './Mascot';
import { VoiceSheet } from './voices';

// ---------- Text ----------
/** The phone has its own font size setting, and it makes every text bigger on top of ours. */
export const phoneScale = () => PixelRatio.getFontScale() || 1;
/** How much bigger the words really are than the app was drawn: for layouts that have to make room. */
export const realScale = (textScale: number) => textScale * phoneScale();

/** The width of a page without its edges. */
export const usePageRoom = () => Math.min(useWindowDimensions().width - 40, maxWidth);

// How wide the letters a-z and A-Z are, in hundredths of the font size (the wider of our two bold fonts).
const SMALL = [56, 61, 52, 61, 57, 38, 61, 59, 32, 27, 57, 33, 89, 59, 59, 61, 61, 41, 53, 40, 59, 53, 86, 56, 53, 52];
const TALL = [75, 69, 68, 77, 60, 57, 74, 78, 46, 56, 69, 57, 88, 75, 80, 66, 80, 70, 64, 63, 74, 73, 112, 70, 69, 62];
/** How wide a word is, in font sizes. */
export function wordWidth(word: string) {
  let n = 0;
  for (const ch of word) {
    const c = ch.charCodeAt(0);
    n += c >= 97 && c <= 122 ? SMALL[c - 97] : c >= 65 && c <= 90 ? TALL[c - 65] : ch === "'" || ch === '’' ? 28 : 63;
  }
  return n / 100;
}
/** The longest real word in a text, in font sizes (code may break anywhere, so it doesn't count). */
export function longestWord(text: string) {
  let most = 0;
  for (const w of text.split(/[\s\-–—/]+/)) {
    const word = w.replace(/^[^A-Za-zÀ-ÿ]+|[^A-Za-zÀ-ÿ]+$/g, '');
    if (word.length < 5 || !/^[A-Za-zÀ-ÿ'’]+$/.test(word)) continue;
    most = Math.max(most, wordWidth(word) + 0.32 * (w.length - word.length)); // and the dots and commas on it
  }
  return most;
}
const plain = (c: React.ReactNode): string => (typeof c === 'string' || typeof c === 'number' ? String(c) : Array.isArray(c) ? c.map(plain).join('') : '');

type Variant = keyof typeof type;
export function Txt({
  v = 'body',
  color,
  bold,
  center,
  cap,
  fit,
  style,
  children,
}: {
  v?: Variant;
  color?: string;
  bold?: boolean;
  center?: boolean;
  /** the most the text size setting may grow this text: for labels in places that can't grow with it */
  cap?: number;
  /** the space for one line, in points: big text gets a little smaller before a word would break in the middle */
  fit?: number;
  style?: StyleProp<TextStyle>;
  children: React.ReactNode;
}) {
  const { colors, state } = useApp();
  const page = useContext(RoomContext);
  const heading = v === 'h1' || v === 'h2';
  const phone = phoneScale();
  let size = type[v] * Math.min(state.settings.textScale, (cap ?? 9) / phone);
  const line = fit ?? (heading ? page : 0);
  if (line > 0 && size > type[v]) {
    const wide = longestWord(plain(children)) * size * phone;
    if (wide > line) size = Math.max(type[v], (size * line) / wide);
  }
  return (
    <Text
      style={[
        {
          color: color ?? colors.text,
          fontSize: size,
          lineHeight: Math.round(size * (heading ? 1.25 : 1.4)),
          fontFamily: heading ? fonts.heading : bold ? fonts.bold : fonts.body,
          textAlign: center ? 'center' : 'left',
        },
        style,
      ]}
      accessibilityRole={heading ? 'header' : undefined}
    >
      {children}
    </Text>
  );
}

// ---------- Screen: one centered column, gentle entrance ----------
/** True when the bottom tab bar is showing (it handles the bottom safe area itself). */
export const TabsContext = createContext(false);

const ScrollCtx = createContext<{ scrollToEnd: () => void; scrollToTop: () => void } | null>(null);
export const useScreenScroll = () => useContext(ScrollCtx);

export function Screen({
  children,
  scrollRef,
  contentRef,
  scrollEnabled = true,
  backdrop,
  overlay,
}: {
  children: React.ReactNode;
  /** a picture behind the top of the page, all the way up under the clock (Normal and Realistic) */
  backdrop?: React.ReactNode;
  scrollEnabled?: boolean;
  /** laid over the whole page; it never takes a tap */
  overlay?: React.ReactNode;
  scrollRef?: React.RefObject<ScrollViewInstance | null>;
  contentRef?: React.RefObject<React.ComponentRef<typeof View> | null>;
}) {
  const { colors, state } = useApp();
  const tabs = useContext(TabsContext);
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const v = useAppear(240);
  const innerRef = useRef<ScrollViewInstance | null>(null);
  const scrollApi = React.useMemo(
    () => ({
      scrollToEnd: () => innerRef.current?.scrollToEnd({ animated: !reduced }),
      scrollToTop: () => innerRef.current?.scrollTo({ y: 0, animated: false }),
    }),
    [reduced],
  );
  // Every Listen button on the page registers its text here, so one floating button can read the page.
  const reg = useRef(new Map<string, string>());
  const [, bump] = useState(0);
  const listen = useRef({
    add: (id: string, text: string) => {
      if (reg.current.get(id) === text) return;
      reg.current.set(id, text);
      bump((n) => n + 1);
    },
    remove: (id: string) => {
      if (reg.current.delete(id)) bump((n) => n + 1);
    },
  }).current;
  const texts = Array.from(new Set(reg.current.values()));
  const reads = (state.settings.floatingListen ?? true) && texts.length > 0;
  const assist = !!state.settings.visionAssist;
  const floating = reads && !assist;
  const room = usePageRoom();
  return (
    <ScrollCtx.Provider value={scrollApi}>
      <ListenCtx.Provider value={listen}>
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={[...(backdrop ? [] : ['top' as const]), ...(tabs ? [] : ['bottom' as const])]}>
          {tabs ? <Drift color={colors.accent} edges={assist} /> : null}
          <ScrollView
            ref={(el) => {
              innerRef.current = el;
              if (scrollRef && 'current' in scrollRef) {
                (scrollRef as { current: ScrollViewInstance | null }).current = el;
              }
            }}
            scrollEnabled={scrollEnabled}
            contentContainerStyle={{ padding: 20, paddingTop: 20 + (backdrop ? insets.top : 0), paddingBottom: floating ? 96 : 56, alignItems: 'center' }}
            keyboardShouldPersistTaps="handled"
          >
            {backdrop ? (
              <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0 }}>
                {backdrop}
              </View>
            ) : null}
            <Animated.View ref={contentRef} style={[{ width: '100%', maxWidth, gap: space.md }, appearStyle(v)]}>
              <Cascade>
                <RoomContext.Provider value={room}>{children}</RoomContext.Provider>
              </Cascade>
            </Animated.View>
          </ScrollView>
          {overlay}
          {floating ? <FloatingListen text={texts.join('. ')} /> : reads ? <ListenBar text={texts.join('. ')} /> : null}
        </SafeAreaView>
      </ListenCtx.Provider>
    </ScrollCtx.Provider>
  );
}

const ListenCtx = createContext<{ add: (id: string, text: string) => void; remove: (id: string) => void } | null>(null);

/** true while anything is being read aloud (shared by every Listen button). */
export function useSpeaking() {
  const [on, setOn] = useState(isSpeaking());
  useEffect(() => onSpeakingChange(setOn), []);
  return on;
}

/** Vision assisted mode: the same button in a bar of its own under the page, where it never covers a word. */
function ListenBar({ text }: { text: string }) {
  const { colors, state } = useApp();
  const speaking = useSpeaking();
  const [voices, setVoices] = useState(false);
  const skin = colors.skin;
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'center', borderTopWidth: 2, borderTopColor: skin ? skin.tabLine : colors.border, backgroundColor: skin ? skin.tab : colors.surface, paddingHorizontal: 20, paddingVertical: 7 }}>
      <View style={{ width: '100%', maxWidth, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Pressable
          onPress={() => {
            stopSpeaking();
            setVoices(true);
          }}
          accessibilityRole="button"
          accessibilityLabel={`Change the voice. Now ${voiceName(state.settings.voiceId)}`}
          style={({ pressed }) => ({ width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: pressed ? colors.brandSoft : colors.surface, borderWidth: 3, borderColor: colors.brand })}
        >
          <Mascot cat={(catVoice(state.settings.voiceId)?.cat ?? 'meng') as CatId} size={42} face tapToMeow={false} wear={null} />
        </Pressable>
        <Pressable
          onPress={() => (speaking ? stopSpeaking() : speak(text, { rate: state.settings.speechRate }))}
          accessibilityRole="button"
          accessibilityLabel={speaking ? 'Stop reading' : 'Listen to this page'}
          style={({ pressed }) => ({ flex: 1, minHeight: 56, borderRadius: 28, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: pressed ? 0.8 : 1, borderWidth: 3, borderColor: colors.brand, ...(speaking ? { backgroundColor: colors.surface } : skin ? fade(skin.button) : { backgroundColor: colors.brand }) })}
        >
          <Icon name={speaking ? 'stop' : 'speaker'} size={28} color={speaking ? colors.accent : colors.onBrand} />
          <Txt bold cap={1.5} color={speaking ? colors.text : colors.onBrand}>{speaking ? 'Stop' : 'Read page'}</Txt>
        </Pressable>
      </View>
      <VoiceSheet visible={voices} onClose={() => setVoices(false)} />
    </View>
  );
}

/**
 * Round Listen button that floats on top of the page and reads the whole page.
 * Tap to listen or stop; drag it anywhere and it snaps to the nearest side.
 * The little cat on top of it changes the voice (so does a long press).
 * Its spot is saved, and it always stays above the phone's navigation buttons.
 */
const FAB = 68;
/** the little cat on top of it: opens the voices */
const VOICE = 50;
const FAB_MARGIN = 14;
function FloatingListen({ text }: { text: string }) {
  const { colors, state, setState } = useApp();
  const speaking = useSpeaking();
  const insets = useSafeAreaInsets();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [voices, setVoices] = useState(false);
  const hold = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pos = useRef(new Animated.ValueXY({ x: -999, y: -999 })).current;
  const saved = state.settings.listenPos ?? { side: 'right' as const, y: 0.72 };
  const live = useRef({ box, saved, speaking, text, insets, rate: state.settings.speechRate });
  live.current = { box, saved, speaking, text, insets, rate: state.settings.speechRate };

  const limits = (b = live.current.box) => {
    const top = live.current.insets.top + FAB_MARGIN + VOICE;
    const bottom = b.h - live.current.insets.bottom - FAB - FAB_MARGIN;
    return { top, bottom: Math.max(top, bottom), left: FAB_MARGIN, right: b.w - FAB - FAB_MARGIN };
  };
  const place = (side: 'left' | 'right', frac: number, b = live.current.box) => {
    const L = limits(b);
    return { x: side === 'left' ? L.left : L.right, y: Math.min(L.bottom, Math.max(L.top, frac * b.h)) };
  };
  useEffect(() => {
    if (box.w) pos.setValue(place(saved.side, saved.y, box));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [box.w, box.h, saved.side, saved.y]);

  const toggle = () => {
    const c = live.current;
    if (c.speaking) stopSpeaking();
    else speak(c.text, { rate: c.rate });
  };
  const drag = useRef({ x: 0, y: 0, moved: false });
  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        pos.stopAnimation((v) => (drag.current = { x: v.x, y: v.y, moved: false }));
        if (hold.current) clearTimeout(hold.current);
        hold.current = setTimeout(() => {
          hold.current = null;
          if (!drag.current.moved) setVoices(true);
        }, 550);
      },
      onPanResponderTerminate: () => {
        if (hold.current) clearTimeout(hold.current);
        hold.current = null;
      },
      onPanResponderMove: (_e, g) => {
        if (Math.abs(g.dx) + Math.abs(g.dy) > 8) drag.current.moved = true;
        if (!drag.current.moved) return;
        const L = limits();
        pos.setValue({
          x: Math.min(L.right, Math.max(L.left, drag.current.x + g.dx)),
          y: Math.min(L.bottom, Math.max(L.top, drag.current.y + g.dy)),
        });
      },
      onPanResponderRelease: (_e, g) => {
        const held = !hold.current;
        if (hold.current) clearTimeout(hold.current);
        hold.current = null;
        if (!drag.current.moved) {
          if (!held) toggle();
          return;
        }
        const b = live.current.box;
        const L = limits();
        const x = drag.current.x + g.dx + FAB / 2;
        const y = Math.min(L.bottom, Math.max(L.top, drag.current.y + g.dy));
        const side: 'left' | 'right' = x < b.w / 2 ? 'left' : 'right';
        const frac = b.h ? y / b.h : 0.72;
        Animated.spring(pos, { toValue: place(side, frac), useNativeDriver: false, speed: 18, bounciness: 6 }).start();
        setState((s) => ({ ...s, settings: { ...s.settings, listenPos: { side, y: frac } } }));
      },
    }),
  ).current;

  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
      onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      {box.w ? (
        <Animated.View
          {...responder.panHandlers}
          accessible
          accessibilityRole="button"
          accessibilityLabel={speaking ? 'Stop reading' : 'Listen to this page'}
          accessibilityHint="Drag to move it"
          onAccessibilityTap={toggle}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: FAB,
            height: FAB,
            borderRadius: FAB / 2,
            alignItems: 'center',
            justifyContent: 'center',
            ...(colors.skin && !speaking ? fade(colors.skin.button) : { backgroundColor: speaking ? colors.surface : colors.brand }),
            borderWidth: 3,
            borderColor: speaking ? colors.brand : colors.bg,
            elevation: 6,
            shadowColor: '#000',
            shadowOpacity: 0.35,
            shadowRadius: 10,
            shadowOffset: { width: 0, height: 4 },
            transform: pos.getTranslateTransform(),
          }}
        >
          <Icon name={speaking ? 'stop' : 'speaker'} size={32} color={speaking ? colors.accent : colors.onBrand} />
        </Animated.View>
      ) : null}
      {box.w ? (
        <Animated.View style={{ position: 'absolute', left: (FAB - VOICE) / 2, top: 6 - VOICE, transform: pos.getTranslateTransform() }}>
          <Pressable
            onPress={() => {
              stopSpeaking();
              setVoices(true);
            }}
            accessibilityRole="button"
            accessibilityLabel={`Change the voice. Now ${voiceName(state.settings.voiceId)}`}
            style={({ pressed }) => ({ width: VOICE, height: VOICE, borderRadius: VOICE / 2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: pressed ? colors.brandSoft : colors.surface, borderWidth: 3, borderColor: colors.brand })}
          >
            <Mascot cat={(catVoice(state.settings.voiceId)?.cat ?? 'meng') as CatId} size={38} face tapToMeow={false} wear={null} />
          </Pressable>
        </Animated.View>
      ) : null}
      <VoiceSheet visible={voices} onClose={() => setVoices(false)} />
    </View>
  );
}

/** Children appear one after another (only once, on mount). */
export function Stagger({ children, step = 70 }: { children: React.ReactNode; step?: number }) {
  return (
    <>
      {React.Children.toArray(children).map((c, i) => (
        <Appear key={i} delay={i * step}>
          {c}
        </Appear>
      ))}
    </>
  );
}

export function Appear({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const v = useAppear(280, delay);
  return (
    <Animated.View style={appearStyle(v, 30)}>
      <NoCascade>{children}</NoCascade>
    </Animated.View>
  );
}

/** Smooth slide-in transition when advancing from one question step to the next. */
export function StepTransition({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) v.setValue(1);
    else Animated.spring(v, { toValue: 1, speed: 13, bounciness: 9, useNativeDriver: true }).start();
  }, [reduced, v]);
  return (
    <Animated.View style={slideInStyle(v, 90)}>
      <Cascade>{children}</Cascade>
    </Animated.View>
  );
}

// ---------- Buttons ----------
export type BtnState = 'normal' | 'correct' | 'wrong' | 'selected' | 'dim';
export function BigButton({
  label,
  sub,
  onPress,
  variant = 'secondary',
  state = 'normal',
  icon,
  image,
  disabled,
  a11y,
  tight,
  style,
}: {
  label: string;
  /** a picture shown on the left instead of an icon */
  image?: ImageSourcePropType;
  sub?: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  state?: BtnState;
  icon?: IconName | string;
  disabled?: boolean;
  a11y?: string;
  /** less space at the sides: for three buttons in a row */
  tight?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, state: app } = useApp();
  const reduced = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const { pop, shake } = useAnswerMotion(state);
  const enter = useEnter();
  const press = (to: number) => {
    if (reduced) return;
    Animated.spring(scale, { toValue: to, useNativeDriver: true, speed: 30, bounciness: 16 }).start();
  };
  const primary = variant === 'primary';
  const ghost = variant === 'ghost';
  let bg = primary ? colors.brand : ghost ? 'transparent' : colors.surface;
  let fg = primary ? colors.onBrand : colors.text;
  let border = primary ? colors.brand : colors.border;
  // Vision assisted mode: the answers she didn't pick get flat and quiet, but stay just as readable
  const flat = state === 'dim' && !!app.settings.visionAssist;
  if (flat) {
    fg = colors.textMuted;
    bg = colors.bg;
  }
  if (state === 'correct') {
    border = colors.good;
    fg = colors.good;
  }
  if (state === 'wrong') {
    border = colors.bad;
    fg = colors.bad;
  }
  if (state === 'selected') {
    border = colors.accent;
    bg = colors.brandSoft;
  }
  const iconName: IconName | null =
    state === 'correct' ? 'check' : state === 'wrong' ? 'x' : icon && isIconName(icon) ? icon : null;
  const emoji = !iconName && icon ? icon : null;
  const iconSize = Math.round(26 * app.settings.textScale);
  const skin = colors.skin;
  const picture = !!image && state !== 'correct' && state !== 'wrong';
  const fit = useContext(RoomContext) - (skin ? 46 : 42) - (picture ? iconSize * 2 + 12 : iconName ? iconSize + 12 : 0);
  if (skin) {
    const deep = primary ? 6 : 5;
    const soft = flat ? [skin.chip, skin.chip] : state === 'selected' ? skin.hero : ghost ? [skin.chip, skin.chip] : skin.card;
    const btn = (
      <Pressable
        onPress={() => {
          if (primary) playSfx('tap');
          onPress?.();
        }}
        onPressIn={() => press(0.93)}
        onPressOut={() => press(1)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={a11y ?? (sub ? `${label}. ${sub}` : label)}
        accessibilityState={{ disabled: !!disabled, selected: state === 'selected' }}
        // every size sits on the button itself: inside a box of its own, a phone could stretch it down the whole page
        style={({ pressed }) => [
          {
            minHeight: 66,
            marginBottom: deep - 1,
            borderRadius: primary || ghost ? 33 : 28,
            borderWidth: primary ? 0 : (state === 'normal' || state === 'dim' ? 2.5 : 4) + (app.settings.boldOutlines ? 1 : 0),
            borderColor: border,
            ...fade(primary ? skin.button : soft),
            // she can feel it go down: the thick edge gets thin while she presses
            transform: [{ translateY: pressed ? deep - 2 : 0 }],
            boxShadow: flat ? undefined : `0px ${pressed ? 2 : deep}px 0px 0px ${primary ? skin.buttonEdge : skin.edge}`,
            paddingVertical: 14,
            paddingHorizontal: tight ? 8 : 20,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: primary || ghost || tight ? 'center' : 'flex-start',
            gap: 12,
            opacity: (state === 'dim' && !flat) || (disabled && state === 'normal') ? 0.55 : 1,
          },
          style,
        ]}
      >
        {picture ? (
          <Image source={image} style={{ width: iconSize * 2, height: iconSize * 2 }} resizeMode="contain" accessibilityIgnoresInvertColors />
        ) : iconName && iconName !== 'next' ? (
          <View style={{ flexShrink: 0 }}>
            <Icon name={iconName} size={iconSize} color={primary || state === 'correct' || state === 'wrong' ? fg : colors.accent} />
          </View>
        ) : null}
        <View style={{ flexShrink: 1 }}>
          <Txt bold={!flat} color={fg} center={primary || ghost} fit={fit} style={primary && !sub ? { fontFamily: fonts.heading } : undefined}>
            {emoji ? `${emoji}  ` : ''}
            {label}
          </Txt>
          {sub ? (
            <Txt v="small" color={primary ? colors.onBrand : colors.textMuted} center={primary} fit={fit}>
              {sub}
            </Txt>
          ) : null}
        </View>
        {/* an arrow points where it goes, so it comes after the words */}
        {iconName === 'next' ? (
          <View style={{ flexShrink: 0 }}>
            <Icon name="next" size={iconSize} color={primary ? fg : colors.accent} />
          </View>
        ) : null}
      </Pressable>
    );
    // A button with a style of its own stays bare: in a box, a phone could stretch it down the page.
    if (style) return btn;
    return <Animated.View style={{ opacity: enter.opacity, transform: [...enter.transform, { translateX: shake }, { scale: Animated.multiply(scale, pop) }] }}>{btn}</Animated.View>;
  }
  return (
    <Animated.View style={[{ opacity: enter.opacity, transform: [...enter.transform, { translateX: shake }, { scale: Animated.multiply(scale, pop) }] }, style]}>
      <Pressable
        onPress={() => {
          if (primary) playSfx('tap');
          onPress?.();
        }}
        onPressIn={() => press(0.93)}
        onPressOut={() => press(1)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={a11y ?? (sub ? `${label}. ${sub}` : label)}
        accessibilityState={{ disabled: !!disabled, selected: state === 'selected' }}
        style={({ pressed }) => ({
          minHeight: 62,
          borderRadius: radius,
          borderWidth: (state === 'normal' || state === 'dim' ? 2 : 4) + (app.settings.boldOutlines ? 1 : 0),
          borderColor: border,
          backgroundColor: pressed && !primary ? colors.surfaceHi : bg,
          paddingVertical: 14,
          paddingHorizontal: tight ? 6 : 18,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: primary || tight ? 'center' : 'flex-start',
          gap: 12,
          opacity: (state === 'dim' && !flat) || (disabled && state === 'normal') ? 0.5 : 1,
          elevation: primary && !pressed ? 3 : 0,
          shadowColor: '#000',
          shadowOpacity: primary ? 0.25 : 0,
          shadowRadius: 6,
          shadowOffset: { width: 0, height: 3 },
        })}
      >
        {picture ? (
          <Image source={image} style={{ width: iconSize * 2, height: iconSize * 2 }} resizeMode="contain" accessibilityIgnoresInvertColors />
        ) : iconName ? (
          <Icon name={iconName} size={iconSize} color={fg} />
        ) : null}
        <View style={{ flexShrink: 1 }}>
          <Txt bold={!flat} color={fg} center={primary} fit={fit}>
            {emoji ? `${emoji}  ` : ''}
            {label}
          </Txt>
          {sub ? (
            <Txt v="small" color={primary ? colors.onBrand : colors.textMuted} fit={fit}>
              {sub}
            </Txt>
          ) : null}
        </View>
      </Pressable>
    </Animated.View>
  );
}

export function Card({
  children,
  style,
  tone = 'plain',
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: 'plain' | 'hero' | 'inset';
}) {
  const { colors, state } = useApp();
  const bold = state.settings.boldOutlines;
  const bg = tone === 'hero' ? colors.brandSoft : tone === 'inset' ? colors.surfaceHi : colors.surface;
  const skin = colors.skin;
  const enter = useEnter();
  const inside = <RoomContext.Provider value={useContext(RoomContext) - (tone === 'hero' ? 58 : 44)}>{children}</RoomContext.Provider>;
  if (skin)
    return (
      <Animated.View
        style={[
          {
            ...(tone === 'inset' ? { backgroundColor: skin.chip } : { ...fade(tone === 'hero' ? skin.hero : skin.card), ...edge(skin.edge, tone === 'hero' ? 8 : 6) }),
            borderRadius: tone === 'hero' ? 38 : tone === 'inset' ? 22 : 30,
            padding: tone === 'hero' ? 24 : space.md,
            gap: space.sm,
            borderWidth: (tone === 'hero' ? 3.5 : tone === 'inset' ? 1.5 : 2.5) + (bold ? 1 : 0),
            borderColor: tone === 'hero' ? skin.heroLine : bold ? colors.textMuted : colors.border,
          },
          enter,
          style,
        ]}
      >
        {inside}
      </Animated.View>
    );
  return (
    <Animated.View
      style={[
        {
          backgroundColor: bg,
          borderRadius: tone === 'hero' ? radii.hero : radius,
          padding: tone === 'hero' ? space.lg : space.md,
          gap: space.sm,
          borderWidth: (tone === 'hero' ? 2 : 1) + (bold ? 1 : 0),
          borderColor: tone === 'hero' ? colors.brand : bold ? colors.textMuted : colors.border,
          elevation: tone === 'inset' ? 0 : 2,
          shadowColor: '#000',
          shadowOpacity: tone === 'inset' ? 0 : 0.18,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 4 },
        },
        enter,
        style,
      ]}
    >
      {inside}
    </Animated.View>
  );
}

/** Small label with an icon, used as a card header. */
export function Kicker({ icon, children }: { icon?: IconName; children: React.ReactNode }) {
  const { colors, state } = useApp();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      {icon ? (
        <Wiggle deg={18} every={3200}>
          <Icon name={icon} size={Math.round(20 * state.settings.textScale)} color={colors.accent} />
        </Wiggle>
      ) : null}
      <Txt v="small" bold color={colors.accent} style={{ letterSpacing: 0.5, flexShrink: 1 }}>
        {children}
      </Txt>
    </View>
  );
}

/** Normal and Realistic: a round back button and the page's name in a pill, on top of a picture. */
export function PictureBar({ onBack, backLabel, title }: { onBack: () => void; backLabel: string; title: string }) {
  const { colors } = useApp();
  const look = { borderWidth: 2.5, borderColor: colors.border, backgroundColor: colors.surface };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel={`Back to ${backLabel}`} style={({ pressed }) => ({ ...look, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}>
        <Icon name="back" size={28} color={colors.text} />
      </Pressable>
      <View style={{ ...look, flexShrink: 1, minHeight: 56, borderRadius: 28, paddingHorizontal: 22, paddingVertical: 8, justifyContent: 'center' }}>
        <Txt bold style={{ fontFamily: fonts.heading }}>{title}</Txt>
      </View>
    </View>
  );
}

export function TopBar({ onBack, backLabel = 'Home', right }: { onBack: () => void; backLabel?: string; right?: string }) {
  const { colors, state } = useApp();
  const skin = colors.skin;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm, flexWrap: 'wrap' }}>
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel={`Back to ${backLabel}`}
        style={{
          minHeight: 56,
          minWidth: 56,
          flexDirection: 'row',
          alignItems: 'center',
          gap: skin ? 8 : 4,
          paddingRight: skin ? 20 : 12,
          ...(skin ? { paddingLeft: 12, borderRadius: 28, borderWidth: 2.5, borderColor: colors.border, backgroundColor: colors.surface } : null),
        }}
      >
        <Icon name="back" size={Math.round(26 * state.settings.textScale)} color={skin ? colors.text : colors.accent} />
        <Txt bold color={skin ? colors.text : colors.accent}>{backLabel}</Txt>
      </Pressable>
      {right ? <Txt v="small" bold color={colors.textMuted}>{right}</Txt> : null}
    </View>
  );
}

/** `cat`: her cat runs along with it (Normal and Realistic). */
export function ProgressBar({ value, label, height = 16, cat }: { value: number; label?: string; height?: number; cat?: boolean }) {
  const { colors, state } = useApp();
  const reduced = useReducedMotion();
  const pct = Math.max(0, Math.min(1, value));
  const anim = useRef(new Animated.Value(0)).current;
  const shine = useLoop(2400);
  useEffect(() => {
    if (reduced) anim.setValue(pct);
    else Animated.timing(anim, { toValue: pct, duration: 900, easing: Easing.out(Easing.back(1.4)), useNativeDriver: false }).start();
  }, [pct, reduced, anim]);
  const skin = colors.skin;
  const [w, setW] = useState(0);
  if (skin) {
    const h = height + 2;
    const head = 46;
    return (
      <View
        accessibilityRole="progressbar"
        accessibilityLabel={label}
        accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }}
        onLayout={cat ? (e) => setW(e.nativeEvent.layout.width) : undefined}
        style={cat ? { marginTop: 14, marginBottom: 12 } : undefined}
      >
        <View style={{ height: h, borderRadius: h / 2, backgroundColor: skin.track, overflow: 'hidden', borderWidth: 2, borderColor: colors.border }}>
          <Animated.View
            style={{
              width: anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
              height: '100%',
              borderRadius: h / 2,
              overflow: 'hidden',
              ...fade(skin.fill, 90),
            }}
          >
            <Animated.View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 26, backgroundColor: '#FFFFFF', opacity: shine.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0.55, 0] }), transform: [{ translateX: shine.interpolate({ inputRange: [0, 1], outputRange: [-30, 300] }) }, { skewX: '-20deg' }] }} />
          </Animated.View>
        </View>
        {cat && w ? (
          <Animated.View
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{ position: 'absolute', top: h / 2 - head / 2 - 1, left: anim.interpolate({ inputRange: [0, 1], outputRange: [0, w - head] }) }}
          >
            <Mascot size={head} face tapToMeow={false} />
          </Animated.View>
        ) : null}
      </View>
    );
  }
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }}
      style={{ height, borderRadius: height / 2, backgroundColor: colors.surfaceHi, overflow: 'hidden', borderWidth: 1, borderColor: colors.border }}
    >
      <Animated.View
        style={{
          width: anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
          height: '100%',
          borderRadius: height / 2,
          backgroundColor: state.settings.visionAssist ? colors.accent : colors.brand,
        }}
      />
    </View>
  );
}

// ---------- Listen (text to speech) ----------
/** `quiet`: this page has its own Listen button in reach, so no floating one. */
export function ListenButton({ text, quiet, style }: { text: string; quiet?: boolean; style?: StyleProp<ViewStyle> }) {
  const { state } = useApp();
  const speaking = useSpeaking();
  const listen = useContext(ListenCtx);
  const id = React.useId();
  useEffect(() => {
    if (!quiet) listen?.add(id, text);
  }, [listen, id, text, quiet]);
  useEffect(() => () => listen?.remove(id), [listen, id]);
  useEffect(() => () => stopSpeaking(), []);
  const toggle = () => (speaking ? stopSpeaking() : speak(text, { rate: state.settings.speechRate }));
  return <BigButton label={speaking ? 'Stop' : 'Listen'} icon={speaking ? 'stop' : 'speaker'} variant="ghost" onPress={toggle} style={style} />;
}

/** Reads text aloud once when it appears, if auto-read is on. */
export function useAutoRead(text: string) {
  const { state } = useApp();
  useEffect(() => {
    if (state.settings.autoRead) speak(text, { rate: state.settings.speechRate });
    return () => stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);
}

// ---------- Feedback (auto-scrolls into view; optional auto-advance on right answers) ----------
const PRAISE = ['Nice one!', 'You got it!', 'Purr-fect!', 'Exactly right!', 'Nailed it!'];
const NUDGE = ['Not quite', 'Almost!', 'Good try'];
const BURST_PARTICLES: { icon: IconName; dx: number; dy: number; size: number }[] = [
  { icon: 'sparkle', dx: -68, dy: -34, size: 22 },
  { icon: 'paw', dx: -44, dy: -56, size: 20 },
  { icon: 'star', dx: 0, dy: -66, size: 24 },
  { icon: 'paw', dx: 46, dy: -54, size: 20 },
  { icon: 'sparkle', dx: 70, dy: -32, size: 22 },
  { icon: 'star', dx: -56, dy: 8, size: 18 },
  { icon: 'star', dx: 58, dy: 10, size: 18 },
];

export function Feedback({ correct, detail, onContinue }: { correct: boolean; detail: string; onContinue: () => void }) {
  const { colors, state } = useApp();
  const reduced = useReducedMotion();
  const screenScroll = useScreenScroll();
  const v = useAppear(280);
  const burst = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current;
  const autoBar = useRef(new Animated.Value(0)).current;
  const doneRef = useRef(false);
  const [paused, setPaused] = useState(false);
  const autoAdvance = correct && (state.settings.afterRightAnswer ?? 'scroll') === 'advance';
  const [title] = useState(() => (correct ? PRAISE : NUDGE)[Math.floor(Math.random() * (correct ? PRAISE : NUDGE).length)]);

  const fireContinue = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onContinue();
  };

  useEffect(() => {
    playSfx(correct ? 'correct' : 'wrong');
    buzz(correct ? 'success' : 'warning');
    if (correct && !reduced) {
      burst.setValue(0);
      hop.setValue(0);
      Animated.parallel([
        Animated.timing(burst, { toValue: 1, duration: 720, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.sequence([
          Animated.timing(hop, { toValue: -16, duration: 170, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.spring(hop, { toValue: 0, speed: 18, bounciness: 12, useNativeDriver: true }),
        ]),
      ]).start();
    }
  }, [correct, reduced, burst, hop]);

  useEffect(() => {
    if (!autoAdvance || paused) {
      autoBar.stopAnimation();
      return;
    }
    autoBar.setValue(0);
    Animated.timing(autoBar, { toValue: 1, duration: 1350, easing: Easing.linear, useNativeDriver: false }).start(({ finished }) => {
      if (finished && !doneRef.current) fireContinue();
    });
    return () => autoBar.stopAnimation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoAdvance, paused]);

  const onFeedbackLayout = () => {
    screenScroll?.scrollToEnd();
    setTimeout(() => screenScroll?.scrollToEnd(), 70);
  };

  return (
    <Animated.View style={popStyle(v)} onLayout={onFeedbackLayout}>
      <Pressable
        disabled={!autoAdvance || paused}
        onPress={() => setPaused(true)}
        accessibilityRole={autoAdvance && !paused ? 'button' : undefined}
        accessibilityLabel={autoAdvance && !paused ? 'Pause automatic advance to read explanation' : undefined}
      >
        <Card style={{ borderWidth: 3, borderColor: correct ? colors.good : colors.bad, alignItems: 'stretch' }}>
          <View style={{ alignItems: 'center', justifyContent: 'center', paddingTop: correct && !reduced ? 10 : 0 }}>
            {correct && !reduced
              ? BURST_PARTICLES.map((p, idx) => (
                  <Animated.View
                    key={idx}
                    pointerEvents="none"
                    style={{
                      position: 'absolute',
                      opacity: burst.interpolate({ inputRange: [0, 0.25, 0.8, 1], outputRange: [0, 1, 0.9, 0] }),
                      transform: [
                        { translateX: burst.interpolate({ inputRange: [0, 1], outputRange: [0, p.dx] }) },
                        { translateY: burst.interpolate({ inputRange: [0, 1], outputRange: [8, p.dy] }) },
                        { scale: burst.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0.4, 1.15, 0.75] }) },
                      ],
                    }}
                  >
                    <Icon name={p.icon} size={p.size} color={idx % 2 === 0 ? colors.good : colors.brand} />
                  </Animated.View>
                ))
              : null}
            <Animated.View style={{ transform: [{ translateY: hop }] }}>
              <Mascot mood={correct ? 'cheer' : 'encourage'} size={110} />
            </Animated.View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
            <Icon name={correct ? 'check' : 'refresh'} size={30} color={correct ? colors.good : colors.bad} />
            <Txt v="h2" color={correct ? colors.good : colors.bad}>
              {title}
            </Txt>
          </View>
          <Txt>{detail}</Txt>
          {autoAdvance && !paused ? (
            <View style={{ gap: 6 }}>
              <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.surfaceHi, overflow: 'hidden' }}>
                <Animated.View
                  style={{
                    height: '100%',
                    borderRadius: 3,
                    backgroundColor: colors.good,
                    width: autoBar.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
                  }}
                />
              </View>
              <Txt v="small" center color={colors.textMuted}>
                Advancing to next… tap explanation to pause
              </Txt>
            </View>
          ) : null}
          <BigButton label="Continue" icon="next" variant="primary" onPress={fireContinue} />
        </Card>
      </Pressable>
    </Animated.View>
  );
}

// ---------- Data Tables ----------
type TableEx = Extract<Example, { kind: 'table' }>;

export function tableSpeech(ex: TableEx) {
  const head = ex.title ? `Table: ${ex.title}. ` : 'Data table. ';
  const cols = `Columns: ${ex.headers.join(', ')}. `;
  const rows = ex.rows
    .map((r, ri) => `Row ${ri + 1}: ` + r.map((cell, ci) => `${ex.headers[ci] ?? `Col ${ci + 1}`} ${cell}`).join(', '))
    .join('. ');
  return `${head}${cols}${rows}.${ex.note ? ` Note: ${ex.note}` : ''}`;
}

function DataTableView({ ex }: { ex: TableEx }) {
  const { colors, state } = useApp();
  const cellWidth = Math.round(108 * Math.min(1.3, state.settings.textScale));
  return (
    <Card tone="inset">
      <Kicker icon="sheet">{ex.title ?? 'Data table'}</Kicker>
      <ScrollView horizontal showsHorizontalScrollIndicator style={{ alignSelf: 'stretch' }}>
        <View style={{ borderRadius: 12, overflow: 'hidden', borderWidth: 1.5, borderColor: colors.border }}>
          <View style={{ flexDirection: 'row', backgroundColor: colors.brandSoft, borderBottomWidth: 2, borderBottomColor: colors.brand }}>
            {ex.headers.map((h, ci) => {
              const hlCol = ex.highlightCol === ci;
              return (
                <View
                  key={`${h}-${ci}`}
                  style={{
                    minWidth: cellWidth,
                    paddingVertical: 8,
                    paddingHorizontal: 10,
                    borderRightWidth: ci + 1 < ex.headers.length ? 1 : 0,
                    borderRightColor: colors.border,
                    backgroundColor: hlCol ? colors.surfaceHi : 'transparent',
                  }}
                >
                  <Txt v="small" bold color={hlCol ? colors.accent : colors.text}>
                    {hlCol ? `★ ${h}` : h}
                  </Txt>
                </View>
              );
            })}
          </View>
          {ex.rows.map((row, ri) => {
            const hlRow = ex.highlightRow === ri;
            return (
              <View
                key={ri}
                accessible
                accessibilityLabel={`Row ${ri + 1}: ` + row.map((v, ci) => `${ex.headers[ci]}: ${v}`).join('. ')}
                style={{
                  flexDirection: 'row',
                  backgroundColor: hlRow ? colors.brandSoft : ri % 2 === 1 ? colors.surfaceHi : colors.surface,
                  borderBottomWidth: ri + 1 < ex.rows.length ? 1 : 0,
                  borderBottomColor: colors.border,
                }}
              >
                {row.map((val, ci) => {
                  const isNum = typeof val === 'number';
                  const hl = hlRow || ex.highlightCol === ci;
                  return (
                    <View
                      key={ci}
                      style={{
                        minWidth: cellWidth,
                        paddingVertical: 8,
                        paddingHorizontal: 10,
                        borderRightWidth: ci + 1 < row.length ? 1 : 0,
                        borderRightColor: colors.border,
                      }}
                    >
                      <Txt
                        v="small"
                        bold={hl}
                        color={hl ? colors.accent : colors.text}
                        style={isNum ? { fontFamily: 'monospace', textAlign: 'right' } : undefined}
                      >
                        {hlRow && ci === 0 ? `★ ${String(val)}` : String(val)}
                      </Txt>
                    </View>
                  );
                })}
              </View>
            );
          })}
        </View>
      </ScrollView>
      {ex.note ? <Txt v="small" color={colors.textMuted}>{ex.note}</Txt> : null}
    </Card>
  );
}

// ---------- Examples ----------
export function ExampleView({ ex }: { ex: Example }) {
  const { colors } = useApp();
  if (ex.kind === 'table') return <DataTableView ex={ex} />;
  if (ex.kind === 'record') {
    return (
      <Card tone="inset">
        <Kicker icon="database">{ex.title}</Kicker>
        {ex.fields.map(([k, val]) => (
          <View key={k} accessible accessibilityLabel={`${k}: ${val}`} style={{ borderLeftWidth: 4, borderLeftColor: colors.brand, paddingLeft: 12 }}>
            <Txt v="small" color={colors.textMuted}>{k}</Txt>
            <Txt bold>{val}</Txt>
          </View>
        ))}
      </Card>
    );
  }
  if (ex.kind === 'chart') return <Chart ex={ex} />;
  if (ex.kind === 'code') {
    return (
      <Card tone="inset">
        <Kicker icon="code">Code</Kicker>
        {/* a program keeps its lines whole (slide it sideways); a query may wrap */}
        {/\n/.test(ex.code) && !/^\s*(SELECT|WITH)\b/i.test(ex.code) && ex.code.split('\n').some((l) => l.length > 24) ? (
          <Mono text={ex.code} color={colors.accent} />
        ) : (
          <Txt bold color={colors.accent} style={{ fontFamily: 'monospace' }}>{ex.code}</Txt>
        )}
        {ex.output !== undefined ? (
          <>
            <Kicker icon="next">Output</Kicker>
            {/\S {2,}\S/.test(ex.output) ? <Mono text={ex.output} /> : <Txt bold style={{ fontFamily: 'monospace' }}>{ex.output}</Txt>}
          </>
        ) : null}
      </Card>
    );
  }
  if (ex.kind === 'formula') {
    return (
      <Card tone="inset">
        <Kicker icon="pencil">Formula</Kicker>
        <Txt v="h2" color={colors.accent} style={{ fontFamily: 'monospace' }}>{ex.formula}</Txt>
        <Kicker icon="next">Result</Kicker>
        <Txt v="h2">{ex.result}</Txt>
        {ex.note ? <Txt color={colors.textMuted}>{ex.note}</Txt> : null}
      </Card>
    );
  }
  if (ex.kind === 'compare') {
    return (
      <View style={{ gap: space.sm }}>
        <Card tone="inset">
          <Kicker icon="sheet">In Google Sheets</Kicker>
          <Txt>{ex.sheets}</Txt>
        </Card>
        <Card tone="inset">
          <Kicker icon="sheet">In Microsoft Excel</Kicker>
          <Txt>{ex.excel}</Txt>
        </Card>
      </View>
    );
  }
  return (
    <Card tone="inset">
      {ex.title ? <Kicker icon="bulb">{ex.title}</Kicker> : null}
      {ex.items.map((it) => (
        <View key={it} style={{ flexDirection: 'row', gap: 10 }}>
          <Txt bold color={colors.accent}>•</Txt>
          <Txt style={{ flexShrink: 1 }}>{it}</Txt>
        </View>
      ))}
    </Card>
  );
}

/** Makes formulas sound natural when read aloud: =SUM(B2:B5) -> "equals SUM of B2 to B5". */
export function speakFormula(f: string) {
  return f
    .replace(/^=/, 'equals ')
    .replace(/:/g, ' to ')
    .replace(/\$/g, ' dollar ')
    .replace(/\(/g, ' of ')
    .replace(/\)/g, ' ')
    .replace(/,/g, ', ')
    .replace(/</g, ' less than ')
    .replace(/>/g, ' greater than ');
}

export function speakCode(c: string) {
  return c
    .split('\n')
    .join('. New line: ')
    .replace(/==/g, ' equals equals ')
    .replace(/=/g, ' equals ')
    .replace(/\(\)/g, ' ')
    .replace(/\(/g, ' of ')
    .replace(/\)/g, ' ')
    .replace(/\[/g, ' bracket ')
    .replace(/\]/g, ' ')
    .replace(/_/g, ' underscore ')
    .replace(/#/g, ' comment: ');
}

export function exampleSpeech(ex?: Example) {
  if (!ex) return '';
  if (ex.kind === 'table') return tableSpeech(ex);
  if (ex.kind === 'record') return `${ex.title}. ` + ex.fields.map(([k, v]) => `${k}: ${v}.`).join(' ');
  if (ex.kind === 'formula') return `Formula: ${speakFormula(ex.formula)}. Result: ${ex.result}. ${ex.note ?? ''}`;
  if (ex.kind === 'chart') return chartSpeech(ex);
  if (ex.kind === 'code') return `Code: ${speakCode(ex.code)}.` + (ex.output !== undefined ? ` Output: ${ex.output}.` : '');
  if (ex.kind === 'compare') return `In Google Sheets: ${ex.sheets}. In Microsoft Excel: ${ex.excel}.`;
  return (ex.title ? `${ex.title}. ` : '') + ex.items.join('. ');
}

/** Text whose columns must stay lined up (a printed table): it never wraps, you slide it sideways instead. */
export function Mono({ text, color }: { text: string; color?: string }) {
  const { colors, state } = useApp();
  const size = Math.round(16 * state.settings.textScale);
  return (
    <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator persistentScrollbar>
      <Text style={{ fontFamily: 'monospace', fontSize: size, lineHeight: Math.round(size * 1.5), color: color ?? colors.text, paddingBottom: 6 }}>{text}</Text>
    </ScrollView>
  );
}

// ---------- Charts: big marks, labels right on the data ----------
type ChartEx = Extract<Example, { kind: 'chart' }>;
/** A value with its unit where people write it: $1,200, -$30, $120k, 35%, 40 cups. */
export const fmtVal = (v: number, unit = '') => {
  const n = v.toLocaleString();
  if (unit.startsWith('$')) return `${v < 0 ? '-' : ''}$${Math.abs(v).toLocaleString()}${unit.slice(1)}`;
  return unit === '%' ? `${n}%` : unit ? `${n} ${unit}` : n;
};

export function chartSpeech(ex: ChartEx) {
  const vals = ex.data.map(([, v]) => v);
  const hi = ex.data[vals.indexOf(Math.max(...vals))];
  const lo = ex.data[vals.indexOf(Math.min(...vals))];
  const all = ex.data.map(([k, v]) => `${k}: ${fmtVal(v, ex.unit)}`).join('. ');
  const trend =
    ex.type === 'line' ? ` It goes from ${fmtVal(vals[0], ex.unit)} to ${fmtVal(vals[vals.length - 1], ex.unit)}.` : '';
  return `${ex.type === 'bar' ? 'Bar' : 'Line'} chart: ${ex.title}. Highest is ${hi[0]} at ${fmtVal(hi[1], ex.unit)}. Lowest is ${lo[0]} at ${fmtVal(lo[1], ex.unit)}.${trend} All values: ${all}.`;
}

function GrowBar({ pct, color, delay }: { pct: number; color: string; delay: number }) {
  const v = useAppear(520, delay);
  return (
    <View style={{ height: 28, width: '100%' }}>
      <Animated.View
        style={{
          height: 28,
          width: `${pct}%`,
          borderRadius: 10,
          backgroundColor: color,
          transform: [{ scaleX: v }],
          transformOrigin: 'left',
        }}
      />
    </View>
  );
}

function Chart({ ex }: { ex: ChartEx }) {
  const { colors, state } = useApp();
  const [w, setW] = useState(0);
  const max = Math.max(...ex.data.map(([, v]) => v), 1);
  return (
    <Card tone="inset">
      <Kicker icon="chart">{ex.title}</Kicker>
      {ex.type === 'bar' ? (
        <View style={{ gap: space.sm }} accessible accessibilityLabel={chartSpeech(ex)}>
          {ex.data.map(([label, v], i) => {
            const hl = ex.highlight === label;
            return (
              <View key={label} style={{ gap: 4 }}>
                <Txt bold={hl}>
                  {hl ? '★ ' : ''}
                  {label}: {fmtVal(v, ex.unit)}
                </Txt>
                <GrowBar pct={Math.max(3, (v / max) * 100)} color={hl || !ex.highlight ? colors.brand : colors.border} delay={i * 70} />
              </View>
            );
          })}
        </View>
      ) : (
        <View onLayout={(e) => setW(e.nativeEvent.layout.width)} accessible accessibilityLabel={chartSpeech(ex)}>
          {w > 0 ? <LineSvg ex={ex} w={w} scale={state.settings.textScale} max={max} /> : null}
        </View>
      )}
      <ListenButton text={chartSpeech(ex)} />
    </Card>
  );
}

function LineSvg({ ex, w, scale, max }: { ex: ChartEx; w: number; scale: number; max: number }) {
  const { colors } = useApp();
  const n = ex.data.length;
  const fs = Math.min(18 * scale, (w / n) * 0.3);
  const top = fs * 2;
  const bottom = fs * 2;
  const h = 240 + top + bottom;
  const pad = Math.max(24, fs * 1.4);
  const min = Math.min(...ex.data.map(([, v]) => v), 0);
  const x = (i: number) => pad + (i * (w - pad * 2)) / Math.max(1, n - 1);
  const y = (v: number) => top + 240 - ((v - min) / (max - min || 1)) * 240;
  const pts = ex.data.map(([, v], i) => `${x(i)},${y(v)}`).join(' ');
  return (
    <Svg width={w} height={h}>
      <Line x1={pad} x2={w - pad} y1={top + 240} y2={top + 240} stroke={colors.border} strokeWidth={2} />
      <Polyline points={pts} fill="none" stroke={colors.brand} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
      {ex.data.map(([label, v], i) => (
        <React.Fragment key={label}>
          <Circle cx={x(i)} cy={y(v)} r={9} fill={colors.brand} stroke={colors.surfaceHi} strokeWidth={3} />
          <SvgText x={x(i)} y={y(v) - 16} fontSize={fs} fontWeight="700" fill={colors.text} textAnchor="middle">
            {fmtVal(v, ex.unit)}
          </SvgText>
          <SvgText x={x(i)} y={h - fs * 0.5} fontSize={fs} fill={colors.textMuted} textAnchor="middle">
            {label}
          </SvgText>
        </React.Fragment>
      ))}
    </Svg>
  );
}
