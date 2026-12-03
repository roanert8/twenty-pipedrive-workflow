import { useCallback, useState } from 'react';

import { parseSectionState } from 'src/utils/parse-section-state.util';

const PREFIX = 'pipedrive-laag:secties:';

// localStorage kan in de sandbox van een front-component ontbreken; dan geldt de stand alleen voor deze sessie.
const read = (storageKey: string) => {
  try {
    return parseSectionState(globalThis.localStorage?.getItem(PREFIX + storageKey));
  } catch {
    return {};
  }
};

const write = (storageKey: string, state: Record<string, boolean>) => {
  try {
    globalThis.localStorage?.setItem(PREFIX + storageKey, JSON.stringify(state));
  } catch {
    // Niet opslaan is geen fout: de stand blijft dan alleen in dit scherm.
  }
};

// Open/dicht per sectie, standaard open behalve closedByDefault, onthouden per browser.
export const useSectionState = (storageKey: string, closedByDefault: readonly string[] = []) => {
  const [state, setState] = useState<Record<string, boolean>>(() => read(storageKey));

  const isOpen = useCallback(
    (key: string) => state[key] ?? !closedByDefault.includes(key),
    [state, closedByDefault],
  );

  const toggle = useCallback(
    (key: string) =>
      setState((current) => {
        const next = { ...current, [key]: !(current[key] ?? !closedByDefault.includes(key)) };
        write(storageKey, next);
        return next;
      }),
    [storageKey, closedByDefault],
  );

  return { isOpen, toggle };
};
