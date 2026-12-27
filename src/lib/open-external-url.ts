import * as WebBrowser from "expo-web-browser";
import { Alert, Linking } from "react-native";

/**
 * External capabilities the opener relies on. Injectable so tests can drive
 * each branch without loading native modules (same seam style as the
 * app-update download deps).
 */
export type OpenExternalUrlDeps = {
  readonly canOpenURL: (url: string) => Promise<boolean>;
  readonly openURL: (url: string) => Promise<void>;
  readonly openBrowserAsync: (url: string) => Promise<unknown>;
  readonly alertFailure: (title: string, message: string) => void;
};

const platformDeps: OpenExternalUrlDeps = {
  canOpenURL: (url) => Linking.canOpenURL(url),
  openURL: (url) => Linking.openURL(url),
  openBrowserAsync: (url) => WebBrowser.openBrowserAsync(url),
  alertFailure: (title, message) => Alert.alert(title, message),
};

/**
 * Opens `url` through the platform linker, falling back to the in-app browser
 * when the linker cannot or throws. If both fail, surfaces the address in an
 * alert so the user can still copy it. `fallbackTitle` labels that alert.
 */
export const openExternalUrl = async (
  url: string,
  fallbackTitle: string,
  deps: OpenExternalUrlDeps = platformDeps,
): Promise<void> => {
  try {
    if (await deps.canOpenURL(url)) {
      await deps.openURL(url);
      return;
    }
  } catch {
    // Linker unavailable or errored; fall through to the in-app browser.
  }
  try {
    await deps.openBrowserAsync(url);
  } catch {
    deps.alertFailure(fallbackTitle, url);
  }
};