/* Demo-only admin session kept in this browser. Replace with a server session (httpOnly cookie + middleware) when the backend exists. */
export type AdminSession = { name: string; email: string; role: string; at: string };

export const SESSION_KEY = 'ucil-ustaad-admin-session';

const DEMO_ADMINS = [
  { email: 'admin@ucil.demo', password: 'Ustaad@123', name: 'Sarah Ahmed', role: 'Administrator' },
];
export const DEMO_LOGIN = { email: DEMO_ADMINS[0].email, password: DEMO_ADMINS[0].password };

export function getSession(): AdminSession | null {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    return s && typeof s.email === 'string' ? s : null;
  } catch { return null; }
}

export function login(email: string, password: string): AdminSession | null {
  const a = DEMO_ADMINS.find(x => x.email === email.trim().toLowerCase() && x.password === password);
  if (!a) return null;
  const s: AdminSession = { name: a.name, email: a.email, role: a.role, at: new Date().toISOString() };
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch { /* storage unavailable */ }
  return s;
}

export function logout() {
  try { localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
}

/** Only allow redirects back to in-app admin paths. */
export function safeNext(next: string | null) {
  return next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/login') ? next : '/dashboard';
}
