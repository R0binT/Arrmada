/**
 * Joins an API base URL with a request path. Tolerates a trailing slash on the
 * base and a missing or duplicated leading slash on the path so callers can
 * pass either form without producing a malformed URL.
 */
export const joinUrl = (baseUrl: string, path: string): string => {
  const base = baseUrl.replace(/\/$/, "");
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${base}${suffix}`;
};