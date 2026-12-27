import { buildArrImageSource } from "../arr-image-source";

const config = {
  radarrUrl: "http://192.168.1.10:7878",
  radarrApiKey: "radarr-key",
  sonarrUrl: "http://192.168.1.10:8989",
  sonarrApiKey: "sonarr-key",
};

describe("buildArrImageSource", () => {
  it("adds the Radarr API key header for Radarr-hosted covers", () => {
    expect(
      buildArrImageSource(
        "http://192.168.1.10:7878/MediaCover/1/poster.jpg",
        config,
      ),
    ).toEqual({
      uri: "http://192.168.1.10:7878/MediaCover/1/poster.jpg",
      headers: { "X-Api-Key": "radarr-key" },
    });
  });

  it("adds the Sonarr API key header for Sonarr-hosted covers", () => {
    expect(
      buildArrImageSource(
        "http://192.168.1.10:8989/MediaCover/4/poster.jpg",
        config,
      ),
    ).toEqual({
      uri: "http://192.168.1.10:8989/MediaCover/4/poster.jpg",
      headers: { "X-Api-Key": "sonarr-key" },
    });
  });

  it("leaves remote CDN URLs unchanged", () => {
    expect(buildArrImageSource("https://cdn/p.jpg", config)).toEqual({
      uri: "https://cdn/p.jpg",
    });
  });

  it("does not attach a key when config is missing", () => {
    expect(
      buildArrImageSource(
        "http://192.168.1.10:7878/MediaCover/1/poster.jpg",
        undefined,
      ),
    ).toEqual({
      uri: "http://192.168.1.10:7878/MediaCover/1/poster.jpg",
    });
  });

  it("does not treat a port prefix as the same Arr host", () => {
    expect(
      buildArrImageSource(
        "http://192.168.1.10:78780/MediaCover/1/poster.jpg",
        config,
      ),
    ).toEqual({
      uri: "http://192.168.1.10:78780/MediaCover/1/poster.jpg",
    });
  });
});
