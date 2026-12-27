import type { FileSystemDownloadResult } from "expo-file-system/legacy";
import * as FileSystem from "expo-file-system/legacy";
import * as IntentLauncher from "expo-intent-launcher";

import { downloadAndInstallApk } from "../download-and-install-apk";
import type { DownloadProgressReport } from "../types";

jest.mock("expo-file-system/legacy", () => ({
  cacheDirectory: "/data/user/0/com.arrmada/cache/",
  downloadAsync: jest.fn(),
  getContentUriAsync: jest.fn(),
  getInfoAsync: jest.fn(),
}));
jest.mock("expo-intent-launcher", () => ({
  startActivityAsync: jest.fn(),
}));

const mockedDownload = jest.mocked(FileSystem.downloadAsync);
const mockedGetContentUri = jest.mocked(FileSystem.getContentUriAsync);
const mockedLaunch = jest.mocked(IntentLauncher.startActivityAsync);

const APK_URL =
  "https://github.com/R0binT/Arrmada/releases/download/v1.2.0/Arrmada-1.2.0.apk";
const CACHE_FILE_URI = "/data/user/0/com.arrmada/cache/Arrmada-1.2.0.apk";

const downloadResult = (status: number): FileSystemDownloadResult => ({
  headers: {},
  status,
  mimeType: null,
  uri: CACHE_FILE_URI,
});

/** Instant sleep + missing file keeps the progress poll deterministic. */
const fastDeps = {
  getInfoFn: async () => ({
    exists: false as const,
    uri: CACHE_FILE_URI,
    isDirectory: false as const,
  }),
  sleepFn: async () => {},
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe("downloadAndInstallApk", () => {
  it("downloads the apk then opens the installer", async () => {
    mockedDownload.mockResolvedValue(downloadResult(200));
    mockedGetContentUri.mockResolvedValue("content://downloads/1");

    const actual = await downloadAndInstallApk({
      apkUrl: APK_URL,
      version: "1.2.0",
      deps: fastDeps,
    });

    expect(actual).toEqual({ ok: true });
    expect(mockedDownload).toHaveBeenCalledWith(APK_URL, CACHE_FILE_URI);
    expect(mockedLaunch).toHaveBeenCalledWith(
      "android.intent.action.VIEW",
      {
        data: "content://downloads/1",
        flags: 1,
        type: "application/vnd.android.package-archive",
      },
    );
  });

  it("reports download failure when the request rejects", async () => {
    mockedDownload.mockRejectedValue(new Error("offline"));

    const actual = await downloadAndInstallApk({
      apkUrl: APK_URL,
      version: "1.2.0",
      deps: fastDeps,
    });

    expect(actual).toEqual({ ok: false, kind: "download" });
  });

  it("reports download failure on non-200 status", async () => {
    mockedDownload.mockResolvedValue(downloadResult(403));

    const actual = await downloadAndInstallApk({
      apkUrl: APK_URL,
      version: "1.2.0",
      deps: fastDeps,
    });

    expect(actual).toEqual({ ok: false, kind: "download" });
  });

  it("reports install failure when the launcher rejects", async () => {
    mockedDownload.mockResolvedValue(downloadResult(200));
    mockedGetContentUri.mockResolvedValue("content://downloads/1");
    mockedLaunch.mockRejectedValue(new Error("blocked"));

    const actual = await downloadAndInstallApk({
      apkUrl: APK_URL,
      version: "1.2.0",
      deps: fastDeps,
    });

    expect(actual).toEqual({ ok: false, kind: "install" });
  });

  it("reports progress while the download is in flight", async () => {
    let resolveDownload!: (value: FileSystemDownloadResult) => void;
    const downloadPromise = new Promise<FileSystemDownloadResult>((resolve) => {
      resolveDownload = resolve;
    });
    mockedDownload.mockImplementation(() => downloadPromise);

    const reports: DownloadProgressReport[] = [];
    let infoReads = 0;
    const actual = downloadAndInstallApk({
      apkUrl: APK_URL,
      version: "1.2.0",
      expectedBytes: 1000,
      onProgress: (report) => {
        reports.push(report);
      },
      deps: {
        getInfoFn: async () => {
          infoReads += 1;
          if (infoReads === 1) {
            // Finish the download once the first poll read the partial file.
            queueMicrotask(() => resolveDownload(downloadResult(200)));
          }
          return {
            exists: true as const,
            uri: CACHE_FILE_URI,
            size: 500,
            isDirectory: false as const,
            modificationTime: 0,
          };
        },
        sleepFn: async () => {},
      },
    });

    await actual;

    expect(mockedGetContentUri).toHaveBeenCalled();
    expect(reports).toEqual([{ bytesWritten: 500, totalBytes: 1000 }]);
  });
});