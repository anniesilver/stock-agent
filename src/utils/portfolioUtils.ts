import { Trade, Holding, PortfolioStats } from '../types';

/**
 * Compute open holdings from buy/sell trades only.
 * Positions with net quantity = 0 (fully sold) are excluded.
 */
export function computeHoldings(trades: Trade[]): Holding[] {
  const sorted = [...trades].sort(
    (a, b) => new Date(a.traded_at).getTime() - new Date(b.traded_at).getTime()
  );

  const quantityMap: Record<string, number> = {};
  const totalCostMap: Record<string, number> = {};
  const lastPriceMap: Record<string, number> = {};

  for (const trade of sorted) {
    const t = trade.ticker.toUpperCase();

    if (trade.action === 'price_update') {
      lastPriceMap[t] = trade.price;
      continue;
    }

    if (trade.action !== 'buy' && trade.action !== 'sell') continue;

    lastPriceMap[t] = trade.price;

    if (trade.action === 'buy') {
      const prevQty = quantityMap[t] ?? 0;
      const prevCost = totalCostMap[t] ?? 0;
      quantityMap[t] = prevQty + trade.quantity;
      totalCostMap[t] = prevCost + trade.quantity * trade.price;
    } else {
      const prevQty = quantityMap[t] ?? 0;
      const prevCost = totalCostMap[t] ?? 0;
      const avgCost = prevQty > 0 ? prevCost / prevQty : 0;
      const newQty = Math.max(0, prevQty - trade.quantity);
      quantityMap[t] = newQty;
      totalCostMap[t] = newQty * avgCost;
    }
  }

  const holdings: Holding[] = [];
  for (const ticker of Object.keys(quantityMap)) {
    const quantity = quantityMap[ticker];
    if (quantity <= 0) continue;

    const total_cost = totalCostMap[ticker] ?? 0;
    const avg_cost = quantity > 0 ? total_cost / quantity : 0;
    const last_price = lastPriceMap[ticker] ?? avg_cost;
    const current_value = quantity * last_price;
    const gain_loss = current_value - total_cost;
    const roi = total_cost > 0 ? (gain_loss / total_cost) * 100 : 0;

    holdings.push({ ticker, quantity, avg_cost, total_cost, last_price, current_value, gain_loss, roi });
  }

  return holdings.sort((a, b) => b.current_value - a.current_value);
}

/**
 * Compute realized P&L and total ever invested from buy/sell trades.
 *
 * Realized P&L = sum of (sell_price - avg_cost_at_sell) × qty - fee for each sell.
 * Total invested = sum of all buy costs (used as ROI denominator).
 */
export function computeRealized(trades: Trade[]): { realizedPnL: number; totalInvested: number } {
  const sorted = [...trades].sort(
    (a, b) => new Date(a.traded_at).getTime() - new Date(b.traded_at).getTime()
  );

  const quantityMap: Record<string, number> = {};
  const avgCostMap: Record<string, number> = {};
  let realizedPnL = 0;
  let totalInvested = 0;

  for (const trade of sorted) {
    if (trade.action !== 'buy' && trade.action !== 'sell') continue;

    const t = trade.ticker.toUpperCase();

    if (trade.action === 'buy') {
      const prevQty = quantityMap[t] ?? 0;
      const prevAvg = avgCostMap[t] ?? 0;
      const newQty = prevQty + trade.quantity;
      // Weighted average cost basis
      avgCostMap[t] = (prevAvg * prevQty + trade.price * trade.quantity) / newQty;
      quantityMap[t] = newQty;
      totalInvested += trade.quantity * trade.price + trade.fee;
    } else {
      const avgCost = avgCostMap[t] ?? 0;
      realizedPnL += (trade.price - avgCost) * trade.quantity - trade.fee;
      quantityMap[t] = Math.max(0, (quantityMap[t] ?? 0) - trade.quantity);
    }
  }

  return { realizedPnL, totalInvested };
}

/**
 * Cash balance:
 *   + deposits
 *   - withdrawals
 *   - buy cost (qty × price + fee)
 *   + sell proceeds (qty × price - fee)
 */
export function computeCashBalance(trades: Trade[]): number {
  let cash = 0;
  for (const trade of trades) {
    if (trade.action === 'deposit') {
      cash += trade.price;
    } else if (trade.action === 'withdrawal') {
      cash -= trade.price;
    } else if (trade.action === 'buy') {
      cash -= trade.quantity * trade.price + trade.fee;
    } else if (trade.action === 'sell') {
      cash += trade.quantity * trade.price - trade.fee;
    }
  }
  return cash;
}

export function computeStats(
  holdings: Holding[],
  cashBalance: number,
  realizedPnL: number,
  totalInvested: number,
): PortfolioStats {
  const holdings_value = holdings.reduce((s, h) => s + h.current_value, 0);
  const total_cost = holdings.reduce((s, h) => s + h.total_cost, 0);
  const total_value = holdings_value + cashBalance;
  const unrealized_pnl = holdings_value - total_cost;
  const total_gain_loss = unrealized_pnl + realizedPnL;
  const total_roi = totalInvested > 0 ? (total_gain_loss / totalInvested) * 100 : 0;

  return {
    cash_balance: cashBalance,
    holdings_value,
    total_value,
    total_cost,
    unrealized_pnl,
    realized_pnl: realizedPnL,
    total_gain_loss,
    total_roi,
  };
}
