import type { OpExecutorContext } from "../dispatcher";

import { startQueueBurstFromCache } from "@/features/queue/start-queue-burst";

import { asQueryClient } from "./as-query-client";

/**
 * Invalidates queue queries and starts burst polling after a search/grab/queue write.
 */
export const refreshQueueAfterWrite = (ctx: OpExecutorContext): void => {
  const queryClient = asQueryClient(ctx.queryClient);
  if (queryClient === undefined) {
    return;
  }
  startQueueBurstFromCache(queryClient);
};
