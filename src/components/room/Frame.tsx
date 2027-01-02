import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Outfit } from '../../art/Cat';
import type { PoseName } from '../../art/poses';
import type { CatId } from '../../cats';
import { useReducedMotion } from '../../motion';
import { useApp } from '../../state';
import { fonts, palettes, space } from '../../theme';
import { speak, stopSpeaking } from '../../voice';
import { Icon, IconName } from '../Icon';
import { Mascot, Mood } from '../Mascot';
import { Txt, useSpeaking } from '../ui';
import { artFit } from './RoomParts';

// What the cat room's games and its dressing corner share: a full-screen page with a picture on top and big
// controls below, round buttons, and a cat who can walk and jump.

/** Is the app dark right now, in any look? */
export const useDark = () => {
  const { colors } = useApp();
  return colors.skin ? colors.skin.dark : colors.bg === palettes.dark.bg;
};

/** Round icon button. `soft` = filled chip for the top band; `ring` = outlined, for the bottom bar. */
export function RoundBtn({ icon, label, onPress, size = 64, a11y, variant = 'ring', on }: { icon: IconName; label?: string; onPress: () => void; size?: number; a11y: string; variant?: 'ring' | 'soft'; on?: boolean }) {
  const { colors } = useApp();
  const soft = variant === 'soft';
  const skin = colors.skin;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y} style={{ alignItems: 'center', gap: 2, minWidth: size, flexShrink: 0 }}>
      {({ pressed }) => (
        <>
          <View
            style={
              skin
                ? { width: size, height: size, borderRadius: size / 2, borderWidth: 2.5, borderColor: on ? skin.heroLine : colors.border, backgroundColor: pressed ? colors.surfaceHi : colors.surface, alignItems: 'center', justifyContent: 'center' }
                : {
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    backgroundColor: pressed ? colors.brand : soft ? colors.brandSoft : colors.surface,
                    borderWidth: soft ? 0 : 3,
                    borderColor: colors.brand,
                    alignItems: 'center',
                    justifyContent: 'center',
                    elevation: soft ? 0 : 3,
                    shadowColor: '#000',
                    shadowOpacity: soft ? 0 : 0.22,
                    shadowRadius: 5,
                    shadowOffset: { width: 0, height: 3 },
                  }
            }
          >
            <Icon name={icon} size={Math.round(size * 0.5)} color={skin ? colors.text : pressed ? colors.onBrand : colors.accent} />
          </View>
          {label ? (
            <Txt v="small" bold center>
              {label}
            </Txt>
          ) : null}
        </>
      )}
    </Pressable>
  );
}

export type Box = { w: number; h: number };
/** A page of its own over the room: the picture on top, what to do below it. `say` is read aloud by its Listen button. */
export function GameFrame({
  title,
  say,
  onClose,
  box,
  onBox,
  stage,
  children,
  share,
  footer,
}: {
  title: string;
  say: string;
  onClose: () => void;
  box: Box;
  onBox: (b: Box) => void;
  stage: React.ReactNode;
  children: React.ReactNode;
  /** how much of the screen the picture keeps, when there is a lot to scroll through below it */
  share?: number;
  /** stays in reach under the scrolling part */
  footer?: React.ReactNode;
}) {
  const { state, colors } = useApp();
  const insets = useSafeAreaInsets();
  const speaking = useSpeaking();
  const skin = colors.skin;
  useEffect(() => () => stopSpeaking(), []);
  const { height: tall } = useWindowDimensions();
  const low = Math.max(insets.bottom, 10) + 10;
  const side = skin ? 18 : space.md;
  return (
    <Modal visible animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <View
          style={{ ...(share ? { height: Math.max(230, tall * share) } : { flex: 1, minHeight: 240 }), overflow: 'hidden', backgroundColor: colors.surface }}
          onLayout={(e) => {
            const { width: w, height: h } = e.nativeEvent.layout;
            if (Math.abs(w - box.w) > 1 || Math.abs(h - box.h) > 1) onBox({ w, h });
          }}
        >
          {box.w ? stage : null}
          <View pointerEvents="box-none" style={{ position: 'absolute', left: 14, right: 14, top: insets.top + 10, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <RoundBtn icon="back" onPress={onClose} size={54} a11y={`Close ${title}`} />
            <View style={{ flexShrink: 1, minHeight: 54, borderRadius: 27, paddingHorizontal: 15, paddingVertical: 6, justifyContent: 'center', borderWidth: skin ? 2.5 : 2, borderColor: skin ? colors.border : colors.brand, backgroundColor: colors.surface }}>
              <Txt bold cap={1.15} style={{ fontFamily: fonts.heading }}>{title}</Txt>
            </View>
            <View style={{ flex: 1 }} />
            <RoundBtn icon={speaking ? 'stop' : 'speaker'} onPress={() => (speaking ? stopSpeaking() : speak(say, { rate: state.settings.speechRate }))} size={54} a11y={speaking ? 'Stop reading' : 'Listen'} />
          </View>
        </View>
        <ScrollView
          style={
            skin
              ? { flexGrow: share ? 1 : 0, flexShrink: 1, flexBasis: share ? 0 : undefined, marginTop: -30, borderTopLeftRadius: 40, borderTopRightRadius: 40, borderTopWidth: 3.5, borderColor: skin.heroLine, backgroundColor: colors.bg }
              : { flexGrow: share ? 1 : 0, flexShrink: 1, flexBasis: share ? 0 : undefined, borderTopWidth: 2, borderColor: colors.border, backgroundColor: colors.surface }
          }
          contentContainerStyle={{ paddingHorizontal: side, paddingTop: skin ? 20 : space.md, paddingBottom: footer ? 14 : low, gap: space.sm, maxWidth: 620, width: '100%', alignSelf: 'center' }}
        >
          {children}
        </ScrollView>
        {footer ? (
          <View style={{ backgroundColor: skin ? colors.bg : colors.surface, borderTopWidth: 2, borderTopColor: colors.border, paddingHorizontal: side, paddingTop: 12, paddingBottom: low }}>
            <View style={{ maxWidth: 584, width: '100%', alignSelf: 'center' }}>{footer}</View>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

/** How high up her paws are on a stage (in the drawn looks the panel covers its last 30 dots). */
export const floorOf = (drawn: boolean, box: Box) => (drawn ? artFit(box.w, box.h).y(582) : box.h * 0.95);

const between = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** A cat who walks to a place and jumps. `x` is measured from the middle of the stage. */
export function useRunner() {
  const reduced = useReducedMotion();
  const x = useRef(new Animated.Value(0)).current;
  const up = useRef(new Animated.Value(0)).current;
  const trip = useRef({ from: 0, to: 0, t0: 0, ms: 1 });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [flip, setFlip] = useState(false);
  const [walking, setWalking] = useState(false);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);
  /** where she is right now, also while she walks */
  const where = () => {
    const { from, to, t0, ms } = trip.current;
    return from + (to - from) * between((Date.now() - t0) / ms, 0, 1);
  };
  const go = (to: number, then?: () => void, speed = 300) => {
    const from = where();
    const far = Math.abs(to - from);
    const ms = reduced ? 1 : Math.max(60, (far / speed) * 1000);
    trip.current = { from, to, t0: Date.now(), ms };
    if (timer.current) clearTimeout(timer.current);
    x.stopAnimation();
    if (reduced) x.setValue(to);
    else {
      if (far > 6) setFlip(to > from);
      if (far > 14) setWalking(true);
      x.setValue(from);
      Animated.timing(x, { toValue: to, duration: ms, easing: Easing.linear, useNativeDriver: true }).start();
    }
    timer.current = setTimeout(() => {
      setWalking(false);
      setFlip(false); // her patches are back on the right side
      then?.();
    }, ms);
  };
  const jump = (h = 1) => {
    if (reduced) return;
    up.setValue(0);
    Animated.sequence([
      Animated.timing(up, { toValue: h, duration: 190, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.spring(up, { toValue: 0, useNativeDriver: true, speed: 14, bounciness: 10 }),
    ]).start();
  };
  return { x, up, where, heading: () => trip.current.to, go, jump, flip, setFlip, walking, reduced };
}
export type Runner = ReturnType<typeof useRunner>;

/** The cat of a runner, standing at `floor`. */
export function Actor({ run, box, floor, size, mood, pose, gaze, cat, wear, chewOpen }: { run: Runner; box: Box; floor: number; size: number; mood: Mood; pose?: PoseName; gaze?: { x: number; y: number }; cat?: CatId; wear?: Outfit | null; chewOpen?: boolean }) {
  return (
    <Animated.View
      pointerEvents="none"
      style={{ position: 'absolute', left: box.w / 2 - size / 2, top: floor - size, transform: [{ translateX: run.x }, { translateY: run.up.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.34] }) }] }}
    >
      <Mascot cat={cat} mood={mood} pose={pose} size={size} flip={run.flip} walking={run.walking} look={gaze} wear={wear} chewOpen={chewOpen} tapToMeow={false} alive acts={false} />
    </Animated.View>
  );
}
