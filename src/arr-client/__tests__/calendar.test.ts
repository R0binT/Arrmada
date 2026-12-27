import { mapCalendarEpisode, mapCalendarMovie } from "../mappers/calendar";

const BASE_URL = "http://192.168.1.10:7878";

describe("mapCalendarMovie", () => {
  it("returns null when the payload is not an object", () => {
    expect(mapCalendarMovie(null, BASE_URL)).toBeNull();
    expect(mapCalendarMovie("movie", BASE_URL)).toBeNull();
  });

  it("returns null when id is missing", () => {
    expect(mapCalendarMovie({ title: "Fight Club" }, BASE_URL)).toBeNull();
  });

  it("maps a full movie row", () => {
    const actual = mapCalendarMovie(
      {
        id: 550,
        title: "Fight Club",
        year: 1999,
        hasFile: true,
        status: "released",
        digitalRelease: "2027-01-01T00:00:00Z",
        images: [{ coverType: "poster", remoteUrl: "https://cdn/p.jpg" }],
      },
      BASE_URL,
    );
    expect(actual).toEqual({
      id: 550,
      title: "Fight Club",
      year: 1999,
      posterUrl: "https://cdn/p.jpg",
      hasFile: true,
      statusSummary: "released",
      releaseDate: "2027-01-01T00:00:00Z",
    });
  });

  it("prefers digitalRelease over physicalRelease and inCinemas", () => {
    const actual = mapCalendarMovie(
      {
        id: 1,
        inCinemas: "2026-12-01",
        physicalRelease: "2026-12-15",
        digitalRelease: "2026-12-20",
      },
      BASE_URL,
    );
    expect(actual?.releaseDate).toBe("2026-12-20");
  });

  it("falls back to physicalRelease then inCinemas and skips empty strings", () => {
    const actual = mapCalendarMovie(
      {
        id: 2,
        digitalRelease: "   ",
        physicalRelease: "2026-12-15",
        inCinemas: "2026-12-01",
      },
      BASE_URL,
    );
    expect(actual?.releaseDate).toBe("2026-12-15");
    const fallback = mapCalendarMovie({ id: 3, inCinemas: "2026-12-01" }, BASE_URL);
    expect(fallback?.releaseDate).toBe("2026-12-01");
  });

  it("returns null when no usable release date exists", () => {
    expect(mapCalendarMovie({ id: 4 }, BASE_URL)).toBeNull();
  });

  it("defaults title, year, hasFile and status when absent", () => {
    const actual = mapCalendarMovie(
      { id: 5, digitalRelease: "2026-12-01" },
      BASE_URL,
    );
    expect(actual).toEqual({
      id: 5,
      title: "",
      year: 0,
      posterUrl: undefined,
      hasFile: false,
      statusSummary: "",
      releaseDate: "2026-12-01",
    });
  });

  it("joins a local poster url with the base url", () => {
    const actual = mapCalendarMovie(
      {
        id: 6,
        digitalRelease: "2026-12-01",
        images: [{ coverType: "poster", url: "MediaCover/6.jpg" }],
      },
      "http://192.168.1.10:7878/",
    );
    expect(actual?.posterUrl).toBe("http://192.168.1.10:7878/MediaCover/6.jpg");
  });
});

describe("mapCalendarEpisode", () => {
  it("returns null when id or series id is missing", () => {
    expect(mapCalendarEpisode(null, BASE_URL)).toBeNull();
    expect(mapCalendarEpisode({ title: "S01E01" }, BASE_URL)).toBeNull();
    expect(
      mapCalendarEpisode({ id: 10, series: { title: "Lost" } }, BASE_URL),
    ).toBeNull();
  });

  it("prefers a numeric seriesId on the row and falls back to series.id", () => {
    const row = mapCalendarEpisode(
      { id: 10, seriesId: 78804, series: { id: 1, title: "The Boys" } },
      BASE_URL,
    );
    expect(row?.seriesId).toBe(78804);
    const fallback = mapCalendarEpisode(
      { id: 11, series: { id: 2, title: "Lost" } },
      BASE_URL,
    );
    expect(fallback?.seriesId).toBe(2);
  });

  it("maps episode fields and trims titles", () => {
    const actual = mapCalendarEpisode(
      {
        id: 12,
        seriesId: 78804,
        series: {
          title: "  The Boys  ",
          images: [{ coverType: "poster", remoteUrl: "https://cdn/s.jpg" }],
        },
        title: "  The Name of the Game  ",
        seasonNumber: 3,
        episodeNumber: 5,
        hasFile: true,
        airDateUtc: "2027-02-01T04:00:00Z",
      },
      BASE_URL,
    );
    expect(actual).toEqual({
      id: 12,
      seriesId: 78804,
      seriesTitle: "The Boys",
      episodeTitle: "The Name of the Game",
      seasonNumber: 3,
      episodeNumber: 5,
      posterUrl: "https://cdn/s.jpg",
      hasFile: true,
      airDateUtc: "2027-02-01T04:00:00Z",
    });
  });

  it("falls back to seriesTitle on the row and to airDate", () => {
    const actual = mapCalendarEpisode(
      {
        id: 13,
        seriesId: 1,
        seriesTitle: "  Severance ",
        airDate: "2027-03-01T00:00:00Z",
      },
      BASE_URL,
    );
    expect(actual?.seriesTitle).toBe("Severance");
    expect(actual?.airDateUtc).toBe("2027-03-01T00:00:00Z");
    expect(actual?.posterUrl).toBeUndefined();
  });

  it("prefers airDateUtc over airDate and leaves it undefined when both are absent", () => {
    const actual = mapCalendarEpisode(
      {
        id: 14,
        seriesId: 1,
        airDateUtc: "2027-04-01T00:00:00Z",
        airDate: "2027-04-02T00:00:00Z",
      },
      BASE_URL,
    );
    expect(actual?.airDateUtc).toBe("2027-04-01T00:00:00Z");
    const none = mapCalendarEpisode({ id: 15, seriesId: 1 }, BASE_URL);
    expect(none?.airDateUtc).toBeUndefined();
  });

  it("defaults season and episode numbers to zero", () => {
    const actual = mapCalendarEpisode({ id: 16, seriesId: 1 }, BASE_URL);
    expect(actual?.seasonNumber).toBe(0);
    expect(actual?.episodeNumber).toBe(0);
  });
});