import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import Animated from "react-native-reanimated";

import type { CalendarEvent, UpcomingItem } from "@/arr-client";
import {
  EmptyState,
  ErrorBanner,
  IconButton,
  Screen,
  UpcomingCalendar,
  UpcomingRow,
} from "@/components";
import { openSettingsServices } from "@/features/settings/open-settings";
import { startOfMonth } from "@/features/upcoming/calendar-utils";
import {
  loadUpcomingViewMode,
  saveUpcomingViewMode,
  type UpcomingViewMode,
} from "@/features/upcoming/upcoming-view-preference";
import { useUpcoming } from "@/features/upcoming/use-upcoming";
import { isDeviceOffline } from "@/offline/should-enqueue-arr-write";
import { useOfflineStatus } from "@/offline/use-offline-status";
import { useI18n } from "@/i18n";
import { radii } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import {
  createFadeSlideUp,
  pressScaleStyle,
  Surface,
  Text,
  useReduceMotion,
} from "@/ui";

export default function UpcomingScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { space: scaledSpace, minTouchTarget: touchTarget } = useUiSize();
  const reduceMotion = useReduceMotion();
  const offlineStatus = useOfflineStatus();
  const deviceOffline = isDeviceOffline(offlineStatus);
  const [viewMode, setViewMode] = useState<UpcomingViewMode>("list");
  const [visibleMonth, setVisibleMonth] = useState(() =>
    startOfMonth(new Date()),
  );
  const upcoming = useUpcoming(viewMode === "calendar" ? { visibleMonth } : {});
  const userChangedViewMode = useRef(false);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      void loadUpcomingViewMode()
        .then((mode) => {
          if (!cancelled && !userChangedViewMode.current) {
            setViewMode(mode);
          }
        })
        .catch(() => undefined);
      return () => {
        cancelled = true;
      };
    }, []),
  );

  const handleSetViewMode = useCallback((mode: UpcomingViewMode) => {
    userChangedViewMode.current = true;
    setViewMode(mode);
    void saveUpcomingViewMode(mode).catch(() => undefined);
  }, []);

  const handleOpenSettings = useCallback(() => {
    openSettingsServices();
  }, []);

  const handleOpenItem = useCallback((item: UpcomingItem | CalendarEvent) => {
    if (item.kind === "movie") {
      router.push({
        pathname: "/(tabs)/movies/[id]",
        params: { id: String(item.id) },
      });
      return;
    }
    router.push({
      pathname: "/(tabs)/series/[id]",
      params: { id: String(item.seriesId) },
    });
  }, []);

  const listEmpty =
    !upcoming.isLoading &&
    upcoming.items.length === 0 &&
    upcoming.networkErrors.length === 0;

  const renderToggle = (mode: UpcomingViewMode, label: string, a11y: string) => {
    const selected = viewMode === mode;
    return (
      <Pressable
        accessibilityLabel={a11y}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        onPress={() => handleSetViewMode(mode)}
        style={({ pressed }) => [
          styles.toggleButton,
          {
            minHeight: touchTarget,
            paddingHorizontal: scaledSpace.md,
          },
          selected ? { backgroundColor: colors.accentMuted } : null,
          pressScaleStyle(pressed, reduceMotion),
        ]}
      >
        <Text role="label" tone={selected ? "accent" : "muted"}>
          {label}
        </Text>
      </Pressable>
    );
  };

  const header = (
    <View style={[styles.header, { gap: scaledSpace.md }]}>
      <Text numberOfLines={1} role="title" style={{ flex: 1 }}>
        {t("upcoming.title")}
      </Text>
      <Surface
        radius="md"
        style={[styles.toggle, { padding: scaledSpace["2xs"] }]}
        tone="base"
      >
        {renderToggle("list", t("upcoming.list"), t("upcoming.listA11y"))}
        {renderToggle(
          "calendar",
          t("upcoming.calendar"),
          t("upcoming.calendarA11y"),
        )}
      </Surface>
      <IconButton
        accessibilityLabel={t("action.settings")}
        icon="⚙"
        iconName="cog"
        onPress={handleOpenSettings}
        variant="outline"
      />
    </View>
  );

  return (
    <Screen header={header}>
      {deviceOffline ? (
        <View style={{ marginBottom: scaledSpace.md }}>
          <ErrorBanner message={t("offline.deviceOffline")} />
        </View>
      ) : (
        upcoming.networkErrors.map((entry) => (
          <View
            key={entry.service}
            style={{ marginBottom: scaledSpace.md }}
          >
            <ErrorBanner
              message={entry.message}
              onRetry={() => upcoming.refetchService(entry.service)}
              onSettings={handleOpenSettings}
            />
          </View>
        ))
      )}

      {upcoming.isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.accent} size="large" />
        </View>
      ) : viewMode === "calendar" ? (
        <ScrollView contentContainerStyle={{ paddingBottom: scaledSpace.xl }}>
          <UpcomingCalendar
            events={upcoming.calendarEvents}
            month={visibleMonth}
            onMonthChange={setVisibleMonth}
            onPressItem={handleOpenItem}
          />
        </ScrollView>
      ) : listEmpty ? (
        <EmptyState
          message={t("upcoming.emptyBody")}
          title={t("upcoming.emptyTitle")}
        />
      ) : (
        <FlatList
          contentContainerStyle={{
            gap: scaledSpace.sm,
            paddingBottom: scaledSpace.xl,
          }}
          data={[...upcoming.items]}
          keyExtractor={(item) => `${item.kind}-${item.id}`}
          renderItem={({ item, index }) => (
            <Animated.View entering={createFadeSlideUp(reduceMotion, index)}>
              <UpcomingRow item={item} onPress={() => handleOpenItem(item)} />
            </Animated.View>
          )}
          ItemSeparatorComponent={() => (
            <View style={{ height: scaledSpace.sm }} />
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    flexDirection: "row",
  },
  toggle: {
    alignSelf: "flex-start",
    flexDirection: "row",
  },
  toggleButton: {
    borderRadius: radii.md - 2,
    justifyContent: "center",
  },
  loading: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
});
