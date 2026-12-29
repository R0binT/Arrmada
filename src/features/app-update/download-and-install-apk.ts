import * as FileSystem from "expo-file-system/legacy";
import * as IntentLauncher from "expo-intent-launcher";

import type { DownloadAndInstallResult, DownloadProgressReport } from "./types";

const PROGRESS_POLL_MS = 400;

const defaultSleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Best-effort removal of a partially written APK after a download failure, so
 * a retry never trusts a stale half-file. The optional call keeps this safe
 * when the platform module (or a test double) omits deleteAsync.
 */
const removePartialFile = async (fileUri: string): Promise<void> => {
  try {
    await FileSystem.deleteAsync?.(fileUri);
  } catch {
    // File already gone or removal unsupported — nothing to clean up.
  }
};

/** Injectable seams so tests can drive the progress poll without native modules. */
type DownloadDeps = {
  readonly getInfoFn?: (fileUri: string) => Promise<FileSystem.FileInfo>;
  readonly sleepFn?: (ms: number) => Promise<void>;
};

export const downloadAndInstallApk = async (input: {
  readonly apkUrl: string;
  readonly version: string;
  /** Total APK size in bytes when known; enables percentage progress. */
  readonly expectedBytes?: number;
  /** Called repeatedly while the download is in flight. */
  readonly onProgress?: (report: DownloadProgressReport) => void;
  readonly deps?: DownloadDeps;
}): Promise<DownloadAndInstallResult> => {
  const cacheDirectory = FileSystem.cacheDirectory;
  if (!cacheDirectory) {
    return { ok: false, kind: "download" };
  }
  const fileUri = `${cacheDirectory}Arrmada-${input.version}.apk`;
  const getInfoFn: (fileUri: string) => Promise<FileSystem.FileInfo> =
    input.deps?.getInfoFn ?? FileSystem.getInfoAsync;
  const sleepFn = input.deps?.sleepFn ?? defaultSleep;

  // The legacy download engine has no progress callback, so poll the
  // partially written file to report bytes written while it grows.
  let pollingStopped = false;
  const pollProgress = async (): Promise<void> => {
    while (!pollingStopped) {
      await sleepFn(PROGRESS_POLL_MS);
      if (pollingStopped) return;
      try {
        const info = await getInfoFn(fileUri);
        if (pollingStopped) return;
        if (info.exists) {
          input.onProgress?.({
            bytesWritten: info.size,
            totalBytes: input.expectedBytes ?? -1,
          });
        }
      } catch {
        // File not created yet — skip this tick.
      }
    }
  };
  void pollProgress();

  try {
    const download = await FileSystem.downloadAsync(input.apkUrl, fileUri);
    pollingStopped = true;
    if (download.status !== 200) {
      await removePartialFile(fileUri);
      return { ok: false, kind: "download" };
    }
  } catch {
    pollingStopped = true;
    await removePartialFile(fileUri);
    return { ok: false, kind: "download" };
  }
  try {
    const contentUri = await FileSystem.getContentUriAsync(fileUri);
    await IntentLauncher.startActivityAsync("android.intent.action.VIEW", {
      data: contentUri,
      flags: 1,
      type: "application/vnd.android.package-archive",
    });
    return { ok: true };
  } catch {
    return { ok: false, kind: "install" };
  }
};