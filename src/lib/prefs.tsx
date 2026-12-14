import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';

/** Aparência escolhida pelo usuário. "auto" segue o sistema (celular ou navegador). */
export type ThemeMode = 'auto' | 'light' | 'dark';

const KEY = 'metadesign.theme';

type Prefs = {
  themeMode: ThemeMode;
  /** tema efetivo, já resolvido contra o do sistema */
  dark: boolean;
  ready: boolean;
  setThemeMode: (m: ThemeMode) => void;
};

const PrefsContext = createContext<Prefs | null>(null);

export function usePrefs(): Prefs {
  const c = useContext(PrefsContext);
  if (!c) throw new Error('usePrefs precisa estar dentro de <PrefsProvider>');
  return c;
}

/** Guarda a preferência neste aparelho (AsyncStorage no Android, localStorage na web). */
export function PrefsProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [themeMode, setMode] = useState<ThemeMode>('auto');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => {
        if (v === 'light' || v === 'dark' || v === 'auto') setMode(v);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const value = useMemo<Prefs>(
    () => ({
      themeMode,
      dark: themeMode === 'auto' ? system === 'dark' : themeMode === 'dark',
      ready,
      setThemeMode: (m) => {
        setMode(m);
        AsyncStorage.setItem(KEY, m).catch(() => {});
      },
    }),
    [themeMode, system, ready],
  );

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}
