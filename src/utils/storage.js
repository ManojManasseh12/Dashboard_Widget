const STORAGE_KEY = 'cnapp-dashboard:v1';

export function loadDashboard() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (!isValidDashboard(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveDashboard(dashboard) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(dashboard));
  } catch {
    // Storage can be unavailable (private mode, quota). The app still works in memory.
  }
}

export function clearDashboard() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
}

function isValidDashboard(value) {
  return (
    value &&
    typeof value === 'object' &&
    Array.isArray(value.categories) &&
    Array.isArray(value.widgets)
  );
}
