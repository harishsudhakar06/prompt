export interface UserSession {
  id: string;
  name: string;
  email?: string;
  isGuest: boolean;
  signedInAt: string;
}

const AUTH_STORAGE_KEY = "event-manager-ai.user-session.v1";
export const AUTH_CHANGE_EVENT = "event-manager-ai:auth-changed";

export function validateLoginInput(name: string, email: string): {
  valid: boolean;
  error?: string;
} {
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();

  if (trimmedName.length < 2) {
    return { valid: false, error: "Please enter your name (at least 2 characters)." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return { valid: false, error: "Please enter a valid email address." };
  }
  return { valid: true };
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "G";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function loadUserSession(): UserSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserSession;
    if (!parsed || typeof parsed.name !== "string") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveUserSession(session: UserSession): UserSession {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
      window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
    }
  } catch {
    // Ignore storage quota / private-browsing errors cleanly
  }
  return session;
}

export function signInWithEmail(name: string, email: string): UserSession {
  return saveUserSession({
    id: `user-${Date.now()}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    isGuest: false,
    signedInAt: new Date().toISOString(),
  });
}

export function signInAsGuest(): UserSession {
  return saveUserSession({
    id: `guest-${Date.now()}`,
    name: "Guest Planner",
    isGuest: true,
    signedInAt: new Date().toISOString(),
  });
}

export function getSafeRedirectPath(nextParam: string | null): string {
  if (!nextParam) return "/";
  const trimmed = nextParam.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return "/";
  }
  return trimmed;
}

export function signOutUser(): void {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
    }
  } catch {
    // Ignore storage errors cleanly
  }
}
