import React, { useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { useTradeStore } from '../stores/useTradeStore';
import { HoldingRow } from '../components/HoldingRow';
import { StatBadge } from '../components/StatBadge';
import { formatCurrency, formatPercent } from '../utils/format';

export function PortfolioScreen() {
  const { holdings, stats, loading, load } = useTradeStore();

  useEffect(() => { load(); }, []);

  const gainColor = stats.total_gain_loss >= 0 ? '#16a34a' : '#dc2626';

  return (
    <View style={styles.container}>
      {/* Stats bar */}
      <View style={styles.statsCard}>
        <StatBadge
          label="Account Value"
          value={formatCurrency(stats.total_value)}
        />
        <View style={styles.divider} />
        <StatBadge
          label="Total Cost"
          value={formatCurrency(stats.total_cost)}
        />
        <View style={styles.divider} />
        <StatBadge
          label="Total ROI"
          value={formatPercent(stats.total_roi)}
          valueColor={gainColor}
        />
      </View>

      <View style={styles.gainRow}>
        <Text style={[styles.gainText, { color: gainColor }]}>
          {stats.total_gain_loss >= 0 ? '+' : ''}{formatCurrency(stats.total_gain_loss)} overall
        </Text>
      </View>

      {/* Holdings list */}
      {loading ? (
        <ActivityIndicator style={styles.loader} />
      ) : holdings.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No open positions</Text>
          <Text style={styles.emptySubText}>Add your first trade in the Add Trade tab</Text>
        </View>
      ) : (
        <FlatList
          data={holdings}
          keyExtractor={(h) => h.ticker}
          renderItem={({ item }) => <HoldingRow holding={item} />}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  divider: { width: StyleSheet.hairlineWidth, backgroundColor: '#e5e7eb', marginVertical: 12 },
  gainRow: { alignItems: 'center', marginTop: 10, marginBottom: 4 },
  gainText: { fontSize: 13, fontWeight: '500' },
  loader: { marginTop: 60 },
  list: { paddingBottom: 20 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 16, color: '#555', fontWeight: '500' },
  emptySubText: { fontSize: 13, color: '#aaa', marginTop: 6 },
});
