import NetInfo from '@react-native-community/netinfo';
import { getDatabase } from '../db/database';
import { supabase } from './supabase';

export function startSyncListener() {
  return NetInfo.addEventListener(state => {
    if (state.isConnected && state.isInternetReachable) {
      syncAll();
    }
  });
}

export async function syncAll() {
  try {
    await syncTable('sessions');
    await syncTable('logged_sets');
    await syncTable('personal_records');
    console.log('Sync complete.');
  } catch (err) {
    console.warn('Sync failed:', err.message);
  }
}

async function syncTable(tableName) {
  const db = getDatabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const unsynced = await db.getAllAsync(
    `SELECT * FROM ${tableName} WHERE synced_at IS NULL`
  );

  if (unsynced.length === 0) return;

  const rows = unsynced.map(row => ({ ...row, user_id: user.id }));
  const { error } = await supabase.from(tableName).upsert(rows, {
    onConflict: 'id',
    ignoreDuplicates: false,
  });

  if (!error) {
    const ids = unsynced.map(r => r.id);
    const placeholders = ids.map(() => '?').join(',');
    await db.runAsync(
      `UPDATE ${tableName} SET synced_at = datetime('now') WHERE id IN (${placeholders})`,
      ids
    );
  }
}
