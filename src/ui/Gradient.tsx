import type { ReactNode } from "react";
import { LinearGradient, type LinearGradientPoint } from "expo-linear-gradient";
import type { ColorValue, StyleProp, ViewStyle } from "react-native";

import type { GradientDirection } from "@/ui/gradients";

type GradientProps = {
  /** At least two color stops, first → last along the axis. */
  readonly colors: readonly [ColorValue, ColorValue, ...ColorValue[]];
  /** Gradient axis; defaults to vertical (top → bottom). */
  readonly direction?: GradientDirection;
  /** Optional per-stop locations (0..1), same length as `colors`. */
  readonly locations?: readonly [number, number, ...number[]] | null;
  readonly style?: StyleProp<ViewStyle>;
  readonly children?: ReactNode;
};

const VERTICAL_AXIS = {
  start: { x: 0.5, y: 0 } satisfies LinearGradientPoint,
  end: { x: 0.5, y: 1 } satisfies LinearGradientPoint,
};

const HORIZONTAL_AXIS = {
  start: { x: 0, y: 0.5 } satisfies LinearGradientPoint,
  end: { x: 1, y: 0.5 } satisfies LinearGradientPoint,
};

/**
 * Gradient — a thin wrapper over expo-linear-gradient with a cinema-friendly
 * axis vocabulary. Pair it with the tokens in `@/ui/gradients`:
 *
 *   const { colors } = useTheme();
 *   <Gradient {...heroScrim(colors)} style={StyleSheet.absoluteFill} />
 */
export const Gradient = ({
  colors,
  direction = "vertical",
  locations,
  style,
  children,
}: GradientProps) => {
  const axis = direction === "horizontal" ? HORIZONTAL_AXIS : VERTICAL_AXIS;
  return (
    <LinearGradient
      colors={colors}
      locations={locations}
      start={axis.start}
      end={axis.end}
      style={style}
    >
      {children}
    </LinearGradient>
  );
};
