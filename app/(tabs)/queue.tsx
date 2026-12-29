import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { FlatList, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import type { QueueItem } from "@/arr-client";
import {
  EmptyState,
  ErrorBanner,
  IconButton,
  QueueRow,
  QueueSkeleton,
  Screen,
} from "@/components";
import {
  getQueueErrorMessage,
  useQueue,
  useQueueMutations,
} from "@/features/queue/use-queue";
import { openSettingsServices } from "@/features/settings/open-settings";
import { isDeviceOffline } from "@/offline/should-enqueue-arr-write";
import { useOfflineStatus } from "@/offline/use-offline-status";
import { useI18n } from "@/i18n";
import { queryKeys } from "@/lib/query-keys";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import {
  createFadeSlideUp,
  Text,
  ToastStack,
  useReduceMotion,
  type ToastItem,
  type ToastTone,
} from "@/ui";
import { useQueryClient } from "@tanstack/react-query";

export default function QueueScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { space: scaledSpace } = useUiSize();
  const reduceMotion = useReduceMotion();
  const queryClient = useQueryClient();
  const offlineStatus = useOfflineStatus();
  const deviceOffline = isDeviceOffline(offlineStatus);
  const [isFocused, setIsFocused] = useState(false);
  const queueQuery = useQueue({ enabled: true, poll: isFocused });
  const mutations = useQueueMutations();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const toastIdRef = useRef(0);
  const [toastItems, setToastItems] = useState<readonly ToastItem[]>([]);

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      void queryClient.invalidateQueries({ queryKey: queryKeys.queue.all });
      return () => setIsFocused(false);
    }, [queryClient]),
  );

  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    void queueQuery.refetch().finally(() => {
      setIsRefreshing(false);
    });
  }, [queueQuery]);

  const refreshControl = (
    <RefreshControl
      colors={[colors.text]}
      onRefresh={handleRefresh}
      refreshing={isRefreshing}
      tintColor={colors.text}
    />
  );

  const activeCount = queueQuery.items.filter(
    (item) => item.status === "downloading" || item.status === "queued",
  ).length;

  const handleOpenMovies = useCallback(() => {
    router.navigate("/(tabs)/movies");
  }, []);

  const handleOpenSettings = useCallback(() => {
    openSettingsServices();
  }, []);

  const pushToast = useCallback((message: string, tone: ToastTone) => {
    toastIdRef.current += 1;
    const id = `queue-toast-${toastIdRef.current}`;
    setToastItems((prev) => [...prev.slice(-2), { id, message, tone }]);
  }, []);

  const handleDismissToast = useCallback((id: string) => {
    setToastItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const runMutation = useCallback(
    async (
      action: () => Promise<unknown>,
      successMessage: string,
      successTone: ToastTone,
    ) => {
      try {
        await action();
        pushToast(successMessage, successTone);
      } catch (error) {
        pushToast(getQueueErrorMessage(error), "danger");
      }
    },
    [pushToast],
  );

  const handleOpenItem = useCallback((item: QueueItem) => {
    if (item.service === "radarr" && item.movieId !== undefined) {
      router.push({
        pathname: "/(tabs)/movies/[id]",
        params: { id: String(item.movieId) },
      });
      return;
    }
    if (item.seriesId !== undefined) {
      router.push({
        pathname: "/(tabs)/series/[id]",
        params: { id: String(item.seriesId) },
      });
    }
  }, []);

  const handleRemove = useCallback(
    (item: QueueItem) => {
      void runMutation(
        () => mutations.remove.mutateAsync(item),
        t("home.toastRemoved"),
        "neutral",
      );
    },
    [mutations.remove, runMutation, t],
  );

  const handlePause = useCallback(
    (item: QueueItem) => {
      const resuming = item.status === "paused";
      void runMutation(
        () => mutations.pause.mutateAsync(item),
        resuming ? t("home.toastResumed") : t("home.toastPaused"),
        resuming ? "success" : "info",
      );
    },
    [mutations.pause, runMutation, t],
  );

  const handleRetry = useCallback(
    (item: QueueItem) => {
      void runMutation(
        () => mutations.retry.mutateAsync(item),
        t("home.toastRetried"),
        "accent",
      );
    },
    [mutations.retry, runMutation, t],
  );

  const header = (
    <View style={[styles.headerRow, { gap: scaledSpace.md }]}>
      <View style={{ flex: 1, gap: scaledSpace.xs }}>
        <Text role="title">{t("queue.title")}</Text>
        <Text role="body" tone="muted">
          {t("queue.activeCount", { count: activeCount })}
        </Text>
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

  if (queueQuery.isError) {
    return (
      <Screen header={header}>
        <ScrollView
          contentContainerStyle={styles.refreshableFill}
          refreshControl={refreshControl}
          style={styles.refreshableScroll}
        >
          {deviceOffline ? (
            <ErrorBanner message={t("offline.deviceOffline")} />
          ) : (
            <>
              {queueQuery.radarrError ? (
                <View style={styles.bannerWrap}>
                  <ErrorBanner
                    message={t("queue.moviesError", {
                      message: getQueueErrorMessage(queueQuery.radarrError),
                    })}
                    onRetry={() => queueQuery.refetchRadarr()}
                    onSettings={handleOpenSettings}
                  />
                </View>
              ) : null}
              {queueQuery.sonarrError ? (
                <View style={styles.bannerWrap}>
                  <ErrorBanner
                    message={t("queue.seriesError", {
                      message: getQueueErrorMessage(queueQuery.sonarrError),
                    })}
                    onRetry={() => queueQuery.refetchSonarr()}
                    onSettings={handleOpenSettings}
                  />
                </View>
              ) : null}
              {!queueQuery.radarrError && !queueQuery.sonarrError ? (
                <ErrorBanner
                  message={getQueueErrorMessage(queueQuery.error)}
                  onRetry={() => void queueQuery.refetch()}
                  onSettings={handleOpenSettings}
                />
              ) : null}
            </>
          )}
        </ScrollView>
      </Screen>
    );
  }

  return (
    <Screen header={header}>
      {deviceOffline ? (
        <View style={{ marginBottom: scaledSpace.md }}>
          <ErrorBanner message={t("offline.deviceOffline")} />
        </View>
      ) : (
        <>
          {queueQuery.radarrError ? (
            <View style={{ marginBottom: scaledSpace.md }}>
              <ErrorBanner
                message={t("queue.moviesError", {
                  message: getQueueErrorMessage(queueQuery.radarrError),
                })}
                onRetry={() => queueQuery.refetchRadarr()}
                onSettings={handleOpenSettings}
              />
            </View>
          ) : null}
          {queueQuery.sonarrError ? (
            <View style={{ marginBottom: scaledSpace.md }}>
              <ErrorBanner
                message={t("queue.seriesError", {
                  message: getQueueErrorMessage(queueQuery.sonarrError),
                })}
                onRetry={() => queueQuery.refetchSonarr()}
                onSettings={handleOpenSettings}
              />
            </View>
          ) : null}
        </>
      )}

      {queueQuery.isLoading ? (
        <ScrollView
          contentContainerStyle={styles.refreshableFill}
          refreshControl={refreshControl}
          style={styles.refreshableScroll}
        >
          <QueueSkeleton />
        </ScrollView>
      ) : queueQuery.items.length === 0 ? (
        <ScrollView
          contentContainerStyle={styles.refreshableFill}
          refreshControl={refreshControl}
          style={styles.refreshableScroll}
        >
          <EmptyState
            actionLabel={t("queue.seeMovies")}
            message={t("queue.emptyBody")}
            onAction={handleOpenMovies}
            title={t("queue.emptyTitle")}
          />
        </ScrollView>
      ) : (
        <FlatList
          contentContainerStyle={[
            styles.list,
            { gap: scaledSpace.sm, paddingBottom: scaledSpace.xl },
          ]}
          data={queueQuery.items}
          keyExtractor={(item) => `${item.service}-${item.id}`}
          refreshControl={refreshControl}
          renderItem={({ item, index }) => (
            <Animated.View entering={createFadeSlideUp(reduceMotion, index)}>
              <QueueRow
                item={item}
                onPause={item.canPause ? () => handlePause(item) : undefined}
                onPress={
                  item.movieId !== undefined || item.seriesId !== undefined
                    ? () => handleOpenItem(item)
                    : undefined
                }
                onRemove={() => handleRemove(item)}
                onRetry={() => handleRetry(item)}
              />
            </Animated.View>
          )}
          showsVerticalScrollIndicator={false}
          style={styles.listContainer}
        />
      )}

      <ToastStack items={toastItems} onDismiss={handleDismissToast} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  bannerWrap: {},
  headerRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  listContainer: {
    flex: 1,
  },
  list: {},
  refreshableFill: {
    flexGrow: 1,
  },
  refreshableScroll: {
    flex: 1,
  },
});
