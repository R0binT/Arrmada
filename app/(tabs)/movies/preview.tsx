import { router, useLocalSearchParams } from "expo-router";
import { openSettingsServices } from "@/features/settings/open-settings";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import {
  AudioChoiceSheet,
  DetailImmersiveHeader,
  EmptyState,
  ErrorBanner,
  IconButton,
  MediaMetaBlock,
  Screen,
} from "@/components";
import {
  getErrorMessage,
  useAddMovie,
  useGrabMovieRelease,
  useMovieCandidatePreview,
  useMovieDefaults,
} from "@/features/movies/use-movies";
import type { AudioPreference } from "@/features/releases/resolve-release-decision";
import {
  finishPendingAudioChoice,
  type PendingAudioChoice,
} from "@/features/releases/smart-grab";
import { startMovieDownloadAfterAdd } from "@/features/releases/start-download-after-add";
import { startQueueBurstFromCache } from "@/features/queue/start-queue-burst";
import { useArrClients } from "@/hooks/use-arr-clients";
import { useQueryClient } from "@tanstack/react-query";
import { useI18n } from "@/i18n";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { isDeviceOffline } from "@/offline/should-enqueue-arr-write";
import { isQueuedArrWrite } from "@/offline/use-arr-mutation";
import { useOfflineStatus } from "@/offline/use-offline-status";
import {
  Button,
  createFadeIn,
  Surface,
  Text,
  useReduceMotion,
} from "@/ui";

const parseTmdbId = (value: string | string[] | undefined): number => {
  const raw = Array.isArray(value) ? value[0] : value;
  return Number(raw);
};

export default function MoviePreviewScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { space: scaledSpace } = useUiSize();
  const reduceMotion = useReduceMotion();
  const { tmdbId: tmdbIdParam } = useLocalSearchParams<{ tmdbId: string }>();
  const tmdbId = parseTmdbId(tmdbIdParam);
  const { radarr } = useArrClients();
  const queryClient = useQueryClient();
  const offlineStatus = useOfflineStatus();
  const deviceOffline = isDeviceOffline(offlineStatus);
  const previewQuery = useMovieCandidatePreview(tmdbId);
  const defaultsQuery = useMovieDefaults();
  const addMutation = useAddMovie();
  const grabMutation = useGrabMovieRelease();
  const [feedback, setFeedback] = useState<string | undefined>();
  const [searchBusy, setSearchBusy] = useState(false);
  const [pendingChoice, setPendingChoice] = useState<
    PendingAudioChoice | undefined
  >();
  const backTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  useEffect(() => {
    if (!feedback || searchBusy) return;
    const timer = setTimeout(() => setFeedback(undefined), 4000);
    return () => clearTimeout(timer);
  }, [feedback, searchBusy]);

  useEffect(
    () => () => {
      if (backTimerRef.current !== undefined) {
        clearTimeout(backTimerRef.current);
      }
    },
    [],
  );

  const scheduleBack = useCallback(() => {
    if (backTimerRef.current !== undefined) {
      clearTimeout(backTimerRef.current);
    }
    backTimerRef.current = setTimeout(() => router.back(), 1500);
  }, []);

  const candidate = previewQuery.data ?? undefined;
  const qualityProfileId = defaultsQuery.data?.defaultQualityProfileId;
  const rootFolderPath = defaultsQuery.data?.defaultRootFolderPath;

  const canAdd = useMemo(
    () =>
      Boolean(candidate) &&
      !candidate?.inLibrary &&
      qualityProfileId !== undefined &&
      rootFolderPath !== undefined &&
      !addMutation.isPending &&
      !searchBusy &&
      !defaultsQuery.isLoading &&
      !deviceOffline,
    [
      addMutation.isPending,
      candidate,
      defaultsQuery.isLoading,
      deviceOffline,
      qualityProfileId,
      rootFolderPath,
      searchBusy,
    ],
  );

  const handleBack = useCallback(() => {
    router.back();
  }, []);

  const handleOpenSettings = useCallback(() => {
    openSettingsServices();
  }, []);

  const handleOpenLibrary = useCallback(() => {
    if (candidate?.libraryId === undefined) return;
    router.push({
      pathname: "/(tabs)/movies/[id]",
      params: { id: String(candidate.libraryId) },
    });
  }, [candidate]);

  const handleAudioChoice = useCallback(
    async (preference: AudioPreference) => {
      if (!pendingChoice) return;
      const pending = pendingChoice;
      setPendingChoice(undefined);
      try {
        await finishPendingAudioChoice(pending, preference, (release) =>
          grabMutation.mutateAsync(release),
        );
      } catch (error) {
        setFeedback(getErrorMessage(error));
        return;
      }
      router.back();
    },
    [grabMutation, pendingChoice],
  );

  const handleAdd = useCallback(async () => {
    if (
      deviceOffline ||
      !candidate ||
      candidate.inLibrary ||
      qualityProfileId === undefined ||
      !rootFolderPath
    ) {
      return;
    }

    try {
      setSearchBusy(true);
      setFeedback(t("action.adding"));
      const created = await addMutation.mutateAsync({
        tmdbId: candidate.tmdbId,
        qualityProfileId,
        rootFolderPath,
        title: candidate.title,
        year: candidate.year,
        posterUrl: candidate.posterUrl,
        overview: candidate.overview,
      });
      if (isQueuedArrWrite(created)) {
        setFeedback(t("offline.addQueued"));
        scheduleBack();
        return;
      }
      const createdId =
        typeof created === "object" &&
        created !== null &&
        "id" in created &&
        typeof (created as { id: unknown }).id === "number"
          ? (created as { id: number }).id
          : undefined;
      if (createdId && radarr) {
        setFeedback(t("action.searching"));
        const outcome = await startMovieDownloadAfterAdd({
          movieId: createdId,
          getMovieReleases: (movieId) => radarr.getMovieReleases(movieId),
          moviesSearch: (movieId) =>
            radarr.command("MoviesSearch", { movieIds: [movieId] }),
          grab: (release) => grabMutation.mutateAsync(release),
        });
        if (outcome.type === "choose") {
          setPendingChoice(outcome.pending);
          setFeedback(undefined);
          return;
        }
        if (outcome.type === "arrSearchStarted") {
          startQueueBurstFromCache(queryClient);
        }
        setFeedback(t("detail.downloadStarted"));
        scheduleBack();
        return;
      }
      router.back();
    } catch (error) {
      setFeedback(getErrorMessage(error));
    } finally {
      setSearchBusy(false);
    }
  }, [
    addMutation,
    candidate,
    deviceOffline,
    grabMutation,
    qualityProfileId,
    queryClient,
    radarr,
    rootFolderPath,
    scheduleBack,
    t,
  ]);

  if (!Number.isFinite(tmdbId) || tmdbId <= 0) {
    return (
      <Screen>
        <View style={[styles.topBar, { marginBottom: scaledSpace.md }]}>
          <IconButton
            accessibilityLabel={t("action.back")}
            icon="←"
            onPress={handleBack}
          />
        </View>
        <ErrorBanner message={t("add.invalidId")} />
      </Screen>
    );
  }

  if (previewQuery.isLoading && !previewQuery.data) {
    return (
      <Screen>
        <View style={[styles.topBar, { marginBottom: scaledSpace.md }]}>
          <IconButton
            accessibilityLabel={t("action.back")}
            icon="←"
            onPress={handleBack}
          />
        </View>
        <View style={styles.loading}>
          <ActivityIndicator color={colors.accent} size="large" />
        </View>
      </Screen>
    );
  }

  if (previewQuery.isError && !previewQuery.data) {
    return (
      <Screen>
        <View style={[styles.topBar, { marginBottom: scaledSpace.md }]}>
          <IconButton
            accessibilityLabel={t("action.back")}
            icon="←"
            onPress={handleBack}
          />
        </View>
        <ErrorBanner
          message={getErrorMessage(previewQuery.error)}
          onRetry={() => void previewQuery.refetch()}
          onSettings={handleOpenSettings}
        />
      </Screen>
    );
  }

  if (!candidate) {
    return (
      <Screen>
        <View style={[styles.topBar, { marginBottom: scaledSpace.md }]}>
          <IconButton
            accessibilityLabel={t("action.back")}
            icon="←"
            onPress={handleBack}
          />
        </View>
        <EmptyState
          message={t("add.tryAnotherTitle")}
          title={t("add.noResults")}
        />
      </Screen>
    );
  }

  const isInLibrary =
    candidate.inLibrary && candidate.libraryId !== undefined;

  return (
    <Screen scroll>
      <DetailImmersiveHeader
        actions={
          isInLibrary ? (
            <Button
              accessibilityLabel={t("add.seeFiche")}
              onPress={handleOpenLibrary}
              style={styles.fullWidthButton}
            >
              {t("add.seeFiche")}
            </Button>
          ) : (
            <Button
              accessibilityLabel={t("action.addNamedA11y", {
                title: candidate.title,
              })}
              disabled={!canAdd}
              loading={searchBusy}
              onPress={() => void handleAdd()}
              style={styles.fullWidthButton}
            >
              {addMutation.isPending
                ? t("action.adding")
                : searchBusy
                  ? t("action.searching")
                  : t("action.add")}
            </Button>
          )
        }
        backLabel={t("action.back")}
        meta={
          <Text role="label" tone="muted">
            {candidate.year}
          </Text>
        }
        onBack={handleBack}
        posterUrl={candidate.posterUrl}
        title={candidate.title}
      />

      {deviceOffline ? (
        <ErrorBanner message={t("offline.deviceOffline")} />
      ) : null}
      {previewQuery.isError ? (
        <ErrorBanner
          message={getErrorMessage(previewQuery.error)}
          onRetry={() => void previewQuery.refetch()}
          onSettings={handleOpenSettings}
        />
      ) : null}
      {!deviceOffline && defaultsQuery.isError ? (
        <ErrorBanner
          message={getErrorMessage(defaultsQuery.error)}
          onRetry={() => void defaultsQuery.refetch()}
          onSettings={handleOpenSettings}
        />
      ) : null}
      {!deviceOffline && offlineStatus.radarr === "unreachable" ? (
        <ErrorBanner
          message={t("offline.missingDefaults")}
          onSettings={handleOpenSettings}
        />
      ) : null}
      {defaultsQuery.isSuccess &&
      (qualityProfileId === undefined || rootFolderPath === undefined) ? (
        <ErrorBanner
          message={t("add.defaultsIncomplete")}
          onSettings={handleOpenSettings}
        />
      ) : null}

      <Animated.View
        entering={createFadeIn(reduceMotion)}
        style={{ gap: scaledSpace.md, marginBottom: scaledSpace.lg }}
      >
        <MediaMetaBlock
          added={undefined}
          genres={candidate.genres}
          networkOrStudio={undefined}
          runtimeMinutes={candidate.runtimeMinutes}
        />
        {candidate.overview.trim().length > 0 ? (
          <Text role="body" tone="muted">
            {candidate.overview}
          </Text>
        ) : null}
        {isInLibrary ? (
          <Text role="body" tone="muted">
            {t("add.alreadyInLibraryHint")}
          </Text>
        ) : null}
      </Animated.View>

      <AudioChoiceSheet
        onChooseVf={() => void handleAudioChoice("vf")}
        onChooseVo={() => void handleAudioChoice("vo")}
        onDismiss={() => {
          setPendingChoice(undefined);
          router.back();
        }}
        qualityName={pendingChoice?.qualityName ?? ""}
        visible={pendingChoice !== undefined}
      />

      {feedback && !searchBusy ? (
        <Surface
          radius="md"
          style={[
            styles.toast,
            {
              bottom: scaledSpace.lg,
              paddingHorizontal: scaledSpace.md,
              paddingVertical: scaledSpace.sm,
            },
          ]}
          tone="elevated"
        >
          <View accessibilityLiveRegion="polite">
            <Text role="label">{feedback}</Text>
          </View>
        </Surface>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    alignItems: "center",
    flexDirection: "row",
  },
  loading: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  fullWidthButton: {
    alignSelf: "stretch",
  },
  toast: {
    alignSelf: "center",
    position: "absolute",
  },
});
