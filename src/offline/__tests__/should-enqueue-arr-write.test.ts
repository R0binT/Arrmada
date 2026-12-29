import { t } from "@/i18n";

import { isDeviceOffline as isDeviceOfflineFromReduce } from "../connectivity/reduce-offline-status";
import {
  assertCanMutateArr,
  assertCanUseTmdb,
  isDeviceOffline,
  shouldEnqueueArrWrite,
} from "../should-enqueue-arr-write";

describe("isDeviceOffline", () => {
  it("re-exports the connectivity helper", () => {
    expect(isDeviceOffline).toBe(isDeviceOfflineFromReduce);
  });
});

describe("shouldEnqueueArrWrite", () => {
  it("queues Arr writes when the device is offline (airplane-mode mutations)", () => {
    expect(
      shouldEnqueueArrWrite(
        { device: "offline", radarr: "unreachable", sonarr: "unreachable" },
        "radarr",
      ),
    ).toBe(true);
    expect(
      shouldEnqueueArrWrite(
        { device: "offline", radarr: "online", sonarr: "online" },
        "sonarr",
      ),
    ).toBe(true);
  });

  it("enqueues when device online and service unreachable", () => {
    expect(
      shouldEnqueueArrWrite(
        { device: "online", radarr: "unreachable", sonarr: "online" },
        "radarr",
      ),
    ).toBe(true);
  });

  it("enqueues when device unknown and service unreachable", () => {
    expect(
      shouldEnqueueArrWrite(
        { device: "unknown", radarr: "online", sonarr: "unreachable" },
        "sonarr",
      ),
    ).toBe(true);
  });

  it("does not enqueue when service is online", () => {
    expect(
      shouldEnqueueArrWrite(
        { device: "online", radarr: "online", sonarr: "online" },
        "radarr",
      ),
    ).toBe(false);
  });

  it("does not enqueue when service is unknown", () => {
    expect(
      shouldEnqueueArrWrite(
        { device: "online", radarr: "unknown", sonarr: "online" },
        "radarr",
      ),
    ).toBe(false);
  });
});

describe("assertCanUseTmdb", () => {
  it("returns false when the device is offline", () => {
    expect(
      assertCanUseTmdb({
        device: "offline",
        radarr: "online",
        sonarr: "online",
      }),
    ).toBe(false);
  });

  it("returns true when the device is online even if Arr is unreachable", () => {
    expect(
      assertCanUseTmdb({
        device: "online",
        radarr: "unreachable",
        sonarr: "unreachable",
      }),
    ).toBe(true);
  });

  it("returns true when the device is unknown (not fail-closed)", () => {
    expect(
      assertCanUseTmdb({
        device: "unknown",
        radarr: "unreachable",
        sonarr: "unreachable",
      }),
    ).toBe(true);
  });
});

describe("assertCanMutateArr", () => {
  it("does not throw when the device is offline — the write is queued instead", () => {
    expect(() =>
      assertCanMutateArr({
        device: "offline",
        radarr: "online",
        sonarr: "online",
      }),
    ).not.toThrow();
  });

  it("allows writes when the device is online", () => {
    expect(() =>
      assertCanMutateArr({
        device: "online",
        radarr: "unreachable",
        sonarr: "online",
      }),
    ).not.toThrow();
  });

  it("allows writes when the device is unknown", () => {
    expect(() =>
      assertCanMutateArr({
        device: "unknown",
        radarr: "unreachable",
        sonarr: "online",
      }),
    ).not.toThrow();
  });
});

describe("offline write routing contract (call sites)", () => {
  it("routes device-offline Arr writes to the outbox, not TMDB or direct calls", () => {
    const offline = {
      device: "offline" as const,
      radarr: "online" as const,
      sonarr: "online" as const,
    };
    // Arr mutations: guard passes, write queues.
    expect(() => assertCanMutateArr(offline)).not.toThrow();
    expect(shouldEnqueueArrWrite(offline, "radarr")).toBe(true);
    expect(shouldEnqueueArrWrite(offline, "sonarr")).toBe(true);
    // TMDB lookups stay blocked offline.
    expect(assertCanUseTmdb(offline)).toBe(false);
  });

  it("still uses t() copy for user-facing offline strings", () => {
    expect(t("offline.deviceOffline")).toBeDefined();
  });
});