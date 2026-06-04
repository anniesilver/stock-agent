export type TradeAction = 'buy' | 'sell' | 'deposit' | 'withdrawal' | 'price_update';

export interface Trade {
  id: string;
  user_id: string;
  ticker: string;
  action: TradeAction;
  quantity: number;
  price: number;
  fee: number;
  traded_at: string; // ISO string
  notes: string;
  created_at: string;
}

export interface NewTrade {
  ticker: string;
  action: TradeAction;
  quantity: number;
  price: number;
  fee: number;
  traded_at: string;
  notes: string;
}

export interface Holding {
  ticker: string;
  quantity: number;       // net shares held
  avg_cost: number;       // weighted avg buy price
  total_cost: number;     // quantity × avg_cost
  last_price: number;     // price from most recent trade of this ticker
  current_value: number;  // quantity × last_price
  gain_loss: number;      // current_value - total_cost
  roi: number;            // gain_loss / total_cost × 100
}

export interface PortfolioStats {
  cash_balance: number;
  holdings_value: number;  // market value of open positions
  total_value: number;     // holdings_value + cash_balance
  total_cost: number;      // cost basis of open positions
  unrealized_pnl: number;  // gain/loss on open positions
  realized_pnl: number;    // gain/loss from fully/partially closed positions
  total_gain_loss: number; // unrealized + realized
  total_roi: number;       // total_gain_loss / total_ever_invested × 100
}
