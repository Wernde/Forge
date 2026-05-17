import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, SafeAreaView
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { colors } from '../constants/colors';
import { getRecentSessions } from '../db/queries';

export default function WorkoutHistoryScreen() {
  const navigation = useNavigation();
  const [sessions, setSessions] = useState([]);

  useFocusEffect(
    useCallback(() => {
      loadSessions();
    }, [])
  );

  async function loadSessions() {
    const data = await getRecentSessions(50);
    setSessions(data);
  }

  function formatDuration(secs) {
    const m = Math.floor(secs / 60);
    const h = Math.floor(m / 60);
    return h > 0 ? `${h}h ${m % 60}m` : `${m}m`;
  }

  function renderSession({ item }) {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('WorkoutSummary', { sessionId: item.id })}
      >
        <View>
          <Text style={styles.name}>{item.name || 'Workout'}</Text>
          <Text style={styles.date}>
            {new Date(item.started_at).toLocaleDateString('en-GB', {
              weekday: 'long', day: 'numeric', month: 'long'
            })}
          </Text>
        </View>
        <View style={styles.right}>
          {item.total_volume_kg ? (
            <Text style={styles.volume}>{(item.total_volume_kg / 1000).toFixed(1)}t</Text>
          ) : null}
          {item.duration_secs ? (
            <Text style={styles.duration}>{formatDuration(item.duration_secs)}</Text>
          ) : null}
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>History</Text>
      </View>
      <FlatList
        data={sessions}
        keyExtractor={item => item.id}
        renderItem={renderSession}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No sessions yet.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  title: { color: colors.textPrimary, fontSize: 28, fontWeight: '700' },
  list: { padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: { color: colors.textPrimary, fontSize: 16, fontWeight: '600' },
  date: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  right: { alignItems: 'flex-end' },
  volume: { color: colors.textPrimary, fontSize: 15, fontWeight: '600' },
  duration: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: colors.textSecondary, fontSize: 16 },
});
