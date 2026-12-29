import React from "react";
import { render, screen } from "@testing-library/react-native";

import { ProgressBar, resolveProgressToneColor } from "@/components/ProgressBar";
import { darkPalette } from "@/lib/theme/palettes";
import { ThemeProvider } from "@/lib/theme/ThemeProvider";
import { UiSizeProvider } from "@/lib/UiSizeProvider";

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

describe("resolveProgressToneColor", () => {
  it("maps tones to palette colors", () => {
    expect(resolveProgressToneColor("accent", darkPalette)).toBe(darkPalette.accent);
    expect(resolveProgressToneColor("success", darkPalette)).toBe(
      darkPalette.success,
    );
    expect(resolveProgressToneColor("danger", darkPalette)).toBe(darkPalette.danger);
    expect(resolveProgressToneColor("warning", darkPalette)).toBe(
      darkPalette.warning,
    );
    expect(resolveProgressToneColor("info", darkPalette)).toBe(darkPalette.info);
    expect(resolveProgressToneColor("muted", darkPalette)).toBe(
      darkPalette.textMuted,
    );
  });
});

describe("ProgressBar", () => {
  it("exposes progressbar semantics to accessibility", async () => {
    await renderWithProviders(React.createElement(ProgressBar, { progress: 0.5 }));
    const bar = screen.getByRole("progressbar");
    expect(bar.props.accessibilityValue).toEqual({ min: 0, max: 100, now: 50 });
  });

  it("clamps out-of-range progress", async () => {
    await renderWithProviders(React.createElement(ProgressBar, { progress: 1.5 }));
    const bar = screen.getByRole("progressbar");
    expect(bar.props.accessibilityValue).toEqual({ min: 0, max: 100, now: 100 });
  });

  it("renders with a semantic tone override", async () => {
    await renderWithProviders(
      React.createElement(ProgressBar, { progress: 0.2, tone: "danger" }),
    );
    expect(screen.getByRole("progressbar")).toBeDefined();
  });
});