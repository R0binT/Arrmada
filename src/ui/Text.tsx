import { Text as RNText, type TextProps as RNTextProps } from "react-native";

import { typeRoles, type TypeRoleName } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";

type AppTextProps = Omit<RNTextProps, "children" | "role"> & {
  readonly role?: TypeRoleName;
  readonly tone?: "default" | "muted" | "faint" | "accent" | "danger" | "success";
  readonly children: RNTextProps["children"];
};

export const Text = ({
  role = "body",
  tone = "default",
  style,
  children,
  ...rest
}: AppTextProps) => {
  const { fontSize } = useUiSize();
  const { colors } = useTheme();
  const roleStyle = typeRoles[role];
  const toneColor = {
    default: colors.text,
    muted: colors.textMuted,
    faint: colors.textFaint,
    accent: colors.accent,
    danger: colors.danger,
    success: colors.success,
  }[tone];
  return (
    <RNText
      {...rest}
      style={[
        {
          color: toneColor,
          fontFamily: roleStyle.fontFamily,
          fontSize: fontSize(roleStyle.fontSize),
          lineHeight: fontSize(roleStyle.lineHeight),
        },
        style,
      ]}
    >
      {children}
    </RNText>
  );
};
