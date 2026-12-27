import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useMemo } from "react";

import {
    classifyMovie,
    type ArrAddDefaults,
    type Movie,
    type MovieCandidate,
    type QualityProfileOption,
    type ReleaseOffer,
    type RootFolderOption,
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
import { invalidateMovieLibraryQueries } from "@/lib/invalidate-arr-queries";
import { queryKeys } from "@/lib/query-keys";
import type { OptimisticAddMoviePayload } from "@/offline/optimistic/pending-meta";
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

import { lookupMoviesWithTmdb } from "./lookup-movies-with-tmdb";
import { resolveMovieCandidatePreview } from "./resolve-movie-candidate-preview";

export type MovieFilter = LibraryFilter;

export type { MovieCandidate, QualityProfileOption, RootFolderOption };
export type MovieDefaults = ArrAddDefaults;

export const getErrorMessage = (error: unknown): string =>
  getArrErrorMessage(error, {
    serviceLabel: "Radarr",
    entityLabel: t("detail.thisMovie"),
  });

export const filterMovies = (
  movies: readonly Movie[],
  filter: MovieFilter,
  search: string,
): Movie[] => filterLibraryItems(movies, filter, search, classifyMovie);

export const useMovies = () => {
  const { radarr, config } = useArrClients();

  return useQuery({
    queryKey: queryKeys.movies.all,
    queryFn: () => {
      if (!radarr) throw new Error("Radarr is not configured.");
      return radarr.getMovies();
    },
    enabled: Boolean(radarr),
    meta: { baseUrl: config?.radarrUrl },
  });
};

export const useMovie = (id: number) => {
  const { radarr } = useArrClients();

  return useQuery({
    queryKey: queryKeys.movies.detail(id),
    queryFn: () => {
      if (!radarr) throw new Error("Radarr is not configured.");
      return radarr.getMovie(id);
    },
    enabled: Boolean(radarr) && Number.isFinite(id) && id > 0,
  });
};

export const useMovieCast = (id: number) => {
  const { radarr } = useArrClients();

  return useQuery({
    queryKey: queryKeys.movies.cast(id),
    queryFn: () => {
      if (!radarr) throw new Error("Radarr is not configured.");
      return radarr.getMovieCredits(id);
    },
    enabled: Boolean(radarr) && Number.isFinite(id) && id > 0,
  });
};

export const useMovieLookup = (term: string) => {
  const { radarr } = useArrClients();
  const status = useOfflineStatus();
  const trimmed = term.trim();
  const hasTmdbKey = Boolean(readTmdbApiKeyFromProcessEnv());

  const arrUnreachable = !radarr || status.radarr === "unreachable";
  const query = useInfiniteQuery({
    queryKey: queryKeys.movies.lookup(trimmed, !arrUnreachable),
    queryFn: async ({ pageParam }) => {
      const apiKey = readTmdbApiKeyFromProcessEnv();
      if (arrUnreachable && apiKey) {
        return lookupMoviesWithTmdb({
          term: trimmed,
          page: pageParam,
          tmdb: createTmdbClient(apiKey),
          lookupByTmdbId: async () => null,
          lookupByTerm: async () => [],
        });
      }
      if (!radarr) throw new Error("Radarr is not configured.");
      if (!apiKey) {
        if (pageParam !== 1) {
          return {
            items: [] as MovieCandidate[],
            page: pageParam,
            totalPages: 1,
            hasMore: false,
          };
        }
        const items = await radarr.lookupCandidates(trimmed);
        return { items, page: 1, totalPages: 1, hasMore: false };
      }
      return lookupMoviesWithTmdb({
        term: trimmed,
        page: pageParam,
        tmdb: createTmdbClient(apiKey),
        lookupByTmdbId: (tmdbId) => radarr.lookupCandidateByTmdbId(tmdbId),
        lookupByTerm: (lookupTerm) => radarr.lookupCandidates(lookupTerm),
      });
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
    enabled:
      trimmed.length >= 2 &&
      assertCanUseTmdb(status) &&
      (Boolean(radarr) || hasTmdbKey),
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

export const useMovieCandidatePreview = (tmdbId: number) => {
  const { radarr } = useArrClients();
  const status = useOfflineStatus();
  const hasTmdbKey = Boolean(readTmdbApiKeyFromProcessEnv());
  const arrUnreachable = !radarr || status.radarr === "unreachable";
  return useQuery({
    queryKey: queryKeys.movies.preview(tmdbId, !arrUnreachable),
    queryFn: async () => {
      const apiKey = readTmdbApiKeyFromProcessEnv();
      return resolveMovieCandidatePreview({
        tmdbId,
        arrUnreachable,
        lookupByTmdbId: radarr
          ? (id) => radarr.lookupCandidateByTmdbId(id)
          : undefined,
        getTmdbMovie:
          apiKey === undefined || apiKey.length === 0
            ? undefined
            : (id) => createTmdbClient(apiKey).getMovie(id),
      });
    },
    enabled:
      Number.isFinite(tmdbId) &&
      tmdbId > 0 &&
      assertCanUseTmdb(status) &&
      ((!arrUnreachable && Boolean(radarr)) || hasTmdbKey),
  });
};

export const useMovieDefaults = () => {
  const { radarr } = useArrClients();
  const status = useOfflineStatus();
  const arrUnreachable = status.radarr === "unreachable";
  const query = useQuery({
    queryKey: queryKeys.movies.defaults,
    queryFn: async (): Promise<MovieDefaults> => {
      if (!radarr) throw new Error("Radarr is not configured.");
      return radarr.getAddDefaults();
    },
    enabled: Boolean(radarr) && !arrUnreachable,
  });
  return {
    ...query,
    isError: arrUnreachable ? false : query.isError,
  };
};

export const useAddMovie = () => {
  const { radarr } = useArrClients();
  const queryClient = useQueryClient();
  const status = useOfflineStatus();
  const dispatcher = useOutboxDispatcher();

  return useMutation({
    mutationFn: async (input: OptimisticAddMoviePayload) => {
      assertCanMutateArr(status);
      assertArrAddDefaults(input);
      if (shouldEnqueueArrWrite(status, "radarr")) {
        const item = await dispatcher.enqueue({
          service: "radarr",
          type: "addMovie",
          payload: input,
          optimisticKey: `movie:${input.tmdbId}`,
        });
        return { queued: true as const, id: item.id };
      }
      if (!radarr) throw new Error("Radarr is not configured.");
      // Search via startMovieDownloadAfterAdd (smart grab), not addOptions.
      return radarr.addMovie({
        tmdbId: input.tmdbId,
        qualityProfileId: input.qualityProfileId,
        rootFolderPath: input.rootFolderPath,
        searchForMovie: false,
      });
    },
    onSuccess: async (result) => {
      if (isQueuedArrWrite(result)) {
        return;
      }
      await invalidateMovieLibraryQueries(queryClient);
    },
  });
};

export const useMovieSearch = () => {
  const { radarr } = useArrClients();
  const queryClient = useQueryClient();
  const status = useOfflineStatus();
  const dispatcher = useOutboxDispatcher();

  return useMutation({
    mutationFn: async (movieId: number) => {
      assertCanMutateArr(status);
      if (shouldEnqueueArrWrite(status, "radarr")) {
        const item = await dispatcher.enqueue({
          service: "radarr",
          type: "movieSearch",
          payload: { movieId },
        });
        return { queued: true as const, id: item.id };
      }
      if (!radarr) throw new Error("Radarr is not configured.");
      return radarr.command("MoviesSearch", { movieIds: [movieId] });
    },
    onSuccess: (result) => {
      if (isQueuedArrWrite(result)) {
        return;
      }
      startQueueBurstFromCache(queryClient);
    },
  });
};

export const useMovieReleases = (movieId: number, enabled: boolean) => {
  const { radarr } = useArrClients();

  return useQuery({
    queryKey: queryKeys.movies.releases(movieId),
    queryFn: (): Promise<ReleaseOffer[]> => {
      if (!radarr) throw new Error("Radarr is not configured.");
      return radarr.getMovieReleases(movieId);
    },
    enabled:
      enabled && Boolean(radarr) && Number.isFinite(movieId) && movieId > 0,
  });
};

export const useGrabMovieRelease = () => {
  const { radarr } = useArrClients();
  const queryClient = useQueryClient();
  const status = useOfflineStatus();
  const dispatcher = useOutboxDispatcher();

  return useMutation({
    mutationFn: async (release: Pick<ReleaseOffer, "guid" | "indexerId">) => {
      assertCanMutateArr(status);
      if (shouldEnqueueArrWrite(status, "radarr")) {
        const item = await dispatcher.enqueue({
          service: "radarr",
          type: "grabMovieRelease",
          payload: { guid: release.guid, indexerId: release.indexerId },
        });
        return { queued: true as const, id: item.id };
      }
      if (!radarr) throw new Error("Radarr is not configured.");
      return radarr.grabRelease(release);
    },
    onSuccess: async (result) => {
      if (isQueuedArrWrite(result)) {
        return;
      }
      startQueueBurstFromCache(queryClient);
    },
  });
};

export const useUpdateMovieMonitored = () => {
  const { radarr } = useArrClients();
  const queryClient = useQueryClient();
  const status = useOfflineStatus();
  const dispatcher = useOutboxDispatcher();

  return useMutation({
    mutationFn: async (input: { movieId: number; monitored: boolean }) => {
      assertCanMutateArr(status);
      if (shouldEnqueueArrWrite(status, "radarr")) {
        const item = await dispatcher.enqueue({
          service: "radarr",
          type: "updateMovieMonitored",
          payload: input,
        });
        return { queued: true as const, id: item.id };
      }
      if (!radarr) throw new Error("Radarr is not configured.");
      return radarr.updateMovie(input.movieId, {
        monitored: input.monitored,
      });
    },
    onSuccess: async (result) => {
      if (isQueuedArrWrite(result)) {
        return;
      }
      queryClient.setQueryData(queryKeys.movies.detail(result.id), result);
      await invalidateMovieLibraryQueries(queryClient);
    },
  });
};

export const useDeleteMovie = () => {
  const { radarr } = useArrClients();
  const queryClient = useQueryClient();
  const status = useOfflineStatus();
  const dispatcher = useOutboxDispatcher();

  return useMutation({
    mutationFn: async (input: { movieId: number; deleteFiles: boolean }) => {
      assertCanMutateArr(status);
      if (shouldEnqueueArrWrite(status, "radarr")) {
        const snapshot =
          queryClient.getQueryData<Movie>(
            queryKeys.movies.detail(input.movieId),
          ) ??
          queryClient
            .getQueryData<Movie[]>(queryKeys.movies.all)
            ?.find((movie) => movie.id === input.movieId);
        const item = await dispatcher.enqueue({
          service: "radarr",
          type: "deleteMovie",
          payload: {
            ...input,
            ...(snapshot !== undefined ? { snapshot } : {}),
          },
        });
        return { queued: true as const, id: item.id };
      }
      if (!radarr) throw new Error("Radarr is not configured.");
      return radarr.deleteMovie(input.movieId, {
        deleteFiles: input.deleteFiles,
      });
    },
    onSuccess: async (result, input) => {
      if (isQueuedArrWrite(result)) {
        return;
      }
      queryClient.removeQueries({
        queryKey: queryKeys.movies.detail(input.movieId),
      });
      await invalidateMovieLibraryQueries(queryClient);
    },
    onError: async () => {
      // Server may have deleted already if the client timed out mid-request.
      await invalidateMovieLibraryQueries(queryClient);
    },
  });
};

export const useFilteredMovies = (
  filter: MovieFilter,
  search: string,
): {
  movies: Movie[];
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  refetch: () => void;
} => {
  const query = useMovies();

  const movies = useMemo(() => {
    if (!query.data) return [];
    return filterMovies(query.data, filter, search);
  }, [filter, query.data, search]);

  return {
    movies,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: () => {
      void query.refetch();
    },
  };
};
