import { Image } from "expo-image";

import type { ArrService } from "@/arr-client";

/**
 * Local SVG marks (selfhst/icons). Rendered by expo-image — no react-native-svg.
 * Both marks are light-filled and dark-legible on dark surfaces as-is.
 */
const SERVICE_LOGOS: Record<ArrService, number> = {
  radarr: require("../../assets/icons/radarr.svg"),
  sonarr: require("../../assets/icons/sonarr.svg"),
};

type ArrServiceLogoProps = {
  readonly service: ArrService;
  readonly size?: number;
  /** Additive: optional accessibility label for the service mark. */
  readonly accessibilityLabel?: string;
};

export const ArrServiceLogo = ({
  service,
  size = 20,
  accessibilityLabel,
}: ArrServiceLogoProps) => (
  <Image
    accessibilityIgnoresInvertColors
    accessibilityLabel={accessibilityLabel}
    contentFit="contain"
    source={SERVICE_LOGOS[service]}
    style={{ height: size, width: size }}
  />
);