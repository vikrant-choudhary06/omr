const STORAGE_KEY = "omr_pro_data";

export function loadAttempts() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveAttempt(attempt) {
  if (typeof window === "undefined") return;
  try {
    const attempts = loadAttempts();
    const entry = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      timestamp: new Date().toISOString(),
      ...attempt,
    };
    attempts.unshift(entry);
    // Keep only last 50 attempts
    if (attempts.length > 50) attempts.length = 50;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(attempts));
    return entry;
  } catch {
    return null;
  }
}

export function deleteAttempt(id) {
  if (typeof window === "undefined") return;
  try {
    const attempts = loadAttempts().filter((a) => a.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(attempts));
  } catch {
    // ignore
  }
}

export function clearAllAttempts() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
