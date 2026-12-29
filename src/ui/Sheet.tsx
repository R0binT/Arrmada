import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Animated,
  Modal,
  PanResponder,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { t } from "@/i18n";
import { radii } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { sheetDismissDuration, sheetPresentDuration } from "@/ui/motion/presets";
import { useReduceMotion } from "@/ui/motion/use-reduce-motion";
import { Text } from "@/ui/Text";

/** Drag distance (px) past which a release dismisses the sheet. */
const DISMISS_THRESHOLD = 80;
/** Release velocity (px/ms) past which a fling dismisses the sheet. */
const DISMISS_VELOCITY = 0.55;
/** How far off-screen the sheet sits when hidden. */
const SHEET_OFFSCREEN = 400;
/** Vertical movement (px) before a touch is treated as a drag, not a tap. */
const DRAG_SLOP = 6;

type SheetProps = {
  readonly visible: boolean;
  /** Called whenever the user (or the auto-dismiss timer) asks to close. */
  readonly onRequestDismiss: () => void;
  readonly children: ReactNode;
  /** Optional title rendered at the top of the sheet (role `title`). */
  readonly title?: string;
  /** Sheet height cap as a percent of the window (1–100); default 85. */
  readonly maxHeightPercent?: number;
  /** Allow scrim-tap and drag-down dismissal; default true. */
  readonly dismissible?: boolean;
  /** Optional auto-dismiss delay in ms; fires `onRequestDismiss` after it elapses. */
  readonly autoDismissMs?: number;
  /** Show the grab-handle bar at the top; default true. */
  readonly dragHandle?: boolean;
  /** Additive: localized accessibility label for the scrim-dismiss control.
   * Defaults to the core dismiss string (t("core.sheetDismissA11y")). */
  readonly dismissLabel?: string;
  /** Additive: optional accessibility label for the grab handle (e.g. a
   * swipe gesture hint). Default undefined = no label. */
  readonly handleLabel?: string;
  readonly style?: StyleProp<ViewStyle>;
};

/**
 * Sheet — a reusable animated bottom-sheet / modal primitive.
 *
 * - Animated scrim backdrop + slide-up sheet (Animated, native driver), using
 *   the shared `sheetPresentDuration` / `sheetDismissDuration` motion presets.
 * - Reduce-motion aware: durations collapse to `motion.duration.instant`.
 * - Bottom safe-area is reserved inside the sheet, above the home indicator.
 * - Optional drag-down-to-dismiss (PanResponder that only claims vertical
 *   drags, so child buttons still receive taps) and scrim-tap dismissal.
 * - Optional auto-dismiss timer.
 * - `dismissLabel` overrides the scrim control's accessibility label
 *   (defaults to the localized core dismiss string); `handleLabel` optionally
 *   labels the grab handle (e.g. a swipe-down gesture hint).
 *
 * Intended to replace the ad-hoc MediaQuickSheet / ReleasePickerSheet /
 * AudioChoiceSheet modals. Render it once per screen and toggle `visible`.
 *
 *   const [open, setOpen] = useState(false);
 *   <Sheet visible={open} onRequestDismiss={() => setOpen(false)} title="Pick a release">
 *     …rows…
 *   </Sheet>
 */
export const Sheet = ({
  visible,
  onRequestDismiss,
  children,
  title,
  maxHeightPercent = 85,
  dismissible = true,
  autoDismissMs,
  dragHandle = true,
  dismissLabel = t("core.sheetDismissA11y"),
  handleLabel,
  style,
}: SheetProps) => {
  const { colors } = useTheme();
  const { space } = useUiSize();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();

  const scrimOpacity = useRef(new Animated.Value(0)).current;
  const sheetOpacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(SHEET_OFFSCREEN)).current;
  const [rendered, setRendered] = useState(false);

  const presentDuration = sheetPresentDuration(reduceMotion);
  const dismissDuration = sheetDismissDuration(reduceMotion);

  // Keep the latest dismiss callback reachable from the PanResponder closure.
  const dismissRef = useRef(onRequestDismiss);
  dismissRef.current = onRequestDismiss;

  // Present: fade the scrim in and slide the sheet up.
  useEffect(() => {
    if (!visible) return;
    scrimOpacity.stopAnimation();
    sheetOpacity.stopAnimation();
    translateY.stopAnimation();
    setRendered(true);
    Animated.parallel([
      Animated.timing(scrimOpacity, {
        toValue: 1,
        duration: presentDuration,
        useNativeDriver: true,
      }),
      Animated.timing(sheetOpacity, {
        toValue: 1,
        duration: presentDuration,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: presentDuration,
        useNativeDriver: true,
      }),
    ]).start();
  }, [visible, presentDuration]);

  // Dismiss: animate out, then unmount the modal.
  useEffect(() => {
    if (visible || !rendered) return;
    scrimOpacity.stopAnimation();
    sheetOpacity.stopAnimation();
    translateY.stopAnimation();
    Animated.parallel([
      Animated.timing(scrimOpacity, {
        toValue: 0,
        duration: dismissDuration,
        useNativeDriver: true,
      }),
      Animated.timing(sheetOpacity, {
        toValue: 0,
        duration: dismissDuration,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: SHEET_OFFSCREEN,
        duration: dismissDuration,
        useNativeDriver: true,
      }),
    ]).start(() => setRendered(false));
  }, [visible, rendered, dismissDuration]);

  // Auto-dismiss (optional).
  useEffect(() => {
    if (!visible || autoDismissMs === undefined) return;
    const timer = setTimeout(() => dismissRef.current(), autoDismissMs);
    return () => clearTimeout(timer);
  }, [visible, autoDismissMs]);

  // Drag-to-dismiss: only claims vertical drags so child taps still work.
  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_event, gesture) =>
          dismissible && Math.abs(gesture.dy) > DRAG_SLOP && Math.abs(gesture.dx) < 10,
        onPanResponderMove: (_event, gesture) => {
          if (dismissible) translateY.setValue(Math.max(0, gesture.dy));
        },
        onPanResponderRelease: (_event, gesture) => {
          if (!dismissible) return;
          const shouldDismiss =
            gesture.dy > DISMISS_THRESHOLD || gesture.vy > DISMISS_VELOCITY;
          if (shouldDismiss) {
            dismissRef.current();
          } else {
            Animated.timing(translateY, {
              toValue: 0,
              duration: dismissDuration,
              useNativeDriver: true,
            }).start();
          }
        },
      }),
    [dismissible, dismissDuration, translateY],
  );

  return (
    <Modal
      visible={rendered}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={dismissible ? () => dismissRef.current() : undefined}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { opacity: scrimOpacity, backgroundColor: colors.scrim },
        ]}
      >
        {dismissible ? (
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => dismissRef.current()}
            accessibilityRole="button"
            accessibilityLabel={dismissLabel}
          />
        ) : null}
      </Animated.View>

      <Animated.View
        style={[
          styles.wrap,
          {
            opacity: sheetOpacity,
            transform: [{ translateY }],
            maxHeight: `${Math.min(100, Math.max(1, maxHeightPercent))}%`,
          },
          style,
        ]}
      >
        <View
          {...pan.panHandlers}
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              borderTopLeftRadius: radii.lg,
              borderTopRightRadius: radii.lg,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          {dragHandle ? (
            <View
              accessibilityLabel={handleLabel}
              style={[styles.handle, { backgroundColor: colors.handle }]}
            />
          ) : null}
          {title !== undefined ? (
            <Text role="title" style={styles.title}>
              {title}
            </Text>
          ) : null}
          <View style={[styles.content, { paddingHorizontal: space.md }]}>
            {children}
          </View>
          <View style={{ paddingBottom: Math.max(insets.bottom, space.md) }} />
        </View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  sheet: {
    borderWidth: 1,
  },
  handle: {
    height: 4,
    width: 48,
    borderRadius: 9999,
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 6,
  },
  title: {
    marginBottom: 8,
  },
  content: {
    paddingTop: 4,
  },
});
