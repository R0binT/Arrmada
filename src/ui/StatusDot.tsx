import { useEffect } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { motion, type Palette } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { useReduceMotion } from "@/ui/motion/use-reduce-motion";

/**
 * Semantic status dot for dark surfaces: a small filled circle whose color
 * carries the tone and whose opacity breathes gently when pulsing.
 *
 * Decorative by default (`accessibilityElementsHidden`) — pair it with a
 * visible label and an `accessibilityLabel` on the surrounding container.
 */
export type StatusDotTone =
  | "neutral"
  | "accent"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "muted";

type StatusDotProps = {
  readonly tone: StatusDotTone;
  /** Base diameter in px; scaled by `useUiSize()` and floored at 6. */
  readonly size?: number;
  /** Gentle opacity breathing; ignored when reduce-motion is on. */
  readonly pulse?: boolean;
  readonly style?: StyleProp<ViewStyle>;
};

export const resolveStatusDotToneColor = (
  tone: StatusDotTone,
  colors: Palette,
): string => {
  switch (tone) {
    case "accent":
      return colors.accent;
    case "success":
      return colors.success;
    case "warning":
      return colors.warning;
    case "danger":
      return colors.danger;
    case "info":
      return colors.info;
    case "muted":
      return colors.textMuted;
    case "neutral":
    default:
      return colors.textFaint;
  }
};

export const StatusDot = ({
  tone,
  size = 8,
  pulse = true,
  style,
}: StatusDotProps) => {
  const { colors } = useTheme();
  const { scale } = useUiSize();
  const reduceMotion = useReduceMotion();
  const shouldPulse = pulse && !reduceMotion;

  const opacity = useSharedValue(1);

  useEffect(() => {
    if (!shouldPulse) return;
    opacity.value = withRepeat(
      withTiming(0.55, { duration: motion.duration.slow * 2 }),
      -1,
      true,
    );
  }, [opacity, shouldPulse]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const dotSize = Math.max(6, Math.round(size * scale));

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        {
          backgroundColor: resolveStatusDotToneColor(tone, colors),
          borderRadius: dotSize / 2,
          height: dotSize,
          width: dotSize,
        },
        animatedStyle,
        style,
      ]}
    />
  );
};