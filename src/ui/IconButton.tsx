import {
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { fonts, radii } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { Icon, type IconName } from "@/ui/Icon";
import { resolveGlyphIcon } from "@/ui/icon-map";
import { pressScaleStyle } from "@/ui/motion/presets";
import { useReduceMotion } from "@/ui/motion/use-reduce-motion";
import {
  resolveIconButtonVariantStyle,
  type IconButtonVariant,
} from "@/ui/variant-styles";

type IconButtonProps = {
  readonly accessibilityLabel: string;
  readonly onPress: () => void;
  /**
   * Glyph string. Legacy glyphs are resolved to Ionicons via `glyphIconMap`;
   * unmapped glyphs fall back to rendering the raw character.
   */
  readonly icon: string;
  /** Additive: explicit Ionicons name; takes precedence over resolving `icon`. */
  readonly iconName?: IconName;
  readonly variant?: IconButtonVariant;
  readonly size?: "default" | "compact";
  readonly disabled?: boolean;
  readonly style?: StyleProp<ViewStyle>;
};

export const IconButton = ({
  accessibilityLabel,
  onPress,
  icon,
  iconName,
  variant = "default",
  size = "default",
  disabled = false,
  style,
}: IconButtonProps) => {
  const { fontSize, minTouchTarget, space } = useUiSize();
  const { colors } = useTheme();
  const reduceMotion = useReduceMotion();
  const variantStyle = resolveIconButtonVariantStyle(variant, colors);
  const isCompact = size === "compact";
  const side = isCompact ? Math.round(minTouchTarget * 0.72) : minTouchTarget;
  const resolvedIcon = iconName ?? resolveGlyphIcon(icon);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={isCompact ? 10 : 8}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: variantStyle.backgroundColor,
          borderColor: variantStyle.borderColor,
          borderWidth: variantStyle.borderWidth,
          borderRadius: variant === "outline" ? side / 2 : radii.md,
          minHeight: side,
          minWidth: side,
          paddingHorizontal: isCompact ? space["2xs"] : 0,
        },
        disabled ? styles.disabled : null,
        pressScaleStyle(pressed && !disabled, reduceMotion),
        style,
      ]}
    >
      {resolvedIcon !== undefined ? (
        <Icon
          color={variantStyle.iconColor}
          name={resolvedIcon}
          size={isCompact ? 12 : 16}
        />
      ) : (
        <Text
          style={[
            styles.icon,
            {
              color: variantStyle.iconColor,
              fontSize: fontSize(isCompact ? 12 : 16),
            },
          ]}
        >
          {icon}
        </Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    alignSelf: "flex-start",
    justifyContent: "center",
  },
  icon: {
    fontFamily: fonts.uiMedium,
  },
  disabled: {
    opacity: 0.4,
  },
});