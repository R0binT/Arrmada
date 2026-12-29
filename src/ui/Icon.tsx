import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import type { StyleProp, TextStyle } from "react-native";

import type { Palette } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";

type IoniconsProps = ComponentProps<typeof Ionicons>;

/** Every glyph the app is allowed to draw — a closed set, no free-form text icons. */
export type IconName = IoniconsProps["name"];

export type IconTone =
  | "default"
  | "muted"
  | "faint"
  | "accent"
  | "danger"
  | "success"
  | "warning"
  | "info";

type AppIconProps = {
  readonly name: IconName;
  readonly tone?: IconTone;
  /** Base pixel size before UiSize scaling. */
  readonly size?: number;
  /** Explicit color override; wins over `tone`. */
  readonly color?: string;
  readonly accessibilityLabel?: string;
  readonly style?: StyleProp<TextStyle>;
};

const DEFAULT_ICON_SIZE = 18;

const resolveIconToneColor = (tone: IconTone, colors: Palette): string => {
  switch (tone) {
    case "default":
      return colors.text;
    case "muted":
      return colors.textMuted;
    case "faint":
      return colors.textFaint;
    case "accent":
      return colors.accent;
    case "danger":
      return colors.danger;
    case "success":
      return colors.success;
    case "warning":
      return colors.warning;
    case "info":
      return colors.info;
  }
};

export const Icon = ({
  name,
  tone = "muted",
  size = DEFAULT_ICON_SIZE,
  color,
  accessibilityLabel,
  style,
}: AppIconProps) => {
  const { colors } = useTheme();
  const { scale } = useUiSize();

  return (
    <Ionicons
      name={name}
      size={Math.round(size * scale)}
      color={color ?? resolveIconToneColor(tone, colors)}
      accessibilityLabel={accessibilityLabel}
      style={style}
    />
  );
};