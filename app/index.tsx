import { Redirect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { AppLogo, ErrorBanner, Screen } from "@/components";
import { t } from "@/i18n";
import { ensureArrConfigBootstrapped } from "@/lib/env-arr-config";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { backdropFade, Gradient, Text } from "@/ui";

export default function Index() {
  const { colors } = useTheme();
  const { space, scale } = useUiSize();
  const [target, setTarget] = useState<"/(tabs)" | "/onboarding" | null>(null);
  const [bootFailed, setBootFailed] = useState(false);

  const resolveRoute = useCallback(async () => {
    setBootFailed(false);
    setTarget(null);
    try {
      const config = await ensureArrConfigBootstrapped();
      setTarget(config ? "/(tabs)" : "/onboarding");
    } catch {
      setBootFailed(true);
    }
  }, []);

  useEffect(() => {
    void resolveRoute();
  }, [resolveRoute]);

  if (bootFailed) {
    return (
      <Screen>
        <Gradient {...backdropFade(colors)} style={StyleSheet.absoluteFill} />
        <ErrorBanner
          message={t("error.bootFailed")}
          onRetry={() => void resolveRoute()}
        />
      </Screen>
    );
  }

  if (!target) {
    return (
      <Screen>
        <Gradient {...backdropFade(colors)} style={StyleSheet.absoluteFill} />
        <View style={[styles.loading, { gap: space.md }]}>
          <AppLogo size={Math.round(64 * scale)} />
          <ActivityIndicator color={colors.accent} />
          <Text role="caption" tone="muted">
            {t("shell.booting")}
          </Text>
        </View>
      </Screen>
    );
  }

  return <Redirect href={target} />;
}

const styles = StyleSheet.create({
  loading: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
});