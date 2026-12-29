import { router } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { View } from "react-native";

import type { ArrService } from "@/arr-client";
import { ErrorBanner, Screen } from "@/components";
import {
  SERVICE_LABELS,
  ServiceConnectionCard,
} from "@/features/settings/ServiceConnectionCard";
import { SettingsBackRow } from "@/features/settings/SettingsNavRow";
import { testServiceConnection } from "@/features/settings/test-arr-connection";
import { useConnectionTest } from "@/features/settings/use-connection-test";
import { useSettingsData } from "@/features/settings/use-settings-data";
import { useArrClients } from "@/hooks/use-arr-clients";
import { useI18n } from "@/i18n";
import { queryClient } from "@/lib/query-client";
import {
  isConfigComplete,
  loadArrConfig,
  saveArrConfig,
  type ArrConfig,
} from "@/lib/secure-config";
import { useUiSize } from "@/lib/UiSizeProvider";
import { Button, Text, ToastStack } from "@/ui";
import type { ToastItem, ToastTone } from "@/ui";

const buildConfig = (values: ArrConfig): ArrConfig | undefined => {
  const candidate: ArrConfig = {
    radarrUrl: values.radarrUrl.trim(),
    radarrApiKey: values.radarrApiKey.trim(),
    sonarrUrl: values.sonarrUrl.trim(),
    sonarrApiKey: values.sonarrApiKey.trim(),
  };
  return isConfigComplete(candidate) ? candidate : undefined;
};

export default function SettingsServicesScreen() {
  const { t } = useI18n();
  const { space } = useUiSize();
  const { testAll } = useConnectionTest();
  const { refreshConfig } = useArrClients();
  const {
    values,
    setValues,
    health,
    setHealth,
    testingService,
    isTestingAll,
    setTestingService,
    isSaving,
    setIsSaving,
    bannerMessage,
    setBannerMessage,
    isLoaded,
    bannerRetry,
    setBannerRetry,
    loadSettings,
  } = useSettingsData({
    loadConfig: loadArrConfig,
    testConnections: testAll,
    t,
  });

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastIdRef = useRef(0);

  const pushToast = useCallback((message: string, tone: ToastTone) => {
    toastIdRef.current += 1;
    const id = `toast-${toastIdRef.current}`;
    setToasts((current) => [...current, { id, message, tone }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const handleFieldChange = useCallback(
    (field: keyof ArrConfig, value: string) => {
      setValues((current) => ({ ...current, [field]: value }));
      setHealth((current) => ({
        ...current,
        [field.startsWith("radarr") ? "radarr" : "sonarr"]: undefined,
      }));
      setBannerMessage(undefined);
      setBannerRetry(undefined);
    },
    [setBannerMessage, setBannerRetry, setHealth, setValues],
  );

  const handleTestService = useCallback(
    async (service: ArrService) => {
      const config = buildConfig(values);
      if (!config) {
        setBannerMessage(t("onboarding.fillAll"));
        setBannerRetry(undefined);
        return;
      }

      setTestingService(service);
      setBannerRetry(service);
      setBannerMessage(undefined);
      try {
        const url = service === "radarr" ? config.radarrUrl : config.sonarrUrl;
        const apiKey =
          service === "radarr" ? config.radarrApiKey : config.sonarrApiKey;
        const result = await testServiceConnection(service, url, apiKey);
        setHealth((current) => ({ ...current, [service]: result }));
        // Inline toast feedback for the test result; the banner keeps the
        // detailed failure message + retry affordance.
        pushToast(
          result.online
            ? t("settings.testToastSuccess", {
                service: SERVICE_LABELS[service],
              })
            : t("settings.testToastFailure", {
                service: SERVICE_LABELS[service],
              }),
          result.online ? "success" : "danger",
        );
        if (!result.online && result.message) {
          setBannerMessage(result.message);
          setBannerRetry(service);
        } else {
          setBannerRetry(undefined);
        }
      } catch {
        pushToast(t("error.generic"), "danger");
        setBannerMessage(t("error.generic"));
        setBannerRetry(service);
      } finally {
        setTestingService(null);
      }
    },
    [
      pushToast,
      setBannerMessage,
      setBannerRetry,
      setHealth,
      setTestingService,
      t,
      values,
    ],
  );

  const handleSave = useCallback(async () => {
    const config = buildConfig(values);
    if (!config) {
      setBannerMessage(t("settings.fillBeforeSave"));
      setBannerRetry(undefined);
      return;
    }

    setIsSaving(true);
    setBannerMessage(undefined);
    setBannerRetry("save");
    try {
      await saveArrConfig(config);
      await refreshConfig();
      await queryClient.invalidateQueries();
      const result = await testAll(config);
      setHealth(result);
      setBannerRetry(
        result.radarr.online && result.sonarr.online ? undefined : "all",
      );
    } catch {
      setBannerMessage(t("settings.saveFailed"));
      setBannerRetry("save");
    } finally {
      setIsSaving(false);
    }
  }, [
    refreshConfig,
    setBannerMessage,
    setBannerRetry,
    setHealth,
    setIsSaving,
    t,
    testAll,
    values,
  ]);

  const handleRetryBanner = useCallback(() => {
    if (bannerRetry === "load") {
      void loadSettings();
      return;
    }
    if (bannerRetry === "save") {
      void handleSave();
      return;
    }
    if (bannerRetry === "all") {
      const config = buildConfig(values);
      if (!config) {
        return;
      }
      void testAll(config)
        .then(setHealth)
        .catch(() => {
          setBannerMessage(t("error.generic"));
        });
      return;
    }
    if (bannerRetry === "radarr" || bannerRetry === "sonarr") {
      void handleTestService(bannerRetry);
    }
  }, [
    bannerRetry,
    handleSave,
    handleTestService,
    loadSettings,
    setBannerMessage,
    setHealth,
    t,
    testAll,
    values,
  ]);

  if (!isLoaded) {
    return (
      <Screen>
        <View
          style={{
            alignItems: "center",
            flex: 1,
            justifyContent: "center",
          }}
        >
          <Text role="body" tone="muted">
            {t("settings.loading")}
          </Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <SettingsBackRow onPress={() => router.back()} />
      <Text role="title" style={{ marginBottom: space.lg }}>
        {t("settings.servicesTitle")}
      </Text>

      <View style={{ gap: space.md }}>
        <ServiceConnectionCard
          apiKey={values.radarrApiKey}
          health={health.radarr}
          isTesting={testingService === "radarr" || isTestingAll}
          onApiKeyChange={(value) => handleFieldChange("radarrApiKey", value)}
          onTest={() => void handleTestService("radarr")}
          onUrlChange={(value) => handleFieldChange("radarrUrl", value)}
          service="radarr"
          url={values.radarrUrl}
        />
        <ServiceConnectionCard
          apiKey={values.sonarrApiKey}
          health={health.sonarr}
          isTesting={testingService === "sonarr" || isTestingAll}
          onApiKeyChange={(value) => handleFieldChange("sonarrApiKey", value)}
          onTest={() => void handleTestService("sonarr")}
          onUrlChange={(value) => handleFieldChange("sonarrUrl", value)}
          service="sonarr"
          url={values.sonarrUrl}
        />
      </View>

      {bannerMessage ? (
        <View style={{ marginTop: space.md }}>
          <ErrorBanner
            message={bannerMessage}
            onRetry={handleRetryBanner}
          />
        </View>
      ) : null}

      <Button
        accessibilityLabel={t("settings.saveA11y")}
        disabled={isSaving}
        loading={isSaving}
        onPress={() => void handleSave()}
        style={{ marginTop: space.lg }}
        variant="secondary"
      >
        {isSaving ? t("action.saving") : t("action.save")}
      </Button>

      <ToastStack items={toasts} onDismiss={dismissToast} />
    </Screen>
  );
}
