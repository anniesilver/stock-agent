import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Trade } from '../types';
import { formatCurrency, formatDate, formatShares } from '../utils/format';
import { useTradeStore } from '../stores/useTradeStore';

interface Props {
  trade: Trade;
}

const BADGE: Record<string, { bg: string; fg: string; label: string }> = {
  buy:          { bg: '#dcfce7', fg: '#16a34a', label: 'BUY' },
  sell:         { bg: '#fee2e2', fg: '#dc2626', label: 'SELL' },
  deposit:      { bg: '#dbeafe', fg: '#2563eb', label: 'DEPOSIT' },
  withdrawal:   { bg: '#fef3c7', fg: '#d97706', label: 'WITHDRAW' },
  price_update: { bg: '#f3f4f6', fg: '#6b7280', label: 'PRICE' },
};

export function TradeCard({ trade }: Props) {
  const remove = useTradeStore((s) => s.remove);
  const badge = BADGE[trade.action] ?? BADGE.buy;
  const isPriceUpdate = trade.action === 'price_update';
  const isCash = trade.action === 'deposit' || trade.action === 'withdrawal';

  const handleDelete = () => {
    Alert.alert('Delete Trade', 'Remove this trade from your history?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => remove(trade.id) },
    ]);
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.badge, { backgroundColor: badge.bg }]}>
          <Text style={[styles.badgeText, { color: badge.fg }]}>{badge.label}</Text>
        </View>
        <Text style={styles.ticker}>{trade.ticker.toUpperCase()}</Text>
        <Text style={styles.date}>{formatDate(trade.traded_at)}</Text>
        <TouchableOpacity onPress={handleDelete} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={styles.deleteBtn}>✕</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.body}>
        {isPriceUpdate ? (
          <Text style={styles.detail}>Price set to {formatCurrency(trade.price)}</Text>
        ) : isCash ? (
          <Text style={styles.detail}>{formatCurrency(trade.price)}</Text>
        ) : (
          <Text style={styles.detail}>
            {formatShares(trade.quantity)} shares @ {formatCurrency(trade.price)}
          </Text>
        )}
        {!isPriceUpdate && !isCash && (
          <Text style={styles.total}>{formatCurrency(trade.quantity * trade.price)}</Text>
        )}
      </View>
      {trade.fee > 0 && (
        <Text style={styles.fee}>Fee: {formatCurrency(trade.fee)}</Text>
      )}
      {trade.notes ? <Text style={styles.notes}>{trade.notes}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 10,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: { fontSize: 11, fontWeight: '700' },
  ticker: { fontSize: 15, fontWeight: '600', flex: 1, color: '#111' },
  date: { fontSize: 12, color: '#888' },
  deleteBtn: { fontSize: 14, color: '#aaa', marginLeft: 8 },
  body: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  detail: { fontSize: 13, color: '#555' },
  total: { fontSize: 14, fontWeight: '600', color: '#111' },
  fee: { fontSize: 12, color: '#aaa', marginTop: 4 },
  notes: { fontSize: 12, color: '#888', marginTop: 4, fontStyle: 'italic' },
});
