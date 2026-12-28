import { Stack } from "expo-router";

import { useTheme } from "@/lib/theme/ThemeProvider";

export default function SettingsLayout() {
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
      <Stack.Screen name="services" />
      <Stack.Screen name="preferences" />
    </Stack>
  );
}
