import { Pressable, StyleSheet, View } from "react-native";

import { useOfflineStatus } from "@/offline/use-offline-status";
import { t } from "@/i18n";
import { elevation } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { Icon, type IconName, type IconTone } from "@/ui/Icon";
import { pressScaleStyle } from "@/ui/motion/presets";
import { useReduceMotion } from "@/ui/motion/use-reduce-motion";
import { Surface } from "@/ui/Surface";
import { Text } from "@/ui/Text";
import type { ChipTone } from "@/ui/variant-styles";
import { resolveChipToneStyle } from "@/ui/variant-styles";

type ErrorBannerProps = {
  readonly message: string;
  readonly onRetry?: () => void;
  readonly onSettings?: () => void;
  /** Additive: override severity. Defaults to danger, or info when the device is offline. */
  readonly tone?: ChipTone;
  /** Additive: explicit Ionicons glyph. Defaults follow the tone / offline state. */
  readonly iconName?: IconName;
};

const resolveBannerIconTone = (tone: ChipTone): IconTone => {
  switch (tone) {
    case "accent":
      return "accent";
    case "success":
      return "success";
    case "danger":
      return "danger";
    case "warning":
      return "warning";
    case "info":
      return "info";
    case "neutral":
    default:
      return "muted";
  }
};

const resolveBannerLabelTone = (
  tone: ChipTone,
): "default" | "accent" | "danger" | "success" => {
  switch (tone) {
    case "accent":
      return "accent";
    case "success":
      return "success";
    case "danger":
      return "danger";
    case "warning":
    case "info":
    case "neutral":
    default:
      return "default";
  }
};

const resolveBannerToneIcon = (tone: ChipTone): IconName => {
  switch (tone) {
    case "danger":
    case "warning":
      return "alert-circle";
    case "info":
      return "information-circle";
    case "success":
      return "checkmark-circle";
    case "accent":
    case "neutral":
    default:
      return "alert-circle";
  }
};

export const ErrorBanner = ({
  message,
  onRetry,
  onSettings,
  tone: toneProp,
  iconName: iconNameProp,
}: ErrorBannerProps) => {
  const { colors } = useTheme();
  const { minTouchTarget, space } = useUiSize();
  const reduceMotion = useReduceMotion();
  const { device } = useOfflineStatus();

  const isDeviceOffline = device === "offline";
  const tone = toneProp ?? (isDeviceOffline ? "info" : "danger");
  const toneStyle = resolveChipToneStyle(tone, colors);
  const iconName =
    iconNameProp ??
    (isDeviceOffline && !toneProp ? "wifi-outline" : resolveBannerToneIcon(tone));

  return (
    <Surface
      padded
      radius="md"
      style={[
        {
          backgroundColor: toneStyle.backgroundColor,
          borderColor: toneStyle.borderColor,
          ...elevation.low,
          gap: space.md,
        },
      ]}
      tone="raised"
    >
      {/* Alert scope covers icon + message only; the action buttons stay
          outside so screen readers can still reach them individually. */}
      <View
        accessibilityRole="alert"
        accessible
        style={[styles.row, { gap: space.sm }]}
      >
        <Icon name={iconName} size={18} tone={resolveBannerIconTone(tone)} />
        <Text role="body" style={[styles.message, { flex: 1 }]}>
          {message}
        </Text>
      </View>
      <View style={[styles.actions, { gap: space.md }]}>
        {onRetry ? (
          <Pressable
            accessibilityLabel={t("error.retry")}
            accessibilityRole="button"
            hitSlop={8}
            onPress={onRetry}
            style={({ pressed }) => [
              styles.action,
              { minHeight: minTouchTarget },
              pressScaleStyle(pressed, reduceMotion),
            ]}
          >
            <Icon name="refresh" size={14} tone={resolveBannerIconTone(tone)} />
            <Text role="label" style={styles.actionLabel} tone={resolveBannerLabelTone(tone)}>
              {t("error.retry")}
            </Text>
          </Pressable>
        ) : null}
        {onRetry && onSettings ? (
          <View
            style={[
              styles.divider,
              { backgroundColor: colors.borderMuted, height: 16, width: 1 },
            ]}
          />
        ) : null}
        {onSettings ? (
          <Pressable
            accessibilityLabel={t("error.openSettingsA11y")}
            accessibilityRole="button"
            hitSlop={8}
            onPress={onSettings}
            style={({ pressed }) => [
              styles.action,
              { minHeight: minTouchTarget },
              pressScaleStyle(pressed, reduceMotion),
            ]}
          >
            <Icon name="cog" size={14} tone={resolveBannerIconTone(tone)} />
            <Text role="label" style={styles.actionLabel} tone={resolveBannerLabelTone(tone)}>
              {t("action.settings")}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </Surface>
  );
};

const styles = StyleSheet.create({
  row: {
    alignItems: "flex-start",
  },
  actions: {
    alignItems: "center",
    flexDirection: "row",
  },
  action: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
  },
  divider: {},
  message: {},
  actionLabel: {},
});