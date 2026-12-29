import { Stack, useRouter } from "expo-router";
import { StyleSheet } from "react-native";

import { EmptyState, Screen } from "@/components";
import { t } from "@/i18n";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { backdropFade, Gradient } from "@/ui";

export default function NotFoundScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <>
      <Stack.Screen options={{ title: t("notFound.title") }} />
      <Screen>
        <Gradient {...backdropFade(colors)} style={StyleSheet.absoluteFill} />
        <EmptyState
          actionLabel={t("notFound.homeLink")}
          iconName="compass-outline"
          message={t("notFound.body")}
          onAction={() => router.replace("/")}
          title={t("notFound.title")}
          tone="accent"
        />
      </Screen>
    </>
  );
}