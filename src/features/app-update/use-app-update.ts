import { useCallback, useRef, useState } from "react";

import { checkAppUpdate } from "./check-app-update";
import { downloadAndInstallApk } from "./download-and-install-apk";
import type { UpdateFailureKind } from "./types";

export type AppUpdateStatus =
  | { readonly kind: "idle" }
  | { readonly kind: "checking" }
  | { readonly kind: "upToDate"; readonly version: string }
  | {
      readonly kind: "updateAvailable";
      readonly currentVersion: string;
      readonly latestVersion: string;
      readonly apkUrl: string;
      readonly apkSize?: number;
    }
  | {
      readonly kind: "downloading";
      readonly latestVersion: string;
      /** 0-100, or `null` when the server never reported a total size. */
      readonly percent: number | null;
    }
  | { readonly kind: "installerOpened" }
  | { readonly kind: "failed"; readonly errorKind: UpdateFailureKind };

export type UseAppUpdateResult = {
  readonly status: AppUpdateStatus;
  readonly isBusy: boolean;
  readonly checkForUpdate: () => void;
  readonly installUpdate: () => void;
};

const toPercent = (bytesWritten: number, totalBytes: number): number | null => {
  if (totalBytes <= 0) return null;
  const raw = (bytesWritten / totalBytes) * 100;
  return Math.min(100, Math.max(0, Math.round(raw)));
};

export const useAppUpdate = (): UseAppUpdateResult => {
  const [status, setStatus] = useState<AppUpdateStatus>({ kind: "idle" });
  // Guards against double taps racing two flows at once.
  const busyRef = useRef(false);

  const checkForUpdate = useCallback(() => {
    if (busyRef.current) return;
    busyRef.current = true;
    setStatus({ kind: "checking" });
    void (async () => {
      try {
        const result = await checkAppUpdate();
        if (result.status === "upToDate") {
          setStatus({ kind: "upToDate", version: result.currentVersion });
          return;
        }
        if (result.status === "error") {
          setStatus({ kind: "failed", errorKind: result.kind });
          return;
        }
        setStatus({
          kind: "updateAvailable",
          currentVersion: result.currentVersion,
          latestVersion: result.release.version,
          apkUrl: result.release.apkUrl,
          apkSize: result.release.apkSize,
        });
      } catch {
        setStatus({ kind: "failed", errorKind: "generic" });
      } finally {
        busyRef.current = false;
      }
    })();
  }, []);

  const installUpdate = useCallback(() => {
    if (busyRef.current) return;
    if (status.kind !== "updateAvailable") return;
    const { apkUrl, apkSize, latestVersion } = status;
    busyRef.current = true;
    setStatus({ kind: "downloading", latestVersion, percent: null });
    void (async () => {
      try {
        const install = await downloadAndInstallApk({
          apkUrl,
          version: latestVersion,
          expectedBytes: apkSize,
          onProgress: ({ bytesWritten, totalBytes }) => {
            setStatus((current) =>
              current.kind === "downloading"
                ? { ...current, percent: toPercent(bytesWritten, totalBytes) }
                : current,
            );
          },
        });
        if (install.ok) {
          setStatus({ kind: "installerOpened" });
          return;
        }
        setStatus({ kind: "failed", errorKind: install.kind });
      } catch {
        setStatus({ kind: "failed", errorKind: "download" });
      } finally {
        busyRef.current = false;
      }
    })();
  }, [status]);

  const isBusy = status.kind === "checking" || status.kind === "downloading";

  return { status, isBusy, checkForUpdate, installUpdate };
};