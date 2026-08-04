/**
 * مكتبة ريما — Reusable Animation Presets
 * Built with React Native Reanimated
 */

import {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  withSequence,
  withRepeat,
  Easing,
  interpolate,
  runOnJS,
} from 'react-native-reanimated';
import { useEffect } from 'react';

// ── Timing presets ────────────────────────────────────────────
export const Timing = {
  instant:  { duration: 100, easing: Easing.linear },
  fast:     { duration: 200, easing: Easing.out(Easing.quad) },
  normal:   { duration: 300, easing: Easing.out(Easing.cubic) },
  slow:     { duration: 500, easing: Easing.out(Easing.cubic) },
  spring:   { damping: 18, stiffness: 200, mass: 0.8 },
  springBouncy: { damping: 12, stiffness: 180, mass: 0.8 },
} as const;

// ── Fade In ───────────────────────────────────────────────────
export function useFadeIn(delay = 0) {
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, Timing.normal));
  }, []);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return style;
}

// ── Slide Up ─────────────────────────────────────────────────
export function useSlideUp(delay = 0, distance = 24) {
  const translateY = useSharedValue(distance);
  const opacity    = useSharedValue(0);

  useEffect(() => {
    translateY.value = withDelay(delay, withSpring(0, Timing.spring));
    opacity.value    = withDelay(delay, withTiming(1, Timing.normal));
  }, []);

  const style = useAnimatedStyle(() => ({
    transform:  [{ translateY: translateY.value }],
    opacity:    opacity.value,
  }));
  return style;
}

// ── Scale In ─────────────────────────────────────────────────
export function useScaleIn(delay = 0) {
  const scale   = useSharedValue(0.85);
  const opacity = useSharedValue(0);

  useEffect(() => {
    scale.value   = withDelay(delay, withSpring(1, Timing.springBouncy));
    opacity.value = withDelay(delay, withTiming(1, Timing.fast));
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity:   opacity.value,
  }));
  return style;
}

// ── Card Lift (hover/press feedback) ─────────────────────────
export function useCardLift() {
  const scale     = useSharedValue(1);
  const elevation = useSharedValue(0);

  const onPressIn  = () => { scale.value = withSpring(0.97, Timing.spring); };
  const onPressOut = () => { scale.value = withSpring(1,    Timing.spring); };

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return { style, onPressIn, onPressOut };
}

// ── Button Press ─────────────────────────────────────────────
export function useButtonPress() {
  const scale = useSharedValue(1);

  const onPressIn  = () => { scale.value = withSpring(0.95, Timing.spring); };
  const onPressOut = () => { scale.value = withSpring(1,    Timing.springBouncy); };

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return { style, onPressIn, onPressOut };
}

// ── FAB Pulse ─────────────────────────────────────────────────
export function useFABPulse() {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.06, { duration: 800 }),
        withTiming(1,    { duration: 800 }),
      ),
      -1,
      false,
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  return style;
}

// ── Stagger list items ────────────────────────────────────────
export function useStaggerItem(index: number, baseDelay = 50) {
  return useSlideUp(index * baseDelay);
}

// ── Shimmer skeleton ─────────────────────────────────────────
export function useShimmer() {
  const translateX = useSharedValue(-300);

  useEffect(() => {
    translateX.value = withRepeat(
      withTiming(300, { duration: 1200, easing: Easing.linear }),
      -1,
      false,
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));
  return style;
}
