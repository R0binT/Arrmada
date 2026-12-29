import { IconButton, Text } from "@/ui";
import { StyleSheet, View } from "react-native";

import { useUiSize } from "@/lib/UiSizeProvider";

type SubPageHeaderProps = {
  readonly title: string;
  readonly backLabel: string;
  readonly onBack: () => void;
};

/**
 * Sticky back + title bar for pushed sub-pages (add flows, lookup results).
 * Rendered inside Screen's `header` slot so it never scrolls away; the spacer
 * on the right keeps the title optically centered.
 */
export const SubPageHeader = ({ title, backLabel, onBack }: SubPageHeaderProps) => {
  const { minTouchTarget, space: scaledSpace } = useUiSize();

  return (
    <View style={[styles.row, { marginBottom: scaledSpace.md }]}>
      <IconButton
        accessibilityLabel={backLabel}
        icon="←"
        onPress={onBack}
      />
      <Text numberOfLines={1} role="title" style={[styles.title, { flex: 1 }]}>
        {title}
      </Text>
      <View style={{ width: minTouchTarget }} />
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    alignItems: "center",
    flexDirection: "row",
  },
  title: {
    textAlign: "center",
  },
});