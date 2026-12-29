import { StyleSheet, View } from "react-native";

import type { QueueStatus } from "@/arr-client";
import { queueStatusLabel } from "@/features/media-quick/queue-status-label";
import { t } from "@/i18n";
import { radii } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { Icon, type IconName, type IconTone } from "@/ui/Icon";
import type { ChipTone } from "@/ui/variant-styles";
import { resolveChipToneStyle } from "@/ui/variant-styles";
import { Text } from "@/ui/Text";

type StatusChipProps = {
  readonly status: QueueStatus;
};

/**
 * Additive pure helper: QueueStatus → semantic chip tone.
 * Exported so other surfaces (sheets, badges) can share the same mapping.
 */
export const resolveStatusChipTone = (status: QueueStatus): ChipTone => {
  switch (status) {
    case "downloading":
      return "accent";
    case "completed":
      return "success";
    case "failed":
      return "danger";
    case "stalled":
      return "warning";
    case "queued":
    case "paused":
    case "unknown":
    default:
      return "neutral";
  }
};

const STATUS_ICONS: Record<QueueStatus, IconName> = {
  downloading: "download",
  queued: "hourglass",
  paused: "pause",
  completed: "checkmark",
  failed: "alert-circle",
  stalled: "alert-circle",
  unknown: "help",
};

const resolveStatusIconTone = (tone: ChipTone): IconTone => {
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

export const StatusChip = ({ status }: StatusChipProps) => {
  const { colors } = useTheme();
  const { space } = useUiSize();
  const tone = resolveStatusChipTone(status);
  const toneStyle = resolveChipToneStyle(tone, colors);
  const label = queueStatusLabel(status);

  return (
    <View
      accessibilityLabel={t("queue.statusA11y", { label })}
      style={[
        styles.chip,
        {
          backgroundColor: toneStyle.backgroundColor,
          borderColor: toneStyle.borderColor,
          borderWidth: 1,
          borderRadius: radii.full,
          gap: space.xs,
          paddingHorizontal: space.sm,
          paddingVertical: space["2xs"],
        },
      ]}
    >
      <Icon
        name={STATUS_ICONS[status]}
        size={11}
        tone={resolveStatusIconTone(tone)}
      />
      <Text role="caption" style={[styles.label, { color: toneStyle.labelColor }]}>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  chip: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
  },
  label: {},
});