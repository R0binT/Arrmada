import type { QueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query-keys";

export const invalidateUpcomingQueries = (
  queryClient: QueryClient,
): Promise<void> =>
  queryClient.invalidateQueries({ queryKey: ["upcoming"] });

export const invalidateQueueQueries = (
  queryClient: QueryClient,
): Promise<void> =>
  queryClient.invalidateQueries({ queryKey: queryKeys.queue.all });

export const invalidateMovieLibraryQueries = async (
  queryClient: QueryClient,
): Promise<void> => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.movies.all }),
    invalidateUpcomingQueries(queryClient),
  ]);
};

export const invalidateSeriesLibraryQueries = async (
  queryClient: QueryClient,
): Promise<void> => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.series.all }),
    invalidateUpcomingQueries(queryClient),
  ]);
};
