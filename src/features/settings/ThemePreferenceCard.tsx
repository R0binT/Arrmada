import { Pressable, View } from "react-native";

import { useI18n } from "@/i18n";
import { radii } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { THEME_MODE_IDS, type ThemeMode } from "@/lib/theme/theme-mode";
import { useUiSize } from "@/lib/UiSizeProvider";
import { Icon } from "@/ui/Icon";
import { pressScaleStyle, Surface, Text, useReduceMotion } from "@/ui";

/**
 * Theme picker — a raised dark card with an identity glyph and a radiogroup of
 * chips. The selected chip fills with the accent tint, borders in accent, and
 * carries a checkmark so the current mode reads instantly.
 */
export const ThemePreferenceCard = () => {
  const { colors, mode, setMode } = useTheme();
  const { t } = useI18n();
  const { space, minTouchTarget } = useUiSize();
  const reduceMotion = useReduceMotion();

  const labelFor = (value: ThemeMode): string => {
    switch (value) {
      case "system":
        return t("settings.themeSystem");
      case "dark":
        return t("settings.themeDark");
      case "light":
        return t("settings.themeLight");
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
        <Icon name="color-palette-outline" size={20} tone="accent" />
        <Text role="headline">{t("settings.appearance")}</Text>
      </View>
      <View
        accessibilityLabel={t("settings.themeA11y")}
        accessibilityRole="radiogroup"
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: space.sm,
        }}
      >
        {THEME_MODE_IDS.map((option) => {
          const selected = mode === option;
          return (
            <Pressable
              key={option}
              accessibilityLabel={labelFor(option)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => void setMode(option)}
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