import React from "react";
import { render, screen } from "@testing-library/react-native";

import { StatusChip, resolveStatusChipTone } from "@/components/StatusChip";
import { ThemeProvider } from "@/lib/theme/ThemeProvider";
import { UiSizeProvider } from "@/lib/UiSizeProvider";

// RTL v14's render is async (React 19 act); screen binds only after it resolves.
const renderWithProviders = async (element: React.ReactElement) =>
  render(
    React.createElement(
      ThemeProvider,
      null,
      React.createElement(UiSizeProvider, null, element),
    ),
  );

describe("resolveStatusChipTone", () => {
  it("maps every queue status to a semantic tone", () => {
    expect(resolveStatusChipTone("downloading")).toBe("accent");
    expect(resolveStatusChipTone("completed")).toBe("success");
    expect(resolveStatusChipTone("failed")).toBe("danger");
    expect(resolveStatusChipTone("stalled")).toBe("warning");
    expect(resolveStatusChipTone("queued")).toBe("neutral");
    expect(resolveStatusChipTone("paused")).toBe("neutral");
    expect(resolveStatusChipTone("unknown")).toBe("neutral");
  });
});

describe("StatusChip", () => {
  it("shows the French status label and its accessibility announcement", async () => {
    await renderWithProviders(React.createElement(StatusChip, { status: "downloading" }));
    expect(screen.getByText("En cours")).toBeDefined();
    expect(screen.getByLabelText("Statut : En cours")).toBeDefined();
  });

  it("renders a failed chip with the danger label", async () => {
    await renderWithProviders(React.createElement(StatusChip, { status: "failed" }));
    expect(screen.getByText("Échec")).toBeDefined();
  });

  it("renders an unknown status chip", async () => {
    await renderWithProviders(React.createElement(StatusChip, { status: "unknown" }));
    expect(screen.getByText("Inconnu")).toBeDefined();
  });
});