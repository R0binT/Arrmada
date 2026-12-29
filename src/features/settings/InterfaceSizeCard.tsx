import { Pressable, View } from "react-native";

import { useI18n } from "@/i18n";
import { radii } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import type { UiSizeId } from "@/lib/ui-size";
import { UI_SIZE_IDS } from "@/lib/ui-size";
import { Icon } from "@/ui/Icon";
import { pressScaleStyle, Surface, Text, useReduceMotion } from "@/ui";

/**
 * Interface-size picker — same chip radiogroup language as the theme and
 * language cards: identity glyph on the headline, accent-tinted selected
 * chip with a checkmark.
 */
export const InterfaceSizeCard = () => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { size, setSize, space, minTouchTarget } = useUiSize();
  const reduceMotion = useReduceMotion();

  const labelFor = (value: UiSizeId): string => {
    switch (value) {
      case "compact":
        return t("settings.uiSizeCompact");
      case "normal":
        return t("settings.uiSizeNormal");
      case "comfortable":
        return t("settings.uiSizeComfortable");
      default: {
        const _exhaustive: never = value;
        return _exhaustive;
      }
    }
  };

  return (
    <Surface
      padded
      radius="lg"
      style={{ gap: space.md, marginBottom: space.md }}
      tone="raised"
    >
      <View style={[styles.headlineRow, { gap: space.sm }]}>
        <Icon name="expand-outline" size={20} tone="accent" />
        <Text role="headline">{t("settings.uiSize")}</Text>
      </View>
      <View
        accessibilityLabel={t("settings.uiSizeA11y")}
        accessibilityRole="radiogroup"
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: space.sm,
        }}
      >
        {UI_SIZE_IDS.map((option) => {
          const selected = size === option;
          return (
            <Pressable
              key={option}
              accessibilityLabel={labelFor(option)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => void setSize(option)}
              style={({ pressed }) => [
                styles.chip,
                {
                  gap: space.xs,
                  borderColor: selected ? colors.accent : colors.borderStrong,
                  borderRadius: radii.md,
                  borderWidth: 1,
                  backgroundColor: selected
                    ? colors.accentMuted
                    : "transparent",
                  minHeight: minTouchTarget,
                  paddingHorizontal: space.md,
                },
                pressScaleStyle(pressed, reduceMotion),
              ]}
            >
              {selected ? <Icon name="checkmark" size={14} tone="accent" /> : null}
              <Text role="label" tone={selected ? "accent" : "muted"}>
                {labelFor(option)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Surface>
  );
};

const styles = {
  headlineRow: {
    alignItems: "center",
    flexDirection: "row",
  },
  chip: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
  },
} as const;