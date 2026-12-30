import { createContext, useContext, useState, type PropsWithChildren } from 'react';
import { vehicle } from './vehicle';

const defaults = {
  vehicle,
  detection: true,
  start: true,
  stop: true,
  background: false,
  minutes: 10,
  voice: true,
  speed: 1,
  trip: true,
  reroute: true,
  speeding: true,
  unfamiliar: true,
  backup: false,
};

type Settings = typeof defaults;
function usePreferences() {
  const [settings, setSettings] = useState(defaults);
  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings(current => ({ ...current, [key]: value }));
  }
  return { settings, update };
}

const Context = createContext<ReturnType<typeof usePreferences> | null>(null);
export function SettingsProvider({ children }: PropsWithChildren) {
  return <Context.Provider value={usePreferences()}>{children}</Context.Provider>;
}

export function useSettings() {
  const context = useContext(Context);
  if (!context) throw new Error('SettingsProvider is required');
  return context;
}

export const themes = [
  ['light', 'โหมดสว่าง', 'สว่าง', '☀'],
  ['dark', 'โหมดมืด', 'มืด', '☾'],
  ['system', 'ตามระบบ', 'ตามระบบ', 'layers'],
] as const;
