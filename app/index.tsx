import { Redirect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { ErrorBanner, Screen } from "@/components";
import { t } from "@/i18n";
import { ensureArrConfigBootstrapped } from "@/lib/env-arr-config";
import { useTheme } from "@/lib/theme/ThemeProvider";

export default function Index() {
  const { colors } = useTheme();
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
        <ErrorBanner
          message={t("error.bootFailed")}
          onRetry={() => void resolveRoute()}
        />
      </Screen>
    );
  }

  if (!target) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.bg }]}>
        <ActivityIndicator color={colors.accent} />
      </View>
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
