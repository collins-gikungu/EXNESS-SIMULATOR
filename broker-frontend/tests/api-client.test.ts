import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const fetchMock = vi.fn();
const reply = (status: number, body?: unknown) =>
  Promise.resolve(new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));

async function loadApi() {
  vi.resetModules();
  vi.stubEnv('NEXT_PUBLIC_USE_MOCK', 'false');
  vi.stubEnv('NEXT_PUBLIC_API_URL', 'http://api.test/api/v1');
  return (await import('../src/lib/api')).api;
}

function lastCall() {
  const [url, init] = fetchMock.mock.calls[fetchMock.mock.calls.length - 1];
  return { url: url as string, init: init as RequestInit & { headers: Record<string, string> } };
}

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(() => reply(200, []));
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('real API client', () => {
  it('posts credentials as JSON with cookies included', async () => {
    const api = await loadApi();
    fetchMock.mockImplementation(() => reply(200, { id: '1', email: 'a@b.co', full_name: 'A', role: 'customer' }));
    await api.login('a@b.co', 'secret-pass');
    const { url, init } = lastCall();
    expect(url).toBe('http://api.test/api/v1/customer/login');
    expect(init.method).toBe('POST');
    expect(init.credentials).toBe('include');
    expect(JSON.parse(init.body as string)).toEqual({ email: 'a@b.co', password: 'secret-pass' });
  });

  it('turns a string error detail into an error with status and message', async () => {
    const api = await loadApi();
    fetchMock.mockImplementation(() => reply(401, { detail: 'Invalid email or password' }));
    const err = await api.login('a@b.co', 'x').catch((e: unknown) => e);
    expect(err).toMatchObject({ status: 401, message: 'Invalid email or password' });
  });

  it('joins validation error messages', async () => {
    const api = await loadApi();
    fetchMock.mockImplementation(() => reply(422, { detail: [{ msg: 'Field required' }, { msg: 'String too short' }] }));
    const err = await api.register({ email: 'a@b.co', password: 'x', full_name: '' }).catch((e: unknown) => e);
    expect(err).toMatchObject({ status: 422, message: 'Field required; String too short' });
  });

  it('falls back to a generic message when the error body is not JSON', async () => {
    const api = await loadApi();
    fetchMock.mockImplementation(() => Promise.resolve(new Response('oops', { status: 500 })));
    const err = await api.me().catch((e: unknown) => e);
    expect(err).toMatchObject({ status: 500, message: 'Request failed' });
  });

  it('handles empty 204 responses', async () => {
    const api = await loadApi();
    fetchMock.mockImplementation(() => reply(204));
    await expect(api.logout()).resolves.toBeUndefined();
    expect(lastCall().url).toBe('http://api.test/api/v1/customer/logout');
  });

  it('sends a fresh Idempotency-Key when creating an account, and only then', async () => {
    const api = await loadApi();
    fetchMock.mockImplementation(() => reply(201, { id: 'x' }));
    const input = { account_type: 'standard', currency: 'USD', leverage: 100, trading_password: 'Trade-pass-1' };
    await api.createAccount(input);
    const first = lastCall().init.headers['Idempotency-Key'];
    await api.createAccount(input);
    const second = lastCall().init.headers['Idempotency-Key'];
    expect(first).toMatch(/^[0-9a-f-]{36}$/);
    expect(second).toMatch(/^[0-9a-f-]{36}$/);
    expect(first).not.toBe(second);
    expect(lastCall().url).toBe('http://api.test/api/v1/accounts');

    await api.dashboard();
    expect(lastCall().init.headers['Idempotency-Key']).toBeUndefined();
  });

  it('builds account and admin URLs', async () => {
    const api = await loadApi();
    await api.listAccounts();
    expect(lastCall().url).toBe('http://api.test/api/v1/accounts');
    await api.listAccounts(true);
    expect(lastCall().url).toBe('http://api.test/api/v1/accounts?include_archived=true');
    await api.adminAccounts();
    expect(lastCall().url).toBe('http://api.test/api/v1/admin/accounts');
    await api.adminAccounts('abc', 'active');
    expect(lastCall().url).toBe('http://api.test/api/v1/admin/accounts?q=abc&status=active');
    await api.adminAuditLogs('funding.admin_credit');
    expect(lastCall().url).toBe('http://api.test/api/v1/admin/audit-logs?action=funding.admin_credit');
    await api.accountLedger('abc-123');
    expect(lastCall().url).toBe('http://api.test/api/v1/accounts/abc-123/ledger');
  });

  it('sends admin funding to the matching route with reason and idempotency key', async () => {
    const api = await loadApi();
    fetchMock.mockImplementation(() => reply(200, { entry: {}, balance: '0.00', replayed: false }));
    const body = { account_id: 'acc-1', amount: '25.00', reason: 'Test adjustment', idempotency_key: 'key-12345678' };
    await api.adminFund('debit', body);
    const { url, init } = lastCall();
    expect(url).toBe('http://api.test/api/v1/admin/funding/debit');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual(body);
    await api.adminFund('credit', body);
    expect(lastCall().url).toBe('http://api.test/api/v1/admin/funding/credit');
    await api.adminFund('adjust', body);
    expect(lastCall().url).toBe('http://api.test/api/v1/admin/funding/adjust');
  });

  it('uses the agreed routes for status changes, profile and password', async () => {
    const api = await loadApi();
    await api.adminSetStatus('acc-1', 'suspend', 'Suspicious activity');
    expect(lastCall().url).toBe('http://api.test/api/v1/admin/accounts/acc-1/suspend');
    expect(JSON.parse(lastCall().init.body as string)).toEqual({ reason: 'Suspicious activity' });
    await api.updateProfile({ full_name: 'New Name' });
    expect(lastCall().url).toBe('http://api.test/api/v1/customer/me');
    expect(lastCall().init.method).toBe('PATCH');
    await api.changePassword({ current_password: 'old-pass-1', new_password: 'new-pass-22' });
    expect(lastCall().url).toBe('http://api.test/api/v1/customer/password/change');
    await api.archiveAccount('acc-1');
    expect(lastCall().url).toBe('http://api.test/api/v1/accounts/acc-1/archive');
  });
});
