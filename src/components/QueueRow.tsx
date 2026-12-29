import { Pressable, StyleSheet, View } from "react-native";

import type { QueueItem } from "@/arr-client";
import { ArrRemoteImage } from "@/components/ArrRemoteImage";
import { formatBytes, formatEta } from "@/components/format";
import { IconButton } from "@/components/IconButton";
import { ProgressBar } from "@/components/ProgressBar";
import { StatusChip } from "@/components/StatusChip";
import { t } from "@/i18n";
import { radii } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { Surface, Text } from "@/ui";

type QueueRowProps = {
  readonly item: QueueItem;
  readonly onPause?: () => void;
  readonly onRemove: () => void;
  /** Re-queue a failed download (Arr "grab"). Only offered when retryable. */
  readonly onRetry?: () => void;
  readonly onPress?: () => void;
};

export const QueueRow = ({ item, onPause, onRemove, onRetry, onPress }: QueueRowProps) => {
  const { colors } = useTheme();
  const { space, scale } = useUiSize();
  const downloaded = item.size - item.sizeLeft;
  const percent = Math.round(item.progress * 100);
  const isPaused = item.status === "paused";
  const showPause = item.canPause && onPause !== undefined;
  const showRetry = item.status === "failed" && item.canGrab && onRetry !== undefined;
  const posterWidth = Math.round(36 * scale);
  const posterHeight = Math.round(54 * scale);

  return (
    <Surface
      radius="md"
      style={[
        styles.card,
        {
          gap: space.sm,
          paddingHorizontal: space.md,
          paddingVertical: space.sm,
        },
      ]}
      tone="raised"
    >
      <View style={[styles.topRow, { gap: space.sm }]}>
        <Pressable
          accessibilityLabel={
            onPress
              ? t("queue.openNamedA11y", { title: item.title })
              : t("queue.itemA11y", { title: item.title })
          }
          accessibilityRole={onPress ? "button" : undefined}
          disabled={onPress === undefined}
          onPress={onPress}
          style={[styles.identity, { gap: space.sm }]}
        >
          <View
            style={[
              styles.posterWrap,
              { height: posterHeight, width: posterWidth },
            ]}
          >
            {item.posterUrl ? (
              <ArrRemoteImage
                accessibilityIgnoresInvertColors
                contentFit="cover"
                uri={item.posterUrl}
                style={styles.poster}
                transition={200}
              />
            ) : (
              <View style={[styles.posterPlaceholder, { backgroundColor: colors.bg }]}>
                <Text role="headline" tone="faint">
                  {item.title.slice(0, 1)}
                </Text>
              </View>
            )}
          </View>
          <View style={[styles.meta, { gap: space["2xs"] }]}>
            <Text numberOfLines={1} role="label">
              {item.title}
            </Text>
            <StatusChip status={item.status} />
          </View>
        </Pressable>
        <View style={[styles.actions, { gap: space.xs }]}>
          {showRetry ? (
            <IconButton
              accessibilityLabel={t("home.retryNamedA11y", { title: item.title })}
              icon="↻"
              iconName="refresh"
              onPress={onRetry}
              variant="outline"
            />
          ) : null}
          {showPause ? (
            <IconButton
              accessibilityLabel={
                isPaused
                  ? t("queue.resumeNamedA11y", { title: item.title })
                  : t("queue.pauseNamedA11y", { title: item.title })
              }
              icon={isPaused ? "▶" : "❚❚"}
              iconName={isPaused ? "play" : "pause"}
              onPress={onPause}
              variant="outline"
            />
          ) : null}
          <IconButton
            accessibilityLabel={t("queue.cancelNamedA11y", {
              title: item.title,
            })}
            icon="✕"
            iconName="close"
            onPress={onRemove}
          />
        </View>
      </View>

      <Pressable
        accessible={false}
        disabled={onPress === undefined}
        importantForAccessibility="no-hide-descendants"
        onPress={onPress}
      >
        <View style={[styles.progressSection, { gap: space["2xs"] }]}>
          <View style={[styles.progressRow, { gap: space.sm }]}>
            <View style={styles.progressBarWrap}>
              <ProgressBar progress={item.progress} height={3} />
            </View>
            <Text
              role="caption"
              style={{ minWidth: Math.round(36 * scale), textAlign: "right" }}
            >
              {percent}%
            </Text>
          </View>
          <Text numberOfLines={1} role="caption" tone="muted">
            {t("queue.remainingLine", {
              eta: formatEta(item.etaSeconds),
              downloaded: formatBytes(downloaded),
              size: formatBytes(item.size),
            })}
          </Text>
        </View>
      </Pressable>
    </Surface>
  );
};

const styles = StyleSheet.create({
  card: {},
  topRow: {
    alignItems: "center",
    flexDirection: "row",
  },
  identity: {
    alignItems: "center",
    flex: 1,
    flexDirection: "row",
    minWidth: 0,
  },
  posterWrap: {
    borderRadius: radii.sm,
    overflow: "hidden",
  },
  poster: {
    height: "100%",
    width: "100%",
  },
  posterPlaceholder: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  meta: {
    flex: 1,
    justifyContent: "center",
    minWidth: 0,
  },
  actions: {
    flexDirection: "row",
  },
  progressSection: {},
  progressRow: {
    alignItems: "center",
    flexDirection: "row",
  },
  progressBarWrap: {
    flex: 1,
  },
});