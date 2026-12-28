import {
  useCallback,
  useEffect,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";

import type { ArrService, ServiceHealth } from "@/arr-client";
import type { MessageKey } from "@/i18n";
import { isConfigComplete, type ArrConfig } from "@/lib/secure-config";

import type { ConnectionTestResult } from "./test-arr-connection";

export type SettingsRetryTarget =
  | "load"
  | "save"
  | ArrService
  | "all"
  | undefined;

export type ServiceHealthByService = {
  readonly radarr?: ServiceHealth;
  readonly sonarr?: ServiceHealth;
};

export type SettingsDataDeps = {
  readonly loadConfig: () => Promise<Partial<ArrConfig>>;
  readonly testConnections: (config: ArrConfig) => Promise<ConnectionTestResult>;
  readonly t: (key: MessageKey) => string;
};

export type UseSettingsDataResult = {
  readonly values: ArrConfig;
  readonly health: ServiceHealthByService;
  readonly testingService: ArrService | null;
  readonly isTestingAll: boolean;
  readonly isSaving: boolean;
  readonly bannerMessage: string | undefined;
  readonly isLoaded: boolean;
  readonly bannerRetry: SettingsRetryTarget;
  readonly setValues: Dispatch<SetStateAction<ArrConfig>>;
  readonly setHealth: Dispatch<SetStateAction<ServiceHealthByService>>;
  readonly setTestingService: Dispatch<SetStateAction<ArrService | null>>;
  readonly setIsSaving: Dispatch<SetStateAction<boolean>>;
  readonly setBannerMessage: Dispatch<SetStateAction<string | undefined>>;
  readonly setBannerRetry: Dispatch<SetStateAction<SettingsRetryTarget>>;
  readonly loadSettings: () => Promise<void>;
};

const EMPTY_CONFIG: ArrConfig = {
  radarrUrl: "",
  radarrApiKey: "",
  sonarrUrl: "",
  sonarrApiKey: "",
};

/**
 * Data layer of the Services settings screen: local config values, connection
 * health, and the load lifecycle. Remote dependencies are injected so the
 * load orchestration can be tested without a device or network.
 */
export const useSettingsData = ({
  loadConfig,
  testConnections,
  t,
}: SettingsDataDeps): UseSettingsDataResult => {
  const [values, setValues] = useState<ArrConfig>(EMPTY_CONFIG);
  const [health, setHealth] = useState<ServiceHealthByService>({});
  const [testingService, setTestingService] = useState<ArrService | null>(null);
  const [isTestingAll, setIsTestingAll] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<string | undefined>();
  const [isLoaded, setIsLoaded] = useState(false);
  const [bannerRetry, setBannerRetry] = useState<SettingsRetryTarget>();

  const loadSettings = useCallback(async () => {
    try {
      const stored = await loadConfig();
      if (isConfigComplete(stored)) {
        setValues(stored);
        // Health checks run in the background: a slow or unreachable ARR
        // server (60s HTTP timeout) must never hold the screen on "loading".
        setIsTestingAll(true);
        void testConnections(stored)
          .then(setHealth)
          .catch(() => undefined)
          .finally(() => setIsTestingAll(false));
      }
      setBannerMessage(undefined);
      setBannerRetry(undefined);
    } catch {
      setBannerRetry("load");
      setBannerMessage(t("settings.loadFailed"));
    } finally {
      setIsLoaded(true);
    }
  }, [loadConfig, testConnections, t]);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  return {
    values,
    health,
    testingService,
    isTestingAll,
    isSaving,
    bannerMessage,
    isLoaded,
    bannerRetry,
    setValues,
    setHealth,
    setTestingService,
    setIsSaving,
    setBannerMessage,
    setBannerRetry,
    loadSettings,
  };
};