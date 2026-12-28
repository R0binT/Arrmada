import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useI18n } from "@/i18n";
import { radii } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { selectOfflineBanner } from "@/offline/offline-ui-selectors";
import { useOfflineStatus } from "@/offline/use-offline-status";
import {
  useOutboxCorrupt,
  useOutboxPendingCount,
} from "@/offline/use-outbox-items";
import { Text } from "@/ui";

/**
 * Global, discreet status strip for device offline, Arr unreachable, or queued work.
 */
export const OfflineBanner = () => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { space } = useUiSize();
  const insets = useSafeAreaInsets();
  const status = useOfflineStatus();
  const pendingCount = useOutboxPendingCount();
  const outboxCorrupt = useOutboxCorrupt();
  const banner = selectOfflineBanner(status, pendingCount);
  if (!banner.visible && !outboxCorrupt) {
    return null;
  }
  const lines = banner.visible
    ? banner.lines.map((line) =>
        line.count === undefined
          ? t(line.key)
          : t(line.key, { count: line.count }),
      )
    : [];
  if (outboxCorrupt) {
    lines.push(t("offline.outboxCorrupt"));
  }
  const message = lines.join(" · ");
  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={[
        styles.bar,
        {
          backgroundColor: colors.surfaceRaised,
          borderBottomColor: colors.borderSubtle,
          paddingBottom: space.xs,
          paddingHorizontal: space.md,
          paddingTop: Math.max(insets.top, space.xs),
        },
      ]}
    >
      <Text role="caption" tone="muted">
        {message}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomLeftRadius: radii.sm,
    borderBottomRightRadius: radii.sm,
  },
});
