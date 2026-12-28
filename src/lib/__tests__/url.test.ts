import { joinUrl } from "@/lib/url";

describe("joinUrl", () => {
  it("joins a base and path with exactly one slash between them", () => {
    expect(joinUrl("https://api.example.com", "/api/queue")).toBe(
      "https://api.example.com/api/queue",
    );
  });

  it("does not double the slash when the base ends with one", () => {
    expect(joinUrl("https://api.example.com/", "/api/queue")).toBe(
      "https://api.example.com/api/queue",
    );
  });

  it("adds the leading slash when the path lacks one", () => {
    expect(joinUrl("https://api.example.com", "api/queue")).toBe(
      "https://api.example.com/api/queue",
    );
  });
});