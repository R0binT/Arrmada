import { Pressable, View } from "react-native";

import type { LanguagePreference } from "@/i18n";
import { useI18n } from "@/i18n";
import { radii } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { Icon } from "@/ui/Icon";
import { pressScaleStyle, Surface, Text, useReduceMotion } from "@/ui";

const OPTIONS: readonly LanguagePreference[] = ["system", "fr", "en"];

/**
 * Language picker — same chip radiogroup language as the theme card: identity
 * glyph on the headline, accent-tinted selected chip with a checkmark.
 */
export const LanguagePreferenceCard = () => {
  const { colors } = useTheme();
  const { t, preference, setPreference } = useI18n();
  const { space, minTouchTarget } = useUiSize();
  const reduceMotion = useReduceMotion();

  const labelFor = (value: LanguagePreference): string => {
    switch (value) {
      case "system":
        return t("settings.languageSystem");
      case "fr":
        return t("settings.languageFr");
      case "en":
        return t("settings.languageEn");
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
        <Icon name="language" size={20} tone="accent" />
        <Text role="headline">{t("settings.language")}</Text>
      </View>
      <View
        accessibilityLabel={t("settings.languageA11y")}
        accessibilityRole="radiogroup"
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: space.sm,
        }}
      >
        {OPTIONS.map((option) => {
          const selected = preference === option;
          return (
            <Pressable
              key={option}
              accessibilityLabel={labelFor(option)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => void setPreference(option)}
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