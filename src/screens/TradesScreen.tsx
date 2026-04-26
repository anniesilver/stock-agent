import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, ActivityIndicator,
  RefreshControl, TextInput,
} from 'react-native';
import { useTradeStore } from '../stores/useTradeStore';
import { TradeCard } from '../components/TradeCard';

export function TradesScreen() {
  const { trades, loading, load } = useTradeStore();
  const [filter, setFilter] = useState('');

  useEffect(() => { load(); }, []);

  const filtered = filter.trim()
    ? trades.filter((t) => t.ticker.toUpperCase().includes(filter.toUpperCase()))
    : trades;

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="Filter by ticker…"
          placeholderTextColor="#aaa"
          value={filter}
          onChangeText={setFilter}
          autoCapitalize="characters"
        />
      </View>

      {loading ? (
        <ActivityIndicator style={styles.loader} />
      ) : filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No trades found</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(t) => t.id}
          renderItem={({ item }) => <TradeCard trade={item} />}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  searchBar: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  searchInput: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: '#111',
  },
  loader: { marginTop: 60 },
  list: { paddingTop: 8, paddingBottom: 20 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 15, color: '#888' },
});
