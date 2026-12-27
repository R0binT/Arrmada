import type { OpenExternalUrlDeps } from "@/lib/open-external-url";
import { openExternalUrl } from "@/lib/open-external-url";

// Leaf mock so the helper's module import resolves in the jest environment;
// the real browser is never invoked because every test injects deps.
jest.mock("expo-web-browser", () => ({
  openBrowserAsync: jest.fn(),
}));

const URL = "https://github.com/R0binT/Arrmada";
const TITLE = "About";

/** All four capabilities as spies so each branch stays observable. */
const makeDeps = (): OpenExternalUrlDeps => ({
  canOpenURL: jest.fn().mockResolvedValue(true),
  openURL: jest.fn().mockResolvedValue(undefined),
  openBrowserAsync: jest.fn().mockResolvedValue(undefined),
  alertFailure: jest.fn(),
});

const spy = (deps: OpenExternalUrlDeps, key: keyof OpenExternalUrlDeps) =>
  jest.mocked(deps[key]);

describe("openExternalUrl", () => {
  it("opens through the linker when it can, and stops there", async () => {
    const deps = makeDeps();
    await openExternalUrl(URL, TITLE, deps);
    expect(spy(deps, "canOpenURL")).toHaveBeenCalledWith(URL);
    expect(spy(deps, "openURL")).toHaveBeenCalledWith(URL);
    expect(spy(deps, "openBrowserAsync")).not.toHaveBeenCalled();
    expect(spy(deps, "alertFailure")).not.toHaveBeenCalled();
  });

  it("falls back to the in-app browser when the linker cannot open", async () => {
    const deps = { ...makeDeps(), canOpenURL: jest.fn().mockResolvedValue(false) };
    await openExternalUrl(URL, TITLE, deps);
    expect(spy(deps, "openURL")).not.toHaveBeenCalled();
    expect(spy(deps, "openBrowserAsync")).toHaveBeenCalledWith(URL);
    expect(spy(deps, "alertFailure")).not.toHaveBeenCalled();
  });

  it("falls back to the in-app browser when the linker throws", async () => {
    const deps = {
      ...makeDeps(),
      canOpenURL: jest.fn().mockRejectedValue(new Error("linker unavailable")),
    };
    await openExternalUrl(URL, TITLE, deps);
    expect(spy(deps, "openURL")).not.toHaveBeenCalled();
    expect(spy(deps, "openBrowserAsync")).toHaveBeenCalledWith(URL);
    expect(spy(deps, "alertFailure")).not.toHaveBeenCalled();
  });

  it("surfaces the address in an alert when the browser also fails", async () => {
    const deps = {
      ...makeDeps(),
      canOpenURL: jest.fn().mockResolvedValue(false),
      openBrowserAsync: jest.fn().mockRejectedValue(new Error("no browser")),
    };
    await openExternalUrl(URL, TITLE, deps);
    expect(spy(deps, "openURL")).not.toHaveBeenCalled();
    expect(spy(deps, "alertFailure")).toHaveBeenCalledWith(TITLE, URL);
  });
});