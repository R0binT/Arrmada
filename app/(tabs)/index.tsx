import { openSettingsServices } from "@/features/settings/open-settings";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import {
  AppLogo,
  EmptyState,
  ErrorBanner,
  HeroBanner,
  IconButton,
  MediaQuickSheet,
  PosterCard,
  PosterRow,
  Screen,
  ServiceHealthDot,
} from "@/components";
import { formatHeroSubtitle, getHeroProgress } from "@/features/home/hero-selection";
import { useHomeData } from "@/features/home/use-home-data";
import {
  selectionFromDownload,
  selectionFromMovie,
  selectionFromSeries,
  selectionFromUpcoming,
} from "@/features/media-quick/build-media-quick-selection";
import { formatPosterDate } from "@/features/media-quick/format-media-meta";
import { useMediaQuickController } from "@/features/media-quick/use-media-quick-controller";
import { isDeviceOffline } from "@/offline/should-enqueue-arr-write";
import { useOfflineStatus } from "@/offline/use-offline-status";
import { useUpcoming } from "@/features/upcoming/use-upcoming";
import { useI18n } from "@/i18n";
import { radii } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { createFadeIn, Skeleton, Text, useReduceMotion } from "@/ui";

export default function HomeScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { space: scaledSpace, scale } = useUiSize();
  const reduceMotion = useReduceMotion();
  const offlineStatus = useOfflineStatus();
  const deviceOffline = isDeviceOffline(offlineStatus);
  const [isFocused, setIsFocused] = useState(false);
  const quick = useMediaQuickController();
  const posterWidth = Math.round(128 * scale);

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      return () => setIsFocused(false);
    }, []),
  );

  const home = useHomeData({ isFocused });
  const upcoming = useUpcoming();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    void Promise.all([home.refetchAll(), upcoming.refetch()]).finally(() => {
      setIsRefreshing(false);
    });
  }, [home, upcoming]);

  const handleOpenSettings = useCallback(() => {
    openSettingsServices();
  }, []);

  const handleOpenQueue = useCallback(() => {
    router.push("/(tabs)/queue");
  }, []);

  const handleOpenMovies = useCallback(() => {
    router.navigate("/(tabs)/movies");
  }, []);

  const handleOpenSeries = useCallback(() => {
    router.navigate("/(tabs)/series");
  }, []);

  const handleOpenUpcoming = useCallback(() => {
    router.push("/(tabs)/upcoming");
  }, []);

  const handleOpenMovie = useCallback((id: number) => {
    router.push({
      pathname: "/(tabs)/movies/[id]",
      params: { id: String(id) },
    });
  }, []);

  const handleOpenSeriesItem = useCallback((id: number) => {
    router.push({
      pathname: "/(tabs)/series/[id]",
      params: { id: String(id) },
    });
  }, []);

  const handleHeroPress = useCallback(() => {
    if (!home.hero) return;
    if (home.hero.kind === "download") {
      handleOpenQueue();
      return;
    }
    if (home.hero.kind === "movie") {
      handleOpenMovie(home.hero.item.id);
      return;
    }
    handleOpenSeriesItem(home.hero.item.id);
  }, [handleOpenMovie, handleOpenQueue, handleOpenSeriesItem, home.hero]);

  const fadeIn = createFadeIn(reduceMotion);

  const header = (
    <View
      style={[
        styles.headerRow,
        {
          gap: scaledSpace.md,
          paddingHorizontal: scaledSpace.md,
          paddingBottom: scaledSpace.sm,
          paddingTop: scaledSpace.sm,
        },
      ]}
    >
      <View style={[styles.brandRow, { gap: scaledSpace.sm }]}>
        <AppLogo size={Math.round(34 * scale)} />
        <Text role="headline">Arrmada</Text>
      </View>
      <View style={[styles.healthRow, { flex: 1, gap: scaledSpace.md }]}>
        {home.health.radarr ? (
          <ServiceHealthDot
            health={home.health.radarr}
            showLabel={false}
            useLogo
          />
        ) : null}
        {home.health.sonarr ? (
          <ServiceHealthDot
            health={home.health.sonarr}
            showLabel={false}
            useLogo
          />
        ) : null}
      </View>
      <IconButton
        accessibilityLabel={t("action.settings")}
        icon="⚙"
        iconName="cog"
        onPress={handleOpenSettings}
        variant="outline"
      />
    </View>
  );

  const refreshControl = (
    <RefreshControl
      colors={[colors.text]}
      onRefresh={handleRefresh}
      refreshing={isRefreshing}
      tintColor={colors.text}
    />
  );

  return (
    <Screen horizontalPadding={0} header={header}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        refreshControl={refreshControl}
        style={styles.scroll}
      >
        {deviceOffline ? (
          <View
            style={{
              marginBottom: scaledSpace.md,
              paddingHorizontal: scaledSpace.md,
            }}
          >
            <ErrorBanner message={t("offline.deviceOffline")} />
          </View>
        ) : (
          <>
            {home.networkErrors.map((entry) => (
              <View
                key={entry.service}
                style={{
                  marginBottom: scaledSpace.md,
                  paddingHorizontal: scaledSpace.md,
                }}
              >
                <ErrorBanner
                  message={entry.message}
                  onRetry={() => home.refetchService(entry.service)}
                  onSettings={handleOpenSettings}
                />
              </View>
            ))}

            {upcoming.networkErrors
              .filter(
                (entry) =>
                  !home.networkErrors.some(
                    (homeError) => homeError.service === entry.service,
                  ),
              )
              .map((entry) => (
                <View
                  key={`upcoming-${entry.service}`}
                  style={{
                    marginBottom: scaledSpace.md,
                    paddingHorizontal: scaledSpace.md,
                  }}
                >
                  <ErrorBanner
                    message={entry.message}
                    onRetry={() => upcoming.refetchService(entry.service)}
                    onSettings={handleOpenSettings}
                  />
                </View>
              ))}
          </>
        )}

        <Animated.View
          entering={fadeIn}
          style={{ gap: scaledSpace.lg, paddingBottom: scaledSpace["2xl"] }}
        >
          {home.isLoading ? (
            <View style={{ gap: scaledSpace.lg }}>
              <Skeleton borderRadius={radii.lg} height={Math.round(224 * scale)} />
              <View style={{ gap: scaledSpace.sm }}>
                <Skeleton height={Math.round(18 * scale)} width="35%" />
                <View style={{ flexDirection: "row", gap: scaledSpace.sm }}>
                  <Skeleton
                    borderRadius={radii.lg}
                    height={Math.round(posterWidth * 1.5)}
                    width={posterWidth}
                  />
                  <Skeleton
                    borderRadius={radii.lg}
                    height={Math.round(posterWidth * 1.5)}
                    width={posterWidth}
                  />
                  <Skeleton
                    borderRadius={radii.lg}
                    height={Math.round(posterWidth * 1.5)}
                    width={posterWidth}
                  />
                </View>
              </View>
            </View>
          ) : (
            <>
              {home.hero ? (
                <HeroBanner
                  kind={home.hero.kind}
                  layout="cinema"
                  onPress={handleHeroPress}
                  posterUrl={home.hero.item.posterUrl}
                  progress={getHeroProgress(home.hero)}
                  subtitle={formatHeroSubtitle(home.hero)}
                  title={home.hero.item.title}
                />
              ) : null}

              {home.downloadingItems.length > 0 ? (
                <PosterRow
                  onSeeAll={handleOpenQueue}
                  title={t("home.inProgress")}
                >
                  {home.downloadingItems.map((item) => {
                    const selection = selectionFromDownload(item);
                    return (
                      <PosterCard
                        key={selection.key}
                        onLongPress={() =>
                          quick.openPrimaryFromSelection(selection)
                        }
                        onPress={() => quick.toggle(selection)}
                        posterUrl={item.posterUrl}
                        progress={item.progress > 0 ? item.progress : undefined}
                        selected={quick.selected?.key === selection.key}
                        title={item.title}
                        width={posterWidth}
                      />
                    );
                  })}
                </PosterRow>
              ) : null}

              {upcoming.previewItems.length > 0 ? (
                <PosterRow
                  onSeeAll={handleOpenUpcoming}
                  title={t("home.sectionUpcoming")}
                >
                  {upcoming.previewItems.map((item) => {
                    const selection = selectionFromUpcoming(item, {
                      movies: home.movies,
                      series: home.series,
                    });
                    return (
                      <PosterCard
                        key={selection.key}
                        availability={selection.availability}
                        cornerBadge={formatPosterDate(item.date)}
                        onLongPress={() =>
                          quick.openPrimaryFromSelection(selection)
                        }
                        onPress={() => quick.toggle(selection)}
                        posterUrl={item.posterUrl}
                        selected={quick.selected?.key === selection.key}
                        title={item.title}
                        width={posterWidth}
                      />
                    );
                  })}
                </PosterRow>
              ) : null}

              {home.recentMovies.length > 0 ? (
                <PosterRow
                  onSeeAll={handleOpenMovies}
                  title={t("home.sectionRecentMovies")}
                >
                  {home.recentMovies.map((movie) => {
                    const selection = selectionFromMovie(movie);
                    return (
                      <PosterCard
                        key={selection.key}
                        availability={selection.availability}
                        onLongPress={() =>
                          quick.openPrimaryFromSelection(selection)
                        }
                        onPress={() => quick.toggle(selection)}
                        posterUrl={movie.posterUrl}
                        selected={quick.selected?.key === selection.key}
                        title={movie.title}
                        width={posterWidth}
                      />
                    );
                  })}
                </PosterRow>
              ) : null}

              {home.recentSeries.length > 0 ? (
                <PosterRow
                  onSeeAll={handleOpenSeries}
                  title={t("home.sectionRecentSeries")}
                >
                  {home.recentSeries.map((series) => {
                    const selection = selectionFromSeries(series);
                    return (
                      <PosterCard
                        key={selection.key}
                        availability={selection.availability}
                        onLongPress={() =>
                          quick.openPrimaryFromSelection(selection)
                        }
                        onPress={() => quick.toggle(selection)}
                        posterUrl={series.posterUrl}
                        selected={quick.selected?.key === selection.key}
                        title={series.title}
                        width={posterWidth}
                      />
                    );
                  })}
                </PosterRow>
              ) : null}

              {!home.isLoading &&
              !upcoming.isLoading &&
              !home.hero &&
              home.downloadingItems.length === 0 &&
              upcoming.previewItems.length === 0 &&
              home.recentMovies.length === 0 &&
              home.recentSeries.length === 0 &&
              home.networkErrors.length === 0 &&
              upcoming.networkErrors.length === 0 ? (
                <View style={{ paddingHorizontal: scaledSpace.md }}>
                  <EmptyState
                    message={t("home.emptyBody")}
                    title={t("home.emptyTitle")}
                  />
                </View>
              ) : null}
            </>
          )}
        </Animated.View>
      </ScrollView>

      <MediaQuickSheet {...quick.sheetProps} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  brandRow: {
    alignItems: "center",
    flexDirection: "row",
  },
  healthRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});