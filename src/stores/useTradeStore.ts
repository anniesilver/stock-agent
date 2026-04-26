import { create } from 'zustand';
import { Trade, NewTrade, Holding, PortfolioStats } from '../types';
import { fetchTrades, addTrade, deleteTrade } from '../services/tradeService';
import { computeHoldings, computeStats } from '../utils/portfolioUtils';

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
  total_cost: 0,
  total_value: 0,
  total_gain_loss: 0,
  total_roi: 0,
};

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
      const holdings = computeHoldings(trades);
      const stats = computeStats(holdings);
      set({ trades, holdings, stats, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  add: async (trade: NewTrade) => {
    const newTrade = await addTrade(trade);
    const trades = [newTrade, ...get().trades];
    const holdings = computeHoldings(trades);
    const stats = computeStats(holdings);
    set({ trades, holdings, stats });
  },

  remove: async (id: string) => {
    await deleteTrade(id);
    const trades = get().trades.filter((t) => t.id !== id);
    const holdings = computeHoldings(trades);
    const stats = computeStats(holdings);
    set({ trades, holdings, stats });
  },
}));
