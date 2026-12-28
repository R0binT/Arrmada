import { router } from "expo-router";
import { openSettingsHub, openSettingsServices } from "@/features/settings/open-settings";

// Leaf mock so the module resolves in the jest environment without a real
// navigation container; the real router is never invoked (jest.mock is
// hoisted above the imports by babel).
jest.mock("expo-router", () => ({
  router: {
    navigate: jest.fn(),
    dismissTo: jest.fn(),
    push: jest.fn(),
  },
}));

describe("openSettingsServices", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("navigates to the services screen", () => {
    openSettingsServices();
    expect(router.navigate).toHaveBeenCalledWith("/(tabs)/settings/services");
  });

  it("never uses dismissTo, which the tab router silently drops", () => {
    // dismissTo dispatches POP_TO; the tab router has no POP_TO handler, so
    // the action was a no-op on every non-settings tab (the settings banner
    // bug). navigate resolves to NAVIGATE, which the tab router handles.
    openSettingsServices();
    expect(router.dismissTo).not.toHaveBeenCalled();
  });
});

describe("openSettingsHub", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("navigates to the settings hub", () => {
    openSettingsHub();
    expect(router.navigate).toHaveBeenCalledWith("/(tabs)/settings");
  });

  it("never uses dismissTo, which the tab router silently drops", () => {
    openSettingsHub();
    expect(router.dismissTo).not.toHaveBeenCalled();
  });
});