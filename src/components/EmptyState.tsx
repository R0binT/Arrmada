import Animated from "react-native-reanimated";
import { StyleSheet, View } from "react-native";

import { useUiSize } from "@/lib/UiSizeProvider";
import { Button } from "@/ui/Button";
import { Icon, type IconName, type IconTone } from "@/ui/Icon";
import { createFadeIn } from "@/ui/motion/presets";
import { useReduceMotion } from "@/ui/motion/use-reduce-motion";
import { Surface } from "@/ui/Surface";
import { Text } from "@/ui/Text";
import type { ChipTone } from "@/ui/variant-styles";

type EmptyStateProps = {
  readonly title: string;
  readonly message?: string;
  readonly actionLabel?: string;
  readonly onAction?: () => void;
  /** Additive: Ionicons glyph for the icon tile. Defaults to sparkles-outline. */
  readonly iconName?: IconName;
  /** Additive: semantic tone for the icon, title accent, and action button. */
  readonly tone?: ChipTone;
};

const resolveEmptyStateIconTone = (tone: ChipTone): IconTone => {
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

const resolveEmptyStateTitleTone = (
  tone: ChipTone,
): "default" | "accent" | "success" | "danger" => {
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

export const EmptyState = ({
  title,
  message,
  actionLabel,
  onAction,
  iconName = "sparkles-outline",
  tone = "neutral",
}: EmptyStateProps) => {
  const { scale, space } = useUiSize();
  const reduceMotion = useReduceMotion();

  const tileSide = Math.max(56, Math.round(64 * scale));

  return (
    <Animated.View
      entering={createFadeIn(reduceMotion)}
      style={[styles.container, { gap: space.md }]}
    >
      <Surface
        padded
        radius="xl"
        style={[styles.card, { gap: space.md, maxWidth: 320 }]}
        tone="base"
      >
        <View style={[styles.content, { gap: space.sm }]}>
          <Surface
            radius="full"
            style={[styles.iconTile, { height: tileSide, width: tileSide }]}
            tone="raised"
          >
            <Icon
              name={iconName}
              size={26}
              tone={resolveEmptyStateIconTone(tone)}
            />
          </Surface>
          <Text
            accessibilityRole="header"
            role="headline"
            style={styles.title}
            tone={resolveEmptyStateTitleTone(tone)}
          >
            {title}
          </Text>
          {message ? (
            <Text role="body" style={styles.message} tone="muted">
              {message}
            </Text>
          ) : null}
        </View>
        {actionLabel && onAction ? (
          <Button onPress={onAction} variant="ghostAccent">
            {actionLabel}
          </Button>
        ) : null}
      </Surface>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  card: {},
  content: {
    alignItems: "center",
  },
  iconTile: {},
  title: {
    textAlign: "center",
  },
  message: {
    textAlign: "center",
  },
});