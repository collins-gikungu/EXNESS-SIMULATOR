// Shapes mirror docs/INTEGRATION_CONTRACT.md. Money values are decimal STRINGS, never floats.
export type Role = 'customer' | 'admin';
export type AccountStatus = 'active' | 'suspended' | 'archived';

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
}

export interface CreateAccountInput {
  account_type: string;
  currency: string;
  leverage: number;
  nickname?: string;
  trading_password: string;
}

export interface Api {
  register(i: { email: string; password: string; full_name: string }): Promise<User>;
  login(email: string, password: string): Promise<User>;
  logout(): Promise<void>;
  me(): Promise<User>;
  requestPasswordReset(email: string): Promise<void>;
  dashboard(): Promise<Dashboard>;
  listAccounts(includeArchived?: boolean): Promise<Account[]>;
  getAccount(id: string): Promise<Account>;
  createAccount(i: CreateAccountInput): Promise<Account>;
  updateAccount(id: string, patch: { nickname?: string; new_trading_password?: string }): Promise<Account>;
  archiveAccount(id: string): Promise<Account>;
  accountLedger(id: string): Promise<LedgerEntry[]>;
  transactions(): Promise<LedgerEntry[]>;
}
