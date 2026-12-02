import { ApiError } from './errors';
import { mockApi } from './mock';
import type { Api } from './types';

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== 'false';
const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1';

type Init = RequestInit & { idempotency?: boolean };

async function http<T>(path: string, init: Init = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (init.idempotency) headers['Idempotency-Key'] = crypto.randomUUID();
  const res = await fetch(`${BASE}${path}`, { ...init, headers, credentials: 'include' });
  if (!res.ok) {
    let detail = 'Request failed';
    try {
      const j = await res.json();
      detail = typeof j.detail === 'string' ? j.detail : Array.isArray(j.detail) ? j.detail.map((d: { msg: string }) => d.msg).join('; ') : detail;
    } catch {
      /* keep default */
    }
    throw new ApiError(res.status, detail);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

const qs = (o: Record<string, string | undefined>) => {
  const p = new URLSearchParams();
  Object.entries(o).forEach(([k, v]) => {
    if (v) p.set(k, v);
  });
  const s = p.toString();
  return s ? `?${s}` : '';
};

// Paths follow docs/INTEGRATION_CONTRACT.md and docs/FRONTEND_API_NEEDS.md.
// Adjust here once final routes are agreed with the MT5 developer.
const realApi: Api = {
  register: (i) => http('/customer/register', { method: 'POST', body: JSON.stringify(i) }),
  login: (email, password) => http('/customer/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () => http('/customer/logout', { method: 'POST' }),
  me: () => http('/customer/me'),
  updateProfile: (i) => http('/customer/me', { method: 'PATCH', body: JSON.stringify(i) }),
  changePassword: (i) => http('/customer/password/change', { method: 'POST', body: JSON.stringify(i) }),
  requestPasswordReset: (email) => http('/customer/password-reset/request', { method: 'POST', body: JSON.stringify({ email }) }),
  dashboard: () => http('/customer/dashboard'),
  listAccountTypes: () => http('/account-types'),
  listAccounts: (inc) => http(`/accounts${inc ? '?include_archived=true' : ''}`),
  getAccount: (id) => http(`/accounts/${id}`),
  createAccount: (i) => http('/accounts', { method: 'POST', body: JSON.stringify(i), idempotency: true }),
  updateAccount: (id, p) => http(`/accounts/${id}`, { method: 'PATCH', body: JSON.stringify(p) }),
  archiveAccount: (id) => http(`/accounts/${id}/archive`, { method: 'POST' }),
  accountLedger: (id) => http(`/accounts/${id}/ledger`),
  transactions: () => http('/transactions'),

  adminDashboard: () => http('/admin/dashboard'),
  adminUsers: (q) => http(`/admin/users${qs({ q })}`),
  adminAccounts: (q, status) => http(`/admin/accounts${qs({ q, status })}`),
  adminSetStatus: (id, action, reason) => http(`/admin/accounts/${id}/${action}`, { method: 'POST', body: JSON.stringify({ reason }) }),
  adminFund: (kind, i) => http(`/admin/funding/${kind}`, { method: 'POST', body: JSON.stringify(i) }),
  adminAccountLedger: (id) => http(`/admin/accounts/${id}/ledger`),
  adminTransactions: () => http('/admin/transactions'),
  adminAuditLogs: (action) => http(`/admin/audit-logs${qs({ action })}`),
  adminAccountTypes: () => http('/admin/account-types'),
  adminUpdateAccountType: (slug, patch) => http(`/admin/account-types/${slug}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  adminConditions: () => http('/admin/trading-conditions'),
  adminUpdateCondition: (symbol, patch) => http(`/admin/trading-conditions/${symbol}`, { method: 'PATCH', body: JSON.stringify(patch) }),
};

export const api: Api = USE_MOCK ? mockApi : realApi;
