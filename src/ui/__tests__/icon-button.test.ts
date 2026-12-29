import React from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { ThemeProvider } from "@/lib/theme/ThemeProvider";
import { UiSizeProvider } from "@/lib/UiSizeProvider";
import { IconButton } from "@/ui/IconButton";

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

describe("IconButton", () => {
  it("fires onPress when pressed", async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      React.createElement(IconButton, {
        accessibilityLabel: "Refresh",
        icon: "↻",
        onPress,
      }),
    );
    await fireEvent.press(screen.getByRole("button"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("does not fire onPress when disabled", async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      React.createElement(IconButton, {
        accessibilityLabel: "Refresh",
        disabled: true,
        icon: "↻",
        onPress,
      }),
    );
    await fireEvent.press(screen.getByRole("button"));
    expect(onPress).not.toHaveBeenCalled();
  });

  it("falls back to the raw glyph when it has no Ionicons mapping", async () => {
    await renderWithProviders(
      React.createElement(IconButton, {
        accessibilityLabel: "Star",
        icon: "★",
        onPress: jest.fn(),
      }),
    );
    expect(screen.getByText("★")).toBeDefined();
  });

  it("renders with an explicit iconName and compact size", async () => {
    await renderWithProviders(
      React.createElement(IconButton, {
        accessibilityLabel: "Play",
        icon: "↻",
        iconName: "play",
        onPress: jest.fn(),
        size: "compact",
        variant: "outline",
      }),
    );
    expect(screen.getByRole("button")).toBeDefined();
  });
});