import { darkPalette } from "@/lib/theme";
import {
  resolveButtonVariantStyle,
  resolveChipToneStyle,
  resolveIconButtonVariantStyle,
} from "@/ui/variant-styles";

describe("ui variant styles", () => {
  describe("resolveButtonVariantStyle", () => {
    it("maps primary to accent fill with bg label", () => {
      expect(resolveButtonVariantStyle("primary", darkPalette)).toEqual({
        backgroundColor: darkPalette.accent,
        borderColor: "transparent",
        borderWidth: 0,
        labelColor: darkPalette.bg,
      });
    });

    it("maps secondary to surface with border", () => {
      expect(resolveButtonVariantStyle("secondary", darkPalette)).toEqual({
        backgroundColor: darkPalette.surface,
        borderColor: darkPalette.borderMuted,
        borderWidth: 1,
        labelColor: darkPalette.text,
      });
    });

    it("maps ghost to muted text", () => {
      expect(resolveButtonVariantStyle("ghost", darkPalette)).toEqual({
        backgroundColor: "transparent",
        borderColor: "transparent",
        borderWidth: 0,
        labelColor: darkPalette.textMuted,
      });
    });

    it("maps ghostAccent to accent outline", () => {
      expect(resolveButtonVariantStyle("ghostAccent", darkPalette)).toEqual({
        backgroundColor: darkPalette.accentMuted,
        borderColor: darkPalette.accent,
        borderWidth: 1,
        labelColor: darkPalette.accent,
      });
    });

    it("maps danger to danger tint outline", () => {
      expect(resolveButtonVariantStyle("danger", darkPalette)).toEqual({
        backgroundColor: darkPalette.dangerMuted,
        borderColor: darkPalette.danger,
        borderWidth: 1,
        labelColor: darkPalette.danger,
      });
    });
  });

  describe("resolveChipToneStyle", () => {
    it("maps neutral to raised surface and muted text", () => {
      expect(resolveChipToneStyle("neutral", darkPalette)).toEqual({
        backgroundColor: darkPalette.surfaceRaised,
        borderColor: darkPalette.borderMuted,
        labelColor: darkPalette.textMuted,
      });
    });

    it("maps accent to soft tint with accent label", () => {
      expect(resolveChipToneStyle("accent", darkPalette)).toEqual({
        backgroundColor: darkPalette.accentMuted,
        borderColor: darkPalette.accent,
        labelColor: darkPalette.accent,
      });
    });

    it("maps success danger warning and info to soft tints", () => {
      expect(resolveChipToneStyle("success", darkPalette)).toEqual({
        backgroundColor: darkPalette.successMuted,
        borderColor: darkPalette.success,
        labelColor: darkPalette.success,
      });
      expect(resolveChipToneStyle("danger", darkPalette)).toEqual({
        backgroundColor: darkPalette.dangerMuted,
        borderColor: darkPalette.danger,
        labelColor: darkPalette.danger,
      });
      expect(resolveChipToneStyle("warning", darkPalette)).toEqual({
        backgroundColor: darkPalette.warningMuted,
        borderColor: darkPalette.warning,
        labelColor: darkPalette.warning,
      });
      expect(resolveChipToneStyle("info", darkPalette)).toEqual({
        backgroundColor: darkPalette.infoMuted,
        borderColor: darkPalette.info,
        labelColor: darkPalette.info,
      });
    });
  });

  describe("resolveIconButtonVariantStyle", () => {
    it("maps default accent and outline variants", () => {
      expect(resolveIconButtonVariantStyle("default", darkPalette)).toEqual({
        backgroundColor: darkPalette.surface,
        borderColor: "transparent",
        borderWidth: 0,
        iconColor: darkPalette.text,
      });
      expect(resolveIconButtonVariantStyle("accent", darkPalette)).toEqual({
        backgroundColor: darkPalette.accent,
        borderColor: "transparent",
        borderWidth: 0,
        iconColor: darkPalette.bg,
      });
      expect(resolveIconButtonVariantStyle("outline", darkPalette)).toEqual({
        backgroundColor: "transparent",
        borderColor: darkPalette.accent,
        borderWidth: 1.5,
        iconColor: darkPalette.accent,
      });
    });
  });
});