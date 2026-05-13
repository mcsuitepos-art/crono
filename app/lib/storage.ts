import type { PAESTimerPersistedState } from "./types";

const STORAGE_KEY = "paes-timer-state-v1";

export function loadPersistedState(): PAESTimerPersistedState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PAESTimerPersistedState) : null;
  } catch (error) {
    console.warn("Error reading PAES timer storage", error);
    return null;
  }
}

export function savePersistedState(state: PAESTimerPersistedState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("Error saving PAES timer storage", error);
  }
}
