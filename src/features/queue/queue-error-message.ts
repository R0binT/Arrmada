import { ArrHttpError } from "@/arr-client";
import { t } from "@/i18n";

/**
 * Legacy sentinel retained for backward compatibility. Queue retries now queue
 * durably offline via the `queueGrab` outbox op (see `use-queue.ts`), so
 * `useQueueMutations().retry` no longer throws this. The export and its mapping
 * to the LAN guidance string are kept so existing callers and tests continue to
 * resolve a friendly message instead of surfacing raw text.
 */
export const RETRY_OFFLINE_MESSAGE = "Retry requires a live connection.";

export const getQueueErrorMessage = (error: unknown): string => {
  if (error instanceof ArrHttpError) {
    if (error.kind === "network") {
      return t("connection.lanGeneric");
    }
    if (error.kind === "unauthorized") {
      return t("connection.unauthorized");
    }
    return error.message || t("error.generic");
  }
  if (error instanceof Error) {
    if (error.message === "Radarr is not configured.") {
      return t("detail.radarrMissing");
    }
    if (error.message === "Sonarr is not configured.") {
      return t("detail.sonarrMissing");
    }
    if (error.message === "Download id is missing.") {
      return t("queue.missingId");
    }
    if (error.message === RETRY_OFFLINE_MESSAGE) {
      return t("connection.lanGeneric");
    }
    return error.message || t("error.generic");
  }
  return t("error.generic");
};