// src/lib/api.ts
const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface User {
  id: number; username: string; role: 'student' | 'teacher' | 'rep';
  full_name: string; group?: { id: number; code: string; name: string }; lecturer_id?: number;
}
export interface Group    { id: number; code: string; name: string }
export interface Course   { id: number; code: string; name: string }
export interface Lecturer { id: number; name: string; shortcode: string }
export interface ClassSlot {
  id: number; day: string; start_time: string; end_time: string;
  venue: string; course_id: number; lecturer_id: number; group_id: number;
  course?: Course; lecturer?: Lecturer; group?: Group;
}
export interface Review {
  id: number; class_id: number; from_user_id: number; from_name: string;
  to_user_id?: number; to_lecturer_id?: number; to_name?: string;
  rating: number; comment?: string; created_at: string;
}
export interface ReviewSummary {
  lecturer_id: number; lecturer_name: string; avg_rating: number; count: number;
}
export interface Notification {
  id: number; type: string; text: string; is_read: boolean; created_at: string;
}
export interface Announcement {
  id: number; group_id: number; posted_by: number; author: string;
  title: string; body: string; type: string; created_at: string;
}
export interface Resource {
  id: number; course_id: number; course?: Course; added_by: number;
  added_by_name: string; title: string; link: string; created_at: string;
}
export interface Settings { leadTime: number; toast: boolean; sound: boolean }

// ─── Session helpers ──────────────────────────────────────────────────────────
export const getToken = () =>
  typeof window !== 'undefined' ? sessionStorage.getItem('msomi_token') : null;
export const setToken = (t: string) => sessionStorage.setItem('msomi_token', t);
export const getUser = (): User | null => {
  if (typeof window === 'undefined') return null;
  try { return JSON.parse(sessionStorage.getItem('msomi_user') ?? 'null'); } catch { return null; }
};
export const setUser = (u: User) => sessionStorage.setItem('msomi_user', JSON.stringify(u));
export const clearSession = () => {
  sessionStorage.removeItem('msomi_token');
  sessionStorage.removeItem('msomi_user');
};

// ─── Core fetch ───────────────────────────────────────────────────────────────
async function req<T>(path: string, opts: RequestInit & { body?: unknown } = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(BASE + path, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opts.headers ?? {}),
    },
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  if (res.status === 401) {
    clearSession();
    if (typeof window !== 'undefined') window.location.href = '/auth/login';
    throw new Error('Unauthorized');
  }
  const data = await res.json();
  if (!res.ok) throw new Error((data as { error?: string }).error ?? `HTTP ${res.status}`);
  return data as T;
}

// ─── API methods ──────────────────────────────────────────────────────────────
export const api = {
  login: (username: string, password: string, role: string) =>
    req<{ access_token: string; user: User }>('/auth/login', { method: 'POST', body: { username, password, role } }),
  me: () => req<User>('/auth/me'),

  courses:   () => req<Course[]>('/courses'),
  lecturers: () => req<Lecturer[]>('/lecturers'),
  groups:    () => req<Group[]>('/groups'),

  classes:     (p: Record<string, string> = {}) => req<ClassSlot[]>('/classes?' + new URLSearchParams(p)),
  createClass: (body: Partial<ClassSlot>)        => req<ClassSlot>('/classes', { method: 'POST', body }),
  updateClass: (id: number, body: Partial<ClassSlot>) => req<ClassSlot>(`/classes/${id}`, { method: 'PUT', body }),
  deleteClass: (id: number)                      => req<{ message: string }>(`/classes/${id}`, { method: 'DELETE' }),

  reviews:       (p: Record<string, string> = {}) => req<Review[]>('/reviews?' + new URLSearchParams(p)),
  reviewSummary: (p: Record<string, string> = {}) => req<ReviewSummary[]>('/reviews/summary?' + new URLSearchParams(p)),
  createReview:  (body: { class_id: number; rating: number; comment?: string; to_user_id?: number }) =>
    req<Review>('/reviews', { method: 'POST', body }),
  deleteReview:  (id: number) => req<{ message: string }>(`/reviews/${id}`, { method: 'DELETE' }),

  notifications: ()           => req<Notification[]>('/notifications'),
  markAllRead:   ()           => req<{ message: string }>('/notifications/read-all', { method: 'PATCH' }),
  deleteNotif:   (id: number) => req<{ message: string }>(`/notifications/${id}`, { method: 'DELETE' }),

  announcements:      (p: Record<string, string> = {}) => req<Announcement[]>('/announcements?' + new URLSearchParams(p)),
  createAnnouncement: (body: { title: string; body: string; type: string }) =>
    req<Announcement>('/announcements', { method: 'POST', body }),
  deleteAnnouncement: (id: number) => req<{ message: string }>(`/announcements/${id}`, { method: 'DELETE' }),

  resources:      (p: Record<string, string> = {}) => req<Resource[]>('/resources?' + new URLSearchParams(p)),
  createResource: (body: { title: string; course_id: number; link: string }) =>
    req<Resource>('/resources', { method: 'POST', body }),
  deleteResource: (id: number) => req<{ message: string }>(`/resources/${id}`, { method: 'DELETE' }),

  getSettings:  ()                        => req<Settings>('/settings'),
  saveSettings: (body: Partial<Settings>) => req<Settings>('/settings', { method: 'PUT', body }),
};
