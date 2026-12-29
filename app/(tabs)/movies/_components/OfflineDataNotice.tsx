import { useI18n } from "@/i18n";
import { useUiSize } from "@/lib/UiSizeProvider";
import { Button, Icon, Surface, Text } from "@/ui";
import { StyleSheet, View } from "react-native";

type OfflineDataNoticeProps = {
  readonly onRetry: () => void;
};

/**
 * Calm offline state for library index pages: shown when the device has no
 * network AND there is no cached library to render, instead of a scary error
 * banner. The global OfflineBanner (app/_layout) covers the "offline but
 * cached data exists" case.
 */
export const OfflineDataNotice = ({ onRetry }: OfflineDataNoticeProps) => {
  const { t } = useI18n();
  const { space: scaledSpace } = useUiSize();

  return (
    <View style={[styles.root, { gap: scaledSpace.md }]}>
      <Surface padded radius="lg" tone="raised">
        <View style={[styles.row, { gap: scaledSpace.sm }]}>
          <Icon name="cloud-offline-outline" size={22} tone="muted" />
          <Text role="body" style={{ flex: 1 }}>
            {t("offline.deviceOffline")}
          </Text>
        </View>
      </Surface>
      <Button onPress={onRetry} variant="ghostAccent">
        {t("action.retry")}
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {},
  row: {
    alignItems: "center",
  },
});