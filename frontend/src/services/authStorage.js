const KEY = 'slidegen.auth';

export function getAuth() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export const saveAuth = (auth) => localStorage.setItem(KEY, JSON.stringify(auth));
export const clearAuth = () => localStorage.removeItem(KEY);
