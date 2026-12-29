/**
 * Returns true when an Arr mutation failure should be retried by the outbox.
 * Retryable: offline/no-response failures (ArrHttpError status 0 or
 * kind "network"/"timeout", fetch TypeErrors), HTTP status >= 500, and
 * unknown Errors without a status.
 * Terminal: HTTP 4xx when a status is available.
 *
 * Offline-induced failures must always land in the retryable bucket: writes
 * queued while the device is offline have to survive until connectivity
 * returns, never becoming terminal failures.
 */
export const isRetryableArrError = (error: unknown): boolean => {
  const status = readStatus(error);
  if (typeof status === "number") {
    if (status >= 500) {
      return true;
    }
    if (status >= 400 && status < 500) {
      return false;
    }
    // No HTTP response was received (device offline, host unreachable…).
    if (status === 0) {
      return true;
    }
  }
  const kind = readKind(error);
  if (kind === "network" || kind === "timeout") {
    return true;
  }
  if (error instanceof TypeError) {
    return true;
  }
  const message = readMessage(error);
  if (message !== undefined && /network|timeout|timed out|failed to fetch|connection|econn|enet|enot/i.test(message)) {
    return true;
  }
  if (error instanceof Error) {
    return true;
  }
  return true;
};

const readStatus = (error: unknown): number | undefined => {
  if (typeof error !== "object" || error === null) {
    return undefined;
  }
  if (!("status" in error)) {
    return undefined;
  }
  const status = (error as { readonly status: unknown }).status;
  return typeof status === "number" ? status : undefined;
};

const readKind = (error: unknown): string | undefined => {
  if (typeof error !== "object" || error === null) {
    return undefined;
  }
  if (!("kind" in error)) {
    return undefined;
  }
  const kind = (error as { readonly kind: unknown }).kind;
  return typeof kind === "string" ? kind : undefined;
};

const readMessage = (error: unknown): string | undefined => {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error !== "object" || error === null) {
    return undefined;
  }
  if (!("message" in error)) {
    return undefined;
  }
  const message = (error as { readonly message: unknown }).message;
  return typeof message === "string" ? message : undefined;
};
