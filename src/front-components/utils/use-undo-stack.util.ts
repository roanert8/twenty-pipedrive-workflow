import { useEffect, useRef, useState } from 'react';

export type UndoEntry = { id: number; label: string; onUndo: () => Promise<void> };

const UNDO_MS = 8_000;

// Elke actie krijgt een eigen regel en timer, zodat een tweede actie de eerste niet wegdrukt.
export const useUndoStack = () => {
  const [entries, setEntries] = useState<UndoEntry[]>([]);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());
  const nextId = useRef(0);

  useEffect(() => {
    const active = timers.current;
    return () => {
      active.forEach((timer) => clearTimeout(timer));
      active.clear();
    };
  }, []);

  const remove = (id: number) => {
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
    setEntries((current) => current.filter((entry) => entry.id !== id));
  };

  const push = (label: string, onUndo: () => Promise<void>) => {
    nextId.current += 1;
    const id = nextId.current;
    setEntries((current) => [...current, { id, label, onUndo }]);
    timers.current.set(
      id,
      setTimeout(() => remove(id), UNDO_MS),
    );
  };

  const undo = async (entry: UndoEntry) => {
    remove(entry.id);
    await entry.onUndo();
  };

  return { entries, push, undo };
};
