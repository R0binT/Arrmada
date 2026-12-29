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
import { selectionFromMovie } from "@/features/media-quick/build-media-quick-selection";
import { useMediaQuickController } from "@/features/media-quick/use-media-quick-controller";
import {
    filterMovies,
    getErrorMessage,
    type MovieFilter,
    useMovies,
} from "@/features/movies/use-movies";
import { useI18n } from "@/i18n";
import { LibrarySyncPosterCard } from "@/offline/LibrarySyncPosterCard";
import { resolveMovieOptimisticKey } from "@/offline/offline-ui-selectors";
import { isDeviceOffline } from "@/offline/should-enqueue-arr-write";
import { useOfflineStatus } from "@/offline/use-offline-status";
import { space } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { Screen, TextField } from "@/ui";
import { LibraryFilterChips } from "./_components/LibraryFilterChips";
import { LibraryIndexHeader } from "./_components/LibraryIndexHeader";
import { OfflineDataNotice } from "./_components/OfflineDataNotice";

const CARD_WIDTH = 108;
const CARD_GAP = space.sm;

export default function MoviesScreen() {
    const { colors } = useTheme();
    const { t, locale } = useI18n();
    const { space: scaledSpace } = useUiSize();
    const [filter, setFilter] = useState<MovieFilter>("all");
    const [search, setSearch] = useState("");
    const moviesQuery = useMovies();
    const quick = useMediaQuickController();
    const filterChips = useMemo(() => getLibraryFilterChips(locale), [locale]);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const offlineStatus = useOfflineStatus();

    const filteredMovies = moviesQuery.data
        ? filterMovies(moviesQuery.data, filter, search)
        : [];

    const isEmptyLibrary = moviesQuery.data?.length === 0;
    const deviceOffline = isDeviceOffline(offlineStatus);
    const isLoadingLibrary = moviesQuery.isLoading && !moviesQuery.data;
    const hasErrorWithoutData = moviesQuery.isError && !moviesQuery.data;
    const showOfflineNotice = deviceOffline && hasErrorWithoutData;
    const showErrorBanner = hasErrorWithoutData && !deviceOffline;
    const showStaleBanner = moviesQuery.isError && Boolean(moviesQuery.data?.length);

    const handleRefresh = useCallback(() => {
        setIsRefreshing(true);
        void moviesQuery.refetch().finally(() => {
            setIsRefreshing(false);
        });
    }, [moviesQuery]);

    const refreshControl = (
        <RefreshControl
            colors={[colors.text]}
            onRefresh={handleRefresh}
            refreshing={isRefreshing}
            tintColor={colors.text}
        />
    );

    const handleOpenAdd = useCallback(() => {
        router.push("/(tabs)/movies/add");
    }, []);

    const handleOpenSettings = useCallback(() => {
        openSettingsServices();
    }, []);

    const handleRetry = useCallback(() => {
        void moviesQuery.refetch();
    }, [moviesQuery]);

    return (
        <Screen
            header={
                <LibraryIndexHeader
                    actionLabel={t("library.addMovieA11y")}
                    onAction={handleOpenAdd}
                    title={t("tabs.movies")}
                />
            }
        >
            <View style={styles.body}>
                <TextField
                    accessibilityLabel={t("library.searchMoviesA11y")}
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
                            message={getErrorMessage(moviesQuery.error)}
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
                            message={getErrorMessage(moviesQuery.error)}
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
                            actionLabel={t("library.addMovieA11y")}
                            message={t("library.emptyMoviesBody")}
                            onAction={handleOpenAdd}
                            title={t("library.emptyMoviesTitle")}
                        />
                    </ScrollView>
                ) : filteredMovies.length === 0 ? (
                    <ScrollView
                        contentContainerStyle={styles.fillScroll}
                        refreshControl={refreshControl}
                        style={styles.scroll}
                    >
                        <EmptyState
                            message={t("library.emptyFilterMoviesBody")}
                            title={t("library.emptyFilterTitle")}
                        />
                    </ScrollView>
                ) : (
                    <FlatList
                        columnWrapperStyle={styles.row}
                        contentContainerStyle={styles.grid}
                        data={filteredMovies}
                        extraData={quick.selected?.key}
                        keyExtractor={(item) => String(item.id)}
                        numColumns={3}
                        refreshControl={refreshControl}
                        renderItem={({ item }) => {
                            const selection = selectionFromMovie(item);
                            return (
                                <View style={styles.cardCell}>
                                    <LibrarySyncPosterCard
                                        availability={selection.availability}
                                        onLongPress={() => quick.openPrimaryFromSelection(selection)}
                                        onPress={() => quick.toggle(selection)}
                                        optimisticKey={resolveMovieOptimisticKey(item)}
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