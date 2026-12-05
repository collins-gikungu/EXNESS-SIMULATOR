import type { AccountTypeInfo } from './types';

export const DISCLAIMER =
  'Independent trading simulator. Not affiliated with or endorsed by Exness or MetaQuotes. All accounts, trades and balances are simulated.';

export const BROKER = { name: 'Exness Simulator', server: 'Exness-MT5-Simulator', environment: 'SIMULATED' };

// Illustrative values. Final values come from the simulator configuration (admin account-type management).
export const ACCOUNT_TYPES: AccountTypeInfo[] = [
  { slug: 'standard', name: 'Standard', description: 'A simple starting point with no commission.', max_leverage: 2000, spread_from: '0.2', commission_per_lot: '0', starting_balance: '10000.00' },
  { slug: 'pro', name: 'Pro', description: 'Tighter spreads and no commission.', max_leverage: 2000, spread_from: '0.1', commission_per_lot: '0', starting_balance: '10000.00' },
  { slug: 'raw_spread', name: 'Raw Spread', description: 'Raw spreads with a fixed commission per lot.', max_leverage: 2000, spread_from: '0.0', commission_per_lot: '3.50', starting_balance: '10000.00' },
  { slug: 'zero', name: 'Zero', description: 'Zero spread on selected instruments, plus commission.', max_leverage: 2000, spread_from: '0.0', commission_per_lot: '0.20', starting_balance: '10000.00' },
];

export const typeName = (slug: string) => ACCOUNT_TYPES.find((t) => t.slug === slug)?.name ?? slug;

export const LEVERAGE_OPTIONS = [1, 5, 10, 20, 30, 50, 100, 200, 500, 1000, 2000];

export const MARKETS = [
  { name: 'Forex', blurb: 'Major, minor and exotic currency pairs.', examples: ['EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD'] },
  { name: 'Metals', blurb: 'Gold and silver quoted against the US dollar.', examples: ['XAUUSD', 'XAGUSD'] },
  { name: 'Indices', blurb: 'Simulated cash indices from major economies.', examples: ['US30', 'US500', 'NAS100', 'GER40', 'UK100'] },
  { name: 'Energies', blurb: 'Simulated crude oil contracts.', examples: ['USOIL', 'UKOIL'] },
  { name: 'Crypto', blurb: 'Simulated crypto pairs against the US dollar.', examples: ['BTCUSD', 'ETHUSD'] },
];

// Illustrative simulator values only. Real values come from the trading conditions configuration.
export const INSTRUMENTS = [
  { s: 'XAUUSD', n: 'Gold vs US Dollar', spread: '1.8', cat: 'Metals' },
  { s: 'USOIL', n: 'Crude oil', spread: '2.5', cat: 'Energies' },
  { s: 'EURUSD', n: 'Euro vs US Dollar', spread: '0.8', cat: 'Currencies' },
  { s: 'US30', n: 'US Wall Street 30 index', spread: '2.0', cat: 'Indices' },
  { s: 'BTCUSD', n: 'Bitcoin vs US Dollar', spread: '12.0', cat: 'Crypto' },
];

export const FAQ = [
  { q: 'Is this real money?', a: 'No. Every balance, trade, profit and loss on this platform is simulated. There are no deposits, withdrawals or payment services.' },
  { q: 'Is this the official Exness website?', a: 'No. This is an independent simulator inspired by broker workflows. It is not affiliated with or endorsed by Exness or MetaQuotes.' },
  { q: 'How do I connect to the MT5 Simulator?', a: 'Open a trading account here, then in the MT5 Simulator choose Connect with an existing trade account and enter the Broker, Server, Login and your trading password shown in your account details.' },
  { q: 'Can I have more than one trading account?', a: 'Yes. Open as many simulated accounts as you like, each with its own login, type, leverage and trading password.' },
  { q: 'Where does my starting balance come from?', a: 'New accounts receive a starting balance recorded as the first entry in the account ledger. Administrators can credit or debit funds with a recorded reason.' },
  { q: 'I forgot my trading password.', a: 'Open the account in your Personal Area and use Reset trading password in the account settings.' },
];
