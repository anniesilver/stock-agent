// Run: node scripts/seed.mjs <email> <password>
// Requires Node 18+

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://yqyzunshonthkynzrwut.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_xct-1nn7DHKfZz0auPHzog_4Zbe3h0n';

const [email, password] = process.argv.slice(2);
if (!email || !password) {
  console.error('Usage: node scripts/seed.mjs <email> <password>');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const { data: { user }, error: authError } = await supabase.auth.signInWithPassword({ email, password });
if (authError || !user) {
  console.error('Auth failed:', authError?.message ?? 'no user returned');
  process.exit(1);
}
console.log('Signed in as', user.email, '\n');

// ─── All 19 transactions ──────────────────────────────────────────────────────
//
// Starting-state math (Jul 31, 2025):
//   deposit $3,011.39
//   + PRIOR dummy sell $177  → running cash $3,188.39
//   - AMD  ×2  @ $139.49    = $278.98
//   - KITT ×350 @ $1.40714  ≈ $492.50
//   - MSFT ×2  @ $413.50    = $827.00
//   - U   ×20  @ $34.50     = $690.00
//   = $899.91 starting cash ✓
//
// PRIOR dummy sell: represents $177 realized P&L from pre-history.
// It adds $177 to cash (offset by the reduced deposit) and $177 to realized P&L.
// It creates no holding (sell with no prior buy → qty clamped to 0).

const trades = [
  // ── Jul 31, 2025 — starting state ──────────────────────────────────────────
  {
    ticker: 'CASH', action: 'deposit', quantity: 1, price: 3011.39, fee: 0,
    traded_at: '2025-07-31T08:00:00.000Z',
    notes: 'Initial capital (starting portfolio state)',
  },
  {
    ticker: 'PRIOR', action: 'sell', quantity: 1, price: 177, fee: 0,
    traded_at: '2025-07-31T08:01:00.000Z',
    notes: 'Placeholder for pre-history realized gains ($177)',
  },
  {
    ticker: 'AMD', action: 'buy', quantity: 2, price: 139.49, fee: 0,
    traded_at: '2025-07-31T08:02:00.000Z',
    notes: 'Initial holding',
  },
  {
    ticker: 'KITT', action: 'buy', quantity: 350, price: 1.40714, fee: 0,
    traded_at: '2025-07-31T08:03:00.000Z',
    notes: 'Initial holding',
  },
  {
    ticker: 'MSFT', action: 'buy', quantity: 2, price: 413.50, fee: 0,
    traded_at: '2025-07-31T08:04:00.000Z',
    notes: 'Initial holding',
  },
  {
    ticker: 'U', action: 'buy', quantity: 20, price: 34.50, fee: 0,
    traded_at: '2025-07-31T08:05:00.000Z',
    notes: 'Initial holding',
  },

  // ── Sep 16, 2025 ────────────────────────────────────────────────────────────
  {
    ticker: 'AVGO', action: 'buy', quantity: 2, price: 360, fee: 0,
    traded_at: '2025-09-16T09:00:00.000Z',
    notes: '',
  },
  {
    ticker: 'MSFT', action: 'sell', quantity: 2, price: 515, fee: 0,
    traded_at: '2025-09-16T09:01:00.000Z',
    notes: 'Proceeds $1,030 · cost basis $827 · P&L +$203',
  },
  {
    ticker: 'U', action: 'buy', quantity: 10, price: 32, fee: 0,
    traded_at: '2025-09-16T09:02:00.000Z',
    notes: 'Transaction was missing from original record',
  },

  // ── Sep 27, 2025 ────────────────────────────────────────────────────────────
  {
    ticker: 'AVGO', action: 'buy', quantity: 2, price: 330, fee: 0,
    traded_at: '2025-09-27T09:00:00.000Z',
    notes: '',
  },
  {
    ticker: 'CASH', action: 'withdrawal', quantity: 1, price: 173.67, fee: 0,
    traded_at: '2025-09-27T09:01:00.000Z',
    notes: '240 CAD for personal use',
  },

  // ── Oct 7, 2025 ─────────────────────────────────────────────────────────────
  {
    ticker: 'AMD', action: 'sell', quantity: 2, price: 218, fee: 0,
    traded_at: '2025-10-07T09:00:00.000Z',
    notes: 'Proceeds $436 · cost basis $278.98 · P&L +$157.02',
  },

  // ── Nov 21, 2025 ────────────────────────────────────────────────────────────
  {
    ticker: 'CASH', action: 'deposit', quantity: 1, price: 370, fee: 0,
    traded_at: '2025-11-21T09:00:00.000Z',
    notes: 'Birthday gift from Mom & Grandma',
  },

  // ── Nov 25, 2025 ────────────────────────────────────────────────────────────
  {
    ticker: 'AVGO', action: 'sell', quantity: 4, price: 385, fee: 0,
    traded_at: '2025-11-25T09:00:00.000Z',
    notes: 'Proceeds $1,540 · cost basis $1,380 · P&L +$160',
  },

  // ── Feb 4, 2026 ─────────────────────────────────────────────────────────────
  {
    ticker: 'AVGO', action: 'buy', quantity: 2, price: 318, fee: 0,
    traded_at: '2026-02-04T09:00:00.000Z',
    notes: 'Cost basis corrected from original record',
  },
  {
    ticker: 'U', action: 'buy', quantity: 15, price: 20.20, fee: 0,
    traded_at: '2026-02-04T09:01:00.000Z',
    notes: '',
  },

  // ── Feb 26, 2026 ────────────────────────────────────────────────────────────
  {
    ticker: 'CASH', action: 'deposit', quantity: 1, price: 351, fee: 0,
    traded_at: '2026-02-26T09:00:00.000Z',
    notes: 'Red pocket from Grandma & Uncle (2,400 RMB)',
  },

  // ── Apr 21, 2026 ────────────────────────────────────────────────────────────
  {
    ticker: 'AVGO', action: 'sell', quantity: 1, price: 398, fee: 0,
    traded_at: '2026-04-21T09:00:00.000Z',
    notes: 'Proceeds $398 · cost basis $318 · P&L +$80',
  },

  // ── Apr 24, 2026 ────────────────────────────────────────────────────────────
  {
    ticker: 'GLD', action: 'buy', quantity: 2, price: 433, fee: 0,
    traded_at: '2026-04-24T09:00:00.000Z',
    notes: '',
  },
];

// ─── Insert ───────────────────────────────────────────────────────────────────
let ok = 0;
for (const trade of trades) {
  const { error } = await supabase
    .from('trades')
    .insert([{ ...trade, user_id: user.id }]);

  const label = `${trade.traded_at.slice(0, 10)}  ${trade.action.padEnd(10)}  ${trade.ticker}`;
  if (error) {
    console.error(`✗  ${label}  →  ${error.message}`);
  } else {
    console.log(`✓  ${label}`);
    ok++;
  }
}

console.log(`\n${ok}/${trades.length} transactions inserted.`);

await supabase.auth.signOut();
