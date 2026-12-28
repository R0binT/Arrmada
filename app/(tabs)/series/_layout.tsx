import { Stack } from "expo-router";

import { useTheme } from "@/lib/theme/ThemeProvider";

export default function SeriesLayout() {
  const { colors } = useTheme();
  return (
    <Stack
      initialRouteName="index"
      screenOptions={{
        contentStyle: { backgroundColor: colors.bg },
        headerShown: false,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="add" />
      <Stack.Screen name="preview" />
      <Stack.Screen name="[id]" />
      <Stack.Screen name="[id]/episode/[episodeId]" />
    </Stack>
  );
}
