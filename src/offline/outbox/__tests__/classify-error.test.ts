import { ArrHttpError } from "@/arr-client";

import { isRetryableArrError } from "../classify-error";

describe("isRetryableArrError", () => {
  it("treats network errors as retryable", () => {
    expect(isRetryableArrError(new TypeError("Network request failed"))).toBe(
      true,
    );
  });

  it("treats offline-induced failures as retryable (status 0 / network / timeout)", () => {
    // src/arr-client/http.ts wraps offline fetch failures as status 0.
    expect(
      isRetryableArrError(new ArrHttpError("Network request failed", 0, "network")),
    ).toBe(true);
    expect(
      isRetryableArrError(
        new ArrHttpError("Timed out after 60000ms · POST /api/v3/system", 0, "timeout"),
      ),
    ).toBe(true);
    expect(isRetryableArrError(new ArrHttpError("", 0, "unknown"))).toBe(true);
    expect(
      isRetryableArrError(new Error("connect ECONNREFUSED 192.168.1.10:7878")),
    ).toBe(true);
    expect(
      isRetryableArrError({ code: "ERR_NETWORK", message: "Network Error" }),
    ).toBe(true);
  });

  it("treats 5xx as retryable and 4xx as terminal", () => {
    expect(isRetryableArrError({ status: 503, message: "down" })).toBe(true);
    expect(isRetryableArrError({ status: 400, message: "bad" })).toBe(false);
    expect(
      isRetryableArrError(new ArrHttpError("server down", 503, "server")),
    ).toBe(true);
    expect(
      isRetryableArrError(new ArrHttpError("bad request", 400, "unknown")),
    ).toBe(false);
  });
});
