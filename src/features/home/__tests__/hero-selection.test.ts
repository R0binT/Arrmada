import type { Movie, QueueItem, Series } from "@/arr-client";
import {
  ACTIVE_DOWNLOAD_STATUSES,
  formatHeroSubtitle,
  getHeroProgress,
  pickHero,
} from "@/features/home/hero-selection";

const queueItem = (overrides: Partial<QueueItem> = {}): QueueItem => ({
  id: 1,
  service: "radarr",
  title: "Queue item",
  posterUrl: undefined,
  status: "downloading",
  progress: 0,
  size: 0,
  sizeLeft: 0,
  etaSeconds: undefined,
  canPause: false,
  canGrab: false,
  downloadId: undefined,
  movieId: undefined,
  seriesId: undefined,
  ...overrides,
});

const movie = (overrides: Partial<Movie> = {}): Movie => ({
  id: 10,
  title: "Movie",
  year: 2000,
  posterUrl: undefined,
  monitored: true,
  hasFile: false,
  statusSummary: "",
  added: undefined,
  overview: "",
  qualityProfileId: undefined,
  fileQuality: undefined,
  audioLanguageCodes: [],
  subtitleLanguageCodes: [],
  sizeOnDisk: undefined,
  genres: [],
  runtimeMinutes: undefined,
  studio: undefined,
  ratings: [],
  certification: undefined,
  originalLanguage: undefined,
  inCinemas: undefined,
  digitalRelease: undefined,
  physicalRelease: undefined,
  collectionTitle: undefined,
  externalIds: {
    imdbId: undefined,
    tmdbId: undefined,
    tvdbId: undefined,
    tvMazeId: undefined,
  },
  ...overrides,
});

const series = (overrides: Partial<Series> = {}): Series => ({
  id: 20,
  title: "Series",
  year: 2000,
  posterUrl: undefined,
  monitored: true,
  episodeFileCount: 0,
  episodeCount: 0,
  statusSummary: "",
  added: undefined,
  overview: "",
  qualityProfileId: undefined,
  genres: [],
  runtimeMinutes: undefined,
  network: undefined,
  tvMazeId: undefined,
  ratings: [],
  certification: undefined,
  originalLanguage: undefined,
  ended: undefined,
  firstAired: undefined,
  lastAired: undefined,
  externalIds: {
    imdbId: undefined,
    tmdbId: undefined,
    tvdbId: undefined,
    tvMazeId: undefined,
  },
  ...overrides,
});

describe("pickHero", () => {
  it("prefers the first active download over movies and series", () => {
    const paused = queueItem({ id: 1, status: "paused" });
    const queued = queueItem({ id: 2, status: "queued" });
    const hero = pickHero([paused, queued], [movie()], [series()]);
    expect(hero?.kind).toBe("download");
    expect(hero?.item.id).toBe(2);
  });

  it("ignores statuses that are not in-flight downloads", () => {
    const inactive = [
      queueItem({ id: 1, status: "paused" }),
      queueItem({ id: 2, status: "completed" }),
      queueItem({ id: 3, status: "failed" }),
      queueItem({ id: 4, status: "stalled" }),
      queueItem({ id: 5, status: "unknown" }),
    ];
    const hero = pickHero(inactive, [movie()], []);
    expect(hero?.kind).toBe("movie");
    expect(hero?.item.id).toBe(10);
  });

  it("returns undefined when there is nothing to show", () => {
    expect(pickHero([], [], [])).toBeUndefined();
  });

  it("falls back to the movie when there is no series", () => {
    const hero = pickHero([], [movie()], []);
    expect(hero?.kind).toBe("movie");
  });

  it("falls back to the series when there is no movie", () => {
    const hero = pickHero([], [], [series()]);
    expect(hero?.kind).toBe("series");
  });

  it("picks the more recently added of movie and series", () => {
    const olderMovie = movie({ added: "2026-12-01" });
    const newerSeries = series({ added: "2026-12-15" });
    expect(pickHero([], [olderMovie], [newerSeries])?.kind).toBe("series");

    const newerMovie = movie({ added: "2027-01-01" });
    expect(pickHero([], [newerMovie], [newerSeries])?.kind).toBe("movie");
  });

  it("prefers the movie when both added stamps are equal", () => {
    const same = "2026-12-15";
    const hero = pickHero([], [movie({ added: same })], [series({ added: same })]);
    expect(hero?.kind).toBe("movie");
  });

  it("prefers the side that has an added stamp", () => {
    expect(pickHero([], [movie({ added: "2020-01-01" })], [series()])?.kind).toBe(
      "movie",
    );
    expect(pickHero([], [movie()], [series({ added: "2020-01-01" })])?.kind).toBe(
      "series",
    );
  });

  it("falls back to id comparison when both stamps are missing", () => {
    expect(pickHero([], [movie({ id: 30 })], [series({ id: 20 })])?.kind).toBe(
      "movie",
    );
    expect(pickHero([], [movie({ id: 10 })], [series({ id: 20 })])?.kind).toBe(
      "series",
    );
  });
});

describe("formatHeroSubtitle", () => {
  it("shows the download percentage", () => {
    const hero = { kind: "download", item: queueItem({ progress: 0.42 }) } as const;
    expect(formatHeroSubtitle(hero)).toBe("Téléchargement • 42%");
  });

  it("shows 0% for a fresh download", () => {
    const hero = { kind: "download", item: queueItem({ progress: 0 }) } as const;
    expect(formatHeroSubtitle(hero)).toBe("Téléchargement • 0%");
  });

  it("shows the year when it is set", () => {
    const hero = { kind: "movie", item: movie({ year: 1999 }) } as const;
    expect(formatHeroSubtitle(hero)).toBe("1999");
  });

  it("falls back to recently added when the year is missing", () => {
    const movieHero = { kind: "movie", item: movie({ year: 0 }) } as const;
    expect(formatHeroSubtitle(movieHero)).toBe("Ajouté récemment");

    const seriesHero = { kind: "series", item: series({ year: 0 }) } as const;
    expect(formatHeroSubtitle(seriesHero)).toBe("Ajouté récemment");
  });
});

describe("getHeroProgress", () => {
  it("returns progress for downloads with progress", () => {
    const hero = { kind: "download", item: queueItem({ progress: 0.5 }) } as const;
    expect(getHeroProgress(hero)).toBe(0.5);
  });

  it("hides the bar for downloads without progress", () => {
    const hero = { kind: "download", item: queueItem({ progress: 0 }) } as const;
    expect(getHeroProgress(hero)).toBeUndefined();
  });

  it("never shows a bar for movies or series", () => {
    const movieHero = { kind: "movie", item: movie() } as const;
    expect(getHeroProgress(movieHero)).toBeUndefined();

    const seriesHero = { kind: "series", item: series() } as const;
    expect(getHeroProgress(seriesHero)).toBeUndefined();
  });
});

describe("ACTIVE_DOWNLOAD_STATUSES", () => {
  it("covers downloading and queued only", () => {
    expect(ACTIVE_DOWNLOAD_STATUSES.has("downloading")).toBe(true);
    expect(ACTIVE_DOWNLOAD_STATUSES.has("queued")).toBe(true);
    expect(ACTIVE_DOWNLOAD_STATUSES.has("paused")).toBe(false);
    expect(ACTIVE_DOWNLOAD_STATUSES.has("failed")).toBe(false);
    expect(ACTIVE_DOWNLOAD_STATUSES.has("completed")).toBe(false);
    expect(ACTIVE_DOWNLOAD_STATUSES.has("stalled")).toBe(false);
    expect(ACTIVE_DOWNLOAD_STATUSES.has("unknown")).toBe(false);
  });
});