import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ArrRemoteImage } from "@/components/ArrRemoteImage";
import { IconButton } from "@/components/IconButton";
import { elevation, radii } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { Skeleton, Text } from "@/ui";

type DetailImmersiveHeaderProps = {
  readonly title: string;
  readonly posterUrl: string | undefined;
  readonly backLabel: string;
  readonly onBack: () => void;
  readonly meta: ReactNode;
  readonly subtitle?: ReactNode;
  readonly actions?: ReactNode;
};

const DetailGradientOverlay = () => {
  const { colors } = useTheme();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.overlayStep, styles.overlayTop, { backgroundColor: colors.bg }]} />
      <View style={[styles.overlayStep, styles.overlayMid, { backgroundColor: colors.overlay }]} />
      <View style={[styles.overlayStep, styles.overlayLow, { backgroundColor: colors.bg }]} />
      <View style={[styles.overlayStep, styles.overlayFloor, { backgroundColor: colors.bg }]} />
    </View>
  );
};

export const DetailImmersiveHeader = ({
  title,
  posterUrl,
  backLabel,
  onBack,
  meta,
  subtitle,
  actions,
}: DetailImmersiveHeaderProps) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { space, scale } = useUiSize();
  const heroHeight = Math.round(440 * scale);
  const posterWidth = Math.round(112 * scale);
  const posterHeight = Math.round(168 * scale);

  return (
    <View
      style={{
        marginBottom: space.lg,
        marginHorizontal: -space.md,
        marginTop: -space.md - insets.top,
      }}
    >
      <View style={{ height: heroHeight + insets.top, overflow: "hidden" }}>
        {posterUrl ? (
          <ArrRemoteImage
            accessibilityIgnoresInvertColors
            contentFit="cover"
            uri={posterUrl}
            style={[StyleSheet.absoluteFill, styles.backdrop]}
            transition={220}
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.surfaceRaised }]} />
        )}
        <DetailGradientOverlay />
        <View
          style={{
            left: space.md,
            position: "absolute",
            top: insets.top + space.sm,
            zIndex: 3,
          }}
        >
          <IconButton
            accessibilityLabel={backLabel}
            icon="←"
            onPress={onBack}
            variant="default"
          />
        </View>
        <View
          style={{
            bottom: 0,
            gap: space.md,
            left: 0,
            paddingBottom: space.lg,
            paddingHorizontal: space.md,
            position: "absolute",
            right: 0,
            zIndex: 2,
          }}
        >
          <View
            style={{
              alignItems: "flex-end",
              flexDirection: "row",
              gap: space.md,
            }}
          >
            {posterUrl ? (
              <View
                style={[
                  styles.posterFrame,
                  elevation.mid,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.borderStrong,
                    height: posterHeight,
                    width: posterWidth,
                  },
                ]}
              >
                <ArrRemoteImage
                  accessibilityIgnoresInvertColors
                  contentFit="cover"
                  uri={posterUrl}
                  style={StyleSheet.absoluteFill}
                  transition={220}
                />
              </View>
            ) : null}
            <View style={{ flex: 1, gap: space.xs, paddingBottom: space.xs }}>
              <Text numberOfLines={2} role="title" style={[styles.title, { textShadowColor: colors.bg }]}>
                {title}
              </Text>
              {subtitle}
              {meta}
            </View>
          </View>
          {actions ? (
            <View style={{ gap: space.sm }}>{actions}</View>
          ) : null}
        </View>
      </View>
    </View>
  );
};

type DetailLoadingSkeletonProps = {
  readonly backLabel: string;
  readonly onBack: () => void;
};

export const DetailLoadingSkeleton = ({
  backLabel,
  onBack,
}: DetailLoadingSkeletonProps) => {
  const insets = useSafeAreaInsets();
  const { space, scale } = useUiSize();
  const heroHeight = Math.round(440 * scale);

  return (
    <>
      <View
        style={{
          marginBottom: space.lg,
          marginHorizontal: -space.md,
          marginTop: -space.md - insets.top,
        }}
      >
        <View style={{ height: heroHeight + insets.top }}>
          <Skeleton height={heroHeight + insets.top} />
          <View
            style={{
              left: space.md,
              position: "absolute",
              top: insets.top + space.sm,
              zIndex: 3,
            }}
          >
            <IconButton
              accessibilityLabel={backLabel}
              icon="←"
              onPress={onBack}
            />
          </View>
        </View>
      </View>
      <View style={{ gap: space.md }}>
        <Skeleton height={28} width="75%" />
        <Skeleton height={16} width="45%" />
        <Skeleton height={140} />
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  overlayStep: {
    ...StyleSheet.absoluteFill,
    left: 0,
    right: 0,
  },
  overlayTop: {
    height: "32%",
    opacity: 0.45,
    top: 0,
  },
  overlayMid: {
    height: "40%",
    opacity: 0.45,
    top: "28%",
  },
  overlayLow: {
    height: "48%",
    opacity: 0.82,
    top: "48%",
  },
  overlayFloor: {
    height: "28%",
    opacity: 0.96,
    top: "78%",
  },
  backdrop: {
    transform: [{ scale: 1.1 }],
  },
  posterFrame: {
    borderRadius: radii.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  title: {
    letterSpacing: -0.5,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 12,
  },
});
