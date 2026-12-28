import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";

type ScreenProps = {
  readonly children: ReactNode;
  readonly scroll?: boolean;
};

export const Screen = ({ children, scroll = false }: ScreenProps) => {
  const { space } = useUiSize();
  const { colors } = useTheme();
  const contentPadding = {
    paddingHorizontal: space.md,
    paddingVertical: space.md,
  };
  const bg = { backgroundColor: colors.bg };

  if (scroll) {
    return (
      <SafeAreaView edges={["top", "left", "right"]} style={[styles.safe, bg]}>
        <ScrollView
          contentContainerStyle={[styles.scrollContent, contentPadding]}
          keyboardShouldPersistTaps="handled"
          style={[styles.scroll, bg]}
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={[styles.safe, bg]}>
      <View style={[styles.content, contentPadding, bg]}>{children}</View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
