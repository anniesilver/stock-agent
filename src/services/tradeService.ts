import { supabase } from './supabase';
import { Trade, NewTrade } from '../types';

export async function fetchTrades(): Promise<Trade[]> {
  const { data, error } = await supabase
    .from('trades')
    .select('*')
    .order('traded_at', { ascending: false });

  if (error) throw error;
  return data as Trade[];
}

export async function addTrade(trade: NewTrade): Promise<Trade> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('trades')
    .insert([{ ...trade, user_id: user.id }])
    .select()
    .single();

  if (error) throw error;
  return data as Trade;
}

export async function deleteTrade(id: string): Promise<void> {
  const { error } = await supabase.from('trades').delete().eq('id', id);
  if (error) throw error;
}
