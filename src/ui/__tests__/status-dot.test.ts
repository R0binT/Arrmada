import React from "react";
import { render } from "@testing-library/react-native";

import { darkPalette } from "@/lib/theme/palettes";
import { ThemeProvider } from "@/lib/theme/ThemeProvider";
import { UiSizeProvider } from "@/lib/UiSizeProvider";
import { resolveStatusDotToneColor, StatusDot } from "@/ui/StatusDot";

jest.mock("@/ui/motion/use-reduce-motion", () => ({
  useReduceMotion: () => false,
}));

// RTL v14's render is async (React 19 act); screen binds only after it resolves.
const renderWithProviders = async (element: React.ReactElement) =>
  render(
    React.createElement(
      ThemeProvider,
      null,
      React.createElement(UiSizeProvider, null, element),
    ),
  );

describe("resolveStatusDotToneColor", () => {
  it("maps neutral to faint text color", () => {
    expect(resolveStatusDotToneColor("neutral", darkPalette)).toBe(
      darkPalette.textFaint,
    );
  });

  it("maps muted to muted text color", () => {
    expect(resolveStatusDotToneColor("muted", darkPalette)).toBe(
      darkPalette.textMuted,
    );
  });

  it("maps semantic tones to their palette colors", () => {
    expect(resolveStatusDotToneColor("accent", darkPalette)).toBe(
      darkPalette.accent,
    );
    expect(resolveStatusDotToneColor("success", darkPalette)).toBe(
      darkPalette.success,
    );
    expect(resolveStatusDotToneColor("danger", darkPalette)).toBe(
      darkPalette.danger,
    );
    expect(resolveStatusDotToneColor("warning", darkPalette)).toBe(
      darkPalette.warning,
    );
    expect(resolveStatusDotToneColor("info", darkPalette)).toBe(darkPalette.info);
  });
});

describe("StatusDot", () => {
  it("renders with a semantic tone and pulse enabled", async () => {
    const { toJSON } = await renderWithProviders(
      React.createElement(StatusDot, { pulse: true, tone: "success" }),
    );
    expect(toJSON()).not.toBeNull();
  });

  it("renders without pulse for static contexts", async () => {
    const { toJSON } = await renderWithProviders(
      React.createElement(StatusDot, { pulse: false, tone: "muted" }),
    );
    expect(toJSON()).not.toBeNull();
  });
});