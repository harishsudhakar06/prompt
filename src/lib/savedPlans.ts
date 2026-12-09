import { ExecutionMode, OrchestratorResult } from "./schemas";

export interface SavedEventPlan {
  id: string;
  createdAt: string;
  eventType: string;
  location: string;
  date: string;
  budget: number;
  guests: number;
  preferences: string[];
  mode?: ExecutionMode;
  result: OrchestratorResult;
}

const STORAGE_KEY = "event-manager-ai.saved-plans.v1";

export function loadSavedPlans(): SavedEventPlan[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as SavedEventPlan[];
  } catch {
    return [];
  }
}

export function saveEventPlan(entry: SavedEventPlan): SavedEventPlan[] {
  const existing = loadSavedPlans().filter((p) => p.id !== entry.id);
  const updated = [entry, ...existing].slice(0, 25);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota or private-browsing errors cleanly
  }
  return updated;
}

export function deleteSavedPlan(id: string): SavedEventPlan[] {
  const updated = loadSavedPlans().filter((p) => p.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors cleanly
  }
  return updated;
}
