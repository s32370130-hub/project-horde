import { persist, save, type SettingName } from '../managers/saveManager';

export type { SettingName };

/** Player preferences, kept inside the save file. */
export const settings: Record<SettingName, boolean> = new Proxy({} as Record<SettingName, boolean>, {
  get: (_, name: SettingName) => save.settings[name],
});

export function toggleSetting(name: SettingName): void {
  save.settings[name] = !save.settings[name];
  persist();
}
