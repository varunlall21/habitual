import { AppState } from '../types';

const STORAGE_KEY = 'habit-tracker-state';

const DEFAULT_STATE: AppState = {
  habits: [],
  completions: {},
  restDays: {},
};

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      habits: parsed.habits || [],
      completions: parsed.completions || {},
      restDays: parsed.restDays || {},
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage full or unavailable
  }
}
