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

// Paths follow docs/INTEGRATION_CONTRACT.md. Adjust here once final routes are agreed with the MT5 developer.
const realApi: Api = {
  register: (i) => http('/customer/register', { method: 'POST', body: JSON.stringify(i) }),
  login: (email, password) => http('/customer/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () => http('/customer/logout', { method: 'POST' }),
  me: () => http('/customer/me'),
  requestPasswordReset: (email) => http('/customer/password-reset/request', { method: 'POST', body: JSON.stringify({ email }) }),
  dashboard: () => http('/customer/dashboard'),
  listAccounts: (inc) => http(`/accounts${inc ? '?include_archived=true' : ''}`),
  getAccount: (id) => http(`/accounts/${id}`),
  createAccount: (i) => http('/accounts', { method: 'POST', body: JSON.stringify(i), idempotency: true }),
  updateAccount: (id, p) => http(`/accounts/${id}`, { method: 'PATCH', body: JSON.stringify(p) }),
  archiveAccount: (id) => http(`/accounts/${id}/archive`, { method: 'POST' }),
  accountLedger: (id) => http(`/accounts/${id}/ledger`),
  transactions: () => http('/transactions'),
};

export const api: Api = USE_MOCK ? mockApi : realApi;
