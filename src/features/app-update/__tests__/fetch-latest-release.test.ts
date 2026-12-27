import { fetchLatestRelease } from "../fetch-latest-release";

const APK_URL =
  "https://github.com/R0binT/Arrmada/releases/download/v1.2.0/Arrmada-1.2.0.apk";

const mockFetch = (payload: unknown): jest.Mock =>
  jest.fn(async () => ({
    ok: true,
    json: async () => payload,
  }));

describe("fetchLatestRelease", () => {
  it("returns version, apk url and size on happy path", async () => {
    const actual = await fetchLatestRelease({
      fetchFn: mockFetch({
        tag_name: "v1.2.0",
        assets: [
          {
            name: "Arrmada-1.2.0.apk",
            browser_download_url: APK_URL,
            size: 5_242_880,
          },
        ],
      }) as unknown as typeof fetch,
    });

    expect(actual).toEqual({
      ok: true,
      release: {
        version: "1.2.0",
        tag: "v1.2.0",
        apkUrl: APK_URL,
        apkSize: 5_242_880,
      },
    });
  });

  it("reports network errors when fetch rejects", async () => {
    const actual = await fetchLatestRelease({
      fetchFn: jest.fn(async () => {
        throw new Error("offline");
      }) as unknown as typeof fetch,
    });
    expect(actual).toEqual({ ok: false, error: { kind: "network" } });
  });

  it("reports http errors when the response is not ok", async () => {
    const actual = await fetchLatestRelease({
      fetchFn: jest.fn(async () => ({
        ok: false,
        json: async () => ({}),
      })) as unknown as typeof fetch,
    });
    expect(actual).toEqual({ ok: false, error: { kind: "http" } });
  });

  it("reports parse errors when the body is not valid json", async () => {
    const actual = await fetchLatestRelease({
      fetchFn: jest.fn(async () => ({
        ok: true,
        json: async () => {
          throw new Error("not json");
        },
      })) as unknown as typeof fetch,
    });
    expect(actual).toEqual({ ok: false, error: { kind: "parse" } });
  });

  it("reports noApk when the release has no matching asset", async () => {
    const actual = await fetchLatestRelease({
      fetchFn: mockFetch({
        tag_name: "v1.2.0",
        assets: [{ name: "notes.txt", browser_download_url: "https://x" }],
      }) as unknown as typeof fetch,
    });
    expect(actual).toEqual({ ok: false, error: { kind: "noApk" } });
  });

  it("reports parse errors when the tag is not semver", async () => {
    const actual = await fetchLatestRelease({
      fetchFn: mockFetch({
        tag_name: "latest",
        assets: [
          {
            name: "Arrmada-1.0.0.apk",
            browser_download_url: "https://x/Arrmada-1.0.0.apk",
          },
        ],
      }) as unknown as typeof fetch,
    });
    expect(actual).toEqual({ ok: false, error: { kind: "parse" } });
  });

  it("parses component-prefixed tags like arrmada-v1.2.0", async () => {
    const actual = await fetchLatestRelease({
      fetchFn: mockFetch({
        tag_name: "arrmada-v1.2.0",
        assets: [
          {
            name: "Arrmada-1.2.0.apk",
            browser_download_url:
              "https://github.com/R0binT/Arrmada/releases/download/arrmada-v1.2.0/Arrmada-1.2.0.apk",
          },
        ],
      }) as unknown as typeof fetch,
    });
    expect(actual).toEqual({
      ok: true,
      release: {
        version: "1.2.0",
        tag: "arrmada-v1.2.0",
        apkUrl:
          "https://github.com/R0binT/Arrmada/releases/download/arrmada-v1.2.0/Arrmada-1.2.0.apk",
      },
    });
  });
});