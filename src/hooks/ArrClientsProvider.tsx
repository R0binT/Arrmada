import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  createRadarrClient,
  createSonarrClient,
  type RadarrClient,
  type SonarrClient,
} from "@/arr-client";
import {
  isConfigComplete,
  loadArrConfig,
  type ArrConfig,
} from "@/lib/secure-config";

export type UseArrClientsResult = {
  radarr?: RadarrClient;
  sonarr?: SonarrClient;
  config?: ArrConfig;
  refreshConfig: () => Promise<void>;
};

const ArrClientsContext = createContext<UseArrClientsResult | null>(null);

type ArrClientsProviderProps = {
  readonly children: ReactNode;
};

export const ArrClientsProvider = ({
  children,
}: ArrClientsProviderProps) => {
  const [config, setConfig] = useState<ArrConfig | undefined>();

  const refreshConfig = useCallback(async () => {
    const loaded = await loadArrConfig();
    setConfig(isConfigComplete(loaded) ? loaded : undefined);
  }, []);

  useEffect(() => {
    void refreshConfig().catch(() => {
      setConfig(undefined);
    });
  }, [refreshConfig]);

  const radarr = useMemo(
    () =>
      config
        ? createRadarrClient(config.radarrUrl, config.radarrApiKey)
        : undefined,
    [config],
  );

  const sonarr = useMemo(
    () =>
      config
        ? createSonarrClient(config.sonarrUrl, config.sonarrApiKey)
        : undefined,
    [config],
  );

  const value = useMemo(
    (): UseArrClientsResult => ({
      radarr,
      sonarr,
      config,
      refreshConfig,
    }),
    [config, radarr, refreshConfig, sonarr],
  );

  return (
    <ArrClientsContext.Provider value={value}>
      {children}
    </ArrClientsContext.Provider>
  );
};

export const useArrClients = (): UseArrClientsResult => {
  const value = useContext(ArrClientsContext);
  if (value === null) {
    throw new Error("useArrClients must be used within ArrClientsProvider");
  }
  return value;
};
