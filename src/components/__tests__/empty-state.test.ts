import React from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { EmptyState } from "@/components/EmptyState";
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

describe("EmptyState", () => {
  it("renders title, hint, and a working action button", async () => {
    const onAction = jest.fn();
    await renderWithProviders(
      React.createElement(EmptyState, {
        actionLabel: "Relancer la recherche",
        message: "Aucun film ne correspond à cette recherche.",
        onAction,
        title: "Aucun résultat",
      }),
    );
    expect(screen.getByText("Aucun résultat")).toBeDefined();
    expect(
      screen.getByText("Aucun film ne correspond à cette recherche."),
    ).toBeDefined();
    await fireEvent.press(screen.getByRole("button"));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("renders without an action button when none is provided", async () => {
    await renderWithProviders(
      React.createElement(EmptyState, { title: "Bibliothèque vide" }),
    );
    expect(screen.getByText("Bibliothèque vide")).toBeDefined();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("renders tone variants without crashing", async () => {
    await renderWithProviders(
      React.createElement(EmptyState, {
        iconName: "wifi-outline",
        message: "Le serveur est injoignable.",
        title: "Connexion impossible",
        tone: "danger",
      }),
    );
    expect(screen.getByText("Connexion impossible")).toBeDefined();
  });
});