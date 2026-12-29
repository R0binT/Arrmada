import { useMemo } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import type { ReleaseOffer } from "@/arr-client";
import { formatBytes } from "@/components/format";
import { sortReleaseOffers } from "@/features/releases/filter-season-releases";
import { useI18n } from "@/i18n";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { Button, Sheet, Text } from "@/ui";

export type ReleasePickerSheetProps = {
  readonly visible: boolean;
  readonly loading: boolean;
  readonly errorMessage?: string;
  readonly releases: readonly ReleaseOffer[];
  readonly grabbingGuid?: string;
  readonly onSelect: (release: ReleaseOffer) => void;
  readonly onDismiss: () => void;
  readonly onRetry?: () => void;
};

/**
 * Release picker sheet — built on the shared `Sheet` primitive (scrim,
 * slide-up, drag-to-dismiss and reduce-motion come from Sheet). The rows
 * keep the release decision language: quality · size · seeders · indexer ·
 * languages, with rejected offers dimmed and the reason surfaced.
 */
export const ReleasePickerSheet = ({
  visible,
  loading,
  errorMessage,
  releases,
  grabbingGuid,
  onSelect,
  onDismiss,
  onRetry,
}: ReleasePickerSheetProps) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { space } = useUiSize();
  const sortedReleases = useMemo(
    () => sortReleaseOffers(releases),
    [releases],
  );
  const isGrabbing = grabbingGuid !== undefined;

  const renderReleaseRow = ({ item }: { readonly item: ReleaseOffer }) => {
    const metaParts = [
      item.qualityName,
      formatBytes(item.size),
      item.seeders !== undefined
        ? t("release.seeders", { count: item.seeders })
        : undefined,
      item.indexer || undefined,
      item.languageNames.length > 0
        ? item.languageNames.join(", ")
        : undefined,
    ].filter((part): part is string => part !== undefined && part.length > 0);
    const meta = metaParts.join(" · ");
    const firstRejectionReason = item.rejectionReasons[0];
    const isThisGrabbing = grabbingGuid === item.guid;

    if (item.rejected) {
      return (
        <View style={[styles.row, { borderBottomColor: colors.borderMuted, paddingVertical: space.sm }]}>
          <Text numberOfLines={2} role="body" tone="muted">
            {item.title}
          </Text>
          {meta.length > 0 ? (
            <Text role="caption" tone="muted">
              {meta}
            </Text>
          ) : null}
          <Text role="caption" tone="muted">
            {t("release.rejected")}
            {firstRejectionReason !== undefined
              ? `: ${firstRejectionReason}`
              : ""}
          </Text>
        </View>
      );
    }

    return (
      <Pressable
        accessibilityLabel={meta.length > 0 ? `${item.title}. ${meta}` : item.title}
        accessibilityRole="button"
        disabled={isGrabbing}
        onPress={() => {
          onSelect(item);
        }}
        style={({ pressed }) => [
          styles.row,
          {
            borderBottomColor: colors.borderMuted,
            opacity: isGrabbing && !isThisGrabbing ? 0.5 : pressed ? 0.7 : 1,
            paddingVertical: space.sm,
          },
        ]}
      >
        <View style={styles.rowHeader}>
          <Text numberOfLines={2} role="body" style={styles.rowTitle}>
            {item.title}
          </Text>
          {isThisGrabbing ? (
            <ActivityIndicator color={colors.accent} size="small" />
          ) : null}
        </View>
        {meta.length > 0 ? (
          <Text role="caption" tone="muted">
            {meta}
          </Text>
        ) : null}
      </Pressable>
    );
  };

  const renderBody = () => {
    if (loading) {
      return (
        <View style={[styles.centered, { gap: space.sm, paddingVertical: space.lg }]}>
          <ActivityIndicator color={colors.accent} />
          <Text role="body" tone="muted">
            {t("release.loading")}
          </Text>
        </View>
      );
    }
    if (errorMessage !== undefined && errorMessage.length > 0) {
      return (
        <View style={{ gap: space.sm, paddingVertical: space.md }}>
          <Text role="body" tone="danger">
            {errorMessage}
          </Text>
          {onRetry !== undefined ? (
            <Button onPress={onRetry} variant="secondary">
              {t("action.retry")}
            </Button>
          ) : null}
        </View>
      );
    }
    if (sortedReleases.length === 0) {
      return (
        <View style={{ paddingVertical: space.md }}>
          <Text role="body" tone="muted">
            {t("release.noOffers")}
          </Text>
        </View>
      );
    }
    return (
      <FlatList
        data={sortedReleases}
        keyExtractor={(item) => `${item.indexerId}-${item.guid}`}
        renderItem={renderReleaseRow}
        style={styles.list}
      />
    );
  };

  return (
    <Sheet
      onRequestDismiss={onDismiss}
      title={t("release.pickerTitle")}
      visible={visible}
    >
      <View style={{ gap: space.sm }}>
        {renderBody()}
        <Button onPress={onDismiss} style={styles.fullWidth} variant="ghost">
          {t("action.cancel")}
        </Button>
      </View>
    </Sheet>
  );
};

const styles = StyleSheet.create({
  list: {
    flexGrow: 0,
    flexShrink: 1,
  },
  centered: {
    alignItems: "center",
  },
  row: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  rowTitle: {
    flex: 1,
  },
  fullWidth: {
    alignSelf: "stretch",
  },
});
