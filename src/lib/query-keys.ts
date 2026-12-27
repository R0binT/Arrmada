export const queryKeys = {
  movies: {
    all: ["movies"] as const,
    detail: (id: number) => ["movies", id] as const,
    cast: (id: number) => ["movies", id, "cast"] as const,
    lookup: (term: string, arrReachable: boolean) =>
      ["movies", "lookup", term, arrReachable] as const,
    preview: (tmdbId: number, arrReachable: boolean) =>
      [...queryKeys.movies.all, "preview", tmdbId, arrReachable] as const,
    defaults: ["movies", "defaults"] as const,
    releases: (id: number) => ["movies", id, "releases"] as const,
  },
  series: {
    all: ["series"] as const,
    detail: (id: number) => ["series", id] as const,
    cast: (id: number) => ["series", id, "cast"] as const,
    seasons: (id: number) => ["series", id, "seasons"] as const,
    guestStars: (seriesId: number, episodeId: number) =>
      ["series", seriesId, "episode", episodeId, "guests"] as const,
    lookup: (term: string, arrReachable: boolean) =>
      ["series", "lookup", term, arrReachable] as const,
    preview: (tvdbId: number, arrReachable: boolean) =>
      [...queryKeys.series.all, "preview", tvdbId, arrReachable] as const,
    defaults: ["series", "defaults"] as const,
    releases: (id: number) => ["series", id, "releases"] as const,
    episodeReleases: (episodeId: number) =>
      ["series", "episode", episodeId, "releases"] as const,
  },
  queue: {
    all: ["queue"] as const,
    radarr: ["queue", "radarr"] as const,
    sonarr: ["queue", "sonarr"] as const,
  },
  health: {
    radarr: ["health", "radarr"] as const,
    sonarr: ["health", "sonarr"] as const,
  },
  upcoming: {
    radarr: (start: string, end: string) =>
      ["upcoming", "radarr", start, end] as const,
    sonarr: (start: string, end: string) =>
      ["upcoming", "sonarr", start, end] as const,
  },
} as const;
