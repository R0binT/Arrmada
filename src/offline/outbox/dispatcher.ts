import {
  OUTBOX_MAX_ATTEMPTS,
  outboxBackoffMs,
} from "../constants";
import { loadOutbox as defaultLoadOutbox, saveOutbox as defaultSaveOutbox } from "./storage";
import { isRetryableArrError } from "./classify-error";
import type { ArrOutboxItem, ArrOutboxOpType } from "./types";

export type OpExecutorContext = {
  readonly queryClient?: unknown;
};

export type OpExecutor = {
  execute(item: ArrOutboxItem, ctx: OpExecutorContext): Promise<void>;
  applyOptimistic?(item: ArrOutboxItem, qc: unknown): void;
  rollbackOptimistic?(item: ArrOutboxItem, qc: unknown): void;
};

export type EnqueueOutboxInput = {
  readonly service: "radarr" | "sonarr";
  readonly type: ArrOutboxOpType;
  readonly payload: unknown;
  readonly optimisticKey?: string;
};

export type OutboxDispatcherDeps = {
  readonly now: () => Date;
  readonly createId: () => string;
  readonly getExecutor: (type: ArrOutboxOpType) => OpExecutor;
  readonly isServiceOnline: (service: "radarr" | "sonarr") => boolean;
  /**
   * True while the device itself has no network. When true, enqueue persists
   * instead of attempting online execution, and flush is a no-op: writes
   * queued offline dispatch once connectivity returns. Defaults to false.
   */
  readonly isDeviceOffline?: () => boolean;
  readonly executeOnline: (item: ArrOutboxItem) => Promise<void>;
  readonly getQueryClient?: () => unknown;
  readonly onOptimisticApply?: (item: ArrOutboxItem) => void;
  readonly onOptimisticRollback?: (item: ArrOutboxItem) => void;
  readonly loadOutbox?: () => Promise<readonly ArrOutboxItem[]>;
  readonly saveOutbox?: (items: readonly ArrOutboxItem[]) => Promise<void>;
  readonly maxAttempts?: number;
};

export type OutboxDispatcher = {
  enqueue(input: EnqueueOutboxInput): Promise<ArrOutboxItem>;
  flush(service: "radarr" | "sonarr"): Promise<void>;
  cancel(id: string): Promise<void>;
  retry(id: string): Promise<void>;
  list(): Promise<readonly ArrOutboxItem[]>;
};

/**
 * Creates the Arr mutation outbox dispatcher (enqueue / flush / retry / cancel).
 */
export const createOutboxDispatcher = (
  deps: OutboxDispatcherDeps,
): OutboxDispatcher => {
  const load = deps.loadOutbox ?? defaultLoadOutbox;
  const save = deps.saveOutbox ?? defaultSaveOutbox;
  const maxAttempts = deps.maxAttempts ?? OUTBOX_MAX_ATTEMPTS;
  const deviceOffline = deps.isDeviceOffline ?? (() => false);
  const resolveQueryClient = (): unknown => deps.getQueryClient?.();
  const inflightFlushes: Partial<
    Record<"radarr" | "sonarr", Promise<void>>
  > = {};
  const rerunRequested = new Set<"radarr" | "sonarr">();
  let writeChain: Promise<void> = Promise.resolve();

  const withOutboxLock = async <T>(fn: () => Promise<T>): Promise<T> => {
    let release: () => void = () => undefined;
    const next = new Promise<void>((resolve) => {
      release = resolve;
    });
    const previous = writeChain;
    writeChain = previous.then(
      () => next,
      () => next,
    );
    await previous.then(
      () => undefined,
      () => undefined,
    );
    try {
      return await fn();
    } finally {
      release();
    }
  };

  const list = async (): Promise<readonly ArrOutboxItem[]> => load();

  const recoverStaleRunning = async (
    service: "radarr" | "sonarr",
  ): Promise<void> => {
    await withOutboxLock(async () => {
      const items = [...(await load())];
      let changed = false;
      const recovered = items.map((item) => {
        if (item.service !== service || item.status !== "running") {
          return item;
        }
        changed = true;
        return { ...item, status: "pending" as const };
      });
      if (changed) {
        await save(recovered);
      }
    });
  };

  const rollbackFailedItem = (item: ArrOutboxItem): void => {
    deps.onOptimisticRollback?.(item);
    deps
      .getExecutor(item.type)
      .rollbackOptimistic?.(item, resolveQueryClient());
  };

  const enqueue = async (input: EnqueueOutboxInput): Promise<ArrOutboxItem> => {
    const timestamp = deps.now().toISOString();
    const item: ArrOutboxItem = {
      id: deps.createId(),
      service: input.service,
      type: input.type,
      payload: input.payload,
      status: "pending",
      attempts: 0,
      createdAt: timestamp,
      updatedAt: timestamp,
      ...(input.optimisticKey !== undefined
        ? { optimisticKey: input.optimisticKey }
        : {}),
    };
    if (!deviceOffline() && deps.isServiceOnline(input.service)) {
      await deps.executeOnline(item);
      return item;
    }
    await withOutboxLock(async () => {
      const items = await load();
      await save([...items, item]);
    });
    deps.onOptimisticApply?.(item);
    const executor = deps.getExecutor(item.type);
    executor.applyOptimistic?.(item, resolveQueryClient());
    return item;
  };

  const flushOnce = async (service: "radarr" | "sonarr"): Promise<void> => {
    if (deviceOffline() || !deps.isServiceOnline(service)) {
      return;
    }
    await recoverStaleRunning(service);
    for (;;) {
      const running = await withOutboxLock(async () => {
        const items = [...(await load())];
        const index = findNextDueIndex(items, service, deps.now());
        if (index < 0) {
          return undefined;
        }
        const current = items[index];
        if (current === undefined) {
          return undefined;
        }
        const nextRunning: ArrOutboxItem = {
          ...current,
          status: "running",
          updatedAt: deps.now().toISOString(),
        };
        items[index] = nextRunning;
        await save(items);
        return nextRunning;
      });
      if (running === undefined) {
        return;
      }
      try {
        await deps.getExecutor(running.type).execute(running, {
          queryClient: resolveQueryClient(),
        });
        await withOutboxLock(async () => {
          const afterSuccess = (await load()).filter(
            (item) => item.id !== running.id,
          );
          await save(afterSuccess);
        });
      } catch (error: unknown) {
        const failedItem = await withOutboxLock(async () => {
          const afterFailure = [...(await load())];
          const failureIndex = afterFailure.findIndex(
            (item) => item.id === running.id,
          );
          if (failureIndex < 0) {
            return undefined;
          }
          const attempts = running.attempts + 1;
          const lastError = formatError(error);
          const updatedAt = deps.now().toISOString();
          const shouldFail =
            !isRetryableArrError(error) || attempts >= maxAttempts;
          const nextFailed: ArrOutboxItem = {
            ...running,
            attempts,
            lastError,
            updatedAt,
            status: shouldFail ? "failed" : "pending",
          };
          afterFailure[failureIndex] = nextFailed;
          await save(afterFailure);
          return nextFailed;
        });
        if (failedItem === undefined) {
          return;
        }
        if (failedItem.status !== "failed") {
          // Retryable with remaining attempts: keep FIFO head, stop until backoff.
          return;
        }
        rollbackFailedItem(failedItem);
        // Terminal failure (4xx or attempt cap): continue to the next due item.
      }
    }
  };

  const flush = async (service: "radarr" | "sonarr"): Promise<void> => {
    const existing = inflightFlushes[service];
    if (existing !== undefined) {
      rerunRequested.add(service);
      return existing;
    }
    const run = (async () => {
      try {
        do {
          rerunRequested.delete(service);
          await flushOnce(service);
        } while (rerunRequested.has(service));
      } finally {
        delete inflightFlushes[service];
      }
    })();
    inflightFlushes[service] = run;
    return run;
  };

  const cancel = async (id: string): Promise<void> => {
    const target = await withOutboxLock(async () => {
      const items = await load();
      const found = items.find((item) => item.id === id);
      if (found === undefined || found.status === "running") {
        return undefined;
      }
      await save(items.filter((item) => item.id !== id));
      return found;
    });
    if (target === undefined) {
      return;
    }
    deps.onOptimisticRollback?.(target);
    const executor = deps.getExecutor(target.type);
    executor.rollbackOptimistic?.(target, resolveQueryClient());
  };

  const retry = async (id: string): Promise<void> => {
    const service = await withOutboxLock(async () => {
      const items = [...(await load())];
      const index = items.findIndex((item) => item.id === id);
      if (index < 0) {
        return undefined;
      }
      const target = items[index];
      if (target === undefined || target.status !== "failed") {
        return undefined;
      }
      const { lastError: _clearedError, ...withoutError } = target;
      void _clearedError;
      items[index] = {
        ...withoutError,
        status: "pending",
        attempts: 0,
        updatedAt: deps.now().toISOString(),
      };
      await save(items);
      return target.service;
    });
    if (service === undefined) {
      return;
    }
    await flush(service);
  };

  return { enqueue, flush, cancel, retry, list };
};

const findNextDueIndex = (
  items: readonly ArrOutboxItem[],
  service: "radarr" | "sonarr",
  now: Date,
): number => {
  let bestIndex = -1;
  let bestCreatedAt = "";
  for (let index = 0; index < items.length; index += 1) {
    const item = items[index];
    if (item === undefined) {
      continue;
    }
    if (item.service !== service || item.status !== "pending") {
      continue;
    }
    if (!isDue(item, now)) {
      continue;
    }
    if (bestIndex < 0 || item.createdAt < bestCreatedAt) {
      bestIndex = index;
      bestCreatedAt = item.createdAt;
    }
  }
  return bestIndex;
};

const isDue = (item: ArrOutboxItem, now: Date): boolean => {
  if (item.attempts === 0) {
    return true;
  }
  const updatedAtMs = Date.parse(item.updatedAt);
  if (Number.isNaN(updatedAtMs)) {
    return true;
  }
  return now.getTime() - updatedAtMs >= outboxBackoffMs(item.attempts);
};

const formatError = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "object" && error !== null && "message" in error) {
    const message = (error as { readonly message: unknown }).message;
    if (typeof message === "string") {
      return message;
    }
  }
  return String(error);
};
