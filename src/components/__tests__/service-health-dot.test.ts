import React from "react";
import { render, screen } from "@testing-library/react-native";

import { ServiceHealthDot } from "@/components/ServiceHealthDot";
import { ThemeProvider } from "@/lib/theme/ThemeProvider";
import { UiSizeProvider } from "@/lib/UiSizeProvider";

// The real ArrServiceLogo requires SVG assets at module scope; jest has no
// SVG transformer, so the logo branch is mocked out of the render tree.
jest.mock("@/components/ArrServiceLogo", () => ({
  ArrServiceLogo: () => null,
}));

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

const health = (online: boolean) => ({
  message: undefined,
  online,
  service: "radarr" as const,
  version: undefined,
});

describe("ServiceHealthDot", () => {
  it("shows the online status with a Radarr accessibility label", async () => {
    await renderWithProviders(
      React.createElement(ServiceHealthDot, { health: health(true) }),
    );
    expect(screen.getByText("En ligne")).toBeDefined();
    expect(screen.getByText("Radarr")).toBeDefined();
    expect(screen.getByLabelText("Radarr En ligne")).toBeDefined();
  });

  it("shows the offline status", async () => {
    await renderWithProviders(
      React.createElement(ServiceHealthDot, { health: health(false) }),
    );
    expect(screen.getByText("Hors ligne")).toBeDefined();
    expect(screen.getByLabelText("Radarr Hors ligne")).toBeDefined();
  });

  it("hides labels when showLabel is false", async () => {
    await renderWithProviders(
      React.createElement(ServiceHealthDot, {
        health: health(true),
        showLabel: false,
      }),
    );
    expect(screen.queryByText("En ligne")).toBeNull();
    expect(screen.getByLabelText("Radarr En ligne")).toBeDefined();
  });
});