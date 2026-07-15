import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_SETTINGS, getSettings, subscribeSettings, updateSettings, type Settings } from '@/lib/settings';

export function useSettings() {
  const [settings, setSettingsState] = useState<Settings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    setSettingsState(await getSettings());
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchSettings();
    return subscribeSettings(fetchSettings);
  }, [fetchSettings]);

  const setSettings = useCallback(async (patch: Partial<Settings>) => {
    setSettingsState((prev) => ({ ...prev, ...patch }));
    await updateSettings(patch);
  }, []);

  return { settings, loading, setSettings };
}
