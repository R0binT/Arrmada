import { useColorScheme } from "react-native";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { darkPalette, lightPalette, type Palette } from "@/lib/theme/palettes";
import {
  DEFAULT_THEME_MODE,
  loadThemeMode,
  saveThemeMode,
  type ThemeMode,
} from "@/lib/theme/theme-mode";

type ResolvedThemeMode = "dark" | "light";

type ThemeContextValue = {
  readonly mode: ThemeMode;
  readonly resolvedMode: ResolvedThemeMode;
  readonly colors: Palette;
  readonly isReady: boolean;
  readonly setMode: (mode: ThemeMode) => Promise<void>;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

type ThemeProviderProps = {
  readonly children: ReactNode;
};

export const ThemeProvider = ({ children }: ThemeProviderProps) => {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>(DEFAULT_THEME_MODE);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void loadThemeMode().then((stored) => {
      if (cancelled) {
        return;
      }
      setModeState(stored);
      setIsReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const resolvedMode: ResolvedThemeMode =
    mode === "system" ? (systemScheme === "light" ? "light" : "dark") : mode;

  const colors = resolvedMode === "light" ? lightPalette : darkPalette;

  const setMode = useCallback(async (next: ThemeMode) => {
    setModeState(next);
    await saveThemeMode(next);
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      resolvedMode,
      colors,
      isReady,
      setMode,
    }),
    [mode, resolvedMode, colors, isReady, setMode],
  );

  return (
    <ThemeContext.Provider value={value}>
      {/* Render immediately with the default theme; the stored preference
          is applied once loaded so the first paint is never blank. */}
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextValue => {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return value;
};