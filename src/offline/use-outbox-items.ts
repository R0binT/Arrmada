import { useSyncExternalStore } from "react";

import {
  countOutboxFailed,
  countOutboxPending,
  selectLibrarySyncBadge,
  type LibrarySyncBadge,
} from "@/offline/offline-ui-selectors";
import {
  getPendingSyncState,
  getPendingSyncVersion,
  subscribePendingSync,
} from "@/offline/optimistic/pending-sync-index";
import {
  getOutboxCorrupt,
  getOutboxSnapshot,
  subscribeOutbox,
} from "@/offline/outbox/storage";
import type { ArrOutboxItem } from "@/offline/outbox/types";

export const useOutboxItems = (): readonly ArrOutboxItem[] =>
  useSyncExternalStore(subscribeOutbox, getOutboxSnapshot, getOutboxSnapshot);

/** Actionable outbox rows (pending + running); failed rows are excluded. */
export const useOutboxPendingCount = (): number =>
  countOutboxPending(useOutboxItems());

/** Terminally-failed outbox rows (retry/cancel needed). */
export const useOutboxFailedCount = (): number =>
  countOutboxFailed(useOutboxItems());

export const useOutboxCorrupt = (): boolean =>
  useSyncExternalStore(subscribeOutbox, getOutboxCorrupt, getOutboxCorrupt);

export const useLibrarySyncBadge = (
  optimisticKey: string | undefined,
): LibrarySyncBadge | undefined => {
  const items = useOutboxItems();
  useSyncExternalStore(
    subscribePendingSync,
    getPendingSyncVersion,
    getPendingSyncVersion,
  );
  if (optimisticKey === undefined) {
    return undefined;
  }
  return selectLibrarySyncBadge(
    items,
    optimisticKey,
    getPendingSyncState(optimisticKey),
  );
};
