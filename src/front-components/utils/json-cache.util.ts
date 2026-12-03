const PREFIX = 'pipedrive-laag:cache:';

// Laatste stand per sleutel in localStorage, om direct iets te tonen terwijl vers geladen wordt.
// localStorage kan in de sandbox ontbreken; dan is de cache leeg en gaat alles gewoon via het netwerk.
export const jsonCache = {
  read: <T>(key: string): T | null => {
    try {
      const raw = globalThis.localStorage?.getItem(PREFIX + key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },
  write: (key: string, value: unknown): void => {
    try {
      globalThis.localStorage?.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      // Vol of niet beschikbaar: dan zonder cache.
    }
  },
};
