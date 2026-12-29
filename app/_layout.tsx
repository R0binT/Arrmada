import {
    Figtree_400Regular,
    Figtree_500Medium,
    Figtree_600SemiBold,
} from "@expo-google-fonts/figtree";
import { Fraunces_600SemiBold } from "@expo-google-fonts/fraunces";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { useFonts } from "expo-font";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider as RouterThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { View } from "react-native";
import "react-native-reanimated";

import { ArrClientsProvider } from "@/hooks/use-arr-clients";
import { UnlockOverlay } from "@/features/verrou/UnlockOverlay";
import { VerrouProvider } from "@/features/verrou/VerrouProvider";
import { I18nProvider } from "@/i18n";
import { queryClient, setupAppStateFocusManager } from "@/lib/query-client";
import { fonts } from "@/lib/theme";
import { ThemeProvider, useTheme } from "@/lib/theme/ThemeProvider";
import { UiSizeProvider } from "@/lib/UiSizeProvider";
import { configureNotificationHandler } from "@/notifications/present";
import { useQueueNotifications } from "@/notifications/use-queue-notifications";
import { OfflineBanner } from "@/offline/OfflineBanner";
import { OfflineBootstrap } from "@/offline/OfflineBootstrap";
import { arrPersistOptions } from "@/offline/query-persister";

export const unstable_settings = {
  initialRouteName: "index",
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    [fonts.display]: Fraunces_600SemiBold,
    [fonts.ui]: Figtree_400Regular,
    [fonts.uiMedium]: Figtree_500Medium,
    [fonts.uiBold]: Figtree_600SemiBold,
  });

  // Font failure must not brick the app: typeRoles reference families that
  // simply won't exist when loading fails, and React Native falls back to its
  // default face. Log it and keep rendering instead of throwing into the
  // error boundary.
  useEffect(() => {
    if (error) {
      console.warn("Font loading failed; rendering with fallback fonts", error);
    }
  }, [error]);

  // Hide the splash once fonts resolve — or fail, in which case we render
  // immediately with fallback fonts rather than staying blank.
  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  useEffect(() => setupAppStateFocusManager(), []);

  // Keep the splash screen up until fonts settle so first paint is never a
  // half-styled screen; after a failure we render with fallback fonts.
  if (!loaded && !error) {
    return null;
  }

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={arrPersistOptions}
    >
      <I18nProvider>
        <UiSizeProvider>
          <VerrouProvider>
            <ArrClientsProvider>
              <ThemeProvider>
                <RootLayoutNav />
              </ThemeProvider>
            </ArrClientsProvider>
          </VerrouProvider>
        </UiSizeProvider>
      </I18nProvider>
    </PersistQueryClientProvider>
  );
}

function RootLayoutNav() {
  const { colors, resolvedMode } = useTheme();

  useEffect(() => {
    configureNotificationHandler();
  }, []);
  useQueueNotifications();

  const baseTheme = resolvedMode === "light" ? DefaultTheme : DarkTheme;
  const navTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      background: colors.bg,
    },
  };

  return (
    <RouterThemeProvider value={navTheme}>
      <View style={{ flex: 1 }}>
        <OfflineBootstrap />
        <OfflineBanner />
        <View style={{ flex: 1 }}>
          <Stack
            screenOptions={{
              contentStyle: { backgroundColor: colors.bg },
            }}
          >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen
              name="onboarding"
              options={{ headerShown: false, gestureEnabled: false }}
            />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          </Stack>
        </View>
        <UnlockOverlay />
      </View>
    </RouterThemeProvider>
  );
}
