import { router } from "expo-router";
import { View } from "react-native";

import { Screen } from "@/components";
import { AboutCard } from "@/features/settings/AboutCard";
import { SettingsNavRow } from "@/features/settings/SettingsNavRow";
import { useI18n } from "@/i18n";
import { useUiSize } from "@/lib/UiSizeProvider";
import { Text } from "@/ui";

/**
 * Settings hub — the cinematic entry point. A Fraunces display hero over the
 * dark backdrop, two raised nav rows (Services / Preferences) that each carry
 * an identity glyph, and the About card underneath. Navigation uses
 * `router.navigate` (never `dismissTo`, which the tab router silently drops).
 */
export default function SettingsHubScreen() {
  const { t } = useI18n();
  const { space } = useUiSize();

  return (
    <Screen scroll>
      <View style={{ gap: space.sm, marginBottom: space.lg }}>
        <Text role="display">{t("settings.title")}</Text>
        <Text role="body" tone="muted">
          {t("settings.hubSubtitle")}
        </Text>
      </View>

      <View style={{ gap: space.md, marginBottom: space.lg }}>
        <SettingsNavRow
          accessibilityLabel={t("settings.servicesA11y")}
          hint={t("settings.servicesHint")}
          iconName="server-outline"
          onPress={() => router.navigate("/(tabs)/settings/services")}
          title={t("settings.services")}
        />
        <SettingsNavRow
          accessibilityLabel={t("settings.preferencesA11y")}
          hint={t("settings.preferencesHint")}
          iconName="options-outline"
          onPress={() => router.navigate("/(tabs)/settings/preferences")}
          title={t("settings.preferences")}
        />
      </View>

      <AboutCard />
    </Screen>
  );
}