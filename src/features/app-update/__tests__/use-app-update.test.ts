import { act, renderHook } from "@testing-library/react-native";

import { checkAppUpdate } from "../check-app-update";
import { downloadAndInstallApk } from "../download-and-install-apk";
import { useAppUpdate } from "../use-app-update";
import type {
  CheckAppUpdateResult,
  DownloadAndInstallResult,
} from "../types";

jest.mock("../check-app-update");
jest.mock("../download-and-install-apk");

const mockedCheck = jest.mocked(checkAppUpdate);
const mockedDownload = jest.mocked(downloadAndInstallApk);

const RELEASE = {
  version: "1.2.0",
  tag: "v1.2.0",
  apkUrl:
    "https://github.com/R0binT/Arrmada/releases/download/v1.2.0/Arrmada-1.2.0.apk",
  apkSize: 1000,
};

const availableResult: CheckAppUpdateResult = {
  status: "available",
  currentVersion: "1.1.2",
  release: RELEASE,
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe("useAppUpdate", () => {
  it("starts idle and not busy", async () => {
    const { result } = await renderHook(() => useAppUpdate());
    expect(result.current.status).toEqual({ kind: "idle" });
    expect(result.current.isBusy).toBe(false);
  });

  it("reports upToDate after a successful check", async () => {
    mockedCheck.mockResolvedValue({
      status: "upToDate",
      currentVersion: "1.1.2",
    });
    const { result } = await renderHook(() => useAppUpdate());

    await act(async () => {
      result.current.checkForUpdate();
    });

    expect(result.current.status).toEqual({
      kind: "upToDate",
      version: "1.1.2",
    });
    expect(result.current.isBusy).toBe(false);
  });

  it("shows checking and stays busy while the check is in flight", async () => {
    let resolveCheck!: (value: CheckAppUpdateResult) => void;
    mockedCheck.mockImplementation(
      () => new Promise<CheckAppUpdateResult>((resolve) => {
        resolveCheck = resolve;
      }),
    );
    const { result } = await renderHook(() => useAppUpdate());

    await act(async () => {
      result.current.checkForUpdate();
    });

    expect(result.current.status).toEqual({ kind: "checking" });
    expect(result.current.isBusy).toBe(true);

    await act(async () => {
      resolveCheck({ status: "upToDate", currentVersion: "1.1.2" });
    });

    expect(result.current.status).toEqual({
      kind: "upToDate",
      version: "1.1.2",
    });
  });

  it("ignores a second check while one is in flight", async () => {
    let resolveCheck!: (value: CheckAppUpdateResult) => void;
    mockedCheck.mockImplementation(
      () => new Promise<CheckAppUpdateResult>((resolve) => {
        resolveCheck = resolve;
      }),
    );
    const { result } = await renderHook(() => useAppUpdate());

    await act(async () => {
      result.current.checkForUpdate();
    });
    await act(async () => {
      result.current.checkForUpdate();
    });

    expect(mockedCheck).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveCheck({ status: "upToDate", currentVersion: "1.1.2" });
    });
    expect(result.current.status).toEqual({
      kind: "upToDate",
      version: "1.1.2",
    });
  });

  it("surfaces check failures with their error kind", async () => {
    mockedCheck.mockResolvedValue({ status: "error", kind: "network" });
    const { result } = await renderHook(() => useAppUpdate());

    await act(async () => {
      result.current.checkForUpdate();
    });

    expect(result.current.status).toEqual({
      kind: "failed",
      errorKind: "network",
    });
  });

  it("offers install once an update is available", async () => {
    mockedCheck.mockResolvedValue(availableResult);
    mockedDownload.mockResolvedValue({ ok: true });
    const { result } = await renderHook(() => useAppUpdate());

    await act(async () => {
      result.current.checkForUpdate();
    });

    expect(result.current.status.kind).toBe("updateAvailable");

    await act(async () => {
      result.current.installUpdate();
    });

    expect(mockedDownload).toHaveBeenCalledTimes(1);
    expect(mockedDownload.mock.calls[0][0]).toMatchObject({
      apkUrl: RELEASE.apkUrl,
      version: "1.2.0",
      expectedBytes: 1000,
    });
    expect(result.current.status).toEqual({ kind: "installerOpened" });
  });

  it("reports download percent while downloading", async () => {
    mockedCheck.mockResolvedValue(availableResult);
    let resolveInstall!: (value: DownloadAndInstallResult) => void;
    mockedDownload.mockImplementation(
      () => new Promise<DownloadAndInstallResult>((resolve) => {
        resolveInstall = resolve;
      }),
    );
    const { result } = await renderHook(() => useAppUpdate());

    await act(async () => {
      result.current.checkForUpdate();
    });
    await act(async () => {
      result.current.installUpdate();
    });

    expect(result.current.status.kind).toBe("downloading");

    const onProgress = mockedDownload.mock.calls[0][0].onProgress;
    await act(async () => {
      onProgress?.({ bytesWritten: 250, totalBytes: 1000 });
    });

    expect(result.current.status.kind === "downloading" && result.current.status.percent === 25).toBe(true);

    await act(async () => {
      resolveInstall({ ok: true });
    });
    expect(result.current.status).toEqual({ kind: "installerOpened" });
  });

  it("clamps percent and handles unknown total size", async () => {
    mockedCheck.mockResolvedValue(availableResult);
    let resolveInstall!: (value: DownloadAndInstallResult) => void;
    mockedDownload.mockImplementation(
      () => new Promise<DownloadAndInstallResult>((resolve) => {
        resolveInstall = resolve;
      }),
    );
    const { result } = await renderHook(() => useAppUpdate());

    await act(async () => {
      result.current.checkForUpdate();
    });
    await act(async () => {
      result.current.installUpdate();
    });

    const onProgress = mockedDownload.mock.calls[0][0].onProgress;
    await act(async () => {
      onProgress?.({ bytesWritten: 1200, totalBytes: 1000 });
    });
    expect(result.current.status.kind === "downloading" && result.current.status.percent === 100).toBe(true);

    await act(async () => {
      onProgress?.({ bytesWritten: 50, totalBytes: -1 });
    });
    expect(result.current.status.kind === "downloading" && result.current.status.percent === null).toBe(true);

    await act(async () => {
      resolveInstall({ ok: false, kind: "download" });
    });
    expect(result.current.status).toEqual({
      kind: "failed",
      errorKind: "download",
    });
  });

  it("surfaces install failures", async () => {
    mockedCheck.mockResolvedValue(availableResult);
    mockedDownload.mockResolvedValue({ ok: false, kind: "install" });
    const { result } = await renderHook(() => useAppUpdate());

    await act(async () => {
      result.current.checkForUpdate();
    });
    await act(async () => {
      result.current.installUpdate();
    });

    expect(result.current.status).toEqual({
      kind: "failed",
      errorKind: "install",
    });
  });

  it("ignores install when no update is available", async () => {
    const { result } = await renderHook(() => useAppUpdate());

    await act(async () => {
      result.current.installUpdate();
    });

    expect(mockedDownload).not.toHaveBeenCalled();
    expect(result.current.status).toEqual({ kind: "idle" });
  });
});