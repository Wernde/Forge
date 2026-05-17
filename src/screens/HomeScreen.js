import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, SafeAreaView
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { colors } from '../constants/colors';
import { getRecentSessions } from '../db/queries';
import ResumeWorkoutBar from '../components/ResumeWorkoutBar';

export default function HomeScreen() {
  const navigation = useNavigation();
  const [recentSessions, setRecentSessions] = useState([]);

  useFocusEffect(
    useCallback(() => {
      loadRecentSessions();
    }, [])
  );

  async function loadRecentSessions() {
    const sessions = await getRecentSessions(3);
    setRecentSessions(sessions);
  }

  function formatDuration(secs) {
    const m = Math.floor(secs / 60);
    const h = Math.floor(m / 60);
    return h > 0 ? `${h}h ${m % 60}m` : `${m}m`;
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.greeting}>Good morning 👋</Text>
        <Text style={styles.subheading}>Ready to train?</Text>

        <View style={styles.startCard}>
          <Text style={styles.cardLabel}>TODAY</Text>
          <Text style={styles.workoutName}>Push Day A</Text>
          <Text style={styles.workoutMeta}>6 exercises · ~55 min</Text>
          <TouchableOpacity
            style={styles.startButton}
            onPress={() => navigation.navigate('WorkoutLogger', { templateId: null })}
          >
            <Text style={styles.startButtonText}>Start Workout</Text>
          </TouchableOpacity>
        </View>

        {recentSessions.length > 0 && (
          <>
            <Text style={styles.sectionHeader}>Recent</Text>
            {recentSessions.map(session => (
              <TouchableOpacity key={session.id} style={styles.sessionCard}>
                <View>
                  <Text style={styles.sessionName}>{session.name || 'Workout'}</Text>
                  <Text style={styles.sessionMeta}>
                    {new Date(session.started_at).toLocaleDateString('en-GB', {
                      weekday: 'short', day: 'numeric', month: 'short'
                    })}
                  </Text>
                </View>
                <View style={styles.sessionRight}>
                  <Text style={styles.sessionVolume}>
                    {session.total_volume_kg
                      ? `${(session.total_volume_kg / 1000).toFixed(1)}t`
                      : '—'}
                  </Text>
                  <Text style={styles.sessionDuration}>
                    {session.duration_secs ? formatDuration(session.duration_secs) : '—'}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </>
        )}

        {recentSessions.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No sessions yet.</Text>
            <Text style={styles.emptySubtext}>Log your first workout to begin.</Text>
          </View>
        )}
      </ScrollView>

      <ResumeWorkoutBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 20, paddingBottom: 40 },
  greeting: { color: colors.textPrimary, fontSize: 28, fontWeight: '700', marginBottom: 4 },
  subheading: { color: colors.textSecondary, fontSize: 16, marginBottom: 24 },

  startCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    marginBottom: 32,
  },
  cardLabel: { color: colors.accent, fontSize: 12, fontWeight: '600', letterSpacing: 1, marginBottom: 6 },
  workoutName: { color: colors.textPrimary, fontSize: 22, fontWeight: '700', marginBottom: 4 },
  workoutMeta: { color: colors.textSecondary, fontSize: 14, marginBottom: 20 },
  startButton: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  startButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },

  sectionHeader: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 12,
    textTransform: 'uppercase',
  },

  sessionCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sessionName: { color: colors.textPrimary, fontSize: 16, fontWeight: '600' },
  sessionMeta: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  sessionRight: { alignItems: 'flex-end' },
  sessionVolume: { color: colors.textPrimary, fontSize: 15, fontWeight: '600' },
  sessionDuration: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },

  emptyState: { alignItems: 'center', marginTop: 40 },
  emptyText: { color: colors.textPrimary, fontSize: 17, fontWeight: '600' },
  emptySubtext: { color: colors.textSecondary, fontSize: 14, marginTop: 6 },
});
