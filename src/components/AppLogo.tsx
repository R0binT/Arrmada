import { Image } from "expo-image";

import { t } from "@/i18n";

/**
 * Local SVG brand mark. Rendered by expo-image — same approach as ArrServiceLogo.
 * The SVG is dark-legible by design (dark tile + cream/teal/amber marks),
 * so no tinting layer is needed.
 */
const LOGO = require("../../assets/icons/arrmada-logo.svg");

type AppLogoProps = {
  readonly size?: number;
  /** Additive: override the default accessibility label (i18n "Arrmada"). */
  readonly accessibilityLabel?: string;
};

export const AppLogo = ({
  size = 36,
  accessibilityLabel = t("core.appName"),
}: AppLogoProps) => (
  <Image
    accessibilityIgnoresInvertColors
    accessibilityLabel={accessibilityLabel}
    contentFit="contain"
    source={LOGO}
    style={{ height: size, width: size }}
  />
);