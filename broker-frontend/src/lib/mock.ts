// Browser-only stand-in for the backend so the UI can be built and demoed with no server.
// NOT secure and NOT shared: data lives in localStorage. Never used when NEXT_PUBLIC_USE_MOCK=false.
import { ACCOUNT_TYPES, BROKER } from './content';
import { ApiError } from './errors';
import type { Account, Api, LedgerEntry, User } from './types';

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
}

const KEY = 'exs_mock_db_v1';
const empty = (): Db => ({ users: [], accounts: [], ledger: [], session: null, nextId: 1 });
const load = (): Db => {
  if (typeof window === 'undefined') return empty();
  const raw = window.localStorage.getItem(KEY);
  return raw ? (JSON.parse(raw) as Db) : empty();
};
const save = (db: Db) => window.localStorage.setItem(KEY, JSON.stringify(db));

async function sha(s: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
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

function current(db: Db): MockUser {
  const u = db.users.find((x) => x.id === db.session);
  if (!u) throw new ApiError(401, 'Not authenticated');
  return u;
}
function owned(db: Db, id: string): MockAccount {
  const u = current(db);
  const a = db.accounts.find((x) => x.id === id && x.owner === u.id);
  if (!a) throw new ApiError(404, 'Account not found');
  return a;
}

export const mockApi: Api = {
  async register(i) {
    const db = load();
    const email = i.email.trim().toLowerCase();
    if (db.users.some((u) => u.email === email)) throw new ApiError(409, 'An account with this email already exists');
    if (i.password.length < 8) throw new ApiError(422, 'Password must be at least 8 characters');
    const u: MockUser = { id: crypto.randomUUID(), email, full_name: i.full_name.trim(), role: 'customer', pw: await sha(i.password) };
    db.users.push(u);
    save(db);
    return strip(u);
  },
  async login(email, password) {
    const db = load();
    const u = db.users.find((x) => x.email === email.trim().toLowerCase());
    if (!u || u.pw !== (await sha(password))) throw new ApiError(401, 'Invalid email or password');
    db.session = u.id;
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
    const t = ACCOUNT_TYPES.find((x) => x.slug === i.account_type);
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
    db.ledger.push({ id: db.nextId++, account_id: id, entry_type: 'INITIAL_FUNDING', amount: t.starting_balance, reason: 'Initial virtual funding', created_at: now });
    save(db);
    return pub(db, acct);
  },
  async updateAccount(id, patch) {
    const db = load();
    const a = owned(db, id);
    if (a.status === 'archived') throw new ApiError(409, 'Account is archived');
    if (patch.nickname !== undefined) a.nickname = patch.nickname.trim() || null;
    if (patch.new_trading_password !== undefined && patch.new_trading_password.length < 8) throw new ApiError(422, 'Trading password must be at least 8 characters');
    save(db);
    return pub(db, a);
  },
  async archiveAccount(id) {
    const db = load();
    const a = owned(db, id);
    a.status = 'archived';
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
};
