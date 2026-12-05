import { describe, expect, it } from 'vitest';
import { ACCOUNT_TYPES, BROKER, DISCLAIMER, LEVERAGE_OPTIONS, typeName } from '../src/lib/content';
import { money } from '../src/lib/format';

describe('required branding and identity', () => {
  it('uses the required disclaimer verbatim', () => {
    expect(DISCLAIMER).toBe(
      'Independent trading simulator. Not affiliated with or endorsed by Exness or MetaQuotes. All accounts, trades and balances are simulated.',
    );
  });

  it('uses the required broker identity', () => {
    expect(BROKER).toEqual({ name: 'Exness Simulator', server: 'Exness-MT5-Simulator', environment: 'SIMULATED' });
  });
});

describe('static content', () => {
  it('has unique account type slugs with decimal-string money fields', () => {
    const slugs = ACCOUNT_TYPES.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const t of ACCOUNT_TYPES) {
      expect(t.starting_balance).toMatch(/^\d+(\.\d+)?$/);
      expect(t.commission_per_lot).toMatch(/^\d+(\.\d+)?$/);
      expect(t.spread_from).toMatch(/^\d+(\.\d+)?$/);
      expect(LEVERAGE_OPTIONS).toContain(t.max_leverage);
    }
  });

  it('maps account type slugs to names with a safe fallback', () => {
    expect(typeName('raw_spread')).toBe('Raw Spread');
    expect(typeName('unknown')).toBe('unknown');
  });

  it('formats money', () => {
    expect(money('10000.00')).toBe('$10,000.00');
    expect(money('-10.5')).toBe('-$10.50');
  });
});
