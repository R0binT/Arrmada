import type { LibraryFilter } from "@/features/library/filter-library-items";
import { resolveLibraryFilterChipStyle } from "@/features/library/library-filter-chip-style";
import { useI18n } from "@/i18n";
import { radii } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { pressScaleStyle, useReduceMotion, Text } from "@/ui";
import { Pressable, ScrollView, StyleSheet } from "react-native";

type LibraryFilterChipsProps = {
  readonly chips: readonly { readonly key: LibraryFilter; readonly label: string }[];
  readonly activeKey: LibraryFilter;
  readonly onSelect: (key: LibraryFilter) => void;
};

/**
 * Horizontal filter-chip rail shared by the movies & series index pages.
 * Chips keep the library filter language (same keys, tones, active fill) so
 * both tabs feel like one product; every chip is at least the 44px touch
 * target and press feedback respects reduce-motion.
 */
export const LibraryFilterChips = ({
  chips,
  activeKey,
  onSelect,
}: LibraryFilterChipsProps) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { minTouchTarget, space: scaledSpace } = useUiSize();
  const reduceMotion = useReduceMotion();

  return (
    <ScrollView
      contentContainerStyle={[
        styles.row,
        { gap: scaledSpace.xs, paddingRight: scaledSpace.md },
      ]}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={[styles.bar, { marginBottom: scaledSpace.sm }]}
    >
      {chips.map((chip) => {
        const isActive = chip.key === activeKey;
        const chipStyle = resolveLibraryFilterChipStyle(colors, chip.key, isActive);
        return (
          <Pressable
            accessibilityLabel={t("filter.byA11y", { label: chip.label })}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
            key={chip.key}
            onPress={() => onSelect(chip.key)}
            style={({ pressed }) => [
              styles.chip,
              {
                minHeight: minTouchTarget,
                paddingHorizontal: scaledSpace.sm,
                paddingVertical: scaledSpace.xs,
              },
              chipStyle.container,
              pressScaleStyle(pressed, reduceMotion),
            ]}
          >
            <Text role="label" style={{ color: chipStyle.labelColor }}>
              {chip.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  bar: {
    // RN >= 0.86 composes a base `flexGrow: 1, flexShrink: 1` onto every
    // ScrollView (see ScrollView.js `baseHorizontal`). Inside the library
    // page column that makes this rail stretch and steal roughly half the
    // viewport from the poster grid, so pin it back to its content height.
    flexGrow: 0,
    flexShrink: 0,
  },
  row: {
    alignItems: "center",
  },
  chip: {
    borderRadius: radii.full,
    borderWidth: 1,
    justifyContent: "center",
  },
});