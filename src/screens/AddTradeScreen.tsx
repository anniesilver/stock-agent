import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useTradeStore } from '../stores/useTradeStore';
import { TradeAction } from '../types';

const ACTIONS: { value: TradeAction; label: string }[] = [
  { value: 'buy',        label: 'BUY'      },
  { value: 'sell',       label: 'SELL'     },
  { value: 'deposit',    label: 'DEPOSIT'  },
  { value: 'withdrawal', label: 'WITHDRAW' },
];

const ACTION_COLORS: Record<TradeAction, string> = {
  buy:        '#16a34a',
  sell:       '#dc2626',
  deposit:    '#2563eb',
  withdrawal: '#d97706',
};

export function AddTradeScreen() {
  const add = useTradeStore((s) => s.add);
  const [action, setAction] = useState<TradeAction>('buy');
  const [ticker, setTicker] = useState('');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [amount, setAmount] = useState(''); // used for deposit/withdrawal
  const [fee, setFee] = useState('');
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const isCash = action === 'deposit' || action === 'withdrawal';

  const reset = () => {
    setTicker('');
    setQuantity('');
    setPrice('');
    setAmount('');
    setFee('');
    setDate(new Date());
    setNotes('');
    setAction('buy');
  };

  const onDateChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setShowPicker(false);
    if (selected) setDate(selected);
  };

  const formattedDate = date.toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });

  const handleSubmit = async () => {
    if (isCash) {
      if (!amount || isNaN(Number(amount)) || Number(amount) <= 0)
        return Alert.alert('Invalid amount', 'Enter a positive cash amount.');
    } else {
      if (!ticker.trim())
        return Alert.alert('Missing field', 'Ticker symbol is required.');
      if (!quantity || isNaN(Number(quantity)) || Number(quantity) <= 0)
        return Alert.alert('Invalid quantity', 'Enter a positive number of shares.');
      if (!price || isNaN(Number(price)) || Number(price) <= 0)
        return Alert.alert('Invalid price', 'Enter a valid price per share.');
    }

    setSaving(true);
    try {
      await add({
        ticker: isCash ? 'CASH' : ticker.trim().toUpperCase(),
        action,
        quantity: 1,
        price: isCash ? Number(amount) : Number(price),
        fee: isCash ? 0 : (fee ? Number(fee) : 0),
        traded_at: date.toISOString(),
        notes: notes.trim(),
        // quantity is stored separately for stock trades
        ...(isCash ? {} : { quantity: Number(quantity) }),
      });
      const label = isCash
        ? `${action === 'deposit' ? 'Deposit' : 'Withdrawal'} of ${amount} recorded.`
        : `${action.toUpperCase()} ${quantity} ${ticker.toUpperCase()} recorded.`;
      Alert.alert('Saved', label);
      reset();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  const activeColor = ACTION_COLORS[action];

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        {/* Action toggle */}
        <View style={styles.toggle}>
          {ACTIONS.map((a) => (
            <TouchableOpacity
              key={a.value}
              style={[styles.toggleBtn, action === a.value && { backgroundColor: ACTION_COLORS[a.value] }]}
              onPress={() => setAction(a.value)}
            >
              <Text style={[styles.toggleText, action === a.value && styles.activeToggleText]}>
                {a.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Stock trade fields */}
        {!isCash && (
          <>
            <Field label="Ticker Symbol *" placeholder="e.g. AAPL" value={ticker} onChangeText={setTicker} autoCapitalize="characters" />
            <Field label="Shares *" placeholder="e.g. 10" value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" />
            <Field label="Price per Share *" placeholder="e.g. 182.50" value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
          </>
        )}

        {/* Cash fields */}
        {isCash && (
          <Field
            label={action === 'deposit' ? 'Deposit Amount *' : 'Withdrawal Amount *'}
            placeholder="e.g. 5000.00"
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
          />
        )}

        {/* Date picker */}
        <View style={styles.field}>
          <Text style={styles.label}>Date *</Text>
          <TouchableOpacity style={styles.dateBtn} onPress={() => setShowPicker(true)}>
            <Text style={styles.dateBtnText}>{formattedDate}</Text>
            <Text style={styles.dateIcon}>📅</Text>
          </TouchableOpacity>
        </View>
        {showPicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            maximumDate={new Date()}
            onChange={onDateChange}
          />
        )}
        {showPicker && Platform.OS === 'ios' && (
          <TouchableOpacity style={styles.pickerDone} onPress={() => setShowPicker(false)}>
            <Text style={styles.pickerDoneText}>Done</Text>
          </TouchableOpacity>
        )}

        {!isCash && (
          <Field label="Fee (optional)" placeholder="e.g. 1.00" value={fee} onChangeText={setFee} keyboardType="decimal-pad" />
        )}
        <Field label="Notes (optional)" placeholder="Any memo…" value={notes} onChangeText={setNotes} multiline />

        {/* Summary */}
        {!isCash && ticker && quantity && price ? (
          <View style={styles.summary}>
            <Text style={styles.summaryText}>
              Total: ${(Number(quantity) * Number(price) || 0).toFixed(2)}
              {fee ? ` + $${Number(fee).toFixed(2)} fee` : ''}
            </Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[styles.submitBtn, { backgroundColor: activeColor }, saving && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={saving}
        >
          {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Save</Text>}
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
  content: { padding: 16, paddingBottom: 120 },
  toggle: {
    flexDirection: 'row',
    marginBottom: 20,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#e5e7eb',
  },
  toggleBtn: { flex: 1, paddingVertical: 11, alignItems: 'center', backgroundColor: '#fff' },
  toggleText: { fontWeight: '600', color: '#888', fontSize: 12 },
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
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
