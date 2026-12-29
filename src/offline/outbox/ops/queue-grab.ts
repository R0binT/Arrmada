import type { OpExecutor, OpExecutorContext } from "../dispatcher";
import type { ArrOutboxItem } from "../types";
import { refreshQueueAfterWrite } from "./refresh-queue-after-write";

type QueueGrabPayload = {
  readonly id: number;
};

export type QueueGrabClient = {
  readonly grabQueueItem: (id: number) => Promise<unknown>;
};

export type QueueGrabClients = {
  readonly radarr?: QueueGrabClient;
  readonly sonarr?: QueueGrabClient;
};

const isPayload = (value: unknown): value is QueueGrabPayload => {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return typeof record.id === "number";
};

const requirePayload = (item: ArrOutboxItem): QueueGrabPayload => {
  if (!isPayload(item.payload)) {
    throw new Error("Invalid queueGrab outbox payload");
  }
  return item.payload;
};

const requireClient = (
  item: ArrOutboxItem,
  clients: QueueGrabClients,
): QueueGrabClient => {
  const client = item.service === "radarr" ? clients.radarr : clients.sonarr;
  if (client === undefined) {
    throw new Error(
      item.service === "radarr"
        ? "Radarr is not configured."
        : "Sonarr is not configured.",
    );
  }
  return client;
};

/**
 * Outbox executor for grabbing (retrying) a queue item on Radarr or Sonarr.
 *
 * Idempotency: mirrors the existing grab/queue ops — there is no replay guard.
 * A dispatcher retry that re-grabs an item which already left the queue fails
 * terminally (Arr answers 4xx), which the dispatcher marks `failed` without
 * touching queue state; a still-queued item is simply re-grabbed. The Arr
 * server is the source of truth, so replays cannot corrupt local state.
 */
export const createQueueGrabExecutor = (
  clients: QueueGrabClients,
): OpExecutor => ({
  execute: async (
    item: ArrOutboxItem,
    ctx: OpExecutorContext,
  ): Promise<void> => {
    const payload = requirePayload(item);
    const client = requireClient(item, clients);
    await client.grabQueueItem(payload.id);
    refreshQueueAfterWrite(ctx);
  },
});