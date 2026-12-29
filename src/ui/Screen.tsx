import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";

type ScreenProps = {
  readonly children: ReactNode;
  /** Render content inside a ScrollView instead of a plain View. */
  readonly scroll?: boolean;
  /**
   * Optional header slot rendered full-width directly below the top safe area
   * and above the content. It receives the same horizontal padding as the
   * content so a sticky title bar lines up with the page. For full-bleed
   * headers (hero images, immersive backdrops) render them inside `children`
   * instead — this slot is for the sticky chrome, not the hero.
   */
  readonly header?: ReactNode;
  /**
   * Reserve room for the home indicator / bottom gesture bar. Defaults to
   * `true` so content never hides under the inset; pass `false` for
   * full-bleed layouts that manage their own bottom spacing.
   */
  readonly bottomInset?: boolean;
  /** Horizontal content padding in pixels; defaults to the scaled `space.md`. */
  readonly horizontalPadding?: number;
  /** Extra styling applied to the root SafeAreaView. */
  readonly style?: StyleProp<ViewStyle>;
};

/**
 * Screen — the app-wide page backbone.
 *
 * - Top/left/right safe-area insets are handled by SafeAreaView.
 * - Bottom safe-area is handled here (not via a SafeAreaView edge) so both the
 *   scroll and non-scroll paths reserve home-indicator space correctly.
 * - Horizontal padding is consistent across scroll and non-scroll modes.
 *
 * Source of truth: this file. `@/components/Screen` re-exports it, and app
 * routes import `Screen` from `@/components`.
 */
export const Screen = ({
  children,
  scroll = false,
  header,
  bottomInset = true,
  horizontalPadding,
  style,
}: ScreenProps) => {
  const { space } = useUiSize();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const hPad = horizontalPadding ?? space.md;
  const topPad = space.md;
  const bottomPad = bottomInset ? Math.max(insets.bottom, space.md) : space.md;

  const contentStyle: ViewStyle = {
    paddingHorizontal: hPad,
    paddingTop: topPad,
    paddingBottom: bottomPad,
  };

  const bg = { backgroundColor: colors.bg };
  const headerStyle: ViewStyle = { paddingHorizontal: hPad };

  if (scroll) {
    return (
      <SafeAreaView edges={["top", "left", "right"]} style={[styles.safe, bg, style]}>
        {header !== undefined ? <View style={headerStyle}>{header}</View> : null}
        <ScrollView
          contentContainerStyle={[styles.scrollContent, contentStyle]}
          keyboardShouldPersistTaps="handled"
          style={[styles.scroll, bg]}
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={[styles.safe, bg, style]}>
      {header !== undefined ? <View style={headerStyle}>{header}</View> : null}
      <View style={[styles.content, contentStyle, bg]}>{children}</View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
