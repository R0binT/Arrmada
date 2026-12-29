import { useState } from "react";
import { StyleSheet, View } from "react-native";

import type { ArrService, ServiceHealth } from "@/arr-client";
import { ArrServiceLogo } from "@/components/ArrServiceLogo";
import { ServiceHealthDot } from "@/components/ServiceHealthDot";
import { useVerrou } from "@/features/verrou/VerrouProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { t } from "@/i18n";
import { Icon } from "@/ui/Icon";
import {
  Button,
  IconButton,
  StatusDot,
  Surface,
  Text,
  TextField,
} from "@/ui";

type ServiceConnectionCardProps = {
  readonly service: ArrService;
  readonly url: string;
  readonly apiKey: string;
  readonly health?: ServiceHealth;
  readonly onUrlChange: (value: string) => void;
  readonly onApiKeyChange: (value: string) => void;
  readonly onTest?: () => void;
  readonly isTesting?: boolean;
  readonly showReadyBadge?: boolean;
};

export const SERVICE_LABELS: Record<ArrService, string> = {
  radarr: "Radarr",
  sonarr: "Sonarr",
};

const URL_PLACEHOLDERS: Record<ArrService, string> = {
  radarr: "http://192.168.1.10:7878",
  sonarr: "http://192.168.1.10:8989",
};

/**
 * Cinematic connection card for one Arr service: service logo + headline with
 * a live status badge, address and (verrou-protected) access key fields, and
 * a test action. Success/danger states render as tinted status rows; the
 * services page surfaces the same results through its ToastStack.
 */
export const ServiceConnectionCard = ({
  service,
  url,
  apiKey,
  health,
  onUrlChange,
  onApiKeyChange,
  onTest,
  isTesting = false,
  showReadyBadge = false,
}: ServiceConnectionCardProps) => {
  const { space: scaledSpace, minTouchTarget } = useUiSize();
  const { isEnabled: isVerrouEnabled, isUnlocked, requireUnlock } = useVerrou();
  const [apiKeyVisible, setApiKeyVisible] = useState(false);
  const serviceLabel = SERVICE_LABELS[service];
  const isReady = health?.online === true;
  const canEditKeys = !isVerrouEnabled || isUnlocked;

  const handleRevealPress = async () => {
    if (apiKeyVisible) {
      setApiKeyVisible(false);
      return;
    }
    const unlocked = await requireUnlock();
    if (!unlocked) {
      return;
    }
    setApiKeyVisible(true);
  };

  const handleApiKeyChange = async (value: string) => {
    if (!canEditKeys) {
      const unlocked = await requireUnlock();
      if (!unlocked) {
        return;
      }
    }
    onApiKeyChange(value);
  };

  const renderStatus = () => {
    if (!health) {
      return null;
    }
    if (showReadyBadge) {
      return (
        <View style={[styles.statusRow, { gap: scaledSpace.sm }]}>
          <StatusDot pulse={false} tone={isReady ? "success" : "danger"} />
          <Text role="label" tone={isReady ? "success" : "danger"}>
            {isReady ? t("connection.ready") : t("connection.notReady")}
          </Text>
        </View>
      );
    }
    return <ServiceHealthDot health={health} />;
  };

  return (
    <Surface
      padded
      radius="md"
      style={{ gap: scaledSpace.md }}
      tone="raised"
    >
      <View style={styles.header}>
        <View style={[styles.identityRow, { gap: scaledSpace.sm }]}>
          <ArrServiceLogo accessibilityLabel={serviceLabel} service={service} size={22} />
          <Text role="headline">{serviceLabel}</Text>
        </View>
        {renderStatus()}
      </View>

      <View style={{ gap: scaledSpace.xs }}>
        <Text role="caption" tone="muted">
          {t("connection.address")}
        </Text>
        <TextField
          accessibilityLabel={t("connection.addressA11y", { service: serviceLabel })}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          onChangeText={onUrlChange}
          placeholder={URL_PLACEHOLDERS[service]}
          value={url}
        />
      </View>

      <View style={{ gap: scaledSpace.xs }}>
        <Text role="caption" tone="muted">
          {t("connection.accessKey")}
        </Text>
        <View style={[styles.apiKeyRow, { gap: scaledSpace.sm }]}>
          <TextField
            accessibilityLabel={t("connection.keyA11y", { service: serviceLabel })}
            autoCapitalize="none"
            autoCorrect={false}
            editable={canEditKeys}
            onChangeText={(value) => void handleApiKeyChange(value)}
            placeholder="••••••••••••••••"
            secureTextEntry={!apiKeyVisible}
            style={styles.apiKeyInput}
            value={apiKey}
          />
          <IconButton
            accessibilityLabel={
              apiKeyVisible
                ? t("connection.hideKey")
                : t("connection.showKey")
            }
            icon={apiKeyVisible ? "◉" : "◎"}
            iconName={apiKeyVisible ? "eye" : "eye-outline"}
            onPress={() => void handleRevealPress()}
            style={{ minHeight: minTouchTarget, minWidth: minTouchTarget }}
            variant="default"
          />
        </View>
      </View>

      {onTest ? (
        <Button
          accessibilityLabel={t("connection.testService", { service: serviceLabel })}
          loading={isTesting}
          onPress={onTest}
          style={{ alignSelf: "flex-end" }}
          variant="secondary"
        >
          {isTesting ? t("connection.testServiceBusy") : t("onboarding.testConnection")}
        </Button>
      ) : null}

      {health && !health.online && health.message ? (
        <View style={[styles.errorRow, { gap: scaledSpace.sm }]}>
          <Icon name="alert-circle" size={16} tone="danger" />
          <Text
            accessibilityRole="alert"
            role="caption"
            style={{ flex: 1 }}
            tone="danger"
          >
            {health.message}
          </Text>
        </View>
      ) : null}
    </Surface>
  );
};

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  identityRow: {
    alignItems: "center",
    flexDirection: "row",
  },
  statusRow: {
    alignItems: "center",
    flexDirection: "row",
  },
  errorRow: {
    alignItems: "flex-start",
    flexDirection: "row",
  },
  apiKeyRow: {
    alignItems: "center",
    flexDirection: "row",
  },
  apiKeyInput: {
    flex: 1,
  },
});