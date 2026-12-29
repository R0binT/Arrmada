import { openSettingsServices } from "@/features/settings/open-settings";
import { router } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
    FlatList,
    RefreshControl,
    ScrollView,
    StyleSheet,
    View,
} from "react-native";

import {
    EmptyState,
    ErrorBanner,
    MediaQuickSheet,
    PosterGridSkeleton,
} from "@/components";
import { getLibraryFilterChips } from "@/features/library/library-filter-chips";
import { selectionFromSeries } from "@/features/media-quick/build-media-quick-selection";
import { useMediaQuickController } from "@/features/media-quick/use-media-quick-controller";
import {
    filterSeries,
    getErrorMessage,
    type SeriesFilter,
    useSeriesList,
} from "@/features/series/use-series";
import { useI18n } from "@/i18n";
import { LibrarySyncPosterCard } from "@/offline/LibrarySyncPosterCard";
import { resolveSeriesOptimisticKey } from "@/offline/offline-ui-selectors";
import { isDeviceOffline } from "@/offline/should-enqueue-arr-write";
import { useOfflineStatus } from "@/offline/use-offline-status";
import { space } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { Screen, TextField } from "@/ui";
import { LibraryFilterChips } from "../movies/_components/LibraryFilterChips";
import { LibraryIndexHeader } from "../movies/_components/LibraryIndexHeader";
import { OfflineDataNotice } from "../movies/_components/OfflineDataNotice";

const CARD_WIDTH = 108;
const CARD_GAP = space.sm;

export default function SeriesScreen() {
    const { colors } = useTheme();
    const { t, locale } = useI18n();
    const { space: scaledSpace } = useUiSize();
    const [filter, setFilter] = useState<SeriesFilter>("all");
    const [search, setSearch] = useState("");
    const seriesQuery = useSeriesList();
    const quick = useMediaQuickController();
    const filterChips = useMemo(() => getLibraryFilterChips(locale), [locale]);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const offlineStatus = useOfflineStatus();

    const filteredSeries = seriesQuery.data
        ? filterSeries(seriesQuery.data, filter, search)
        : [];

    const isEmptyLibrary = seriesQuery.data?.length === 0;
    const deviceOffline = isDeviceOffline(offlineStatus);
    const isLoadingLibrary = seriesQuery.isLoading && !seriesQuery.data;
    const hasErrorWithoutData = seriesQuery.isError && !seriesQuery.data;
    const showOfflineNotice = deviceOffline && hasErrorWithoutData;
    const showErrorBanner = hasErrorWithoutData && !deviceOffline;
    const showStaleBanner = seriesQuery.isError && Boolean(seriesQuery.data?.length);

    const handleRefresh = useCallback(() => {
        setIsRefreshing(true);
        void seriesQuery.refetch().finally(() => {
            setIsRefreshing(false);
        });
    }, [seriesQuery]);

    const refreshControl = (
        <RefreshControl
            colors={[colors.text]}
            onRefresh={handleRefresh}
            refreshing={isRefreshing}
            tintColor={colors.text}
        />
    );

    const handleOpenAdd = useCallback(() => {
        router.push("/(tabs)/series/add");
    }, []);

    const handleOpenSettings = useCallback(() => {
        openSettingsServices();
    }, []);

    const handleRetry = useCallback(() => {
        void seriesQuery.refetch();
    }, [seriesQuery]);

    return (
        <Screen
            header={
                <LibraryIndexHeader
                    actionLabel={t("library.addSeriesA11y")}
                    onAction={handleOpenAdd}
                    title={t("tabs.series")}
                />
            }
        >
            <View style={styles.body}>
                <TextField
                    accessibilityLabel={t("library.searchSeriesA11y")}
                    autoCapitalize="none"
                    autoCorrect={false}
                    onChangeText={setSearch}
                    placeholder={t("library.searchPlaceholder")}
                    style={[styles.search, { marginBottom: scaledSpace.md }]}
                    value={search}
                />

                <LibraryFilterChips
                    activeKey={filter}
                    chips={filterChips}
                    onSelect={setFilter}
                />

                {showStaleBanner ? (
                    <View style={{ marginBottom: scaledSpace.md }}>
                        <ErrorBanner
                            message={getErrorMessage(seriesQuery.error)}
                            onRetry={handleRetry}
                            onSettings={handleOpenSettings}
                        />
                    </View>
                ) : null}

                {isLoadingLibrary ? (
                    <ScrollView
                        contentContainerStyle={styles.fillScroll}
                        refreshControl={refreshControl}
                        style={styles.scroll}
                    >
                        <PosterGridSkeleton cardWidth={CARD_WIDTH} />
                    </ScrollView>
                ) : showOfflineNotice ? (
                    <ScrollView
                        contentContainerStyle={styles.fillScroll}
                        refreshControl={refreshControl}
                        style={styles.scroll}
                    >
                        <OfflineDataNotice onRetry={handleRetry} />
                    </ScrollView>
                ) : showErrorBanner ? (
                    <ScrollView
                        contentContainerStyle={styles.fillScroll}
                        refreshControl={refreshControl}
                        style={styles.scroll}
                    >
                        <ErrorBanner
                            message={getErrorMessage(seriesQuery.error)}
                            onRetry={handleRetry}
                            onSettings={handleOpenSettings}
                        />
                    </ScrollView>
                ) : isEmptyLibrary ? (
                    <ScrollView
                        contentContainerStyle={styles.fillScroll}
                        refreshControl={refreshControl}
                        style={styles.scroll}
                    >
                        <EmptyState
                            actionLabel={t("library.addSeriesA11y")}
                            message={t("library.emptySeriesBody")}
                            onAction={handleOpenAdd}
                            title={t("library.emptySeriesTitle")}
                        />
                    </ScrollView>
                ) : filteredSeries.length === 0 ? (
                    <ScrollView
                        contentContainerStyle={styles.fillScroll}
                        refreshControl={refreshControl}
                        style={styles.scroll}
                    >
                        <EmptyState
                            message={t("library.emptyFilterSeriesBody")}
                            title={t("library.emptyFilterTitle")}
                        />
                    </ScrollView>
                ) : (
                    <FlatList
                        columnWrapperStyle={styles.row}
                        contentContainerStyle={styles.grid}
                        data={filteredSeries}
                        extraData={quick.selected?.key}
                        keyExtractor={(item) => String(item.id)}
                        numColumns={3}
                        refreshControl={refreshControl}
                        renderItem={({ item }) => {
                            const selection = selectionFromSeries(item);
                            return (
                                <View style={styles.cardCell}>
                                    <LibrarySyncPosterCard
                                        availability={selection.availability}
                                        onLongPress={() => quick.openPrimaryFromSelection(selection)}
                                        onPress={() => quick.toggle(selection)}
                                        optimisticKey={resolveSeriesOptimisticKey(item)}
                                        posterUrl={item.posterUrl}
                                        selected={quick.selected?.key === selection.key}
                                        title={`${item.title} (${item.year})`}
                                        width={CARD_WIDTH}
                                    />
                                </View>
                            );
                        }}
                        showsVerticalScrollIndicator={false}
                        style={styles.list}
                    />
                )}
            </View>
            <MediaQuickSheet {...quick.sheetProps} />
        </Screen>
    );
}

const styles = StyleSheet.create({
    body: {
        flex: 1,
    },
    fillScroll: {
        flexGrow: 1,
    },
    grid: {
        paddingBottom: space.xl,
    },
    list: {
        flex: 1,
    },
    row: {
        gap: CARD_GAP,
        justifyContent: "center",
        marginBottom: CARD_GAP,
    },
    scroll: {
        flex: 1,
    },
    search: {},
    cardCell: {
        alignItems: "center",
        flex: 1,
        maxWidth: "33.333%",
    },
});