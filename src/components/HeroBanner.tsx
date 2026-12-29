import { Pressable, StyleSheet, View } from "react-native";

import { ArrRemoteImage } from "@/components/ArrRemoteImage";
import { ProgressBar } from "@/components/ProgressBar";
import { useI18n } from "@/i18n";
import { elevation, radii } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { Gradient, heroScrim, pressScaleStyle, Text, useReduceMotion } from "@/ui";

export type HeroBannerKind = "download" | "movie" | "series";

type HeroBannerProps = {
  readonly title: string;
  readonly subtitle: string;
  readonly posterUrl: string | undefined;
  readonly progress?: number;
  readonly kind: HeroBannerKind;
  readonly onPress: () => void;
  /** Full-bleed cinema hero vs inset card. Default cinema. */
  readonly layout?: "cinema" | "card";
};

/**
 * Gradient scrim instead of stacked translucent views: one smooth fade into
 * bg for legibility, plus an accent wash rising from the bottom edge.
 */
const HeroGradientOverlay = () => {
  const { colors } = useTheme();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Gradient {...heroScrim(colors)} style={StyleSheet.absoluteFill} />
      <Gradient
        colors={["transparent", colors.accentGlow]}
        direction="vertical"
        style={{
          bottom: 0,
          left: 0,
          opacity: 0.5,
          position: "absolute",
          right: 0,
          top: "55%",
        }}
      />
    </View>
  );
};

export const HeroBanner = ({
  title,
  subtitle,
  posterUrl,
  progress,
  kind,
  onPress,
  layout = "cinema",
}: HeroBannerProps) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { space, scale } = useUiSize();
  const reduceMotion = useReduceMotion();
  const hasProgress = progress !== undefined && progress > 0;
  // Display font (Fraunces) needs more vertical room than the old title role.
  const bannerMinHeight = Math.round((layout === "cinema" ? 224 : 192) * scale);
  const ctaLabel =
    kind === "download"
      ? t("home.ctaQueue")
      : kind === "movie"
        ? t("home.ctaMovie")
        : t("home.ctaSeries");
  /** Why this item is featured — not the media type. */
  const reasonLabel =
    kind === "download" ? t("home.inProgress") : t("home.addedRecently");

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${reasonLabel}. ${title}. ${subtitle}. ${ctaLabel}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        layout === "card" ? styles.card : styles.cinema,
        { minHeight: bannerMinHeight },
        pressScaleStyle(pressed, reduceMotion),
      ]}
    >
      {posterUrl ? (
        <ArrRemoteImage
          accessibilityIgnoresInvertColors
          contentFit="cover"
          uri={posterUrl}
          style={StyleSheet.absoluteFill}
          transition={220}
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.surfaceRaised }]} />
      )}
      <HeroGradientOverlay />
      <View
        style={{
          flex: 1,
          gap: space.sm,
          justifyContent: "flex-end",
          minHeight: bannerMinHeight,
          paddingHorizontal: space.lg,
          paddingBottom: space.md,
          paddingTop: space.md,
        }}
      >
        <Text role="caption" style={styles.eyebrow} tone="accent">
          {reasonLabel}
        </Text>
        <Text role="display" style={[styles.heroTitle, { textShadowColor: colors.bg }]}>
          {title}
        </Text>
        <Text role="body" tone="muted">
          {subtitle}
        </Text>
        {hasProgress ? (
          <View style={{ maxWidth: 220 }}>
            <ProgressBar progress={progress} height={4} />
          </View>
        ) : null}
        <View
          style={[
            styles.cta,
            elevation.glowAccent,
            {
              backgroundColor: colors.accent,
              marginTop: space.xs,
              paddingHorizontal: space.md,
              paddingVertical: space.sm,
            },
          ]}
        >
          <Text role="caption" style={{ color: colors.bg }}>
            {ctaLabel}
          </Text>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
    ...elevation.mid,
  },
  cinema: {
    borderRadius: 0,
  },
  card: {
    borderRadius: radii.xl,
  },
  eyebrow: {
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  heroTitle: {
    letterSpacing: -0.4,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 14,
  },
  cta: {
    alignItems: "center",
    alignSelf: "flex-start",
    borderRadius: radii.full,
    justifyContent: "center",
  },
});