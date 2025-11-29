'use client';

export type User = {
  name: string;
  email: string;
  avatarUrl?: string;
};

const STORAGE_KEY = 'isl-user';
const AUTH_EVENT = 'auth:change';

export function getUser(): User | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw) as User; } catch { return null; }
}

export function setUser(user: User) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  notifyAuthChange();
}

export function signOut() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
  notifyAuthChange();
}

export function onAuthChange(handler: () => void) {
  if (typeof window === 'undefined') return () => {};
  const fn = () => handler();
  window.addEventListener(AUTH_EVENT, fn);
  return () => window.removeEventListener(AUTH_EVENT, fn);
}

function notifyAuthChange() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(AUTH_EVENT));
}
