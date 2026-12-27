import type { ArrConfig } from "@/lib/secure-config";

export type ArrImageSource = {
  readonly uri: string;
  readonly headers?: Readonly<Record<string, string>>;
};

const trimBase = (url: string): string => url.replace(/\/$/, "");

const isHostedBy = (uri: string, base: string): boolean =>
  base.length > 0 && (uri === base || uri.startsWith(`${base}/`));

/**
 * Adds the Arr API key header when the image is served by Radarr or Sonarr.
 * Query-string keys would leak into the persisted React Query cache.
 */
export const buildArrImageSource = (
  uri: string,
  config: ArrConfig | undefined,
): ArrImageSource => {
  if (config === undefined) {
    return { uri };
  }
  const radarrBase = trimBase(config.radarrUrl);
  const sonarrBase = trimBase(config.sonarrUrl);
  if (isHostedBy(uri, radarrBase)) {
    return { uri, headers: { "X-Api-Key": config.radarrApiKey } };
  }
  if (isHostedBy(uri, sonarrBase)) {
    return { uri, headers: { "X-Api-Key": config.sonarrApiKey } };
  }
  return { uri };
};
