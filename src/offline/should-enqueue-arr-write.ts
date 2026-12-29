import { isDeviceOffline } from "./connectivity/reduce-offline-status";
import type {
  ArrServiceName,
  OfflineStatus,
} from "./connectivity/types";

export { isDeviceOffline };

/**
 * TMDB search is allowed when the device has a network, even if Arr is down.
 */
export const assertCanUseTmdb = (status: OfflineStatus): boolean =>
  !isDeviceOffline(status);

/**
 * Arr mutations are always allowed. While the device has no network, writes
 * are durably queued to the outbox (see shouldEnqueueArrWrite) and dispatched
 * when connectivity returns, so airplane-mode users can still mutate.
 * Signature kept stable for call sites; this is now a no-op guard.
 * Do not call this from outbox flush — existing queued items may still run.
 */
export const assertCanMutateArr = (_status: OfflineStatus): void => undefined;

/**
 * True when the Arr write should be durably queued to the outbox instead of
 * sent to the Arr HTTP client:
 * - device offline: always queue. TMDB lookups stay blocked offline
 *   (assertCanUseTmdb), but Arr mutations persist and dispatch once the
 *   device is back online;
 * - device online or unknown and the target service is unreachable: queue.
 * Otherwise the write goes direct.
 */
export const shouldEnqueueArrWrite = (
  status: OfflineStatus,
  service: ArrServiceName,
): boolean => {
  if (isDeviceOffline(status)) {
    return true;
  }
  return status[service] === "unreachable";
};
