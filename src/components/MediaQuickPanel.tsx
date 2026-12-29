import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import { ArrRemoteImage } from "@/components/ArrRemoteImage";
import { ProgressBar } from "@/components/ProgressBar";
import type {
  MediaQuickAddActions,
  MediaQuickStatusTone,
  MediaQuickViewModel,
  PrimaryDestination,
} from "@/features/media-quick/types";
import { t } from "@/i18n";
import { useOfflineStatus } from "@/offline/use-offline-status";
import { elevation, radii } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { backdropFade } from "@/ui/gradients";
import { Gradient } from "@/ui/Gradient";
import { Icon } from "@/ui/Icon";
import { Skeleton } from "@/ui/Skeleton";
import { Button } from "@/ui/Button";
import { Chip } from "@/ui/Chip";
import { Divider } from "@/ui/Divider";
import { createFadeIn, createFadeSlideUp } from "@/ui/motion/presets";
import { useReduceMotion } from "@/ui/motion/use-reduce-motion";
import { Text } from "@/ui/Text";
import type { ChipTone } from "@/ui/variant-styles";

type MediaQuickPanelProps = {
  readonly viewModel: MediaQuickViewModel;
  readonly onOpenPrimary: (destination: PrimaryDestination) => void;
  readonly addActions?: MediaQuickAddActions;
  /** When true, CTA buttons are omitted (the host renders them separately). */
  readonly omitActions?: boolean;
  /** While a cast/crew lookup is in flight, show a soft placeholder bar
   *  instead of leaving the people line simply absent. Never blocks paint. */
  readonly castLoading?: boolean;
};

type MediaQuickActionsProps = {
  readonly viewModel: MediaQuickViewModel;
  readonly onOpenPrimary: (destination: PrimaryDestination) => void;
  readonly addActions?: MediaQuickAddActions;
};

const STATUS_TONE: Record<MediaQuickStatusTone, ChipTone> = {
  success: "success",
  accent: "accent",
  warning: "warning",
  info: "info",
  muted: "neutral",
  danger: "danger",
};

/**
 * CTA block. Default-size buttons keep the 44px touch target and the md
 * radius; `pressScaleStyle` feedback comes from Button itself.
 */
export const MediaQuickActions = ({
  viewModel,
  onOpenPrimary,
  addActions,
}: MediaQuickActionsProps) => {
  const { space } = useUiSize();

  if (addActions) {
    const isBusy = Boolean(addActions.loading);
    return (
      <View style={{ gap: space.sm }}>
        <Button
          accessibilityLabel={t("add.seeFiche")}
          disabled={isBusy}
          onPress={addActions.onSeeFiche}
          style={styles.fullWidth}
          variant="secondary"
        >
          {t("add.seeFiche")}
        </Button>
        <Button
          accessibilityLabel={addActions.busyLabel ?? t("action.add")}
          disabled={!addActions.canAdd && !isBusy}
          loading={isBusy}
          onPress={addActions.onAdd}
          style={styles.fullWidth}
        >
          {addActions.busyLabel ?? t("action.add")}
        </Button>
      </View>
    );
  }

  return (
    <Button
      accessibilityLabel={t(viewModel.destination.ctaKey)}
      onPress={() => onOpenPrimary(viewModel.destination)}
      style={styles.fullWidth}
    >
      {t(viewModel.destination.ctaKey)}
    </Button>
  );
};

/**
 * Quick-look panel — the cinematic content block inside the sheet.
 *
 * - No background of its own: the Sheet primitive paints the dark surface,
 *   the hairline border and the grab handle. The panel only pads.
 * - Dark-first typography: `headline` for the title (Figtree bold — the
 *   display font is reserved for hero/page titles), `body` muted for the
 *   subtitle, `caption` muted for metadata detail lines.
 * - Semantic tone chips for status, chips carry genres/quality/progress.
 * - Motion presets gated by `useReduceMotion`: header fades in, chip rows
 *   stagger up, the CTA fades in. Reduce-motion collapses all of them.
 * - Offline: a quiet wifi-off row using `offline.deviceOffline`; the panel
 *   still paints cached data (never blocks first paint).
 */
export const MediaQuickPanel = ({
  viewModel,
  onOpenPrimary,
  addActions,
  omitActions = false,
  castLoading = false,
}: MediaQuickPanelProps) => {
  const { colors } = useTheme();
  const { space, scale } = useUiSize();
  const reduceMotion = useReduceMotion();
  const isOffline = useOfflineStatus().device === "offline";
  const hasProgress =
    viewModel.progress !== undefined && viewModel.progress > 0;
  const hasStatus = viewModel.statusLine.length > 0;
  const posterSize = Math.round(72 * scale);
  const posterHeight = Math.round(posterSize * 1.5);
  const showCastPlaceholder =
    castLoading && viewModel.detailLines.length === 0;

  return (
    <View
      style={{
        gap: space.md,
        maxHeight: "100%",
        paddingBottom: omitActions ? 0 : space.xs,
        paddingHorizontal: space.sm,
        paddingTop: space.xs,
      }}
    >
      <Animated.View
        entering={createFadeIn(reduceMotion)}
        style={[styles.titleBlock, { gap: space.sm }]}
      >
        {viewModel.posterUrl ? (
          <View
            pointerEvents="none"
            style={[
              styles.posterFrame,
              elevation.mid,
              {
                backgroundColor: colors.surface,
                borderColor: colors.borderSubtle,
                height: posterHeight,
                width: posterSize,
              },
            ]}
          >
            <ArrRemoteImage
              accessibilityIgnoresInvertColors
              contentFit="cover"
              pointerEvents="none"
              uri={viewModel.posterUrl}
              style={StyleSheet.absoluteFill}
              transition={180}
            />
          </View>
        ) : (
          <View
            pointerEvents="none"
            style={[
              styles.posterFrame,
              {
                borderColor: colors.borderSubtle,
                height: posterHeight,
                width: posterSize,
              },
            ]}
          >
            <Gradient {...backdropFade(colors)} style={StyleSheet.absoluteFill}>
              <View style={styles.posterPlaceholderInner}>
                <Icon name="film" size={22} tone="faint" />
              </View>
            </Gradient>
          </View>
        )}
        <View style={[styles.headerCopy, { gap: space.xs }]}>
          <View style={[styles.titleRow, { gap: space.sm }]}>
            <Text role="headline" style={styles.title}>
              {viewModel.title}
            </Text>
            {hasStatus ? (
              <Chip
                style={styles.statusChip}
                tone={STATUS_TONE[viewModel.statusTone]}
              >
                {viewModel.statusLine}
              </Chip>
            ) : null}
          </View>
          {viewModel.subtitle ? (
            <Text role="body" tone="muted">
              {viewModel.subtitle}
            </Text>
          ) : null}
        </View>
      </Animated.View>

      {viewModel.chipRows.length > 0 ? (
        <View style={{ gap: space.sm }}>
          {viewModel.chipRows.map((row, rowIndex) => (
            <Animated.View
              key={row.map((chip) => chip.label).join("|")}
              entering={createFadeSlideUp(reduceMotion, rowIndex)}
              style={[styles.chipWrap, { gap: space.xs }]}
            >
              {row.map((chip) => (
                <Chip key={chip.label} tone={chip.tone}>
                  {chip.label}
                </Chip>
              ))}
            </Animated.View>
          ))}
        </View>
      ) : null}

      {viewModel.detailLines.length > 0 || showCastPlaceholder ? (
        <View style={{ gap: space.xs }}>
          {viewModel.detailLines.map((line) => (
            <Text key={line} role="caption" tone="muted">
              {line}
            </Text>
          ))}
          {showCastPlaceholder ? (
            <Skeleton height={16} style={{ width: "60%" }} />
          ) : null}
        </View>
      ) : null}

      {hasProgress && viewModel.progress !== undefined ? (
        <View style={{ marginTop: -space.xs }}>
          <ProgressBar progress={viewModel.progress} height={4} />
        </View>
      ) : null}

      {isOffline ? (
        <View style={[styles.offlineRow, { gap: space.xs }]}>
          <Icon name="cloud-offline-outline" size={14} tone="warning" />
          <Text role="caption" tone="muted">
            {t("offline.deviceOffline")}
          </Text>
        </View>
      ) : null}

      {omitActions ? null : (
        <Animated.View
          entering={createFadeIn(reduceMotion)}
          style={{ gap: space.sm }}
        >
          {viewModel.detailLines.length > 0 ? <Divider /> : null}
          <MediaQuickActions
            addActions={addActions}
            onOpenPrimary={onOpenPrimary}
            viewModel={viewModel}
          />
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  titleBlock: {
    alignItems: "flex-start",
    flexDirection: "row",
  },
  headerCopy: {
    flex: 1,
    minWidth: 0,
  },
  titleRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  title: {
    flex: 1,
    minWidth: 0,
  },
  statusChip: {
    alignSelf: "center",
    flexShrink: 0,
  },
  posterFrame: {
    borderRadius: radii.md,
    borderWidth: 1,
    overflow: "hidden",
  },
  posterPlaceholderInner: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  offlineRow: {
    alignItems: "center",
    flexDirection: "row",
  },
  fullWidth: {
    alignSelf: "stretch",
  },
});