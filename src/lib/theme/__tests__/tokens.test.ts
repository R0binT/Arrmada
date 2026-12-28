import {
  colors,
  darkPalette,
  elevation,
  fonts,
  lightPalette,
  minTouchTarget,
  motion,
  radii,
  space,
  theme,
  typeRoles,
} from "@/lib/theme";

describe("Cool Modern palettes", () => {
  it("anchors the dark palette to the Cool Modern DNA", () => {
    expect(darkPalette.bg).toBe("#0A0F14");
    expect(darkPalette.bgElevated).toBe("#0F161D");
    expect(darkPalette.text).toBe("#EAF1F6");
    expect(darkPalette.accent).toBe("#2BD4C6");
    expect(darkPalette.danger).toBe("#E45563");
    expect(darkPalette.success).toBe("#41CF87");
    expect(darkPalette.info).toBe("#7C93BC");
  });

  it("anchors the light palette to the Cool Modern DNA", () => {
    expect(lightPalette.bg).toBe("#F3F6F8");
    expect(lightPalette.surface).toBe("#FFFFFF");
    expect(lightPalette.text).toBe("#121A22");
    expect(lightPalette.accent).toBe("#0B98A6");
    expect(lightPalette.danger).toBe("#C43D4C");
    expect(lightPalette.success).toBe("#1C9A57");
  });

  it("gives dark and light the exact same shape", () => {
    expect(Object.keys(darkPalette).sort()).toEqual(
      Object.keys(lightPalette).sort(),
    );
  });

  it("exposes layered surfaces, borders and muted tones in both palettes", () => {
    const keys = [
      "surface",
      "surfaceRaised",
      "overlay",
      "scrim",
      "overlaySolid",
      "textMuted",
      "textFaint",
      "accentMuted",
      "accentGlow",
      "infoMuted",
      "dangerMuted",
      "successMuted",
      "warningMuted",
      "borderSubtle",
      "borderInput",
      "borderMuted",
      "borderStrong",
      "handle",
      "neutralMuted",
      "secondaryBorder",
    ] as const;
    for (const key of keys) {
      expect(darkPalette[key]).toBeTruthy();
      expect(lightPalette[key]).toBeTruthy();
    }
  });

  it("aliases colors to the dark palette during migration", () => {
    expect(colors).toBe(darkPalette);
    expect(theme.colors).toBe(colors);
  });

  it("keeps the legacy secondary alias pointing at textMuted", () => {
    expect(darkPalette.secondary).toBe(darkPalette.textMuted);
    expect(lightPalette.secondary).toBe(lightPalette.textMuted);
  });
});

describe("theme tokens", () => {
  it("exposes expanded space and radii", () => {
    expect(space["2xs"]).toBe(2);
    expect(space.xs).toBe(4);
    expect(space.sm).toBe(8);
    expect(space.md).toBe(16);
    expect(space.lg).toBe(24);
    expect(space.xl).toBe(32);
    expect(space["2xl"]).toBe(48);
    expect(radii.sm).toBeLessThan(radii.md);
    expect(radii.md).toBe(12);
    expect(radii.lg).toBe(16);
    expect(radii.xl).toBeGreaterThan(radii.lg);
    expect(radii.full).toBe(9999);
  });

  it("exposes fonts, type roles, elevation, motion and the theme bag", () => {
    expect(fonts.display).toBe("Fraunces_600SemiBold");
    expect(fonts.ui).toBe("Figtree_400Regular");
    expect(typeRoles.display.fontFamily).toBe(fonts.display);
    expect(typeRoles.body.fontFamily).toBe(fonts.ui);
    expect(elevation.none).toEqual({});
    expect(elevation.glowAccent.shadowColor).toBe(darkPalette.accent);
    expect(motion.duration.fast).toBeLessThan(motion.duration.normal);
    expect(motion.duration.normal).toBeLessThan(motion.duration.slow);
    expect(minTouchTarget).toBe(44);
    expect(theme.colors).toBe(colors);
    expect(theme.space).toBe(space);
  });
});