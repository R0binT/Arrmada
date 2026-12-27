import { ArrHttpError, isAbortError, kindFromStatus } from "../errors";

describe("kindFromStatus", () => {
  it("maps auth failures to unauthorized", () => {
    expect(kindFromStatus(401)).toBe("unauthorized");
    expect(kindFromStatus(403)).toBe("unauthorized");
  });

  it("maps missing resources to not_found", () => {
    expect(kindFromStatus(404)).toBe("not_found");
  });

  it("maps 5xx responses to server", () => {
    expect(kindFromStatus(500)).toBe("server");
    expect(kindFromStatus(502)).toBe("server");
  });

  it("maps anything else to unknown", () => {
    expect(kindFromStatus(200)).toBe("unknown");
    expect(kindFromStatus(400)).toBe("unknown");
    expect(kindFromStatus(429)).toBe("unknown");
  });
});

describe("ArrHttpError", () => {
  it("carries message, status and kind", () => {
    const error = new ArrHttpError("radarr unreachable", 503, "server");
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("ArrHttpError");
    expect(error.message).toBe("radarr unreachable");
    expect(error.status).toBe(503);
    expect(error.kind).toBe("server");
  });
});

describe("isAbortError", () => {
  it("recognises an Error named AbortError", () => {
    const error = new Error("aborted");
    error.name = "AbortError";
    expect(isAbortError(error)).toBe(true);
  });

  it("recognises a DOMException named AbortError", () => {
    expect(isAbortError(new DOMException("aborted", "AbortError"))).toBe(true);
  });

  it("returns false for other errors and non-errors", () => {
    expect(isAbortError(new Error("boom"))).toBe(false);
    expect(isAbortError(null)).toBe(false);
    expect(isAbortError(undefined)).toBe(false);
    expect(isAbortError("AbortError")).toBe(false);
  });
});