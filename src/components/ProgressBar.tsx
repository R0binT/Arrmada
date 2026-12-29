import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { motion } from "@/lib/theme";
import type { Palette } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useReduceMotion } from "@/ui/motion/use-reduce-motion";

export type ProgressBarTone =
  | "accent"
  | "info"
  | "success"
  | "warning"
  | "danger"
  | "muted";

type ProgressBarProps = {
  readonly progress: number;
  readonly height?: number;
  /** Additive: fill semantics. Defaults to accent. */
  readonly tone?: ProgressBarTone;
};

const clampProgress = (value: number): number => Math.min(1, Math.max(0, value));

export const resolveProgressToneColor = (
  tone: ProgressBarTone,
  colors: Palette,
): string => {
  switch (tone) {
    case "info":
      return colors.info;
    case "success":
      return colors.success;
    case "warning":
      return colors.warning;
    case "danger":
      return colors.danger;
    case "muted":
      return colors.textMuted;
    case "accent":
    default:
      return colors.accent;
  }
};

export const ProgressBar = ({
  progress,
  height = 4,
  tone = "accent",
}: ProgressBarProps) => {
  const { colors } = useTheme();
  const reduceMotion = useReduceMotion();
  const animatedProgress = useSharedValue(clampProgress(progress));

  useEffect(() => {
    const target = clampProgress(progress);
    if (reduceMotion) {
      animatedProgress.value = target;
      return;
    }
    animatedProgress.value = withTiming(target, {
      duration: motion.duration.normal,
    });
  }, [animatedProgress, progress, reduceMotion]);

  const fillStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: animatedProgress.value }],
  }));

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: 0,
        max: 100,
        now: Math.round(clampProgress(progress) * 100),
      }}
      style={[
        styles.track,
        { backgroundColor: colors.borderSubtle, height, borderRadius: height / 2 },
      ]}
    >
      <Animated.View
        style={[
          styles.fill,
          {
            backgroundColor: resolveProgressToneColor(tone, colors),
            height,
            borderRadius: height / 2,
          },
          fillStyle,
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  track: {
    overflow: "hidden",
    width: "100%",
  },
  fill: {
    transformOrigin: "left",
    width: "100%",
  },
});