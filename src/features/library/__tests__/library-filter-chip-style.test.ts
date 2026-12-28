import { resolveLibraryFilterChipStyle } from "@/features/library/library-filter-chip-style";
import { darkPalette } from "@/lib/theme/palettes";

it("tints inactive filters by meaning", () => {
  expect(
    resolveLibraryFilterChipStyle(darkPalette, "dispo", false).labelColor,
  ).toBe(darkPalette.success);
  expect(
    resolveLibraryFilterChipStyle(darkPalette, "aTelecharger", false)
      .labelColor,
  ).toBe(darkPalette.info);
  expect(
    resolveLibraryFilterChipStyle(darkPalette, "aVenir", false).labelColor,
  ).toBe(darkPalette.warning);
  expect(
    resolveLibraryFilterChipStyle(darkPalette, "all", false).labelColor,
  ).toBe(darkPalette.textMuted);
});

it("uses solid fills when active", () => {
  expect(
    resolveLibraryFilterChipStyle(darkPalette, "dispo", true).container,
  ).toEqual(
    expect.objectContaining({ backgroundColor: darkPalette.success }),
  );
  expect(
    resolveLibraryFilterChipStyle(darkPalette, "all", true).container,
  ).toEqual(
    expect.objectContaining({ backgroundColor: darkPalette.accent }),
  );
  expect(
    resolveLibraryFilterChipStyle(darkPalette, "aVenir", true).labelColor,
  ).toBe(darkPalette.bg);
});