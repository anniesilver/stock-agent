export type TradeAction = 'buy' | 'sell';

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
  total_cost: number;
  total_value: number;
  total_gain_loss: number;
  total_roi: number;
}
