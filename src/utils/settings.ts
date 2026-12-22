/** Player preferences, remembered on this device when the browser allows it. */
export type SettingName = 'sound' | 'shake' | 'numbers';

const KEY = 'project-horde-settings';

export const settings: Record<SettingName, boolean> = { sound: true, shake: true, numbers: true };

try {
  const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Record<SettingName, unknown>> | null;
  for (const name of Object.keys(settings) as SettingName[]) {
    if (typeof saved?.[name] === 'boolean') settings[name] = saved[name] as boolean;
  }
} catch {
  // Storage blocked or damaged: keep the defaults.
}

export function toggleSetting(name: SettingName): void {
  settings[name] = !settings[name];
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // The choice still applies until the page closes.
  }
}
