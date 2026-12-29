import React from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { ErrorBanner } from "@/components/ErrorBanner";
import { ThemeProvider } from "@/lib/theme/ThemeProvider";
import { UiSizeProvider } from "@/lib/UiSizeProvider";

jest.mock("@/ui/motion/use-reduce-motion", () => ({
  useReduceMotion: () => false,
}));

// RTL v14's render and fireEvent are async (React 19 act).
const renderWithProviders = async (element: React.ReactElement) =>
  render(
    React.createElement(
      ThemeProvider,
      null,
      React.createElement(UiSizeProvider, null, element),
    ),
  );

describe("ErrorBanner", () => {
  it("announces as an alert and exposes retry + settings actions", async () => {
    const onRetry = jest.fn();
    const onSettings = jest.fn();
    await renderWithProviders(
      React.createElement(ErrorBanner, {
        message: "Le serveur est injoignable.",
        onRetry,
        onSettings,
      }),
    );
    expect(screen.getByRole("alert")).toBeDefined();
    expect(screen.getByText("Le serveur est injoignable.")).toBeDefined();
    expect(screen.getByText("Réessayer")).toBeDefined();
    expect(screen.getByText("Réglages")).toBeDefined();
    await fireEvent.press(screen.getByLabelText("Réessayer"));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("renders message only when no actions are provided", async () => {
    await renderWithProviders(
      React.createElement(ErrorBanner, { message: "Le cache est expiré." }),
    );
    expect(screen.getByText("Le cache est expiré.")).toBeDefined();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("supports an explicit tone override", async () => {
    await renderWithProviders(
      React.createElement(ErrorBanner, {
        message: "Mode hors ligne : cache uniquement.",
        tone: "info",
      }),
    );
    expect(screen.getByText("Mode hors ligne : cache uniquement.")).toBeDefined();
  });

  it("fires onSettings when the settings action is pressed", async () => {
    const onSettings = jest.fn();
    await renderWithProviders(
      React.createElement(ErrorBanner, {
        message: "Erreur de configuration.",
        onRetry: jest.fn(),
        onSettings,
      }),
    );
    await fireEvent.press(screen.getByLabelText("Ouvrir les réglages"));
    expect(onSettings).toHaveBeenCalledTimes(1);
  });
});