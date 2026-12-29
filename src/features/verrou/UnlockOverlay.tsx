import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

import { useVerrou } from "@/features/verrou/VerrouProvider";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { t } from "@/i18n";
import { Icon } from "@/ui/Icon";
import { Button } from "@/ui/Button";
import { Surface } from "@/ui/Surface";
import { Text } from "@/ui/Text";
import { TextField } from "@/ui/TextField";

/**
 * Cinematic dark unlock veil. Contract is fixed: exported as `UnlockOverlay`,
 * takes no props, and is placed by the shell in app/_layout.tsx.
 *
 * First-paint rule: while the provider is still resolving (`!isReady`) this
 * renders NOTHING — the app paints immediately instead of a blank veil. The
 * overlay only appears once we know Verrou is enabled and still locked.
 */
export const UnlockOverlay = () => {
  const { colors } = useTheme();
  const { space: scaledSpace } = useUiSize();
  const {
    isReady,
    isEnabled,
    isUnlocked,
    biometricsAvailable,
    unlockWithPin,
    unlockWithBiometrics,
  } = useVerrou();
  const [pin, setPin] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | undefined>();
  const [isBusy, setIsBusy] = useState(false);

  const shouldShowUnlock = isReady && isEnabled && !isUnlocked;

  useEffect(() => {
    if (!shouldShowUnlock || !biometricsAvailable) {
      return;
    }
    let cancelled = false;
    const run = async () => {
      setIsBusy(true);
      const ok = await unlockWithBiometrics();
      if (!cancelled && !ok) {
        setErrorMessage(t("verrou.biometricFailed"));
      }
      if (!cancelled) {
        setIsBusy(false);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [shouldShowUnlock, biometricsAvailable, unlockWithBiometrics]);

  if (!shouldShowUnlock) {
    return null;
  }

  const handleUnlock = async () => {
    setIsBusy(true);
    setErrorMessage(undefined);
    const ok = await unlockWithPin(pin);
    if (!ok) {
      setErrorMessage(t("verrou.pinWrong"));
      setPin("");
    } else {
      setPin("");
    }
    setIsBusy(false);
  };

  const handleBiometrics = async () => {
    setIsBusy(true);
    setErrorMessage(undefined);
    const ok = await unlockWithBiometrics();
    if (!ok) {
      setErrorMessage(t("verrou.biometricFailed"));
    }
    setIsBusy(false);
  };

  return (
    <View
      accessibilityViewIsModal
      pointerEvents="auto"
      style={[
        styles.overlay,
        {
          backgroundColor: colors.overlaySolid,
          gap: scaledSpace.lg,
          padding: scaledSpace.lg,
        },
      ]}
    >
      <Icon name="lock-closed" size={40} tone="accent" />
      <Surface
        padded
        radius="lg"
        style={[styles.card, { gap: scaledSpace.md, maxWidth: 400 }]}
        tone="raised"
      >
        <Text role="display">{t("verrou.title")}</Text>
        <Text role="body" tone="muted">
          {t("verrou.unlockBody")}
        </Text>
        <TextField
          accessibilityLabel={t("verrou.pinA11y")}
          autoComplete="off"
          keyboardType="number-pad"
          maxLength={6}
          onChangeText={(value) => {
            setPin(value.replace(/\D/g, "").slice(0, 6));
            setErrorMessage(undefined);
          }}
          placeholder="••••"
          secureTextEntry
          style={{
            backgroundColor: colors.bg,
            borderColor: colors.borderInput,
          }}
          value={pin}
        />
        {errorMessage ? (
          <View style={[styles.errorRow, { gap: scaledSpace.sm }]}>
            <Icon name="alert-circle" size={16} tone="danger" />
            <Text
              accessibilityRole="alert"
              role="caption"
              style={{ flex: 1 }}
              tone="danger"
            >
              {errorMessage}
            </Text>
          </View>
        ) : null}
        <Button
          accessibilityLabel={t("verrou.unlockWithPinA11y")}
          disabled={isBusy || pin.length < 4}
          onPress={() => void handleUnlock()}
        >
          {t("verrou.unlock")}
        </Button>
        {biometricsAvailable ? (
          <Button
            accessibilityLabel={t("verrou.biometric")}
            disabled={isBusy}
            onPress={() => void handleBiometrics()}
            variant="secondary"
          >
            {t("verrou.biometricShort")}
          </Button>
        ) : null}
      </Surface>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  },
  card: {
    width: "100%",
  },
  errorRow: {
    alignItems: "flex-start",
    flexDirection: "row",
  },
});