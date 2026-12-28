import { View, type StyleProp, type ViewStyle } from "react-native";

import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";

type DividerProps = {
  readonly inset?: boolean;
  readonly style?: StyleProp<ViewStyle>;
};

export const Divider = ({ inset = false, style }: DividerProps) => {
  const { space } = useUiSize();
  const { colors } = useTheme();

  return (
    <View
      accessibilityRole="none"
      style={[
        {
          backgroundColor: colors.borderSubtle,
          height: 1,
          marginHorizontal: inset ? space.md : 0,
          width: "100%",
        },
        style,
      ]}
    />
  );
};
