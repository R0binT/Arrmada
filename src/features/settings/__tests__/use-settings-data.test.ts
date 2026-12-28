import { act, renderHook } from "@testing-library/react-native";

import type { ArrConfig } from "@/lib/secure-config";

import type { ConnectionTestResult } from "../test-arr-connection";
import { useSettingsData } from "../use-settings-data";

const COMPLETE_CONFIG: ArrConfig = {
  radarrUrl: "http://radarr.local:7878",
  radarrApiKey: "radarr-key",
  sonarrUrl: "http://sonarr.local:8989",
  sonarrApiKey: "sonarr-key",
};

const ONLINE_HEALTH: ConnectionTestResult = {
  radarr: {
    service: "radarr",
    online: true,
    version: "5.11.0",
    message: undefined,
  },
  sonarr: {
    service: "sonarr",
    online: true,
    version: "4.11.0",
    message: undefined,
  },
};

const t = (key: string): string => key;

/** Let pending micro/macrotasks and React updates settle. */
const flush = async (): Promise<void> => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
};

describe("useSettingsData", () => {
  it("reveals the form as soon as local config is read — the remote health test must not gate the screen", async () => {
    let resolveHealth!: (value: ConnectionTestResult) => void;
    const testConnections = jest.fn(
      (_config: ArrConfig): Promise<ConnectionTestResult> =>
        new Promise((resolve) => {
          resolveHealth = resolve;
        }),
    );
    const loadConfig = jest.fn(async () => COMPLETE_CONFIG);

    const { result } = await renderHook(() =>
      useSettingsData({ loadConfig, testConnections, t }),
    );

    await flush();

    // The screen is interactive before the remote test finishes: a slow or
    // unreachable ARR server must never hold the page on "loading".
    expect(result.current.isLoaded).toBe(true);
    expect(result.current.values).toEqual(COMPLETE_CONFIG);
    expect(testConnections).toHaveBeenCalledTimes(1);
    expect(testConnections).toHaveBeenCalledWith(COMPLETE_CONFIG);
    expect(result.current.isTestingAll).toBe(true);

    // Health lands once the remote test resolves.
    await act(async () => {
      resolveHealth(ONLINE_HEALTH);
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(result.current.health.radarr?.online).toBe(true);
    expect(result.current.health.sonarr?.online).toBe(true);
    expect(result.current.isTestingAll).toBe(false);
  });

  it("shows the retry banner and reveals the form when local config cannot be read", async () => {
    const loadConfig = jest.fn(async (): Promise<Partial<ArrConfig>> => {
      throw new Error("secure store unavailable");
    });
    const testConnections = jest.fn();

    const { result } = await renderHook(() =>
      useSettingsData({ loadConfig, testConnections, t }),
    );

    await flush();

    expect(result.current.isLoaded).toBe(true);
    expect(result.current.bannerMessage).toBe("settings.loadFailed");
    expect(result.current.bannerRetry).toBe("load");
    expect(testConnections).not.toHaveBeenCalled();
  });

  it("skips the remote test when stored config is incomplete", async () => {
    const loadConfig = jest.fn(async (): Promise<Partial<ArrConfig>> => ({
      radarrUrl: "http://radarr.local:7878",
    }));
    const testConnections = jest.fn();

    const { result } = await renderHook(() =>
      useSettingsData({ loadConfig, testConnections, t }),
    );

    await flush();

    expect(result.current.isLoaded).toBe(true);
    expect(result.current.values).toEqual({
      radarrUrl: "",
      radarrApiKey: "",
      sonarrUrl: "",
      sonarrApiKey: "",
    });
    expect(testConnections).not.toHaveBeenCalled();
  });
});