import AsyncStorage from "@react-native-async-storage/async-storage";

import { OUTBOX_STORAGE_KEY } from "../constants";
import type { ArrOutboxItem } from "./types";

type Listener = () => void;

let snapshot: readonly ArrOutboxItem[] = [];
let corrupt = false;
const listeners = new Set<Listener>();

const notifyListeners = (): void => {
  for (const listener of listeners) {
    listener();
  }
};

const setSnapshot = (items: readonly ArrOutboxItem[]): void => {
  snapshot = items;
  notifyListeners();
};

const isArrOutboxItemArray = (value: unknown): value is ArrOutboxItem[] =>
  Array.isArray(value);

export class CorruptOutboxError extends Error {
  constructor() {
    super("Arr outbox storage is corrupt.");
    this.name = "CorruptOutboxError";
  }
}

export const getOutboxSnapshot = (): readonly ArrOutboxItem[] => snapshot;

export const getOutboxCorrupt = (): boolean => corrupt;

const setCorrupt = (next: boolean): void => {
  if (corrupt === next) {
    return;
  }
  corrupt = next;
  notifyListeners();
};

export const subscribeOutbox = (listener: Listener): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/**
 * Loads the durable mutation outbox from AsyncStorage.
 * Throws when stored JSON is corrupt so a later save cannot wipe pending writes.
 */
export const loadOutbox = async (): Promise<readonly ArrOutboxItem[]> => {
  const raw = await AsyncStorage.getItem(OUTBOX_STORAGE_KEY);
  if (raw === null) {
    setCorrupt(false);
    setSnapshot([]);
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isArrOutboxItemArray(parsed)) {
      throw new CorruptOutboxError();
    }
    setCorrupt(false);
    setSnapshot(parsed);
    return parsed;
  } catch (error) {
    setCorrupt(true);
    if (error instanceof CorruptOutboxError) {
      throw error;
    }
    throw new CorruptOutboxError();
  }
};

/**
 * Persists the mutation outbox to AsyncStorage as JSON.
 */
export const saveOutbox = async (
  items: readonly ArrOutboxItem[],
): Promise<void> => {
  await AsyncStorage.setItem(OUTBOX_STORAGE_KEY, JSON.stringify(items));
  setCorrupt(false);
  setSnapshot(items);
};

/** Test helper — clears the in-memory outbox snapshot and listeners. */
export const resetOutboxSnapshotForTests = (): void => {
  snapshot = [];
  corrupt = false;
  listeners.clear();
};
