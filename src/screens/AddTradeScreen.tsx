import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useTradeStore } from '../stores/useTradeStore';
import { TradeAction } from '../types';

export function AddTradeScreen() {
  const add = useTradeStore((s) => s.add);
  const [action, setAction] = useState<TradeAction>('buy');
  const [ticker, setTicker] = useState('');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [fee, setFee] = useState('');
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setTicker('');
    setQuantity('');
    setPrice('');
    setFee('');
    setDate(new Date());
    setNotes('');
    setAction('buy');
  };

  const onDateChange = (event: DateTimePickerEvent, selected?: Date) => {
    // On Android the picker closes itself; on iOS it stays open until dismissed
    if (Platform.OS === 'android') setShowPicker(false);
    if (selected) setDate(selected);
  };

  const formattedDate = date.toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });

  const handleSubmit = async () => {
    if (!ticker.trim()) return Alert.alert('Missing field', 'Ticker symbol is required.');
    if (!quantity || isNaN(Number(quantity)) || Number(quantity) <= 0)
      return Alert.alert('Invalid quantity', 'Enter a positive number of shares.');
    if (!price || isNaN(Number(price)) || Number(price) <= 0)
      return Alert.alert('Invalid price', 'Enter a valid price per share.');

    setSaving(true);
    try {
      await add({
        ticker: ticker.trim().toUpperCase(),
        action,
        quantity: Number(quantity),
        price: Number(price),
        fee: fee ? Number(fee) : 0,
        traded_at: date.toISOString(),
        notes: notes.trim(),
      });
      Alert.alert('Trade saved', `${action.toUpperCase()} ${quantity} ${ticker.toUpperCase()} recorded.`);
      reset();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        {/* Buy / Sell toggle */}
        <View style={styles.toggle}>
          {(['buy', 'sell'] as TradeAction[]).map((a) => (
            <TouchableOpacity
              key={a}
              style={[styles.toggleBtn, action === a && (a === 'buy' ? styles.activeBuy : styles.activeSell)]}
              onPress={() => setAction(a)}
            >
              <Text style={[styles.toggleText, action === a && styles.activeToggleText]}>
                {a.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Field label="Ticker Symbol *" placeholder="e.g. AAPL" value={ticker} onChangeText={setTicker} autoCapitalize="characters" />
        <Field label="Shares *" placeholder="e.g. 10" value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" />
        <Field label="Price per Share *" placeholder="e.g. 182.50" value={price} onChangeText={setPrice} keyboardType="decimal-pad" />

        {/* Date picker */}
        <View style={styles.field}>
          <Text style={styles.label}>Date *</Text>
          <TouchableOpacity style={styles.dateBtn} onPress={() => setShowPicker(true)}>
            <Text style={styles.dateBtnText}>{formattedDate}</Text>
            <Text style={styles.dateIcon}>📅</Text>
          </TouchableOpacity>
        </View>

        {/* iOS: inline picker shown below the button; Android: modal */}
        {showPicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            maximumDate={new Date()}
            onChange={onDateChange}
          />
        )}
        {/* iOS dismiss button */}
        {showPicker && Platform.OS === 'ios' && (
          <TouchableOpacity style={styles.pickerDone} onPress={() => setShowPicker(false)}>
            <Text style={styles.pickerDoneText}>Done</Text>
          </TouchableOpacity>
        )}

        <Field label="Fee (optional)" placeholder="e.g. 1.00" value={fee} onChangeText={setFee} keyboardType="decimal-pad" />
        <Field label="Notes (optional)" placeholder="Any memo…" value={notes} onChangeText={setNotes} multiline />

        <View style={styles.summary}>
          {ticker && quantity && price ? (
            <Text style={styles.summaryText}>
              Total: ${(Number(quantity) * Number(price) || 0).toFixed(2)}
              {fee ? ` + $${Number(fee).toFixed(2)} fee` : ''}
            </Text>
          ) : null}
        </View>

        <TouchableOpacity
          style={[styles.submitBtn, saving && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitText}>Save Trade</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({
  label, placeholder, value, onChangeText, keyboardType = 'default', autoCapitalize = 'none', multiline = false,
}: {
  label: string; placeholder: string; value: string;
  onChangeText: (v: string) => void; keyboardType?: any;
  autoCapitalize?: any; multiline?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.inputMulti]}
        placeholder={placeholder}
        placeholderTextColor="#bbb"
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        multiline={multiline}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  content: { padding: 16, paddingBottom: 40 },
  toggle: { flexDirection: 'row', marginBottom: 20, borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: '#e5e7eb' },
  toggleBtn: { flex: 1, paddingVertical: 12, alignItems: 'center', backgroundColor: '#fff' },
  activeBuy: { backgroundColor: '#16a34a' },
  activeSell: { backgroundColor: '#dc2626' },
  toggleText: { fontWeight: '600', color: '#888', fontSize: 15 },
  activeToggleText: { color: '#fff' },
  field: { marginBottom: 14 },
  label: { fontSize: 12, color: '#555', marginBottom: 6, fontWeight: '500' },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#111',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#e5e7eb',
  },
  inputMulti: { minHeight: 80, textAlignVertical: 'top' },
  dateBtn: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#e5e7eb',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateBtnText: { fontSize: 15, color: '#111' },
  dateIcon: { fontSize: 16 },
  pickerDone: { alignItems: 'flex-end', paddingHorizontal: 4, marginBottom: 8 },
  pickerDoneText: { color: '#2563eb', fontWeight: '600', fontSize: 15 },
  summary: { alignItems: 'center', marginVertical: 8 },
  summaryText: { fontSize: 14, color: '#555', fontWeight: '500' },
  submitBtn: {
    backgroundColor: '#2563eb',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
