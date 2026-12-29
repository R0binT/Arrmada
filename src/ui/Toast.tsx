import { useEffect, useRef } from "react";
import { Animated, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { motion, radii } from "@/lib/theme";
import type { Palette } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { useReduceMotion } from "@/ui/motion/use-reduce-motion";
import { Text } from "@/ui/Text";

/** Semantic tones for a toast — mirrors the warm cinema chip set. */
export type ToastTone = "neutral" | "accent" | "success" | "danger" | "warning" | "info";

export type ToastItem = {
  readonly id: string;
  readonly message: string;
  readonly tone?: ToastTone;
};

type ToastProps = {
  readonly message: string;
  readonly tone?: ToastTone;
  /** Auto-dismiss delay in ms; default 3000. Ignored when `onDismiss` is omitted. */
  readonly durationMs?: number;
  /** Called after `durationMs`; the owner should remove/hide this toast. */
  readonly onDismiss?: () => void;
  readonly style?: StyleProp<ViewStyle>;
};

type ToastStackProps = {
  /** Toasts to show, oldest → newest. Each needs a unique `id`. */
  readonly items: readonly ToastItem[];
  /** Called with an item's `id` after its auto-dismiss delay elapses. */
  readonly onDismiss: (id: string) => void;
  /** Auto-dismiss delay in ms applied to every item; default 3000. */
  readonly durationMs?: number;
};

type ToastToneStyle = {
  readonly backgroundColor: string;
  readonly borderColor: string;
  readonly labelColor: string;
};

/** Soft tint + colored label, palette-driven so dark and light both read well. */
const resolveToastToneStyle = (tone: ToastTone, colors: Palette): ToastToneStyle => {
  switch (tone) {
    case "neutral":
      return {
        backgroundColor: colors.bgElevated,
        borderColor: colors.borderStrong,
        labelColor: colors.text,
      };
    case "accent":
      return {
        backgroundColor: colors.accentMuted,
        borderColor: colors.accent,
        labelColor: colors.accent,
      };
    case "success":
      return {
        backgroundColor: colors.successMuted,
        borderColor: colors.success,
        labelColor: colors.success,
      };
    case "danger":
      return {
        backgroundColor: colors.dangerMuted,
        borderColor: colors.danger,
        labelColor: colors.danger,
      };
    case "warning":
      return {
        backgroundColor: colors.warningMuted,
        borderColor: colors.warning,
        labelColor: colors.warning,
      };
    case "info":
      return {
        backgroundColor: colors.infoMuted,
        borderColor: colors.info,
        labelColor: colors.info,
      };
  }
};

const DEFAULT_TOAST_MS = 3000;

/**
 * Toast — a single transient message pill.
 *
 * Fades + slides up into place (reduce-motion shortens the enter), then
 * auto-dismisses via `onDismiss` after `durationMs`. Render it inside a
 * Screen; for multiple messages at once use `ToastStack`.
 */
export const Toast = ({
  message,
  tone = "neutral",
  durationMs = DEFAULT_TOAST_MS,
  onDismiss,
  style,
}: ToastProps) => {
  const { colors } = useTheme();
  const reduceMotion = useReduceMotion();

  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;

  // Enter animation (re-runs when the message or tone changes).
  useEffect(() => {
    opacity.setValue(0);
    translateY.setValue(12);
    const enterDuration = reduceMotion ? motion.duration.fast : motion.duration.normal;
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: enterDuration,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: enterDuration,
        useNativeDriver: true,
      }),
    ]).start();
  }, [message, tone, reduceMotion, opacity, translateY]);

  // Auto-dismiss.
  useEffect(() => {
    if (onDismiss === undefined) return;
    const timer = setTimeout(() => onDismiss(), durationMs);
    return () => clearTimeout(timer);
  }, [message, durationMs, onDismiss]);

  const toneStyle = resolveToastToneStyle(tone, colors);

  return (
    <Animated.View
      style={[
        styles.toast,
        {
          backgroundColor: toneStyle.backgroundColor,
          borderColor: toneStyle.borderColor,
        },
        { opacity, transform: [{ translateY }] },
        style,
      ]}
      accessibilityLiveRegion="polite"
    >
      <Text role="label" style={{ color: toneStyle.labelColor }}>
        {message}
      </Text>
    </Animated.View>
  );
};

/**
 * ToastStack — renders several toasts stacked at the bottom-center of the
 * screen, each auto-dismissing independently. Place it once inside a Screen
 * (it positions itself absolutely) and drive it from your existing toast state:
 *
 *   const [toasts, setToasts] = useState<ToastItem[]>([]);
 *   const push = (message, tone) => {
 *     const id = `${Date.now()}`;
 *     setToasts((prev) => [...prev, { id, message, tone }]);
 *   };
 *   <ToastStack items={toasts} onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))} />
 *
 * Dismissal removes the item (instant unmount); the enter animation plays on
 * each new toast. Newest appears closest to the bottom edge.
 */
export const ToastStack = ({ items, onDismiss, durationMs = DEFAULT_TOAST_MS }: ToastStackProps) => {
  const { space } = useUiSize();

  return (
    <View
      style={[
        styles.stack,
        { bottom: space.lg, marginHorizontal: space.md, gap: space.sm },
      ]}
      pointerEvents="box-none"
    >
      {items.map((item) => (
        <Toast
          key={item.id}
          message={item.message}
          tone={item.tone}
          durationMs={durationMs}
          onDismiss={() => onDismiss(item.id)}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  toast: {
    borderWidth: 1,
    borderRadius: radii.md,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxWidth: "80%",
    alignSelf: "center",
  },
  stack: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
  },
});
