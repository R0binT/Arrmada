import { act, renderHook } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement, type ReactNode } from "react";

import type { QueueItem } from "@/arr-client";
import type { OfflineStatus } from "@/offline/connectivity/types";

import { useQueueMutations } from "../use-queue";

// babel-plugin-jest-hoist only allows out-of-scope variables prefixed with
// `mock` inside jest.mock factories; these are read lazily at render time.
const mockEnqueue = jest.fn();
const mockGrabQueueItem = jest.fn();
const mockUseArrClients = jest.fn();
const mockUseOfflineStatus = jest.fn();

// Keep the real gating helpers (assertCanMutateArr / shouldEnqueueArrWrite /
// isQueuedArrWrite) and swap only the dispatcher seam.
jest.mock("@/offline/use-arr-mutation", () => {
  const actual = jest.requireActual("@/offline/use-arr-mutation");
  return {
    ...actual,
    useOutboxDispatcher: () => ({ enqueue: mockEnqueue }),
  };
});

jest.mock("@/offline/use-offline-status", () => ({
  useOfflineStatus: () => mockUseOfflineStatus(),
}));

jest.mock("@/hooks/use-arr-clients", () => ({
  useArrClients: () => mockUseArrClients(),
}));

const createdQueryClients: QueryClient[] = [];

const renderMutations = async () => {
  const queryClient = new QueryClient();
  createdQueryClients.push(queryClient);
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
  const { result } = await renderHook(() => useQueueMutations(), { wrapper });
  return result;
};

const queueItem = (overrides: Partial<QueueItem> = {}): QueueItem => ({
  id: 42,
  service: "radarr",
  title: "Heat",
  posterUrl: undefined,
  status: "queued",
  progress: 0,
  size: 1,
  sizeLeft: 1,
  etaSeconds: undefined,
  canPause: false,
  canGrab: true,
  downloadId: undefined,
  movieId: undefined,
  seriesId: undefined,
  ...overrides,
});

const DEVICE_OFFLINE: OfflineStatus = {
  device: "offline",
  radarr: "online",
  sonarr: "online",
};
const FULLY_ONLINE: OfflineStatus = {
  device: "online",
  radarr: "online",
  sonarr: "online",
};

describe("useQueueMutations().retry offline enqueue", () => {
  beforeEach(() => {
    mockEnqueue.mockReset();
    mockGrabQueueItem.mockReset();
    mockUseOfflineStatus.mockReset();
    mockUseArrClients.mockReset();
    mockUseOfflineStatus.mockReturnValue(DEVICE_OFFLINE);
    mockUseArrClients.mockReturnValue({
      radarr: undefined,
      sonarr: undefined,
      config: undefined,
      refreshConfig: jest.fn(),
    });
  });

  afterEach(() => {
    // clear() cancels pending GC timers so the Jest worker can exit cleanly.
    while (createdQueryClients.length > 0) {
      createdQueryClients.pop()?.clear();
    }
  });

  it("queues a queueGrab op to the dispatcher when the device is offline", async () => {
    mockEnqueue.mockResolvedValue({ id: "op-1" });
    const result = await renderMutations();
    let settled: { queued: true; id: string } | undefined;
    await act(async () => {
      settled = await result.current.retry.mutateAsync(
        queueItem({ id: 42, service: "radarr" }),
      );
    });
    expect(mockEnqueue).toHaveBeenCalledTimes(1);
    expect(mockEnqueue).toHaveBeenCalledWith({
      service: "radarr",
      type: "queueGrab",
      payload: { id: 42 },
    });
    expect(mockGrabQueueItem).not.toHaveBeenCalled();
    expect(settled).toEqual({ queued: true, id: "op-1" });
  });

  it("queues a queueGrab op when the target service is unreachable", async () => {
    mockUseOfflineStatus.mockReturnValue({
      device: "online",
      radarr: "unreachable",
      sonarr: "online",
    });
    mockEnqueue.mockResolvedValue({ id: "op-2" });
    const result = await renderMutations();
    await act(async () => {
      await result.current.retry.mutateAsync(
        queueItem({ id: 7, service: "radarr" }),
      );
    });
    expect(mockEnqueue).toHaveBeenCalledWith({
      service: "radarr",
      type: "queueGrab",
      payload: { id: 7 },
    });
    expect(mockGrabQueueItem).not.toHaveBeenCalled();
  });

  it("grabs directly through the Arr client when online", async () => {
    mockUseOfflineStatus.mockReturnValue(FULLY_ONLINE);
    mockUseArrClients.mockReturnValue({
      radarr: { grabQueueItem: mockGrabQueueItem },
      sonarr: undefined,
      config: undefined,
      refreshConfig: jest.fn(),
    });
    mockGrabQueueItem.mockResolvedValue({});
    const result = await renderMutations();
    await act(async () => {
      await result.current.retry.mutateAsync(
        queueItem({ id: 42, service: "radarr" }),
      );
    });
    expect(mockGrabQueueItem).toHaveBeenCalledWith(42);
    expect(mockEnqueue).not.toHaveBeenCalled();
  });
});