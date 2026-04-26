import { create } from 'zustand';
import { Trade, NewTrade, Holding, PortfolioStats } from '../types';
import { fetchTrades, addTrade, deleteTrade } from '../services/tradeService';
import { computeHoldings, computeCashBalance, computeRealized, computeStats } from '../utils/portfolioUtils';

interface TradeState {
  trades: Trade[];
  holdings: Holding[];
  stats: PortfolioStats;
  loading: boolean;
  error: string | null;
  load: () => Promise<void>;
  add: (trade: NewTrade) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

const emptyStats: PortfolioStats = {
  cash_balance: 0,
  holdings_value: 0,
  total_value: 0,
  total_cost: 0,
  unrealized_pnl: 0,
  realized_pnl: 0,
  total_gain_loss: 0,
  total_roi: 0,
};

function derive(trades: Trade[]) {
  const holdings = computeHoldings(trades);
  const cashBalance = computeCashBalance(trades);
  const { realizedPnL, totalInvested } = computeRealized(trades);
  const stats = computeStats(holdings, cashBalance, realizedPnL, totalInvested);
  return { holdings, stats };
}

export const useTradeStore = create<TradeState>((set, get) => ({
  trades: [],
  holdings: [],
  stats: emptyStats,
  loading: false,
  error: null,

  load: async () => {
    set({ loading: true, error: null });
    try {
      const trades = await fetchTrades();
      set({ trades, ...derive(trades), loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  add: async (trade: NewTrade) => {
    const newTrade = await addTrade(trade);
    const trades = [newTrade, ...get().trades];
    set({ trades, ...derive(trades) });
  },

  remove: async (id: string) => {
    const trades = get().trades.filter((t) => t.id !== id);
    await deleteTrade(id);
    set({ trades, ...derive(trades) });
  },
}));
