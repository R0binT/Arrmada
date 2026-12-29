import type { Movie, QueueItem, Series } from "@/arr-client";
import { t } from "@/i18n";

export type HomeHero =
  | { readonly kind: "download"; readonly item: QueueItem }
  | { readonly kind: "movie"; readonly item: Movie }
  | { readonly kind: "series"; readonly item: Series };

/** Queue statuses that count as an in-flight download. */
export const ACTIVE_DOWNLOAD_STATUSES: ReadonlySet<QueueItem["status"]> =
  new Set(["downloading", "queued"]);

/**
 * Chooses the hero shown on the home screen:
 * 1. an active download (downloading/queued) always wins;
 * 2. otherwise the more recently added of the latest movie vs. series —
 *    `added` stamps compare descending, and when either stamp is missing the
 *    comparison falls back to `id`.
 */
export const pickHero = (
  downloadingItems: readonly QueueItem[],
  recentMovies: readonly Movie[],
  recentSeries: readonly Series[],
): HomeHero | undefined => {
  const activeDownload = downloadingItems.find((item) =>
    ACTIVE_DOWNLOAD_STATUSES.has(item.status),
  );
  if (activeDownload) {
    return { kind: "download", item: activeDownload };
  }

  const latestMovie = recentMovies[0];
  const latestSeries = recentSeries[0];

  if (!latestMovie && !latestSeries) return undefined;
  if (!latestMovie) return { kind: "series", item: latestSeries };
  if (!latestSeries) return { kind: "movie", item: latestMovie };

  const movieStamp = latestMovie.added ?? "";
  const seriesStamp = latestSeries.added ?? "";

  if (movieStamp && seriesStamp) {
    return movieStamp >= seriesStamp
      ? { kind: "movie", item: latestMovie }
      : { kind: "series", item: latestSeries };
  }
  if (movieStamp) return { kind: "movie", item: latestMovie };
  if (seriesStamp) return { kind: "series", item: latestSeries };

  return latestMovie.id >= latestSeries.id
    ? { kind: "movie", item: latestMovie }
    : { kind: "series", item: latestSeries };
};

/** Hero subtitle: download percent, else release year, else "added recently". */
export const formatHeroSubtitle = (hero: HomeHero): string => {
  if (hero.kind === "download") {
    const percent = Math.round(hero.item.progress * 100);
    return t("home.downloadsInProgress", { percent });
  }
  const year = hero.item.year;
  return year > 0 ? String(year) : t("home.addedRecently");
};

/**
 * Progress value for the hero bar: only downloads with progress > 0 show one;
 * movies/series never do.
 */
export const getHeroProgress = (hero: HomeHero): number | undefined => {
  if (hero.kind !== "download") return undefined;
  return hero.item.progress > 0 ? hero.item.progress : undefined;
};