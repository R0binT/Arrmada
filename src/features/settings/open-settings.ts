import { router } from "expo-router";

/**
 * Open the Settings hub from any tab.
 *
 * Use navigate rather than dismissTo: dismissTo dispatches POP_TO, which the
 * tab router does not handle, making it a silent no-op outside the settings
 * stack. navigate resolves to NAVIGATE, which switches tabs and forwards the
 * nested screen via route params.
 */
export const openSettingsHub = (): void => {
  router.navigate("/(tabs)/settings");
};

/** Open Services for connection / credential fixes. */
export const openSettingsServices = (): void => {
  router.navigate("/(tabs)/settings/services");
};
