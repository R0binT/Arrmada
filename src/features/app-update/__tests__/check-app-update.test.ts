import { checkAppUpdate } from "../check-app-update";

const APK_URL = "https://x/Arrmada-1.2.0.apk";

const releaseFetch = (size?: number): jest.Mock =>
  jest.fn(async () => ({
    ok: true,
    json: async () => ({
      tag_name: "v1.2.0",
      assets: [
        {
          name: "Arrmada-1.2.0.apk",
          browser_download_url: APK_URL,
          ...(size === undefined ? {} : { size }),
        },
      ],
    }),
  }));

describe("checkAppUpdate", () => {
  it("returns upToDate when local equals latest", async () => {
    const actual = await checkAppUpdate({
      fetchFn: releaseFetch() as unknown as typeof fetch,
      getLocalVersion: () => "1.2.0",
    });
    expect(actual).toEqual({
      status: "upToDate",
      currentVersion: "1.2.0",
    });
  });

  it("returns available when latest is newer, with apk size", async () => {
    const actual = await checkAppUpdate({
      fetchFn: releaseFetch(5_242_880) as unknown as typeof fetch,
      getLocalVersion: () => "1.1.2",
    });
    expect(actual.status).toBe("available");
    if (actual.status === "available") {
      expect(actual.release.version).toBe("1.2.0");
      expect(actual.release.apkSize).toBe(5_242_880);
      expect(actual.currentVersion).toBe("1.1.2");
    }
  });

  it("returns generic error when local version missing", async () => {
    const actual = await checkAppUpdate({
      getLocalVersion: () => null,
      fetchFn: jest.fn() as unknown as typeof fetch,
    });
    expect(actual).toEqual({ status: "error", kind: "generic" });
  });

  it("propagates http errors when fetch fails", async () => {
    const actual = await checkAppUpdate({
      fetchFn: jest.fn(async () => ({
        ok: false,
        json: async () => ({}),
      })) as unknown as typeof fetch,
      getLocalVersion: () => "1.1.2",
    });
    expect(actual).toEqual({ status: "error", kind: "http" });
  });

  it("propagates network errors when fetch rejects", async () => {
    const actual = await checkAppUpdate({
      fetchFn: jest.fn(async () => {
        throw new Error("offline");
      }) as unknown as typeof fetch,
      getLocalVersion: () => "1.1.2",
    });
    expect(actual).toEqual({ status: "error", kind: "network" });
  });

  it("propagates noApk when the release has no apk asset", async () => {
    const actual = await checkAppUpdate({
      fetchFn: jest.fn(async () => ({
        ok: true,
        json: async () => ({
          tag_name: "v1.2.0",
          assets: [{ name: "notes.txt", browser_download_url: "https://x" }],
        }),
      })) as unknown as typeof fetch,
      getLocalVersion: () => "1.1.2",
    });
    expect(actual).toEqual({ status: "error", kind: "noApk" });
  });
});