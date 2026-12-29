import {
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

describe("Violet Noir palettes", () => {
  it("anchors the dark palette to the Violet Noir DNA", () => {
    expect(darkPalette.bg).toBe("#16121E");
    expect(darkPalette.bgElevated).toBe("#1E1828");
    expect(darkPalette.text).toBe("#F4F0EA");
    expect(darkPalette.accent).toBe("#8C7CF6");
    expect(darkPalette.danger).toBe("#E45563");
    expect(darkPalette.success).toBe("#41CF87");
    expect(darkPalette.info).toBe("#7C93BC");
  });

  it("anchors the light palette to the Violet Noir DNA", () => {
    expect(lightPalette.bg).toBe("#F5F3F8");
    expect(lightPalette.surface).toBe("#FFFFFF");
    expect(lightPalette.text).toBe("#211D28");
    expect(lightPalette.accent).toBe("#6C5BE0");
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
    expect(theme.space).toBe(space);
  });
});