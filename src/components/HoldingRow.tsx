import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Holding } from '../types';
import { formatCurrency, formatPercent, formatShares } from '../utils/format';

interface Props {
  holding: Holding;
}

export function HoldingRow({ holding }: Props) {
  const isPositive = holding.gain_loss >= 0;
  const gainColor = isPositive ? '#16a34a' : '#dc2626';

  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <Text style={styles.ticker}>{holding.ticker}</Text>
        <Text style={styles.sub}>{formatShares(holding.quantity)} shares · avg {formatCurrency(holding.avg_cost)}</Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.value}>{formatCurrency(holding.current_value)}</Text>
        <Text style={[styles.roi, { color: gainColor }]}>
          {formatCurrency(holding.gain_loss)} ({formatPercent(holding.roi)})
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
    backgroundColor: '#fff',
  },
  left: { flex: 1 },
  right: { alignItems: 'flex-end' },
  ticker: { fontSize: 15, fontWeight: '600', color: '#111' },
  sub: { fontSize: 12, color: '#888', marginTop: 2 },
  value: { fontSize: 15, fontWeight: '600', color: '#111' },
  roi: { fontSize: 12, marginTop: 2 },
});
