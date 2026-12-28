import AsyncStorage from "@react-native-async-storage/async-storage";

export type ThemeMode = "system" | "dark" | "light";

export const THEME_MODE_IDS = ["system", "dark", "light"] as const;

export const DEFAULT_THEME_MODE: ThemeMode = "system";

const STORAGE_KEY = "arr.themeMode";

export const isThemeMode = (value: unknown): value is ThemeMode =>
  value === "system" || value === "dark" || value === "light";

export const loadThemeMode = async (): Promise<ThemeMode> => {
  const value = await AsyncStorage.getItem(STORAGE_KEY);
  if (isThemeMode(value)) {
    return value;
  }
  return DEFAULT_THEME_MODE;
};

export const saveThemeMode = async (mode: ThemeMode): Promise<void> => {
  await AsyncStorage.setItem(STORAGE_KEY, mode);
};