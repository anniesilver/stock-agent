import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl,
  Modal, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { useTradeStore } from '../stores/useTradeStore';
import { HoldingRow } from '../components/HoldingRow';
import { StatBadge } from '../components/StatBadge';
import { formatCurrency, formatPercent } from '../utils/format';
import { Holding } from '../types';

export function PortfolioScreen() {
  const { holdings, stats, loading, load, add } = useTradeStore();
  const [editingHolding, setEditingHolding] = useState<Holding | null>(null);
  const [priceInput, setPriceInput] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => { load(); }, []);

  const openPriceModal = (holding: Holding) => {
    setPriceInput(holding.last_price.toFixed(2));
    setEditingHolding(holding);
  };

  const closePriceModal = () => {
    setEditingHolding(null);
    setPriceInput('');
  };

  const handleSavePrice = async () => {
    if (!editingHolding) return;
    const price = parseFloat(priceInput);
    if (isNaN(price) || price <= 0) {
      Alert.alert('Invalid price', 'Please enter a positive number.');
      return;
    }
    setSaving(true);
    try {
      await add({
        ticker: editingHolding.ticker,
        action: 'price_update',
        quantity: 0,
        price,
        fee: 0,
        traded_at: new Date().toISOString(),
        notes: '',
      });
      closePriceModal();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  const roiColor = stats.total_roi >= 0 ? '#16a34a' : '#dc2626';
  const realizedColor = stats.realized_pnl >= 0 ? '#16a34a' : '#dc2626';
  const unrealizedColor = stats.unrealized_pnl >= 0 ? '#16a34a' : '#dc2626';

  const pnlSign = (v: number) => v >= 0 ? '+' : '';

  return (
    <View style={styles.container}>

      {/* Total portfolio value */}
      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Total Portfolio Value</Text>
        <Text style={styles.totalValue}>{formatCurrency(stats.total_value)}</Text>
        <Text style={[styles.totalRoi, { color: stats.total_roi >= 0 ? 'rgba(255,255,255,0.9)' : '#fca5a5' }]}>
          {pnlSign(stats.total_gain_loss)}{formatCurrency(stats.total_gain_loss)}
          {'  '}{formatPercent(stats.total_roi)} overall
        </Text>
      </View>

      {/* Cash + Holdings breakdown */}
      <View style={styles.statsCard}>
        <StatBadge label="Cash" value={formatCurrency(stats.cash_balance)} />
        <View style={styles.divider} />
        <StatBadge label="Holdings" value={formatCurrency(stats.holdings_value)} />
        <View style={styles.divider} />
        <StatBadge label="ROI" value={formatPercent(stats.total_roi)} valueColor={roiColor} />
      </View>

      {/* Realized / Unrealized P&L */}
      <View style={styles.pnlRow}>
        <View style={styles.pnlItem}>
          <Text style={styles.pnlLabel}>Realized</Text>
          <Text style={[styles.pnlValue, { color: realizedColor }]}>
            {pnlSign(stats.realized_pnl)}{formatCurrency(stats.realized_pnl)}
          </Text>
        </View>
        <View style={styles.pnlSep} />
        <View style={styles.pnlItem}>
          <Text style={styles.pnlLabel}>Unrealized</Text>
          <Text style={[styles.pnlValue, { color: unrealizedColor }]}>
            {pnlSign(stats.unrealized_pnl)}{formatCurrency(stats.unrealized_pnl)}
          </Text>
        </View>
      </View>

      {/* Holdings list */}
      {loading ? (
        <ActivityIndicator style={styles.loader} />
      ) : holdings.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No open positions</Text>
          <Text style={styles.emptySubText}>Deposit cash or add a trade to get started</Text>
        </View>
      ) : (
        <FlatList
          data={holdings}
          keyExtractor={(h) => h.ticker}
          renderItem={({ item }) => (
            <HoldingRow holding={item} onPressPrice={() => openPriceModal(item)} />
          )}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
          contentContainerStyle={styles.list}
        />
      )}

      {/* Price update modal */}
      <Modal visible={!!editingHolding} transparent animationType="fade" onRequestClose={closePriceModal}>
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Update Price</Text>
            <Text style={styles.modalSub}>{editingHolding?.ticker} — current price per share</Text>
            <TextInput
              style={styles.modalInput}
              value={priceInput}
              onChangeText={setPriceInput}
              keyboardType="decimal-pad"
              selectTextOnFocus
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={closePriceModal}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, saving && { opacity: 0.6 }]}
                onPress={handleSavePrice}
                disabled={saving}
              >
                <Text style={styles.saveText}>{saving ? 'Saving…' : 'Save'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  totalCard: {
    alignItems: 'center',
    backgroundColor: '#2563eb',
    paddingVertical: 20,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 14,
  },
  totalLabel: { fontSize: 12, color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase', letterSpacing: 0.5 },
  totalValue: { fontSize: 32, fontWeight: '700', color: '#fff', marginTop: 4 },
  totalRoi: { fontSize: 13, marginTop: 6 },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  divider: { width: StyleSheet.hairlineWidth, backgroundColor: '#e5e7eb', marginVertical: 12 },
  pnlRow: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  pnlItem: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  pnlSep: { width: StyleSheet.hairlineWidth, backgroundColor: '#e5e7eb', marginVertical: 12 },
  pnlLabel: { fontSize: 11, color: '#888', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  pnlValue: { fontSize: 15, fontWeight: '600' },
  loader: { marginTop: 60 },
  list: { paddingTop: 12, paddingBottom: 20 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 16, color: '#555', fontWeight: '500' },
  emptySubText: { fontSize: 13, color: '#aaa', marginTop: 6 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
  },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#111', marginBottom: 4 },
  modalSub: { fontSize: 13, color: '#888', marginBottom: 16 },
  modalInput: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 20,
    fontWeight: '600',
    color: '#111',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalButtons: { flexDirection: 'row', gap: 12 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
  },
  cancelText: { fontSize: 15, color: '#555', fontWeight: '600' },
  saveBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#2563eb',
    alignItems: 'center',
  },
  saveText: { fontSize: 15, color: '#fff', fontWeight: '700' },
});
