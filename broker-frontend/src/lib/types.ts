// Shapes mirror docs/INTEGRATION_CONTRACT.md. Money values are decimal STRINGS, never floats.
export type Role = 'customer' | 'admin';
export type AccountStatus = 'active' | 'suspended' | 'archived';
export type FundingKind = 'credit' | 'debit' | 'adjust';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: Role;
}

export interface Account {
  id: string; // account UUID, identical in the MT5 app
  login: number; // numeric account number used to log into MT5
  nickname: string | null;
  account_type: string;
  currency: string;
  leverage: number;
  status: AccountStatus;
  broker: string;
  server: string;
  environment: string;
  balance: string;
  created_at: string;
}

export interface LedgerEntry {
  id: number;
  account_id: string;
  entry_type: string;
  amount: string; // signed
  reason: string;
  created_at: string;
}

export interface Dashboard {
  total_balance: string;
  account_count: number;
  accounts: Account[];
}

export interface AccountTypeInfo {
  slug: string;
  name: string;
  description: string;
  max_leverage: number;
  spread_from: string;
  commission_per_lot: string;
  starting_balance: string;
  active?: boolean;
}
export type AccountTypePatch = Partial<Omit<AccountTypeInfo, 'slug' | 'name'>>;

export interface Instrument {
  symbol: string;
  group: string;
  min_lot: string;
  max_lot: string;
  spread_markup: string;
  enabled: boolean;
}
export type InstrumentPatch = Partial<Omit<Instrument, 'symbol' | 'group'>>;

export interface CreateAccountInput {
  account_type: string;
  currency: string;
  leverage: number;
  nickname?: string;
  trading_password: string;
}

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: Role;
  status: string;
  created_at: string;
}

export interface AdminAccount extends Account {
  owner_id: string;
  owner_email: string;
}

export interface AdminDashboard {
  users: number;
  accounts_by_status: Record<string, number>;
  total_virtual_balance: string;
  ledger_entries: number;
}

export interface FundingInput {
  account_id: string;
  amount: string; // decimal string. Positive for credit/debit, signed for adjust
  reason: string; // mandatory
  idempotency_key: string;
}

export interface FundingResult {
  entry: LedgerEntry;
  balance: string;
  replayed: boolean;
}

export interface AuditLog {
  id: number;
  actor_id: string | null;
  actor_email?: string | null;
  action: string;
  entity: string;
  entity_id: string | null;
  meta: Record<string, unknown>;
  ip: string | null;
  created_at: string;
}

export interface Api {
  // customer
  register(i: { email: string; password: string; full_name: string }): Promise<User>;
  login(email: string, password: string): Promise<User>;
  logout(): Promise<void>;
  me(): Promise<User>;
  updateProfile(i: { full_name: string }): Promise<User>;
  changePassword(i: { current_password: string; new_password: string }): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
  dashboard(): Promise<Dashboard>;
  listAccountTypes(): Promise<AccountTypeInfo[]>;
  listAccounts(includeArchived?: boolean): Promise<Account[]>;
  getAccount(id: string): Promise<Account>;
  createAccount(i: CreateAccountInput): Promise<Account>;
  updateAccount(id: string, patch: { nickname?: string; new_trading_password?: string }): Promise<Account>;
  archiveAccount(id: string): Promise<Account>;
  accountLedger(id: string): Promise<LedgerEntry[]>;
  transactions(): Promise<LedgerEntry[]>;
  // administrator
  adminDashboard(): Promise<AdminDashboard>;
  adminUsers(q?: string): Promise<AdminUser[]>;
  adminAccounts(q?: string, status?: string): Promise<AdminAccount[]>;
  adminSetStatus(id: string, action: 'suspend' | 'reactivate', reason: string): Promise<Account>;
  adminFund(kind: FundingKind, i: FundingInput): Promise<FundingResult>;
  adminAccountLedger(id: string): Promise<LedgerEntry[]>;
  adminTransactions(): Promise<LedgerEntry[]>;
  adminAuditLogs(action?: string): Promise<AuditLog[]>;
  adminAccountTypes(): Promise<AccountTypeInfo[]>;
  adminUpdateAccountType(slug: string, patch: AccountTypePatch): Promise<AccountTypeInfo>;
  adminConditions(): Promise<Instrument[]>;
  adminUpdateCondition(symbol: string, patch: InstrumentPatch): Promise<Instrument>;
}
