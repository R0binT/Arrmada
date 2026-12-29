import { Pressable, StyleSheet, View } from "react-native";

import { useI18n } from "@/i18n";
import { useUiSize } from "@/lib/UiSizeProvider";
import { Icon, type IconName } from "@/ui/Icon";
import { pressScaleStyle, Surface, Text, useReduceMotion } from "@/ui";

type SettingsNavRowProps = {
  readonly title: string;
  readonly hint: string;
  readonly accessibilityLabel: string;
  readonly onPress: () => void;
  /** Optional leading identity glyph (Ionicons) so each section reads at a glance. */
  readonly iconName?: IconName;
};

/**
 * Cinematic settings row: raised dark surface, an optional identity glyph on
 * the left, copy in the middle, and a chevron affordance on the right. The
 * whole row is one press target (≥ minTouchTarget) with a reduce-motion
 * press scale.
 */
export const SettingsNavRow = ({
  title,
  hint,
  accessibilityLabel,
  onPress,
  iconName,
}: SettingsNavRowProps) => {
  const { space, minTouchTarget } = useUiSize();
  const reduceMotion = useReduceMotion();

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.rowPressable,
        pressScaleStyle(pressed, reduceMotion),
      ]}
    >
      <Surface
        radius="md"
        style={[
          styles.row,
          {
            gap: space.md,
            minHeight: minTouchTarget,
            paddingHorizontal: space.md,
            paddingVertical: space.md,
          },
        ]}
        tone="raised"
      >
        {iconName !== undefined ? (
          <Icon name={iconName} size={22} tone="accent" />
        ) : null}
        <View style={styles.copy}>
          <Text role="headline">{title}</Text>
          <Text role="caption" style={{ marginTop: space.xs }} tone="muted">
            {hint}
          </Text>
        </View>
        <Icon name="chevron-forward" size={18} tone="faint" />
      </Surface>
    </Pressable>
  );
};

type SettingsBackRowProps = {
  readonly onPress: () => void;
};

/**
 * Back affordance for the services / preferences subpages: a quiet arrow-back
 * glyph plus the localized label, as a single ≥ minTouchTarget press target.
 */
export const SettingsBackRow = ({ onPress }: SettingsBackRowProps) => {
  const { t } = useI18n();
  const { space, minTouchTarget } = useUiSize();
  const reduceMotion = useReduceMotion();

  return (
    <Pressable
      accessibilityLabel={t("action.back")}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        {
          alignSelf: "flex-start",
          justifyContent: "center",
          marginBottom: space.md,
          minHeight: minTouchTarget,
          paddingVertical: space.xs,
        },
        pressScaleStyle(pressed, reduceMotion),
      ]}
    >
      <View style={[styles.backRow, { gap: space.sm }]}>
        <Icon name="arrow-back" size={18} tone="accent" />
        <Text role="label" tone="accent">
          {t("action.back")}
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  rowPressable: {
    alignSelf: "stretch",
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
  },
  backRow: {
    alignItems: "center",
    flexDirection: "row",
  },
  copy: {
    flex: 1,
  },
});