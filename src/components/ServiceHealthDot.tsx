import { StyleSheet, View } from "react-native";

import type { ServiceHealth } from "@/arr-client";
import { ArrServiceLogo } from "@/components/ArrServiceLogo";
import { t } from "@/i18n";
import { useUiSize } from "@/lib/UiSizeProvider";
import { StatusDot } from "@/ui/StatusDot";
import { Text } from "@/ui/Text";

type ServiceHealthDotProps = {
  readonly health: ServiceHealth;
  /** False = status only (settings). True = name or logo + status. */
  readonly showLabel?: boolean;
  /** Home header: logo instead of “Radarr” / “Sonarr” text. */
  readonly useLogo?: boolean;
};

/** Product proper nouns — intentionally not localized. */
const SERVICE_LABELS: Record<ServiceHealth["service"], string> = {
  radarr: "Radarr",
  sonarr: "Sonarr",
};

export const ServiceHealthDot = ({
  health,
  showLabel = true,
  useLogo = false,
}: ServiceHealthDotProps) => {
  const { space, scale } = useUiSize();
  const statusLabel = health.online ? t("health.online") : t("health.offline");
  const serviceLabel = SERVICE_LABELS[health.service];
  const logoSize = Math.round(18 * scale);
  const statusTone = health.online ? "success" : "danger";

  return (
    <View
      accessibilityLabel={`${serviceLabel} ${statusLabel}`}
      style={[styles.container, { gap: space.xs }]}
    >
      {useLogo ? (
        <ArrServiceLogo service={health.service} size={logoSize} />
      ) : null}
      <StatusDot pulse tone={statusTone} />
      {showLabel ? (
        useLogo ? (
          <Text role="caption" style={styles.status} tone={statusTone}>
            {statusLabel}
          </Text>
        ) : (
          <View style={styles.textBlock}>
            <Text role="label" style={styles.service}>
              {serviceLabel}
            </Text>
            <Text role="caption" style={styles.status} tone={statusTone}>
              {statusLabel}
            </Text>
          </View>
        )
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    flexDirection: "row",
  },
  textBlock: {
    gap: 2,
  },
  service: {},
  status: {},
});