import { glyphIconMap, resolveGlyphIcon } from "@/ui/icon-map";

describe("icon migration map", () => {
  it("maps back/forward glyphs to chevron icons", () => {
    expect(resolveGlyphIcon("←")).toBe("arrow-back");
    expect(resolveGlyphIcon("‹")).toBe("chevron-back");
    expect(resolveGlyphIcon("›")).toBe("chevron-forward");
  });

  it("maps status and action glyphs", () => {
    expect(resolveGlyphIcon("✓")).toBe("checkmark");
    expect(resolveGlyphIcon("▶")).toBe("play");
    expect(resolveGlyphIcon("❚❚")).toBe("pause");
    expect(resolveGlyphIcon("▼")).toBe("chevron-down");
    expect(resolveGlyphIcon("✕")).toBe("close");
    expect(resolveGlyphIcon("+")).toBe("add");
    expect(resolveGlyphIcon("⚙")).toBe("cog");
    expect(resolveGlyphIcon("↻")).toBe("refresh");
    expect(resolveGlyphIcon("⚠")).toBe("alert-circle");
    expect(resolveGlyphIcon("…")).toBe("ellipsis-horizontal");
  });

  it("returns undefined for unmapped glyphs", () => {
    expect(resolveGlyphIcon("🎬")).toBeUndefined();
    expect(resolveGlyphIcon("")).toBeUndefined();
  });

  it("every mapped value is a non-empty Ionicons name string", () => {
    const entries = Object.entries(glyphIconMap);
    expect(entries.length).toBeGreaterThan(0);
    for (const [, icon] of entries) {
      expect(typeof icon).toBe("string");
      expect(icon.length).toBeGreaterThan(0);
    }
  });
});
