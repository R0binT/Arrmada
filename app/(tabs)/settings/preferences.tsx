import { router } from "expo-router";

import { Screen } from "@/components";
import { InterfaceSizeCard } from "@/features/settings/InterfaceSizeCard";
import { LanguagePreferenceCard } from "@/features/settings/LanguagePreferenceCard";
import { SettingsBackRow } from "@/features/settings/SettingsNavRow";
import { ThemePreferenceCard } from "@/features/settings/ThemePreferenceCard";
import { VerrouSettingsCard } from "@/features/verrou/VerrouSettingsCard";
import { useI18n } from "@/i18n";
import { useUiSize } from "@/lib/UiSizeProvider";
import { Text } from "@/ui";

export default function SettingsPreferencesScreen() {
  const { t } = useI18n();
  const { space } = useUiSize();

  return (
    <Screen scroll>
      <SettingsBackRow onPress={() => router.back()} />
      <Text role="title" style={{ marginBottom: space.lg }}>
        {t("settings.preferencesTitle")}
      </Text>

      <ThemePreferenceCard />
      <LanguagePreferenceCard />
      <InterfaceSizeCard />
      <VerrouSettingsCard />
    </Screen>
  );
}
