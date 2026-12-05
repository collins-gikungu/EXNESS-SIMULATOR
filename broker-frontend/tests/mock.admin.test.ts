import { beforeEach, describe, expect, it } from 'vitest';
import { ApiError } from '../src/lib/errors';
import { MOCK_ADMIN, mockApi as api } from '../src/lib/mock';
import type { FundingKind } from '../src/lib/types';

const PW = 'Str0ng-pass1';
const TP = 'Trade-pass-1';
const CUSTOMER = 'cust@test.com';

async function status(p: Promise<unknown>): Promise<number> {
  try {
    await p;
    return 0;
  } catch (e) {
    return e instanceof ApiError ? e.status : -1;
  }
}
const asAdmin = () => api.login(MOCK_ADMIN.email, MOCK_ADMIN.password);
const asCustomer = () => api.login(CUSTOMER, PW);

let acctId = '';
let login = 0;

beforeEach(async () => {
  await api.register({ email: CUSTOMER, password: PW, full_name: 'Customer' });
  await asCustomer();
  const a = await api.createAccount({ account_type: 'standard', currency: 'USD', leverage: 100, trading_password: TP });
  acctId = a.id;
  login = a.login;
  await asAdmin();
});

const fund = (kind: FundingKind, id: string, amount: string, over: Partial<{ reason: string; idempotency_key: string }> = {}) =>
  api.adminFund(kind, { account_id: id, amount, reason: 'Test adjustment', idempotency_key: crypto.randomUUID(), ...over });

async function balance(): Promise<string> {
  const list = await api.adminAccounts(String(login));
  return (list.find((a) => a.id === acctId) as { balance: string }).balance;
}

describe('role-based access', () => {
  it('lets the administrator in', async () => {
    const d = await api.adminDashboard();
    expect(d).toMatchObject({ users: 2, total_virtual_balance: '10000.00', ledger_entries: 1 });
    expect(d.accounts_by_status).toEqual({ active: 1 });
  });

  it('forbids customers from every admin function', async () => {
    await asCustomer();
    expect(await status(api.adminDashboard())).toBe(403);
    expect(await status(api.adminUsers())).toBe(403);
    expect(await status(api.adminAccounts())).toBe(403);
    expect(await status(api.adminTransactions())).toBe(403);
    expect(await status(api.adminAuditLogs())).toBe(403);
    expect(await status(api.adminAccountTypes())).toBe(403);
    expect(await status(api.adminConditions())).toBe(403);
    expect(await status(fund('credit', acctId, '100.00'))).toBe(403);
    expect(await status(api.adminSetStatus(acctId, 'suspend', 'Not allowed here'))).toBe(403);
  });

  it('requires a session for admin functions', async () => {
    await api.logout();
    expect(await status(api.adminDashboard())).toBe(401);
    expect(await status(fund('credit', acctId, '100.00'))).toBe(401);
  });
});

describe('virtual funding', () => {
  it('credits an account and records a ledger entry with the reason', async () => {
    const r = await fund('credit', acctId, '250.00', { reason: 'Goodwill credit' });
    expect(r.balance).toBe('10250.00');
    expect(r.replayed).toBe(false);
    expect(r.entry).toMatchObject({ entry_type: 'ADMIN_CREDIT', amount: '250.00', reason: 'Goodwill credit' });
    expect(await balance()).toBe('10250.00');
  });

  it('debits an account', async () => {
    const r = await fund('debit', acctId, '100.00');
    expect(r.entry).toMatchObject({ entry_type: 'ADMIN_DEBIT', amount: '-100.00' });
    expect(r.balance).toBe('9900.00');
  });

  it('supports signed adjustments', async () => {
    expect((await fund('adjust', acctId, '-10.00')).entry).toMatchObject({ entry_type: 'ADMIN_ADJUSTMENT', amount: '-10.00' });
    expect((await fund('adjust', acctId, '5.00')).balance).toBe('9995.00');
  });

  it('refuses a debit that would make the balance negative and changes nothing', async () => {
    expect(await status(fund('debit', acctId, '10000.01'))).toBe(409);
    expect(await status(fund('adjust', acctId, '-10000.01'))).toBe(409);
    expect(await balance()).toBe('10000.00');
    expect(await api.adminAccountLedger(acctId)).toHaveLength(1);
  });

  it('requires a reason of at least 5 characters for every kind', async () => {
    for (const kind of ['credit', 'debit', 'adjust'] as FundingKind[]) {
      expect(await status(fund(kind, acctId, '10.00', { reason: '' }))).toBe(422);
      expect(await status(fund(kind, acctId, '10.00', { reason: 'abc' }))).toBe(422);
    }
    expect(await api.adminAccountLedger(acctId)).toHaveLength(1);
  });

  it('validates amounts', async () => {
    expect(await status(fund('credit', acctId, '0'))).toBe(422);
    expect(await status(fund('credit', acctId, '0.00'))).toBe(422);
    expect(await status(fund('credit', acctId, 'abc'))).toBe(422);
    expect(await status(fund('credit', acctId, '-5.00'))).toBe(422);
    expect(await status(fund('debit', acctId, '-5.00'))).toBe(422);
    expect(await status(fund('credit', acctId, '1.123456789'))).toBe(422);
  });

  it('applies an idempotent operation only once', async () => {
    const key = crypto.randomUUID();
    const first = await fund('credit', acctId, '250.00', { idempotency_key: key });
    const second = await fund('credit', acctId, '250.00', { idempotency_key: key });
    expect(first.replayed).toBe(false);
    expect(second.replayed).toBe(true);
    expect(second.entry.id).toBe(first.entry.id);
    expect(await balance()).toBe('10250.00');
    expect(await api.adminAccountLedger(acctId)).toHaveLength(2);
  });

  it('rejects reuse of an idempotency key for a different operation', async () => {
    const key = crypto.randomUUID();
    await fund('credit', acctId, '250.00', { idempotency_key: key });
    expect(await status(fund('credit', acctId, '300.00', { idempotency_key: key }))).toBe(409);
    expect(await status(fund('debit', acctId, '250.00', { idempotency_key: key }))).toBe(409);
    expect(await balance()).toBe('10250.00');
  });

  it('keeps the ledger append-only and the balance derived from it', async () => {
    await fund('credit', acctId, '100.00');
    await fund('debit', acctId, '40.00');
    const before = await api.adminAccountLedger(acctId);
    await fund('adjust', acctId, '-10.00');
    await fund('credit', acctId, '5.00');
    const after = await api.adminAccountLedger(acctId);
    expect(after.length).toBe(before.length + 2);
    for (const e of before) expect(after.find((x) => x.id === e.id)).toEqual(e);
    const ids = after.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    const sumCents = after.reduce((s, e) => s + Math.round(parseFloat(e.amount) * 100), 0);
    expect(await balance()).toBe((sumCents / 100).toFixed(2));
    expect(await balance()).toBe('10055.00');
  });

  it('shows funding to the customer in the same account', async () => {
    await fund('credit', acctId, '250.00', { reason: 'Goodwill credit' });
    await asCustomer();
    expect((await api.getAccount(acctId)).balance).toBe('10250.00');
    const types = (await api.accountLedger(acctId)).map((e) => e.entry_type);
    expect(types).toEqual(['ADMIN_CREDIT', 'INITIAL_FUNDING']);
    expect((await api.transactions()).length).toBe(2);
  });

  it('refuses to fund an archived account', async () => {
    await asCustomer();
    await api.archiveAccount(acctId);
    await asAdmin();
    expect(await status(fund('credit', acctId, '10.00'))).toBe(409);
  });

  it('rejects an unknown account', async () => {
    expect(await status(fund('credit', crypto.randomUUID(), '10.00'))).toBe(404);
  });
});

describe('audit logging', () => {
  it('records funding with actor, amount and reason', async () => {
    await fund('credit', acctId, '250.00', { reason: 'Goodwill credit' });
    const logs = await api.adminAuditLogs('funding.admin_credit');
    expect(logs).toHaveLength(1);
    expect(logs[0].actor_email).toBe(MOCK_ADMIN.email);
    expect(logs[0].meta).toMatchObject({ amount: '250.00', reason: 'Goodwill credit', login });
  });

  it('does not audit rejected or replayed operations twice', async () => {
    const key = crypto.randomUUID();
    await fund('credit', acctId, '50.00', { idempotency_key: key });
    await fund('credit', acctId, '50.00', { idempotency_key: key });
    await status(fund('debit', acctId, '999999.00'));
    expect(await api.adminAuditLogs('funding.admin_credit')).toHaveLength(1);
    expect(await api.adminAuditLogs('funding.admin_debit')).toHaveLength(0);
  });

  it('never contains passwords', async () => {
    await asCustomer();
    await api.updateAccount(acctId, { new_trading_password: 'Another-pass-2' });
    await api.changePassword({ current_password: PW, new_password: 'Changed-pass-3' });
    await asAdmin();
    const all = JSON.stringify(await api.adminAuditLogs());
    for (const secret of [PW, TP, 'Another-pass-2', 'Changed-pass-3']) expect(all).not.toContain(secret);
    expect(all).toContain('customer.password_change');
  });
});

describe('account management', () => {
  it('suspends and reactivates with a mandatory reason, and audits both', async () => {
    expect(await status(api.adminSetStatus(acctId, 'suspend', 'x'))).toBe(422);
    const s = await api.adminSetStatus(acctId, 'suspend', 'Suspicious activity');
    expect(s.status).toBe('suspended');
    await asCustomer();
    expect((await api.getAccount(acctId)).status).toBe('suspended');
    await asAdmin();
    const r = await api.adminSetStatus(acctId, 'reactivate', 'Verified with customer');
    expect(r.status).toBe('active');
    const suspendLog = (await api.adminAuditLogs('account.suspend'))[0];
    expect(suspendLog.meta).toMatchObject({ from: 'active', to: 'suspended', reason: 'Suspicious activity' });
    expect(await api.adminAuditLogs('account.reactivate')).toHaveLength(1);
  });

  it('does not change the status of an archived account', async () => {
    await asCustomer();
    await api.archiveAccount(acctId);
    await asAdmin();
    expect(await status(api.adminSetStatus(acctId, 'suspend', 'Cannot do this'))).toBe(409);
  });

  it('searches customers and accounts', async () => {
    expect((await api.adminUsers('cust')).map((u) => u.email)).toContain(CUSTOMER);
    expect(await api.adminUsers('zzz-none')).toHaveLength(0);
    expect((await api.adminAccounts(String(login))).map((a) => a.id)).toContain(acctId);
    expect((await api.adminAccounts('cust@test')).map((a) => a.id)).toContain(acctId);
    expect(await api.adminAccounts(undefined, 'suspended')).toHaveLength(0);
    expect((await api.adminAccounts(undefined, 'active')).length).toBe(1);
  });

  it('lists every transaction for administrators', async () => {
    await fund('credit', acctId, '10.00');
    expect((await api.adminTransactions()).length).toBe(2);
  });
});

describe('configuration', () => {
  it('applies account type changes to new accounts', async () => {
    await api.adminUpdateAccountType('standard', { max_leverage: 500 });
    await asCustomer();
    const open = (leverage: number) =>
      api.createAccount({ account_type: 'standard', currency: 'USD', leverage, trading_password: TP });
    expect(await status(open(1000))).toBe(422);
    expect((await open(500)).leverage).toBe(500);
    await asAdmin();
    expect((await api.adminAuditLogs('account_type.update')).length).toBe(1);
  });

  it('hides deactivated account types from customers', async () => {
    await api.adminUpdateAccountType('standard', { active: false });
    expect((await api.listAccountTypes()).map((t) => t.slug)).not.toContain('standard');
    await asCustomer();
    expect(await status(api.createAccount({ account_type: 'standard', currency: 'USD', leverage: 100, trading_password: TP }))).toBe(422);
  });

  it('validates account type values', async () => {
    expect(await status(api.adminUpdateAccountType('standard', { max_leverage: 0 }))).toBe(422);
    expect(await status(api.adminUpdateAccountType('standard', { spread_from: 'abc' }))).toBe(422);
    expect(await status(api.adminUpdateAccountType('missing', { max_leverage: 100 }))).toBe(404);
  });

  it('updates and validates trading conditions', async () => {
    expect((await api.adminConditions()).length).toBeGreaterThan(5);
    const updated = await api.adminUpdateCondition('EURUSD', { spread_markup: '0.3', enabled: false });
    expect(updated).toMatchObject({ symbol: 'EURUSD', spread_markup: '0.3', enabled: false });
    expect(await status(api.adminUpdateCondition('EURUSD', { min_lot: '5', max_lot: '1' }))).toBe(422);
    expect(await status(api.adminUpdateCondition('NOPE', { enabled: true }))).toBe(404);
    expect((await api.adminAuditLogs('trading_condition.update')).length).toBe(1);
  });
});
