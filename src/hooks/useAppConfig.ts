import { useState, useEffect, useCallback, useRef } from 'react';
import { AppConfig } from '../types';
import { loadConfig, saveConfig, subscribeConfig, isSameValue } from '../storage';
import { DEFAULT_CONFIG } from '../utils/defaults';

export const useAppConfig = () => {
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState<boolean>(true);

  const configRef = useRef(config);
  configRef.current = config;
  const isDirtyRef = useRef(false);

  useEffect(() => {
    let isMounted = true;

    loadConfig().then((loaded) => {
      if (isMounted) {
        setConfig(loaded);
        setLoading(false);
      }
    });

    const unsubscribe = subscribeConfig((externalConfig) => {
      if (!isMounted) return;
      if (isSameValue(externalConfig, configRef.current)) return;
      setConfig(externalConfig);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  // Persistence happens here (an effect), never inside the state updater.
  useEffect(() => {
    if (loading || !isDirtyRef.current) return;
    saveConfig(config);
  }, [config, loading]);

  const updateConfig = useCallback(
    (updater: Partial<AppConfig> | ((prev: AppConfig) => AppConfig)) => {
      isDirtyRef.current = true;
      setConfig((prev) => (typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }));
    },
    []
  );

  return { config, updateConfig, loading };
};
