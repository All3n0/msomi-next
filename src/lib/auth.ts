// src/lib/auth.ts
import { getToken, getUser, clearSession } from './api';

export function requireAuth(allowedRoles?: string[]) {
  if (typeof window === 'undefined') return;
  const token = getToken();
  const user  = getUser();
  if (!token || !user) { window.location.href = '/auth/login'; return; }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const homes: Record<string, string> = { student: '/timetable', teacher: '/timetable', rep: '/rep' };
    window.location.href = homes[user.role] ?? '/timetable';
  }
}

export function logout() {
  clearSession();
  window.location.href = '/auth/login';
}
