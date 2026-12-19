import type { SupabaseClient } from '@supabase/supabase-js';
import { initializeSupabase } from './supabase';

export interface SavedItemRecord<T> {
  id: string;
  item_type: string;
  title: string;
  payload: T;
  created_at: string;
}

async function getAuthenticatedClient(): Promise<{ client: SupabaseClient; userId: string } | null> {
  const client = await initializeSupabase();
  if (!client) return null;
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return null;
  return { client, userId: data.user.id };
}

export async function loadUserSavedItems<T>(itemType: string): Promise<SavedItemRecord<T>[] | null> {
  const auth = await getAuthenticatedClient();
  if (!auth) return null;
  const { data, error } = await auth.client
    .from('saved_items')
    .select('id,item_type,title,payload,created_at')
    .eq('user_id', auth.userId)
    .eq('item_type', itemType)
    .order('updated_at', { ascending: false })
    .limit(20);
  if (error) throw error;
  return (data || []) as SavedItemRecord<T>[];
}

export async function createUserSavedItem<T>(itemType: string, title: string, payload: T): Promise<string | null> {
  const auth = await getAuthenticatedClient();
  if (!auth) return null;
  const { data, error } = await auth.client
    .from('saved_items')
    .insert({ user_id: auth.userId, item_type: itemType, title: title.slice(0, 120), payload })
    .select('id')
    .single();
  if (error) throw error;
  return data.id as string;
}

export async function deleteUserSavedItem(id: string): Promise<void> {
  const auth = await getAuthenticatedClient();
  if (!auth) throw new Error('Sign in is required to delete an account-saved item.');
  const { error } = await auth.client.from('saved_items').delete().eq('id', id).eq('user_id', auth.userId);
  if (error) throw error;
}
