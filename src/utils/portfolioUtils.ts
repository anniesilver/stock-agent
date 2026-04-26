import { Trade, Holding, PortfolioStats } from '../types';

/**
 * Compute holdings and portfolio stats from a list of trades.
 * - Holdings only include tickers with net positive quantity (open positions).
 * - avg_cost is the weighted average of buy prices.
 * - last_price is the price from the most recent trade for that ticker.
 * - current_value = quantity × last_price
 * - ROI is based on cost basis vs current value.
 */
export function computeHoldings(trades: Trade[]): Holding[] {
  // Sort trades oldest-first so we process in order
  const sorted = [...trades].sort(
    (a, b) => new Date(a.traded_at).getTime() - new Date(b.traded_at).getTime()
  );

  const quantityMap: Record<string, number> = {};
  const totalCostMap: Record<string, number> = {}; // total $ paid for current shares
  const lastPriceMap: Record<string, number> = {};

  for (const trade of sorted) {
    const t = trade.ticker.toUpperCase();
    const qty = trade.quantity;
    const price = trade.price;

    lastPriceMap[t] = price;

    if (trade.action === 'buy') {
      const prevQty = quantityMap[t] ?? 0;
      const prevCost = totalCostMap[t] ?? 0;
      quantityMap[t] = prevQty + qty;
      totalCostMap[t] = prevCost + qty * price;
    } else {
      // sell: reduce quantity proportionally (FIFO-equivalent avg cost)
      const prevQty = quantityMap[t] ?? 0;
      const prevCost = totalCostMap[t] ?? 0;
      const avgCost = prevQty > 0 ? prevCost / prevQty : 0;
      const newQty = Math.max(0, prevQty - qty);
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

export function computeStats(holdings: Holding[]): PortfolioStats {
  const total_cost = holdings.reduce((s, h) => s + h.total_cost, 0);
  const total_value = holdings.reduce((s, h) => s + h.current_value, 0);
  const total_gain_loss = total_value - total_cost;
  const total_roi = total_cost > 0 ? (total_gain_loss / total_cost) * 100 : 0;
  return { total_cost, total_value, total_gain_loss, total_roi };
}
