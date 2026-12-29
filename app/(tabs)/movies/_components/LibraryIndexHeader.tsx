import { IconButton, Text } from "@/ui";
import { StyleSheet, View, type ViewStyle } from "react-native";

import { useUiSize } from "@/lib/UiSizeProvider";

type LibraryIndexHeaderProps = {
  readonly title: string;
  readonly actionLabel: string;
  readonly onAction: () => void;
};

/**
 * Sticky title bar for library index pages (movies & series share this chrome
 * so both tabs read as one product). Rendered inside Screen's `header` slot,
 * which already applies the page's horizontal padding.
 */
export const LibraryIndexHeader = ({
  title,
  actionLabel,
  onAction,
}: LibraryIndexHeaderProps) => {
  const { space: scaledSpace } = useUiSize();

  return (
    <View style={[styles.row, { gap: scaledSpace.md, marginBottom: scaledSpace.md }]}>
      <Text numberOfLines={1} role="title" style={{ flex: 1 }}>
        {title}
      </Text>
      <IconButton
        accessibilityLabel={actionLabel}
        icon="+"
        onPress={onAction}
        variant="outline"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    alignItems: "center",
    flexDirection: "row",
  },
});