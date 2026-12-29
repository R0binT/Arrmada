import { useState } from "react";
import { StyleSheet, Switch, View } from "react-native";

import { useVerrou } from "@/features/verrou/VerrouProvider";
import { t } from "@/i18n";
import { isValidPin } from "@/lib/app-lock";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { Icon } from "@/ui/Icon";
import { Button } from "@/ui/Button";
import { Surface } from "@/ui/Surface";
import { Text } from "@/ui/Text";
import { TextField } from "@/ui/TextField";

type MessageState = { readonly text: string; readonly tone: "success" | "danger" };

export const VerrouSettingsCard = () => {
  const { colors } = useTheme();
  const { isEnabled, enable, disable } = useVerrou();
  const { space } = useUiSize();
  const [draftPin, setDraftPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [mode, setMode] = useState<"idle" | "enable" | "disable">("idle");
  const [message, setMessage] = useState<MessageState | undefined>();
  const [isBusy, setIsBusy] = useState(false);

  const inputStyle = {
    backgroundColor: colors.bg,
    borderColor: colors.borderInput,
  };

  const resetForm = () => {
    setDraftPin("");
    setConfirmPin("");
    setMode("idle");
  };

  const handleToggle = (nextValue: boolean) => {
    setMessage(undefined);
    if (nextValue) {
      setMode("enable");
      return;
    }
    setMode("disable");
  };

  const handleEnable = async () => {
    if (!isValidPin(draftPin)) {
      setMessage({ text: t("verrou.pinLength"), tone: "danger" });
      return;
    }
    if (draftPin !== confirmPin) {
      setMessage({ text: t("verrou.pinMismatch"), tone: "danger" });
      return;
    }
    setIsBusy(true);
    try {
      await enable(draftPin);
      resetForm();
      setMessage({ text: t("verrou.enabled"), tone: "success" });
    } finally {
      setIsBusy(false);
    }
  };

  const handleDisable = async () => {
    if (!isValidPin(draftPin)) {
      setMessage({ text: t("verrou.enterPinDisable"), tone: "danger" });
      return;
    }
    setIsBusy(true);
    try {
      const ok = await disable(draftPin);
      if (!ok) {
        setMessage({ text: t("verrou.pinWrong"), tone: "danger" });
        setDraftPin("");
        return;
      }
      resetForm();
      setMessage({ text: t("verrou.disabled"), tone: "success" });
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <Surface
      padded
      radius="lg"
      style={[styles.card, { gap: space.md, marginTop: space.md }]}
      tone="raised"
    >
      <View style={[styles.header, { gap: space.md }]}>
        <View style={[styles.copy, { gap: space.xs }]}>
          <View style={[styles.headlineRow, { gap: space.sm }]}>
            <Icon name="lock-closed" size={20} tone="accent" />
            <Text role="headline">{t("verrou.title")}</Text>
          </View>
          <Text role="body" tone="muted">
            {t("verrou.description")}
          </Text>
        </View>
        <Switch
          accessibilityLabel={t("verrou.enableA11y")}
          onValueChange={handleToggle}
          trackColor={{ false: colors.bg, true: colors.accent }}
          value={isEnabled || mode === "enable"}
        />
      </View>

      {mode === "enable" ? (
        <View style={{ gap: space.sm }}>
          <TextField
            accessibilityLabel={t("verrou.newPinA11y")}
            keyboardType="number-pad"
            maxLength={6}
            onChangeText={(value) =>
              setDraftPin(value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder={t("verrou.pinPlaceholder")}
            secureTextEntry
            style={inputStyle}
            value={draftPin}
          />
          <TextField
            accessibilityLabel={t("verrou.confirmPinA11y")}
            keyboardType="number-pad"
            maxLength={6}
            onChangeText={(value) =>
              setConfirmPin(value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder={t("verrou.pinConfirm")}
            secureTextEntry
            style={inputStyle}
            value={confirmPin}
          />
          <View style={[styles.actions, { gap: space.sm }]}>
            <Button
              accessibilityLabel={t("action.cancel")}
              onPress={() => {
                resetForm();
                setMessage(undefined);
              }}
              variant="secondary"
            >
              {t("action.cancel")}
            </Button>
            <Button
              accessibilityLabel={t("verrou.enableA11y")}
              disabled={isBusy}
              onPress={() => void handleEnable()}
            >
              {t("verrou.enable")}
            </Button>
          </View>
        </View>
      ) : null}

      {mode === "disable" ? (
        <View style={{ gap: space.sm }}>
          <TextField
            accessibilityLabel={t("verrou.pinCurrent")}
            keyboardType="number-pad"
            maxLength={6}
            onChangeText={(value) =>
              setDraftPin(value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder={t("verrou.pinCurrent")}
            secureTextEntry
            style={inputStyle}
            value={draftPin}
          />
          <View style={[styles.actions, { gap: space.sm }]}>
            <Button
              accessibilityLabel={t("action.cancel")}
              onPress={() => {
                resetForm();
                setMessage(undefined);
              }}
              variant="secondary"
            >
              {t("action.cancel")}
            </Button>
            <Button
              accessibilityLabel={t("verrou.disableA11y")}
              disabled={isBusy}
              onPress={() => void handleDisable()}
            >
              {t("verrou.disable")}
            </Button>
          </View>
        </View>
      ) : null}

      {message ? (
        <View style={[styles.messageRow, { gap: space.sm }]}>
          <Icon
            name={message.tone === "success" ? "checkmark" : "alert-circle"}
            size={14}
            tone={message.tone}
          />
          <Text
            accessibilityRole={message.tone === "danger" ? "alert" : "text"}
            role="caption"
            style={{ flex: 1 }}
            tone={message.tone}
          >
            {message.text}
          </Text>
        </View>
      ) : null}
    </Surface>
  );
};

const styles = StyleSheet.create({
  card: {},
  header: {
    alignItems: "center",
    flexDirection: "row",
  },
  headlineRow: {
    alignItems: "center",
    flexDirection: "row",
  },
  copy: {
    flex: 1,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  messageRow: {
    alignItems: "flex-start",
    flexDirection: "row",
  },
});