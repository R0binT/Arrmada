import { router } from "expo-router";
import { useCallback, useState } from "react";
import Animated from "react-native-reanimated";
import { StyleSheet, View } from "react-native";

import type { ServiceHealth } from "@/arr-client";
import { AppLogo, ErrorBanner, Screen } from "@/components";
import { ServiceConnectionCard } from "@/features/settings/ServiceConnectionCard";
import { useConnectionTest } from "@/features/settings/use-connection-test";
import { useArrClients } from "@/hooks/use-arr-clients";
import { t } from "@/i18n";
import { readEnvArrConfig } from "@/lib/env-arr-config";
import {
  isConfigComplete,
  saveArrConfig,
  type ArrConfig,
} from "@/lib/secure-config";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import {
  backdropFade,
  createFadeSlideUp,
  Gradient,
  useReduceMotion,
  Button,
  Text,
} from "@/ui";

const emptyFromEnv = (): ArrConfig => {
  const fromEnv = readEnvArrConfig();
  return {
    radarrUrl: fromEnv.radarrUrl ?? "",
    radarrApiKey: fromEnv.radarrApiKey ?? "",
    sonarrUrl: fromEnv.sonarrUrl ?? "",
    sonarrApiKey: fromEnv.sonarrApiKey ?? "",
  };
};

const buildConfig = (values: ArrConfig): ArrConfig | undefined => {
  const candidate: ArrConfig = {
    radarrUrl: values.radarrUrl.trim(),
    radarrApiKey: values.radarrApiKey.trim(),
    sonarrUrl: values.sonarrUrl.trim(),
    sonarrApiKey: values.sonarrApiKey.trim(),
  };
  return isConfigComplete(candidate) ? candidate : undefined;
};

export default function OnboardingScreen() {
  const { colors } = useTheme();
  const { space: scaledSpace, scale } = useUiSize();
  const reduceMotion = useReduceMotion();
  const { testAll } = useConnectionTest();
  const { refreshConfig } = useArrClients();
  const [values, setValues] = useState<ArrConfig>(emptyFromEnv);
  const [health, setHealth] = useState<{
    radarr?: ServiceHealth;
    sonarr?: ServiceHealth;
  }>({});
  const [isTesting, setIsTesting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<string | undefined>();

  const handleFieldChange = useCallback(
    (field: keyof ArrConfig, value: string) => {
      setValues((current) => ({ ...current, [field]: value }));
      setHealth({});
      setBannerMessage(undefined);
    },
    [],
  );

  const handleTestConnection = useCallback(async () => {
    const config = buildConfig(values);
    if (!config) {
      setBannerMessage(t("onboarding.fillAll"));
      return;
    }

    setIsTesting(true);
    setBannerMessage(undefined);
    try {
      const result = await testAll(config);
      setHealth(result);
      if (!result.radarr.online || !result.sonarr.online) {
        const offline = [result.radarr, result.sonarr].find(
          (item) => !item.online,
        );
        setBannerMessage(
          offline?.message ?? t("onboarding.fixConnection"),
        );
      }
    } catch {
      setBannerMessage(t("error.generic"));
    } finally {
      setIsTesting(false);
    }
  }, [testAll, values]);

  const bothOnline =
    health.radarr?.online === true && health.sonarr?.online === true;

  const handleContinue = useCallback(async () => {
    const config = buildConfig(values);
    if (!config || !bothOnline) {
      return;
    }

    setIsSaving(true);
    try {
      await saveArrConfig(config);
      await refreshConfig();
      router.replace("/(tabs)");
    } catch {
      setBannerMessage(t("settings.saveFailed"));
    } finally {
      setIsSaving(false);
    }
  }, [bothOnline, refreshConfig, values]);

  return (
    <Screen scroll>
      {/* Elevated-to-bg backdrop so the form melts into the dark page. */}
      <Gradient {...backdropFade(colors)} style={StyleSheet.absoluteFill} />

      <Animated.View
        entering={createFadeSlideUp(reduceMotion)}
        style={{ gap: scaledSpace.lg, marginTop: scaledSpace.lg }}
      >
        {/* Cinematic welcome hero */}
        <View
          style={{
            alignItems: "center",
            gap: scaledSpace.sm,
          }}
        >
          <AppLogo size={Math.round(72 * scale)} />
          <Text accessibilityRole="header" role="title">
            {t("shell.onboardingWelcome")}
          </Text>
          <Text role="body" tone="muted">
            {t("onboarding.subtitle")}
          </Text>
        </View>

        {/* Connection test cards — ErrorBanner owns offline copy internally. */}
        <View style={{ gap: scaledSpace.md }}>
          <ServiceConnectionCard
            apiKey={values.radarrApiKey}
            health={health.radarr}
            onApiKeyChange={(value) => handleFieldChange("radarrApiKey", value)}
            onUrlChange={(value) => handleFieldChange("radarrUrl", value)}
            service="radarr"
            showReadyBadge
            url={values.radarrUrl}
          />
          <ServiceConnectionCard
            apiKey={values.sonarrApiKey}
            health={health.sonarr}
            onApiKeyChange={(value) => handleFieldChange("sonarrApiKey", value)}
            onUrlChange={(value) => handleFieldChange("sonarrUrl", value)}
            service="sonarr"
            showReadyBadge
            url={values.sonarrUrl}
          />
        </View>

        {bannerMessage ? (
          <ErrorBanner message={bannerMessage} onRetry={handleTestConnection} />
        ) : null}

        {/* Actions */}
        <View style={{ gap: scaledSpace.md }}>
          <Button
            accessibilityLabel={t("onboarding.testConnection")}
            loading={isTesting}
            onPress={handleTestConnection}
            variant="primary"
          >
            {isTesting ? t("action.testing") : t("onboarding.testConnection")}
          </Button>

          <Button
            accessibilityLabel={t("onboarding.continueA11y")}
            disabled={!bothOnline || isSaving}
            loading={isSaving}
            onPress={handleContinue}
            variant="secondary"
          >
            {isSaving ? t("action.saving") : t("onboarding.continue")}
          </Button>
        </View>
      </Animated.View>
    </Screen>
  );
}