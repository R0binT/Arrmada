import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useMemo } from "react";

import {
    classifySeries,
    type ArrAddDefaults,
    type QualityProfileOption,
    type ReleaseOffer,
    type RootFolderOption,
    type Season,
    type Series,
    type SeriesCandidate,
} from "@/arr-client";
import { getArrErrorMessage } from "@/features/library/arr-error-message";
import {
  filterLibraryItems,
  type LibraryFilter,
} from "@/features/library/filter-library-items";
import { startQueueBurstFromCache } from "@/features/queue/start-queue-burst";
import { useArrClients } from "@/hooks/use-arr-clients";
import { t } from "@/i18n";
import { readTmdbApiKeyFromProcessEnv } from "@/lib/env-tmdb-api-key";
import {
  invalidateSeriesLibraryQueries,
  invalidateUpcomingQueries,
} from "@/lib/invalidate-arr-queries";
import { queryKeys } from "@/lib/query-keys";
import type { OptimisticAddSeriesPayload } from "@/offline/optimistic/pending-meta";
import {
  assertCanMutateArr,
  assertCanUseTmdb,
  shouldEnqueueArrWrite,
} from "@/offline/should-enqueue-arr-write";
import {
  assertArrAddDefaults,
  isQueuedArrWrite,
  useOutboxDispatcher,
} from "@/offline/use-arr-mutation";
import { useOfflineStatus } from "@/offline/use-offline-status";
import { createTmdbClient } from "@/tmdb-client";

import { lookupSeriesWithTmdb } from "./lookup-series-with-tmdb";
import {
  findSeriesCandidateInLookupPages,
  resolveSeriesCandidatePreview,
  type LookupCandidatePage,
} from "./resolve-series-candidate-preview";

export type SeriesFilter = LibraryFilter;

export type { QualityProfileOption, RootFolderOption, SeriesCandidate };
export type SeriesDefaults = ArrAddDefaults;

export const getErrorMessage = (error: unknown): string =>
  getArrErrorMessage(error, {
    serviceLabel: "Sonarr",
    entityLabel: t("detail.thisSeries"),
  });

export const filterSeries = (
  seriesList: readonly Series[],
  filter: SeriesFilter,
  search: string,
): Series[] => filterLibraryItems(seriesList, filter, search, classifySeries);

export const useSeriesList = () => {
  const { sonarr, config } = useArrClients();

  return useQuery({
    queryKey: queryKeys.series.all,
    queryFn: () => {
      if (!sonarr) throw new Error("Sonarr is not configured.");
      return sonarr.getSeries();
    },
    enabled: Boolean(sonarr),
    meta: { baseUrl: config?.sonarrUrl },
  });
};

export const useSeries = (id: number) => {
  const { sonarr } = useArrClients();

  return useQuery({
    queryKey: queryKeys.series.detail(id),
    queryFn: () => {
      if (!sonarr) throw new Error("Sonarr is not configured.");
      return sonarr.getSeriesById(id);
    },
    enabled: Boolean(sonarr) && Number.isFinite(id) && id > 0,
  });
};

export const useSeriesCast = (id: number) => {
  const { sonarr } = useArrClients();

  return useQuery({
    queryKey: queryKeys.series.cast(id),
    queryFn: () => {
      if (!sonarr) throw new Error("Sonarr is not configured.");
      return sonarr.getSeriesCredits(id);
    },
    enabled: Boolean(sonarr) && Number.isFinite(id) && id > 0,
  });
};

export const useEpisodeGuestStars = (
  seriesId: number,
  episode: { readonly id: number; readonly seasonNumber: number; readonly episodeNumber: number } | undefined,
) => {
  const { sonarr } = useArrClients();
  const enabled =
    Boolean(sonarr) &&
    episode !== undefined &&
    Number.isFinite(seriesId) &&
    seriesId > 0;

  return useQuery({
    queryKey: queryKeys.series.guestStars(seriesId, episode?.id ?? 0),
    queryFn: () => {
      if (!sonarr || !episode) throw new Error("Sonarr is not configured.");
      return sonarr.getEpisodeGuestStars(
        seriesId,
        episode.seasonNumber,
        episode.episodeNumber,
      );
    },
    enabled,
  });
};

export const useSeriesSeasons = (id: number) => {
  const { sonarr } = useArrClients();

  return useQuery({
    queryKey: queryKeys.series.seasons(id),
    queryFn: (): Promise<Season[]> => {
      if (!sonarr) throw new Error("Sonarr is not configured.");
      return sonarr.getSeasons(id);
    },
    enabled: Boolean(sonarr) && Number.isFinite(id) && id > 0,
  });
};

export const useSeriesLookup = (term: string) => {
  const { sonarr } = useArrClients();
  const status = useOfflineStatus();
  const trimmed = term.trim();
  const hasTmdbKey = Boolean(readTmdbApiKeyFromProcessEnv());

  const arrUnreachable = !sonarr || status.sonarr === "unreachable";
  const query = useInfiniteQuery({
    queryKey: queryKeys.series.lookup(trimmed, !arrUnreachable),
    queryFn: async ({ pageParam }) => {
      const apiKey = readTmdbApiKeyFromProcessEnv();
      if (arrUnreachable && apiKey) {
        return lookupSeriesWithTmdb({
          term: trimmed,
          page: pageParam,
          tmdb: createTmdbClient(apiKey),
          lookupByTvdbId: async () => null,
          lookupByTerm: async () => [],
        });
      }
      if (!sonarr) throw new Error("Sonarr is not configured.");
      if (!apiKey) {
        if (pageParam !== 1) {
          return {
            items: [] as SeriesCandidate[],
            page: pageParam,
            totalPages: 1,
            hasMore: false,
          };
        }
        const items = await sonarr.lookupCandidates(trimmed);
        return { items, page: 1, totalPages: 1, hasMore: false };
      }
      return lookupSeriesWithTmdb({
        term: trimmed,
        page: pageParam,
        tmdb: createTmdbClient(apiKey),
        lookupByTvdbId: (tvdbId) => sonarr.lookupCandidateByTvdbId(tvdbId),
        lookupByTerm: (lookupTerm) => sonarr.lookupCandidates(lookupTerm),
      });
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
    enabled:
      trimmed.length >= 2 &&
      assertCanUseTmdb(status) &&
      (Boolean(sonarr) || hasTmdbKey),
  });

  const data = useMemo(
    () => query.data?.pages.flatMap((page) => page.items) ?? [],
    [query.data],
  );

  return {
    ...query,
    data,
  };
};

export const useSeriesCandidatePreview = (tvdbId: number) => {
  const { sonarr } = useArrClients();
  const queryClient = useQueryClient();
  const status = useOfflineStatus();
  const arrUnreachable = !sonarr || status.sonarr === "unreachable";
  return useQuery({
    queryKey: queryKeys.series.preview(tvdbId, !arrUnreachable),
    queryFn: async () => {
      const cachedEntries = queryClient.getQueriesData<{
        readonly pages: readonly LookupCandidatePage[];
      }>({ queryKey: ["series", "lookup"] });
      let cachedCandidate: SeriesCandidate | null = null;
      for (const [, data] of cachedEntries) {
        const found = findSeriesCandidateInLookupPages(data?.pages, tvdbId);
        if (found !== null) {
          cachedCandidate = found;
          break;
        }
      }
      return resolveSeriesCandidatePreview({
        tvdbId,
        arrUnreachable,
        lookupByTvdbId: sonarr
          ? (id) => sonarr.lookupCandidateByTvdbId(id)
          : undefined,
        cachedCandidate,
      });
    },
    enabled:
      Number.isFinite(tvdbId) && tvdbId > 0 && assertCanUseTmdb(status),
  });
};

export const useSeriesDefaults = () => {
  const { sonarr } = useArrClients();
  const status = useOfflineStatus();
  const arrUnreachable = status.sonarr === "unreachable";
  const query = useQuery({
    queryKey: queryKeys.series.defaults,
    queryFn: async (): Promise<SeriesDefaults> => {
      if (!sonarr) throw new Error("Sonarr is not configured.");
      return sonarr.getAddDefaults();
    },
    enabled: Boolean(sonarr) && !arrUnreachable,
  });
  return {
    ...query,
    isError: arrUnreachable ? false : query.isError,
  };
};

export const useAddSeries = () => {
  const { sonarr } = useArrClients();
  const queryClient = useQueryClient();
  const status = useOfflineStatus();
  const dispatcher = useOutboxDispatcher();

  return useMutation({
    mutationFn: async (input: OptimisticAddSeriesPayload) => {
      assertCanMutateArr(status);
      assertArrAddDefaults(input);
      if (shouldEnqueueArrWrite(status, "sonarr")) {
        const item = await dispatcher.enqueue({
          service: "sonarr",
          type: "addSeries",
          payload: input,
          optimisticKey: `series:${input.tvdbId}`,
        });
        return { queued: true as const, id: item.id };
      }
      if (!sonarr) throw new Error("Sonarr is not configured.");
      // Search via startSeriesDownloadAfterAdd, not addOptions.
      return sonarr.addSeries({
        tvdbId: input.tvdbId,
        qualityProfileId: input.qualityProfileId,
        rootFolderPath: input.rootFolderPath,
        searchForMissingEpisodes: false,
      });
    },
    onSuccess: async (result) => {
      if (isQueuedArrWrite(result)) {
        return;
      }
      await invalidateSeriesLibraryQueries(queryClient);
    },
  });
};

export const useSeriesSearch = () => {
  const { sonarr } = useArrClients();
  const queryClient = useQueryClient();
  const status = useOfflineStatus();
  const dispatcher = useOutboxDispatcher();

  return useMutation({
    mutationFn: async (seriesId: number) => {
      assertCanMutateArr(status);
      if (shouldEnqueueArrWrite(status, "sonarr")) {
        const item = await dispatcher.enqueue({
          service: "sonarr",
          type: "seriesSearch",
          payload: { seriesId },
        });
        return { queued: true as const, id: item.id };
      }
      if (!sonarr) throw new Error("Sonarr is not configured.");
      return sonarr.command("SeriesSearch", { seriesId });
    },
    onSuccess: (result) => {
      if (isQueuedArrWrite(result)) {
        return;
      }
      startQueueBurstFromCache(queryClient);
    },
  });
};

export const useSeasonSearch = () => {
  const { sonarr } = useArrClients();
  const queryClient = useQueryClient();
  const status = useOfflineStatus();
  const dispatcher = useOutboxDispatcher();

  return useMutation({
    mutationFn: async (input: { seriesId: number; seasonNumber: number }) => {
      assertCanMutateArr(status);
      if (shouldEnqueueArrWrite(status, "sonarr")) {
        const item = await dispatcher.enqueue({
          service: "sonarr",
          type: "seasonSearch",
          payload: input,
        });
        return { queued: true as const, id: item.id };
      }
      if (!sonarr) throw new Error("Sonarr is not configured.");
      return sonarr.command("SeasonSearch", {
        seriesId: input.seriesId,
        seasonNumber: input.seasonNumber,
      });
    },
    onSuccess: (result) => {
      if (isQueuedArrWrite(result)) {
        return;
      }
      startQueueBurstFromCache(queryClient);
    },
  });
};

export const useEpisodeSearch = () => {
  const { sonarr } = useArrClients();
  const queryClient = useQueryClient();
  const status = useOfflineStatus();
  const dispatcher = useOutboxDispatcher();

  return useMutation({
    mutationFn: async (episodeId: number) => {
      assertCanMutateArr(status);
      if (shouldEnqueueArrWrite(status, "sonarr")) {
        const item = await dispatcher.enqueue({
          service: "sonarr",
          type: "episodeSearch",
          payload: { episodeId },
        });
        return { queued: true as const, id: item.id };
      }
      if (!sonarr) throw new Error("Sonarr is not configured.");
      return sonarr.command("EpisodeSearch", { episodeIds: [episodeId] });
    },
    onSuccess: (result) => {
      if (isQueuedArrWrite(result)) {
        return;
      }
      startQueueBurstFromCache(queryClient);
    },
  });
};

export const useSeriesReleases = (seriesId: number, enabled: boolean) => {
  const { sonarr } = useArrClients();

  return useQuery({
    queryKey: queryKeys.series.releases(seriesId),
    queryFn: (): Promise<ReleaseOffer[]> => {
      if (!sonarr) throw new Error("Sonarr is not configured.");
      return sonarr.getSeriesReleases(seriesId);
    },
    enabled:
      enabled && Boolean(sonarr) && Number.isFinite(seriesId) && seriesId > 0,
  });
};

export const useEpisodeReleases = (episodeId: number, enabled: boolean) => {
  const { sonarr } = useArrClients();
  return useQuery({
    queryKey: queryKeys.series.episodeReleases(episodeId),
    queryFn: (): Promise<ReleaseOffer[]> => {
      if (!sonarr) throw new Error("Sonarr is not configured.");
      return sonarr.getEpisodeReleases(episodeId);
    },
    enabled:
      enabled &&
      Boolean(sonarr) &&
      Number.isFinite(episodeId) &&
      episodeId > 0,
  });
};

export const useGrabSeriesRelease = () => {
  const { sonarr } = useArrClients();
  const queryClient = useQueryClient();
  const status = useOfflineStatus();
  const dispatcher = useOutboxDispatcher();

  return useMutation({
    mutationFn: async (release: Pick<ReleaseOffer, "guid" | "indexerId">) => {
      assertCanMutateArr(status);
      if (shouldEnqueueArrWrite(status, "sonarr")) {
        const item = await dispatcher.enqueue({
          service: "sonarr",
          type: "grabSeriesRelease",
          payload: { guid: release.guid, indexerId: release.indexerId },
        });
        return { queued: true as const, id: item.id };
      }
      if (!sonarr) throw new Error("Sonarr is not configured.");
      return sonarr.grabRelease(release);
    },
    onSuccess: async (result) => {
      if (isQueuedArrWrite(result)) {
        return;
      }
      startQueueBurstFromCache(queryClient);
    },
  });
};

export const useUpdateSeriesMonitored = () => {
  const { sonarr } = useArrClients();
  const queryClient = useQueryClient();
  const status = useOfflineStatus();
  const dispatcher = useOutboxDispatcher();

  return useMutation({
    mutationFn: async (input: { seriesId: number; monitored: boolean }) => {
      assertCanMutateArr(status);
      if (shouldEnqueueArrWrite(status, "sonarr")) {
        const item = await dispatcher.enqueue({
          service: "sonarr",
          type: "updateSeriesMonitored",
          payload: input,
        });
        return { queued: true as const, id: item.id };
      }
      if (!sonarr) throw new Error("Sonarr is not configured.");
      return sonarr.updateSeries(input.seriesId, {
        monitored: input.monitored,
      });
    },
    onSuccess: async (result) => {
      if (isQueuedArrWrite(result)) {
        return;
      }
      queryClient.setQueryData(queryKeys.series.detail(result.id), result);
      await invalidateSeriesLibraryQueries(queryClient);
    },
  });
};

export const useUpdateEpisodeMonitored = () => {
  const { sonarr } = useArrClients();
  const queryClient = useQueryClient();
  const status = useOfflineStatus();
  const dispatcher = useOutboxDispatcher();

  return useMutation({
    mutationFn: async (input: {
      seriesId: number;
      episodeId: number;
      monitored: boolean;
    }) => {
      assertCanMutateArr(status);
      if (shouldEnqueueArrWrite(status, "sonarr")) {
        const item = await dispatcher.enqueue({
          service: "sonarr",
          type: "updateEpisodeMonitored",
          payload: input,
        });
        return { queued: true as const, id: item.id };
      }
      if (!sonarr) throw new Error("Sonarr is not configured.");
      return sonarr.updateEpisode(input.episodeId, {
        monitored: input.monitored,
      });
    },
    onSuccess: async (result, input) => {
      if (isQueuedArrWrite(result)) {
        return;
      }
      await queryClient.invalidateQueries({
        queryKey: queryKeys.series.seasons(input.seriesId),
      });
      await invalidateUpcomingQueries(queryClient);
    },
  });
};

export const useDeleteEpisodeFile = () => {
  const { sonarr } = useArrClients();
  const queryClient = useQueryClient();
  const status = useOfflineStatus();
  const dispatcher = useOutboxDispatcher();

  return useMutation({
    mutationFn: async (input: { seriesId: number; episodeFileId: number }) => {
      assertCanMutateArr(status);
      if (shouldEnqueueArrWrite(status, "sonarr")) {
        const seasons = queryClient.getQueryData<Season[]>(
          queryKeys.series.seasons(input.seriesId),
        );
        const item = await dispatcher.enqueue({
          service: "sonarr",
          type: "deleteEpisodeFile",
          payload: {
            ...input,
            ...(seasons !== undefined ? { seasons } : {}),
          },
        });
        return { queued: true as const, id: item.id };
      }
      if (!sonarr) throw new Error("Sonarr is not configured.");
      return sonarr.deleteEpisodeFile(input.episodeFileId);
    },
    onSuccess: async (result, input) => {
      if (isQueuedArrWrite(result)) {
        return;
      }
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.series.seasons(input.seriesId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.series.detail(input.seriesId),
        }),
        invalidateSeriesLibraryQueries(queryClient),
      ]);
    },
    onError: async (_error, input) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.series.seasons(input.seriesId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.series.detail(input.seriesId),
        }),
      ]);
    },
  });
};

export const useDeleteSeries = () => {
  const { sonarr } = useArrClients();
  const queryClient = useQueryClient();
  const status = useOfflineStatus();
  const dispatcher = useOutboxDispatcher();

  return useMutation({
    mutationFn: async (input: { seriesId: number; deleteFiles: boolean }) => {
      assertCanMutateArr(status);
      if (shouldEnqueueArrWrite(status, "sonarr")) {
        const snapshot =
          queryClient.getQueryData<Series>(
            queryKeys.series.detail(input.seriesId),
          ) ??
          queryClient
            .getQueryData<Series[]>(queryKeys.series.all)
            ?.find((series) => series.id === input.seriesId);
        const seasons = queryClient.getQueryData<Season[]>(
          queryKeys.series.seasons(input.seriesId),
        );
        const item = await dispatcher.enqueue({
          service: "sonarr",
          type: "deleteSeries",
          payload: {
            ...input,
            ...(snapshot !== undefined ? { snapshot } : {}),
            ...(seasons !== undefined ? { seasons } : {}),
          },
        });
        return { queued: true as const, id: item.id };
      }
      if (!sonarr) throw new Error("Sonarr is not configured.");
      return sonarr.deleteSeries(input.seriesId, {
        deleteFiles: input.deleteFiles,
      });
    },
    onSuccess: async (result, input) => {
      if (isQueuedArrWrite(result)) {
        return;
      }
      queryClient.removeQueries({
        queryKey: queryKeys.series.detail(input.seriesId),
      });
      queryClient.removeQueries({
        queryKey: queryKeys.series.seasons(input.seriesId),
      });
      await invalidateSeriesLibraryQueries(queryClient);
    },
    onError: async () => {
      // Server may have deleted already if the client timed out mid-request.
      await invalidateSeriesLibraryQueries(queryClient);
    },
  });
};

export const useFilteredSeries = (
  filter: SeriesFilter,
  search: string,
): {
  series: Series[];
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  refetch: () => void;
} => {
  const query = useSeriesList();

  const series = useMemo(() => {
    if (!query.data) return [];
    return filterSeries(query.data, filter, search);
  }, [filter, query.data, search]);

  return {
    series,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: () => {
      void query.refetch();
    },
  };
};
