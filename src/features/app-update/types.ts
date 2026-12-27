export type SemverCompareResult = -1 | 0 | 1;

/** Why an update check failed; lets the UI show something actionable. */
export type UpdateCheckErrorKind =
  | "network"
  | "http"
  | "parse"
  | "noApk"
  | "generic";

/** Why downloading the APK or opening the installer failed. */
export type UpdateInstallErrorKind = "download" | "install";

/** Any failure the update flow can surface to the user. */
export type UpdateFailureKind = UpdateCheckErrorKind | UpdateInstallErrorKind;

export type LatestRelease = {
  readonly version: string;
  readonly tag: string;
  readonly apkUrl: string;
  /** APK asset size in bytes when GitHub reports it; powers progress. */
  readonly apkSize?: number;
};

export type FetchLatestReleaseError = {
  readonly kind: "network" | "http" | "parse" | "noApk";
};

export type FetchLatestReleaseResult =
  | { readonly ok: true; readonly release: LatestRelease }
  | { readonly ok: false; readonly error: FetchLatestReleaseError };

export type CheckAppUpdateResult =
  | { readonly status: "upToDate"; readonly currentVersion: string }
  | {
      readonly status: "available";
      readonly currentVersion: string;
      readonly release: LatestRelease;
    }
  | { readonly status: "error"; readonly kind: UpdateCheckErrorKind };

export type DownloadAndInstallResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly kind: UpdateInstallErrorKind };

/** One progress sample for an in-flight APK download. */
export type DownloadProgressReport = {
  readonly bytesWritten: number;
  /** `-1` when the server never reported a total size. */
  readonly totalBytes: number;
};