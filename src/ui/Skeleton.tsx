import { useEffect } from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { motion, radii } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useReduceMotion } from "@/ui/motion/use-reduce-motion";

type SkeletonProps = {
  readonly width?: number | `${number}%`;
  readonly height: number;
  readonly borderRadius?: number;
  /** Pulse animation; set to false for a static block. Reduce-motion always wins. */
  readonly animate?: boolean;
  readonly style?: StyleProp<ViewStyle>;
};

export const Skeleton = ({
  width = "100%",
  height,
  borderRadius = radii.md,
  animate = true,
  style,
}: SkeletonProps) => {
  const reduceMotion = useReduceMotion();
  const { colors } = useTheme();
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    if (reduceMotion || !animate) {
      opacity.value = 0.65;
      return;
    }
    opacity.value = withRepeat(
      withTiming(0.85, { duration: motion.duration.slow * 2 }),
      -1,
      true,
    );
  }, [opacity, reduceMotion, animate]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        { width, height, borderRadius, backgroundColor: colors.surfaceRaised },
        animatedStyle,
        style,
      ]}
    />
  );
};