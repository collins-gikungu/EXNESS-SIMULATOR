import { describe, expect, it } from 'vitest';
import { ApiError } from '../src/lib/errors';
import { mockApi as api } from '../src/lib/mock';

const PW = 'Str0ng-pass1';
const TP = 'Trade-pass-1';
const DB_KEY = 'exs_mock_db_v1';

async function status(p: Promise<unknown>): Promise<number> {
  try {
    await p;
    return 0;
  } catch (e) {
    return e instanceof ApiError ? e.status : -1;
  }
}
async function signUp(email: string, name = 'Test User') {
  await api.register({ email, password: PW, full_name: name });
  return api.login(email, PW);
}
const open = (over: Partial<Parameters<typeof api.createAccount>[0]> = {}) =>
  api.createAccount({ account_type: 'standard', currency: 'USD', leverage: 100, trading_password: TP, ...over });

describe('customer authentication', () => {
  it('registers and signs in a customer', async () => {
    const u = await signUp('A@Test.com');
    expect(u.email).toBe('a@test.com');
    expect(u.role).toBe('customer');
    expect((await api.me()).id).toBe(u.id);
  });

  it('rejects a duplicate email', async () => {
    await signUp('a@test.com');
    expect(await status(api.register({ email: 'a@test.com', password: PW, full_name: 'Other' }))).toBe(409);
  });

  it('rejects a short password', async () => {
    expect(await status(api.register({ email: 'a@test.com', password: 'short', full_name: 'A' }))).toBe(422);
  });

  it('rejects a wrong password and an unknown email the same way', async () => {
    await signUp('a@test.com');
    expect(await status(api.login('a@test.com', 'wrong-password'))).toBe(401);
    expect(await status(api.login('nobody@test.com', PW))).toBe(401);
  });

  it('requires a session after logout', async () => {
    await signUp('a@test.com');
    await api.logout();
    expect(await status(api.me())).toBe(401);
    expect(await status(api.dashboard())).toBe(401);
  });

  it('updates the profile name and rejects an empty one', async () => {
    await signUp('a@test.com');
    const u = await api.updateProfile({ full_name: '  New Name  ' });
    expect(u.full_name).toBe('New Name');
    expect((await api.me()).full_name).toBe('New Name');
    expect(await status(api.updateProfile({ full_name: '   ' }))).toBe(422);
  });

  it('changes the website password only with the correct current password', async () => {
    await signUp('a@test.com');
    expect(await status(api.changePassword({ current_password: 'wrong', new_password: 'Another-pass-2' }))).toBe(403);
    expect(await status(api.changePassword({ current_password: PW, new_password: 'short' }))).toBe(422);
    expect(await status(api.changePassword({ current_password: PW, new_password: PW }))).toBe(422);
    await api.changePassword({ current_password: PW, new_password: 'Another-pass-2' });
    await api.logout();
    expect(await status(api.login('a@test.com', PW))).toBe(401);
    expect((await api.login('a@test.com', 'Another-pass-2')).email).toBe('a@test.com');
  });
});

describe('trading accounts', () => {
  it('creates an account with the broker identity and an initial ledger entry', async () => {
    await signUp('a@test.com');
    const a = await open({ nickname: 'Main' });
    expect(a.login).toBeGreaterThanOrEqual(10000000);
    expect(a.login).toBeLessThanOrEqual(99999999);
    expect(a).toMatchObject({
      status: 'active',
      broker: 'Exness Simulator',
      server: 'Exness-MT5-Simulator',
      environment: 'SIMULATED',
      currency: 'USD',
      leverage: 100,
      balance: '10000.00',
      nickname: 'Main',
    });
    const ledger = await api.accountLedger(a.id);
    expect(ledger).toHaveLength(1);
    expect(ledger[0]).toMatchObject({ entry_type: 'INITIAL_FUNDING', amount: '10000.00' });
  });

  it('gives every account a unique login and UUID', async () => {
    await signUp('a@test.com');
    const accounts = [];
    for (let i = 0; i < 5; i++) accounts.push(await open());
    expect(new Set(accounts.map((a) => a.login)).size).toBe(5);
    expect(new Set(accounts.map((a) => a.id)).size).toBe(5);
  });

  it('validates type, leverage and trading password', async () => {
    await signUp('a@test.com');
    expect(await status(open({ account_type: 'nope' }))).toBe(422);
    expect(await status(open({ leverage: 0 }))).toBe(422);
    expect(await status(open({ leverage: 5000 }))).toBe(422);
    expect(await status(open({ trading_password: 'short' }))).toBe(422);
  });

  it('never persists plaintext passwords', async () => {
    await signUp('a@test.com');
    const a = await open();
    await api.updateAccount(a.id, { new_trading_password: 'Another-pass-2' });
    const raw = window.localStorage.getItem(DB_KEY) ?? '';
    expect(raw).not.toContain(TP);
    expect(raw).not.toContain('Another-pass-2');
    expect(raw).not.toContain(PW);
  });

  it('isolates accounts between customers', async () => {
    await signUp('a@test.com');
    const a = await open();
    await signUp('b@test.com');
    expect(await status(api.getAccount(a.id))).toBe(404);
    expect(await status(api.updateAccount(a.id, { nickname: 'x' }))).toBe(404);
    expect(await status(api.archiveAccount(a.id))).toBe(404);
    expect(await status(api.accountLedger(a.id))).toBe(404);
    expect(await api.listAccounts()).toHaveLength(0);
    expect(await api.transactions()).toHaveLength(0);
  });

  it('sums balances on the dashboard and excludes archived accounts', async () => {
    await signUp('a@test.com');
    const first = await open();
    await open();
    let d = await api.dashboard();
    expect(d.account_count).toBe(2);
    expect(d.total_balance).toBe('20000.00');
    await api.archiveAccount(first.id);
    d = await api.dashboard();
    expect(d.account_count).toBe(1);
    expect(d.total_balance).toBe('10000.00');
  });

  it('hides archived accounts by default, keeps history, and makes them read-only', async () => {
    await signUp('a@test.com');
    const a = await open();
    await api.archiveAccount(a.id);
    expect(await api.listAccounts()).toHaveLength(0);
    expect(await api.listAccounts(true)).toHaveLength(1);
    expect((await api.accountLedger(a.id)).length).toBe(1);
    expect(await status(api.updateAccount(a.id, { nickname: 'x' }))).toBe(409);
  });

  it('renames an account', async () => {
    await signUp('a@test.com');
    const a = await open();
    const updated = await api.updateAccount(a.id, { nickname: ' Swing ' });
    expect(updated.nickname).toBe('Swing');
  });
});
