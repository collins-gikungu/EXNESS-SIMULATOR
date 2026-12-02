// Browser-only stand-in for the backend so the UI can be built and demoed with no server.
// NOT secure and NOT shared: data lives in localStorage. Never used when NEXT_PUBLIC_USE_MOCK=false.
import { ACCOUNT_TYPES, BROKER } from './content';
import { ApiError } from './errors';
import type {
  Account,
  AccountTypeInfo,
  AdminAccount,
  AdminDashboard,
  AdminUser,
  Api,
  AuditLog,
  FundingResult,
  Instrument,
  LedgerEntry,
  User,
} from './types';

// Development-only login for trying the admin UI in mock mode.
export const MOCK_ADMIN = { email: 'admin@exness-sim.test', password: 'Admin#12345' };

interface MockUser extends User {
  pw: string;
}
type MockAccount = Account & { owner: string };
interface Db {
  users: MockUser[];
  accounts: MockAccount[];
  ledger: LedgerEntry[];
  session: string | null;
  nextId: number;
  audit: AuditLog[];
  nextAudit: number;
  keys: Record<string, number>; // `${accountId}:${idempotencyKey}` -> ledger entry id
  accountTypes: AccountTypeInfo[];
  instruments: Instrument[];
}

const GROUPS: [string, string][] = [
  ['EURUSD', 'Forex'], ['GBPUSD', 'Forex'], ['USDJPY', 'Forex'], ['AUDUSD', 'Forex'],
  ['XAUUSD', 'Metals'], ['XAGUSD', 'Metals'],
  ['US30', 'Indices'], ['US500', 'Indices'], ['NAS100', 'Indices'],
  ['USOIL', 'Energies'], ['BTCUSD', 'Crypto'],
];
const defaultInstruments = (): Instrument[] =>
  GROUPS.map(([symbol, group]) => ({ symbol, group, min_lot: '0.01', max_lot: '100', spread_markup: '0.0', enabled: true }));

const KEY = 'exs_mock_db_v1';
const empty = (): Db => ({
  users: [], accounts: [], ledger: [], session: null, nextId: 1, audit: [], nextAudit: 1, keys: {},
  accountTypes: ACCOUNT_TYPES.map((t) => ({ ...t, active: true })),
  instruments: defaultInstruments(),
});
const load = (): Db => {
  if (typeof window === 'undefined') return empty();
  const raw = window.localStorage.getItem(KEY);
  return raw ? { ...empty(), ...(JSON.parse(raw) as Partial<Db>) } : empty();
};
const save = (db: Db) => window.localStorage.setItem(KEY, JSON.stringify(db));

async function sha(s: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function ensureAdmin(db: Db) {
  if (!db.users.some((u) => u.email === MOCK_ADMIN.email)) {
    db.users.push({ id: crypto.randomUUID(), email: MOCK_ADMIN.email, full_name: 'Mock Administrator', role: 'admin', pw: await sha(MOCK_ADMIN.password) });
  }
}

const cents = (s: string) => Math.round(parseFloat(s) * 100);
const fmt = (c: number) => (c / 100).toFixed(2);
const balanceOf = (db: Db, id: string) =>
  fmt(db.ledger.filter((e) => e.account_id === id).reduce((a, e) => a + cents(e.amount), 0));

const pub = (db: Db, a: MockAccount): Account => {
  const { owner: _owner, ...rest } = a;
  return { ...rest, balance: balanceOf(db, a.id) };
};
const strip = (u: MockUser): User => ({ id: u.id, email: u.email, full_name: u.full_name, role: u.role });

function audit(db: Db, actor: MockUser | null, action: string, entity: string, entityId: string | null, meta: Record<string, unknown> = {}) {
  // Never put passwords or tokens in meta.
  db.audit.push({ id: db.nextAudit++, actor_id: actor?.id ?? null, actor_email: actor?.email ?? null, action, entity, entity_id: entityId, meta, ip: null, created_at: new Date().toISOString() });
}

function current(db: Db): MockUser {
  const u = db.users.find((x) => x.id === db.session);
  if (!u) throw new ApiError(401, 'Not authenticated');
  return u;
}
function requireAdmin(db: Db): MockUser {
  const u = current(db);
  if (u.role !== 'admin') throw new ApiError(403, 'Administrator access required');
  return u;
}
function owned(db: Db, id: string): MockAccount {
  const u = current(db);
  const a = db.accounts.find((x) => x.id === id && x.owner === u.id);
  if (!a) throw new ApiError(404, 'Account not found');
  return a;
}
function anyAccount(db: Db, id: string): MockAccount {
  const a = db.accounts.find((x) => x.id === id);
  if (!a) throw new ApiError(404, 'Account not found');
  return a;
}
const decimal = (v: string | undefined, name: string) => {
  if (v !== undefined && !/^\d+(\.\d+)?$/.test(v)) throw new ApiError(422, `${name} must be a non-negative number`);
};

export const mockApi: Api = {
  async register(i) {
    const db = load();
    const email = i.email.trim().toLowerCase();
    if (db.users.some((u) => u.email === email)) throw new ApiError(409, 'An account with this email already exists');
    if (i.password.length < 8) throw new ApiError(422, 'Password must be at least 8 characters');
    const u: MockUser = { id: crypto.randomUUID(), email, full_name: i.full_name.trim(), role: 'customer', pw: await sha(i.password) };
    db.users.push(u);
    audit(db, u, 'customer.register', 'user', u.id);
    save(db);
    return strip(u);
  },
  async login(email, password) {
    const db = load();
    await ensureAdmin(db);
    const u = db.users.find((x) => x.email === email.trim().toLowerCase());
    if (!u || u.pw !== (await sha(password))) {
      if (u) audit(db, u, 'customer.login_failed', 'user', u.id);
      save(db);
      throw new ApiError(401, 'Invalid email or password');
    }
    db.session = u.id;
    audit(db, u, 'customer.login', 'user', u.id);
    save(db);
    return strip(u);
  },
  async logout() {
    const db = load();
    db.session = null;
    save(db);
  },
  async me() {
    return strip(current(load()));
  },
  async updateProfile(i) {
    const db = load();
    const u = current(db);
    const name = i.full_name.trim();
    if (!name || name.length > 120) throw new ApiError(422, 'Name must be between 1 and 120 characters');
    u.full_name = name;
    audit(db, u, 'customer.profile_update', 'user', u.id, { fields: ['full_name'] });
    save(db);
    return strip(u);
  },
  async changePassword(i) {
    const db = load();
    const u = current(db);
    if (u.pw !== (await sha(i.current_password))) throw new ApiError(403, 'Current password is incorrect');
    if (i.new_password.length < 8) throw new ApiError(422, 'New password must be at least 8 characters');
    if (i.new_password === i.current_password) throw new ApiError(422, 'New password must be different from the current one');
    u.pw = await sha(i.new_password);
    audit(db, u, 'customer.password_change', 'user', u.id); // values are never logged
    save(db);
  },
  async requestPasswordReset() {
    return;
  },
  async dashboard() {
    const db = load();
    const u = current(db);
    const accounts = db.accounts.filter((a) => a.owner === u.id && a.status !== 'archived').map((a) => pub(db, a));
    const total = accounts.reduce((s, a) => s + cents(a.balance), 0);
    return { total_balance: fmt(total), account_count: accounts.length, accounts };
  },
  async listAccountTypes() {
    return load().accountTypes.filter((t) => t.active !== false);
  },
  async listAccounts(includeArchived) {
    const db = load();
    const u = current(db);
    return db.accounts
      .filter((a) => a.owner === u.id && (includeArchived || a.status !== 'archived'))
      .map((a) => pub(db, a))
      .reverse();
  },
  async getAccount(id) {
    const db = load();
    return pub(db, owned(db, id));
  },
  async createAccount(i) {
    const db = load();
    const u = current(db);
    const t = db.accountTypes.find((x) => x.slug === i.account_type && x.active !== false);
    if (!t) throw new ApiError(422, 'Unknown account type');
    if (i.leverage < 1 || i.leverage > t.max_leverage) throw new ApiError(422, `Leverage must be between 1 and ${t.max_leverage}`);
    if (i.trading_password.length < 8) throw new ApiError(422, 'Trading password must be at least 8 characters');
    let login = 0;
    do {
      login = 10000000 + Math.floor(Math.random() * 90000000);
    } while (db.accounts.some((a) => a.login === login));
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const acct: MockAccount = {
      id, login, owner: u.id, nickname: i.nickname?.trim() || null, account_type: t.slug, currency: 'USD', leverage: i.leverage,
      status: 'active', broker: BROKER.name, server: BROKER.server, environment: BROKER.environment, balance: '0.00', created_at: now,
    };
    db.accounts.push(acct);
    const entryId = db.nextId++;
    db.ledger.push({ id: entryId, account_id: id, entry_type: 'INITIAL_FUNDING', amount: t.starting_balance, reason: 'Initial virtual funding', created_at: now });
    db.keys[`${id}:init`] = entryId;
    audit(db, u, 'account.create', 'trading_account', id, { login, type: t.slug, leverage: i.leverage, initial: t.starting_balance });
    save(db);
    return pub(db, acct);
  },
  async updateAccount(id, patch) {
    const db = load();
    const u = current(db);
    const a = owned(db, id);
    if (a.status === 'archived') throw new ApiError(409, 'Account is archived');
    const fields: string[] = [];
    if (patch.nickname !== undefined) {
      a.nickname = patch.nickname.trim() || null;
      fields.push('nickname');
    }
    if (patch.new_trading_password !== undefined) {
      if (patch.new_trading_password.length < 8) throw new ApiError(422, 'Trading password must be at least 8 characters');
      fields.push('trading_password'); // value is never stored or logged by the mock
    }
    if (fields.length) audit(db, u, 'account.update', 'trading_account', id, { fields });
    save(db);
    return pub(db, a);
  },
  async archiveAccount(id) {
    const db = load();
    const u = current(db);
    const a = owned(db, id);
    if (a.status !== 'archived') {
      a.status = 'archived';
      audit(db, u, 'account.archive', 'trading_account', id);
    }
    save(db);
    return pub(db, a);
  },
  async accountLedger(id) {
    const db = load();
    owned(db, id);
    return db.ledger.filter((e) => e.account_id === id).reverse();
  },
  async transactions() {
    const db = load();
    const u = current(db);
    const ids = new Set(db.accounts.filter((a) => a.owner === u.id).map((a) => a.id));
    return db.ledger.filter((e) => ids.has(e.account_id)).reverse();
  },

  // ---------------- administrator ----------------
  async adminDashboard(): Promise<AdminDashboard> {
    const db = load();
    requireAdmin(db);
    const by: Record<string, number> = {};
    db.accounts.forEach((a) => {
      by[a.status] = (by[a.status] ?? 0) + 1;
    });
    return { users: db.users.length, accounts_by_status: by, total_virtual_balance: fmt(db.ledger.reduce((s, e) => s + cents(e.amount), 0)), ledger_entries: db.ledger.length };
  },
  async adminUsers(q): Promise<AdminUser[]> {
    const db = load();
    requireAdmin(db);
    const n = (q ?? '').toLowerCase();
    return db.users
      .filter((u) => !n || u.email.includes(n) || u.full_name.toLowerCase().includes(n))
      .map((u) => ({ ...strip(u), status: 'active', created_at: '' }))
      .reverse();
  },
  async adminAccounts(q, status): Promise<AdminAccount[]> {
    const db = load();
    requireAdmin(db);
    const n = (q ?? '').toLowerCase();
    return db.accounts
      .map((a) => ({ a, o: db.users.find((u) => u.id === a.owner)! }))
      .filter(({ a, o }) => (!status || a.status === status) && (!n || String(a.login).includes(n) || (a.nickname ?? '').toLowerCase().includes(n) || o.email.includes(n)))
      .map(({ a, o }) => ({ ...pub(db, a), owner_id: o.id, owner_email: o.email }))
      .reverse();
  },
  async adminSetStatus(id, action, reason) {
    const db = load();
    const admin = requireAdmin(db);
    if (reason.trim().length < 5) throw new ApiError(422, 'A reason of at least 5 characters is required');
    const a = anyAccount(db, id);
    if (a.status === 'archived') throw new ApiError(409, 'Archived accounts cannot change status');
    const to = action === 'suspend' ? 'suspended' : 'active';
    if (a.status !== to) {
      const from = a.status;
      a.status = to;
      audit(db, admin, `account.${action}`, 'trading_account', id, { from, to, reason: reason.trim(), login: a.login });
    }
    save(db);
    return pub(db, a);
  },
  async adminFund(kind, i): Promise<FundingResult> {
    const db = load();
    const admin = requireAdmin(db);
    const a = anyAccount(db, i.account_id);
    if (a.status === 'archived') throw new ApiError(409, 'Account is archived');
    if (i.reason.trim().length < 5) throw new ApiError(422, 'A reason of at least 5 characters is required');
    if (i.idempotency_key.length < 8) throw new ApiError(422, 'Idempotency key is required');
    if (!/^-?\d+(\.\d{1,8})?$/.test(i.amount) || Number(i.amount) === 0) throw new ApiError(422, 'Amount must be a non-zero decimal number');
    if (kind !== 'adjust' && i.amount.startsWith('-')) throw new ApiError(422, 'Amount must be positive for credit and debit');
    const signed = kind === 'debit' ? -Math.abs(cents(i.amount)) : cents(i.amount);
    const type = { credit: 'ADMIN_CREDIT', debit: 'ADMIN_DEBIT', adjust: 'ADMIN_ADJUSTMENT' }[kind];
    const mapKey = `${a.id}:${i.idempotency_key}`;
    const prior = db.keys[mapKey];
    if (prior !== undefined) {
      const e = db.ledger.find((x) => x.id === prior)!;
      if (cents(e.amount) !== signed || e.entry_type !== type) throw new ApiError(409, 'Idempotency key already used for a different operation');
      return { entry: e, balance: balanceOf(db, a.id), replayed: true };
    }
    const bal = db.ledger.filter((e) => e.account_id === a.id).reduce((s, e) => s + cents(e.amount), 0);
    if (signed < 0 && bal + signed < 0) throw new ApiError(409, 'Operation would make the balance negative');
    const entry: LedgerEntry = { id: db.nextId++, account_id: a.id, entry_type: type, amount: fmt(signed), reason: i.reason.trim(), created_at: new Date().toISOString() };
    db.ledger.push(entry);
    db.keys[mapKey] = entry.id;
    audit(db, admin, `funding.${type.toLowerCase()}`, 'trading_account', a.id, { amount: entry.amount, reason: entry.reason, ledger_entry_id: entry.id, login: a.login });
    save(db);
    return { entry, balance: balanceOf(db, a.id), replayed: false };
  },
  async adminAccountLedger(id) {
    const db = load();
    requireAdmin(db);
    anyAccount(db, id);
    return db.ledger.filter((e) => e.account_id === id).reverse();
  },
  async adminTransactions() {
    const db = load();
    requireAdmin(db);
    return [...db.ledger].reverse();
  },
  async adminAuditLogs(action) {
    const db = load();
    requireAdmin(db);
    return db.audit.filter((l) => !action || l.action === action).reverse();
  },
  async adminAccountTypes() {
    const db = load();
    requireAdmin(db);
    return db.accountTypes;
  },
  async adminUpdateAccountType(slug, patch) {
    const db = load();
    const admin = requireAdmin(db);
    const t = db.accountTypes.find((x) => x.slug === slug);
    if (!t) throw new ApiError(404, 'Account type not found');
    decimal(patch.spread_from, 'Spread');
    decimal(patch.commission_per_lot, 'Commission');
    decimal(patch.starting_balance, 'Starting balance');
    if (patch.max_leverage !== undefined && (!Number.isInteger(patch.max_leverage) || patch.max_leverage < 1 || patch.max_leverage > 3000)) throw new ApiError(422, 'Max leverage must be a whole number between 1 and 3000');
    Object.assign(t, patch);
    audit(db, admin, 'account_type.update', 'account_type', slug, patch as Record<string, unknown>);
    save(db);
    return t;
  },
  async adminConditions() {
    const db = load();
    requireAdmin(db);
    return db.instruments;
  },
  async adminUpdateCondition(symbol, patch) {
    const db = load();
    const admin = requireAdmin(db);
    const ins = db.instruments.find((x) => x.symbol === symbol);
    if (!ins) throw new ApiError(404, 'Instrument not found');
    decimal(patch.min_lot, 'Min lot');
    decimal(patch.max_lot, 'Max lot');
    decimal(patch.spread_markup, 'Spread markup');
    const next = { ...ins, ...patch };
    if (Number(next.min_lot) <= 0 || Number(next.min_lot) > Number(next.max_lot)) throw new ApiError(422, 'Min lot must be above zero and not above max lot');
    Object.assign(ins, patch);
    audit(db, admin, 'trading_condition.update', 'instrument', symbol, patch as Record<string, unknown>);
    save(db);
    return ins;
  },
};
