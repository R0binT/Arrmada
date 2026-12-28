import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  DEFAULT_THEME_MODE,
  isThemeMode,
  loadThemeMode,
  saveThemeMode,
  THEME_MODE_IDS,
} from "@/lib/theme/theme-mode";

describe("theme-mode", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it("offers system, dark and light with system as the default", () => {
    expect(THEME_MODE_IDS).toEqual(["system", "dark", "light"]);
    expect(DEFAULT_THEME_MODE).toBe("system");
  });

  it("accepts only the known modes", () => {
    expect(isThemeMode("system")).toBe(true);
    expect(isThemeMode("dark")).toBe(true);
    expect(isThemeMode("light")).toBe(true);
    expect(isThemeMode("amber")).toBe(false);
    expect(isThemeMode(null)).toBe(false);
    expect(isThemeMode(undefined)).toBe(false);
  });

  it("defaults to system, persists a choice and falls back on invalid values", async () => {
    expect(await loadThemeMode()).toBe("system");
    await saveThemeMode("light");
    expect(await loadThemeMode()).toBe("light");
    await saveThemeMode("dark");
    expect(await loadThemeMode()).toBe("dark");
    await AsyncStorage.setItem("arr.themeMode", "nope");
    expect(await loadThemeMode()).toBe("system");
  });
});